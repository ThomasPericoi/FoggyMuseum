# Foggy Museum

A quiet, daily art guessing game. Identify a blurred painting in five attempts, then discover its museum label. Includes 100 artworks, with per-file Wikimedia Commons rights metadata.

## Run

From this directory:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. No install, build, backend or API keys. Use an HTTP server rather than opening `index.html` directly, since the app fetches local JSON and uses JavaScript modules.

## Play

- **Daily:** a shared painting that changes at midnight in Europe/Paris. Links such as `?daily=2026-12-20` open a specific exhibition. Future and invalid dates are rejected.
- **Random:** each artwork has a permanent six-character public ID and a direct URL such as `?painting=ABC234`. The ID is displayed as a read-only reference above the painting. Copy its link to share the challenge, or use Random / Another painting to draw a different work. Random draws exclude paintings already correctly identified on this browser, including daily games. Shared IDs remain accessible. Progress is saved separately per artwork and survives refresh or switching challenges.
- Search titles, aliases, artists, dates or artistic movements. Matching ignores case and accents. Suggestions show the artist, date and movement, and are sorted alphabetically by title. Use arrow keys and Enter to select a suggestion, then submit. A painting can only be guessed once per visit.
- Wrong guesses and skips use one of five attempts. The final attempt remains slightly blurred. A correct guess, five misses or confirmed reveal shows the full artwork.
- After the artwork is revealed, use **View full-size artwork** to open a full-screen view, including on mobile.
- Game progress stays in this browser’s localStorage; no statistics are collected. Sharing copies only a score, attempt indicators and a link, never the answer. “Copy link” shares the exact random challenge before or after playing; the result button includes the same link. Public IDs contain no title or artist, and each player keeps their own progress.

## Project

- `index.html`: semantic gallery layout and dialogs.
- `styles.css`: responsive ivory/forest-green design, system serif/sans-serif typography and reduced-motion support.
- `js/game.js`: pure rules, search and Paris-time daily selection.
- `js/app.js`: UI orchestration, image handling, persistence and sharing.
- `js/components/`: native rendering components for attempts, guess history and the museum label.
- CSS is grouped by component, with shared settings and responsive rules; element IDs remain stable JavaScript hooks. Section headings and the `byId` convention follow the neighbouring LyricsGuessr project.
- `data/paintings.json`: catalogue, source links, rights, descriptions and aliases.
- `data/daily.json`: a single rotation of 100 artworks. Exhibition 1 is 21 December 2026.
- `assets/paintings/`: locally bundled reproductions; no external runtime requests.

The implementation follows the sibling LyricsGuessr’s static HTML/CSS/JavaScript module architecture and date-based daily links. That project is unchanged.

## Maintain the collection

Add a record to `data/paintings.json` with a permanent unique internal `id`, a unique six-character uppercase `shareId` (letters and digits 2–9, without title/artist hints), `difficulty` (Easy, Medium, Hard or Expert), `title`, `artist`, `date`, `movement`, local `image` path, `collection`, `source` (English Wikipedia article), `imageSource` (reproduction source), `rights`, `aliases` array and `description`. Download a suitably sized, licensed JPEG reproduction into `assets/paintings/`; preserve its original aspect ratio. Name it `artist-name_painting-title.jpg`, using lowercase ASCII and hyphens, for example `vincent-van-gogh_the-starry-night.jpg`. Keep source and rights information with each work, and keep catalogue records sorted by `id`.

New catalogue entries are available to random mode and autocomplete immediately. Add their IDs to the single `rotation` array in `data/daily.json` to include them in daily mode. The array order determines the daily sequence, repeating after the last entry. Preserve existing `id` and `shareId` values so saved visits and shared links remain valid. Never generate public IDs from the catalogue’s array positions.

Playable images are obtained from Wikimedia Commons. Commons public-domain declarations may have territorial limits; see each record’s rights note. Artwork information is sourced from English Wikipedia and credited on each reveal, with a link to the relevant article. Descriptions are short original summaries, not copied article text. Each record also retains its Wikimedia Commons image source in `imageSource`, the declared licence in `license` / `licenseUrl`, a display credit in `imageCredit`, and explanatory rights information in `rights`. The Great Wave is a woodblock print, included alongside paintings as a widely familiar artwork.

## Deploy

Upload `index.html`, `styles.css`, `favicon.svg`, `js/`, `data/` and `assets/` to any static HTTPS host. No rewrite rules are needed. Serve JSON and JavaScript with their usual MIME types. Use revalidation or short caching for HTML, JavaScript and JSON so catalogue updates ship together; artwork files can be cached longer.

Basic description and Open Graph title/description metadata are included. Once the final domain is known, add canonical and `og:url` tags plus an absolute `og:image` URL for a social preview. Shared links use the current host. There are no analytics, cookies or external font dependencies.

This is a client-side casual game: the catalogue and answer can be inspected in browser tools. Clearing browser data clears local progress; it does not sync across devices. Statistics from earlier versions are automatically removed on startup.

Difficulty is an editorial estimate of recognition by a non-specialist audience: Easy (widely recognised), Medium (fairly well known), Hard (more niche), Expert (mainly familiar to art enthusiasts). It does not change blur or attempts and can vary by cultural background.

Catalogue key order: identity (`id`, `shareId`), artwork (`title`, `aliases`, `artist`, `date`, `movement`), gameplay (`difficulty`), museum label (`collection`, `description`), then media and attribution (`image`, `source`, `imageSource`, `license`, `licenseUrl`, `imageCredit`, `rights`).

## Image credits

The catalogue contains 100 playable reproductions downloaded from Wikimedia Commons. Image source and licence links appear in the reveal. Only artworks with a bundled, usable reproduction are included in the catalogue and daily rotation.

The `rights` field records important qualifications: Nighthawks is described as public domain in the US due to non-renewal; Automat has a US publication-based public-domain declaration; IKB 191 is tagged PD-ineligible because of its simple monochrome. These are Commons declarations, not universal reuse guarantees. Preserve the exact source, credit and licence when replacing an image.

The active collection includes historical paintings, prints and drawings, including artistic nudity and disturbing mythological imagery (Courbet and Goya). Series are represented by a specific reproduction, with the corresponding collection and date.

`movement` records an editorial art-historical classification and is shown alongside the contextual description in the reveal. Aliases contain established alternative titles or translations only, never misspellings or artist keywords. Rousseau is represented by _The Dream_, rated Hard.
