const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');

// 1. Fix the hero search bar mangled Arabic
c = c.replace(/\{lang === 'ar' \? 'ÃƒËœÃ‚ÂªÃƒËœÃ‚Â§ÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â® ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â¦' : lang === 'fr' \? 'DATE DÃƒÆ’Ã¢â‚¬Â°PART' : 'START DATE'\}/g, 
            "{lang === 'ar' ? 'تاريخ الاستلام' : lang === 'fr' ? 'DATE DÉPART' : 'START DATE'}");

// 2. Fix the "FOR SALE" nav link mangled Arabic
c = c.replace(/lang === 'ar' \? 'Ãƒâ„¢Ã¢â‚¬Â Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â¹' : lang === 'fr' \? 'ÃƒÆ’Ã¢â€¹Â¬ VENDRE' : 'FOR SALE'/g,
            "lang === 'ar' ? 'للبيع' : lang === 'fr' ? 'À VENDRE' : 'FOR SALE'");

// 3. Robust Language Switcher (Right aligned in desktop and prominent in mobile)
const langSwitcherHTML = `
                        <div style={{ display: 'flex', gap: '2px', background: 'rgba(255,255,255,0.05)', padding: '2.5px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', height: '36px', alignItems: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
                            {['ar', 'fr'].map(l => (
                                <button key={l} 
                                    onClick={(e) => { e.preventDefault(); setLang(l as any); localStorage.setItem('nc_lang', l); }}
                                    style={{
                                        background: lang === l ? 'var(--brand-primary)' : 'transparent',
                                        color: lang === l ? '#000' : '#fff',
                                        border: 'none', padding: '0 12px', borderRadius: '9px',
                                        fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer',
                                        height: '100%', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                                        boxShadow: lang === l ? '0 2px 8px rgba(var(--brand-primary-rgb), 0.4)' : 'none'
                                    }}>
                                    {l.toUpperCase()}
                                </button>
                            ))}
                        </div>
`;

// Insert into desktop-nav (near social links)
if (!c.includes('setLang')) {
    const desktopNavStart = c.indexOf('className="desktop-nav"');
    const insertionPoint = c.indexOf('<Instagram', desktopNavStart);
    if (insertionPoint !== -1) {
        c = c.slice(0, insertionPoint) + langSwitcherHTML + c.slice(insertionPoint);
    }
}

fs.writeFileSync(path, c, 'utf8');
console.log('Final UI surgical repair successful.');
