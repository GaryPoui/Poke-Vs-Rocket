const operatives = {
  scout: { trim: '#ef535d', gear: 'radio', pace: 4 },
  runner: { trim: '#ff926c', gear: 'scarf', pace: 2 },
  guard: { trim: '#b1a0dc', gear: 'shield', pace: 5 },
  saboteur: { trim: '#74dec8', gear: 'pack', pace: 4 },
  messenger: { trim: '#ffda7e', gear: 'scarf', pace: 3 },
  courier: { trim: '#ffda7e', gear: 'case', pace: 4 },
  interferer: { trim: '#ffda7e', gear: 'dish', pace: 4 },
  'relay-boss': { trim: '#ff7850', gear: 'rig', pace: 5 },
  'command-rig': { trim: '#ec7af0', gear: 'command', pace: 6 },
} as const;

export type RocketId = keyof typeof operatives;
export const rocketIds = Object.keys(operatives) as RocketId[];
const stride = [1, 0, -1, 0] as const;
const ink = '#171725';
const plate = '#4b4660';
const shine = '#817a94';

export function rocketFrame(id: RocketId, age: number, moving: boolean) {
  return moving ? Math.floor(age / operatives[id].pace) % stride.length : 1;
}

export function rocketCanvas(id: RocketId) {
  const size = 24;
  const canvas = document.createElement('canvas');
  canvas.width = size * stride.length;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const { trim, gear } = operatives[id];
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  for (const step of stride) {
    if (gear === 'rig' || gear === 'command') {
      const command = gear === 'command';
      for (const [x, lift] of [[3, step], [15, -step]] as const) {
        rect(ink, x, 15, 6, 6 + lift);
        rect(plate, x + 1, 16, 4, 4 + lift);
        rect(ink, x - 1, 20 + lift, 8, 3);
        rect(shine, x, 20 + lift, 6, 1);
      }
      rect(ink, 2, 7, 20, 11);
      rect(plate, 3, 7, 18, 9);
      rect(shine, 5, 7, 14, 2);
      rect(ink, 7, 2, 10, 7);
      rect(trim, 8, 4, 8, 3);
      rect('#fff0c3', 9, 4, 6, 1);
      rect(ink, 0, 10, 6, 5);
      rect(trim, 0, 11, 4, 2);
      rect(trim, 8, 12, 8, 2);
      rect(ink, 17, command ? 0 : 4, 4, command ? 7 : 3);
      rect(trim, 18, command ? 0 : 4, 2, 2);
      if (command) rect(trim, 5, 2, 2, 3);
    } else {
      const bob = step === 0 ? 0 : 1;
      rect(ink, 8 - step, 15, 4, 6);
      rect(ink, 13 + step, 15, 4, 6);
      rect(shine, 8 - step, 19, 3, 2);
      rect(shine, 13 + step, 19, 3, 2);
      rect(ink, 6 - step, 21, 6, 2);
      rect(ink, 11 + step, 21, 6, 2);
      rect(ink, 6, 8 + bob, 12, 9);
      rect(plate, 7, 9 + bob, 10, 6);
      rect(shine, 7, 10 + bob, 2, 4);
      rect(ink, 9, 14 + bob, 8, 2);
      rect('#ddd7da', 11, 15 + bob, 3, 1);
      rect(trim, 11, 10 + bob, 1, 4);
      rect(trim, 12, 10 + bob, 2, 1);
      rect(trim, 13, 11 + bob, 1, 1);
      rect(trim, 12, 12 + bob, 2, 1);
      rect(trim, 14, 13 + bob, 1, 1);
      rect(ink, 7, 2 + bob, 10, 7);
      rect(plate, 8, 2 + bob, 8, 3);
      rect(shine, 8, 2 + bob, 6, 1);
      rect(ink, 5, 5 + bob, 11, 2);
      rect('#e1a27b', 7, 7 + bob, 7, 2);
      rect('#ffe0a5', 7, 7 + bob, 3, 1);

      if (gear === 'shield') {
        rect(ink, 1, 9, 7, 10);
        rect(shine, 2, 10, 5, 8);
        rect(trim, 3, 11, 1, 6);
      } else if (gear === 'pack' || gear === 'dish') {
        rect(ink, 16, 7, 6, 10);
        rect(plate, 17, 8, 4, 8);
        rect(trim, 18, 10, 2, 4);
        rect(trim, 19, 4, 1, 4);
        if (gear === 'dish') rect(trim, 17, 3, 5, 2);
      } else if (gear === 'case') {
        rect(ink, 2, 13, 7, 7);
        rect(plate, 3, 14, 5, 5);
        rect(trim, 4, 15, 3, 1);
      } else if (gear === 'scarf') {
        rect(trim, 11, 8 + bob, 7, 2);
        rect(trim, 17, 8 + bob + step, 4, 1);
      } else {
        rect(ink, 4, 10, 4, 6);
        rect(trim, 5, 10, 2, 1);
      }
    }
    ctx.translate(size, 0);
  }
  return canvas;
}
