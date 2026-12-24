/*____________________________________ HISTORY ____________________________________*/

const byId = (id) => document.getElementById(id);

export function renderHistory(state, painting, paintings) {
  byId("history").replaceChildren();
  state.guesses.forEach((id, i) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `0${i + 1}  ${id ? paintings.find((p) => p.id === id).title : "Glimpse skipped"}`;
    const result = document.createElement("span");
    result.textContent = id === painting.id ? "Identified" : "—";
    li.append(name, result);
    byId("history").append(li);
  });
}
