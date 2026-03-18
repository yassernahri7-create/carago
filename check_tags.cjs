const fs = require('fs');

function checkTags(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const tagRegex = /<(\/?[a-zA-Z0-9]+)(\s[^>]*?)?(\/?)>/g;
    let match;
    let stack = [];
    let lines = content.split('\n');

    const getLineCol = (index) => {
        let count = 0;
        for (let i = 0; i < lines.length; i++) {
            if (count + lines[i].length + 1 > index) {
                return { line: i + 1, col: index - count + 1 };
            }
            count += lines[i].length + 1;
        }
        return { line: lines.length, col: 0 };
    };

    while ((match = tagRegex.exec(content)) !== null) {
        const tagName = match[1];
        const isClosing = tagName.startsWith('/');
        const isSelfClosing = match[3] === '/';
        const absoluteTagName = isClosing ? tagName.substring(1) : tagName;

        if (['img', 'br', 'hr', 'input', 'meta', 'link'].includes(absoluteTagName.toLowerCase()) || isSelfClosing) {
            continue;
        }

        if (isClosing) {
            if (stack.length === 0) {
                const pos = getLineCol(match.index);
                console.log(`Extra closing tag </${absoluteTagName}> at line ${pos.line}, col ${pos.col}`);
            } else {
                const last = stack.pop();
                if (last.name !== absoluteTagName) {
                    const pos = getLineCol(match.index);
                    console.log(`Mismatched closing tag </${absoluteTagName}> at line ${pos.line}, col ${pos.col}. Expected </${last.name}> (from line ${last.pos.line})`);
                    // Try to recover by popping the stack until we find the matching tag
                    // stack.push(last); // or skip
                }
            }
        } else {
            stack.push({ name: absoluteTagName, pos: getLineCol(match.index) });
        }
    }

    while (stack.length > 0) {
        const last = stack.pop();
        console.log(`Unclosed tag <${last.name}> from line ${last.pos.line}, col ${last.pos.col}`);
    }
}

checkTags('c:/Users/user/rentalcar1/saadcoches2/src/FleetPage.tsx');
