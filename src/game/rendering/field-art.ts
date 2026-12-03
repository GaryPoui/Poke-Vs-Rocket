import type { Mission } from '../core/missions.ts';

export const FIELD_WIDTH = 800;
export const FIELD_HEIGHT = 250;
export const GRID_LEFT = 52;
export const GRID_WIDTH = 704;

export function fieldCanvas(mission: Mission): HTMLCanvasElement {
  const { lanes, columns, blockedCells } = mission.level;
  const canvas = document.createElement('canvas');
  const width = canvas.width = FIELD_WIDTH / 2;
  const height = canvas.height = FIELD_HEIGHT / 2;
  const ctx = canvas.getContext('2d')!;
  const left = GRID_LEFT / 2;
  const right = left + GRID_WIDTH / 2;
  const laneHeight = height / lanes;
  const cellWidth = (right - left) / columns;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  rect('#1b302b', 0, 0, width, height);
  rect('#30433c', 0, 0, left - 1, height);
  rect('#839180', left - 2, 0, 2, height);
  rect('#5c4437', right, 0, width - right, height);
  rect('#91775c', right + 2, 0, 2, height);
  for (let lane = 0; lane < lanes; lane += 1) {
    const y = lane * laneHeight;
    rect('#385839', left, y, right - left, laneHeight);
    rect('#263e2e', left, y, right - left, 1);
    rect('#517447', left, y + 2, right - left, 3);
    const track = mission.theme === 'relay' ? '#5b6059' : lane % 2 ? '#8f8253' : '#9c895c';
    rect(track, left, y + 7, right - left, 12);
    rect('#6e7047', left, y + 5, right - left, 2);
    rect('#6e6746', left, y + 19, right - left, 2);
    rect('#47683e', left, y + 21, right - left, 3);

    for (let col = 0; col < columns; col += 1) {
      const x = left + col * cellWidth;
      rect('#514c36', x, y + 5, 1, laneHeight - 7);
      rect('#c3ad76', x + 2, y + 9, 3, 1);
      rect('#b29f6b', x + cellWidth - 5, y + 17, 3, 1);
      for (let patch = 0; patch < 8; patch += 1) {
        const n = lane * 103 + col * 59 + patch * 37;
        const dx = 3 + n % 36;
        const dy = patch % 2 ? 2 + n % 3 : 22 + n % 2;
        rect(patch % 3 ? '#66844c' : '#314f39', x + dx, y + dy, 2 + n % 3, 1);
        rect(patch % 3 ? '#ad9865' : '#7b714b', x + dx, y + 8 + n % 10, 1 + n % 3, 1);
      }
    }

    rect('#293b35', 1, y + 2, left - 4, laneHeight - 4);
    rect('#596f61', 3, y + 4, left - 8, laneHeight - 8);
    rect('#344f47', 5, y + 6, left - 12, laneHeight - 12);
    rect('#b08c47', right + 6, y + 10, 9, 5);
    rect('#d1ab65', right + 8, y + 11, 6, 2);
  }
  if (mission.theme === 'nursery' || mission.theme === 'relay') {
    for (const { lane, col } of blockedCells ?? []) {
      const x = left + col * cellWidth;
      const y = lane * laneHeight;
      if (mission.theme === 'nursery') {
        rect('#283f2b', x + 1, y + 1, cellWidth - 2, laneHeight - 2);
        rect('#8a6946', x + 3, y + 4, cellWidth - 6, laneHeight - 8);
        rect('#493b30', x + 5, y + 6, cellWidth - 10, laneHeight - 12);
        for (let seed = 0; seed < 6; seed += 1) {
          const seedX = x + 7 + seed * 5;
          rect('#496f3e', seedX, y + 8 + seed % 2 * 5, 4, 5);
          rect('#9ab25c', seedX + 1, y + 7 + seed % 2 * 5, 3, 2);
        }
      } else {
        rect('#313836', x + 1, y + 2, cellWidth - 2, laneHeight - 4);
        rect('#6b7469', x + 4, y + 5, cellWidth - 8, laneHeight - 10);
        for (let stripe = 6; stripe < cellWidth - 6; stripe += 7) {
          rect('#c59953', x + stripe, y + 8, 3, laneHeight - 16);
        }
      }
    }
  }
  if (mission.theme === 'bridge') {
    for (const { lane, col } of blockedCells ?? []) {
      const x = left + col * cellWidth;
      const y = lane * laneHeight;
      rect('#204a57', x, y, cellWidth, laneHeight);
      rect('#2e6270', x, y + 4, cellWidth, laneHeight - 8);
      for (let ripple = 0; ripple < 5; ripple += 1) {
        const offset = (ripple * 11 + lane * 23 + col * 7) % (cellWidth - 12);
        rect(ripple % 2 ? '#60949a' : '#397988', x + 2 + offset, y + 3 + ripple * 4, 5 + ripple, 1);
      }
    }
    const deckStart = left + cellWidth * 2;
    const deckTop = laneHeight * 2;
    rect('#4a3832', deckStart, deckTop, cellWidth * 3, laneHeight);
    for (let plank = 0; plank < cellWidth * 3; plank += 5) {
      rect(plank % 2 ? '#ad8758' : '#967049', deckStart + plank, deckTop + 3, 4, laneHeight - 6);
    }
    rect('#d7ac6e', deckStart, deckTop + 2, cellWidth * 3, 2);
    rect('#d7ac6e', deckStart, deckTop + laneHeight - 4, cellWidth * 3, 2);
  }
  return canvas;
}
