import { expect, test } from '@playwright/test';

test('a saved Túnel victory unlocks Eevee’s permanent evolution after reload', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const saveProgress = (stone: boolean) => page.evaluate(async (stoneEarned) => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      await store.save({
        attemptId: stoneEarned ? 'previous-tunnel-win' : 'eevee-draw-token',
        levelId: stoneEarned ? 'kanto-10' : 'kanto-07', contentVersion: 3,
        outcome: 'victory', tick: 1800, firstWinCoins: 0, firstWinTokens: stoneEarned ? 0 : 1,
      });
      if (!stoneEarned) await store.draw('eevee-for-stone', 9999);
    } finally { store.close(); }
  }, stone);

  const shop = page.getByRole('button', { name: 'Tienda de Oak' });
  const dex = page.getByRole('button', { name: 'Pokédex' });
  const chooseEevee = async () => {
    await dex.tap();
    await page.getByRole('button', { name: 'Elegir a Eevee' }).tap();
    await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
    await page.getByRole('button', { name: /Eevee · Atacante/ }).tap();
    await page.getByRole('button', { name: 'Carril 5, casilla 1', exact: true }).tap();
    await page.getByRole('button', { name: 'Carril 5, casilla 1 ocupada' }).tap();
  };

  await saveProgress(false);
  await page.reload();
  await shop.tap();
  await expect(page.getByText('Ganala en Túnel de servicio')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await chooseEevee();
  await expect(page.getByText('Requiere Piedra Trueno', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Evolucionar a Jolteon/ })).toHaveCount(0);

  await saveProgress(true);
  await page.reload();
  await shop.tap();
  await expect(page.getByText('En inventario · Reutilizable para evolucionar a Eevee')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await chooseEevee();
  await page.clock.runFor(18_500);
  await page.getByRole('button', { name: /Evolucionar a Jolteon/ }).tap();
  await expect(page.getByRole('button', { name: 'Carril 5, casilla 1 ocupada' })).toHaveAttribute('title', 'Jolteon');
  await page.clock.runFor(6_800);
  await expect.poll(async () => {
    await page.clock.runFor(100);
    return page.locator('.charge .income').allTextContents();
  }, { intervals: [20] }).toEqual(['+16']);
});
