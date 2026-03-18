const fs = require('fs');
const path = 'c:/Users/user/rentalcar1/saadcoches2/src/NourCoches.tsx';
let c = fs.readFileSync(path, 'utf8');
const h = (hex) => Buffer.from(hex, 'hex').toString('utf8');

const STR = {
    fleet: h('d8a7d984d8a3d8b3d8b7d988d984'),
    blog: h('d8a7d984d985d8afd988d986d8a9'),
    services: h('d8a7d984d8aed8afd985d8a7d8aa'),
    reviews: h('d8a7d984d8a2d8b1d8a7d8a1'),
    contact: h('d8a7d8aad8b5d98420d8a8d986d8a7'),
    bookNow: h('d8a7d8aad8acd8b220d8a7d984d8a2d986'),
    pickup: h('d8aad8a7d8b1d98ad8ae20d8a7d984d8a7d8b3d8aad984d8a7d985'),
    age: h('d8a7d984d8b9d985d8b1'),
    search: h('d8a7d8a8d8add8ab')
};

// Replace SPECIFIC patterns
c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'DATE DÉPART' : 'START DATE'/g, `lang === 'ar' ? '${STR.pickup}' : lang === 'fr' ? 'DATE DÉPART' : 'START DATE'`);
c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'VOTRE ÂGE' : 'YOUR AGE'/g, `lang === 'ar' ? '${STR.age}' : lang === 'fr' ? 'VOTRE ÂGE' : 'YOUR AGE'`);
c = c.replace(/lang === 'ar' \? '.*?' : lang === 'fr' \? 'CHERCHER →' : 'SEARCH →'/g, `lang === 'ar' ? '${STR.search} ←' : lang === 'fr' ? 'CHERCHER →' : 'SEARCH →'`);

fs.writeFileSync(path, c, 'utf8');
console.log('Hex-Fix simple applied.');
