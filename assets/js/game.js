/*____________________________________ IMAGE REVEAL ____________________________________*/

export const BLUR = [30, 21, 13, 6, 2];
export const BLUR_SCALE = { Easy: 1.25, Medium: 1, Hard: 0.75, Expert: 0.55 };

/*____________________________________ GAME RULES ____________________________________*/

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
