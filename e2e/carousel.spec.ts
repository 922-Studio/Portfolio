import {test, expect} from './fixtures';

test.describe('Projects Carousel', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/en');
  });

  test('carousel has prev and next arrow buttons', async ({page}) => {
    const prev = page.locator('#projects button[aria-label="Previous project"]');
    const next = page.locator('#projects button[aria-label="Next project"]');
    await expect(prev).toBeVisible();
    await expect(next).toBeVisible();
  });

  test('clicking next advances to a different card', async ({page}) => {
    const track = page.locator('#projects .flex.gap-6');
    const initialTransform = await track.evaluate(
      (el) => getComputedStyle(el).transform,
    );

    const next = page.locator('#projects button[aria-label="Next project"]');
    await next.click();
    await page.waitForTimeout(600); // wait for transition

    const newTransform = await track.evaluate(
      (el) => getComputedStyle(el).transform,
    );
    expect(newTransform).not.toBe(initialTransform);
  });

  test('clicking prev goes back', async ({page}) => {
    const track = page.locator('#projects .flex.gap-6');
    const initialTransform = await track.evaluate(
      (el) => getComputedStyle(el).transform,
    );

    const prev = page.locator('#projects button[aria-label="Previous project"]');
    await prev.click();
    await page.waitForTimeout(600);

    const newTransform = await track.evaluate(
      (el) => getComputedStyle(el).transform,
    );
    expect(newTransform).not.toBe(initialTransform);
  });

  test('carousel loops infinitely forward', async ({page}) => {
    const next = page.locator('#projects button[aria-label="Next project"]');
    // Click through more than total slides to confirm no crash
    for (let i = 0; i < 6; i++) {
      await next.click();
      await page.waitForTimeout(600);
    }
    // Carousel should still be functional
    await expect(next).toBeVisible();
  });

  test('carousel loops infinitely backward', async ({page}) => {
    const prev = page.locator('#projects button[aria-label="Previous project"]');
    for (let i = 0; i < 6; i++) {
      await prev.click();
      await page.waitForTimeout(600);
    }
    await expect(prev).toBeVisible();
  });

  test('all project cards have live URLs', async ({page}) => {
    const links = page.locator('#projects a[target="_blank"][href^="https://"]');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Projects card diagrams', () => {
  for (const [lang, alt] of [
    ['en', 'Diagram: '],
    ['de', 'Diagramm: '],
  ] as const) {
    test(`diagram images load with ${lang} alt text and card aspect ratio`, async ({page}) => {
      await page.goto(`/${lang}`);
      const imgs = page.locator(`#projects img[alt^="${alt}"]`);
      await expect(imgs).toHaveCount(9); // 3 diagrams x 3 carousel copies
      const data = await imgs.evaluateAll((els) =>
        els.slice(0, 3).map((el) => {
          const img = el as HTMLImageElement;
          const box = img.parentElement!.getBoundingClientRect();
          return {src: img.getAttribute('src')!, ratio: box.width / box.height};
        }),
      );
      for (const d of data) {
        expect(d.src).toMatch(/diagram-(orchestrator|homelab|workflows)\.svg$/);
        const res = await page.request.get(d.src); // lazy images off-screen: assert the file itself is served
        expect(res.status()).toBe(200);
        expect(res.headers()['content-type']).toContain('image/svg+xml');
        expect(d.ratio).toBeCloseTo(16 / 9, 1);
      }
    });
  }
});

test.describe('Projects autoscroll', () => {
  test('advances when idle, pauses 5 s after an arrow click, then resumes', async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto('/en');
    const track = page.locator('#projects .flex.gap-6');
    const pos = () => track.evaluate((el) => (el as HTMLElement).style.transform);
    await page.locator('#projects').scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);

    const idle = await pos();
    await expect.poll(pos, {timeout: 8000}).not.toBe(idle);

    await page.locator('#projects button[aria-label="Next project"]').click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.waitForTimeout(700); // arrow transition done
    const afterClick = await pos();
    await page.waitForTimeout(4000); // inside the 5 s quiet period (a 4 s step would have fired)
    expect(await pos()).toBe(afterClick);
    await expect.poll(pos, {timeout: 9000}).not.toBe(afterClick);
  });
});
