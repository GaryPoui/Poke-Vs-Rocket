export type Prize = 'coins' | 'battery' | 'eevee';
export type DrawReceipt = { outcome: 'completed'; prize: Prize; duplicate: boolean } | { outcome: 'no-tokens' };

export interface RewardsSummary {
  tokens: number;
  misses: number;
  eevee: boolean;
}

export const kantoPrizes = [
  { prize: 'coins', label: '20 monedas', weight: 7000 },
  { prize: 'battery', label: 'Batería de campo', weight: 2300 },
  { prize: 'eevee', label: 'Eevee', weight: 700 },
] as const;

export const guaranteeAfter = 10;
export const duplicateCoins = 90;

export function pickPrize(roll: number, misses: number): Prize {
  if (!Number.isInteger(roll) || roll < 0 || roll >= 10_000) {
    throw new RangeError('Invalid reward roll');
  }
  if (misses >= guaranteeAfter - 1) return 'eevee';
  let end = 0;
  for (const entry of kantoPrizes) {
    end += entry.weight;
    if (roll < end) return entry.prize;
  }
  throw new Error('Prize weights do not cover the whole range');
}

export function encounterRoll(seed: number): number {
  let state = (seed ^ 0x7f4a7c15) >>> 0;
  state = Math.imul(state ^ (state >>> 16), 0x45d9f3b);
  state = Math.imul(state ^ (state >>> 16), 0x45d9f3b);
  return ((state ^ (state >>> 16)) >>> 0) % 10_000;
}
