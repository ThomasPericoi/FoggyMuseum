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

export function dailyPainting({ rotation, startDate }, date) {
  return rotation[(exhibitionNumber(date, startDate) - 1) % rotation.length];
}
