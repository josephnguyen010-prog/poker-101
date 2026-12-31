# Poker 101

Learn Texas hold'em by playing it: **[play it here](https://josephnguyen010-prog.github.io/poker-101/)**, or open `index.html` in a browser. There is no account, no install and no real money.

There are thirteen lessons: eight basics and five for getting better. Each hand is arranged to teach one idea, in very small words, and each ends with one rule to remember, a few new words and a quick question. After that every hand is random. You start against three animals; after 10 real hands the other two ask to join. Before each choice the coach shows what you have and the move it would make. "Show me why" adds your chance to win and the price. "How much the coach helps" in Settings turns that down as you improve. Keys: F fold, C check or call, R bet or raise, N next.

- `js/engine.js` the rules: betting, side pots, comparing hands, odds
- `js/bots.js` the five opponents and their habits (change the numbers in `STYLE`)
- `js/coach.js` the advice, the grading and the explanations
- `js/home.js` the home, table set-up, lessons and puzzle pages
- `js/tour.js` the walkthrough of the home page
- `js/puzzle.js` makes the daily puzzle
- `img/` the table pictures on the home page, and a profile picture of everybody; `tools/portraits.js` takes those from the 3D characters
- `tools/stamp.js` gives every file in `index.html` a version code, so browsers never mix old and new files; run it before every push
- `js/lessons.js` the thirteen lessons, in two groups; each opens when the one before it is finished (the lessons menu and its progress are in `js/ui.js`)
- `js/sculpt.js` joins simple blobs into one flat-sided, low-poly body, used for the animals and your hands
- `js/seasons.js` winter, spring, summer and fall: colours, the view outside, and the things in the room that change
- `js/models.js` the 3D animals, Biscuit the beagle dealer (`croupier`), your robot hands and arms, the chairs, the lodge and its furniture
- `js/chips.js` which chip lies where and where it goes next; `js/scene.js` draws it
- `js/scene.js` the 3D table, the room (`lodge`, `furnishWalls`), camera and movement. Drag to look around
- `js/painting.js` The Starry Night over the fireplace, saved as a finished picture; `tools/starry-night.js` is the code that drew it
- `js/ui.js`, `js/art.js`, `css/style.css` the panels, buttons and text
- `js/vendor/three.min.js` three.js r160, the 3D library (MIT licence)

The lessons menu, opened from the top bar, counts your good and okay choices. If a browser cannot show 3D, the same table appears flat.

The coach never looks at hidden cards. It estimates what each opponent could hold from their habits and bets, then deals out the rest 2,000 times. That is a good guide for a beginner, not a perfect solver.

Tests: `node --test tests/` (set `HANDS=200` for a quicker run).
Progress is saved in the browser you play in.
