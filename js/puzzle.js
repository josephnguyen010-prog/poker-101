// One small question: here is a hand, what would you do? The same number always gives the same puzzle.
const Puzzle = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const B = typeof Bots !== 'undefined' ? Bots : require('./bots.js');
  const C = typeof Coach !== 'undefined' ? Coach : require('./coach.js');
  const seeded = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const WANT = ['fold', 'call', 'raise', 'check', 'call', 'fold', 'raise'];

  // Only clear answers make a fair question.
  function clear(A) {
    if (A.toCall) return A.move === 'fold' ? A.eq < A.need - .1 : A.move === 'call' ? A.eq > A.need + .1 && A.eq < A.big - .08 : A.eq > A.big + .05;
    return A.move === 'raise' ? A.eq > A.thr + .12 : A.eq < A.thr - .15 && !A.strongDraw;
  }
  function make(day, n = 0) {
    const seed = hash(`${day} ${n}`), rnd = seeded(seed), want = WANT[Math.floor(rnd() * WANT.length)];
    let spare = null;
    for (let tries = 0; tries < 400; tries++) {
      const ids = Object.keys(B.STYLE).filter(() => rnd() < .6).slice(0, 4), street = 1 + Math.floor(rnd() * 3);
      if (ids.length < 2) continue;
      const G = E.newHand({ players: ['you', ...ids].map(id => ({ id, name: id === 'you' ? 'You' : B.STYLE[id].name, stack: 1000 })), button: Math.floor(rnd() * (ids.length + 1)), rnd });
      if (E.pct(...G.players[0].cards) > .4) continue;
      for (let i = 0; i < 60 && !G.done; i++) {
        if (G.pending) E.deal(G);
        else if (G.toAct > 0) { const m = B.decide(G, rnd); E.act(G, m.type, m.to); }
        else if (G.street < street) { const L = E.legal(G); if (L.toCall > 120) break; E.act(G, L.canCheck ? 'check' : 'call'); }
        else break;
      }
      if (G.done || G.toAct !== 0 || G.street !== street || E.live(G).length > 4 || !E.legal(G).canRaise) continue;
      if (want === 'check' || want === 'raise' && tries % 2 ? E.legal(G).toCall : !E.legal(G).toCall) continue;
      const A = C.advise(G, seeded(seed));
      if (!clear(A)) continue;
      if (A.move === want) return { G, A };
      spare ??= { G, A };
    }
    return spare;
  }
  return { make };
})();
if (typeof module !== 'undefined') module.exports = Puzzle;
