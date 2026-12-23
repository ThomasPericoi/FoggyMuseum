/*____________________________________ COUNTRIES ____________________________________*/

function flagImage({ code }) {
  const flag = document.createElement("img");
  flag.className = "flag";
  flag.src = `assets/flags/${code.toLowerCase()}.svg`;
  flag.alt = "";
  return flag;
}

/** Nodes listing countries as a flag beside its name, separated by commas. */
export function countryLabels(countries) {
  return countries.flatMap((country, index) => {
    const label = document.createElement("span");
    label.className = "country";
    label.append(flagImage(country), country.name);
    return index ? [", ", label] : [label];
  });
}

/** Flags alone, each showing its country name on hover, tap or keyboard focus. */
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
