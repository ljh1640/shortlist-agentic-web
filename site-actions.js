// Registers the page's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every action wraps a method on the page object, so the assistant and the visitor's own
// controls follow one set of rules. A refusal comes back as {ok: false, reason, field}
// and changes nothing; a thrown error is reported to the model as "unknown".

import { App, FESTIVAL_IDS } from "./app.js";

const REGION_VALUES = ["all", "Korea", "International"];

/**
 * Describes the page's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * @param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getSiteStateAction());
    actions.register(SiteActions.listOpenFestivalsAction());
    actions.register(SiteActions.checkEligibilityAction());
    actions.register(SiteActions.buildChecklistAction());
    actions.register(SiteActions.addToShortlistAction());
    actions.register(SiteActions.removeFromShortlistAction());
  }

  /**
   * Describe the read that returns the page's whole state.
   *
   * @return: The action definition.
   */
  static getSiteStateAction() {
    return {
      name: "get_site_state",
      description:
        "Read this page as it stands: today's date in Korea, the film profile, the filters, every festival with its status, deadline, days left, runtime limit, premiere rule, entry fee and the verdict for this film, which festivals are on the shortlist, and any checklist already open. Call it first in a turn that needs film details, the shortlist or last year's rules, and again after the visitor changes the page themselves.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getSiteState,
    };
  }

  /**
   * Return the page state.
   *
   * @return: The page state as plain data.
   */
  static getSiteState() {
    return App.page.getState();
  }

  /**
   * Describe the read that lists festivals whose call is open.
   *
   * @return: The action definition.
   */
  static listOpenFestivalsAction() {
    return {
      name: "list_open_festivals",
      description:
        "List the festivals whose call for entries is open today, nearest deadline first, with deadline, days left, runtime limit, premiere rule and entry fee. Use it for questions like \"which are still open\" or \"what closes first\". Filter with deadline_before, region or max_runtime_min when the visitor gives them; leave a filter out to mean no limit. It reads the published calendar and changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          deadline_before: {
            type: "string",
            format: "date",
            description: "Optional: only festivals that close on or before this date, as YYYY-MM-DD.",
          },
          region: {
            type: "string",
            enum: REGION_VALUES,
            description: "Optional: \"Korea\", \"International\", or \"all\" for anywhere.",
          },
          max_runtime_min: {
            type: "integer",
            minimum: 1,
            maximum: 600,
            description: "Optional: only festivals whose runtime limit admits a film of this many minutes.",
          },
        },
      },
      execute: SiteActions.listOpenFestivals,
    };
  }

  /**
   * List the open festivals that pass the given filters.
   *
   * @param args: The validated arguments.
   * @return: {today, count, festivals} or a refusal.
   */
  static listOpenFestivals(args) {
    const rows = App.page.visibleRows().filter((row) => row.status === "open");
    let filtered = rows;
    if (args.deadline_before) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(args.deadline_before)) {
        return { ok: false, reason: "deadline_before must be a date written as YYYY-MM-DD.", field: "deadline_before" };
      }
      filtered = filtered.filter((row) => row.deadline && row.deadline <= args.deadline_before);
    }
    if (args.region && args.region !== "all") {
      filtered = filtered.filter((row) => row.region === args.region);
    }
    if (args.max_runtime_min !== undefined) {
      filtered = filtered.filter((row) => !row.max_runtime_min || args.max_runtime_min < row.max_runtime_min);
    }
    const today = App.page.today();
    return {
      today: today.text,
      count: filtered.length,
      note: filtered.length === 0
        ? "No festival whose call is open today matches those filters."
        : "Only festivals with an open call are listed. Festivals that have not announced their next edition are left out; get_site_state lists every one.",
      festivals: filtered
        .slice()
        .sort((left, right) => String(left.deadline).localeCompare(String(right.deadline)))
        .map((row) => ({
          id: row.id,
          name: row.name,
          edition: row.edition,
          city: row.city,
          deadline: row.deadline,
          deadline_text: row.deadline_text,
          days_left: row.days_left,
          max_runtime_min: row.max_runtime_min,
          premiere_required: row.premiere_required,
          fee: row.fee,
          verdict_for_this_film: row.verdict,
          unmet_rules: row.failed_rules,
          source_url: row.url,
        })),
    };
  }

  /**
   * Describe the read that checks one film against one festival.
   *
   * @return: The action definition.
   */
  static checkEligibilityAction() {
    return {
      name: "check_eligibility",
      description:
        "Check the film on the page against one festival's published rules, rule by rule: running time, completion date, genre, premiere status. Returns the verdict (eligible, ineligible or closed), each rule with why it passed or failed, and any note such as rules taken from the previous edition. Use it before telling the visitor whether they can enter. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["festival_id"],
        properties: {
          festival_id: {
            type: "string",
            enum: FESTIVAL_IDS,
            description: "The festival id, from get_site_state or list_open_festivals.",
          },
        },
      },
      execute: SiteActions.checkEligibility,
    };
  }

  /**
   * Check the current film against one festival.
   *
   * @param args: The validated arguments.
   * @return: The eligibility answer, or a refusal.
   */
  static checkEligibility(args) {
    return App.page.eligibility(args.festival_id);
  }

  /**
   * Describe the read that builds one festival's entry checklist.
   *
   * @return: The action definition.
   */
  static buildChecklistAction() {
    return {
      name: "build_submission_checklist",
      description:
        "Build the entry checklist for one festival from its published call: the materials to prepare, the fee, where and by when to submit, when results are announced and what to send if selected. Returns ordered steps, each with when it has to happen. Use it when the visitor is entering that festival or asks what it needs. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["festival_id"],
        properties: {
          festival_id: {
            type: "string",
            enum: FESTIVAL_IDS,
            description: "The festival id, from get_site_state or list_open_festivals.",
          },
        },
      },
      execute: SiteActions.buildChecklist,
    };
  }

  /**
   * Build the checklist for one festival.
   *
   * @param args: The validated arguments.
   * @return: The checklist, or a refusal.
   */
  static buildChecklist(args) {
    return App.page.checklistFor(args.festival_id);
  }

  /**
   * Describe the write that adds a festival to the shortlist.
   *
   * @return: The action definition.
   */
  static addToShortlistAction() {
    return {
      name: "add_to_shortlist",
      description:
        "Add one festival to the visitor's shortlist on the page. Call it only when the visitor asks to add, save or shortlist a festival. The change shows in the table and the shortlist panel at once, and the visitor can undo it with Remove, so it runs without a confirmation. Returns the new state, or ok false with a reason when the id is unknown or already there.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["festival_id"],
        properties: {
          festival_id: {
            type: "string",
            enum: FESTIVAL_IDS,
            description: "The festival id to add, from get_site_state or list_open_festivals.",
          },
        },
      },
      execute: SiteActions.addToShortlist,
    };
  }

  /**
   * Add a festival to the shortlist through the page's own method.
   *
   * @param args: The validated arguments.
   * @return: The new page state, or a refusal.
   */
  static addToShortlist(args) {
    return App.page.addToShortlist(args.festival_id);
  }

  /**
   * Describe the write that takes a festival off the shortlist.
   *
   * @return: The action definition.
   */
  static removeFromShortlistAction() {
    return {
      name: "remove_from_shortlist",
      description:
        "Take one festival off the visitor's shortlist. Call it only when the visitor asks to remove or drop a festival. Runs without a confirmation because the visitor can add it back. Returns the new state, or ok false with a reason when the id is unknown or not on the shortlist.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["festival_id"],
        properties: {
          festival_id: {
            type: "string",
            enum: FESTIVAL_IDS,
            description: "The festival id to remove, from get_site_state.",
          },
        },
      },
      execute: SiteActions.removeFromShortlist,
    };
  }

  /**
   * Remove a festival from the shortlist through the page's own method.
   *
   * @param args: The validated arguments.
   * @return: The new page state, or a refusal.
   */
  static removeFromShortlist(args) {
    return App.page.removeFromShortlist(args.festival_id);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
