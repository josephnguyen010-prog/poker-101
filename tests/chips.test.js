// The chips on the table always add up to what the game says, whatever happens in a hand.
const test = require('node:test'), assert = require('node:assert');
const Chips = require('../js/chips.js'), E = require('../js/engine.js');
const worth = counts => counts.reduce((t, n, i) => t + n * Chips.VALUES[i], 0);

test('a stack is worth what it should be, in whole chips, and is never huge', () => {
  for (let a = 0; a <= 6000; a++) { const c = Chips.bank(a); assert(c.every(n => Number.isInteger(n) && n >= 0), `${a}: ${c}`); assert.equal(worth(c), a); assert(c.reduce((x, y) => x + y) < 40, `${a}: ${c}`); }
});
for (const n of [2, 4, 6]) test(`${n} players: chips follow the game`, () => {
  const T = Chips.table(); let button = 0, now = 0, stacks = Array(n).fill(1000), most = 0;
  for (let h = 0; h < 400; h++) {
    stacks = stacks.map(s => s < 20 || h % 50 === 0 ? 1000 + h % 7 : s);
    const G = E.newHand({ players: stacks.map((stack, i) => ({ id: 'p' + i, name: 'p' + i, stack })), button: button = (button + 1) % n }); let fresh = true;
    const look = () => {
      now += Math.random() * 1.5; // sometimes the next thing happens while chips still move
      const total = [...T.all].reduce((t, c) => t + c.v, 0), end = T.update(G, now, { fresh }); fresh = false; assert(end >= now);
      if (G.done) { T.payout(G, end); T.payout(G, end); }
      G.players.forEach((p, i) => {
        assert.equal(T.sum('own' + i), p.stack - (G.done ? G.result.won[i] : 0)); assert.equal(T.sum('bet' + i), G.done ? 0 : p.bet); assert.equal(T.sum('win' + i), G.done ? G.result.won[i] : 0);
      });
      assert.equal(T.sum('pot'), G.done ? 0 : G.players.reduce((t, p) => t + p.total - p.bet, 0)); const n = {}; for (const c of T.all) most = Math.max(most, n[c.v] = (n[c.v] || 0) + 1);
      // No two chips end up in the same place, and nobody leaves before they arrived.
      const spots = new Set(); for (const c of T.all) { const e = c.legs.at(-1) || c.at, k = [e.pile.key, e.col, e.high].join(); assert(!spots.has(k), k); spots.add(k); c.legs.forEach((l, i) => i && assert(l.at >= c.legs[i - 1].at + c.legs[i - 1].time - 1e-9)); }
      return total;
    };
    look();
    while (!G.done) {
      if (G.pending) E.deal(G); else { const l = E.legal(G), x = Math.random(); E.act(G, x < .15 && !l.canCheck ? 'fold' : x < .4 && l.canRaise ? 'raise' : l.canCheck ? 'check' : 'call', Math.random() < .05 ? l.max : l.min + Math.floor(Math.random() * 60)); }
      if (Math.random() < .9 || G.done) look(); // "Skip to the end" jumps over several steps
      if (Math.random() < .3) for (const c of T.all) while (c.legs.length && c.legs[0].at + c.legs[0].time <= now) c.at = c.legs.shift();
    }
    if (h % 9 === 0) T.finish(); stacks = G.players.map(p => p.stack);
  }
  console.log(n, 'players, most chips of one color at once:', most); assert(most <= 200); // js/scene.js draws up to 200 of each
});
