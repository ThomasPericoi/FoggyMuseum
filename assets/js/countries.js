/*____________________________________ COUNTRIES ____________________________________*/

function countryEmoji(code) {
  return String.fromCodePoint(
    ...Array.from(code.toUpperCase(), (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
  );
}

export function countryLabels(countries) {
  return countries.flatMap((country, index) => {
    const label = document.createElement("span");
    label.className = "country";
    label.append(`${countryEmoji(country.code)} `, country.name);
    return index ? [", ", label] : [label];
  });
}

export function countryEmojis(countries) {
  return countries.map(({ code }) => countryEmoji(code)).join(" ");
}
