const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), { stamp, page } = require('../tools/stamp.js');
test('index.html asks for the newest version of every file (if not, run node tools/stamp.js)', () => {
  const html = fs.readFileSync(page, 'utf8'); assert.equal(stamp(html), html); assert.equal(html.match(/\?v=\w{8}"/g).length, html.match(/<script src=|href="css\//g).length);
});
