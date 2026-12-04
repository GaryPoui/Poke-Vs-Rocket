import { lookup } from './content.ts';
import type { Catalog, DefenderStage, EvolutionRoute, Unit } from './types.ts';

export function defenderStage(catalog: Catalog, unit: Unit): DefenderStage | undefined {
  const stages = unit.stageId === unit.archetypeId ? catalog.defenders : catalog.evolutions;
  return lookup(stages, unit.stageId);
}

export function evolutionWait(unit: Unit, route: EvolutionRoute, tick: number): number {
  return Math.max(0, route.minAge - (tick - (unit.evolvedAt ?? unit.joinedAt)));
}

export function evolveUnit(unit: Unit, current: DefenderStage, next: DefenderStage, stageId: string, tick: number): void {
  unit.hp = Math.max(1, Math.floor(unit.hp * next.hp / current.hp));
  unit.stageId = stageId;
  unit.evolvedAt = tick;
}
