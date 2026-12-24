/*____________________________________ MUSEUM LABEL ____________________________________*/

import { countryFlags } from "./countries.js";

const byId = (id) => document.getElementById(id);

export function renderMuseumLabel(painting) {
  byId("art-title").textContent = painting.title;
  byId("art-artist").replaceChildren(
    `${painting.artist} `,
    ...countryFlags(painting.countries),
    ` · ${painting.date}`,
  );
  byId("art-collection").textContent = painting.collection;
  byId("art-description").textContent = [
    painting.movement,
    painting.description,
  ]
    .filter(Boolean)
    .join(" — ");
  byId("art-description").hidden = !painting.movement && !painting.description;
  byId("art-source").href = painting.source;
  byId("art-source").title = "Read about this artwork on English Wikipedia";
  byId("art-image-source").href = painting.imageSource;
  byId("art-image-source").textContent = painting.imageCredit;
  byId("art-license").href = painting.licenseUrl;
  byId("art-license").textContent = painting.license;
  byId("art-license").title = painting.rights;
}
