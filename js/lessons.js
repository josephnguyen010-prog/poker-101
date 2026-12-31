// Eight taught hands. The cards and the other players' moves are arranged; your choices are free.
// Words here are as small as possible. Each real poker word is explained the first time it is used.
// After the hand come the new `words` and one `quiz` question; every answer says why it is right or wrong.
// Seats: 0 = you, 1 = Owl, 2 = Fox, 3 = Bear. `rule` is the one thing to remember, `about` is the line in the lessons menu.
const Lessons = [
  {
    title: 'How to play', about: 'Your cards, shared cards, the pot', button: 0,
    hands: ['Ah Kc', '9c 4d', 'Jc 6s', '9d 8d'], board: 'Kd 8s 3h 5c 2s',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { hello: true, title: 'Welcome! I am Biscuit.', text: 'I deal the cards. I used to play too, but my tail kept giving me away. We will play one hand together, nice and slow, and I will explain every new word. Do not worry about mistakes. The chips are only pretend.' },
      { at: 'pot', title: 'What are we trying to do?', text: 'Win the chips in the middle. That pile is called the pot. You can win it in two ways: have the best cards at the end, or be the only one who did not give up.' },
      { at: 'hero', title: 'The cards', text: 'There are 52 cards. Each one has a suit: hearts, diamonds, clubs or spades. No suit beats another. From low to high, the cards go 2 to 10, then J, Q, K, A. Those are the jack, queen, king and ace.' },
      { at: 'hero', title: 'These two cards are yours', text: 'Only you can see them. Owl, Fox and Bear have two secret cards each, too.' },
      { at: 'board', title: 'These cards are for everyone', text: 'Everybody shares the five cards that go here. First come three, called the flop. Then one more, called the turn. Then the last one, called the river. You mix them with your two cards and use the best five.' },
      { at: 'pot', title: 'Why are there chips already?', text: 'Two players must pay a little before the cards come, so there is something to win. Those are called blinds. The player after the round D pays the small blind. This time that is Owl, with 5. The next player, Fox, pays the big blind, 10. The D moves one seat every hand, so everybody gets a turn.' },
      { at: 'pot', title: 'Five things you can do', text: 'We go around the table. On your turn, you pick one of these:', list: [['Fold', 'Give up your cards.'], ['Check', 'Stay for free, if nobody has bet.'], ['Bet', 'Put chips in first.'], ['Call', 'Pay the same as the last bet.'], ['Raise', 'Make the bet bigger.']], then: 'The blinds count as a bet. So right now you can fold, call or raise. When everyone still playing has paid the same, the next cards come.' },
      { at: 'hero', title: 'Are they good cards?', text: 'Before you pay, ask three things about your two cards:', checks: true, then: 'A pair, or two high cards? Play. Only the last one? Maybe, if you choose late and nobody raised. All no? Fold. Ace and king are the two highest cards, so this is a great start!' }
    ],
    notes: [
      'Now it is your turn. Every button says what it does. I tell you what I would do, but you choose.',
      'Three shared cards came out: the flop. Your king has a match! It is the biggest pair here, so it is called top pair. Now ask new questions:',
      'One more shared card. This is called the turn. Now everyone can bet again. If no ace or king had come, you would still have nothing, and you could fold to a big bet.',
      'The last shared card. This is called the river. Bet one more time, and then everyone still playing shows their cards. That is the showdown, and the best five win.'
    ],
    end: 'You just played a whole hand. It always goes the same way. There are four times to bet: with your two cards, after the flop, after the turn and after the river. Then everyone who is left shows their cards.',
    rule: 'Two cards are yours. Five are for everyone. The best five win.',
    words: [['Pot', 'The chips in the middle. The winner takes them all.'], ['Blinds', 'A few chips that two players must pay before the cards come.'], ['Flop', 'The first three shared cards. They come all at once.'], ['Turn', 'The fourth shared card.'], ['River', 'The fifth and last shared card.'], ['Fold', 'Give up this hand. You pay nothing more, but the chips you already put in stay in the pot.']],
    quiz: { ask: 'Everyone else folds. What do you do to win the pot?', right: 1, answers: [
      ['Show my two cards', 'No need! You only show your cards if somebody else is still playing at the end.'],
      ['Nothing. It is mine', 'Nobody is left to beat you, so you win at once. You can keep your cards secret.'],
      ['Wait for the last card', 'No more cards come. The hand is over as soon as only one player is left.']
    ] }
  },
  {
    title: 'What beats what', hello: 'Good to see you again. Now you know how a hand goes. Next: which cards win?', about: 'Pairs, straights and flushes', button: 0,
    hands: ['9h 9s', 'Ac 3c', '7d 5s', 'Kh Qd'], board: '9d Kc 4c 4s 2h',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'Look for cards that match', text: 'You have two nines. Two the same is a pair. Two pairs are better, three the same is better still, and four the same is amazing. If nothing matches, only your highest card counts.' },
      { at: 'board', title: 'Cards can make a team, too', text: 'Five in a row, like 5 6 7 8 9, is a straight. Five of the same suit, like five hearts, is a flush. Both beat three the same. An ace can go at either end of a straight: 10 J Q K A, or A 2 3 4 5.' },
      { at: 'board', title: 'The biggest hands', text: 'Three the same and two the same, together, is a full house. Five in a row that are also one suit is a straight flush, and it beats everything. The best one goes from 10 to ace. That is a royal flush, and it almost never happens.' },
      { at: 'hero', title: 'What if it is a tie?', text: 'If you both have a pair, the bigger pair wins. The same pair? Then your highest other card decides. It is called a kicker. If all five cards are just as good, you split the pot. Forgot what beats what? Press “Hands and words” any time.' }
    ],
    notes: [
      'You already have a pair before any shared cards come. That is a lovely start.',
      'A third nine! Bear may have a pair of kings, but three the same beats a pair.',
      'Now there are two fours on the table. Three nines and two fours together is a full house. It beats a straight and it beats a flush.',
      'Almost nothing beats you. When your hand is this good, ask for more chips.'
    ],
    end: 'Your hand grew: a pair, then three the same, then a full house. Bear had a pair of kings and kept paying you.',
    rule: 'From small to big: high card, one pair, two pairs, three the same, a straight, a flush, a full house, four the same, a straight flush.',
    words: [['Straight', 'Five cards in a row, like 5 6 7 8 9. Any suits.'], ['Flush', 'Five cards of the same suit. The numbers do not matter.'], ['Full house', 'Three the same and two the same, like three nines and two fours.'], ['Kicker', 'Your highest other card. It breaks the tie when two players have the same pair.'], ['Split pot', 'Two players have hands that are just as good, so they share the pot.'], ['Showdown', 'The end of the hand, when everyone still playing shows their cards.']],
    quiz: { ask: 'You have three eights. Bear has a flush. Who wins?', right: 0, answers: [
      ['Bear', 'A flush is five cards of one suit. It is harder to get, so it beats three the same.'],
      ['You', 'Three the same is good, but a flush is better. Check “Hands and words” if you forget.'],
      ['Nobody. You share it', 'You only share the pot when both hands are just as good.']
    ] }
  },
  {
    title: 'Saying no is good', hello: 'Good players say no a lot. Let me show you when.', about: 'When to fold', button: 1,
    hands: ['7c 2d', 'Qs Jd', 'Td 9c', 'Ah 5s'], board: 'Ks Jh 4c 8d 3h',
    bots: { owl: 'cccc', fox: 'cccc', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'These cards are not good', text: 'Ask the three questions again:', checks: true, then: 'All no. They are small, and nothing here can grow easily.' },
      { at: 'pot', title: 'You do not have to play', text: 'You have not paid anything yet. If you fold now, it costs you zero chips. Good players fold more than half of their hands.' }
    ],
    notes: ['Good cards to start with: a pair, two high cards like ace and king, or neighbors of the same suit. This is none of those.'],
    end: 'Folding is not losing. It saves your chips for a better hand. While you wait, watch how the others play.',
    rule: 'Bad cards? Fold them. It is free, and good cards will come.',
    words: [['Starting hand', 'Your two cards, before any shared cards come.'], ['Suited', 'Two cards of the same suit, like two hearts.'], ['Neighbors', 'Two cards next to each other, like 8 and 9. They can grow into a straight.']],
    quiz: { ask: 'Which starting hand should you fold?', right: 2, answers: [
      ['Two jacks', 'Keep those! You already have a big pair before the shared cards come.'],
      ['Ace and king', 'Keep those! They are the two biggest cards, so any pair you make is a big one.'],
      ['An 8 and a 3 that do not match', 'They are small, far apart and not the same suit. Fold, and wait for better cards.']
    ] }
  },
  {
    title: 'Going last is best', hello: 'See that round D? Everybody likes to have it. Let me show you why.', about: 'Why the round D matters', button: 0,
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
    rule: 'Going last? Play a few more hands. Going first? Only play the very good ones.',
    words: [['Dealer button (D)', 'The round disc. After the shared cards come, the player who has it goes last.'], ['Position', 'Your place in line. The later you choose, the better your position.'], ['Check', 'Stay in without paying. You can do it when nobody has bet.']],
    quiz: { ask: 'Why is it good to go last?', right: 1, answers: [
      ['I get better cards', 'The cards do not know where you sit. Everybody has the same luck.'],
      ['I see what the others do first', 'You choose after them, so you know more than they did.'],
      ['I pay fewer chips', 'Everybody pays the same to stay in. What you get is a better look.']
    ] }
  },
  {
    title: 'Good cards? Ask for chips', hello: 'This time you get good cards. Let us win some chips with them.', about: 'How much to bet', button: 2,
    hands: ['As Qd', 'Jh 4s', 'Tc 3d', '7c 6c'], board: 'Qc 7h 3s Js 2d',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { at: 'hero', title: 'Strong cards should earn chips', text: 'If you have a good hand and stay quiet, you win a tiny pot. If you bet, players with weaker hands may pay you.' },
      { at: 'pot', title: 'How much should you bet?', text: 'About half of the pot is a good size. Too small, and it is cheap for them to get lucky. Too big, and everyone runs away. Press the small button beside Bet, then “Half pot”.' }
    ],
    notes: [
      'An ace and a queen are both big cards. Raise now, so the others pay to play with you. Before the flop, 30 or 40 is a normal raise, and 100 is a lot.',
      'Your queen has a match, and no card on the table is bigger. That is called top pair. Bear loves to call, so bet!',
      'Bear is still here, and pays with all kinds of hands. Keep asking. I bet a bit more than half now. Two spades are on the table, so a flush could be coming, and that should cost more.',
      'Last chance to earn chips. Would Bear pay with a worse hand? Yes. So bet once more.'
    ],
    end: 'Bear only had a small pair, but Bear hates to fold. Betting your good hands against players like Bear is how you win the most chips.',
    rule: 'Good hand? Bet about half the pot, and let them pay you.',
    words: [['Bet', 'Put chips in first. The others must pay the same, or fold.'], ['Call', 'Pay the same as the last bet, so you can stay.'], ['Raise', 'Make the bet bigger. Now the others must pay more.'], ['Top pair', 'One of your cards matches the biggest shared card.'], ['Value bet', 'A bet with a good hand, so that weaker hands pay you.']],
    quiz: { ask: 'You have a good hand, and the pot is 100. How much do you bet?', right: 0, answers: [
      ['About 50', 'Half the pot. Big enough to earn chips, and small enough that they may pay.'],
      ['About 5', 'That is too small. It is cheap for everyone to stay and get lucky.'],
      ['Everything I have', 'That scares everyone away. Then you only win what is already in the pot.']
    ] }
  },
  {
    bars: true, title: 'Is it a good deal?', hello: 'There is a little counting in this one. I will do it for you.', about: 'When to pay for one more card', button: 0,
    hands: ['Jh Th', '8c 3d', 'As 8s', '9s 4c'], board: 'Ah 6h 2c 9c 4h',
    bots: { owl: 'ffff', fox: ['c', 'b50', 'b33', 'c'], bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Some hands need one more card', text: 'Sometimes you have nothing yet, but one card could make you very strong. That is called a draw. Should you pay to wait for it?' },
      { at: 'pot', title: 'Think of it like a shop', text: 'You pay a price, and you might win the prize. A small price for a big prize is a good deal. A big price for a small prize is a bad deal.' }
    ],
    notes: [
      'Jack and ten are neighbors, and both are hearts. Hands like this can grow into a straight or a flush.',
      'You have four hearts. One more makes five, and that is a flush! Now look at the two bars. The top bar is how often you win. The bottom bar is how often you need to win. Top bar longer? Good deal.',
      'No heart this time, and only one card is left. So your top bar got shorter. Fox made a small bet, so the bottom bar is short too. Look again.',
      'A heart! Now you have your flush. It was a draw, and now it is a strong hand. Ask for chips.'
    ],
    end: 'You will not get your card every time. With four hearts and two cards still to come, it works about 1 time in 3. With one card to come, about 1 time in 5. That is fine. If you only pay when the deal is good, you win chips in the end. In a real hand, press “Show me why” to see the two bars.',
    rule: 'Look at the two bars (press “Show me why”). Top bar longer? Pay. Shorter? Fold.',
    words: [['Draw', 'A hand that needs one more card to be great.'], ['Pot odds', 'The price you pay, next to the prize you can win. They tell you if the deal is good.']],
    quiz: { ask: 'You have four hearts, and one card is still to come. When do you pay?', right: 2, answers: [
      ['Never. I have nothing yet', 'A heart comes about 1 time in 5. If the price is small, it is worth waiting for.'],
      ['When I pay 100 to win 150', 'Too expensive. A heart only comes about 1 time in 5, so you lose chips in the end.'],
      ['When I pay 10 to win 110', 'A small price for a big prize. A heart comes about 1 time in 5, and that is often enough.']
    ] }
  },
  {
    bars: true, title: 'Who is fibbing?', hello: 'Somebody at this table likes to pretend. Let us find out who.', about: 'Bluffs, and who makes them', button: 1,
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
    rule: 'Look at who is betting. Believe Owl. Doubt Fox. Never bluff Bear.',
    words: [['Bluff', 'A bet with weak cards. You hope that everyone gives up.'], ['Read', 'A guess about somebody’s cards, from the way they play.']],
    quiz: { ask: 'Owl almost never fibs, and Owl makes a big bet. What does it tell you?', right: 1, answers: [
      ['Owl is fibbing', 'That sounds like Fox! Owl waits for good cards before betting.'],
      ['Owl has a strong hand', 'Careful players bet when they have something good. Believe them.'],
      ['Owl wants to give up', 'A player who wants to give up folds or checks. A big bet says the opposite.']
    ] }
  },
  {
    title: 'Good hands can go bad', hello: 'This is the last lesson, and the hardest one: letting go of a hand you like.', about: 'When to let go', button: 3,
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
    rule: 'When the table gets scary and a careful player bets, let go.',
    words: [['Overcard', 'A shared card that is bigger than your pair, like a king when you have two queens.'], ['Pocket pair', 'Two starting cards that are the same, like your two queens.']],
    quiz: { ask: 'You have two tens. A king and an ace come out, and Owl keeps betting. What now?', right: 2, answers: [
      ['Raise. Tens are a big pair', 'They were big before the king and the ace came. Now many hands beat you.'],
      ['Keep calling to the end', 'That costs more every time, and Owl does not bet with nothing.'],
      ['Fold, and lose only a little', 'Owl probably has an ace or a king. Saving chips is a win, too.']
    ] }
  }
];
if (typeof module !== 'undefined') module.exports = Lessons;
