import { expect, test } from '@playwright/test';

test('fullscreen keeps the same board, controls and deployed defenders', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  const board = page.locator('canvas');
  await expect(board).toBeVisible();
  expect((await board.boundingBox())?.width).toBeGreaterThan(1300);

  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toBeFocused();
  expect(await page.evaluate(() => document.fullscreenElement?.className)).toBe('field-terminal');

  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5', exact: true }).tap();
  const attacker = page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' });
  await expect(attacker).toBeVisible();
  await page.getByRole('button', { name: /Generador/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 1', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Carril 5, casilla 1 ocupada' })).toBeVisible();
  const income = page.locator('.charge .income');
  await page.clock.runFor(6_800);
  await expect.poll(async () => {
    await page.clock.runFor(100);
    return income.count();
  }, { intervals: [20] }).toBe(1);
  await expect(income).toHaveText('+12');

  const graphics = () => board.evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext('2d')!.getImageData(460, 104, 310, 40).data;
    let red = 0;
    let green = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] === 239 && pixels[i + 1] === 83 && pixels[i + 2] === 93) red += 1;
      if (pixels[i] === 170 && pixels[i + 1] === 250 && pixels[i + 2] === 118) green += 1;
    }
    return red > 0 && green > 0;
  });
  await page.clock.runFor(5_000);
  await expect.poll(async () => {
    await page.clock.runFor(50);
    return graphics();
  }, { intervals: [20] }).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('rocket-fullscreen.png') });

  await page.getByRole('button', { name: 'Salir de pantalla completa' }).tap();
  await expect(page.getByRole('button', { name: 'Pantalla completa', exact: true })).toBeFocused();
  await expect(attacker).toBeVisible();
});

test('a browser without element fullscreen keeps the mobile battle usable', async ({ page }, testInfo) => {
  await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Salir de vista ampliada' })).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('data-expanded', 'true');
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('rocket-640x320.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).toHaveAttribute('data-expanded', 'false');
});
