/**
 * Runs after `expo export --platform web` (see the `export` script):
 * - takes the router's bundle out of the pages. They are static HTML and CSS,
 *   so all it would do is download 1.6 MB to draw again what is there;
 * - copies the router's not-found page to the 404.html GitHub Pages serves;
 * - writes sitemap.xml with the address each page gives as its own;
 * - checks that the export has what the site needs. A failing check exits
 *   with 1, so CI stops before deploying a broken site.
 */
const fs = require('fs');
const path = require('path');

const dist = path.resolve(__dirname, '..', 'dist');
const read = (name) => fs.readFileSync(path.join(dist, name), 'utf8');
const exists = (...name) => fs.existsSync(path.join(dist, ...name));

const BUNDLE =
  /<script[^>]*src="[^"]*\/_expo\/[^"]*"[^>]*><\/script>|<script type="module">globalThis\.__EXPO_ROUTER_HYDRATE__=true;<\/script>/g;
const NOT_FOUND = '+not-found.html';
const names = fs.readdirSync(dist).filter((name) => name.endsWith('.html') && name !== '404.html');
for (const name of names) {
  fs.writeFileSync(path.join(dist, name), read(name).replace(BUNDLE, ''));
}
fs.rmSync(path.join(dist, '_expo', 'static', 'js'), { recursive: true, force: true });

fs.copyFileSync(path.join(dist, NOT_FOUND), path.join(dist, '404.html'));

/** What search engines and shared links read of a page. */
const all = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[1]);
const meta = (html, key) =>
  all(html, /<meta ([^>]*)>/g)
    .filter((tag) => tag.includes(`"${key}"`))
    .map((tag) => /content="([^"]*)"/.exec(tag)?.[1]);

const pages = names
  .filter((name) => name !== NOT_FOUND)
  .sort((a, b) => (b === 'index.html') - (a === 'index.html') || a.localeCompare(b))
  .map((name) => {
    const html = read(name);
    return {
      name,
      html,
      title: all(html, /<title[^>]*>([^<]*)<\/title>/g),
      description: meta(html, 'description'),
      canonical: all(html, /<link [^>]*rel="canonical"[^>]*href="([^"]*)"/g),
      ogUrl: meta(html, 'og:url'),
      ogTitle: meta(html, 'og:title'),
      ogDescription: meta(html, 'og:description'),
      ogImage: meta(html, 'og:image'),
    };
  });
const site = new URL(pages[0].canonical[0] ?? 'https://missing.invalid');

// No <lastmod>: the date of the build is not the date a page changed.
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((page) => `  <url><loc>${page.canonical[0]}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n'),
);

const index = pages[0].html;
const notFound = read('404.html');
const releaseLinks = (
  index.match(/href="https:\/\/github\.com\/Dangalcan\/shoal\/releases/g) || []
).length;
const DATA = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const application = all(index, DATA)
  .flatMap((text) => JSON.parse(text)['@graph'])
  .find((thing) => thing['@type'] === 'SoftwareApplication');
const unique = (key) => new Set(pages.map((page) => page[key][0])).size === pages.length;

const checks = [
  [releaseLinks >= 2, `index.html has ${releaseLinks} release links (need 2)`],
  [application?.softwareVersion && !application.aggregateRating, 'index.html describes the app'],
  [meta(index, 'google-site-verification')[0], 'index.html proves its owner to Google'],
  [index.includes('target="_blank"'), 'index.html opens external links in a new tab'],
  [/<title[^>]*>Page not found/.test(notFound), '404.html has its title'],
  ...[...pages, { name: '404.html', html: notFound }].flatMap(({ name, html }) => [
    [
      (html.replace(DATA, '').match(/<script/g) || []).length === 1,
      `${name} has the site script and no other`,
    ],
    [(html.match(/<h1[ >]/g) || []).length === 1, `${name} has one h1`],
    [/<link[^>]*rel="stylesheet"/.test(html), `${name} links its stylesheet`],
  ]),
  ...pages.flatMap((page) => {
    const address = new URL(page.name === 'index.html' ? '/' : page.name.slice(0, -5), site).href;
    const image = page.ogImage[0] && new URL(page.ogImage[0]);
    return [
      [
        ['title', 'description', 'canonical', 'ogUrl', 'ogTitle', 'ogDescription', 'ogImage'].every(
          (key) => page[key].length === 1 && page[key][0],
        ),
        `${page.name} has each search and share tag once`,
      ],
      [
        page.canonical[0] === address && page.ogUrl[0] === address,
        `${page.name} gives ${address} as its address`,
      ],
      [image?.origin === site.origin && exists(image.pathname), `${page.name} has its share image`],
    ];
  }),
  [unique('title') && unique('description'), 'no two pages share a title or a description'],
  [read('robots.txt').includes(new URL('/sitemap.xml', site).href), 'robots.txt names the sitemap'],
  [!exists('_sitemap.html'), 'no _sitemap.html in the export'],
  [exists('CNAME') && read('CNAME').trim() === site.hostname, 'CNAME is the address of the site'],
  [exists('apple-touch-icon.png'), 'apple-touch-icon.png copied'],
  [exists('fonts', 'archivo.woff2'), 'typeface copied'],
];

let failed = false;
for (const [ok, label] of checks) {
  console.log(`${ok ? 'ok ' : 'FAIL'} ${label}`);
  if (!ok) failed = true;
}
if (failed) {
  console.error('The web export is incomplete.');
  process.exit(1);
}
