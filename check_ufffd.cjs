const fs = require('fs');
let l = fs.readFileSync('src/NourCoches.tsx', 'utf8').split('\n');
l.forEach((line, i) => {
    if (line.includes('\ufffd')) {
        console.log(`Line ${i+1}: ${line.trim()}`);
    }
});
