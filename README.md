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

Progress is saved in the browser, independently for each artwork. Random mode
does not immediately repeat paintings already identified on the same browser.
No account or personal information is required.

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
styles.css
favicon.svg
js/
  app.js
  game.js
  frames.js
  console.js
  ascii-printer.min.js
  components/
data/
  paintings.json
  daily.json
assets/
  paintings/
  frames/
  social-preview.png
  social-preview.svg
```

- [`js/game.js`](js/game.js) contains the pure game rules, search and
  Paris-time daily selection.
- [`js/app.js`](js/app.js) handles the interface, persistence, sharing and
  challenge navigation.
- [`js/components/`](js/components/) contains the native rendering components
  used for attempts, guess history and museum labels.
- [`data/paintings.json`](data/paintings.json) contains the catalogue,
  challenge IDs and artwork metadata.
- [`data/daily.json`](data/daily.json) contains the daily rotation.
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
audience. It also scales the blur (easier paintings stay foggier, harder ones
clearer) but not the number of attempts.

## Deployment

Serve the project directory over HTTPS on a static host. Upload `index.html`,
`styles.css`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `js/`, `data/` and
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
