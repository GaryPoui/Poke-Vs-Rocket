import type { DefenderStage, Unit } from './types.ts';

export function evolveUnit(unit: Unit, current: DefenderStage, next: DefenderStage, stageId: string): void {
  unit.hp = Math.max(1, Math.floor(unit.hp * next.hp / current.hp));
  unit.stageId = stageId;
}
