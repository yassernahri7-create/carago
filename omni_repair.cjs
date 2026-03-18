const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');

const mapping = {
    "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â±": "العمر",
    "ÃƒËœÃ‚Â§ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â­ÃƒËœÃ‚Â«": "ابحث",
    "ÃƒËœÃ‚ÂªÃƒËœÃ‚ÂµÃƒâ„¢Ã‚Â ÃƒËœÃ‚Â­": "تصفح",
    "Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â¹": "للبيع",
    "ÃƒËœÃ‚ÂªÃƒËœÃ‚Â§ÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â®": "تاريخ",
    "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â¦": "الاستلام",
    "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â³Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â±ÃƒËœÃ‚Â§ÃƒËœÃ‚Âª": "السيارات",
    "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â±Ãƒâ„¢Ã‹â€ ÃƒËœÃ‚Â¶ÃƒËœÃ‚Â©": "المعروضة",
    "ÃƒÆ’Ã¢â‚¬Å¡GE": "ÂGE",
    "ÃƒÆ’Ã¢â€šÂ¬": "À",
    "ÃƒÆ’Ã¢â‚¬Â°": "É",
    "ÃƒÂ°Ã…Â¸Ã‚Â Ã‚Â·": "📸",
    "ÃƒÂ¢Ã¢â‚¬Â Ã‚Â": "←",
    "ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â": "🎁",
    "ÃƒÂ°Ã…Â¸Ã¢â‚¬Â Ã‚Â": "🔥",
    "ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã‚Â²": "📲",
    "ÃƒÂ°Ã…Â¸Ã¢â‚¬â„¢Ã‚Â¬": "💬",
    "ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ": "،"
};

for (const [mangled, clean] of Object.entries(mapping)) {
    c = c.split(mangled).join(clean);
}

// Ensure language switcher is in the navbar correctly
// We'll search for the Instagram link and insert BEFORE it if not already present
const switcherCode = `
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

if (!c.includes('setLang(l as any)')) {
    const navInsertionMarker = '<div style={{ display: \'flex\', gap: \'1rem\', alignItems: \'center\' }}>';
    c = c.replace(navInsertionMarker, switcherCode + navInsertionMarker);
}

fs.writeFileSync(path, c, 'utf8');
console.log('Omni-Repair completed successfully.');
