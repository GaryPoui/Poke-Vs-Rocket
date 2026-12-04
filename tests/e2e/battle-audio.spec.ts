import { expect, test } from '@playwright/test';

test('sound is opt-in, survives reload and can be muted during battle', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => { document.body.dataset.audioNotes = '0'; });
    const parameter = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const gain = () => ({ gain: parameter(), connect: (node: unknown) => node, disconnect() {} });
    // The Linux runner may lack a usable playback device. Count notes at the AudioContext boundary.
    Object.defineProperty(window, 'AudioContext', { value: class {
      state = 'running';
      destination = {};
      get currentTime() { return performance.now() / 1000; }
      createGain = gain;
      close() { return Promise.resolve(); }
      createOscillator() {
        return {
          frequency: parameter(), connect: (node: unknown) => node, disconnect() {},
          start() { document.body.dataset.audioNotes = String(Number(document.body.dataset.audioNotes) + 1); },
          stop() {},
        };
      }
    } });
  });
  await page.clock.install();
  await page.goto('/');
  const sound = page.getByRole('button', { name: 'Sonido', exact: true });
  const notes = page.locator('body');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(notes).toHaveAttribute('data-audio-notes', '0');
  await sound.tap();
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Caterpie/ })).toBeEnabled();
  await page.clock.runFor(11_000);
  await expect(page.getByRole('status')).toContainText('Oleada 1');
  await expect(notes).toHaveAttribute('data-audio-notes', '3');
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Continuar' }).tap();
  await page.clock.runFor(23_000);
  await expect(page.getByRole('status')).toContainText(/Oleada 2|Compuerta/);
  await expect(notes).toHaveAttribute('data-audio-notes', '3');
});
