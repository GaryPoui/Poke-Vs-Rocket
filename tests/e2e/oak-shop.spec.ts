import { expect, test } from '@playwright/test';

test('guest can buy, reload, equip and spend a field battery', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      await store.save({
        attemptId: 'wins-outpost', levelId: 'kanto-01', contentVersion: 1,
        outcome: 'victory', tick: 2000, firstWinCoins: 60,
      });
    } finally {
      store.close();
    }
  });
  await page.reload();
  await page.getByRole('button', { name: 'Tienda de Oak' }).tap();
  const shop = page.getByRole('dialog', { name: 'Tienda del Profesor Oak' });
  await expect(shop.getByText('60 monedas', { exact: true })).toBeVisible();
  await shop.getByRole('button', { name: 'Comprar · 40 monedas' }).tap();
  await expect(shop.getByText('20 monedas', { exact: true })).toBeVisible();
  await expect(shop.getByText('1 en inventario', { exact: true })).toBeVisible();
  await expect(shop.getByRole('button', { name: 'Comprar · 40 monedas' })).toBeDisabled();
  await shop.getByRole('button', { name: 'Cerrar' }).tap();
  await page.reload();
  await page.getByRole('checkbox', { name: /Equipar batería/ }).check();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: 'Reserva +60' }).tap();
  await page.clock.runFor(100);
  await expect(page.locator('.charge')).toContainText('180');
  await expect(page.getByRole('button', { name: 'Reserva +60' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /Equipar batería/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tienda de Oak' }).tap();
  await expect(shop.getByText('0 en inventario', { exact: true })).toBeVisible();
});

test('migrates a version-one wallet and serializes purchase and equipment across tabs', async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto('/'), other.goto('/')]);
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('v1-oak-test', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('progress', { keyPath: 'id' }).put({
        id: 'local', coins: 60, wonLevels: ['kanto-01'], latestAttemptId: 'old-attempt',
      });
      db.createObjectStore('results', { keyPath: 'result.attemptId' }).put({
        result: { attemptId: 'old-attempt', levelId: 'kanto-01', outcome: 'victory' },
        awardedCoins: 60,
      });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
    request.onerror = () => reject(request.error);
  }));
  const operate = (tab: typeof page, operation: 'purchase' | 'equip', requestId: string) =>
    tab.evaluate(async ({ operation, requestId }) => {
      const modulePath = '/src/persistence/result-store.ts';
      const { openResultStore } = await import(modulePath);
      const store = await openResultStore('v1-oak-test');
      try {
        return { decision: await store.battery(operation, requestId), saved: await store.latest() };
      } finally {
        store.close();
      }
    }, { operation, requestId });

  const [first, second] = await Promise.all([
    operate(page, 'purchase', 'a'), operate(other, 'purchase', 'b'),
  ]);
  expect([first.decision.outcome, second.decision.outcome].sort()).toEqual(['completed', 'insufficient-coins']);
  const paidId = first.decision.outcome === 'completed' ? 'a' : 'b';
  const repeated = await operate(other, 'purchase', paidId);
  expect(repeated.decision.summary).toEqual({ coins: 20, fieldBatteries: 1 });
  expect(repeated.saved.wonLevels).toEqual(['kanto-01']);
  expect(repeated.saved.receipt.result.attemptId).toBe('old-attempt');
  const kits = await Promise.all([operate(page, 'equip', 'c'), operate(other, 'equip', 'd')]);
  expect(kits.map(({ decision }) => decision.outcome).sort()).toEqual(['completed', 'out-of-stock']);
  expect(kits.every(({ decision }) => decision.summary.fieldBatteries === 0)).toBe(true);
});
