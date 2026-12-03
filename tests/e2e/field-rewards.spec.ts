import { expect, test } from '@playwright/test';

test('the guaranteed draw is visible and unlocks Eevee for the team', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Fichas · 0' }).tap();
  await expect(page.getByRole('button', { name: 'Sortear · 1 ficha' })).toBeDisabled();
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await page.evaluate(async () => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try {
      for (let i = 0; i < 11; i += 1) {
        const result = {
          attemptId: `intro-reward-${i}`, levelId: 'kanto-07', contentVersion: 1,
          outcome: i ? 'defeat' : 'victory', tick: 1600, firstWinCoins: 0,
          firstWinTokens: i ? 0 : 1, encounterTokens: i ? 1 : 0,
        };
        await store.save(result);
        await store.save(result);
      }
      for (let i = 0; i < 9; i += 1) await store.draw(`near-guarantee-${i}`, 0);
    } finally {
      store.close();
    }
  });

  await page.reload();
  await page.getByRole('button', { name: 'Fichas · 2' }).tap();
  await expect(page.getByText('Eevee garantizado en este sorteo.')).toBeVisible();
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sortear · 1 ficha' }).tap();
  await expect(page.getByRole('status')).toHaveText('Premio: Eevee');
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await expect(page.getByRole('button', { name: 'Fichas · 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Pokédex' }).tap();
  await page.getByRole('button', { name: 'Elegir a Eevee' }).tap();
  await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
  await expect(page.getByRole('button', { name: /Eevee · Atacante/ })).toBeEnabled();
});

test('two tabs share a single token and a duplicate draw is saved exactly once', async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto('/'), other.goto('/')]);
  await page.evaluate(async () => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try {
      await store.save({
        attemptId: 'finished-kanto', levelId: 'kanto-15', contentVersion: 1, outcome: 'victory',
        tick: 3000, firstWinCoins: 250, encounterTokens: 1,
      });
    } finally {
      store.close();
    }
  });

  const draw = (tab: typeof page, id: string) => tab.evaluate(async (requestId) => {
    const path = '/src/persistence/result-store.ts';
    const { openResultStore } = await import(path);
    const store = await openResultStore();
    try { return await store.draw(requestId, 9999); } finally { store.close(); }
  }, id);
  const [first, second] = await Promise.all([draw(page, 'rare-a'), draw(other, 'rare-b')]);
  expect([first.outcome, second.outcome].sort()).toEqual(['completed', 'no-tokens']);
  const receipt = await draw(other, first.outcome === 'completed' ? 'rare-a' : 'rare-b');
  expect(receipt).toMatchObject({ prize: 'eevee', duplicate: true, inventory: { coins: 340 } });
  expect(receipt.rewards.tokens).toBe(0);
});
