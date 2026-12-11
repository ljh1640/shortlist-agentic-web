// The page. One page object holds the film profile, the filters and the shortlist, and
// both the visitor's own controls and the assistant's site actions call its methods, so
// there is one set of rules and one set of state.
//
// The page still works when the assistant does not load: nothing in this file imports the
// runtime.

import {
  FESTIVALS,
  DEFAULT_FILM,
  GENRES,
  PREMIERE_STATES,
  summaryRows,
  checkEligibility,
  buildChecklist,
  todayInKorea,
  festivalById,
  festivalIds,
} from "./js/festivals.js";

const REGIONS = [
  { value: "all", label: "Anywhere" },
  { value: "Korea", label: "Korea" },
  { value: "International", label: "International" },
];

const STATUSES = [
  { value: "all", label: "Any status" },
  { value: "open", label: "Open now" },
  { value: "closed", label: "Closed" },
  { value: "not_announced", label: "Not announced yet" },
];

const STATUS_LABEL = {
  open: "Open now",
  closed: "Closed",
  not_announced: "Not announced yet",
  opens_later: "Opens later",
};

// The same statuses in the middle of a sentence, for a verdict such as "Eligible · open".
const STATUS_WORD = {
  open: "open",
  closed: "closed",
  not_announced: "not announced yet",
  opens_later: "opens later",
};

/**
 * Turn a YYYY-MM-DD date into words a model does not have to work out.
 *
 * @param iso: The date.
 * @return: For example "Mon, Jan 11, 2027", or an empty string.
 */
export function humanDate(iso) {
  if (!iso) {
    return "";
  }
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * The festival planner page: film profile, filters, shortlist and checklist.
 */
export class ShortlistApp {
  /**
   * Create the page object with the starting film and no filters.
   */
  constructor() {
    this.film = { ...DEFAULT_FILM };
    this.filters = { search: "", region: "all", status: "all", fits_only: false };
    this.shortlist = [];
    this.checklistId = null;
  }

  // --- reading -------------------------------------------------------------

  /**
   * Today, in Korea, as the page and the agents need it.
   *
   * @return: {date, weekday, text}
   */
  today() {
    return todayInKorea();
  }

  /**
   * The row one festival shows in the table, for the current film and today.
   *
   * @param festival: One row of the dataset.
   * @param today: Today's date as YYYY-MM-DD.
   * @return: The display row.
   */
  rowFor(festival, today) {
    const rules = summaryRows(today).find((row) => row.id === festival.id);
    const check = checkEligibility(festival, this.film, today);
    return {
      ...rules,
      deadline_text: humanDate(rules.deadline),
      verdict: check.verdict,
      failed_rules: check.reasons.filter((reason) => !reason.ok).map((reason) => reason.rule),
      on_shortlist: this.shortlist.includes(festival.id),
    };
  }

  /**
   * Every festival row, before the filters are applied.
   *
   * @return: The rows.
   */
  allRows() {
    const today = this.today().date;
    return FESTIVALS.map((festival) => this.rowFor(festival, today));
  }

  /**
   * The rows the visitor's filters let through.
   *
   * @return: The visible rows.
   */
  visibleRows() {
    const search = this.filters.search.trim().toLowerCase();
    return this.allRows().filter((row) => {
      if (search && !`${row.name} ${row.name_ko} ${row.city}`.toLowerCase().includes(search)) {
        return false;
      }
      if (this.filters.region !== "all" && row.region !== this.filters.region) {
        return false;
      }
      if (this.filters.status !== "all" && row.status !== this.filters.status) {
        return false;
      }
      if (this.filters.fits_only && row.verdict !== "eligible") {
        return false;
      }
      return true;
    });
  }

  /**
   * The whole page as plain data, for the model.
   *
   * It is read fresh on every call, so a date the page has been open past midnight does not
   * go stale, and it returns copies rather than the page's own objects.
   *
   * @return: The page state.
   */
  getState() {
    const today = this.today();
    const all = this.allRows();
    const visible = this.visibleRows();
    return {
      today: { date: today.date, weekday: today.weekday, text: today.text },
      film: { ...this.film },
      filters: { ...this.filters },
      festivals: all.map((row) => ({
        id: row.id,
        name: row.name,
        name_ko: row.name_ko,
        edition: row.edition,
        city: row.city,
        region: row.region,
        status: row.status,
        status_label: STATUS_LABEL[row.status] || row.status,
        deadline: row.deadline,
        deadline_text: row.deadline_text,
        days_left: row.days_left,
        max_runtime_min: row.max_runtime_min,
        premiere_required: row.premiere_required,
        fee: row.fee,
        verdict_for_this_film: row.verdict,
        unmet_rules: row.failed_rules,
        rules_from: row.rules_from,
        on_shortlist: row.on_shortlist,
        source_url: row.url,
      })),
      visible_ids: visible.map((row) => row.id),
      counts: {
        festivals: all.length,
        open_now: all.filter((row) => row.status === "open").length,
        closed: all.filter((row) => row.status === "closed").length,
        not_announced: all.filter((row) => row.status === "not_announced").length,
        this_film_can_enter: all.filter((row) => row.verdict === "eligible").length,
      },
      shortlist: this.shortlist.map((id) => {
        const row = all.find((entry) => entry.id === id);
        return row
          ? { id: row.id, name: row.name, edition: row.edition, status: row.status, deadline: row.deadline, deadline_text: row.deadline_text }
          : { id };
      }),
      checklist: this.checklistId ? this.checklistFor(this.checklistId) : null,
    };
  }

  /**
   * One festival's eligibility answer, with every rule it was judged on.
   *
   * @param id: The festival id.
   * @return: The answer, or {ok: false, reason} for an unknown id.
   */
  eligibility(id) {
    const festival = festivalById(id);
    if (!festival) {
      return { ok: false, reason: `No festival with the id "${id}". Use an id from get_site_state.`, field: "festival_id" };
    }
    const today = this.today().date;
    const rules = summaryRows(today).find((row) => row.id === id);
    const check = checkEligibility(festival, this.film, today);
    return {
      festival_id: id,
      name: festival.name,
      edition: festival.edition,
      status: rules.status,
      status_label: STATUS_LABEL[rules.status] || rules.status,
      deadline: rules.deadline,
      deadline_text: humanDate(rules.deadline),
      days_left: rules.days_left,
      verdict: check.verdict,
      rules_from: rules.rules_from,
      rules_checked: check.reasons,
      notes: check.notes,
      source_url: festival.source_url,
      checked_on: festival.verified_on,
    };
  }

  /**
   * The entry checklist for one festival.
   *
   * @param id: The festival id.
   * @return: The checklist, or {ok: false, reason} for an unknown id.
   */
  checklistFor(id) {
    const festival = festivalById(id);
    if (!festival) {
      return { ok: false, reason: `No festival with the id "${id}". Use an id from get_site_state.`, field: "festival_id" };
    }
    const today = this.today().date;
    const checklist = buildChecklist(festival, today);
    return {
      ...checklist,
      deadline_text: humanDate(checklist.deadline),
      source_url: festival.source_url,
      checked_on: festival.verified_on,
    };
  }

  // --- operations ----------------------------------------------------------

  /**
   * Change part of the film profile.
   *
   * Everything is checked before anything changes; a refusal leaves the page as it was.
   *
   * @param patch: The fields to change, such as {runtime_min: 31}.
   * @return: The new state, or {ok: false, reason, field}.
   */
  setFilm(patch) {
    const next = { ...this.film };
    for (const [key, value] of Object.entries(patch || {})) {
      if (!Object.hasOwn(DEFAULT_FILM, key)) {
        return { ok: false, reason: `The film has no field called "${key}".`, field: key };
      }
      if (key === "title") {
        if (typeof value !== "string" || value.trim().length === 0) {
          return { ok: false, reason: "Give the film a title.", field: "title" };
        }
        if (value.length > 80) {
          return { ok: false, reason: "The title is longer than 80 characters.", field: "title" };
        }
        next.title = value.trim();
      } else if (key === "runtime_min") {
        const runtime = Number(value);
        if (!Number.isInteger(runtime) || runtime < 1 || runtime > 600) {
          return { ok: false, reason: "The running time must be a whole number of minutes between 1 and 600.", field: "runtime_min" };
        }
        next.runtime_min = runtime;
      } else if (key === "genre") {
        if (!GENRES.some((entry) => entry.value === value)) {
          return { ok: false, reason: `Genre must be one of: ${GENRES.map((entry) => entry.value).join(", ")}.`, field: "genre" };
        }
        next.genre = value;
      } else if (key === "completed") {
        if (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value)) {
          return { ok: false, reason: "The completion date must be a year and month, like 2026-08.", field: "completed" };
        }
        const year = Number(value.slice(0, 4));
        if (year < 1950 || year > 2030) {
          return { ok: false, reason: "The completion year is outside the range this page checks, 1950 to 2030.", field: "completed" };
        }
        next.completed = value;
      } else if (key === "premiere") {
        if (!PREMIERE_STATES.some((entry) => entry.value === value)) {
          return { ok: false, reason: `Premiere status must be one of: ${PREMIERE_STATES.map((entry) => entry.value).join(", ")}.`, field: "premiere" };
        }
        next.premiere = value;
      } else if (key === "ai_used") {
        if (typeof value !== "boolean") {
          return { ok: false, reason: "ai_used must be true or false.", field: "ai_used" };
        }
        next.ai_used = value;
      }
    }
    this.film = next;
    this.render();
    return this.getState();
  }

  /**
   * Change the filters the table uses.
   *
   * @param patch: The filters to change, such as {region: "Korea"}.
   * @return: The new state, or {ok: false, reason, field}.
   */
  setFilters(patch) {
    const next = { ...this.filters };
    for (const [key, value] of Object.entries(patch || {})) {
      if (!Object.hasOwn(this.filters, key)) {
        return { ok: false, reason: `There is no filter called "${key}".`, field: key };
      }
      if (key === "fits_only") {
        if (typeof value !== "boolean") {
          return { ok: false, reason: "fits_only must be true or false.", field: "fits_only" };
        }
        next.fits_only = value;
      } else if (key === "region") {
        if (!REGIONS.some((entry) => entry.value === value)) {
          return { ok: false, reason: `Region must be one of: ${REGIONS.map((entry) => entry.value).join(", ")}.`, field: "region" };
        }
        next.region = value;
      } else if (key === "status") {
        if (!STATUSES.some((entry) => entry.value === value)) {
          return { ok: false, reason: `Status must be one of: ${STATUSES.map((entry) => entry.value).join(", ")}.`, field: "status" };
        }
        next.status = value;
      } else if (key === "search") {
        if (typeof value !== "string" || value.length > 80) {
          return { ok: false, reason: "The search text must be a string of 80 characters or fewer.", field: "search" };
        }
        next.search = value;
      }
    }
    this.filters = next;
    this.render();
    return this.getState();
  }

  /**
   * Put a festival on the shortlist. It can be taken off again with the same page, so the
   * visitor can undo it.
   *
   * @param id: The festival id, from get_site_state or the table.
   * @return: The new state, or {ok: false, reason, field}.
   */
  addToShortlist(id) {
    if (!festivalById(id)) {
      return { ok: false, reason: `No festival with the id "${id}". Use an id from get_site_state.`, field: "festival_id" };
    }
    if (this.shortlist.includes(id)) {
      return { ok: false, reason: `${festivalById(id).name} is already on the shortlist.`, field: "festival_id" };
    }
    this.shortlist = [...this.shortlist, id];
    this.render();
    return this.getState();
  }

  /**
   * Take a festival off the shortlist.
   *
   * @param id: The festival id.
   * @return: The new state, or {ok: false, reason, field}.
   */
  removeFromShortlist(id) {
    if (!festivalById(id)) {
      return { ok: false, reason: `No festival with the id "${id}". Use an id from get_site_state.`, field: "festival_id" };
    }
    if (!this.shortlist.includes(id)) {
      return { ok: false, reason: `${festivalById(id).name} is not on the shortlist.`, field: "festival_id" };
    }
    this.shortlist = this.shortlist.filter((entry) => entry !== id);
    if (this.checklistId === id) {
      this.checklistId = null;
    }
    this.render();
    return this.getState();
  }

  /**
   * Show one festival's entry checklist on the page.
   *
   * @param id: The festival id.
   * @return: The checklist, or {ok: false, reason, field}.
   */
  showChecklist(id) {
    const checklist = this.checklistFor(id);
    if (checklist.ok === false) {
      return checklist;
    }
    this.checklistId = id;
    this.render();
    return checklist;
  }

  // --- rendering -----------------------------------------------------------

  /**
   * Fill the page from the current state.
   */
  render() {
    const doc = document;
    const today = this.today();
    const todayLine = doc.getElementById("today-line");
    if (todayLine) {
      todayLine.textContent = `Today is ${today.text} (Korea). ${this.allRows().filter((row) => row.status === "open").length} of ${FESTIVALS.length} festivals are open for entries.`;
    }
    this.renderFilm();
    this.renderTable();
    this.renderShortlist();
    this.renderChecklist();
  }

  /**
   * Show the film profile in its fields, without moving the visitor's focus or caret.
   */
  renderFilm() {
    const doc = document;
    const title = doc.getElementById("film-title");
    if (title && title.value !== this.film.title) {
      title.value = this.film.title;
    }
    const runtime = doc.getElementById("film-runtime");
    if (runtime && Number(runtime.value) !== this.film.runtime_min) {
      runtime.value = String(this.film.runtime_min);
    }
    const genre = doc.getElementById("film-genre");
    if (genre && genre.value !== this.film.genre) {
      genre.value = this.film.genre;
    }
    const completed = doc.getElementById("film-completed");
    if (completed && completed.value !== this.film.completed) {
      completed.value = this.film.completed;
    }
    const premiere = doc.getElementById("film-premiere");
    if (premiere && premiere.value !== this.film.premiere) {
      premiere.value = this.film.premiere;
    }
    const ai = doc.getElementById("film-ai");
    if (ai && ai.checked !== this.film.ai_used) {
      ai.checked = this.film.ai_used;
    }
  }

  /**
   * Draw the festival table.
   */
  renderTable() {
    const doc = document;
    const body = doc.getElementById("festival-rows");
    const rows = this.visibleRows();
    if (body) {
      body.replaceChildren();
      for (const row of rows) {
        body.append(this.rowElement(row));
      }
    }
    const count = doc.getElementById("result-count");
    if (count) {
      count.textContent = `${rows.length} of ${FESTIVALS.length} festivals shown. ${this.allRows().filter((row) => row.verdict === "eligible" && row.status === "open").length} are open and take this cut.`;
    }
  }

  /**
   * Build one table row.
   *
   * @param row: A row from visibleRows().
   * @return: The tr element.
   */
  rowElement(row) {
    const doc = document;
    const tr = doc.createElement("tr");
    tr.setAttribute("data-festival-id", row.id);

    const nameCell = doc.createElement("td");
    const name = doc.createElement("span");
    name.className = "festival-name";
    name.textContent = row.name;
    const meta = doc.createElement("span");
    meta.className = "festival-meta";
    meta.textContent = `${row.name_ko} · ${row.edition} · ${row.city}`;
    nameCell.append(name, meta);
    tr.append(nameCell);

    const deadlineCell = doc.createElement("td");
    deadlineCell.textContent = row.deadline
      ? `${row.deadline_text}${row.status === "open" ? ` · ${row.days_left} days left` : ""}`
      : "Not announced";
    tr.append(deadlineCell);

    const runtimeCell = doc.createElement("td");
    runtimeCell.textContent = row.max_runtime_min ? `${row.max_runtime_min} min` : "not published";
    tr.append(runtimeCell);

    const premiereCell = doc.createElement("td");
    const premiereWord = row.premiere_required === "none" || !row.premiere_required
      ? "none"
      : `${row.premiere_required} premiere`;
    premiereCell.textContent = premiereWord.charAt(0).toUpperCase() + premiereWord.slice(1);
    tr.append(premiereCell);

    const feeCell = doc.createElement("td");
    feeCell.textContent = row.fee;
    tr.append(feeCell);

    const verdictCell = doc.createElement("td");
    const verdict = doc.createElement("span");
    verdict.className = `verdict verdict-${row.verdict}`;
    verdict.textContent = {
      eligible: `Eligible · ${STATUS_WORD[row.status] || row.status}`,
      ineligible: `Not eligible (${row.failed_rules.join(", ")})`,
      closed: "Rules met · call closed",
    }[row.verdict] || row.verdict;
    verdictCell.append(verdict);
    tr.append(verdictCell);

    const actionCell = doc.createElement("td");
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "small";
    if (row.on_shortlist) {
      button.textContent = "Remove";
      button.addEventListener("click", () => this.removeFromShortlist(row.id));
    } else {
      button.textContent = "Add";
      button.addEventListener("click", () => this.addToShortlist(row.id));
    }
    actionCell.append(button);
    tr.append(actionCell);
    return tr;
  }

  /**
   * Draw the shortlist.
   */
  renderShortlist() {
    const doc = document;
    const list = doc.getElementById("shortlist-list");
    if (list) {
      list.replaceChildren();
      for (const id of this.shortlist) {
        const row = this.allRows().find((entry) => entry.id === id);
        if (!row) {
          continue;
        }
        const item = doc.createElement("li");
        const label = doc.createElement("span");
        label.textContent = `${row.name} (${row.edition}) — ${row.deadline ? row.deadline_text : "dates not announced"}`;
        const open = doc.createElement("button");
        open.type = "button";
        open.className = "small";
        open.textContent = "Checklist";
        open.addEventListener("click", () => this.showChecklist(id));
        const remove = doc.createElement("button");
        remove.type = "button";
        remove.className = "small ghost";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => this.removeFromShortlist(id));
        item.append(label, open, remove);
        list.append(item);
      }
    }
    const hint = doc.getElementById("shortlist-hint");
    if (hint) {
      hint.textContent = this.shortlist.length
        ? "Ask the assistant for a checklist, or press Checklist on a festival."
        : "Nothing here yet. Press Add in the table, or ask the assistant to put a festival on your shortlist.";
    }
  }

  /**
   * Draw the checklist panel.
   */
  renderChecklist() {
    const doc = document;
    const panel = doc.getElementById("checklist-panel");
    if (!panel) {
      return;
    }
    if (!this.checklistId) {
      panel.hidden = true;
      return;
    }
    const checklist = this.checklistFor(this.checklistId);
    panel.hidden = false;
    const title = doc.getElementById("checklist-title");
    if (title) {
      title.textContent = checklist.festival;
    }
    const meta = doc.getElementById("checklist-meta");
    if (meta) {
      const left = checklist.days_left === null ? "no published deadline" : `${checklist.days_left} days left`;
      meta.textContent = `${checklist.edition} · ${STATUS_LABEL[checklist.status] || checklist.status} · ${left}`;
    }
    const steps = doc.getElementById("checklist-steps");
    if (steps) {
      steps.replaceChildren();
      let previousWhen = null;
      for (const step of checklist.steps) {
        const item = doc.createElement("li");
        if (step.when === previousWhen) {
          item.className = "same-when";
          item.append(step.what);
        } else {
          const when = doc.createElement("strong");
          when.textContent = `${step.when}: `;
          item.append(when, step.what);
          previousWhen = step.when;
        }
        steps.append(item);
      }
    }
  }

  /**
   * Fill the select elements and wire the visitor's own controls.
   */
  init() {
    const doc = document;
    const fill = (id, entries) => {
      const select = doc.getElementById(id);
      if (!select) {
        return;
      }
      select.replaceChildren();
      for (const entry of entries) {
        const option = doc.createElement("option");
        option.value = entry.value;
        option.textContent = entry.label;
        select.append(option);
      }
    };
    fill("film-genre", GENRES);
    fill("film-premiere", PREMIERE_STATES);
    fill("filter-region", REGIONS);
    fill("filter-status", STATUSES);

    const on = (id, event, handler) => {
      const element = doc.getElementById(id);
      if (element) {
        element.addEventListener(event, handler);
      }
    };
    on("film-title", "change", (event) => this.setFilm({ title: event.target.value }));
    on("film-runtime", "change", (event) => this.setFilm({ runtime_min: Number(event.target.value) }));
    on("film-genre", "change", (event) => this.setFilm({ genre: event.target.value }));
    on("film-completed", "change", (event) => this.setFilm({ completed: event.target.value }));
    on("film-premiere", "change", (event) => this.setFilm({ premiere: event.target.value }));
    on("film-ai", "change", (event) => this.setFilm({ ai_used: event.target.checked }));
    on("filter-search", "input", (event) => this.setFilters({ search: event.target.value }));
    on("filter-region", "change", (event) => this.setFilters({ region: event.target.value }));
    on("filter-status", "change", (event) => this.setFilters({ status: event.target.value }));
    on("filter-fits", "change", (event) => this.setFilters({ fits_only: event.target.checked }));

    this.render();
  }
}

/**
 * The page object both the page and the assistant's actions use. It is made once, when the
 * module loads, so a second copy of the state can never appear.
 */
export class App {
  static page = new ShortlistApp();
}

// Expose the ids so the action schemas use exactly the dataset's real values.
export const FESTIVAL_IDS = festivalIds();

if (typeof document !== "undefined" && typeof document.getElementById === "function") {
  App.page.init();
}
