const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';

try {
    let content = fs.readFileSync(path, 'utf8');

    // 1. Fix the mangled Arabic in the banner
    content = content.replace(/lang === 'ar' \? 'ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â±Ãƒâ„¢Ã‹â€ ÃƒËœÃ‚Â¶ ÃƒËœÃ‚Â­ÃƒËœÃ‚ÂµÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â©' : 'OFFRES EXCLUSIVES'/g, 
                             "lang === 'ar' ? 'عروض حصرية 🆕' : 'OFFRES EXCLUSIVES'");

    // 2. Fix the lang state to detect from URL
    const langInitOld = "const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {";
    const langInitNew = `const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get('lang');
        if (urlLang && (urlLang === 'ar' || urlLang === 'fr' || urlLang === 'en')) {
            localStorage.setItem('nc_lang', urlLang);
            return urlLang as any;
        }
`;
    content = content.replace(langInitOld, langInitNew);

    // 3. Add language switcher to the navbar (next to WhatsApp)
    // Find the right place in the nav (near the WhatsApp button)
    const navEnd = '<div style={{ display: \'flex\', alignItems: \'center\', gap: \'0.8rem\' }}>';
    const langSwitcher = `<div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '10px', marginRight: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            {['AR', 'FR'].map(l => (
                                <button
                                    key={l}
                                    onClick={() => {
                                        const nl = l.toLowerCase() as any;
                                        setLang(nl);
                                        localStorage.setItem('nc_lang', nl);
                                        // Update URL without reload
                                        const url = new URL(window.location.href);
                                        url.searchParams.set('lang', nl);
                                        window.history.pushState({}, '', url);
                                    }}
                                    style={{
                                        background: lang === l.toLowerCase() ? 'var(--brand-primary)' : 'transparent',
                                        color: lang === l.toLowerCase() ? '#000' : '#fff',
                                        border: 'none',
                                        padding: '4px 8px',
                                        borderRadius: '7px',
                                        fontSize: '0.7rem',
                                        fontWeight: 900,
                                        cursor: 'pointer',
                                        transition: 'all 0.3s'
                                    }}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>`;
    
    // We'll search for the div that contains the mobile toggle and social links
    // and insert it before the first child of the desktop flex container
    content = content.replace(navEnd, navEnd + langSwitcher);

    fs.writeFileSync(path, content, 'utf8');
    console.log('NourCoches.tsx UI and Lang repaired successfully.');
} catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
}
