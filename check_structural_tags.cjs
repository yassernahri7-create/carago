const fs = require('fs');

function checkStructuralTags(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    let stack = [];
    
    const tagMatch = /<(\/?[a-zA-Z][a-zA-Z0-9.\-]*?)(\s[^>]*?)?(\/?)>/g;
    let match;
    
    while ((match = tagMatch.exec(content)) !== null) {
        const tagName = match[1];
        const isClosing = tagName.startsWith('/');
        const isSelfClosing = match[3] === '/';
        const absoluteTagName = isClosing ? tagName.substring(1) : tagName;

        if (['img', 'br', 'hr', 'input', 'meta', 'link'].includes(absoluteTagName.toLowerCase()) || isSelfClosing) {
            continue;
        }

        const prefixIndex = match.index;
        if (!isClosing) {
            const prefix = content.substring(Math.max(0, prefixIndex - 20), prefixIndex);
            if (prefix.match(/[a-zA-Z0-9.]\s*$/)) continue;
        }
        if (['T', 'K', 'V', 'number', 'string', 'boolean', 'null', 'undefined', 'any', 'HTMLDivElement', 'HTMLButtonElement', 'HTMLElement', 'Element', 'Node'].includes(absoluteTagName)) {
            continue;
        }

        const line = content.substring(0, match.index).split('\n').length;

        if (isClosing) {
            if (stack.length > 0) {
                const last = stack.pop();
                if (line >= 1480 && line <= 1520) {
                    console.log(`L${line}: Pop ${last.name} with </${absoluteTagName}>`);
                }
                if (last.name !== absoluteTagName) {
                    console.log(`L${line}: MISM@TCH </${absoluteTagName}> (expected </${last.name}> from L${last.line})`);
                }
            }
        } else {
            stack.push({ name: absoluteTagName, line: line });
        }
    }
}

checkStructuralTags('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx');
