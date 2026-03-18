import re

path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update Hero Component
# We'll replace the entire <section ref={heroRef} ... > ... </section> block.
NEW_HERO = """            {/* ═══════════════════ HERO ═══════════════════ */}
            <section ref={heroRef} className="hero-section" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative' }}>
                <div style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `url(${IMAGE_BASE}/images/bugatti_hero.png)`,
                    backgroundSize: 'cover', backgroundPosition: 'center 40%',
                    transform: `translateY(${scrollY * 0.2}px)`,
                    filter: 'brightness(0.25) saturate(0.9)',
                    willChange: 'transform',
                }} />
                
                {/* Visual Layers */}
                <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(var(--primary) 1px, transparent 0)', backgroundSize: '40px 40px', zIndex: 1 }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(2,8,20,0.4), var(--black))', zIndex: 1 }} />
                
                <div className="container-wide" style={{ position: 'relative', zIndex: 2, padding: '160px 2rem' }}>
                    <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <span style={{ 
                                color: 'var(--primary)', 
                                fontWeight: 900, 
                                letterSpacing: '4px', 
                                fontSize: '0.8rem', 
                                textTransform: 'uppercase',
                                marginBottom: '1.5rem',
                                display: 'block'
                            }}>
                                {lang === 'ar' ? 'تجربة القيادة الفاخرة' : 'The Pinnacle of Luxury Mobility'}
                            </span>
                            <h1 className="hero-title" style={{ fontWeight: 900, fontSize: 'clamp(3rem, 8vw, 6rem)', lineHeight: 0.9, marginBottom: '1.5rem' }}>
                                <span style={{ color: '#fff' }}>{db?.storeName?.split(' ')[0] || 'SAADCOCHES'}</span><br/>
                                <span style={{ color: 'var(--primary)' }}>{db?.storeName?.split(' ').slice(1).join(' ') || 'EXPERIENCE'}</span>
                            </h1>
                            <p style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: 'rgba(255,255,255,0.7)', fontWeight: 500, maxWidth: 700, margin: '0 auto 4rem', lineHeight: 1.6 }}>
                                {t('hero.title2') || 'Premium car rental services in Tanger. Unmatched quality, exceptional service.'}
                            </p>
                        </motion.div>

                        {/* Date Search - New Glass Design */}
                        <motion.div 
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4, duration: 0.8 }}
                            className="premium-glass"
                            style={{
                                maxWidth: 900, margin: '0 auto 4rem', 
                                display: 'flex', alignItems: 'stretch', flexWrap: 'wrap',
                                overflow: 'hidden', padding: '6px'
                            }}
                        >
                            <div style={{ flex: 2, display: 'flex', minWidth: 280 }}>
                                <div style={{ flex: 1, padding: '1.2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 }}>{lang === 'ar' ? 'تاريخ الاستلام' : 'Pick-up Date'}</span>
                                    <input 
                                        type="date" 
                                        value={bookingStartDate} 
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={e => setBookingStartDate(e.target.value)}
                                        style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.1rem', fontWeight: 700, outline: 'none', width: '100%', cursor: 'pointer' }}
                                    />
                                </div>
                                <div style={{ width: 1, background: 'var(--glass-border)', margin: '15px 0' }} />
                                <div style={{ flex: 1, padding: '1.2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 }}>{lang === 'ar' ? 'العمر' : 'Driver Age'}</span>
                                    <select 
                                        value={bookingAge} 
                                        onChange={e => setBookingAge(e.target.value)}
                                        style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.1rem', fontWeight: 700, outline: 'none', width: '100%', cursor: 'pointer', appearance: 'none' }}
                                    >
                                        {Array.from({ length: 62 }, (_, i) => i + 18).map(age => <option key={age} value={age} style={{background: '#111'}}>{age}</option>)}
                                    </select>
                                </div>
                            </div>
                            <button
                                onClick={() => window.location.href = '/fleet'}
                                className="magnetic-button"
                                style={{ borderRadius: '18px', padding: '0 3rem', height: 'auto', flex: 1, minWidth: 200 }}
                            >
                                {lang === 'ar' ? 'بحث الآن' : 'Search Now'}
                            </button>
                        </motion.div>

                        {/* CTA Group */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}
                        >
                            <button
                                onClick={() => { setBookingCar({ name: t('booking.generic'), price: 0 }); setBookingDays(1); setCustomerName(''); setCustomerPhone(''); }}
                                style={{
                                    background: 'var(--primary)', color: '#fff', padding: '1.2rem 3.5rem', borderRadius: '100px',
                                    border: 'none', fontWeight: 900, fontSize: '1.1rem', cursor: 'pointer',
                                    boxShadow: '0 20px 40px -10px rgba(0, 85, 255, 0.5)', transition: '0.3s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                {t('nav.bookNow')}
                            </button>
                            <button
                                onClick={() => window.location.href = '/fleet'}
                                style={{
                                    background: 'rgba(255,255,255,0.05)', color: '#fff', padding: '1.2rem 3.5rem', borderRadius: '100px',
                                    border: '1px solid var(--glass-border)', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer',
                                    backdropFilter: 'blur(10px)', transition: '0.3s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                            >
                                {lang === 'ar' ? 'استكشف الأسطول' : 'Explore Fleet'}
                            </button>
                        </motion.div>
                    </div>
                </div>

                {/* Hero Bottom Stats */}
                <div style={{ position: 'absolute', bottom: '40px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '4rem', zIndex: 3 }}>
                    {[
                        [db?.stats?.clients || '3900+', lang === 'ar' ? 'عميل' : 'Clients'],
                        [db?.stats?.vehicles || '45+', lang === 'ar' ? 'سيارة' : 'Vehicles'],
                        [db?.stats?.reservations || '9300+', lang === 'ar' ? 'حجز' : 'Bookings']
                    ].map(([v, l], i) => (
                        <motion.div 
                            key={l}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1 + i * 0.1 }}
                            style={{ textAlign: 'center' }}
                        >
                            <div style={{ fontWeight: 900, fontSize: '2rem', color: '#fff', lineHeight: 1 }}>{v}</div>
                            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 4, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
                        </motion.div>
                    ))}
                </div>
            </section>"""

# Using robust regex to find and replace the hero section
content = re.sub(r'<\s*section\s+ref=\{heroRef\}.*?<\s*/\s*section\s*>', NEW_HERO, content, flags=re.DOTALL)

# 2. Update all following sections to use .section-padding and .container-wide
# We'll replace the style-heavy padding with our CSS classes.
content = content.replace('style={{ padding: \'7rem 2rem\', background: \'#080808\', borderTop: \'1px solid rgba(255,255,255,0.03)\' }}', 'className="section-padding" style={{ background: "#050505", borderTop: "1px solid var(--glass-border)" }}')
content = content.replace('style={{ padding: \'7rem 2rem\' }}', 'className="section-padding"')
content = content.replace('style={{ maxWidth: 1200, margin: \'0 auto\' }}', 'className="container-wide"')
content = content.replace('style={{ maxWidth: 1200, margin: \'0 auto\', display: \'flex\', gap: \'4rem\', flexWrap: \'wrap\', alignItems: \'center\' }}', 'className="container-wide" style={{ display: "flex", gap: "4rem", flexWrap: "wrap", alignItems: "center" }}')

# 3. Enhance Section Titles
# Find <h2> tags and wrap with magnetic motion or better styling
content = re.sub(r'<h2 style=\{\{\s*fontWeight: 900,\s*fontSize: \'clamp\(2rem,5vw,3rem\)\'(.*?)\}\}>', r'<h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)", \1 }}>', content)

with open(path, "w", encoding="utf-8", newline='\n') as f:
    f.write(content)
print("Hero and Section spacing upgraded.")
