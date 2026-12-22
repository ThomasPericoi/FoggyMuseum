import { validState } from "./game.js";

/** Read a saved JSON value; malformed or unavailable data counts as missing. */
export function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** Save a value as JSON. Returns whether the browser accepted it. */
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Every valid daily or random game saved on this browser, finished or not. */
export function savedGames(paintings) {
  try {
    return Object.keys(localStorage)
      .filter((key) => /^foggymuseum:(daily:|random)/.test(key))
      .map(read)
      .filter((saved) => validState(saved, paintings, saved?.painting));
  } catch {
    return [];
  }
}
