import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function addVictory(page: Page) {
  await page.evaluate(async () => {
    const modulePath = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(modulePath);
    const store = await openResultStore();
    try {
      await store.save({
        attemptId: 'cloud-first-win', levelId: 'kanto-01', contentVersion: 1,
        outcome: 'victory', tick: 2000, firstWinCoins: 60,
      });
    } finally {
      store.close();
    }
  });
}

test('an invited player can back up and explicitly restore from another device', async ({ page, browser }) => {
  const email = `pvr-${Date.now()}@example.test`;
  const password = 'pvr-emulator-test';
  await page.goto('/');
  await addVictory(page);
  await page.reload();
  await expect(page.getByText('1/15 misiones completadas')).toBeVisible();
  await page.getByRole('button', { name: 'Cuenta', exact: true }).click();
  await page.getByRole('button', { name: 'Registrarme' }).click();
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page.getByRole('button', { name: 'Comparar partidas' }).click();
  await expect(page.getByText('Sin respaldo', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Respaldar este dispositivo' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Respaldo guardado' })).toBeVisible();

  const second = await browser.newContext();
  try {
    const device = await second.newPage();
    await device.goto('http://127.0.0.1:4175/');
    await expect(device.getByText('0/15 misiones completadas')).toBeVisible();
    await device.getByRole('button', { name: 'Cuenta', exact: true }).click();
    await device.getByLabel('Correo electrónico').fill(email);
    await device.getByLabel('Contraseña', { exact: true }).fill(password);
    await device.getByRole('button', { name: 'Iniciar sesión' }).click();
    await device.getByRole('button', { name: 'Comparar partidas' }).click();
    await device.getByRole('button', { name: 'Restaurar desde la nube' }).click();
    await device.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await expect(device.getByText('Este dispositivo · 0 victorias', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Respaldar este dispositivo' }).click();
    await page.getByRole('button', { name: 'Confirmar reemplazo' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Respaldo guardado' })).toBeVisible();
    await device.getByRole('button', { name: 'Restaurar desde la nube' }).click();
    await device.getByRole('button', { name: 'Confirmar reemplazo' }).click();
    await expect(device.getByRole('status').filter({ hasText: 'La partida cambió' })).toBeVisible();
    await device.getByRole('button', { name: 'Comparar partidas' }).click();
    await device.getByRole('button', { name: 'Restaurar desde la nube' }).click();
    await device.getByRole('button', { name: 'Confirmar reemplazo' }).click();
    await expect(device.getByRole('status').filter({ hasText: 'Partida restaurada' })).toBeVisible();
    await device.getByRole('button', { name: 'Cerrar', exact: true }).click();
    await expect(device.getByText('1/15 misiones completadas')).toBeVisible();
    await device.reload();
    await expect(device.getByText('1/15 misiones completadas')).toBeVisible();
  } finally {
    await second.close();
  }
});
