const palette: Record<string, string> = {
  x: '#172628', g: '#425e59', m: '#739489', p: '#b0c8ae',
  c: '#43adab', a: '#89ded2', w: '#e6f4df', y: '#ffd878',
  o: '#c0853a', r: '#c8534d', t: '#783e47', b: '#526f91',
};

export const sprites = {
  generator: [
    '......xx......',
    '....xxooxx....',
    '...xooyyoox...',
    '...xoywyyox...',
    '...xoyyyyox...',
    '...xxoyyoxx...',
    '....xxxxx.....',
    '...xmpgpmx....',
    '..xpmagaamx...',
    '..xmgggggmx...',
    '.xggxxxxgggx..',
    '.xxmx...xmxx..',
    '..xx.....xx...',
  ],
  attacker: [
    '..............',
    '.....xxxx.....',
    '....xpppmx....',
    '...xpapcmx....',
    '...xmaagxxxxx.',
    '...xmmmgpppcx.',
    '..xxgmxgxxxxx.',
    '..xpgmmmggx...',
    '.xpgmxxmgmx...',
    '.xggmxxmggx...',
    '..xxxxxxxx....',
    '..xgxx.xgx....',
    '..xxx..xxx....',
  ],
  'attacker-2': [
    '......xx......',
    '..xx.xpwx.....',
    '.xpaxxawax....',
    '.xmacpaamx....',
    '..xggamgxxxxx.',
    '..xgammgppawx.',
    '.xpmwxgxxxxxx.',
    '.xmaammmggx...',
    '.xmppxxpmmx...',
    '.xggmxxmggx...',
    '..xxxxxxxx....',
    '..xgxx.xgx....',
    '..xxx..xxx....',
  ],
  tank: [
    '.......xx.....',
    '...xxxxmxx....',
    '..xppmbppbx...',
    '.xppmbpaypx...',
    '.xpmmbbaypx...',
    '.xmmbbbppbx...',
    '.xmbpxxmbbx...',
    '.xbmpxxmmbx...',
    '.xbmmbbmmbx...',
    '..xbbbbmbx....',
    '...xxxxxx.....',
    '...xgxxgx.....',
    '...xxxxxx.....',
  ],
  pikachu: [
    '........x.....',
    '.......xox....',
    '......xoyx....',
    '.....xoyx.....',
    '....xoyxxxx...',
    '...xoyyyoyx...',
    '..xoyyoyxx....',
    '..xxxxxox.....',
    '.....xox......',
    '....xox.......',
    '...xox........',
    '...xx.........',
    '..............',
  ],
  scout: [
    '....xxxxx.....',
    '...xtttrrx....',
    '..xttrrrtrx...',
    '..xroyrtttx...',
    '..xtttrrtxx...',
    '...xxxxxxx....',
    '..xptgggtpx...',
    '.xmxgmmmgmx...',
    '.xxxggtggxx...',
    '...xgxxxgx....',
    '..xgxxxgx.....',
    '..xxx..xxx....',
    '..............',
  ],
  runner: [
    '..............',
    '.....xxxxx....',
    '...xxrorroxx..',
    '..xryrttttrrx.',
    '.xxryrxxtttrrx',
    '...xxx.xxxtxx.',
    '....xmgmmx....',
    '...xgtxgmgx...',
    '..xxgxxxgxx...',
    '.xxor..xgoox..',
    '.xxx....xxxx..',
    '..............',
    '..............',
  ],
  'relay-boss': [
    '..xx......xx..',
    '..xrx....xrx..',
    '..xxxxxxxxxx..',
    '.xttttrrrtttx.',
    'xttbyrttrybttx',
    'xttbyrttrybttx',
    'xgtttrwwrtttgx',
    'xggtttrrttgggx',
    '.xgtxxxxxxgtx.',
    '..xxx....xxx..',
    '..xrx....xrx..',
    '.xxrx....xrxx.',
    '.xxxx....xxxx.',
  ],
} as const;

export type Sprite = keyof typeof sprites;

export function spriteCanvas(name: Sprite): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 14;
  canvas.height = 13;
  const ctx = canvas.getContext('2d')!;
  sprites[name].forEach((line, y) => {
    Array.from(line).forEach((key, x) => {
      const color = palette[key];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  return canvas;
}
