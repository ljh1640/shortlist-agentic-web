// Checks that Shortlist's network, manifest, page and actions work together.
// Run: node --test "tests/*.test.mjs"
//
// These tests use the real runtime, the real page code and a scripted model. They never
// call an LLM provider and never touch the network: the page's data is a published file.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork } from "../runtime/kernel.js";
import { buildToolTable, runAgent } from "../runtime/runner.js";
import { TraceBus } from "../runtime/trace.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";
import { ScriptedModel } from "./scripted_model.mjs";

const NETWORK_NAME = "shortlist";
const BASE = "http://localhost:8080";
const TOOL_NAMES = [
  "get_site_state",
  "list_open_festivals",
  "check_eligibility",
  "build_submission_checklist",
  "add_to_shortlist",
  "remove_from_shortlist",
];

// The page scripts read the document when they load, so give them a stand-in first. It knows
// the ids in index.html, so a mistyped id fails here instead of passing silently.
globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  `${BASE}/`,
);
globalThis.Option = StubOption;
const { App } = await import("../app.js");
const { registerActions } = await import("../site-actions.js");
const bridge = await import("../bridge/bridge-actions.js");

const scope = { base: BASE, network: NETWORK_NAME };

/**
 * Build the registry the browser would build from site-actions.js.
 *
 * @return: The registry.
 */
async function buildRegistry() {
  const registry = new ActionRegistry();
  await registerActions({ register: (definition) => registry.register(scope, definition) });
  return registry;
}

/**
 * Run one action through the registry, as the runtime does for a model tool call.
 *
 * @param registry: The registry.
 * @param name: The action name.
 * @param args: Its arguments.
 * @param approve: The confirmation callback; reads and writes need none.
 * @return: The receipt.
 */
async function callAction(registry, name, args = {}) {
  const entry = registry.catalog(scope).find((candidate) => candidate.name === name);
  assert.ok(entry, `Action ${name} is not registered.`);
  const plan = registry.prepare({ kind: "action", action: entry.ref, arguments: args });
  const receipts = await registry.execute(plan, async () => true, `test-${name}`);
  return receipts[0];
}

/**
 * Load the published network and manifest.
 *
 * @return: {config, manifest, network}
 */
async function load() {
  const config = JSON.parse(await readFile(new URL(`../${NETWORK_NAME}.network.json`, import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  return { config, manifest, network: new AgentNetwork(config, NETWORK_NAME) };
}

/**
 * The context runAgent needs, as the engine builds it.
 *
 * @param loaded: The result of load().
 * @param registry: The action registry.
 * @param model: The scripted model.
 * @return: The runner context.
 */
function context(loaded, registry, model) {
  return {
    network: loaded.network,
    manifest: loaded.manifest,
    actions: registry,
    baseOrigin: BASE,
    displayOrigin: new URL(BASE).host,
    trace: new TraceBus(),
    isTop: true,
    frontMan: loaded.network.findFrontMan(),
    history: [],
    llm: model,
  };
}

test("the published network and manifest agree and validate", async () => {
  const loaded = await load();
  const network = loaded.network;
  assert.equal(network.findFrontMan(), "festival_planner");
  assert.equal(loaded.manifest.networks[0].name, NETWORK_NAME);
  assert.equal(loaded.manifest.actions.module, "./site-actions.js");
  assert.deepEqual(
    [...loaded.manifest.actions.agentTools].sort(),
    [...TOOL_NAMES].sort(),
    "every registered action is listed, and nothing else is",
  );
  // The runtime rejects a network whose front agent or a tool reference is missing.
  assert.ok(network.getAgentSpec("eligibility_analyst"), "the specialist is published");
  assert.deepEqual(network.getAgentSpec("festival_planner").tools, ["eligibility_analyst"]);
});

test("every listed action is registered as a local tool", async () => {
  const registry = await buildRegistry();
  const catalog = registry.catalog(scope);
  for (const name of TOOL_NAMES) {
    const entry = catalog.find((candidate) => candidate.name === name);
    assert.ok(entry, `${name} is registered`);
    assert.equal(entry.availability, "local-only", `${name} is a local tool`);
    assert.ok(["read", "write"].includes(entry.effect));
  }
  // The effects are what the page promises: reading the calendar changes nothing.
  for (const name of ["get_site_state", "list_open_festivals", "check_eligibility", "build_submission_checklist"]) {
    assert.equal(catalog.find((candidate) => candidate.name === name).effect, "read");
  }
  for (const name of ["add_to_shortlist", "remove_from_shortlist"]) {
    assert.equal(catalog.find((candidate) => candidate.name === name).effect, "write");
  }
});

test("the front agent is offered all six website tools", async () => {
  const loaded = await load();
  const registry = await buildRegistry();
  const ctx = context(loaded, registry, new ScriptedModel([{ text: "ok" }]));
  const spec = loaded.network.getAgentSpec(loaded.network.findFrontMan());
  const table = await buildToolTable(ctx, spec, [], null);
  for (const name of TOOL_NAMES) {
    assert.ok(table.toolByName.has(`website_${name}`), `website_${name} is offered`);
  }
  assert.ok(table.toolByName.has("eligibility_analyst"), "the specialist is offered as a tool");
});

test("the read tool answer a model sees comes from the page", async () => {
  const loaded = await load();
  const registry = await buildRegistry();
  const model = new ScriptedModel([
    { tool: "website_get_site_state", arguments: {} },
    { text: "I found 5 festivals." },
  ]);
  const ctx = context(loaded, registry, model);
  const result = await runAgent(ctx, ctx.frontMan, "What is on the calendar?", null, []);
  assert.ok(model.toolNames(0).includes("website_get_site_state"));
  const receipt = model.toolResults(1)[0];
  assert.equal(receipt.status, "succeeded");
  assert.equal(receipt.result.festivals.length, 5);
  assert.equal(receipt.result.today.date, App.page.today().date);
  assert.match(result.text, /5/);
});

test("reading leaves the page exactly as it was", async () => {
  const registry = await buildRegistry();
  const before = JSON.stringify(App.page.getState());
  for (const name of ["get_site_state", "list_open_festivals"]) {
    const receipt = await callAction(registry, name);
    assert.equal(receipt.status, "succeeded");
  }
  assert.equal(JSON.stringify(App.page.getState()), before, "a read changed the page");
});

test("open festivals are listed nearest deadline first, and only open ones", async () => {
  const registry = await buildRegistry();
  const receipt = await callAction(registry, "list_open_festivals");
  assert.equal(receipt.status, "succeeded");
  const { festivals, count } = receipt.result;
  assert.equal(count, festivals.length);
  assert.ok(count >= 1, "at least one call is open");
  for (const festival of festivals) {
    assert.ok(["bisff-2027", "jeonju-2027"].includes(festival.id), `${festival.id} is open`);
    assert.ok(festival.deadline >= App.page.today().date);
  }
  const deadlines = festivals.map((festival) => festival.deadline);
  assert.deepEqual(deadlines, [...deadlines].sort(), "nearest deadline first");
});

test("eligibility names the rule that fails, not just a verdict", async () => {
  const registry = await buildRegistry();
  const documentaryOnly = await callAction(registry, "check_eligibility", { festival_id: "dmzdocs-2027" });
  assert.equal(documentaryOnly.status, "succeeded");
  assert.equal(documentaryOnly.result.verdict, "ineligible");
  const genre = documentaryOnly.result.rules_checked.find((rule) => rule.rule === "genre");
  assert.equal(genre.ok, false, "a drama cannot enter a documentary competition");
  assert.match(documentaryOnly.result.notes.join(" "), /2027 call has not been published/);

  // A 24-minute drama completed in 2026-08 meets Busan's published rules.
  const busan = await callAction(registry, "check_eligibility", { festival_id: "bisff-2027" });
  assert.equal(busan.result.verdict, "eligible");
  assert.ok(busan.result.rules_checked.every((rule) => rule.ok));

  // 30 minutes exactly is over Busan's 30-minute limit: it is under 30, not up to 30.
  const refused = App.page.setFilm({ runtime_min: 30 });
  assert.ok(refused.film, "the film was updated");
  const too = await callAction(registry, "check_eligibility", { festival_id: "bisff-2027" });
  assert.equal(too.result.verdict, "ineligible");
  assert.equal(too.result.rules_checked.find((rule) => rule.rule === "runtime").ok, false);
  // 40 minutes exactly is inside DMZ Docs' "40 minutes or less" and outside Jeonju's "under 40".
  App.page.setFilm({ runtime_min: 40, genre: "documentary" });
  const dmz = await callAction(registry, "check_eligibility", { festival_id: "dmzdocs-2027" });
  assert.equal(dmz.result.rules_checked.find((rule) => rule.rule === "runtime").ok, true);
  const jeonju = await callAction(registry, "check_eligibility", { festival_id: "jeonju-2027" });
  assert.equal(jeonju.result.rules_checked.find((rule) => rule.rule === "runtime").ok, false);
  App.page.setFilm({ runtime_min: 24, genre: "drama" });
});

test("the checklist carries the festival's own materials, fee and dates", async () => {
  const registry = await buildRegistry();
  const receipt = await callAction(registry, "build_submission_checklist", { festival_id: "bisff-2027" });
  assert.equal(receipt.status, "succeeded");
  const text = receipt.result.steps.map((step) => `${step.when} ${step.what}`).join("\n");
  assert.match(text, /director photo/i);
  assert.match(text, /EUR 15/);
  assert.match(text, /2027-01-11/);
  assert.match(text, /DCP or ProRes 422/);
  assert.equal(receipt.result.days_left, 31, "2026-12-11 to 2027-01-11 is 31 days");
});

test("the shortlist changes through the page and refuses a repeat and an unknown id", async () => {
  const registry = await buildRegistry();
  const added = await callAction(registry, "add_to_shortlist", { festival_id: "bisff-2027" });
  assert.equal(added.status, "succeeded");
  assert.deepEqual(App.page.getState().shortlist.map((entry) => entry.id), ["bisff-2027"]);

  const again = await callAction(registry, "add_to_shortlist", { festival_id: "bisff-2027" });
  assert.equal(again.result.ok, false);
  assert.match(again.result.reason, /already on the shortlist/);
  assert.equal(App.page.getState().shortlist.length, 1, "a refusal changed nothing");

  const badId = App.page.addToShortlist("no-such-festival");
  assert.equal(badId.ok, false);
  assert.match(badId.reason, /No festival with the id/);

  const removed = await callAction(registry, "remove_from_shortlist", { festival_id: "bisff-2027" });
  assert.equal(removed.status, "succeeded");
  assert.deepEqual(App.page.getState().shortlist, []);
});

test("the page itself refuses a running time it cannot use", async () => {
  const before = App.page.getState().film.runtime_min;
  for (const value of [0, 601, 12.5, "twelve"]) {
    const refused = App.page.setFilm({ runtime_min: value });
    assert.equal(refused.ok, false, `${value} is refused`);
    assert.equal(refused.field, "runtime_min");
  }
  assert.equal(App.page.getState().film.runtime_min, before, "a refusal changed nothing");
});

test("a model cannot invent a festival id, because the schema is an enum", async () => {
  const registry = await buildRegistry();
  const entry = registry.catalog(scope).find((candidate) => candidate.name === "check_eligibility");
  assert.deepEqual(entry.inputSchema.properties.festival_id.enum, [
    "bisff-2027",
    "jeonju-2027",
    "clermont-2027",
    "bifan-2027",
    "dmzdocs-2027",
  ]);
});

test("another agent site can read the public calendar through the bridge", async () => {
  const registry = new ActionRegistry();
  await bridge.registerActions({ register: (definition) => registry.register(scope, definition) });
  const catalog = registry.catalog(scope);
  assert.equal(catalog.length, 2, "the bridge shares two reads");
  for (const entry of catalog) {
    assert.equal(entry.availability, "bridge");
    assert.equal(entry.effect, "read");
  }
  const listed = await callAction(registry, "list_open_festivals");
  assert.equal(listed.status, "succeeded");
  assert.ok(listed.result.festivals.length >= 1);
  const rules = await callAction(registry, "get_festival_rules", { festival_id: "clermont-2027" });
  assert.equal(rules.status, "succeeded");
  assert.equal(rules.result.status, "closed");
  assert.match(rules.result.premiere_note, /No premiere status required/);
  // Nothing about the visitor's own film or shortlist is reachable from the bridge.
  assert.equal(rules.result.film, undefined);
  assert.equal(rules.result.shortlist, undefined);
});
