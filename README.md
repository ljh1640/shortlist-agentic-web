# Shortlist — an open agentic website for a short film's festival season

**Open Agentic Web Challenge (Cognizant) — entry.**

Live site: <https://ljh1640.github.io/shortlist-agentic-web/>
Agent network: `https://ljh1640.github.io/shortlist-agentic-web/shortlist` (the folder that holds
`agent-manifest.json`, then the network name)

## The problem

A short film lives or dies by its festival season, and the season is paperwork. Each festival
publishes its own call: a running-time limit, a completion cut-off, a premiere rule, an entry
fee, a list of files, one deadline in one timezone, and a notification date. That information
exists only as a page written for a human being to read.

So the work does not scale. A 24-minute drama with no premiere yet is eligible for one festival
and not for another that only takes documentaries; one call closes in three weeks and another
closed in September; one wants a DCP in March and another will take a 5 GB file in January.
A filmmaker keeps this in a spreadsheet, and an assistant cannot help, because there is nothing
for it to call. It can read the page and guess, and a guessed deadline or fee is worse than none.

## What Shortlist is

Shortlist publishes the same calendar **twice**:

1. **For the filmmaker** — a page that compares every festival on the facts that decide
   eligibility, shows the verdict for *this* cut and lets them shortlist what they will enter.
2. **For the filmmaker's agent** — the same facts and operations as a declared agent network:
   `agent-manifest.json` names the network, `shortlist.network.json` is the resolved Neuro SAN
   agent graph, and `site-actions.js` registers the page's own functions as tools.

A visitor's own agent — whatever product they use — opens the site, reads the manifest, finds
the network, and runs it **in the visitor's browser, on the visitor's key**, with no account here
and no server of ours in the middle.

### The network

| Agent | Job |
| --- | --- |
| `festival_planner` (front) | Talks with the visitor: what is open, what to enter first, what to save |
| `eligibility_analyst` | Judges the film against one festival's rules, rule by rule, and assembles that festival's checklist |

### The tools the page exposes

| Tool | Effect | What it does |
| --- | --- | --- |
| `get_site_state` | read | Today in Korea, this film, the filters, every festival with its verdict, the shortlist |
| `list_open_festivals` | read | The calls that are open today, nearest deadline first, with optional filters |
| `check_eligibility` | read | One festival against this film: runtime, completion date, genre, premiere — each with the reason |
| `build_submission_checklist` | read | That festival's materials, fee, channel, deadline, notification and screening copy, in order |
| `add_to_shortlist` | write | Puts a festival on the shortlist (the page's Remove undoes it) |
| `remove_from_shortlist` | write | Takes it off again |

Every refusal is the page's own: `{ok: false, reason, field}` with nothing changed. A model cannot
invent a festival id — the argument is an `enum` of the five published ids.

### Being called by another agent site

`bridge/bridge-actions.js` shares two reads with any caller (`callerOrigins: ["*"]`), because they
return only what the public page already shows:

- `list_open_festivals` — the open calls
- `get_festival_rules` — one festival's full published rules

Nothing about the visitor's film, filters or shortlist is reachable from the bridge: that frame
has no page and imports no page code.

## The data

Five festivals, each read from its own call for entries and carrying `source_url` and
`verified_on` (2026-12-11):

| Festival | Call | Deadline |
| --- | --- | --- |
| 부산국제단편영화제 (BISFF 44th) | open | 2027-01-11, EUR 15 |
| 전주국제영화제 한국단편경쟁 (28th) | open | 2027-01-04 17:00 |
| 클레르몽페랑 (49th) | closed | closed 2026-09-24 |
| 부천국제판타스틱영화제 (31st) | not announced | 2026 edition: 2026-04-07 |
| DMZ국제다큐멘터리영화제 (19th) | not announced | 2026 edition: 2026-05-22 |

A field a festival has not published is `null`, never a guess, and a festival without a published
2027 call is judged against its last edition — and the answer says so, in the verdict and in the
checklist. The dataset is one file, `js/festivals.js`, which the page, the site actions and the
bridge all read, so there is one copy of every rule.

## Files

```
index.html                 the page, including the assistant mount
styles.css                 the page's own styles
assistant.css              the runtime's assistant styles, from the skill's template
app.js                     the page object: film profile, filters, shortlist, rendering
js/festivals.js            the dataset and the rules (eligibility, checklist, status, dates)
site-actions.js            the six site actions the agents can call
site.js                    boots the runtime in #agent-app
shortlist.hocon            the network source of truth (Neuro SAN data model)
shortlist.network.json     built from the .hocon; do not edit by hand
agent-manifest.json        the published manifest: network, router, theme, actions
links.json                 peer-link map (no partners)
agent-mcp.json             discovery copy of the MCP block (generated)
.well-known/nsdeploy*.json discovery copies (generated)
bridge/action-bridge.html  the page other agent sites load (generated)
bridge/agent-manifest.json the bridge's manifest (generated)
bridge/bridge-actions.js   the two reads shared with other agent sites
runtime/                   the agentify-website skill's browser runtime, unchanged
tests/                     Node tests: network, registry, two agents, all six actions, bridge
docs/submission.md         the Devpost description
docs/video-script.md       the two-minute demo script
docs/screenshot-*.png      two screenshots of the live page
```

## Run it

The site is static; any static server works. To get the CORS headers the public files need, use
the skill's server from a checkout of <https://github.com/cognizant-ai-labs/agentic-web>:

```bash
node skills/agentify-website/scripts/serve_site.mjs <path-to-this-folder> --port 8080
```

Then open <http://127.0.0.1:8080/>, expand **⚙ AI model settings**, and either paste an
[Otari](https://otari.ai/) API key (the default router and model are
`https://api.otari.ai/api/v1` and `alibaba/qwen3.8-flash`), select **Connect with OpenRouter**, or
choose another provider and model under **Advanced settings**. Then select **Save and start**.

On `localhost` the runtime also keeps saved setups, keys included, in a cookie any local page can
read. Use a key with a low spending limit, and when finished select **Delete setup** under
**Advanced settings**, then close the tab: the tab keeps using the key until it is closed.

## Build and test

```bash
node skills/agentify-website/scripts/build_network.mjs shortlist.hocon --manifest agent-manifest.json
node skills/agentify-website/scripts/build_network.mjs shortlist.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
```

`--check` reports no errors and no warnings, and the twelve tests pass. They cover: the manifest
and the network agree; all six actions are registered as local tools with the right effects; the
front agent is offered all six plus the specialist; a read tool answer comes back through
`runAgent` with a scripted model; reads leave the page byte-identical; open calls are listed
nearest-deadline first; eligibility names the rule that fails (including 30 minutes being *over*
Busan's limit and 40 minutes being *inside* DMZ Docs' "40 or less" but *outside* Jeonju's "under
40"); the checklist carries the festival's own materials, fee and dates; the shortlist writes and
their refusals; the page's own validation; the enum of ids; and the bridge.

## Hosting

The public files must be readable from other origins:
`agent-manifest.json`, `shortlist.network.json`, `links.json`, `agent-mcp.json`,
`.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`.

This copy is served by GitHub Pages, which answers those files with
`Access-Control-Allow-Origin: *` (checked with `curl -I` on 2026-12-11), and `.nojekyll` keeps
Pages from processing `.well-known/`. `bridge/` must not be given `X-Frame-Options`, because a
caller loads it in a hidden frame.

## Limits, stated plainly

- Static hosting only, with the skill's patched copy of nsdeploy's runtime.
- `write` actions run without showing the visitor first, which the spec's §3.1 would rather have
  shown. Both writes here are reversible on the page, and the page has the undo. There is no
  irreversible action, so nothing is spent or sent without the visitor.
- Every agent can see every `website_*` tool; the instructions divide the work, the runtime does not.
- A partner site gets only the bridge's two reads. It cannot add to anyone's shortlist.
- The assistant sends the visitor's messages, and the page facts it reads, to the LLM provider the
  visitor picks. The page itself sends nothing anywhere else.
- The network file, instructions included, is public by design. Do not put secrets in it.
- The dataset is five festivals, checked by hand on one day. It is a calendar, not a live feed: it
  does not re-check itself, and the page says when each row was checked.

## License

MIT. The browser runtime in `runtime/` is Apache 2.0, from Cognizant AI Lab's
[agentic-web](https://github.com/cognizant-ai-labs/agentic-web) skill `agentify-website`
(see `runtime/LICENSE.txt`).
