const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');
let openBraces = 0, openParens = 0, openBrackets = 0;
let lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    for (let char of line) {
        if (char === '{') openBraces++;
        if (char === '}') openBraces--;
        if (char === '(') openParens++;
        if (char === ')') openParens--;
        if (char === '[') openBrackets++;
        if (char === ']') openBrackets--;
    }
    if (openBraces < 0 || openParens < 0 || openBrackets < 0) {
        console.log(`Mismatch at line ${i + 1}: Braces: ${openBraces}, Parens: ${openParens}, Brackets: ${openBrackets}`);
    }
}
console.log(`Final Balance: Braces: ${openBraces}, Parens: ${openParens}, Brackets: ${openBrackets}`);
