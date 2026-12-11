# Shortlist — Devpost submission text (Open Agentic Web Challenge)

Deadline: 2027-01-12 01:00 KST. Submit at <https://cognizant-agenticweb.devpost.com/>.

## Project name

Shortlist

## Tagline (one line)

An open agentic website that lets a filmmaker's own agent plan a short film's festival season.

## Live URL

https://ljh1640.github.io/shortlist-agentic-web/

Network URL: https://ljh1640.github.io/shortlist-agentic-web/shortlist

## Source

https://github.com/ljh1640/shortlist-agentic-web (MIT)

## Description (paste into the submission form)

**Shortlist — a festival season planner your agent can actually use**

A short film lives or dies by its festival season, and the season is paperwork. Every festival
publishes its own call for entries: a running-time limit, a completion cut-off, a premiere rule, an
entry fee, a list of required files, a deadline in a timezone, a notification date. All of it is
written for a human to read. So a filmmaker keeps a spreadsheet, and an assistant cannot help,
because there is nothing for it to call: it can only read the pages and guess, and a guessed
deadline or fee is worse than none.

Shortlist publishes the same calendar twice. For the filmmaker it is a page that compares every
festival on the facts that actually decide eligibility, shows the verdict for *their* cut, and lets
them shortlist what they will enter. For the filmmaker's agent it is a declared agent network:
`agent-manifest.json` names the network, `shortlist.network.json` is the resolved Neuro SAN agent
graph in the specification's data model, and `site-actions.js` registers the page's own functions
as tools. The network is two agents — `festival_planner`, which talks with the visitor, and
`eligibility_analyst`, which judges one film against one festival's rules and assembles its
checklist — and six site actions: `get_site_state`, `list_open_festivals`, `check_eligibility`,
`build_submission_checklist`, and the reversible `add_to_shortlist` / `remove_from_shortlist`.

The visitor brings their own model and key; the whole network runs in their browser, on their
router, with no account here and no server of ours in the middle. Every argument is validated
against a JSON Schema, and a festival id is an `enum` of the five published ids, so a model cannot
invent one. Every refusal is the page's own: `{ok: false, reason, field}`, with nothing changed.
The page still works with the assistant switched off, because the page's functions are the site's,
not the agent's.

The part that is not a demo is the data. Each row was read from the festival's own call and carries
its source URL and the day it was checked: Busan International Short Film Festival (44th, open until
2027-01-11, EUR 15, under 30 minutes, Korea premiere), Jeonju International Film Festival Korean
Short Competition (28th, open until 2027-01-04 17:00, under 40 minutes), Clermont-Ferrand (49th,
closed 2026-09-24), Bucheon International Fantastic Film Festival (31st, next call not published —
judged against the 30th edition's rules and labelled as such), and DMZ International Documentary
Film Festival (19th, not published; documentaries only, world premiere). A field a festival has not
published is `null`, never a guess, and a verdict that rests on last year's rules says so in the
result the model reads.

Festivals are not the only place this pattern belongs. The unit is anything that runs on deadlines
and paperwork — grants, residencies, open calls, competitions — published by many small
organisations that will never build an agent API. Shortlist is what one of those calendars looks
like when it is published as a contract instead of a table: the agent can discover it, run it,
read the same facts a person reads, and be told plainly what the site cannot do (it cannot submit
an entry, pay a fee, or hold a file — it names the festival's submission page instead).

Built to the Minimum Viable Specification for a Worldwide Agentic Web (MVP Profile 0.3). The
browser runtime is the reference runtime that accompanies the specification, copied unchanged.
The build's validator reports no errors and no warnings, and a twelve-test suite runs the real
runtime with a scripted model: it checks that the manifest and network agree, that all six
actions are registered as local tools, that reads leave the page byte-identical, that eligibility
names the rule that fails (30 minutes is over Busan's limit; 40 minutes is inside DMZ Docs' "40 or
less" but outside Jeonju's "under 40"), that a checklist carries the festival's own materials and
dates, and that a second agent site can read the public calendar through the action bridge while
learning nothing about the visitor's film or shortlist.

## Built with

HTML, CSS, JavaScript (ES modules), JSON Schema, Neuro SAN agent-network data model, the
agentic-web reference browser runtime, GitHub Pages.

## Screenshots

- `docs/screenshot-1-table.png` — the calendar with the verdicts for a 24-minute drama: Busan and Jeonju *Eligible · open*, Clermont-Ferrand *Rules met · call closed*, Bucheon *Eligible · not announced yet*, DMZ Docs *Not eligible (genre)*.
- `docs/screenshot-2-checklist.png` — a festival on the shortlist with its checklist, built from that festival's own published materials, fee and dates.

A third screenshot still to take: the chat answering "does my film qualify for Busan?" rule by rule. It needs an LLM key in ⚙ AI model settings first.
