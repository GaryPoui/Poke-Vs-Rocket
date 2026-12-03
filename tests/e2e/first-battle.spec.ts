import { expect, test } from '@playwright/test';

test('mission art and team briefing fit mobile and desktop layouts', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Señal.*de auxilio/ })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Equipo de campo' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Ruta de Kanto' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(page.getByRole('status')).toHaveText('Girá el dispositivo para empezar.');
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  const dex = page.getByRole('dialog', { name: 'Pokédex de Kanto' });
  await expect(dex).toBeVisible();
  await expect(dex.getByRole('listitem').first()).toContainText('N.º 001 · Bulbasaur');
  await expect(dex.getByText('Veneno', { exact: true })).toBeVisible();
  await expect(dex.getByRole('progressbar')).toHaveJSProperty('value', 3);
  await expect(page.getByText('3 de 6 Pokémon disponibles')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Elegir a Pikachu' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await expect(page.getByRole('button', { name: 'Pokédex' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Jugar como invitado' })).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath('briefing-portrait.png') });

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole('button', { name: 'Jugar como invitado' })).toBeEnabled();
  const image = await page.locator('main').evaluate(async (main) => {
    const image = new Image();
    const url = getComputedStyle(main).getPropertyValue('--outpost').match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!url?.endsWith('kanto-field-lab.webp')) throw new Error('Missing outpost artwork');
    image.src = url;
    await image.decode();
    return image.naturalWidth;
  });
  expect(image).toBeGreaterThanOrEqual(1000);
  await page.screenshot({ path: testInfo.outputPath('briefing-desktop.png') });
});

test('touch, evolution, removal, pause, and rotation at mobile dimensions', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.locator('canvas')).toBeVisible();

  await page.getByRole('button', { name: /Atacante/ }).tap();
  const cell = page.getByRole('button', { name: 'Carril 3, casilla 5' });
  await cell.tap();
  await page.clock.runFor(100);
  const statusBox = await page.getByRole('status').boundingBox();
  expect(statusBox).not.toBeNull();
  expect(statusBox!.y + statusBox!.height).toBeLessThanOrEqual(320);
  const occupied = page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' });
  await expect(occupied).toBeVisible();
  await occupied.tap();
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await page.clock.runFor(100);
  await expect(page.getByRole('status')).toHaveText('La unidad todavía no puede evolucionar.');

  await page.clock.runFor(21_000);
  const actionBox = await page.getByRole('button', { name: /Evolucionar/ }).boundingBox();
  expect(actionBox).not.toBeNull();
  expect(actionBox!.y + actionBox!.height).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await page.clock.runFor(100);
  await expect(page.getByRole('status')).toHaveText('Evolución completada.');
  await occupied.tap();
  await page.getByRole('button', { name: 'Retirar' }).tap();
  await page.getByRole('button', { name: 'Cancelar' }).tap();
  await expect(occupied).toBeVisible();
  await page.getByRole('button', { name: 'Retirar' }).tap();
  await page.getByRole('button', { name: 'Confirmar retirada' }).tap();
  await page.clock.runFor(100);
  await expect(cell).toBeVisible();

  await page.getByRole('button', { name: 'Pausa' }).tap();
  await page.clock.runFor(30_000);
  await expect(page.getByRole('status')).toHaveText('Partida en pausa.');
  await page.getByRole('button', { name: 'Continuar' }).tap();
  await page.setViewportSize({ width: 360, height: 640 });
  await expect(page.getByRole('status')).toHaveText('Girá el dispositivo para continuar.');
  await page.setViewportSize({ width: 640, height: 320 });
  await expect(page.getByRole('button', { name: 'Pausa' })).toBeVisible();
});

test('a spent gate and defeat are shown, then the guest result survives reload', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();
  await page.clock.runFor(46_000);
  await expect(page.getByLabel('Compuerta 3 agotada')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Puesto perdido' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Resultado guardado');
  await page.reload();
  await expect(page.getByText(/Último intento.*Derrota/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Puente a contraluz/ })).toBeDisabled();
});

test('the keyboard and pointer drag can deploy defenders', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar como invitado' }).press('Enter');
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();
  await page.getByRole('button', { name: /Atacante/ }).press('Enter');
  const first = page.getByRole('button', { name: 'Carril 1, casilla 1' });
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Carril 1, casilla 2 ocupada' })).toBeVisible();

  const role = await page.getByRole('button', { name: /Generador/ }).boundingBox();
  const target = await page.getByRole('button', { name: 'Carril 5, casilla 2' }).boundingBox();
  if (!role || !target) throw new Error('The role and destination must be visible');
  await page.mouse.move(role.x + role.width / 2, role.y + role.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Carril 5, casilla 2 ocupada' })).toBeVisible();
  await page.screenshot({ path: 'test-results/first-battle-640x320.png' });
});

test('guest victory can retry a save and unlocks the playable bridge', async ({ page }, testInfo) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'progress') {
        IDBObjectStore.prototype.put = put;
        this.transaction.abort();
      }
      return put.apply(this, args);
    };
  });
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await page.getByRole('button', { name: /Generador/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 1' }).tap();
  await page.clock.runFor(22_000);
  await page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' }).tap();
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await page.clock.runFor(12_000);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 2, casilla 5' }).tap();
  await page.clock.runFor(7_000);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 4, casilla 5' }).tap();
  await page.clock.runFor(65_000);
  await expect(page.getByRole('heading', { name: 'Puesto asegurado' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Reintentá el guardado');
  await page.getByRole('button', { name: 'Reintentar guardado' }).tap();
  await expect(page.getByRole('status')).toHaveText('Resultado guardado · 60 monedas');
  await page.reload();
  await expect(page.getByText(/Último intento.*Victoria.*60 monedas/)).toBeVisible();

  const bridge = page.getByRole('button', { name: /Puente a contraluz/ });
  await expect(bridge).toBeEnabled();
  await bridge.tap();
  await expect(page.getByRole('heading', { name: /Puente.*a contraluz/ })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Atacante/ })).toBeEnabled();

  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 1, casilla 3 agua' }).tap();
  await page.clock.runFor(100);
  await expect(page.getByRole('status')).toHaveText('Ese terreno está bloqueado.');
  await expect(page.locator('.charge')).toContainText('135');
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await page.getByRole('button', { name: /Generador/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 2' }).tap();
  await page.clock.runFor(10_600);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 6' }).tap();
  await page.screenshot({ path: testInfo.outputPath('puente-640x320.png') });
  await page.clock.runFor(16_100);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 1, casilla 6' }).tap();
  await page.clock.runFor(10_100);
  await page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' }).tap();
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await page.clock.runFor(46_000);
  await expect(page.getByRole('heading', { name: 'Puente asegurado' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Resultado guardado · 140 monedas');
  await page.getByRole('button', { name: 'Volver a Kanto' }).tap();
  await expect(page.getByRole('button', { name: /Puente a contraluz.*Completada/ })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Último intento.*Victoria.*140 monedas/)).toBeVisible();
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await expect(page.getByText('4 de 6 Pokémon disponibles')).toBeVisible();
  await page.getByRole('button', { name: 'Elegir a Pikachu' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Pikachu · Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 3' }).tap();
  await page.clock.runFor(100);
  await expect(page.getByRole('button', { name: 'Carril 3, casilla 3 ocupada' })).toHaveAttribute('title', 'Pikachu');
  expect(errors).toEqual([]);
});

test('IndexedDB serializes writes from two tabs and pays a first victory once', async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto('/'), other.goto('/')]);
  const save = (attemptId: string) => async (tab: typeof page) => tab.evaluate(async (id) => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore('two-tabs');
    try {
      return await store.save({
        attemptId: id, levelId: 'kanto-01', contentVersion: 1, outcome: 'victory',
        tick: 2058, firstWinCoins: 60,
      });
    } finally {
      store.close();
    }
  }, attemptId);

  const [first, second] = await Promise.all([save('a')(page), save('b')(other)]);
  expect(first.receipt.awardedCoins + second.receipt.awardedCoins).toBe(60);
  const repeat = await save(first.receipt.awardedCoins ? 'a' : 'b')(other);
  expect(repeat.coins).toBe(60);
  expect(repeat.receipt.awardedCoins).toBe(60);
});
