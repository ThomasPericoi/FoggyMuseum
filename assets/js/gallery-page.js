import { track } from "./analytics.js";
import { renderMuseumLabel } from "./components/museum-label.js";
import { evaluate } from "./game.js";
import { dailyPainting, dateInZone } from "./daily.js";
import {
  HIGHLIGHTS,
  TIER_FLOORS,
  collectGlimpses,
  decodeGallery,
  decodePins,
  encodeGallery,
  encodePins,
  pinnedFirst,
  rankWorks,
  togglePin,
} from "./gallery.js";
import { loadCollection } from "./collection.js";
import { shareVisit, linkValue } from "./share.js";
import { read, resetRandom, savedGames, write } from "./storage.js";
import { initializeIcons, setButtonLabel } from "./components/icon.js";

initializeIcons();

/*____________________________________ GALLERY STATE AND HELPERS ____________________________________*/

const GLIMPSES = ["First", "Second", "Third", "Fourth", "Final"];
const PINS_KEY = "foggymuseum:pins";
const byId = (id) => document.getElementById(id);
const describe = ({ points, glimpse }) =>
  `${points} points · ${GLIMPSES[glimpse - 1]} glimpse`;
const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/*____________________________________ GALLERY LIGHTING ____________________________________*/

const lightSwitch = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries)
      if (isIntersecting) {
        target.classList.add("lit");
        lightSwitch.unobserve(target);
      }
  },
  { threshold: 0.25 },
);

/*____________________________________ WORKS ____________________________________*/

function renderWork(work, onPin) {
  const { painting, tier } = work;
  const element = byId("work-template").content.cloneNode(true).firstElementChild;
  element.dataset.tier = tier;
  element.dataset.painting = painting.id;
  const image = element.querySelector("img");
  image.onload = () => element.classList.add("hung");
  image.src = painting.image;
  image.alt = `${painting.title}, ${painting.artist}`;
  element.querySelector(".work-title").textContent = painting.title;
  element.querySelector(".work-artist").textContent = painting.artist;
  element.querySelector(".work-score").textContent = describe(work);
  element.querySelector(".work-frame").onclick = () => openWork(work, element, onPin);
  lightSwitch.observe(element);
  return element;
}

function openWork(work, element, onPin) {
  const { painting, tier } = work;
  byId("work-stage").dataset.tier = tier;
  byId("work-stage").firstElementChild.replaceChildren(
    element.querySelector(".work-picture").cloneNode(true),
  );
  byId("work-result").textContent =
    `${describe(work)} · ${painting.difficulty}`.toUpperCase();
  renderMuseumLabel(byId("work-dialog"), painting);
  setButtonLabel(
    byId("work-pin"),
    work.pinned ? "Unpin from the top 3" : "Pin to the top 3",
    "pin",
  );
  byId("work-pin").onclick = () => onPin(painting.id);
  byId("work-dialog").showModal();
  byId("work-dialog").scrollTop = 0;
}

function renderTierKey(works) {
  byId("tier-key").replaceChildren(
    ...TIER_FLOORS.map((floor, i) => {
      const item = document.createElement("li");
      const swatch = document.createElement("span");
      swatch.className = "tier-swatch";
      swatch.dataset.tier = i + 1;
      const count = works.filter(({ tier }) => tier === i + 1).length;
      const range = floor ? `${floor} points +` : `Under ${TIER_FLOORS[i - 1]}`;
      const text = document.createElement("span");
      const detail = document.createElement("small");
      detail.textContent = plural(count, "work");
      text.append(range, detail);
      item.append(swatch, text);
      return item;
    }),
  );
}

/*____________________________________ GALLERY ____________________________________*/

function savedPins() {
  const pins = read(PINS_KEY);
  return Array.isArray(pins) ? pins : [];
}

function renderGallery(museum) {
  lightSwitch.disconnect();
  const { daily } = museum;
  // Shared links use permanent indices, independently of catalogue sorting.
  const paintings = [...museum.paintings].sort((a, b) => a.galleryIndex - b.galleryIndex);
  const link = new URLSearchParams(location.search);
  const code = linkValue(link, "works");
  const visiting = code !== null;
  const ownGames = savedGames(paintings);
  const randomGames = savedGames(paintings, "random");
  const glimpses = visiting
    ? decodeGallery(code, paintings.length)
    : collectGlimpses(paintings, savedGames(paintings, "daily"));
  if (visiting) {
    byId("gallery-title").textContent = "A friend’s gallery";
  }
  if (!glimpses)
    throw Error("This gallery link is not valid. Ask your friend to copy it again.");

  const ranked = rankWorks(paintings, glimpses);
  const pins = visiting
    ? decodePins(paintings, linkValue(link, "top") ?? "")
    : savedPins().filter((id) => ranked.some(({ painting }) => painting.id === id));
  const works = pinnedFirst(ranked, pins);
  const todayId = dailyPainting(daily, dateInZone(daily.timezone));
  const hideToday =
    visiting &&
    !ownGames.some((game) => game.painting === todayId && evaluate(game).finished);
  const visible = works.filter(
    ({ painting }) => !(hideToday && painting.id === todayId),
  );
  const hang = (work) =>
    renderWork({ ...work, pinned: pins.includes(work.painting.id) }, (id) => {
      if (!write(PINS_KEY, togglePin(pins, id))) {
        byId("work-dialog").close();
        byId("share-feedback").textContent = "Your pinned paintings could not be saved. Please check your browser storage.";
        return;
      }
      byId("work-dialog").close();
      renderGallery(museum);
      document.querySelector(`[data-painting="${id}"] .work-frame`).focus();
    });
  const highlights = visible.slice(0, HIGHLIGHTS);
  const collection = visible.slice(HIGHLIGHTS).map(hang);
  if (visible.length < works.length)
    collection.unshift(byId("veiled-template").content.cloneNode(true));

  const total = works.reduce((sum, { points }) => sum + points, 0);
  const left = paintings.length - works.length;
  byId("gallery-summary").textContent = works.length
    ? `${works.length} of ${plural(paintings.length, "painting")} identified, ${total.toLocaleString("en")} points.`
    : "The walls are waiting. Identify a daily painting and it will hang here.";
  byId("share-gallery").hidden = visiting || !works.length;
  byId("reset-random").hidden = visiting || !randomGames.length;
  byId("gallery-play").hidden = !visiting && works.length > 0;
  byId("share-gallery").onclick = () =>
    shareGallery({
      works: encodeGallery(glimpses),
      ...(pins.length && { top: encodePins(paintings, pins) }),
    });
  byId("reset-random").onclick = () => {
    if (
      !window.confirm(
        "Reset Random progress only? Daily progress and your gallery will be kept.",
      )
    )
      return;
    if (!resetRandom()) {
      byId("reset-feedback").textContent =
        "Random progress could not be reset. Please check your browser storage and try again.";
      return;
    }
    byId("reset-feedback").textContent =
      "Random progress reset. Daily progress and your gallery are unchanged.";
    renderGallery(museum);
  };
  byId("work-pin").hidden = visiting;

  byId("highlights").replaceChildren(...highlights.map(hang));
  byId("highlights").dataset.count = highlights.length;
  byId("collection").replaceChildren(...collection);
  byId("long-gallery").hidden = !collection.length;
  renderTierKey(visible);
  byId("remaining").textContent = left
    ? `${plural(left, "painting")} still in the fog.`
    : "Every painting is out of the fog.";
  byId("way-out-link").hidden = !left;
}

async function shareGallery(link) {
  const url = new URL(location.href);
  url.search = new URLSearchParams(link);
  url.hash = "";
  byId("share-feedback").textContent = "";
  const result = await shareVisit({
    title: "Foggy Museum · My gallery",
    text: "Visit my gallery on Foggy Museum.",
    url: url.href,
  }, byId("share-output"), byId("share-gallery"));
  if (result === "shared" || result === "copied") track("gallery", "shared");
  byId("share-feedback").textContent = result === "copied"
    ? "Link copied. It shows your gallery as it is today."
    : result === "manual" ? "Copy the selected text to share your gallery." : "";
}

/*____________________________________ OPENING ____________________________________*/

byId("work-close").onclick = () => byId("work-dialog").close();
loadCollection()
  .then(renderGallery)
  .catch((error) => {
    byId("gallery-summary").textContent = error.message;
    byId("gallery-play").hidden = false;
  });
