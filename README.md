# Foggy Museum

A quiet art guessing game. Identify a blurred painting in five attempts,
then discover the artwork, its artist and its museum label.

**[Play Foggy Museum](https://foggy-museum.thomaspericoi.com/)**

[![Foggy Museum logo behind a blurred Mona Lisa](assets/medias/social-preview.png)](https://foggy-museum.thomaspericoi.com/)

## How to play

**Daily** gives every player the same artwork. A new exhibition starts at
midnight in Paris, with any date since the first exhibition available through a
`?daily=YYYY-MM-DD` link.

**Random** lets you share a permanent challenge. Each artwork has a public ID
and can be opened directly with `?painting=ABC234`.

- Search by title, artist, nationality ("France" or "French"), year or artistic
  movement.
- Submit a matching suggestion, or skip a glimpse.
- Each wrong guess or skip costs one of five attempts.
- Guessing correctly, reaching the final attempt or revealing the artwork
  shows the full image and museum label.
- Share a copy of your result or a link to the exact challenge.
- Visit your gallery to see every daily painting you identified, best scores first,
  and share it with a link.

Progress is saved in the browser, independently for each artwork. Random mode
excludes artworks already finished in Random (identified or revealed). Once all
artworks have been finished, the next random draw clears only Random progress and
starts a new cycle. Daily progress and gallery pins are preserved. Opening a shared
challenge still restores that artwork’s saved game until the next cycle starts.
No account or personal information is required.

## Gallery and scores

| Glimpse | Easy | Medium | Hard | Expert |
| ------- | ---- | ------ | ---- | ------ |
| First   | 100  | 125    | 150  | 200    |
| Second  | 80   | 100    | 120  | 160    |
| Third   | 60   | 75     | 90   | 120    |
| Fourth  | 40   | 50     | 60   | 80     |
| Final   | 20   | 25     | 30   | 40     |

The score sets the frame and the lights: gilt from 100 points, silver from 75,
walnut from 50, oak from 30 and a bare edge below. A painting found several
times keeps its best result.

The three best scores hang first. Players can pin up to three paintings there
instead, and the best scores fill the places left.

A shared `gallery?works=` link holds one digit per painting, so there is no
server or account, and the link is a snapshot. An optional `top=` lists the
catalogue positions of the pinned paintings. Visitors do not see today's
painting until they have finished it themselves.

## Run locally

Foggy Museum is a static site built with HTML, CSS and vanilla JavaScript.
It has no dependencies, build step or backend.

From the project directory, start a local HTTP server:

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080/>. An HTTP server is required because the game
loads local JSON files.

## Project structure

```text
index.html
gallery.html
assets/css/styles.css
assets/css/gallery.css
favicon.svg
assets/js/
  app.js
  analytics.js
  game.js
  daily.js
  search.js
  countries.js
  frames.js
  collection.js
  gallery.js
  gallery-page.js
  storage.js
  share.js
  vendor/
    ascii-printer.min.js
  components/
    artwork.js
    autocomplete.js
    countdown.js
    attempts.js
    icon.js
    history.js
    museum-label.js
assets/data/
  paintings.json
  artists.json
  countries.json
  daily.json
assets/medias/
  paintings/
  frames/
  picture-light.webp
  social-preview.png
```

- [`assets/js/game.js`](assets/js/game.js) contains the pure game rules and saved-game validation.
- [`assets/js/daily.js`](assets/js/daily.js) handles Paris dates and daily selection.
- [`assets/js/search.js`](assets/js/search.js) handles catalogue search and text normalisation.
- [`assets/js/app.js`](assets/js/app.js) owns the current game state and coordinates components,
  persistence, sharing and challenge navigation.
- [`assets/js/gallery.js`](assets/js/gallery.js) contains the pure gallery rules: scores,
  tiers, ranking and the shared link format.
- [`assets/js/gallery-page.js`](assets/js/gallery-page.js) hangs the gallery and handles
  sharing.
- [`assets/css/gallery.css`](assets/css/gallery.css) draws the room, the frames and the lights.
- [`assets/js/collection.js`](assets/js/collection.js) and
  [`assets/js/storage.js`](assets/js/storage.js) handle catalogue loading and saved games.
- [`assets/js/share.js`](assets/js/share.js) reads shared-link values and copies links or
  results to the clipboard.
- [`assets/data/countries.json`](assets/data/countries.json) names the countries and the words that find
  them in the search.
- [`assets/js/components/`](assets/js/components/) contains the native rendering components
  used for autocomplete, artwork loading and full-screen viewing, the countdown,
  attempts, guess history, icons and museum labels. Components receive their DOM
  roots or elements explicitly; interactive components report actions through callbacks.
- [`assets/js/countries.js`](assets/js/countries.js) formats country labels and flags.
- [`assets/js/vendor/`](assets/js/vendor/) contains the third-party ASCII printer.
- [`assets/data/paintings.json`](assets/data/paintings.json) contains the catalogue,
  challenge IDs and artwork metadata.
- [`assets/data/artists.json`](assets/data/artists.json) maps each artist to their country codes.
- [`assets/data/daily.json`](assets/data/daily.json) contains `timezone`, `startDate` and the daily `rotation`. These settings drive artwork selection, exhibition numbering and the midnight countdown; no start date is hardcoded in JavaScript.
- [`assets/medias/paintings/`](assets/medias/paintings/) contains the bundled artwork
  reproductions.

## Maintain the collection

Add an artwork to [`assets/data/paintings.json`](assets/data/paintings.json) with:

- A unique internal `id`, formed from the title as a lowercase ASCII kebab-case slug; add the artist to disambiguate if needed.
- A unique six-character uppercase `shareId` for the public challenge code.
- `difficulty`, `title`, `aliases`, `artist`, `date` and `movement`.
- `collection`, `description`, `image` and `source`.
- `imageSource`, `license`, `licenseUrl`, `imageCredit` and `rights`.

The catalogue currently contains 200 artworks.

Estimate `difficulty` from how readily a non-specialist can identify the artwork,
using both its familiarity and visible clues:

- `Easy`: widely recognisable popular icons, such as the Mona Lisa or The Great Wave.
- `Medium`: familiar works or subjects that provide a clear route to the answer.
- `Hard`: identifying the work usually calls for a broad interest in art.
- `Expert`: identifying the specific work usually calls for closer knowledge of an artist or movement, even for an art enthusiast.

A recognisable sitter, pose or distinctive portrait can make an unfamiliar title
accessible through search. Portraits should therefore generally sit below equally
unfamiliar landscapes or abstract works; an obscure sitter can still justify Hard.
Recognising an artist’s style alone is not enough when several similar works are
in the catalogue. Do not rank works by market price or impose quotas per level.

These are editorial estimates, with recognition varying by country. Difficulty also
adjusts blur and scoring, so change it deliberately. Use the existing English labels
for `movement` (including established schools or periods when more useful), with
consistent capitalisation. Keep `aliases` to recognised alternative or translated
titles; accents and letter case are already ignored by search.

A new artist also needs an entry in [`assets/data/artists.json`](assets/data/artists.json),
spelled exactly as in the catalogue, with an ISO 3166 alpha-2 country code. Use the
modern country for early artists, and two codes only when a dual nationality is well
documented. A new country needs an entry in [`assets/data/countries.json`](assets/data/countries.json) and
its flag emoji is generated from the country code.

Download the usable reproduction into [`assets/medias/paintings/`](assets/medias/paintings/)
and keep the aspect ratio of the original file. Name files with a lowercase
ASCII artist-name and artwork-title, separated by a hyphen:

```text
vincent-van-gogh_the-starry-night.jpg
```

Keep the catalogue sorted by `id`. Every artwork has a permanent `galleryIndex`,
used for shared gallery scores and pinned paintings. The current indices were
assigned from zero in `id` order.

Keep catalogue entries and public IDs stable. Public IDs are permanent challenge
references and are not derived from catalogue positions. Add each new `id` to
the `rotation` array in [`assets/data/daily.json`](assets/data/daily.json) to include it in
daily mode.

Frames are assigned automatically and never depend on the painting, so there is
no frame field to add. Their textures live in [`assets/medias/frames/`](assets/medias/frames/).

Search matching is case and accent insensitive. Aliases should contain established
alternative titles or translations, not misspellings or repeated artist names.
Artwork descriptions should be short original summaries rather than copied text.

The difficulty label is an editorial estimate of recognition for a general
audience. It raises the gallery score and scales the blur (easier paintings stay
foggier, harder ones clearer), but not the number of attempts.

## Deployment

Serve the project directory over HTTPS on a static host. Upload `index.html`,
`gallery.html`, `assets/css/styles.css`, `assets/css/gallery.css`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `assets/js/`, `assets/data/` and
`assets/`.

No rewrite rules or server-side configuration are required. The catalogue,
JavaScript and JSON are publicly readable in the browser.

The canonical URL is
<https://foggy-museum.thomaspericoi.com/>. Shared challenge links use the
active host. Update the canonical, Open Graph and Twitter metadata in
[`index.html`](index.html), and the sitemap and robots files, if the domain
changes.

> [!NOTE]
> **Reset local progress**
>
> Open the browser console on Foggy Museum and run:
>
> ```js
> Object.keys(localStorage)
>   .filter((key) => key.startsWith("foggymuseum:"))
>   .forEach((key) => localStorage.removeItem(key));
>
> location.reload();
> ```
>
> This clears Foggy Museum's saved progress on the current site and browser,
> including identified artworks, then reloads the page. Other localStorage
> entries are left untouched.

## Credits

Icons from [IconSVG](https://iconsvg.xyz/).

Web analytics by [GoatCounter](https://www.goatcounter.com/).

The artwork reproductions are bundled with the site. Source, licence and credit
information is preserved in the catalogue and shown in the museum label after
reveal.

Artwork information is sourced from English Wikipedia. Reproductions are mostly
sourced from Wikimedia Commons. Commons rights declarations can vary by territory.

The artworks belong to their respective rights holders and collections.

## License

The source code of Foggy Museum is licensed under the [MIT License](LICENSE).

This license does not apply to artwork reproductions or third-party assets, which remain subject to their respective copyrights and licences.

Foggy Museum is an educational game designed to promote the discovery of art, artists and art history. No copyright or ownership over the featured artworks is claimed.

See the [NOTICE](NOTICE) file for further information regarding copyright and third-party content.
