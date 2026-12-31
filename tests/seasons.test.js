const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const Seasons = new Function(fs.readFileSync(path.join(__dirname, '../js/seasons.js'), 'utf8') + ';return Seasons')();
test('the season follows the date', () => {
  const at = (m, d) => Seasons.now(new Date(2027, m - 1, d));
  assert.deepEqual([[1, 1], [2, 28], [3, 1], [5, 31], [6, 1], [8, 31], [9, 1], [11, 30], [12, 1], [12, 31]].map(a => at(...a)), ['winter', 'winter', 'spring', 'spring', 'summer', 'summer', 'fall', 'fall', 'winter', 'winter']);
  assert.equal(Seasons.pick('summer'), 'summer'); for (const v of ['auto', undefined, 'x']) assert.equal(Seasons.pick(v), Seasons.now());
});
test('every season has its colours, things and home picture', () => {
  for (const s of Seasons.NAMES) { assert.ok(Seasons.LOOK[s]); for (const k of ['BASKET', 'SILL', 'MANTEL', 'GEAR']) assert.ok(Seasons[k][s]().length, k + s); assert.ok(fs.existsSync(path.join(__dirname, `../img/table-${s}.webp`))); }
});
