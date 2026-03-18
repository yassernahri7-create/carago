const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');
let lines = c.split('\n');

// 1. Fix line 1144 (Hero Date Search)
for(let i=0; i<lines.length; i++) {
    if (lines[i].includes('DATE DÃƒÆ’Ã¢â‚¬Â°PART')) {
        lines[i] = lines[i].replace(/'ÃƒËœ.*? : 'START DATE'/, "'تاريخ الاستلام' : lang === 'fr' ? 'DATE DÉPART' : 'START DATE'");
    }
}

// 2. Fix line 757 (Promo Banner)
for(let i=0; i<lines.length; i++) {
    if (lines[i].includes('promo.banner') && lines[i].includes('replace')) {
        lines[i] = lines[i].replace(/`ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â  /, "`🎁 ");
    }
}

// 3. Fix line 825 (For Sale)
for(let i=0; i<lines.length; i++) {
    if (lines[i].includes('carsForSale') && lines[i].includes('VENDRE')) {
        lines[i] = lines[i].replace(/'Ãƒâ„¢.*? : 'FOR SALE'/, "'للبيع' : lang === 'fr' ? 'À VENDRE' : 'FOR SALE'");
    }
}

// 4. Fix line 762 (Arrow)
for(let i=0; i<lines.length; i++) {
    if (lines[i].includes("ÃƒÂ¢Ã¢â‚¬Â Ã‚Â")) {
        lines[i] = lines[i].replace("ÃƒÂ¢Ã¢â‚¬Â Ã‚Â", "←");
    }
}

// 5. Add Language Switcher to navbar
if (!c.includes('setLang(')) {
    for(let i=0; i<lines.length; i++) {
        if (lines[i].includes('className="desktop-nav"')) {
            // Find the next available gap for insertion
            let j = i;
            while (j < lines.length && !lines[j].includes('Instagram')) j++;
            if (j < lines.length) {
                lines[j] = `
                        <div style={{ display: 'flex', gap: '3px', background: 'rgba(255,255,255,0.08)', padding: '3px', borderRadius: '10px', marginRight: '10px', height: '36px', alignItems: 'center' }}>
                            {['ar', 'fr'].map(l => (
                                <button key={l} onClick={(e) => { e.preventDefault(); setLang(l as any); localStorage.setItem('nc_lang', l); }}
                                    style={{
                                        background: lang === l ? 'var(--brand-primary)' : 'transparent',
                                        color: lang === l ? '#000' : '#fff',
                                        border: 'none', padding: '0 10px', borderRadius: '7px', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer', height: '100%', transition: 'all 0.2s'
                                    }}>
                                    {l.toUpperCase()}
                                </button>
                            ))}
                        </div>
                ` + lines[j];
            }
            break;
        }
    }
}

// 6. Fix URL Lang Detection
const oldInit = "const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {";
const newInit = `const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const urlLang = urlParams.get('lang');
            if (urlLang && ['ar', 'fr', 'en'].includes(urlLang)) {
                 localStorage.setItem('nc_lang', urlLang);
                 return urlLang as any;
            }
        }
`;
c = lines.join('\n').replace(oldInit, newInit);

fs.writeFileSync(path, c, 'utf8');
console.log('Final surgical repair completed successfully.');
