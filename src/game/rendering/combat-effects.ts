import type Phaser from 'phaser';
import { GRID_LEFT, GRID_WIDTH } from './field-art.ts';
import type { Feedback } from './field-feedback.ts';

const shotColors: Readonly<Record<string, number>> = {
  attacker: 0xaafa76, tank: 0x83dbff, lapras: 0xbefaff, eevee: 0xffcd91,
  jolteon: 0xffec75, zapdos: 0xffd467,
};

export function drawFeedback(g: Phaser.GameObjects.Graphics, effect: Feedback, age: number, reduced: boolean, laneScale: number) {
  const y = effect.y * laneScale;
  if (effect.type === 'pulse') {
    const height = reduced ? 4 : 24 * Math.min(1, laneScale);
    g.fillStyle(0x8be3d5, reduced ? 0.7 : (15 - age) / 20)
      .fillRect(GRID_LEFT, y - height / 2, GRID_WIDTH, height);
    return;
  }

  const { x } = effect;
  if (effect.type === 'income') {
    const top = y - (reduced ? 20 : 13 + age);
    g.fillStyle(0x302924, 0.9).fillCircle(x + 12, top, 7);
    g.lineStyle(2, 0xffdf77).lineBetween(x + 13, top - 5, x + 10, top)
      .lineBetween(x + 10, top, x + 14, top).lineBetween(x + 14, top, x + 11, top + 5);
    return;
  }

  if (effect.type === 'deploy' || effect.type === 'evolution') {
    const evolved = effect.type === 'evolution';
    const radius = (evolved ? 17 : 9) + (reduced ? 0 : age);
    g.lineStyle(evolved ? 3 : 2, evolved ? 0xe3ffa1 : 0xa9f4d7, reduced ? 0.65 : (15 - age) / 15)
      .strokeEllipse(x, y + (evolved ? -2 : 12), radius * 2, evolved ? radius * 1.7 : radius / 2);
    return;
  }

  if (effect.type !== 'impact' || age >= 8) return;
  const color = effect.friendly ? (shotColors[effect.style] ?? 0xe7fbb6) : 0xffa384;
  if (effect.style === 'tank' && effect.friendly) {
    const radius = reduced ? 12 : 12 + age;
    g.lineStyle(2, color, (8 - age) / 8).strokeEllipse(effect.originX + 4, y + 4, radius * 2, radius);
    g.fillStyle(0xfffbed, (8 - age) / 8).fillCircle(x, y - 4, 3);
    return;
  }
  const electric = effect.style === 'jolteon' || effect.style === 'zapdos';
  const muzzle = effect.originX + (effect.friendly ? 10 : -8);
  const distance = x - muzzle;
  if (!reduced && effect.friendly && age < 4 && distance > 8) {
    const head = muzzle + distance * (age + 1) / 4;
    const tail = Math.max(muzzle, head - (electric ? 26 : 18));
    const center = y - 4;
    if (electric) {
      const middle = (tail + head) / 2;
      g.lineStyle(3, color).lineBetween(tail, center, middle - 3, center + 3)
        .lineBetween(middle - 3, center + 3, middle + 3, center - 5)
        .lineBetween(middle + 3, center - 5, head, center);
      g.fillStyle(0xfff6cc).fillCircle(head, center, 2);
    } else if (effect.style === 'lapras') {
      g.lineStyle(2, color, 0.6).lineBetween(tail, center, head - 3, center);
      g.fillStyle(color).fillTriangle(head - 5, center, head + 5, center, head, center - 5)
        .fillTriangle(head - 5, center, head + 5, center, head, center + 5);
      g.fillStyle(0xf0ffff).fillCircle(head, center, 2);
    } else {
      g.lineStyle(3, color, 0.88).lineBetween(tail, center, head, center);
      g.fillStyle(color).fillCircle(head, center, 4).fillStyle(0xfffbed).fillCircle(head, center, 2);
    }
    return;
  }
  const spread = reduced ? 6 : 4 + age;
  const alpha = reduced ? 0.8 : (8 - age) / 6;
  g.lineStyle(2, color, Math.min(1, alpha)).strokeCircle(x, y - 4, spread)
    .lineBetween(x - spread, y - 6, x - spread - 4, y - 10)
    .lineBetween(x + spread, y - 3, x + spread + 4, y + 1);
}
