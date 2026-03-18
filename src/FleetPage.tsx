import { useEffect, useRef, useState } from 'react';
import { Instagram, Facebook, Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from './assets/logo.png';
import { TRANSLATIONS, IMAGE_BASE, NC_API, EMPTY_DB, fetchJsonWithTimeout } from './constants';
import g63Image from './assets/g63.png';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CarImageSlider = ({ images, initialIndex = 0 }: { images: string[], initialIndex?: number }) => {
    const [idx, setIdx] = useState(initialIndex);
    if (!images || images.length === 0) return null;
    
    const next = () => setIdx((idx + 1) % images.length);
    const prev = () => setIdx((idx - 1 + images.length) % images.length);

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#000' }}>
            <img 
                src={images[idx]} 
                alt="Car" 
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.5s' }} 
            />
            {images.length > 1 && (
                <>
                    <button onClick={prev} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer' }}>
                        <ChevronLeft size={20} />
                    </button>
                    <button onClick={next} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer' }}>
                        <ChevronRight size={20} />
                    </button>
                    <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem' }}>
                        {idx + 1} / {images.length}
                    </div>
                </>
            )}
        </div>
    );
};

export default function FleetPage({ carSlug }: { carSlug?: string }) {
    const [navSolid, setNavSolid] = useState(false);
    const [navVisible, setNavVisible] = useState(true);
    const lastScrollY = useRef(0);

    const [hovered, setHovered] = useState<number | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    // Data & Content States
    const [db, setDb] = useState<any>(EMPTY_DB);
    const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {
        const saved = localStorage.getItem('nc_lang');
        if (saved && (saved === 'ar' || saved === 'fr' || saved === 'en')) return saved as any;
        const browserLang = navigator.language.toLowerCase();
        if (browserLang.startsWith('ar')) return 'ar';
        if (browserLang.startsWith('fr')) return 'fr';
        return 'en';
    });
    const [currency] = useState<'DH' | 'EUR'>('DH');
    const [eurRate, setEurRate] = useState<number>(10.8);

    const [showPromoModal, setShowPromoModal] = useState(false);
    const [selectedSaleCar, setSelectedSaleCar] = useState<any>(null);
    const [galleryCar, setGalleryCar] = useState<any>(null);
    const [detailsCar, setDetailsCar] = useState<any>(null);
    const [bookingCar, setBookingCar] = useState<any>(null);
    const [currentImgIndex, setCurrentImgIndex] = useState(0);

    // Booking Form States
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [bookingDays, setBookingDays] = useState(1);
    const [bookingStartDate, setBookingStartDate] = useState(() => {
        const d = new Date(); d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    });

    const [gallerySliding, setGallerySliding] = useState<'left' | 'right' | null>(null);
    const touchStartX = useRef<number>(0);

    useEffect(() => {
        fetch('https://open.er-api.com/v6/latest/EUR')
            .then(r => r.json())
            .then(d => { if (d?.rates?.MAD) setEurRate(d.rates.MAD); })
            .catch(() => { });
    }, []);

    const formatPrice = (price: number) => {
        if (currency === 'EUR') return Math.round(price / eurRate).toString();
        return price.toString();
    };


    const t = (path: string) => {
        const keys = path.split('.');
        let current: any = TRANSLATIONS[lang];
        for (const key of keys) {
            if (current[key] === undefined) return path;
            current = current[key];
        }
        return current;
    };

    // Common translations map for auto-localizing specs
    const SPEC_MAP: any = {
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
    };

    // Helper to get localized string from car objects (name/subtitle/specs)
    const L = (val: any) => {
        if (!val) return '';
        // If it's a string (Admin put just Arabic), try to find it in the common map
        if (typeof val === 'string') {
            const mapped = SPEC_MAP[val];
            if (mapped) return mapped[lang] || val;
            return val; // Fallback to raw string
        }
        // If it's already an object (multilingual)
        return val[lang] || val['en'] || val['fr'] || val['ar'] || '';
    };



    useEffect(() => {
        localStorage.setItem('nc_lang', lang);
    }, [lang]);

    useEffect(() => {
        let isCancelled = false;

        const loadDb = async () => {
            try {
                const data = await fetchJsonWithTimeout(`${NC_API}/data?_t=${Date.now()}`);
                if (!isCancelled) setDb(data);
                return;
            } catch (err) {
                console.error('Failed to load API DB:', err);
            }

            try {
                const backup = await fetchJsonWithTimeout(`/backend/db.json?_t=${Date.now()}`, 4000);
                if (!isCancelled) {
                    setDb(backup);
                    console.error('API unavailable. Loaded local backup data.');
                }
                return;
            } catch (err) {
                console.error('Failed to load backup DB:', err);
            }

            if (!isCancelled) {
                setDb(EMPTY_DB);
            }
        };

        loadDb();
        return () => { isCancelled = true; };
    }, []);

    // ═══════════════════ DEEP LINKING ═══════════════════
    useEffect(() => {
        if (!db) return;
        if (carSlug) {
            const allCars = [...(db.fleet || []), ...(db.promoCars || []), ...(db.carsForSale || [])];
            const car = allCars.find(c => c.slug === carSlug || c.slug === carSlug.replace(/-/g, ''));
            if (car) {
                if (db.carsForSale?.some((c: any) => c.id === car.id)) {
                    setSelectedSaleCar(car);
                } else {
                    setDetailsCar(car);
                }
            }
        }
    }, [db, carSlug]);

    const syncCarUrl = (car: any | null) => {
        if (car && car.slug) {
            window.history.pushState(null, '', `/cars/${car.slug}`);
        } else {
            window.history.pushState(null, '', '/fleet');
        }
    };

    useEffect(() => {
        const onScroll = () => {
            const currentScrollY = window.scrollY;
            setNavSolid(currentScrollY > 80);
            if (currentScrollY > lastScrollY.current && currentScrollY > 120) {
                setNavVisible(false);
            } else {
                setNavVisible(true);
            }
            lastScrollY.current = currentScrollY;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Keyboard navigation for gallery
    useEffect(() => {
        if (!galleryCar) return;
        const allImgs = [galleryCar.img, ...(galleryCar.images || [])].filter(Boolean);
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') navigateGallery('right', allImgs.length);
            if (e.key === 'ArrowLeft') navigateGallery('left', allImgs.length);
            if (e.key === 'Escape') setGalleryCar(null);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [galleryCar, currentImgIndex]);

    const navigateGallery = (dir: 'left' | 'right', total: number) => {
        setGallerySliding(dir);
        setTimeout(() => {
            setCurrentImgIndex(prev => {
                if (dir === 'right') return prev === total - 1 ? 0 : prev + 1;
                return prev === 0 ? total - 1 : prev - 1;
            });
            setGallerySliding(null);
        }, 200);
    };

    const openGallery = (car: any, startIndex = 0) => {
        setGalleryCar(car);
        setCurrentImgIndex(startIndex);
    };

    // Loader if backend data hasn't arrived
    if (!db) return (
        <div style={{
            background: '#050505',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0055FF',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Grain/Stars effect */}
            <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }} />

            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', animation: 'fadeIn 1s ease' }}>
                <div style={{
                    width: 100, height: 100, margin: '0 auto 2rem',
                    padding: '10px', background: 'rgba(0, 85, 255,0.05)',
                    borderRadius: '24px', border: '1px solid rgba(0, 85, 255,0.2)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                    position: 'relative'
                }}>
                    <div style={{ position: 'absolute', inset: -5, borderRadius: '28px', border: '1px solid rgba(0, 85, 255,0.1)', animation: 'pulse 2s infinite' }} />
                    <img src={logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 10px rgba(0, 85, 255,0.4))' }} />
                </div>

                <h1 style={{
                    fontWeight: 900,
                    fontSize: '2.2rem',
                    letterSpacing: '1px',
                    marginBottom: '0.4rem',
                    lineHeight: 1.2,
                    textTransform: 'uppercase'
                }}>
                    {lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'}
                </h1>

                <div style={{
                    fontSize: '0.7rem',
                    letterSpacing: '4px',
                    color: 'rgba(255,255,255,0.4)',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    marginBottom: '2.5rem'
                }}>
                    Luxury Car Rental - Tanger
                </div>

                <div style={{
                    width: 40, height: 2,
                    background: 'linear-gradient(90deg, transparent, #0055FF, transparent)',
                    margin: '0 auto 1.5rem',
                    animation: 'shimmer 2s infinite'
                }} />

                <div style={{
                    fontWeight: 700,
                    fontSize: '0.65rem',
                    letterSpacing: '2px',
                    color: 'rgba(0, 85, 255,0.6)',
                    textTransform: 'uppercase'
                }}>
                    Chargement...
                </div>
            </div>
        </div>
    );

    // Dynamic WhatsApp Function
    const WA_MSG = encodeURIComponent(lang === 'ar' ? "مرحباً سعدكوشيس! أود حجز سيارة. ما هي المواعيد المتاحة؟" : "Bonjour Saadcoches ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?");
    const WA = (phone = db?.socialLinks?.whatsapp || db.phones.phone1) => `https://wa.me/${phone}?text=${WA_MSG}`;
    const IG = db?.socialLinks?.instagram || 'https://www.instagram.com/nour_coches/';
    const FB = db?.socialLinks?.facebook || 'https://www.facebook.com/brahim.tanjawii/';

    return (
        <div dir={t('dir')} style={{
            color: '#fff',
            fontFamily: t('font'),
            overflowX: 'hidden',
            minHeight: '100vh',
            position: 'relative'
        }}>
            {/* Dedicated fixed background div for scroll performance */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                zIndex: -1,
                backgroundImage: `linear-gradient(rgba(2, 8, 20, 0.82), rgba(2, 8, 20, 0.82)), url(${g63Image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                pointerEvents: 'none',
                willChange: 'transform'
            }} />
            {/* Removed dbError banner */}
            {/* ═══════════════════ NAVIGATION ═══════════════════ */}
            <nav className={`smart-nav ${navSolid ? 'solid' : ''} ${!navVisible ? 'hidden' : ''} premium-glass`} style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
                transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                padding: navSolid ? '0.7rem 0' : '1.2rem 0',
                background: navSolid ? 'rgba(5,5,5,0.9)' : 'transparent',
                backdropFilter: 'blur(20px)',
                borderBottom: navSolid ? '1px solid rgba(255,255,255,0.08)' : 'none',
                transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
                opacity: navVisible ? 1 : 0
            }}>
                <div style={{ maxWidth: 1400, margin: '0 auto', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>
                    
                    {/* Brand */}
                    <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none' }}>
                        <div style={{
                            width: navSolid ? 42 : 50, height: navSolid ? 42 : 50,
                            background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 2,
                            border: '1px solid rgba(0, 85, 255, 0.2)', transition: 'all 0.4s'
                        }}>
                            <img src={logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.2rem', color: '#0055FF', lineHeight: 1 }}>Saadcoches</div>
                            <div style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.4)', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 3 }}>Luxury Rental</div>
                        </div>
                    </a>

                    {/* Desktop Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                        <div className="glass-pill" style={{ display: 'flex', padding: 3, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                            {(['ar', 'fr', 'en'] as const).map(l => (
                                <button key={l} onClick={() => setLang(l)} style={{
                                    padding: '4px 10px', fontSize: '0.7rem', fontWeight: 800, border: 'none',
                                    borderRadius: 7, background: lang === l ? '#0055FF' : 'transparent',
                                    color: '#fff', cursor: 'pointer', transition: '0.3s'
                                }}>{l.toUpperCase()}</button>
                            ))}
                        </div>

                        <button onClick={() => setMobileMenuOpen(true)} style={{
                            width: 44, height: 44, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.03)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}>
                             <Menu size={20} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: t('dir') === 'rtl' ? -380 : 380 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: t('dir') === 'rtl' ? -380 : 380 }}
                        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 10000,
                            padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column',
                            overflowY: 'auto', background: 'rgba(5,5,5,0.98)', backdropFilter: 'blur(20px)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                            <img src={logo} alt="Logo" style={{ height: 35, objectFit: 'contain' }} />
                            <button onClick={() => setMobileMenuOpen(false)} style={{
                                background: 'rgba(255,255,255,0.05)', border: 'none', width: 44, height: 44, borderRadius: 14, color: '#fff', cursor: 'pointer'
                            }}><X size={20} /></button>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                { name: t('nav.fleet'), href: '/fleet' },
                                { name: t('nav.blog'), href: '/blog' },
                                { name: t('nav.services'), href: '/#services' },
                                { name: t('nav.contact'), href: '/contact' },
                            ].map((item) => (
                                <a key={item.name} href={item.href} onClick={() => setMobileMenuOpen(false)} style={{
                                    fontSize: '1.5rem', fontWeight: 800, color: '#fff', textDecoration: 'none',
                                    padding: '1.2rem', borderRadius: 18, background: 'rgba(255,255,255,0.03)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }}>
                                    {item.name} <ChevronDown size={20} style={{ opacity: 0.3, transform: 'rotate(-90deg)' }} />
                                </a>
                            ))}
                        </div>

                        <div style={{ marginTop: 'auto', padding: '2rem 0', textAlign: 'center' }}>
                             <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '2rem' }}>
                                <Instagram size={24} color="rgba(255,255,255,0.4)" />
                                <Facebook size={24} color="rgba(255,255,255,0.4)" />
                             </div>
                             <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', letterSpacing: 2 }}>PREMIUM SERVICE • 2026</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════ FLEET ═══════════════════ */}
            <section id="flotte" style={{ padding: '7rem 2rem' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                    {/* Heading */}
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('fleet.title')} —</div>
                        <h2 style={{ fontWeight: 900, fontSize: 'clamp(2rem,5vw,3.2rem)', marginBottom: '1rem' }}>
                            {t('fleet.subtitle1')}{' '}
                            <span style={{ background: 'linear-gradient(90deg,#0033A0,#0055FF)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('fleet.subtitle2')}</span>
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: 600, margin: '0 auto', lineHeight: 1.7, fontSize: '1.05rem' }}>
                            {t('fleet.desc')}
                        </p>
                    </div>



                    {/* Grid */}
                    <div className="fleet-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.2rem' }}>
                        {[...db.fleet].sort((a: any, b: any) => {
                            const aIsPromo = db.promoCars.some((p: any) => p.name === a.name);
                            const bIsPromo = db.promoCars.some((p: any) => p.name === b.name);
                            if (aIsPromo && !bIsPromo) return -1;
                            if (!aIsPromo && bIsPromo) return 1;
                            return a.price - b.price;
                        }).map((car: any) => {
                            const promoData = db?.promoCars?.find((p: any) => p.id === car.id || p.name?.en === car.name?.en);
                            const isPromo = !!promoData;
                            const isPromoCheaper = promoData && promoData.price < car.price;
                            const isSale = db?.carsForSale?.some((p: any) => p.id === car.id || p.name?.en === car.name?.en);

                            return (
                                <div key={car.id}
                                    className="fleet-card"
                                    style={{
                                        background: '#fff', borderRadius: 16,
                                        border: `1px solid ${hovered === car.id ? '#0055FF' : '#e8e8e8'}`,
                                        overflow: 'hidden', cursor: 'default',
                                        display: 'flex', flexDirection: 'column', alignItems: 'stretch',
                                        boxShadow: hovered === car.id ? '0 8px 30px rgba(0, 85, 255,0.15)' : '0 2px 12px rgba(0,0,0,0.08)',
                                        transition: 'all 0.3s ease',
                                        height: '100%'
                                    }}
                                    onMouseEnter={() => setHovered(car.id)}
                                    onMouseLeave={() => setHovered(null)}
                                >
                                    {/* Vertical layout for 4-column symmetry */}
                                    <div className="fleet-card-img" style={{ width: '100%', height: 160, flexShrink: 0, position: 'relative', background: '#f7f7f7', overflow: 'hidden', cursor: car.img ? 'pointer' : 'default' }}
                                        onClick={() => car.img && openGallery(car, 0)}>
                                        {isPromo && (
                                            <div className="promo-badge shimmer-bg" style={{
                                                position: 'absolute', top: 12, left: -35,
                                                background: 'linear-gradient(135deg, #0033A0 0%, #4D88FF 50%, #0033A0 100%)',
                                                backgroundSize: '200% 100%',
                                                color: '#fff',
                                                fontSize: '0.65rem', fontWeight: 900,
                                                padding: '5px 40px',
                                                transform: 'rotate(-45deg)',
                                                zIndex: 5, textTransform: 'uppercase', letterSpacing: 1,
                                                boxShadow: '0 4px 15px rgba(0, 85, 255,0.4)',
                                                pointerEvents: 'none',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                border: '1px solid rgba(255,255,255,0.2)',
                                                animation: 'shimmer 2s infinite linear, pulse 2s infinite ease-in-out'
                                            }}>
                                                PROMO -40%
                                            </div>
                                        )}
                                        {isSale && (
                                            <div style={{
                                                position: 'absolute', top: 10, right: 10,
                                                background: 'linear-gradient(45deg, #15803d, #22c55e)',
                                                color: '#fff', padding: '3px 10px', borderRadius: 20,
                                                fontSize: '0.65rem', fontWeight: 900, letterSpacing: 1,
                                                boxShadow: '0 4px 12px rgba(34,197,94,0.4)',
                                                zIndex: 5
                                            }}>{lang === 'ar' ? 'للبيع' : 'À VENDRE'}</div>
                                        )}
                                        {car.img
                                            ? <img src={car.img.startsWith('http') ? car.img : IMAGE_BASE + car.img} alt={L(car.name)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            : <div style={{ width: '100%', height: '100%', minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: '2rem' }}>🚗</div>
                                        }
                                        {car.img && (
                                            <div style={{ position: 'absolute', bottom: 6, right: 6, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: '0.6rem', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>
                                                📷 {1 + (car.images?.length || 0)}
                                            </div>
                                        )}
                                    </div>

                                    {/* RIGHT: Info */}
                                    <div className="fleet-card-info" style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                        {/* Top */}
                                        <div>
                                            <div className="header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                                                <h3 style={{ fontWeight: 900, fontSize: '1.05rem', color: '#111', margin: 0, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                                    {L(car.name)}
                                                </h3>
                                            </div>{/* Stars */}
                                            <div className="stars-row" style={{ color: '#0055FF', fontSize: '0.85rem', marginBottom: 8 }}>★★★★★</div>

                                            <div style={{ display: 'flex', gap: '4px', fontSize: '0.75rem', color: '#666', marginBottom: 10 }}>
                                                <span>{car.fuel === 'both' ? 'Diesel/Essence' : car.fuel === 'diesel' ? 'Diesel' : 'Essence'}</span>
                                                <span>•</span>
                                                <span>{car.transmission === 'auto' ? 'Auto' : 'Manuelle'}</span>
                                                <span>•</span>
                                                <span>{car.places} Places</span>
                                            </div>
                                        </div>

                                        {/* Bottom: Price + Buttons */}
                                        <div>
                                            <div className="price-row" style={{ marginBottom: 10 }}>
                                                <span className="price-label" style={{ color: '#888', fontSize: '0.8rem' }}>À partir de </span>
                                                {isPromo ? (
                                                    <>
                                                        <span className="price-val" style={{ fontWeight: 900, fontSize: '1.5rem', color: '#4D88FF', textShadow: '0 0 10px rgba(255,59,59,0.5)', animation: 'pulseText 2s infinite' }}>{formatPrice(promoData.price)} {currency}</span>
                                                        <span style={{ color: '#aaa', fontSize: '0.9rem', textDecoration: 'line-through', marginLeft: 8 }}>{formatPrice(Math.round((promoData.price || car.price) / 0.6))} {currency}</span>
                                                    </>
                                                ) : (
                                                    <span className="price-val" style={{
                                                        fontWeight: 900, fontSize: '1.4rem', color: '#22c55e',
                                                        background: 'linear-gradient(135deg, #0a1a0a, #111)',
                                                        padding: '4px 12px', borderRadius: '10px',
                                                        display: 'inline-block',
                                                        boxShadow: '0 4px 12px rgba(34,197,94,0.15)',
                                                        border: '1px solid rgba(34,197,94,0.3)'
                                                    }}>
                                                        {formatPrice(car.price)} <span style={{ fontSize: '0.9rem', color: '#888' }}>{currency}</span>
                                                    </span>
                                                )}
                                                <span className="price-unit" style={{ color: '#888', fontSize: '0.78rem' }}> par jour</span>
                                            </div>
                                            <div className="btn-row" style={{ display: 'flex', gap: 8 }}>
                                                <button
                                                    onClick={() => {
                                                        const finalPrice = isPromoCheaper ? promoData.price : car.price;
                                                        const bCar = { ...car, price: finalPrice };
                                                        setDetailsCar(bCar);
                                                        syncCarUrl(bCar);
                                                    }}
                                                    style={{
                                                        flex: 1, background: '#111', color: '#fff',
                                                        border: 'none', padding: '0.65rem 1rem', borderRadius: 8,
                                                        fontWeight: 800, fontSize: '0.88rem', cursor: 'pointer',
                                                        transition: 'all 0.2s', letterSpacing: 0.5,
                                                    }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = '#0055FF'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = '#111'; }}
                                                >
                                                    {lang === 'ar' ? 'عرض التفاصيل' : lang === 'fr' ? 'Voir détails' : 'View Details'}
                                                </button>
                                            </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ CARS FOR SALE ═══════════════════ */}
            {
                (db?.carsForSale?.length > 0) && (
                    <section id="forsale" style={{ padding: '7rem 2rem', background: '#080808', borderTop: '1px solid rgba(34,197,94,0.08)' }}>
                        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                                <div style={{ color: '#22c55e', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {lang === 'ar' ? 'سيارات للبيع' : lang === 'fr' ? 'Voitures à Vendre' : 'Cars For Sale'} —</div>
                                <h2 style={{ fontWeight: 900, fontSize: 'clamp(2rem,5vw,3.2rem)', marginBottom: '1rem' }}>
                                    {lang === 'ar' ? 'اغتنم ' : lang === 'fr' ? 'Saisissez l\'' : 'Grab the '}
                                    <span style={{ background: 'linear-gradient(90deg,#15803d,#22c55e)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{lang === 'ar' ? 'الفرصة' : lang === 'fr' ? 'opportunité' : 'Opportunity'}</span>
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: 600, margin: '0 auto', lineHeight: 1.7, fontSize: '1.05rem' }}>
                                    {lang === 'ar' ? 'سيارات مستعملة بحالة ممتازة متاحة للبيع الآن. فحص تقني كامل ووثائق جاهزة.' : lang === 'fr' ? 'Véhicules d\'occasion en excellent état disponibles à la vente. Contrôle technique complet et documents prêts.' : 'Used cars in excellent condition available for sale now. Full technical inspection and documents ready.'}
                                </p>
                            </div>

                            <div className="fleet-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.2rem' }}>
                                {(db.carsForSale || []).map((car: any) => (
                                    <div key={car.id}
                                        className="fleet-card"
                                        onClick={() => setSelectedSaleCar(car)}
                                        style={{
                                            background: '#111', borderRadius: 16,
                                            border: '1px solid rgba(34,197,94,0.15)',
                                            overflow: 'hidden', cursor: 'pointer',
                                            display: 'flex', flexDirection: 'column',
                                            transition: 'all 0.3s ease',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#22c55e'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(34,197,94,0.15)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(34,197,94,0.15)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
                                    >
                                        <div className="fleet-card-img" style={{ width: '100%', height: 160, flexShrink: 0, position: 'relative', background: '#0a0a0a', overflow: 'hidden' }}>
                                            {car.img
                                                ? <img src={car.img.startsWith('http') ? car.img : IMAGE_BASE + car.img} alt={L(car.name)} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} />
                                                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontSize: '2rem' }}>🏷️</div>
                                            }
                                            {/* FOR SALE badge */}
                                            <div style={{
                                                position: 'absolute', top: 10, right: 10,
                                                background: 'linear-gradient(45deg, #15803d, #22c55e)',
                                                color: '#fff', padding: '3px 10px', borderRadius: 20,
                                                fontSize: '0.65rem', fontWeight: 900, letterSpacing: 1,
                                                boxShadow: '0 4px 12px rgba(34,197,94,0.4)'
                                            }}>{lang === 'ar' ? 'للبيع' : 'À VENDRE'}</div>
                                            {/* Year badge */}
                                            <div style={{
                                                position: 'absolute', bottom: 8, left: 8,
                                                background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                                                color: '#4ade80', padding: '2px 8px', borderRadius: 6,
                                                fontSize: '0.7rem', fontWeight: 800,
                                            }}>{car.year}</div>
                                        </div>

                                        <div className="fleet-card-info" style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                            <div>
                                                <h3 style={{ fontWeight: 900, fontSize: '1rem', color: '#fff', margin: '0 0 4px', textTransform: 'uppercase' }}>{L(car.name)}</h3>
                                             </div>

                                                {/* Quick specs tags */}
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                                                    <span style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', padding: '2px 6px', borderRadius: 4, fontSize: '0.65rem', color: '#4ade80', fontWeight: 700 }}>{car.km?.toLocaleString()} km</span>
                                                    <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 4, fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>{car.fuel === 'diesel' ? 'Diesel' : car.fuel === 'petrol' ? (lang === 'ar' ? 'بنزين' : 'Essence') : 'Diesel/Essence'}</span>
                                                    <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 4, fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>{car.transmission === 'auto' ? 'Auto' : (lang === 'ar' ? 'يدوي' : 'Manuelle')}</span>
                                                </div>

                                                <div style={{ display: 'flex', gap: '8px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginBottom: '8px' }}>
                                                    {car.firstOwner && <span>👤 {lang === 'ar' ? 'مالك أول' : '1ère main'}</span>}
                                                    {car.technicalControl && <span>✅ {lang === 'ar' ? 'فحص' : 'CT OK'}</span>}
                                                </div>
                                            

                                            <div>
                                                <div style={{ fontWeight: 900, fontSize: '1.35rem', color: '#4D88FF', marginBottom: '6px', animation: 'pulseText 2s infinite' }}>
                                                    {car.salePrice?.toLocaleString()} <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>DH</span>
                                                </div>
                                                <button style={{
                                                    width: '100%', background: 'linear-gradient(45deg, #0033A0, #0055FF)', color: '#fff',
                                                    border: 'none', padding: '0.55rem', borderRadius: 8, fontWeight: 800, fontSize: '0.8rem',
                                                    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit'
                                                }}
                                                    onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                                                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                                                    onClick={() => {
                                                        setSelectedSaleCar(car);
                                                        syncCarUrl(car);
                                                    }}
                                                >{lang === 'ar' ? 'عرض التفاصيل' : lang === 'fr' ? 'Voir détails' : 'View Details'}</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )
            }

            {/* ═══════════════════ FOOTER ═══════════════════ */}
            <footer style={{ background: '#050505', borderTop: '1px solid rgba(255,255,255,0.04)', padding: '3.5rem 2rem' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img src={logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.2rem', letterSpacing: '1px', color: '#0055FF', lineHeight: 1.2 }}>{lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'}</div>
                            <div style={{ fontSize: '0.45rem', letterSpacing: '2px', color: 'rgba(255,255,255,0.25)', fontWeight: 700, textTransform: 'uppercase' }}>Luxury Car Rental - Tanger</div>
                        </div>
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.22)', fontSize: '0.8rem', letterSpacing: '2px' }}>{t('footer.about')}</div>
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {[[IG, lang === 'ar' ? '📸 إنستجرام' : '📸 Instagram'], [FB, lang === 'ar' ? '📘 فيسبوك' : '📘 Facebook'], [WA(), lang === 'ar' ? '📲 واتساب' : '📲 WhatsApp']]
                            .filter(([href]) => href !== '#')
                            .map(([href, label]) => (
                                <a key={label} href={href} target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = '#0055FF')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}>
                                    {label}
                                </a>
                            ))}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>© 2026 {lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches'} · {t('footer.rights')} · {lang === 'ar' ? 'طنجة، المغرب' : 'Tangier, Morocco'}</div>
                </div>
            </footer>

            {/* ═══════════════════ FLOATING SOCIAL BUTTONS ═══════════════════ */}
            <div style={{
                position: 'fixed', bottom: '2rem',
                left: lang === 'ar' ? '2.2rem' : 'auto',
                right: lang !== 'ar' ? '2.2rem' : 'auto',
                zIndex: 900,
                display: 'flex', flexDirection: 'column', gap: '1rem',
                alignItems: 'center'
            }}>
                {/* Instagram */}
                <a href={IG} target="_blank" rel="noreferrer" title="Instagram"
                    style={{
                        width: 52, height: 52, borderRadius: '50%',
                        background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', boxShadow: '0 6px 20px rgba(220,39,67,0.4)',
                        textDecoration: 'none', transition: 'all 0.3s',
                    }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'scale(1.12) translateY(-4px)'; el.style.boxShadow = '0 10px 28px rgba(220,39,67,0.6)'; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = '0 6px 20px rgba(220,39,67,0.4)'; }}>
                    <Instagram size={22} />
                </a>

                {/* Facebook */}
                <a href={FB} target="_blank" rel="noreferrer" title="Facebook"
                    style={{
                        width: 52, height: 52, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1877F2, #0C63D1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', boxShadow: '0 6px 20px rgba(24,119,242,0.4)',
                        textDecoration: 'none', transition: 'all 0.3s',
                    }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'scale(1.12) translateY(-4px)'; el.style.boxShadow = '0 10px 28px rgba(24,119,242,0.6)'; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = '0 6px 20px rgba(24,119,242,0.4)'; }}>
                    <Facebook size={22} />
                </a>

                {/* WhatsApp */}
                <a href={WA()} target="_blank" rel="noreferrer" title="WhatsApp"
                    style={{
                        width: 60, height: 60, borderRadius: '50%',
                        background: 'linear-gradient(135deg,#22c55e,#16a34a)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.6rem', boxShadow: '0 8px 24px rgba(34,197,94,0.5)',
                        textDecoration: 'none', transition: 'all 0.3s',
                    }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'scale(1.1) translateY(-4px)'; el.style.boxShadow = '0 12px 32px rgba(34,197,94,0.7)'; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = '0 8px 24px rgba(34,197,94,0.5)'; }}>
                    💬
                </a>
            </div>

            {/* ═══════════════════ PROMO MODAL ═══════════════════ */}
            {
                showPromoModal && (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 10000,
                        background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '2rem', animation: 'fadeIn 0.3s ease',
                    }} onClick={() => { setShowPromoModal(false); syncCarUrl(null); }}>

                        <div className="promo-modal-content" style={{
                            background: '#111', border: '1px solid rgba(0, 85, 255,0.3)',
                            borderRadius: 24, padding: '3rem 2rem', maxWidth: 1400, width: '100%',
                            position: 'relative', boxShadow: '0 30px 60px rgba(0,0,0,0.8)',
                            maxHeight: '90vh', overflowY: 'auto'
                        }} onClick={e => e.stopPropagation()}>


                            <button onClick={() => { setShowPromoModal(false); syncCarUrl(null); }} style={{
                                position: 'absolute', top: '1.5rem', left: t('dir') === 'rtl' ? '1.5rem' : 'auto', right: t('dir') !== 'rtl' ? '1.5rem' : 'auto',
                                background: 'rgba(255,255,255,0.05)', border: 'none',
                                width: 36, height: 36, borderRadius: '50%', color: '#fff',
                                fontSize: '1.2rem', cursor: 'pointer', transition: 'background 0.2s',
                            }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
                                ✕
                            </button>

                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎁</div>
                                <h2 style={{
                                    fontWeight: 900, fontSize: 'clamp(1.5rem, 5vw, 2.2rem)',
                                    background: 'linear-gradient(90deg, #4D88FF, #0055FF)',
                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                    marginBottom: '0.5rem', textTransform: 'uppercase'
                                }}>{t('promo.modalTitle')}</h2>
                                <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
                                    {t('promo.modalDesc')}
                                </p>
                            </div>

                            <div className="promo-modal-grid" style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: '1.2rem',
                                animation: 'fadeInUp 1s ease both'
                            }}>            {db.promoCars.map((car: any, idx: number) => {
                                const normalCar = db?.fleet?.find((f: any) => L(f.name) === L(car.name));
                                const originalPrice = normalCar?.price || Math.round(car.price * 2);

                                return (
                                    <div key={car.id} className="promo-card" style={{
                                        background: '#1a1a1a',
                                        borderRadius: 18,
                                        border: '1px solid rgba(0, 85, 255,0.15)',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        display: 'flex', flexDirection: 'column',
                                        animation: `fadeInUp 0.6s ${idx * 0.1}s ease both`
                                    }}>
                                        {/* Chic Promo Badge with Animation */}
                                        <div className="promo-badge shimmer-bg" style={{
                                            position: 'absolute', top: 18, right: -42,
                                            background: 'linear-gradient(135deg, #0033A0 0%, #4D88FF 50%, #0033A0 100%)',
                                            backgroundSize: '200% 100%',
                                            color: '#fff',
                                            padding: '5px 45px', fontWeight: 900, fontSize: '0.7rem',
                                            transform: 'rotate(45deg)', zIndex: 10,
                                            boxShadow: '0 4px 20px rgba(0, 85, 255,0.5)',
                                            textTransform: 'uppercase', letterSpacing: '1px',
                                            pointerEvents: 'none',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            animation: 'shimmer 2s infinite linear, pulse 2s infinite ease-in-out'
                                        }}>
                                            PROMO -40%
                                        </div>

                                        <div className="promo-card-img" style={{ width: '100%', height: 180, flexShrink: 0 }}>
                                             <CarImageSlider images={[car.img, ...(car.images || [])].filter(Boolean).map((i: string) => i.startsWith('http') ? i : IMAGE_BASE + i)} />
                                         </div>
                                        <div className="promo-card-info" style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.2rem' }}>{L(car.name)}</h3>
                                            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                                {L(car.subtitle)}

                                                {/* Status in Promo Modal */}
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                    padding: '2px 8px', borderRadius: 20,
                                                    background: car.count > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                                    border: `1px solid ${car.count > 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                                                    fontSize: '0.6rem', fontWeight: 800,
                                                    color: car.count > 0 ? '#4ade80' : '#f87171',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    <span style={{
                                                        width: 5, height: 5, borderRadius: '50%',
                                                        background: car.count > 0 ? '#22c55e' : '#ef4444',
                                                        boxShadow: `0 0 6px ${car.count > 0 ? '#22c55e' : '#ef4444'}`,
                                                        animation: car.count > 0 ? 'pulse 2s infinite' : 'none'
                                                    }} />
                                                    {car.count > 0 ? t('fleet.stock') : t('fleet.outOfStock')}
                                                </span>
                                            </p>


                                            <div className="promo-price-box" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.8rem', background: 'rgba(0, 85, 255,0.05)', padding: '6px 10px', borderRadius: 10, border: '1px solid rgba(0, 85, 255,0.1)' }}>
                                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4D88FF', animation: 'pulse 1.5s infinite' }} />
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span style={{ fontWeight: 900, fontSize: '1.4rem', color: '#4D88FF', lineHeight: 1 }}>{formatPrice(car.price)} {currency}</span>
                                                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', textDecoration: 'line-through' }}>{formatPrice(Math.round(car.price / 0.6))} {currency}</span>
                                                </div>
                                            </div>

                                            <div className="specs-box" style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
                                                {(car.specs || []).slice(0, 3).map((s: any) => (
                                                    <span key={L(s.label)} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: 4, fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>
                                                        {L(s.value)}
                                                    </span>
                                                ))}
                                            </div>


                                            <button
                                                disabled={!car.count || car.count <= 0}
                                                onClick={() => {
                                                    if (!car.count || car.count <= 0) return;
                                                    setBookingCar(car);
                                                    setBookingDays(5); // Promos always follow the 5-day rule
                                                    setCustomerName('');
                                                    setCustomerPhone('');
                                                    setShowPromoModal(false);
                                                }}
                                                style={{
                                                    display: 'block', width: '100%', border: 'none',
                                                    cursor: (!car.count || car.count <= 0) ? 'not-allowed' : 'pointer',
                                                    background: (!car.count || car.count <= 0) ? '#555' : 'linear-gradient(45deg,#0033A0,#0055FF)', color: '#fff',
                                                    padding: '0.7rem', borderRadius: 8, fontWeight: 800, fontSize: '0.9rem',
                                                    transition: 'all 0.3s',
                                                    opacity: (!car.count || car.count <= 0) ? 0.6 : 1
                                                }}
                                                onMouseEnter={e => { if (car.count > 0) e.currentTarget.style.transform = 'scale(1.02)'; }}
                                                onMouseLeave={e => e.currentTarget.style.transform = ''}
                                            >
                                                {(!car.count || car.count <= 0) ? (lang === 'ar' ? '🚫 غير متوفر' : lang === 'fr' ? '🚫 Indisponible' : '🚫 Unavailable') : t('fleet.book')}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            </div>
                        </div>
                    </div>
                )
            }

            {/* ═══════════════════ CATALOG / GALLERY MODAL ═══════════════════ */}
            {
                galleryCar && (() => {
                    const allImgs = [galleryCar.img, ...(galleryCar.images || [])].filter(Boolean);
                    return allImgs.length > 0 && (
                        <div style={{
                            position: 'fixed', inset: 0, zIndex: 10005,
                            background: 'rgba(0,0,0,0.97)', backdropFilter: 'blur(20px)',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            padding: '1rem', animation: 'fadeIn 0.25s ease',
                        }} onClick={() => { setGalleryCar(null); syncCarUrl(null); }}>

                            {/* Close Button */}
                            <button onClick={() => { setGalleryCar(null); syncCarUrl(null); }} style={{
                                position: 'absolute', top: '1rem', right: '1rem',
                                background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)',
                                width: 44, height: 44, borderRadius: '50%', color: '#fff',
                                fontSize: '1.3rem', cursor: 'pointer', transition: 'all 0.2s',
                                zIndex: 10010
                            }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0, 85, 255,0.4)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}>✕</button>

                            {/* Car Name & Counter */}
                            <div style={{ textAlign: 'center', marginBottom: '1rem', zIndex: 1 }} onClick={e => e.stopPropagation()}>
                                <h2 style={{ color: '#0055FF', fontSize: '1.6rem', fontWeight: 900, margin: 0 }}>{L(galleryCar.name)}</h2>
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginTop: 4 }}>
                                    {currentImgIndex + 1} / {allImgs.length} &nbsp;·&nbsp;
                                    <span style={{ fontSize: '0.75rem' }}>← → or tap arrows to navigate</span>
                                </div>
                            </div>

                            {/* Main Image Viewer */}
                            <div
                                style={{ position: 'relative', width: '100%', maxWidth: 1000, flex: '1 1 auto', maxHeight: '65vh', background: '#050505', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(0, 85, 255,0.15)', boxShadow: '0 30px 80px rgba(0,0,0,0.8)' }}
                                onClick={e => e.stopPropagation()}
                                onTouchStart={e => { touchStartX.current = e.touches[0].clientX; }}
                                onTouchEnd={e => {
                                    const diff = touchStartX.current - e.changedTouches[0].clientX;
                                    if (Math.abs(diff) > 50) navigateGallery(diff > 0 ? 'right' : 'left', allImgs.length);
                                }}
                            >
                                <img
                                    key={currentImgIndex}
                                    src={allImgs[currentImgIndex].startsWith('http') ? allImgs[currentImgIndex] : IMAGE_BASE + allImgs[currentImgIndex]}
                                    alt={`${L(galleryCar.name)} - ${currentImgIndex + 1}`}
                                    style={{
                                        width: '100%', height: '100%', objectFit: 'contain',
                                        animation: gallerySliding === 'right' ? 'slideOutLeft 0.2s ease' : gallerySliding === 'left' ? 'slideOutRight 0.2s ease' : 'slideIn 0.25s ease',
                                    }}
                                />

                                {allImgs.length > 1 && (<>
                                    <button
                                        onClick={() => navigateGallery('left', allImgs.length)}
                                        style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.1)', width: 52, height: 52, borderRadius: '50%', color: '#fff', fontSize: '1.4rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0, 85, 255,0.7)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.7)'; }}
                                    >‹</button>
                                    <button
                                        onClick={() => navigateGallery('right', allImgs.length)}
                                        style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.1)', width: 52, height: 52, borderRadius: '50%', color: '#fff', fontSize: '1.4rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0, 85, 255,0.7)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.7)'; }}
                                    >›</button>
                                </>)}

                                {/* Dot indicators */}
                                {allImgs.length > 1 && (
                                    <div style={{ position: 'absolute', bottom: '0.8rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
                                        {allImgs.map((_: string, idx: number) => (
                                            <div key={idx} onClick={() => setCurrentImgIndex(idx)} style={{ width: idx === currentImgIndex ? 20 : 8, height: 8, borderRadius: 4, background: idx === currentImgIndex ? '#0055FF' : 'rgba(255,255,255,0.3)', cursor: 'pointer', transition: 'all 0.3s' }} />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Thumbnail Strip */}
                            {allImgs.length > 1 && (
                                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', maxWidth: 1000, overflowX: 'auto', padding: '0.4rem 0', width: '100%' }} onClick={e => e.stopPropagation()}>
                                    {allImgs.map((img: string, idx: number) => (
                                        <img
                                            key={idx}
                                            src={img.startsWith('http') ? img : IMAGE_BASE + img}
                                            alt={`Thumb ${idx}`}
                                            onClick={() => setCurrentImgIndex(idx)}
                                            style={{
                                                flexShrink: 0,
                                                width: 90, height: 62, objectFit: 'cover', borderRadius: 10, cursor: 'pointer',
                                                border: idx === currentImgIndex ? '2.5px solid #0055FF' : '2.5px solid transparent',
                                                opacity: idx === currentImgIndex ? 1 : 0.45,
                                                transition: 'all 0.25s',
                                                transform: idx === currentImgIndex ? 'scale(1.06)' : 'scale(1)',
                                            }}
                                        />
                                    ))}
                                </div>
                            )}

                            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem', marginTop: '0.8rem' }}>Click outside to close</p>
                        </div>
                    );
                })()
            }


            {/* ═══════════════════ DETAILS MODAL ═══════════════════ */}
            {
                detailsCar && (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 10005,
                        background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '1.5rem', animation: 'fadeIn 0.3s ease',
                    }} onClick={() => { setDetailsCar(null); syncCarUrl(null); }}>

                        <div style={{
                            background: '#111', border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 24, padding: '2rem', maxWidth: 800, width: '100%',
                            position: 'relative', boxShadow: '0 30px 60px rgba(0,0,0,0.8)',
                            maxHeight: '90vh', overflowY: 'auto'
                        }} onClick={e => e.stopPropagation()}>

                            <button onClick={() => { setDetailsCar(null); syncCarUrl(null); }} style={{
                                position: 'absolute', top: '1rem', right: '1rem',
                                background: 'rgba(255,255,255,0.05)', border: 'none',
                                width: 36, height: 36, borderRadius: '50%', color: '#fff',
                                fontSize: '1.2rem', cursor: 'pointer', transition: 'background 0.2s',
                            }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>✕</button>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                                {/* Left: Image Slider */}
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ width: '100%', height: 260, borderRadius: 16, overflow: 'hidden', background: '#0a0a0a' }}>
                                        <CarImageSlider images={[detailsCar.img, ...(detailsCar.images || [])].filter(Boolean).map((i: string) => i.startsWith('http') ? i : IMAGE_BASE + i)} />
                                    </div>
                                    <button onClick={() => { openGallery(detailsCar, 0); setDetailsCar(null); syncCarUrl(null); }} style={{ width: '100%', marginTop: '1rem', background: '#222', color: '#fff', border: 'none', padding: '0.7rem', borderRadius: 8, cursor: 'pointer' }}>📷 {lang === 'ar' ? 'عرض الصور' : 'Voir Photos'}</button>
                                </div>

                                {/* Right: Info */}
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '0.5rem', color: '#fff' }}>{L(detailsCar.name)}</h2>
                                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                                        {L(detailsCar.subtitle) || (lang === 'ar' ? 'سيارة مثالية لتجربة قيادة مريحة في طنجة.' : 'Véhicule idéal pour une expérience de conduite confortable à Tanger.')}
                                    </p>

                                    {/* Specs Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <div style={{ background: '#1a1a1a', padding: '0.8rem', borderRadius: 12 }}>
                                            <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: 4 }}>{lang === 'ar' ? 'الوقود' : 'Carburant'}</div>
                                            <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{detailsCar.fuel === 'diesel' ? 'Diesel' : detailsCar.fuel === 'both' ? 'Diesel/Essence' : 'Essence'}</div>
                                        </div>
                                        <div style={{ background: '#1a1a1a', padding: '0.8rem', borderRadius: 12 }}>
                                            <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: 4 }}>{lang === 'ar' ? 'ناقل الحركة' : 'Transmission'}</div>
                                            <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{detailsCar.transmission === 'auto' ? 'Automatique' : 'Manuelle'}</div>
                                        </div>
                                        {detailsCar.places && (
                                            <div style={{ background: '#1a1a1a', padding: '0.8rem', borderRadius: 12 }}>
                                                <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: 4 }}>{lang === 'ar' ? 'المقاعد' : 'Places'}</div>
                                                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>👥 {detailsCar.places}</div>
                                            </div>
                                        )}
                                        {detailsCar.valises && (
                                            <div style={{ background: '#1a1a1a', padding: '0.8rem', borderRadius: 12 }}>
                                                <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: 4 }}>{lang === 'ar' ? 'الحقائب' : 'Bagages'}</div>
                                                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>💼 {detailsCar.valises}</div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Price & Book */}
                                    <div style={{ marginTop: 'auto', background: 'rgba(0, 85, 255, 0.05)', padding: '1rem', borderRadius: 16, border: '1px solid rgba(0, 85, 255, 0.2)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#aaa' }}>{t('fleet.priceFrom')}</span>
                                            <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0055FF' }}>{formatPrice(detailsCar.price)} {currency}<span style={{ fontSize: '0.8rem', color: '#666', fontWeight: 500 }}> / jour</span></span>
                                        </div>
                                        <button
                                            disabled={!detailsCar.count || detailsCar.count <= 0}
                                            onClick={() => {
                                                if (!detailsCar.count || detailsCar.count <= 0) return;
                                                setBookingCar(detailsCar);
                                                syncCarUrl(detailsCar);
                                                setBookingDays(1);
                                                setCustomerName('');
                                                setCustomerPhone('');
                                                setDetailsCar(null);
                                            }}
                                            style={{
                                                width: '100%', background: (!detailsCar.count || detailsCar.count <= 0) ? '#555' : 'linear-gradient(45deg, #0033A0, #0055FF)', color: '#fff',
                                                border: 'none', padding: '0.8rem', borderRadius: 12, fontWeight: 900, fontSize: '1rem', cursor: (!detailsCar.count || detailsCar.count <= 0) ? 'not-allowed' : 'pointer',
                                                opacity: (!detailsCar.count || detailsCar.count <= 0) ? 0.6 : 1
                                            }}
                                        >
                                            {(!detailsCar.count || detailsCar.count <= 0) ? (lang === 'ar' ? '🚫 غير متوفر' : '🚫 Indisponible') : t('fleet.book')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }


            {/* ═══════════════════ BOOKING MODAL ═══════════════════ */}
            {
                bookingCar && (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 10010,
                        background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(15px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '0.5rem', animation: 'fadeIn 0.3s ease',
                    }} onClick={() => { setBookingCar(null); syncCarUrl(null); }}>

                        <div style={{
                            background: '#111', border: '1px solid rgba(0, 85, 255,0.3)',
                            borderRadius: 18, padding: '0.8rem 1.2rem', maxWidth: 400, width: '100%',
                            position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
                            maxHeight: '95vh', overflowY: 'auto',
                        }} onClick={e => e.stopPropagation()}>

                            <button onClick={() => { setBookingCar(null); syncCarUrl(null); }} style={{
                                position: 'absolute', top: '0.6rem', right: t('dir') === 'rtl' ? 'auto' : '0.6rem', left: t('dir') === 'rtl' ? '0.6rem' : 'auto',
                                background: 'rgba(255,255,255,0.05)', border: 'none',
                                width: 26, height: 26, borderRadius: '50%', color: '#fff',
                                fontSize: '0.8rem', cursor: 'pointer', transition: 'background 0.2s',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
                                ✕
                            </button>

                            <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                                <div style={{ fontSize: '1.4rem', marginBottom: '0.15rem' }}>🎫</div>
                                <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#0055FF', marginBottom: '0.1rem' }}>{t('booking.title')}</h2>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', margin: 0 }}>{L(bookingCar.name)}</p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                {/* Name & Phone side by side */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.2rem' }}>{t('booking.name')}</label>
                                        <input
                                            type="text" placeholder={t('booking.namePlh')}
                                            value={customerName} onChange={e => setCustomerName(e.target.value)}
                                            style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '0.4rem 0.6rem', color: '#fff', fontSize: '0.8rem', outline: 'none', transition: 'border 0.3s', textAlign: t('dir') === 'rtl' ? 'right' : 'left' }}
                                            onFocus={e => e.target.style.borderColor = '#0055FF'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.2rem' }}>{t('booking.phone')}</label>
                                        <input
                                            type="text" placeholder="+212 ..." value={customerPhone}
                                            onChange={e => setCustomerPhone(e.target.value)}
                                            style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '0.4rem 0.6rem', color: '#fff', fontSize: '0.8rem', outline: 'none', direction: 'ltr', textAlign: 'left' }}
                                            onFocus={e => e.target.style.borderColor = '#0055FF'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                                        />
                                    </div>
                                </div>

                                {/* Start Date */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.2rem' }}>
                                        📅 {t('booking.startDate')}
                                    </label>
                                    <input
                                        type="date"
                                        value={bookingStartDate}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={e => setBookingStartDate(e.target.value)}
                                        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '0.4rem 0.6rem', color: '#fff', fontSize: '0.8rem', outline: 'none', direction: 'ltr', colorScheme: 'dark' }}
                                        onFocus={e => e.target.style.borderColor = '#0055FF'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                                    />
                                </div>

                                {/* Number of Days */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.2rem' }}>{t('booking.daysLabel') || t('booking.days')}</label>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', flexDirection: t('dir') === 'rtl' ? 'row' : 'row-reverse' }}>
                                        <button onClick={() => setBookingDays(d => Math.max(db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name)) ? 5 : 1, d + 1))} style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                                        <div style={{ flex: 1, textAlign: 'center', fontSize: '1.15rem', fontWeight: 900, color: '#0055FF', direction: 'rtl' }}>{Math.max(db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name)) ? 5 : 1, bookingDays)} {lang === 'ar' ? 'يوم' : 'jours'}</div>
                                        <button onClick={() => {
                                            const isPromo = db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name));
                                            const minDays = isPromo ? 5 : 1;
                                            setBookingDays(d => Math.max(minDays, d - 1));
                                        }} style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                                    </div>
                                    {db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name)) && (
                                        <div style={{ color: '#4D88FF', fontSize: '0.65rem', marginTop: '0.2rem', textAlign: 'center', fontWeight: 700 }}>
                                            {lang === 'ar' ? '* العرض الترويجي يتطلب كراء 5 أيام على الأقل' : '* La promotion nécessite un minimum de 5 jours'}
                                        </div>
                                    )}
                                </div>

                                {/* Date summary + Price in one row */}
                                {(() => {
                                    const endD = new Date(bookingStartDate);
                                    endD.setDate(endD.getDate() + bookingDays);
                                    const endStr = endD.toLocaleDateString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
                                    const startStr = new Date(bookingStartDate).toLocaleDateString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
                                    return (
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                                            <div style={{ background: 'rgba(0, 85, 255,0.04)', border: '1px solid rgba(0, 85, 255,0.2)', borderRadius: 10, padding: '0.5rem 0.6rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                                    <div style={{ textAlign: 'center', flex: 1 }}>
                                                        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.35)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 1 }}>
                                                            {lang === 'ar' ? 'الاستلام' : lang === 'fr' ? 'Départ' : 'Start'}
                                                        </div>
                                                        <div style={{ fontWeight: 800, color: '#0055FF', fontSize: '0.68rem' }}>{startStr}</div>
                                                    </div>
                                                    <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}>→</div>
                                                    <div style={{ textAlign: 'center', flex: 1 }}>
                                                        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.35)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 1 }}>
                                                            {lang === 'ar' ? 'الإرجاع' : lang === 'fr' ? 'Retour' : 'Return'}
                                                        </div>
                                                        <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.68rem' }}>{endStr}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ background: 'rgba(0, 85, 255,0.05)', border: '1px dashed rgba(0, 85, 255,0.3)', borderRadius: 10, padding: '0.5rem 0.6rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.1rem' }}>{t('booking.total')}</div>
                                                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0055FF' }}>{formatPrice(bookingCar.price * bookingDays)} {currency}</div>
                                            </div>
                                        </div>
                                    );
                                })()}

                                <button
                                    onClick={() => {
                                        if (!customerName || !customerPhone) { alert(t('booking.error')); return; }
                                        const isPromo = db?.promoCars?.some((p: any) => L(p.name) === L(bookingCar?.name));
                                        const actualDays = Math.max(isPromo ? 5 : 1, bookingDays);
                                        const endD = new Date(bookingStartDate);
                                        endD.setDate(endD.getDate() + actualDays);
                                        const fmtDate = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                                        const msg = encodeURIComponent(t('booking.whatsapp')
                                            .replace('{car}', L(bookingCar.name))
                                            .replace('{name}', customerName)
                                            .replace('{phone}', customerPhone)
                                            .replace('{startDate}', fmtDate(new Date(bookingStartDate)))
                                            .replace('{endDate}', fmtDate(endD))
                                            .replace('{days}', bookingDays.toString())
                                            .replace('{price}', `${formatPrice(bookingCar.price * bookingDays)} ${currency}`)
                                        );
                                        const targetPhone = db?.socialLinks?.whatsapp || db.phones.phone1;
                                        window.open(`https://wa.me/${targetPhone}?text=${msg}`, '_blank');
                                        setBookingCar(null);
                                    }}
                                    style={{ padding: '0.6rem', borderRadius: 10, border: 'none', background: 'linear-gradient(45deg,#0033A0,#0055FF)', color: '#fff', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 6px 14px rgba(0, 85, 255,0.2)', transition: 'all 0.3s' }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = ''}
                                >
                                    {t('booking.submit')}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }


            {/* ═══════════════════ CAR FOR SALE DETAIL MODAL ═══════════════════ */}
            {
                selectedSaleCar && (() => {
                    const car = selectedSaleCar;
                    const phone = db?.socialLinks?.whatsapp || db?.phones?.phone1 || '';
                    const msg = encodeURIComponent(lang === 'ar'
                        ? `مرحبا! أود الاستفسار عن شراء سيارة ${typeof car.name === 'object' ? car.name.ar : car.name} (${car.year}) - ${car.salePrice?.toLocaleString()} درهم`
                        : `Bonjour! Je suis intéressé par l'achat de ${typeof car.name === 'object' ? car.name.fr : car.name} (${car.year}) - ${car.salePrice?.toLocaleString()} DH`);
                    const allImgs = [car.img, ...(car.images || [])].filter(Boolean);
                    const conditionMap: any = { excellent: lang === 'ar' ? 'ممتازة' : 'Excellent', good: lang === 'ar' ? 'جيدة' : 'Bon', fair: lang === 'ar' ? 'مقبولة' : 'Correct' };
                    return (
                        <div style={{
                            position: 'fixed', inset: 0, zIndex: 10020,
                            background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(15px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            padding: '1rem', animation: 'fadeIn 0.3s ease',
                        }} onClick={() => setSelectedSaleCar(null)}>
                            <div style={{
                                background: '#111', border: '1px solid rgba(34,197,94,0.2)',
                                borderRadius: 24, maxWidth: 800, width: '100%',
                                position: 'relative', boxShadow: '0 30px 60px rgba(0,0,0,0.8)',
                                maxHeight: '92vh', overflowY: 'auto',
                                animation: 'fadeInUp 0.4s ease'
                            }} onClick={e => e.stopPropagation()}>
                                {/* Close */}
                                <button onClick={() => setSelectedSaleCar(null)} style={{
                                    position: 'absolute', top: '1rem', right: '1rem', zIndex: 10,
                                    background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)',
                                    width: 36, height: 36, borderRadius: '50%', color: '#fff',
                                    fontSize: '1.1rem', cursor: 'pointer',
                                }}>✕</button>

                                {/* Hero Image */}
                                <div style={{ position: 'relative', height: 280 }}>
                                    {allImgs.length > 0 ? (
                                        <img src={allImgs[0].startsWith('http') ? allImgs[0] : IMAGE_BASE + allImgs[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontSize: '4rem' }}>🏷️</div>
                                    )}
                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #111 0%, transparent 60%)' }} />
                                    <div style={{
                                        position: 'absolute', top: 14, left: 14,
                                        background: 'linear-gradient(45deg, #15803d, #22c55e)',
                                        color: '#fff', padding: '5px 14px', borderRadius: 20,
                                        fontSize: '0.75rem', fontWeight: 900, letterSpacing: 1,
                                    }}>{lang === 'ar' ? '🏷️ للبيع' : '🏷️ À VENDRE'}</div>
                                    <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem' }}>
                                        <div style={{ fontWeight: 900, fontSize: '1.8rem', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{L(car.name)}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', fontWeight: 600 }}>{car.year} · {car.engineSize || ''}</div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div style={{ padding: '1.5rem 2rem 2rem' }}>
                                    {/* Price banner */}
                                    <div style={{
                                        background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(34,197,94,0.02))',
                                        border: '1px solid rgba(34,197,94,0.2)',
                                        borderRadius: 16, padding: '1rem 1.5rem',
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem'
                                    }}>
                                        <div>
                                            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 2 }}>{lang === 'ar' ? 'ثمن البيع' : 'Prix de vente'}</div>
                                            <div style={{ fontWeight: 900, fontSize: '2rem', color: '#22c55e' }}>{car.salePrice?.toLocaleString()} <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)' }}>DH</span></div>
                                        </div>
                                        <a href={`https://wa.me/${phone}?text=${msg}`} target="_blank" rel="noreferrer" style={{
                                            background: 'linear-gradient(45deg, #15803d, #22c55e)', color: '#fff',
                                            padding: '0.8rem 1.6rem', borderRadius: 12, textDecoration: 'none',
                                            fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px',
                                            boxShadow: '0 8px 20px rgba(34,197,94,0.3)', transition: 'all 0.2s'
                                        }}>
                                            📲 {lang === 'ar' ? 'استفسر عبر واتساب' : 'Contacter via WhatsApp'}
                                        </a>
                                    </div>

                                    {/* Description */}
                                    {typeof car.description === 'object' && car.description[lang] && (
                                        <p style={{ color: 'rgba(255,255,255,0.55)', lineHeight: 1.8, marginBottom: '1.5rem', fontSize: '0.95rem' }}>{car.description[lang]}</p>
                                    )}

                                    {/* Spec Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem', marginBottom: '1.5rem' }}>
                                        {[
                                            ['📏', lang === 'ar' ? 'الكيلومتراج' : 'Kilométrage', `${car.km?.toLocaleString()} km`],
                                            ['📅', lang === 'ar' ? 'سنة الموديل' : 'Année', car.year],
                                            ['⚙️', lang === 'ar' ? 'ناقل الحركة' : 'Transmission', car.transmission === 'auto' ? 'Automatique' : 'Manuelle'],
                                            ['⛽', lang === 'ar' ? 'الوقود' : 'Carburant', car.fuel === 'diesel' ? 'Diesel' : car.fuel === 'petrol' ? 'Essence' : 'Diesel/Essence'],
                                            ['🔧', lang === 'ar' ? 'المحرك' : 'Moteur', car.engineSize || '—'],
                                            ['✨', lang === 'ar' ? 'الحالة' : 'Condition', conditionMap[car.condition] || car.condition],
                                            ['👤', lang === 'ar' ? 'المالك' : 'Propriétaire', car.firstOwner ? (lang === 'ar' ? 'مالك أول' : '1ère main') : (lang === 'ar' ? 'مالك ثاني+' : '2ème main+')],
                                            ['📋', lang === 'ar' ? 'المراقبة التقنية' : 'CT', car.technicalControl ? '✅' : '❌'],
                                            ['👥', lang === 'ar' ? 'المقاعد' : 'Places', car.places || 5],
                                        ].map(([icon, label, value]) => (
                                            <div key={label as string} style={{
                                                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                                                borderRadius: 12, padding: '0.7rem 0.8rem',
                                            }}>
                                                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', fontWeight: 800, marginBottom: 3 }}>{icon} {label}</div>
                                                <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff' }}>{value}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Gallery thumbnails */}
                                    {allImgs.length > 1 && (
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', fontWeight: 800, marginBottom: '0.5rem' }}>📸 {lang === 'ar' ? 'صور إضافية' : 'Photos'} ({allImgs.length})</div>
                                            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                                                {allImgs.map((img: string, idx: number) => (
                                                    <img key={idx} src={img.startsWith('http') ? img : IMAGE_BASE + img} alt="" style={{
                                                        width: 90, height: 64, objectFit: 'cover', borderRadius: 10, flexShrink: 0,
                                                        border: '2px solid rgba(34,197,94,0.2)', cursor: 'pointer', transition: 'all 0.2s'
                                                    }}
                                                        onClick={() => { openGallery({ ...car, name: car.name }, idx); setSelectedSaleCar(null); }}
                                                        onMouseEnter={e => e.currentTarget.style.borderColor = '#22c55e'}
                                                        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(34,197,94,0.2)'}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* CTA Bottom */}
                                    <a href={`https://wa.me/${phone}?text=${msg}`} target="_blank" rel="noreferrer" style={{
                                        display: 'block', width: '100%', textAlign: 'center',
                                        background: 'linear-gradient(45deg, #15803d, #22c55e)', color: '#fff',
                                        padding: '0.9rem', borderRadius: 12, textDecoration: 'none',
                                        fontWeight: 900, fontSize: '1rem',
                                        boxShadow: '0 10px 24px rgba(34,197,94,0.25)', transition: 'all 0.2s'
                                    }}>📲 {lang === 'ar' ? 'أتصل الآن للشراء' : lang === 'fr' ? 'Appelez maintenant pour acheter' : 'Call now to buy'}</a>
                                </div>
                            </div>
                        </div>
                    );
                })()
            }

            {/* ═══════════════════ CSS KEYFRAMES & FONTS ═══════════════════ */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Inter:wght@400;600;700;900&display=swap');
                @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
                @keyframes spinRing { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
                @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.25} }
                @keyframes fadeIn { from{opacity:0} to{opacity:1} }
                @keyframes fadeInDown { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:none} }
                @keyframes fadeInRight { from{opacity:0;transform:translateX(24px)} to{opacity:1;transform:none} }
                @keyframes fadeInLeft { from{opacity:0;transform:translateX(-24px)} to{opacity:1;transform:none} }
                @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }
                @keyframes bounceSmall { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
                @keyframes marquee { 
                  0% { transform: ${t('dir') === 'rtl' ? 'translateX(-100%)' : 'translateX(100%)'} } 
                  100% { transform: ${t('dir') === 'rtl' ? 'translateX(100%)' : 'translateX(-100%)'} } 
                }
                @keyframes marqueeMobile { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }
                @keyframes glow { 0%,100%{ opacity: 1; transform: scale(1) } 50%{ opacity: 0.7; transform: scale(1.1) } }
                @keyframes slideIn { from{opacity:0;transform:scale(0.97)} to{opacity:1;transform:scale(1)} }
                @keyframes slideOutLeft { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(-40px)} }
                @keyframes slideOutRight { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(40px)} }
                * { box-sizing: border-box; margin: 0; padding: 0; }

                html { scroll-behavior: smooth; }
                body { overflow-x: hidden; font-family: ${t('font')}; }
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-track { background: #0a0a0a; }
                ::-webkit-scrollbar-thumb { background: #0055FF; border-radius: 3px; }

                /* ─── RESPONSIVE OVERRIDES ─── */
                .hide-on-mobile { display: block; }

                @media (max-width: 1024px) {
                  .hero-content { padding-top: 160px !important; }
                  .fleet-grid { grid-template-columns: repeat(3, 1fr) !important; }
                }

                @media (max-width: 1150px) {
                  .desktop-nav { display: none !important; }
                  .mobile-toggle { display: flex !important; }
                  .process-line { display: none; }
                  .hide-on-mobile { display: none !important; }
                  
                  section { padding: 3rem 0.8rem !important; }
                  .hero-section { height: auto !important; min-height: 100vh !important; display: block !important; }
                  .hero-content { padding: 140px 1.2rem 60px !important; text-align: center; max-width: 100% !important; margin: 0 auto; }
                  .hero-content p { margin: 1.5rem auto !important; font-size: 1rem !important; }
                  .hero-content .flex-container { justify-content: center !important; }
                  .hero-stats { justify-content: center !important; gap: 1.5rem !important; }
                  .hero-stats-container { position: relative !important; margin-top: 2rem !important; padding-bottom: 3rem !important; gap: 1rem !important; }
                  .hero-stats-container div div:first-of-type { font-size: 1.6rem !important; }
                  .hero-stats-container div div:last-of-type { font-size: 0.7rem !important; }
                  .hero-content { padding-bottom: 0 !important; }

                  .fleet-grid { grid-template-columns: 1fr 1fr !important; gap: 0.7rem !important; }
                  .fleet-card { flex-direction: column !important; padding: 0 !important; height: 100% !important; }
                  .fleet-card-img { width: 100% !important; height: 140px !important; }
                  .fleet-card-info { padding: 0.7rem !important; flex: 1 !important; display: flex !important; flex-direction: column !important; }
                  .fleet-card-info .header-flex { flex-direction: column !important; align-items: flex-start !important; gap: 4px !important; }
                  .fleet-card-info h3 { font-size: 0.82rem !important; min-height: 2.2em !important; display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; line-height: 1.15 !important; }
                  .fleet-card-info .avail-badge { font-size: 0.55rem !important; padding: 2px 8px !important; margin: 0 !important; width: fit-content !important; }
                  .fleet-card-info .avail-badge span { width: 6px !important; height: 6px !important; }
                  .fleet-card-info .stars-row { font-size: 0.65rem !important; margin-bottom: 4px !important; }
                  .fleet-card-info .specs-col { font-size: 0.65rem !important; gap: 2px !important; margin-bottom: 6px !important; }
                  .fleet-card-info .icons-row { font-size: 0.65rem !important; gap: 6px !important; margin-bottom: 8px !important; }
                  .fleet-card-info .price-row { margin-bottom: 8px !important; }
                  .fleet-card-info .price-row .price-label { font-size: 0.6rem !important; display: block !important; }
                  .fleet-card-info .price-row .price-val { font-size: 1.1rem !important; }
                  .fleet-card-info .price-row .price-unit { font-size: 0.6rem !important; }
                  .fleet-card-info .btn-row { gap: 4px !important; margin-top: auto !important; }
                  .fleet-card-info .btn-row button { padding: 0.5rem 0.4rem !important; font-size: 0.7rem !important; border-radius: 6px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; }
                  input[type="date"] { color-scheme: dark; }
                  
                  .services-grid { grid-template-columns: 1fr 1fr !important; }
                  .reviews-grid { grid-template-columns: 1fr !important; }
                   
                  .promo-modal-grid { grid-template-columns: 1fr 1fr !important; gap: 0.6rem !important; }
                  .promo-card { height: 100% !important; }
                  .promo-card-img { height: 130px !important; }
                  .promo-card-info { padding: 0.7rem !important; }
                  .promo-card-info h3 { font-size: 0.85rem !important; min-height: 2.4em !important; line-height: 1.2 !important; margin-bottom: 4px !important; display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; }
                  .promo-card-info p { font-size: 0.7rem !important; margin-bottom: 8px !important; }
                  .promo-card-info .promo-price-box { margin-bottom: 8px !important; gap: 4px !important; }
                  .promo-card-info .promo-price-box span:nth-of-type(2) { font-size: 1.1rem !important; }
                  .promo-card-info .promo-price-box span:nth-of-type(3) { font-size: 0.7rem !important; }
                  .promo-card-info .specs-box { display: none !important; }
                  .promo-card-info button { padding: 0.65rem !important; font-size: 0.75rem !important; margin-top: auto !important; }
                  .promo-badge { font-size: 0.5rem !important; padding: 2px 20px !important; top: 10px !important; right: -25px !important; }
                   
                  .why-us-flex { flex-direction: column !important; gap: 2.5rem !important; }
                  .why-us-flex > div { flex: 1 1 100% !important; }
                  
                  .modal-content { padding: 1.5rem 1rem !important; max-width: 95vw !important; }
                  .promo-modal-content { padding: 1.5rem 0.8rem !important; }
                  .promo-grid { grid-template-columns: 1fr !important; }
                  .search-age-field { display: none !important; }
                  .search-date-field { flex: 1 1 100% !important; border-right: none !important; border-bottom: 1px solid #ddd !important; padding: 1rem !important; }
                  .search-btn-field { flex: 1 1 100% !important; padding: 1.2rem !important; }
                }

                /* ─── PHONE-SPECIFIC OVERRIDES (≤600px) ─── */
                @media (max-width: 600px) {
                  section { padding: 2.5rem 0.6rem !important; }
                  
                  .hero-content { padding: 120px 1rem 40px !important; }
                  .hero-content h1 { font-size: 2.2rem !important; letter-spacing: 0 !important; }
                  .hero-content p { font-size: 0.9rem !important; margin-bottom: 2rem !important; }
                  .hero-stats-container { gap: 0.8rem !important; padding: 1.5rem 0.5rem !important; }
                  .hero-stats-container > div { gap: 0.8rem !important; }
                  .hero-stats-container div div:first-of-type { font-size: 1.4rem !important; }
                  .hero-stats-container div div:last-of-type { font-size: 0.65rem !important; }
                  
                  .fleet-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 0.5rem !important; max-width: 100% !important; margin: 0 !important; }
                  .fleet-card { border-radius: 12px !important; }
                  .fleet-card-img { height: 110px !important; }
                  .fleet-card-info { padding: 0.5rem !important; }
                  .fleet-card-info h3 { font-size: 0.8rem !important; min-height: 2.2em !important; -webkit-line-clamp: 2 !important; overflow: hidden !important; text-overflow: ellipsis !important; line-height: 1.2 !important; margin-bottom: 4px !important; }
                  .fleet-card-info .avail-badge { font-size: 0.55rem !important; padding: 2px 6px !important; top: 8px !important; right: 8px !important; }
                  .fleet-card-info .avail-badge span { width: 5px !important; height: 5px !important; }
                  .fleet-card-info .stars-row { font-size: 0.6rem !important; margin-bottom: 4px !important; }
                  .fleet-card-info .specs-col { font-size: 0.65rem !important; gap: 2px !important; margin-bottom: 6px !important; }
                  .fleet-card-info .icons-row { font-size: 0.65rem !important; gap: 6px !important; margin-bottom: 6px !important; }
                  .fleet-card-info .price-row .price-label { font-size: 0.6rem !important; }
                  .fleet-card-info .price-row .price-val { font-size: 1rem !important; }
                  .fleet-card-info .price-row .price-unit { font-size: 0.6rem !important; }
                  .fleet-card-info .btn-row { gap: 4px !important; flex-direction: column !important; }
                  .fleet-card-info .btn-row button { padding: 0.4rem !important; font-size: 0.7rem !important; border-radius: 6px !important; height: auto !important; width: 100% !important; }
                  
                  .promo-modal-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 0.5rem !important; max-width: 100% !important; margin: 0 !important; }
                  .promo-card-img { height: 100px !important; }
                  .promo-card-info { padding: 0.5rem !important; }
                  .promo-card-info h3 { font-size: 0.75rem !important; min-height: 2.2em !important; margin-bottom: 4px !important; }
                  .promo-card-info button { padding: 0.5rem !important; font-size: 0.7rem !important; }

                  .services-grid { grid-template-columns: 1fr !important; }
                  
                  .why-us-flex { gap: 2rem !important; }
                  .why-us-flex > div:first-child { padding: 0 0.5rem !important; }
                  
                  h2 { font-size: 1.6rem !important; }
                }

                /* ─── VERY SMALL PHONES (≤420px) ─── */
                @media (max-width: 420px) {
                  .hero-content h1 { font-size: 1.8rem !important; }
                  .hero-content p { font-size: 0.82rem !important; }
                  h2 { font-size: 1.4rem !important; }
                  
                  .fleet-card-img { height: 180px !important; }
                  .fleet-card-info { padding: 0.8rem !important; }
                  .fleet-card-info h3 { font-size: 0.92rem !important; }
                  .fleet-card-info .btn-row button { font-size: 0.75rem !important; height: 38px !important; }
                  
                  .floating-wa { width: 48px !important; height: 48px !important; bottom: 1.2rem !important; right: 1rem !important; }
                }

                @media (min-width: 1200px) {
                  .fleet-grid { grid-template-columns: repeat(4, 1fr) !important; }
                  .promo-modal-grid { grid-template-columns: repeat(4, 1fr) !important; }
                }

                @keyframes pulseGreen {
                  0% { box-shadow: 0 0 0 0 rgba(19, 115, 51, 0.7); }
                  70% { box-shadow: 0 0 0 6px rgba(19, 115, 51, 0); }
                  100% { box-shadow: 0 0 0 0 rgba(19, 115, 51, 0); }
                }

                @keyframes pulseText {
                  0% { opacity: 1; transform: scale(1); }
                  50% { opacity: 0.8; transform: scale(1.02); }
                  100% { opacity: 1; transform: scale(1); }
                }

                @keyframes slideInRight {
                  from { transform: translateX(100%); opacity: 0; }
                  to { transform: translateX(0); opacity: 1; }
                }

                @keyframes shimmer {
                  0% { background-position: 100% 0; }
                  100% { background-position: -100% 0; }
                }

                .shimmer-bg {
                  animation: shimmer 3s linear infinite;
                }

                @keyframes fadeIn {
                  from { opacity: 0; }
                  to { opacity: 1; }
                }

                @keyframes pulse {
                  0% { transform: scale(1); opacity: 1; }
                  50% { transform: scale(1.1); opacity: 0.8; }
                  100% { transform: scale(1); opacity: 1; }
                }

                @keyframes bounceSmall {
                  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
                  40% { transform: translateY(-4px); }
                  60% { transform: translateY(-2px); }
                }

                @keyframes greenGlowPulse {
                    0% { box-shadow: 0 0 10px rgba(34,197,94,0.2); border-color: rgba(34,197,94,0.4); }
                    50% { box-shadow: 0 0 25px rgba(34,197,94,0.6); border-color: rgba(34,197,94,0.8); }
                    100% { box-shadow: 0 0 10px rgba(34,197,94,0.2); border-color: rgba(34,197,94,0.4); }
                }

            `}</style>

        </div>
    );
}
