import {test, expect} from './fixtures';
import type {Page} from '@playwright/test';

const TRACK = '#testimonials [data-index]';
const NEXT = '#testimonials button[aria-label="Next testimonial"]';
const PREV = '#testimonials button[aria-label="Previous testimonial"]';

async function settle(page: Page) {
  let prev = '';
  await expect
    .poll(async () => {
      const cur = await page.locator(TRACK).evaluate((e) => getComputedStyle(e).transform);
      const stable = cur === prev;
      prev = cur;
      return stable;
    })
    .toBe(true);
}

async function swipe(page: Page, from: [number, number], to: [number, number]) {
  await page.locator(TRACK).evaluate(
    (track, [f, t]) => {
      const viewport = track.parentElement!;
      const mk = (x: number, y: number) =>
        new Touch({identifier: 1, target: viewport, clientX: x, clientY: y});
      viewport.dispatchEvent(
        new TouchEvent('touchstart', {bubbles: true, touches: [mk(f[0], f[1])], changedTouches: [mk(f[0], f[1])]}),
      );
      viewport.dispatchEvent(
        new TouchEvent('touchend', {bubbles: true, touches: [], changedTouches: [mk(t[0], t[1])]}),
      );
    },
    [from, to] as [[number, number], [number, number]],
  );
}

test.describe('Testimonials carousel', () => {
  test.use({viewport: {width: 1440, height: 900}});
  test.beforeEach(async ({page}) => {
    await page.goto('/en');
    await page.locator('#testimonials h2').scrollIntoViewIfNeeded();
  });

  test('is a labelled carousel with labelled slides', async ({page}) => {
    const carousel = page.locator('#testimonials [aria-roledescription="carousel"]');
    await expect(carousel).toHaveAttribute('role', 'region');
    await expect(carousel).toHaveAttribute('aria-label', 'Testimonials carousel');
    const slides = page.locator('#testimonials [aria-roledescription="slide"]');
    await expect(slides).toHaveCount(2);
    await expect(slides.nth(0)).toHaveAttribute('aria-label', '1 of 2');
    await expect(slides.nth(1)).toHaveAttribute('aria-label', '2 of 2');
  });

  test('arrows navigate and are bounded at the ends', async ({page}) => {
    await expect(page.locator(PREV)).toHaveAttribute('aria-disabled', 'true');
    const t0 = await page.locator(TRACK).evaluate((e) => getComputedStyle(e).transform);
    // aria-disabled buttons are not "enabled" for Playwright: force the click to prove it is a no-op
    await page.locator(PREV).click({force: true});
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await page.locator(NEXT).click();
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await expect(page.locator(NEXT)).toHaveAttribute('aria-disabled', 'true');
    await settle(page);
    expect(await page.locator(TRACK).evaluate((e) => getComputedStyle(e).transform)).not.toBe(t0);
    await page.locator(NEXT).click({force: true});
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await page.locator(PREV).click();
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
  });

  test('ArrowLeft/ArrowRight move the focused carousel', async ({page}) => {
    await page.locator('#testimonials [aria-roledescription="carousel"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
  });

  test('arrow buttons are focusable and show a focus ring', async ({page}) => {
    await page.locator(NEXT).focus();
    await page.keyboard.press('Tab'); // leaves and re-enters via keyboard so :focus-visible applies
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(NEXT)).toBeFocused();
    const w = await page.locator(NEXT).evaluate((e) => getComputedStyle(e).outlineWidth);
    expect(parseFloat(w)).toBeGreaterThanOrEqual(2);
  });

  test('swipe moves slides; vertical drags do not', async ({page}) => {
    await swipe(page, [300, 400], [100, 405]);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await swipe(page, [100, 400], [110, 400]);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await swipe(page, [300, 200], [260, 400]);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await swipe(page, [100, 400], [300, 400]);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
  });

  test('wheel inside a quote scrolls it, not the carousel', async ({page}) => {
    await page.locator(NEXT).click();
    await settle(page);
    const region = page.locator('#testimonials [data-scrollable="true"]');
    await region.scrollIntoViewIfNeeded();
    await region.hover();
    await page.mouse.wheel(0, 60);
    await expect.poll(() => region.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    expect(await page.locator(TRACK).evaluate((e) => e.parentElement!.scrollLeft)).toBe(0);
  });

  test('the viewport lets vertical touch pan through', async ({page}) => {
    await expect(page.locator(TRACK).locator('..')).toHaveCSS('touch-action', 'pan-y');
  });

  test('only the active slide offers a tab-stop scroller', async ({page}) => {
    await page.locator(NEXT).click();
    await settle(page);
    const regions = page.locator('#testimonials [data-scrollable="true"]');
    await expect(regions.first()).toHaveAttribute('tabindex', '0');
    await page.locator(PREV).click();
    await expect(regions.first()).toHaveAttribute('tabindex', '-1');
  });
});

// Autorotate uses the production 15 s interval; Playwright's fake clock (page.clock) drives time, no test-only hook.
test.describe('Testimonials carousel autorotate', () => {
  test.use({viewport: {width: 1440, height: 900}});
  test.beforeEach(async ({page}) => {
    await page.clock.install();
    await page.goto('/en');
    await page.locator('#testimonials h2').scrollIntoViewIfNeeded();
  });

  test('rotates after 15 s idle and wraps back to the first slide', async ({page}) => {
    await page.clock.runFor(14000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await page.clock.runFor(1500);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await page.clock.runFor(15000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
  });

  test('rotation stays paused until it is explicitly enabled again', async ({page}) => {
    const rotation = page.getByRole('button', {name: 'Automatic rotation'});
    await rotation.click();
    await expect(rotation).toHaveAttribute('aria-pressed', 'false');
    await page.mouse.move(0, 0);
    await page.clock.runFor(45000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await rotation.click();
    await expect(rotation).toHaveAttribute('aria-pressed', 'true');
    await page.mouse.move(0, 0);
    await page.clock.runFor(15000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
  });

  test('an arrow click resets the countdown', async ({page}) => {
    await page.clock.runFor(10000);
    await page.locator(NEXT).click();
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
    await page.locator(PREV).click();
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await page.mouse.move(0, 0);
    await page.clock.runFor(14000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await page.clock.runFor(1500);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
  });
});

test.describe('Testimonials carousel autorotate on touch devices', () => {
  test.use({viewport: {width: 390, height: 800}, hasTouch: true});
  test('a tap restarts the countdown and rotation continues', async ({page}) => {
    await page.clock.install();
    await page.goto('/en');
    await page.locator('#testimonials h2').scrollIntoViewIfNeeded();
    await page.clock.runFor(10000);
    await page.locator('#testimonials [aria-roledescription="carousel"]').tap();
    await page.clock.runFor(14000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
    await page.clock.runFor(1500);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '1');
  });
});

test.describe('Testimonials carousel reduced motion', () => {
  test.use({contextOptions: {reducedMotion: 'reduce'}});
  test('no slide transition', async ({page}) => {
    await page.goto('/en');
    await expect(page.locator(TRACK)).toHaveCSS('transition-property', 'none');
  });
  test('does not rotate on its own', async ({page}) => {
    await page.clock.install();
    await page.goto('/en');
    await page.clock.runFor(45000);
    await expect(page.locator(TRACK)).toHaveAttribute('data-index', '0');
  });
});

const sizes = [320, 768, 1440];
for (const locale of ['en', 'de']) {
  for (const scheme of ['dark', 'light'] as const) {
    for (const width of sizes) {
      test.describe(`Testimonials carousel layout ${locale} ${scheme} ${width}px`, () => {
        test.use({colorScheme: scheme, viewport: {width, height: 900}});

        test('wide cards, visible peek, no overflow, arrows clear of text', async ({page}) => {
          await page.addInitScript((theme) => localStorage.setItem('theme', theme), scheme);
          await page.goto(`/${locale}`);
          await page.locator('#testimonials h2').scrollIntoViewIfNeeded();
          const NEXT = page.locator('#testimonials button').nth(1);
          const PREV = page.locator('#testimonials button').first();
          const cards = page.locator('#testimonials [aria-roledescription="slide"]');
          const vp = (await page.locator(TRACK).locator('..').boundingBox())!;
          const b0 = (await cards.nth(0).boundingBox())!;
          const b1 = (await cards.nth(1).boundingBox())!;
          console.log(`MEASURE ${locale} ${width} card=${Math.round(b0.width)} peek=${Math.round(vp.x + vp.width - b1.x)} viewport=${Math.round(vp.width)}`);
          expect(b0.width).toBeGreaterThanOrEqual(width === 320 ? 250 : 540);
          expect(b0.width).toBeLessThanOrEqual(640);
          // next card starts inside the viewport => peeks in
          expect(b1.x).toBeLessThan(vp.x + vp.width - 10);
          expect(Math.abs(b0.height - b1.height)).toBeLessThanOrEqual(2);

          // arrows never overlap card text
          const overlaps = await page.evaluate(() => {
            const vpr = document.querySelector('#testimonials [data-index]')!.parentElement!.getBoundingClientRect();
            const btns = [...document.querySelectorAll('#testimonials button')].map((b) => b.getBoundingClientRect());
            // only text that is actually visible inside the carousel viewport counts
            const texts = [...document.querySelectorAll('#testimonials blockquote, #testimonials [role="group"] p')]
              .map((p) => p.getBoundingClientRect())
              .map((r) => ({left: Math.max(r.left, vpr.left), right: Math.min(r.right, vpr.right), top: r.top, bottom: r.bottom, width: Math.min(r.right, vpr.right) - Math.max(r.left, vpr.left)}))
              .filter((r) => r.width > 0);
            return btns.some((r) => texts.some((t) => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top));
          });
          expect(overlaps).toBe(false);

          const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
          expect(noOverflow).toBe(true);

          // second slide: end-aligned, previous card peeks, still no overflow
          await NEXT.click();
          await settle(page);
          const c0 = (await cards.nth(0).boundingBox())!;
          const c1 = (await cards.nth(1).boundingBox())!;
          expect(c0.x + c0.width).toBeGreaterThan(vp.x + 10);
          expect(c1.x + c1.width).toBeLessThanOrEqual(vp.x + vp.width + 1);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          ).toBe(true);

          if (process.env.SHOT_DIR) {
            const dir = process.env.SHOT_DIR;
            const key = `${locale}-${width}-${scheme}`;
            const sec = page.locator('#testimonials');
            await PREV.click();
            await settle(page);
            await sec.screenshot({path: `${dir}/${key}-slide1.png`});
            await NEXT.click();
            await settle(page);
            await sec.screenshot({path: `${dir}/${key}-slide2.png`});
            const region = page.locator('#testimonials [data-scrollable="true"]');
            await region.evaluate((e) => e.scrollTo(0, e.scrollHeight));
            await expect(page.locator('#testimonials [data-fade="bottom"]').nth(1)).toHaveCSS('opacity', '0');
            await sec.screenshot({path: `${dir}/${key}-eva-end.png`});
          }
        });
      });
    }
  }
}
