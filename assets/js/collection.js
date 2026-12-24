import { COUNTRIES } from "./countries.js";
import { validDate } from "./game.js";

/*____________________________________ ARTIST COUNTRIES ____________________________________*/

function countriesOf(artist, artists) {
  const codes = artists[artist];
  if (!codes?.length) throw Error(`No country is recorded for ${artist}.`);
  return codes.map((code) => {
    if (!COUNTRIES[code])
      throw Error(`Unknown country code ${code} for ${artist}.`);
    return { code, ...COUNTRIES[code] };
  });
}

/*____________________________________ COLLECTION LOADING ____________________________________*/

export async function loadCollection() {
  const [paintings, daily, artists] = await Promise.all(
    ["paintings", "daily", "artists"].map(async (name) => {
      const response = await fetch(`assets/data/${name}.json`, { cache: "no-cache" });
      if (!response.ok)
        throw Error(
          "The collection could not be loaded. Please refresh to try again.",
        );
      return response.json();
    }),
  );
  if (
    !daily || !validDate(daily.startDate) ||
    typeof daily.timezone !== "string" || !daily.timezone ||
    !Array.isArray(daily.rotation) || !daily.rotation.length ||
    new Set(daily.rotation).size !== daily.rotation.length ||
    !Array.isArray(paintings) ||
    !daily.rotation.every((id) => paintings.some((painting) => painting.id === id))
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
      countries: countriesOf(painting.artist, artists),
    })),
    daily,
  };
}
