import { expect, test } from '@playwright/test';

test('Lapras enters the field when a flooded route victory is saved', async ({ page }) => {
  await page.goto('/');
  const dex = page.getByRole('button', { name: 'Pokédex' });
  await dex.tap();
  await expect(page.getByText('Se suma al ganar Tramo inundado.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Elegir a Lapras' })).toHaveCount(0);
  await page.evaluate(async () => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try {
      await store.save({ attemptId: 'flooded-victory', levelId: 'kanto-06', contentVersion: 1,
        outcome: 'victory', tick: 2000, firstWinCoins: 140 });
    } finally {
      store.close();
    }
  });
  await page.reload();
  await dex.tap();
  await page.getByRole('button', { name: 'Elegir a Lapras' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  const card = page.getByRole('button', { name: /Lapras · Atacante · 80 de energía/ });
  await card.tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' })).toHaveAttribute('title', 'Lapras');
});
