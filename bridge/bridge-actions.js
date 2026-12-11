// The actions Shortlist shares with other agent sites, through its action bridge.
//
// When another site's assistant calls this network, the bridge loads this module in a
// hidden frame on Shortlist's origin. That frame has no page and no visitor state, so only
// the published calendar is readable here: the festival list and one festival's rules.
// Nothing about the visitor's film, filters or shortlist is reachable from here.
//
// Every read below returns only what the public page shows, so it is shared with any
// caller.

import {
  FESTIVALS,
  summaryRows,
  rulesOf,
  statusOf,
  todayInKorea,
  festivalById,
  festivalIds,
} from "../js/festivals.js";

/**
 * Shares Shortlist's public calendar with the agent sites that call it.
 */
class BridgeActions {
  /**
   * Every origin on the web. These reads return only the published page's own facts.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * @param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.listOpenFestivalsAction());
    actions.register(BridgeActions.getFestivalRulesAction());
  }

  /**
   * Describe the shared read of the open calls.
   *
   * @return: The action definition.
   */
  static listOpenFestivalsAction() {
    return {
      name: "list_open_festivals",
      description:
        "List the festivals on the Shortlist calendar whose call for entries is open today, nearest deadline first, with deadline, runtime limit, premiere rule and entry fee. This is the published calendar, not any visitor's film: choose festivals from it and then use get_festival_rules for one festival's full rules. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.listOpenFestivals,
    };
  }

  /**
   * Return the open entries of the published calendar.
   *
   * @return: {today, count, festivals}
   */
  static listOpenFestivals() {
    const today = todayInKorea();
    const rows = summaryRows(today.date)
      .filter((row) => row.status === "open")
      .sort((left, right) => String(left.deadline).localeCompare(String(right.deadline)));
    return {
      today: today.text,
      count: rows.length,
      festivals: rows.map((row) => ({
        id: row.id,
        name: row.name,
        edition: row.edition,
        city: row.city,
        deadline: row.deadline,
        days_left: row.days_left,
        max_runtime_min: row.max_runtime_min,
        premiere_required: row.premiere_required,
        fee: row.fee,
        source_url: row.url,
      })),
    };
  }

  /**
   * Describe the shared read of one festival's published rules.
   *
   * @return: The action definition.
   */
  static getFestivalRulesAction() {
    return {
      name: "get_festival_rules",
      description:
        "Read one festival's published entry rules from the Shortlist calendar: deadline, running-time limit, completion cut-off, genre, premiere requirement, entry fee, required materials, notification date and the festival's own source link. Use it before telling anyone what a festival accepts. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["festival_id"],
        properties: {
          festival_id: {
            type: "string",
            enum: festivalIds(),
            description: "The festival id, from list_open_festivals.",
          },
        },
      },
      execute: BridgeActions.getFestivalRules,
    };
  }

  /**
   * Return one festival's rules as the page publishes them.
   *
   * @param args: The validated arguments.
   * @return: The rules, or ok false for an unknown id.
   */
  static getFestivalRules(args) {
    const festival = festivalById(args.festival_id);
    if (!festival) {
      return { ok: false, reason: `No festival with the id "${args.festival_id}".`, field: "festival_id" };
    }
    const rules = rulesOf(festival);
    const today = todayInKorea();
    return {
      id: festival.id,
      name: festival.name,
      edition: festival.edition,
      city: `${festival.city}, ${festival.country}`,
      status: statusOf(festival, today.date),
      deadline: festival.submission ? festival.submission.deadline : null,
      deadline_time: festival.submission ? festival.submission.deadline_time : null,
      timezone: festival.submission ? festival.submission.timezone : null,
      max_runtime_min: rules.max_runtime_min,
      max_runtime_inclusive: festival.max_runtime_inclusive === true,
      runtime_note: festival.runtime_note,
      completed_after: rules.completed_after,
      genres: rules.genres,
      documentary_only: festival.documentary_only,
      premiere_required: rules.premiere_required,
      premiere_note: festival.premiere_note,
      fee: festival.fee,
      required_materials: festival.required_materials,
      notification: festival.notification,
      screening_copy: festival.screening_copy,
      sections: festival.sections,
      rules_from: rules.from_last_edition ? `last edition (${festival.last_edition_rules.edition})` : "current call",
      source_url: festival.source_url,
      checked_on: festival.verified_on,
      total_festivals_on_this_site: FESTIVALS.length,
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
