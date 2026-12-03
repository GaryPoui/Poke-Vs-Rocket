import { missions } from '../game/core/missions.ts';

export interface ProgressBackup {
  format: 1;
  wins: number;
  coins: number;
  batteries: number;
  tokens: number;
  misses: number;
  eevee: boolean;
}

export function encodeWins(levels: readonly string[]): number {
  return missions.reduce((mask, { level }, index) => levels.includes(level.id) ? mask | (1 << index) : mask, 0);
}

export function decodeWins(mask: number): string[] {
  return missions.filter((_, index) => (mask & (1 << index)) !== 0).map(({ level }) => level.id);
}

const within = (value: unknown, max: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max;

export function checkedBackup(value: unknown): ProgressBackup {
  if (typeof value !== 'object' || value === null) throw new Error('Invalid backup');
  const data = value as Record<string, unknown>;
  const { format, wins, coins, batteries, tokens, misses, eevee } = data;
  if (format !== 1 || !within(wins, 32767) || !within(coins, 1_000_000) || !within(batteries, 10_000)
    || !within(tokens, 10_000) || !within(misses, 9) || typeof eevee !== 'boolean') {
    throw new Error('Invalid backup');
  }
  return { format, wins, coins, batteries, tokens, misses, eevee };
}

export function sameBackup(a: ProgressBackup, b: ProgressBackup): boolean {
  return a.wins === b.wins && a.coins === b.coins && a.batteries === b.batteries
    && a.tokens === b.tokens && a.misses === b.misses && a.eevee === b.eevee;
}
