// Flat drawings: the five opponents and the card suits. Light comes from the upper left.
const Art = (() => {
  const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1416"/><circle cx="${x - 1}" cy="${y - 1}" r="${r / 3}" fill="#fff"/>`;
  const face = {
    owl: ['#cfd8dc', `<path d="M14 66V30C12 22 12 14 14 9c5 1 9 4 12 7h12c3-3 7-6 12-7 2 5 2 13 0 21v36z" fill="#7a5a43"/><path d="M38 16c3-3 7-6 12-7 2 5 2 13 0 21v36H38z" fill="#634634"/><path d="M22 66c0-14 4-20 10-20s10 6 10 20z" fill="#d9b48c"/><circle cx="23" cy="31" r="10" fill="#f6e8d2"/><circle cx="41" cy="31" r="10" fill="#f6e8d2"/><circle cx="23" cy="31" r="6" fill="#ffc53a"/><circle cx="41" cy="31" r="6" fill="#ffc53a"/>${eye(23, 31)}${eye(41, 31)}<path d="M28 38h8l-4 8z" fill="#e58a1f"/>`],
    fox: ['#bfe0dc', `<path d="M10 6l15 13h14L54 6l2 25-24 25L8 31z" fill="#e8702a"/><path d="M39 19L54 6l2 25-24 25V19z" fill="#cf5a1b"/><path d="M14 13l8 8-8 6zM50 13l-8 8 8 6z" fill="#4a2417"/><path d="M8 31c9 0 17 6 20 14l4 11zM56 31c-9 0-17 6-20 14l-4 11z" fill="#fff4e8"/>${eye(22, 32)}${eye(42, 32)}<circle cx="32" cy="53" r="4" fill="#1c1416"/><path d="M17 26l9 3M47 25l-9 1" stroke="#4a2417" stroke-width="2.5" stroke-linecap="round"/>`],
    bear: ['#f3cf8e', `<circle cx="14" cy="16" r="9" fill="#5b3a29"/><circle cx="50" cy="16" r="9" fill="#4b2e20"/><circle cx="14" cy="16" r="4.500" fill="#c98f6b"/><circle cx="50" cy="16" r="4.500" fill="#b47c5a"/><path d="M8 66V34a24 22 0 0 1 48 0v32z" fill="#6d4833"/><path d="M32 12a24 22 0 0 1 24 22v32H42c4-18 2-40-10-54z" fill="#5b3a29"/><ellipse cx="32" cy="43" rx="13" ry="10" fill="#dcae86"/><ellipse cx="32" cy="38" rx="5.500" ry="4" fill="#1c1416"/><path d="M32 42v4m-6 0c2 4 10 4 12 0" stroke="#1c1416" stroke-width="2" fill="none" stroke-linecap="round"/>${eye(21, 30)}${eye(43, 30)}`],
    hare: ['#f4b9a7', `<path d="M23 30C14 20 13 6 18 1c7 3 11 15 11 27zM41 30C50 20 55 9 51 2c-8 2-15 14-16 26z" fill="#b9aca4"/><path d="M23 25c-4-7-5-14-4-19 4 4 6 11 7 19zM41 25c4-6 7-12 7-17-5 3-9 10-10 17z" fill="#f2a7a0"/><path d="M12 42a20 18 0 0 1 40 0c0 12-8 20-20 20s-20-8-20-20z" fill="#d3c8c0"/><path d="M32 24a20 18 0 0 1 20 18c0 12-8 20-20 20 10-8 12-26 0-38z" fill="#b9aca4"/>${eye(23, 39)}${eye(41, 39)}<path d="M29 45h6l-3 4z" fill="#d4636b"/><path d="M29 52h6v6h-6z" fill="#fff"/><path d="M32 52v6" stroke="#b9aca4"/>`],
    you: ['#f6c9a4', `<path d="M32 13V6" stroke="#5a6470" stroke-width="3"/><circle cx="32" cy="5.500" r="3.500" fill="#e8702a"/><path d="M12 66c0-9 8-14 20-14s20 5 20 14z" fill="#d9d5cf"/><path d="M25 46h14v9H25z" fill="#3a434e"/><rect x="7" y="25" width="7" height="14" rx="3" fill="#e8702a"/><rect x="50" y="25" width="7" height="14" rx="3" fill="#cf5a1b"/><path d="M19 13h26l7 7v23l-7 7H19l-7-7V20z" fill="#f4f1ec"/><path d="M36 13h9l7 7v23l-7 7H36c5-12 5-25 0-37z" fill="#d9d5cf"/><path d="M20 23h24l3 4v8l-3 4H20l-3-4v-8z" fill="#28303a"/><circle cx="25.500" cy="31" r="3.600" fill="#6fdde8"/><circle cx="38.500" cy="31" r="3.600" fill="#6fdde8"/><path d="M27 44.500h10" stroke="#5a6470" stroke-width="2.500" stroke-linecap="round"/>`],
    tortoise: ['#f6dfa0', `<path d="M4 66c0-22 12-34 28-34s28 12 28 34z" fill="#6a5a2c"/><path d="M12 66c1-9 4-14 9-17l6 17zM52 66c-1-9-4-14-9-17l-6 17z" fill="#8f7b3d"/><path d="M20 62V28a12 14 0 0 1 24 0v34z" fill="#93ab5b"/><path d="M32 14a12 14 0 0 1 12 14v34h-8c3-16 2-36-4-48z" fill="#7a9147"/>${eye(26, 27)}${eye(38, 27)}<path d="M26 37c3 2 9 2 12 0" stroke="#37431e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M22 22h7M35 22h7" stroke="#5e7134" stroke-width="2.500" stroke-linecap="round"/>`]
  };
  const pips = {
    s: 'M12 1C9 7 2 10 2 16a5 5 0 0 0 9 3c0 2-1 3-2 4h6c-1-1-2-2-2-4a5 5 0 0 0 9-3c0-6-7-9-10-15z',
    h: 'M12 23C6 17 1 13 1 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 11 2.500C23 13 18 17 12 23z',
    d: 'M12 1l9 11-9 11-9-11z',
    c: 'M12 1a5 5 0 0 1 4.300 7.600A5 5 0 1 1 13 17c0 3 1 5 2 6H9c1-1 2-3 2-6a5 5 0 1 1-3.300-8.400A5 5 0 0 1 12 1z'
  };
  const NAMES = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' };
  const pip = s => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pips[s]}"/></svg>`;
  const avatar = id => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${face[id][0]}"/>${face[id][1]}</svg>`;
  function card(c, cls = '') {
    if (c === null) return `<i class="card back ${cls}" role="img" aria-label="Hidden card"></i>`;
    if (c === undefined) return '<i class="card slot"></i>';
    const r = Engine.RANKS[c >> 2], s = Engine.SUITS[c & 3];
    return `<i class="card ${s} ${cls}" role="img" aria-label="${Engine.ONE[c >> 2]} of ${NAMES[s]}"><b>${r === 'T' ? '10' : r}</b>${pip(s)}</i>`;
  }
  return { avatar, card, pips };
})();
