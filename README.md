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
  +html.tsx           root HTML (description, Open Graph tags, typeface, the page script)
  +not-found.tsx      404 page (exported as 404.html for GitHub Pages)
  _layout.tsx         loads the stylesheet
  index.tsx           Home
  developers.tsx      Plugin developers
src/components/       page.tsx (header, footer, depths, buttons, windows), fish.tsx, chart.tsx
src/styles/site.css   colours, type, layout and every animation
src/lib/script.ts     the only JavaScript that ships: clips, pausing off screen, copy buttons
src/config.ts         repo URL, app version, has(), STABLE_RELEASED flag, site URL, link helpers
tests/                browser tests and the server they use
scripts/finish-export.js  drops the bundle, writes 404.html and checks the export (run by `npm run export`)
assets/images/        app icon, favicon, splash and Android icons
assets/screenshots/   WebP copies of the app screenshots
assets/clips/         short silent recordings of the app, each with a still as WebP
public/               copied as is into the export (CNAME, fonts/, og.png, robots.txt, apple-touch-icon.png)
promo/                promo video source, export script and MP4s (not part of the site)
```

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
  screenshots behind `has()` appear.
- **New screenshots**: regenerate them in the app repo with
  `npm run screenshots` (see its `docs/E2E-TESTS.md`), then convert the
  `docs/images/*.png` files you need to WebP in `assets/screenshots/`.
- **New clips**: cut from a recording of the packaged app, without sound
  (`<name>.mp4`, H.264) and with a still beside it (`<name>.webp`).
- **New icon**: the icons in `assets/images/` are rendered from the app's
  `public/icon.svg`. `public/og.png` (1200x630) is drawn with the fish and
  the type of the site.

## History

The plugin marketplace screen (live catalog from kdMarket with an offline
snapshot) was removed for the 0.9 beta. It returns with Shoal 1.0; the code
is in commit `75d4c78` (`src/app/(tabs)/marketplace.tsx`,
`src/lib/marketplace.ts`, `src/data/catalog.ts`).

## License

LGPL-3.0-or-later, like the app. See [COPYRIGHT](COPYRIGHT) and
[LICENSE](LICENSE). The typeface, Archivo, has its own license, the
[SIL Open Font License](public/fonts/OFL.txt).
