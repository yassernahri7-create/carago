const fs = require('fs');
const content = fs.readFileSync('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx', 'utf8');
const lines = content.split('\n');

let level = 0;
for (let i = 714; i < lines.length; i++) {
    const line = lines[i];
    const opens = (line.match(/<div(?![a-zA-Z0-9.\-])/g) || []).length;
    const closes = (line.match(/<\/div>/g) || []).length;
    const selfCloses = (line.match(/<div[^>]*\/>/g) || []).length;
    
    level += (opens - selfCloses - closes);
    if (i + 1 >= 1220 && i + 1 <= 1240) {
        console.log(`L${i+1}: Level=${level} | Line: ${line.trim().substring(0, 30)}`);
    }
}
