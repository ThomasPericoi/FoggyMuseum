import { frameFor } from "../frames.js";

/*____________________________________ ARTWORK VIEWER ____________________________________*/

export function createArtwork(elements, { onReady }) {
  const byId = (id) => elements[id];
  let painting, ready = false, finished = false;
  for (const image of [byId("painting"), byId("artwork-fullscreen")]) {
    image.addEventListener("contextmenu", (event) => event.preventDefault());
    image.addEventListener("dragstart", (event) => event.preventDefault());
  }
  function render(view) {
    finished = view.finished;
    const { blur } = view;
    byId("painting-frame").style.setProperty("--fog-density", finished ? 0 : Math.min(blur / 38, 1) * 0.45);
    byId("painting").style.setProperty("--blur", `${blur}px`);
    byId("painting").alt = finished
      ? `${painting.title}, ${painting.artist}, ${painting.date}`
      : "A blurred painting to identify";
  }
  byId("artwork-open").onclick = () => {
    if (!ready || !finished) return;
    byId("artwork-fullscreen").src = painting.image;
    byId("artwork-fullscreen").alt =
      `${painting.title}, ${painting.artist}, ${painting.date}`;
    byId("artwork-caption").textContent =
      `${painting.title} · ${painting.artist}, ${painting.date}`;
    byId("artwork-dialog").showModal();
  };
  byId("artwork-close").onclick = () => byId("artwork-dialog").close();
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
    ready = false;
    onReady(false);
    byId("painting-frame").hidden = true;
    byId("image-error").hidden = true;
    byId("image-loading").hidden = false;
    byId("painting").onload = () => {
      ready = true;
      byId("image-loading").hidden = true;
      byId("painting-frame").hidden = false;
      onReady(ready);
    };
    byId("painting").onerror = () => {
      ready = false;
      byId("image-loading").hidden = true;
      byId("image-error").hidden = false;
      onReady(ready);
    };
    byId("painting").style.borderImageSource = `url("${painting.image}")`;
    byId("painting").src = painting.image;
  }
  byId("retry-image").onclick = loadImage;

  return {
    render,
    load(work, frame) {
      painting = work;
      showFrame(frame);
      loadImage();
    },
  };
}
