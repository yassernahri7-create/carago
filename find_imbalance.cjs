const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');
const lines = content.split('\n');

let stack = [];
const openRegex = /<div(?![a-zA-Z0-9.\-])/g;
const closeRegex = /<\/div>/g;

lines.forEach((line, i) => {
    let match;
    // Process matches in order on the line?
    // Let's just find all indices of both and sort them.
    let tags = [];
    while ((match = openRegex.exec(line)) !== null) {
        const tagEnd = line.indexOf('>', match.index);
        if (tagEnd > -1 && line.substring(match.index, tagEnd).includes('/>')) continue;
        tags.push({ type: 'open', index: match.index });
    }
    while ((match = closeRegex.exec(line)) !== null) {
        tags.push({ type: 'close', index: match.index });
    }
    
    tags.sort((a,b) => a.index - b.index);
    
    tags.forEach(t => {
        if (t.type === 'open') {
            stack.push(i + 1);
        } else {
            if (stack.length === 0) {
                console.log(`EXTRA CLOSE at line ${i+1}`);
            } else {
                stack.pop();
            }
        }
    });
});

console.log('Unclosed tags (line numbers):', stack);
console.log('Total unclosed:', stack.length);
