import { validState } from "./game.js";

/*____________________________________ LOCAL STORAGE ____________________________________*/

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

/*____________________________________ SAVED GAMES ____________________________________*/

/** Every valid game saved on this browser, finished or not, optionally of a single mode. */
export function savedGames(paintings, mode = "") {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(`foggymuseum:${mode}`))
      .map(read)
      .filter((saved) => validState(saved, paintings, saved?.painting));
  } catch {
    return [];
  }
}

/** Clear only Random saves; Daily games and gallery pins remain untouched. */
export function resetRandom() {
  try {
    Object.keys(localStorage)
      .filter((key) => key === "foggymuseum:random" || key.startsWith("foggymuseum:random:"))
      .forEach((key) => localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
