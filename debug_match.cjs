const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');

const tagMatch = /<(\/?[a-zA-Z][a-zA-Z0-9.\-]*?)(\s[^>]*?)?(\/?)>/g;
let match;
while ((match = tagMatch.exec(content)) !== null) {
    const line = content.substring(0, match.index).split('\n').length;
    if (line >= 1490 && line <= 1510) {
        console.log(`L${line}: Match: "${match[0]}" | TagName: "${match[1]}" | SelfClose: ${match[3]==='/'}`);
    }
}
