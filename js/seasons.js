// The four seasons in the lodge: which one it is, its colours, the view outside, and the things that change.
// Parts are written the same way as in models.js. Each piece faces +z; y = 0 is the floor unless it hangs on a wall.
const Seasons = (() => {
  const NAMES = ['winter', 'spring', 'summer', 'fall'], pair = f => [-1, 1].flatMap(f), ring = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2)).flat();
  const now = (d = new Date()) => NAMES[Math.floor((d.getMonth() + 1) % 12 / 3)]; // December to February is winter
  const pick = want => NAMES.includes(want) ? want : now();
  const LOOK = {
    winter: { rug: ['#223a4d', '#e6d6b4', '#5b8a86', '#e6d6b4', '#2c4a60'], curtain: ['#a8443c', '#c4584c'], bulbs: '#ffdd8a', sky: 1.8, sun: '#ffedd2', fire: 1, falls: { color: '#ffffff', size: 1, speed: 1 }, coats: ['#a8443c', '#8c352f', '#2c5a72', '#234a5e', '#7a4422', '#c4382f'], wreath: ['#3f7a4f', '#336642', '#d0393f', '#c4382f'] },
    spring: { rug: ['#4d7a72', '#f6ecdc', '#dc93a8', '#f6ecdc', '#7fa9b0'], curtain: ['#d98aa0', '#eab0bf'], bulbs: '#ffd9e2', sky: 2.05, sun: '#fff6e6', fire: 1, falls: { color: '#f7b3c8', size: 1.7, speed: .7 }, coats: ['#f2c12e', '#d9a51f', '#5b9bc0', '#4784a8', '#3f8f5a', '#f2c12e'], wreath: ['#f2a7c0', '#6fa65c', '#fff4e0', '#e0708f'] },
    summer: { rug: ['#1f6f78', '#f8eac4', '#f0a94a', '#f8eac4', '#2f8f96'], curtain: ['#e3ad36', '#f2c961'], bulbs: '#fff2b0', sky: 2.15, sun: '#fff3d6', fire: 0, falls: { color: '#fff3a0', size: 1.2, speed: 0 }, coats: ['#f3e7cd', '#dccdae', '#ee8a54', '#d87440', '#2f8f96', '#ee8a54'], wreath: ['#5f9e4e', '#4c8741', '#ffd23e', '#ffd23e'] },
    fall: { rug: ['#4e2a20', '#eedcb4', '#cc7a30', '#eedcb4', '#7d3d28'], curtain: ['#b05a26', '#cc7a3a'], bulbs: '#ffbe6a', sky: 1.85, sun: '#ffe2ba', fire: 1, falls: { color: '#e58a35', size: 2.3, speed: .8 }, coats: ['#8a5a35', '#74492a', '#6d7a3c', '#59652f', '#5f3a22', '#a8542c'], wreath: ['#d9782d', '#b8432a', '#f0b63c', '#8a3b24'] }
  };

  // ---------- the view from the windows, 720 by 660 ----------
  function paint(g, season) {
    const sky = (...c) => { const s = g.createLinearGradient(0, 0, 0, 480); c.forEach((x, i) => s.addColorStop(i / (c.length - 1), x)); g.fillStyle = s; g.fillRect(0, 0, 720, 660); };
    const poly = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }, disc = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const peaks = (c, tip) => { poly(c, [[0, 430], [130, 270], [230, 370], [370, 230], [520, 380], [620, 300], [720, 400], [720, 660], [0, 660]]); if (tip) { poly(tip, [[370, 230], [320, 288], [360, 278], [385, 300], [430, 290]]); poly(tip, [[130, 270], [92, 318], [130, 308], [172, 312]]); } };
    const pine = (x, y, h, c, top) => { for (let k = 0; k < 3; k++) { const w = h * (.2 + k * .09), t = y - h + k * h * .24; poly(c, [[x, t], [x - w, t + h * .42], [x + w, t + h * .42]]); if (top) poly(top, [[x, t], [x - w * .5, t + h * .21], [x - w * .1, t + h * .17], [x + w * .25, t + h * .25], [x + w * .4, t + h * .17]]); } };
    const round = (x, y, h, c, light) => { g.fillStyle = '#5d4030'; g.fillRect(x - h * .04, y - h * .45, h * .08, h * .45); for (const [a, b, r] of [[-.2, .52, .2], [.2, .54, .2], [0, .74, .24], [0, .5, .2]]) poly(c, Array.from({ length: 9 }, (_, i) => [x + a * h + Math.cos(i * .698) * r * h, y - b * h + Math.sin(i * .698) * r * h])); poly(light, Array.from({ length: 7 }, (_, i) => [x - .07 * h + Math.cos(i * .898) * .13 * h, y - .8 * h + Math.sin(i * .898) * .11 * h])); };
    const cloud = (x, y, k) => [[0, 0, 30], [34, -12, 38], [74, 0, 28]].forEach(([a, b, r]) => disc('#ffffffd9', x + a * k, y + b * k, r * k)), far = [[60, 520, 210], [170, 505, 170], [300, 510, 190], [450, 505, 170], [590, 515, 210], [690, 510, 190]], near = [[110, 610, 300], [640, 620, 330]];
    const ground = (a, b) => [() => poly(a, [[0, 500], [240, 478], [480, 498], [720, 474], [720, 660], [0, 660]]), () => poly(b, [[0, 600], [260, 572], [520, 604], [720, 580], [720, 660], [0, 660]])];
    if (season === 'winter') {
      sky('#16244a', '#4f6da3'); g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) g.fillRect((i * 197) % 720, (i * 89) % 260, 3, 3); disc('#fdf3d0', 560, 130, 52); peaks('#5f7cae', '#dfe9f7');
      const [a, b] = ground('#c7d8ee', '#eef4fc'); far.forEach(t => pine(...t, '#27466a', '#e8f0fb')); a(); near.forEach(t => pine(...t, '#1b3450', '#e8f0fb')); b();
    } else if (season === 'spring') {
      sky('#8cc4e6', '#d9eef0', '#fdeee0'); disc('#fff7d8', 560, 130, 50); cloud(90, 120, 1.2); cloud(330, 80, .9); peaks('#a7c3cf', '#ffffff');
      const [a, b] = ground('#9fce7c', '#7fb95f'); far.forEach((t, i) => i % 2 ? pine(...t, '#6fa67a') : round(t[0], t[1], t[2] * 1.05, '#f0a9c1', '#fbd3df')); a(); near.forEach(t => round(...t, '#ee9bb7', '#fcd9e4')); b(); for (let i = 0; i < 46; i++) disc(['#fff', '#f7d14a', '#ef7f9d'][i % 3], (i * 167) % 720, 612 + (i * 29) % 44, 5);
    } else if (season === 'summer') {
      sky('#3f9bdc', '#8fd0f0', '#dff3f2'); disc('#fff3b0', 560, 130, 74); disc('#ffdf5a', 560, 130, 56); cloud(70, 150, 1.1); cloud(300, 90, 1.3); peaks('#7ba7a0');
      far.forEach(t => pine(...t, '#3f8a56')); g.fillStyle = '#3aa3c4'; g.fillRect(0, 486, 720, 120); g.fillStyle = '#a5e0ea'; for (let i = 0; i < 16; i++) g.fillRect((i * 149) % 660, 498 + (i * 23) % 84, 54, 4);
      near.forEach(t => pine(...t, '#2c6f46')); ground('', '#74bb4e')[1](); for (let i = 0; i < 26; i++) disc(i % 2 ? '#ffd23e' : '#fff', (i * 211) % 720, 616 + (i * 31) % 40, 6);
    } else {
      sky('#4c3f6e', '#d9724f', '#ffcf86'); disc('#fff0c0', 560, 300, 46); peaks('#8a5f7a');
      const [a, b] = ground('#c98f45', '#a86a33'); far.forEach((t, i) => i % 3 === 1 ? pine(...t, '#5a5f3c') : round(...t, ['#d9652b', '#b8402a', '#e69a35'][i % 3], '#f3bd57')); a(); round(...near[0], '#c84f28', '#ef9a45'); round(...near[1], '#e08a2e', '#f8ca62'); b(); for (let i = 0; i < 46; i++) disc(['#e8a13c', '#c84a2a', '#f0c65a'][i % 3], (i * 167) % 720, 610 + (i * 29) % 46, 6);
    }
  }

  // ---------- things in the room ----------
  const POT = (x, z, c, k = 1, y = 0) => [['cyl', c, x, y + .4 * k, z, .5 * k, .8 * k, .5 * k], ['cyl', c, x, y + .82 * k, z, .58 * k, .16 * k, .58 * k]];
  const tulip = (x, y, z, c, h = .8) => [['cyl', '#4f8f4c', x, y + h / 2, z, .035, h, .035], ['ball', c, x, y + h + .1, z, .13, .19, .13], ['pad', '#5fa257', x + .1, y + h * .4, z, .05, h * .7, .12, 0, 0, -.3]];
  const sunflower = (x, y, z, h = 1.6, k = 1) => [['cyl', '#4f8f4c', x, y + h / 2, z, .05, h, .05], ...ring(10, (i, a) => [['pad', i % 2 ? '#ffc72e' : '#f5b01e', x + Math.sin(a) * .36 * k, y + h + Math.cos(a) * .36 * k, z + .08, .17 * k, .4 * k, .06, 0, 0, -a]]), ['cyl', '#6b4020', x, y + h, z + .11, .25 * k, .12, .25 * k, Math.PI / 2], ...pair(s => [['pad', '#5fa257', x + s * .24, y + h * .5, z, .44, .2, .06, 0, 0, s * .5]])];
  const pumpkin = (x, y, z, r, c = '#e07b2a') => [...ring(7, (i, a) => [['ball', i % 2 ? c : '#cf6a20', x + Math.sin(a) * r * .5, y + r * .72, z + Math.cos(a) * r * .5, r * .56, r * .74, r * .56]]), ['cyl', '#5f7a3a', x, y + r * 1.55, z, r * .12, r * .4, r * .12, .2, 0, .2]];
  const BIN = [['cyl', '#b98a52', 0, .45, 0, 1, .9, .8], ['cyl', '#9c7040', 0, .9, 0, 1.06, .12, .86]];
  // a leafy tree in a tub: blobs of leaves, with fruit or blossom
  const tree = (leaves, dots, tub) => [['cyl', tub, 0, .6, 0, 1.1, 1.2, 1.1], ['cyl', tub, 0, 1.15, 0, 1.22, .2, 1.22], ['cyl', '#6b4a34', 0, 2.5, 0, .24, 3, .24], ...pair(s => [['cyl', '#6b4a34', s * .55, 3.9, 0, .13, 1.7, .13, 0, 0, s * -.7]]),
    ...[[0, 5.9, 0, 1.7], [-1.35, 4.9, .2, 1.25], [1.35, 5, -.1, 1.3], [.2, 4.8, 1, 1.2], [-.1, 4.9, -1, 1.2], [.7, 6.7, .2, 1.05], [-.8, 6.6, .2, 1.05]].map(([x, y, z, r], i) => ['ball', leaves[i % leaves.length], x, y, z, r]), ...Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, u = i / 22, r = 2.25 * Math.sin(.5 + u * 2.2); return ['ball', dots, Math.sin(a) * r, 4.3 + u * 3.3, Math.cos(a) * r * .85, .17]; })];
  const TREE = { spring: () => tree(['#f2a7c0', '#f7bfd1', '#eb93b1'], '#fff1f5', '#7fa9b0'), summer: () => tree(['#5f9e4e', '#6fae58', '#4f8c43'], '#ffd23e', '#2f8f96'), fall: () => tree(['#d9652b', '#e69a35', '#b8432a'], '#f3c04f', '#7d3d28') };
  // by the hearth, where the firewood basket stands
  const BASKET = {
    winter: () => [...BIN, ...[[-.45, 1, .1], [.05, 1.05, -.2], [.5, 1, .1], [-.2, 1.35, 0], [.3, 1.35, .05]].map(([x, y, z], i) => ['cyl', i % 2 ? '#7f4f30' : '#8f5c39', x, y, z, .22, 1.9, .22, Math.PI / 2, 0, .1 * i - .2])],
    spring: () => [...BIN, ...ring(9, (i, a) => tulip(Math.sin(a) * .6, .7, Math.cos(a) * .45, ['#e0566f', '#ffd15a', '#f7a8c0'][i % 3], .8 + i % 3 * .25)), ...tulip(0, .7, 0, '#e0566f', 1.4)],
    summer: () => [...BIN, ...[[-.45, 0], [.45, .1], [0, -.3]].flatMap(([x, z], i) => sunflower(x, .6, z, 1.5 + i * .35, .95)), ['ball', '#ffffff', 1.35, .55, .7, .55], ...[0, 2.1, 4.2].map((a, i) => ['ball', ['#e8453a', '#3f8fc4', '#ffc72e'][i], 1.35 + Math.sin(a) * .1, .57, .7 + Math.cos(a) * .1, .5])],
    fall: () => [...pumpkin(0, 0, 0, .85), ...pumpkin(1.15, 0, .5, .55, '#eda044'), ...pumpkin(-.95, 0, .6, .5, '#e8c78a'), ['box', '#d9b45e', -.2, .55, -1.1, 2.4, 1.1, .9], ['box', '#a97f34', -.8, .55, -1.1, .08, 1.12, .92], ['box', '#a97f34', .4, .55, -1.1, .08, 1.12, .92], ...pumpkin(-.2, 1.1, -1.1, .5)]
  };
  // on the window sill: x from -2.4 to 2.4, y = 0 is the sill
  const SILL = {
    winter: () => [-1.8, -1.45, 1.7].flatMap((x, i) => [['cyl', '#f4ead2', x, .28 + i % 2 * .1, 0, .13, .56 + i % 2 * .2, .13], ['cone', '#ffd25e', x, .68 + i % 2 * .2, 0, .06, .22, .06]]),
    spring: () => [['box', '#7fa9b0', 0, .17, 0, 4.2, .34, .5], ...Array.from({ length: 11 }, (_, i) => tulip(-1.9 + i * .38, .3, i % 2 * .12 - .06, ['#e0566f', '#ffd15a', '#f7a8c0'][i % 3], .4 + i % 2 * .15)).flat()],
    summer: () => [...[-1.7, 1.7].flatMap(x => [...POT(x, 0, '#c9714a', .5), ...sunflower(x, .35, 0, .75, .7)]), ...[-.4, 0, .4].map(x => ['ball', '#ffd23e', x, .17, 0, .19, .16, .16])],
    fall: () => [...pumpkin(-1.6, 0, 0, .34), ...pumpkin(-.9, 0, .05, .24, '#e8c78a'), ...pumpkin(1.5, 0, 0, .38, '#eda044'), ...[.5, .8].map(x => ['ball', '#b8332a', x, .17, 0, .17])]
  };
  // along the front of the mantel, 5 wide: greenery, blossom, paper flags or leaves
  const drape = x => -.34 * Math.abs(Math.sin((x + 2.5) / 5 * Math.PI * 3)) - .12;
  const swag = (cols, dots) => [...Array.from({ length: 34 }, (_, i) => { const x = -2.5 + i * 5 / 33; return ['rock', cols[i % cols.length], x, drape(x), i % 2 * .08, .2, .17, .13, i, 0, i]; }), ...Array.from({ length: 11 }, (_, i) => { const x = -2.35 + i * .47; return ['ball', dots[i % dots.length], x, drape(x) - .03, .17, .095]; })];
  const MANTEL = { winter: () => swag(['#3f7a4f', '#336642'], ['#d0393f', '#ffc247']), spring: () => swag(['#6fa65c', '#f2a7c0', '#7fb56a'], ['#fff4e0', '#ffd15a']), fall: () => swag(['#d9782d', '#b8432a', '#e6a23a'], ['#7d3d28', '#f0c65a']),
    summer: () => [['box', '#f3e7cd', 0, -.06, .06, 5.1, .05, .04], ...Array.from({ length: 10 }, (_, i) => ['roof', ['#e8453a', '#ffc72e', '#2f8f96', '#f3e7cd'][i % 4], -2.25 + i * .5, -.06, .08, .42, -.5, .03])] };
  // hung on the door, 2 wide
  const wreath = ([a, b, dot, bow]) => [...ring(14, (i, t) => [['rock', i % 2 ? a : b, Math.sin(t) * .78, Math.cos(t) * .78, 0, .27, .27, .16, 0, 0, i]]), ...[1, 4, 6, 9, 11, 13].map(i => ['ball', dot, Math.sin(i / 7 * Math.PI) * .78, Math.cos(i / 7 * Math.PI) * .78, .17, .11]), ...pair(s => [['roof', bow, 0, -.75, .17, .42, .5, .14, 0, 0, s * 1.57], ['box', bow, s * .14, -1.05, .14, .16, .55, .06, 0, 0, s * .3]]), ['ball', bow, 0, -.75, .22, .13]];
  // leaning on the wall behind you: skis, a kite, surfboards, or a rake and a broom
  const IRON = '#33302e', WOOD = '#a8783f', GEAR = {
    winter: () => pair(s => [['box', s < 0 ? '#c4382f' : '#d2453a', 0, 3.6, s * .08, .34, 6.2, .08, 0, 0, s * .24], ['box', '#f3e7cd', 0, 3.6, s * .08 + .02, .36, .5, .08, 0, 0, s * .24], ['box', '#d2453a', s * -.78, 6.78, s * .08 + .1, .34, .5, .08, .5, 0, s * .24], ['cyl', '#d5dade', 0, 3.3, .2 + s * .05, .045, 5, .045, 0, 0, s * .46], ['disc', IRON, s, 1.3, .2 + s * .05, .25, .05, .25, 0, 0, s * .46]]),
    spring: () => [...pair(s => [['roof', s < 0 ? '#e0708f' : '#ffd15a', 0, 4.6, 0, 2.6, s * 1.5, .08], ['box', '#7fa9b0', 0, 4.6 + s * .02, .06, 2.6, .07, .04]]), ['box', '#7fa9b0', 0, 4.6, .06, .07, 3, .04], ...Array.from({ length: 6 }, (_, i) => ['box', ['#e0708f', '#ffd15a', '#7fa9b0'][i % 3], Math.sin(i * 1.3) * .35, 2.85 - i * .42, .04, .46, .16, .04, 0, 0, i % 2 ? .5 : -.5]), ...Array.from({ length: 11 }, (_, i) => ['box', '#6b4a34', Math.sin(i * .62) * .33, 3.1 - i * .23, 0, .04, .27, .03, 0, 0, Math.cos(i * .62) * -.6])],
    summer: () => [[-.85, '#ee8a54', '#f8eac4', .08], [.85, '#2f8f96', '#ffd23e', -.08]].flatMap(([x, c, d, a]) => [['ball', c, x, 3.1, 0, .72, 3.05, .14, 0, 0, a], ['ball', d, x, 3.1, .05, .16, 2.95, .12, 0, 0, a], ...pair(s => [['ball', d, x + s * .36, 3.1, .045, .07, 2.4, .1, 0, 0, a]])]),
    fall: () => [['cyl', WOOD, 0, 3.2, 0, .08, 6, .08, 0, 0, .2], ['box', IRON, -.62, 6.15, 0, 1.7, .14, .12, 0, 0, .2], ...Array.from({ length: 8 }, (_, i) => ['box', IRON, -.62 - .76 + i * .215 + -.06, 6.36 - .152 + i * .044 + .04, 0, .06, .5, .06, 0, 0, .2]), ['cyl', WOOD, 0, 3.6, .2, .08, 5, .08, 0, 0, -.2], ['cone', '#d9b45e', -.62, .9, .2, .62, 1.7, .3, 0, 0, -.2], ['cyl', '#8a3b24', -.46, 1.55, .2, .24, .16, .2, 0, 0, -.2]]
  };
  // in the hearth when there is no fire
  const HEARTH = { summer: () => [...POT(0, 0, '#2f8f96', 1), ...[[-.4, .1, 1], [.4, .1, 1.1], [0, 0, 1.5]].flatMap(([x, z, h]) => sunflower(x, .7, z, h, 1))] };
  return { NAMES, LOOK, now, pick, paint, wreath, TREE, BASKET, SILL, MANTEL, GEAR, HEARTH };
})();
