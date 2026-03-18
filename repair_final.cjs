const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
try {
    let content = fs.readFileSync(path, 'utf8');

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

    // Replace SPEC_MAP block
    const specStart = content.indexOf('const SPEC_MAP: any = {');
    const specEnd = content.indexOf('};', specStart);
    if (specStart !== -1 && specEnd !== -1) {
        content = content.slice(0, specStart) + SPEC_MAP_FIX + content.slice(specEnd + 2);
    } else {
        console.error('SPEC_MAP markers not found');
    }

    // Fix mangled emojis and symbols
    content = content.replace(/ÃƒÂ°Ã…Â¸Ã…Â½Ã‚Â /g, '🎁');
    content = content.replace(/ÃƒËœÃ…â€™/g, '،');
    content = content.replace(/ÃƒÂ¢Ã¢â‚¬Â Ã‚Â /g, '←');
    content = content.replace(/ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢/g, '→');
    content = content.replace(/ÃƒÂ°Ã…Â¸Ã¢â‚¬Å“Ã‚Â·/g, '📸');
    content = content.replace(/ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¢/g, '✕');
    content = content.replace(/ÃƒÂ°Ã…Â¸Ã…Â¡Ã¢â‚¬â€/g, '🚗');

    fs.writeFileSync(path, content, 'utf8');
    console.log('NourCoches.tsx repaired successfully.');
} catch (err) {
    console.error('Error in repair_final.js:', err.message);
    process.exit(1);
}
