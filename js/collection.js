import { validDate } from "./game.js";

/** Load the catalogue and the daily rotation together. */
export async function loadCollection() {
  const [paintings, daily] = await Promise.all(
    ["paintings", "daily"].map(async (name) => {
      const response = await fetch(`data/${name}.json`, { cache: "no-cache" });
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
  new Intl.DateTimeFormat("en", { timeZone: daily.timezone }).format();
  return { paintings, daily };
}
