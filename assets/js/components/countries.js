/*____________________________________ COUNTRIES ____________________________________*/

function flagImage({ code }) {
  const flag = document.createElement("img");
  flag.className = "flag";
  flag.src = `assets/medias/flags/${code.toLowerCase()}.svg`;
  flag.alt = "";
  return flag;
}

export function countryLabels(countries) {
  return countries.flatMap((country, index) => {
    const label = document.createElement("span");
    label.className = "country";
    label.append(flagImage(country), country.name);
    return index ? [", ", label] : [label];
  });
}

export function countryFlags(countries) {
  return countries.map((country) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "country-flag";
    button.setAttribute("aria-label", country.name);
    button.append(flagImage(country));
    return button;
  });
}
