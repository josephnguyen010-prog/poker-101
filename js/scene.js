// The 3D card table in the lodge. It only shows the game; all decisions are made elsewhere.
// Scene.sync(view) tells it what the table looks like now, and it glides everything into place.
const Scene = (() => {
  if (!Models) return null;
  const T = THREE, M = Models, GROUND = -1.32, V = (x, y, z) => new T.Vector3(x, y, z);
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let R, scene, camera, box, freeRect, area = null, labels, view = null, fit = { d: 26, oy: 0 }, yaw = 0, yawTo = 0, dead = false, paused = false, dirty = true, last = 0, clock = 0;
  let rx = 4.5, rz = 2.8, seats = [], host, mine, table, cards = {}, flames = [], glow, snow, sky, sunlight, bulbMat, decor, season, swing, button, frames = {}, seatKey = '', handKey = '';
  // Where you sit: how far you look down (radians), how wide the lens is, and how far the shared cards lean up to face you.
  const ELEV = () => .32, LENS = 56, LEAN = () => view?.G.done ? .34 : .5, SHOW = .85; // at the end the shared cards lie flatter, so everybody's cards can be read behind them
  const HERO = () => ({ size: .76, y: .65, z: rz + 2.2 }), BOARD = () => ({ size: .98, z: 1.15 }), POT = () => V(-1.1, 0, -1.25);

  const NEAR = 1.05; // the table reaches this much further towards you than away from you
  const EARS = { bear: 1.95, fox: 2.1, owl: 2.05, hare: 2.5, tortoise: 1.95 }; // how high each head reaches without a hat
  const GRAB = .62; // how far below the middle your hands hold the cards
  const CLOTH = { bear: ['#a8443c', '#8c352f'], fox: ['#2c5a72', '#234a5e'], owl: ['#3f6b4f', '#335841'], hare: ['#7b4a68', '#643b54'], tortoise: ['#c08a35', '#a3742a'] }; // chair colours
  const BULK = { bear: 1.14, fox: .97, owl: .9, hare: .88, tortoise: .93 }; // a bear is bigger than an owl

  // Everyone gets a different hat and different shades, in a new mix each time you open the game.
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hats = mix(M.HATS), shades = mix(M.SHADES), outfit = Object.fromEntries(Object.keys(BULK).map((id, i) => [id, [hats[i], shades[i]]]));

  // ---------- card faces ----------
  const faces = {};
  function face(c) {
    if (faces[c]) return faces[c];
    const w = 250, h = 350, cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = cv.getContext('2d');
    g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 30); g.fillStyle = '#fff'; g.fill();
    if (c === 'back') {
      g.save(); g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 18); g.clip(); g.fillStyle = '#a5332f'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffffff66'; g.lineWidth = 5; for (let k = -h; k < w + h; k += 42) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
      g.restore();
    } else {
      const s = Engine.SUITS[c & 3], r = Engine.RANKS[c >> 2];
      g.fillStyle = s === 'h' || s === 'd' ? '#c4262e' : '#1f1c22';
      g.font = '700 164px Bitter, Rockwell, Georgia, serif'; g.textBaseline = 'alphabetic'; if (r === 'T') g.letterSpacing = '-14px';
      g.fillText(r === 'T' ? '10' : r, 18, 146);
      g.translate(w - 182, h - 170); g.scale(5.8, 5.8); g.fill(new Path2D(Art.pips[s]));
    }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy();
    return faces[c] = t;
  }
  function frameGeo(w, h, t, r) {
    const p = (sh, w, h, r) => { sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return sh; };
    const s = p(new T.Shape(), w, h, r); s.holes.push(p(new T.Path(), w - 2 * t, h - 2 * t, Math.max(.02, r - t))); return new T.ShapeGeometry(s, 5);
  }

  // Things that move glide towards a target: position, tilt, flip and size.
  const thing = (obj, flip) => ({ obj, flip, p: V(0, 0, 0), t: V(0, 0, 0), tilt: 0, tTilt: 0, yaw: 0, tYaw: 0, roll: 0, tRoll: 0, f: 0, tf: 0, s: 1, ts: 1, wait: 0 });
  function glide(a, dt, k = 9) {
    if (a.trip) return ride(a);
    if (a.wait > 0) { a.wait -= dt; if (a.wait > 0) return; }
    const m = calm.matches ? 1 : 1 - Math.exp(-k * dt), far = a.p.distanceTo(a.t);
    a.p.lerp(a.t, m); a.tilt += (a.tTilt - a.tilt) * m; a.yaw += (a.tYaw - a.yaw) * m; a.roll += (a.tRoll - a.roll) * m; a.f += (a.tf - a.f) * m; a.s += (a.ts - a.s) * m;
    a.obj.position.copy(a.p); a.obj.position.y += calm.matches ? 0 : Math.min(1, far * .22) + (a.seat ? a.seat.g.position.y : 0);
    if (a.seat && a.tilt < a.tTilt) { const out = Math.min(1.2, (a.tTilt - a.tilt) * 1.7); a.obj.position.x += Math.sin(a.seat.turn) * out; a.obj.position.z += Math.cos(a.seat.turn) * out; } // swing out past the face on the way up
    else if (a.fold && a.tilt > a.tTilt) { const u = Math.min(1, (a.tilt - a.tTilt) / 1.35), out = 4.6 * u * (1 - u); a.obj.position.x += Math.sin(a.fold.turn) * out; a.obj.position.z += Math.cos(a.fold.turn) * out; } // and on the way down
    a.obj.rotation.set(a.tilt, a.yaw, a.roll); if (a.flip) a.flip.rotation.y = a.f; a.obj.scale.setScalar(Math.max(.001, a.s));
  }
  // A card on its way from the dealer: it slides flat over the felt, slows down and stops. Then it is picked up, or turned over where it lies.
  const { smoothstep, lerp } = T.MathUtils, part = (from, long) => Math.max(0, Math.min(1, (clock - from) / long)), soft = u => u * u * (3 - 2 * u);
  function ride(a) {
    const { at, time, from, by, land, up, lift, spin, turned } = a.trip, u = part(at, time), q = 1 - (1 - u) ** 2.2, v = soft(part(up, lift)), rise = Math.sin(v * Math.PI / 2);
    a.p.set((1 - q) ** 2 * from.x + 2 * q * (1 - q) * by.x + q * q * land.x, 0, (1 - q) ** 2 * from.z + 2 * q * (1 - q) * by.z + q * q * land.z);
    a.p.y = lerp(from.y, land.y, smoothstep(Math.hypot(a.p.x - from.x, a.p.z - from.z), .3, 1.5)); // down off the pack and over the chip tray
    a.p.x = lerp(a.p.x, a.t.x, v); a.p.z = lerp(a.p.z, a.t.z, v); a.p.y = lerp(a.p.y, a.t.y, rise) + (turned ? Math.sin(v * Math.PI) * .5 * a.ts : 0);
    a.tilt = lerp(land.tilt, a.tTilt, v); a.yaw = lerp(land.yaw, a.tYaw, v); a.roll = lerp(land.roll + spin * (1 - q), a.tRoll, v); a.f = lerp(land.f, a.tf, v); a.s = u ? a.ts * lerp(.65, 1, Math.min(1, q * 2)) : .001;
    a.obj.position.copy(a.p); if (a.seat) a.obj.position.y += a.seat.g.position.y * v;
    a.obj.rotation.set(a.tilt, a.yaw, a.roll); a.flip.rotation.y = a.f; a.obj.scale.setScalar(a.s); a.glow.visible = false;
    if (v === 1) { a.trip = null; a.glow.visible = a.won; }
  }
  // The way there bends around chips and other things on the table.
  function around(from, to, things) {
    const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1, by = V(0, 0, 0); let best = 1e9, pick = 0;
    for (const o of [0, .6, -.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4]) {
      by.set((from.x + to.x) / 2 - dz / d * o, 0, (from.z + to.z) / 2 + dx / d * o); let hit = Math.abs(o) * .02;
      for (let q = .15; q < 1; q += .05) { const x = (1 - q) ** 2 * from.x + 2 * q * (1 - q) * by.x + q * q * to.x, z = (1 - q) ** 2 * from.z + 2 * q * (1 - q) * by.z + q * q * to.z; for (const t of things) hit += Math.max(0, .5 + t.r - Math.hypot(x - t.x, z - t.z)); }
      if (hit < best) { best = hit; pick = o; }
    }
    return by.set((from.x + to.x) / 2 - dz / d * pick, 0, (from.z + to.z) / 2 + dx / d * pick);
  }
  const cardGeo = new T.PlaneGeometry(1, 1.4);
  let glowGeo, glowMat;
  function card(key) {
    if (cards[key]) return cards[key];
    const o = new T.Group(), flip = new T.Group(); o.add(flip); o.rotation.order = 'YXZ';
    const mk = map => new T.MeshBasicMaterial({ map, alphaTest: .5 });
    const front = new T.Mesh(cardGeo, mk(face('back'))), back = new T.Mesh(cardGeo, mk(face('back'))), glow = new T.Mesh(glowGeo, glowMat);
    back.rotation.y = Math.PI; front.position.z = .008; back.position.z = -.008; front.castShadow = true; glow.visible = false; flip.add(front, back, glow); scene.add(o);
    return cards[key] = Object.assign(thing(o, flip), { front, back, glow, key });
  }

  // ---------- chips ----------
  const CHIP = new T.CylinderGeometry(.27, .27, .1, 14), COLORS = { 500: '#7b4fb3', 100: '#2b2f3a', 25: '#36a852', 5: '#e8453a', 1: '#f4f4f4' }, SIZE = { own: .62, bet: .8, pot: .85, win: .85 };
  const chips = Chips.table(), heaps = {}, chipAt = V(0, 0, 0), chipTo = V(0, 0, 0), chipM = new T.Matrix4(), chipQ = new T.Quaternion(), chipE = new T.Euler(), chipS = V(1, 1, 1); let still = false;
  // All chips of one colour are drawn in one go.
  function heap(v) {
    if (heaps[v]) return heaps[v];
    const side = new T.MeshLambertMaterial({ color: COLORS[v] }), top = new T.MeshLambertMaterial({ color: new T.Color(COLORS[v]).lerp(new T.Color('#fff'), .28) }), m = new T.InstancedMesh(CHIP, [side, top, side], 200);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return heaps[v] = m;
  }
  function spotOf(p) { const kind = p.key.slice(0, 3), s = seats[p.key.slice(3)]; return kind === 'pot' ? POT() : kind === 'own' ? s.stack : kind === 'bet' ? s.bet : s.won || s.bet; }
  // Where a chip lies in its pile: columns of ten, two side by side, more behind.
  function lie(out, { pile: p, col, high }, c) { const k = SIZE[p.key.slice(0, 3)], at = p.spot; return out.set(at.x + ((col % 2) * .6 + p.shift + c.dx * .05) * k, (.06 + high * .1) * k, at.z + (Math.floor(col / 2) * .52 + c.dz * .05) * k); }
  // Chips pass over the shared cards, not through them.
  function over(a, b) { for (let q = .1; q < 1; q += .1) if (Math.abs(lerp(a.x, b.x, q)) < 3 && Math.abs(lerp(a.z, b.z, q) - BOARD().z) < 1) return .95; return .06; }
  function drawChips(dt) {
    let busy = false; const ps = new Set(); for (const c of chips.all) { ps.add(c.at.pile); for (const l of c.legs) ps.add(l.pile); }
    for (const p of ps) { const to = p.cols.filter(c => c.list.length).length > 1 ? -.3 : 0; p.spot = spotOf(p); p.shift ??= to; if (Math.abs(p.shift - to) > .002) { p.shift += (to - p.shift) * (calm.matches ? 1 : 1 - Math.exp(-7 * dt)); busy = true; } else p.shift = to; }
    for (const c of chips.all) if (c.legs.length) { busy = true; while (c.legs.length && clock >= c.legs[0].at + c.legs[0].time) c.at = c.legs.shift(); }
    if (still && !busy) return; still = !busy;
    const n = {}; for (const v of Chips.VALUES) n[v] = 0;
    for (const c of chips.all) {
      const leg = c.legs[0], u = leg ? part(leg.at, leg.time) : 0, m = heap(c.v); lie(chipAt, c.at, c); let k = SIZE[c.at.pile.key.slice(0, 3)], tip = 0, turn = c.turn;
      if (u) {
        lie(chipTo, leg, c); const q = leg.toss ? 1 - (1 - u) ** 1.8 : soft(u), hop = Math.max(over(chipAt, chipTo), leg.toss ? .42 : 0), up = Math.sin(Math.PI * q);
        chipAt.lerp(chipTo, q); chipAt.y += up * hop; k = lerp(k, SIZE[leg.pile.key.slice(0, 3)], q); if (leg.toss) { tip = up * .45; turn += q * 3; }
      }
      if (n[c.v] < 200) m.setMatrixAt(n[c.v]++, chipM.compose(chipAt, chipQ.setFromEuler(chipE.set(tip, turn, 0)), chipS.setScalar(k)));
    }
    for (const v in heaps) { heaps[v].count = n[v]; heaps[v].instanceMatrix.needsUpdate = true; }
  }

  // ---------- building the place ----------
  function lodge() {
    const put = (parts, x, z, turn = 0, y = 0, size = 1) => { const m = M.mesh(parts); m.position.set(x, GROUND + y, z); m.rotation.y = turn; m.scale.setScalar(size); scene.add(m); return m; };
    bulbMat = new T.MeshBasicMaterial({ color: '#ffdd8a' }); put(M.shell(), 0, 0).castShadow = false;
    put(M.fireplace(), 4.1, -8.6); put(M.shelf(), -10.6, -8.3); put(M.truck, 4.15, -7.95, .12, 3.72, .4);
    const clock = put(M.clock, 8.5, -8.3); put(M.chair, 12.4, -3.4, -.9); put(M.lamp, 14.6, -5.8); put(M.plant, -13.6, -4.6, 0, 0, 1.25);
    put(M.chair, -13.2, 4, 1.3); furnishWalls(put);
    const plain = (geo, color, x, y, z, parent = scene) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial(typeof color === 'string' ? { color } : { map: color })); m.position.set(x, parent === scene ? GROUND + y : y, z); parent.add(m); return m; };
    // snow, petals, leaves or fireflies outside the front window
    snow = new T.InstancedMesh(new T.CircleGeometry(.045, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), 46); snow.frustumCulled = false; scene.add(snow);
    const picture = put([['box', '#d2a24a', 0, 0, 0, 2.3, 2.3, .16]], .3, -8.9, 0, 5.2, .68); picture.castShadow = false; plain(new T.PlaneGeometry(2, 2), paintSuits(), 0, 0, .09, picture);
    // The Starry Night over the fire, in a gold frame with a dark edge
    const W = 3, H = W * 924 / 1160, rails = (c, w, out, z, deep) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => ['box', c, x * (W / 2 + out - w / 2), y * (H / 2 + out - w / 2), z, x ? w : W + out * 2, y ? w : H + out * 2 - w * 2, deep]);
    const frame = put([['box', '#3a2416', 0, 0, 0, W + .5, H + .5, .1], ...rails('#c08a33', .17, .23, .1, .18), ...rails('#e9bf62', .07, .06, .09, .12)], 4.1, -7.72, 0, 6.03), starry = new T.TextureLoader().load(Painting);
    frame.castShadow = false; starry.colorSpace = T.SRGBColorSpace; starry.anisotropy = 8; plain(new T.PlaneGeometry(W, H), starry, 0, 0, .07, frame);
    // fire
    for (const [x, h, c] of [[-.5, 1, '#f0692a'], [.5, .9, '#f0692a'], [0, 1.45, '#f58a2c'], [-.22, .85, '#ffc247'], [.24, .75, '#ffc247'], [0, .5, '#fff0b0']]) { const f = plain(new T.LatheGeometry([[0, -.5], [.2, -.46], [.33, -.3], [.35, -.12], [.27, .1], [.14, .3], [.05, .43], [0, .5]].map(p => new T.Vector2(...p)), 6), c, 4.1 + x, .7 + h / 2, -7.55 + flames.length * .03); f.scale.set(h * .8 + .2, h, .3); flames.push({ f, h, y: GROUND + .75 }); }
    glow = new T.PointLight('#ff9a50', 34, 22, 1.4); glow.position.set(4.1, GROUND + 1.9, -6); scene.add(glow);
    const lit = new T.PointLight('#ffd9a0', 22, 16, 1.5); lit.position.set(14.6, GROUND + 5.4, -5.4); scene.add(lit); plain(new T.CylinderGeometry(.55, 1.15, 1.3, 12), '#ffdf9e', 14.6, 5.6, -5.8);
    for (const [x, y] of [[-2.1, 4.52], [-1.7, 4.32]]) { const c = plain(new T.ConeGeometry(.07, .26, 6), '#ffd25e', 4.1 + x, y, -7.9); c.scale.z = .6; }
    // a string of lights along the wall
    const HOOKS = [[-17, 7], [-11.3, 7], [-5.6, 7], [1.3, 7.85], [6.9, 7.85], [11.6, 7], [17.2, 7]]; // it goes up and over the painting
    const at = x => { const i = HOOKS.findIndex(h => h[0] > x), [a, p] = HOOKS[i - 1], [b, q] = HOOKS[i], t = (x - a) / (b - a); return p + (q - p) * t - (i === 4 ? .2 : .75) * Math.sin(t * Math.PI); }, wire = []; for (let x = -16.5; x < 16.5; x += .3) wire.push(['box', '#2a1c14', x + .15, at(x + .15), 0, .34, .04, .04, 0, 0, Math.atan2(at(x + .3) - at(x), .3)]);
    put(wire, 0, -7.6).castShadow = false; const bulbs = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), bulbMat, 34); for (let i = 0; i < 34; i++) bulbs.setMatrixAt(i, new T.Matrix4().makeTranslation(-16.4 + i, GROUND + at(-16.4 + i) - .15, -7.55)); bulbs.frustumCulled = false; scene.add(bulbs);
    // the clock tells the real time
    const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12, n = d.getMinutes() / 60;
    for (const [len, turn] of [[.32, h], [.5, n]]) { const g = new T.Group(); g.position.set(0, 5.35, .62); g.rotation.z = -turn * Math.PI * 2; clock.add(g); plain(new T.PlaneGeometry(.07, len), '#2a1a12', 0, len / 2, 0, g); }
    swing = new T.Group(); swing.position.set(0, 4, .47); clock.add(swing); plain(new T.PlaneGeometry(.05, 2), '#d9a62e', 0, -1, 0, swing); plain(new T.CircleGeometry(.24, 16), '#e8b93c', 0, -2.05, .01, swing);
  }
  // Something to look at whichever way you turn: left wall, right wall, and the wall behind you.
  function furnishWalls(put) {
    const L = -16.4, RR = 16.4, B = 20.6, LEFT = Math.PI / 2, RIGHT = -Math.PI / 2, wall = (parts, x, z, turn, y = 0, size = 1) => { const m = put(parts, x, z, turn, y, size); m.castShadow = false; return m; };
    const lay = (geo, color, parent, x, y, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial(typeof color === 'string' ? { color } : { map: color })); m.position.set(x, y, z); parent.add(m); return m; };
    const framed = (map, w, h, x, y, z, turn) => { const f = wall([['box', '#3a2416', 0, 0, 0, w + .5, h + .5, .12], ['box', '#c08a33', 0, 0, .05, w + .32, h + .32, .12]], x, z, turn, y); lay(new T.PlaneGeometry(w, h), map, f, 0, 0, .12); };
    // left: a window by the reading chair, a globe, and a piano
    put(M.globe, -14.6, 7.2); put(M.piano, -15.7, 12, LEFT); put(M.stool, -13, 12); framed(paintPeaks(), 3.6, 2.3, L, 7.1, 12, LEFT);
    // right: darts, a record player on a sideboard, and another window
    wall(M.dartboard(), RR - .1, .6, RIGHT, 5.3); put(M.plant, 14.9, 3.9, 1, 0, .95); put(M.sideboard(), 15.4, 8.8, RIGHT); framed(paintFlush(), 3.6, 2.1, RR, 6.6, 8.8, RIGHT); put(M.barrel, 14.6, 13); 
    // behind you: the front door, coats and hats, skis and firewood, and a little pine with lights
    wall(M.door(), 0, B, Math.PI); for (const x of [-3, 3]) { const s = wall(M.sconce, x, B - .1, Math.PI, 5.2); lay(new T.CylinderGeometry(.17, .2, .55, 6), '#ffdf9e', s, 0, .13, .55); }
    [['cowboy', 9.6], ['boater', 7.9], ['top', 6.3]].forEach(([h, x]) => wall(M.hat(h), x, B - .45, Math.PI, 6.33, .44));
    put(M.logs, -9.9, B - .8, Math.PI); framed(paintBlocks(), 2.5, 2.5, -9.9, 6.3, B, Math.PI); put(M.plant, 14.6, 18.6, .6, 0, 1.1);
    // the wheel of lamps, high over the table
    const w = put(M.wheel, 0, .2, .2, 10.4); w.castShadow = false; for (let i = 0; i < 8; i++) lay(new T.CylinderGeometry(.13, .2, .5, 7), '#ffe2a3', w, Math.sin(i * Math.PI / 4) * 2.66, .55, Math.cos(i * Math.PI / 4) * 2.66);
    // more little lights, hung along the other three walls
    const N = 32, bulbs = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), bulbMat, N * 3), wire = [[], [], []], dip = t => 9.7 - .8 * Math.sin((t * 5 % 1) * Math.PI), spot = (k, t) => k === 0 ? [-16.2, -8 + t * 28] : k === 1 ? [16.2, -8 + t * 28] : [-16 + t * 32, 20.3];
    for (let k = 0; k < 3; k++) { for (let i = 0; i < N; i++) { const t = (i + .5) / N, [x, z] = spot(k, t); bulbs.setMatrixAt(k * N + i, new T.Matrix4().makeTranslation(x, GROUND + dip(t) - .15, z)); }
      for (let i = 0; i < 90; i++) { const t = (i + .5) / 90, len = k < 2 ? 28 / 90 : 32 / 90, [x, z] = spot(k, t), a = Math.atan2(dip(t + .004) - dip(t - .004), .008 * len * 90); wire[k].push(['box', '#2a1c14', x, dip(t), z, k < 2 ? .04 : len + .04, .04, k < 2 ? len + .04 : .04, k < 2 ? -a : 0, 0, k < 2 ? 0 : a]); } }
    put(wire.flat(), 0, 0).castShadow = false; bulbs.frustumCulled = false; scene.add(bulbs);
  }
  // Everything that changes with the season. Called again when you pick another one.
  function dress(name) {
    if (dead || !scene || name === season) return; season = name; const L = Seasons.LOOK[name], S = Seasons;
    if (decor) { scene.remove(decor); decor.traverse(m => { m.geometry?.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); }
    scene.add(decor = new T.Group()); const put = (parts, x, z, turn = 0, y = 0, size = 1, shade = true) => { const m = M.mesh(parts); m.position.set(x, GROUND + y, z); m.rotation.y = turn; m.scale.setScalar(size); m.castShadow = shade; decor.add(m); return m; };
    put(M.rug(L.rug), 0, NEAR);
    const view = canvas(720, 660, g => S.paint(g, name)); for (const [x, z, turn] of [[-4.1, -8.85, 0], [-16.4, -.5, Math.PI / 2], [16.4, 15.6, -Math.PI / 2]]) { const f = put(M.windowFrame(L.curtain), x, z, turn, 4.7, 1, false), v = new T.Mesh(new T.PlaneGeometry(4.8, 4.4), new T.MeshBasicMaterial({ map: view })), sill = M.mesh(S.SILL[name]()); v.position.z = -.055; sill.position.set(0, -2.29, .42); sill.castShadow = false; f.add(v, sill); }
    put(S.BASKET[name](), 7.9, -5.9, .4, 0, .9); put(S.MANTEL[name](), 4.1, -7.27, 0, 3.6, 1, false); if (S.HEARTH[name]) put(S.HEARTH[name](), 4.1, -7.35, 0, .3, .8);
    put(name === 'winter' ? M.pine() : S.TREE[name](), -13.6, 17.4, 0, 0, .92); put(S.wreath(L.wreath), 0, 20.3, Math.PI, 4.35, 1, false); put(S.GEAR[name](), -5.7, 20.45, Math.PI, .2, 1, false); put(M.coats(L.coats), 7.6, 20.6, Math.PI, 0, 1, false);
    snow.material.color.set(L.falls.color); bulbMat.color.set(L.bulbs); sky.intensity = L.sky; sunlight.color.set(L.sun); for (const { f } of flames) f.visible = !!L.fire; dirty = true;
  }
  const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const paintSuits = () => canvas(400, 400, g => { ['#f3e7cd', '#223a4d', '#223a4d', '#f3e7cd'].forEach((c, i) => { const x = i % 2 * 200, y = (i >> 1) * 200, s = 'shdc'[i]; g.fillStyle = c; g.fillRect(x, y, 200, 200); g.save(); g.translate(x + 34, y + 34); g.scale(5.5, 5.5); g.fillStyle = i === 0 || i === 3 ? '#223a4d' : '#e6d6b4'; g.fill(new Path2D(Art.pips[s])); g.restore(); }); });

  // Three more pictures: mountains at sunset, the best hand in poker, and coloured blocks after Mondrian.
  const paintPeaks = () => canvas(720, 460, g => {
    const s = g.createLinearGradient(0, 0, 0, 330); s.addColorStop(0, '#3b4a7a'); s.addColorStop(.6, '#e88a5a'); s.addColorStop(1, '#ffd08a'); g.fillStyle = s; g.fillRect(0, 0, 720, 460); g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(470, 250, 44, 0, 7); g.fill();
    const poly = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
    poly('#8a5a78', [[0, 330], [120, 190], [250, 300], [370, 210], [520, 320], [640, 230], [720, 300], [720, 460], [0, 460]]); poly('#5a4068', [[0, 380], [190, 130], [380, 360], [560, 270], [720, 370], [720, 460], [0, 460]]); poly('#f6e3d4', [[190, 130], [138, 198], [178, 184], [204, 208], [246, 197]]);
    poly('#33476b', [[0, 400], [720, 380], [720, 460], [0, 460]]); for (let i = 0; i < 15; i++) { const x = i * 52 + (i * 37) % 23, h = 60 + (i * 53) % 50; poly('#1f2f3f', [[x, 440 - h], [x - h * .32, 446], [x + h * .32, 446]]); } poly('#1f2f3f', [[0, 436], [720, 436], [720, 460], [0, 460]]);
  });
  const paintFlush = () => canvas(720, 420, g => { g.fillStyle = '#1f5a40'; g.fillRect(0, 0, 720, 420); g.strokeStyle = '#d9b45a'; g.lineWidth = 6; g.strokeRect(20, 20, 680, 380); ['10', 'J', 'Q', 'K', 'A'].forEach((r, i) => { g.save(); g.translate(360, 640); g.rotate((i - 2) * .21); g.fillStyle = '#fff'; g.strokeStyle = '#c9c2b4'; g.lineWidth = 3; g.beginPath(); g.roundRect(-72, -540, 144, 210, 14); g.fill(); g.stroke(); g.fillStyle = '#c4262e'; g.font = '700 64px Bitter, Rockwell, Georgia, serif'; g.fillText(r, -60, -478); g.translate(-34, -440); g.scale(2.9, 2.9); g.fill(new Path2D(Art.pips.h)); g.restore(); }); });
  const paintBlocks = () => canvas(500, 500, g => { g.fillStyle = '#f5efe0'; g.fillRect(0, 0, 500, 500); for (const [c, x, y, w, h] of [['#c9302a', 150, 0, 350, 340], ['#24509a', 0, 340, 150, 160], ['#f2c12e', 440, 430, 60, 70]]) { g.fillStyle = c; g.fillRect(x, y, w, h); } g.fillStyle = '#1b1a1c'; for (const [x, y, w, h] of [[142, 0, 16, 500], [0, 332, 500, 16], [0, 160, 150, 20], [432, 340, 14, 160], [440, 420, 60, 18]]) g.fillRect(x, y, w, h); });

  // Seats and table depend on how many play and on the shape of the screen.
  function furnish(ids) {
    for (const s of seats) if (s.g) { scene.remove(s.g, s.chair); s.puffs?.forEach(p => scene.remove(p)); } if (table) scene.remove(table);
    [rx, rz] = [5.2, 3];
    const all = ids.length - 1, n = all > 3 ? 5 : all > 1 ? 3 : 1, a = rx + .28, b = rz + NEAR; // the near side comes right up to your chair
    table = M.mesh([['disc', '#4e2d1a', 0, -.2, NEAR, a, .34, b + .28], ['ring', '#74452a', 0, -.05, NEAR, rx + .13, 3.4, b + .13], ['disc', '#2a7a53', 0, 0, NEAR, rx - .06, .03, b - .06], ['cyl', '#5b3620', 0, -.85, NEAR, 1.1, 1, 1], ['cyl', '#4e2d1a', 0, -1.26, NEAR, 1.9, .12, 1.5]]);
    scene.add(table);
    // Everyone, the dealer too, is the same distance from the next one, all along the far side from your left to your right.
    // Degrees around the table: 90 is straight across from you, below 0 and above 180 is on your side.
    const rim = a => { const r = a * Math.PI / 180; return V(Math.cos(r) * (rx + .95), 0, NEAR - Math.sin(r) * (rz + NEAR + .85)); }, crowd = all + 1, first = { 1: 114, 2: 168, 3: 172 }[all] || (all === 5 ? 197 : 190);
    const walk = gap => { const o = [first]; let a = first, p = rim(a); while (o.length < crowd) { while (a > -90 && rim(a).distanceTo(p) < gap) a -= .1; p = rim(a); o.push(a); } return o; };
    let lo = 1, hi = 14; for (let i = 0; i < 24; i++) { const gap = (lo + hi) / 2; if (walk(gap)[crowd - 1] > 180 - first) lo = gap; else hi = gap; }
    const arc = walk(lo), spare = crowd >> 1; seatDealer(rim(arc.splice(spare, 1)[0]), n); // the dealer has the middle, or the place just right of it
    seats = ids.map((id, i) => {
      if (!i) return { id, stack: n === 5 ? V(3.15, 0, 3.4) : V(rx * .5, 0, rz + .5), bet: V(-rx * .42, 0, rz + .1), won: V(-rx * .3, 0, rz - .4), dealer: V(rx * .8, .06, rz * .85) };
      const at = rim(arc[i - 1]), c = at.x, facing = all % 2 === 1 && i === spare, corner = n === 5 && !facing && i > 1 && i < all, side = facing ? 0 : Math.sign(c);
      // where they lay their cards out at the end: clear of each other and of the shared cards
      const [lx, lz] = facing ? [c * (n === 5 ? .64 : .75), -2.05] : corner ? [2.95, -1.2] : n === 5 ? [4.2, 1.35] : [4.2, 1];
      const mid = V(0, 0, NEAR).sub(at).normalize(), g = M.animal(id, outfit[id][0]); g.position.copy(at); const turn = g.rotation.y = Math.atan2(mid.x, mid.z), extra = M.wear(id, ...outfit[id]); g.userData.head.add(extra); const near = Math.sin(turn) > .3 ? -1 : 1, cig = M.cigar(id, near), paw = M.HOLDERS.includes(id) ? holder(g.userData.hands.find(h => h.s === near), id, cig) : null; if (!paw) g.userData.head.add(cig); cig.visible = false; const big = BULK[id]; g.scale.setScalar(big); scene.add(g);
      // Their things lie on the line from their chair to the middle of the table, with their chips to the far side of it.
      const far = mid.x > 0 && !facing ? V(mid.z, 0, -mid.x) : V(-mid.z, 0, mid.x), spot = (d, f, y = 0) => at.clone().addScaledVector(mid, d).addScaledVector(far, f).setY(y), out = 1.65, full5 = all === 5, own = facing ? full5 ? spot(out - .55, 1.4) : spot(out, 1.45) : corner ? spot(out, full5 ? -.95 : -1.3) : spot(out, n === 5 ? 1.28 : .92); // `own` is where their chips stand, clear of everyone's cards at the end
      // Everyone has a chair of their own, standing still while they bounce.
      const chair = M.mesh(M.seat(...CLOTH[id])); chair.position.set(at.x, -.62 * big, at.z); chair.rotation.y = turn; chair.scale.setScalar(big); scene.add(chair);
      return { id, g, chair, cig, paw, lit: 0, light: 0, at, turn, beside: !facing && !corner, top: Math.max(M.BRIMS.includes(outfit[id][0]) ? 0 : EARS[id], .55 + extra.userData.top) * big, gaze: 0, gazeTo: 0, lift: 0, liftTo: 0, until: 2 + Math.random() * 7, hold: V(Math.sin(turn) * 1.32 * big, .05 + .7 * .78, Math.cos(turn) * 1.32 * big).add(at), lay: V((side || 1) * lx, 0, !facing && !corner && n === 5 ? Math.max(lz, own.z + .82) : lz), won: facing ? spot(out, -1.45) : corner ? V(side * 1.5, 0, -.8) : n < 5 ? V(side < 0 ? -2.7 : 3.2, 0, 2.45) : V(side < 0 ? -2.6 : 2.1, 0, 3.02), inn: spot(out + (facing ? 0 : .14), 0), bet: facing ? spot(out + .15, -.98) : spot(out + 1.15, 0), stack: own, dealer: corner ? full5 ? spot(out + .55, -1.15, .06) : spot(out, 1.15, .06) : spot(out + (facing ? full5 ? .7 : .78 : .5), facing ? full5 ? .8 : .98 : n === 3 ? -1.75 : -1.15, .06), hop: 0, slump: 0, look: 0 };
    });
    // The D disc and the winnings slide off any cards that will be laid out at the end, by the shortest way that stays on the table.
    const size = .8, onTable = (x, z) => (x / (rx - .4)) ** 2 + ((z - NEAR) / (rz + NEAR - .4)) ** 2 < 1;
    for (const [what, r] of [['dealer', .34], ['won', .47]]) for (const s of seats.slice(1)) for (let k = 0; k < 6; k++) {
      const p = s[what], o = seats.find(o => o.lay && Math.abs(p.x - o.lay.x) < size * 1.02 + r && Math.abs(p.z - o.lay.z) < size * .62 + r); if (!o) break;
      const w = size * 1.02 + r + .01, d = size * .62 + r + .01, ways = [[o.lay.x - w, p.z], [o.lay.x + w, p.z], [p.x, o.lay.z - d], [p.x, o.lay.z + d]].filter(q => onTable(...q)).sort((q, u) => Math.hypot(q[0] - p.x, q[1] - p.z) - Math.hypot(u[0] - p.x, u[1] - p.z)); if (!ways.length) break; [p.x, p.z] = ways[k > 2 ? ways.length - 1 : 0];
    }
  }

  // The dealer holds the pack in one paw and passes the cards out with the other. He never plays.
  const PACK = V(.36, .2, .86), REST = V(-.4, -.1, .98);
  function seatDealer({ x, z }, n) {
    if (host) scene.remove(host.g, host.tray); const big = .98, up = .3, g = M.croupier(), { hands: [right, left] } = g.userData;
    const turn = Math.atan2(-x, NEAR + 1 - z); g.position.set(x, up * big, z); g.rotation.y = turn; g.scale.setScalar(big); scene.add(g);
    left.hand.rotation.x = -Math.PI / 2; left.wrist.set(.05, -.09, -.03); left.at.copy(PACK).add(V(.2, 0, 0)); M.reach(left); right.at.copy(REST); right.to.copy(REST); M.reach(right);
    const deck = M.mesh([['box', '#efe9dc', 0, 0, 0, .5, .13, .7]], false), top = new T.Mesh(new T.PlaneGeometry(.5, .7), new T.MeshBasicMaterial({ map: face('back'), alphaTest: .5 })); top.rotation.x = -Math.PI / 2; top.position.y = .067; deck.add(top); deck.position.copy(PACK); g.add(deck);
    const tray = M.mesh(M.tray, false), out = 1.5; tray.position.set(x + Math.sin(turn) * out, 0, z + Math.cos(turn) * out); tray.rotation.y = turn; tray.scale.setScalar(.9); scene.add(tray);
    g.updateMatrixWorld(); host = { g, tray, right, big, x, z, turn, top: (.5 + 1.1 + up) * big, from: PACK.clone().add(V(0, .1, 0)).applyMatrix4(g.matrixWorld), gaze: 0, nod: .3, lean: 0, out: [], way: 0, free: 0 };
  }
  // He looks at whoever has to choose, tilting his head now and then the way dogs do, and his free paw pushes every card off the pack towards whoever gets it.
  const wait = () => dead || calm.matches || !host ? 0 : Math.max(0, host.free - clock); // seconds until everyone has their cards
  function deal(t, dt, k) {
    const { g, right } = host, { body, head } = g.userData, G = view?.G, next = calm.matches ? null : host.out.find(c => t < c.at + .16), busy = next && t > next.at - .5, s = G && !G.done && seats[G.toAct], face = busy ? Math.atan2(next.x - host.x, next.z - host.z) - host.turn : 0, to = busy ? face * .8 : !s ? 0 : s.g ? Math.atan2(s.at.x - host.x, s.at.z - host.z) - host.turn : 0;
    const ease = 1 - Math.exp(-4 * dt); host.gaze += (Math.max(-.75, Math.min(.75, to)) - host.gaze) * (calm.matches ? 1 : ease); host.nod += ((busy ? .42 : .2) - host.nod) * (calm.matches ? 1 : ease); const beat = (t + 3) % 11; host.lean += ((busy || calm.matches || beat < 7 ? 0 : t % 22 < 11 ? .2 : -.2) - host.lean) * ease; head.rotation.set(host.nod, host.gaze, host.lean); head.position.y = .5 + Math.sin(t * 2 + 4) * .015; body.scale.y = 1 + Math.sin(t * 2 + 4) * .008;
    if (busy) { const x = t - next.at, push = soft(Math.max(0, x < 0 ? 1 + x / .09 : 1 - x / .16)); host.way += (Math.max(-1.1, Math.min(1.1, face)) - host.way) * (1 - Math.exp(-22 * dt)); right.to.set(PACK.x - .14 + Math.sin(host.way) * push * .5, PACK.y + .13 - push * .06, PACK.z + .02 + Math.cos(host.way) * push * .5); } else right.to.copy(REST);
    right.at.lerp(right.to, busy ? 1 - Math.exp(-30 * dt) : k); M.reach(right);
  }

  function start(o) {
    ({ box, freeRect, labels } = o);
    try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); } catch { dead = true; return false; }
    R.debug.checkShaderErrors = false; R.setPixelRatio(sharp = Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFSoftShadowMap;
    R.domElement.setAttribute('aria-hidden', 'true'); box.prepend(R.domElement);
    R.domElement.addEventListener('webglcontextlost', () => { dead = true; o.lost(); });
    scene = new T.Scene(); scene.background = new T.Color('#2a1a12'); camera = new T.PerspectiveCamera(LENS, 1, .3, 200);
    scene.add(sky = new T.HemisphereLight('#f3f0ff', '#8c7264', 1.8));
    const sun = sunlight = new T.DirectionalLight('#ffedd2', 2.1); sun.position.set(-5, 17, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 15, bottom: -15, near: 1, far: 50 }); scene.add(sun);
    glowGeo = frameGeo(1.16, 1.56, .09, .14); glowMat = new T.MeshBasicMaterial({ color: '#ffc21a', side: T.DoubleSide });
    lodge(); dress(o.season);
    mine = M.arms('you'); for (const h of mine) scene.add(h.arm, h.hand);
    const slot = new T.MeshBasicMaterial({ color: '#74b795' });
    frames.slots = [0, 1, 2, 3, 4].map(() => { const m = new T.Mesh(frameGeo(1.05, 1.45, .035, .12), slot); scene.add(m); return m; });
    frames.focus = new T.Mesh(new T.BufferGeometry(), glowMat); frames.focus.visible = false; scene.add(frames.focus);
    { const cv = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1c2230'; g.font = '700 44px Bitter, Rockwell, serif'; g.textAlign = 'center'; g.fillText('D', 32, 49); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const w = new T.MeshLambertMaterial({ color: '#fff' }); const m = new T.Mesh(new T.CylinderGeometry(.32, .32, .1, 22), w); const top = new T.Mesh(new T.CircleGeometry(.26, 22), new T.MeshBasicMaterial({ map: t })); top.rotation.x = -Math.PI / 2; top.position.y = .055; m.add(top); m.castShadow = true; scene.add(m); button = thing(m); button.s = button.ts = 1; }
    // Drag to turn your head, as far as the wall behind you. Let go and you look back at your cards.
    let from = null; const reach = () => Math.max(110, Math.min(300, box.clientWidth / 3));
    box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; from = e.clientX - yawTo * reach(); box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (from !== null) yawTo = Math.max(-Math.PI, Math.min(Math.PI, (e.clientX - from) / reach())); });
    for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { from = null; yawTo = 0; });
    new ResizeObserver(resize).observe(box); resize(); requestAnimationFrame(loop);
    return true;
  }
  // The card font may arrive late; repaint the faces when it does.
  const refont = () => { for (const k in faces) { faces[k].dispose(); delete faces[k]; } for (const c of Object.values(cards)) c.shown = undefined; if (view) sync(view); };

  // ---------- camera ----------
  // You never leave your chair: only your head turns, and it lifts a little so you see the walls and not the floor.
  function aim(d) { const e = ELEV(), u = Math.min(1, Math.abs(yaw) / .9), down = e + (.04 - e) * u * u * (3 - 2 * u), p = camera.position.set(0, Math.sin(e) * d, Math.cos(e) * d + .4); camera.lookAt(p.x - Math.sin(yaw) * Math.cos(down), p.y - Math.sin(down), p.z - Math.cos(yaw) * Math.cos(down)); camera.updateMatrixWorld(); }
  function resize() {
    if (dead) return;
    const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const f = area = freeRect(); R.setSize(W, H);
    camera.aspect = f.w / f.h; camera.clearViewOffset(); camera.updateProjectionMatrix();
    const n = view ? view.G.players.length : 4, pts = [V(-rx, 0, 0), V(rx, 0, 0), ...[-1.6, 1.6].map(x => { const h = HERO(), e = ELEV(); return V(x * h.size, h.y - .72 * h.size * Math.cos(e), h.z + .72 * h.size * Math.sin(e)); })];
    if (host) for (const x of [-.6, .6]) pts.push(V(host.x + x, host.top, host.z));
    for (const s of seats) if (s.g) for (const x of [-.8, .8]) pts.push(V(s.at.x + x, Math.max(2.05, s.top), s.at.z));
    const y0 = yaw; yaw = 0; let lo = 9.5, hi = 90, b; // never closer than 9.5, or your own cards fill the view
    const top = 2 * (f.w > 620 && f.h > 380 ? 118 : 58) / f.h, foot = 2 * 8 / f.h, sides = 2 * 6 / f.w;
    const bounds = () => { const o = { l: 9, r: -9, t: -9, b: 9 }, v = V(0, 0, 0); for (const p of pts) { v.copy(p).project(camera); o.l = Math.min(o.l, v.x); o.r = Math.max(o.r, v.x); o.t = Math.max(o.t, v.y); o.b = Math.min(o.b, v.y); } return o; };
    for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; aim(d); b = bounds(); if (Math.max(-b.l, b.r) <= 1 - sides && b.t - b.b <= 2 - top - foot) hi = d; else lo = d; }
    fit.d = hi; aim(hi); b = bounds(); yaw = y0;
    const slack = 2 - top - foot - (b.t - b.b), mid = (b.t + b.b) / 2, want = (foot - top) / 2 - Math.max(0, slack) * .48; // any spare room goes above, so your cards stay close to you
    camera.setViewOffset(f.w, f.h, -f.x, -f.y + (want - mid) * f.h / 2, W, H); dirty = true;
  }

  // ---------- showing the game ----------
  function sync(v) {
    view = v; if (dead) return; dirty = true;
    const G = v.G, n = G.players.length, ids = G.players.map(p => p.id), key = ids.join(), hk = G.players[0].cards.join();
    if (key !== seatKey) { const first = !seatKey; seatKey = key; furnish(ids); for (const k in cards) scene.remove(cards[k].obj); cards = {}; chips.clear(); if (!first || !v.quiet) handKey = ''; resize(); }
    const fresh = handKey !== hk; handKey = hk;
    const stand = -ELEV(), hero = HERO().size, bs = BOARD().size, gap = bs * 1.1;
    // Dealing goes round the table twice, one card each time, starting left of the D. Each player picks up both cards once the second one lies still.
    const snap = calm.matches || v.quiet, fast = v.fast ? .62 : 1, gap2 = Math.max(.13, Math.min(.22, 1.6 / (n * 2))) * fast, begin = clock + .3, off = () => (Math.random() - .5) * 2, slide = to => (.42 + host.from.distanceTo(to) * .035) * fast;
    const trips = {}, stuff = seats.flatMap((s, i) => [{ x: s.stack.x, z: s.stack.z, r: .4 }, ...G.players[i].bet ? [{ x: s.bet.x, z: s.bet.z, r: .3 }] : [], ...i === G.button ? [{ x: s.dealer.x, z: s.dealer.z, r: .3 }] : []]);
    if (fresh) {
      host.out = []; host.free = 0; seats.forEach(s => { s.pick = null; });
      if (!snap && !G.done) seats.forEach((s, i) => {
        const turn = i ? s.turn : 0, mid = i ? s.inn : V(0, 0, HERO().z - .95), wide = i ? .2 : .36, order = (i - G.button - 1 + n) % n, laid = seats.filter(o => o !== s && o.inn).map(o => ({ x: o.inn.x, z: o.inn.z, r: .35 }));
        const long = slide(mid), up = begin + (n + order) * gap2 + long + .1; s.pick = { mid, from: up - .26 * fast, up, lift: .5 * fast, start: clock }; host.free = Math.max(host.free, up + .5 * fast);
        for (const k of [0, 1]) {
          const u = (k - .5) * 2, land = V(mid.x + Math.cos(turn) * u * wide + off() * .04, .05 + k * .016, mid.z - Math.sin(turn) * u * wide + off() * .05), at = begin + (k * n + order) * gap2;
          Object.assign(land, i ? { tilt: -Math.PI / 2, yaw: turn, f: Math.PI, roll: off() * .16 } : { tilt: Math.PI / 2, yaw: 0, f: 0, roll: off() * .1 }); // face down, the near edge is the one that comes up
          host.out.push({ at, x: mid.x, z: mid.z }); trips['p' + i + k] = { at, time: long, from: host.from, by: around(host.from, land, [...stuff, ...laid]), land, up, lift: .5 * fast, spin: off() * .5 + (k ? .8 : -.8) };
        }
      });
      host.out.sort((a, b) => a.at - b.at);
    }
    // Chips: tossed in front of a player, swept into the pot before the next cards come, and at the end pushed to the winner.
    const swept = chips.update(G, clock, { fresh, pace: fast }) - clock;
    // The shared cards slide out face down to their places, and are turned over one after another.
    const news = [0, 1, 2, 3, 4].filter(k => G.board[k] !== undefined && !cards['b' + k]);
    if (news.length && !snap && !fresh) {
      const g = (G.done ? .08 : .14) * fast, last = clock + .1 + swept + (news.length - 1) * g + .5 * fast; host.out = [];
      news.forEach((k, j) => { const land = Object.assign(V((k - 2) * gap, .06, BOARD().z), { tilt: -Math.PI / 2, yaw: 0, f: Math.PI, roll: 0 }), at = clock + .1 + swept + j * g; host.out.push({ at, x: land.x, z: land.z }); trips['b' + k] = { at, time: .5 * fast, from: host.from, by: around(host.from, land, stuff), land, up: last + j * .1 * fast, lift: .34 * fast, spin: off() * .9, turned: true }; host.free = Math.max(host.free, last + j * .1 * fast + .34 * fast); });
    }
    const show = (k, c, x, y, z, tilt, size, open, mark, yaw = 0, roll = 0, seat = null) => {
      const o = card(k), isNew = o.shown === undefined && !o.seen;
      if (fresh || isNew) { o.p.copy(host.from); o.s = .4; o.tilt = -Math.PI / 2; o.f = Math.PI; o.wait = 0; o.trip = trips[k] || null; o.obj.scale.setScalar(.001); o.seen = 1; }
      if (k[0] === 'p' && (G.done || G.players[k[1]].folded)) o.trip = null; // it goes on from wherever it is
      if (!o.trip && seat && o.down && o.t.y < .2) o.wait = calm.matches || v.quiet ? 0 : .28; // let the head come up first
      o.down = !seat; o.fold = null;
      if (o.shown !== c || !o.front.material.map) { o.shown = c; o.front.material.map = face(c); o.back.material.map = face('back'); o.front.material.needsUpdate = true; }
      o.t.set(x, y + (mark === 'win' && k[0] === 'b' ? .07 : 0), z); o.tTilt = tilt; o.tYaw = yaw; o.tRoll = roll; o.seat = seat; o.ts = size; o.tf = open ? 0 : Math.PI;
      const tint = mark === 'dim' ? '#9aa3a8' : '#ffffff'; o.front.material.color.set(tint); o.back.material.color.set(tint); o.won = mark === 'win'; o.glow.visible = o.won && !o.trip;
    };
    const cardSize = open => open ? .8 : .78;
    const grip = (s, size) => ({ side: size * .33, tilt: .12, yaw: s.turn, at: s.hold }); // tipped back a little, the way you hold cards to read them
    const mark = c => v.five ? (v.five.has(c) ? 'win' : 'dim') : '';
    G.players.forEach((p, i) => p.cards.forEach((c, k) => {
      if (!i) return show('p0' + k, c, (k - .5) * hero * 1.05, HERO().y, HERO().z + k * .01, stand, hero, true, p.folded ? 'dim' : mark(c));
      // Still in: held in both paws, faces to themselves. Folded: face down on the table. At the end: laid out face up for all to see.
      const s = seats[i], down = p.folded, size = cardSize(G.done), key = 'p' + i + k, u = (k - .5) * 2;
      if (G.done) { show(key, c, s.lay.x + u * size * .52, .06 + .7 * size * Math.sin(SHOW), s.lay.z, -Math.PI / 2 + SHOW, size, true, p.folded ? 'dim' : mark(c)); cards[key].fold = s; return; }
      if (down) { show(key, c, s.inn.x + (k - .5) * size * .9, .05 + k * .02, s.inn.z + k * .06, -Math.PI / 2, size * .85, false, 'dim', 0, (k - .5) * -.3); cards[key].fold = s; return; }
      const { side, tilt, yaw, at } = grip(s, size), off = u * side;
      show(key, c, at.x + Math.cos(yaw) * off + Math.sin(yaw) * k * .03, at.y, at.z - Math.sin(yaw) * off + Math.cos(yaw) * k * .03, tilt, size, false, mark(c), yaw, -u * .12, s);
    }));
    const bz = BOARD().z;
    frames.slots.forEach((m, k) => { m.position.set((k - 2) * gap, .03, bz); m.rotation.x = -Math.PI / 2; m.scale.setScalar(bs); });
    for (let k = 0; k < 5; k++) if (G.board[k] !== undefined) show('b' + k, G.board[k], (k - 2) * gap, .06 + .7 * bs * Math.sin(LEAN()), bz, -Math.PI / 2 + LEAN(), bs, true, mark(G.board[k])); else if (cards['b' + k]) { scene.remove(cards['b' + k].obj); delete cards['b' + k]; }

    if (G.done) chips.payout(G, Math.max(clock + swept, host.free) + (G.result.showdown ? .8 : .15) * fast, fast); // first you see who won
    if (snap) chips.finish(); still = false;
    const potAt = POT();
    button.t.copy(seats[G.button].dealer); if (fresh && v.quiet) button.p.copy(button.t);

    seats.forEach((s, i) => { if (!s.g) return; const p = G.players[i]; s.slumpTo = p.folded && !G.done ? 1 : 0; s.win = G.done && G.result.won[i] > 0; const free = p.folded || s.win; if (free && !s.free) s.light = v.quiet || calm.matches ? 0 : 1.5; s.free = free; s.reads = !G.done && !p.folded; s.now = !G.done && !v.focus && G.toAct === i; });
    // Paws go to the lower corners of the cards, or rest on the table after a fold.
    seats.forEach((s, i) => {
      if (G.done || G.players[i].folded) s.pick = null;
      if (!i) return myHands();
      const p = G.players[i], hands = s.g.userData.hands;
      hands.forEach((h, j) => {
        const u = j ? 1 : -1;
        if (p.folded || G.done) h.to.copy(h.rest);
        else {
          const size = cardSize(false), { side, tilt, yaw, at } = grip(s, size);
          s.grab = { x: side + size * .47, y: -size * (s.id === 'owl' ? .22 : .38), size, tilt }; corner(h.to, s, u, at, tilt, s.grab.y, .06);
        }
        if ((v.quiet || calm.matches) && !(s.on && s.paw?.h === h)) { h.at.copy(h.to); M.reach(h); }
      });
    });
    const F = frames.focus; F.visible = !!v.focus && !(v.focus === 'hero' && wait() > .05); // nothing to point at before the cards are up
    if (v.focus) {
      const [w, h] = { hero: [hero * 2.2, hero * 1.58], board: [gap * 5 + .25, bs * 1.65], pot: [3, 1.35] }[v.focus]; F.geometry.dispose(); F.geometry = frameGeo(w, h, .11, .22);
      if (v.focus === 'hero') { F.position.set(0, HERO().y - .02, HERO().z - .02); F.rotation.x = stand; } else { F.position.set(v.focus === 'pot' ? -.2 : 0, .06, v.focus === 'pot' ? potAt.z : bz); F.rotation.x = -Math.PI / 2; }
    }
    if (v.quiet || calm.matches) { for (const o of [...Object.values(cards), button]) { o.wait = 0; o.p.copy(o.t); o.tilt = o.tTilt; o.f = o.tf; o.s = o.ts; } }
    place(potAt);
  }

  // Where a paw takes hold of the two cards, seen from its owner.
  const bend = new T.Euler(0, 0, 0, 'YXZ'), UPRIGHT = V(0, 1, 0), mid = V(0, 0, 0), grabbed = V(0, 0, 0);
  function corner(out, s, u, at, tilt, y, z, wide = 1) { return out.set(u * s.grab.x * wide, y, z).applyEuler(bend.set(tilt, s.turn, 0)).add(at).sub(s.at).applyAxisAngle(UPRIGHT, -s.turn).divideScalar(s.g.scale.x); }
  // Both paws come down on the cards and bring them up. Before that they rest.
  function pickUp(s, h, u, k) {
    const { mid: down, from, up, lift } = s.pick, a = soft(part(from, up - from)), v = soft(part(up, lift)), { tilt, size, y } = s.grab;
    if (!a) { h.at.lerp(h.rest, k); return; }
    mid.set(lerp(down.x, s.hold.x, v), lerp(.06, s.hold.y, Math.sin(v * Math.PI / 2)), lerp(down.z, s.hold.z, v)); corner(grabbed, s, u, mid, lerp(-Math.PI / 2, tilt, v), lerp(size * .12, y, v), lerp(.12, .06, v), lerp(.8, 1, v));
    if (a < 1) { h.at.lerpVectors(h.rest, grabbed, a); h.at.y += Math.sin(a * Math.PI) * .12; } else h.at.copy(grabbed);
  }
  // Your own hands do the same: down from the last cards, forward to the new ones, and back up with them.
  function myHands() {
    const { size, y, z } = HERO(), e = ELEV(), low = GRAB * size, P = seats[0].pick, one = P ? soft(part(P.start, .3)) : 0, a = P ? soft(part(P.from, P.up - P.from)) : 0, v = P ? soft(part(P.up, P.lift)) : 1;
    for (const h of mine) {
      const held = V(h.s * size * 1.02, y - low * Math.cos(e), z + low * Math.sin(e)); let tilt = -e;
      if (P && v < 1) { const rest = V(h.s * size * 1.15, .02, z + .75), grab = V(h.s * size * .98, .12, P.mid.z + size * .5); const p = held.clone().lerp(rest, one).lerp(grab, a); p.x = lerp(p.x, held.x, v); p.z = lerp(p.z, held.z, v); p.y = lerp(p.y, held.y, Math.sin(v * Math.PI / 2)) + Math.sin(a * Math.PI) * .1; held.copy(p); tilt = lerp(lerp(-e, -1.15, Math.max(one, a)), -e, v); }
      M.hold(h, held, tilt, size / 1.5);
    }
    if (P && v === 1) seats[0].pick = null;
  }

  // Name tags and moves are ordinary text, pinned above the 3D spots.
  function place(potAt = POT()) {
    const f = V(0, 0, 0), W = box.clientWidth, H = box.clientHeight;
    const pin = (el, x, y, z, ax, ay) => { if (!el) return; f.set(x, y, z).project(camera); const w = el.offsetWidth, px = Math.max((area?.x || 0) + 4, Math.min((area ? area.x + area.w : W) - w - 4, (f.x + 1) / 2 * W - w * ax)); el.style.marginTop = el.style.marginLeft = ""; el.style.transform = `translate(${Math.round(px)}px,${Math.round(Math.max(ay === 1 && area ? area.y + 6 : -1e4, (1 - f.y) / 2 * H - el.offsetHeight * ay))}px)`; };
    seats.forEach((s, i) => { if (!s.g) return; const { tag, did } = labels(i); pin(tag, s.at.x, s.top, s.at.z, .5, 1); const G = view.G, down = G.players[i].folded; if (G.done) pin(did, s.lay.x, 1, s.lay.z - .36, .5, 1); else if (s.beside && !down) pin(did, s.bet.x * 1.13, 0, s.bet.z + .25, .5, 0); else pin(did, s.inn.x, 0, s.inn.z - (down ? 0 : .1), .5, down ? .5 : .85); });
    pin(labels(-1).tag, host.x, host.top, host.z, .5, 1);
    const me = labels(0); const h = HERO(); pin(me.tag, -h.size * 1.42, h.y, h.z, 1, .5); pin(me.did, h.size * 1.42, h.y, h.z, 0, .5); { const b = BOARD(); pin(me.pot, -.35, .1 + 1.4 * b.size * Math.sin(LEAN()), b.z - .7 * b.size * Math.cos(LEAN()), 0, 1); } // just above the top edge of the shared cards
    // on a small screen, the dealer's tag slides a little sideways to fit between its neighbours, or goes away if there is no room
    { const el = labels(-1).tag, r = el?.offsetWidth ? el.getBoundingClientRect() : null; if (r) { let l = 0, g = 0, room = [-1e4, 1e4]; seats.forEach((o, i) => { const e = i && labels(i).tag; if (!e || !e.offsetWidth) return; const q = e.getBoundingClientRect(); if (q.bottom < r.top - 1 || q.top > r.bottom + 1) return; if (o.at.x < host.x) { l = Math.max(l, q.right + 2 - r.left); room[0] = Math.max(room[0], q.right); } else { g = Math.max(g, r.right + 2 - q.left); room[1] = Math.min(room[1], q.left); } }); const tight = room[1] - room[0] < r.width + 4; el.style.visibility = tight || Math.max(l, g) > r.width * .4 ? 'hidden' : ''; el.style.marginLeft = l || g ? l - g + 'px' : ''; } }
    // nudge moves apart where a small screen brings them together
    const pot = me.pot && me.pot.offsetWidth ? me.pot.getBoundingClientRect() : null;
    // no move may hang over the shared cards from above
    const at = box.getBoundingClientRect().left, edge = x => { const b = BOARD(); f.set(x * b.size, .1 + 1.4 * b.size * Math.sin(LEAN()), b.z - .7 * b.size * Math.cos(LEAN())).project(camera); return at + (f.x + 1) / 2 * W; }, row = [edge(-2.8), edge(2.8)];
    for (const kind of ['did', 'tag']) {
    const pills = [...seats.slice(1).map((s, i) => labels(i + 1)[kind]), labels(-1)[kind]].filter(e => e && e.textContent && e.offsetWidth && e.style.visibility !== 'hidden').map(e => ({ e, r: e.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top);
    pills.forEach((a, i) => { a.y = 0; for (const b of pills.slice(0, i)) if (a.r.left < b.r.right && a.r.right > b.r.left) { const o = b.r.bottom + b.y + 1 - (a.r.top + a.y); if (o > 0) a.y += o; } if (kind === 'did' && pot && !view.G.done && a.r.left < row[1] && a.r.right > row[0] && a.r.top + a.y < pot.bottom && a.r.bottom + a.y > pot.bottom) a.y = pot.bottom - a.r.bottom;
      if (kind === 'did' && pot && a.r.left < pot.right && a.r.right > pot.left && a.r.top + a.y < pot.bottom && a.r.bottom + a.y > pot.top) a.e.style.marginLeft = (a.r.left + a.r.right < pot.left + pot.right ? pot.left - a.r.right - 3 : pot.right - a.r.left + 3) + 'px'; // sideways: the shared cards are right below
      a.e.style.marginTop = a.y ? a.y + 'px' : ''; });
    }
    if (pot) for (const t of seats.slice(1).map((s, i) => labels(i + 1).tag)) { const r = t?.offsetWidth ? t.getBoundingClientRect() : null; if (r && r.right > pot.left && r.left < pot.left && r.bottom > pot.top && r.top < pot.bottom) me.pot.style.marginLeft = r.right - pot.left + 3 + 'px'; } // the pot makes room for a name tag
    // and a move that still touches a name tag steps off it, whichever way is shorter
    const shown = e => e && e.textContent && e.offsetWidth, tags = seats.map((s, i) => labels(i).tag).filter(shown).map(e => e.getBoundingClientRect());
    seats.forEach((s, i) => { const e = i && labels(i).did; if (!shown(e)) return; const touch = () => { const r = e.getBoundingClientRect(); return tags.some(q => r.left < q.right && r.right > q.left && r.top < q.bottom + 1 && r.bottom > q.top); };
      if (view.G.done && s.lay.z > BOARD().z - 1.8 && touch()) pin(e, s.lay.x, 0, s.lay.z + .55, .5, 0); // no room above the cards laid out at the end: go below them
      for (const q of tags) { const r = e.getBoundingClientRect(), x = Math.min(r.right - q.left, q.right - r.left), y = Math.min(r.bottom - q.top, q.bottom - r.top); if (x <= 0 || y <= 0) continue;
      if (x < y) e.style.marginLeft = (parseFloat(e.style.marginLeft) || 0) + (r.left + r.right > q.left + q.right ? x + 2 : -x - 2) + 'px'; else e.style.marginTop = (parseFloat(e.style.marginTop) || 0) + (r.top + r.bottom > q.top + q.bottom ? y + 2 : -y - 2) + 'px'; } });
    if (shown(me.did)) seats.forEach((s, i) => { const e = i && labels(i).did; if (!shown(e)) return; const r = me.did.getBoundingClientRect(), q = e.getBoundingClientRect(); if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) me.did.style.marginTop = (parseFloat(me.did.style.marginTop) || 0) + q.bottom - r.top + 2 + 'px'; });
  }

  // Eyes stay on their own cards. Every so often one looks up at somebody, then back down.
  function glance(s, i, t) {
    if (t < s.until) return;
    if (s.gazeTo || s.liftTo) { s.gazeTo = s.liftTo = 0; s.until = t + 4 + Math.random() * 7; return; }
    const others = seats.filter((o, j) => j && j !== i), who = others[Math.floor(Math.random() * others.length)], way = who && Math.random() < .75 ? Math.atan2(who.at.x - s.at.x, who.at.z - s.at.z) - s.turn : (Math.random() - .5) * 1.2;
    s.gazeTo = Math.max(-.6, Math.min(.6, way)); s.liftTo = -.24 - Math.random() * .1; s.until = t + 1 + Math.random() * 1.2;
  }

  // An animal that is done with its cards leans back with a cigar: whoever folded, and whoever won. Little puffs drift up from the tip.
  const puffGeo = new T.IcosahedronGeometry(1, 0), tip = V(0, 0, 0), PUFFS = 4;
  function smoke(s, i, dt, t) {
    const on = s.on && (calm.matches || !s.paw || s.paw.h.at.y > .4); // a paw is up before there is a cigar in it
    s.lit = calm.matches ? +on : Math.max(0, Math.min(1, s.lit + (on ? dt * 4 : -dt * 7))); s.cig.visible = s.lit > 0; if (!s.lit && !s.puffs) return;
    s.cig.scale.setScalar(Math.max(.01, s.lit) * (s.paw ? 1.3 : 1));
    s.puffs ??= Array.from({ length: PUFFS }, () => { const m = new T.Mesh(puffGeo, new T.MeshLambertMaterial({ color: '#efe9e2', transparent: true, opacity: 0, depthWrite: false, flatShading: true })); m.visible = false; m.userData.from = V(0, 0, 0); m.userData.u = 1; scene.add(m); return m; });
    s.puffs.forEach((m, k) => {
      const d = m.userData, u = (t * .3 + k / PUFFS + i * .13) % 1;
      if (u < d.u) { d.live = s.lit === 1; s.cig.updateWorldMatrix(true, false); d.from.copy(tip.set(0, .02, .54)).applyMatrix4(s.cig.matrixWorld); } d.u = u; m.visible = d.live && u > .02; if (!m.visible) return;
      m.position.set(d.from.x + Math.sin(u * 5 + k * 2 + i) * .1 * u, d.from.y + u * 1.05, d.from.z - u * .12); m.scale.setScalar(.04 + u * .17); m.rotation.set(u * 2 + k, u * 3, k); m.material.opacity = .8 * Math.min(1, u * 8) * (1 - u) ** .8;
    });
  }

  // The hare's cigar is in its paw: held up beside its face, and every few seconds brought to its mouth.
  const lips = V(0, 0, 0), held = V(0, 0, 0), aimed = new T.Euler(0, 0, 0, 'YXZ');
  function holder(h, id, cig) { cig.position.set(0, 0, -M.PINCH); cig.rotation.set(0, 0, 0); h.hand.add(cig); return { h, id, open: h.hand.geometry, shut: M.grasp(id, h.s), wrist: h.wrist.clone(), up: V(0, 0, 0) }; }
  function lift(s, i, t) {
    const { h, id, open, shut, wrist, up } = s.paw, closed = s.lit > 0 || s.on && calm.matches; if (closed !== s.paw.closed) { s.paw.closed = closed; h.hand.geometry = closed ? shut : open; if (!closed) { h.wrist.copy(wrist); h.hand.rotation.set(0, 0, 0); } }
    if (!s.on) return h.to;
    const beat = calm.matches ? 0 : (t + i) % 7, sip = T.MathUtils.smoothstep(beat, 4, 4.8) * (1 - T.MathUtils.smoothstep(beat, 6, 6.8)), { head } = s.g.userData, [x, y, z] = M.MOUTH[id]; head.updateMatrix();
    aimed.set(-.42 + .3 * sip, h.s * .5 + s.gaze * sip, 0, 'YXZ'); lips.set(x * h.s, y, z).applyMatrix4(head.matrix); held.set(h.s * .46, .7, .76).lerp(lips, sip); up.set(0, 0, M.PINCH).applyEuler(aimed).add(held);
    if (closed) { h.hand.rotation.copy(aimed); h.wrist.set(M.WRISTS[0] * h.s, M.WRISTS[1], M.WRISTS[2]).applyEuler(aimed); }
    return up;
  }

  const mm = new T.Matrix4(), vv = V(1, 1, 1); let sharp = 1, pace = 16, frame = 0;
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop);
    if (paused || calm.matches && !dirty) { last = now; return; }
    // On a busy or slower computer, draw a little less sharply instead of stuttering.
    pace += (Math.min(100, now - last || 16) - pace) * .03; if (pace > 25 && clock > 4 && sharp > 1) { sharp = Math.max(1, sharp - .5); pace = 16; R.setPixelRatio(sharp); resize(); }
    R.shadowMap.needsUpdate = calm.matches || frame++ % 2 === 0; // shadows every other frame is plenty
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt; const t = calm.matches ? 0 : clock;
    if (Math.abs(yawTo - yaw) > .0005) { yaw += (yawTo - yaw) * (1 - Math.exp(-8 * dt)); dirty = true; } else yaw = yawTo;
    aim(fit.d); if (dirty) { place(); box.classList.toggle('away', Math.abs(yaw) > .1); } dirty = false;
    for (const k in cards) glide(cards[k], dt); drawChips(dt); glide(button, dt, 5);
    glowMat.color.setHSL(.122, 1, .55 + Math.sin(t * 4) * .07);
    seats.forEach((s, i) => {
      if (!s.g) return; const { body, head } = s.g.userData, k = calm.matches ? 1 : 1 - Math.exp(-6 * dt);
      s.slump += (s.slumpTo - s.slump) * (s.slumpTo ? k : Math.min(1, k * 2.6));
      const jump = s.win ? Math.abs(Math.sin(t * 6)) * .45 : s.now ? Math.abs(Math.sin(t * 5)) * .12 : 0;
      s.g.position.y = jump; body.scale.y = 1 + Math.sin(t * 2 + i * 1.7) * .015 - s.slump * .03;
      head.position.y = .5 - s.slump * .08 + Math.sin(t * 2 + i * 1.7) * .02; if (!calm.matches) glance(s, i, t); const ease = 1 - Math.exp(-5 * dt); s.gaze += (s.gazeTo - s.gaze) * ease; s.lift += (s.liftTo - s.lift) * ease; s.nod = (s.nod ?? .3) + ((s.reads ? .32 : s.free ? .06 : .16) - (s.nod ?? .3)) * ease; head.rotation.set(Math.max(-.18, s.nod + s.lift), s.gaze, 0); if (s.free) s.light -= dt; s.on = s.free && s.light <= 0;
      if (s.pick && clock >= s.pick.up + s.pick.lift) s.pick = null;
      for (const h of s.g.userData.hands) { if (s.pick) pickUp(s, h, h === s.g.userData.hands[0] ? -1 : 1, k); else h.at.lerp(s.paw?.h === h ? lift(s, i, t) : h.to, k); M.reach(h); } smoke(s, i, dt, t);
    });
    if (seats[0]?.pick) myHands();
    if (host) deal(t, dt, calm.matches ? 1 : 1 - Math.exp(-6 * dt));
    flames.forEach(({ f, h, y }, i) => { const k = 1 + Math.sin(t * (7 + i) + i * 2) * .13 + Math.sin(t * 13 + i) * .06; f.scale.y = h * k; f.rotation.z = Math.sin(t * (3 + i * .7) + i) * .09; f.position.y = y + h * k / 2; });
    glow.intensity = Seasons.LOOK[season].fire ? 34 + Math.sin(t * 9) * 4 + Math.sin(t * 23) * 3 : 9; swing.rotation.z = Math.sin(t * 3.1) * .13;
    const F = Seasons.LOOK[season].falls; // what drifts past the window; in summer, fireflies wander and blink instead
    for (let i = 0; i < 46; i++) {
      const x = -6.3 + (i * 1.618 % 1) * 4.4, y = F.speed ? 6.85 - (i * .37 + t * F.speed * (.35 + i % 5 * .07)) % 4.3 : 2.7 + (i * .37) % 2.4 + Math.sin(t * .5 + i) * .25;
      const k = F.speed ? F.size : i > 15 ? 0 : F.size * Math.max(0, Math.sin(t * 1.3 + i * 1.9)); mm.makeRotationZ(F.size > 1.5 ? t * (i % 2 ? 1 : -1) + i : 0); mm.scale(vv.set(k, F.size > 1.5 ? k * .62 : k, 1)); mm.setPosition(x + Math.sin(t + i) * (F.size > 1.5 ? .25 : .12), GROUND + y, -8.88); snow.setMatrixAt(i, mm);
    } snow.instanceMatrix.needsUpdate = true;
    R.render(scene, camera);
  }
  return { start, sync, wait, dress, pause: v => { paused = v; }, resize, refont, info: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, d: fit.d }) };
})();
