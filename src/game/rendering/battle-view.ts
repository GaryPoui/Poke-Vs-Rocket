import Phaser from 'phaser';
import catalog from '../../../content/first-battle.json' with { type: 'json' };
import type { Mission } from '../core/missions.ts';
import type { BattleSnapshot } from '../core/types.ts';
import { FIELD_WIDTH, FIELD_HEIGHT, GRID_LEFT, GRID_WIDTH, fieldCanvas } from './field-art.ts';
import { point } from './field-feedback.ts';
import type { Feedback } from './field-feedback.ts';
import { sprites, spriteCanvas } from './sprites.ts';
import type { Sprite } from './sprites.ts';

const health = new Map(Object.entries({ ...catalog.defenders, ...catalog.evolutions, ...catalog.enemies })
  .map(([id, entry]) => [id, entry.hp]));
const encounterSprite: Readonly<Record<string, string>> = { messenger: 'runner', courier: 'guard', interferer: 'saboteur' };

export function mountBattleView(
  parent: HTMLElement,
  mission: Mission,
  read: () => BattleSnapshot | null,
  readFeedback: () => readonly Feedback[],
  ready: () => void,
): Phaser.Game {
  const { level } = mission;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  class Field extends Phaser.Scene {
    #actors = new Map<number, Phaser.GameObjects.Image>();
    #effects?: Phaser.GameObjects.Graphics;
    #last?: BattleSnapshot | null;

    create() {
      this.textures.addCanvas('field', fieldCanvas(mission));
      this.add.image(0, 0, 'field').setOrigin(0).setScale(2);
      for (const sprite of Object.keys(sprites) as Sprite[]) {
        this.textures.addCanvas(sprite, spriteCanvas(sprite));
      }
      this.#effects = this.add.graphics().setDepth(2);
      ready();
    }

    update() {
      const state = read();
      const g = this.#effects;
      if (!g || state === this.#last) return;
      if (this.#last && state?.attemptId !== this.#last.attemptId) {
        for (const image of this.#actors.values()) image.destroy();
        this.#actors.clear();
      }
      this.#last = state;
      g.clear();
      if (!state) return;

      const visible = new Set<number>();
      for (const entity of [...state.units, ...state.enemies]) {
        const defender = 'stageId' in entity;
        const id = defender ? entity.stageId : entity.archetypeId;
        const sprite = encounterSprite[id] ?? id;
        const { x, y } = point(entity, level);
        visible.add(entity.id);
        let image = this.#actors.get(entity.id);
        if (!image) {
          image = this.add.image(x, y, sprite).setDepth(1);
          this.#actors.set(entity.id, image);
        }
        if (image.texture.key !== sprite) image.setTexture(sprite);
        const boss = !defender && entity.movesAt !== undefined;
        const scale = boss || (defender && sprite.endsWith('-3')) ? 3.2
          : defender && sprite.endsWith('-2') ? 3 : 2.6;
        image.setPosition(x, y - 2).setScale(scale);
        if (boss && entity.shielded) {
          g.lineStyle(2, 0xb2e8eb, 0.85).strokeRoundedRect(x - 24, y - 24, 48, 42, 6);
        }
        if (!defender && entity.escapesAt !== undefined) {
          g.lineStyle(2, 0xffde86, 0.9).strokeCircle(x, y - 3, 22);
        }
        if (!defender && state.tick < (entity.chilledUntil ?? 0)) {
          g.lineStyle(2, 0xc1f6ff, 0.83).strokeEllipse(x, y + 11, 31, 9);
        }
        g.fillStyle(0x1c2824).fillRect(x - 14, y + 18, 28, 3);
        g.fillStyle(defender ? 0xb5ed94 : 0xffaa83).fillRect(
          x - 13, y + 19, 26 * entity.hp / (health.get(id) ?? entity.hp), 1,
        );
      }
      for (const [id, image] of this.#actors) {
        if (!visible.has(id)) {
          image.destroy();
          this.#actors.delete(id);
        }
      }
      for (const effect of readFeedback()) {
        const age = state.tick - effect.tick;
        if (effect.type === 'impact' && age < 6 && !motion.matches) {
          const color = effect.friendly ? 0xe7fbb6 : 0xffbc7c;
          g.lineStyle(2, color, (6 - age) / 6).lineBetween(effect.originX, effect.y - 3, effect.x, effect.y - 3);
          g.fillStyle(color, (6 - age) / 6).fillRect(effect.x - 2, effect.y - 8 - age, 4, 8);
        }
        if (effect.type === 'evolution' && age < 15) {
          const radius = motion.matches ? 19 : 17 + age;
          g.lineStyle(3, 0xd6ffc0, motion.matches ? 0.7 : (15 - age) / 15).strokeCircle(effect.x, effect.y, radius);
        }
        if (effect.type === 'pulse' && age < 15) {
          const pulseHeight = motion.matches ? 4 : 28;
          g.fillStyle(0x8be3d5, motion.matches ? 0.65 : (15 - age) / 22)
            .fillRect(GRID_LEFT, effect.y - pulseHeight / 2, GRID_WIDTH, pulseHeight);
        }
      }
    }
  }

  return new Phaser.Game({
    type: Phaser.CANVAS, parent, width: FIELD_WIDTH, height: FIELD_HEIGHT, scene: Field,
    pixelArt: true, banner: false, autoFocus: false,
    audio: { noAudio: true },
    input: { mouse: false, touch: false, keyboard: false },
  });
}
