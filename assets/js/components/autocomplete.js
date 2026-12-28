import { countryLabels } from "../countries.js";

/*____________________________________ AUTOCOMPLETE ____________________________________*/

export function createAutocomplete(root, { findMatches, onSelect }) {
  const byId = (id) => root.querySelector(`#${id}`);
  let matches = [],
    selected = null,
    active = -1,
    enabled = false,
    touchSelectionPending = false,
    touchSelectionTimer;

  function closeSuggestions() {
    clearTimeout(touchSelectionTimer);
    touchSelectionPending = false;
    byId("suggestions").hidden = true;
    byId("guess-dismiss").hidden = true;
    byId("guess").setAttribute("aria-expanded", "false");
    byId("guess").removeAttribute("aria-activedescendant");
    active = -1;
  }
  function highlight(index) {
    active = index;
    [...byId("suggestions").children].forEach((el, i) =>
      el.setAttribute("aria-selected", String(i === active)),
    );
    const el = byId("suggestions").children[active];
    if (el) {
      byId("guess").setAttribute("aria-activedescendant", el.id);
      el.scrollIntoView({ block: "nearest" });
    }
  }
  function choose(index) {
    if (!enabled || !matches[index]) return;
    selected = matches[index].id;
    byId("guess").value = matches[index].title;
    closeSuggestions();
    onSelect(selected);
    byId("hint").textContent =
      `${matches[index].artist} · ${matches[index].countries.map(({ name }) => name).join(", ")} · ${matches[index].date} · ${matches[index].movement}`;
  }
  function suggest() {
    if (!enabled) return;
    selected = null;
    onSelect(null);
    matches = findMatches(byId("guess").value);
    byId("suggestions").replaceChildren();
    active = -1;
    byId("guess").removeAttribute("aria-activedescendant");
    for (const [i, p] of matches.entries()) {
      const item = document.createElement("li");
      item.id = `option-${i}`;
      item.role = "option";
      item.setAttribute("aria-selected", "false");
      const title = document.createElement("span");
      title.textContent = p.title;
      const detail = document.createElement("small");
      detail.append(
        `${p.artist} · `,
        ...countryLabels(p.countries),
        ` · ${p.date} · ${p.movement}`,
      );
      item.append(title, detail);
      let touchPointerId;
      item.onpointerdown = (event) => {
        if (event.pointerType === "touch") {
          clearTimeout(touchSelectionTimer);
          touchSelectionPending = true;
          touchPointerId = event.pointerId;
        } else event.preventDefault();
      };
      item.onpointerup = (event) => {
        if (event.pointerType !== "touch" || touchPointerId !== event.pointerId)
          return;
        touchPointerId = null;
        touchSelectionTimer = setTimeout(() => {
          touchSelectionPending = false;
          if (document.activeElement !== byId("guess")) closeSuggestions();
        }, 1000);
      };
      item.onpointercancel = () => {
        touchPointerId = null;
        clearTimeout(touchSelectionTimer);
        touchSelectionPending = false;
        if (document.activeElement !== byId("guess")) closeSuggestions();
      };
      item.onpointermove = () => highlight(i);
      item.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        clearTimeout(touchSelectionTimer);
        touchSelectionPending = false;
        choose(i);
      };
      byId("suggestions").append(item);
    }
    byId("suggestions").hidden = !matches.length;
    byId("guess-dismiss").hidden = !matches.length;
    byId("guess").setAttribute("aria-expanded", String(!!matches.length));
    byId("hint").textContent = matches.length
      ? "Select a painting from the collection."
      : "No matching paintings. Try an artist, country, style or another title.";
  }
  byId("guess-dismiss").addEventListener("pointerdown", (event) => {
    event.preventDefault();
  });
  byId("guess-dismiss").addEventListener("click", () => {
    closeSuggestions();
    byId("guess").blur();
  });
  byId("guess").addEventListener("input", suggest);
  byId("guess").addEventListener("focus", () => {
    if (!selected) suggest();
  });
  byId("guess").addEventListener("blur", () => {
    // Let a touch selection finish before the blur closes the list.
    setTimeout(() => {
      if (
        !touchSelectionPending &&
        document.activeElement !== byId("guess-dismiss")
      ) closeSuggestions();
    }, 0);
  });
  byId("guess").addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeSuggestions();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (byId("suggestions").hidden) suggest();
      if (matches.length)
        highlight(
          active < 0
            ? e.key === "ArrowDown"
              ? 0
              : matches.length - 1
            : (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
            matches.length,
        );
    } else if (e.key === "Enter" && !byId("suggestions").hidden && active >= 0) {
      e.preventDefault();
      choose(active);
    }
  });

  return {
    reset() {
      selected = null;
      matches = [];
      byId("guess").value = "";
      closeSuggestions();
      onSelect(null);
    },
    setEnabled(value) {
      enabled = value;
      byId("guess").disabled = !value;
      if (!value) closeSuggestions();
    },
  };
}
