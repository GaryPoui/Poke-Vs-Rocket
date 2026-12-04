import { expect, test } from '@playwright/test';

test('Lapras enters the field when a flooded route victory is saved', async ({ page }) => {
  await page.goto('/');
  const dex = page.getByRole('button', { name: 'Pokédex' });
  await dex.tap();
  const selector = page.getByRole('combobox', { name: 'Mostrar' });
  await selector.selectOption('available');
  await expect(page.locator('.dex-entries > li')).toHaveCount(3);
  await selector.selectOption('pending');
  await expect(page.locator('.dex-entries > li')).toHaveCount(4);
  await expect(page.getByText('3 de 7 Pokémon disponibles')).toBeVisible();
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
  await selector.selectOption('available');
  const lapras = page.locator('.dex-entries > li[data-unit="lapras"]');
  await expect(lapras.locator('.dex-stats')).toContainText('Energía80');
  await expect(lapras.locator('.dex-stats')).toContainText('Alcance4 casillas');
  const portrait = await lapras.locator('img').getAttribute('src');
  await page.getByRole('button', { name: 'Elegir a Lapras' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  const card = page.getByRole('button', { name: /Lapras · Atacante · 80 de energía/ });
  await expect(card.locator('img')).toHaveAttribute('src', portrait!);
  await card.tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' })).toHaveAttribute('title', 'Lapras');
});
