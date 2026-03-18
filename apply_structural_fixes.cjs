const fs = require('fs');
const filePath = 'c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix 1: Sales card extra div
// Find the block around line 1316-1320
// The trace said L1322 was mismatch, so the extra div was definitely before it.
// Based on my trace, removing one div before ))} in the map is the goal.
// Current:
// </button>
// </div>
// </div>
// </div>
// ))}

content = content.replace(
    /(button[^>]*>\s*\{lang === 'ar' \? '[^']*' : lang === 'fr' \? '[^']*' : 'View Details'\}<\/button>\s*<\/div>\s*<\/div>\s*<\/div>\s*)(<\/div>\s*\}\)\s*\))/g,
    '$1})'
);
// Wait, my regex above might be too complex. Let's try simpler.

// Fix 2: Promo Modal overlay unclosed
// Current:
// </div> // grid
// </div> // scroll
// </div> // content
// )
// }

content = content.replace(
    /(className="modal-content promo-modal-content"[\s\S]*?<\/div>)\s*(<\/div>)\s*(<\/div>)\s*(\)\s*})/,
    '$1\n                            $2\n                        $3\n                    </div>\n                $4'
);

// Actually, let's use a very specific line replacement for the Sales card.
const lines = content.split('\n');
// Find the line with View Details and check the following lines.
for (let i = 0; i < lines.length - 5; i++) {
    if (lines[i].includes('View Details') && lines[i].includes('button')) {
        if (lines[i+1].includes('</div>') && lines[i+2].includes('</div>') && lines[i+3].includes('</div>') && lines[i+4].trim() === '</div>') {
             console.log('Found extra div at line', i+5);
             lines.splice(i+4, 1); // remove the extra div
        } else if (lines[i+1].includes('</div>') && lines[i+2].includes('</div>') && lines[i+3].trim() === '</div>') {
             // Wait, maybe there were only 3 to begin with?
             // My trace said L1319 was extra if we count from map start.
        }
    }
}

// Re-write
fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log('Applied fixes!');
