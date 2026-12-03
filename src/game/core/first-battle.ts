import catalog from '../../../content/first-battle.json' with { type: 'json' };
import level from '../../../content/levels/kanto-01.json' with { type: 'json' };
import { Battle } from './battle.ts';
import type { Level } from './types.ts';

export function createFirstBattle(attemptId: string, seed: number): Battle {
  return createMissionBattle(level, attemptId, seed);
}

export function createMissionBattle(mission: Level, attemptId: string, seed: number): Battle {
  return new Battle(mission, catalog, attemptId, seed);
}
