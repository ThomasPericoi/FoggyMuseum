import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  collectGlimpses,
  decodeGallery,
  decodePins,
  encodeGallery,
  encodePins,
  pinnedFirst,
  rankWorks,
  score,
  tierFor,
  togglePin,
} from "../js/gallery.js";

const paintings = JSON.parse(
  await readFile(new URL("../data/paintings.json", import.meta.url)),
);
const LEVELS = ["Easy", "Medium", "Hard", "Expert"];

test("score grows with difficulty and shrinks with glimpses", () => {
  for (let glimpse = 1; glimpse <= 5; glimpse++)
    for (let level = 0; level < LEVELS.length; level++) {
      const points = score(LEVELS[level], glimpse);
      assert.ok(Number.isInteger(points));
      if (level) assert.ok(points > score(LEVELS[level - 1], glimpse));
      if (glimpse > 1) assert.ok(points < score(LEVELS[level], glimpse - 1));
    }
});

test("every difficulty in the catalogue is scored", () => {
  for (const { difficulty } of paintings)
    assert.ok(score(difficulty, 1) >= 100, difficulty);
});

test("a first glimpse is always top tier and difficulty can lift a tier", () => {
  for (const level of LEVELS) assert.equal(tierFor(score(level, 1)), 1);
  assert.equal(tierFor(score("Easy", 2)), 2);
  assert.equal(tierFor(score("Hard", 2)), 1);
  assert.equal(tierFor(score("Easy", 5)), 5);
});

test("only wins are collected, keeping the best of repeated paintings", () => {
  const [a, b, c] = paintings.map(({ id }) => id);
  const glimpses = collectGlimpses(paintings, [
    { painting: a, guesses: [null, null, a], gaveUp: false },
    { painting: a, guesses: [null, a], gaveUp: false },
    { painting: b, guesses: [null], gaveUp: true },
    { painting: c, guesses: [null], gaveUp: false },
  ]);
  assert.deepEqual(glimpses.slice(0, 3), [2, 0, 0]);
});

test("works are ranked best first", () => {
  const works = rankWorks(paintings, paintings.map((_, i) => i % 6));
  assert.equal(works.length, paintings.filter((_, i) => i % 6).length);
  works.reduce((previous, work) => {
    assert.ok(previous.points >= work.points);
    return work;
  });
});

test("pinned works come first and the rest keep their rank", () => {
  const works = rankWorks(paintings, paintings.map(() => 1));
  const last = works.at(-1);
  const pinned = pinnedFirst(works, [last.painting.id, "UNKNOWN"]);
  assert.deepEqual(pinned, [last, ...works.slice(0, -1)]);
});

test("pins toggle and never exceed three", () => {
  assert.deepEqual(togglePin(["a", "b"], "a"), ["b"]);
  assert.deepEqual(togglePin(["a", "b", "c"], "d"), ["b", "c", "d"]);
});

test("pin codes survive a round trip without naming the paintings", () => {
  const pins = [paintings[0].id, paintings.at(-1).id];
  const code = encodePins(paintings, pins);
  assert.match(code, /^\d+-\d+$/);
  assert.deepEqual(decodePins(paintings, code), pins);
  assert.equal(encodePins(paintings, ["UNKNOWN", paintings[5].id]), "5");
  assert.deepEqual(decodePins(paintings, ""), []);
  assert.deepEqual(decodePins(paintings, "x-9999-0"), [paintings[0].id]);
});

test("gallery codes survive a round trip and a growing catalogue", () => {
  const count = paintings.length;
  const glimpses = paintings.map((_, i) => i % 6);
  const code = encodeGallery(glimpses);
  assert.deepEqual(decodeGallery(code, count), glimpses);
  assert.deepEqual(decodeGallery(code, count + 2), [...glimpses, 0, 0]);
});

test("a truncated code only loses paintings, never changes them", () => {
  const glimpses = paintings.map((_, i) => (i % 5) + 1);
  const cut = decodeGallery(encodeGallery(glimpses).slice(0, 40), paintings.length);
  assert.deepEqual(cut.slice(0, 40), glimpses.slice(0, 40));
  assert.ok(cut.slice(40).every((glimpse) => glimpse === 0));
});

test("invalid gallery codes are rejected", () => {
  for (const code of ["", "main", "126", "1".repeat(paintings.length + 1)])
    assert.equal(decodeGallery(code, paintings.length), null);
});
