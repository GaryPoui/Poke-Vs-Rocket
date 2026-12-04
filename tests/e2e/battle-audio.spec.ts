import { expect, test } from '@playwright/test';

test('sound is opt-in, survives reload and can be muted during battle', async ({ page }) => {
  await page.addInitScript(() => {
    class SilentAudioContext {
      readonly state = 'suspended';
      readonly destination = {};
      readonly currentTime = 0;
      createGain() { return { gain: { value: 0, setTargetAtTime() {} }, connect() {} }; }
      async resume() {}
      async close() {}
    }
    Object.defineProperty(window, 'AudioContext', { value: SilentAudioContext });
  });
  await page.goto('/');
  const sound = page.getByRole('button', { name: 'Sonido', exact: true });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.press('Enter', { timeout: 5_000 });
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap({ timeout: 5_000 });
  await expect(page.getByRole('button', { name: /Caterpie/ })).toBeEnabled();
  await page.getByRole('button', { name: 'Pausa' }).tap({ timeout: 5_000 });
  await sound.press('Enter', { timeout: 5_000 });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('pvr-field-sound'))).toBe('off');
  await page.getByRole('button', { name: 'Continuar' }).tap({ timeout: 5_000 });
  await expect(page.getByRole('button', { name: /Caterpie/ })).toBeEnabled();
});

test('a browser without Web Audio still provides the visual battle cues', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
  });
  await page.goto('/');
  const sound = page.getByRole('button', { name: 'Sonido', exact: true });
  await expect(sound).toHaveCount(0);
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('progressbar', { name: 'Avance de oleadas' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Caterpie/ })).toBeEnabled();
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await expect(sound).toHaveCount(0);
});
