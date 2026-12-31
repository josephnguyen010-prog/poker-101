// The coach. It sees only what you can see: your cards, the shared cards and how people have bet.
// It talks in small words and short sentences, and explains each real poker word next to it.
const Coach = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const B = typeof Bots !== 'undefined' ? Bots : require('./bots.js');
  const pc = x => Math.round(x * 100);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  const an = r => (r === 12 || r === 6 ? 'an ' : 'a ') + E.ONE[r];
  // The two bars must always agree with the advice, even when the numbers round to a tie.
  const needBar = (have, need, enough) => enough ? Math.min(have, need) : Math.max(have + 1, need);

  // What the cards say: made hand, and what could still arrive.
  function read(hole, board) {
    const all = [...hole, ...board], s = E.score(all), c = E.cat(s);
    const [hi, lo] = hole.map(E.rank).sort((a, b) => b - a);
    const out = { cat: c, name: E.handName(s), short: '', detail: '', draw: null, outs: 0 };
    if (!board.length) {
      if (hi === lo) out.name = `a pair of ${E.MANY[hi]}`;
      else out.name = `${an(hi)} and ${an(lo)}`;
      out.short = out.name; return out;
    }
    const br = [...new Set(board.map(E.rank))].sort((a, b) => b - a);
    const boardScore = E.score(board), boardCat = E.cat(boardScore);
    out.short = out.name;
    if (c === 0) { out.short = 'nothing yet'; out.detail = `None of your cards match. Your biggest card is ${hi === 12 || hi === 6 ? 'an' : 'a'} ${E.ONE[hi]}.`; if (board.length === 5) out.short = 'no pair'; }
    else if (c === 1) {
      const r = E.kick(s, 0);
      if (boardCat === 1) { out.short = 'only the shared pair'; out.detail = `The two ${E.MANY[r]} are on the table, so everybody has that pair. It does not make you better than them.`; }
      else if (hi === lo) {
        const over = br.filter(x => x > r).length;
        out.short = out.name;
        out.detail = over === 0 ? 'Your pair is bigger than every card on the table. That is strong. (It is called an overpair.)' : `${over === 1 ? 'One card on the table is' : over === 2 ? 'Two cards on the table are' : 'Some cards on the table are'} bigger than your pair. If someone matched ${over === 1 ? 'it' : 'one'}, they beat you.`;
      } else {
        const place = br.indexOf(r), k = hi === r ? lo : hi;
        out.short = place === 0 ? `top pair, ${E.MANY[r]}` : `a pair of ${E.MANY[r]}`;
        out.detail = place === 0 ? `You matched the biggest card on the table. That is called top pair. If someone else has the same pair, your other card, the ${E.ONE[k]}, helps break the tie. (It is called a kicker.)` : `You have a pair, but ${place === 1 ? 'one card' : place === 2 ? 'two cards' : 'some cards'} on the table ${place === 1 ? 'is' : 'are'} bigger. Someone could have a bigger pair.`;
      }
    } else if (s === boardScore || (c === boardCat && c !== 2 && c !== 3 && board.length === 5 && E.score(board) === s)) out.detail = 'All of this is on the table, so everybody has it too.';
    else if (c === 2) out.detail = boardCat >= 1 ? 'One of those pairs is on the table, so everybody has it. Your hand is weaker than it sounds.' : 'Both of your cards have a match. Two pairs beat one pair.';
    else if (c === 3) out.detail = hi === lo ? 'Three the same! That is very strong, and nobody can see it coming.' : boardCat === 3 ? 'All three are on the table, so everybody has them.' : 'Three the same! Two are on the table and one is yours. That is strong.';
    else if (c >= 4) out.detail = c >= 6 ? 'Wow. Almost nothing beats this.' : 'This is a very strong hand.';

    if (board.length < 5) {
      const seen = new Set(all); let flush = 0, straight = 0;
      for (let x = 0; x < 52; x++) if (!seen.has(x)) {
        const n = E.score([...all, x]), nc = E.cat(n);
        if (nc <= c || E.cat(E.score([...board, x])) === nc && board.length === 4) continue;
        if (nc === 5 || nc === 8 && c < 5) flush++; else if (nc === 4) straight++;
      }
      const useful = hole.some(h => all.filter(x => E.suit(x) === E.suit(h)).length === 4);
      if (!useful) flush = 0;
      if (c < 5 && (flush || straight)) {
        out.outs = flush + straight;
        const oneCard = pc(out.outs / (52 - all.length));
        out.draw = flush && straight ? 'both' : flush ? 'flush' : straight >= 6 ? 'open' : 'gut';
        const what = { both: 'a straight or a flush', flush: 'a flush', open: 'a straight', gut: 'a straight' }[out.draw], means = { both: 'five in a row, or five of one suit', flush: 'five of one suit', open: 'five in a row', gut: 'five in a row' }[out.draw];
        out.drawText = `You need one more card for ${what} (${means}). ${out.outs} cards can do it. The next card is one of them about ${oneCard} times in 100.`;
        if (c === 0) out.short = out.draw === 'gut' ? 'a long shot at a straight' : `a draw to ${what}`;
      }
    }
    return out;
  }

  // Three questions that tell you if your cards are good, answered for the cards you have. They change once there are shared cards.
  function checks(hole, board = []) {
    const [hi, lo] = hole.map(E.rank).sort((a, b) => b - a), pair = hi === lo;
    if (!board.length) {
      const high = lo >= 8, suited = E.suit(hole[0]) === E.suit(hole[1]), near = hi - lo === 1;
      return [
        { ask: 'Are they a pair?', yes: pair, say: pair ? `Yes, two ${E.MANY[hi]}` : 'No' },
        { ask: 'Are both 10 or higher?', yes: high, say: high ? 'Yes' : hi >= 8 ? 'Only one' : 'No' },
        { ask: 'Same suit, or next to each other?', yes: suited || near, say: suited && near ? 'Yes, both' : suited ? 'Yes, same suit' : near ? 'Yes, next to each other' : 'No' }
      ];
    }
    const r = read(hole, board), ranks = board.map(E.rank), top = Math.max(...ranks), c = r.cat, on = E.score(board);
    const mine = hole.map(E.rank).filter(x => pair || ranks.includes(x)), best = Math.max(-1, ...mine); // the cards of yours that found a friend
    const own = c >= 3 ? E.score([...hole, ...board]) !== on && !(c === 3 && E.cat(on) === 3) : best >= 0;
    const big = own && (c >= 3 || best >= top || new Set(mine).size === 2);
    const list = [
      { ask: 'A pair or better, with your own cards?', yes: own, say: own ? 'Yes' : c ? 'No, everybody has it' : 'No' },
      { ask: 'Is it the biggest pair here, or better?', yes: big, say: big ? 'Yes' : own ? 'No, bigger ones are possible' : 'No' }
    ];
    if (board.length < 5 && !(c >= 4 && own)) { const good = ['flush', 'open', 'both'].includes(r.draw); list.push({ ask: 'Can one more card make it great?', yes: good, say: good ? 'Yes' : r.draw ? 'Only a small chance' : 'No' }); }
    return list;
  }
  // What the questions alone would tell you: play, maybe or no.
  const verdictOf = (q, pre) => pre ? q[0].yes || q[1].yes ? 'play' : q[2].yes ? 'maybe' : 'no' : q[1].yes ? 'play' : q.some(x => x.yes) ? 'maybe' : 'no';
  // When the coach says something else than the questions do, this says why.
  function bridge(G, A) {
    const me = G.players[0], q = checks(me.cards, G.board), v = verdictOf(q, !G.street), who = G.raises > 0 && G.lastRaiser > 0 ? G.players[G.lastRaiser] : null, n = E.live(G).length - 1;
    if (A.pre) {
      if (A.move === 'fold') return v === 'no' ? '' : who ? `${v === 'play' ? 'These are good cards, but' : 'One small yes is not enough now, because'} ${who.name} raised. When someone raises, you need even better ones.` : v === 'play' ? 'These are the smallest of the high cards, and many players still choose after you. Later in line, I would play them.' : A.behind > 2 ? 'One small yes is not enough this early. Play cards like these when you choose late and nobody raised.' : 'One small yes is not enough here, because the cards are too small.';
      if (v !== 'no' || A.move === 'check') return '';
      return who ? `Not one yes, but ${G.bbSeat === 0 ? 'you already paid the big blind, so staying is cheap' : `${who.name} raises with many kinds of cards, so yours are just good enough`}.` : `Not one yes, but ${G.players.length === 2 ? 'there are only two of you' : A.behind < 2 ? 'almost nobody chooses after you' : 'few players choose after you'}, so okay cards are enough.`;
    }
    if (A.semi && v !== 'play') return `This is a bluff with a backup plan. You are not winning yet, but ${A.semi} folds a lot, and ${A.outs} cards can still help you.`;
    if (v === 'play') return A.move === 'fold' ? `It is a good hand, but ${who ? who.name : 'someone'} is acting very strong, and the price is high. You are probably beaten.` : A.move === 'check' ? `It is a good hand, but ${n > 1 ? 'with this many players' : 'on this table'} somebody may well have a better one.` : '';
    if (v === 'maybe') return A.move === 'raise' ? `It is not the very best, but ${n === 1 ? 'only one player is against you, and' : ''} you are still ahead most of the time.`.replace('  ', ' ') : '';
    return A.move === 'raise' ? 'You have no pair of your own, but your cards are high, and the others probably have even less.' : A.move === 'call' ? `You have no pair of your own, but staying is cheap${who && ['fox', 'hare'].includes(who.id) ? `, and ${who.name} often bets with nothing` : ' next to what you can win'}.` : '';
  }

  // Which hands a player could have, judging by habit and by what they have done.
  function rangeFor(G, p, rnd) {
    const S = B.STYLE[p.id], few = G.players.length === 2 ? 1.9 : 1;
    const wide = p.pre === 'raise' ? S.open * few : p.pre === 'call' ? Math.max(S.limp, S.call) * few : 1;
    let cut = -1, bluff = 0;
    if (G.board.length && p.post) {
      const strict = { bet: S.value, raise: (S.raise + S.value) / 2, call: .42 - S.loose }[p.post];
      const seen = new Set(G.board), rest = [...Array(52).keys()].filter(c => !seen.has(c));
      const sample = [];
      for (let i = 1; i < rest.length; i++) for (let j = 0; j < i; j++) sample.push(E.score([rest[i], rest[j], ...G.board])); // every possible hand, so the advice does not wobble
      sample.sort((x, y) => x - y);
      cut = sample[Math.floor(sample.length * Math.max(0, strict - .04))];
      bluff = p.post === 'call' ? .12 : p.post === 'bet' ? S.bluff * .6 : S.bluff * .25;
    }
    return (a, b) => E.pct(a, b) <= wide && (cut < 0 || E.score([a, b, ...G.board]) >= cut || rnd() < bluff);
  }

  const seatText = (G, behind) => G.street > 0 || !behind ? '' : behind === 1 ? 'Only one player chooses after you. That is a good place to be.' : `${cap(['', 'one', 'two', 'three', 'four', 'five'][behind])} players still choose after you. ${behind > 2 ? 'One of them may have great cards, so be picky.' : 'They may have good cards, too.'}`;

  // Everything the panel shows for one decision. Call when it is seat 0's turn.
  function advise(G, rnd = Math.random) {
    const me = G.players[0], L = E.legal(G), pot = E.pot(G), n = G.players.length;
    const opp = E.live(G).filter(p => p !== me), k = opp.length, r = read(me.cards, G.board);
    const clamp5 = x => Math.max(L.min, Math.min(L.max, Math.round(x / 5) * 5));
    const A = { street: G.street, toCall: L.toCall, pot, short: r.short, name: r.name, facts: [], bars: [], move: '', to: 0, why: '' };
    const bettor = G.raises > 0 && G.lastRaiser !== 0 ? G.players[G.lastRaiser] : null;
    const S = bettor && B.STYLE[bettor.id];

    if (G.street === 0) {
      // The usual list of starting hands puts small pairs too low. Played out against these animals, raising first with twos to sixes wins 2 to 3 big blinds a hand.
      const pair = E.rank(me.cards[0]) === E.rank(me.cards[1]), x = pair ? Math.min(.16, E.pct(...me.cards)) : E.pct(...me.cards); let behind = 0;
      for (let j = 1; j < n; j++) { const q = G.players[j]; if (E.canAct(q) && !q.acted) behind++; }
      const two = n === 2, isBB = G.bbSeat === 0;
      const limpers = G.players.filter((p, i) => i && p.pre === 'call' && !p.folded).length;
      let play, up;
      if (G.raises === 0) {
        if (L.canCheck) { play = 1; up = two ? .4 : .14; }
        else if (limpers) { play = behind <= 2 ? .3 : .2; up = .14; }
        else { up = two ? .7 : { 1: .45, 2: .42, 3: .28, 4: .22 }[behind] ?? .18; play = up; }
      } else {
        const f = S ? Math.max(.6, Math.min(1.5, S.open / .25)) : 1, big = L.toCall / G.bb;
        play = (two ? .45 : isBB && big <= 3 ? .28 : .15) * f; up = (two ? .1 : .045) * f;
        if (G.raises > 1) { play = .06 * f; up = .025 * f; }
        if (big > 12) { play = Math.min(play, .07 * f); up = Math.min(up, .03 * f); }
        if (big > 35) { play = Math.min(play, .04); up = .02; }
      }
      if (!L.canRaise) up = 0;
      Object.assign(A, { x, play, up, behind, pre: true });
      A.to = clamp5(G.raises ? G.currentBet * 3 : G.bb * (3 + limpers));
      const better = pc(1 - x);
      A.facts.push(x < .05 ? 'Wow! These are some of the best two cards you can get.' : x < .15 ? 'These are strong cards to start with.' : x < .35 ? 'These cards are okay to start with.' : x < .6 ? 'These cards are a bit weak.' : 'These cards are weak.');
      if (pair && E.rank(me.cards[0]) < 8) A.facts.push('You already have a pair. If one more of them comes, you have three of a kind, and nobody sees it coming.');
      if (E.suit(me.cards[0]) === E.suit(me.cards[1])) A.facts.push('Both cards are the same suit. That gives you a small chance of a flush (five of one suit).');
      const t = seatText(G, behind); if (t) A.facts.push(t);
      if (bettor) A.facts.push(`${bettor.name} raised to ${G.currentBet}. That is like saying “my cards are good.” ${S.tip}`);
      if (!L.canCheck) A.bars = [{ label: 'How good your cards are', v: Math.max(1, better) }, { label: G.raises ? 'How good they must be to pay' : 'How good they must be to play', v: needBar(better, pc(1 - Math.max(play, up)), x <= Math.max(play, up)), need: true }];
      else A.bars = [{ label: 'How good your cards are', v: Math.max(1, better) }];
      if (x <= up) { A.move = 'raise'; A.why = G.raises ? 'Your cards are great. Make the bet even bigger, so they pay more to stay.' : 'Your cards are good, so ask for chips. The others must pay more or give up.'; }
      else if (L.canCheck) { A.move = 'check'; A.why = 'You are the big blind, so you already paid. It is free to see the next cards. Never fold when it is free.'; }
      else if (x <= play) { A.move = 'call'; A.why = G.raises ? 'Your cards are good enough to stay, but not good enough to make the bet bigger.' : 'It is cheap, so take a look at the next cards.'; }
      else { A.move = 'fold'; A.why = G.raises ? 'Someone says they are strong, and your cards are not good enough. Save your chips.' : 'Your cards are not good enough. Save your chips for a better hand.'; }
      return A;
    }

    const eq = E.equity(me.cards, G.board, opp.map(p => rangeFor(G, p, rnd)), 2000, rnd);
    const need = L.toCall / (pot + L.toCall), river = G.street === 3;
    const thr = (k === 1 ? .6 : k === 2 ? .5 : .42) + (river ? .04 : 0);
    const big = k === 1 ? .76 : k === 2 ? .68 : .62;
    const strongDraw = !river && ['flush', 'open', 'both'].includes(r.draw);
    // Played out about 800 times each: betting a strong draw instead of checking wins 1 to 1.5 big blinds more against Owl and Tortoise, who fold a lot. Against the others it was not clear.
    const folds = k === 1 && B.STYLE[opp[0].id].loose <= 0;
    Object.assign(A, { eq, need, thr, big, strongDraw, draw: r.draw, outs: r.outs });
    if (r.detail) A.facts.push(r.detail);
    if (r.drawText) A.facts.push(r.drawText);
    A.bars = [{ label: `How often you beat ${k === 1 ? opp[0].name : `all ${k} players`}`, v: pc(eq) }];
    if (L.toCall) {
      A.facts.unshift(`You pay ${L.toCall} to try to win ${pot}.`);
      if (bettor) A.facts.push(S.tip);
      A.bars.push({ label: 'How often you need to win', v: needBar(pc(eq), Math.ceil(need * 100), eq >= need), need: true });
      A.to = clamp5(G.currentBet * 3);
      if (eq >= big && L.canRaise) { A.move = 'raise'; A.why = 'You are probably winning by a lot. Make the bet bigger, so they pay you more.'; }
      else if (eq >= need) { A.move = 'call'; A.why = eq < .5 ? 'The price is small next to what you can win, so this is a good deal. You will still lose a lot of the time. But when you win, you win more than you paid.' : 'You win often enough, so this is a good deal.'; }
      else { A.move = 'fold'; A.why = 'You do not win often enough to pay this much. Let it go.'; }
    } else {
      const suited = [0, 1, 2, 3].some(s => G.board.filter(c => E.suit(c) === s).length >= 2);
      A.to = clamp5(pot * (suited && !river ? .66 : .5));
      if (eq >= thr && L.canRaise && suited && !river) A.facts.push('Some shared cards have the same suit, so somebody may need just one more for a flush. That is why I bet a bit more than half the pot.');
      if (eq >= thr && L.canRaise) { A.move = 'raise'; A.why = river ? 'You are probably winning. Bet, so a weaker hand can pay you.' : 'You are probably winning. Bet now, so the others have to pay if they want to catch up.'; }
      else if (strongDraw && folds && L.canRaise) { A.move = 'raise'; A.semi = opp[0].name; A.to = clamp5(pot * .5); A.why = `You do not have it yet, but ${A.semi} folds a lot, so a bet may win right now. If ${A.semi} pays, one good card can still save you.`; }
      else { A.move = 'check'; A.why = strongDraw ? 'You are not winning yet, but one good card can fix that. Check, and you may see the next card for free.' : eq < thr - .2 ? 'You are probably losing right now. Checking is free, so do not put in more chips.' : 'Your hand is so-so. If you bet, the weak hands leave and the strong hands stay. So just check.'; }
    }
    return A;
  }

  // How good the choice was, given what you could know. Never judged on how the cards fell.
  function grade(A, type, to) {
    const raise = type === 'raise', res = (g, text) => ({ g, text });
    const over = raise && A.move === 'raise' && to > A.to * 2 + 10;
    if (over && to > A.to * 5) return res('miss', `Betting is right, but that is much too big. The weak hands run away and only the strong ones stay. About ${A.to} is plenty.`);
    if (over) return res('ok', `Good idea, but a bit big. About ${A.to} does the same job, and you risk less.`);
    if (type === A.move) return res('good', A.why);
    if (A.pre) {
      const { x, play, up } = A;
      if (type === 'fold') return A.move === 'raise' && x < up * .7 || A.move === 'call' && x < play * .6 ? res('miss', 'Those cards were good enough to play.') : res('ok', 'Very careful. Those cards were just good enough to play.');
      if (type === 'check') return res('ok', 'That is safe. But your cards were strong, so you could have asked for more chips.');
      if (type === 'call') return A.move === 'raise' ? res('ok', 'It is right to play. Raising is better, because then the weak hands have to pay more.') : x < play * 1.3 ? res('ok', 'That was close. Your cards were just a tiny bit too weak.') : res('miss', 'Those cards are too weak. They will lose you chips more often than they win.');
      return x < Math.max(play < 1 ? play : 0, up) * 1.35 ? res('ok', 'That was brave, and almost right.') : res('miss', 'Those cards are too weak to raise. The players who stay will mostly have better ones.');
    }
    const { eq, need, thr, big, strongDraw } = A;
    if (type === 'fold') return eq < need + .05 ? res('ok', 'That was close. Folding is fine.') : res('miss', `You win here about ${pc(eq)} times in 100, and you only needed ${Math.ceil(need * 100)}. It was a good deal.`);
    if (type === 'call') return A.move === 'raise' ? res('ok', 'Calling is fine. But you were winning by a lot, so you could have asked for more.') : eq > need - .05 ? res('ok', 'That was close. It cost just a tiny bit too much.') : res('miss', `You needed to win ${Math.ceil(need * 100)} times in 100, but you only win about ${pc(eq)}. It was a bad deal.`);
    if (type === 'check' && A.semi) return res('ok', `That is safe, and you may see the next card for free. But ${A.semi} folds a lot, so a bet could win the pot right now.`);
    if (type === 'check') return eq < thr + .12 ? res('ok', 'That is safe. A bet would probably have won a few more chips.') : res('miss', 'You were winning by a lot. When you check, they stay for free. Make them pay.');
    if (A.toCall) return A.move === 'call' && (eq > big - .15 || strongDraw) ? res('ok', 'That was brave. Calling was enough, but this can work.') : res('miss', A.move === 'fold' ? 'You were probably losing. If someone pays your raise, they almost always have a better hand.' : 'Calling was better. When you raise, the weak hands leave and only the strong ones stay.');
    return strongDraw ? res('ok', 'A clever try. They might give up. If they stay, one good card can still save you.') : eq > thr - .12 ? res('ok', 'That was close. Your hand was almost good enough to bet.') : res('miss', 'That was a bluff (betting with a weak hand). It only works if everybody gives up.');
  }

  // Why the pot went where it did.
  function explain(G) {
    const R = G.result, names = R.winners.map(i => i ? G.players[i].name : 'You');
    if (!R.showdown) return R.winners[0] ? `Everybody else gave up, so ${names[0]} wins and does not have to show any cards.` : 'Everybody else gave up, so you win. You do not even have to show your cards.';
    const main = R.pots[0].winners, w = main[0], ws = R.scores[w];
    const rest = G.players.map((p, i) => i).filter(i => !main.includes(i) && !G.players[i].folded).sort((a, b) => R.scores[b] - R.scores[a]);
    const who = main.map(i => i ? G.players[i].name : 'you'), has = w ? 'has' : 'have';
    if (main.length > 1) return cap(`${who.slice(0, -1).join(', ')} and ${who.at(-1)} have hands that are just as good, so they share the pot.`);
    let t = cap(`${who[0]} ${has} ${E.handName(ws)}.`);
    if (rest.length) {
      const i = rest[0], ls = R.scores[i], l = i ? G.players[i].name : 'you', lh = i ? 'has' : 'have';
      if (E.cat(ls) !== E.cat(ws)) t += ` That beats ${i ? G.players[i].name + "'s" : 'your'} ${E.handName(ls).replace(/^an? /, '')}.`;
      else if (E.handName(ls) === E.handName(ws)) {
        let z = 0; while (z < 4 && E.kick(ls, z) === E.kick(ws, z)) z++;
        t += ` ${cap(l)} ${lh} that too, so the next highest card decides it: ${E.ONE[E.kick(ws, z)]} against ${E.ONE[E.kick(ls, z)]}.`;
      } else t += ` ${cap(l)} ${lh} the same kind of hand, but lower: ${E.handName(ls)}.`;
    }
    return t;
  }
  return { read, checks, verdictOf, bridge, advise, grade, explain, rangeFor };
})();
if (typeof module !== 'undefined') module.exports = Coach;
