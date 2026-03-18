const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');
const lines = content.split('\n');

let openTotal = 0;
let closeTotal = 0;
for (let i = 1400; i < 1565; i++) {
    const line = lines[i];
    const opens = (line.match(/<div(?![a-zA-Z0-9.\-])/g) || []).length;
    const closes = (line.match(/<\/div>/g) || []).length;
    const selfCloses = (line.match(/<div[^>]*\/>/g) || []).length;
    
    openTotal += (opens - selfCloses);
    closeTotal += closes;
    if (opens > 0 || closes > 0) {
        console.log(`L${i+1}: Open=${openTotal}, Close=${closeTotal} | Net=${openTotal - closeTotal} | Line: ${line.trim().substring(0, 30)}`);
    }
}
