/*____________________________________ IMAGE REVEAL ____________________________________*/

export const BLUR = [30, 21, 13, 6, 2];
export const BLUR_SCALE = { Easy: 1.25, Medium: 1, Hard: 0.75, Expert: 0.55 };

/*____________________________________ SEARCH NORMALIZATION ____________________________________*/

const normalize = (value) =>
  String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/*____________________________________ EXHIBITION CALENDAR ____________________________________*/

export function validDate(date) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  );
}
export function dateInZone(timezone, now = Date.now()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type).value)
    .join("-");
}
export function nextDailyTime(timezone, now = Date.now()) {
  const today = dateInZone(timezone, now);
  let low = now,
    high = now + 48 * 3600000;
  // Binary-search the next local date boundary; its elapsed length varies with DST.
  while (high - low > 1) {
    const middle = Math.floor((high + low) / 2);
    if (dateInZone(timezone, middle) === today) low = middle;
    else high = middle;
  }
  return high;
}
export function exhibitionNumber(date, startDate) {
  return (
    Math.floor((Date.parse(date) - Date.parse(startDate)) / 86400000) + 1
  );
}

/*____________________________________ GAME RULES ____________________________________*/

export function dailyPainting({ rotation, startDate }, date) {
  return rotation[(exhibitionNumber(date, startDate) - 1) % rotation.length];
}
export function evaluate(state) {
  const won = state.guesses.includes(state.painting);
  return {
    won,
    finished: won || state.gaveUp || state.guesses.length >= 5,
    attempts: state.guesses.length,
  };
}
export function submit(state, id, paintings) {
  // Ignore finished games, unknown works and duplicate guesses without mutating state.
  if (
    evaluate(state).finished ||
    (id !== null &&
      (!paintings.some((p) => p.id === id) || state.guesses.includes(id)))
  )
    return state;
  return { ...state, guesses: [...state.guesses, id] };
}

/*____________________________________ PAINTING SEARCH ____________________________________*/

const matchesCountry = ({ countries }, term) =>
  countries.some(({ name, demonyms }) =>
    normalize([name, ...demonyms].join(" "))
      .split(" ")
      .some((word) => word.startsWith(term)),
  );

export function search(paintings, query, guesses = []) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return paintings
    .filter(
      (p) =>
        !guesses.includes(p.id) &&
        terms.every(
          (term) =>
            normalize(
              [p.title, p.artist, p.date, p.movement, ...p.aliases].join(" "),
            ).includes(term) || matchesCountry(p, term),
        ),
    )
    .sort(
      (a, b) =>
        a.title.localeCompare(b.title, "en", { sensitivity: "base" }) ||
        a.id.localeCompare(b.id),
    );
}

/*____________________________________ SAVED GAME VALIDATION ____________________________________*/

export function validState(state, paintings, expected) {
  if (
    !state ||
    !paintings.some((painting) => painting.id === expected) ||
    state.painting !== expected ||
    !Array.isArray(state.guesses) ||
    state.guesses.length > 5 ||
    typeof state.gaveUp !== "boolean"
  )
    return false;
  const ids = state.guesses.filter((id) => id !== null);
  return (
    ids.every((id) => paintings.some((p) => p.id === id)) &&
    new Set(ids).size === ids.length &&
    (!ids.includes(expected) || state.guesses.at(-1) === expected)
  );
}
