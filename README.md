# Shoal landing page

Website for [Shoal](https://github.com/Dangalcan/shoal), the desktop app for
Kubernetes clusters. It is served at <https://shoal.dangalcan.com>.

Expo Router exports it as static pages. The pages are plain HTML and one
stylesheet, so the export drops the router's JavaScript bundle and the site
works without it. It is a website only: the pages use DOM elements, which
React Native does not have on Android or iOS.

## Run

```bash
npm install

npm run web        # browser (dev server)
npm run export     # static site in dist/ (also writes dist/404.html)
```

## Test

```bash
npx playwright install firefox webkit   # once; Chrome is the installed one
npm run export
npm test                                # or: npm test -- --project=firefox
```

`tests/site.spec.ts` opens the exported site in Chrome, Firefox and WebKit
(the engine of Safari), on a desktop and on a phone: nothing in red in the
console, no request to another host, nothing wider than the window, fish
that swim and stop, recordings that play, reduced motion and no JavaScript.
It also leaves a screenshot of every section in `test-screenshots/`.

`.github/workflows/browsers.yml` runs it on every pull request, with WebKit
on macOS, and keeps the screenshots as artifacts of the run. The deploy does
not wait for it.

## Deploy

**GitHub Pages.** `.github/workflows/deploy-pages.yml` exports the site and
checks the result (`scripts/finish-export.js`) on every push and pull
request, and deploys it to Pages on pushes to `main` and manual runs. The
custom domain is set in the repository's Pages settings (with Pages served
from Actions, the `public/CNAME` file is only a reminder that Expo copies
into `dist/`). The site lives at the domain root, so no `BASE_URL` is set.
The deploy job skips itself while the repository is private, because Pages
on the Free plan needs a public repository.

One-time setup in the repository settings: Pages source "GitHub Actions",
custom domain `shoal.dangalcan.com`, and Enforce HTTPS once the certificate
is ready. DNS needs a `CNAME` record from `shoal` to `dangalcan.github.io`.

**Docker.** A multi-stage build that exports the site and serves it with
nginx (route fallbacks, real 404s, immutable caching for hashed bundles):

```bash
docker build -t shoal-site .
docker run --rm -p 8080:80 shoal-site
```

`app.config.js` still reads `BASE_URL` for builds under a subpath
(`--build-arg BASE_URL=/some/path`). Do not set it from Git Bash on
Windows, which rewrites `/path` into a Windows path.

## Structure

```
src/app/              expo-router routes
  +html.tsx           root HTML (typeface, the tags all pages share, the page script)
  +not-found.tsx      404 page (exported as 404.html for GitHub Pages)
  _layout.tsx         loads the stylesheet
  index.tsx           Home
  developers.tsx      Plugin developers
  nomad-to-kubernetes.tsx, docker-compose-to-kubernetes.tsx, kind-on-windows.tsx,
  lens-alternatives.tsx   the guides
src/components/       page.tsx (header, footer, depths, buttons, windows), meta.tsx (title,
                      description, canonical and share tags of one page), guide.tsx (tables, files
                      and end of a guide), pipe.tsx, fish.tsx, chart.tsx
src/guides.ts         the list of guides: footer, links between them
src/styles/site.css   colours, type, layout and every animation
src/lib/script.ts     the only JavaScript that ships: clips, pausing off screen, copy buttons
src/config.ts         repo URL, app version, has(), STABLE_RELEASED flag, site URL, link helpers
tests/                browser tests and the server they use
scripts/finish-export.js  drops the bundle, writes 404.html and sitemap.xml and checks the export
                      (run by `npm run export`)
scripts/draw-share-images.mjs  draws the share images of the guides (run by hand)
assets/images/        app icon, favicon, splash and Android icons
assets/screenshots/   WebP copies of the app screenshots
assets/clips/         short silent recordings of the app, each with a still as WebP
public/               copied as is into the export (CNAME, fonts/, og*.png, robots.txt, apple-touch-icon.png)
promo/                promo video source, export script and MP4s (not part of the site)
```

## Guides

A guide answers one question people search for, and has to be useful to
someone who never installs Shoal. Shoal comes after the answer, not instead
of it.

To add one: write `src/app/<path>.tsx` with a `<Meta>` of its own, end it
with `<GuideEnd>`, add it to `src/guides.ts`, draw its image in
`scripts/draw-share-images.mjs` and add the path to `PAGES` in the tests.
`npm run export` puts it in the sitemap, and fails if a page lacks a title,
a description, a canonical address or an image, or shares them with another.

What the guides say about other programs was checked, and goes stale:

- Compose: the results of kompose 1.38 for the two files on the page. Convert
  them again with a newer kompose before changing the version it names.
- Nomad: the job specification of Nomad 2.1. The examples and the numbers
  about Shoal come from the app repo at the tag in `TAG`.
- kind: its quick start, known issues and LoadBalancer pages.
- Lens alternatives: the page shows the day it was checked (`CHECKED`). Move
  the date only after reading all of these again:
  - Lens: its pricing page, the licensing questions of its docs (Lens ID, the
    10 million dollars) and the README of `lensapp/lens`.
  - Docker Desktop: the Kubernetes view and license pages of its docs.
  - Freelens, JET Pilot, k9s, Podman Desktop, Rancher Desktop: README, license
    and latest release of each repository, and the docs of the last two.
  - Headlamp: the desktop, plugins and FAQ pages of its docs, and the README of
    `headlamp-k8s/plugins` (which plugins come with the desktop app).
  - OpenLens and Kubernetes Dashboard: their READMEs.
  - What Shoal lacks: the app repo at the tag of `appVersion`.

## How it moves

The page is a dive: each section is one depth further down (`Depth` in
`page.tsx`, `--w0` to `--w8` in the stylesheet) and the download is on the
sand. A few rules keep it honest and light:

- Everything that moves is CSS, except the clips. Animations tied to the scroll sit behind
  `@supports (animation-timeline: view())`; without it the page stands still
  in its final state.
- Loops use `animation-play-state: var(--play)`, so the round switch in the
  corner stops all of them and the script stops the ones off the screen.
- `prefers-reduced-motion` turns every animation off, and the clips stay on
  their still.
- The windows show the real app. What the page says is what the published
  version does: put anything that a later one brings behind `has('x.y.z')`.

## Common edits

- **Prerelease-only period**: when `/releases/latest` has nothing to show
  again (only prereleases published), set `STABLE_RELEASED` to `false` in
  `src/config.ts` and `stableReleaseDate` to the day the stable version
  ships. The download buttons then open the releases list and the Home
  screen shows that date. Set it back to `true` on release day.
- **New release**: bump `appVersion` in `src/config.ts` once it is published.
  The download buttons point at the files of that version, and the text and
  screenshots behind `has()` appear. Read the Shoal section of each guide
  again: the Compose one has a paragraph only 0.10.0 needs, and `TAG` in the
  Nomad one is the version its examples come from. "When Shoal is not for you"
  in the Lens one is a list of what the app lacks, so a release can make it false.
- **New screenshots**: regenerate them in the app repo with
  `npm run screenshots` (see its `docs/E2E-TESTS.md`), then convert the
  `docs/images/*.png` files you need to WebP in `assets/screenshots/`.
- **New clips**: cut from a recording of the packaged app, without sound
  (`<name>.mp4`, H.264) and with a still beside it (`<name>.webp`).
- **New icon**: the icons in `assets/images/` are rendered from the app's
  `public/icon.svg`. `public/og.png` (1200x630) is drawn with the fish and
  the type of the site, and so are the ones of the guides, by
  `node scripts/draw-share-images.mjs`.

## History

The plugin marketplace screen (live catalog from kdMarket with an offline
snapshot) was removed for the 0.9 beta. It returns with Shoal 1.0; the code
is in commit `75d4c78` (`src/app/(tabs)/marketplace.tsx`,
`src/lib/marketplace.ts`, `src/data/catalog.ts`).

## License

LGPL-3.0-or-later, like the app. See [COPYRIGHT](COPYRIGHT) and
[LICENSE](LICENSE). The typeface, Archivo, has its own license, the
[SIL Open Font License](public/fonts/OFL.txt).
