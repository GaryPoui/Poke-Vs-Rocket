import { expect, test } from '@playwright/test';

test('Kanto can start, play and save a result after losing connectivity', async ({ page, context }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByText('Kanto disponible sin conexión', { exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Sin conexión · Kanto disponible', { exact: true })).toBeVisible();
  const covers = await page.evaluate(async () => {
    const cacheNames = await caches.keys();
    const resources = (await Promise.all(cacheNames.map(async (name) => (await caches.open(name)).keys()))).flat();
    const images = resources.filter(({ url }) => /\/assets\/kanto-.+\.webp$/.test(url));
    return Promise.all(images.map(async ({ url }) => ({ url, available: (await fetch(url)).ok })));
  });
  expect(covers).toHaveLength(4);
  expect(covers.every(({ available }) => available)).toBe(true);
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByText('Evoluciones de Bulbasaur', { exact: true }).tap();
  await page.getByText('Evoluciones de Squirtle', { exact: true }).tap();
  await page.getByText('Evoluciones de Caterpie', { exact: true }).tap();
  await page.getByText('Evoluciones de Pikachu', { exact: true }).tap();
  const icons = page.locator('.dex-entries > li > .dex-portrait img, .dex-evolution img');
  await expect(icons).toHaveCount(18);
  await expect(page.locator('.dex-entries > li[data-unit="lapras"] img')).toHaveJSProperty('naturalWidth', 68);
  await expect(icons.first()).toHaveJSProperty('naturalWidth', 34);
  await expect.poll(() => icons.evaluateAll((images) => images.every((image) =>
    image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))).toBe(true);
  const portraits = await icons.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src));
  const unique = [...new Set(portraits)];
  expect(unique.filter((source) => /-firered-leafgreen-[^/]+\.png$/.test(source))).toHaveLength(10);
  expect(unique.filter((source) => source.startsWith('data:image/png'))).toHaveLength(4);
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
  await page.clock.runFor(46_000);
  await expect(page.getByRole('heading', { name: 'Puesto perdido' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Resultado guardado');
  await page.reload();
  await expect(page.getByText(/Último intento.*Derrota/)).toBeVisible();
});
