import { expect, test } from '@playwright/test';

const APP = '/cei-venture-wars/classic/';

test('loads the classroom command centre and creates a Classic session', async ({ page }) => {
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Command centre' })).toBeVisible();
  await page.getByRole('button', { name: /Create Classic session/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Round 1/ })).toBeVisible();
  await expect(page.getByText(/Session Table A/)).toBeVisible();
});

test('projector opens as a separate session view', async ({ page, context }) => {
  await page.goto(APP);
  await page.getByRole('button', { name: /Create Classic session/ }).click();
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open projector' }).click();
  const projector = await popupPromise;
  await expect(projector.getByRole('heading', { name: 'Projector display' })).toBeVisible();
  await expect(projector.getByText('LIVE PROJECTOR')).toBeVisible();
  expect(context.pages()).toHaveLength(2);
});

test('session persists and restores in a second tab', async ({ page, context }) => {
  await page.goto(APP);
  await page.getByRole('button', { name: /Create Classic session/ }).click();
  const sessionId = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((item) => item.startsWith('sws:session:'));
    return key?.slice('sws:session:'.length);
  });
  expect(sessionId).toBeTruthy();
  const restored = await context.newPage();
  await restored.goto(`${APP}?session=${encodeURIComponent(sessionId!)}&view=projector`);
  await expect(restored.getByRole('heading', { name: 'Projector display' })).toBeVisible();
  await expect(restored.getByText(/Session Table A/)).toBeVisible();
});

test('mobile layout has no horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Command centre' })).toBeVisible();
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test('print pack exposes the core classroom card categories', async ({ page }) => {
  await page.goto(APP);
  await page.getByRole('button', { name: /Create Classic session/ }).click();
  await page.getByRole('button', { name: 'Print' }).click();
  await expect(page.getByRole('heading', { name: 'Class card pack' })).toBeVisible();
  for (const label of ['Venture cards · 4', 'Corporate cards · 2', 'Objective cards · 2', 'Event cards · 6', 'Equity term sheets · 12', 'Distribution Agreements · 4', 'Copy slips · 6']) {
    await expect(page.getByRole('heading', { name: label })).toBeVisible();
  }
});

test('offline reload serves the cached solo application shell', async ({ page, context }) => {
  await page.goto('/cei-venture-wars/?reset=1&p=1');
  await expect(page.getByRole('heading', { name: 'Swimming with Sharks' })).toBeVisible();
  await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) throw new Error('Service workers are unavailable');
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error('Service worker did not take control')), 5000);
        navigator.serviceWorker.addEventListener('controllerchange', () => { window.clearTimeout(timeout); resolve(); }, { once: true });
      });
    }
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Swimming with Sharks' })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Command centre' })).toBeVisible();
  await context.setOffline(false);
});
