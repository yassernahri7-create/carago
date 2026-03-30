import { useEffect, useRef, useState } from 'react';
import { Instagram, Facebook, Menu, X, ChevronDown, Phone, ShieldCheck, Zap, Globe, Clock, LayoutDashboard, History, Settings, User, Heart, MessageCircle, Share2, PlusCircle, Search } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import logo from './assets/logo.webp';
import g63Image from './assets/g63.webp';
import { TRANSLATIONS, SERVICES, TESTIMONIALS, PROCESS, FAQS, SPEC_MAP, NC_API, IMAGE_BASE, EMPTY_DB, fetchJsonWithTimeout } from './constants';
import { getBookingAgencies, getBrandName, getBrandTagline, getLocationLabel, getSiteSettings } from './siteSettings';
import BookingFlow from './BookingFlow';

// Motion Variants
const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1
        }
    }
};

const navLinkVariants = {
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};







































































































































































































































































































































































/* ─── SCROLL EVENTS & DATA FETCHING ─── */
function CarImageSlider({ mainImg, extraImages }: { mainImg: string, extraImages?: string[] }) {
    const allImages = [mainImg, ...(extraImages || [])].filter(Boolean);
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (allImages.length <= 1) return;
        const itv = setInterval(() => {
            setIndex(prev => (prev + 1) % allImages.length);
        }, 3000); // cycle every 3 seconds
        return () => clearInterval(itv);
    }, [allImages.length]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            {allImages.map((src, i) => (
                <img
                    key={src}
                    src={src.startsWith('http') ? src : IMAGE_BASE + src}
                    alt="car"
                    style={{
                        position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                        opacity: i === index ? 1 : 0,
                        transition: 'opacity 1s ease-in-out',
                    }}
                />
            ))}
        </div>
    );
}

















export default function NourCoches({ carSlug }: { carSlug?: string }) {
    const [scrollY, setScrollY] = useState(0);
    const [navSolid, setNavSolid] = useState(false);
    const [navVisible, setNavVisible] = useState(true);
    const lastScrollY = useRef(0);
    const [hovered, setHovered] = useState<number | null>(null);
    const [selectedSaleCar, setSelectedSaleCar] = useState<any>(null);
    const [galleryCar, setGalleryCar] = useState<any>(null);
    const [bookingCar, setBookingCar] = useState<any>(null);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [bookingDays, setBookingDays] = useState(1);
    const [currentImgIndex, setCurrentImgIndex] = useState(0);
    const [gallerySliding, setGallerySliding] = useState<'left' | 'right' | null>(null);
    const touchStartX = useRef<number>(0);
    const [bookingStartDate, setBookingStartDate] = useState(() => {
        const d = new Date(); d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    });
    const [bookingAge, setBookingAge] = useState('24');
    const [testimonialIndex, setTestimonialIndex] = useState(0);
    const openGenericBooking = () => {
        setBookingCar({ name: t('booking.generic'), price: 0 });
        setBookingDays(1);
        setCustomerName('');
        setCustomerPhone('');
    };
    const [db, setDb] = useState<any>(null);
    const [lang, setLang] = useState<'ar' | 'fr' | 'en'>(() => {
        const saved = localStorage.getItem('nc_lang');
        if (saved && (saved === 'ar' || saved === 'fr' || saved === 'en')) return saved as any;

        // Auto-detect browser language
        const browserLang = navigator.language.toLowerCase();
        if (browserLang.startsWith('ar')) return 'ar';
        if (browserLang.startsWith('fr')) return 'fr';
        // Default to English if not Arabic or French
        return 'en';
    });
    const [currency, setCurrency] = useState<'MAD' | 'EUR'>('MAD');
    const [eurRate, setEurRate] = useState<number>(10.8);

    useEffect(() => {
        fetch('https://open.er-api.com/v6/latest/EUR')
            .then(r => r.json())
            .then(d => { if (d?.rates?.MAD) setEurRate(d.rates.MAD); })
            .catch(() => { });
    }, []);

    useEffect(() => {
        const reviewTimer = window.setInterval(() => {
            setTestimonialIndex((current) => (current + 1) % TESTIMONIALS.length);
        }, 5200);

        return () => {
            window.clearInterval(reviewTimer);
        };
    }, []);

    const formatPrice = (price: number) => {
        if (currency === 'EUR') return Math.round(price / eurRate).toString();
        return price.toString();
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const heroRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

    const settings = getSiteSettings(db);
    const brandName = getBrandName(settings, lang);
    const brandTagline = getBrandTagline(settings, lang);
    const locationLabel = getLocationLabel(settings, lang);
    const bookingAgencies = getBookingAgencies(settings, lang);
    const resolveSettingImage = (url: string, fallback: string) => url ? (url.startsWith('http') ? url : IMAGE_BASE + url) : fallback;
    const brandLogo = resolveSettingImage(settings.logoUrl, logo);
    const heroImage = resolveSettingImage(settings.heroImageUrl, g63Image);

    const t = (path: string) => {
        const keys = path.split('.');
        let current: any = TRANSLATIONS[lang];
        for (const key of keys) {
            if (current[key] === undefined) return path;
            current = current[key];
        }

        if (typeof current === 'string') {
            return current
                .replace(/Saadcoches/g, settings.brandName)
                .replace(/سعدكوشيس/g, settings.brandNameAr || settings.brandName)
                .replace(/Tangier/g, settings.city)
                .replace(/Tanger/g, settings.city)
                .replace(/طنجة/g, settings.cityAr || settings.city)
                .replace(/Morocco/g, settings.country)
                .replace(/Maroc/g, settings.country)
                .replace(/المغرب/g, settings.countryAr || settings.country);
        }

        return current;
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

    const homepageLuxuryCars = Array.isArray(db?.luxuryCars) ? db.luxuryCars.slice(0, 3) : [];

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
                    setBookingCar(car);
                }
            }
        }
    }, [db, carSlug]);

    const syncCarUrl = (car: any | null) => {
        if (car && car.slug) {
            window.history.pushState(null, '', `/cars/${car.slug}`);
        } else {
            window.history.pushState(null, '', '/');
        }
    };

    useEffect(() => {
        // Scroll logic (Smart Navbar: hide on scroll down, show on scroll up)
        const onScroll = () => {
            const currentScrollY = window.scrollY;

            // Solid background check
            setNavSolid(currentScrollY > 80);

            // Visibility check (hide if scrolling down and past threshold)
            if (currentScrollY > lastScrollY.current && currentScrollY > 120) {
                setNavVisible(false);
            } else {
                setNavVisible(true);
            }

            lastScrollY.current = currentScrollY;
            setScrollY(currentScrollY);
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

    const scrollToSection = (sectionId: string, behavior: ScrollBehavior = 'smooth') => {
        const element = document.getElementById(sectionId);
        if (!element) return false;
        element.scrollIntoView({ behavior, block: 'start' });
        return true;
    };

    useEffect(() => {
        const scrollFromHash = () => {
            const hash = window.location.hash.replace('#', '').trim();
            if (!hash) return;
            window.setTimeout(() => {
                scrollToSection(hash, 'smooth');
            }, 120);
        };

        scrollFromHash();
        window.addEventListener('hashchange', scrollFromHash);
        return () => window.removeEventListener('hashchange', scrollFromHash);
    }, [db]);

    const handleSectionNavigation = (sectionId: string, options?: { closeMobileMenu?: boolean }) => {
        if (options?.closeMobileMenu) {
            setMobileMenuOpen(false);
        }

        if (sectionId === 'forsale') {
            window.location.href = '/for-sale';
            return;
        }

        if (window.location.pathname !== '/') {
            window.location.href = `/#${sectionId}`;
            return;
        }

        window.history.replaceState(null, '', `/#${sectionId}`);
        scrollToSection(sectionId, 'smooth');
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
                    <img src={brandLogo} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 10px rgba(0, 85, 255,0.4))' }} />
                </div>

                <h1 style={{
                    fontWeight: 900,
                    fontSize: '2.2rem',
                    letterSpacing: '1px',
                    marginBottom: '0.4rem',
                    lineHeight: 1.2,
                    textTransform: 'uppercase'
                }}>
                    {brandName}
                </h1>

                <div style={{
                    fontSize: '0.7rem',
                    letterSpacing: '4px',
                    color: 'rgba(255,255,255,0.4)',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    marginBottom: '2.5rem'
                }}>
                    {brandTagline} {locationLabel ? `- ${locationLabel}` : ''}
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
    const WA_MSG = encodeURIComponent(
        lang === 'ar'
            ? `مرحبا ${brandName}! أود حجز سيارة. ما هي المواعيد المتاحة؟`
            : lang === 'fr'
                ? `Bonjour ${brandName} ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?`
                : `Hello ${brandName}! I want to book a car. What are your availability options?`
    );
    const whatsappPhone = db?.socialLinks?.whatsapp || db?.phones?.phone1 || '';
    const WA = (phone = whatsappPhone) => phone ? `https://wa.me/${phone}?text=${WA_MSG}` : '#';
    const IG = db?.socialLinks?.instagram || '#';
    const FB = db?.socialLinks?.facebook || '#';
    const hasInstagram = IG !== '#';
    const hasFacebook = FB !== '#';

    return (
        <div dir={t('dir')} className="public-shell" style={{
            color: '#fff',
            fontFamily: t('font')
        }}>
            {/* Scroll Progress Bar */}
            <motion.div
                style={{
                    position: 'fixed', top: 0, left: 0, right: 0, height: 3,
                    background: 'linear-gradient(90deg, var(--primary), #4D88FF)',
                    zIndex: 99999,
                    scaleX,
                    transformOrigin: 'left'
                }}
            />
            {/* Dedicated fixed background div for scroll performance */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                zIndex: -1,
                backgroundImage: `linear-gradient(rgba(2, 8, 20, 0.82), rgba(2, 8, 20, 0.82)), url(${heroImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                pointerEvents: 'none',
                willChange: 'transform'
            }} />
            {/* Removed dbError banner */}
                        <nav className="site-nav" style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9991,
                background: navSolid ? 'rgba(8,8,8,0.92)' : 'transparent',
                backdropFilter: navSolid ? 'blur(20px) saturate(180%)' : 'none',
                borderBottom: navSolid ? '1px solid rgba(0, 85, 255, 0.15)' : 'none',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
                opacity: navVisible ? 1 : 0,
                boxShadow: navSolid ? '0 10px 30px -10px rgba(0,0,0,0.5)' : 'none'
            }}>
                <div className="site-nav-inner" style={{ 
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
                        className="nav-brand-link"
                        href="/" 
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
                            <img src={brandLogo} alt={brandName} style={{ width: '90%', height: '90%', objectFit: 'contain' }} />
                        </motion.div>
                        <div className="nav-brand-copy" style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                            <span className="nav-brand-name" style={{ fontWeight: 900, fontSize: '1.4rem', color: '#fff', letterSpacing: '0.5px' }}>
                                {brandName}
                            </span>
                            <span className="nav-brand-subtitle" style={{ fontSize: '0.6rem', color: '#0055FF', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px' }}>
                                Luxury Mobility
                            </span>
                        </div>
                    </motion.a>

                    <div className="nav-desktop-tools" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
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
                                { label: t('nav.fleet'), href: '/fleet', variant: 'fleet' },
                                ...(settings.luxuryEnabled ? [{ label: lang === 'fr' ? 'LUXE' : 'LUXURY', href: '/luxury', variant: 'luxury' }] : []),
                                ...(db?.promoCars?.length > 0 ? [{ label: '🔥 PROMO', href: '/promos', variant: 'promo' }] : []),
                                ...(db?.carsForSale?.length > 0 ? [{ label: lang === 'ar' ? '🟢 للبيع' : '🟢 FOR SALE', href: '/for-sale', variant: 'sale' }] : []),
                                { label: t('nav.blog'), href: '/blog', variant: 'default' },
                                { label: t('nav.services'), href: '/#services', variant: 'default' },
                                { label: t('nav.reviews'), href: '/#avis', variant: 'default' },
                                { label: t('nav.contact'), href: '/contact', variant: 'default' }
                            ].map(({ label, href, variant }) => {
                                const isSpecial = variant !== 'default';
                                return (
                                    <motion.a 
                                        key={label}
                                        href={href}
                                        onClick={(event) => {
                                            if (typeof href === 'string' && href.startsWith('/#')) {
                                                event.preventDefault();
                                                handleSectionNavigation(href.replace('/#', '').replace('#', ''));
                                            }
                                        }}
                                        variants={{
                                            hidden: { opacity: 0, y: -10 },
                                            visible: { opacity: 1, y: 0 }
                                        }}
                                        whileHover={{ y: -2 }}
                                        style={{
                                            color: variant === 'promo' ? '#fca5a5' : variant === 'sale' ? '#4ade80' : variant === 'fleet' ? '#93c5fd' : variant === 'luxury' ? '#f5d97a' : 'rgba(255,255,255,0.8)',
                                            textDecoration: 'none',
                                            fontSize: '0.9rem',
                                            fontWeight: isSpecial ? 900 : 600,
                                            padding: isSpecial ? '8px 14px' : '8px 16px',
                                            borderRadius: '999px',
                                            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                                            background: variant === 'promo'
                                                ? 'rgba(239,68,68,0.12)'
                                                : variant === 'sale'
                                                    ? 'rgba(74, 222, 128, 0.1)'
                                                    : variant === 'fleet'
                                                        ? 'rgba(0,85,255,0.12)'
                                                        : variant === 'luxury'
                                                            ? 'rgba(212,175,55,0.12)'
                                                            : 'transparent',
                                            border: variant === 'promo'
                                                ? '1px solid rgba(239,68,68,0.28)'
                                                : variant === 'sale'
                                                    ? '1px solid rgba(74, 222, 128, 0.2)'
                                                    : variant === 'fleet'
                                                        ? '1px solid rgba(147,197,253,0.2)'
                                                        : variant === 'luxury'
                                                            ? '1px solid rgba(212,175,55,0.28)'
                                                            : 'none',
                                            animation: variant === 'promo' ? 'pulse 2.6s infinite' : variant === 'sale' ? 'greenGlowPulse 4s infinite' : variant === 'fleet' ? 'pulseText 3s infinite' : variant === 'luxury' ? 'pulseText 3s infinite' : 'none'
                                        }}
                                        onMouseEnter={e => {
                                            if (variant === 'promo') e.currentTarget.style.background = 'rgba(239,68,68,0.2)';
                                            else if (variant === 'sale') e.currentTarget.style.background = 'rgba(74, 222, 128, 0.2)';
                                            else if (variant === 'fleet') e.currentTarget.style.background = 'rgba(0,85,255,0.2)';
                                            else if (variant === 'luxury') e.currentTarget.style.background = 'rgba(212,175,55,0.2)';
                                            else e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                        }}
                                        onMouseLeave={e => {
                                            if (variant === 'promo') e.currentTarget.style.background = 'rgba(239,68,68,0.12)';
                                            else if (variant === 'sale') e.currentTarget.style.background = 'rgba(74, 222, 128, 0.1)';
                                            else if (variant === 'fleet') e.currentTarget.style.background = 'rgba(0,85,255,0.12)';
                                            else if (variant === 'luxury') e.currentTarget.style.background = 'rgba(212,175,55,0.12)';
                                            else e.currentTarget.style.background = 'transparent';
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
                            onClick={() => { window.location.href = '/fleet'; }}
                            style={{
                                background: 'linear-gradient(135deg, #0055FF, #3b82f6, #22a3ff)',
                                color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '14px',
                                fontWeight: 900, fontSize: '0.9rem', cursor: 'pointer', letterSpacing: '0.5px',
                                display: 'inline-flex', alignItems: 'center', gap: '0.5rem'
                            }}
                        >
                            <span style={{ display: 'inline-block', animation: 'float 2.4s ease-in-out infinite' }}>✦</span>
                            <span>{lang === 'ar' ? 'اكتشف أسطولنا' : lang === 'fr' ? 'Notre flotte' : 'Our Fleet'}</span>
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
            </nav>

            {/* Mobile Menu Drawer (Outside Nav to stay fixed) */}
            {
                mobileMenuOpen && (
                    <div className="mobile-menu-drawer" style={{
                        position: 'fixed', inset: 0, zIndex: 10000,
                        background: '#040404',
                        padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column',
                        animation: 'slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                        overflowY: 'auto'
                    }}>
                        {/* TOP BAR */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                            <img src={brandLogo} alt={brandName} style={{ height: 35, objectFit: 'contain' }} />
                            <button onClick={() => setMobileMenuOpen(false)} style={{
                                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                width: 44, height: 44, borderRadius: 14, color: '#fff', fontSize: '1.4rem',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>✕</button>
                        </div>

                        <div className="faq-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            {[
                                { label: t('nav.fleet'), href: '/fleet', emoji: '✦', variant: 'fleet' },
                                ...(settings.luxuryEnabled ? [{ label: lang === 'fr' ? 'LUXE' : 'LUXURY', href: '/luxury', emoji: 'LX', variant: 'luxury' }] : []),
                                ...(db?.promoCars?.length > 0 ? [{ label: '🔥 PROMO', href: '/promos', emoji: '🔥', variant: 'promo' }] : []),
                                ...(db?.carsForSale?.length > 0 ? [{ label: lang === 'ar' ? '🟢 للبيع' : lang === 'fr' ? '🟢 À VENDRE' : '🟢 FOR SALE', href: '/for-sale', emoji: '🟢', variant: 'sale' }] : []),
                                { label: t('nav.blog'), href: '/blog', emoji: '📚', variant: 'default' },
                                { label: t('nav.services'), href: '/#services', emoji: '⚙️', variant: 'default' },
                                { label: t('nav.reviews'), href: '/#avis', emoji: '⭐', variant: 'default' },
                                { label: t('nav.contact'), href: '/contact', emoji: '📍', variant: 'default' }
                            ].map(({ label, href, emoji, variant }) => {
                                const isSpecial = variant !== 'default';
                                return (
                                    <a key={label} href={href} onClick={(event) => {
                                        if (typeof href === 'string' && href.startsWith('/#')) {
                                            event.preventDefault();
                                            handleSectionNavigation(href.replace('/#', '').replace('#', ''), { closeMobileMenu: true });
                                            return;
                                        }
                                        setMobileMenuOpen(false);
                                    }} style={{
                                        color: variant === 'promo' ? '#fca5a5' : variant === 'sale' ? '#4ade80' : variant === 'fleet' ? '#93c5fd' : variant === 'luxury' ? '#f5d97a' : '#fff', textDecoration: 'none', fontSize: '1.4rem', fontWeight: isSpecial ? 900 : 800,
                                        padding: '1rem', borderRadius: 20,
                                        background: variant === 'promo' ? 'rgba(239,68,68,0.12)' : variant === 'sale' ? 'rgba(34,197,94,0.12)' : variant === 'fleet' ? 'rgba(0,85,255,0.12)' : variant === 'luxury' ? 'rgba(212,175,55,0.12)' : 'rgba(255,255,255,0.03)',
                                        display: 'flex', alignItems: 'center', gap: '16px',
                                        border: variant === 'promo' ? '1px solid rgba(239,68,68,0.4)' : variant === 'sale' ? '1px solid rgba(34,197,94,0.4)' : variant === 'fleet' ? '1px solid rgba(0,85,255,0.34)' : variant === 'luxury' ? '1px solid rgba(212,175,55,0.34)' : '1px solid rgba(255,255,255,0.02)',
                                        animation: variant === 'promo' ? 'pulse 2.8s infinite' : variant === 'sale' ? 'greenGlowPulse 4s infinite' : variant === 'fleet' ? 'pulseText 3s infinite' : variant === 'luxury' ? 'pulseText 3s infinite' : 'none',
                                        boxShadow: isSpecial ? '0 5px 20px rgba(0,0,0,0.14)' : 'none'
                                    }}>
                                        <span style={{ fontSize: '1.6rem' }}>{emoji}</span>
                                        {label}
                                    </a>
                                );
                            })}

                            {/* Promo Button in Mobile Menu */}

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '1rem 0' }} />

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                {/* Currency Switcher Mobile */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <label style={{ fontSize: '0.7rem', color: '#666', fontWeight: 800, textTransform: 'uppercase', paddingLeft: 4 }}>💵 {lang === 'ar' ? 'العملة' : 'Devise'}</label>
                                    <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '0.7rem', position: 'relative', border: '1px solid rgba(255,255,255,0.08)' }}>
                                        <select
                                            value={currency}
                                            onChange={e => setCurrency(e.target.value as any)}
                                            style={{
                                                background: 'transparent', color: '#fff', border: 'none',
                                                fontWeight: 900, fontSize: '0.9rem', cursor: 'pointer', width: '100%',
                                                appearance: 'none', outline: 'none', textAlign: 'center',
                                                fontFamily: 'inherit'
                                            }}
                                        >
                                            <option value="MAD" style={{ background: '#111', color: '#fff' }}>MAD (DH)</option>
                                            <option value="EUR" style={{ background: '#111', color: '#fff' }}>EUR (€)</option>
                                        </select>
                                        <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0055FF', fontSize: '0.6rem' }}>▼</span>
                                    </div>
                                </div>

                                {/* Language Switcher Mobile */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <label style={{ fontSize: '0.7rem', color: '#666', fontWeight: 800, textTransform: 'uppercase', paddingLeft: 4 }}>🌍 {lang === 'ar' ? 'اللغة' : 'Langue'}</label>
                                    <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                                        {(['ar', 'fr', 'en'] as const).map((l) => (
                                            <button
                                                key={l}
                                                onClick={() => setLang(l)}
                                                style={{
                                                    flex: 1, background: lang === l ? '#0055FF' : 'transparent',
                                                    color: '#fff', border: 'none',
                                                    padding: '0.6rem 0', borderRadius: 8, fontWeight: 900, textTransform: 'uppercase',
                                                    fontSize: '0.65rem'
                                                }}>
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div style={{ marginTop: 'auto', paddingTop: '3rem', textAlign: 'center' }}>
                            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                                Premium Service • {new Date().getFullYear()}
                            </p>
                        </div>
                    </div>
                )
            }

            {/* ═══════════════════ HERO ═══════════════════ */}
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
                
                <div className="container-wide hero-content" style={{ position: 'relative', zIndex: 2, padding: '160px 2rem' }}>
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
                            
                            {/* Scroll Indicator */}
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.5, duration: 1 }}
                                style={{ 
                                    opacity: scrollY > 100 ? 0 : 1, transition: 'opacity 0.5s ease',
                                    marginBottom: '3rem'
                                }}
                            >
                                <div style={{ 
                                    width: 1, height: 40, background: 'linear-gradient(to bottom, var(--primary), transparent)',
                                    margin: '0 auto 1rem'
                                }} />
                                <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 3 }}>
                                    {lang === 'ar' ? 'اكتشف الأسطول' : 'Explore Fleet'}
                                </span>
                            </motion.div>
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
                                <div className="search-date-field" style={{ flex: 1, padding: '1.2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
                                <div className="search-age-field" style={{ flex: 1, padding: '1.2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
                                className="magnetic-button search-btn-field"
                                style={{ borderRadius: '18px', padding: '0 3rem', height: 'auto', flex: 1, minWidth: 200 }}
                            >
                                {lang === 'ar' ? 'بحث الآن' : 'Search Now'}
                            </button>
                        </motion.div>

                        {/* CTA Group */}
                        <motion.div 
                            className="flex-container"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}
                        >
                            <button
                                onClick={openGenericBooking}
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
                <div className="hero-stats-container" style={{ position: 'absolute', bottom: '40px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '4rem', zIndex: 3 }}>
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
            </section>

            {/* ═══════════════════ WHY US ═══════════════════ */}
            <section className="section-padding" style={{ background: "#050505", borderTop: "1px solid var(--glass-border)" }}>
                <div className="why-us-flex container-wide" style={{ display: "flex", gap: "4rem", flexWrap: "wrap", alignItems: "center" }}>
                    <div style={{ flex: '1 1 500px' }}>
                        <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('whyUs.title')} —</div>
                        <h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)", marginBottom: '1.5rem', lineHeight: 1.2  }}>
                            {t('whyUs.subtitle1')}<br />
                            <span style={{ background: 'linear-gradient(90deg,#0033A0,#0055FF)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('whyUs.subtitle2')}</span>
                        </h2>
                        <p className="section-lead" style={{ margin: '0 0 2.5rem' }}>
                            {t('whyUs.desc')}
                        </p>
                        <div className="why-us-metrics" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            {[
                                [t('whyUs.cars'), '50+'],
                                [t('whyUs.clients'), '3000+'],
                                [t('whyUs.support'), '24/7'],
                                [t('whyUs.rating'), '4.9/5']
                            ].map(([l, v]) => (
                                <div key={l} className="why-us-metric">
                                    <div style={{ fontWeight: 900, fontSize: '1.5rem', color: '#0055FF', marginBottom: 4 }}>{v}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{l}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ flex: '1 1 400px', position: 'relative' }}>
                        <div className="why-us-media" style={{ position: 'relative', borderRadius: 30, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', aspectRatio: '4 / 3', background: '#091224' }}>
                            <img src={g63Image} alt="premium luxury suv" loading="lazy" decoding="async" width={1600} height={1200} style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }} />
                        </div>
                        <div className="why-us-badge" style={{ position: 'absolute', bottom: -20, left: t('dir') === 'rtl' ? 'auto' : -20, right: t('dir') === 'rtl' ? -20 : 'auto', background: 'linear-gradient(45deg,#0033A0,#0055FF)', padding: '1.5rem 2rem', borderRadius: 20, boxShadow: '0 20px 40px rgba(0, 85, 255,0.3)', color: '#fff', fontWeight: 900, fontSize: '1.2rem' }}>
                            {lang === 'ar' ? 'منذ 2019' : 'Since 2019'}
                        </div>
                    </div>
                </div>
            </section>

            {settings.luxuryEnabled && homepageLuxuryCars.length > 0 && (
            <section className="section-padding" style={{ background: '#060606', borderTop: '1px solid rgba(212,175,55,0.08)' }}>
                <div className="container-wide">
                    <div className="section-heading" style={{ marginBottom: '3.5rem' }}>
                        <div style={{ color: '#d4af37', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
                            — {lang === 'ar' ? 'السيارات الفاخرة' : lang === 'fr' ? 'Collection Luxe' : 'Luxury Collection'} —
                        </div>
                        <h2 className="hero-title" style={{ fontWeight: 900, fontSize: 'clamp(2.2rem, 4.8vw, 3.7rem)', marginBottom: '1rem' }}>
                            {lang === 'ar' ? 'اكتشف' : lang === 'fr' ? 'Decouvrez notre' : 'Discover our'}{' '}
                            <span style={{ background: 'linear-gradient(90deg,#d4af37,#f5d97a)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {lang === 'ar' ? 'المجموعة الفاخرة' : lang === 'fr' ? 'selection premium' : 'premium selection'}
                            </span>
                        </h2>
                        <p className="section-lead" style={{ maxWidth: 780 }}>
                            {lang === 'ar'
                                ? 'كل سيارة تضيفها ضمن قسم Luxury في لوحة الإدارة ستظهر هنا مباشرة وفي صفحة /luxury.'
                                : lang === 'fr'
                                    ? 'Chaque voiture ajoutee dans la section Luxury de l’admin apparait ici automatiquement et sur /luxury.'
                                    : 'Every car added to the Luxury section in admin appears here automatically and on /luxury.'}
                        </p>
                        <motion.a
                            href="/luxury#collection"
                            whileHover={{ y: -4, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="homepage-luxury-cta"
                            style={{
                                marginTop: '1.4rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.85rem',
                                textDecoration: 'none',
                                color: '#1a1200',
                                background: 'linear-gradient(135deg, #d4af37 0%, #f5d97a 48%, #c79116 100%)',
                                padding: '1rem 1.45rem',
                                borderRadius: 999,
                                fontWeight: 900,
                                fontSize: '0.98rem',
                                boxShadow: '0 22px 50px -18px rgba(212, 175, 55, 0.55)',
                                border: '1px solid rgba(255,255,255,0.24)'
                            }}
                        >
                            <span
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'rgba(255,255,255,0.28)',
                                    animation: 'float 2.4s ease-in-out infinite'
                                }}
                            >
                                ★
                            </span>
                            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                                <span style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.72 }}>
                                    {lang === 'ar' ? 'فاخر' : lang === 'fr' ? 'Luxe' : 'Luxury'}
                                </span>
                                <span>
                                    {lang === 'ar' ? 'اختر السيارة واحجز الآن' : lang === 'fr' ? 'Choisir la voiture et reserver' : 'Choose your car and reserve now'}
                                </span>
                            </span>
                            <span style={{ fontSize: '1rem', fontWeight: 900 }}>→</span>
                        </motion.a>
                    </div>

                    <div className="homepage-luxury-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
                        {homepageLuxuryCars.map((car: any) => {
                            const imageUrl = car?.img ? (car.img.startsWith('http') ? car.img : IMAGE_BASE + car.img) : g63Image;
                            return (
                                <a
                                    key={car.id}
                                    href="/luxury"
                                    className="homepage-luxury-card"
                                    style={{
                                        textDecoration: 'none',
                                        color: '#fff',
                                        borderRadius: 24,
                                        overflow: 'hidden',
                                        border: '1px solid rgba(212,175,55,0.16)',
                                        background: 'linear-gradient(180deg, rgba(18,18,18,0.96), rgba(9,9,9,0.98))',
                                        boxShadow: '0 24px 44px rgba(0,0,0,0.28)'
                                    }}
                                >
                                    <div style={{ position: 'relative', aspectRatio: '4 / 3', background: '#0d0d0d' }}>
                                        <img src={imageUrl} alt={L(car.name)} loading="lazy" decoding="async" width={1600} height={1200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        <div style={{ position: 'absolute', top: 14, right: 14, display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.7rem', borderRadius: 999, background: 'rgba(11,11,11,0.68)', border: '1px solid rgba(212,175,55,0.24)', color: '#f5d97a', fontSize: '0.75rem', fontWeight: 900 }}>
                                            <span>★</span>
                                            <span>{lang === 'ar' ? 'Luxury' : 'Luxury'}</span>
                                        </div>
                                    </div>
                                    <div style={{ padding: '1.2rem' }}>
                                        <div style={{ fontWeight: 900, fontSize: '1.05rem', marginBottom: '0.35rem', textTransform: 'uppercase' }}>{L(car.name)}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.56)', fontSize: '0.86rem', marginBottom: '0.9rem', minHeight: '2.8em' }}>{L(car.subtitle) || (lang === 'ar' ? 'سيارة فاخرة جاهزة للحجز' : lang === 'fr' ? 'Vehicule premium pret a reserver' : 'Premium vehicle ready to reserve')}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                                            <div style={{ fontWeight: 900, fontSize: '1.15rem', color: '#f5d97a' }}>
                                                {formatPrice(car.price || 0)} <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.42)' }}>{currency}</span>
                                            </div>
                                            <div style={{ color: '#d4af37', fontSize: '0.82rem', fontWeight: 800 }}>
                                                {lang === 'ar' ? 'عرض الكل →' : lang === 'fr' ? 'Voir tout →' : 'View all →'}
                                            </div>
                                        </div>
                                    </div>
                                </a>
                            );
                        })}
                    </div>
                </div>
            </section>
            )}

            {/* ═══════════════════ SERVICES ═══════════════════ */}
            <section id="services" className="section-padding" style={{ scrollMarginTop: 120 }}>
                <div className="container-wide">
                    <div className="section-heading" style={{ marginBottom: '4.5rem' }}>
                        <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('services.title')} —</div>
                        <h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)",   }}>
                            {t('services.subtitle1')}<span style={{ color: '#0055FF' }}>{t('services.subtitle2')}</span>
                        </h2>
                    </div>
                    <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: '2rem' }}>
                        {SERVICES.map((s) => (
                            <div className="service-card" key={s.title.en} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '2.5rem', borderRadius: 24, transition: 'all 0.3s' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0, 85, 255,0.05)'; e.currentTarget.style.borderColor = 'rgba(0, 85, 255,0.2)'; e.currentTarget.style.transform = 'translateY(-5px)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'none'; }}>
                                <div className="service-card-icon" style={{ fontSize: '2.5rem', marginBottom: '1.2rem' }}>{s.icon}</div>
                                <h3 className="service-card-title" style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: '0.8rem' }}>{s.title[lang]}</h3>
                                <p className="service-card-desc" style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.7, fontSize: '0.95rem' }}>{s.desc[lang]}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ REVIEWS ═══════════════════ */}
            <section id="avis" style={{ padding: '7rem 2rem', background: '#080808', scrollMarginTop: 120 }}>
                <div className="container-wide">
                    <div className="section-heading">
                <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {lang === 'ar' ? 'آراء العملاء' : 'Testimonials'} —</div>
                <h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)",   }}>{lang === 'ar' ? 'ماذا يقولون عنا؟' : 'What our clients say'}</h2>
                    </div>
                    <div className="reviews-slider-shell" style={{ maxWidth: 980, margin: '0 auto' }}>
                        <div className="reviews-slider-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                            <div style={{ color: 'rgba(255,255,255,0.48)', fontSize: '0.92rem' }}>
                                {lang === 'ar' ? 'تقييمات حقيقية تتحرك تلقائياً ويمكنك التنقل بينها.' : 'Real reviews in a smooth slider you can browse.'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setTestimonialIndex((current) => (current - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                                    style={{ width: 42, height: 42, borderRadius: 999, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: '#fff', cursor: 'pointer', fontSize: '1rem' }}
                                    aria-label="Previous testimonial"
                                >
                                    ←
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTestimonialIndex((current) => (current + 1) % TESTIMONIALS.length)}
                                    style={{ width: 42, height: 42, borderRadius: 999, border: '1px solid rgba(0, 85, 255, 0.2)', background: 'rgba(0, 85, 255, 0.12)', color: '#fff', cursor: 'pointer', fontSize: '1rem', boxShadow: '0 12px 26px rgba(0, 85, 255, 0.22)' }}
                                    aria-label="Next testimonial"
                                >
                                    →
                                </button>
                            </div>
                        </div>
                        <div className="reviews-slider-stage" style={{ position: 'relative' }}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`${lang}-${testimonialIndex}`}
                                    initial={{ opacity: 0, x: 42, scale: 0.98 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={{ opacity: 0, x: -42, scale: 0.98 }}
                                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                                    className="review-card review-slider-card"
                                    style={{
                                        background: 'linear-gradient(180deg, rgba(13,18,33,0.96), rgba(10,10,14,0.98))',
                                        padding: '2.6rem',
                                        borderRadius: 28,
                                        border: '1px solid rgba(255,255,255,0.06)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        boxShadow: '0 30px 60px rgba(0,0,0,0.28)'
                                    }}
                                >
                                    <div style={{ position: 'absolute', inset: 'auto -40px -40px auto', width: 180, height: 180, background: 'radial-gradient(circle, rgba(0,85,255,0.18), transparent 70%)', pointerEvents: 'none' }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                                        <div style={{ color: '#0055FF', fontSize: '1.15rem', letterSpacing: '0.18em', fontWeight: 900 }}>{'★'.repeat(TESTIMONIALS[testimonialIndex].stars)}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.28)', fontSize: '3.6rem', lineHeight: 0.8, fontWeight: 900 }}>“</div>
                                    </div>
                                    <p className="review-slider-text" style={{ fontSize: '1.18rem', lineHeight: 1.85, color: 'rgba(255,255,255,0.78)', fontStyle: 'italic', marginBottom: '2rem', maxWidth: 760 }}>
                                        {TESTIMONIALS[testimonialIndex].text[lang]}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(0,85,255,0.24), rgba(255,255,255,0.08))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff', fontSize: '1.1rem', border: '1px solid rgba(255,255,255,0.08)' }}>
                                                {TESTIMONIALS[testimonialIndex].name[lang][0]}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{TESTIMONIALS[testimonialIndex].name[lang]}</div>
                                                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.38)' }}>{TESTIMONIALS[testimonialIndex].city[lang]}</div>
                                            </div>
                                        </div>
                                        <div className="review-slider-dots" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                                            {TESTIMONIALS.map((_, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    onClick={() => setTestimonialIndex(index)}
                                                    aria-label={`Go to testimonial ${index + 1}`}
                                                    style={{
                                                        width: index === testimonialIndex ? 28 : 9,
                                                        height: 9,
                                                        borderRadius: 999,
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        background: index === testimonialIndex ? '#0055FF' : 'rgba(255,255,255,0.18)',
                                                        transition: 'all 0.25s ease'
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ PROCESS ═══════════════════ */}
            <section className="section-padding">
                <div className="container-wide">
                    <div className="section-heading" style={{ marginBottom: '5rem' }}>
                        <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('process.title')} —</div>
                        <h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)",   }}>
                            {t('process.subtitle1')}<span style={{ color: '#0055FF' }}>{t('process.subtitle2')}</span>
                        </h2>
                    </div>
                    <div className="process-grid" style={{ display: 'flex', justifyContent: 'space-between', gap: '3rem', flexWrap: 'wrap', position: 'relative' }}>
                        <div className="process-line" style={{ position: 'absolute', top: '40px', left: '10%', right: '10%', height: '2px', background: 'rgba(0, 85, 255,0.1)', zIndex: 0 }} />
                        {PROCESS.map((p) => (
                            <div className="process-step" key={p.step} style={{ flex: '1 1 280px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                                <div style={{ width: 84, height: 84, borderRadius: 25, background: '#121212', border: '2px solid #0055FF', color: '#0055FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 900, margin: '0 auto 1.8rem', boxShadow: '0 10px 30px rgba(0, 85, 255,0.15)' }}>{p.step}</div>
                                <h3 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: '1rem' }}>{p.title[lang]}</h3>
                                <p style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.7 }}>{p.desc[lang]}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ FAQ ═══════════════════ */}
            <section style={{ padding: '7rem 2rem', background: '#080808' }}>
                <div className="faq-shell" style={{ maxWidth: 800, margin: '0 auto' }}>
                    <div className="section-heading">
                        <div style={{ color: '#0055FF', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('faq.title')} —</div>
                        <h2 className="hero-title" style={{ fontWeight: 900, fontSize: "clamp(2.5rem, 5vw, 4rem)",   }}>{t('faq.subtitle1')}<span style={{ color: '#0055FF' }}>{t('faq.subtitle2')}</span></h2>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {FAQS.map((f) => (
                            <details className="faq-item" key={f.q.en} style={{ background: '#121212', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                <summary className="faq-summary" style={{ padding: '1.5rem', fontWeight: 700, cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    {f.q[lang]}
                                    <span style={{ color: '#0055FF' }}>↓</span>
                                </summary>
                                <div style={{ padding: '0 1.5rem 1.5rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
                                    {f.a[lang]}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════ CTA BAND ═══════════════════ */}
            <section className="public-cta-band" style={{
                padding: '5.5rem 2rem', textAlign: 'center',
                background: 'linear-gradient(135deg,#0e0900,#1a0000,#0e0900)',
                borderTop: '1px solid rgba(0, 85, 255,0.18)', borderBottom: '1px solid rgba(0, 85, 255,0.18)',
            }}>
                <div className="public-cta-shell cta-shell">
                    <h2 className="public-cta-title">
                        {t('cta.title1')}<span style={{ color: '#0055FF' }}>{t('cta.title2')}</span>{t('cta.title3')}
                    </h2>
                    <p className="public-cta-copy" style={{ color: 'rgba(255,255,255,0.58)' }}>
                        {t('cta.desc')}
                    </p>
                    <div className="public-cta-actions cta-actions" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                        <button
                            type="button"
                            className="cta-reserve-button"
                            onClick={openGenericBooking}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.85rem',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '1.15rem 2.2rem',
                                borderRadius: 999,
                                fontWeight: 900,
                                fontSize: '1rem',
                                color: '#fff',
                                background: 'linear-gradient(135deg, #0055FF 0%, #1d75ff 55%, #2aa7ff 100%)',
                                boxShadow: '0 22px 50px -16px rgba(0, 85, 255, 0.65)',
                                transition: 'transform 0.25s ease, box-shadow 0.25s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 26px 56px -16px rgba(0, 85, 255, 0.78)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 22px 50px -16px rgba(0, 85, 255, 0.65)';
                            }}
                        >
                            <span>{lang === 'ar' ? 'ابدأ الحجز الآن' : 'Start Reservation'}</span>
                            <span aria-hidden="true">→</span>
                        </button>
                        <div className="cta-flow-note" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', maxWidth: 560 }}>
                            {lang === 'ar'
                                ? 'زر واضح ومباشر لبدء الحجز بسرعة عبر المسار الكامل.'
                                : 'One clear button to start the full reservation flow instantly.'}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ LATEST BLOG POSTS ═══════════════════ */}
            {
                db?.posts?.filter((p: any) => p.published).length > 0 && (
                    <section style={{ padding: '7rem 2rem', background: '#0a0a0a' }}>
                        <div className="blog-home-shell" style={{ maxWidth: 1100, margin: '0 auto' }}>
                            <div className="blog-home-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                                <div>
                                    <div style={{ color: '#0055FF', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: 1 }}>— Blog & Astuces</div>
                                    <h2 style={{ fontWeight: 900, fontSize: 'clamp(2rem,4vw,2.8rem)', margin: 0 }}>
                    {lang === 'ar' ? 'أحدث' : 'Derniers'} <span style={{ color: '#0055FF' }}>{lang === 'ar' ? 'المقالات' : 'Articles'}</span>
                                    </h2>
                                </div>
                                <a href="/blog" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fff', textDecoration: 'none', fontWeight: 800, fontSize: '0.9rem', borderBottom: '2px solid transparent', paddingBottom: 4, transition: 'all 0.3s' }}
                                    onMouseEnter={e => e.currentTarget.style.borderBottomColor = '#0055FF'}
                                    onMouseLeave={e => e.currentTarget.style.borderBottomColor = 'transparent'}>
                        {lang === 'ar' ? 'عرض المقالات كاملة' : 'Voir tout le blog'} →
                                </a>
                            </div>

                            <div className="blog-home-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                                {db.posts.filter((p: any) => p.published).slice(0, 3).map((post: any) => (
                                    <a className="blog-home-card" key={post.id} href={`/blog/${post.slug}`} style={{ background: '#111', borderRadius: 20, overflow: 'hidden', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', transition: 'all 0.3s ease' }}
                                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-6px)'; el.style.boxShadow = '0 20px 40px rgba(0,0,0,0.5)'; el.style.borderColor = 'rgba(0, 85, 255,0.2)'; }}
                                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = ''; el.style.borderColor = 'rgba(255,255,255,0.05)'; }}>
                                        <div style={{ minHeight: 200, aspectRatio: '16 / 9', background: '#1a1a1a', position: 'relative' }}>
                                            {post.coverImage ? (
                                                <img src={post.coverImage.startsWith('http') ? post.coverImage : `${IMAGE_BASE}${post.coverImage}`} alt={post.title} loading="lazy" decoding="async" width={1600} height={900} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>📝</div>
                                            )}
                                        </div>
                                        <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ fontSize: '0.75rem', color: '#0055FF', fontWeight: 800, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                                {post.tags?.[0] || 'Article'}
                                            </div>
                                            <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 900, marginBottom: '0.8rem', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {post.title}
                                            </h3>
                                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                                                {post.excerpt}
                                            </p>
                                            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', fontWeight: 600 }}>
                                                {post.publishedAt}
                                            </div>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </section>
                )
            }

            {/* ═══════════════════ FOOTER ═══════════════════ */}
            <footer className="public-footer">
                <div className="public-footer-inner">
                    <div className="brand-lockup">
                        <div className="brand-mark">
                            <img src={brandLogo} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div className="brand-name">{brandName}</div>
                            <div className="brand-tagline">{brandTagline} {locationLabel ? `- ${locationLabel}` : ''}</div>
                        </div>
                    </div>
                    <div className="footer-copy">{t('footer.about')}</div>
                    <div className="footer-links">
                            {[[IG, lang === 'ar' ? '📸 انستغرام' : '📸 Instagram'], [FB, lang === 'ar' ? '📘 فيسبوك' : '📘 Facebook'], [WA(), lang === 'ar' ? '📲 واتساب' : '📲 WhatsApp']]
                            .filter(([href]) => href !== '#')
                            .map(([href, label]) => (
                                <a key={label} href={href} target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = '#0055FF')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}>
                                    {label}
                                </a>
                            ))}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>© 2026 {brandName} · {t('footer.rights')} · {locationLabel}</div>
                </div>
            </footer>

            {/* ═══════════════════ FLOATING SOCIAL BUTTONS ═══════════════════ */}
            {!mobileMenuOpen && !bookingCar && (
            <motion.a
                href="/fleet"
                className="floating-fleet-cta"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: navSolid ? 1 : 0, y: navSolid ? 0 : 18 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                style={{
                    position: 'fixed',
                    right: '2rem',
                    bottom: '2rem',
                    zIndex: 905,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '1rem 1.2rem',
                    borderRadius: 999,
                    textDecoration: 'none',
                    color: '#fff',
                    background: 'linear-gradient(135deg, rgba(0,85,255,0.96), rgba(34,163,255,0.96))',
                    border: '1px solid rgba(125, 211, 252, 0.32)',
                    boxShadow: '0 22px 45px -18px rgba(0, 85, 255, 0.72)',
                    backdropFilter: 'blur(18px)',
                    pointerEvents: navSolid ? 'auto' : 'none'
                }}
            >
                <span
                    className="floating-fleet-cta__icon"
                    style={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255,255,255,0.14)',
                        fontSize: '1.05rem',
                        animation: 'float 2.6s ease-in-out infinite'
                    }}
                >
                    ✦
                </span>
                <span className="floating-fleet-cta__copy" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                    <span className="floating-fleet-cta__eyebrow" style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.72)' }}>
                        {lang === 'ar' ? 'الأهم' : lang === 'fr' ? 'Principal' : 'Priority'}
                    </span>
                    <span className="floating-fleet-cta__label" style={{ fontSize: '1rem', fontWeight: 900 }}>
                        {lang === 'ar' ? 'استكشف الأسطول' : lang === 'fr' ? 'Explorer la flotte' : 'Explore Fleet'}
                    </span>
                </span>
                <span className="floating-fleet-cta__arrow" style={{ fontSize: '1rem', fontWeight: 900 }}>→</span>
            </motion.a>
            )}

            {(hasInstagram || hasFacebook || WA() !== '#') && (
            <div className="floating-socials" style={{
                position: 'fixed', bottom: '2rem',
                left: lang === 'ar' ? '2.2rem' : 'auto',
                right: lang !== 'ar' ? '2.2rem' : 'auto',
                zIndex: 900,
                display: 'flex', flexDirection: 'column', gap: '1rem',
                alignItems: 'center'
            }}>
                {/* Instagram */}
                {hasInstagram && (
                <a className="floating-social-button" href={IG} target="_blank" rel="noreferrer" title="Instagram"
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
                )}

                {/* Facebook */}
                {hasFacebook && (
                <a className="floating-social-button" href={FB} target="_blank" rel="noreferrer" title="Facebook"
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
                )}

                {/* WhatsApp */}
                {WA() !== '#' && (
                <a className="floating-social-button floating-social-button--whatsapp" href={WA()} target="_blank" rel="noreferrer" title="WhatsApp"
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
                )}
            </div>
            )}

{/* ═══════════════════ BOOKING MODAL ═══════════════════ */}

            {bookingCar && (
                <BookingFlow
                    car={bookingCar}
                    brandName={brandName}
                    whatsappPhone={whatsappPhone}
                    currency={currency}
                    lang={lang}
                    formatPrice={formatPrice}
                    resolveCarName={L}
                    officeAddress={settings.address || locationLabel}
                    cityLabel={locationLabel}
                    agencies={bookingAgencies}
                    deliveryEnabled={settings.bookingDeliveryEnabled}
                    onClose={() => {
                        setBookingCar(null);
                        syncCarUrl(null);
                    }}
                />
            )}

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
                  .site-nav { padding: 0.55rem 0 !important; }
                  .site-nav-inner { padding: 0 1rem !important; height: 68px !important; }
                  .mobile-menu-drawer { padding: 1rem 1rem 1.5rem !important; }
                  .nav-desktop-tools { display: none !important; }
                  .desktop-nav { display: none !important; }
                  .mobile-toggle { display: flex !important; width: 42px !important; height: 42px !important; border-radius: 10px !important; }
                  .nav-brand-link { min-width: 0 !important; gap: 0.8rem !important; }
                  .nav-brand-copy { min-width: 0 !important; }
                  .nav-brand-name { font-size: 1rem !important; line-height: 1.1 !important; }
                  .nav-brand-subtitle { font-size: 0.48rem !important; letter-spacing: 1.35px !important; }
                  .nav-promo-banner { padding: 0.55rem 0.85rem !important; gap: 0.6rem !important; }
                  .nav-promo-pill { padding: 3px 8px !important; font-size: 0.58rem !important; }
                  .nav-promo-marquee { font-size: 0.74rem !important; min-width: 0 !important; overflow: hidden !important; }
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
                  .homepage-luxury-cta { padding: 0.92rem 1.2rem !important; }
                  .homepage-luxury-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
                  .reviews-grid { grid-template-columns: 1fr !important; }
                  .reviews-slider-shell { max-width: 900px !important; }
                  .review-slider-card { padding: 2rem !important; border-radius: 24px !important; }
                  .review-slider-text { font-size: 1.02rem !important; }
                   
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
                  .why-us-metrics { gap: 1.25rem !important; }
                  .why-us-badge { bottom: 1rem !important; left: 1rem !important; right: auto !important; padding: 1rem 1.35rem !important; font-size: 1rem !important; }
                  .service-card, .review-card { padding: 2rem !important; }
                  .process-grid { gap: 2rem !important; }
                  .process-step { flex: 1 1 calc(50% - 1rem) !important; }
                  .faq-shell { max-width: 100% !important; }
                  .faq-summary { padding: 1.2rem !important; gap: 1rem !important; }
                  .cta-shell { max-width: 880px !important; }
                  .cta-actions { gap: 1rem !important; }
                  .cta-reserve-button { min-width: 240px !important; }
                  .blog-home-heading { margin-bottom: 2.4rem !important; }
                  .blog-home-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 1.25rem !important; }
                  .blog-home-card { min-height: 100% !important; }
                  
                  .modal-content { padding: 1.5rem 1rem !important; max-width: 95vw !important; }
                  .promo-modal-content { padding: 1.5rem 0.8rem !important; }
                  .promo-grid { grid-template-columns: 1fr !important; }
                  .search-age-field { display: none !important; }
                  .search-date-field { flex: 1 1 100% !important; border-right: none !important; border-bottom: 1px solid #ddd !important; padding: 1rem !important; }
                  .search-btn-field { flex: 1 1 100% !important; padding: 1.2rem !important; }
                }

                /* ─── PHONE-SPECIFIC OVERRIDES (≤600px) ─── */
                @media (max-width: 600px) {
                  .site-nav-inner { padding: 0 0.75rem !important; height: 60px !important; }
                  .mobile-menu-drawer { padding: 0.9rem 0.85rem 1.25rem !important; }
                  .nav-brand-name { font-size: 0.94rem !important; max-width: 150px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
                  .nav-brand-subtitle { display: none !important; }
                  .nav-promo-banner { padding: 0.45rem 0.65rem !important; }
                  .nav-promo-marquee { display: none !important; }
                  .nav-promo-arrow { display: none !important; }
                  .floating-fleet-cta {
                    left: 0.75rem !important;
                    right: 4.85rem !important;
                    bottom: 1rem !important;
                    transform: none !important;
                    width: auto !important;
                    max-width: none !important;
                    justify-content: center !important;
                    padding: 0.72rem 0.9rem !important;
                    gap: 0.6rem !important;
                    border-radius: 20px !important;
                  }
                  .floating-fleet-cta__icon { width: 34px !important; height: 34px !important; font-size: 0.9rem !important; }
                  .floating-fleet-cta__eyebrow { display: none !important; }
                  .floating-fleet-cta__label { font-size: 0.9rem !important; }
                  .floating-fleet-cta__arrow { font-size: 0.9rem !important; }
                  .floating-socials {
                    bottom: 1rem !important;
                    left: auto !important;
                    right: 0.75rem !important;
                    transform: none !important;
                    flex-direction: row !important;
                    gap: 0.5rem !important;
                    padding: 0 !important;
                    border-radius: 0 !important;
                    background: transparent !important;
                    backdrop-filter: none !important;
                    border: none !important;
                    box-shadow: none !important;
                  }
                  .floating-social-button {
                    width: 46px !important;
                    height: 46px !important;
                  }
                  .floating-social-button--whatsapp {
                    width: 52px !important;
                    height: 52px !important;
                    font-size: 1.35rem !important;
                  }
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

                  .services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 0.75rem !important; }
                  .homepage-luxury-cta {
                    width: 100% !important;
                    justify-content: center !important;
                    padding: 0.9rem 1rem !important;
                    font-size: 0.9rem !important;
                  }
                  .homepage-luxury-grid { grid-template-columns: 1fr !important; gap: 1rem !important; }
                  .homepage-luxury-card { border-radius: 20px !important; }
                  .service-card {
                    padding: 1rem !important;
                    border-radius: 16px !important;
                    min-height: 100% !important;
                  }
                  .service-card-icon {
                    font-size: 1.35rem !important;
                    margin-bottom: 0.5rem !important;
                  }
                  .service-card-title {
                    font-size: 0.82rem !important;
                    line-height: 1.3 !important;
                    margin-bottom: 0.35rem !important;
                  }
                  .service-card-desc {
                    font-size: 0.68rem !important;
                    line-height: 1.4 !important;
                    display: -webkit-box !important;
                    -webkit-line-clamp: 3 !important;
                    -webkit-box-orient: vertical !important;
                    overflow: hidden !important;
                  }
                  .review-card { padding: 1.4rem !important; border-radius: 18px !important; }
                  .reviews-slider-top {
                    align-items: flex-start !important;
                  }
                  .review-slider-card {
                    padding: 1.25rem !important;
                    border-radius: 20px !important;
                  }
                  .review-slider-text {
                    font-size: 0.92rem !important;
                    line-height: 1.7 !important;
                    margin-bottom: 1.3rem !important;
                  }
                  .review-slider-dots {
                    width: 100% !important;
                    justify-content: flex-start !important;
                  }
                  .why-us-flex { gap: 2rem !important; }
                  .why-us-flex > div:first-child { padding: 0 0.5rem !important; }
                  .why-us-metrics { grid-template-columns: 1fr 1fr !important; gap: 0.9rem !important; }
                  .why-us-metric { padding: 0.75rem 0.9rem; border-radius: 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.04); }
                  .why-us-media { border-radius: 22px !important; }
                  .why-us-badge { bottom: 0.75rem !important; left: 0.75rem !important; padding: 0.8rem 1rem !important; font-size: 0.92rem !important; border-radius: 16px !important; }
                  .process-grid { gap: 1rem !important; }
                  .process-step { flex: 1 1 100% !important; padding: 1.2rem 1rem; border-radius: 18px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04); }
                  .faq-list { gap: 0.85rem !important; }
                  .faq-summary { padding: 1rem !important; font-size: 0.95rem !important; }
                  .faq-item > div { padding: 0 1rem 1rem !important; font-size: 0.92rem !important; }
                  .cta-shell { max-width: 100% !important; }
                  .cta-actions { flex-direction: column !important; align-items: stretch !important; }
                  .cta-reserve-button {
                    width: 100% !important;
                    padding: 1rem 1.15rem !important;
                    font-size: 0.95rem !important;
                  }
                  .cta-flow-note {
                    font-size: 0.8rem !important;
                    text-align: center !important;
                  }
                  .blog-home-heading { align-items: flex-start !important; margin-bottom: 1.6rem !important; }
                  .blog-home-grid { grid-template-columns: 1fr !important; gap: 1rem !important; }
                  .blog-home-card h3 { font-size: 1rem !important; }
                  .blog-home-card p { font-size: 0.82rem !important; }
                  
                  h2 { font-size: 1.6rem !important; }
                }

                /* ─── VERY SMALL PHONES (≤420px) ─── */
                @media (max-width: 420px) {
                  .site-nav-inner { padding: 0 0.65rem !important; height: 56px !important; }
                  .nav-brand-name { font-size: 0.88rem !important; max-width: 120px !important; }
                  .nav-promo-marquee { font-size: 0.68rem !important; }
                  .floating-socials {
                    bottom: 0.75rem !important;
                    gap: 0.55rem !important;
                    padding: 0.35rem 0.45rem;
                  }
                  .floating-social-button {
                    width: 42px !important;
                    height: 42px !important;
                  }
                  .floating-social-button--whatsapp {
                    width: 46px !important;
                    height: 46px !important;
                    font-size: 1.2rem !important;
                  }
                  .floating-fleet-cta {
                    left: 0.55rem !important;
                    right: 4.4rem !important;
                    bottom: 0.75rem !important;
                    width: auto !important;
                    padding: 0.7rem 0.8rem !important;
                    max-width: none !important;
                  }
                  .hero-content h1 { font-size: 1.8rem !important; }
                  .hero-content p { font-size: 0.82rem !important; }
                  h2 { font-size: 1.4rem !important; }
                  .why-us-metrics { grid-template-columns: 1fr !important; }
                  .why-us-badge { bottom: 0.6rem !important; left: 0.6rem !important; right: auto !important; max-width: calc(100% - 1.2rem) !important; font-size: 0.82rem !important; }
                  .service-card, .review-card, .process-step, .faq-item { border-radius: 16px !important; }
                  .homepage-luxury-cta {
                    padding: 0.82rem 0.9rem !important;
                    font-size: 0.84rem !important;
                  }
                  .homepage-luxury-card { border-radius: 18px !important; }
                  .faq-summary { font-size: 0.9rem !important; }
                  .service-card {
                    padding: 0.85rem !important;
                    border-radius: 14px !important;
                  }
                  .service-card-icon { font-size: 1.15rem !important; }
                  .service-card-title { font-size: 0.76rem !important; }
                  .service-card-desc {
                    font-size: 0.64rem !important;
                    -webkit-line-clamp: 2 !important;
                  }
                  .cta-reserve-button { font-size: 0.88rem !important; }
                  .review-slider-card {
                    padding: 1rem !important;
                    border-radius: 18px !important;
                  }
                  .review-slider-text {
                    font-size: 0.84rem !important;
                  }
                  .reviews-slider-top button {
                    width: 38px !important;
                    height: 38px !important;
                  }
                  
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
