// The other players. Each one has a clear habit, so you can practise reading people.
// They only ever look at their own cards and the shared cards.
const Bots = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  // open/call/three: share of starting hands they raise, call a raise with, and re-raise.
  // value: how good a hand must be before they bet. bluff: how often they bet with nothing.
  // loose: how far below the right price they will still call (negative = stricter).
  const STYLE = {
    owl:      { name: 'Owl',      habit: 'Waits for good cards',  tip: 'Owl almost never bluffs. If Owl bets, Owl is strong.', open: .16, limp: .18, call: .12, three: .03, value: .74, raise: .90, bluff: .04, loose: -.08 },
    fox:      { name: 'Fox',      habit: 'Bluffs a lot',          tip: 'Fox bluffs a lot. Fox may bet with nothing, so do not always give up.', open: .32, limp: .34, call: .24, three: .07, value: .60, raise: .84, bluff: .34, loose: .02 },
    bear:     { name: 'Bear',     habit: 'Calls almost anything', tip: 'Bear hates to fold. Bet your good hands, and never bluff Bear.', open: .08, limp: .62, call: .55, three: .02, value: .80, raise: .93, bluff: .03, loose: .16 },
    hare:     { name: 'Hare',     habit: 'Raises all the time',     tip: 'Hare raises with all kinds of cards, so do not be too scared of it.', open: .46, limp: .46, call: .26, three: .12, value: .54, raise: .78, bluff: .26, loose: .03 },
    tortoise: { name: 'Tortoise', habit: 'Careful, rarely bets',  tip: 'Tortoise is quiet. If Tortoise raises, watch out!', open: .07, limp: .32, call: .22, three: .02, value: .82, raise: .94, bluff: .02, loose: .00 }
  };

  // Used for the taught hands. c = check or call, f = check or fold, r = raise, b50 = bet half the pot.
  function scripted(G, code) {
    const L = E.legal(G);
    if (code === 'f') return { type: L.canCheck ? 'check' : 'fold' };
    if (code === 'r' && L.canRaise && G.raises < 2) return { type: 'raise', to: Math.max(L.min, G.currentBet * 3) };
    if (code[0] === 'b' && L.canCheck && L.canRaise) return { type: 'raise', to: Math.max(L.min, Math.round(E.pot(G) * +code.slice(1) / 100 / 5) * 5) };
    return { type: L.canCheck ? 'check' : 'call' };
  }

  function decide(G, rnd = Math.random) {
    const i = G.toAct, p = G.players[i], S = STYLE[p.id], L = E.legal(G), pot = E.pot(G);
    const round5 = x => Math.max(L.min, Math.round(x / 5) * 5);
    const raise = to => L.canRaise ? { type: 'raise', to: Math.min(L.max, round5(to)) } : { type: L.canCheck ? 'check' : 'call' };
    const pass = { type: L.canCheck ? 'check' : 'fold' }, call = { type: L.canCheck ? 'check' : 'call' };
    if (G.street === 0) {
      const x = E.pct(...p.cards), few = G.players.length === 2 ? 1.9 : 1;
      if (G.raises === 0) {
        if (x < S.open * few) return raise(G.bb * 3);
        return x < S.limp * few ? call : pass;
      }
      if (x < S.three * few && G.raises < 4) return raise(G.currentBet * 3);
      const big = L.toCall / G.bb, tight = big > 30 ? .25 : big > 10 ? .5 : 1;
      return x < S.call * few * tight / (G.raises > 1 ? 1.6 : 1) ? call : pass;
    }
    const others = E.live(G).length - 1;
    const h = E.equity(p.cards, G.board, [() => true], 160, rnd) - .04 * (others - 1); // against one random hand
    if (L.canCheck) {
      if (h > S.value) return raise(pot * (.45 + rnd() * .3));
      return rnd() < S.bluff / others ? raise(pot * (.4 + rnd() * .25)) : call;
    }
    const need = L.toCall / (pot + L.toCall);
    if (h > S.raise && G.raises < 3) return raise(G.currentBet * 2.8);
    if (rnd() < S.bluff * .12 && G.raises < 2) return raise(G.currentBet * 2.8);
    // A bet means the bettor is likely ahead of a random hand, so ask for more than the bare price.
    const fear = .10 + .16 * Math.min(1.5, L.toCall / Math.max(1, pot - L.toCall)) + (G.raises > 1 ? .08 : 0);
    return h > need + fear - S.loose ? call : pass;
  }
  return { STYLE, decide, scripted };
})();
if (typeof module !== 'undefined') module.exports = Bots;
