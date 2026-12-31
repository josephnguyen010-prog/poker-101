const test = require('node:test'), assert = require('node:assert');
const P = require('../js/puzzle.js'), C = require('../js/coach.js'), E = require('../js/engine.js');
test('every day has a clear, fair puzzle that never changes', () => {
  const seen = new Set();
  for (let d = 1; d <= 60; d++) {
    const { G, A } = P.make(`2027-1-${d}`), again = P.make(`2027-1-${d}`);
    assert.deepStrictEqual(G, again.G); assert.strictEqual(A.move, again.A.move);
    assert.strictEqual(G.toAct, 0); assert.ok(G.board.length >= 3);
    const cards = [...G.board, ...G.players.flatMap(p => p.cards)]; assert.strictEqual(new Set(cards).size, cards.length);
    const L = E.legal(G); assert.ok(L.canRaise && A.to >= L.min && A.to <= L.max);
    const moves = A.toCall ? ['fold', 'call', 'raise'] : ['check', 'raise'];
    assert.strictEqual(moves.filter(m => C.grade(A, m, A.to).g === 'good').length, 1);
    seen.add(A.move);
  }
  assert.strictEqual(seen.size, 4);
});
