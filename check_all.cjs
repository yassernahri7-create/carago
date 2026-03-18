const fs = require('fs');
let found = 0;
let out = '';
const stack = ['src'];
while(stack.length > 0) {
  const dir = stack.pop();
  fs.readdirSync(dir, {withFileTypes: true}).forEach(dirent => {
    if (dirent.isDirectory()) stack.push(dir + '/' + dirent.name);
    else if (dirent.name.endsWith('.tsx') || dirent.name.endsWith('.ts') || dirent.name.endsWith('.js')) {
      const p = dir + '/' + dirent.name;
      let lines = fs.readFileSync(p, 'utf8').split('\n');
      lines.forEach((l, i) => {
        if (l.includes('\ufffd')) {
           out += (`${p}:${i+1} : ${l.trim()}\n`);
           found++;
        }
      });
    }
  });
}
out += ('Total found: ' + found);
fs.writeFileSync('bad_lines.utf8.txt', out, 'utf8');
