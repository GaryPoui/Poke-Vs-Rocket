import catalog from '../../../content/first-battle.json' with { type: 'json' };
import level from '../../../content/levels/kanto-01.json' with { type: 'json' };
import { Battle } from './battle.ts';

export function createFirstBattle(attemptId: string, seed: number): Battle {
  return new Battle(level, catalog, attemptId, seed);
}
