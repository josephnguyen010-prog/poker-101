// Run with: node --test tests/
const test = require('node:test'), assert = require('node:assert');
const E = require('../js/engine.js'), C = require('../js/coach.js');
const S = s => E.score(E.cards(s));
const mk = (stacks, button = 0, rig) => E.newHand({ players: stacks.map((stack, i) => ({ id: ['you', 'owl', 'fox', 'bear', 'hare', 'tortoise'][i], name: 'P' + i, stack })), button, rig });
const run = G => { while (!G.done && G.pending) E.deal(G); };

test('hands rank in the right order', () => {
  const order = ['Ah Kd 9c 7s 4h', '2h 2d 9c 7s 4h', '3h 3d 2c 2s 4h', '2h 2d 2c 7s 4h', 'Ah 2d 3c 4s 5h', '3h 4d 5c 6s 7h', '2h 4h 6h 8h Th', '2h 2d 2c 3s 3h', '2h 2d 2c 2s 3h', 'Ah 2h 3h 4h 5h', 'Ah Kh Qh Jh Th'];
  for (let i = 1; i < order.length; i++) assert(S(order[i]) > S(order[i - 1]), order[i]);
});
test('seven-card scoring agrees with trying every five-card hand', () => {
  const five = cs => { let b = 0; const go = (i, g) => { if (g.length === 5) { b = Math.max(b, E.score(g)); return; } for (; i < cs.length; i++) go(i + 1, [...g, cs[i]]); }; go(0, []); return b; };
  for (let t = 0; t < 8000; t++) { const d = E.shuffle([...Array(52).keys()]).slice(0, 7); assert.equal(E.score(d), five(d)); assert.equal(E.score(E.bestFive(d)), E.score(d)); }
});
test('exact counts of every five-card hand match the known totals', () => {
  const n = Array(9).fill(0);
  for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++) for (let d = c + 1; d < 52; d++) for (let e = d + 1; e < 52; e++) n[E.cat(E.score([a, b, c, d, e]))]++;
  assert.deepEqual(n, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
});
test('blinds and turn order, four players and two', () => {
  let G = mk([1000, 1000, 1000, 1000]); assert.deepEqual([G.sbSeat, G.bbSeat, G.toAct], [1, 2, 3]);
  G = mk([1000, 1000]); assert.deepEqual([G.sbSeat, G.bbSeat, G.toAct], [0, 1, 0]);
  E.act(G, 'call'); assert.equal(G.toAct, 1, 'big blind may still raise'); E.act(G, 'check'); E.deal(G); assert.equal(G.toAct, 1, 'dealer acts last after the flop');
});
test('minimum raise is the size of the last raise', () => {
  const G = mk([1000, 1000, 1000, 1000]); assert.equal(E.legal(G).min, 20); E.act(G, 'raise', 50); assert.equal(E.legal(G).min, 90);
});
test('a short all-in does not reopen the betting', () => {
  const G = mk([1000, 1000, 1000, 1000]); G.players[1].stack = 60; // seat 1 has 65 in total
  E.act(G, 'raise', 50); E.act(G, 'call'); E.act(G, 'raise', 65); E.act(G, 'fold');
  assert.equal(G.toAct, 3); assert.equal(E.legal(G).canRaise, false); assert.equal(E.legal(G).toCall, 15);
});
test('side pots, refund of the unmatched part, and split pots', () => {
  let G = mk([100, 300, 1000], 0, { hands: [E.cards('As Ah'), E.cards('Ks Kh'), E.cards('Qs Qh')], board: E.cards('2c 7d 9h Jc 3s') });
  E.act(G, 'raise', 100); E.act(G, 'raise', 300); E.act(G, 'raise', 1000); run(G);
  assert.deepEqual(G.players.map(p => p.stack), [300, 400, 700]);
  G = mk([500, 500], 0, { hands: [E.cards('As Kh'), E.cards('Ad Kc')], board: E.cards('2c 7d 9h Jc 3s') });
  E.act(G, 'raise', 500); E.act(G, 'call'); run(G); assert.deepEqual(G.players.map(p => p.stack), [500, 500]);
});
test('known odds: aces against kings, and a flush draw', () => {
  const only = s => { const [a, b] = E.cards(s); return (x, y) => x === a && y === b || x === b && y === a; };
  // The range is one exact hand, so deal it by hand instead of by rejection.
  const eq = (h, o, b, sims = 30000) => { let w = 0; const H = E.cards(h), O = E.cards(o), Bd = E.cards(b), used = new Set([...H, ...O, ...Bd]), rest = [...Array(52).keys()].filter(c => !used.has(c)); for (let t = 0; t < sims; t++) { const f = Bd.slice(); while (f.length < 5) { const c = rest[Math.floor(Math.random() * rest.length)]; if (!f.includes(c)) f.push(c); } const x = E.score([...H, ...f]), y = E.score([...O, ...f]); w += x > y ? 1 : x === y ? .5 : 0; } return w / sims; };
  assert(Math.abs(eq('As Ah', 'Ks Kh', '') - .826) < .015);
  assert(Math.abs(E.equity(E.cards('As Ah'), [], [() => true], 20000) - .852) < .015);
  assert(Math.abs(E.equity(E.cards('7c 2d'), [], [() => true], 20000) - .346) < .015);
});
test('coach reads draws correctly', () => {
  const r = (h, b) => C.read(E.cards(h), E.cards(b));
  assert.deepEqual([r('Jh Th', 'Ah 6h 2c').draw, r('Jh Th', 'Ah 6h 2c').outs], ['flush', 9]);
  assert.deepEqual([r('9s 8d', '7c 6h 2c').draw, r('9s 8d', '7c 6h 2c').outs], ['open', 8]);
  assert.deepEqual([r('9s 8d', '6c 5h Kc').draw, r('9s 8d', '6c 5h Kc').outs], ['gut', 4]);
  assert.equal(r('9s 8d', 'Ah Kh Qh').draw, null);
  assert.equal(r('Ks Qd', 'Kc 7h 2c').short, 'top pair, kings');
  assert.equal(r('As Qd', '7c 7h 2c').short, 'only the shared pair');
});
