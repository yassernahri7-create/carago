const fs = require('fs');
const filePath = 'c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix 1: Remove extra div at L1299 (in db.carsForSale map)
// We look for the specs section end.
const pattern1 = /<div style=\{\{ display: 'flex', gap: '8px', fontSize: '0\.72rem', color: 'rgba\(255,255,255,0\.35\)', marginBottom: '8px' \}\}>[\s\S]*?<\/div>\s*<\/div>/;
if (pattern1.test(content)) {
    console.log('Found pattern for Fix 1');
    content = content.replace(pattern1, (match) => {
        // Remove the LAST </div> from this match.
        return match.substring(0, match.lastIndexOf('</div>'));
    });
} else {
    console.log('FAILED to find content for Fix 1');
}

// Fix 2: Add missing div for Promo Modal overlay
const pattern2 = /className="modal-content promo-modal-content"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*(\)\s*})/;
if (pattern2.test(content)) {
    console.log('Found pattern for Fix 2');
    content = content.replace(pattern2, (match, suffix) => {
        // Add one more </div> before the final parenthesis.
        return match.replace(suffix, '</div>\n                ' + suffix);
    });
} else {
    console.log('FAILED to find content for Fix 2');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Done!');
