// Which chip lies where, and where it goes next. Every chip is one thing that moves from pile to pile, so chips never pop up or vanish
// on the way: from a stack (own), to a bet, to the pot, to the winner (win), and into the winner's stack when the next hand starts.
// Nothing here draws; js/scene.js reads `all` and shows it.
const Chips = (() => {
  const VALUES = [500, 100, 25, 5, 1], TALL = 10; // how many chips stand on top of each other
  // A stack with some small chips in it, so there is something to bet with.
  function bank(a) {
    const start = a, one = a % 5; a -= one;
    const five = a % 25 / 5 + (start >= 100 ? 5 : 0); a -= five * 5;
    const quarter = a % 100 / 25 + (start >= 300 ? 4 : 0); a -= quarter * 25;
    const hundred = start < 1500 ? a / 100 : a % 500 / 100 + 5; a -= hundred * 100;
    return [a / 500, hundred, quarter, five, one];
  }

  function table() {
    const all = new Set(), piles = {}, paid = [];
    const pile = k => piles[k] ??= { key: k, cols: [] };
    const inside = p => p.cols.flatMap(c => c.list), sum = k => inside(pile(k)).reduce((t, c) => t + c.v, 0);
    // The next free place in a pile: on top of its own colour, or a new column.
    function join(p, chip) {
      let i = p.cols.findIndex(c => c.list.length && c.v === chip.v && c.list.length < TALL);
      if (i < 0) i = p.cols.findIndex(c => !c.list.length);
      if (i < 0) i = p.cols.push({ v: 0, list: [] }) - 1;
      const c = p.cols[i]; c.v = chip.v; c.list.push(chip); return { pile: p, col: i, high: c.list.length - 1 };
    }
    function add(p, v) { const c = { v, legs: [], end: 0, dx: Math.random() - .5, dz: Math.random() - .5, turn: Math.random() * 6 }; c.at = join(p, c); all.add(c); }
    function empty(k) { const p = pile(k); for (const c of inside(p)) all.delete(c); p.cols = []; }
    function fill(k, counts) { empty(k); counts.forEach((n, i) => { for (; n > 0; n--) add(pile(k), VALUES[i]); }); }
    const last = (p, v) => p.cols.findLast(c => c.list.length && c.v === v);
    // Takes chips worth exactly this much off the top, changing a big chip into small ones when it has to.
    function take(p, amount) {
      const out = [];
      while (amount > 0) {
        const v = VALUES.find(v => v <= amount && last(p, v)); if (v) { out.push(last(p, v).list.pop()); amount -= v; continue; }
        const big = VALUES.findLast(v => v > amount && last(p, v)); if (!big) return null;
        all.delete(last(p, big).list.pop()); const small = VALUES[VALUES.indexOf(big) + 1]; for (let n = big / small; n > 0; n--) add(p, small);
      }
      return out;
    }
    // Sends chips on their way, one shortly after the other. Gives back when the last one arrives.
    function move(from, to, amount, how) {
      const chips = take(pile(from), amount); let end = how.at; if (!chips) return end;
      chips.forEach((c, k) => { const at = Math.max(how.at + k * Math.min(how.gap, .3 / chips.length), c.end); c.legs.push({ ...join(pile(to), c), at, time: how.time, toss: !!how.toss }); c.end = at + how.time; end = Math.max(end, c.end); });
      return end;
    }
    const messy = (k, now) => { const p = pile(k), l = inside(p); return l.length && l.every(c => c.end <= now) && (l.length > 36 || p.cols.length > 6); };

    // Brings the table in line with the game. Gives back when the bets have been collected, so the next cards can wait for it.
    function update(G, now, { fresh, pace = 1 }) {
      const won = i => G.done ? G.result.won[i] : 0; let clear = now, busy = now;
      if (fresh) {
        empty('pot');
        G.players.forEach((p, i) => { empty('bet' + i); paid[i] = 0; const w = sum('win' + i); if (w) move('win' + i, 'own' + i, w, { at: now, time: .5 * pace, gap: .015 }); });
      }
      G.players.forEach((p, i) => {
        const own = 'own' + i, due = p.total - paid[i], had = p.stack - won(i) + due;
        if (sum(own) !== had) fill(own, bank(had)); else if (messy(own, now)) fill(own, bank(had));
        if (due > 0) busy = Math.max(busy, move(own, 'bet' + i, due, { at: now + .05, time: .46 * pace, gap: .06 * pace, toss: true }));
        // A bet nobody matched goes back. It may have been collected already.
        if (due < 0) { const b = Math.min(-due, sum('bet' + i)), how = { at: now + .05, time: .46 * pace, gap: .03 * pace }; if (b) busy = Math.max(busy, move('bet' + i, own, b, how)); if (-due - b) busy = Math.max(busy, move('pot', own, -due - b, how)); }
        paid[i] = p.total;
      });
      if (messy('pot', now)) fill('pot', bank(sum('pot')));
      G.players.forEach((p, i) => { const extra = sum('bet' + i) - (G.done ? 0 : p.bet); if (extra > 0) clear = Math.max(clear, move('bet' + i, 'pot', extra, { at: busy + .06, time: .5 * pace, gap: .02 * pace })); });
      return clear;
    }
    // The end of the hand: the pot goes to whoever won it.
    function payout(G, at, pace = 1) { G.result.won.forEach((w, i) => { const more = w - sum('win' + i); if (more > 0) move('pot', 'win' + i, more, { at, time: .75 * pace, gap: .025 * pace }); }); }
    // Everything arrives at once: after a reload, or for people who want no movement.
    function finish() { for (const c of all) { if (c.legs.length) c.at = c.legs.at(-1); c.legs = []; c.end = 0; } }
    function clear() { all.clear(); for (const k in piles) delete piles[k]; paid.length = 0; }
    return { all, pile, sum, update, payout, finish, clear };
  }
  return { VALUES, bank, table };
})();
if (typeof module !== 'undefined') module.exports = Chips;
