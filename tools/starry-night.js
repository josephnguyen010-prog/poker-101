// The picture over the fireplace: Van Gogh's "The Starry Night" (1889), painted again with a few thousand short brush strokes.
// Places are parts of the picture: 0 to 1 from left to right, 0 to 1 from top to bottom.
function paintStarryNight(g, W, H) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, RATIO = H / W;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t))), hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const NAVY = hex('#16275c'), BLUE = hex('#2c56a0'), SKY = hex('#5c8fc6'), PALE = hex('#c3dbdc'), MINT = hex('#a9cba6'), GOLD = hex('#f6c62f'), LEMON = hex('#fdeb8c');
  // Each star: place, size, colour of its heart. The moon and the bright morning star are the big ones.
  const STARS = [[.9, .135, .078, '#f7a81c'], [.292, .475, .052, '#fffbe6'], [.035, .21, .034, '#f9b625'], [.115, .05, .03, '#f9c93a'], [.305, .07, .034, '#f9b625'], [.345, .235, .026, '#fbd75a'], [.455, .045, .027, '#f9c93a'], [.57, .1, .034, '#f9b625'], [.655, .235, .026, '#fbd75a'], [.735, .06, .031, '#f9b625'], [.045, .44, .027, '#f9c93a']];
  // The two great swirls: place, reach, how tightly they wind.
  const SWIRLS = [[.475, .335, .15, 1, 34], [.635, .435, .085, 1, 46]];
  // Which way the brush moves at a spot.
  const flow = (x, y) => {
    let u = 1, v = .55 * Math.sin(x * 7.5 + 1.1 + y * 3) * (1 - y * .7);
    for (const [cx, cy, r, turn] of SWIRLS) { const dx = x - cx, dy = (y - cy) * RATIO, d = Math.hypot(dx, dy) + 1e-4, w = 5 * Math.exp(-((d / r) ** 2)); u += w * (-dy / d * turn - dx / d * .28); v += w * (dx / d * turn - dy / d * .28); }
    for (const [cx, cy, r] of STARS) { const dx = x - cx, dy = (y - cy) * RATIO, d = Math.hypot(dx, dy) + 1e-4, w = 9 * Math.exp(-((d / (r * 1.5)) ** 2)); u += -dy / d * w; v += dx / d * w; }
    const n = Math.hypot(u, v); return [u / n, v / n];
  };
  const sky = (x, y) => {
    // long bands of light and dark that follow the wind
    const band = .5 + .5 * Math.sin(y * 34 + 3.2 * Math.sin(x * 7.5 + 1.1) - x * 6); let c = mix(mix(NAVY, BLUE, .35 + y * .5), SKY, band * .62 - .08);
    for (const [cx, cy, r, , wind] of SWIRLS) { const dx = x - cx, dy = (y - cy) * RATIO, d = Math.hypot(dx, dy), arm = .5 + .5 * Math.sin(Math.atan2(dy, dx) - d * wind * 1.6), near = Math.exp(-((d / r) ** 4)); c = mix(c, arm > .5 ? mix(SKY, PALE, (arm - .5) * 2) : mix(BLUE, SKY, arm * 1.4), near); }
    const mist = Math.exp(-(((y - (.605 - .1 * Math.sin(x * 3.1 + .2)) - .02) / .055) ** 2)); c = mix(c, rnd() < .3 ? MINT : PALE, mist * .75); // the pale light that rolls along the hills
    for (const [cx, cy, r] of STARS) { const d = Math.hypot(x - cx, (y - cy) * RATIO) / r; if (d < 2.2) c = d < .8 ? mix(GOLD, LEMON, rnd()) : mix(rnd() < .5 ? LEMON : MINT, c, (d - .8) / 1.4 + (Math.sin(d * 15) > 0 ? .12 : -.1)); }
    return c;
  };
  const stroke = (x, y, c, len, wide, dir = flow, shake = 26) => {
    const s = (rnd() - .5) * shake; g.strokeStyle = `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v + s)))).join()})`; g.lineWidth = wide * W; g.beginPath(); g.moveTo(x * W, y * H);
    for (let i = 0; i < 4; i++) { const [u, v] = dir(x, y); x += u * len / 4; y += v * len / 4 / RATIO; g.lineTo(x * W, y * H); } g.stroke();
  };
  const shape = (color, pts) => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x * W, y * H)); g.closePath(); g.fill(); };
  const inside = (path, n, paint) => { g.save(); g.clip(path); for (let i = 0; i < n; i++) paint(); g.restore(); };
  const outline = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x * W, y * H)); p.closePath(); return p; };
  g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = '#23468a'; g.fillRect(0, 0, W, H);

  for (let i = 0; i < 5200; i++) { const x = rnd() * 1.06 - .03, y = rnd() * .72; stroke(x, y, sky(x, y), .034, .0062); }
  for (const [cx, cy, r, heart] of STARS) { // rings of short strokes, then the heart
    for (let k = 0; k < r * 2600; k++) { const a = rnd() * 6.3, d = r * (.45 + rnd() * 1.5), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d / RATIO; if (y < .62) stroke(x, y, sky(x, y), .017, .005); }
    g.fillStyle = heart; g.beginPath(); g.ellipse(cx * W, cy * H, r * W * .42, r * W * .42, 0, 0, 7); g.fill();
  }
  { const [cx, cy, r] = STARS[0]; g.fillStyle = '#fbe27a'; g.beginPath(); g.arc((cx - .014) * W, (cy - .012) * H, r * W * .33, 0, 7); g.fill(); } // the bite out of the moon

  // the hills, higher on the right
  const ridge = (x, up) => .665 - up - .105 * x * x - .035 * Math.sin(x * 8.5 + .6) - .018 * Math.sin(x * 19);
  const hill = (up, dark, light, n) => { const pts = [[-.01, 1]]; for (let x = -.01; x <= 1.02; x += .02) pts.push([x, ridge(x, up)]); pts.push([1.02, 1]); shape(dark, pts); const a = hex(dark), b = hex(light); inside(outline(pts), n, () => { const x = rnd() * 1.04 - .02, y = ridge(x, up) + rnd() * .22; stroke(x, y, mix(a, b, rnd() * .9), .03, .0058, (p) => { const m = (ridge(p + .01, up) - ridge(p - .01, up)) / .02 * RATIO, q = Math.hypot(1, m); return [1 / q, m / q]; }); }); g.strokeStyle = '#14214a'; g.lineWidth = .004 * W; g.beginPath(); pts.slice(1, -1).forEach(([x, y]) => g.lineTo(x * W, y * H)); g.stroke(); };
  hill(.045, '#2a4d8f', '#7fa9d2', 620); hill(-.035, '#1f3b78', '#5b86bd', 520);

  // fields and round trees
  shape('#1c3f55', [[0, .82], [.25, .78], [.55, .8], [1, .74], [1, 1], [0, 1]]);
  for (let i = 0; i < 900; i++) { const x = rnd(), y = .8 + rnd() * .2 - x * .05; stroke(x, y, mix(hex('#16324a'), rnd() < .4 ? hex('#6f9a76') : hex('#33688a'), rnd()), .02, .0055, (p, q) => { const a = Math.sin(p * 40) * .8 + q * 4; return [Math.cos(a), Math.sin(a) * .7]; }); }
  for (let i = 0; i < 30; i++) { const x = .3 + rnd() * .7, y = .775 + rnd() * .06 - x * .035, r = .013 + rnd() * .014; for (let k = 0; k < 16; k++) { const a = rnd() * 6.3, d = r * rnd(); stroke(x + Math.cos(a) * d, y + Math.sin(a) * d / RATIO, mix(hex('#15323f'), hex('#5d8b72'), rnd() * .9), .011, .005, (p, q) => { const dx = p - x, dy = (q - y) * RATIO, n = Math.hypot(dx, dy) + 1e-4; return [-dy / n, dx / n]; }); } }

  // the village: walls, roofs, lit windows, and the church with its thin steeple
  const house = (x, y, w, h, wall, roof, lit = 1) => { shape(wall, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); shape(roof, [[x - w * .08, y], [x + w * .22, y - h * .75], [x + w * .82, y - h * .75], [x + w * 1.08, y]]); g.strokeStyle = '#101d3d'; g.lineWidth = .0024 * W; g.strokeRect(x * W, y * H, w * W, h * H); if (lit) shape('#fbd24a', [[x + w * .34, y + h * .3], [x + w * .62, y + h * .3], [x + w * .62, y + h * .72], [x + w * .34, y + h * .72]]); };
  [[.33, .845, .05, .035], [.395, .82, .044, .034], [.43, .875, .06, .042], [.6, .815, .05, .036], [.665, .85, .062, .044], [.745, .82, .05, .036], [.8, .865, .06, .044], [.875, .83, .05, .036], [.53, .885, .056, .042], [.3, .905, .058, .042], [.92, .885, .06, .044], [.71, .915, .06, .042]].forEach(([x, y, w, h], i) => house(x, y, w, h, ['#5f86ad', '#86a5b8', '#47699a'][i % 3], ['#2a3f6e', '#7d5a4a', '#33598a', '#4d6f63'][i % 4], i % 3 !== 1));
  house(.497, .8, .066, .062, '#6d93b4', '#24386a'); shape('#7ba0bd', [[.527, .8], [.527, .715], [.552, .715], [.552, .8]]); shape('#1d3160', [[.522, .717], [.5395, .555], [.557, .717]]); g.strokeStyle = '#101d3d'; g.lineWidth = .0026 * W; g.stroke(outline([[.522, .717], [.5395, .555], [.557, .717]])); shape('#fbd24a', [[.536, .74], [.544, .74], [.544, .768], [.536, .768]]);

  // the cypress: dark flames reaching right up into the sky
  const flame = (x, w, top, lean) => { const L = [], Q = []; for (let k = 0; k <= 26; k++) { const t = k / 26, y = 1.02 - t * (1.02 - top), half = w * (1 - t) ** .72 * (1 + .2 * Math.sin(t * 17 + x * 40)), m = x + lean * t + .008 * Math.sin(t * 13 + x * 9); L.push([m - half, y]); Q.unshift([m + half, y]); } return [...L, ...Q]; };
  for (const [x, w, top, lean] of [[.115, .055, .36, .0], [.235, .055, .5, -.012], [.175, .078, .035, .012]]) { const pts = flame(x, w, top, lean); shape('#14211f', pts); inside(outline(pts), 620, () => { const y = top + rnd() * (1 - top), px = x + (rnd() - .5) * w * 2.2; stroke(px, y, mix(hex('#0e1a1c'), [hex('#3f5a34'), hex('#6b5a30'), hex('#2c4d48')][Math.floor(rnd() * 3)], rnd() * .95), .032, .005, (p, q) => { const a = -Math.PI / 2 + .42 * Math.sin(q * 21 + p * 34); return [Math.cos(a), Math.sin(a)]; }, 14); }); }
}
