const fs = require('fs');
let l = fs.readFileSync('src/NourCoches.tsx', 'utf8').split('\n');

l[1030] = "                {lang === 'ar' ? 'عروض خاصة' : lang === 'fr' ? 'OFFRES PROMO' : 'PROMO DEALS'}";
l[1295] = "                <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {lang === 'ar' ? 'آراء العملاء' : 'Testimonials'} —</div>";
l[1296] = "                <h2 className=\"hero-title\" style={{ fontWeight: 900, fontSize: \"clamp(2.5rem, 5vw, 4rem)\",   }}>{lang === 'ar' ? 'ماذا يقولون عنا؟' : 'What our clients say'}</h2>";
l[1406] = "                    {lang === 'ar' ? 'أحدث' : 'Derniers'} <span style={{ color: '#0055FF' }}>{lang === 'ar' ? 'المقالات' : 'Articles'}</span>";
l[1412] = "                        {lang === 'ar' ? 'عرض المقالات كاملة' : 'Voir tout le blog'} →";
l[1464] = "                            {[[IG, lang === 'ar' ? '📸 انستغرام' : '📸 Instagram'], [FB, lang === 'ar' ? '📘 فيسبوك' : '📘 Facebook'], [WA(), lang === 'ar' ? '📲 واتساب' : '📲 WhatsApp']]";
l[1474] = "                    <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>© 2026 {lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'} · {t('footer.rights')} · {lang === 'ar' ? 'طنجة، المغرب' : 'Tangier, Morocco'}</div>";
l[1670] = "                        {(!car.count || car.count <= 0) ? (lang === 'ar' ? '🚫 غير متوفر' : lang === 'fr' ? '🚫 Indisponible' : '🚫 Unavailable') : t('fleet.book')}";
l[1759] = "                                            <div style={{ flex: 1, textAlign: 'center', fontSize: '1.15rem', fontWeight: 900, color: '#0055FF', direction: 'rtl' }}>{Math.max(db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name)) ? 5 : 1, bookingDays)} {lang === 'ar' ? 'أيام' : 'jours'}</div>";

fs.writeFileSync('src/NourCoches.tsx', l.join('\n'));
console.log('Fixed NourCoches.tsx pass 2');
