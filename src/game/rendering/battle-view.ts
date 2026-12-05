import Phaser from 'phaser';
import catalog from '../../../content/first-battle.json' with { type: 'json' };
import type { Mission } from '../core/missions.ts';
import type { BattleSnapshot } from '../core/types.ts';
import { FIELD_WIDTH, FIELD_HEIGHT, fieldCanvas } from './field-art.ts';
import { drawFeedback } from './combat-effects.ts';
import { point } from './field-feedback.ts';
import type { Feedback } from './field-feedback.ts';
import { getPokemonArtwork, pokemonArt } from './pokemon-art.ts';
import { sprites, spriteCanvas } from './sprites.ts';
import type { Sprite } from './sprites.ts';
import { rocketCanvas, rocketFrame, rocketIds } from './rocket-art.ts';
import type { RocketId } from './rocket-art.ts';

const health = new Map(Object.entries({ ...catalog.defenders, ...catalog.evolutions, ...catalog.enemies })
  .map(([id, entry]) => [id, entry.hp]));
export function mountBattleView(
  parent: HTMLElement,
  mission: Mission,
  read: () => BattleSnapshot | null,
  readFeedback: () => readonly Feedback[],
  ready: () => void,
): () => void {
  const { level } = mission;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const measureHeight = () => parent.clientWidth && parent.clientHeight
    ? Math.max(1, Math.round(FIELD_WIDTH * parent.clientHeight / parent.clientWidth))
    : FIELD_HEIGHT;
  let height = measureHeight();
  const resize = new ResizeObserver(() => { height = measureHeight(); });
  class Field extends Phaser.Scene {
    #actors = new Map<number, Phaser.GameObjects.Image>();
    #terrain?: Phaser.GameObjects.Image;
    #shadows?: Phaser.GameObjects.Graphics;
    #effects?: Phaser.GameObjects.Graphics;
    #last?: BattleSnapshot | null;
    #lastReducedMotion?: boolean;
    #layoutHeight = 0;

    preload() {
      for (const [stage, art] of Object.entries(pokemonArt)) {
        if (!art) continue;
        const key = `pokemon-${stage}`;
        if (art.frame) this.load.spritesheet(key, art.url, {
          frameWidth: art.frame.width, frameHeight: art.frame.height,
        });
        else this.load.image(key, art.url);
      }
    }

    create() {
      this.textures.addCanvas('field', fieldCanvas(mission));
      this.#terrain = this.add.image(0, 0, 'field').setOrigin(0);
      for (const sprite of Object.keys(sprites) as Sprite[]) {
        this.textures.addCanvas(sprite, spriteCanvas(sprite));
      }
      for (const id of rocketIds) {
        const sheet = rocketCanvas(id);
        const texture = this.textures.addCanvas(`rocket-${id}`, sheet);
        for (let left = 0; left < sheet.width; left += sheet.height) {
          texture?.add(String(left / sheet.height), 0, left, 0, sheet.height, sheet.height);
        }
      }
      this.#shadows = this.add.graphics();
      this.#effects = this.add.graphics().setDepth(2);
      ready();
    }

    update() {
      const state = read();
      const g = this.#effects;
      const shadows = this.#shadows;
      const resized = this.#layoutHeight !== height;
      const reducedMotion = motion.matches;
      if (!g || !shadows || (!resized && state === this.#last && reducedMotion === this.#lastReducedMotion)) return;
      if (resized) {
        if (this.scale.height !== height) this.scale.resize(FIELD_WIDTH, height);
        this.#terrain?.setDisplaySize(FIELD_WIDTH, height);
        this.#layoutHeight = height;
      }
      const laneScale = height / FIELD_HEIGHT;
      const sizeFit = Math.min(1, laneScale);
      const previous = this.#last?.attemptId === state?.attemptId ? this.#last : null;
      if (this.#last && state?.attemptId !== this.#last.attemptId) {
        for (const image of this.#actors.values()) image.destroy();
        this.#actors.clear();
      }
      this.#last = state;
      this.#lastReducedMotion = reducedMotion;
      g.clear();
      shadows.clear();
      if (!state) return;

      const effects = readFeedback();
      const attackTicks = new Map<number, number>();
      for (const effect of effects) {
        if (effect.type === 'impact') attackTicks.set(effect.sourceId, state.tick - effect.tick);
      }
      const enemyPositions = new Map(previous?.enemies.map((enemy) => [enemy.id, enemy.x]));
      const visible = new Set<number>();
      for (const entity of [...state.units, ...state.enemies]) {
        const defender = 'stageId' in entity;
        const id = defender ? entity.stageId : entity.archetypeId;
        const artwork = `pokemon-${id}`;
        const art = defender ? getPokemonArtwork(id) : undefined;
        let frame = art?.frame?.index;
        if (defender && art?.idle && !reducedMotion) {
          const age = state.tick - (entity.evolvedAt ?? entity.joinedAt);
          frame = art.idle[age % art.idle.length] ?? frame;
        }
        const hasArtwork = defender && this.textures.exists(artwork)
          && (frame === undefined || this.textures.get(artwork).has(String(frame)));
        const sprite = defender ? (hasArtwork ? artwork : id) : `rocket-${id}`;
        const walking = !defender && !reducedMotion && enemyPositions.get(entity.id) !== entity.x;
        const imageFrame = defender ? (hasArtwork ? frame : undefined)
          : rocketFrame(id as RocketId, state.tick - entity.deployedAt, walking);
        const { x, y: laneCenter } = point(entity, level);
        const y = laneCenter * laneScale;
        visible.add(entity.id);
        let image = this.#actors.get(entity.id);
        if (!image) {
          image = this.add.image(x, y, sprite, imageFrame).setDepth(1).setOrigin(0.5, 1);
          this.#actors.set(entity.id, image);
        }
        if (image.texture.key !== sprite) image.setTexture(sprite, imageFrame);
        else if (imageFrame !== undefined && String(image.frame.name) !== String(imageFrame)) image.setFrame(imageFrame);
        const boss = !defender && entity.movesAt !== undefined;
        const size = boss || (defender && id.endsWith('-3')) ? 43 : id.endsWith('-2') ? 41 : 37;
        const scale = size * sizeFit / Math.max(image.width, image.height);
        const attackAge = attackTicks.get(entity.id) ?? 8;
        const thrust = reducedMotion ? 0 : Math.max(0, 1 - attackAge / 5);
        const idle = defender && !art?.idle && !reducedMotion ? Math.sin((state.tick + entity.id * 7) / 6) : 0;
        const spinning = defender && entity.archetypeId === 'tank' && !reducedMotion && attackAge < 6;
        const foot = y + (16 + idle) * sizeFit;
        image.setOrigin(0.5, spinning ? 0.5 : 1)
          .setPosition(x + thrust * (defender ? 5 : -4), spinning ? foot - image.height * scale / 2 : foot)
          .setRotation(spinning ? (attackAge + 1) * Math.PI / 3 : 0)
          .setScale(scale * (1 + thrust * 0.12), scale * (1 - thrust * 0.08 + idle * 0.02))
          .setFlipX(hasArtwork);
        shadows.fillStyle(0x132014, 0.36).fillEllipse(x, y + 14 * sizeFit, boss ? 39 : 29, 8 * sizeFit);
        if (walking && imageFrame === 0) {
          const phase = (state.tick - entity.deployedAt) % 4;
          shadows.fillStyle(0xf0d593, 0.38 - phase * 0.06)
            .fillCircle(x + 15 + phase, y + 12 * sizeFit, 2 + phase * 0.35)
            .fillCircle(x + 20 + phase, y + 14 * sizeFit, 1.5);
        }
        if (boss && entity.shielded) {
          g.lineStyle(2, 0xb2e8eb, 0.85).strokeRoundedRect(x - 24, y - 24 * sizeFit, 48, 42 * sizeFit, 6);
        }
        if (!defender && entity.escapesAt !== undefined) {
          g.lineStyle(2, 0xffde86, 0.9).strokeEllipse(x, y - 3, 44, 44 * sizeFit);
        }
        if (!defender && state.tick < (entity.chilledUntil ?? 0)) {
          g.lineStyle(2, 0xc1f6ff, 0.83).strokeEllipse(x, y + 11 * sizeFit, 31, 9 * sizeFit);
        }
        if (!defender && state.tick < (entity.asleepUntil ?? 0)) {
          const top = y - 18 * sizeFit;
          g.fillStyle(0x26233d, 0.9).fillRoundedRect(x + 9, top - 6, 15, 13, 2);
          g.lineStyle(2, 0xe1c8ff).lineBetween(x + 13, top - 3, x + 20, top - 3)
            .lineBetween(x + 20, top - 3, x + 13, top + 4).lineBetween(x + 13, top + 4, x + 20, top + 4);
        }
        const healthY = y + 18 * sizeFit;
        g.fillStyle(0x1c2824).fillRect(x - 14, healthY, 28, 3);
        g.fillStyle(defender ? 0xb5ed94 : 0xffaa83).fillRect(
          x - 13, healthY + 1, 26 * entity.hp / (health.get(id) ?? entity.hp), 1,
        );
      }
      for (const [id, image] of this.#actors) {
        if (!visible.has(id)) {
          image.destroy();
          this.#actors.delete(id);
        }
      }
      for (const effect of effects) drawFeedback(g, effect, state.tick - effect.tick, reducedMotion, laneScale);
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS, parent, width: FIELD_WIDTH, height, scene: Field,
    pixelArt: true, banner: false, autoFocus: false,
    audio: { noAudio: true },
    input: { mouse: false, touch: false, keyboard: false },
  });
  resize.observe(parent);
  return () => { resize.disconnect(); game.destroy(true); };
}
