// The festival calendar this site publishes.
//
// Every row below was read from the festival's own published rules or call for entries,
// and carries the address it came from plus the date it was checked. A field the source
// did not publish is null here; it is never filled with a guess. Where a festival has not
// announced its next edition yet, `submission` is null and `last_edition_rules` records
// what the previous edition asked for, so the planner can say "not announced" instead of
// inventing a date.
//
// This file is the whole dataset. The page, the site actions and the action bridge all read
// it from here, so there is one copy of the rules.

export const TODAY_FALLBACK = "2026-12-11";

export const FESTIVALS = [
  {
    id: "bisff-2027",
    name: "Busan International Short Film Festival",
    name_ko: "부산국제단편영화제",
    edition: "44th, 2027",
    city: "Busan",
    country: "Korea",
    region: "Korea",
    sections: ["International Competition", "Korean Competition", "AI Competition"],
    festival_dates: { start: "2027-04-22", end: "2027-04-27" },
    submission: {
      opens: "2026-10-12",
      deadline: "2027-01-11",
      deadline_time: "23:59",
      timezone: "Asia/Seoul",
      channels: ["FilmFreeway", "Festhome", "ShortfilmDepot (international only)", "email for 10+ films"],
    },
    fee: {
      currency: "EUR",
      final: 15,
      early_bird: { amount: 11, until: "2026-11-08" },
      korean_competition_final: 13,
      ai_competition_final: 15,
      note: "The submission platform charges its own service fee on top of the entry fee.",
    },
    max_runtime_min: 30,
    max_runtime_inclusive: false,
    runtime_note: "Under 30 minutes including credits (29:59 at most).",
    completed_after: "2026-01-01",
    genres: "any",
    documentary_only: false,
    premiere_required: "korea",
    premiere_note: "Korea premiere for the International Competition; the Korean Competition has no premiere rule.",
    required_materials: [
      "Screening file (max 5 GB), identical to the film to be screened",
      "1 director photo",
      "3 film stills",
      "1 official poster",
      "Basic film information, director's biography and awards history, entered truthfully",
    ],
    notification: "2027-03-05",
    screening_copy: "DCP or ProRes 422 MOV with an English SRT subtitle file, delivered by 2027-03-23",
    awards: "Grand Prize winners in both competitions are submitted for Academy Award short film consideration; KRW 26,000,000 in total prizes",
    source_url: "https://bisff.org/page/?pid=recruitment01",
    verified_on: "2026-12-11",
    notes: "A new AI Competition runs in 2027 for films made with generative AI in part or whole.",
  },
  {
    id: "jeonju-2027",
    name: "Jeonju International Film Festival — Korean Short Competition",
    name_ko: "전주국제영화제 한국단편경쟁",
    edition: "28th, 2027",
    city: "Jeonju",
    country: "Korea",
    region: "Korea",
    sections: ["Korean Competition", "Korean Short Competition", "Non-competition", "Regional call"],
    festival_dates: { start: "2027-04-28", end: "2027-05-07" },
    submission: {
      opens: "2026-11-04",
      deadline: "2027-01-04",
      deadline_time: "17:00",
      timezone: "Asia/Seoul",
      channels: ["entry.jeonjufest.kr (online only)"],
    },
    fee: null,
    max_runtime_min: 40,
    max_runtime_inclusive: false,
    runtime_note: "Under 40 minutes counts as a short; 40 minutes or more is a feature.",
    completed_after: "2026-01-01",
    genres: "any",
    documentary_only: false,
    premiere_required: "korea",
    premiere_note: "Korean premiere or better: the film must not have been screened in Korea.",
    required_materials: [
      "Online entry form on entry.jeonjufest.kr",
      "Screening copy identical to the final film, as a private or password-protected Vimeo or drive link",
    ],
    notification: "March 2027, on the festival website",
    screening_copy: null,
    awards: "Not published in the call for entries",
    source_url: "https://2026archive.jeonjufest.kr/community/news/view.asp?idx=9705",
    verified_on: "2026-12-11",
    notes: "The entry fee is not stated in the call for entries; the form states it, if any.",
  },
  {
    id: "clermont-2027",
    name: "Clermont-Ferrand International Short Film Festival",
    name_ko: "클레르몽페랑 국제단편영화제",
    edition: "49th, 2027",
    city: "Clermont-Ferrand",
    country: "France",
    region: "International",
    sections: ["International Competition", "National Competition", "Lab Competition", "XR Competition"],
    festival_dates: { start: "2027-01-29", end: "2027-02-06" },
    submission: {
      opens: "2026-05-01",
      deadline: "2026-09-24",
      deadline_time: "23:59",
      timezone: "Europe/Paris",
      channels: ["ShortfilmDepot only"],
    },
    fee: {
      currency: "EUR",
      final: 13,
      early_bird: null,
      korean_competition_final: null,
      ai_competition_final: null,
      note: "Flat EUR 13 plus delivery cost of one ShortfilmDepot stamp; no early-bird discount.",
    },
    max_runtime_min: 40,
    max_runtime_inclusive: true,
    runtime_note: "40 minutes at most.",
    completed_after: "2025-10-01",
    genres: "fiction, documentary, experimental, animation",
    documentary_only: false,
    premiere_required: "none",
    premiere_note: "No premiere status required, but films not yet shown are looked on favourably.",
    required_materials: [
      "One still from the film for publications",
      "One photo of the director",
      "Dialogue list in the original language plus a French or English translation",
      "Uploaded video file; preview links are not accepted",
      "Disclosure of any generative AI used in the making of the film",
    ],
    notification: "By the end of December 2026",
    screening_copy: "DCP",
    awards: "Grand Prix in the International Competition; the festival is an Academy-qualifying festival",
    source_url: "https://www.lecourt-clermont.org/en/pros/submit-a-film/",
    verified_on: "2026-12-11",
    notes: "Submissions for the 2027 edition closed on 24 September 2026; the next window opens in May 2027 for the 2028 edition.",
  },
  {
    id: "bifan-2027",
    name: "Bucheon International Fantastic Film Festival — short films",
    name_ko: "부천국제판타스틱영화제 단편",
    edition: "31st, 2027",
    city: "Bucheon",
    country: "Korea",
    region: "Korea",
    sections: ["Bucheon Choice: Shorts", "Korean Fantastic: Shorts"],
    festival_dates: null,
    submission: null,
    last_edition_rules: {
      edition: "30th, 2026",
      opens: "2026-01-01",
      deadline: "2026-04-07",
      deadline_time: "24:00",
      timezone: "Asia/Seoul",
      max_runtime_min: 50,
      completed_after: "2025-01-01",
      premiere_required: "korea",
      genres:
        "horror, thriller, fantasy, science fiction, noir, comedy, fake documentary, melodrama, coming-of-age, family, hybrid and experimental films",
      note: "The 31st edition (July 2027) had not opened its call for entries when this page was checked.",
    },
    fee: null,
    max_runtime_min: 50,
    max_runtime_inclusive: false,
    runtime_note: "Under 50 minutes counts as a short (2026 edition rule).",
    completed_after: "2025-01-01",
    genres: "genre and experimental cinema",
    documentary_only: false,
    premiere_required: "korea",
    premiere_note: "The film must not have been screened in Korea (2026 edition rule).",
    required_materials: [
      "Online entry form on the festival's submission site",
      "Screening file",
    ],
    notification: "May, on the festival website",
    screening_copy: null,
    awards: null,
    source_url: "https://www.fnnews.com/news/202601021322056476",
    verified_on: "2026-12-11",
    notes: "Dates and rules above belong to the 2026 edition because the 2027 call has not been published.",
  },
  {
    id: "dmzdocs-2027",
    name: "DMZ International Documentary Film Festival — Korean Competition",
    name_ko: "DMZ국제다큐멘터리영화제 한국경쟁",
    edition: "19th, 2027",
    city: "Goyang and Paju",
    country: "Korea",
    region: "Korea",
    sections: ["International Competition", "Frontier", "Korean Competition"],
    festival_dates: null,
    submission: null,
    last_edition_rules: {
      edition: "18th, 2026",
      opens: "2026-03-04",
      deadline: "2026-05-22",
      deadline_time: "17:00",
      timezone: "Asia/Seoul",
      max_runtime_min: 40,
      completed_after: "2025-01-01",
      premiere_required: "world",
      genres: "documentary only",
      note: "The 19th edition (September 2027) had not opened its call for entries when this page was checked.",
    },
    fee: {
      currency: "KRW",
      final: 0,
      early_bird: null,
      korean_competition_final: 0,
      ai_competition_final: null,
      note: "Entry is free of charge (2026 edition rule).",
    },
    max_runtime_min: 40,
    max_runtime_inclusive: true,
    runtime_note: "A short is 40 minutes or less (2026 edition rule).",
    completed_after: "2025-01-01",
    genres: "documentary",
    documentary_only: true,
    premiere_required: "world",
    premiere_note: "World premiere: no screenings anywhere before the festival opens (2026 edition rule).",
    required_materials: [
      "Online entry form on entry.dmzdocs.com",
      "Preview link of the film, identical to the final screening copy",
    ],
    notification: "July, for the films that reach the final round",
    screening_copy: "DCP, ProRes 422 HQ MOV, MP4 or Blu-ray, with English subtitles for non-English films",
    awards: "Korean Competition short Grand Prize KRW 10,000,000",
    source_url: "https://entry.dmzdocs.com/kor/addon/00000013/submission_rules.asp",
    verified_on: "2026-12-11",
    notes: "Dates and rules above belong to the 2026 edition because the 2027 call has not been published.",
  },
];

// The film the visitor is planning a season for. The page starts from these values and the
// visitor can change every one of them.
export const DEFAULT_FILM = {
  title: "Untitled short",
  runtime_min: 24,
  genre: "drama",
  completed: "2026-08",
  premiere: "none",
  ai_used: false,
};

export const GENRES = [
  { value: "drama", label: "Drama / fiction" },
  { value: "documentary", label: "Documentary" },
  { value: "animation", label: "Animation" },
  { value: "experimental", label: "Experimental" },
  { value: "genre", label: "Genre (horror, SF, thriller)" },
];

export const PREMIERE_STATES = [
  { value: "none", label: "Not screened anywhere yet" },
  { value: "outside_korea", label: "Screened outside Korea only" },
  { value: "korea", label: "Already screened in Korea" },
];

// Premiere requirement of a festival, from least to most demanding.
const PREMIERE_RANK = { korea: 1, world: 2 };
const FILM_PREMIERE_RANK = { korea: 1, outside_korea: 2, none: 3 };

/**
 * The festival's own open window, as the page shows it on a given day.
 *
 * @param festival: One row of FESTIVALS.
 * @param today: Today's date as YYYY-MM-DD.
 * @return: "open", "closed" or "not_announced".
 */
export function statusOf(festival, today) {
  if (!festival.submission) {
    return "not_announced";
  }
  if (today > festival.submission.deadline) {
    return "closed";
  }
  if (festival.submission.opens && today < festival.submission.opens) {
    return "opens_later";
  }
  return "open";
}

/**
 * Whole days from today to a date, counted in calendar days.
 *
 * @param from: A YYYY-MM-DD date.
 * @param to: A YYYY-MM-DD date.
 * @return: The number of days, negative when the date has passed.
 */
export function daysBetween(from, to) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  return Math.round((end - start) / 86400000);
}

/**
 * The rules in force for a festival right now.
 *
 * A festival that has not announced its next edition is judged against the rules of its
 * last edition, and the result says so.
 *
 * @param festival: One row of FESTIVALS.
 * @return: The rules object, with a flag for whether they are the last edition's.
 */
export function rulesOf(festival) {
  if (festival.submission) {
    return { ...festival, from_last_edition: false };
  }
  const last = festival.last_edition_rules || {};
  return {
    ...festival,
    max_runtime_min: last.max_runtime_min ?? festival.max_runtime_min,
    max_runtime_inclusive: last.max_runtime_inclusive ?? festival.max_runtime_inclusive,
    completed_after: last.completed_after ?? festival.completed_after,
    premiere_required: last.premiere_required ?? festival.premiere_required,
    genres: last.genres ?? festival.genres,
    deadline: last.deadline ?? null,
    from_last_edition: true,
  };
}

/**
 * Check one film against one festival's published rules.
 *
 * Every rule produces a pass or a fail with the reason, so the visitor can see what to fix
 * rather than only a verdict. A rule the festival did not publish is not checked.
 *
 * @param festival: One row of FESTIVALS.
 * @param film: The film profile, as the page holds it.
 * @param today: Today's date as YYYY-MM-DD.
 * @return: {verdict, reasons: [{rule, ok, detail}], notes: [string]}
 */
export function checkEligibility(festival, film, today) {
  const day = typeof today === "string" ? today : (today && today.date) || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new Error("checkEligibility needs today as a YYYY-MM-DD date.");
  }
  const rules = rulesOf(festival);
  const status = statusOf(festival, day);
  const reasons = [];

  if (rules.max_runtime_min !== null && rules.max_runtime_min !== undefined) {
    const inclusive = festival.max_runtime_inclusive === true;
    const ok = inclusive
      ? film.runtime_min <= rules.max_runtime_min
      : film.runtime_min < rules.max_runtime_min;
    reasons.push({
      rule: "runtime",
      ok,
      detail: ok
        ? `${film.runtime_min} min against the ${rules.max_runtime_min} min limit (${rules.runtime_note})`
        : `${film.runtime_min} min is over the ${rules.max_runtime_min} min limit (${rules.runtime_note})`,
    });
  }

  if (rules.completed_after) {
    const completed = `${film.completed}-01`;
    const ok = completed >= rules.completed_after;
    reasons.push({
      rule: "completion",
      ok,
      detail: ok
        ? `Completed ${film.completed}, after the ${rules.completed_after} cut-off`
        : `Completed ${film.completed}, before the ${rules.completed_after} cut-off`,
    });
  }

  if (rules.documentary_only) {
    const ok = film.genre === "documentary";
    reasons.push({
      rule: "genre",
      ok,
      detail: ok
        ? "A documentary, which is the only kind this section takes"
        : `This section takes documentaries only; the film is listed as ${film.genre}`,
    });
  }

  if (rules.premiere_required && rules.premiere_required !== "none") {
    const needed = PREMIERE_RANK[rules.premiere_required] || 0;
    const have = FILM_PREMIERE_RANK[film.premiere] || 0;
    const ok = have >= needed;
    reasons.push({
      rule: "premiere",
      ok,
      detail: ok
        ? `${rules.premiere_required} premiere requirement met (${rules.premiere_note})`
        : `${rules.premiere_required} premiere required and the film has already been shown (${rules.premiere_note})`,
    });
  }

  const failed = reasons.filter((reason) => !reason.ok).length;
  let verdict;
  if (status === "closed") {
    verdict = "closed";
  } else if (failed > 0) {
    verdict = "ineligible";
  } else {
    verdict = "eligible";
  }

  const notes = [];
  if (rules.from_last_edition) {
    notes.push(`The ${festival.edition} call has not been published; judged against the ${rules.last_edition_rules.edition} rules.`);
  }
  if (festival.fee === null) {
    notes.push("The entry fee is not published yet.");
  }
  return { verdict, reasons, notes };
}

/**
 * The steps to enter one festival, in the order they have to happen.
 *
 * Everything here comes from the festival's published call and rules; a step that a
 * festival does not publish is left out instead of guessed.
 *
 * @param festival: One row of FESTIVALS.
 * @param today: Today's date as YYYY-MM-DD.
 * @return: {festival, status, deadline, days_left, steps: [{when, what}]}
 */
export function buildChecklist(festival, today) {
  const day = typeof today === "string" ? today : (today && today.date) || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new Error("buildChecklist needs today as a YYYY-MM-DD date.");
  }
  const status = statusOf(festival, day);
  const rules = rulesOf(festival);
  const deadline = festival.submission ? festival.submission.deadline : rules.deadline;
  const steps = [];

  for (const material of festival.required_materials || []) {
    steps.push({ when: "before you submit", what: `Prepare: ${material}` });
  }
  if (festival.fee && festival.fee.final > 0) {
    steps.push({
      when: "before you submit",
      what: `Pay the ${festival.fee.currency} ${festival.fee.final} entry fee. ${festival.fee.note}`,
    });
  }
  if (festival.submission) {
    steps.push({
      when: `by ${deadline} ${festival.submission.deadline_time} ${festival.submission.timezone}`,
      what: `Submit through ${festival.submission.channels.join(", ")}.`,
    });
    steps.push({
      when: "after submitting",
      what: "Keep the confirmation the submission platform sends; the festival does not accept changes to the screening file after submission.",
    });
  } else {
    steps.push({
      when: "when the call opens",
      what: `Watch the festival's site: the ${festival.edition} call has not opened. The last edition closed on ${rules.deadline}.`,
    });
  }
  if (festival.notification) {
    steps.push({ when: festival.notification, what: "Selection results are announced." });
  }
  if (festival.screening_copy) {
    steps.push({ when: "if selected", what: `Send the screening copy: ${festival.screening_copy}` });
  }

  return {
    festival: festival.name,
    edition: festival.edition,
    status,
    deadline,
    days_left: deadline ? daysBetween(day, deadline) : null,
    steps,
  };
}

/**
 * The rows the page shows, with the columns the table and the planner talk about.
 *
 * @param today: Today's date as YYYY-MM-DD.
 * @return: One plain object per festival.
 */
export function summaryRows(today) {
  return FESTIVALS.map((festival) => {
    const rules = rulesOf(festival);
    const status = statusOf(festival, today);
    const deadline = festival.submission ? festival.submission.deadline : null;
    return {
      id: festival.id,
      name: festival.name,
      name_ko: festival.name_ko,
      edition: festival.edition,
      city: `${festival.city}, ${festival.country}`,
      region: festival.region,
      status,
      deadline,
      days_left: deadline ? daysBetween(today, deadline) : null,
      max_runtime_min: rules.max_runtime_min,
      premiere_required: rules.premiere_required,
      fee: !festival.fee
        ? "not published"
        : festival.fee.final === 0
          ? "free"
          : `${festival.fee.currency} ${festival.fee.final}`,
      rules_from: rules.from_last_edition ? `last edition (${festival.last_edition_rules.edition})` : "current call",
      url: festival.source_url,
    };
  });
}

/**
 * Today's date in Korea, as YYYY-MM-DD, plus the same day written out for a model.
 *
 * @return: {date, weekday, text}
 */
export function todayInKorea() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const get = (type) => (parts.find((part) => part.type === type) || {}).value || "";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  return { date, weekday: get("weekday"), text: `${get("weekday")}, ${date}` };
}

/**
 * A festival by its id.
 *
 * @param id: The festival id.
 * @return: The row, or undefined.
 */
export function festivalById(id) {
  return FESTIVALS.find((festival) => festival.id === id);
}

/**
 * Every festival id, for the argument schemas the model gets.
 *
 * @return: The ids.
 */
export function festivalIds() {
  return FESTIVALS.map((festival) => festival.id);
}
