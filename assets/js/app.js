import { renderHistory } from "./components/history.js";
import { renderAttempts } from "./components/attempts.js";
import { countryLabels } from "./components/countries.js";
import { renderMuseumLabel } from "./components/museum-label.js";
import {
  BLUR,
  BLUR_SCALE,
  validDate,
  dateInZone,
  nextDailyTime,
  exhibitionNumber,
  dailyPainting,
  evaluate,
  submit,
  search,
  validState,
} from "./game.js";
import { FRAME_COUNT, frameFor } from "./frames.js";
import { loadCollection } from "./collection.js";
import { read, savedGames, write as store } from "./storage.js";
import { copyText, linkValue } from "./share.js";
import { initializeIcons, setIcon } from "./components/icon.js";

initializeIcons();

/*____________________________________ ASCII CONSOLE ART ____________________________________*/

if (globalThis.AsciiPrinter) {
  globalThis.AsciiPrinter.printRandom("art");
}

/*____________________________________ STATE AND BROWSER STORAGE ____________________________________*/

const byId = (id) => document.getElementById(id);
for (const image of [byId("painting"), byId("artwork-fullscreen")]) {
  image.addEventListener("contextmenu", (event) => event.preventDefault());
  image.addEventListener("dragstart", (event) => event.preventDefault());
}

let paintings,
  daily,
  state,
  painting,
  storageKey,
  mode,
  date,
  matches = [],
  selected = null,
  active = -1,
  touchSelectionPending = false,
  touchSelectionTimer,
  imageReady = false;
function write(key, value) {
  if (!store(key, value)) byId("storage-warning").hidden = false;
}
const announce = (message) => {
  byId("feedback").textContent = message;
};

/*____________________________________ DIALOGS AND NAVIGATION ____________________________________*/

byId("help-open").onclick = () => byId("help-dialog").showModal();

try {
  localStorage.removeItem("foggymuseum:results");
} catch {
  // Storage may be disabled; the game still works for the current visit.
}
for (const button of document.querySelectorAll("[data-close]"))
  button.onclick = () => button.closest("dialog").close();
byId("give-up").onclick = () => byId("giveup-dialog").showModal();
byId("confirm-giveup").onclick = () => {
  byId("giveup-dialog").close();
  if (!state || !imageReady || evaluate(state).finished) return;
  state.gaveUp = true;
  saveAndRender();
  byId("reveal").focus({ preventScroll: true });
};
byId("daily-link").onclick = () => {
  if (daily) byId("daily-link").href = `?daily=${dateInZone(daily.timezone)}`;
};

/*____________________________________ RANDOM SELECTION AND STABLE CHALLENGE LINKS ____________________________________*/

function randomPool(excludeId) {
  // Avoid drawing the current work or any painting with a finished game on this browser.
  const finished = new Set();
  if (state && evaluate(state).finished) finished.add(state.painting);
  for (const saved of savedGames(paintings))
    if (evaluate(saved).finished) finished.add(saved.painting);
  return paintings.filter(
    (item) => item.id !== excludeId && !finished.has(item.id),
  );
}
function openRandomPainting(event) {
  event?.preventDefault();
  if (!Array.isArray(paintings) || !paintings.length) return;
  const pool = randomPool(painting?.id);
  if (!pool.length) {
    announce(
      "No new paintings left to draw. You can still revisit a challenge through its shared link.",
    );
    return;
  }
  const next = pool[Math.floor(Math.random() * pool.length)];
  location.href = `?${new URLSearchParams({ painting: next.shareId })}`;
}
byId("next-random").onclick = openRandomPainting;
byId("random-link").onclick = openRandomPainting;
byId("change-random").onclick = openRandomPainting;
function challengeURL() {
  // Build links from the active challenge, not from unrelated query parameters.
  const url = new URL(location.href);
  url.search = new URLSearchParams(
    mode === "daily" ? { daily: date } : { painting: painting.shareId },
  );
  url.hash = "";
  return url.href;
}
async function copyAndAnnounce(text, message, output, status) {
  status.textContent = "";
  const copied = await copyText(text, output);
  status.textContent = copied
    ? message
    : "Copy the selected text to share this challenge.";
}
byId("copy-link").onclick = () =>
  copyAndAnnounce(
    challengeURL(),
    "Link copied. Your friends will see the same painting.",
    byId("link-output"),
    byId("link-feedback"),
  );

/*____________________________________ SEARCH AND KEYBOARD INTERACTION ____________________________________*/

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
  if (!imageReady || !matches[index]) return;
  selected = matches[index].id;
  byId("guess").value = matches[index].title;
  closeSuggestions();
  byId("submit").disabled = false;
  byId("hint").textContent =
    `${matches[index].artist} · ${matches[index].countries.map(({ name }) => name).join(", ")} · ${matches[index].date} · ${matches[index].movement}`;
}
function suggest() {
  if (!state || !imageReady || evaluate(state).finished) return;
  selected = null;
  byId("submit").disabled = true;
  matches = search(paintings, byId("guess").value, state.guesses);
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
byId("guess-form").onsubmit = (e) => {
  e.preventDefault();
  if (selected && imageReady) makeGuess(selected);
};
byId("skip").onclick = () => {
  if (imageReady) makeGuess(null);
};

/*____________________________________ GAME ACTIONS AND RENDERING ____________________________________*/

function makeGuess(id) {
  const previous = state;
  state = submit(state, id, paintings);
  if (state === previous) return;
  const missed = id !== painting.id;
  selected = null;
  byId("guess").value = "";
  closeSuggestions();
  announce(
    id === painting.id
      ? "The painting is revealed."
      : evaluate(state).finished
        ? "The exhibition is revealed."
        : id
          ? "Not this painting. A little more detail is now visible."
          : "A little more detail is now visible.",
  );
  saveAndRender();
  if (evaluate(state).finished) byId("reveal").focus({ preventScroll: true });
  else if (!missed) byId("guess").focus();
  if (missed) {
    byId("guess").blur();
    if (location.hash === "#painting") byId("painting").scrollIntoView();
    else location.hash = "painting";
  }
}
function saveAndRender() {
  write(storageKey, state);
  render();
}
function renderPainting({ finished, attempts }) {
  const blur = finished
    ? 0
    : BLUR[attempts] * BLUR_SCALE[painting.difficulty];
  byId("painting").style.setProperty("--blur", `${blur}px`);
  byId("painting").alt = finished
    ? `${painting.title}, ${painting.artist}, ${painting.date}`
    : "A blurred painting to identify";
}

function render() {
  const { won, finished, attempts } = evaluate(state);
  const today = dateInZone(daily.timezone);
  const todayPainting = dailyPainting(daily, today);
  const dailyDone =
    mode === "daily" && date === today
      ? finished
      : savedGames(paintings, "daily").some(
          (game) =>
            game.painting === todayPainting && evaluate(game).finished,
        );
  setIcon(byId("daily-link"), dailyDone ? "check" : "daily");
  renderPainting({ finished, attempts });
  byId("artwork-actions").hidden = !finished || !imageReady;
  renderAttempts(state, painting, { won, finished, attempts });
  byId("play-area").hidden = finished;
  byId("reveal").hidden = !finished;
  byId("see-gallery").hidden = !won || mode !== "daily";
  byId("submit").disabled = !selected || !imageReady || finished;
  byId("guess").disabled = !imageReady || finished;
  byId("skip").disabled = !imageReady || finished;
  byId("give-up").disabled = !imageReady || finished;
  renderHistory(state, painting, paintings);
  if (finished) {
    byId("result").textContent = won
      ? "PAINTING IDENTIFIED"
      : "ARTWORK REVEALED";
    renderMuseumLabel(painting);
  }
}

/*____________________________________ RESULT SHARING AND ARTWORK LOADING ____________________________________*/

byId("artwork-open").onclick = () => {
  if (!imageReady || !evaluate(state).finished) return;
  byId("artwork-fullscreen").src = painting.image;
  byId("artwork-fullscreen").alt =
    `${painting.title}, ${painting.artist}, ${painting.date}`;
  byId("artwork-caption").textContent =
    `${painting.title} · ${painting.artist}, ${painting.date}`;
  byId("artwork-dialog").showModal();
};
byId("artwork-close").onclick = () => byId("artwork-dialog").close();
byId("share").onclick = async () => {
  const { won, attempts } = evaluate(state);
  const squares = Array.from({ length: 5 }, (_, i) =>
    i >= attempts ? "⬜" : state.guesses[i] === painting.id ? "🟩" : "🟥",
  ).join("");
  const text = `FoggyMuseum ${mode === "daily" ? "#" + exhibitionNumber(date, daily.startDate) : "· " + painting.shareId}\n🎨 ${won ? attempts : "X"}/5\n${squares}\n${challengeURL()}`;
  await copyAndAnnounce(
    text,
    "Your spoiler-free result has been copied.",
    byId("share-text"),
    byId("feedback"),
  );
};
/** Dress the figure in frame `number` and preload its texture with the painting. */
function showFrame(number) {
  const { style, scale, image } = frameFor(number);
  const figure = byId("painting-frame");
  figure.dataset.frame = style;
  figure.style.setProperty("--frame-scale", scale);
  figure.style.setProperty(
    "--frame-image",
    `url("${new URL(image, document.baseURI)}")`,
  );
  new Image().src = image;
}
function loadImage() {
  // Until the image is ready, disable guesses so no action can reveal stale content.
  imageReady = false;
  closeSuggestions();
  render();
  byId("painting-frame").hidden = true;
  byId("image-error").hidden = true;
  byId("image-loading").hidden = false;
  byId("painting").onload = () => {
    imageReady = true;
    byId("image-loading").hidden = true;
    byId("painting-frame").hidden = false;
    render();
  };
  byId("painting").onerror = () => {
    imageReady = false;
    byId("image-loading").hidden = true;
    byId("image-error").hidden = false;
    render();
  };
  byId("painting").style.borderImageSource = `url("${painting.image}")`;
  byId("painting").src = painting.image;
}
byId("retry-image").onclick = loadImage;

/*____________________________________ CATALOGUE LOADING AND CHALLENGE RESTORATION ____________________________________*/

async function start() {
  const collection = await loadCollection();
  paintings = collection.paintings;
  daily = collection.daily;
  if (
    !paintings.every((item) => /^[A-Z2-9]{6}$/.test(item.shareId)) ||
    new Set(paintings.map((item) => item.shareId)).size !== paintings.length
  )
    throw Error("The collection is unavailable.");
  const params = new URLSearchParams(location.search);
  mode =
    params.has("painting") || params.get("mode") === "random"
      ? "random"
      : "daily";
  date = linkValue(params, "daily") || dateInZone(daily.timezone);
  if (
    mode === "daily" &&
    (!validDate(date) ||
      date < daily.startDate ||
      date > dateInZone(daily.timezone))
  )
    throw Error(
      "This exhibition date is unavailable. Visit today’s exhibition using Daily above.",
    );
  byId("daily-link").setAttribute(
    "aria-current",
    mode === "daily" ? "page" : "false",
  );
  byId("random-link").setAttribute(
    "aria-current",
    mode === "random" ? "page" : "false",
  );
  document
    .querySelector('.modes [aria-current="false"]')
    .removeAttribute("aria-current");
  const legacy = mode === "random" ? read("foggymuseum:random") : null;
  let id;
  if (mode === "daily") {
    id = dailyPainting(daily, date);
  } else if (params.has("painting")) {
    const code = linkValue(params, "painting").toUpperCase();
    const match = paintings.find((item) => item.shareId === code);
    if (!match)
      throw Error(
        "Unknown painting ID. Check the link or choose Random for another painting.",
      );
    id = match.id;
  } else {
    // Keep old random URLs and unfinished single-slot saves working.
    id = legacy?.painting;
    if (params.has("new") || !randomPool().some((item) => item.id === id)) {
      const pool = randomPool();
      if (!pool.length)
        throw Error(
          "You have identified every painting in the collection. Open a shared link to revisit a challenge.",
        );
      id = pool[Math.floor(Math.random() * pool.length)].id;
    }
  }
  storageKey =
    mode === "daily" ? `foggymuseum:daily:${date}` : `foggymuseum:random:${id}`;
  const saved =
    read(storageKey) || (validState(legacy, paintings, id) ? legacy : null);
  state = validState(saved, paintings, id)
    ? saved
    : {
      painting: id,
      guesses: [],
      gaveUp: false,
    };
  delete state.visit; // Discard the old statistics identifier on restored games.
  painting = paintings.find((p) => p.id === id);
  if (mode === "random")
    state.frame ??= Math.floor(Math.random() * FRAME_COUNT);
  showFrame(mode === "daily" ? exhibitionNumber(date, daily.startDate) - 1 : state.frame);
  byId("difficulty").textContent =
    `Estimated difficulty · ${painting.difficulty}`;
  if (mode === "random") {
    history.replaceState(
      null,
      "",
      `?${new URLSearchParams({ painting: painting.shareId })}`,
    );
    byId("random-controls").hidden = false;
    byId("painting-code").textContent = painting.shareId;
  }
  byId("exhibition").textContent =
    mode === "daily"
      ? `EXHIBITION No. ${String(exhibitionNumber(date, daily.startDate)).padStart(3, "0")}`
      : "RANDOM EXHIBITION";
  byId("date").textContent =
    mode === "daily"
      ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(date))
      : "";
  write(storageKey, state);
  render();
  loadImage();
  let deadline = nextDailyTime(daily.timezone);
  function tick() {
    const now = Date.now();
    const today = dateInZone(daily.timezone, now);
    const newerExhibition = mode === "daily" && date < today;
    byId("next-exhibition-countdown").hidden = newerExhibition;
    byId("today-link").hidden = !newerExhibition;
    byId("today-link").href = `?daily=${today}`;
    const message = newerExhibition
      ? "A new exhibition is available. You can finish your current visit."
      : "";
    if (byId("new-exhibition-status").textContent !== message)
      byId("new-exhibition-status").textContent = message;
    if (now >= deadline) deadline = nextDailyTime(daily.timezone, now);
    const minutes = Math.ceil((deadline - now) / 60000);
    const hours = Math.floor(minutes / 60);
    byId("countdown").textContent = `${hours}h ${String(minutes % 60).padStart(2, "0")}m`;
  }
  tick();
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  window.addEventListener("pageshow", tick);
}
start().catch((error) => {
  byId("image-loading").textContent = error.message;
  byId("attempt-line").hidden = true;
  byId("play-area").hidden = true;
  announce(
    "Please use Daily to return to the current exhibition, or refresh to retry.",
  );
});
