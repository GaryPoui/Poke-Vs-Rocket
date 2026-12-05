import { expect, test } from '@playwright/test';

test('fullscreen keeps the same board, controls and deployed defenders', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1920, height: 998 });
  await page.clock.install();
  await page.goto('/');
  const hero = page.locator('.mission-hero');
  expect(await hero.boundingBox()).toEqual(expect.objectContaining({ x: 0, width: 1920 }));
  const footer = await page.locator('.briefing-footer').boundingBox();
  expect((footer?.y ?? 0) + (footer?.height ?? 0)).toBeCloseTo(998, 0);
  await page.screenshot({ path: testInfo.outputPath('kanto-menu-1920x998.png') });
  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toBeFocused();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  const board = page.locator('canvas');
  await expect(board).toBeVisible();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toBeVisible();
  expect(await page.evaluate(() => document.fullscreenElement?.className)).toBe('game-screen');
  const boardBox = await board.boundingBox();
  expect(boardBox?.x).toBe(0);
  expect(boardBox?.width).toBe(1920);
  expect(boardBox?.height).toBeGreaterThan(800);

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
    const pixels = canvas.getContext('2d')!.getImageData(460, Math.floor(canvas.height / 2) - 21, 310, 40).data;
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
  const originalHeight = await board.evaluate((canvas: HTMLCanvasElement) => canvas.height);
  await page.setViewportSize({ width: 1000, height: 740 });
  await expect.poll(() => board.evaluate((canvas: HTMLCanvasElement) => canvas.height)).toBeGreaterThan(originalHeight);
  await expect(attacker).toBeVisible();
  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).tap();
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await page.getByRole('button', { name: 'Salir de la misión' }).tap();
  await page.getByRole('button', { name: 'Confirmar salida' }).tap();
  await expect(hero).toBeVisible();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toBeVisible();
});

test('a browser without element fullscreen keeps the mobile battle usable', async ({ page }, testInfo) => {
  await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Salir de vista ampliada' })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.locator('.game-screen')).toHaveAttribute('data-expanded', 'true');
  const battle = await page.locator('main').boundingBox();
  expect(battle).toEqual({ x: 0, y: 0, width: 640, height: 320 });
  expect((await page.locator('canvas').boundingBox())?.width).toBe(640);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('rocket-640x320.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-screen')).toHaveAttribute('data-expanded', 'false');
});
