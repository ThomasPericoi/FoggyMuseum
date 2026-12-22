/** Load the catalogue and the daily rotation together. */
export async function loadCollection() {
  const [paintings, { rotation }] = await Promise.all(
    ["paintings", "daily"].map(async (name) => {
      const response = await fetch(`data/${name}.json`);
      if (!response.ok)
        throw Error(
          "The collection could not be loaded. Please refresh to try again.",
        );
      return response.json();
    }),
  );
  return { paintings, rotation };
}
