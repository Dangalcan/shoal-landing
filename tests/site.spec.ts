import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'developers', path: '/developers' },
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

for (const [name, selector] of [
  ['the shoal', '.lane .fish'],
  ['the kinds of resource', '.lane-of-words span'],
  ['the fish in the pipe', '.through'],
  ['the plugins', '.resident'],
]) {
  test(`${name}: swims until the switch stops it`, async ({ page }) => {
    await page.goto('/');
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

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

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
  });
});
