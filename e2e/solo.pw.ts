import { expect, test } from '@playwright/test';

const APP = '/cei-venture-wars/';

test('solo game opens with the Harbour introduction', async ({ page }) => {
  await page.goto(APP + '?reset=1&p=1');
  await expect(page.getByRole('heading', { name: 'Swimming with Sharks' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start at Harbour' })).toBeVisible();
  await expect(page.getByText('Ten calls, about 15 minutes.')).toBeVisible();
});

test('analyst-after flow records a first call and allows a change', async ({ page }) => {
  await page.goto(APP + '?reset=1&p=1');
  await page.getByRole('button', { name: 'Start at Harbour' }).click();
  await page.getByRole('radio', { name: /VC desk/ }).click();
  await page.getByRole('button', { name: 'Sign the VC desk' }).click();
  await expect(page.getByText('AI analyst')).toBeVisible();
  await expect(page.getByText(/Your first call: VC desk/)).toBeVisible();
  await page.getByRole('radio', { name: /Aryavarta Industries/ }).click();
  await page.getByRole('button', { name: /Confirm: Sign Aryavarta/ }).click();
  await expect(page.getByText('REGISTERED')).toBeVisible();
});

test('facilitator console remains available at classic route', async ({ page }) => {
  await page.goto('/cei-venture-wars/classic/');
  await expect(page.getByRole('heading', { name: 'Command centre' })).toBeVisible();
});
