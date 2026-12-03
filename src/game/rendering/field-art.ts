import type { Mission } from '../core/missions.ts';

export const FIELD_WIDTH = 800;
export const FIELD_HEIGHT = 250;
export const GRID_LEFT = 52;
export const GRID_WIDTH = 704;

const outdoor = {
  grass: '#517d46', border: '#33513a', bank: '#71995a', bankDark: '#446940',
  trail: ['#c9ad76', '#bda471'], ridge: '#929457', edge: '#9e884f',
  leaves: ['#8aad5d', '#426f45'], gravel: ['#d9c38f', '#8f784f'],
  entry: '#6e483b', entryLight: '#b76843',
} as const;

const bridge = {
  grass: '#42665e', border: '#253f4a', bank: '#59816f', bankDark: '#375753',
  trail: ['#a7ac8f', '#989f84'], ridge: '#637e70', edge: '#748878',
  leaves: ['#779f78', '#355853'], gravel: ['#c8c3a2', '#776f66'],
  entry: '#4c4557', entryLight: '#a07e78',
} as const;

const nursery = {
  grass: '#6f9446', border: '#40573a', bank: '#96ab53', bankDark: '#567648',
  trail: ['#e0bb83', '#d4b37b'], ridge: '#a88e53', edge: '#b18c5b',
  leaves: ['#afc56b', '#577443'], gravel: ['#f0d19b', '#a88560'],
  entry: '#815a48', entryLight: '#ce865a',
} as const;

const relay = {
  grass: '#434f56', border: '#282f3c', bank: '#64747a', bankDark: '#364750',
  trail: ['#838d8e', '#758485'], ridge: '#485b5f', edge: '#596a6d',
  leaves: ['#73878c', '#354953'], gravel: ['#a6ac9d', '#5d7071'],
  entry: '#603945', entryLight: '#b2635e',
} as const;

const palettes = { outpost: outdoor, bridge, nursery, relay };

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
  const terrain = palettes[mission.theme];
  const obstacles = blockedCells ?? [];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  rect('#1b302b', 0, 0, width, height);
  rect('#30433c', 0, 0, left - 1, height);
  rect('#839180', left - 2, 0, 2, height);
  rect(terrain.entry, right, 0, width - right, height);
  rect(terrain.entryLight, right + 2, 0, 2, height);
  for (let lane = 0; lane < lanes; lane += 1) {
    const y = lane * laneHeight;
    rect(terrain.grass, left, y, right - left, laneHeight);
    rect(terrain.border, left, y, right - left, 1);
    rect(terrain.bank, left, y + 2, right - left, 3);
    rect(terrain.trail[lane % 2 === 0 ? 0 : 1], left, y + 7, right - left, 12);
    rect(terrain.ridge, left, y + 5, right - left, 2);
    rect(terrain.edge, left, y + 19, right - left, 2);
    rect(terrain.bankDark, left, y + 21, right - left, 3);

    for (let col = 0; col < columns; col += 1) {
      const x = left + col * cellWidth;
      rect(terrain.edge, x, y + 5, 1, laneHeight - 7);
      rect(terrain.gravel[0], x + 2, y + 9, 3, 1);
      rect(terrain.gravel[0], x + cellWidth - 5, y + 17, 3, 1);
      for (let patch = 0; patch < 8; patch += 1) {
        const n = lane * 103 + col * 59 + patch * 37;
        const dx = 3 + n % 36;
        const dy = patch % 2 ? 2 + n % 3 : 22 + n % 2;
        const shade = patch % 3 === 0 ? 1 : 0;
        rect(terrain.leaves[shade], x + dx, y + dy, 2 + n % 3, 1);
        rect(terrain.gravel[shade], x + dx, y + 8 + n % 10, 1 + n % 3, 1);
      }
      if (mission.theme !== 'relay' && (lane + col) % 3 === 0) {
        const flowerX = x + 8 + (col * 11 + lane * 3) % 24;
        rect('#355b3e', flowerX, y + 20, 4, 3);
        rect(mission.theme === 'nursery' ? '#f4b6ad' : '#f2edbf', flowerX + 1, y + 20, 2, 1);
        rect('#e7b953', flowerX + 2, y + 21, 1, 1);
      }
    }

    rect('#293b35', 1, y + 2, left - 4, laneHeight - 4);
    rect('#596f61', 3, y + 4, left - 8, laneHeight - 8);
    rect('#344f47', 5, y + 6, left - 12, laneHeight - 12);
    rect('#311f2c', right + 5, y + 9, 12, 7);
    rect('#b75853', right + 6, y + 10, 10, 5);
    rect('#ffb294', right + 8, y + 11, 6, 2);
  }
  if (mission.theme !== 'bridge') {
    for (const { lane, col } of obstacles) {
      const x = left + col * cellWidth;
      const y = lane * laneHeight;
      if (mission.theme === 'nursery') {
        rect('#283f2b', x + 1, y + 1, cellWidth - 2, laneHeight - 2);
        rect('#8a6946', x + 3, y + 4, cellWidth - 6, laneHeight - 8);
        rect('#c98254', x + 3, y + 4, cellWidth - 6, 2);
        rect('#493b30', x + 5, y + 6, cellWidth - 10, laneHeight - 12);
        for (let seed = 0; seed < 6; seed += 1) {
          const seedX = x + 7 + seed * 5;
          rect('#496f3e', seedX, y + 8 + seed % 2 * 5, 4, 5);
          rect('#9ab25c', seedX + 1, y + 7 + seed % 2 * 5, 3, 2);
          if (seed % 3 === 0) rect('#f1aa8b', seedX + 1, y + 6, 2, 1);
        }
      } else {
        rect('#313836', x + 1, y + 2, cellWidth - 2, laneHeight - 4);
        rect('#697578', x + 4, y + 5, cellWidth - 8, laneHeight - 10);
        for (let stripe = 6; stripe < cellWidth - 6; stripe += 7) {
          rect('#c59953', x + stripe, y + 8, 3, laneHeight - 16);
        }
        rect('#e59a82', x + cellWidth - 9, y + 5, 4, 2);
      }
    }
  }
  if (mission.theme === 'bridge') {
    for (const { lane, col } of obstacles) {
      const x = left + col * cellWidth;
      const y = lane * laneHeight;
      rect('#17435e', x, y, cellWidth, laneHeight);
      rect('#236980', x, y + 4, cellWidth, laneHeight - 8);
      for (let ripple = 0; ripple < 5; ripple += 1) {
        const offset = (ripple * 11 + lane * 23 + col * 7) % (cellWidth - 12);
        rect(ripple % 2 ? '#7abecc' : '#3d91aa', x + 2 + offset, y + 3 + ripple * 4, 5 + ripple, 1);
      }
    }
    const riverColumns = new Set(obstacles.map(({ col }) => col));
    for (const col of riverColumns) {
      const x = left + col * cellWidth;
      for (let lane = 0; lane < lanes; lane += 1) {
        if (obstacles.some((tile) => tile.lane === lane && tile.col === col)) continue;
        const y = lane * laneHeight;
        rect('#4a3832', x, y, cellWidth, laneHeight);
        for (let plank = 1; plank + 3 < cellWidth; plank += 5) {
          rect('#a4754e', x + plank, y + 3, 4, laneHeight - 6);
        }
        rect('#d7ac6e', x, y + 2, cellWidth, 2);
        rect('#d7ac6e', x, y + laneHeight - 4, cellWidth, 2);
        rect('#ffdf91', x + 2, y + 1, 3, 3);
      }
    }
  }
  return canvas;
}
