/*____________________________________ ATTEMPTS ____________________________________*/

const byId = (id) => document.getElementById(id);

export function renderAttempts(state, painting, { won, finished, attempts }) {
  byId("attempts").replaceChildren();
  for (let i = 0; i < 5; i++) {
    const dot = document.createElement("span");
    dot.className = `attempt${i < attempts ? (state.guesses[i] === painting.id ? " won" : " used") : ""}`;
    dot.setAttribute("aria-hidden", "true");
    byId("attempts").append(dot);
  }
  byId("attempts").setAttribute(
    "aria-label",
    `${attempts} of 5 attempts used${won ? ", painting identified" : ""}`,
  );
  byId("attempt-label").textContent = finished
    ? won
      ? `Identified in ${attempts} of 5`
      : "The full picture"
    : `Glimpse ${attempts + 1} of 5`;
}
