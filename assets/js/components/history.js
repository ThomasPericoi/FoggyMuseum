/*____________________________________ HISTORY ____________________________________*/

export function renderHistory(root, state, painting, paintings) {
  root.replaceChildren();
  state.guesses.forEach((id, i) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `0${i + 1}  ${id ? paintings.find((p) => p.id === id).title : "Glimpse skipped"}`;
    const result = document.createElement("span");
    result.textContent = id === painting.id ? "Identified" : "—";
    li.append(name, result);
    root.append(li);
  });
}
