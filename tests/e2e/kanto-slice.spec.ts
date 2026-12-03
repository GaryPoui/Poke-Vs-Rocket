import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function deploy(page: Page, role: string, lane: number, cell: number) {
  await page.getByRole('button', { name: new RegExp(role) }).tap();
  await page.getByRole('button', { name: `Carril ${lane}, casilla ${cell}`, exact: true }).tap();
}

test('the three Kanto environments load distinct artwork in the mobile briefing', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      for (const levelId of ['kanto-01', 'kanto-02', 'kanto-03']) {
        await store.save({
          attemptId: `art-${levelId}`, levelId, contentVersion: 1, outcome: 'victory', tick: 2000, firstWinCoins: 1,
        });
      }
    } finally {
      store.close();
    }
  });
  await page.reload();
  const missions = [
    { name: 'Puente a contraluz', theme: 'bridge' },
    { name: 'Vivero en alerta', theme: 'nursery' },
    { name: 'El repetidor', theme: 'relay' },
  ];
  for (const { name, theme } of missions) {
    await page.getByRole('button', { name: new RegExp(name) }).tap();
    await expect(page.getByRole('heading', { name, exact: true })).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const asset = await page.getByRole('region', { name, exact: true }).evaluate(async (hero) => {
      const source = getComputedStyle(hero).getPropertyValue('--outpost').match(/url\(["']?(.*?)["']?\)/)?.[1];
      if (!source) throw new Error('Missing terrain cover');
      const image = new Image();
      image.src = source;
      await image.decode();
      return { source, width: image.naturalWidth, height: image.naturalHeight };
    });
    expect(asset).toMatchObject({ source: expect.stringContaining(`kanto-${theme}-v2.webp`), width: 1536, height: 1024 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(640);
    await page.screenshot({ path: testInfo.outputPath(`${theme}-briefing.png`) });
  }
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.locator('[data-terrain="relay"].field-terminal canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: /casilla .* bloqueada/ }).first()).toBeVisible();
});

test('clearing the nursery unlocks the relay and its boss can be defeated', async ({ page }, testInfo) => {
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      for (const [levelId, coins] of [['kanto-01', 60], ['kanto-02', 80]] as const) {
        await store.save({
          attemptId: `seed-${levelId}`, levelId, contentVersion: 1,
          outcome: 'victory', tick: 2000, firstWinCoins: coins,
        });
      }
    } finally {
      store.close();
    }
  });

  await page.reload();
  await expect(page.getByRole('button', { name: /El repetidor/ })).toBeDisabled();
  await page.getByRole('button', { name: /Vivero en alerta/ }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 4 bancal' })).toBeVisible();
  await deploy(page, 'Atacante', 3, 5);
  await deploy(page, 'Generador', 1, 1);
  await page.clock.runFor(11_000);
  await deploy(page, 'Atacante', 2, 5);
  await page.clock.runFor(10_000);
  await deploy(page, 'Atacante', 4, 5);
  await page.clock.runFor(15_000);
  await deploy(page, 'Atacante', 1, 7);
  await page.clock.runFor(10_000);
  await deploy(page, 'Atacante', 5, 7);
  await page.clock.runFor(28_000);
  await expect(page.getByRole('heading', { name: 'Vivero asegurado' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Resultado guardado · 240 monedas');
  await page.getByRole('button', { name: 'Volver a Kanto' }).tap();

  await expect(page.getByRole('heading', { name: /El.*repetidor/ })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();
  await deploy(page, 'Atacante', 3, 5);
  await deploy(page, 'Generador', 5, 1);
  await page.getByRole('button', { name: 'Reserva +60' }).tap();
  await page.clock.runFor(100);
  await expect(page.getByRole('button', { name: 'Reserva +60' })).toHaveCount(0);
  await page.clock.runFor(6_200);
  await deploy(page, 'Atacante', 2, 5);
  await page.clock.runFor(6_600);
  await deploy(page, 'Atacante', 4, 5);
  await page.clock.runFor(9_000);
  await page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' }).tap();
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await page.clock.runFor(11_000);
  await deploy(page, 'Atacante', 3, 6);
  await page.clock.runFor(11_500);
  await deploy(page, 'Atacante', 2, 6);
  await page.clock.runFor(4_500);
  await expect(page.getByLabel('Estado del Armazón Rocket')).toContainText('Blindado');
  const hud = await page.getByLabel('Estado del Armazón Rocket').boundingBox();
  expect(hud).not.toBeNull();
  expect(hud!.x + hud!.width).toBeLessThan(640);
  await page.screenshot({ path: testInfo.outputPath('repetidor-640x320.png') });
  await page.clock.runFor(3_000);
  await expect(page.getByRole('status')).toHaveText(/^El jefe se dirige al carril [1-5]\.$/);
  await page.clock.runFor(25_000);
  await expect(page.getByRole('heading', { name: 'Repetidor recuperado' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Resultado guardado · 370 monedas');
  await page.reload();
  await expect(page.getByRole('button', { name: /El repetidor.*Completada/ })).toBeEnabled();
});
