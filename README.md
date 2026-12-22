# Foggy Museum

A quiet art guessing game. Identify a blurred painting in five attempts,
then discover the artwork, its artist and its museum label.

**[Play Foggy Museum](https://foggy-museum.thomaspericoi.com/)**

## How to play

**Daily** gives every player the same artwork. A new exhibition starts at
midnight in Paris, with a specific date available through a `?daily=YYYY-MM-DD`
link.

**Random** lets you share a permanent challenge. Each artwork has a public ID
and can be opened directly with `?painting=ABC234`.

- Search by title, artist, year or artistic movement.
- Submit a matching suggestion, or skip a glimpse.
- Each wrong guess or skip costs one of five attempts.
- Guessing correctly, reaching the final attempt or revealing the artwork
  shows the full image and museum label.
- Share a copy of your result or a link to the exact challenge.
- Visit your gallery to see every daily painting you identified, best scores first,
  and share it with a link.

Progress is saved in the browser, independently for each artwork. Random mode
does not immediately repeat paintings already identified on the same browser.
No account or personal information is required.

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

A shared `gallery.html?works=` link holds one digit per painting, so there is no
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
styles.css
gallery.css
favicon.svg
js/
  app.js
  game.js
  frames.js
  collection.js
  gallery.js
  gallery-page.js
  storage.js
  share.js
  console.js
  ascii-printer.min.js
  components/
data/
  paintings.json
  daily.json
assets/
  paintings/
  frames/
  picture-light.webp
  social-preview.png
  social-preview.svg
```

- [`js/game.js`](js/game.js) contains the pure game rules, search and
  Paris-time daily selection.
- [`js/app.js`](js/app.js) handles the interface, persistence, sharing and
  challenge navigation.
- [`js/gallery.js`](js/gallery.js) contains the pure gallery rules: scores,
  tiers, ranking and the shared link format.
- [`js/gallery-page.js`](js/gallery-page.js) hangs the gallery and handles
  sharing.
- [`gallery.css`](gallery.css) draws the room, the frames and the lights.
- [`js/collection.js`](js/collection.js), [`js/storage.js`](js/storage.js) and
  [`js/share.js`](js/share.js) hold the loading, saved games and copying that
  both pages use.
- [`js/components/`](js/components/) contains the native rendering components
  used for attempts, guess history and museum labels.
- [`data/paintings.json`](data/paintings.json) contains the catalogue,
  challenge IDs and artwork metadata.
- [`data/daily.json`](data/daily.json) contains `timezone`, `startDate` and the daily `rotation`. These settings drive artwork selection, exhibition numbering and the midnight countdown; no start date is hardcoded in JavaScript.
- [`assets/paintings/`](assets/paintings/) contains the bundled artwork
  reproductions.

## Maintain the collection

Add an artwork to [`data/paintings.json`](data/paintings.json) with:

- A stable, unique `id`.
- A unique six-character uppercase `shareId`.
- `difficulty`, `title`, `aliases`, `artist`, `date` and `movement`.
- `collection`, `description`, `image` and `source`.
- `imageSource`, `license`, `licenseUrl`, `imageCredit` and `rights`.

Download the usable reproduction into [`assets/paintings/`](assets/paintings/)
and keep the aspect ratio of the original file. Name files with a lowercase
ASCII artist-name and artwork-title, separated by a hyphen:

```text
vincent-van-gogh_the-starry-night.jpg
```

Always add new artworks at the end of the file and never reorder or remove
entries: shared gallery links identify paintings by their position.

Keep catalogue entries and public IDs stable. Public IDs are permanent challenge
references and are not derived from catalogue positions. Add each new `id` to
the `rotation` array in [`data/daily.json`](data/daily.json) to include it in
daily mode.

Frames are assigned automatically and never depend on the painting, so there is
no frame field to add. Their textures live in [`assets/frames/`](assets/frames/).

Search matching is case and accent insensitive. Aliases should contain established
alternative titles or translations, not misspellings or repeated artist names.
Artwork descriptions should be short original summaries rather than copied text.

The difficulty label is an editorial estimate of recognition for a general
audience. It raises the gallery score and scales the blur (easier paintings stay
foggier, harder ones clearer), but not the number of attempts.

## Tests

The gallery rules are covered by tests that only need Node.js:

```sh
node --test tests/
```

## Deployment

Serve the project directory over HTTPS on a static host. Upload `index.html`,
`gallery.html`, `styles.css`, `gallery.css`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `js/`, `data/` and
`assets/`.

No rewrite rules or server-side configuration are required. The catalogue,
JavaScript and JSON are publicly readable in the browser.

The canonical URL is
<https://foggy-museum.thomaspericoi.com/>. Shared challenge links use the
active host. Update the canonical, Open Graph and Twitter metadata in
[`index.html`](index.html), and the sitemap and robots files, if the domain
changes.

## Stack

- HTML.
- CSS.
- Vanilla JavaScript.
- Local JSON data.
- Static assets hosted as a client-side site.

## Credits

The catalogue contains 100 bundled artwork reproductions. Source, licence and
credit information is preserved in the catalogue and shown in the museum label
after reveal.

Artwork information is sourced from English Wikipedia. Reproductions are
sourced from Wikimedia Commons. Commons rights declarations can vary by
territory, so consult the linked file and licence before reuse.

The artworks belong to their respective rights holders and collections.
