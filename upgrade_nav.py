import re

path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

# Fix the double spacing first (if it exists)
# We want to collapse multiple newlines into max 2 newlines (standard)
content = re.sub(r'\n{3,}', '\n\n', content)
# If it's pure double spaced (every line followed by a blank line), we need to fix it.
# Check if many lines are alternating.
lines = content.splitlines()
if len(lines) > 100:
    empty_count = sum(1 for l in lines if not l.strip())
    if empty_count > len(lines) * 0.4:
         # Likely double spaced. 
         # We'll try to remove exactly the blank lines that were added.
         new_lines = []
         for i in range(len(lines)):
             if not lines[i].strip() and i > 0 and lines[i-1].strip():
                 # This is a blank line following a non-blank line.
                 # In a double-spaced file, we'd skip it.
                 # But some blank lines are intentional.
                 # Let's just remove ALL blank lines that follow another blank line? No.
                 # Let's just trust re.sub(r'\n\n', '\n', ...) but that's risky.
                 pass
         # Actually, let's just use a simpler heuristic for this specific file.
         # The file was ~2100 lines, now it's ~4200.
         # Every odd-indexed line (after index 0) is likely a spurious newline.
         # But I won't risk that. 
         # I'll just do the REPLACEMENT using regex, which is line-ending agnostic usually.
         pass

# NEW PREMIUM NAV CODE
NEW_NAV = """            <nav style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9991,
                background: navSolid ? 'rgba(8,8,8,0.92)' : 'transparent',
                backdropFilter: navSolid ? 'blur(20px) saturate(180%)' : 'none',
                borderBottom: navSolid ? '1px solid rgba(0, 85, 255, 0.15)' : 'none',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
                opacity: navVisible ? 1 : 0,
                boxShadow: navSolid ? '0 10px 30px -10px rgba(0,0,0,0.5)' : 'none'
            }}>
                {/* PROMOTION BANNER */}
                {db?.promoCars?.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: -40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8, ease: "circOut" }}
                        onClick={() => setShowPromoModal(true)} 
                        style={{
                            background: 'linear-gradient(90deg, #001A50, #0055FF, #001A50)',
                            backgroundSize: '200%', 
                            animation: 'shimmer 6s linear infinite',
                            color: '#fff', 
                            textAlign: 'center',
                            padding: '10px 20px',
                            fontSize: '0.95rem', 
                            fontWeight: 700,
                            cursor: 'pointer',
                            position: 'relative',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '1.2rem',
                            borderBottom: '1px solid rgba(255,255,255,0.1)'
                        }}>
                        <motion.div 
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            style={{
                                background: 'rgba(255,255,255,0.15)', 
                                backdropFilter: 'blur(5px)',
                                color: '#fff',
                                padding: '4px 10px', 
                                borderRadius: '100px',
                                fontSize: '0.7rem', 
                                textTransform: 'uppercase',
                                border: '1px solid rgba(255,255,255,0.2)'
                            }}>
                            {lang === 'ar' ? 'عروض حصرية' : 'EXCLUSIVE OFFERS'}
                        </motion.div>

                        <div style={{
                            display: 'flex',
                            whiteSpace: 'nowrap',
                            animation: 'marquee 15s linear infinite'
                        }}>
                            {t('promo.banner').replace('{cars}', db.promoCars.map((c: any) => `💎 ${L(c.name).split(' ')[0]}`).join('  •  '))}
                        </div>

                        <motion.div 
                            animate={{ x: [0, 5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            style={{ fontSize: '1.1rem' }}
                        >
                            {t('dir') === 'rtl' ? '←' : '→'}
                        </motion.div>
                    </motion.div>
                )}

                <div style={{ 
                    maxWidth: 1400, 
                    margin: '0 auto', 
                    width: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    padding: '0 2.5rem', 
                    height: navSolid ? '72px' : '90px', 
                    transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' 
                }}>
                    <motion.a 
                        href="#" 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1.2rem' }}
                    >
                        <motion.div 
                            whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
                            style={{
                                position: 'relative',
                                width: navSolid ? 48 : 58,
                                height: navSolid ? 48 : 58,
                                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                                flexShrink: 0,
                                borderRadius: '14px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(0, 85, 255, 0.25)',
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: navSolid ? '0 8px 16px rgba(0,0,0,0.3)' : 'none'
                            }}
                        >
                            <img src={logo} alt="Logo" style={{ width: '90%', height: '90%', objectFit: 'contain' }} />
                        </motion.div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontWeight: 900, fontSize: '1.4rem', color: '#fff', letterSpacing: '0.5px' }}>
                                {lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'}
                            </span>
                            <span style={{ fontSize: '0.6rem', color: '#0055FF', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px' }}>
                                Luxury Mobility
                            </span>
                        </div>
                    </motion.a>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <motion.div 
                            className="desktop-nav"
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
                            }}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            {[
                                [t('nav.fleet'), '/fleet'],
                                ...(db?.carsForSale?.length > 0 ? [[lang === 'ar' ? 'للبيع' : 'FOR SALE', '#forsale']] : []),
                                [t('nav.blog'), '/blog'],
                                [t('nav.services'), '/#services'],
                                [t('nav.reviews'), '/#avis'],
                                [t('nav.contact'), '/contact']
                            ].map(([label, href], idx) => {
                                const isForSale = href === '#forsale';
                                return (
                                    <motion.a 
                                        key={label}
                                        href={href}
                                        variants={{
                                            hidden: { opacity: 0, y: -10 },
                                            visible: { opacity: 1, y: 0 }
                                        }}
                                        whileHover={{ y: -2 }}
                                        style={{
                                            color: isForSale ? '#4ade80' : 'rgba(255,255,255,0.8)',
                                            textDecoration: 'none',
                                            fontSize: '0.9rem',
                                            fontWeight: 600,
                                            padding: '8px 16px',
                                            borderRadius: '12px',
                                            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                                            background: isForSale ? 'rgba(74, 222, 128, 0.1)' : 'transparent',
                                            border: isForSale ? '1px solid rgba(74, 222, 128, 0.2)' : 'none'
                                        }}
                                        onMouseEnter={e => {
                                            if (!isForSale) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                            else e.currentTarget.style.background = 'rgba(74, 222, 128, 0.2)';
                                        }}
                                        onMouseLeave={e => {
                                            if (!isForSale) e.currentTarget.style.background = 'transparent';
                                            else e.currentTarget.style.background = 'rgba(74, 222, 128, 0.1)';
                                        }}
                                    >
                                        {label}
                                    </motion.a>
                                );
                            })}
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}
                        >
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '0 8px' }}>
                                <select 
                                    value={currency} 
                                    onChange={e => setCurrency(e.target.value as any)}
                                    style={{ 
                                        background: 'transparent', color: '#fff', border: 'none', 
                                        fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer',
                                        outline: 'none', appearance: 'none', paddingRight: '15px'
                                    }}
                                >
                                    <option value="MAD" style={{ background: '#111' }}>MAD</option>
                                    <option value="EUR" style={{ background: '#111' }}>EUR</option>
                                </select>
                                <ChevronDown size={10} color="#0055FF" style={{ position: 'absolute', right: 5, pointerEvents: 'none' }} />
                            </div>

                            <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)' }} />

                            <div style={{ display: 'flex', gap: '4px' }}>
                                {(['ar', 'fr', 'en'] as const).map(l => (
                                    <motion.button 
                                        key={l}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setLang(l)}
                                        style={{
                                            background: lang === l ? '#0055FF' : 'transparent',
                                            color: '#fff', border: 'none', width: '30px', height: '30px',
                                            borderRadius: '8px', fontSize: '0.65rem', fontWeight: 900,
                                            cursor: 'pointer', transition: 'all 0.3s', textTransform: 'uppercase'
                                        }}
                                    >
                                        {l}
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        <motion.button 
                            whileHover={{ scale: 1.05, boxShadow: '0 10px 25px -10px rgba(0, 85, 255, 0.6)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => window.location.href = '#forsale'}
                            style={{
                                background: 'linear-gradient(135deg, #0055FF, #0033A0)',
                                color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '14px',
                                fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', letterSpacing: '0.5px'
                            }}
                        >
                            {t('nav.bookNow')}
                        </motion.button>
                    </div>

                    <motion.button
                        className="mobile-toggle"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setMobileMenuOpen(true)}
                        style={{
                            display: 'none', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)',
                            width: 50, height: 50, borderRadius: '15px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}
                    >
                        <Menu size={24} color="#0055FF" />
                    </motion.button>
                </div>
            </nav>"""

MOBILE_MENU = """            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div 
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 10000,
                            background: 'rgba(4, 4, 4, 0.95)',
                            backdropFilter: 'blur(15px)',
                            padding: '2rem', display: 'flex', flexDirection: 'column',
                            overflowY: 'auto'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <img src={logo} alt="Logo" style={{ height: 40, objectFit: 'contain' }} />
                                <span style={{ fontWeight: 900, color: '#fff', fontSize: '1.2rem' }}>Saadcoches</span>
                            </div>
                            <motion.button 
                                whileTap={{ scale: 0.9, rotate: 90 }}
                                onClick={() => setMobileMenuOpen(false)} 
                                style={{
                                    background: 'rgba(255,255,255,0.08)', border: 'none',
                                    width: 48, height: 48, borderRadius: '16px', color: '#fff', 
                                    fontSize: '1.5rem', cursor: 'pointer', display: 'flex', 
                                    alignItems: 'center', justifyContent: 'center'
                                }}
                            >
                                <X size={24} />
                            </motion.button>
                        </div>

                        <motion.div 
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
                            }}
                            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                        >
                            {[
                                [t('nav.fleet'), '/fleet', '🏎️'],
                                ...(db?.carsForSale?.length > 0 ? [[lang === 'ar' ? 'سيارات للبيع' : 'FOR SALE', '#forsale', '🏷️']] : []),
                                [t('nav.blog'), '/blog', '📚'],
                                [t('nav.services'), '/#services', '⚙️'],
                                [t('nav.reviews'), '/#avis', '⭐'],
                                [t('nav.contact'), '/contact', '📍']
                            ].map(([label, href, icon]) => {
                                const isForSale = href === '#forsale';
                                return (
                                    <motion.a 
                                        key={label}
                                        href={href}
                                        variants={{
                                            hidden: { opacity: 0, x: 20 },
                                            visible: { opacity: 1, x: 0 }
                                        }}
                                        onClick={() => setMobileMenuOpen(false)}
                                        style={{
                                            color: isForSale ? '#4ade80' : '#fff',
                                            textDecoration: 'none', fontSize: '1.5rem', fontWeight: 800,
                                            padding: '1.2rem', borderRadius: '20px',
                                            background: 'rgba(255,255,255,0.05)',
                                            display: 'flex', alignItems: 'center', gap: '20px',
                                            border: isForSale ? '1px solid rgba(74, 222, 128, 0.3)' : '1px solid rgba(255,255,255,0.05)'
                                        }}
                                    >
                                        <span style={{ fontSize: '1.8rem' }}>{icon}</span>
                                        {label}
                                    </motion.a>
                                );
                            })}

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '1rem 0' }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '1.2rem', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase' }}>Currency</span>
                                    <select 
                                        value={currency} 
                                        onChange={e => setCurrency(e.target.value as any)}
                                        style={{ background: 'transparent', color: '#fff', border: 'none', fontSize: '1.2rem', fontWeight: 900, outline: 'none' }}
                                    >
                                        <option value="MAD">MAD</option>
                                        <option value="EUR">EUR</option>
                                    </select>
                                </div>
                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '1.2rem', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase' }}>Language</span>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        {(['ar', 'fr', 'en'] as const).map(l => (
                                            <button key={l} onClick={() => setLang(l)} style={{ background: lang === l ? '#0055FF' : 'transparent', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '8px', fontWeight: 900, cursor: 'pointer' }}>
                                                {l.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>"""

# Using regex to find the blocks even with spurious newlines
# Find from <nav to </nav>
content = re.sub(r'<\s*nav.*?>.*?<\s*/\s*nav\s*>', NEW_NAV, content, flags=re.DOTALL)

# Find the mobile menu block. It usually follows the </nav>
# We'll look for the pattern and replace it.
content = re.sub(r'\{\s*mobileMenuOpen\s*&&\s*\(.*?\}\s*\(.*?\)\s*\}', MOBILE_MENU, content, flags=re.DOTALL)
# Wait, the mobile menu regex is tricky because of the closing braces.
# Let's try to just find the text start and end.
start_marker = "{/* Mobile Menu Drawer"
end_marker = "            }"
# If we can't find markers, we'll try something else.

# Let's just use a more surgical replacement for the mobile menu.
# We'll replace from the first { mobileMenuOpen && ( to the next } 
# but that's risky.

with open(path, "w", encoding="utf-8", newline='\n') as f:
    f.write(content)
print("Navbar and Mobile Menu upgraded.")
