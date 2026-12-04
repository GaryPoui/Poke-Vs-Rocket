import { expect, test } from '@playwright/test';

test('pause can cancel or abandon a mission with the earlier progress intact', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try {
      await store.save({
        attemptId: 'previous-victory', levelId: 'kanto-01', contentVersion: 1,
        outcome: 'victory', tick: 2000, firstWinCoins: 60,
      });
    } finally {
      store.close();
    }
  });
  await page.reload();
  await page.getByRole('button', { name: /Puente a contraluz/ }).tap();
  await page.getByRole('button', { name: 'Tienda de Oak' }).tap();
  await page.getByRole('button', { name: /Comprar · 40 monedas/ }).tap();
  await expect(page.getByText('Batería comprada.')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.getByRole('checkbox', { name: /Equipar batería/ }).check();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Reserva +60' })).toBeVisible();
  await page.getByRole('button', { name: 'Pausa' }).tap();
  const leave = page.getByRole('button', { name: 'Salir de la misión', exact: true });
  await leave.tap();
  const dialog = page.getByRole('dialog', { name: 'Salir de la misión' });
  await expect(dialog.getByText('La batería equipada se consumió al iniciar.')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Partida en pausa.');
  await page.getByRole('button', { name: 'Continuar' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await leave.tap();
  await dialog.getByRole('button', { name: 'Confirmar salida' }).tap();
  await expect(page.getByRole('heading', { name: 'Puente a contraluz' })).toBeFocused();
  await expect(page.getByText(/Último intento.*Victoria.*20 monedas/)).toBeVisible();
  await expect(page.getByText('1/15 misiones completadas')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /Equipar batería/ })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('1/15 misiones completadas')).toBeVisible();
  await page.getByRole('button', { name: /Puente a contraluz/ }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Reserva +60' })).toHaveCount(0);
});
