const ICON_SPRITE = new URL("../../medias/icons.svg", import.meta.url);
const SVG_NS = "http://www.w3.org/2000/svg";

function createIcon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.classList.add("icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `${ICON_SPRITE.href}#${name}`);
  svg.append(use);
  return svg;
}

export function setIcon(element, name) {
  const current = element.querySelector(":scope > .icon");
  if (current?.querySelector("use")?.getAttribute("href") === `${ICON_SPRITE.href}#${name}`) return;
  current?.remove();
  element.append(createIcon(name));
}

export function setButtonLabel(element, label, iconName) {
  element.replaceChildren(document.createTextNode(label), createIcon(iconName));
}

export function initializeIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((element) =>
    setIcon(element, element.dataset.icon),
  );
}
