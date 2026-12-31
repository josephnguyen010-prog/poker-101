// Browsers keep a saved copy of every file for a while. index.html asks for each file by a short code made from its contents,
// so a changed file is always fetched again, together with the others. Run `node tools/stamp.js` before every push; a test checks it.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), page = path.join(root, 'index.html');
const code = f => require('crypto').createHash('sha1').update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const stamp = html => html.replace(/(src|href)="((?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${code(f)}"`);
if (require.main === module) fs.writeFileSync(page, stamp(fs.readFileSync(page, 'utf8')));
module.exports = { stamp, page };
