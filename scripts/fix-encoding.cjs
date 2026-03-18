const fs = require('fs');
const path = require('path');

const h = (hex) => Buffer.from(hex, 'hex').toString('utf8');

const mapping = {
    // Mangled patterns to clean ones
    'ÃƒÂ°Ã…Â¸Ã‚Â Ã‚Â·': '📸',
    'ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã‚Â²': '📲',
    'ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â': '🎁',
    'ÃƒÂ°Ã…Â¸Ã¢â‚¬Â Ã‚Â': '🔥',
    'ÃƒÂ¢Ã¢â‚¬Â Ã‚Â': '←',
    'ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â±': h('d8a7d984d8b9d985d8b1'),
    'ÃƒËœÃ‚ÂªÃƒËœÃ‚Â§ÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â®': h('d8aad8a7d8b1d98ad8ae'),
    'ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â¦': h('d8a7d984d8a7d8b3d8aad984d8a7d985'),
    'ÃƒËœÃ‚Â§ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â­ÃƒËœÃ‚Â«': h('d8a7d8a8d8add8ab'),
    'ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â³Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â±ÃƒËœÃ‚Â§ÃƒËœÃ‚Âª': h('d8a7d984d8b3d98ad8a7d8b1d8a7d8aa')
};

function walk(dir) {
    fs.readdirSync(dir).forEach(file => {
        let fullPath = path.join(dir, file);
        if (fs.lstatSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (file.endsWith('.js') || file.endsWith('.html') || file.endsWith('.css')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let changed = false;
            for (let [mangled, clean] of Object.entries(mapping)) {
                if (content.includes(mangled)) {
                    content = content.split(mangled).join(clean);
                    changed = true;
                }
            }
            if (changed) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Repaired: ${fullPath}`);
            }
        }
    });
}

walk('dist');
console.log('Post-build encoding repair completed.');
