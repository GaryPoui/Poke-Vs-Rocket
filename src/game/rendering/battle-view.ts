import Phaser from 'phaser';
import catalog from '../../../content/first-battle.json' with { type: 'json' };
import level from '../../../content/levels/kanto-01.json' with { type: 'json' };
import { CELL_WIDTH } from '../core/types.ts';
import type { BattleSnapshot } from '../core/types.ts';

const width = 800;
const height = 250;
const left = 52;
const field = 704;
const laneHeight = height / level.lanes;
const cellWidth = field / level.columns;
const colors: Readonly<Record<string, number>> = { generator: 0xf6c769, attacker: 0x9fe27a, tank: 0x9bbfd9 };

export function mountBattleView(
  parent: HTMLElement,
  read: () => BattleSnapshot | null,
  ready: () => void,
): Phaser.Game {
  class Field extends Phaser.Scene {
    #units?: Phaser.GameObjects.Graphics;
    #last?: BattleSnapshot | null;

    create() {
      const ground = this.add.graphics();
      ground.fillStyle(0x172c29);
      ground.fillRect(0, 0, width, height);
      for (let row = 0; row < level.lanes; row += 1) {
        const top = row * laneHeight;
        ground.fillStyle(row % 2 ? 0x355748 : 0x3e6651);
        ground.fillRect(left, top + 2, field, laneHeight - 4);
        ground.fillStyle(0x643e38);
        ground.fillRect(left + field, top + 2, 8, laneHeight - 4);
        for (let col = 0; col < level.columns; col += 1) {
          const x = left + col * cellWidth;
          const texture = (row * 13 + col * 7) % 16;
          ground.fillStyle(0x152f2b, 0.24);
          ground.fillRect(x, top + 2, 1, laneHeight - 4);
          ground.fillRect(x + 14 + texture, top + 9, 7, 2);
          ground.fillRect(x + 54 - texture, top + 34, 4, 2);
        }
      }
      this.#units = this.add.graphics();
      ready();
    }

    update() {
      const state = read();
      const graphics = this.#units;
      if (!graphics || state === this.#last) return;
      this.#last = state;
      graphics.clear();
      if (!state) return;

      for (const unit of state.units) {
        const x = left + (unit.col + 0.5) * cellWidth;
        const y = (unit.lane + 0.5) * laneHeight;
        const stages = unit.stageId === unit.archetypeId ? catalog.defenders : catalog.evolutions;
        const stage = Object.entries(stages).find(([id]) => id === unit.stageId)?.[1];
        const color = colors[unit.archetypeId] ?? 0xd9d6a7;
        const size = unit.stageId === unit.archetypeId ? 12 : 15;
        graphics.fillStyle(0x162727).fillRect(x - size, y - size + 6, size * 2 + 4, size * 2);
        graphics.fillStyle(color).fillRect(x - size, y - size, size * 2, size * 2);
        graphics.fillStyle(0x1b453a).fillRect(x - 5, y - 5, 10, 10);
        graphics.fillStyle(0xdfebe0).fillRect(x - size, y + size + 4, size * 2 * unit.hp / (stage?.hp ?? unit.hp), 3);
      }

      for (const enemy of state.enemies) {
        const x = left + enemy.x / CELL_WIDTH * cellWidth;
        const y = (enemy.lane + 0.5) * laneHeight;
        const max = enemy.archetypeId === 'runner' ? catalog.enemies.runner.hp : catalog.enemies.scout.hp;
        graphics.fillStyle(0x2e2026).fillRect(x - 10, y - 6, 24, 17);
        graphics.fillStyle(enemy.archetypeId === 'runner' ? 0xe4a56f : 0xe68175)
          .fillTriangle(x - 13, y, x + 10, y - 10, x + 10, y + 10);
        graphics.fillStyle(0xfcd0ad).fillRect(x - 10, y + 13, 20 * enemy.hp / max, 3);
      }
    }
  }

  return new Phaser.Game({
    type: Phaser.CANVAS, parent, width, height, scene: Field,
    pixelArt: true, banner: false, autoFocus: false,
    input: { mouse: false, touch: false, keyboard: false },
  });
}
