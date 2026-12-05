import {test, expect} from './fixtures';

test.describe('About Section', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/en');
  });

  test('section heading is visible', async ({page}) => {
    await expect(page.locator('#about h2')).toBeVisible();
  });

  test('body paragraphs are visible', async ({page}) => {
    const paragraphs = page.locator('#about p');
    await expect(paragraphs.first()).toBeVisible();
  });

  test('photo stack is visible and clickable', async ({page}) => {
    const stack = page.locator('#about .cursor-pointer');
    await stack.scrollIntoViewIfNeeded();
    await expect(stack).toBeVisible();
  });

  test('clicking photo stack rotates photos', async ({page}) => {
    const stack = page.locator('#about .cursor-pointer');
    await stack.scrollIntoViewIfNeeded();

    // Capture src of the first image before rotation
    const firstImg = stack.locator('img').first();
    const srcBefore = await firstImg.getAttribute('src');

    await stack.click();
    await page.waitForTimeout(600); // 500ms CSS transition + buffer

    // After rotate(): order changes from [0,1,2] to [2,0,1] - first img src changes
    const srcAfter = await firstImg.getAttribute('src');
    expect(srcAfter).not.toBe(srcBefore);
  });

  test('clicking photo stack twice cycles back correctly', async ({page}) => {
    const stack = page.locator('#about .cursor-pointer');
    await stack.scrollIntoViewIfNeeded();

    const firstImg = stack.locator('img').first();
    const srcInitial = await firstImg.getAttribute('src');

    // Three clicks returns to original order [0,1,2]
    await stack.click();
    await page.waitForTimeout(600);
    await stack.click();
    await page.waitForTimeout(600);
    await stack.click();
    await page.waitForTimeout(600);

    const srcFinal = await firstImg.getAttribute('src');
    expect(srcFinal).toBe(srcInitial);
  });

  test('photos hint label is visible', async ({page}) => {
    const stack = page.locator('#about .cursor-pointer');
    await stack.scrollIntoViewIfNeeded();
    await expect(stack.locator('span')).toBeVisible();
  });
});

test.describe('About Section (DE)', () => {
  test('section heading is visible in German', async ({page}) => {
    await page.goto('/de');
    await expect(page.locator('#about h2')).toBeVisible();
  });
});

test.describe('Stack Section', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/en');
  });

  test('section heading is visible', async ({page}) => {
    await expect(page.locator('#stack h2')).toBeVisible();
  });

  test('renders all stack groups', async ({page}) => {
    const categories = page.locator('#stack h3');
    await expect(categories).toHaveCount(6);
  });

  test('tech items link to external documentation', async ({page}) => {
    const techLinks = page.locator('#stack a[target="_blank"]');
    const count = await techLinks.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const href = await techLinks.nth(i).getAttribute('href');
      expect(href).toMatch(/^https:\/\//);
    }
  });

  test('Next.js item links to nextjs.org docs', async ({page}) => {
    const link = page.locator('#stack a[href="https://nextjs.org/docs"]');
    await expect(link).toBeVisible();
  });

  test('Docker item links to docker docs', async ({page}) => {
    const link = page.locator('#stack a[href="https://docs.docker.com"]');
    await expect(link).toBeVisible();
  });
});

test.describe('Testimonials Section', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/en');
  });

  test('section heading is visible', async ({page}) => {
    const heading = page.locator('#testimonials h2');
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
  });

  test('both testimonial quotes are visible', async ({page}) => {
    const quotes = page.locator('#testimonials blockquote');
    await quotes.first().scrollIntoViewIfNeeded();
    await expect(quotes).toHaveCount(2);
    await expect(quotes.nth(0)).toBeVisible();
    await expect(quotes.nth(1)).toBeVisible();
  });

  test('testimonial author names are visible', async ({page}) => {
    const names = page.locator('#testimonials p.font-heading');
    await names.first().scrollIntoViewIfNeeded();
    await expect(names).toHaveText(['Sönke Busch', 'Dr. Eva Jordan']);
  });

  test('testimonial author roles are visible', async ({page}) => {
    const roles = page.locator('#testimonials .text-sm.text-text-secondary');
    await roles.first().scrollIntoViewIfNeeded();
    await expect(roles).toHaveCount(2);
    await expect(roles.nth(0)).toBeVisible();
    await expect(roles.nth(1)).toBeVisible();
  });

  test('both testimonial avatars are rendered', async ({page}) => {
    const cards = page.locator('#testimonials .rounded-xl');
    await cards.first().scrollIntoViewIfNeeded();
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0).locator('img')).toBeVisible();
    await expect(cards.nth(1).locator('img')).toBeVisible();
    await expect(cards.nth(1).locator('img')).toHaveAttribute('alt', 'Dr. Eva Jordan');
  });
});

test.describe('Testimonials Section (DE)', () => {
  test('section heading is visible in German', async ({page}) => {
    await page.goto('/de');
    await expect(page.locator('#testimonials h2')).toBeVisible();
  });

  test('both testimonial cards are rendered in German', async ({page}) => {
    await page.goto('/de');
    await expect(page.locator('#testimonials blockquote')).toHaveCount(2);
    await expect(page.locator('#testimonials p.font-heading')).toHaveText(['Sönke Busch', 'Dr. Eva Jordan']);
  });
});

for (const locale of ['en', 'de']) {
  for (const scheme of ['dark', 'light'] as const) {
    for (const width of [320, 768, 1440]) {
      test.describe(`Testimonial scrolling ${locale} ${scheme} ${width}px`, () => {
        test.use({colorScheme: scheme, viewport: {width, height: 900}});

        test('long quote scrolls, short quote does not', async ({page}) => {
          await page.addInitScript((theme) => localStorage.setItem('theme', theme), scheme);
          await page.goto(`/${locale}`);
          if (scheme === 'dark') await expect(page.locator('html')).toHaveClass(/dark/);
          else await expect(page.locator('html')).not.toHaveClass(/dark/);
          const cards = page.locator('#testimonials .rounded-xl');
          await cards.first().scrollIntoViewIfNeeded();
          await expect(cards.nth(0).locator('[data-fade]').first()).toBeAttached();

          // Eva's card is the second slide: nothing else in this test moves the carousel.
          const [b0, b1] = (await Promise.all([0, 1].map((i) => cards.nth(i).boundingBox()))) as {
            x: number;
            y: number;
            width: number;
            height: number;
          }[];
          expect(Math.abs(b0.y - b1.y)).toBeLessThanOrEqual(1);
          expect(b1.x).toBeGreaterThan(b0.x + b0.width - 1);
          expect(Math.abs(b0.height - b1.height)).toBeLessThanOrEqual(2);

          // short card: no region, no visible fade
          await expect(cards.nth(0).locator('[role="region"]')).toHaveCount(0);
          for (const f of await cards.nth(0).locator('[data-fade]').all()) {
            await expect(f).toHaveCSS('opacity', '0');
          }

          // long card: bring the second slide in first
          await page.locator('#testimonials button[aria-label^="Next"], #testimonials button[aria-label^="Nächste"]').click();
          await expect(page.locator('#testimonials [data-index]')).toHaveAttribute('data-index', '1');
          await page.waitForTimeout(700);
          const region = cards.nth(1).locator('[role="region"]');
          await expect(region).toHaveCount(1);
          await expect(region).toHaveAttribute('aria-label', /Eva Jordan/);
          await expect(region).toHaveAttribute('tabindex', '0');
          await region.scrollIntoViewIfNeeded();
          const bottom = cards.nth(1).locator('[data-fade="bottom"]');
          const top = cards.nth(1).locator('[data-fade="top"]');
          await expect(bottom).toHaveCSS('opacity', '1');
          await expect(top).toHaveCSS('opacity', '0');
          const fadeH = await bottom.evaluate((e) => e.getBoundingClientRect().height);
          expect(Math.round(fadeH)).toBe(70);
          const maxH = await region.evaluate((e) => parseFloat(getComputedStyle(e).maxHeight));
          expect(maxH).toBe(width >= 640 ? 230.4 : 259.2);

          const st = () => region.evaluate((e) => e.scrollTop);
          await region.evaluate((e) => e.scrollTo(0, 0));
          await expect.poll(st).toBe(0);
          await expect(top).toHaveCSS('opacity', '0');
          // Chromium animates keyboard scrolling: wait until it settles before resetting.
          const settle = async () => {
            let prev = -1;
            await expect
              .poll(async () => {
                const cur = await st();
                const stable = cur === prev;
                prev = cur;
                return stable;
              })
              .toBe(true);
          };
          const reset = async () => {
            await settle();
            await region.evaluate((e) => e.scrollTo(0, 0));
          };
          await region.focus();
          await page.keyboard.press('ArrowDown');
          await expect.poll(st).toBeGreaterThan(0);
          await expect(top).toHaveCSS('opacity', '1');
          await reset();
          await expect.poll(st).toBe(0);
          await page.keyboard.press('PageDown');
          await expect.poll(st).toBeGreaterThan(0);
          await reset();
          await expect.poll(st).toBe(0);
          await region.hover();
          await page.mouse.wheel(0, 40);
          await expect.poll(st).toBeGreaterThan(0);

          await region.evaluate((e) => e.scrollTo(0, e.scrollHeight));
          await expect(bottom).toHaveCSS('opacity', '0');

          const noOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          );
          expect(noOverflow).toBe(true);

          if (process.env.SHOT_DIR) {
            await cards.nth(1).screenshot({path: `${process.env.SHOT_DIR}/${locale}-${width}-${scheme}-end.png`});
            await region.evaluate((e) => {
              e.scrollTo(0, 0);
              e.blur();
            });
            await expect(top).toHaveCSS('opacity', '0');
            await page.locator('#testimonials').screenshot({path: `${process.env.SHOT_DIR}/${locale}-${width}-${scheme}-top.png`});
          }
        });
      });
    }
  }
}
