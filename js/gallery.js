import { evaluate } from "./game.js";

/* Pure gallery rules: these functions don't read from the DOM or browser storage. */
const GLIMPSE_POINTS = [100, 80, 60, 40, 20];
const DIFFICULTY_FACTOR = { Easy: 1, Medium: 1.25, Hard: 1.5, Expert: 2 };

/* Lowest score of each tier, best first. Tier 1 has the richest frame and light. */
export const TIER_FLOORS = [100, 75, 50, 30, 0];
export const HIGHLIGHTS = 3;

/** Points for a painting of `difficulty` identified on glimpse `glimpse` (1 to 5). */
export function score(difficulty, glimpse) {
  return GLIMPSE_POINTS[glimpse - 1] * DIFFICULTY_FACTOR[difficulty];
}

/** Tier (1 to 5) that `points` earn. */
export function tierFor(points) {
  return TIER_FLOORS.findIndex((floor) => points >= floor) + 1;
}

/**
 * Fewest glimpses used to identify each painting, across all games.
 *
 * @returns {number[]} One entry per painting in catalogue order, 0 when not found.
 */
export function collectGlimpses(paintings, games) {
  const best = new Map();
  for (const game of games) {
    const { won, attempts } = evaluate(game);
    if (won)
      best.set(
        game.painting,
        Math.min(attempts, best.get(game.painting) ?? attempts),
      );
  }
  return paintings.map(({ id }) => best.get(id) ?? 0);
}

/** Identified works with their score and tier, best first. */
export function rankWorks(paintings, glimpses) {
  return paintings
    .map((painting, i) => ({ painting, glimpse: glimpses[i] }))
    .filter(({ glimpse }) => glimpse > 0)
    .map((work) => {
      const points = score(work.painting.difficulty, work.glimpse);
      return { ...work, points, tier: tierFor(points) };
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        a.glimpse - b.glimpse ||
        a.painting.title.localeCompare(b.painting.title, "en"),
    );
}

/** Pin a painting to the top works, or unpin it. The oldest pin makes room for a new one. */
export function togglePin(pins, paintingId) {
  return pins.includes(paintingId)
    ? pins.filter((id) => id !== paintingId)
    : [...pins, paintingId].slice(-HIGHLIGHTS);
}

/** Shareable code for pins: catalogue positions, so a link never names a painting. */
export function encodePins(paintings, pins) {
  return pins
    .map((id) => paintings.findIndex((painting) => painting.id === id))
    .filter((position) => position >= 0)
    .join("-");
}

/** Painting ids held in a pin code; positions outside the catalogue are ignored. */
export function decodePins(paintings, code) {
  return code
    .split("-")
    .slice(0, HIGHLIGHTS)
    .flatMap((position) => paintings[position]?.id ?? []);
}

/** Ranked works with the pinned ones moved to the front. */
export function pinnedFirst(works, pins) {
  const isPinned = ({ painting }) => pins.includes(painting.id);
  return [
    ...works.filter(isPinned),
    ...works.filter((work) => !isPinned(work)),
  ];
}

/**
 * Shareable code for a gallery: one digit per painting in catalogue order, with
 * trailing zeros dropped. Paintings appended to the catalogue later read as 0,
 * so older links stay valid as long as the order never changes.
 */
export function encodeGallery(glimpses) {
  return glimpses.join("").replace(/0+$/, "");
}

/** Glimpses held in `code` for a catalogue of `count` paintings, or null if invalid. */
export function decodeGallery(code, count) {
  if (!/^[0-5]+$/.test(code) || code.length > count) return null;
  return Array.from({ length: count }, (_, i) => Number(code[i] ?? 0));
}
