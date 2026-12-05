import { chromium, devices, expect, webkit } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';

const url = process.argv[2];
if (!url || new URL(url).protocol !== 'https:') throw new Error('Pass the HTTPS deployment URL.');
const useWebKit = process.argv.includes('--webkit');
const browser = await (useWebKit ? webkit : chromium).launch();
const device = useWebKit
  ? devices['iPhone 13 landscape']
  : { viewport: { width: 640, height: 320 }, hasTouch: true, isMobile: true };

async function winFirstBattle(page) {
  if (!useWebKit) await page.clock.install();
  const advanceBattle = (ms) => useWebKit ? wait(ms) : page.clock.runFor(ms);
  const response = await page.goto(url);
  if (response.status() !== 200) throw new Error(`Unexpected HTTP status ${response.status()}.`);
  await expect(page).toHaveTitle('Poke Vs Rocket');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5' }).tap();
  await page.getByRole('button', { name: /Generador/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 1' }).tap();
  await advanceBattle(22_000);
  await page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' }).tap();
  await page.getByRole('button', { name: /Evolucionar/ }).tap();
  await advanceBattle(12_000);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 2, casilla 5' }).tap();
  await advanceBattle(7_000);
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 4, casilla 5' }).tap();
  if (!useWebKit) await advanceBattle(65_000);
  await expect(page.getByRole('heading', { name: 'Puesto asegurado' })).toBeVisible({ timeout: 70_000 });
  await expect(page.getByRole('status')).toHaveText('Resultado guardado · 60 monedas');
  await page.getByRole('button', { name: 'Volver a Kanto' }).tap();
}

async function openAccount(page) {
  await page.getByRole('button', { name: 'Cuenta', exact: true }).tap();
}

async function exerciseCloud(page) {
  const email = `kanto-smoke-${randomBytes(6).toString('hex')}@example.com`;
  const password = randomBytes(24).toString('hex');
  await openAccount(page);
  await page.getByRole('button', { name: 'Registrarme' }).tap();
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Crear cuenta' }).tap();
  await page.getByRole('button', { name: 'Comparar partidas' }).tap();
  await page.getByRole('button', { name: 'Respaldar este dispositivo' }).tap();
  await expect(page.getByRole('status').filter({ hasText: 'Respaldo guardado' })).toBeVisible();

  const other = await browser.newContext(device);
  try {
    const restored = await other.newPage();
    await restored.goto(url);
    await openAccount(restored);
    await restored.getByLabel('Correo electrónico').fill(email);
    await restored.getByLabel('Contraseña', { exact: true }).fill(password);
    await restored.getByRole('button', { name: 'Iniciar sesión' }).tap();
    await restored.getByRole('button', { name: 'Comparar partidas' }).tap();
    await restored.getByRole('button', { name: 'Restaurar desde la nube' }).tap();
    await restored.getByRole('button', { name: 'Confirmar reemplazo' }).tap();
    await expect(restored.getByRole('status').filter({ hasText: 'Partida restaurada' })).toBeVisible();
    await restored.getByRole('button', { name: 'Cerrar', exact: true }).tap();
    await restored.reload();
    await expect(restored.getByText('1/15 misiones completadas')).toBeVisible();
    console.log('El respaldo de Firebase se restauró en un segundo navegador.');
  } finally {
    await other.close();
  }
}

async function checkGoogle() {
  const fresh = await browser.newContext(device);
  try {
    const page = await fresh.newPage();
    await page.goto(url);
    await openAccount(page);
    const popupEvent = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Entrar con Google' }).tap();
    const popup = await popupEvent;
    await popup.waitForURL(/https:\/\/accounts\.google\.com\//, { timeout: 20_000 });
    console.log('OAuth de Google abrió la pantalla de inicio de sesión.');
  } finally {
    await fresh.close();
  }
}

try {
  const context = await browser.newContext(device);
  context.setDefaultTimeout(15_000);
  const page = await context.newPage();
  await winFirstBattle(page);
  console.log('Primera victoria y guardado de invitado en el sitio público.');
  if (process.argv.includes('--cloud')) await exerciseCloud(page);
  if (process.argv.includes('--google')) await checkGoogle();
  await page.reload();
  await page.getByText('Kanto disponible sin conexión', { exact: true }).waitFor({ timeout: 15_000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('1/15 misiones completadas')).toBeVisible();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.locator('canvas').waitFor({ state: 'visible' });
  console.log('El sitio público abrió la campaña y el combate sin conexión.');
} finally {
  await browser.close();
}
