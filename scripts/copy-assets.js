const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pairs = [
  ['src/pdf/template.css', 'dist/pdf/template.css'],
  ['src/fonts', 'dist/fonts'],
  ['src/public', 'dist/public'],
];

for (const [from, to] of pairs) {
  const src = path.join(root, from);
  const dest = path.join(root, to);
  fs.cpSync(src, dest, { recursive: true });
  console.log(`copied ${from} -> ${to}`);
}
