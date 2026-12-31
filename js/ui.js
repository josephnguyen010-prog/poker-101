// The screen. Everything that must survive a reload lives in S and is saved after each step.
{
  const $ = id => document.getElementById(id), E = Engine;
  const KEY = 'poker-coach-1', START = 1000, LOW = 200;
  const ORDER = ['tortoise', 'owl', 'fox', 'bear', 'hare'], TRIO = ['owl', 'fox', 'bear'], WARM = 10; // after this many real hands with the three, the other two ask to join. The order is left to right around the table; the lessons always use the three
  const fresh = () => ({ v: 2, lesson: 0, step: 0, done: {}, dock: false, why: false, level: 'full', team: TRIO, speed: 'slow', stacks: {}, button: 0, G: null, advice: null, verdict: null, log: [], show: false, scored: false, after: 0, tried: [], chose: 0, right: 0, hands: 0, net: 0, topped: '', last: '', puz: null, puzzles: 0, toured: false, season: 'auto', real: 0, asked: false, tries: {}, total: Lessons.length });
  let S = fresh(), timer = 0, next = null, read = new Set(), soon = 0, dealing = false, sizing = false, betTo = 0, drawn = { hand: null, board: 0 };
  let o0 = null; try { const o = o0 = JSON.parse(localStorage.getItem(KEY)); if (o && o.G) S = { ...S, ...o, v: 2 }; if (o && o.G && o.v !== 2) Object.assign(S, { lesson: 0, done: {}, G: null }); } catch {} // the lessons were rewritten: start them again, keep chips and score
  if (o0 && !o0.done && S.lesson < Lessons.length) for (let i = 0; i < S.lesson; i++) S.done[i] = {}; // older saves did not keep a list of finished lessons
  if (o0 && o0.G && S.lesson >= (o0.total ?? 8)) S.lesson = Lessons.length; S.total = Lessons.length; // the number after the last lesson means playing for real, so it moves when lessons are added
  if (S.size) { S.team = S.size === 5 ? ORDER : S.size === 1 ? ['fox'] : TRIO; delete S.size; } // older saves only had a number
  delete S.menu; // the lessons used to stay open beside the table
  S.team = ORDER.filter(id => [].concat(S.team).includes(id)); if (!S.team.length) S.team = TRIO;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const lesson = () => Lessons[S.lesson];
  const STREET = ['Cards', 'Flop', 'Turn', 'River'], ON = [' before the flop', ' on the flop', ' on the turn', ' on the river'];
  const num = n => n.toLocaleString('en-US'), commas = h => h.replace(/\b\d{4,}\b/g, d => num(+d));

  let threeD = false, quiet = true, here = document.body.dataset.page; // which page is showing: home, play, learn or puzzles
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  function newHand() {
    clearTimeout(timer);
    const L = lesson(), ids = ['you', ...(L ? TRIO : S.team)];
    S.topped = '';
    const players = ids.map(id => {
      let stack = L ? START : S.stacks[id] ?? START;
      if (stack < LOW) { stack = START; if (id === 'you') S.topped = `You were almost out of chips, so here are ${START} again. They are only for practice.`; }
      return { id, name: id === 'you' ? 'You' : Bots.STYLE[id].name, stack };
    });
    if (!L) S.button = (S.button + 1) % ids.length;
    S.G = E.newHand({ players, button: L ? L.button : S.button, rig: L ? { hands: L.hands.map(E.cards), board: E.cards(L.board) } : null });
    Object.assign(S, { step: 0, advice: null, verdict: null, log: [], show: false, scored: false, after: 0, tried: [], tries: {} }); // after: 0 the result, 1 the new words, 2 the question
    drawn = { hand: null, board: 0 }; read.clear();
    go();
  }

  // You start with three animals. Once you have had some practice, the other two ask to join, one time only.
  const growing = () => !lesson() && S.G.done && !S.asked && S.real >= WARM && S.team.join() === TRIO.join();
  // Every fifth hand, a player who is choosing well on full help hears about the next step up.
  const ready = () => !lesson() && !growing() && S.level === 'full' && S.hands % 5 === 0 && S.chose >= 20 && S.right / S.chose >= .8;
  // After a lesson: the next one not done yet, or the real game when all are.
  const following = () => { const left = Lessons.map((_, i) => i).filter(i => !S.done[i]); return left.find(i => i > S.lesson) ?? left[0] ?? Lessons.length; };
  const teaching = () => lesson() && S.step < lesson().steps.length;
  const open = i => i === S.lesson || Lessons.open(i, S.done); // you may stay in a lesson you started before there were locks
  const part = i => Lessons.parts.find(p => i < p[2]), learned = () => { const [, a, b] = Lessons.parts[0]; for (let i = a; i < b; i++) if (!S.done[i]) return false; return true; }; // all the basics

  // Looks at the state and does the next thing. Safe to call again after a reload.
  function go() {
    clearTimeout(timer);
    const G = S.G;
    if (G.done && !S.scored) {
      S.scored = true; S.hands++;
      const me = G.players[0], won = me.stack - me.start;
      S.last = `${won > 0 ? `You won ${num(won)}` : won < 0 ? `You lost ${num(-won)}` : 'You broke even'}${me.folded ? '. You folded' : G.result.showdown ? ` with ${E.handName(E.score([...me.cards, ...G.board]))}` : ''}.`;
      if (lesson()) S.done[S.lesson] = { right: S.log.filter(x => x.g !== 'miss').length, of: S.log.length };
      else { for (const p of G.players) S.stacks[p.id] = p.stack; S.net += G.players[0].stack - G.players[0].start; S.real++; }
    }
    const playing = here === 'play' && !G.done && !teaching(); // the table waits while another page is open
    if (playing && !G.pending && G.toAct === 0 && !S.advice) { S.advice = Coach.advise(G); S.show = sizing = false; betTo = S.advice.to; }
    save(); draw();
    if (playing) { // and nobody plays before everyone has picked up their cards
      const hold = threeD ? Scene.wait() * 1000 : 0;
      next = G.pending ? () => { E.deal(G); go(); } : G.toAct > 0 ? () => { bot(); go(); } : null;
      if (next) timer = setTimeout(next, hold + reading(G));
    }
  }
  // What the coach says while you wait, and how long it stays: long enough to read it. "Next" moves on at once.
  const card = n => n === 1 ? ['Here comes the flop', 'Three cards that everybody shares.'] : n > 3 ? ['Time to show the cards', 'Now we see who wins.'] : ['One more card', 'Everybody shares this one too.'];
  const waiting = G => { const p = G.players[G.toAct]; return !p ? card(G.street + 1) : G.players[0].folded ? ['You are out of this one', 'You can still learn. Watch who bets and who gives up.'] : [`${p.name} is thinking`, S.speed === 'fast' ? '' : Bots.STYLE[p.id].tip]; };
  function reading(G) {
    const says = waiting(G).join(' '), again = read.has(says), out = G.players[0].folded, v = S.verdict, words = t => t.split(' ').length * 250;
    const note = v && !read.has(v) ? 1000 + (v.g === 'good' && v.told ? 0 : words(v.text)) : 0; read.add(says).add(v); // what the coach thought of your move is new too
    if (S.speed === 'fast') return G.pending ? 600 : out ? 700 : 1100;
    if (G.pending && G.street < 3 && threeD && !matchMedia('(prefers-reduced-motion:reduce)').matches) return note + 1600; // the same words stay while the cards fly in
    return note + (again && !G.pending ? out ? 1500 : 2500 : 800 + words(says));
  }
  function bot() {
    const G = S.G, p = G.players[G.toAct], L = lesson();
    const m = L ? Bots.scripted(G, L.bots[p.id][G.street]) : Bots.decide(G);
    E.act(G, m.type, m.to);
  }
  function choose(type) {
    const G = S.G, A = S.advice;
    if (!A || G.toAct !== 0 || teaching() || dealing) return;
    const L = E.legal(G);
    if (type === 'call' && L.canCheck) type = 'check';
    if (type === 'fold' && L.canCheck || type === 'raise' && !L.canRaise) return;
    const to = Math.max(L.min, Math.min(L.max, betTo)), g = Coach.grade(A, type, to);
    const did = type === 'raise' ? (L.isBet ? `bet ${to}` : `raised to ${to}`) : { fold: 'folded', check: 'checked', call: `called ${L.toCall}` }[type];
    S.verdict = { ...g, did, street: G.street, told: S.level === 'full' || S.show };
    S.log.push(S.verdict); S.chose++;
    if (g.g !== 'miss') { S.right++; }
    S.advice = null;
    E.act(G, type, to); go();
  }
  // Finish the hand at once after folding.
  function skip() { const G = S.G; for (let i = 0; !G.done && i < 200; i++) G.pending ? E.deal(G) : bot(); go(); }

  // ---------- drawing ----------
  const html = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  function draw() {
    const G = S.G, L = lesson(), step = teaching() ? L.steps[S.step] : null, me = G.players[0];
    const isNew = drawn.hand !== G.players[0].cards.join(), R = G.result;
    let five = null;
    if (G.done && R.showdown) five = new Set(E.bestFive([...G.players[R.pots[0].winners[0]].cards, ...G.board]));
    const mark = c => five ? (five.has(c) ? 'win' : 'dim') : '';
    const did = (p, i) => {
      const w = R && R.won[i], t = w ? `Wins ${num(w)}` : G.done || i && p.folded ? '' : p.last; // a fold shows on the name tag, so nothing covers the cards
      const betting = w || /^(Bet|Raise|All)/.test(t) || /blind$/.test(t);
      return `<span class="did ${betting ? 'bet' : ''}">${/blind$/.test(t) ? t + ' ' + p.bet : t.replace(/\d{4,}/, d => num(+d))}</span>`.replace(/(Small|Big) blind/, '<span class="long">$1 </span>blind');
    };
    // Small screens show the latest move on the name tag instead of on the table.
    const tagLine = (p, i) => { if (p.folded) return '<span class="act">Folded</span>'; const d = did(p, i); return /><\/span>$/.test(d) ? '' : d.replace('class="did', 'class="act'); };
    $('opps').dataset.n = G.players.length - 1;
    html($('opps'), G.players.slice(1).map((p, k) => {
      const i = k + 1, open = G.done;
      return `<div class="seat ${p.folded ? 'out' : ''} ${G.toAct === i && !step ? 'turn' : ''}"><div class="tag"><div class="face">${Art.avatar(p.id)}${G.button === i ? '<span class="dealer" title="Dealer button">D</span>' : ''}</div>
      <strong>${p.name}</strong>${p.folded ? '<small class="gone">Folded</small>' : ''}<small class="stack">${num(p.stack)}<span class="long"> chips</span></small>${tagLine(p, i)}</div>
      <div class="mini">${p.cards.map(c => Art.card(open ? c : null, open && !p.folded ? mark(c) : '')).join('')}</div>${did(p, i)}</div>`;
    }).join(''));
    html($('board'), [0, 1, 2, 3, 4].map(i => Art.card(G.board[i], (i >= drawn.board && G.board[i] !== undefined ? 'new ' : '') + mark(G.board[i]))).join(''));
    html($('pot'), `Pot ${num(G.done ? R.total : E.pot(G))}`);
    html($('hero'), `<div class="me tag"><strong>You${G.button === 0 ? '<span class="dealer" title="Dealer button">D</span>' : ''}</strong><small>${num(me.stack)}<span class="long"> chips</span></small></div>
      <div class="two ${step && step.at === 'hero' ? 'focus' : ''}">${me.cards.map(c => Art.card(c, (isNew ? 'new ' : '') + (me.folded ? 'dim' : mark(c)))).join('')}</div><div class="side">${did(me, 0)}</div>`);
    $('board').classList.toggle('focus', !!step && step.at === 'board');
    $('pot').classList.toggle('over', G.done); $('pot').classList.toggle('focus', !!step && step.at === 'pot');
    const shown = drawn.board; drawn = { hand: G.players[0].cards.join(), board: G.board.length };
    $('host').hidden = !step; // Biscuit's name is only needed while a lesson is explaining the table
    // While cards are on their way, the coach keeps quiet about them, and so does the table about who wins.
    clearTimeout(soon); dealing = false;
    if (threeD) {
      const send = five => Scene.sync({ G, five, focus: step?.at || '', talk: !!step, quiet, fast: S.speed === 'fast' }), more = G.done && G.board.length > shown;
      send(more ? null : five); quiet = false; dealing = Scene.wait() > .03; if (more && !dealing) send(five);
      if (dealing && here === 'play') soon = setTimeout(draw, Math.max(120, Scene.wait() * 1000 + 20));
    }
    $('table').classList.toggle('dealing', dealing && G.done);
    html($('score'), L ? `Lesson ${S.lesson + 1} of ${Lessons.length}<span class="title">: ${L.title}</span>` : 'Lessons');
    drawCoach(step); drawActions(step); drawLessons();
  }

  const bars = A => A.bars.length ? `<div class="bars">${A.bars.map(b => `<div class="bar ${b.need ? 'need' : ''}"><span>${b.label}<b>${b.v}%</b></span><i style="--v:${b.v}%"></i></div>`).join('')}</div>` : '';
  const asks = (G, A) => { const more = A && Coach.bridge(G, A); return `<ul class="checks">${Coach.checks(G.players[0].cards, G.board).map(c => `<li class="${c.yes ? 'yes' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[c.yes ? 'good' : 'ok']}"/></svg><span>${c.ask}</span><b>${c.say}</b></li>`).join('')}</ul>${more ? `<p>${more}</p>` : ''}`; };
  const HEAD = { good: 'Good choice.', ok: 'That was okay.', miss: 'There was a better move.' };
  const MARK = { good: 'M6 12.500l4 4 8-9', ok: 'M6 12h12', miss: 'M7 7l10 10M17 7L7 17' };
  // The reason is left out when the coach had already given it before the move.
  const verdict = (v, when = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[v.g]}"/></svg><div><b>${HEAD[v.g]}</b> You ${v.did}${when}.${v.g === 'good' && v.told ? '' : `<p>${v.text}</p>`}</div>`;
  const moveName = A => A.move === 'raise' ? (E.legal(S.G).isBet ? `Bet ${A.to}` : `Raise to ${A.to}`) : { fold: 'Fold', check: 'Check', call: `Call ${A.toCall}` }[A.move];

  // A question: the answers, and why the last one you tapped is right or wrong. `key` says which question on the page it is.
  const choices = ({ right, answers }, tried, key) => { const last = tried.at(-1), won = last === right; return `<div class="quiz">${answers.map(([a], i) => { const t = tried.includes(i); return `<button type="button" data-${key}="${i}" class="${t ? i === right ? 'good' : 'miss' : ''}"${t || won ? ' aria-disabled="true"' : ''}>${a}${t ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[i === right ? 'good' : 'miss']}"/></svg>` : ''}</button>`; }).join('')}</div>${last === undefined ? '' : `<p class="why ${won ? 'good' : 'miss'}"><b>${won ? 'Yes!' : 'Not quite.'}</b> ${answers[last][1]}${won ? '' : answers.length > 2 ? ' Try another one.' : ''}</p>`}`; };
  const example = q => `<div class="example">${[['Your cards', q.cards], ['Shared cards', q.board]].filter(r => r[1]).map(([n, c]) => `<div><small>${n}</small><span>${E.cards(c).map(x => Art.card(x)).join('')}</span></div>`).join('')}</div>`;
  const tries = () => S.tries[S.step] || [], said = ([title, text]) => `<div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>`;

  function drawCoach(step) {
    const G = S.G, L = lesson(), A = S.advice, box = $('advice'), before = box._h; let h;
    const v = S.verdict && (!G.done || dealing) && !step ? S.verdict : null;
    $('verdict').className = v ? v.g : ''; html($('verdict'), v ? commas(verdict(v)) : '');
    const busy = dealing && !step;
    const wrap = L && G.done && !busy; // the end of a lesson has three parts of its own
    const marks = step ? L.steps.map(() => '') : wrap ? ['', '', ''] : STREET, at = step ? S.step : wrap ? S.after : G.street;
    $('street').hidden = marks.length < 2; $('street').setAttribute('aria-label', step || wrap ? `Step ${at + 1} of ${marks.length}` : 'Stage of the hand');
    html($('street'), marks.map((m, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}>${m}</li>`).join(''));
    // Biscuit says hello at the start of every lesson.
    const says = !step || S.step ? '' : step.hello ? '<img class="biscuit big" src="img/dealer.webp" width="192" height="192" alt="">' : `<p class="hello"><img class="biscuit" src="img/dealer.webp" width="192" height="192" alt=""><span>${L.hello}</span></p>`;
    if (step) h = `${says}<div><h2>${step.title}</h2><p>${step.text}</p>${step.checks ? `${asks({ players: G.players, board: [] })}<p>${step.then}</p>` : ''}${step.list ? `<dl class="moves">${step.list.map(([w, t]) => `<div><dt>${w}</dt><dd>${t}</dd></div>`).join('')}</dl><p>${step.then}</p>` : ''}${step.ask ? example(step.ask) : ''}</div>${step.ask ? choices(step.ask, tries(), 'try') : ''}`;
    else if (busy) h = G.street || G.done ? said(G.done ? ['Here come the last cards', 'Now we see who wins.'] : card(G.street)) : '<div><h2>Biscuit is dealing</h2><p>Two cards each. Only you can see yours.</p></div>';
    else if (wrap && S.after === 1) h = `<h2>New words</h2><dl class="words">${L.words.map(([w, t]) => `<div><dt>${w}</dt><dd>${t}</dd></div>`).join('')}</dl>`;
    else if (wrap && S.after === 2) {
      h = `<div><h2>Quick check</h2><p>${L.quiz.ask}</p></div>${choices(L.quiz, S.tried, 'answer')}`;
    }
    else if (G.done) {
      const won = G.players[0].stack - G.players[0].start;
      h = `<div>${L ? `<p class="finished">${TICK}Lesson ${S.lesson + 1} done. ${count() >= Lessons.length ? 'You finished them all!' : S.lesson < Lessons.parts[0][2] && learned() ? 'You know all the basics! Play for real now, or keep learning.' : `${Lessons.length - count()} to go.`}</p>` : ''}<h2>${won > 0 ? `You won ${won}` : won < 0 ? `You lost ${-won}` : 'You broke even'}</h2><p>${Coach.explain(G)}</p>${L ? `<p>${L.end}</p><p class="tell"><b>Remember</b>${L.rule}</p>` : ''}${growing() ? `<p class="tell"><b>Ready for a bigger table?</b>You have played ${S.real} hands. Hare and Tortoise want to join! Hare raises with almost anything. Tortoise is quiet, so watch out when it raises. With five animals somebody has good cards more often, so be more picky.</p>` : ''}${ready() ? '<p>You are getting good at this. Want a little less help? Pick “Facts only” in Settings.</p>' : ''}${S.topped ? `<p>${S.topped}</p>` : ''}</div>
      <ul class="recap">${S.log.map(x => `<li class="${x.g}">${verdict(x, ON[x.street])}</li>`).join('')}</ul>
      <p class="note">Cards are partly luck, so look at your choices, not your chips. So far, ${S.right} of ${S.chose} were good or okay.</p>`;
    } else if (A) {
      const note = L && L.notes[G.street];
      h = `<h2>${S.level === 'off' ? 'Your turn. What do you do?' : `You have ${A.short}`}</h2>`;
      let more = '';
      if (S.level === 'off') h += '<p>You choose first. Then I will tell you what I think.</p>';
      else { // the move and one reason; the numbers wait behind a button, except when they are the help you asked for or what the lesson is about
        // Are your cards good? Shown by itself for your first real hands and on the flop of every lesson, and otherwise with the numbers.
        const early = L ? G.street === 1 : S.real < 5, three = asks(G, A), facts = (early ? '' : three) + bars(A) + `<div class="facts">${A.facts.map(f => `<p>${f}</p>`).join('')}</div>`;
        if (S.level === 'full' || S.show) h += `<div class="tell"><b>I would ${moveName(A).toLowerCase()}</b>${A.why}</div>`;
        if (note) h += `<p>${note}</p>`;
        if (early) h += three;
        if (S.level === 'hint') h += facts;
        else if (L && L.bars) h += bars(A);
        else h += `${S.why ? facts : ''}`, more = `<button type="button" class="soft" data-do="why" aria-expanded="${S.why}">${S.why ? 'Hide the numbers' : 'Show me why'}</button>`;
      }
      if (L) more += '<button type="button" class="soft" data-do="reread">Read again</button>';
      if (more) h += `<div class="more">${more}</div>`;
      if (S.level === 'hint' && !S.show) h += '<button type="button" class="soft" data-do="show">Tell me the move</button>';
    } else {
      h = said(waiting(G));
    }
    const { answer: kept, try: tried, do: did } = document.activeElement?.dataset || {};
    html(box, commas(h)); if (kept) box.querySelector(`[data-answer="${kept}"]`)?.focus({ preventScroll: true }); if (tried) box.querySelector(`[data-try="${tried}"]`)?.focus({ preventScroll: true });
    if (did === 'why') box.querySelector('[data-do=why]')?.focus({ preventScroll: true });
    if (box._h !== before) $('scroll').scrollTop = 0;
  }

  // In the lessons and your first real hands, every button says what it does.
  const means = t => lesson() || S.real < 5 ? `<small>${t}</small>` : '';
  function drawActions(step) {
    const G = S.G, A = S.advice, L = lesson(), lessonAfter = following(); let h;
    const key = document.activeElement?.dataset?.do;
    const back = '<button type="button" data-do="back">Back</button>';
    if (step?.ask && !tries().length) h = '<p class="wait"><button type="button" class="plain" data-do="back">Back</button>Tap the answer you like.<button type="button" data-do="step">Skip</button></p>';
    else if (step) h = `<div class="big">${S.step ? back : ''}<button type="button" class="pick" data-do="step">${S.step < L.steps.length - 1 ? 'Next' : S.log.length || S.advice ? 'Back to the hand' : 'Play the hand'}</button>${S.lesson === 0 && S.step === 0 ? '<button type="button" data-do="free">I know the basics</button>' : ''}</div>`;
    else if (dealing) h = '<p class="wait">The cards are on their way.</p>';
    else if (G.done && L && S.after < 2) h = `<div class="big">${S.after ? back : ''}<button type="button" class="pick" data-do="after">${S.after ? 'Quick check' : 'New words'}</button></div>`;
    else if (G.done && L && !S.tried.length) h = '<p class="wait"><button type="button" class="plain" data-do="back">Back</button>Tap the answer you like.<button type="button" data-do="deal">Skip</button></p>';
    else if (growing()) h = '<div class="big"><button type="button" class="pick" data-do="grow">Play with five</button><button type="button" data-do="stay">Stay with three</button></div>';
    else if (G.done) h = `<div class="big">${L ? back : ''}<button type="button" class="pick" data-do="deal">${!L ? 'Deal the next hand' : lessonAfter < Lessons.length ? 'Next lesson' : 'Play for real'}</button>${L && lessonAfter < Lessons.length && learned() ? '<button type="button" data-do="free">Play for real</button>' : ''}</div>`;
    else if (!A) h = `<p class="wait">${G.players[0].folded ? 'The others are finishing the hand.<button type="button" data-do="skip">Skip to the end</button>' : 'Your turn is coming up.<button type="button" data-do="on">Next</button>'}</p>`;
    else {
      const l = E.legal(G), pot = E.pot(G) + l.toCall, tip = S.level === 'full' || S.show ? A.move : '';
      if (!betTo) betTo = A.to;
      betTo = Math.max(l.min, Math.min(l.max, betTo));
      const r5 = x => Math.max(l.min, Math.min(l.max, Math.round(x / 5) * 5)), base = G.currentBet;
      const sizes = [['Smallest', l.min], ['Half pot', r5(base + pot / 2)], ['Full pot', r5(base + pot)], ['All in', l.max]].filter((s, i, a) => i === 0 || s[1] > a[i - 1][1]);
      h = (l.canRaise && sizing ? `<div class="size">${sizes.map(([n, to]) => `<button type="button" data-to="${to}" class="${to === betTo ? 'on' : ''}">${n}</button>`).join('')}<input id="betSize" type="range" min="${l.min}" max="${l.max}" step="1" value="${betTo}" aria-label="Bet size" aria-valuetext="${num(betTo)} chips" style="--v:${share(l)}%"></div>` : '') +
        `<div class="big">${l.canCheck ? '' : `<button type="button" data-do="fold" class="${tip === 'fold' ? 'pick' : ''}">Fold${means('Give up')}</button>`}<button type="button" data-do="call" class="${tip === 'call' || tip === 'check' ? 'pick' : ''}">${l.canCheck ? `Check${means('Stay for free')}` : `Call ${num(l.toCall)}${means('Pay to stay')}`}</button>${l.canRaise ? `<span class="split"><button type="button" data-do="raise" id="raiseBtn" class="${tip === 'raise' ? 'pick' : ''}"><span>${raiseText(l)}</span>${means(l.isBet ? 'Ask for chips' : 'Ask for more')}</button>${sizes.length > 1 ? `<button type="button" data-do="size" class="${tip === 'raise' ? 'pick' : ''}" aria-expanded="${sizing}" aria-label="Change how much"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.800"/><circle cx="8" cy="17" r="2.800"/></svg><span>Change</span></button>` : ''}</span>` : ''}</div>`;
    }
    html($('actions'), h);
    if (key && document.activeElement === document.body) ((key === 'size' || key === 'back') && $('actions').querySelector(`[data-do=${key}]`) || $('actions').querySelector('.pick') || $('actions').querySelector('.big button'))?.focus({ preventScroll: true });
  }
  // ---------- the lessons menu ----------
  // The button at the top opens it. On a wide screen it then stays beside the table until you close it; elsewhere it opens on top.
  const menu = $('lessonsDlg'), count = () => Object.keys(S.done).length, state = i => i === S.lesson ? 'now' : S.done[i] ? 'done' : '';
  function drawLessons() {
    const at = document.activeElement?.dataset?.lesson;
    const n = count(), all = Lessons.length, free = !lesson(), pct = S.chose ? Math.round(S.right / S.chose * 100) : 0;
    html($('progress'), `<p><b>${n} of ${all}</b> ${n === all ? 'done. Well played!' : 'done'}</p><i role="progressbar" aria-label="Lessons done" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${n}" style="--v:${n / all * 100}%"></i>`);
    html($('lessonList'), Lessons.map((l, i) => { const d = S.done[i], now = i === S.lesson, p = part(i), shut = !open(i); return `${i === p[1] ? `<li class="part">${p[0]}</li>` : ''}<li class="${state(i)}${d ? ' ticked' : ''}${shut ? ' shut' : ''}"><button type="button" data-lesson="${i}"${now ? ' aria-current="step"' : ''}${shut ? ' aria-disabled="true"' : ''}><span class="mark">${d ? TICK : i + 1}</span><span><b>${l.title}</b><small>${now && !S.G.done ? 'You are here' : d ? `Done${d.of ? `, ${d.right} of ${d.of} good choices` : ''}` : shut ? `Finish lesson ${i} first` : l.about}</small></span></button></li>`; }).join(''));
    html($('real'), `<button type="button" data-lesson="${all}" class="${free ? 'now' : ''}"${free ? ' aria-current="step"' : ''}><span class="mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Art.pips.s}"/></svg></span><span><b>Play for real</b><small>${free ? 'You are here' : 'The coach still helps'}</small></span></button>${S.chose ? `<p>${num(S.hands)} hand${S.hands === 1 ? '' : 's'} played.${S.net ? ` You are ${S.net > 0 ? 'up' : 'down'} ${num(Math.abs(S.net))} chips.` : ''} ${pct}% good choices.</p>` : ''}`);
    if (at && document.activeElement === document.body) menu.querySelector(`[data-lesson="${at}"]`).focus({ preventScroll: true });
    $('openLessons').setAttribute('aria-label', `${free ? '' : `Lesson ${S.lesson + 1}: ${lesson().title}. `}Lessons, ${n} of ${all} done`);
  }
  const roomy = () => { if (here !== 'play') return false; const p = $('coach').getBoundingClientRect(); return innerWidth > 860 && innerHeight > 520 && p.left - 316 > Math.max(600, .8 * (innerHeight - 68)); };
  function placeMenu() {
    if (menu.matches(':modal')) return;
    const dock = roomy() && S.dock; menu.toggleAttribute('open', dock); document.body.classList.toggle('docked', dock);
    $('hideLessons').setAttribute('aria-label', dock ? 'Hide the lessons' : 'Close'); if (threeD) Scene.resize();
  }
  const openMenu = () => { if (roomy()) { S.dock = !S.dock; save(); placeMenu(); if (S.dock) $('hideLessons').focus({ preventScroll: true }); } else { menu.showModal(); menu.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); } };
  $('openLessons').onclick = openMenu;
  $('hideLessons').onclick = () => { if (menu.matches(':modal')) menu.close(); else { S.dock = false; save(); placeMenu(); $('openLessons').focus({ preventScroll: true }); } };
  menu.addEventListener('close', placeMenu);
  addEventListener('resize', placeMenu);
  function startLesson(i) { if (!open(i)) return; const resume = here !== 'play' && i === S.lesson && !S.G.done; if (menu.matches(':modal')) menu.close(); show('play'); if (resume || i === S.lesson && !lesson()) return; S.lesson = i; newHand(); $('scroll').scrollTop = 0; }

  const raiseText = l => betTo >= l.max ? `All in ${num(l.max)}` : `${l.isBet ? 'Bet' : 'Raise to'} ${num(betTo)}`;
  const share = l => l.max > l.min ? Math.round((betTo - l.min) / (l.max - l.min) * 100) : 100;
  function setBet(v) {
    const l = E.legal(S.G); betTo = Math.max(l.min, Math.min(l.max, v >= l.max ? l.max : Math.round(v / 5) * 5));
    $('betSize').value = betTo; $('betSize').style.setProperty('--v', share(l) + '%'); $('betSize').setAttribute('aria-valuetext', `${num(betTo)} chips`); $('raiseBtn').firstElementChild.textContent = raiseText(l);
    for (const b of document.querySelectorAll('[data-to]')) b.classList.toggle('on', +b.dataset.to === betTo);
    $('actions')._h = '';
  }

  // ---------- controls ----------
  const home = Home({ S, save, num, menuCount: count, order: ORDER });
  const at = () => /^#(play|seats|learn|puzzles)$/.exec(location.hash)?.[1] || 'home';
  function show(page) {
    if (page !== at()) try { location.hash = page === 'home' ? '' : page; } catch {} // so Back works
    if (page === here) return;
    here = document.body.dataset.page = page; clearTimeout(timer); settle();
    if (page === 'play') { boot(); placeMenu(); go(); } else { placeMenu(); home.draw(page); $('pages').scrollTop = 0; welcome(); }
  }
  // The first time somebody sees the home page, the dealer shows them around.
  function welcome() { if (here === 'home' && !S.toured) { S.toured = true; save(); Tour.start(); } }
  function settle() {
    const table = here === 'play'; $('home').inert = table; for (const el of [$('topbar'), document.querySelector('main')]) el.inert = !table;
    for (const b of $('side').querySelectorAll('[data-page]')) b.dataset.page === here ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    if (Scene) Scene.pause(!table || !!document.querySelector('dialog:modal'));
  }
  addEventListener('hashchange', () => show(at()));
  function answer(i) { const { right } = lesson().quiz; if (S.tried.includes(i) || S.tried.includes(right)) return; S.tried.push(i); save(); draw(); $('advice').querySelector('.why').scrollIntoView({ block: 'nearest' }); }
  function tryOne(i) { const { right } = lesson().steps[S.step].ask, t = S.tries[S.step] ??= []; if (t.includes(i) || t.includes(right)) return; t.push(i); save(); draw(); $('advice').querySelector('.why').scrollIntoView({ block: 'nearest' }); }
  // Sit down with the animals you picked: the hand you were in, if it is the same table, or a new one.
  function sit() { const L = lesson(), stale = S.G.done || S.G.players.slice(1).map(p => p.id).join() !== S.team.join(); show('play'); if (L) DO.free(); else if (stale) newHand(); }
  const DO = {
    step() { S.step++; go(); },
    after() { S.after++; save(); draw(); },
    back() { if (teaching()) S.step = Math.max(0, S.step - 1); else if (lesson() && S.G.done) S.after = Math.max(0, S.after - 1); go(); },
    reread() { S.step = lesson().steps.length - 1; go(); }, // the hand waits while you read
    free() { S.lesson = Lessons.length; newHand(); },
    deal() { if (lesson()) S.lesson = following(); newHand(); },
    grow() { S.asked = true; S.team = ORDER; drawTeam(); home.draw(); newHand(); },
    stay() { S.asked = true; newHand(); },
    show() { S.show = true; save(); draw(); },
    why() { S.why = !S.why; save(); draw(); },
    size() { sizing = !sizing; draw(); },
    on() { if (dealing || !next) return; const f = next; next = null; clearTimeout(timer); tapped = performance.now(); f(); },
    skip, fold: () => choose('fold'), call: () => choose('call'), raise: () => choose('raise')
  };
  // Your buttons appear where "Next" was, so a second quick tap must not play your cards for you.
  let tapped = -1000; const press = name => { if (name === 'on' || performance.now() - tapped > 500) DO[name](); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'help') Tour.start();
    else if (b.dataset.page) show(b.dataset.page);
    else if ('real' in b.dataset) { const L = lesson(), over = S.G.done; show('play'); if (L) DO.free(); else if (over) newHand(); }
    else if ('sit' in b.dataset) sit();
    else if (b.dataset.answer) answer(+b.dataset.answer);
    else if (b.dataset.try) tryOne(+b.dataset.try);
    else if (b.dataset.lesson) startLesson(+b.dataset.lesson);
    else if (b.dataset.do) press(b.dataset.do);
    else if (b.dataset.to) setBet(+b.dataset.to);
    else if (b.dataset.jump) $(b.dataset.jump).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    else if ('close' in b.dataset) b.closest('dialog').close();
  });
  $('actions').addEventListener('input', e => { if (e.target.id === 'betSize') setBet(+e.target.value); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || here !== 'play' || document.querySelector('dialog:modal')) return;
    const k = e.key.toLowerCase();
    if (k === 'f') choose('fold'); else if (k === 'c') choose('call'); else if (k === 'r') choose('raise');
    else if (k === 'b') document.querySelector('#actions [data-do=back]')?.click();
    else if (k === 'n') document.querySelector('#actions [data-do=on],#actions .pick[data-do=step],#actions .pick[data-do=after],#actions .pick[data-do=deal],#actions .pick[data-do=grow]')?.click();
  });
  // The lodge follows the real season unless you pick one.
  const dress = () => { if (threeD) Scene.dress(Seasons.pick(S.season)); $('seasonSays').textContent = `Auto follows the real date. Right now it is ${Seasons.now()}.`; };
  for (const name of ['level', 'speed', 'season']) for (const i of document.getElementsByName(name)) {
    i.checked = i.value === String(S[name] ?? 'auto');
    i.addEventListener('change', () => { S[name] = i.value; save(); if (name === 'level') { S.show = false; draw(); } if (name === 'season') { dress(); home.draw(here); } });
  }
  const RANKS = [
    ['Royal flush', 'The five biggest cards, all one suit', 'As Ks Qs Js Ts', 5, 9], ['Straight flush', 'Five in a row, all one suit', '9h 8h 7h 6h 5h', 5, 8], ['Four of a kind', 'Four the same', 'Jc Jh Js Jd 4c', 4, 7],
    ['Full house', 'Three the same, and two the same', 'Kh Ks Kd 7c 7s', 5, 6], ['Flush', 'Five of one suit, any numbers', 'Ad Jd 8d 6d 3d', 5, 5], ['Straight', 'Five in a row, any suits', '8c 7d 6h 5s 4c', 5, 4],
    ['Three of a kind', 'Three the same', 'Qs Qh Qd 9c 2h', 3, 3], ['Two pair', 'Two the same, and two more the same', 'Th Tc 5s 5d Kh', 4, 2], ['Pair', 'Two the same', 'Ah Ac 9s 6d 3c', 2, 1], ['High card', 'Nothing matches. Your biggest card counts', 'Kc Jh 8s 5d 2c', 1, 0]
  ];
  $('openHands').onclick = () => {
    const G = S.G, cs = [...G.players[0].cards, ...G.board], s = E.score(cs), now = E.cat(s) === 8 && E.kick(s, 0) === 12 ? 9 : here === 'play' ? E.cat(s) : -1;
    $('ranks').innerHTML = RANKS.map(([n, d, c, k, cat]) => `<li class="${cat === now ? 'you' : ''}"><div><b>${n}</b>${cat === now ? ' <em>You have this</em>' : ''}<small>${d}</small></div><div>${E.cards(c).map((x, i) => Art.card(x, i < k ? '' : 'extra')).join('')}</div></li>`).join('');
    $('handsDlg').showModal(); $('handsDlg').scrollTop = 0;
  };
  // Who plays. A choice counts from the next hand, or at once with the button.
  $('who').innerHTML = ORDER.map(id => { const b = Bots.STYLE[id]; return `<li><label>${Art.avatar(id)}<span><b>${b.name}</b><small class="tip">${b.tip}</small><small class="brief">${b.habit}</small></span><input type="checkbox" value="${id}"><i aria-hidden="true"></i></label></li>`; }).join('');
  const boxes = [...$('who').querySelectorAll('input')];
  const drawTeam = () => {
    const n = S.team.length, L = lesson(), now = S.G.players.slice(1).map(p => p.id).join(), differs = now !== S.team.join();
    for (const b of boxes) { b.checked = S.team.includes(b.value); b.disabled = b.checked && n === 1; }
    $('teamNote').textContent = L ? 'The lessons always use Owl, Fox and Bear. You can finish them first, or stop them and play now.' : !differs ? '' : S.G.done ? '' : 'This hand stops, and everyone gets their chips back.';
    $('teamNote').hidden = !$('teamNote').textContent;
    $('teamGo').textContent = L ? `Stop the lessons and play against ${n} animal${n > 1 ? 's' : ''}` : differs ? `Deal with ${n} animal${n > 1 ? 's' : ''}` : 'Keep playing';
    const more = n < ORDER.length || L ? 'Add animals' : 'Animals'; $('openTeam').lastElementChild.textContent = more; $('openTeam').setAttribute('aria-label', more);
  };
  $('who').addEventListener('change', () => { S.team = boxes.filter(b => b.checked).map(b => b.value); S.asked = true; save(); drawTeam(); home.draw(); });
  $('openTeam').onclick = () => { drawTeam(); $('teamDlg').showModal(); $('teamDlg').scrollTop = 0; };
  $('teamGo').onclick = () => { $('teamDlg').close(); if (lesson() || S.G.players.slice(1).map(p => p.id).join() !== S.team.join()) sit(); };
  // The word list also gets every word from the lessons, in the order of the alphabet.
  { const dl = $('words'), all = new Map([...dl.querySelectorAll('dt')].map(d => [d.textContent, d.nextElementSibling.innerHTML])); for (const l of Lessons) for (const [w, t] of l.words) if (!all.has(w)) all.set(w, t); dl.innerHTML = [...all].sort((a, b) => a[0].localeCompare(b[0])).map(([w, t]) => `<dt>${w}</dt><dd>${t}</dd>`).join(''); }
  $('seatList').innerHTML = Lessons[Lessons.parts[1][1]].steps[1].list.map(([w, t]) => `<div><dt>${w}</dt><dd>${t}</dd></div>`).join('');
  $('rules').innerHTML = Lessons.map(l => `<li>${l.rule}</li>`).join('');
  const unarm = () => { armed = false; $('reset').textContent = 'Start over'; $('reset').className = ''; };
  let armed = false;
  $('openSetup').onclick = () => { unarm(); dress(); $('setupDlg').showModal(); $('setupDlg').scrollTop = 0; };
  $('reset').onclick = () => {
    if (!armed) { armed = true; $('reset').textContent = 'Yes, clear my score and lessons'; $('reset').className = 'danger'; return; }
    quiet = true; Object.assign(S, { lesson: 0, done: {}, stacks: {}, chose: 0, right: 0, hands: 0, net: 0, last: '', puz: null, puzzles: 0, real: 0, asked: false, team: TRIO }); drawTeam(); $('setupDlg').close(); newHand(); home.draw(); };
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target === d && d.matches(':modal') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close(); });
    if (Scene) new MutationObserver(() => Scene.pause(here !== 'play' || d.matches(':modal'))).observe(d, { attributes: true, attributeFilter: ['open'] });
  }

  // The 3D view. If this browser cannot show it, the same table appears flat.
  const flat = () => { threeD = false; document.body.classList.add('flat'); };
  let booted = false;
  function boot() {
  if (booted) return; booted = true;
  if (Scene) threeD = Scene.start({
    box: $('table'), lost: flat, season: Seasons.pick(S.season),
    labels: i => i < 0 ? { tag: $('host') } : i ? { tag: $('opps').children[i - 1]?.querySelector('.tag'), did: $('opps').children[i - 1]?.querySelector('.did') } : { tag: $('hero').querySelector('.tag'), did: $('hero').querySelector('.did'), pot: $('pot') },
    freeRect: () => { const t = $('table').getBoundingClientRect(), a = $('actions').getBoundingClientRect(), c = $('coach').getBoundingClientRect(), top = $('topbar').getBoundingClientRect().bottom;
      const right = c.left > t.left + 100 ? c.left : t.right, bottom = Math.min(t.bottom, a.left < right - 20 ? a.top : Infinity, right === t.right ? c.top : Infinity); const side = document.body.classList.contains('docked') ? 308 : 0; return { x: side, y: Math.max(0, top - t.top), w: right - t.left - side, h: Math.max(120, bottom - Math.max(top, t.top)) }; }
  });
  // The fonts come from the internet, so the game never waits for them: they are switched on when they arrive.
  const fonts = $('fonts'), dress = () => { fonts.media = 'all'; if (threeD) document.fonts?.load('700 40px Bitter').then(Scene.refont).catch(() => {}); document.fonts?.ready.then(Tour.place); };
  if (fonts.sheet) dress(); else fonts.addEventListener('load', dress);
  if (threeD) { $('table').setAttribute('aria-label', 'Poker table. Drag to look around.'); } else flat();
  settle();
  }

  // The home page comes first; the 3D table gets ready behind it a moment later.
  settle(); home.draw(here);
  if (here === 'play') boot(); else setTimeout(() => { if (!booted) { boot(); draw(); placeMenu(); } }, 300);
  if (S.G) { drawn = { hand: S.G.players[0].cards.join(), board: S.G.board.length }; if (S.advice) betTo = S.advice.to; go(); } else newHand();
  drawTeam(); placeMenu(); welcome();
}
