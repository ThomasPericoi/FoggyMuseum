import { evaluate } from "./game.js";

/*____________________________________ SCORING AND TIERS ____________________________________*/

const GLIMPSE_POINTS = [100, 80, 60, 40, 20];
const DIFFICULTY_FACTOR = { Easy: 1, Medium: 1.25, Hard: 1.5, Expert: 2 };

/* Tier floors are ordered best first; tier 1 has the richest frame and light. */
export const TIER_FLOORS = [100, 75, 50, 30, 0];
export const HIGHLIGHTS = 3;

function score(difficulty, glimpse) {
  return GLIMPSE_POINTS[glimpse - 1] * DIFFICULTY_FACTOR[difficulty];
}

function tierFor(points) {
  return TIER_FLOORS.findIndex((floor) => points >= floor) + 1;
}

/*____________________________________ GAME HISTORY AND RANKING ____________________________________*/

/** Fewest glimpses used to identify each painting, across all games. */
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

/*____________________________________ PINNED WORKS ____________________________________*/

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

export function pinnedFirst(works, pins) {
  const isPinned = ({ painting }) => pins.includes(painting.id);
  return [
    ...works.filter(isPinned),
    ...works.filter((work) => !isPinned(work)),
  ];
}

/*____________________________________ SHAREABLE GALLERY LINKS ____________________________________*/

/**
 * One digit per painting in catalogue order, with trailing zeros dropped.
 * Appended paintings read as 0, so old links remain valid while order is stable.
 */
export function encodeGallery(glimpses) {
  return glimpses.join("").replace(/0+$/, "");
}

/** Glimpses held in `code` for a catalogue of `count` paintings, or null if invalid. */
export function decodeGallery(code, count) {
  if (!/^[0-5]+$/.test(code) || code.length > count) return null;
  return Array.from({ length: count }, (_, i) => Number(code[i] ?? 0));
}
