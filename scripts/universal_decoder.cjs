const fs = require('fs');
const path = require('path');

function decodeLayer(str) {
    try {
        return Buffer.from(str, 'binary').toString('utf8');
    } catch (e) {
        return str;
    }
}

function fullDecode(str) {
    let current = str;
    let prev = '';
    while (current !== prev && current.includes('Ã')) {
        prev = current;
        current = decodeLayer(current);
    }
    return current;
}

function walk(dir) {
    fs.readdirSync(dir).forEach(file => {
        let fullPath = path.join(dir, file);
        if (fs.lstatSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (file.endsWith('.js') || file.endsWith('.html') || file.endsWith('.css')) {
            let content = fs.readFileSync(fullPath, 'binary'); // Read as binary to preserve bytes
            let changed = false;
            
            // Regex to find sequences of UTF-8 characters that look like mangled ones
            // We search for C3 (Ã) followed by other high-bit bytes
            // This is a bit broad, so we'll be careful
            if (content.includes('\xC3')) {
                // Try to find the whole mangled block
                // A mangled block usually consists of C3, C2, etc.
                const regex = /[\xC2-\xF4][\x80-\xBF]+/g;
                let newContent = content.replace(regex, (m) => {
                    let d = fullDecode(m);
                    if (d !== m) changed = true;
                    return d;
                });
                
                if (changed) {
                    fs.writeFileSync(fullPath, newContent, 'binary');
                    console.log(`Universally Decoded: ${fullPath}`);
                }
            }
        }
    });
}

walk('dist');
console.log('Universal Decoding pass completed.');
