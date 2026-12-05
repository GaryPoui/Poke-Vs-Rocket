import { expect, test } from '@playwright/test';

test('Lapras enters the field when a flooded route victory is saved', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  const dex = page.getByRole('button', { name: 'Pokédex' });
  await dex.tap();
  const selector = page.getByRole('combobox', { name: 'Mostrar' });
  await selector.selectOption('available');
  await expect(page.locator('.dex-entries > li')).toHaveCount(4);
  await selector.selectOption('pending');
  await expect(page.locator('.dex-entries > li')).toHaveCount(3);
  await expect(page.getByText('4 de 7 Pokémon disponibles')).toBeVisible();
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
  const dexPortrait = lapras.locator('img');
  await expect(dexPortrait).toHaveJSProperty('naturalWidth', 68);
  await expect(lapras.getByRole('link', { name: 'Nintendo / Game Freak' }))
    .toHaveAttribute('href', 'https://pokemondb.net/sprites/lapras');
  const portrait = await dexPortrait.getAttribute('src');
  await page.getByRole('button', { name: 'Elegir a Lapras' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  const card = page.getByRole('button', { name: /Lapras · Atacante · 80 de energía/ });
  await expect(card.locator('img')).toHaveAttribute('src', portrait!);
  await card.tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' })).toHaveAttribute('title', 'Lapras');
  await expect.poll(() => page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext('2d')!.getImageData(420, Math.floor(canvas.height / 2) - 25, 56, 50).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] === 58 && pixels[i + 1] === 123 && pixels[i + 2] === 165) count += 1;
    }
    return count;
  })).toBeGreaterThan(25);

  const pixels = () => page.locator('canvas').evaluate((canvas: HTMLCanvasElement) =>
    Array.from(canvas.getContext('2d')!.getImageData(420, Math.floor(canvas.height / 2) - 25, 56, 50).data));
  await page.clock.runFor(850);
  const staticFrame = await pixels();
  await page.clock.runFor(750);
  expect(await pixels()).toEqual(staticFrame);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(async () => {
    await page.clock.runFor(80);
    return pixels();
  }, { intervals: [100] }).not.toEqual(staticFrame);

  await page.getByRole('button', { name: 'Pausa' }).tap();
  await page.clock.runFor(50);
  const pausedFrame = await pixels();
  await page.clock.runFor(750);
  expect(await pixels()).toEqual(pausedFrame);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(async () => {
    await page.clock.runFor(50);
    return pixels();
  }).toEqual(staticFrame);
});

test('a missing Lapras sheet keeps its marker and leaves battle playable', async ({ page }) => {
  const isSheet = (url: URL) => url.pathname.endsWith('/lapras-black-white.png');
  await page.route(isSheet, (route) => route.request().resourceType() === 'script'
    ? route.continue() : route.fulfill({ status: 404, body: '' }));
  const failedImage = page.waitForResponse((response) => isSheet(new URL(response.url())) && response.status() === 404);
  await page.goto('/');
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await failedImage;
  const lapras = page.locator('.dex-entries > li[data-unit="lapras"]');
  await expect(lapras.locator('img')).toHaveJSProperty('naturalWidth', 14);
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
});
