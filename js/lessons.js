// Eight taught hands. The cards and the other players' moves are arranged; your choices are free.
// Words here are as small as possible. Each real poker word is explained the first time it is used.
// Seats: 0 = you, 1 = Owl, 2 = Fox, 3 = Bear. `rule` is the one thing to remember, `about` is the line in the lessons menu.
const Lessons = [
  {
    title: 'How to play', about: 'Your cards, shared cards, the pot', button: 0,
    hands: ['Ah Kc', '9c 4d', 'Jc 6s', '9d 8d'], board: 'Kd 8s 3h 5c 2s',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'These two cards are yours', text: 'Only you can see them. Owl, Fox and Bear have two secret cards each, too.' },
      { at: 'board', title: 'These cards are for everyone', text: 'Five cards will go here. Everybody shares them. You mix them with your two cards and use the best five.' },
      { at: 'pot', title: 'This is the prize', text: 'The chips in the middle are called the pot. The winner takes them all. Two players must put in a few chips to start. Those are called blinds. This time Owl paid 5 and Fox paid 10.' },
      { at: 'hero', title: 'You can win in two ways', text: 'One: have the best cards at the end. Two: bet, and everyone else gives up. I will help you every time. You press the button.' }
    ],
    notes: [
      'You have three choices. Fold means give up. Call means pay the same as the others. Raise means pay more, so they have to pay more too.',
      'Three shared cards came out. This is called the flop. Look: your king has a friend on the table! Two the same is a pair.',
      'One more shared card. This is called the turn. Now everyone can bet again.',
      'The last shared card. This is called the river. After this, everyone still playing shows their cards.'
    ],
    end: 'You just played a whole hand. It always goes the same way: your two cards, three shared cards, one more, one more, then show.',
    rule: 'Two cards are yours. Five are for everyone. The best five win.'
  },
  {
    title: 'What beats what', about: 'Pairs, straights and flushes', button: 0,
    hands: ['9h 9s', 'Ac 3c', '7d 5s', 'Kh Qd'], board: '9d Kc 4c 4s 2h',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'Look for cards that match', text: 'You have two nines. Two the same is a pair. Three the same is better. Four the same is amazing.' },
      { at: 'board', title: 'Cards can make a team, too', text: 'Five in a row, like 5 6 7 8 9, is a straight. Five of the same suit, like five hearts, is a flush. Both beat three the same.' },
      { at: 'hero', title: 'Same thing? Bigger wins', text: 'If you both have a pair, the bigger pair wins. The ace is the biggest card. The 2 is the smallest. Forgot what beats what? Press “Hand rankings” any time.' }
    ],
    notes: [
      'You already have a pair before any shared cards come. That is a lovely start.',
      'A third nine! Bear may have a pair of kings, but three the same beats a pair.',
      'Now there are two fours on the table. Three nines and two fours together is a full house. It beats a straight and it beats a flush.',
      'Almost nothing beats you. When your hand is this good, ask for more chips.'
    ],
    end: 'Your hand grew: a pair, then three the same, then a full house. Bear had a pair of kings and kept paying you.',
    rule: 'From small to big: one pair, two pairs, three the same, a straight, a flush, a full house, four the same.'
  },
  {
    title: 'Saying no is good', about: 'When to fold', button: 1,
    hands: ['7c 2d', 'Qs Jd', 'Td 9c', 'Ah 5s'], board: 'Ks Jh 4c 8d 3h',
    bots: { owl: 'cccc', fox: 'cccc', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'These cards are not good', text: 'They are small. They do not match. They are not close together, and they are not the same suit. Nothing here can grow easily.' },
      { at: 'pot', title: 'You do not have to play', text: 'You have not paid anything yet. If you fold now, it costs you zero chips. Good players fold more than half of their hands.' }
    ],
    notes: ['Good cards to start with: a big pair, two big cards like ace and king, or neighbours of the same suit. This is none of those.'],
    end: 'Folding is not losing. It saves your chips for a better hand. While you wait, watch how the others play.',
    rule: 'Bad cards? Fold them. It is free, and good cards will come.'
  },
  {
    title: 'Going last is best', about: 'Why the round D matters', button: 0,
    hands: ['Kd Tc', 'Qc 3h', '9c 8c', 'Js 4h'], board: 'Th 7s 2c 4d 3s',
    bots: { owl: 'ffff', fox: 'cccc', bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'See the round D?', text: 'That is the dealer button. Biscuit the dealer hands out the cards, but the D sits with one of the players. This time it is yours. After the shared cards come, the player with the D goes last.' },
      { at: 'pot', title: 'Last is the best place', text: 'You see what everyone does before you choose. It is like peeking first. So with the button, you can play a few more hands. When you go early, only play very good ones.' }
    ],
    notes: [
      'King and ten is just okay. If you had to go first, I would be more careful. From this seat it is good enough.',
      'Fox went first and checked. Check means “I do not want to bet.” That often means Fox is not strong, and you got to see it before you chose.',
      'Fox checked again. You still get to look first and choose second.',
      'Fox checked one more time. Your pair of tens is probably still best.'
    ],
    end: 'Every time, Fox had to choose first, and you got to watch. The button moves one seat each hand, so everybody gets a turn.',
    rule: 'Going last? Play a few more hands. Going first? Only play the very good ones.'
  },
  {
    title: 'Good cards? Ask for chips', about: 'How much to bet', button: 2,
    hands: ['As Qd', 'Jh 4s', 'Tc 3d', '7c 6c'], board: 'Qc 7h 3s Js 2d',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'Strong cards should earn chips', text: 'If you have a good hand and stay quiet, you win a tiny pot. If you bet, players with weaker hands may pay you.' },
      { at: 'pot', title: 'How much should you bet?', text: 'About half of the pot is a good size. Too small, and it is cheap for them to get lucky. Too big, and everyone runs away. The “Half pot” button does it for you.' }
    ],
    notes: [
      'An ace and a queen are both big cards. Raise now, so the others pay to play with you.',
      'Your queen has a friend, and no card on the table is bigger. That is called top pair. Bear loves to call, so bet!',
      'Bear is still here. Bear pays with all kinds of hands. Keep asking.',
      'Last chance to earn chips. Would Bear pay with a worse hand? Yes. So bet once more.'
    ],
    end: 'Bear only had a small pair, but Bear hates to fold. Betting your good hands against players like Bear is how you win the most chips.',
    rule: 'Good hand? Bet about half the pot, and let them pay you.'
  },
  {
    title: 'Is it a good deal?', about: 'When to pay for one more card', button: 0,
    hands: ['Jh Th', '8c 3d', 'As 8s', '9s 4c'], board: 'Ah 6h 2c 9c 4h',
    bots: { owl: 'ffff', fox: ['c', 'b50', 'b33', 'c'], bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Some hands need one more card', text: 'Sometimes you have nothing yet, but one card could make you very strong. That is called a draw. Should you pay to wait for it?' },
      { at: 'pot', title: 'Think of it like a shop', text: 'You pay a price, and you might win the prize. A small price for a big prize is a good deal. A big price for a small prize is a bad deal.' }
    ],
    notes: [
      'Jack and ten are neighbours, and both are hearts. Hands like this can grow into a straight or a flush.',
      'You have four hearts. One more makes five, and that is a flush! Now look at the two bars. The top bar is how often you win. The bottom bar is how often you need to win. Top bar longer? Good deal.',
      'No heart this time, and only one card is left. So your top bar got shorter. Fox made a small bet, so the bottom bar is short too. Look again.',
      'A heart! Now you have your flush. It was a draw, and now it is a strong hand. Ask for chips.'
    ],
    end: 'You will not get your card every time. With four hearts after the flop, it comes about 1 time in 3. That is fine. If you only pay when the deal is good, you win chips in the end.',
    rule: 'Top bar longer than the bottom bar? Pay. Shorter? Fold.'
  },
  {
    title: 'Who is fibbing?', about: 'Bluffs, and who makes them', button: 1,
    hands: ['Ac Td', 'Js 5d', '8h 7h', '9c 4h'], board: 'Qs Tc 4d 2c 3d',
    bots: { owl: 'ffff', fox: ['c', 'b50', 'b50', 'b50'], bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Players can pretend', text: 'Sometimes a player with bad cards makes a bet, so you think they are strong and give up. That is called a bluff. It is a fib, and it is allowed!' },
      { at: 'pot', title: 'Who is betting?', text: 'Owl almost never fibs, so believe Owl. Fox fibs a lot, so do not get scared every time. The same bet can mean two different things.' }
    ],
    notes: [
      'Ace and ten is a good start.',
      'You have a pair of tens, and Fox bets. Does Fox have a queen, or is Fox fibbing? With Fox, it could be either one. So do not give up yet.',
      'Fox bets again. Nothing scary came out on the table. Ask yourself: would Fox do this with nothing? Yes!',
      'One last bet. You do not have to be sure. You only have to win often enough. Look at the two bars.'
    ],
    end: 'Fox had nothing at all. You can bluff too, but be careful. Try it against one player who likes to fold, like Owl. Never bluff Bear, because Bear always wants to see.',
    rule: 'Look at who is betting. Believe Owl. Doubt Fox. Never bluff Bear.'
  },
  {
    title: 'Good hands can go bad', about: 'When to let go', button: 3,
    hands: ['Qs Qd', 'Ad Jd', '9h 5c', 'Th 3s'], board: 'Ac Kd 8s 5h 2c',
    bots: { owl: ['c', 'b100', 'b75', 'b75'], fox: 'ffff', bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Wow, two queens', text: 'This is one of the best starts in poker. But a good start is not a win. The shared cards can change everything.' },
      { at: 'board', title: 'Watch for bigger cards', text: 'Only a king or an ace is bigger than your queens. If one comes, somebody may have a bigger pair than you.' }
    ],
    notes: [
      'A big pair is strong right now. Raise, so the others have to pay to see more cards.',
      'Oh no. An ace and a king! Anyone with one of those now beats your queens. Now watch Owl. If Owl bets, believe it. Owl almost never fibs.',
      'Owl is still here. What could Owl have that you beat? Not much.',
      'This is the last card, and Owl never gave up. What could Owl have that you beat? Not much.'
    ],
    end: 'It is hard to let go of a pretty hand, but losing a little is much better than losing a lot. That is what good players do.',
    rule: 'When the table gets scary and a careful player bets, let go.'
  }
];
if (typeof module !== 'undefined') module.exports = Lessons;
