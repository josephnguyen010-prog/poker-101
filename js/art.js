// The card suits, the flat cards, and everybody's profile picture (photos of the 3D characters, made by tools/portraits.js).
const Art = (() => {
  const pips = {
    s: 'M12 1C9 7 2 10 2 16a5 5 0 0 0 9 3c0 2-1 3-2 4h6c-1-1-2-2-2-4a5 5 0 0 0 9-3c0-6-7-9-10-15z',
    h: 'M12 23C6 17 1 13 1 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 11 2.500C23 13 18 17 12 23z',
    d: 'M12 1l9 11-9 11-9-11z',
    c: 'M12 1a5 5 0 0 1 4.300 7.600A5 5 0 1 1 13 17c0 3 1 5 2 6H9c1-1 2-3 2-6a5 5 0 1 1-3.300-8.400A5 5 0 0 1 12 1z'
  };
  const NAMES = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' };
  const pip = s => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pips[s]}"/></svg>`;
  const avatar = id => `<img src="img/face-${id}.webp" width="192" height="192" alt="" draggable="false">`;
  function card(c, cls = '') {
    if (c === null) return `<i class="card back ${cls}" role="img" aria-label="Hidden card"></i>`;
    if (c === undefined) return '<i class="card slot"></i>';
    const r = Engine.RANKS[c >> 2], s = Engine.SUITS[c & 3];
    return `<i class="card ${s} ${cls}" role="img" aria-label="${Engine.ONE[c >> 2]} of ${NAMES[s]}"><b>${r === 'T' ? '10' : r}</b>${pip(s)}</i>`;
  }
  return { avatar, card, pips };
})();
