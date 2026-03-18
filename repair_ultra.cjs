const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');

// Fix mangled sequences found by subagent
const mapping = {
    'Ã°Å¸â€œÂ²': '📲',
    'Ã°Å¸Å½Â ': '🎁',
    'Ã°Å¸â€ Å¥': '🔥',
    'Ã°Å¸â€™Â¬': '💬',
    'Ã¢â‚¬Å“': '،',
    'Ã°Å¸Â Â·': '📸',
    'Ã°Å¸Å¡â‚¬': '🚀',
    'Ã°Å¸â€™Â°': '💰',
    'Ã°Å¸Â¤Â ': '🤝',
    'Ã°Å¸â€œÂ ': '📌',
    'Ã°Å¸Â Å¡': '🏠',
    'Ã°Å¸â€™Âµ': '💵'
};

for (const [mangled, clean] of Object.entries(mapping)) {
    c = c.split(mangled).join(clean);
}

// Ensure language switcher is in the correct place
if (!c.includes('setLang(\'ar\')') && !c.includes('setLang(l)')) {
    const navSearch = "alignItems: 'center', gap: '0.8rem'";
    const switcher = `alignItems: 'center', gap: '0.8rem' }}>
                    <div style={{ display: 'flex', gap: '2px', background: 'rgba(255,255,255,0.05)', padding: '2px', borderRadius: '10px', height: '32px' }}>
                        {['ar', 'fr'].map(l => (
                            <button
                                key={l}
                                onClick={() => { setLang(l as any); localStorage.setItem('nc_lang', l); }}
                                style={{
                                    background: lang === l ? 'var(--brand-primary)' : 'transparent',
                                    color: lang === l ? '#000' : '#fff',
                                    border: 'none', padding: '0 10px', borderRadius: '8px',
                                    fontSize: '0.7rem', fontWeight: 900, cursor: 'pointer',
                                    transition: 'all 0.3s'
                                }}
                            >
                                {l.toUpperCase()}
                            </button>
                        ))}
                    </div>`;
    c = c.replace(navSearch, switcher);
}

// Fix SPEC_MAP one last time just in case
const SPEC_MAP_FIX = `const SPEC_MAP: any = {
        "الناقل": { ar: "الناقل", fr: "Boîte", en: "Gearbox" },
        "المحرك": { ar: "المحرك", fr: "Moteur", en: "Engine" },
        "الأمان": { ar: "الأمان", fr: "Sécurité", en: "Safety" },
        "أوتو/يدوي": { ar: "أوتو/يدوي", fr: "Manuelle/Auto", en: "Manual/Auto" },
        "أوتوماتيك": { ar: "أوتوماتيك", fr: "Automatique", en: "Automatic" },
        "يدوي": { ar: "يدوي", fr: "Manuelle", en: "Manual" },
        "ديزل": { ar: "ديزل", fr: "Diesel", en: "Diesel" },
        "بنزين": { ar: "بنزين", fr: "Essence", en: "Petrol" },
        "ديزل / بنزين": { ar: "ديزل / بنزين", fr: "Diesel / Essence", en: "Diesel / Petrol" },
        "both_fuel": { ar: "ديزل / بنزين", fr: "Diesel / Essence", en: "Diesel / Petrol" },
        "ABS/ESP": { ar: "ABS/ESP", fr: "ABS/ESP", en: "ABS/ESP" },
        "كامل الخصائص": { ar: "كامل الخصائص", fr: "Toutes Options", en: "Full Specs" },
        "VIP": { ar: "VIP", fr: "VIP", en: "VIP" }
    };`;
const specStart = c.indexOf('const SPEC_MAP: any = {');
const specEnd = c.indexOf('};', specStart);
if (specStart !== -1 && specEnd !== -1) {
    c = c.slice(0, specStart) + SPEC_MAP_FIX + c.slice(specEnd + 2);
}

// Ensure UTF-8 meta in case it was somehow removed or changed
c = c.replace(/lang === 'ar' \? '.*?' : 'OFFRES EXCLUSIVES'/g, "lang === 'ar' ? 'عروض حصرية 🔥' : 'OFFRES EXCLUSIVES'");

fs.writeFileSync(path, c, 'utf8');
console.log('NourCoches.tsx UI and Lang repaired successfully.');
