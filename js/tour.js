// The walkthrough of the home page. The dealer points at one thing at a time; everything else goes dark.
const Tour = (() => {
  const $ = id => document.getElementById(id), box = $('tour'), hole = $('tourHole'), card = $('tourCard');
  const STEPS = [
    { title: 'Hi! I am Biscuit.', text: 'I hand out the cards, and I wear the bow tie. Both are very important jobs. Come on, I will show you around!', next: 'Show me', skip: 'Skip' },
    { at: '#playCard .two-up', title: 'Play a hand here', text: 'Press the yellow button to sit down with the animals. The white one changes who you play. The chips are only pretend.', fresh: 'Never played? Press the yellow button, and I will teach you from the start. The white one takes you straight to a game. The chips are only pretend.' },
    { at: '#trail', small: '#trail header', title: 'Learn here', text: 'There are eight short lessons. The gold chip is your next one. It turns green when you finish it.' },
    { at: '#puzCard', small: '#puzCard button', title: 'A new puzzle every day', text: 'You see one hand and pick a move. Then I tell you which move is best, and why.' },
    { at: '#levelCard', title: 'This is your level', text: 'Every good choice fills the bar. When it is full, you get the next chip. Losing a hand never takes it away.' },
    { at: '#side', title: 'This is the menu', text: 'It takes you to every page. While you play, press the little house at the top to come back here.' },
    { at: '#help', title: 'That is all!', text: 'If you get lost, press this button and I will show you again.', last: true }
  ];
  let n = 0;
  function place() {
    const s = STEPS[n], W = innerWidth, H = innerHeight; let el = s.at && document.querySelector(s.at);
    // Too tall to show with the words beside it: point at its top part.
    if (s.small && el.offsetHeight + card.offsetHeight > H - 60) el = document.querySelector(s.small);
    if (el && !el.closest('#side')) el.scrollIntoView({ block: H < 480 ? 'start' : 'center' });
    const r = el?.getBoundingClientRect(), p = 8, t = r && { l: Math.max(4, r.left - p), t: Math.max(4, r.top - p), r: Math.min(W - 4, r.right + p), b: Math.min(H - 4, r.bottom + p) };
    Object.assign(hole.style, t ? { left: t.l + 'px', top: t.t + 'px', width: t.r - t.l + 'px', height: t.b - t.t + 'px' } : { left: W / 2 + 'px', top: H / 2 + 'px', width: 0, height: 0 });
    hole.className = t ? '' : 'none';
    // The words go below, above, right or left: the first side with room.
    const w = card.offsetWidth, h = card.offsetHeight, g = 14, clamp = (v, max) => Math.max(10, Math.min(max - 10, v));
    let x = (W - w) / 2, y = (H - h) / 2;
    if (t) {
      const mx = clamp((t.l + t.r - w) / 2, W - w), my = clamp((t.t + t.b - h) / 2, H - h);
      [x, y] = t.b + g + h <= H - 10 ? [mx, t.b + g] : t.t - g - h >= 10 ? [mx, t.t - g - h] : t.r + g + w <= W - 10 ? [t.r + g, my] : t.l - g - w >= 10 ? [t.l - g - w, my] : [mx, H - h - 10];
    }
    card.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  function draw() {
    const s = STEPS[n], start = document.querySelector('#trail header button');
    $('tourText').innerHTML = `<h2 id="tourT">${s.title}</h2><p>${s.fresh && document.querySelector('#playCard [data-lesson]') ? s.fresh : s.text}</p>`;
    $('tourDots').innerHTML = STEPS.map((_, i) => `<i class="${i === n ? 'now' : i < n ? 'done' : ''}"></i>`).join(''); $('tourDots').setAttribute('aria-label', `Step ${n + 1} of ${STEPS.length}`);
    $('tourBtns').innerHTML = `<button type="button" data-tour="${s.last ? 'end' : n ? 'back' : 'end'}">${s.last ? 'Look around' : n ? 'Back' : s.skip}</button><button type="button" class="pick" data-tour="${s.last ? 'start' : 'next'}">${s.last ? start.textContent : s.next || 'Next'}</button>`;
    place(); $('tourBtns').querySelector('.pick').focus({ preventScroll: true });
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-tour]'); if (!b) return;
    const go = b.dataset.tour;
    if (go === 'next' || go === 'back') { n += go === 'next' ? 1 : -1; draw(); return; }
    box.close(); if (go === 'start') document.querySelector('#trail header button').click();
  });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight' && n < STEPS.length - 1) { n++; draw(); } else if (e.key === 'ArrowLeft' && n) { n--; draw(); } });
  box.addEventListener('close', () => { $('pages').scrollTop = 0; });
  addEventListener('resize', () => { if (box.open) place(); });
  return { start() { n = 0; if (!box.open) box.showModal(); draw(); }, place: () => { if (box.open) place(); } };
})();
