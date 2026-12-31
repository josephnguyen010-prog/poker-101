// Eight taught hands. The cards and the other players' moves are arranged; your choices are free.
// Words here are as small as possible. Each real poker word is explained the first time it is used.
// After the hand come the new `words` and one `quiz` question; every answer says why it is right or wrong.
// A step can have a `list`, the three questions (`checks`), or a small question of its own (`ask`): example cards, answers and reasons.
// Seats: 0 = you, 1 = Owl, 2 = Fox, 3 = Bear. `rule` is the one thing to remember, `about` is the line in the lessons menu.
const Lessons = [
  {
    title: 'How to play', about: 'Your cards, shared cards, the pot', button: 0,
    hands: ['Ah Kc', '9c 4d', 'Jc 6s', '9d 8d'], board: 'Kd 8s 3h 5c 2s',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'cccc' },
    steps: [
      { hello: true, title: 'Welcome! I am Biscuit.', text: 'I deal the cards. I used to play too, but my tail kept giving me away. This game is called Texas Hold’em. It is the poker most people play. We will play one hand, which means one round, nice and slow, and I will explain every new word. Do not worry about mistakes. The chips are only pretend.' },
      { at: 'pot', title: 'What are we trying to do?', text: 'Win the chips in the middle. That pile is called the pot. Each chip color is worth a different amount, but I always add them up for you. You can win the pot in two ways: have the best cards at the end, or be the only one who did not give up.' },
      { at: 'hero', title: 'The cards', text: 'There are 52 cards. Each one has a suit: hearts, diamonds, clubs or spades. No suit beats another. From low to high, the cards go 2 to 10, then J, Q, K, A. Those are the jack, queen, king and ace.' },
      { at: 'hero', title: 'These two cards are yours', text: 'Only you can see them. Owl, Fox and Bear have two secret cards each, too.' },
      { at: 'board', title: 'These cards are for everyone', text: 'Everybody shares the five cards that go here. First come three, called the flop. Then one more, called the turn. Then the last one, called the river. You mix them with your two cards and use the best five. That can be both of yours, just one, or even none.' },
      { at: 'pot', title: 'Why are there chips already?', text: 'Two players must make a small bet before the cards come, so there is always something to win. Those bets are called blinds.', list: [['Small blind', '5 chips. This time Owl pays it.'], ['Big blind', '10 chips. The next player pays it. This time that is Fox.']], then: 'Nobody else pays a blind. A blind is not a buy-in. Your buy-in is the chips you sit down with. Here that is 1,000.' },
      { at: 'button', title: 'See the round D in front of you?', text: 'It is called the dealer button. It shows who pays the blinds and who chooses last. The next player after the D pays the small blind. After the flop, the player with the D chooses last. That is the best spot, because you see what everyone else does first. The D moves one seat every hand, so everybody gets a turn.' },
      { at: 'pot', title: 'Five things you can do', text: 'We go around the table to the left. On your turn, you pick one of these:', list: [['Fold', 'Give up your cards until next hand.'], ['Check', 'Stay for free, if nobody has bet.'], ['Bet', 'Put chips in first.'], ['Call', 'Pay the same as the last bet.'], ['Raise', 'Make the bet bigger.']], then: 'The blinds count as a bet. So right now you can fold, call or raise. If somebody raises, the others have to choose again. When everyone still playing has paid the same, the next cards come.' },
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
    words: [['Pot', 'The chips in the middle. The winner takes them all.'], ['Blinds', 'Two small bets that must be paid before the cards come. Only two players pay them each hand.'], ['Flop', 'The first three shared cards. They come all at once.'], ['Turn', 'The fourth shared card.'], ['River', 'The fifth and last shared card.'], ['Fold', 'Give up this hand. You pay nothing more, but the chips you already put in stay in the pot.']],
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
      { at: 'hero', title: 'See the round D?', text: 'That is the dealer button. Biscuit the dealer hands out the cards, but the D sits with one of the players. This time it is yours. Before the flop, the player after the big blind goes first. After the flop, the first player after the D goes first, and the D goes last.' },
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
      { at: 'pot', title: 'How much should you bet?', text: 'About half of the pot is a good size. Too small, and it is cheap for them to get lucky. Too big, and everyone runs away. Press the small button beside Bet, then “Half pot”.' },
      { at: 'hero', title: 'What does “Raise to 30” mean?', text: 'It means 30 altogether, not 30 more. If 10 of your chips are already in, you add 20. There is a smallest raise, too: you must go up by at least as much as the last player did. The big blind is 10, so the first raise is to 20 or more.' },
      { at: 'hero', title: 'Betting everything', text: 'You can bet all your chips. That is called going all in. Then nobody can ask you for more. If a bet is bigger than your pile, you can still go all in to stay, but you can only win that much from each player. When you run out here, I give you new chips. At a real table you would have to buy in again.' }
    ],
    notes: [
      'An ace and a queen are both big cards. Raise now, so the others pay to play with you. Before the flop, 30 or 40 is a normal raise, and 100 is a lot.',
      'Your queen has a match, and no card on the table is bigger. That is called top pair. Bear loves to call, so bet!',
      'Bear is still here, and pays with all kinds of hands. Keep asking. I bet a bit more than half now. Two spades are on the table, so a flush could be coming, and that should cost more.',
      'Last chance to earn chips. Would Bear pay with a worse hand? Yes. So bet once more.'
    ],
    end: 'Bear only had a small pair, but Bear hates to fold. Betting your good hands against players like Bear is how you win the most chips.',
    rule: 'Good hand? Bet about half the pot, and let them pay you.',
    words: [['Bet', 'Put chips in first. The others must pay the same, or fold.'], ['Call', 'Pay the same as the last bet, so you can stay.'], ['Raise', 'Make the bet bigger. Now the others must pay more.'], ['Top pair', 'One of your cards matches the biggest shared card.'], ['Value bet', 'A bet with a good hand, so that weaker hands pay you.'], ['All in', 'Bet every chip you have.']],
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
    title: 'Good hands can go bad', hello: 'This is the last of the basics, and the hardest one: letting go of a hand you like.', about: 'When to let go', button: 3,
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
  },
  // ---------- getting better ----------
  {
    title: 'Which cards to start with', hello: 'You know the basics. Now let us get better, starting with your first two cards.', about: 'Good hands for every seat', button: 0,
    hands: ['Kd 4d', '9s 3c', 'Js 6h', 'Tc 5h'], board: 'Qc 8s 2h 9d 5c',
    bots: { owl: 'ffff', fox: 'ffff', bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Your cards and your seat', text: 'You know the three questions. Now add one more: how many players still choose after me? When only one or two are left, you can play more hands, because fewer players can have something better.' },
      { at: 'hero', title: 'A list to remember', text: 'This list is for a table of four, when nobody has raised yet:', list: [['Any seat', 'Any pair. Two cards 10 or higher. An ace with a card of its suit. Neighbors of one suit, like 8 and 9.'], ['Late', 'Any ace. A king with a card of its suit.'], ['Fold', 'All the rest. That is more than half of your hands.']], then: 'Late means that only one or two players still choose after you. With more players at the table, be more picky.' },
      { title: 'Try it: you go first', text: 'You have these two cards, and three players still choose after you. What do you do?', ask: { cards: 'Ac 6d', right: 1, answers: [['Raise', 'An ace looks good, but three players can still have a bigger one, or a pair. Save this hand for a late seat.'], ['Fold', 'An ace and a small card of another suit is only for a late seat.']] } },
      { title: 'Try it: same cards, late seat', text: 'Now you have the round D, and the players before you folded. Only two are left. What do you do?', ask: { cards: 'Ac 6d', right: 0, answers: [['Raise', 'Only two players are left, and they probably have less than an ace. Same cards, better seat.'], ['Fold', 'That is too careful here. With only two players left, any ace is good enough.']] } }
    ],
    notes: [
      'A king and a 4, both diamonds. From the first seat I would fold them. But you are late, and only Owl and Fox are left.',
      'You are in with a small hand. If nothing here matches your cards, do not spend more chips.',
      'Still small? Checking is free.',
      'This is the last card. Without a pair, just check.'
    ],
    end: 'When you raise from a late seat, the others often fold, and you win the blinds without showing a card. That is called stealing the blinds.',
    rule: 'Choosing early? Only the good hands. Choosing late? Add any ace, and a king with a card of its suit.',
    words: [['Early and late', 'How soon you choose. Early means many players come after you. Late means only one or two do.'], ['Steal', 'Raise from a late seat, and win the blinds when everybody folds.'], ['Offsuit', 'Two cards of different suits, like an ace of clubs and a 6 of diamonds.']],
    quiz: { ask: 'Which hand can you play from any seat?', right: 1, answers: [
      ['A king and a 7 that do not match', 'A big card and a small card do not work well together. Fold these.'],
      ['Two fours', 'You already have a pair. If another 4 comes, you have three the same, and nobody sees it coming.'],
      ['An ace and a 5 that do not match', 'This one is only for a late seat, when one or two players are left.']
    ] }
  },
  {
    bars: true, title: 'Count your lucky cards', hello: 'Here is a quick trick. It tells you your chance without a calculator.', about: 'Turn cards into a chance', button: 0,
    hands: ['Jc Td', '7s 3d', 'Ah 9s', '6c 2d'], board: '9d 8h 2s 4c 5h',
    bots: { owl: 'ffff', fox: ['c', 'b50', 'b20', 'c'], bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'What is an out?', text: 'An out is a card that makes your hand great. Say you have four hearts. There are 13 hearts in the deck, so 9 are left. That is 9 outs. For four in a row there are 8: four cards at one end, and four at the other.' },
      { at: 'pot', title: 'From outs to a chance', text: 'Count your outs. Then do one small sum:', list: [['Two cards to come', 'Outs times 4'], ['One card to come', 'Outs times 2']], then: 'With 9 outs and two cards to come, that is about 36 times in 100. With one card to come, about 18. It is not exact, but it is close.' },
      { title: 'Try it: count the outs', text: 'You have a queen and a jack. These three cards come. How many cards give you a straight?', ask: { cards: 'Qs Jh', board: 'Td 9c 3s', right: 1, answers: [['4', 'You counted one end. A king works, but an 8 works, too.'], ['8', 'Four kings and four 8s. Both make five in a row.'], ['13', 'That is how many cards one suit has. For a straight, count the cards that fit at the two ends.']] } },
      { title: 'Try it: what is the chance?', text: 'You have those 8 outs, and only one card is still to come. How often does it help you?', ask: { cards: 'Qs Jh', board: 'Td 9c 3s 2h', right: 1, answers: [['About 8 times in 100', 'That is the number of outs. Now make it times 2.'], ['About 16 times in 100', '8 times 2 is 16. The real number is 17, so the trick is very close.'], ['About 32 times in 100', 'That is times 4. It only works when two cards are still to come.']] } }
    ],
    notes: [
      'Jack and 10 are both high, and they are neighbors. Hands like this can grow into a straight.',
      'You have 8, 9, 10 and jack. A 7 or a queen makes five in a row, so you have 8 outs. Two cards are still to come: 8 times 4 is about 32 in 100. The top bar is even longer, because sometimes a pair is enough to win.',
      'No help yet. With one card to come, it is 8 times 2, so about 16 in 100. But Fox made a small bet, so the bottom bar is short. It is still a good deal.',
      'No 7 and no queen. Now you have no outs left, because no more cards are coming. Do not pay any more.'
    ],
    end: 'The card did not come this time, and that is fine. With 8 outs and two cards to come, it works about 1 time in 3. If you only pay when the deal is good, you win chips in the end.',
    rule: 'Count your outs. Two cards to come? Times 4. One card to come? Times 2.',
    words: [['Out', 'A card that is still in the deck and makes your hand great.'], ['Flush draw', 'Four cards of one suit. One more makes a flush. That is 9 outs.'], ['Open-ended straight draw', 'Four cards in a row, with room at both ends. That is 8 outs.']],
    quiz: { ask: 'You have four hearts after the flop, so 9 outs. Two cards are still to come. What is your chance?', right: 1, answers: [
      ['About 9 times in 100', 'That is only the number of outs. With two cards to come, make it times 4.'],
      ['About 36 times in 100', '9 times 4 is 36. The real number is 35.'],
      ['About 90 times in 100', 'That would be almost every time. Four hearts miss more often than they hit.']
    ] }
  },
  {
    title: 'What could beat me?', hello: 'Good players look at the shared cards before they bet a lot. Let me show you what they look for.', about: 'Read the shared cards', button: 0,
    hands: ['As 9s', '6c 4d', 'Kh Tc', '5h 3d'], board: 'Ks 7d 2s 8s Jh',
    bots: { owl: 'ffff', fox: ['c', 'b50', 'b50', 'c'], bear: 'ffff' },
    steps: [
      { at: 'board', title: 'The best hand there is', text: 'Look at the shared cards and ask: what is the best hand anyone could have right now? That hand is called the nuts. If you have it, nobody can beat you. If you do not, find out how far away you are.' },
      { at: 'board', title: 'Three warning signs', text: 'Look for these in the shared cards:', list: [['Three of one suit', 'Somebody may have a flush.'], ['Three close together', 'Somebody may have a straight.'], ['A pair', 'Somebody may have a full house.']], then: 'If you see one of these and somebody bets big, one pair is often not enough.' },
      { title: 'Try it: is this safe?', text: 'You have two aces. These cards come, and two players bet. Are your aces safe?', ask: { cards: 'Ah Ad', board: 'Js Ts 9s', right: 1, answers: [['Yes, aces are the biggest pair', 'They are, but it is still only one pair. A straight or a flush beats it, and this table can give both.'], ['No, be careful', 'Three spades and three in a row. Somebody may already have a flush or a straight.']] } },
      { title: 'Try it: find the nuts', text: 'All five shared cards are here. What is the best hand anyone could have?', ask: { board: 'Qh 8h 5h Jd 2c', right: 2, answers: [['Three queens', 'That is strong, but look at the suits again.'], ['A straight', 'A 9 and a 10 would make one. But there is something even better here.'], ['A flush', 'Three hearts are on the table, so two more make a flush. The best one has the ace of hearts.']] } }
    ],
    notes: [
      'An ace with another spade is on the list for any seat.',
      'No pair and nothing close together, so the best hand right now is three kings. You have four spades and 9 outs. The price is fair, so stay.',
      'A spade! Now three spades are on the table, so the nuts is a flush with the ace. That is your hand! Nobody can beat you right now, so ask for more.',
      'Look again, because a new card can change things. There is no pair on the table, so nobody has a full house. You still have the nuts. Bet!'
    ],
    end: 'You could be sure, because you looked at the shared cards first. Most of the time you will not have the nuts. Then ask which hands beat you, and if this player would really have one.',
    rule: 'Before a big bet, ask: what is the best hand anyone could have here?',
    words: [['The nuts', 'The best hand anyone can have with these shared cards.'], ['Board', 'Another word for the shared cards on the table.'], ['Set', 'Three the same, when two of them are your own cards. It is hard for the others to see.']],
    quiz: { ask: 'You have a flush, and there are two nines on the table. Which hand could beat you?', right: 2, answers: [
      ['A straight', 'A flush beats a straight.'],
      ['Three nines', 'A flush beats three the same.'],
      ['A full house', 'When there is a pair on the table, a full house is possible, and it beats a flush.']
    ] }
  },
  {
    title: 'Somebody raised. Now what?', hello: 'It is easy when nobody raises. Let us see what to do when somebody does.', about: 'Call, raise again or fold', button: 2,
    hands: ['Qc Jd', 'Ts 4h', '8c 7c', '9h 2d'], board: 'Qs 8d 3c 5h 2s',
    bots: { owl: 'ffff', fox: 'rccc', bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'A raise says “I am strong”', text: 'When somebody raises before you, you need better cards than usual. You have three choices:', list: [['Raise again', 'Your very best cards: big pairs, or ace and king.'], ['Call', 'Good cards that are not the best.'], ['Fold', 'The rest, even if you would play them when nobody raised.']], then: 'It also matters who raised. Owl only raises with great cards, so fold more. Fox raises a lot, so you can call more.' },
      { at: 'pot', title: 'You are the big blind', text: 'This time 10 of your chips are already in. If somebody raises to 30, you only pay 20 more, so you can call a little more often. But there is a catch: after the flop you have to choose early.' },
      { title: 'Try it: Owl raises', text: 'You are not in the blinds, and Owl raises. You have a king and a 10. What do you do?', ask: { cards: 'Ks Td', right: 2, answers: [['Raise again', 'Owl only raises with great cards, so Owl will not run away. You would put in a lot of chips with the weaker hand.'], ['Call', 'If a king comes, Owl may have a king with a bigger second card. That gets expensive.'], ['Fold', 'It is a fine hand when nobody raised. But against Owl it is usually behind.']] } },
      { title: 'Try it: Fox raises', text: 'Fox raises, and you have two queens. What do you do?', ask: { cards: 'Qh Qc', right: 0, answers: [['Raise again', 'Two queens are one of the best starts there is, and Fox raises with many weaker cards. Make Fox pay.'], ['Call', 'That is not terrible, but you are probably ahead. Ask for more chips while you are.'], ['Fold', 'Only two aces and two kings are better pairs. Never fold these to one raise.']] } }
    ],
    notes: [
      'Fox raised, and Fox raises with many kinds of cards. A queen and a jack are good enough to stay, but not good enough to raise again. You only pay 20 more.',
      'You matched the queen, the biggest card here. Now you choose before Fox. Do not wait. Bet!',
      'Nothing scary came. Look for the warning signs: no three of one suit, and no pair. Keep betting.',
      'Fox is still here, and Fox calls with smaller pairs. Bet one more time.'
    ],
    end: 'You called because the price was good and Fox raises a lot. If Owl had raised, you should have been much more careful with the same cards.',
    rule: 'Somebody raised? Best cards: raise again. Good cards: call. The rest: fold.',
    words: [['Re-raise', 'Raise after somebody already raised. Before the flop, people also call it a 3-bet.'], ['Defend', 'Stay in from the blinds when somebody raises, so nobody can take them for free.']],
    quiz: { ask: 'Owl raises. You have an ace and a 9 that do not match, and you are not in the blinds. What now?', right: 0, answers: [
      ['Fold', 'Owl waits for great cards, so Owl often has a big pair, or an ace with a bigger second card.'],
      ['Call', 'If an ace comes, you may still lose to a bigger second card. That costs a lot.'],
      ['Raise again', 'Owl will not fold great cards. Save this for your best hands.']
    ] }
  },
  {
    title: 'Bluff with a backup plan', hello: 'This is the last lesson. It is a bluff that can still turn into a good hand.', about: 'Bet before you have it', button: 0,
    hands: ['9h 8h', 'Td Ts', 'Qs 5c', 'Jd 3s'], board: 'Kh 4h 2s Ac 7d',
    bots: { owl: 'ccff', fox: 'ffff', bear: 'ffff' },
    steps: [
      { at: 'hero', title: 'Two ways to win', text: 'Say you have four hearts. If you check, you only win when another heart comes. If you bet, you can win in two ways: everybody folds now, or the heart comes later.' },
      { at: 'pot', title: 'Pick the right player', text: 'Do this against one player who folds a lot, like Owl or Tortoise. Do not do it against Bear, because Bear pays with almost anything. Against two or three players, somebody usually stays.' },
      { title: 'Try it: only Bear is left', text: 'You have four spades. Bear checked, and it is your turn. What do you do?', ask: { cards: 'Ts 9s', board: 'Ks 6s 3d', right: 1, answers: [['Bet', 'It is the right hand, but the wrong player. Bear hardly ever folds, so you lose one of your two ways to win.'], ['Check', 'Bear will not fold, so take the free card and hope for a spade.']] } },
      { title: 'Try it: only Owl is left', text: 'Same cards, but now it is Owl who checked. What do you do?', ask: { cards: 'Ts 9s', board: 'Ks 6s 3d', right: 0, answers: [['Bet', 'Owl folds a lot. And if Owl pays, 9 spades can still save you.'], ['Check', 'That is safe, but Owl gives up often. A bet could win the pot right now.']] } }
    ],
    notes: [
      '9 and 8 of hearts are neighbors of one suit, so they are on the list for any seat.',
      'Two hearts came, so now you have four, and 9 outs. Owl checked, and Owl folds a lot. Bet, even though you have nothing yet.',
      'No heart, but an ace came, and that scares Owl. Bet again. If Owl pays, 9 hearts can still save you.',
      'This is the last card, so you have no backup plan anymore. A bet now would be a real bluff.'
    ],
    end: 'Owl had two tens, but the ace was too scary. And if Owl had stayed, a heart would still come about 1 time in 5.',
    rule: 'Four to a flush or a straight, and one player who folds a lot? Bet.',
    words: [['Semi-bluff', 'A bet with a hand that is not good yet, but can still become great.'], ['Free card', 'When everybody checks, you see the next card without paying.']],
    quiz: { ask: 'When is the best time for a bluff with a backup plan?', right: 1, answers: [
      ['I have four hearts, and Bear is left', 'The hand is right, but Bear hates to fold. Check, and hope for a free heart.'],
      ['I have four hearts, and Owl is left', 'Owl folds a lot, and 9 cards can still save you if Owl stays.'],
      ['I have nothing at all, and Owl is left', 'Owl may fold. But if Owl stays, no card can save you.']
    ] }
  }
];
// Two groups: name, first lesson, and the one after the last.
Lessons.parts = [['The basics', 0, 8], ['Getting better', 8, Lessons.length]];
// A lesson opens when the one before it is finished. Finished ones stay open.
Lessons.open = (i, done) => i === 0 || i >= Lessons.length || !!done[i] || !!done[i - 1];
if (typeof module !== 'undefined') module.exports = Lessons;
