import type { BattleEvent, BattleSnapshot, Enemy, Level, Unit } from '../core/types.ts';
import { CELL_WIDTH } from '../core/types.ts';
import { FIELD_HEIGHT, GRID_LEFT, GRID_WIDTH } from './field-art.ts';

export function point(entity: Unit | Enemy, level: Level) {
  const cellWidth = GRID_WIDTH / level.columns;
  return {
    x: GRID_LEFT + ('col' in entity ? entity.col + 0.5 : entity.x / CELL_WIDTH) * cellWidth,
    y: (entity.lane + 0.5) * FIELD_HEIGHT / level.lanes,
  };
}

export type Feedback =
  | { type: 'impact'; tick: number; x: number; y: number; originX: number; sourceId: number; style: string; friendly: boolean }
  | { type: 'evolution' | 'deploy'; tick: number; x: number; y: number }
  | { type: 'income'; tick: number; x: number; y: number; energy: number }
  | { type: 'pulse'; tick: number; y: number };

export function collectFeedback(
  events: readonly BattleEvent[],
  current: BattleSnapshot,
  previous: BattleSnapshot | null,
  level: Level,
): Feedback[] {
  if (!events.length) return [];
  const frame: Feedback[] = [];
  const entities = [...current.units, ...current.enemies, ...(previous?.units ?? []), ...(previous?.enemies ?? [])];
  for (const event of events) {
    if (event.type === 'gate') frame.push({ type: 'pulse', tick: current.tick, y: (event.lane + 0.5) * FIELD_HEIGHT / level.lanes });
    if (event.type === 'evolved' || event.type === 'deployed' || event.type === 'income') {
      const unit = entities.find(({ id }) => id === event.unitId);
      if (unit) {
        const location = { tick: current.tick, ...point(unit, level) };
        if (event.type === 'income') frame.push({ type: 'income', ...location, energy: event.energy });
        else frame.push({ type: event.type === 'evolved' ? 'evolution' : 'deploy', ...location });
      }
    }
    if (event.type === 'hit') {
      const target = entities.find(({ id }) => id === event.targetId);
      const source = entities.find(({ id }) => id === event.sourceId);
      if (target && source) {
        frame.push({
          type: 'impact', tick: current.tick, ...point(target, level), originX: point(source, level).x,
          sourceId: source.id, style: 'stageId' in source && source.stageId === 'jolteon' ? 'jolteon' : source.archetypeId,
          friendly: 'col' in source,
        });
      }
    }
  }
  return frame;
}
