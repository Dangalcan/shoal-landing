/**
 * Draws the image a shared link to each guide shows: public/og-*.png, 1200x630.
 * Run it by hand after changing a title below: `node scripts/draw-share-images.mjs`.
 * It uses the installed Chrome, like the tests.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const file = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const FISH = 'M18 0C10-10-6-10-14 0L-24-8L-21 0L-24 8L-14 0C-6 10 10 10 18 0Z';
const NAVY = '#0b2233';
const TEAL = '#2dd4bf';
const GOLD = '#fcd34d';
const WATER = '#22a798';
const GLASS = '#1a6a72';

const fish = (x, y, size, color = NAVY) =>
  `<path d="${FISH}" fill="${color}" transform="translate(${x} ${y}) scale(${size})"/>`;
const tank = (x, y, width, height) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="26" fill="${WATER}" stroke="${GLASS}" stroke-width="12"/>
   <path d="M${x + 24} ${y + 46}H${x + width - 24}" stroke="#a5efe0" stroke-width="5"/>`;

const IMAGES = {
  'og-nomad.png': {
    title: ['Nomad to', 'Kubernetes'],
    text: 'What every block of a job becomes, and what has no equivalent',
    // One pod on each node, whatever the node.
    picture: [
      [86, GOLD],
      [238, NAVY],
      [390, NAVY],
    ]
      .map(([y, color]) => tank(800, y, 330, 132) + fish(970, y + 88, 2.9, color))
      .join(''),
  },
  'og-compose.png': {
    title: ['Docker', 'Compose to', 'Kubernetes'],
    text: 'What kompose writes, and what it leaves for you to fix',
    // The api asks for a database that lost its name: a pipe with a gap.
    picture: `<path d="M960 235V282M960 356V400" stroke="${GLASS}" stroke-width="86"/>
      <path d="M960 225V282M960 356V410" stroke="${WATER}" stroke-width="62"/>
      ${tank(810, 84, 300, 156)}${tank(810, 394, 300, 156)}
      ${fish(900, 172, 2.5)}${fish(1020, 196, 2.5)}
      <g transform="rotate(90 960 306)">${fish(960, 306, 2)}</g>
      ${fish(966, 494, 3, GOLD)}`,
  },
  'og-lens.png': {
    title: ['Lens', 'alternatives'],
    text: 'Seven free and open source apps for Kubernetes',
    // Seven apps, and one of them is yours.
    picture:
      tank(790, 84, 340, 462) +
      [
        [888, 186],
        [1050, 214],
        [950, 288],
        [1056, 362],
        [890, 386],
        [1040, 456],
        [910, 488],
      ]
        .map(([x, y], i) => (i === 2 ? fish(x, y, 3.6, GOLD) : fish(x, y, 2.3)))
        .join(''),
  },
  'og-kind.png': {
    title: ['kind on', 'Windows'],
    text: 'Install it, create a cluster and see what is inside',
    // Windows, Docker's virtual machine, the node, and the pods in it.
    picture: [
      [690, 92, 450, 446],
      [730, 142, 370, 356],
      [770, 192, 290, 266],
    ]
      .map(
        ([x, y, width, height]) =>
          `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="30" fill="${WATER}" fill-opacity=".55" stroke="${GLASS}" stroke-width="11"/>`,
      )
      .join('') + [fish(862, 262, 2.2), fish(980, 304, 2.2, GOLD), fish(866, 352, 2.2), fish(974, 402, 2.2)].join(''),
  },
};

/** Depth lines, like the ones of a chart, around the picture. */
const contours = Array.from({ length: 11 }, (_, i) => {
  const reach = 150 + i * 92;
  const points = Array.from({ length: 10 }, (_, j) => {
    const angle = (j / 10) * 2 * Math.PI;
    const r = reach * (1 + 0.16 * Math.sin(j * 2.3 + i * 0.35) + 0.07 * Math.cos(j * 4.1));
    return [930 + r * 1.15 * Math.cos(angle), 315 + r * 0.8 * Math.sin(angle)];
  });
  const at = (j) => points[(j + 10) % 10];
  const curve = points.map((_, j) => {
    const [a, b, c, d] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
    const handle = (p, q, r) => [q[0] + (r[0] - p[0]) / 6, q[1] + (r[1] - p[1]) / 6];
    return `C${handle(a, b, c)} ${handle(d, c, b)} ${c}`;
  });
  return `<path d="M${at(0)}${curve.join('')}Z" fill="none" stroke="${GLASS}" stroke-opacity=".3" stroke-width="1.6"/>`;
}).join('');

const mark = [0, 60, 120, 180, 240, 300]
  .map(
    (a) =>
      `<path d="${FISH}" fill="${a === 300 ? GOLD : NAVY}" transform="rotate(${a}) translate(46 0) rotate(90) scale(.95)"/>`,
  )
  .join('');

const font = readFileSync(file('public/fonts/archivo.woff2')).toString('base64');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, { title, text, picture }] of Object.entries(IMAGES)) {
  await page.setContent(`<style>
      @font-face { font-family: Archivo; src: url(data:font/woff2;base64,${font}); font-weight: 100 900; font-stretch: 62% 125%; }
      body { margin: 0; background: ${TEAL}; color: ${NAVY}; font-family: Archivo; }
      svg { position: absolute; inset: 0; }
      .brand { position: absolute; left: 72px; top: 58px; font: 800 36px/52px Archivo; font-stretch: 118%; padding-left: 68px; }
      .brand svg { width: 52px; height: 52px; }
      .words { position: absolute; left: 72px; bottom: 62px; width: 600px; }
      h1 { margin: 0; font-size: ${title.length > 2 ? 84 : 94}px; font-weight: 850; font-stretch: 122%; line-height: 0.98; letter-spacing: -0.03em; white-space: nowrap; }
      p { margin: 26px 0 0; width: 500px; font-size: 31px; font-weight: 600; line-height: 1.25; text-wrap: balance; }
    </style>
    <svg viewBox="0 0 1200 630">${contours}${picture}</svg>
    <div class="brand"><svg viewBox="-68 -68 136 136">${mark}</svg>Shoal</div>
    <div class="words"><h1>${title.join('<br>')}</h1><p>${text}</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file(`public/${name}`) });
}
await browser.close();
