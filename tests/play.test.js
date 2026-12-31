// Plays thousands of hands by computer and checks nothing impossible happens.
const test = require('node:test'), assert = require('node:assert');
// Every lesson ends with a few new words and one fair question.
require('node:test')('each lesson has new words and a question with one right answer and a reason for all', () => {
  const assert = require('node:assert');
  for (const l of require('../js/lessons.js')) {
    assert(l.words.length >= 2 && l.words.length <= 6 && l.words.every(w => w.length === 2 && w.every(Boolean)), l.title);
    assert(l.quiz.ask.endsWith('?') && l.quiz.answers.length === 3 && l.quiz.answers[l.quiz.right] && l.quiz.answers.every(a => a.length === 2 && a.every(Boolean)), l.title);
  }
});
const E = require('../js/engine.js'), B = require('../js/bots.js'), C = require('../js/coach.js'), L = require('../js/lessons.js');
const IDS = ['you', 'owl', 'fox', 'bear', 'hare', 'tortoise'];
const N = +process.env.HANDS || 1500;

function play(G, hero, script) {
  let guard = 0;
  while (!G.done) {
    assert(++guard < 200, 'hand never ends');
    if (G.pending) { E.deal(G); continue; }
    const p = G.players[G.toAct]; assert(p && E.canAct(p));
    const m = G.toAct === 0 ? hero(G) : script ? script(G, p) : B.decide(G);
    E.act(G, m.type, m.to);
    for (const q of G.players) assert(q.stack >= 0 && Number.isInteger(q.stack));
  }
}
for (const n of [2, 4, 6]) test(`${n} players: chips are never created or lost`, () => {
  let btn = 0; const mix = { good: 0, ok: 0, miss: 0 };
  for (let h = 0; h < N; h++) {
    const players = IDS.slice(0, n).map(id => ({ id, name: id, stack: 20 + Math.floor(Math.random() * 1500) })), sum = players.reduce((t, p) => t + p.stack, 0);
    const G = E.newHand({ players, button: btn = (btn + 1) % n });
    play(G, G => { // random legal moves, with the coach grading each
      const l = E.legal(G), A = C.advise(G);
      assert(!(A.move === 'fold' && l.canCheck)); assert(A.move !== 'check' || l.canCheck); assert(A.move !== 'raise' || l.canRaise && A.to >= l.min && A.to <= l.max);
      if (A.bars.length > 1) assert.equal(A.bars[0].v >= A.bars[1].v, A.move !== 'fold', 'the bars must agree with the advice');
      const o = [l.canCheck ? 'check' : 'call']; if (!l.canCheck) o.push('fold'); if (l.canRaise) o.push('raise');
      const type = o[Math.floor(Math.random() * o.length)], to = l.min + Math.floor(Math.random() * (l.max - l.min + 1)), g = C.grade(A, type, to);
      assert(g.text && !/undefined|NaN/.test(g.text + A.facts + A.why + A.short + JSON.stringify(A.bars))); mix[g.g]++;
      return { type, to };
    });
    assert.equal(G.players.reduce((t, p) => t + p.stack, 0), sum); assert.equal(G.result.won.reduce((a, b) => a + b), G.result.total);
    assert(!/undefined|NaN/.test(C.explain(G)));
  }
  console.log(n, 'random play graded', JSON.stringify(mix));
});
for (const n of [2, 4, 6]) test(`${n} players: following the coach beats random play and does not lose heavily`, () => {
  const run = hero => { let net = 0, sq = 0; for (let h = 0; h < N; h++) { const G = E.newHand({ players: IDS.slice(0, n).map(id => ({ id, name: id, stack: 1000 })), button: h % n }); play(G, hero); const d = (G.players[0].stack - 1000) / 10; net += d; sq += d * d; } return [net / N * 100, Math.sqrt(sq / N) / Math.sqrt(N) * 100]; };
  const coach = run(G => { const a = C.advise(G); return { type: a.move, to: a.to }; });
  const caller = run(G => ({ type: E.legal(G).canCheck ? 'check' : 'call' }));
  console.log(`${n} players, big blinds won per 100 hands: coach ${coach.map(x => x.toFixed(0)).join(' ±')}, always calling ${caller.map(x => x.toFixed(0)).join(' ±')}`);
  assert(coach[0] > caller[0]); assert(coach[0] > -2 * coach[1]);
});
test('taught hands go as written when you follow the coach', () => {
  const four = ['raise', 'raise', 'raise', 'raise'], want = [four, four, ['fold'], four, four, ['raise', 'call', 'call', 'raise'], ['raise', 'call', 'call', 'call'], null, ['raise'], ['raise', 'call', 'call', 'check'], ['raise', 'call', 'raise', 'raise'], ['call', 'raise', 'raise', 'raise'], ['raise', 'raise', 'raise']], bad = {};
  assert.equal(want.length, L.length);
  for (let r = 0; r < 60; r++) L.forEach((l, i) => {
    const G = E.newHand({ players: IDS.slice(0, 4).map(id => ({ id, name: id, stack: 1000 })), button: l.button, rig: { hands: l.hands.map(E.cards), board: E.cards(l.board) } });
    const moves = [];
    play(G, G => { const a = C.advise(G); moves.push(a.move); if (r === 0) console.log(l.title, E.STREETS[G.street], a.move, a.to, JSON.stringify(a.bars.map(b => b.v)), a.short); return { type: a.move, to: a.to }; }, (G, p) => B.scripted(G, l.bots[p.id][G.street]));
    const ok = want[i] ? moves.join() === want[i].join() : moves[0] === 'raise' && moves.at(-1) === 'fold' && G.street === 1;
    if (!ok) bad[i + ':' + moves] = (bad[i + ':' + moves] || 0) + 1;
  });
  assert.deepEqual(bad, {});
});
test('every lesson says hello, and no poker word is missing from the lessons', () => {
  assert(L[0].steps[0].hello && L.slice(1).every(l => l.hello)); const words = L.flatMap(l => l.words.map(w => w[0])); assert.equal(new Set(words).size, words.length);
  for (const w of ['Pot', 'Blinds', 'Flop', 'Turn', 'River', 'Fold', 'Check', 'Bet', 'Bluff', 'Draw', 'Showdown', 'Call', 'Raise', 'Kicker', 'Split pot']) assert(words.includes(w), w);
  const says = i => JSON.stringify(L[i].steps), lists = L[0].steps.filter(s => s.list); assert.deepEqual(lists.map(s => s.list.map(m => m[0])), [['Small blind', 'Big blind'], ['Fold', 'Check', 'Bet', 'Call', 'Raise']]); assert(lists.every(s => s.then) && /not a buy-in/.test(lists[0].then)); assert(L[0].button === 0 && L[0].steps.some(s => s.at === 'button' && s.text.includes('dealer button'))); // you have the D
  // The little things a new player trips over, each in the lesson where it first comes up.
  for (const [i, w] of [[0, 'Texas Hold’em'], [0, 'one round'], [0, 'chip color'], [0, 'just one, or even none'], [0, 'to the left'], [0, 'choose again'], [0, 'dealer button'], [3, 'after the big blind goes first'], [4, '30 altogether'], [4, 'going all in']]) assert(says(i).includes(w), w);
  for (const w of ['52 cards', 'No suit beats another', 'Small blind', 'Big blind']) assert(says(0).includes(w), w);
  for (const w of ['highest card', 'A\u00a02\u00a03\u00a04\u00a05', 'straight flush', 'royal flush', 'kicker', 'split the pot']) assert(says(1).includes(w), w);
});
test('the three questions about your two cards', () => {
  const yes = s => C.checks(E.cards(s)).map(c => +c.yes).join('');
  for (const [s, want] of [['Ah Kc', '011'], ['7c 2d', '000'], ['5h 5d', '100'], ['Qs Qd', '110'], ['9h 4h', '001'], ['8c 7d', '001'], ['Kd Ts', '010'], ['As 6d', '000'], ['Js Ts', '011']]) assert.equal(yes(s), want, s);
  assert(L[0].steps.some(s => s.checks) && L[2].steps.some(s => s.checks)); // taught the first time you play, and again when folding is
});
test('the questions after the flop, and a reason whenever the coach says something else', () => {
  const yes = (s, b) => C.checks(E.cards(s), E.cards(b)).map(c => +c.yes).join('');
  for (const [s, b, want] of [['Ah Kc', 'Kd 8s 3h', '110'], ['Ah Kc', '9d 8s 3h', '000'], ['Qs Qd', 'Ac Kd 8s', '100'], ['Jh Th', 'Ah 6h 2c', '001'], ['9h 9s', '9d Kc 4c', '110'], ['Ac Td', 'Qs Tc 4d', '100'], ['Ah 7c', 'Kd Ks 2h', '000'], ['Ah 7c', 'Kd Ks Kh 2s 3d', '00'], ['8s 8d', '7c 4d 2h', '110'], ['2c 3d', 'Ts Js Qs Ks As', '00']]) assert.equal(yes(s, b), want, s + ' | ' + b);
  for (let h = 0; h < Math.min(200, N); h++) {
    const n = 2 + h % 5, G = E.newHand({ players: IDS.slice(0, n).map(id => ({ id, name: B.STYLE[id]?.name || 'You', stack: 1000 })), button: h % n });
    play(G, G => {
      const a = C.advise(G), pre = !G.street, v = C.verdictOf(C.checks(G.players[0].cards, G.board), pre), t = C.bridge(G, a); assert(!/undefined|NaN|  /.test(t), t);
      const odds = v === 'play' ? a.move === 'fold' || !pre && a.move === 'check' : v === 'no' ? a.move === 'raise' || a.move === 'call' : pre ? a.move === 'fold' : a.move === 'raise';
      assert.equal(!!t, odds, v + ' ' + a.move + ' ' + t); return { type: a.move === 'fold' && h % 2 && !E.legal(G).canCheck ? 'call' : a.move, to: a.to };
    });
  }
});
test('the practice questions in the lessons are true, and the coach agrees with them', () => {
  const asks = L.flatMap(l => l.steps.filter(s => s.ask).map(s => ({ ...s.ask, l: l.title }))); assert.equal(asks.length, 10);
  for (const q of asks) { assert(q.answers.length > 1 && q.answers[q.right] && q.answers.every(a => a.length === 2 && a.every(Boolean)), q.l); const all = E.cards([q.cards, q.board].filter(Boolean).join(' ')); assert.equal(new Set(all).size, all.length); }
  assert.deepEqual(L.parts.flatMap(p => p.slice(1)), [0, 8, 8, L.length]);
  const four = button => ({ players: IDS.slice(0, 4).map(id => ({ id, name: B.STYLE[id]?.name || 'You', stack: 1000 })), button }), rest = used => [...Array(52).keys()].filter(c => !used.includes(c));
  const first = (hole, button, before) => { const r = rest(hole), G = E.newHand({ ...four(button), rig: { hands: [hole, r.splice(0, 2), r.splice(0, 2), r.splice(0, 2)], board: r.splice(0, 5) } }); while (G.toAct) before(G); return C.advise(G); };
  // The list of starting hands, checked with all 1,326 of them: first to choose, then with the round D.
  const fold = G => E.act(G, 'fold'); let folds = 0, n = 0;
  for (let a = 1; a < 52; a++) for (let b = 0; b < a; b++) {
    const hi = a >> 2, lo = b >> 2, suit = (a & 3) === (b & 3), any = hi === lo || lo >= 8 || suit && (hi === 12 || hi - lo === 1 && lo >= 2), late = any || hi === 12 || suit && hi === 11; n++;
    if (any) assert.equal(first([a, b], 1, fold).move, 'raise', 'any seat ' + [a, b]); if (late) assert.equal(first([a, b], 0, fold).move, 'raise', 'late ' + [a, b]); if (!late) folds++;
  }
  assert(folds / n > .5);
  const at = (s, seat, who) => first(E.cards(s), seat, G => G.toAct === who && !G.raises ? E.act(G, 'raise', 30) : E.act(G, 'fold')).move;
  assert.equal(first(E.cards('Ac 6d'), 1, fold).move, 'fold'); assert.equal(first(E.cards('Ac 6d'), 0, fold).move, 'raise');
  for (const s of ['Ks Td', 'Ac 9d']) assert.equal(at(s, 2, 1) === 'fold' || G_blind(s), true, s);
  function G_blind(s) { const x = E.pct(...E.cards(s)); return x > .15 * Math.max(.6, B.STYLE.owl.open / .25); } // outside the blinds
  for (const s of ['Qh Qc', 'As Ad', 'Kh Kd', 'Ac Kd']) assert.equal(at(s, 2, 2), 'raise', s);
  // Outs, and the quick sum: never more than 3 in 100 away from the real chance for 8 and 9 outs.
  assert.equal(C.read(E.cards('Qs Jh'), E.cards('Td 9c 3s')).outs, 8); assert.equal(C.read(E.cards('Jc Td'), E.cards('9d 8h 2s')).outs, 8); assert.equal(C.read(E.cards('9h 8h'), E.cards('Kh 4h 2s')).outs, 9);
  for (const o of [8, 9]) { assert(Math.abs(100 * (1 - (47 - o) * (46 - o) / 47 / 46) - o * 4) < 3); assert(Math.abs(100 * o / 46 - o * 2) < 3); }
  // The best hand anyone could have.
  const nuts = (s, mine = '') => { const b = E.cards(s), r = rest([...b, ...E.cards(mine)]); // nobody else can hold your cards
    let m = 0; for (const x of r) for (const y of r) if (x < y) m = Math.max(m, E.score([x, y, ...b])); return m; };
  assert.equal(E.cat(nuts('Qh 8h 5h Jd 2c')), 5); assert.equal(E.cat(nuts('Ks 7d 2s')), 3);
  for (const b of ['Ks 7d 2s 8s', 'Ks 7d 2s 8s Jh']) assert(E.score(E.cards('As 9s ' + b)) > nuts(b, 'As 9s'));
  // A bluff with a backup plan: against Owl and Tortoise, never against Bear.
  for (const [who, move] of [['owl', 'raise'], ['tortoise', 'raise'], ['bear', 'check']]) {
    const G = E.newHand({ players: ['you', who, 'fox'].map(id => ({ id, name: id, stack: 1000 })), button: 0, rig: { hands: ['Ts 9s', 'Kh 8d', 'Qd 2c'].map(E.cards), board: E.cards('Ks 6s 3d 4h 5c') } });
    E.act(G, 'raise', 30); E.act(G, 'call'); E.act(G, 'fold'); E.deal(G); E.act(G, 'check'); const a = C.advise(G); assert.equal(a.move, move, who); if (move === 'raise') { assert(a.semi && C.bridge(G, a).includes('backup plan')); assert.equal(C.grade(a, 'check').g, 'ok'); }
  }
});
test('the next lesson opens only when the one before it is finished', () => {
  const which = done => L.map((_, i) => i).filter(i => L.open(i, done)).join();
  assert.equal(which({}), '0'); assert.equal(which({ 0: {} }), '0,1'); assert.equal(which({ 0: {}, 1: {} }), '0,1,2');
  assert.equal(which(Object.fromEntries([...Array(8).keys()].map(i => [i, {}]))), '0,1,2,3,4,5,6,7,8'); // who finished the basics before goes on with lesson 9
  assert.equal(which({ 4: {} }), '0,4,5'); assert(L.open(L.length, {})); // finished ones stay open, and so does playing for real
});
test('every pair is worth a raise when nobody has bet yet', () => {
  for (const n of [2, 4, 6]) for (let r = 0; r < 13; r++) for (let button = 0; button < n; button++) {
    const used = new Set([r * 4, r * 4 + 1]), rest = [...Array(52).keys()].filter(c => !used.has(c)), G = E.newHand({ players: IDS.slice(0, n).map(id => ({ id, name: id, stack: 1000 })), button, rig: { hands: [[r * 4, r * 4 + 1], ...Array.from({ length: n - 1 }, () => rest.splice(0, 2))], board: rest.splice(0, 5) } });
    while (G.toAct > 0) E.act(G, 'fold'); if (G.done || E.legal(G).canCheck) continue;
    const a = C.advise(G); assert.equal(a.move, 'raise', `${E.MANY[r]}, ${n} players`); assert(a.bars[0].v >= a.bars[1].v);
  }
});
