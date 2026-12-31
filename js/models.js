// Every 3D model. Flat, chunky faces throughout. Furniture is built from simple shapes; hands and animals come from sculpt.js.
// A part is [shape, colour, x, y, z, scaleX, scaleY, scaleZ, turnX, turnY, turnZ]. y = 0 is the table top.
const Models = (() => {
  if (typeof THREE === 'undefined') return null;
  const T = THREE;
  const S = {
    box: new T.BoxGeometry(1, 1, 1), ball: new T.IcosahedronGeometry(1, 1), round: new T.SphereGeometry(1, 9, 7), rock: new T.IcosahedronGeometry(1, 0), leaf: new T.SphereGeometry(1, 6, 4),
    cyl: new T.CylinderGeometry(1, 1, 1, 11), disc: new T.CylinderGeometry(1, 1, 1, 30), cone: new T.ConeGeometry(1, 1, 7), ring: new T.TorusGeometry(1, .05, 6, 30).rotateX(Math.PI / 2)
  };
  { // a triangular roof, one unit in each direction
    const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath();
    S.roof = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); S.roof.translate(0, 0, -.5);
  }
  { // side views of the pickup, pushed out to its width
    const out = (draw, w, hole) => { const s = new T.Shape(); draw(s); if (hole) { const h = new T.Path(); hole(h); s.holes.push(h); } const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -w / 2); return g; };
    const line = (s, p) => { p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); };
    S.truckbody = out(s => { s.moveTo(-2.6, .44); s.lineTo(-2.17, .44); s.absarc(-1.65, .44, .52, Math.PI, 0, true); s.lineTo(1.08, .44); s.absarc(1.6, .44, .52, Math.PI, 0, true); s.lineTo(2.56, .44); s.lineTo(2.6, .86); s.lineTo(2.46, 1.02); s.lineTo(1.2, 1.14); s.lineTo(-2.6, 1.14); s.closePath(); }, 1.9);
    S.cabglass = out(s => line(s, [[-.44, 1.1], [-.4, 1.84], [.58, 1.84], [1.16, 1.1]]), 1.6);
    S.cabside = out(s => line(s, [[-.52, 1.1], [-.46, 1.86], [.62, 1.86], [1.24, 1.1]]), .06, h => line(h, [[-.38, 1.2], [-.34, 1.76], [.55, 1.76], [.99, 1.2]]));
  }
  const paint = new T.MeshLambertMaterial({ vertexColors: true });
  // A block with chamfered edges, made to size so the chamfer stays even.
  function pad(w, h, d) {
    const g = new T.BoxGeometry(2, 2, 2, 3, 3, 3), p = g.attributes.position, H = [w / 2, h / 2, d / 2], r = Math.min(...H) * .5;
    for (let i = 0; i < p.count; i++) { const v = [0, 1, 2].map(k => p.array[i * 3 + k]), out = v.filter(c => Math.abs(c) > .9).length; p.setXYZ(i, ...v.map((c, k) => Math.sign(c) * (Math.abs(c) > .9 ? H[k] - (out - 1) * r * .4 : H[k] - r))); }
    return g;
  }
  function geo(parts) {
    const pos = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
    for (const [s, color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of parts) {
      const soft = s === 'pad', g = (soft ? pad(sx, sy, sz) : S[s] || s), f = g.index ? g.toNonIndexed() : g.clone();
      f.applyMatrix4(m.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), soft ? new T.Vector3(1, 1, 1) : new T.Vector3(sx, sy, sz)));
      c.set(color); for (const v of f.attributes.position.array) pos.push(v); for (let i = 0; i < f.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    }
    return Sculpt.flat(pos, col);
  }
  const mesh = (parts, shadow = true) => { const m = new T.Mesh(parts.isBufferGeometry ? parts : geo(parts), paint); m.castShadow = shadow; m.receiveShadow = true; return m; };

  const INK = '#241c1e', { ball, limb, skin, flip, join } = Sculpt, pair = f => [-1, 1].flatMap(f);
  // A dining chair. y = 0 is the top of the cushion; the deep seat sits on four legs that reach down to the floor.
  const seat = (cloth, dark, floor) => [['pad', cloth, 0, -.16, -.16, 1.75, .32, 2.08], ['box', '#6b4327', 0, -.38, -.2, 1.7, .16, 2.05], ['pad', cloth, 0, .98, -1.28, 1.5, 1.5, .26], ['box', '#7a4e2e', 0, 1.86, -1.3, 1.86, .22, .26], ['box', '#7a4e2e', 0, .08, -1.3, 1.7, .16, .2], ['box', dark, 0, .98, -1.43, 1.3, 1.3, .06],
    ...pair(s => [['box', '#7a4e2e', s * .84, .7, -1.3, .17, 2.4, .22], ...[.68, -1.1].map(z => ['box', '#6b4327', s * .74, (floor - .4) / 2, z, .19, -.4 - floor, .19]), ['box', '#6b4327', s * .74, floor * .72, -.21, .1, .12, 1.7]])];
  // An eye: a dark rim, a coloured block-ball, a pupil and one square glint.
  const eye = (s, x, y, z, r, iris, open = .62, out = .3) => { const a = Math.atan(s * out), p = (d, u = 0, v = 0) => [s * x + Math.sin(a) * d + Math.cos(a) * u, y + v, z + Math.cos(a) * d - Math.sin(a) * u];
    return [['round', iris, ...p(0), r, r, r * .8, 0, a, 0], ['round', INK, ...p(r * .5), r * open, r * open, r * .5, 0, a, 0], ['box', '#ffffff', ...p(r * .92, -r * .26, r * .3), r * .3, r * .3, r * .2, 0, a, 0]]; };
  // Bodies and heads: blobs become one faceted skin; lists are extra parts stuck on top.
  const legs = (fur, foot, x = .36) => pair(s => [limb(fur, [s * x * .9, -.62, .1], [s * x, -.66, .72], .27, .2, { k: .12 }), ball(foot, [s * x, -.58, .92], [.17, .25, .17], { k: .05 })]);
  // Ears stand up beside a small hat and fold down under a wide brim, so they never poke through.
  // Each piece: shape, colour, where it is when up [x, y, z, tilt], where it is when folded, and its size.
  const EAR = {
    bear: [['ball', '#80502f', [.735, .9, -.04, 0], [.62, .68, -.04, 0], [.22, .22, .14]], ['ball', '#c48a5e', [.745, .9, .06, 0], [.64, .68, .06, 0], [.125, .125, .08]]],
    fox: [['cone', '#e8792b', [.61, .98, -.05, .46], [.69, .61, -.05, 1.8], [.17, .62, .13]], ['cone', '#4d2d22', [.615, .99, .03, .46], [.7, .61, .03, 1.8], [.1, .42, .1]]],
    owl: [['cone', '#6d4934', [.7, 1.0, .02, .66], [.76, .73, .02, 1.8], [.15, .48, .13]]],
    hare: [['ball', '#b3a99f', [.635, 1.19, -.08, .44], [.7, .3, -.1, 2.6], [.13, .6, .09]], ['ball', '#eeaaa2', [.638, 1.19, -.01, .44], [.703, .3, -.03, 2.6], [.075, .48, .06]]]
  }, BRIMS = ['cowboy', 'top', 'boater'];
  const ears = (id, down) => pair(s => (EAR[id] || []).map(([shape, color, up, fold, size]) => { const [x, y, z, a] = down ? fold : up; return [shape, color, s * x, y, z, ...size, shape === 'ball' && a ? -.12 : 0, 0, -s * a]; }));
  // The tortoise's shell: a dome of six-sided plates with dark grooves between them, and a rim around the opening.
  function tortoiseShell() {
    const R = [.9, .82, .74], out = {}, put = (color, ref, ...ps) => { // a flat face, turned so it looks away from ref
      const [a, b, c] = ps, n = [0, 1, 2].map(i => { const j = (i + 1) % 3, k = (i + 2) % 3; return (b[j] - a[j]) * (c[k] - a[k]) - (b[k] - a[k]) * (c[j] - a[j]); });
      (out[color] ??= []).push(...(n.reduce((t, v, i) => t + v * (a[i] + b[i] + c[i] - 3 * ref[i]), 0) > 0 ? [a, b, c] : [a, c, b]).flat()); if (ps[3]) put(color, ref, a, c, ps[3]); };
    // (u, v) is a spot on the shell seen from behind, 1 at the rim; h lifts it off the dome
    const at = (u, v, h = 0) => { const r = Math.hypot(u, v), s = r ? Math.sin(r * 1.42) / r : 0; return [u * s * R[0] * (1 + h), v * s * R[1] * (1 + h), -Math.cos(r * 1.42) * R[2] * (1 + h)]; }, O = [0, 0, 0], N = 18;
    const round = (k, r, h) => at(Math.cos(k / N * Math.PI * 2) * r, Math.sin(k / N * Math.PI * 2) * r, h);
    for (let k = 0; k < N; k++) {
      for (let i = 0; i < 5; i++) put('#46351a', O, round(k, i / 5, 0), round(k + 1, i / 5, 0), round(k + 1, (i + 1) / 5, 0), ...(i ? [round(k, (i + 1) / 5, 0)] : []));
      const side = [[.9, 0], [.93, .07], [1.06, .13], [1.1, .06], [1.06, -.04]], mid = round(k + .5, 1, .04); // the rim
      side.slice(1).forEach(([r, h], i) => put(['#8f6d35', '#7d5e2c'][k % 2], mid, round(k, ...side[i]), round(k + 1, ...side[i]), round(k + 1, r, h), round(k, r, h)));
      put('#3a2c16', [0, 0, -1], [0, 0, -.02], round(k, 1.06, -.04), round(k + 1, 1.06, -.04)); // the dark inside
    }
    const seeds = [[0, 0], [0, .62], [0, -.62], [.56, .32], [-.56, .32], [.56, -.32], [-.56, -.32]];
    for (const [x, y] of seeds) {
      // a plate is everything nearer to its own middle than to any other
      let cell = Array.from({ length: 24 }, (_, i) => [Math.cos(i / 12 * Math.PI) * .9, Math.sin(i / 12 * Math.PI) * .9]);
      for (const [p, q] of seeds) { if (p === x && q === y) continue; const f = ([u, v]) => (u - (x + p) / 2) * (p - x) + (v - (y + q) / 2) * (q - y);
        cell = cell.flatMap((a, i) => { const b = cell[(i + 1) % cell.length], s = f(a), t = f(b), o = s <= 0 ? [a] : []; if (s < 0 !== t < 0 && s !== t) { const m = s / (s - t); o.push([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]); } return o; }); }
      cell = cell.filter((a, i) => { const b = cell[(i + 1) % cell.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > .02; });
      const cu = cell.reduce((t, a) => t + a[0], 0) / cell.length, cv = cell.reduce((t, a) => t + a[1], 0) / cell.length, step = (a, k, h) => at(cu + (a[0] - cu) * k, cv + (a[1] - cv) * k, h);
      cell.forEach((a, i) => { const b = cell[(i + 1) % cell.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (const [p, q] of [[a, m], [m, b]]) { put('#7d5c2a', O, step(p, .93, -.01), step(q, .93, -.01), step(q, .84, .065), step(p, .84, .065)); put('#a07c3e', O, step(p, .84, .065), step(q, .84, .065), step(q, .46, .085), step(p, .46, .085)); put('#c09a55', O, step(p, .46, .085), step(q, .46, .085), at(cu, cv, .095)); } });
    }
    return Object.entries(out).map(([color, ps]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); return [g, color, 0, .14, -.1, 1, 1, 1, -.2]; });
  }
  const ANIMAL = {
    bear: {
      body: () => [ball('#80502f', [0, -.12, -.02], [.88, .9, .76]), ball('#80502f', [0, .4, -.05], [.72, .5, .6], { k: .3 }), ball('#b98352', [0, -.05, .75], [.46, .62, .34], { paint: 1, k: .02 }), ...legs('#80502f', '#5f3a22', .42)],
      head: () => [ball('#80502f', [0, .6, 0], [.62, .55, .54]), ...pair(s => [ball('#80502f', [s * .34, .42, .1], [.34, .34, .38], { k: .2 }), ...eye(s, .24, .7, .5, .08, INK, .7)]), limb('#d3a06f', [0, .44, .42], [0, .4, .66], .29, .21, { k: .06 }), ['ball', INK, 0, .54, .84, .13, .09, .08]]
    },
    fox: {
      body: () => [ball('#e8792b', [0, -.18, -.02], [.6, .84, .54]), ball('#e8792b', [0, .36, 0], [.44, .5, .42], { k: .25 }), ball('#fff3e2', [0, .2, .42], [.3, .66, .3], { paint: 1, k: .02 }), limb('#e8792b', [.5, -.65, -.4], [1.06, -.3, -.5], .24, .32, { k: .12 }), limb('#fff3e2', [1.14, -.24, -.5], [1.34, .2, -.52], .27, .06, { k: .03 }), ...legs('#e8792b', '#4d2d22', .32)],
      head: () => [ball('#e8792b', [0, .58, 0], [.5, .43, .45]), ...pair(s => [ball('#fff3e2', [s * .3, .42, .13], [.25, .2, .28], { k: .05 }), ...eye(s, .21, .64, .4, .07, INK, .7)]), limb('#e8792b', [0, .56, .34], [0, .47, .7], .2, .1, { k: .1 }), limb('#fff3e2', [0, .39, .36], [0, .4, .66], .15, .07, { k: .02 }), ['ball', INK, 0, .5, .8, .08, .065, .06]]
    },
    owl: {
      body: () => [ball('#94694a', [0, -.12, -.02], [.7, .9, .6]), ball('#f0d9b2', [0, -.02, .42], [.46, .66, .34], { paint: 1, k: .02 }), ...pair(s => [['ball', '#f0a83a', s * .27, -.58, .66, .19, .11, .27]])],
      head: () => [ball('#94694a', [0, .62, 0], [.64, .53, .5]), ...pair(s => [ball('#f0d9b2', [s * .26, .63, .36], [.3, .31, .17], { k: .02 }), ['box', '#6d4934', s * .25, .93, .5, .42, .09, .12, 0, s * .3, s * .32], ...eye(s, .265, .62, .46, .13, '#ffc02e', .58, .14)]), ['cone', '#f2902c', 0, .47, .62, .1, .3, .1, Math.PI * .88]]
    },
    hare: {
      body: () => [ball('#b3a99f', [0, -.2, -.02], [.56, .8, .52]), ball('#b3a99f', [0, .32, 0], [.36, .45, .36], { k: .25 }), ball('#fbf5ee', [0, .02, .42], [.28, .6, .3], { paint: 1, k: .02 }), ...legs('#b3a99f', '#fbf5ee', .3)],
      head: () => [ball('#b3a99f', [0, .54, 0], [.42, .43, .46]), ...pair(s => [['ball', '#fbf5ee', s * .12, .39, .42, .16, .14, .15], ...eye(s, .27, .59, .33, .09, INK, .7, .7)]), ['ball', '#e0787a', 0, .48, .55, .07, .055, .05], ['box', '#ffffff', 0, .3, .55, .11, .1, .04]]
    },
    tortoise: {
      body: () => [ball('#e2cb84', [0, -.06, .12], [.64, .78, .46]), ball('#83a550', [0, .58, .02], [.6, .3, .3], { k: .14 }), ...legs('#83a550', '#6f8f43', .42), ...tortoiseShell()],
      head: () => [limb('#83a550', [0, .1, .08], [0, .75, .14], .25, .22), ball('#8fb35a', [0, .94, .16], [.4, .34, .43], { k: .1 }), ball('#a3c56c', [0, .82, .42], [.29, .19, .25], { k: .05 }), ...pair(s => eye(s, .26, .99, .43, .08, INK, .7, .55))]
    }
  };
  // Arms: fur colour, paw colour, thickness, and where the shoulder is.
  const ARM = { bear: ['#80502f', '#5f3a22', .235, .72, .3], fox: ['#e8792b', '#4d2d22', .16, .46, .3], owl: ['#7d5a41', '#6d4934', .16, .64, .36], hare: ['#b3a99f', '#fbf5ee', .15, .42, .22], tortoise: ['#83a550', '#6f8f43', .19, .6, .48, .14], dog: ['#f6f2ea', '#c98d54', .165, .47, .4, .02] };
  const UP = new T.Vector3(0, 1, 0), way = new T.Vector3(), built = {}, once = (k, f) => built[k] ??= f();
  const both = (list, cell) => { const extra = list.filter(Array.isArray), body = skin(list.filter(p => !Array.isArray(p)), cell); return extra.length ? join(body, geo(extra)) : body; };
  // Upper arm and forearm are the same length for everyone; the elbow bends to fit.
  const UPPER = .6, FORE = .64;
  // A paw closes over the edge of a card: a flat palm behind it, three chunky toes in front and a thumb.
  function paw(id, s) {
    const [fur, tip, r] = ARM[id], i = -s, R = r * 1.12;
    // the bear's are short and chubby: a round mitt with three stubs and a stub of a thumb
    if (id === 'bear') return geo([['ball', fur, s * .1, 0, -.13, .23, .235, .19], ['ball', tip, s * .06, 0, -.01, .21, .265, .15], ...[-1, 0, 1].map(n => ['ball', '#6d452b', i * (n ? .1 : .13), n * .17, .1, .125, .098, .1]), ['ball', tip, i * .08, .15, -.13, .14, .1, .1]]);
    return geo([['ball', fur, s * R * .3, -R * .06, -R * .42, R * .86, R * .92, R * .8], ['ball', tip, s * R * .16, -R * .02, -R * .02, R * .84, R * .98, R * .62],
      ...[-1, 0, 1].map(n => ['pad', tip, i * R * .66, n * R * .62 + R * .04, R * .44, R * (n ? 1.15 : 1.35), R * .56, R * .56, 0, i * .12, i * n * .14]), ['pad', tip, i * R * .5, R * .5, -R * .42, R * 1.05, R * .5, R * .42, 0, 0, i * .35]]);
  }
  // The owl's wing has no elbow: a ridge from the shoulder (y = 0) to the wrist (y = 1) with three layers of feathers hanging straight down from it (z).
  // They are long by the body and short by the cards, so they stay clear of the table.
  const plate = (pts, depth) => { const h = new T.Shape(); pts.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); h.closePath(); return new T.ExtrudeGeometry(h, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2); };
  const QUILL = plate([[0, -.42], [.5, -.5], [.82, -.38], [1, 0], [.82, .38], [.5, .5], [0, .42]], 1), VANE = QUILL.clone().rotateY(-Math.PI / 2);
  const drop = y => .72 - .56 * Math.min(1, Math.max(0, (y - .12) / .8));
  const hang = (n, cols, top, step, part, wide, thick, z = 0) => Array.from({ length: n }, (_, k) => { const y = top - k * step; return [VANE, cols[k % 2], 0, y, z, thick + (k % 2) * .02, wide, drop(y) * part, .06, 0, 0]; });
  // The last row starts above the ridge and wraps over it, so no bare arm shows, and runs on past the wrist.
  const wingBlade = () => geo([...hang(7, ['#453023', '#5d4231'], .97, .155, 1, .19, .05), ...hang(7, ['#7d573e', '#8d6549'], 1, .16, .68, .2, .1), ...hang(6, ['#a67c55', '#97704c'], 1.02, .18, .44, .22, .15), ...hang(7, ['#b48a62', '#a67c55'], 1.06, .165, .24, .21, .19, -.08).map((f, k) => { f[7] = Math.max(.23, f[7] + .1); f[5] = k ? f[5] : .13; f[4] += [0, 0, 0, 0, 0, .02, .07][k]; return f; }), ['round', '#a67c55', 0, .47, -.03, .08, .56, .085]]);
  // The tip drapes over the edge of the cards: long feathers hanging down in front, short ones over their roots, one behind.
  const wingTip = s => geo([...[['#453023', .02, .05, .36, .16, -1.25, .06], ['#5d4231', .06, .07, .42, .16, -.85, .06], ['#7d573e', .11, .09, .4, .16, -.42, .06], ['#97704c', .05, .115, .24, .17, -1.05, .11], ['#a67c55', .11, .13, .24, .17, -.6, .11], ['#7d573e', .06, -.11, .3, .15, -.5, .06]].map(([color, y, z, len, wide, a, x]) => [QUILL, color, s * x, y, z, len, wide, .05, 0, 0, s < 0 ? a : Math.PI - a])]);

  // ---------- your own hands: you are the robot at the table ----------
  // The left hand at the edge of a card: x runs into the card, y up along its edge, z towards you. The thumb lies in front, the fingers wrap behind.
  const SHELL = '#e8edf0', STEEL = '#c3ced5', RUBBER = '#38424c', ACCENT = '#f0873a', LIGHT = '#6fe3f0', GRIP = 1.3, WRIST = [-.4, -1.02, .62], v3 = p => new T.Vector3(...p);
  // One straight piece of a finger: a six-sided block from a to b, thinner at the far end.
  function bone(color, a, b, r1, r2, flat = 1) {
    const g = new T.CylinderGeometry(r2, r1, 1, 6).toNonIndexed(), A = v3(a), d = v3(b).sub(A), len = d.length(), c = new T.Color(color); g.scale(1, len, flat); g.translate(0, len / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate(...a);
    return Sculpt.flat([...g.attributes.position.array], Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b]).flat());
  }
  function hand(s) {
    const f = -s, p = (x, y, z) => [f * x, y, z], o = [], knob = (c, at, r) => ['ball', c, ...at, r];
    // the wrist joint, then the palm: a rounded steel block
    o.push(geo([knob(RUBBER, p(-.4, -.6, .45), .27)]), bone(SHELL, p(-.41, -.52, .36), p(-.42, -.24, .14), .27, .33), bone(SHELL, p(-.42, -.24, .14), p(-.42, .38, -.08), .33, .24), bone(STEEL, p(-.36, -.5, .42), p(-.29, -.26, .39), .18, .19));
    [[.40, .13, .5, 1], [.145, .132, .54, 1.04], [-.11, .124, .5, 1], [-.34, .106, .4, .86]].forEach(([y, r, x, l], n) => {
      const A = p(-.42, y - .05, -.1), B = p(-.36 + n * .012, y + .02, -.46 * l), C = p(-.02, y + .06, -.42 * l), D = p(x * .6, y + .07, -.16);
      o.push(bone(SHELL, A, B, r * 1.1, r), bone(SHELL, B, C, r, r * .92), bone(STEEL, C, D, r * .92, r * .76), geo([knob(RUBBER, B, r * 1.12), knob(RUBBER, A, r * 1.2), knob(RUBBER, C, r)]));
    });
    const a = p(-.3, -.34, .41), b = p(-.17, .08, .37), c = p(.03, .36, .21), e = p(.16, .55, .135);
    o.push(bone(SHELL, a, b, .19, .15), bone(SHELL, b, c, .15, .135), bone(STEEL, c, e, .135, .11), geo([knob(RUBBER, a, .2), knob(RUBBER, b, .16), knob(RUBBER, c, .145), knob(STEEL, e, .112)]));
    // a little round light on the back of the hand
    const z = v3([f * -.25, .5, .8]).normalize(), at = v3(p(-.43, -.1, .1)).addScaledVector(z, .27), t = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, z));
    o.push(geo([['disc', RUBBER, at.x, at.y, at.z, .15, .07, .15, t.x, t.y, t.z], ['disc', LIGHT, at.x + z.x * .03, at.y + z.y * .03, at.z + z.z * .03, .1, .07, .1, t.x, t.y, t.z]])); return join(...o);
  }
  // A robot arm: an orange band, white panels with dark seams, a ball joint at the elbow, then the upper arm, which goes back past you.
  const FOREARM = 1.45;
  function sleeve(s) {
    const tube = rings => rings.map(([y0, y1, r0, r1, color]) => { const g = new T.CylinderGeometry(r1, r0, y1 - y0, 10, 1, false).toNonIndexed(), c = new T.Color(color); g.translate(0, (y0 + y1) / 2, 0); return Sculpt.flat([...g.attributes.position.array], Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b]).flat()); });
    const low = mesh(join(...tube([[-.1, .2, .26, .28, RUBBER], [.12, .3, .4, .44, ACCENT], [.3, .72, .46, .56, SHELL], [.72, .78, .53, .53, RUBBER], [.78, 1.2, .58, .54, SHELL], [1.2, FOREARM, .4, .4, RUBBER]]), geo([['ball', STEEL, 0, FOREARM, 0, .56], ...pair(k => [['disc', ACCENT, k * .5, FOREARM, 0, .27, .16, .27, 0, 0, Math.PI / 2]])])));
    low.add(mesh(join(...tube([[.2, .55, .4, .4, RUBBER], [.5, 1.3, .56, .7, SHELL], [1.3, 1.38, .66, .66, RUBBER], [1.38, 1.62, .71, .73, ACCENT], [1.62, 2.6, .73, .8, SHELL], [2.6, 2.68, .76, .76, RUBBER], [2.68, 4, .8, .86, SHELL]])))); low.children[0].position.y = FOREARM; return low;
  }

  function arms(id) {
    if (id === 'you') return [-1, 1].map(s => ({ s, hand: mesh(s < 0 ? once('mine', () => hand(s)) : flip(built.mine)), arm: sleeve(s) }));
    const [fur, , r, x, y, z = .15] = ARM[id], own = id === 'owl', bone = (len, a, b) => skin([limb(fur, [0, 0, 0], [0, len, 0], r * a, r * b)], .13);
    return [-1, 1].map(s => {
      const rest = own ? [s * .5, .34, .84] : [s * .42, .03 + r * (id === 'bear' ? 1.12 : 1.1), id === 'bear' ? .84 : 1.04], arm = mesh(once(id + 'upper', () => own ? wingBlade() : bone(UPPER, 1.28, 1.04))), low = own ? null : mesh(once(id + 'lower', () => bone(FORE, 1.08, .9))), hand = mesh(once(id + 'hand' + s, () => own ? wingTip(s) : paw(id, s)));
      arm.position.set(s * x, y, z);
      return { s, arm, low, hand, over: r * 1.2 + (id === 'dog' ? -.28 : .02), wrist: own ? new T.Vector3(s * .1, 0, -.08) : new T.Vector3(s * r * .34, -r * .06, -r * .45), pole: new T.Vector3(s * (own ? .3 : .6), -.8, -.1).normalize(), rest: new T.Vector3(...rest), at: new T.Vector3(...rest), to: new T.Vector3(...rest) };
    });
  }
  // Bend an arm so it runs from its shoulder, round an elbow that hangs down and out, to wherever the hand is.
  const wrist = new T.Vector3(), elbow = new T.Vector3(), droop = new T.Vector3(), frame = new T.Matrix4(), side = new T.Vector3();
  function lay(m, from, to, pole, len) {
    way.subVectors(to, from); m.position.copy(from); m.scale.y = way.length() / len; way.normalize();
    droop.copy(pole).addScaledVector(way, -pole.dot(way)).normalize(); side.crossVectors(way, droop); m.quaternion.setFromRotationMatrix(frame.makeBasis(side, way, droop));
  }
  function reach(a) {
    a.hand.position.copy(a.at); wrist.addVectors(a.at, a.wrist); const from = a.arm.position; if (!a.low) return lay(a.arm, from, wrist, a.pole, 1); way.subVectors(wrist, from);
    const d = way.length(), k = Math.max(1, d / (UPPER + FORE - .03)), u = UPPER * k, f = FORE * k, x = (u * u - f * f + d * d) / (2 * d); way.normalize();
    droop.copy(a.pole).addScaledVector(way, -a.pole.dot(way)).normalize(); const bend = Math.sqrt(Math.max(0, u * u - x * x)); elbow.copy(from).addScaledVector(way, x);
    // The table top is at y = 0 (lower for the dealer, who stands): an elbow that would go through it swings out to the side until the whole arm lies above it.
    const flat = Math.hypot(way.x, way.z), most = (a.over - elbow.y) / (bend * flat || 1); if (droop.y / (flat || 1) < most) { const c = Math.min(1, most), out = Math.sqrt(1 - c * c) * a.s; droop.set(-way.x * way.y * c + way.z * out, flat * flat * c, -way.z * way.y * c - way.x * out).divideScalar(flat); }
    elbow.addScaledVector(droop, bend);
    lay(a.arm, from, elbow, a.pole, UPPER); lay(a.low, elbow, wrist, a.pole, FORE);
  }
  // Your hand sits on the edge of a card at `at`, tilted like the card; the sleeve runs from the wrist.
  function hold(h, at, tilt, size = 1) {
    h.hand.position.copy(at); h.hand.rotation.x = tilt; h.hand.scale.setScalar(GRIP * size); h.arm.scale.setScalar(GRIP * size); h.hand.updateMatrix();
    h.arm.position.set(-h.s * WRIST[0], WRIST[1] + .46, WRIST[2] - .17).applyMatrix4(h.hand.matrix); way.set(h.s * .78, -.22, .58).normalize(); h.arm.quaternion.setFromUnitVectors(UP, way); // out to the side, elbow on the edge of the table
    way.set(h.s * -.02, -.34, 1).normalize(); const up = h.arm.children[0]; up.quaternion.setFromUnitVectors(UP, way).premultiply(h.arm.quaternion.clone().invert());
  }
  // ---------- hats and shades ----------
  // A hat is one unit wide at the head (radius 1), sits at y = 0 and faces +z. `tall` is how far it reaches up.
  const spin = (pts, n = 11) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
  const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + f(p.getX(i), p.getZ(i))); return g; };
  const brim = (r, t = .1) => spin([[.8, 0], [(r + 1) / 2, 0], [r, 0], [r, t], [(r + 1) / 2, t], [.8, t]], 16);
  const crown = (...pts) => spin([...pts, [0, pts[pts.length - 1][1]]]);
  // The peak of a cap: starts just inside the band, curves down at the sides.
  const bill = color => {
    const N = 8, A = 1.25, o = [], at = (k, t, low) => { const a = (k / N * 2 - 1) * A, r = .98 + t * .92 * Math.cos((k / N * 2 - 1) * 1.45) ** .7, x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, .2 - .13 * x * x - .1 * t - low * .09, z]; };
    const quad = (a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let k = 0; k < N; k++) { const l = k + 1; for (const [t, u] of [[0, .5], [.5, 1]]) { quad(at(k, t, 0), at(k, u, 0), at(l, u, 0), at(l, t, 0)); quad(at(l, t, 1), at(l, u, 1), at(k, u, 1), at(k, t, 1)); } quad(at(k, 1, 1), at(l, 1, 1), at(l, 1, 0), at(k, 1, 0)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o, 3)); g.computeVertexNormals(); return [g, color];
  };
  const HATS = {
    cowboy: { tall: 1.25, parts: () => [[bend(brim(1.82), (x, z) => .19 * x * x - .05 * z * z), '#9a6a3c'], [bend(crown([1, 0], [1.02, .3], [.86, 1.05], [.62, 1.22]), (x, z) => x * x < .1 ? -.12 : 0), '#a97643', 0, .05, 0, 1, 1, 1.08], ['cyl', '#4e2d1a', 0, .22, 0, 1.06, .2, 1.13], ['box', '#e8b93c', 0, .22, 1.12, .28, .2, .08]] },
    top: { tall: 1.75, parts: () => [[brim(1.5, .1), '#2b2730'], [crown([.95, 0], [.93, .6], [1.06, 1.7]), '#35303b'], ['cyl', '#a5332f', 0, .3, 0, .985, .34, .985]] },
    beanie: { tall: 1.6, parts: () => [[crown([1.02, 0], [1.02, .4], [.84, .82], [.5, 1.08]), '#c9503f'], [spin([[1, -.12], [1.14, -.08], [1.16, .3], [1, .34]]), '#f0e4ca'], ['rock', '#f0e4ca', 0, 1.28, 0, .34]] },
    cap: { tall: 1, parts: () => [[crown([1.03, 0], [1, .42], [.76, .78], [.36, .94]), '#2f6f9f'], bill('#e8453a'), ['cyl', '#e8453a', 0, .96, 0, .12, .1, .12], ['ball', '#ffffff', 0, .46, .93, .27, .27, .12, -.3, 0, 0]] },
    visor: { tall: .55, parts: () => [[spin([[.98, 0], [1.08, 0], [1.05, .42], [.95, .42], [.98, 0]]), '#1f1c22'], bill('#36a852')] },
    boater: { tall: .8, parts: () => [[brim(1.58, .12), '#ead08f'], [crown([1, 0], [.98, .72]), '#f0dba2'], ['cyl', '#27466a', 0, .28, 0, 1.02, .3, 1.02], ['box', '#27466a', 1, .3, .2, .1, .4, .5]] },
    party: { tall: 2.05, parts: () => [[crown([1.02, 0], [.98, .22], [.03, 1.75]), '#7b4a9a'], [spin([[1.03, -.02], [1, .24], [.82, .56], [.86, .6], [1.04, .26], [1.08, -.02]]), '#ffc247'], [spin([[.56, .88], [.4, 1.18], [.43, 1.21], [.62, .88]]), '#ffc247'], ['rock', '#ffc247', 0, 1.78, 0, .25]] },
    crown: { tall: 1.15, parts: () => [[spin([[.96, 0], [1.08, 0], [1.08, .5], [.96, .5], [.96, 0]], 10), '#e8b93c'], ...[0, 1, 2, 3, 4].flatMap(i => { const a = i * Math.PI * .4, x = Math.sin(a), z = Math.cos(a); return [['cone', '#e8b93c', x, .74, z, .3, .6, .12, 0, a, 0], ['ball', '#f3d36b', x, 1.05, z, .1], ['rock', ['#d0393f', '#2f7fbf'][i % 2], x * 1.08, .25, z * 1.08, .13]]; })] }
  };
  // Shades: the outline of one lens (right side, one unit = its half width), then frame and glass colours.
  const outline = pts => { const f = k => { const h = new T.Shape(); pts.forEach(([x, y], i) => i ? h.lineTo(x * k, y * k) : h.moveTo(x * k, y * k)); h.closePath(); const g = new T.ExtrudeGeometry(h, { depth: 1, bevelEnabled: false }); return g.translate(0, 0, -.5); }; return [f(1), f(.8)]; };
  const circle = (n, r = 1) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
  const SHADES = {
    square: { line: [[-.9, .72], [1.08, .8], [1, -.2], [.72, -.72], [-.6, -.72], [-.88, -.3]], frame: '#1d1a20', glass: '#3a3743' },
    pilot: { line: [[-.8, .68], [.95, .74], [1.05, .3], [.8, -.55], [.3, -.95], [-.3, -.85], [-.8, -.2]], frame: '#d9a62e', glass: '#4a3a2a' },
    round: { line: circle(10, .92), frame: '#2a2024', glass: '#2f6f9f' },
    heart: { line: [[0, .52], [.4, .9], [.85, .82], [1.05, .4], [.85, -.1], [0, -.98], [-.85, -.1], [-1.05, .4], [-.85, .82], [-.4, .9]], frame: '#d0393f', glass: '#6b1f33' },
    cat: { line: [[-.9, .4], [.6, .62], [1.35, 1.02], [1.12, 0], [.6, -.62], [-.5, -.62], [-.92, -.1]], frame: '#f0e4ca', glass: '#2c5a4a' }
  };
  // How each head is built, so things can be made to measure. skull: middle height and depth, then half its width, height and depth.
  // line: how high the hat sits; lean: how much it tips back. eyes: how far apart, height, how far forward, lens size, how much they wrap, and where the ears are.
  const WEAR = {
    bear: { skull: [.6, 0, .62, .55, .54], line: .95, lean: .16, eyes: [.225, .74, .635, .205, .22, .6] }, fox: { skull: [.58, 0, .5, .43, .45], line: .87, lean: .16, eyes: [.205, .7, .545, .18, .24, .48] },
    owl: { skull: [.62, 0, .64, .53, .5], line: .97, lean: .2, eyes: [.265, .68, .66, .24, .16, .62] }, hare: { skull: [.54, 0, .42, .43, .46], line: .84, lean: .16, eyes: [.215, .64, .5, .19, .4, .42] },
    tortoise: { skull: [.94, .16, .4, .34, .43], line: 1.17, lean: .2, eyes: [.225, 1.03, .62, .175, .34, .42] }
  };
  // Cut the head along the hat line: gives the middle of the cut and how wide and deep the head is there.
  function fit(id) {
    const { skull: [cy, cz, rx, ry, rz], line, lean } = WEAR[id], a = lean * lean / (ry * ry) + 1 / (rz * rz), d = line + lean * cz - cy, b = 2 * lean * d / (ry * ry), c = d * d / (ry * ry) - 1, root = Math.sqrt(b * b - 4 * a * c), z = -b / (2 * a), y = line + lean * (cz + z);
    return { y, z: cz + z, wide: rx * Math.sqrt(1 - ((y - cy) / ry) ** 2 - (z / rz) ** 2) * 1.05, deep: root / (2 * a) * Math.hypot(1, lean) * 1.05, tilt: -Math.atan(lean) };
  }
  function wear(id, hat, shades) {
    const F = fit(id), size = (F.wide + F.deep) / 2, [ex, ey, ez, w, wrap, side] = WEAR[id].eyes, { line, frame, glass } = SHADES[shades], [rim, lens] = outline(line), o = [];
    const top = geo(HATS[hat].parts()), P = top.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < -1.15) P.setZ(i, -1.15 + (P.getZ(i) + 1.15) * .28); // short at the back, clear of the chair
    top.scale(F.wide, size, F.deep); top.rotateX(F.tilt); top.translate(0, F.y, F.z);
    for (const s of [-1, 1]) {
      // the left lens is the right one mirrored; mirrored faces are turned the right way round again
      const put = (g, color, depth, fwd) => { const m = geo([[g, color, 0, 0, fwd, w, w, depth]]), f = s < 0 ? flip(m) : m; f.rotateY(s * wrap); f.translate(s * ex, ey, ez); o.push(f); };
      put(rim, frame, .06, 0); put(lens, glass, .06, .012);
      const glint = geo([['box', '#dfe8ee', -w * .28, w * .18, .046, w * .13, w * .62, .008, 0, 0, -.6]]); glint.rotateY(s * wrap); glint.translate(s * ex, ey, ez); o.push(glint);
      const x1 = ex + w * Math.cos(wrap), z1 = ez - w * Math.sin(wrap), z2 = WEAR[id].skull[1] + .02, len = Math.hypot(side - x1, z1 - z2); o.push(geo([['box', frame, s * (x1 + side) / 2, ey + w * .4, (z1 + z2) / 2, .05, .06, len, 0, -s * Math.atan2(side - x1, z1 - z2), 0]]));
    }
    o.push(geo([['box', frame, 0, ey + w * .3, ez + (ex - w) * .2 + .02, Math.max(.08, 2 * (ex - w * .8)), .055, .06]]));
    const m = mesh(join(top, ...o)); m.userData.top = F.y + size * HATS[hat].tall; return m;
  }
  // A cigar, lit end forward. MOUTH says where each animal bites it: out from the middle, up, forward.
  const MOUTH = { bear: [.14, .345, .75], fox: [.085, .37, .64], owl: [.06, .43, .58], hare: [.08, .37, .53], tortoise: [.13, .78, .6] };
  function cigar(id, side) {
    const roll = (color, z, len, r, r2 = r) => [new T.CylinderGeometry(r2, r, len, 8).rotateX(Math.PI / 2).translate(0, 0, z + len / 2), color];
    const m = mesh(once('cigar', () => geo([roll('#5a3219', -.03, .12, .045, .062), roll('#6e4124', .09, .36, .064), roll('#e0a92f', .12, .1, .069), roll('#b8322a', .135, .07, .074), roll('#ff7426', .45, .025, .062), roll('#bdb6ae', .475, .045, .058, .046)])));
    const [x, y, z] = MOUTH[id]; m.position.set(x * side, y, z); m.rotation.set(-.16, side * .55, 0, 'YXZ'); return m;
  }
  function animal(id, hat) {
    const g = new T.Group(), a = ANIMAL[id], body = mesh(once(id + 'body', () => both(a.body(), .2))), down = BRIMS.includes(hat), head = mesh(once(id + 'head' + down, () => both([...a.head(), ...ears(id, down)], .15))), hands = arms(id);
    head.position.set(0, .5, { tortoise: -.17, owl: -.14 }[id] || 0); g.add(body, head); for (const h of hands) { g.add(h.arm, h.hand); if (h.low) g.add(h.low); reach(h); } g.userData = { body, head, hands }; return g;
  }

  // ---------- the dealer: a beagle in a white shirt, black waistcoat and bow tie, standing up ----------
  function croupier() {
    const DARK = '#24242c', SATIN = '#454553', SHIRT = '#fbf8f1', DEEP = .8;
    const OUT = [[-1.02, .47], [-.7, .52], [-.3, .57], [.05, .575], [.3, .53], [.48, .42], [.6, .29], [.68, .22]]; // the outline of the body: height, half width
    const at = y => { let i = 1; while (i < OUT.length - 1 && OUT[i][0] < y) i++; const [a, p] = OUT[i - 1], [b, q] = OUT[i]; return p + (q - p) * Math.max(0, Math.min(1, (y - a) / (b - a))); };
    const front = (x, y, up) => [x, y, DEEP * Math.sqrt(Math.max(0, at(y) ** 2 - x * x)) + up];
    // cloth lying on the chest: for each height, from one side to the other
    const cloth = (color, rows, up, n = 4) => { const o = [], p = ([y, a, b], k) => front(a + (b - a) * k / n, y, up); rows.slice(1).forEach((r, i) => { for (let k = 0; k < n; k++) o.push(...p(rows[i], k), ...p(rows[i], k + 1), ...p(r, k + 1), ...p(rows[i], k), ...p(r, k + 1), ...p(r, k)); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o, 3)); return [g, color]; };
    const V = [-.12, .05, .18, .3, .39, .48, .54, .6, .66], w = y => .015 + (y + .12) * .37, edge = s => V.slice(0, 7).map(y => s > 0 ? [y, w(y) - .01, w(y) + .1] : [y, -w(y) - .1, -w(y) + .01]);
    const [bx, by, bz] = front(-.27, .2, .05), body = mesh(once('dealer', () => geo([
      [new T.LatheGeometry(OUT.map(([y, r]) => new T.Vector2(r, y)), 16).scale(1, 1, DEEP), DARK], cloth(SHIRT, V.map(y => [y, -w(y), w(y)]), .025), cloth(SATIN, edge(1), .045, 1), cloth(SATIN, edge(-1), .045, 1),
      ...[-.2, -.42, -.64].map(y => ['ball', '#e0b04a', ...front(0, y, .02), .04, .04, .03]), ['box', '#e0b04a', bx, by, bz, .2, .09, .03, 0, -.45, 0],
      ...pair(s => [['ball', SHIRT, s * .37, .42, .01, .2, .19, .2], ['pad', SHIRT, s * .11, .63, .25, .17, .13, .05, -.35, s * .35, s * .32], ['pad', '#a3242c', s * .115, .53, .4, .19, .17, .08, 0, s * .2, s * .16], ['pad', '#1b1b21', s * .23, -1.63, 0, .4, 1.42, .46], ['pad', '#121216', s * .23, -2.26, .1, .36, .16, .66]]), ['pad', '#7f1a21', 0, .53, .425, .09, .11, .09]
    ])));
    const TAN = '#cf9358', CREAM = '#fff6e8', EARS = '#7a4a2b', head = mesh(once('dealerHead', () => both([
      limb(TAN, [0, .1, -.02], [0, .42, 0], .22, .26), ball(TAN, [0, .64, -.02], [.47, .43, .43]), ...pair(s => ball(TAN, [s * .2, .5, .2], [.22, .2, .22], { k: .1 })),
      ball(CREAM, [0, .47, .42], [.27, .2, .25], { k: .07 }), ball(CREAM, [0, .33, .34], [.18, .1, .2], { k: .05 }), limb(CREAM, [0, .62, .42], [0, 1.08, .1], .1, .07, { paint: 1, k: .01 }),
      // long soft ears hanging down beside the cheeks
      ...pair(s => [limb(EARS, [s * .36, .9, -.04], [s * .53, .66, .0], .12, .15, { k: .03 }), limb(EARS, [s * .53, .66, 0], [s * .55, .32, .06], .15, .17, { k: .05 }),
        ['ball', INK, s * .195, .7, .365, .084, .098, .055, 0, s * .4], ['box', '#ffffff', s * .195 + .025, .748, .41, .036, .036, .03],
        ['box', '#5a3a2a', s * .075, .4, .652, .15, .024, .03, 0, s * .4, s * .5]]),
      ['ball', '#241c1e', 0, .575, .665, .115, .08, .07], ['box', '#5a3a2a', 0, .45, .672, .022, .13, .02], ['pad', '#e8808a', 0, .33, .59, .11, .09, .07, .35]
    ], .115))), hands = arms('dog'), g = new T.Group();
    head.position.y = .5; g.add(body, head); for (const h of hands) { g.add(h.arm, h.hand, h.low); reach(h); } g.userData = { body, head, hands }; return g;
  }
  // A black tray with rows of chips, and the pack of cards.
  const tray = [['pad', '#26262e', 0, .05, 0, 1.5, .1, .62], ...['#2b2f3a', '#36a852', '#e8453a', '#f4f4f4', '#36a852', '#e8453a'].flatMap((c, i) => Array.from({ length: 5 }, (_, k) => ['cyl', k % 2 ? c : '#' + new T.Color(c).lerp(new T.Color('#ffffff'), .35).getHexString(), -.6 + i * .24, .13, -.2 + k * .1, .105, .095, .105, Math.PI / 2]))];

  // ---------- the lodge. Here y = 0 is the floor ----------
  const LOGS = ['#7d5a42', '#6f4e38', '#866249', '#75533e'], WOOD = '#5b3620';
  const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; // the same "random" every time
  function shell() { // floor boards, log walls and a ceiling: walls at z = -9.5 and 21.3, x = -17 and 17
    const o = [['box', '#4d2f1e', 0, 8, -9.9, 36, 17, .3], ['box', '#4d2f1e', 0, 8, 21.7, 36, 17, .3], ...Array.from({ length: 18 }, (_, i) => ['box', ['#a3744c', '#96693f', '#ad7d54'][i % 3], -17 + i * 2, 13.6, 6, 1.96, .3, 32]), ...[-6, -.5, 5, 10.5, 16].map(z => ['box', '#7d5233', 0, 13, z, 36, .9, .9]), ['box', '#4d2f1e', -17.5, 8, 6, .3, 17, 34], ['box', '#4d2f1e', 17.5, 8, 6, .3, 17, 34]];
    for (let i = 0; i < 25; i++) for (let k = 0; k < 3; k++) o.push(['box', ['#94724f', '#8a6a49', '#9d7b57', '#8f6e4c'][Math.floor(rnd(i * 3 + k) * 4)], -11.6 + k * 11.6 + (rnd(i) - .5) * 5, -.1, -9 + i * 1.25, 11.52, .2, 1.21]);
    o.push(['box', '#6b4327', 0, -.16, 6, 36, .2, 32]);
    for (let i = 0; i < 16; i++) { const y = .5 + i * .98; o.push(['disc', LOGS[i % 4], 0, y, -9.5, .54, 35, .54, 0, 0, Math.PI / 2], ['disc', LOGS[(i + 2) % 4], 0, y, 21.3, .54, 35, .54, 0, 0, Math.PI / 2], ...pair(s => [['disc', LOGS[(i + 1) % 4], s * 17.1, y + .3, 6, .54, 33, .54, Math.PI / 2]])); }
    return o;
  }
  const rug = c => [[7.6, 5.9], [7.15, 5.45], [6.9, 5.2], [6.2, 4.55], [6.05, 4.4]].map(([w, d], i) => ['disc', c[i], 0, .02 + i * .01, 0, w, i ? .05 : .04, d]);
  function fireplace() { // stone chimney, 4.8 wide
    const o = [['box', '#6d6864', 0, 8, 0, 4.6, 16, 1], ['box', '#7d7772', 0, .15, 1, 5.4, .3, 2], ['box', '#1d1310', 0, 1.35, .52, 2.7, 2.3, .06], ['box', WOOD, 0, 3.55, .55, 5.4, .34, 1.5], ...pair(s => [['box', WOOD, s * 2, 3.15, .55, .35, .5, 1.1]])];
    for (let row = 0; row < 24; row++) for (let k = -3; k <= 3; k++) {
      const x = k * .86 + (row % 2 ? .43 : 0), y = .7 + row * .62; if (Math.abs(x) > 2.2 || Math.abs(x) < 1.5 && y < 2.7) continue;
      const n = rnd(row * 7 + k); o.push(['box', ['#8f8a85', '#a29c95', '#7e7974', '#989088', '#857a70'][Math.floor(n * 5)], x, y, .5, .8, .56, .16 + n * .14]);
    }
    o.push(...[[-.45, .3], [.45, .3], [0, .55]].map(([x, y], i) => ['cyl', i ? '#5a3822' : '#6d452b', x * .6, y + .15, .85, .16, 1.7, .16, 0, .3 - i * .3, Math.PI / 2]));
    o.push(...[-2.1, -1.7].map((x, i) => ['cyl', '#f4ead2', x, 4.05 - i * .1, .7, .13, .7 - i * .2, .13])); // candles and a cup
    o.push(['cyl', '#d9a62e', 1.85, 3.8, .7, .26, .1, .26], ['cyl', '#d9a62e', 1.85, 3.95, .7, .06, .3, .06], ['ball', '#e8b93c', 1.85, 4.24, .7, .24, .25, .24]);
    return o;
  }
  // The hare holds its cigar in a paw: palm underneath, two toes over the top, a thumb on the inside. The cigar lies along z through (0, 0, 0).
  const PINCH = .37, HOLDERS = ['hare'], WRISTS = [.035, -.15, -.05];
  function grasp(id, s) {
    const [fur, tip] = ARM[id];
    return once(id + 'grasp' + s, () => geo([['ball', fur, s * .035, -.15, -.04, .13, .12, .15], ['ball', tip, s * .02, -.09, 0, .115, .075, .135],
      ...[-.055, .055].flatMap(z => [['pad', tip, s * .1, 0, z, .085, .17, .1, 0, 0, s * .12], ['pad', tip, s * .012, .09, z, .19, .075, .1, 0, 0, s * -.12]]), ['pad', tip, -s * .1, -.03, .01, .08, .14, .105, 0, 0, s * -.15]]));
  }
  const windowFrame = ([dark, light]) => [...pair(s => [['box', '#efe4cc', s * 2.45, 0, 0, .3, 4.7, .5], ['box', '#efe4cc', 0, s * 2.2, 0, 5.2, .3, .5], ['box', dark, s * 2.75, .1, .22, .85, 4.9, .2], ['box', light, s * 2.68, .1, .3, .2, 4.9, .16]]), ['box', '#efe4cc', 0, 0, 0, .16, 4.4, .3], ['box', '#efe4cc', 0, .1, 0, 4.8, .16, .3], ['box', '#efe4cc', 0, -2.4, .3, 5.8, .22, 1], ['cyl', WOOD, 0, 2.7, .4, .1, 7, .1, 0, 0, Math.PI / 2]];
  function shelf() { // books on four shelves
    const o = [['box', '#4a2c1a', 0, 3.2, -.45, 4.2, 6.4, .1], ...pair(s => [['box', WOOD, s * 2.05, 3.2, 0, .2, 6.4, 1.1]])];
    for (let r = 0; r < 5; r++) { o.push(['box', WOOD, 0, .15 + r * 1.55, 0, 4.2, .16, 1.1]); if (r === 4) break; let x = -1.85, n = r * 40; while (x < (r === 2 ? .4 : 1.6)) { const w = .16 + rnd(n) * .16, h = .85 + rnd(n + 9) * .4; o.push(['box', ['#a8443c', '#2c4a60', '#d2a24a', '#3f6b4f', '#7b4a68', '#e2d3b0'][Math.floor(rnd(n + 5) * 6)], x + w / 2, .23 + r * 1.55 + h / 2, .1, w - .02, h, .7]); x += w; n++; } }
    o.push(['ball', '#c9834f', 1.2, 3.75, .15, .34, .42, .34], ['cyl', '#c9834f', 1.2, 4.2, .15, .13, .3, .13]); return o;
  }
  const clock = [['box', '#6b4327', 0, .4, 0, 1.7, .8, 1.1], ['box', '#7a4e2e', 0, 2.6, 0, 1.3, 3.8, .85], ['box', '#2a1a12', 0, 2.6, .42, .9, 3.2, .04], ['box', '#6b4327', 0, 5.3, 0, 1.75, 1.8, 1.1], ['cyl', '#f7efdc', 0, 5.35, .57, .7, .06, .7, Math.PI / 2], ['roof', '#6b4327', 0, 6.2, 0, 1.9, .6, 1.1]];
  const chair = [['pad', '#8a4a32', 0, .75, 0, 2.7, .8, 2.4], ['pad', '#9c573b', 0, 1.25, .15, 1.9, .4, 2.1], ['pad', '#8a4a32', 0, 2.1, -1, 2.7, 2.6, .6], ['disc', '#8a4a32', 0, 3.35, -1, .33, 2.7, .33, 0, 0, Math.PI / 2], ...pair(s => [['pad', '#8a4a32', s * 1.2, 1.3, .1, .45, 1, 2.3], ['disc', '#9c573b', s * 1.2, 1.85, .1, .3, 2.3, .3, Math.PI / 2], ['box', WOOD, s * 1.1, .17, .9, .2, .35, .2]])];
  const plant = [['cyl', '#b8603c', 0, .5, 0, .6, 1, .6], ['cyl', '#c9714a', 0, 1, 0, .7, .18, .7], ...[...Array(9)].map((_, i) => ['round', i % 2 ? '#3f7a4f' : '#57925c', Math.sin(i * 2.4) * .55, 1.9 + (i % 3) * .45, Math.cos(i * 2.4) * .55, .22, .85, .1, Math.cos(i * 2.4) * .5, i * 2.4, Math.sin(i * 2.4) * -.5])];
  const lamp = [['cyl', '#33302e', 0, .08, 0, .7, .14, .7], ['cyl', '#33302e', 0, 2.6, 0, .07, 5.2, .07]];
  // ---------- the rest of the room. Each piece faces +z and stands on the floor ----------
  const wood2 = '#7a4e2e', IRON = '#33302e';
  const piano = [['box', '#3f271a', 0, 2.05, -.35, 5, 4.1, 1.1], ['box', '#553623', 0, 4.16, -.3, 5.3, .16, 1.35], ['box', '#4a2e1e', 0, 1.8, .6, 5, .4, 1.15], ['box', '#f7f0df', 0, 2.05, .72, 4.5, .12, .76], ...pair(s => [['box', '#553623', s * 2.38, 2.1, .6, .24, .5, 1.15], ['box', '#4a2e1e', s * 2.3, .8, .95, .28, 1.6, .28]]),
    ...Array.from({ length: 22 }, (_, i) => i % 7 === 2 || i % 7 === 6 ? null : ['box', '#201a1c', -2.08 + i * .2, 2.14, .56, .11, .14, .42]).filter(Boolean), ...Array.from({ length: 22 }, (_, i) => ['box', '#cfc4ad', -2.15 + i * .2, 2.115, .72, .015, .01, .74]),
    ['box', '#553623', 0, 2.75, .25, 2.5, .1, .3], ...pair(s => [['box', '#fff8e6', s * .52, 3.3, .29, .98, 1.1, .04, -.12, s * -.06], ...[0, 1, 2, 3].map(k => ['box', '#8b8178', s * .52, 3.02 + k * .19, .33 - k * .022, .76, .03, .03, -.12, s * -.06])]), ...[-.25, .1].map(x => ['box', '#d9a62e', x + .08, .2, .3, .14, .08, .4]),
    ['cyl', '#d9a62e', -1.9, 4.3, -.2, .26, .1, .26], ['cyl', '#f4ead2', -1.9, 4.65, -.2, .1, .6, .1], ['cone', '#ffd25e', -1.9, 5.07, -.2, .07, .24, .07], ['box', '#d2a24a', 1.75, 4.72, -.3, .8, 1, .08, -.12], ['box', '#7fa7c4', 1.75, 4.72, -.25, .62, .8, .06, -.12], ['ball', '#c9834f', .75, 4.5, -.3, .26, .3, .26], ...[0, 1, 2].map(i => ['ball', ['#e8453a', '#ffc247', '#f3e7cd'][i], .62 + i * .15, 5.05 + i % 2 * .16, -.3, .14]), ['cyl', '#3f7a4f', .75, 4.85, -.3, .05, .4, .05]];
  const stool = [['cyl', '#8a3b34', 0, 1.45, 0, .85, .3, .85], ['cyl', WOOD, 0, 1.26, 0, .8, .1, .8], ...[0, 1, 2, 3].map(i => ['box', WOOD, Math.sin(i * 1.571 + .785) * .55, .62, Math.cos(i * 1.571 + .785) * .55, .16, 1.24, .16])];
  const horn = () => { const g = new T.LatheGeometry([[.07, 0], [.11, .5], [.24, 1], [.52, 1.4], [.95, 1.62], [.9, 1.66], [.46, 1.46], [.2, 1.06], [.05, .5], [.05, 0]].map(p => new T.Vector2(...p)), 10); return g; };
  const sideboard = () => [['box', '#5b3620', 0, 1.35, 0, 5.4, 2.1, 1.5], ['box', '#6d4329', 0, 2.48, 0, 5.8, .18, 1.75], ...[-1.8, 0, 1.8].flatMap(x => [['box', '#7a4e2e', x, 1.35, .77, 1.6, 1.75, .06], ['box', '#69411f', x, 1.35, .8, 1.25, 1.4, .05], ['ball', '#e0b04a', x + .5, 1.4, .87, .08]]), ...pair(s => [['box', WOOD, s * 2.45, .15, .5, .25, .3, .25], ['box', WOOD, s * 2.45, .15, -.5, .25, .3, .25]]),
    // a record player with a brass horn
    ['box', '#7a4422', -1.35, 2.85, .05, 1.35, .55, 1.2], ['disc', '#1d1a20', -1.35, 3.16, .1, .52, .05, .52], ['disc', '#c9503f', -1.35, 3.18, .1, .18, .05, .18], ['cyl', '#d9a62e', -1.95, 3.5, -.35, .06, .8, .06], [horn(), '#e0ab3c', -1.95, 3.8, -.3, 1, 1, 1, .95, .35, 0], ['box', '#d9a62e', -1.65, 3.26, -.1, .06, .06, .75, 0, .6],
    // books and a bowl of apples
    ...[['#2c4a60', 0], ['#a8443c', .22], ['#d2a24a', .44]].map(([c, y], i) => ['box', c, .55, 2.68 + y, 0, 1.15 - i * .1, .2, .82, 0, i * .18 - .1]), ['cyl', '#efe4cc', 2, 2.72, 0, .6, .3, .6], ...[[-.24, .1], [.22, .16], [0, -.24], [.02, .06, .26]].map(([x, z, y = 0], i) => ['round', i % 2 ? '#c9d05a' : '#d0393f', 2 + x, 3 + y, z, .23])];
  const dartboard = () => { const wedge = (r, i) => new T.CylinderGeometry(r, r, .1, 1, 1, false, (i - .5) * Math.PI / 10, Math.PI / 10).rotateX(Math.PI / 2); return [['box', '#5b3620', 0, 0, -.12, 3, 3, .14], ['disc', '#1f1c22', 0, 0, 0, 1.35, .14, 1.35, Math.PI / 2], ...Array.from({ length: 20 }, (_, i) => [[wedge(1.08, i), i % 2 ? '#c4382f' : '#2f7d4f', 0, 0, .05], [wedge(.98, i), i % 2 ? '#f3e7cd' : '#26232a', 0, 0, .07], [wedge(.62, i), i % 2 ? '#c4382f' : '#2f7d4f', 0, 0, .09], [wedge(.53, i), i % 2 ? '#f3e7cd' : '#26232a', 0, 0, .11]]).flat(), ['disc', '#2f7d4f', 0, 0, .13, .16, .1, .16, Math.PI / 2], ['disc', '#c4382f', 0, 0, .16, .08, .1, .08, Math.PI / 2],
    ...[[.05, .1, '#ffc247'], [-.5, .42, '#3f8fc4'], [.34, -.3, '#ffc247']].flatMap(([x, y, c]) => [['cyl', '#d5dade', x, y, .38, .03, .5, .03, Math.PI / 2], ['box', c, x, y, .68, .2, .02, .2], ['box', c, x, y, .68, .02, .2, .2]])]; };
  const door = () => [...pair(s => [['box', '#4a2c1a', s * 1.75, 3.4, 0, .4, 6.8, .7]]), ['box', '#4a2c1a', 0, 6.95, 0, 4.3, .45, .8], ...[-1.15, -.38, .38, 1.15].map((x, i) => ['box', ['#8a5a35', '#7f5230', '#8f5f39', '#83562f'][i], x, 3.35, .05, .75, 6.7, .2]), ...[1.2, 5.6].flatMap(y => [['box', IRON, -.35, y, .2, 2.4, .22, .08], ['ball', IRON, .85, y, .2, .2, .2, .06]]), ['ball', '#d9a62e', 1.2, 3.2, .3, .17], ['box', '#d9a62e', 1.2, 3.2, .17, .28, .6, .06],
    ['box', '#8c6a42', 0, .1, 1.7, 3.4, .1, 1.7], ['box', '#a98253', 0, .13, 1.7, 3, .1, 1.3]];
  // Pegs with coats and a scarf, a shelf for spare hats, and a bench with boots under it.
  const coats = ([a, a2, b, b2, boot, boot2]) => [['box', wood2, 0, 5.3, 0, 6.2, .45, .16], ['box', WOOD, 0, 6.25, .4, 6.4, .14, 1.15], ...pair(s => [['box', WOOD, s * 2.8, 5.9, .25, .14, .7, .7]]), ...[-2.4, -.8, .8, 2.4].map(x => ['cyl', '#d9a62e', x, 5.25, .28, .07, .45, .07, Math.PI / 2]),
    ...[[-2.4, a, a2], [.8, b, b2]].flatMap(([x, c, d]) => [['pad', c, x, 4, .32, 1.25, 2.2, .5], ['pad', d, x, 5, .34, .8, .4, .44], ...pair(s => [['pad', d, x + s * .66, 4.05, .32, .36, 1.9, .4, 0, 0, s * .1]]), ['box', '#f0e4ca', x, 4, .58, .07, 1.9, .03], ...[0, 1, 2].map(k => ['ball', '#e0b04a', x + .14, 4.6 - k * .5, .6, .06])]),
    ['pad', '#ffc247', -.8, 4.35, .34, .42, 1.9, .16], ...[0, 1, 2].map(k => ['box', '#c4584c', -.8, 3.75 + k * .5, .43, .44, .16, .03]), ['pad', '#3f6b4f', 2.4, 4.3, .34, .5, 1.7, .2],
    ['box', '#7a4e2e', 0, 1.5, .8, 6, .22, 1.4], ...pair(s => [['box', WOOD, s * 2.7, .7, .8, .25, 1.4, 1.2]]), ['pad', '#5b8a86', -1.5, 1.8, .8, 2.2, .4, 1.2], ...[[-1.6, boot], [-.95, boot], [.9, boot2], [1.5, boot2]].flatMap(([x, c]) => [['pad', c, x, .62, .85, .42, .95, .5], ['pad', c, x, .22, 1.08, .42, .38, .95], ['box', '#2a2024', x, .05, 1.08, .46, .1, 1]])];
  const logs = [...pair(s => [['box', IRON, s * 2.3, 1.7, 0, .16, 3.4, 1.4]]), ['box', IRON, 0, .3, 0, 4.7, .16, 1.4], ...[7, 6, 7, 6, 7].flatMap((n, r) => Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * .62, y = .68 + r * .54, c = rnd(r * 9 + i); return [['cyl', c > .5 ? '#7f4f30' : '#6d452b', x, y, 0, .3, 1.6 + c * .3, .3, Math.PI / 2], ['cyl', c > .4 ? '#d9b27c' : '#cfa268', x, y, .05, .23, 1.62 + c * .3, .23, Math.PI / 2]]; }).flat())];
  const pine = () => { const o = [['cyl', '#8a3b34', 0, .55, 0, 1, 1.1, 1], ['cyl', '#a8443c', 0, 1.05, 0, 1.1, .2, 1.1], ['cyl', '#5a3822', 0, 1.6, 0, .28, 1.4, .28]], C = ['#e8453a', '#ffc247', '#3f8fc4', '#f3e7cd']; [[2.5, 2.6, 2.6], [2.05, 2.4, 4.1], [1.55, 2.2, 5.5], [1, 1.9, 6.8]].forEach(([r, h, y], k) => { o.push([new T.ConeGeometry(r, h, 9), k % 2 ? '#3a7349' : '#336642', 0, y + .3, 0, 1, 1, 1, 0, k * .4]); const n = 9 - k * 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + k * .5; o.push(['ball', C[(i + k) % 4], Math.sin(a) * r * .86, y - h * .5 + .52, Math.cos(a) * r * .86, .17]); } }); o.push(['rock', '#ffd25e', 0, 8.25, 0, .4, .5, .2]); return o; };
  // The globe: every little face of the ball is painted land, sea or ice, from rough outlines given as longitude, latitude. It leans like the real Earth, in a gold arm.
  const LANDS = [
    [-165, 65, -155, 71, -125, 70, -95, 72, -80, 70, -58, 53, -66, 44, -80, 31, -81, 25, -97, 26, -95, 18, -83, 10, -79, 8, -95, 14, -106, 22, -116, 31, -124, 42, -131, 55, -150, 60], // North America
    [-78, 11, -60, 10, -50, 1, -35, -6, -40, -22, -55, -35, -65, -45, -68, -55, -75, -50, -71, -20, -81, -5], [-16, 14, -17, 22, -6, 35, 10, 37, 32, 31, 43, 12, 51, 11, 40, -5, 40, -16, 32, -28, 20, -35, 12, -18, 9, 4, -8, 5], // South America, Africa
    [-10, 37, -9, 44, 0, 49, 8, 55, 5, 61, 15, 69, 28, 71, 60, 70, 100, 77, 140, 73, 178, 68, 163, 60, 155, 52, 140, 54, 128, 40, 122, 30, 110, 20, 106, 10, 103, 2, 99, 10, 92, 22, 80, 8, 73, 18, 67, 25, 57, 26, 59, 22, 45, 13, 35, 29, 36, 36, 23, 37, 14, 43, 3, 43, -5, 36], // Europe and Asia
    [114, -22, 131, -12, 142, -11, 153, -27, 148, -38, 137, -34, 116, -35], [-7, 50, 2, 51, -3, 59], [130, 31, 141, 35, 145, 44, 136, 38], [108, 1, 118, 7, 118, -4], [43, -16, 50, -15, 46, -26] // Australia and some islands
  ], ICE = [[-55, 82, -25, 82, -22, 70, -43, 60, -53, 68]]; // Greenland
  const globe = (() => {
    const inside = (p, x, y) => { let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) o = !o; return o; };
    const ball = new T.IcosahedronGeometry(.7, 9), v = ball.attributes.position.array, out = { '#3f86b0': [], '#6aa35a': [], '#eef3f4': [] }, LEAN = -.41, FACING = 18; // FACING: the longitude you see from your chair
    for (let i = 0; i < v.length; i += 9) {
      const x = v[i] + v[i + 3] + v[i + 6], y = v[i + 1] + v[i + 4] + v[i + 7], z = v[i + 2] + v[i + 5] + v[i + 8], lat = Math.asin(y / Math.hypot(x, y, z)) * 180 / Math.PI, lon = (Math.atan2(-z, x) * 180 / Math.PI + FACING + 540) % 360 - 180, on = l => l.some(p => inside(p, lon, lat));
      out[lat < -72 || on(ICE) ? '#eef3f4' : on(LANDS) ? '#6aa35a' : '#3f86b0'].push(...v.slice(i, i + 9));
    }
    const skin = Object.entries(out).map(([c, p]) => [new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), c, 0, 3.35, 0, 1, 1, 1, LEAN]);
    const arm = new T.TorusGeometry(.82, .035, 6, 24, Math.PI).rotateZ(-Math.PI / 2 + LEAN).rotateY(Math.PI / 2), pins = pair(s => [['cyl', '#d9a62e', 0, 3.35 + s * .77 * Math.cos(LEAN), s * .77 * Math.sin(LEAN), .045, .2, .045, LEAN]]);
    return [['cyl', WOOD, 0, 2.2, 0, 1.15, .16, 1.15], ['cyl', wood2, 0, 1.15, 0, .16, 2.1, .16], ['cyl', wood2, 0, .12, 0, .8, .22, .8], ['cyl', '#d9a62e', 0, 2.33, 0, .42, .1, .42], ['cyl', '#d9a62e', 0, 2.45, 0, .07, .2, .07], [arm, '#d9a62e', 0, 3.35, 0], ...pins, ...skin];
  })();
  const barrel = [['cyl', '#8a5a35', 0, 1.2, 0, 1.05, 2.4, 1.05], ['cyl', '#94623b', 0, 1.2, 0, 1.17, 1.3, 1.17], ...[.35, 2.05].map(y => ['cyl', IRON, 0, y, 0, 1.12, .18, 1.12]), ['cyl', '#a87548', 0, 2.42, 0, .95, .06, .95], ['cyl', '#efe4cc', -.3, 2.68, .2, .2, .46, .2], ['cyl', '#efe4cc', .35, 2.62, -.1, .3, .1, .3], ['pad', '#d09a56', .35, 2.75, -.1, .42, .16, .3]];
  // A wagon wheel hanging from the ceiling, with a ring of lamps.
  const wheel = [['ring', WOOD, 0, 0, 0, 2.7, 3.2, 2.7], ['ring', '#6d4329', 0, .1, 0, 2.62, 3, 2.62], ['cyl', wood2, 0, 0, 0, .34, .5, .34], ...[0, 1, 2, 3].map(i => ['box', wood2, 0, 0, 0, 5.3, .16, .2, 0, i * Math.PI / 4]), ...[0, 1, 2].map(i => ['cyl', IRON, Math.sin(i * 2.094) * 1.3, 1.65, Math.cos(i * 2.094) * 1.3, .035, 4.2, .035, -Math.cos(i * 2.094) * .67, 0, Math.sin(i * 2.094) * .67]), ...Array.from({ length: 8 }, (_, i) => ['cyl', IRON, Math.sin(i * Math.PI / 4) * 2.66, .2, Math.cos(i * Math.PI / 4) * 2.66, .2, .2, .2])];
  const sconce = [['box', IRON, 0, 0, 0, .4, .9, .12], ['box', IRON, 0, -.3, .3, .1, .1, .6], ['cyl', IRON, 0, -.25, .55, .3, .1, .3], ['cone', IRON, 0, .62, .55, .4, .3, .4], ...pair(s => [['box', IRON, s * .22, .15, .55, .04, .75, .04]])];
  // Spare hats for the shelf over the coats.
  const hat = name => HATS[name].parts();
  // A toy pickup for the mantel, drawn 5.2 long.
  const TEAL = '#2a9d94', CHROME = '#d5dade', DARK = '#22282d';
  const truck = [
    ['truckbody', TEAL], ['cabglass', '#a8d8ea'], ...pair(s => [['cabside', TEAL, 0, 0, s * .82]]), ['box', '#fbf6ea', .1, 1.86, 0, 1.12, .09, 1.74], ['box', TEAL, -.47, 1.27, 0, .1, .4, 1.62],
    ['box', DARK, -1.55, 1.14, 0, 1.95, .04, 1.56], ...pair(s => [['box', TEAL, -1.55, 1.22, s * .86, 2.05, .2, .12]]), ['box', TEAL, -2.56, 1.22, 0, .1, .2, 1.8],
    ...[[-2, -.38], [-2, .38], [-1.15, 0]].flatMap(([x, z]) => [['box', '#e8bd48', x, 1.4, z, .72, .5, z ? .68 : 1.1], ['box', '#b98a2c', x, 1.4, z, .07, .52, z ? .7 : 1.12]]),
    ...[-1.65, 1.6].flatMap(x => pair(s => [['disc', DARK, x, .42, s * .82, .42, .28, .42, Math.PI / 2], ['disc', CHROME, x, .42, s * .84, .23, .28, .23, Math.PI / 2], ['disc', '#8d979d', x, .42, s * .86, .08, .28, .08, Math.PI / 2]])),
    ['box', CHROME, 2.64, .5, 0, .16, .17, 1.96], ['box', CHROME, -2.66, .5, 0, .14, .16, 1.9], ['box', DARK, 2.61, .8, 0, .06, .24, 1.02], ...[-.3, 0, .3].map(z => ['box', CHROME, 2.63, .8, z, .06, .24, .05]),
    ...pair(s => [['cyl', '#fff6cf', 2.6, .82, s * .7, .15, .1, .15, 0, 0, Math.PI / 2], ['box', '#d6322b', -2.64, .84, s * .78, .06, .24, .16], ['box', '#1f7d76', 1.0, .8, s * .955, .025, .6, .02], ['box', '#1f7d76', -.45, .8, s * .955, .025, .6, .02], ['box', CHROME, -.2, .98, s * .965, .2, .05, .04], ['box', DARK, .98, 1.28, s * 1.03, .1, .2, .16], ['box', '#fbf6ea', 0, .62, s * .955, 4.2, .05, .02]])
  ];

  return { S, geo, mesh, paint, animal, wear, cigar, croupier, tray, grasp, HOLDERS, PINCH, WRISTS, MOUTH, fit, WEAR, BRIMS, HATS: Object.keys(HATS), SHADES: Object.keys(SHADES), arms, reach, hold, seat, shell, piano, stool, sideboard, dartboard, door, coats, logs, pine, globe, barrel, wheel, sconce, hat, rug, fireplace, windowFrame, shelf, clock, chair, plant, lamp, truck, INK, WOOD };
})();
