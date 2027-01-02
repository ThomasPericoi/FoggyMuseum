import "./credits.js";
import { track } from "./analytics.js";
import { createAutocomplete } from "./components/autocomplete.js";
import { createArtwork } from "./components/artwork.js";
import { startCountdown } from "./components/countdown.js";
import { validDate, dateInZone, exhibitionNumber, dailyPainting } from "./daily.js";
import { search } from "./search.js";
import { renderHistory } from "./components/history.js";
import { renderAttempts } from "./components/attempts.js";
import { renderMuseumLabel } from "./components/museum-label.js";
import {
  BLUR,
  BLUR_SCALE,
  evaluate,
  submit,
  validState,
} from "./game.js";
import { FRAME_COUNT } from "./frames.js";
import { loadCollection } from "./collection.js";
import { read, resetRandom, savedGames, write as store } from "./storage.js";
import { copyText, shareVisit, linkValue } from "./share.js";
import { initializeIcons, setIcon } from "./components/icon.js";

initializeIcons();

/*____________________________________ STATE AND BROWSER STORAGE ____________________________________*/

const byId = (id) => document.getElementById(id);

let paintings,
  daily,
  state,
  painting,
  storageKey,
  mode,
  date,
  selected = null,
  imageReady = false;
function write(key, value) {
  if (!store(key, value)) byId("storage-warning").hidden = false;
}
const announce = (message) => {
  byId("feedback").textContent = message;
};

/*____________________________________ DIALOGS AND NAVIGATION ____________________________________*/

byId("help-open").onclick = () => byId("help-dialog").showModal();

for (const button of document.querySelectorAll("[data-close]"))
  button.onclick = () => button.closest("dialog").close();
byId("give-up").onclick = () => byId("giveup-dialog").showModal();
byId("confirm-giveup").onclick = () => {
  byId("giveup-dialog").close();
  if (!state || !imageReady || evaluate(state).finished) return;
  if (!state.guesses.length) track(mode, "started");
  state.gaveUp = true;
  track(mode, "gave-up");
  saveAndRender();
  byId("reveal").focus({ preventScroll: true });
};
byId("daily-link").onclick = () => {
  if (daily) byId("daily-link").href = `?daily=${dateInZone(daily.timezone)}`;
};

/*____________________________________ RANDOM SELECTION AND STABLE CHALLENGE LINKS ____________________________________*/

function randomPool(excludeId) {
  // Random has its own cycle, independent of Daily progress.
  const finished = new Set(
    savedGames(paintings, "random")
      .filter((saved) => evaluate(saved).finished)
      .map((saved) => saved.painting),
  );
  let pool = paintings.filter((item) => !finished.has(item.id));
  if (!pool.length) {
    if (!resetRandom()) {
      byId("storage-warning").hidden = false;
      return [];
    }
    pool = paintings;
  }
  const alternatives = pool.filter((item) => item.id !== excludeId);
  return alternatives.length ? alternatives : pool;
}
function openRandomPainting(event) {
  event?.preventDefault();
  if (!Array.isArray(paintings) || !paintings.length) return;
  const pool = randomPool(painting?.id);
  if (!pool.length) {
    announce(
      "Random progress could not be reset. Please check your browser storage and try again.",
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
async function copyAndAnnounce(text, message, output, status, action) {
  status.textContent = "";
  const copied = await copyText(text, output);
  if (copied) track(mode, action);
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
    "link-copied",
  );

/*____________________________________ ARTWORK COMPONENT ____________________________________*/

const artwork = createArtwork(
  Object.fromEntries([
    "painting", "painting-frame", "artwork-fullscreen", "artwork-open",
    "artwork-close", "artwork-caption", "artwork-dialog", "image-error",
    "image-loading", "retry-image",
  ].map((id) => [id, byId(id)])),
  {
    onReady: (ready) => {
      imageReady = ready;
      render();
    },
  },
);

/*____________________________________ GUESS INPUT ____________________________________*/

const autocomplete = createAutocomplete(byId("play-area"), {
  findMatches: (query) => search(paintings, query, state.guesses),
  onSelect: (id) => {
    selected = id;
    byId("submit").disabled = !id || !imageReady || evaluate(state).finished;
  },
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
  if (!previous.guesses.length) track(mode, "started");
  if (id === null) track(mode, "glimpse-skipped");
  const { won, finished } = evaluate(state);
  if (finished) track(mode, won ? "won" : "lost");
  const missed = id !== painting.id;
  autocomplete.reset();
  announce(
    evaluate(state).finished
      ? ""
      : id
        ? "Not this painting. A little more detail is now visible."
        : "A little more detail is now visible.",
  );
  saveAndRender();
  if (evaluate(state).finished) byId("reveal").focus({ preventScroll: true });
  else if (missed) {
    byId("guess").blur();
    if (location.hash === "#painting") byId("painting").scrollIntoView();
    else location.hash = "painting";
  }
}
function saveAndRender() {
  byId("reveal").classList.toggle("is-discovered", evaluate(state).finished);
  write(storageKey, state);
  render();
}

function renderDailyLink() {
  const today = dateInZone(daily.timezone);
  const todayPainting = dailyPainting(daily, today);
  const dailyDone =
    mode === "daily" && date === today
      ? evaluate(state).finished
      : savedGames(paintings, "daily").some(
        (game) =>
          game.painting === todayPainting && evaluate(game).finished,
      );
  setIcon(byId("daily-link"), dailyDone ? "check" : "daily");
}

function render() {
  const { won, finished, attempts } = evaluate(state);
  byId("feedback").hidden = finished;
  if (finished) announce("");
  renderDailyLink();
  artwork.render({
    finished,
    blur: finished ? 0 : BLUR[attempts] * BLUR_SCALE[painting.difficulty],
  });
  byId("artwork-actions").hidden = !finished || !imageReady;
  renderAttempts(byId("attempt-line"), state, painting, { won, finished, attempts });
  byId("play-area").hidden = finished;
  byId("reveal").hidden = !finished;
  byId("see-gallery").hidden = !won || mode !== "daily";
  byId("more-games").hidden = !won;
  byId("submit").disabled = !selected || !imageReady || finished;
  autocomplete.setEnabled(imageReady && !finished);
  byId("skip").disabled = !imageReady || finished;
  byId("give-up").disabled = !imageReady || finished;
  renderHistory(byId("history"), state, painting, paintings);
  if (finished) {
    byId("result").textContent = won
      ? "PAINTING IDENTIFIED"
      : "ARTWORK REVEALED";
    renderMuseumLabel(byId("reveal"), painting);
  }
}

/*____________________________________ RESULT SHARING ____________________________________*/

byId("share").onclick = async () => {
  const { won, attempts } = evaluate(state);
  const squares = Array.from({ length: 5 }, (_, i) =>
    i >= attempts ? "⬜" : state.guesses[i] === painting.id ? "🟩" : "🟥",
  ).join("");
  const text = `Foggy Museum ${mode === "daily" ? "#" + exhibitionNumber(date, daily.startDate) : "· " + painting.shareId}\n🎨 ${won ? attempts : "X"}/5\n${squares}\n${challengeURL()}`;
  const result = await shareVisit({
    title: "Foggy Museum",
    text: text.slice(0, text.lastIndexOf("\n")),
    url: challengeURL(),
  }, byId("share-text"), byId("share"));
  if (result === "shared" || result === "copied") track(mode, "shared");
};

/*____________________________________ CATALOGUE LOADING AND CHALLENGE RESTORATION ____________________________________*/

async function start() {
  const collection = await loadCollection();
  paintings = collection.paintings;
  daily = collection.daily;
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
    const pool = randomPool();
    if (!pool.length)
      throw Error(
        "Random progress could not be reset. Please check your browser storage and try again.",
      );
    id = pool[Math.floor(Math.random() * pool.length)].id;
  }

  storageKey =
    mode === "daily" ? `foggymuseum:daily:${date}` : `foggymuseum:random:${id}`;
  const saved = read(storageKey);
  state = validState(saved, paintings, id)
    ? saved
    : {
      painting: id,
      guesses: [],
      gaveUp: false,
    };
  painting = paintings.find((p) => p.id === id);
  if (mode === "random" && (!Number.isInteger(state.frame) || state.frame < 0 || state.frame >= FRAME_COUNT))
    state.frame = Math.floor(Math.random() * FRAME_COUNT);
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
  artwork.load(painting, mode === "daily" ? exhibitionNumber(date, daily.startDate) - 1 : state.frame);
  startCountdown(document.querySelector(".next-exhibition"), {
    timezone: daily.timezone,
    mode,
    date,
    onDateChange: renderDailyLink,
  });
}
start().catch((error) => {
  byId("image-loading").textContent = error.message;
  byId("attempt-line").hidden = true;
  byId("play-area").hidden = true;
  announce(
    "Please use Daily to return to the current exhibition, or refresh to retry.",
  );
});
