import {
  BLUR,
  validDate,
  dateInParis,
  nextDailyTime,
  exhibitionNumber,
  dailyPainting,
  evaluate,
  submit,
  search,
  validState,
} from "./game.js";
// State and browser storage
const $ = (id) => document.getElementById(id);
let paintings,
  state,
  painting,
  storageKey,
  mode,
  date,
  matches = [],
  selected = null,
  active = -1,
  touchSelectionPending = false,
  imageReady = false;
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    // Treat malformed or unavailable saved data like a missing save.
    return null;
  }
};
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $("storage-warning").hidden = false;
  }
}
const announce = (message) => {
  $("feedback").textContent = message;
};
// Dialogs and navigation
$("help-open").onclick = () => $("help-dialog").showModal();
// Remove the statistics saved by earlier versions; game progress is kept.
try {
  localStorage.removeItem("foggymuseum:results");
} catch {
  // Storage may be disabled; the game still works for the current visit.
}
for (const button of document.querySelectorAll("[data-close]"))
  button.onclick = () => button.closest("dialog").close();
$("give-up").onclick = () => $("giveup-dialog").showModal();
$("confirm-giveup").onclick = () => {
  $("giveup-dialog").close();
  if (!state || !imageReady || evaluate(state).finished) return;
  state.gaveUp = true;
  saveAndRender();
  $("reveal").focus({ preventScroll: true });
};
$("daily-link").onclick = () => {
  $("daily-link").href = `?daily=${dateInParis()}`;
};
// Random selection and stable challenge links
function randomPool(excludeId) {
  // Avoid drawing the current work or any painting already identified on this browser.
  const solved = new Set();
  if (state && evaluate(state).won) solved.add(state.painting);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        !key?.startsWith("foggymuseum:daily:") &&
        !key?.startsWith("foggymuseum:random")
      )
        continue;
      const saved = read(key);
      if (validState(saved, paintings, saved?.painting) && evaluate(saved).won)
        solved.add(saved.painting);
    }
  } catch {
    // Without storage, only the current visit is available.
  }
  return paintings.filter(
    (item) => item.id !== excludeId && !solved.has(item.id),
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
$("next-random").onclick = openRandomPainting;
$("random-link").onclick = openRandomPainting;
$("change-random").onclick = openRandomPainting;
function challengeURL() {
  // Build links from the active challenge, not from unrelated query parameters.
  const url = new URL(location.href);
  url.search = new URLSearchParams(
    mode === "daily" ? { daily: date } : { painting: painting.shareId },
  );
  url.hash = "";
  return url.href;
}
async function copyText(text, message, output) {
  output.hidden = true;
  try {
    await navigator.clipboard.writeText(text);
    announce(message);
  } catch {
    output.hidden = false;
    output.value = text;
    output.focus();
    output.select();
    announce("Copy the selected text to share this challenge.");
  }
}
$("copy-link").onclick = () =>
  copyText(
    challengeURL(),
    "Link copied. Your friends will see the same painting.",
    $("link-output"),
  );
// Search and keyboard interaction
function closeSuggestions() {
  $("suggestions").hidden = true;
  $("guess").setAttribute("aria-expanded", "false");
  $("guess").removeAttribute("aria-activedescendant");
  active = -1;
}
function highlight(index) {
  active = index;
  [...$("suggestions").children].forEach((el, i) =>
    el.setAttribute("aria-selected", String(i === active)),
  );
  const el = $("suggestions").children[active];
  if (el) {
    $("guess").setAttribute("aria-activedescendant", el.id);
    el.scrollIntoView({ block: "nearest" });
  }
}
function choose(index) {
  if (!imageReady || !matches[index]) return;
  selected = matches[index].id;
  $("guess").value = matches[index].title;
  closeSuggestions();
  $("submit").disabled = !imageReady;
  $("hint").textContent = `${matches[index].artist} · ${matches[index].date} · ${matches[index].movement}`;
}
function suggest() {
  if (!state || !imageReady || evaluate(state).finished) return;
  selected = null;
  $("submit").disabled = true;
  matches = search(paintings, $("guess").value, state.guesses);
  $("suggestions").replaceChildren();
  active = -1;
  $("guess").removeAttribute("aria-activedescendant");
  for (const [i, p] of matches.entries()) {
    const item = document.createElement("li");
    item.id = `option-${i}`;
    item.role = "option";
    item.setAttribute("aria-selected", "false");
    const title = document.createElement("span");
    title.textContent = p.title;
    const detail = document.createElement("small");
    detail.textContent = `${p.artist} · ${p.date} · ${p.movement}`;
    item.append(title, detail);
    let touchStart;
    item.onpointerdown = (event) => {
      if (event.pointerType === "touch") {
        // Keep the input focused while a tap is in progress on touch screens.
        event.preventDefault();
        touchSelectionPending = true;
        touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      } else {
        event.preventDefault();
      }
    };
    item.onpointerup = (event) => {
      if (event.pointerType !== "touch" || touchStart?.id !== event.pointerId)
        return;
      const moved = Math.hypot(
        event.clientX - touchStart.x,
        event.clientY - touchStart.y,
      );
      touchStart = null;
      touchSelectionPending = false;
      // Fallback for mobile browsers that suppress click when pointerdown is canceled.
      if (moved < 12) choose(i);
      else if (document.activeElement !== $("guess")) closeSuggestions();
    };
    item.onpointercancel = () => {
      touchStart = null;
      touchSelectionPending = false;
      if (document.activeElement !== $("guess")) closeSuggestions();
    };
    item.onpointermove = () => highlight(i);
    item.onclick = () => choose(i);
    $("suggestions").append(item);
  }
  $("suggestions").hidden = !matches.length;
  $("guess").setAttribute("aria-expanded", String(!!matches.length));
  $("hint").textContent = matches.length
    ? "Select a painting from the collection. Search by artistic style too."
    : "No matching paintings. Try an artist, style or another title.";
}
$("guess").addEventListener("input", suggest);
$("guess").addEventListener("focus", () => {
  if (!selected) suggest();
});
$("guess").addEventListener("blur", () => {
  // Let a touch selection finish before the blur closes the list.
  setTimeout(() => {
    if (!touchSelectionPending) closeSuggestions();
  }, 0);
});
$("guess").addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSuggestions();
    return;
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if ($("suggestions").hidden) suggest();
    if (matches.length)
      highlight(
        active < 0
          ? e.key === "ArrowDown"
            ? 0
            : matches.length - 1
          : (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
          matches.length,
      );
  } else if (e.key === "Enter" && !$("suggestions").hidden && active >= 0) {
    e.preventDefault();
    choose(active);
  }
});
$("guess-form").onsubmit = (e) => {
  e.preventDefault();
  if (selected && imageReady) makeGuess(selected);
};
$("skip").onclick = () => {
  if (imageReady) makeGuess(null);
};
// Game actions and rendering
function makeGuess(id) {
  const previous = state;
  state = submit(state, id, paintings);
  if (state === previous) return;
  selected = null;
  $("guess").value = "";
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
  if (evaluate(state).finished) $("reveal").focus({ preventScroll: true });
  else $("guess").focus();
}
function saveAndRender() {
  // Keep the saved progress and visible game state in sync after each action.
  write(storageKey, state);
  render();
}
function renderPainting() {
  if (!state) return;
  const { finished, attempts } = evaluate(state);
  $("painting").style.setProperty(
    "--blur",
    `${finished ? 0 : BLUR[attempts]}px`,
  );
  // Extend the blurred image under the clipped frame so its edges never fade out.
  const shortSide =
    Math.min($("painting").clientWidth, $("painting").clientHeight) || 300;
  $("painting").style.setProperty(
    "--zoom",
    finished ? 1 : 1 + (BLUR[attempts] * 5) / shortSide,
  );
  $("painting").classList.toggle("revealed", finished);
  $("painting").alt = finished
    ? `${painting.title}, ${painting.artist}, ${painting.date}`
    : "A blurred painting to identify";
}
new ResizeObserver(renderPainting).observe($("painting"));

function render() {
  const { won, finished, attempts } = evaluate(state);
  renderPainting();
  $("artwork-open").hidden = !finished || !imageReady;
  $("attempts").replaceChildren();
  for (let i = 0; i < 5; i++) {
    const dot = document.createElement("span");
    dot.className = `attempt${i < attempts ? (state.guesses[i] === painting.id ? " won" : " used") : ""}`;
    dot.setAttribute("aria-hidden", "true");
    $("attempts").append(dot);
  }
  $("attempts").setAttribute(
    "aria-label",
    `${attempts} of 5 attempts used${won ? ", painting identified" : ""}`,
  );
  $("attempt-label").textContent = finished
    ? won
      ? `Identified in ${attempts} of 5`
      : "The full picture"
    : `Glimpse ${attempts + 1} of 5`;
  $("play-area").hidden = finished;
  $("reveal").hidden = !finished;
  $("submit").disabled = !selected || !imageReady || finished;
  $("guess").disabled = !imageReady || finished;
  $("skip").disabled = !imageReady || finished;
  $("give-up").disabled = !imageReady || finished;
  $("history").replaceChildren();
  state.guesses.forEach((id, i) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `0${i + 1}  ${id ? paintings.find((p) => p.id === id).title : "Glimpse skipped"}`;
    const result = document.createElement("span");
    result.textContent = id === painting.id ? "Identified" : "—";
    li.append(name, result);
    $("history").append(li);
  });
  if (finished) {
    $("result").textContent = won ? "PAINTING IDENTIFIED" : "ARTWORK REVEALED";
    $("art-title").textContent = painting.title;
    $("art-artist").textContent = `${painting.artist} · ${painting.date}`;
    $("art-collection").textContent = painting.collection;
    $("art-description").textContent = [painting.movement, painting.description]
      .filter(Boolean)
      .join(" — ");
    $("art-description").hidden = !painting.movement && !painting.description;
    $("art-source").href = painting.source;
    $("art-source").title = "Read about this artwork on English Wikipedia";
    $("art-image-source").href = painting.imageSource;
    $("art-image-source").textContent = painting.imageCredit;
    $("art-license").href = painting.licenseUrl;
    $("art-license").textContent = painting.license;
    $("art-license").title = painting.rights;
  }
}
// Result sharing and artwork loading
$("artwork-open").onclick = () => {
  if (!imageReady || !evaluate(state).finished) return;
  $("artwork-fullscreen").src = painting.image;
  $("artwork-fullscreen").alt = `${painting.title}, ${painting.artist}, ${painting.date}`;
  $("artwork-caption").textContent = `${painting.title} · ${painting.artist}, ${painting.date}`;
  $("artwork-dialog").showModal();
};
$("artwork-close").onclick = () => $("artwork-dialog").close();
$("share").onclick = async () => {
  const { won, attempts } = evaluate(state);
  const squares = Array.from({ length: 5 }, (_, i) =>
    i >= attempts ? "⬜" : state.guesses[i] === painting.id ? "🟩" : "🟥",
  ).join("");
  const text = `FoggyMuseum ${mode === "daily" ? "#" + exhibitionNumber(date) : "· " + painting.shareId}\n🎨 ${won ? attempts : "X"}/5\n${squares}\n${challengeURL()}`;
  await copyText(
    text,
    "Your spoiler-free result has been copied.",
    $("share-text"),
  );
};
function loadImage() {
  // Until the image is ready, disable guesses so no action can reveal stale content.
  imageReady = false;
  closeSuggestions();
  render();
  $("painting-frame").hidden = true;
  $("image-error").hidden = true;
  $("image-loading").hidden = false;
  $("painting").onload = () => {
    imageReady = true;
    $("image-loading").hidden = true;
    $("painting-frame").hidden = false;
    render();
  };
  $("painting").onerror = () => {
    imageReady = false;
    $("image-loading").hidden = true;
    $("image-error").hidden = false;
    render();
  };
  $("painting").src = painting.image;
}
$("retry-image").onclick = loadImage;
// Catalogue loading and challenge restoration
async function start() {
  // Load both data files together, then validate them before restoring a challenge.
  const responses = await Promise.all(
    ["paintings", "daily"].map(async (name) => {
      const r = await fetch(`data/${name}.json`);
      if (!r.ok)
        throw Error(
          "The collection could not be loaded. Please refresh to try again.",
        );
      return r.json();
    }),
  );
  paintings = responses[0];
  const { rotation } = responses[1];
  if (
    !Array.isArray(paintings) ||
    !paintings.every((item) => /^[A-Z2-9]{6}$/.test(item.shareId)) ||
    new Set(paintings.map((item) => item.shareId)).size !== paintings.length ||
    !Array.isArray(rotation) ||
    !rotation.length ||
    !rotation.every((id) => paintings.some((p) => p.id === id))
  )
    throw Error("The collection is unavailable.");
  const params = new URLSearchParams(location.search);
  mode =
    params.has("painting") || params.get("mode") === "random"
      ? "random"
      : "daily";
  date = params.get("daily") || dateInParis();
  if (mode === "daily" && (!validDate(date) || date > dateInParis()))
    throw Error(
      "This exhibition date is unavailable. Visit today’s exhibition using Daily above.",
    );
  $("daily-link").setAttribute(
    "aria-current",
    mode === "daily" ? "page" : "false",
  );
  $("random-link").setAttribute(
    "aria-current",
    mode === "random" ? "page" : "false",
  );
  document
    .querySelector('.modes [aria-current="false"]')
    .removeAttribute("aria-current");
  const legacy = mode === "random" ? read("foggymuseum:random") : null;
  let id;
  if (mode === "daily") {
    id = dailyPainting(rotation, date);
  } else if (params.has("painting")) {
    const code = params.get("painting").trim().toUpperCase();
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
  $("difficulty").textContent = `Estimated difficulty · ${painting.difficulty}`;
  if (mode === "random") {
    history.replaceState(
      null,
      "",
      `?${new URLSearchParams({ painting: painting.shareId })}`,
    );
    $("random-controls").hidden = false;
    $("painting-code").textContent = painting.shareId;
  }
  $("exhibition").textContent =
    mode === "daily"
      ? `EXHIBITION No. ${String(exhibitionNumber(date)).padStart(3, "0")}`
      : "RANDOM EXHIBITION";
  $("date").textContent =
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
  let deadline = nextDailyTime();
  function tick() {
    const now = Date.now();
    if (now >= deadline) deadline = nextDailyTime(now);
    const s = Math.ceil((deadline - now) / 1000);
    $("countdown").textContent = [
      Math.floor(s / 3600),
      Math.floor((s % 3600) / 60),
      s % 60,
    ]
      .map((n) => String(n).padStart(2, "0"))
      .join(" : ");
    $("today-link").hidden = mode !== "daily" || date === dateInParis();
  }
  tick();
  setInterval(tick, 1000);
}
start().catch((error) => {
  $("image-loading").textContent = error.message;
  $("attempt-line")?.setAttribute("hidden", "");
  $("play-area").hidden = true;
  announce(
    "Please use Daily to return to the current exhibition, or refresh to retry.",
  );
});
