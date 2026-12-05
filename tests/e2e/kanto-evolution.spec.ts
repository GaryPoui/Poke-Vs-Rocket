import { expect, test } from '@playwright/test';

test('the player can evolve Bulbasaur twice and see the final stage on its cell', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(async () => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try {
      for (const id of ['01', '02', '03', '04']) {
        await store.save({
          attemptId: `evolution-${id}`, levelId: `kanto-${id}`, contentVersion: 1,
          outcome: 'victory', tick: 2000, firstWinCoins: 1,
        });
      }
    } finally {
      store.close();
    }
  });
  await page.reload();
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByText('Evoluciones de Bulbasaur', { exact: true }).press('Enter');
  const stages = page.getByRole('list', { name: 'Línea evolutiva de Bulbasaur' });
  await expect(stages.getByRole('listitem')).toHaveCount(3);
  await expect(stages.getByText(/55 de energía · 20 s/)).toBeVisible();
  await expect(stages.getByText(/95 de energía · 22 s/)).toBeVisible();
  const portraits = await stages.locator('img').evaluateAll((images) => images.map((img) => img.getAttribute('src')));
  expect(new Set(portraits).size).toBe(3);
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.getByRole('button', { name: /Ruta de grava/ }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Atacante/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 4' }).tap();
  const unit = page.getByRole('button', { name: 'Carril 3, casilla 4 ocupada' });
  await expect(unit).toHaveAttribute('title', 'Bulbasaur');
  await page.getByRole('button', { name: /Caterpie/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 7' }).tap();
  await page.getByRole('button', { name: /Pikachu/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 1' }).tap();
  await unit.tap();
  await expect(page.getByRole('status')).toHaveText('Bulbasaur · 56/56 PS · Alcance 4 casillas');
  const range = page.locator('.range-guide');
  await expect(range).toHaveAttribute('aria-hidden', 'true');
  const firstRange = await range.evaluate((element) => element.getBoundingClientRect().width);
  const evolve = page.getByRole('button', { name: /Evolucionar a Ivysaur/ });
  await expect(evolve).toContainText(/\d+ s/);
  await page.clock.runFor(21_000);
  await evolve.tap();
  await expect(unit).toHaveAttribute('title', 'Ivysaur');
  await page.getByRole('button', { name: /Caterpie/ }).tap();
  await expect(range).toHaveCount(0);
  await page.getByRole('button', { name: 'Carril 4, casilla 7' }).tap();
  await unit.tap();
  const evolveAgain = page.getByRole('button', { name: /Evolucionar a Venusaur/ });
  await expect(evolveAgain).toContainText(/\d+ s/);
  await page.clock.runFor(23_000);
  await evolveAgain.tap();
  await expect(unit).toHaveAttribute('title', 'Venusaur');
  expect(await range.evaluate((element) => element.getBoundingClientRect().width)).toBeGreaterThan(firstRange);
  await expect(page.getByRole('status')).toHaveText('Evolución completada.');
  await page.getByRole('button', { name: 'Pausa' }).tap();
  await expect(range).toHaveCount(0);
});

test('the first Kanto mission allows Squirtle to become Wartortle and then Blastoise', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByText('Evoluciones de Squirtle', { exact: true }).tap();
  const stages = page.getByRole('list', { name: 'Línea evolutiva de Squirtle' });
  await expect(stages.getByText(/55 de energía · 14 s.*150 PS/)).toBeVisible();
  await expect(stages.getByText(/95 de energía · 20 s.*230 PS/)).toBeVisible();
  const images = await stages.locator('img').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src')));
  expect(new Set(images).size).toBe(3);
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Squirtle · Peleador/ }).tap();
  await page.getByRole('button', { name: 'Carril 2, casilla 4' }).tap();
  const unit = page.getByRole('button', { name: 'Carril 2, casilla 4 ocupada' });
  await unit.tap();
  await expect(page.getByRole('status')).toHaveText('Squirtle · 95/95 PS · Alcance 0,9 casillas');
  await page.clock.runFor(15_000);
  await page.getByRole('button', { name: /Evolucionar a Wartortle/ }).tap();
  await expect(unit).toHaveAttribute('title', 'Wartortle');
  await page.clock.runFor(21_000);
  await page.getByRole('button', { name: /Evolucionar a Blastoise/ }).tap();
  await expect(unit).toHaveAttribute('title', 'Blastoise');
  await expect(page.locator('.range-guide')).toBeVisible();
  await unit.tap();
  await expect(page.getByRole('status')).toHaveText('Blastoise · 230/230 PS · Alcance 1,2 casillas');
});

test('Raichu produces a bigger charge and Butterfree sleeps a Rocket attacker', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByText('Evoluciones de Caterpie', { exact: true }).tap();
  await expect(page.getByText('Al recibir un golpe, duerme al rival 2 s · Recarga 10 s')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await page.getByRole('button', { name: /Pikachu · Generador/ }).tap();
  await page.getByRole('button', { name: 'Carril 5, casilla 1', exact: true }).tap();
  const electric = page.getByRole('button', { name: 'Carril 5, casilla 1 ocupada' });
  await expect(electric).toHaveAttribute('title', 'Pikachu');
  await page.getByRole('button', { name: /Caterpie · Tanque/ }).tap();
  await page.getByRole('button', { name: 'Carril 3, casilla 5', exact: true }).tap();
  const bug = page.getByRole('button', { name: 'Carril 3, casilla 5 ocupada' });
  await expect(bug).toHaveAttribute('title', 'Caterpie');
  await page.clock.runFor(15_000);
  await bug.tap();
  await page.getByRole('button', { name: /Evolucionar a Metapod/ }).tap();
  await expect(bug).toHaveAttribute('title', 'Metapod');
  await page.clock.runFor(7_300);
  await electric.tap();
  await page.getByRole('button', { name: /Evolucionar a Raichu/ }).tap();
  await expect(electric).toHaveAttribute('title', 'Raichu');
  await page.clock.runFor(5_800);
  await expect.poll(async () => {
    await page.clock.runFor(100);
    return page.locator('.charge .income').allTextContents();
  }, { intervals: [20] }).toEqual(['+24']);
  await page.clock.runFor(8_000);
  await bug.tap();
  await page.getByRole('button', { name: /Evolucionar a Butterfree/ }).tap();
  await expect(bug).toHaveAttribute('title', 'Butterfree');
  const cooldown = page.locator('.sleep-cooldown');
  await expect.poll(async () => {
    await page.clock.runFor(100);
    return [await page.getByRole('status').textContent(), await cooldown.textContent()];
  }, { intervals: [20] }).toEqual(['Butterfree durmió al atacante.', 'Sueño en 10 s']);
  await page.getByRole('button', { name: 'Pausa' }).tap();
  const paused = await cooldown.textContent();
  await page.clock.runFor(2200);
  await expect(cooldown).toHaveText(paused!);
  await page.getByRole('button', { name: 'Continuar' }).tap();
  await page.clock.runFor(2200);
  await expect(cooldown).not.toHaveText(paused!);
});
