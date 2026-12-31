// The pages outside the table: home, lessons and puzzles. Everything here is worked out from the saved state S.
const Home = ({ S, save, num, menuCount, order }) => {
  const E = Engine, $ = id => document.getElementById(id), all = Lessons.length;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, GO = svg('<path d="M9.500 6l6 6-6 6"/>'), TICK = svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>');
  const chip = (col, on, text) => `<svg class="chip" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${col}"/><circle cx="32" cy="32" r="26.500" fill="none" stroke="${on}" stroke-width="9" stroke-dasharray="11 16.750"/><circle cx="32" cy="32" r="21" fill="${col}"/><circle cx="32" cy="32" r="18.500" fill="none" stroke="${on}" stroke-width="1.500" opacity=".6"/>${text}</svg>`;
  const word = (t, col) => `<text x="32" y="39.500" text-anchor="middle" fill="${col}" style="font:700 21px var(--head)">${t}</text>`, tick = '<path d="M23 33l6.500 6.500L42 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  const lock = '<g fill="none" stroke="#cbb9a8" stroke-width="3.500" stroke-linejoin="round"><path d="M23 30h18v14H23zM26.500 30v-4.500a5.500 5.500 0 0 1 11 0V30"/></g>', open = i => i === S.lesson || Lessons.open(i, S.done);
  const medal = (d, now, i) => !d && !now && !open(i) ? chip('#33281f', '#5d4d40', lock) : d ? chip('#2f8159', '#fff', tick) : now ? chip('#f0b64a', '#2a2420', word(i + 1, '#2a2420')) : chip('#4a3b30', '#8d7b6b', word(i + 1, '#f8f1e8'));
  const html = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  const names = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
  const bar = (v, label) => `<i class="meter" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}" style="--v:${v}%"></i>`;

  // Levels are chips. They go up with good choices, never with luck.
  const LEVELS = [['White chip', 0, '#e9e3da', '#8b7f74'], ['Red chip', 25, '#b5382f', '#fff'], ['Blue chip', 75, '#2c5f86', '#fff'], ['Green chip', 200, '#2f8159', '#fff'], ['Black chip', 500, '#26221f', '#f0b64a']];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // The lesson in progress, or the first one not finished yet.
  const next = () => S.lesson < all && !S.done[S.lesson] ? S.lesson : Lessons.findIndex((_, i) => !S.done[i]);
  const part = i => Lessons.parts.find(p => i < p[2]);
  const running = () => S.G && !S.G.done && (S.log.length || S.step || S.G.street || S.lesson >= all);

  // ---------- puzzles ----------
  let made = {};
  function spot() {
    const day = today();
    if (S.puz?.day !== day) S.puz = { day, n: 0, pick: null, first: null };
    const key = `${day} ${S.puz.n}`;
    if (made.key !== key) made = { key, ...Puzzle.make(day, S.puz.n) };
    return made;
  }
  const label = (A, m, isBet) => ({ fold: 'Fold', check: 'Check', call: `Call ${num(A.toCall)}`, raise: `${isBet ? 'Bet' : 'Raise to'} ${num(A.to)}` })[m];
  function answer(move) {
    const { A } = spot(); if (S.puz.pick) return;
    const g = Coach.grade(A, move, A.to).g; S.puz.pick = move; if (S.puz.n === 0) S.puz.first = g;
    S.chose++; if (g !== 'miss') S.right++; S.puzzles = (S.puzzles || 0) + 1;
    save(); draw(); $('puzSay').focus({ preventScroll: true }); $('puzSay').scrollIntoView({ block: 'nearest' });
  }
  function drawPuzzle() {
    const { G, A } = spot(), me = G.players[0], left = G.players.filter((p, i) => i && !p.folded), isBet = !G.currentBet, pick = S.puz.pick, mark = pick && Coach.grade(A, pick, A.to), g = mark?.g;
    const bettor = G.raises && G.lastRaiser > 0 ? G.players[G.lastRaiser] : null, early = left.filter(p => p.pre === 'raise');
    const said = { good: 'Good choice!', ok: 'That is okay.', miss: 'Not this time.' };
    html($('puzTitle'), S.puz.n ? `Extra puzzle ${S.puz.n}` : 'Puzzle of the day');
    html($('puzFelt'), `<div class="against">${left.map(p => `<span>${Art.avatar(p.id)}<b>${p.name}</b>${p === bettor ? `<em>${G.raises > 1 ? 'Raised to' : 'Bet'} ${num(p.bet)}</em>` : ''}</span>`).join('')}</div>
      <div class="cards" role="group" aria-label="Shared cards">${[0, 1, 2, 3, 4].map(i => Art.card(G.board[i])).join('')}</div><p class="pot">Pot ${num(E.pot(G))}</p>
      <div class="cards mine" role="group" aria-label="Your cards">${me.cards.map(c => Art.card(c)).join('')}</div>`);
    const story = [`You are playing against ${names(left.map(p => p.name))}.`, early.length ? `${names(early.map(p => p.name))} raised before the flop.` : '', bettor ? `Now ${bettor.name} ${G.raises > 1 ? 'raises to' : 'bets'} ${num(bettor.bet)}. ${Bots.STYLE[bettor.id].tip} You pay ${num(A.toCall)} to stay.` : 'Nobody has bet. It is your turn.'].filter(Boolean);
    const moves = A.toCall ? ['fold', 'call', 'raise'] : ['check', 'raise'];
    html($('puzAsk'), `<h2>What do you do?</h2><p>${story.join(' ')}</p><div class="choices">${moves.map(m => `<button type="button" data-puz="${m}"${pick ? ' disabled' : ''} class="${pick ? m === A.move ? 'best' : m === pick ? 'mine' : '' : ''}">${label(A, m, isBet)}${pick && m === A.move ? TICK : ''}</button>`).join('')}</div>`);
    html($('puzSay'), !pick ? '' : `<div class="said ${g}"><img src="img/dealer.webp" width="192" height="192" alt=""><div><h3>${said[g]}</h3>${g === 'good' ? '' : `<p>${mark.text}</p><p><b>I would ${label(A, A.move, isBet).toLowerCase()}.</b></p>`}<p>${A.why}</p></div></div>
      <div class="bars">${A.bars.map(b => `<div class="bar ${b.need ? 'need' : ''}"><span>${b.label}<b>${b.v}%</b></span><i style="--v:${b.v}%"></i></div>`).join('')}</div>
      <p class="quiet">You have ${A.short}. ${A.facts.filter(f => !/^You pay/.test(f) && f !== Bots.STYLE[bettor?.id]?.tip).join(' ')}</p>
      <button type="button" class="gold" data-more>Try another one</button>`);
    $('puzSay').hidden = !pick;
  }

  // ---------- the table before you sit down ----------
  // Seats in the same order as at the 3D table, in percent of the felt. The dealer stands between Fox and Bear.
  const AT = { tortoise: [1.5, 48], owl: [16, 4], fox: [38.500, 0], host: [61.500, 0], bear: [84, 4], hare: [98.500, 48], you: [50, 100] }, FIRST = ['owl', 'fox', 'bear', 'hare', 'tortoise'];
  const inHand = () => S.lesson >= all && running(), sameTeam = () => S.G.players.slice(1).map(p => p.id).join() === S.team.join();
  function setTeam(ids) { S.team = order.filter(id => ids.includes(id)); S.asked = true; save(); draw(); }
  function drawSeats() {
    const map = $('seatMap'), n = S.team.length, mid = inHand(), mine = S.stacks.you ?? 1000, spot = id => `style="left:${AT[id][0]}%;top:${AT[id][1]}%"`;
    if (!map._h) {
      html(map, `<div class="rim"></div><dl id="seatFacts"></dl>${order.map(id => `<button type="button" class="chair" data-seat="${id}" ${spot(id)}>${Art.avatar(id)}<i aria-hidden="true"></i><span><b>${Bots.STYLE[id].name}</b><small>${Bots.STYLE[id].habit}</small></span></button>`).join('')}
        <div class="chair host" ${spot('host')}><img src="img/dealer.webp" width="192" height="192" alt=""><span><b>Biscuit</b><small>The dealer</small></span></div><div class="chair me" ${spot('you')}>${Art.avatar('you')}<span><b>You</b></span></div>`);
      html($('seatCount'), `<h2 id="countT">How many players?</h2><div>${[2, 3, 4, 5, 6].map(k => `<button type="button" data-count="${k}" aria-label="${k} players"></button>`).join('')}</div>`);
    }
    for (const b of map.querySelectorAll('[data-seat]')) { const on = S.team.includes(b.dataset.seat); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    html($('seatFacts'), `<div><dt>Blinds</dt><dd>5 and 10</dd></div><div><dt>Your chips</dt><dd>${num(mid ? S.G.players[0].stack : mine < 200 ? 1000 : mine)}</dd></div>`);
    for (const b of $('seatCount').querySelectorAll('button')) { const k = +b.dataset.count, on = k === n + 1; html(b, on ? chip('#f0b64a', '#2a2420', word(k, '#2a2420')) : chip('#4a3b30', '#8d7b6b', word(k, '#f8f1e8'))); b.setAttribute('aria-pressed', on); }
    html($('seatSay'), mid && !sameTeam() ? 'You are in the middle of a hand. It will stop, and everybody gets their chips back.' : `With luck alone, you would win 1 hand in ${n + 1}. ${n === 1 ? 'Playing one animal is quick.' : n < 4 ? 'This is a good size for learning.' : 'With this many players, wait for good cards.'}`);
    html($('seatGo'), `<button type="button" class="gold" data-sit>${mid && sameTeam() ? 'Keep playing' : 'Deal me in'}</button>${S.lesson < all && running() ? `<button type="button" class="light" data-page="play">Back to lesson ${S.lesson + 1}</button>` : ''}`);
  }
  function seat(id) {
    if (!S.team.includes(id)) return setTeam([...S.team, id]);
    if (S.team.length > 1) return setTeam(S.team.filter(x => x !== id));
    $('seatSay')._h = ''; html($('seatSay'), `${Bots.STYLE[id].name} has to stay. You need somebody to play with.`);
  }
  // A number fills the empty seats, or empties the last ones.
  function count(k) { const ids = [...S.team]; for (const id of FIRST) if (ids.length < k - 1 && !ids.includes(id)) ids.push(id); for (const id of [...FIRST].reverse()) if (ids.length > k - 1 && ids.includes(id)) ids.splice(ids.indexOf(id), 1); setTeam(ids); }

  // ---------- lessons ----------
  function drawLearn() {
    const n = menuCount(), at = next();
    html($('learnTop'), `<div><b>${n} of ${all} done</b>${bar(n / all * 100, 'Lessons done')}</div>${at >= 0 ? `<button type="button" class="gold" data-lesson="${at}">${n || running() ? 'Keep going' : 'Start lesson 1'}</button>` : '<button type="button" class="gold" data-real>Play for real</button>'}`);
    html($('learnList'), Lessons.map((l, i) => { const d = S.done[i], now = i === at, p = part(i), shut = !open(i); return `${i === p[1] ? `<li class="part"><h2>${p[0]}</h2></li>` : ''}<li class="${now ? 'now' : ''}${d ? ' ticked' : ''}${shut ? ' shut' : ''}"><button type="button" data-lesson="${i}"${now ? ' aria-current="step"' : ''}${shut ? ' aria-disabled="true"' : ''}>${medal(d, now, i)}<span><b>${l.title}</b><small>${d ? l.rule : shut ? `Finish lesson ${i} first` : l.about}</small></span>${shut ? '' : GO}</button></li>`; }).join(''));
  }

  // ---------- home ----------
  function drawHome() {
    const hour = new Date().getHours(), at = next(), n = menuCount(), team = S.team.map(id => Bots.STYLE[id].name), { G, A } = spot(), solved = S.puz.first, first = !S.hands && !n && S.lesson < all, mid = S.lesson >= all && running(), mine = S.stacks.you ?? 1000;
    html($('playCard'), `<div><h1 id="hello">${hour < 5 || hour >= 18 ? 'Good evening!' : hour < 12 ? 'Good morning!' : 'Good afternoon!'}</h1><p>${first ? 'Never played poker? I will teach you from the very start, one small step at a time.' : `${names(team)} ${team.length > 1 ? 'are' : 'is'} at the table. You have ${num(mid ? S.G.players[0].stack : mine < 200 ? 1000 : mine)} chips.`}</p>
      <div class="two-up">${first ? '<button type="button" class="gold" data-lesson="0">Teach me to play</button><button type="button" class="light" data-real>I can play</button>' : `<button type="button" class="gold" data-real>${mid ? 'Keep playing' : 'Deal me in'}</button><button type="button" class="light" data-page="seats">Set up table</button>`}</div><button type="button" id="help"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.400 9.500a2.700 2.700 0 1 1 3.900 2.400c-.8.4-1.300 1-1.300 1.900M12 16.800v.1"/></svg>New here? Show me around</button></div><img src="img/table-${Seasons.pick(S.season)}.webp" width="1400" height="600" alt="The card table: Owl, Fox and Bear hold their cards while Biscuit the dealer, a beagle in a bow tie, waits by the fire.">`);
    // The dealer teaches. Every lesson is a chip on the way.
    const now = part(at < 0 ? all - 1 : at), did = Lessons.slice(now[1], now[2]).filter((_, i) => S.done[now[1] + i]).length; // the home page shows one group at a time
    const say = !n && !running() ? 'I am the dealer. Is this your first time? I will show you how to play.' : at < 0 ? 'You know all my lessons. Well done!' : `${now[0]}: ${did} of ${now[2] - now[1]} done. Next is “${Lessons[at].title}”`;
    html($('trail'), `<header><img src="img/dealer.webp" width="192" height="192" alt=""><div><h2>Lessons with Biscuit</h2><p role="status">${say}</p></div>${at < 0 ? '<button type="button" class="wide" data-page="learn">See the lessons</button>' : `<button type="button" class="gold" data-lesson="${at}">${at === S.lesson && running() ? 'Keep going' : `Start lesson ${at + 1}`}</button>`}</header>
      <ol class="${now[2] - now[1] > 5 ? '' : 'few'}">${Lessons.map((l, i) => { if (part(i) !== now) return ''; const d = S.done[i], now_ = i === at, shut = !open(i); return `<li class="${d ? 'ticked' : now_ ? 'now' : ''}${shut ? ' shut' : ''}"><button type="button" data-lesson="${i}" aria-label="Lesson ${i + 1}, ${l.title}${d ? ', done' : shut ? `, locked. Finish lesson ${i} first` : ''}"${shut ? ` aria-disabled="true" title="Finish lesson ${i} first"` : ''}${now_ ? ' aria-current="step"' : ''}>${medal(d, now_, i)}<span>${l.title}</span></button></li>`; }).join('')}</ol>`);
    html($('puzCard'), `<button type="button" class="felt" data-page="puzzles" aria-label="Open the puzzle"><span class="cards">${G.players[0].cards.map(c => Art.card(c)).join('')}</span></button><div><h2>Puzzle of the day</h2>
      <p>${solved ? `${solved === 'miss' ? 'You tried it.' : 'You solved it!'} A new one comes tomorrow.` : `You against ${names(G.players.filter((p, i) => i && !p.folded).map(p => p.name))}. The pot is ${num(A.pot)}. What would you do?`}</p><button type="button" class="wide" data-page="puzzles"${solved ? ' data-more' : ''}>${solved ? 'Try an extra one' : 'Solve it'}</button></div>`);
    const r = S.right, L = LEVELS.findLastIndex(l => r >= l[1]), [name, from, col, on] = LEVELS[L], up = LEVELS[L + 1];
    html($('levelCard'), `<div class="rank">${chip(col, on, '')}<div><h2>${name}</h2><p>${num(r)} good choice${r === 1 ? '' : 's'}${S.chose ? ` out of ${num(S.chose)}` : ' so far'}</p></div></div>
      ${bar(up ? (r - from) / (up[1] - from) * 100 : 100, 'Progress to the next chip')}<p class="ends">${up ? `${num(up[1] - r)} more for the ${up[0].toLowerCase()}` : 'This is the top chip. Well played!'}</p>${S.last ? `<p class="ends"><span>Last hand: ${S.last[0].toLowerCase() + S.last.slice(1)}</span></p>` : ''}`);
  }

  const views = { home: drawHome, seats: drawSeats, learn: drawLearn, puzzles: drawPuzzle };
  let at = 'home';
  function draw(page = at) { at = page; views[at]?.(); }
  $('home').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (at === 'home' && b.closest('.shut')) $('trail').querySelector('header p').textContent = `Lesson ${+b.dataset.lesson + 1} is locked. Finish lesson ${b.dataset.lesson} first.`, $('trail')._h = ''; // drawn again next time
    if (b.dataset.puz) answer(b.dataset.puz);
    if ('more' in b.dataset && spot() && S.puz.pick) { S.puz.n++; S.puz.pick = null; save(); if (at === 'puzzles') { draw(); $('pages').scrollTop = 0; $('puzAsk').querySelector('button').focus({ preventScroll: true }); } }
    if (b.dataset.seat) seat(b.dataset.seat); else if (b.dataset.count) count(+b.dataset.count);
    if (b.dataset.open) $(b.dataset.open).click();
  });
  return { draw };
};
