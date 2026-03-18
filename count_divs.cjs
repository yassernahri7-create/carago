const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');

let level = 0;
const tagRegex = /<(\/?)div([\s\S]*?)(>)/g;
let match;
while ((match = tagRegex.exec(content)) !== null) {
    const isClosing = match[1] === '/';
    const tagContent = match[2];
    const isSelfClosing = tagContent.trim().endsWith('/');
    const line = content.substring(0, match.index).split('\n').length;
    
    if (isClosing) {
        level--;
        console.log(`L${line}: </div> (Level ${level})`);
        if (level < 0) {
            console.log(`  ^^ EXTRA CLOSE!`);
            level = 0; // reset to continue
        }
    } else if (isSelfClosing) {
        // console.log(`L${line}: <div ... /> (self-closing)`);
    } else {
        console.log(`L${line}: <div> (Level ${level})`);
        level++;
    }
}

console.log('Final Level:', level);
