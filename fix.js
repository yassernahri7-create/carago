const fs = require('fs');
let l = fs.readFileSync('src/NourCoches.tsx', 'utf8').split('\n');

l[669] = "                    {lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'}";
l[704] = "    const WA_MSG = encodeURIComponent(lang === 'ar' ? 'مرحباً سعدكوشيس! أود حجز سيارة. ما هي المواعيد المتاحة؟' : 'Bonjour Saadcoches ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?');";
l[1768] = "                                            {lang === 'ar' ? '* العرض يتطلب إيجار لمدة 5 أيام على الأقل' : '* La promotion nécessite un minimum de 5 jours'}";
l[1792] = "                                                            {lang === 'ar' ? 'الإرجاع' : lang === 'fr' ? 'Retour' : 'Return'}";

fs.writeFileSync('src/NourCoches.tsx', l.join('\n'));
console.log('Fixed NourCoches.tsx');
