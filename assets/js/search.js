/*____________________________________ SEARCH NORMALIZATION ____________________________________*/

const normalize = (value) =>
  String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/*____________________________________ PAINTING SEARCH ____________________________________*/

const matchesCountry = ({ countries }, term) =>
  countries.some(({ name, demonyms }) =>
    normalize([name, ...demonyms].join(" "))
      .split(" ")
      .some((word) => word.startsWith(term)),
  );

export function search(paintings, query, guesses = []) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return paintings
    .filter(
      (p) =>
        !guesses.includes(p.id) &&
        terms.every(
          (term) =>
            normalize(
              [p.title, p.artist, p.date, p.movement, ...p.aliases].join(" "),
            ).includes(term) || matchesCountry(p, term),
        ),
    )
    .sort(
      (a, b) =>
        a.title.localeCompare(b.title, "en", { sensitivity: "base" }) ||
        a.id.localeCompare(b.id),
    );
}

