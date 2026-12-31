// The rules of no-limit Texas hold'em. No screen code here, so it can be tested on its own.
// A card is a number 0-51: rank = card >> 2 (0 is a two, 12 is an ace), suit = card & 3 (s h d c).
// The whole game state is plain JSON, so a hand can be saved and picked up again.
const Engine = (() => {
  const RANKS = '23456789TJQKA', SUITS = 'shdc';
  const ONE = ['two','three','four','five','six','seven','eight','nine','ten','jack','queen','king','ace'];
  const MANY = ONE.map(w => w === 'six' ? 'sixes' : w + 's');
  const CATS = ['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
  const STREETS = ['preflop','flop','turn','river'];

  const card = s => RANKS.indexOf(s[0]) * 4 + SUITS.indexOf(s[1]);
  const cards = s => s.trim().split(/\s+/).filter(Boolean).map(card);
  const rank = c => c >> 2, suit = c => c & 3;

  function shuffle(a, rnd = Math.random) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // highest straight in a bitmask of ranks, or -1. The ace also counts as a one.
  function straightTop(mask) {
    for (let t = 12; t >= 4; t--) { const need = 31 << (t - 4); if ((mask & need) === need) return t; }
    return (mask & 0b1000000001111) === 0b1000000001111 ? 3 : -1;
  }

  // Bigger number = better hand. Works for 5, 6 or 7 cards.
  function score(cs) {
    const cnt = new Uint8Array(13), sm = [0, 0, 0, 0], sc = [0, 0, 0, 0];
    let mask = 0;
    for (const c of cs) { const r = c >> 2, s = c & 3; cnt[r]++; mask |= 1 << r; sm[s] |= 1 << r; sc[s]++; }
    const pack = (cat, k) => { let v = cat; for (let i = 0; i < 5; i++) v = v * 16 + (k[i] || 0); return v; };
    const top = (m, n) => { const o = []; for (let r = 12; r >= 0 && o.length < n; r--) if (m & (1 << r)) o.push(r); return o; };
    const fs = sc.findIndex(n => n >= 5);
    if (fs >= 0) { const t = straightTop(sm[fs]); if (t >= 0) return pack(8, [t]); }
    let quad = -1, trips = [], pairs = [];
    for (let r = 12; r >= 0; r--) { if (cnt[r] === 4) { if (quad < 0) quad = r; } else if (cnt[r] === 3) trips.push(r); else if (cnt[r] === 2) pairs.push(r); }
    if (quad >= 0) return pack(7, [quad, ...top(mask & ~(1 << quad), 1)]);
    if (trips.length && (trips.length > 1 || pairs.length)) return pack(6, [trips[0], Math.max(trips[1] ?? -1, pairs[0] ?? -1)]);
    if (fs >= 0) return pack(5, top(sm[fs], 5));
    const st = straightTop(mask); if (st >= 0) return pack(4, [st]);
    if (trips.length) return pack(3, [trips[0], ...top(mask & ~(1 << trips[0]), 2)]);
    if (pairs.length > 1) return pack(2, [pairs[0], pairs[1], ...top(mask & ~(1 << pairs[0]) & ~(1 << pairs[1]), 1)]);
    if (pairs.length) return pack(1, [pairs[0], ...top(mask & ~(1 << pairs[0]), 3)]);
    return pack(0, top(mask, 5));
  }
  const cat = s => s >> 20;
  const kick = (s, i) => (s >> (16 - 4 * i)) & 15;

  // The five cards that make the hand, used for highlighting.
  function bestFive(cs) {
    if (cs.length <= 5) return cs.slice();
    const want = score(cs);
    const pick = (start, got) => {
      if (got.length === 5) return score(got) === want ? got : null;
      for (let i = start; i < cs.length; i++) { const r = pick(i + 1, [...got, cs[i]]); if (r) return r; }
      return null;
    };
    return pick(0, []);
  }

  function handName(s) {
    const a = kick(s, 0), b = kick(s, 1);
    switch (cat(s)) {
      case 8: return a === 12 ? 'a royal flush' : `a straight flush, ${ONE[a]} high`;
      case 7: return `four ${MANY[a]}`;
      case 6: return `a full house, ${MANY[a]} full of ${MANY[b]}`;
      case 5: return `a flush, ${ONE[a]} high`;
      case 4: return `a straight, ${ONE[a]} high`;
      case 3: return `three ${MANY[a]}`;
      case 2: return `two pair, ${MANY[a]} and ${MANY[b]}`;
      case 1: return `a pair of ${MANY[a]}`;
      default: return `${ONE[a]} high`;
    }
  }

  // ---------- a hand of poker ----------
  const live = G => G.players.filter(p => !p.folded);
  const pot = G => G.players.reduce((t, p) => t + p.total, 0);
  const canAct = p => !p.folded && !p.allin;

  function put(p, amount) {
    const a = Math.min(amount, p.stack);
    p.stack -= a; p.bet += a; p.total += a;
    if (p.stack === 0) p.allin = true;
    return a;
  }

  // players: [{id, name, stack}], seat 0 is the person. rig: {hands: [[c,c]...], board: [5 cards]}
  function newHand({ players, button, sb = 5, bb = 10, rig = null, rnd = Math.random }) {
    const n = players.length;
    let deck = shuffle([...Array(52).keys()], rnd);
    if (rig) {
      const used = new Set([...rig.hands.flat(), ...rig.board]);
      deck = deck.filter(c => !used.has(c)).concat([...rig.board].reverse());
    }
    const G = {
      sb, bb, button, street: 0, board: [], currentBet: bb, minRaise: bb, raises: 0, pending: false, done: false, result: null, deck: [],
      players: players.map((p, i) => ({ id: p.id, name: p.name, stack: p.stack, start: p.stack, bet: 0, total: 0, folded: false, allin: false, acted: false,
        cards: rig ? rig.hands[i].slice() : [deck.pop(), deck.pop()], last: '', pre: '', post: '' }))
    };
    G.deck = deck;
    G.sbSeat = n === 2 ? button : (button + 1) % n;
    G.bbSeat = (G.sbSeat + 1) % n;
    put(G.players[G.sbSeat], sb); put(G.players[G.bbSeat], bb);
    G.players[G.sbSeat].last = 'Small blind'; G.players[G.bbSeat].last = 'Big blind';
    G.toAct = -1;
    findNext(G, G.bbSeat);
    return G;
  }

  function findNext(G, from) {
    const n = G.players.length;
    if (live(G).length === 1) return finish(G);
    for (let k = 1; k <= n; k++) {
      const i = (from + k) % n, p = G.players[i];
      if (!canAct(p)) continue;
      const owes = p.bet < G.currentBet;
      const others = G.players.some((q, j) => j !== i && canAct(q));
      if (owes || (!p.acted && others)) { G.toAct = i; return; }
    }
    G.toAct = -1; G.pending = true;
  }

  function legal(G) {
    const p = G.players[G.toAct]; if (!p) return null;
    const toCall = Math.min(p.stack, G.currentBet - p.bet);
    const max = p.bet + p.stack;
    const others = G.players.some((q, j) => j !== G.toAct && canAct(q));
    const canRaise = !p.acted && others && max > G.currentBet;
    const min = Math.min(max, G.currentBet + G.minRaise);
    return { toCall, canCheck: toCall === 0, canRaise, min, max, isBet: G.currentBet === 0 };
  }

  // type: fold, check, call, or raise (also used for a first bet). `to` is the total put in this round.
  function act(G, type, to) {
    const i = G.toAct, p = G.players[i], L = legal(G);
    if (!p || G.done) throw Error('nobody to act');
    const bucket = G.street === 0 ? 'pre' : 'post';
    if (type === 'raise' && !L.canRaise) type = 'call';
    if (type === 'check' && !L.canCheck) throw Error('cannot check');
    if (type === 'call' && L.canCheck) type = 'check';
    if (type === 'fold') { p.folded = true; p.last = 'Fold'; }
    else if (type === 'check') { p.last = 'Check'; }
    else if (type === 'call') { const a = put(p, L.toCall); p.last = p.allin ? 'All in' : 'Call ' + a; if (p[bucket] !== 'raise' && p[bucket] !== 'bet') p[bucket] = 'call'; }
    else if (type === 'raise') {
      to = Math.round(Math.max(L.min, Math.min(L.max, to)));
      const by = to - G.currentBet, isBet = L.isBet;
      put(p, to - p.bet);
      G.currentBet = to;
      if (by >= G.minRaise) { G.minRaise = by; G.players.forEach(q => { if (q !== p) q.acted = false; }); } // a short all-in does not reopen the betting
      G.raises++; G.lastRaiser = i;
      p.last = p.allin ? 'All in' : (isBet ? 'Bet ' : 'Raise to ') + to;
      p[bucket] = isBet && p[bucket] !== 'raise' ? 'bet' : 'raise';
    } else throw Error('unknown action ' + type);
    p.acted = true;
    findNext(G, i);
    return type;
  }

  // Deals the next shared cards, or moves to the showdown.
  function deal(G) {
    if (!G.pending) return;
    G.pending = false;
    if (G.street === 3) return finish(G);
    G.street++;
    const n = G.street === 1 ? 3 : 1;
    for (let k = 0; k < n; k++) G.board.push(G.deck.pop());
    G.currentBet = 0; G.minRaise = G.bb; G.raises = 0;
    for (const p of G.players) { p.bet = 0; p.acted = false; if (!p.folded) p.last = p.allin ? 'All in' : ''; }
    findNext(G, G.button);
  }

  function finish(G) {
    G.toAct = -1; G.pending = false; G.done = true;
    // Chips nobody matched go straight back.
    const byTotal = [...G.players].sort((a, b) => b.total - a.total);
    const extra = byTotal[0].total - byTotal[1].total;
    if (extra > 0) { byTotal[0].stack += extra; byTotal[0].total -= extra; byTotal[0].allin = false; }
    const alive = live(G), total = pot(G);
    const won = G.players.map(() => 0);
    if (alive.length === 1) {
      const i = G.players.indexOf(alive[0]);
      won[i] = total; alive[0].stack += total;
      G.result = { showdown: false, winners: [i], won, total, pots: [{ amount: total, winners: [i] }] };
      return;
    }
    const s = G.players.map(p => p.folded ? -1 : score([...p.cards, ...G.board]));
    const pots = [];
    let prev = 0;
    for (const level of [...new Set(alive.map(p => p.total))].sort((a, b) => a - b)) {
      const amount = G.players.reduce((t, p) => t + Math.max(0, Math.min(p.total, level) - prev), 0);
      const inIt = G.players.map((p, i) => i).filter(i => !G.players[i].folded && G.players[i].total >= level);
      const best = Math.max(...inIt.map(i => s[i]));
      pots.push({ amount, winners: inIt.filter(i => s[i] === best) });
      prev = level;
    }
    // Folded chips above the highest level still in the hand belong to the last pot.
    pots[pots.length - 1].amount += total - pots.reduce((t, q) => t + q.amount, 0);
    const n = G.players.length;
    for (const q of pots) {
      const order = [...q.winners].sort((a, b) => (a - G.button - 1 + n) % n - (b - G.button - 1 + n) % n);
      const share = Math.floor(q.amount / order.length); let odd = q.amount - share * order.length;
      for (const i of order) { const a = share + (odd-- > 0 ? 1 : 0); won[i] += a; G.players[i].stack += a; }
    }
    G.result = { showdown: true, winners: won.map((w, i) => w > 0 ? i : -1).filter(i => i >= 0), won, total, pots, scores: s };
  }

  // ---------- starting hands: what share of hands is at least this good (Chen formula) ----------
  const PCT = (() => {
    const list = [];
    for (let h = 12; h >= 0; h--) for (let l = h; l >= 0; l--) for (const su of h === l ? [0] : [1, 0]) {
      const base = r => r === 12 ? 10 : r === 11 ? 8 : r === 10 ? 7 : r === 9 ? 6 : (r + 2) / 2;
      let v = base(h);
      if (h === l) v = Math.max(5, v * 2);
      else {
        if (su) v += 2;
        const gap = h - l - 1;
        v -= [0, 1, 2, 4][gap] ?? 5;
        if (gap <= 1 && h < 10) v += 1;
      }
      list.push({ k: h * 26 + l * 2 + su, v: v + h / 100 + l / 1000, n: h === l ? 6 : su ? 4 : 12 });
    }
    list.sort((a, b) => b.v - a.v);
    const t = {}; let c = 0;
    for (const x of list) { t[x.k] = (c + x.n / 2) / 1326; c += x.n; }
    return t;
  })();
  function pct(a, b) { const h = Math.max(a >> 2, b >> 2), l = Math.min(a >> 2, b >> 2); return PCT[h * 26 + l * 2 + (h !== l && (a & 3) === (b & 3) ? 1 : 0)]; }

  // Chance of winning, by dealing out the rest many times. Ties count as a share.
  // ranges: one function per opponent, (a, b) => true if they could hold those cards.
  function equity(hole, board, ranges, sims = 1000, rnd = Math.random) {
    const dead = new Set([...hole, ...board]);
    const rest = [...Array(52).keys()].filter(c => !dead.has(c));
    const need = 5 - board.length, m = rest.length;
    let win = 0;
    for (let t = 0; t < sims; t++) {
      let top = 0;
      const draw = () => { const j = top + Math.floor(rnd() * (m - top)); const x = rest[j]; rest[j] = rest[top]; rest[top++] = x; return x; };
      const opp = [];
      for (const ok of ranges) {
        let a, b;
        for (let tries = 0; ; tries++) { a = draw(); b = draw(); if (tries > 60 || ok(a, b)) break; top -= 2; }
        opp.push([a, b]);
      }
      const full = board.slice(); for (let k = 0; k < need; k++) full.push(draw());
      const mine = score([...hole, ...full]);
      let tie = 1, lost = false;
      for (const o of opp) { const s = score([o[0], o[1], ...full]); if (s > mine) { lost = true; break; } if (s === mine) tie++; }
      if (!lost) win += 1 / tie;
    }
    return win / sims;
  }

  return { RANKS, SUITS, ONE, MANY, CATS, STREETS, card, cards, rank, suit, score, cat, kick, bestFive, handName, straightTop, newHand, legal, act, deal, pot, live, canAct, pct, equity, shuffle };
})();
if (typeof module !== 'undefined') module.exports = Engine;
