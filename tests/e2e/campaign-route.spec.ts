import { expect, test } from '@playwright/test';

test('the final mission opens in the mobile selector after the first fourteen wins', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /La última frecuencia/ })).toBeDisabled();
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      for (let mission = 1; mission < 15; mission += 1) {
        const levelId = `kanto-${String(mission).padStart(2, '0')}`;
        await store.save({
          attemptId: `seed-${levelId}`, levelId, contentVersion: 1, outcome: 'victory', tick: 2000, firstWinCoins: 1,
        });
      }
    } finally {
      store.close();
    }
  });
  await page.reload();
  await expect(page.getByText('14/15 misiones completadas')).toBeVisible();
  const final = page.getByRole('button', { name: /La última frecuencia/ });
  await expect(final).toBeEnabled();
  await final.tap();
  await expect(page.getByRole('heading', { name: /La.*última frecuencia/ })).toBeVisible();
  const overflowing = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflowing).toBe(false);
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('heading', { name: 'La última frecuencia' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
});

test('the final victory unlocks the legendary attacker in the Pokédex', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await expect(page.getByText('Derrotá al jefe de La última frecuencia.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Elegir a Zapdos' })).toHaveCount(0);
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      await store.save({ attemptId: 'boss-cleared', levelId: 'kanto-15', contentVersion: 1,
        outcome: 'victory', tick: 2000, firstWinCoins: 250 });
    } finally {
      store.close();
    }
  });
  await page.reload();
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByRole('button', { name: 'Elegir a Zapdos' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Zapdos · Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 3' }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 3 ocupada' })).toHaveAttribute('title', 'Zapdos');
});
