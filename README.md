# Foggy Museum

Can you recognise a painting through the fog? Identify the artwork in five
attempts as the image gradually comes into focus, then discover its artist
and story through a museum-style label.

**[Play Foggy Museum](https://foggy-museum.thomaspericoi.com/)**

[![Foggy Museum logo over a blurred Mona Lisa](assets/medias/social-preview.png)](https://foggy-museum.thomaspericoi.com/)

## How to play

**Daily** gives everyone the same painting. A new exhibition starts at midnight
in Paris. **Random** lets you explore the whole catalogue at your own pace.

Search by title, artist, nationality, year or artistic movement and select a
painting. Each wrong guess or skipped glimpse uses one attempt and brings the
artwork into sharper focus. Identify it within five attempts to win.

- Use the arrow keys to browse suggestions and Enter to select one.
- Skip a glimpse to see more detail, or reveal the artwork to end the game.
- After the reveal, view the full-size image, read its museum label or visit
  English Wikipedia to learn more.

Your browser saves Daily and Random progress separately, even when both modes
pick the same painting. Share your result or a link to the same challenge
without revealing the answer, using native sharing when available.

Random excludes works you have already finished in that mode. Once you finish
the collection, the next draw starts a new Random cycle. Daily progress and
your gallery are preserved.

### Your gallery

Every daily painting you identify hangs in your gallery. Earlier guesses and
harder works earn more points, richer frames and brighter lighting. Pin up to
three favourites and share your gallery with a link.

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

## Catalogue at a glance

- **200 artworks** by **113 artists**.
- **200 artworks** in the [daily rotation](assets/data/daily.json).
- **4 difficulty levels** — 24 Easy, 75 Medium, 74 Hard and 27 Expert.
- Alternative and translated titles supported in search.
- Museum labels with context, collection details, image credits and licence links.

## Run locally

Foggy Museum is a static site built with HTML, CSS and vanilla JavaScript.
There are no dependencies to install or build steps to run.

From the project directory, start a local HTTP server so the browser can load
the JavaScript modules and JSON files.

```sh
python3 -m http.server 8080
```

Open the [game](http://localhost:8080/) or the [gallery](http://localhost:8080/gallery.html).
When using this basic server, use `gallery.html` directly; the deployed site’s
extensionless `/gallery` links require equivalent routing from the host.

## Maintain the game

Edit the JSON files in [`assets/data/`](assets/data/) directly. Publish catalogue,
image and schedule changes together when adding an artwork.

### Painting catalogue

Add an artwork to [`assets/data/paintings.json`](assets/data/paintings.json) with:

- A unique internal `id`, formed from the title as a lowercase ASCII kebab-case slug; add the artist to disambiguate if needed.
- A unique six-character uppercase `shareId` for the public challenge code.
- `difficulty`, `title`, `aliases`, `artist`, `date` and `movement`.
- `collection`, `description`, `image` and `source`.
- `imageSource`, `license`, `licenseUrl`, `imageCredit` and `rights`.

A new artist also needs an entry in [`assets/data/artists.json`](assets/data/artists.json),
spelled exactly as in the catalogue, with an ISO 3166 alpha-2 country code. Use the
modern country for early artists, and two codes only when a dual nationality is well
documented. A new country needs an entry in [`assets/data/countries.json`](assets/data/countries.json) and
its flag emoji is generated from the country code.

Download the usable reproduction into [`assets/medias/paintings/`](assets/medias/paintings/)
and keep the aspect ratio of the original file. Name files with a lowercase
ASCII artist-name and artwork-title, separated by an underscore:

```text
vincent-van-gogh_the-starry-night.jpg
```

Keep the catalogue sorted by `id`. Every artwork has a permanent `galleryIndex`,
used for shared gallery scores and pinned paintings. The current indices were
assigned from zero in `id` order.

Keep catalogue entries and public IDs stable. Public IDs are permanent challenge
references and are not derived from catalogue positions. Append new gallery indices after the current highest index; keep them unique
and contiguous even when re-sorting the catalogue.

Frames are assigned automatically and never depend on the painting, so there is
no frame field to add. Their textures live in [`assets/medias/frames/`](assets/medias/frames/).

Search matching is case and accent insensitive. Aliases should contain established
alternative titles or translations, not misspellings or repeated artist names.
Artwork descriptions should be short original summaries rather than copied text.

### Daily rotation

Edit [`assets/data/daily.json`](assets/data/daily.json). `timezone` sets the daily
boundary, `startDate` sets the first exhibition date, and `rotation` lists artwork
IDs in order. The sequence repeats after its last entry.

Add a new artwork’s ID to the rotation to include it in Daily. Reordering the
sequence, changing its length or changing the start date can alter past and
current challenges, so keep the published schedule stable when possible.

Daily links use `?daily=YYYY-MM-DD`; Random links use `?painting=ABC234`, where
`ABC234` is the artwork’s permanent `shareId`. Keep existing IDs and gallery
indices stable so saved games and shared links continue to work.

### Difficulty and matching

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

## Project structure

```text
index.html
gallery.html
assets/css/styles.css
assets/css/gallery.css
assets/fonts/
  dm-sans/
  libre-baskerville/
  dynapuff/
favicon.svg
assets/js/
  app.js
  analytics.js
  credits.js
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
  icons.svg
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
- [`assets/js/share.js`](assets/js/share.js) reads shared-link values and opens native sharing,
  with clipboard and manual-copy fallbacks.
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
- [`assets/js/analytics.js`](assets/js/analytics.js) sends action events to GoatCounter.
- [`assets/js/credits.js`](assets/js/credits.js) prints console credits and art-themed ASCII.
- [`assets/fonts/`](assets/fonts/) contains local WOFF2 files for DM Sans, Libre Baskerville
  and DynaPuff (700, footer signature only), along with their licenses.

## Deployment

Serve the project directory over HTTPS on a static host. Publish `index.html`,
`gallery.html`, `assets/`, `favicon.svg`, `robots.txt` and `sitemap.xml`. The game
runs in the browser, and the catalogue is publicly readable. Configure `/gallery`
to serve `gallery.html` if your host does not resolve extensionless pages.

For a different domain, update the canonical URL and social preview tags in
[`index.html`](index.html) and [`gallery.html`](gallery.html), plus
[`robots.txt`](robots.txt) and [`sitemap.xml`](sitemap.xml). Shared links use the
active host. Remove or replace the GoatCounter scripts in both HTML pages to
avoid sending visits to the original site’s analytics.

GoatCounter events use a `daily-` or `random-` prefix. `started` records the first
guess, skipped glimpse or immediate reveal. `won`, `lost`, `gave-up` and
`glimpse-skipped` record those actions as they happen. `shared` records a successful
native share or clipboard copy; `link-copied` records a copied challenge link.
`gallery-shared` records a successful gallery share. Restoring a saved game does
not replay events. Event names and titles contain no guesses or artwork IDs.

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

Artwork information is sourced from English Wikipedia. Reproductions are mostly
sourced from Wikimedia Commons. Each artwork’s museum label includes its source,
image credit and licence information.

Artworks and reproductions belong to their respective rights holders and collections.

## License

The source code of Foggy Museum is licensed under the [MIT License](LICENSE).

Artwork reproductions, fonts and other third-party content are excluded from this
license. See [NOTICE.md](NOTICE.md) for more information.
