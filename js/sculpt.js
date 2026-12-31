// Low-poly shapes for hands, paws and animals: overlapping blobs join into one body, which is then covered in flat faces.
//   ball(colour, [x,y,z], [rx,ry,rz], options)       an egg shape
//   limb(colour, [from], [to], r1, r2, options)      a tapered finger or leg
// options: k how softly it melts in, turn [x,y,z] or long/face directions, cut (carve out), paint (colour only)
const Sculpt = (() => {
  if (typeof THREE === 'undefined') return null;
  const T = THREE, inv = (o = {}) => {
    const q = new T.Quaternion();
    if (o.long) { const y = new T.Vector3(...o.long).normalize(), z = new T.Vector3(...o.face), x = new T.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y); q.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
    else if (o.turn) q.setFromEuler(new T.Euler(...o.turn)); else return null;
    return new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q.invert())).elements;
  };
  const rgb = c => { const t = new T.Color(c); return [t.r, t.g, t.b]; };
  const ball = (color, c, r, o = {}) => { const m = inv(o), big = Math.max(...r); return { k: .08, ...o, col: rgb(color), lo: c.map(v => v - big), hi: c.map(v => v + big), d(x, y, z) {
    x -= c[0]; y -= c[1]; z -= c[2]; if (m) { const a = m[0] * x + m[3] * y + m[6] * z, b = m[1] * x + m[4] * y + m[7] * z; z = m[2] * x + m[5] * y + m[8] * z; x = a; y = b; }
    x /= r[0]; y /= r[1]; z /= r[2]; const n = Math.sqrt(x * x + y * y + z * z), g = Math.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); return g < 1e-6 ? -Math.min(...r) : n * (n - 1) / g;
  } }; };
  const limb = (color, a, b, r1, r2 = r1, o = {}) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], uu = ux * ux + uy * uy + uz * uz, big = Math.max(r1, r2); return { k: .06, ...o, col: rgb(color), lo: a.map((v, i) => Math.min(v, b[i]) - big), hi: a.map((v, i) => Math.max(v, b[i]) + big), d(x, y, z) {
    x -= a[0]; y -= a[1]; z -= a[2]; const h = Math.max(0, Math.min(1, (x * ux + y * uy + z * uz) / uu)); x -= h * ux; y -= h * uy; z -= h * uz; return Math.sqrt(x * x + y * y + z * z) - r1 - (r2 - r1) * h;
  } }; };

  const out = [0, 0, 0];
  function dist(ps, x, y, z) { let d = 9; for (const p of ps) { if (p.paint) continue; const e = p.d(x, y, z), k = p.k; if (p.cut) { const h = Math.max(0, k - Math.abs(d + e)) / k; d = Math.max(d, -e) + h * h * k / 4; } else { const h = Math.max(0, k - Math.abs(d - e)) / k; d = Math.min(d, e) - h * h * k / 4; } } return d; }
  function shade(ps, x, y, z) {
    let d = 9, r = 0, g = 0, b = 0;
    for (const p of ps) {
      const e = p.d(x, y, z), k = p.k; let w;
      if (p.paint) w = (p.amount ?? 1) * Math.max(0, Math.min(1, .5 - e / k));
      else if (p.cut) { w = p.stain ? Math.max(0, Math.min(1, 1 - Math.abs(d + e) / k)) * (d < -e + k ? 1 : 0) : 0; const h = Math.max(0, k - Math.abs(d + e)) / k; d = Math.max(d, -e) + h * h * k / 4; }
      else { w = Math.max(0, Math.min(1, .5 + (d - e) / (2 * k))); const h = Math.max(0, k - Math.abs(d - e)) / k; d = Math.min(d, e) - h * h * k / 4; }
      r += (p.col[0] - r) * w; g += (p.col[1] - g) * w; b += (p.col[2] - b) * w;
    }
    out[0] = r; out[1] = g; out[2] = b; return out;
  }

  // Cover the shape with a net of flat squares. A bigger cell means fewer, chunkier faces.
  function skin(all, cell = .14) {
    const solid = all.filter(p => !p.paint && !p.cut), lo = [0, 1, 2].map(i => Math.min(...solid.map(p => p.lo[i])) - cell * 2), n = [0, 1, 2].map(i => Math.ceil((Math.max(...solid.map(p => p.hi[i])) + cell * 2 - lo[i]) / cell) + 1);
    const [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => i + nx * (j + ny * k), B = 6, near = new Map(), room = B * cell * 1.9;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const mx = lo[0] + (i + B / 2) * cell, my = lo[1] + (j + B / 2) * cell, mz = lo[2] + (k + B / 2) * cell, far = dist(all, mx, my, mz), close = Math.abs(far) < room;
      // Only the blobs that can reach this block matter inside it.
      const ps = close ? all.filter(p => { let out = 0; for (const [c, m] of [[0, mx], [1, my], [2, mz]]) out = Math.max(out, p.lo[c] - m, m - p.hi[c]); return out < room * .75 + p.k * 1.5; }) : null; if (close) near.set(i / B + 1000 * (j / B + 1000 * (k / B)), ps);
      for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) v[at(a, b, c)] = close ? dist(ps, lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell) : far;
    }
    const id = new Int32Array(v.length).fill(-1), pos = [], idx = [], e = cell * .4;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let x = 0, y = 0, z = 0, m = 0; const o = at(i, j, k);
      const edge = (a, b, ax, ay, az, dx, dy, dz) => { const p = v[a], q = v[b]; if (p < 0 !== q < 0) { const t = p / (p - q); x += ax + dx * t; y += ay + dy * t; z += az + dz * t; m++; } };
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(o + a * nx + b * nx * ny, o + 1 + a * nx + b * nx * ny, 0, a, b, 1, 0, 0); edge(o + a + b * nx * ny, o + nx + a + b * nx * ny, a, 0, b, 0, 1, 0); edge(o + a + b * nx, o + nx * ny + a + b * nx, a, b, 0, 0, 0, 1); }
      if (!m) continue; const ps = near.get((i / B | 0) + 1000 * ((j / B | 0) + 1000 * (k / B | 0))) || all;
      x = lo[0] + (i + x / m) * cell; y = lo[1] + (j + y / m) * cell; z = lo[2] + (k + z / m) * cell;
      let gx, gy, gz; for (let s = 0; s < 2; s++) { const p = dist(ps, x + e, y - e, z - e), q = dist(ps, x - e, y - e, z + e), r = dist(ps, x - e, y + e, z - e), u = dist(ps, x + e, y + e, z + e); gx = p - q - r + u; gy = r - p - q + u; gz = q - p - r + u; const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (s) break; const d = Math.max(-cell, Math.min(cell, dist(ps, x, y, z))) * .8; x -= gx * d; y -= gy * d; z -= gz * d; }
      id[o] = pos.length / 3; pos.push(x, y, z);
    }
    const quad = (a, b, c, d, f) => f ? idx.push(a, b, c, a, c, d) : idx.push(a, d, c, a, c, b), X = 1, Y = nx, Z = nx * ny;
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = at(i, j, k), s = v[o] < 0;
      if (s !== v[o + X] < 0) quad(id[o - Y - Z], id[o - Z], id[o], id[o - Y], s); if (s !== v[o + Y] < 0) quad(id[o - X - Z], id[o - X], id[o], id[o - Z], s); if (s !== v[o + Z] < 0) quad(id[o - X - Y], id[o - Y], id[o], id[o - X], s);
    }
    // Every face gets one colour, picked at its middle.
    const P = [], C = [], v3 = new T.Vector3();
    for (let q = 0; q < idx.length; q += 6) { v3.set(0, 0, 0); for (const n of [0, 1, 2, 5]) { const a = idx[q + n] * 3; v3.x += pos[a] / 4; v3.y += pos[a + 1] / 4; v3.z += pos[a + 2] / 4; } const [r, g, b] = shade(all, v3.x, v3.y, v3.z); for (let n = 0; n < 6; n++) { const a = idx[q + n] * 3; P.push(pos[a], pos[a + 1], pos[a + 2]); C.push(r, g, b); } }
    return flat(P, C);
  }
  function flat(P, C) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }
  // The same shape seen in a mirror, for the other hand.
  function flip(g) { const p = g.attributes.position.array, P = []; for (let i = 0; i < p.length; i += 9) for (const k of [0, 6, 3]) P.push(-p[i + k], p[i + k + 1], p[i + k + 2]); return flat(P, g.attributes.color.array); }
  const join = (...gs) => flat(gs.flatMap(g => [...g.attributes.position.array]), gs.flatMap(g => [...g.attributes.color.array]));
  return { ball, limb, skin, flip, join, flat };
})();
