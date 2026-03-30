import { useState, useEffect } from 'react';
import logo from './assets/logo.webp';
import g63Image from './assets/g63.webp';
import { EMPTY_DB, NC_API, fetchJsonWithTimeout } from './constants';
import { getAddress, getBookingAgencies, getBrandName, getBrandTagline, getLocationLabel, getSiteSettings } from './siteSettings';
import BookingFlow from './BookingFlow';

const LUXURY_CARS = [
    {
        id: 'bugatti-chiron',
        name: 'Bugatti Chiron Super Sport',
        arabic: 'بوغاتي شيرون',
        price: 8000,
        power: '1600 HP',
        origin: '🇫🇷 فرنسا',
        category: 'Hyper Car',
        badge: '👑 الأغلى',
        color: '#1e3a8a',
        accent: '#3b82f6',
        img: g63Image,
        desc: 'المركبة الأسرع في العالم — 490 كم/ساعة. 8 لترات W16 توربو رباعي. تجربة لا مثيل لها.',
        specs: [
            { label: 'السرعة القصوى', value: '490 km/h' },
            { label: 'القوة', value: '1,600 HP' },
            { label: '0→100', value: '2.4 ث' },
            { label: 'الوزن', value: '1,995 كغ' },
        ]
    },
    {
        id: 'ferrari-sf90',
        name: 'Ferrari SF90 Stradale',
        arabic: 'فيراري SF90',
        price: 5500,
        power: '1000 HP',
        origin: '🇮🇹 إيطاليا',
        category: 'Super Car',
        badge: '🔴 الأيقونة',
        color: '#991b1b',
        accent: '#ef4444',
        img: g63Image,
        desc: 'تحفة فنية إيطالية. هجينة بثلاثة محركات كهربائية وV8 تربو مزدوج. الأداء المطلق.',
        specs: [
            { label: 'السرعة القصوى', value: '340 km/h' },
            { label: 'القوة', value: '1,000 HP' },
            { label: '0→100', value: '2.5 ث' },
            { label: 'المحرك', value: 'V8 هجين' },
        ]
    },
    {
        id: 'mercedes-g63',
        name: 'Mercedes-AMG G63',
        arabic: 'مرسيدس G63',
        price: 3500,
        power: '585 HP',
        origin: '🇩🇪 ألمانيا',
        category: 'Luxury SUV',
        badge: '💎 الأسطورة',
        color: '#1c1917',
        accent: '#d4af37',
        img: g63Image,
        desc: 'أيقونة الفخامة الألمانية. V8 BiTurbo مع نظام الدفع الرباعي الدائم 4MATIC.',
        specs: [
            { label: 'السرعة القصوى', value: '220 km/h' },
            { label: 'القوة', value: '585 HP' },
            { label: '0→100', value: '4.5 ث' },
            { label: 'المحرك', value: 'V8 BiTurbo' },
        ]
    },
    {
        id: 'lambo-urus',
        name: 'Lamborghini Urus Performante',
        arabic: 'لامبورغيني أوروس',
        price: 4500,
        power: '666 HP',
        origin: '🇮🇹 إيطاليا',
        category: 'Super SUV',
        badge: '🐂 وحش',
        color: '#78350f',
        accent: '#f59e0b',
        img: g63Image,
        desc: 'أسرع SUV في العالم — V8 مزدوج التوربو بقوة 666 حصاناً. الفخامة والقوة في جسد واحد.',
        specs: [
            { label: 'السرعة القصوى', value: '306 km/h' },
            { label: 'القوة', value: '666 HP' },
            { label: '0→100', value: '3.3 ث' },
            { label: 'المحرك', value: 'V8 Twin Turbo' },
        ]
    },
    {
        id: 'rolls-cullinan',
        name: 'Rolls-Royce Cullinan',
        arabic: 'رولز رويس كولينان',
        price: 6000,
        power: '571 HP',
        origin: '🇬🇧 بريطانيا',
        category: 'Ultra Luxury SUV',
        badge: '🎩 الملوك',
        color: '#1e1b4b',
        accent: '#8b5cf6',
        img: g63Image,
        desc: 'تجربة السفر الملكية المطلقة. ستة أشهر من الصنع اليدوي في كل سيارة.',
        specs: [
            { label: 'السرعة القصوى', value: '250 km/h' },
            { label: 'القوة', value: '571 HP' },
            { label: 'المقاعد', value: 'جلد طبيعي' },
            { label: 'المحرك', value: 'V12 6.75L' },
        ]
    },
    {
        id: 'porsche-911',
        name: 'Porsche 911 GT3 RS',
        arabic: 'بورشه 911',
        price: 4000,
        power: '525 HP',
        origin: '🇩🇪 ألمانيا',
        category: 'Sports Car',
        badge: '⚡ بطل',
        color: '#14532d',
        accent: '#22c55e',
        img: g63Image,
        desc: 'الهندسة الألمانية في أنقى صورها. موتور مسطح 4.0L طبيعي الهواء — إحساس لاتشعر به في أي سيارة أخرى.',
        specs: [
            { label: 'السرعة القصوى', value: '296 km/h' },
            { label: 'القوة', value: '525 HP' },
            { label: '0→100', value: '3.2 ث' },
            { label: 'المحرك', value: 'Flat-6 4.0L' },
        ]
    },
];

function pickLocalizedName(value: any, fallback = '') {
    if (value && typeof value === 'object') {
        return firstMeaningfulText(value.ar, value.fr, value.en, fallback);
    }
    return typeof value === 'string' ? firstMeaningfulText(value, fallback) : fallback;
}

function hasMeaningfulText(value: unknown): value is string {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed.includes('???')) return false;
    const compact = trimmed.replace(/[^\p{L}\p{N}]+/gu, '');
    return compact.length > 0;
}

function firstMeaningfulText(...values: Array<unknown>) {
    for (const value of values) {
        if (hasMeaningfulText(value)) return value.trim();
    }
    return '';
}

function resolveSettingImage(value?: string, fallback = '') {
    if (!value) return fallback;
    return value.startsWith('http') ? value : value;
}

function fillLuxuryCopy(template: string, values: Record<string, string>) {
    return template.replace(/\{(\w+)\}/g, (_match, key) => values[key] || '');
}

function mapPromoCarToLuxuryCard(car: any, index: number) {
    const fallbackAccent = ['#d4af37', '#ef4444', '#3b82f6', '#22c55e', '#8b5cf6', '#f59e0b'][index % 6];
    const image = car?.img || car?.images?.[0] || g63Image;
    const localizedName = pickLocalizedName(car?.name, `Luxury Car ${index + 1}`);
    const localizedSubtitle = pickLocalizedName(car?.subtitle, car?.category || '');
    const specList = Array.isArray(car?.specs) ? car.specs.slice(0, 4) : [];
    const normalizedSpecs = specList.length
        ? specList.map((spec: any, specIndex: number) => ({
            label: spec?.label || `Spec ${specIndex + 1}`,
            value: spec?.value || '-'
        }))
        : [
            { label: 'Seats', value: String(car?.places || 5) },
            { label: 'Bags', value: String(car?.valises || 0) },
            { label: 'Doors', value: String(car?.portes || 4) },
            { label: 'Fuel', value: String(car?.fuel || '-') }
        ];

    return {
        id: `promo-${car?.id || index}`,
        name: pickLocalizedName(car?.name, localizedName),
        arabic: firstMeaningfulText(car?.name?.ar, car?.name?.fr, car?.name?.en, localizedName),
        price: Number(car?.price || 0),
        power: localizedSubtitle || car?.category || 'Premium',
        origin: car?.category || 'Luxury Collection',
        category: car?.category || 'Premium',
        badge: firstMeaningfulText(car?.badge, 'Premium'),
        color: car?.color || '#1c1917',
        accent: car?.color || fallbackAccent,
        img: image,
        desc: localizedSubtitle || 'Curated premium vehicle ready for booking.',
        specs: normalizedSpecs
    };
}

export default function LuxuryCollection() {
    const [bookingCar, setBookingCar] = useState<any>(null);
    const [scrollY, setScrollY] = useState(0);
    const [db, setDb] = useState<any>(EMPTY_DB);

    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const payload = await fetchJsonWithTimeout(`${NC_API}/data`);
                if (!cancelled && payload) setDb({ ...EMPTY_DB, ...payload });
            } catch {
                if (!cancelled) setDb(EMPTY_DB);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const settings = getSiteSettings(db?.settings);
    const brandName = firstMeaningfulText(getBrandName(settings, 'ar'), settings.brandName, 'Luxury Fleet');
    const brandTagline = firstMeaningfulText(getBrandTagline(settings, 'ar'), settings.brandTagline, 'Premium car rental');
    const locationLabel = firstMeaningfulText(getLocationLabel(settings, 'ar'), settings.city, settings.country, 'Tangier');
    const officeAddress = firstMeaningfulText(getAddress(settings, 'ar'), settings.address, locationLabel);
    const bookingAgencies = getBookingAgencies(settings, 'ar');
    const whatsappPhone = db?.socialLinks?.whatsapp || db?.phones?.phone1 || '';
    const heroImage = resolveSettingImage(settings.heroImageUrl, g63Image);
    const brandLogo = resolveSettingImage(settings.logoUrl, logo);
    const luxuryTokens = {
        brandName,
        locationLabel,
        address: officeAddress || locationLabel
    };
    const luxurySourceCars = db?.luxuryCars?.length
        ? db.luxuryCars
        : db?.promoCars?.length
            ? db.promoCars
            : null;
    const luxuryCars = luxurySourceCars ? luxurySourceCars.map(mapPromoCarToLuxuryCard) : LUXURY_CARS;
    const luxuryStats = [
        {
            value: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat1Value, luxuryTokens), 'Curated'),
            label: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat1Label, luxuryTokens), 'Curated fleet')
        },
        {
            value: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat2Value, luxuryTokens), 'Direct'),
            label: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat2Label, luxuryTokens), 'Direct support')
        },
        {
            value: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat3Value, luxuryTokens), 'Tailored'),
            label: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat3Label, luxuryTokens), 'Tailored booking')
        },
        {
            value: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat4Value, luxuryTokens), '24/7'),
            label: firstMeaningfulText(fillLuxuryCopy(settings.luxuryStat4Label, luxuryTokens), 'Premium care')
        }
    ].filter((item) => item.value || item.label);
    const heroTitle = firstMeaningfulText(settings.luxuryHeroTitle, 'Drive the');
    const heroTitleAccent = firstMeaningfulText(settings.luxuryHeroTitleAccent, 'Extraordinary');
    const heroLead = fillLuxuryCopy(
        firstMeaningfulText(settings.luxuryHeroDescription, 'Discover a premium driving experience with {brandName} in {locationLabel}.'),
        luxuryTokens
    );
    const heroKicker = firstMeaningfulText(settings.luxuryHeroKicker, `${brandName.toUpperCase()} - LUXURY COLLECTION`);
    const luxuryCtaDescription = fillLuxuryCopy(
        firstMeaningfulText(settings.luxuryCtaDescription, 'Contact us now and we will prepare a premium driving experience with {brandName}.'),
        luxuryTokens
    );
    const luxuryCtaTitle = firstMeaningfulText(settings.luxuryCtaTitle, 'Ready for your next premium drive?');
    const primaryCtaLabel = firstMeaningfulText(settings.luxuryPrimaryCtaLabel, 'Browse Collection');
    const secondaryCtaLabel = firstMeaningfulText(settings.luxurySecondaryCtaLabel, 'Talk on WhatsApp');
    const whatsappIntro = encodeURIComponent(`Hello ${brandName}! I would like to reserve a premium vehicle from your luxury collection.`);
    const WA = whatsappPhone ? `https://wa.me/${whatsappPhone}?text=${whatsappIntro}` : '#';

    useEffect(() => {
        document.title = settings.luxurySeoTitle || `${brandName} | Luxury Collection`;

        const description = settings.luxurySeoDescription || heroLead;
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.setAttribute('name', 'description');
            document.head.appendChild(metaDescription);
        }
        metaDescription.setAttribute('content', description);

        const canonicalHref = `${window.location.origin}/luxury`;
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
        }
        canonical.setAttribute('href', canonicalHref);
    }, [brandName, heroLead, settings.luxurySeoDescription, settings.luxurySeoTitle]);

    if (!settings.luxuryEnabled) {
        return (
            <div className="public-shell luxury-shell" dir="rtl" style={{ background: 'var(--surface-canvas)', color: '#fff', fontFamily: 'var(--font-arabic)', minHeight: '100vh', overflowX: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                <div className="public-card" style={{ maxWidth: 720, width: '100%', textAlign: 'center', border: '1px solid rgba(212,175,55,0.18)', background: 'rgba(10,10,10,0.9)' }}>
                    <div style={{ width: 84, height: 84, margin: '0 auto 1.5rem', borderRadius: 24, background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={brandLogo} alt={brandName} style={{ width: '70%', height: '70%', objectFit: 'contain' }} />
                    </div>
                    <div className="section-kicker" style={{ color: '#d4af37', marginBottom: '0.9rem' }}>Luxury Module Disabled</div>
                    <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 6vw, 3.4rem)', marginBottom: '1rem' }}>
                        {brandName} Luxury Collection
                    </h1>
                    <p className="section-lead" style={{ margin: '0 auto 1.5rem', maxWidth: 520 }}>
                        This premium route is currently turned off for this client. You can re-enable it anytime from Admin Settings.
                    </p>
                    <a href="/" className="magnetic-button" style={{ display: 'inline-flex', textDecoration: 'none' }}>
                        Return to main site
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="public-shell luxury-shell" dir="rtl" style={{ background: 'var(--surface-canvas)', color: '#fff', fontFamily: 'var(--font-arabic)', minHeight: '100vh', overflowX: 'hidden' }}>

            <nav className="luxury-nav" style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999,
                background: scrollY > 60 ? 'rgba(5,5,5,0.97)' : 'transparent',
                backdropFilter: scrollY > 60 ? 'blur(24px)' : 'none',
                borderBottom: scrollY > 60 ? '1px solid rgba(212,175,55,0.1)' : 'none',
                transition: 'all 0.4s ease',
                padding: '0 2rem',
                height: scrollY > 60 ? '70px' : '90px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <div className="luxury-nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img src={brandLogo} alt={brandName} style={{ height: scrollY > 60 ? 46 : 58, width: 'auto', transition: 'height 0.4s', filter: 'drop-shadow(0 0 12px rgba(212,175,55,0.4))' }} />
                    <div>
                        <div style={{ fontWeight: 900, fontSize: '1rem', color: '#d4af37' }}>{brandName}</div>
                        <div style={{ fontSize: '0.45rem', letterSpacing: '2px', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{brandTagline} - LUXURY COLLECTION</div>
                    </div>
                </div>
                <div className="luxury-nav-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>Back to main site</a>
                    <a className="luxury-cta-button" href="#collection" style={{
                        background: 'linear-gradient(45deg, #b8860b, #d4af37)', color: '#000',
                        padding: '0.55rem 1.4rem', borderRadius: 8, textDecoration: 'none',
                        fontWeight: 800, fontSize: '0.8rem',
                    }}>View luxury cars</a>
                </div>
            </nav>

            <section className="luxury-hero" style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 0,
                    backgroundImage: `url(${heroImage})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    transform: `scale(1.05) translateY(${scrollY * 0.3}px)`,
                    transition: 'transform 0.1s linear',
                    filter: 'brightness(0.25)',
                }} />
                <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'radial-gradient(ellipse at 50% 100%, rgba(212,175,55,0.15) 0%, transparent 70%)' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', zIndex: 1, background: 'linear-gradient(to top, #050505, transparent)' }} />

                <div className="luxury-hero-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 2rem' }}>
                    <div className="section-kicker" style={{ color: '#d4af37', marginBottom: '1rem', animation: 'fadeInDown 1s ease both' }}>{heroKicker}</div>
                    <h1 style={{
                        fontWeight: 900, fontSize: 'clamp(2.5rem, 8vw, 6rem)',
                        lineHeight: 1.05, marginBottom: '1.5rem',
                        animation: 'fadeInDown 1s 0.2s ease both',
                    }}>
                        {heroTitle} <br />
                        <span style={{
                            background: 'linear-gradient(90deg, #b8860b, #f5d060, #b8860b)',
                            backgroundSize: '200%',
                            WebkitBackgroundClip: 'text', backgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            animation: 'shimmer 3s infinite linear',
                        }}>{heroTitleAccent}</span>
                    </h1>
                    <p style={{
                        color: 'rgba(255,255,255,0.5)', maxWidth: 560, margin: '0 auto 3rem',
                        lineHeight: 1.8, fontSize: '1.1rem',
                        animation: 'fadeIn 1s 0.5s ease both',
                    }}>
                        {heroLead}
                    </p>
                    <div className="luxury-hero-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeIn 1s 0.7s ease both' }}>
                        <a href="#collection" style={{
                            padding: '1rem 2.5rem', borderRadius: 12, textDecoration: 'none',
                            background: 'linear-gradient(45deg, #b8860b, #d4af37)', color: '#000',
                            fontWeight: 800, fontSize: '1rem',
                        }}>{primaryCtaLabel} {'->'}</a>
                        <a href={WA} target="_blank" rel="noreferrer" style={{
                            padding: '1rem 2.5rem', borderRadius: 12, textDecoration: 'none',
                            background: 'transparent', color: '#fff',
                            fontWeight: 700, fontSize: '1rem',
                            border: '1px solid rgba(255,255,255,0.2)',
                        }}>{secondaryCtaLabel}</a>
                    </div>
                    <div className="luxury-hero-stats" style={{ display: 'flex', gap: '3rem', justifyContent: 'center', marginTop: '4rem', flexWrap: 'wrap', animation: 'fadeIn 1s 1s ease both' }}>
                        {luxuryStats.map((item) => (
                            <div className="luxury-hero-stat" key={`${item.value}-${item.label}`} style={{ textAlign: 'center' }}>
                                <div style={{ fontWeight: 900, fontSize: '1.5rem', color: '#d4af37' }}>{item.value}</div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>{item.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="collection" className="luxury-collection-section" style={{ padding: '7rem 2rem' }}>
                <div className="luxury-collection-shell" style={{ maxWidth: 1200, margin: '0 auto' }}>
                    <div className="section-heading luxury-collection-heading" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <div className="section-kicker" style={{ color: '#d4af37' }}>Luxury Collection</div>
                        <h2 className="section-title">
                            Explore our <span style={{ background: 'linear-gradient(90deg,#b8860b,#d4af37)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>premium fleet</span>
                        </h2>
                        <p className="section-lead">Every luxury car added from admin appears here and uses the same booking flow as the rest of the website.</p>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.85rem', borderRadius: 999, background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.22)', color: '#f5d97a', fontWeight: 900, fontSize: '0.8rem' }}>
                            <span>LX</span>
                            <span>{luxuryCars.length} cars available</span>
                        </div>
                    </div>

                    <div className="luxury-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: luxuryCars.length === 1 ? 'minmax(320px, 420px)' : 'repeat(auto-fit, minmax(260px, 1fr))',
                        justifyContent: luxuryCars.length === 1 ? 'center' : 'stretch',
                        gap: '1.2rem'
                    }}>
                        {[...luxuryCars].sort((a, b) => a.price - b.price).map((car, i) => (
                            <div className="luxury-card" key={car.id} style={{
                                background: 'linear-gradient(180deg, rgba(18,18,18,0.98), rgba(10,10,10,0.98))',
                                borderRadius: 18,
                                border: `1px solid ${car.accent}22`,
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                animation: `fadeInUp 0.6s ${i * 0.08}s ease both`
                            }}>
                                <div className="luxury-card-media" style={{ width: '100%', height: 180, flexShrink: 0, position: 'relative', background: '#111' }}>
                                    <img src={car.img} alt={car.name} loading="lazy" decoding="async" width={1600} height={1200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent 55%)' }} />
                                    <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(0,0,0,0.72)', padding: '0.3rem 0.7rem', borderRadius: 20, fontSize: '0.72rem', fontWeight: 800, color: car.accent, border: `1px solid ${car.accent}33` }}>{car.badge}</div>
                                    <div style={{ position: 'absolute', left: 14, top: 14, background: 'rgba(255,255,255,0.08)', padding: '0.28rem 0.62rem', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.82)', border: '1px solid rgba(255,255,255,0.12)' }}>{car.category}</div>
                                </div>
                                <div className="luxury-card-body" style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.34)', marginBottom: '0.3rem' }}>{car.origin}</div>
                                    <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.2rem' }}>{car.arabic || car.name}</h3>
                                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '0.9rem' }}>{car.name}</p>
                                    <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: '1rem' }}>{car.desc}</p>
                                    <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                                        {(car.specs || []).slice(0, 3).map((spec: any) => (
                                            <span key={`${car.id}-${spec.label}`} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.22rem 0.55rem', borderRadius: 999, fontSize: '0.68rem', color: 'rgba(255,255,255,0.68)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                                {spec.value}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="luxury-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginTop: 'auto' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)' }}>Daily rate</div>
                                            <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '0.35rem', background: `${car.accent}12`, padding: '0.5rem 0.75rem', borderRadius: 12, border: `1px solid ${car.accent}22` }}>
                                                <span style={{ fontWeight: 900, fontSize: '1.45rem', color: car.accent }}>{car.price.toLocaleString()}</span>
                                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)' }}>MAD/day</span>
                                            </div>
                                        </div>
                                        <button className="luxury-card-button" onClick={() => setBookingCar(car)} style={{
                                            background: `linear-gradient(45deg, ${car.color}, ${car.accent})`,
                                            border: 'none',
                                            color: '#fff',
                                            fontWeight: 800,
                                            padding: '0.75rem 1.1rem',
                                            borderRadius: 10,
                                            cursor: 'pointer',
                                            fontSize: '0.82rem'
                                        }}>
                                            Reserve now →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="public-cta-band luxury-cta-section" style={{
                padding: '5rem 2rem', textAlign: 'center',
                background: 'linear-gradient(135deg, #0d0a00, #1a1100, #0d0a00)',
                borderTop: '1px solid rgba(212,175,55,0.1)',
                borderBottom: '1px solid rgba(212,175,55,0.1)',
            }}>
                <div className="public-cta-shell luxury-cta-shell">
                    <h2 className="public-cta-title" style={{ marginBottom: '1rem' }}>{luxuryCtaTitle}</h2>
                    <p className="public-cta-copy" style={{ color: 'rgba(255,255,255,0.6)' }}>{luxuryCtaDescription}</p>
                    <a href="#collection" className="public-phone-button luxury-cta-button" style={{
                        background: 'linear-gradient(45deg,#b8860b,#d4af37)', color: '#000',
                        boxShadow: '0 12px 32px rgba(212,175,55,0.35)',
                    }}>Browse collection</a>
                </div>
            </section>

            <footer className="public-footer luxury-footer" style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>
                    {`(c) 2026 ${brandName} - Luxury Collection - ${locationLabel || 'Morocco'}`}
                </div>
            </footer>

            {bookingCar && (
                <BookingFlow
                    car={bookingCar}
                    brandName={brandName}
                    whatsappPhone={whatsappPhone}
                    currency="MAD"
                    lang="ar"
                    formatPrice={(price: number) => String(Math.round(price || 0))}
                    resolveCarName={(value: any) => firstMeaningfulText(value?.arabic, value?.name, value)}
                    officeAddress={officeAddress || locationLabel}
                    cityLabel={locationLabel}
                    agencies={bookingAgencies}
                    deliveryEnabled={settings.bookingDeliveryEnabled}
                    onClose={() => setBookingCar(null)}
                />
            )}

            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                html { scroll-behavior: smooth; }
                body { font-family: var(--font-arabic); overflow-x: hidden; background: #050505; }
                ::-webkit-scrollbar { width: 5px; }
                ::-webkit-scrollbar-track { background: #050505; }
                ::-webkit-scrollbar-thumb { background: #d4af37; border-radius: 3px; }
                @keyframes fadeIn { from{opacity:0} to{opacity:1} }
                @keyframes fadeInDown { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:none} }
                @keyframes fadeInUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:none} }
                @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }

                .luxury-shell { background: radial-gradient(circle at top, rgba(212,175,55,0.08), transparent 30%), var(--surface-canvas); }
                .luxury-nav { gap: 1rem; }
                .luxury-hero-content { max-width: 980px; }
                .luxury-card-button, .luxury-cta-button { font-family: var(--font-arabic); }

                @media (max-width: 1100px) {
                  .luxury-nav { padding: 0 1.2rem !important; height: 76px !important; }
                  .luxury-hero-content { padding: 0 1.25rem !important; }
                  .luxury-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 1.25rem !important; }
                  .luxury-card-media { height: 220px !important; }
                  .luxury-card-body { padding: 1.2rem !important; }
                  .luxury-card-header { gap: 0.85rem !important; }
                  .luxury-card-footer { gap: 0.85rem !important; align-items: flex-end !important; }
                }

                @media (max-width: 780px) {
                  .luxury-nav { padding: 0.8rem 0.9rem !important; height: auto !important; align-items: flex-start !important; flex-direction: column !important; }
                  .luxury-nav-brand { width: 100%; justify-content: space-between; }
                  .luxury-nav-actions { width: 100%; gap: 0.8rem !important; justify-content: space-between; }
                  .luxury-nav-actions a:last-child { flex: 1 1 auto; text-align: center; }
                  .luxury-hero { min-height: auto !important; height: auto !important; padding: 7rem 0 3.2rem !important; }
                  .luxury-hero-content { padding: 0 1rem !important; }
                  .luxury-hero-content .section-kicker { margin-bottom: 0.8rem !important; }
                  .luxury-hero-content h1 { font-size: 2.7rem !important; margin-bottom: 1rem !important; }
                  .luxury-hero-content p { font-size: 0.98rem !important; margin-bottom: 2rem !important; }
                  .luxury-hero-actions { flex-direction: column !important; align-items: stretch !important; }
                  .luxury-hero-actions a { width: 100%; padding: 0.95rem 1.2rem !important; }
                  .luxury-hero-stats { gap: 1rem !important; margin-top: 2.5rem !important; }
                  .luxury-hero-stat { flex: 1 1 calc(50% - 0.5rem); padding: 0.9rem 0.7rem; border-radius: 18px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); }
                  .luxury-collection-section { padding: 4.5rem 1rem !important; }
                  .luxury-collection-heading { margin-bottom: 2.5rem !important; }
                  .luxury-grid { grid-template-columns: 1fr !important; gap: 1rem !important; }
                  .luxury-card { border-radius: 20px !important; }
                  .luxury-card-media { height: 195px !important; }
                  .luxury-card-body { padding: 1rem !important; }
                  .luxury-card-footer { flex-direction: column !important; align-items: stretch !important; gap: 0.8rem !important; }
                  .luxury-card-button { width: 100%; padding: 0.85rem 1rem !important; }
                  .luxury-cta-section { padding: 4.5rem 1rem !important; }
                  .luxury-cta-shell { max-width: 100% !important; }
                  .luxury-cta-button { display: block !important; width: 100% !important; padding: 1rem 1.2rem !important; }
                }

                @media (max-width: 520px) {
                  .luxury-nav-brand img { height: 40px !important; }
                  .luxury-nav-brand > div:last-child div:first-child { font-size: 0.82rem !important; }
                  .luxury-nav-brand > div:last-child div:last-child { font-size: 0.42rem !important; letter-spacing: 1.4px !important; }
                  .luxury-nav-actions { flex-direction: column-reverse !important; align-items: stretch !important; }
                  .luxury-nav-actions a { width: 100%; text-align: center; }
                  .luxury-hero-content { padding: 0 0.75rem !important; }
                  .luxury-hero-content h1 { font-size: 2.1rem !important; }
                  .luxury-hero-content p { font-size: 0.88rem !important; }
                  .luxury-hero-stats { gap: 0.8rem !important; }
                  .luxury-hero-stat { flex: 1 1 100%; }
                  .luxury-card-media { height: 180px !important; }
                  .luxury-card-body { padding: 0.9rem !important; }
                  .luxury-card h3 { font-size: 1rem !important; }
                  .luxury-card-body p { font-size: 0.78rem !important; }
                  .luxury-card-body span { line-height: 1.2 !important; }
                  .luxury-collection-heading p { font-size: 0.92rem !important; }
                  .luxury-cta-shell h2 { font-size: 1.65rem !important; }
                  .luxury-cta-shell p { font-size: 0.95rem !important; }
                }
            `}</style>
        </div>
    );
}
