import type { BattleEvent, BattleSnapshot, Enemy, Unit } from '../core/types.ts';
import { CELL_WIDTH } from '../core/types.ts';
import { FIELD_HEIGHT, GRID_LEFT, GRID_WIDTH } from './field-art.ts';
import level from '../../../content/levels/kanto-01.json' with { type: 'json' };

export const laneHeight = FIELD_HEIGHT / level.lanes;
export const cellWidth = GRID_WIDTH / level.columns;

export function point(entity: Unit | Enemy) {
  return {
    x: GRID_LEFT + ('col' in entity ? entity.col + 0.5 : entity.x / CELL_WIDTH) * cellWidth,
    y: (entity.lane + 0.5) * laneHeight,
  };
}

export type Feedback =
  | { type: 'impact'; tick: number; x: number; y: number; originX: number; friendly: boolean }
  | { type: 'evolution'; tick: number; x: number; y: number }
  | { type: 'pulse'; tick: number; y: number };

export function collectFeedback(
  events: readonly BattleEvent[],
  current: BattleSnapshot,
  previous: BattleSnapshot | null,
): Feedback[] {
  if (!events.length) return [];
  const frame: Feedback[] = [];
  const entities = [...current.units, ...current.enemies, ...(previous?.units ?? []), ...(previous?.enemies ?? [])];
  for (const event of events) {
    if (event.type === 'gate') frame.push({ type: 'pulse', tick: current.tick, y: (event.lane + 0.5) * laneHeight });
    if (event.type === 'evolved') {
      const unit = current.units.find(({ id }) => id === event.unitId);
      if (unit) frame.push({ type: 'evolution', tick: current.tick, ...point(unit) });
    }
    if (event.type === 'hit') {
      const target = entities.find(({ id }) => id === event.targetId);
      const source = entities.find(({ id }) => id === event.sourceId);
      if (target && source) {
        frame.push({ type: 'impact', tick: current.tick, ...point(target), originX: point(source).x, friendly: 'col' in source });
      }
    }
  }
  return frame;
}
