import { BLUR_SCALE } from "./game.js";
import { validDate } from "./daily.js";

/*____________________________________ ARTIST COUNTRIES ____________________________________*/

function countriesOf(artist, artists, countries) {
  const codes = artists?.[artist];
  if (!Array.isArray(codes) || !codes.length) throw Error(`No country is recorded for ${artist}.`);
  return codes.map((code) => {
    if (!countries[code])
      throw Error(`Unknown country code ${code} for ${artist}.`);
    return { code, ...countries[code] };
  });
}

/*____________________________________ COLLECTION LOADING ____________________________________*/

export async function loadCollection() {
  const [paintings, daily, artists, countries] = await Promise.all(
    ["paintings", "daily", "artists", "countries"].map(async (name) => {
      const response = await fetch(`assets/data/${name}.json`, { cache: "no-cache" });
      if (!response.ok)
        throw Error(
          "The collection could not be loaded. Please refresh to try again.",
        );
      return response.json();
    }),
  );
  if (
    !Array.isArray(paintings) || !paintings.length ||
    !paintings.every((painting) => painting &&
      [painting.id, painting.title, painting.artist, painting.image]
        .every((value) => typeof value === "string" && value.trim()) &&
      /^[A-Z2-9]{6}$/.test(painting.shareId) &&
      Object.hasOwn(BLUR_SCALE, painting.difficulty) &&
      Array.isArray(painting.aliases) &&
      painting.aliases.every((alias) => typeof alias === "string")
    )
  ) throw Error("The collection is unavailable.");
  const ids = new Set(paintings.map(({ id }) => id));
  const shareIds = new Set(paintings.map(({ shareId }) => shareId));
  if (ids.size !== paintings.length || shareIds.size !== paintings.length)
    throw Error("The collection contains duplicate identifiers.");
  if (
    !daily || !validDate(daily.startDate) ||
    typeof daily.timezone !== "string" || !daily.timezone ||
    !Array.isArray(daily.rotation) || !daily.rotation.length ||
    new Set(daily.rotation).size !== daily.rotation.length ||
    !daily.rotation.every((id) => ids.has(id))
  ) throw Error("The daily configuration is unavailable.");
  const indices = paintings.map(({ galleryIndex }) => galleryIndex);
  if (
    !indices.every((index) => Number.isInteger(index) && index >= 0 && index < paintings.length) ||
    new Set(indices).size !== paintings.length
  ) throw Error("The gallery indices must be unique and contiguous, starting at zero.");
  new Intl.DateTimeFormat("en", { timeZone: daily.timezone }).format();
  return {
    paintings: paintings.map((painting) => ({
      ...painting,
      countries: countriesOf(painting.artist, artists, countries),
    })),
    daily,
  };
}
