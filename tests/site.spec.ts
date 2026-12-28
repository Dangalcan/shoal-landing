import { expect, test, type Page } from '@playwright/test';

const GUIDES = ['/nomad-to-kubernetes', '/docker-compose-to-kubernetes', '/kind-on-windows', '/lens-alternatives'];
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'developers', path: '/developers' },
  { name: 'nomad', path: '/nomad-to-kubernetes' },
  { name: 'compose', path: '/docker-compose-to-kubernetes' },
  { name: 'kind', path: '/kind-on-windows' },
  { name: 'lens', path: '/lens-alternatives' },
  { name: 'not found', path: '/nothing-here' },
];

/** Everything a visitor's console or network tab would show in red. */
function watchForTrouble(page: Page, baseURL: string) {
  const trouble: string[] = [];
  page.on('pageerror', (error) => trouble.push(`script: ${error.message}`));
  page.on('console', (message) => {
    // The 404 page is a 404, and the browser says so.
    if (message.type() === 'error' && !message.location().url.endsWith('/nothing-here')) {
      trouble.push(`console: ${message.text()}`);
    }
  });
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL) && !request.url().startsWith('data:')) {
      trouble.push(`other host: ${request.url()}`);
    }
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().endsWith('/nothing-here')) {
      trouble.push(`${response.status()}: ${response.url()}`);
    }
  });
  return trouble;
}

/** Reads the page to the end, a screen at a time, as the animations expect. */
async function readThrough(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' });
      await frame();
      await frame();
    }
  });
}

/** Puts an element in the middle of the screen, without the smooth scroll. */
async function show(page: Page, selector: string) {
  await page
    .locator(selector)
    .first()
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

/** How far the first match moves in half a second, in pixels. */
function drift(page: Page, selector: string) {
  return page.locator(selector).first().evaluate(async (element) => {
    const at = () => element.getBoundingClientRect();
    const from = at();
    await new Promise((done) => setTimeout(done, 500));
    const to = at();
    return Math.hypot(to.x - from.x, to.y - from.y);
  });
}

for (const { name, path } of PAGES) {
  test(`${name}: loads clean and fits the window`, async ({ page, baseURL }, info) => {
    // It reads the page once per width and takes a dozen pictures.
    test.slow();
    const trouble = watchForTrouble(page, baseURL!);
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();

    const device = page.viewportSize()!;
    const widths = device.width < 600 ? [device.width, 320] : [device.width, 768, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: device.height });
      await readThrough(page);
      const { content, screen } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        screen: document.documentElement.clientWidth,
      }));
      expect(content, `content wider than a window of ${width}`).toBeLessThanOrEqual(screen);
    }
    expect(trouble).toEqual([]);

    // Not compared with anything: they are for a person to look at.
    await page.setViewportSize(device);
    const bands = page.locator('.depth, .lost');
    for (let i = 0; i < (await bands.count()); i++) {
      await bands.nth(i).evaluate((band) => {
        scrollTo({ top: band.getBoundingClientRect().top + scrollY - 40, behavior: 'instant' });
      });
      await page.waitForTimeout(i === 0 ? 3500 : 700);
      await page.screenshot({
        path: `test-screenshots/${info.project.name}/${name.replace(' ', '-')}-${String(i).padStart(2, '0')}.png`,
      });
    }
  });
}

test('the typeface arrives', async ({ page }) => {
  await page.goto('/');
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.fonts].some((font) => /Archivo/.test(font.family) && font.status === 'loaded'),
      ),
    )
    .toBe(true);
});

test('the title and the logo end up in full view', async ({ page }) => {
  await page.goto('/');
  const faded = (selector: string) =>
    page.locator(selector).evaluateAll((all) => all.filter((e) => Number(getComputedStyle(e).opacity) < 1).length);
  await expect.poll(() => faded('h1 .line > span')).toBe(0);
  await show(page, '.gather .mark');
  await expect.poll(() => faded('.gather .mark g')).toBe(0);
});

test('the waves between sections slide with the scroll', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline: view()'))), 'no scroll timelines');
  const slide = (offset: number) =>
    page.locator('.ports .edge svg').first().evaluate((wave, by) => {
      const { top } = wave.getBoundingClientRect();
      scrollTo({ top: scrollY + top - innerHeight / 2 + by, behavior: 'instant' });
      return new DOMMatrix(getComputedStyle(wave).transform).e;
    }, offset);
  await slide(-250);
  await page.waitForTimeout(250);
  const before = await slide(-250);
  // Asked again until it moves: a busy machine takes its time to draw a frame.
  await expect.poll(async () => Math.abs((await slide(250)) - before)).toBeGreaterThan(5);
});

test('there are as many fish as replicas', async ({ page }) => {
  await page.goto('/');
  await show(page, '.replicas');
  const fish = () =>
    page.locator('.pod').evaluateAll((pods) => {
      return pods.filter((pod) => {
        const { left, right } = pod.getBoundingClientRect();
        return Number(getComputedStyle(pod).opacity) > 0.95 && right > 0 && left < innerWidth;
      }).length;
    });
  await expect.poll(fish).toBe(5);
  for (const replicas of [24, 1, 12, 3]) {
    await page.locator('.replicas label', { hasText: new RegExp(`^${replicas}$`) }).click();
    await expect.poll(fish).toBe(replicas);
  }
  await page.locator('#replicas-3').focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(fish).toBe(5);
});

test('each type of job fills the nodes in its own way', async ({ page }) => {
  await page.goto('/nomad-to-kubernetes');
  await show(page, '.types');
  /** How many fish each node has, wherever they are on their way. */
  const nodes = () =>
    page.locator('.node').evaluateAll((all) =>
      all.map((node) => [...node.querySelectorAll('.fry')].filter((fish) => getComputedStyle(fish).display !== 'none').length),
    );
  const types: [string, string, number[]][] = [
    ['per-alloc', 'StatefulSet', [1, 1, 1]],
    ['system', 'DaemonSet', [1, 1, 1]],
    ['batch', 'Job', [1, 2, 0]],
    ['periodic', 'CronJob', [1, 1, 1]],
    ['service', 'Deployment', [2, 0, 1]],
  ];
  for (const [id, becomes, fish] of types) {
    await page.locator('.types label', { has: page.locator(`#type-${id}`) }).click();
    await expect(page.locator('.answers h3:visible')).toHaveText(becomes);
    expect(await nodes(), id).toEqual(fish);
  }
  await page.locator('#type-service').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.answers h3:visible')).toHaveText('StatefulSet');
});

test('the database gets its name back', async ({ page }) => {
  await page.goto('/docker-compose-to-kubernetes');
  await show(page, '.reach');
  const pipe = () => page.locator('.missing').evaluate((part) => Number(getComputedStyle(part).opacity));
  await expect(page.locator('.says')).toContainText("won't be created");
  await expect(page.locator('.says .found-name')).toBeHidden();
  expect(await pipe()).toBe(0);
  await page.locator('.switch').click();
  await expect.poll(pipe).toBe(1);
  await expect(page.locator('.says .found-name')).toBeVisible();
  await expect(page.locator('.says .lost-name')).toBeHidden();
  await page.locator('#expose').focus();
  await page.keyboard.press('Space');
  await expect.poll(pipe).toBe(0);
});

test('each need brings its apps forward', async ({ page }) => {
  await page.goto('/lens-alternatives');
  await show(page, '.needs');
  /** The names of the apps in full view, in the order of the tank. */
  const forward = () =>
    page.locator('.apps-tank li').evaluateAll((all) =>
      all.filter((app) => getComputedStyle(app).opacity === '1').map((app) => app.textContent),
    );
  const labels = page.locator('.needs label');
  await expect(labels).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    await labels.nth(i).click();
    const answer = page.locator('.answers h3:visible');
    await expect(answer).toHaveCount(1);
    // The heading says the same apps as the tank, in any order.
    const named = (await answer.innerText()).split(/, | or /).sort();
    await expect.poll(async () => (await forward()).sort()).toEqual(named);
    const touching = await page.locator('.apps-tank b').evaluateAll((names) => {
      const boxes = names.map((name) => name.getBoundingClientRect());
      return boxes.filter((a, i) =>
        boxes.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
      ).length;
    });
    expect(touching, 'names on top of each other').toBe(0);
  }
  await page.locator('#need-lens').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.answers h3:visible')).toHaveText('Freelens, Headlamp or JET Pilot');
});

for (const [name, selector, path = '/'] of [
  ['the shoal', '.lane .fish'],
  ['the kinds of resource', '.lane-of-words span'],
  ['the fish in the pipe', '.through'],
  ['the plugins', '.resident'],
  ['the pods in the nodes', '.fry.for-service .fish', '/nomad-to-kubernetes'],
  ['the calls to the database', '.asks', '/docker-compose-to-kubernetes'],
  ['the pods in the glass', '.pods .fish', '/kind-on-windows'],
  ['the apps in the tank', '.apps-tank .fish', '/lens-alternatives'],
]) {
  test(`${name}: swims until the switch stops it`, async ({ page }) => {
    await page.goto(path);
    // A word may be outside the window, so its band is what has to be in it.
    await show(page, selector === '.lane-of-words span' ? '.kinds' : selector);
    await expect.poll(() => drift(page, selector)).toBeGreaterThan(0.5);
    await page.locator('.still').click();
    await expect.poll(() => drift(page, selector)).toBeLessThan(0.1);
  });
}

test('a recording plays while it is on screen', async ({ page }) => {
  await page.goto('/');
  const clips = page.locator('video');
  await expect(clips).toHaveCount(4);
  const paused = (i: number) => clips.nth(i).evaluate((clip: HTMLVideoElement) => clip.paused);
  const time = (i: number) => clips.nth(i).evaluate((clip: HTMLVideoElement) => clip.currentTime);
  expect(await paused(0)).toBe(true);
  for (let i = 0; i < 4; i++) {
    await clips.nth(i).evaluate((clip) => clip.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect.poll(() => time(i), { message: `recording ${i + 1} plays`, timeout: 10_000 }).toBeGreaterThan(0.2);
  }
  await page.locator('.still').click();
  await expect.poll(() => paused(3)).toBe(true);
});

test('a command can be copied', async ({ page, browserName, context }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const button = page.locator('[data-copy]').first();
  await button.click();
  await expect(button).toHaveText('Copied');
  if (browserName === 'chromium') {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('winget install Dangalcan.Shoal');
  }
  await expect(button).toHaveText('Copy');
});

test('the links inside the site work', async ({ page }) => {
  await page.goto('/');
  await page.locator('.top nav').getByRole('link', { name: 'Plugins' }).click();
  await expect(page).toHaveURL(/\/developers$/);
  await page.locator('.top nav').getByRole('link', { name: 'Download' }).click();
  await expect(page).toHaveURL(/\/#download$/);
  await expect(page.locator('.download h2')).toBeInViewport();
  await page.goto('/nothing-here');
  await page.locator('main a').click();
  await expect(page.locator('.hero')).toBeVisible();
});

test('a link from another page goes straight to its section', async ({ page }) => {
  await page.addInitScript(() => {
    const seen: number[] = [];
    Object.assign(window, { seen });
    const look = () => {
      seen.push(scrollY);
      requestAnimationFrame(look);
    };
    look();
  });
  await page.goto('/developers');
  await page.locator('.top nav').getByRole('link', { name: 'Download' }).click();
  await expect(page.locator('.download h2')).toBeInViewport();
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  const end = Math.max(...seen);
  expect(seen.filter((y) => y > end * 0.05 && y < end * 0.75), 'places it went through').toEqual([]);
  // Inside the page it still travels.
  await page.locator('.top nav').getByRole('link', { name: 'Download' }).click();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  await expect(page.locator('.download h2')).toBeInViewport();
});

test('no link of the site leads nowhere', async ({ page, request }) => {
  const targets = new Map<string, Set<string>>();
  for (const { path } of PAGES) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const link of links.filter((href) => new URL(href).origin === new URL(page.url()).origin)) {
      const { pathname, hash } = new URL(link);
      targets.set(pathname, (targets.get(pathname) ?? new Set()).add(hash.slice(1)));
    }
  }
  targets.delete('/nothing-here');
  expect([...targets.keys()]).toEqual(expect.arrayContaining(GUIDES));
  for (const [pathname, ids] of targets) {
    expect((await request.get(pathname)).status(), pathname).toBe(200);
    await page.goto(pathname);
    for (const id of ids) if (id) await expect(page.locator(`[id="${id}"]`), `${pathname}#${id}`).toHaveCount(1);
  }
});

test('a search engine finds every page and who it is', async ({ page, request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  const sitemap = /^Sitemap: (.+)$/m.exec(robots)![1];
  const response = await request.get(new URL(sitemap).pathname);
  expect(response.status()).toBe(200);
  const addresses = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(addresses.map((address) => new URL(address).pathname).sort()).toEqual(
    PAGES.map(({ path }) => path).filter((path) => path !== '/nothing-here').sort(),
  );
  for (const address of addresses) {
    await page.goto(new URL(address).pathname);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', address);
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect((await request.get(new URL(image!).pathname)).status(), image!).toBe(200);
  }
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('the guides stand still and show everything', async ({ page }) => {
    for (const path of GUIDES) {
      await page.goto(path);
      await readThrough(page);
      expect(await page.evaluate(() => document.getAnimations().length), path).toBe(0);
    }
    await page.goto('/nomad-to-kubernetes');
    for (const id of ['service', 'per-alloc', 'system', 'batch', 'periodic']) {
      await page.locator('.types label', { has: page.locator(`#type-${id}`) }).click();
      const inside = await page.locator('.fry:visible .fish').evaluateAll((all) =>
        all.filter((fish) => {
          const box = fish.getBoundingClientRect();
          const node = fish.closest('.node')!.getBoundingClientRect();
          return box.left + box.width / 2 > node.left && box.left + box.width / 2 < node.right;
        }).length,
      );
      expect(inside, id).toBe(3);
    }
    await page.goto('/docker-compose-to-kubernetes');
    await page.locator('.switch').click();
    await expect(page.locator('.says .found-name')).toBeVisible();
  });

  test('nothing moves and nothing is missing', async ({ page }) => {
    await page.goto('/');
    await readThrough(page);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await show(page, '.pair');
    await page.waitForTimeout(500);
    expect(await page.locator('video').evaluateAll((all) => all.every((v) => (v as HTMLVideoElement).paused))).toBe(true);
    await expect(page.locator('.kinds span')).toHaveCount(44);
    await expect(page.locator('.kinds span').last()).toBeVisible();
    const overlaps = await page.locator('.kinds span').evaluateAll((words) => {
      const boxes = words.map((word) => word.getBoundingClientRect());
      return boxes.filter((a, i) =>
        boxes.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom - 2 && b.top < a.bottom - 2),
      ).length;
    });
    expect(overlaps, 'words on top of each other').toBe(0);
    await expect(page.locator('.still')).toBeHidden();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the page can be read and used', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-copy]').first()).toBeHidden();
    await expect(page.locator('.download').getByRole('link', { name: 'Installer' })).toHaveAttribute(
      'href',
      /\/releases\/(download|latest)/,
    );
    await page.locator('.replicas label', { hasText: /^12$/ }).click();
    await expect(page.locator('#replicas-12')).toBeChecked();
    await page.goto('/nomad-to-kubernetes');
    await page.locator('.types label', { hasText: /^system$/ }).click();
    await expect(page.locator('.answers h3:visible')).toHaveText('DaemonSet');
    await page.goto('/docker-compose-to-kubernetes');
    await page.locator('.switch').click();
    await expect(page.locator('.says .found-name')).toBeVisible();
    await page.goto('/lens-alternatives');
    await page.locator('.needs label', { hasText: 'terminal' }).click();
    await expect(page.locator('.answers h3:visible')).toHaveText('k9s');
  });
});
