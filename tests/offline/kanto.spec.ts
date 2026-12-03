import { expect, test } from '@playwright/test';

test('Kanto can start, play and save a result after losing connectivity', async ({ page, context }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByText('Kanto disponible sin conexión', { exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Sin conexión · Kanto disponible', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Bulbasaur/ })).toBeEnabled();
  await page.clock.runFor(46_000);
  await expect(page.getByRole('heading', { name: 'Puesto perdido' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Resultado guardado');
  await page.reload();
  await expect(page.getByText(/Último intento.*Derrota/)).toBeVisible();
});
