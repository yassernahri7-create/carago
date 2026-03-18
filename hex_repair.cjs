const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');

const h = (hex) => Buffer.from(hex, 'hex').toString('utf8');

// Define clean strings via hex to avoid any environmental mangling
const STR = {
    fleet: h('d8a7d984d8a3d8b3d8b7d988d984'),
    blog: h('d8a7d984d985d8afd988d986d8a9'),
    services: h('d8a7d984d8aed8afd985d8a7d8aa'),
    reviews: h('d8a7d984d8a2d8b1d8a7d8a1'),
    contact: h('d8a7d8aad8b5d98420d8a8d986d8a7'),
    bookNow: h('d8a7d8aad8acd8b220d8a7d984d8a2d986'),
    promo: h('d8b9d8b1d988d8b620d8add8b5d8b1d98ad8a9'),
    pickup: h('d8aad8a7d8b1d98ad8ae20d8a7d984d8a7d8b3d8aad984d8a7d985'),
    age: h('d8a7d984d8b9d985d8b1'),
    search: h('d8a7d8a8d8add8ab'),
    forSale: h('d984d984d8a8d98ad8b9'),
    car: h('d8a7d984d8b3d98ad8a7d8b1d8a7d8aa')
};

// 1. Fix TRANSLATIONS object (specifically the nav part and others)
// We'll replace the nav block to be sure
c = c.replace(/nav: \{ fleet: '.*?', blog: '.*?', services: '.*?', reviews: '.*?', contact: '.*?', bookNow: '.*?' \}/, 
              `nav: { fleet: '${STR.fleet}', blog: '${STR.blog}', services: '${STR.services}', reviews: '${STR.reviews}', contact: '${STR.contact}', bookNow: '📲 ${STR.bookNow}' }`);

// 2. Fix the Hero section labels specifically
c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'DATE DÉPART' : 'START DATE'/g, 
              `lang === 'ar' ? '${STR.pickup}' : lang === 'fr' ? 'DATE DÉPART' : 'START DATE'`);

c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'VOTRE ÂGE' : 'YOUR AGE'/g,
              `lang === 'ar' ? '${STR.age}' : lang === 'fr' ? 'VOTRE ÂGE' : 'YOUR AGE'`);

c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'CHERCHER →' : 'SEARCH →'/g,
              `lang === 'ar' ? '${STR.search} ←' : lang === 'fr' ? 'CHERCHER →' : 'SEARCH →'`);

c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'À VENDRE' : 'FOR SALE'/g,
              `lang === 'ar' ? '${STR.forSale}' : lang === 'fr' ? 'À VENDRE' : 'FOR SALE'`);

// 3. Fix the "View cars for sale" text
c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'VOIR LES VOITURES À VENDRE' : 'VIEW CARS FOR SALE'/g,
              `lang === 'ar' ? 'تصفح السيارات المعروضة للبيع' : lang === 'fr' ? 'VOIR LES VOITURES À VENDRE' : 'VIEW CARS FOR SALE'`);

// 4. Fix Navbar structure and Switcher once and for all
const finalSwitcher = `
                        <div style={{ display: 'flex', gap: '3px', background: 'rgba(255,255,255,0.08)', padding: '3px', borderRadius: '10px', marginRight: '15px', height: '36px', alignItems: 'center' }}>
                            {['ar', 'fr'].map(l => (
                                <button key={l} onClick={(e) => { e.preventDefault(); setLang(l as any); localStorage.setItem('nc_lang', l); }}
                                    style={{
                                        background: lang === l ? 'var(--brand-primary)' : 'transparent',
                                        color: lang === l ? '#000' : '#fff',
                                        border: 'none', padding: '0 12px', borderRadius: '7px', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer', height: '100%', transition: 'all 0.2s'
                                    }}>
                                    {l.toUpperCase()}
                                </button>
                            ))}
                        </div>
`;

// Find where the desktop-nav social icons are
if (!c.includes('setLang(l as any)')) {
    const navMarker = '<div className="desktop-nav"';
    const splitAt = c.indexOf('<div style={{ display: \'flex\', gap: \'1rem\', alignItems: \'center\' }}>', c.indexOf(navMarker));
    if (splitAt !== -1) {
        c = c.slice(0, splitAt) + finalSwitcher + c.slice(splitAt);
    }
}

// 5. Atomic check for mangled characters Ã and replace them with something safe or remove them
// This is a "sweep" for any lingering corruption
const lingerMap = {
    'ÃƒÂ°Ã…Â¸Ã‚Â Ã‚Â·': '📸',
    'Ãƒâ„¢Ã…Â ': ' '
};
for (const [m, r] of Object.entries(lingerMap)) {
    c = c.split(m).join(r);
}

fs.writeFileSync(path, c, 'utf8');
console.log('Hex-Repair completed successfully.');
