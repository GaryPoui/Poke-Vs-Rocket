import catalog from '../../../content/first-battle.json' with { type: 'json' };
import level from '../../../content/levels/kanto-01.json' with { type: 'json' };
import { Battle } from './battle.ts';
import { campaignEvolutionItems } from './evolution.ts';
import type { Level } from './types.ts';
import { activeSquad } from './kanto-roster.ts';
import type { Striker } from './kanto-roster.ts';

export function createFirstBattle(attemptId: string, seed: number): Battle {
  return createMissionBattle(level, attemptId, seed);
}

export function createMissionBattle(
  mission: Level,
  attemptId: string,
  seed: number,
  wins: readonly string[] = [],
  striker: Striker = 'attacker',
  prizeUnlock = false,
): Battle {
  const defenders = Object.fromEntries(activeSquad(wins, striker, prizeUnlock).map(({ id }) => [id, catalog.defenders[id]]));
  return new Battle(mission, { ...catalog, defenders }, attemptId, seed, campaignEvolutionItems(wins));
}
