import { useEffect, useRef, useState } from 'react';
import { Instagram, Facebook } from 'lucide-react';
import logo from './assets/logo.webp';
import g63Image from './assets/g63.webp';
import { DEFAULT_SITE_SETTINGS, getAddress, getBookingAgencies, getBrandName, getBrandTagline, getLocationLabel, getMapEmbedUrl, getSiteSettings } from './siteSettings';
import BookingFlow from './BookingFlow';


const TRANSLATIONS = {
    ar: {
        dir: 'rtl',
        font: "var(--font-arabic)",
        nav: { fleet: 'الأسطول', blog: 'المدونة', services: 'الخدمات', reviews: 'الآراء', contact: 'اتصل بنا', bookNow: '📲 احجز الآن' },
        hero: {
            badge: '⭐⭐⭐⭐⭐ &nbsp;وكالة تأجير سيارات فاخرة وخدمة متميزة · طنجة، المغرب',
            title1: 'استأجر ببساطة.',
            title2: 'أسعار تنافسية، جودة عالية وخدمة مبتكرة.',
            desc: 'في سعدكوشيس، استمتع بأفضل السيارات بأفضل الأسعار. جودة استثنائية وخدمة عملاء مصممة خصيصاً لراحتك أثناء إقامتك في طنجة.',
            ctaBook: '📲 احجز الآن عبر واتساب',
            ctaFleet: 'عرض أسطولنا ←',
            stat1: 'سيارة متوفرة',
            stat2: 'خدمة 24/7',
            stat3: 'تقييم 5.0',
            stat4: 'توصيل للمطار',
            promoBadge: 'عروض حصرية 🔥',
            available: 'متوفر:',
            fuel: 'الوقود:',
            diesel: 'ديزل',
            petrol: 'بنزين'
        },

        promo: {
            banner: '🎁 عرض خاص: انقر لرؤية العروض ({cars}) للإيجار بخصومات تصل إلى 50%!',
            modalTitle: 'سيارات العرض الترويجي',
            modalDesc: 'تستفيد هذه السيارات من خصم خاص يصل إلى 50% عند استئجارها لمدة تزيد عن 5 أيام. اغتنم الفرصة الآن!',
            badge: '🎁 عرض خاص',
            ribbon: 'سيارة يشملها العرض الترويجي! انقر للحجز المخفض.',
        },
        fleet: {
            title: 'أسطولنا',
            subtitle1: 'اختر سيارتك ',
            subtitle2: 'المثالية',
            desc: 'تشكيلة واسعة من أكثر من 50 سيارة متوفرة من علامات متميزة كـ (أودي، رينج روفر، سيات، بيجو، داسيا والمزيد)، مجهزة لضمان الراحة التامة على شوارع طنجة.',
            priceFrom: 'ابتداءً من',
            perDay: 'درهم / يوم',
            book: '📲 احجز السيارة',
            photos: '📷 صور',
            stock: 'متوفر',
            outOfStock: 'نفدت الكمية',
            beforeDiscount: 'درهم / يوم (قبل الخصم)',
            available: 'متوفر:',
            fuelDiesel: 'ديزل',
            fuelPetrol: 'بنزين'
        },

        whyUs: {
            title: 'لماذا نحن؟',
            subtitle1: 'قيادة مبتكرة',
            subtitle2: 'بأفضل الأسعار',
            desc: 'في سعدكوشيس، نقدم لك مزيجاً متكاملاً من السيارات الاستثنائية، الأسعار التنافسية، وخدمة العملاء المبتكرة. كل مركبة في أسطولنا تعكس التزامنا بأعلى معايير الجودة لضمان تجربة لا مثيل لها.',
            cta: 'تواصل معنا 📞',
            cars: 'سيارة متاحة',
            clients: 'عميل سعيد',
            support: 'دعم العملاء',
            rating: 'التقييم العام'
        },
        services: { title: 'خدماتنا', subtitle1: 'خدمة ', subtitle2: 'استثنائية' },
        process: { title: 'كيف تعمل؟', subtitle1: 'عملية بسيطة في ', subtitle2: '3 خطوات' },
        faq: { title: 'الأسئلة الشائعة', subtitle1: 'لديك سؤال؟ ', subtitle2: 'إليك الإجابات' },
        footer: {
            about: 'سعدكوشيس الرائدة في تأجير السيارات الفاخرة والاقتصادية في طنجة. نلتزم بتقديم أفضل تجربة لعملائنا منذ عام 2019.',
            quickLinks: 'روابط سريعة',
            contact: 'معلومات الاتصال',
            rights: 'جميع الحقوق محفوظة'
        },
        cta: {
            title1: 'هل أنت جاهز لتجربة ',
            title2: 'سيارتك',
            title3: '؟',
            desc: 'احجز من خلال الواتساب بضغطة زر. نضمن لك السرعة في الاستجابة والتوصيل المجاني داخل طنجة.',
        },
        contact: {
            title: 'مقرنا',
            subtitle: 'وكالتنا في طنجة',
            address: '📍 Tanger jirrari 1'

        },
        booking: {
            title: 'حجز سيارة',
            name: 'الاسم الكامل',
            namePlh: 'مثلاً: محمد العربي',
            phone: 'رقم الهاتف (واتساب)',
            phonePlh: 'مثلاً: 0612345678',
            days: 'عدد أيام الإيجار',
            total: 'المبلغ الإجمالي التقريبي',
            submit: 'إرسال الطلب عبر واتساب 🚀',
            error: 'يرجى ملء جميع الخانات',
            whatsapp: "مرحباً تانجيرينو كار!\n\nأود حجز سيارة: {car}\nالاسم الكامل: {name}\nرقم الهاتف: {phone}\nتاريخ الاستلام: {startDate}\nتاريخ الإرجاع: {endDate}\nمدة الإيجار: {days} يوم\nالمبلغ الإجمالي: {price} درهم\n\nبانتظار تأكيدكم.",
            generic: 'طلب حجز عام (تواصل معي)',
            startDate: 'تاريخ الاستلام',
            endDate: 'تاريخ الإرجاع (تلقائي)',
            daysLabel: 'عدد الأيام'
        }
    },

    fr: {
        dir: 'ltr',
        font: "var(--font-sans)",
        nav: { fleet: 'Flotte', blog: 'Blog', services: 'Services', reviews: 'Avis', contact: 'Contact', bookNow: '📲 Réserver' },
        hero: {
            badge: '⭐⭐⭐⭐⭐ &nbsp;Location de voitures de luxe & service client exceptionnel · Tanger, Maroc',
            title1: 'Louez simplement.',
            title2: 'Prix Imbattables, Qualité Irréprochable & Service Innovant.',
            desc: 'Chez Saadcoches, profitez des meilleures voitures au meilleur prix. Une qualité exceptionnelle et un service client sur-mesure pour votre séjour à Tanger.',
            ctaBook: '📲 Réserver via WhatsApp',
            ctaFleet: 'Voir notre flotte ←',
            stat1: 'Voitures dispos',
            stat2: 'Service 24/7',
            stat3: 'Note 5.0 ⭐',
            stat4: 'Livraison Aéroport',
            promoBadge: 'OFFRES EXCLUSIVES 🔥',
            available: 'Dispo:',
            fuel: 'Carburant:',
            diesel: 'Diesel',
            petrol: 'Essence'
        },

        promo: {
            banner: '🎁 Offre spéciale: Cliquez pour voir les offres ({cars}) avec jusqu\'à 50% de réduction!',
            modalTitle: 'Véhicules en Promotion',
            modalDesc: "Ces véhicules bénéficient d'une réduction spéciale allant jusqu'à 50% pour les locations de plus de 5 jours.",
            badge: '🎁 OFFRE SPÉCIALE',
            ribbon: 'Véhicule en promotion! Cliquez pour réserver à prix réduit.',
        },
        fleet: {
            title: 'NOTRE FLOTTE',
            subtitle1: 'Choisissez votre voiture ',
            subtitle2: 'Idéale',
            desc: 'Large choix de plus de 50 véhicules disponibles parmi des marques premium (Audi, Range Rover, Seat, Peugeot, Dacia...).',
            priceFrom: 'À partir de',
            perDay: 'DH / Jour',
            book: '📲 Réserver',
            photos: '📷 Photos',
            stock: 'Dispo',
            outOfStock: 'Épuisé',
            beforeDiscount: 'DH / Jour (Avant remise)',
            available: 'Dispo:',
            fuelDiesel: 'Diesel',
            fuelPetrol: 'Essence'
        },
        whyUs: {
            title: 'POURQUOI NOUS?',
            subtitle1: 'Innovation &',
            subtitle2: 'Qualité Premium',
            desc: 'Chez Saadcoches, nous redéfinissons la location de voitures avec des véhicules d\'exception à des prix imbattables. Notre service innovant et notre exigence de qualité supérieure vous garantissent une expérience mémorable.',
            cta: 'Contactez-nous 📞',
            cars: 'Voitures dispos',
            clients: 'Clients satisfaits',
            support: 'Support 24/7',
            rating: 'Note globale'
        },
        services: { title: 'NOS SERVICES', subtitle1: 'Service ', subtitle2: 'Exceptionnel' },
        process: { title: 'COMMENT ÇA MARCHE?', subtitle1: 'Processus simple en ', subtitle2: '3 Étapes' },
        faq: { title: 'FAQ', subtitle1: 'Une question? ', subtitle2: 'Nos réponses' },
        footer: {
            about: 'Saadcoches, leader de la location de voitures à Tanger. Engagement qualité et innovation depuis 2019.',
            quickLinks: 'Liens Rapides',
            contact: 'Informations',
            rights: 'Tous droits réservés'
        },
        cta: {
            title1: 'Prêt à choisir votre ',
            title2: 'véhicule',
            title3: ' ?',
            desc: 'Réservez via WhatsApp en un clic. Réponse rapide et livraison gratuite sur Tanger.',
        },
        contact: {
            title: 'NOTRE SIÈGE',
            subtitle: 'Agence à Tanger',
            address: '📍 Tanger jirrari 1'

        },
        booking: {
            title: 'Réserver un véhicule',
            name: 'Nom complet',
            namePlh: 'Ex: Jean Dupont',
            phone: 'Téléphone (WhatsApp)',
            phonePlh: 'Ex: +212 6...',
            days: 'Durée (jours)',
            total: 'Montant total estimé',
            submit: 'Envoyer via WhatsApp 🚀',
            error: 'Veuillez remplir tous les champs',
            whatsapp: "Bonjour Saadcoches !\n\nJe souhaite réserver : {car}\nNom : {name}\nTéléphone : {phone}\nDate de départ : {startDate}\nDate de retour : {endDate}\nDurée : {days} jours\nTotal : {price} DH\n\nEn attente de confirmation.",
            generic: 'Demande de réservation',
            startDate: 'Date de départ',
            endDate: 'Date de retour (auto)',
            daysLabel: 'Durée (jours)'
        }
    },

    en: {
        dir: 'ltr',
        font: "var(--font-sans)",
        nav: { fleet: 'Fleet', blog: 'Blog', services: 'Services', reviews: 'Reviews', contact: 'Contact', bookNow: '📲 Book Now' },
        hero: {
            badge: '⭐⭐⭐⭐⭐ &nbsp;Luxury Car Rental & Premier Customer Service · Tangier, Morocco',
            title1: 'Rent simply.',
            title2: 'Unbeatable Prices, Premium Quality & Innovative Service.',
            desc: 'At Saadcoches, experience the best cars at the best rates. Exceptional quality and tailored customer service for your stay in Tangier.',
            ctaBook: '📲 Book via WhatsApp',
            ctaFleet: 'View our fleet ←',
            stat1: 'Cars available',
            stat2: 'Always available',
            stat3: 'Client reviews',
            stat4: 'Airport'
        },
        promo: {
            banner: '🎁 Special Offer: Click to see deals ({cars}) with up to 50% discount!',
            modalTitle: 'Promotional Vehicles',
            modalDesc: 'These vehicles benefit from a special discount of up to 50% for rentals longer than 5 days.',
            badge: '🎁 SPECIAL OFFER',
            ribbon: 'Promotional vehicle! Click for discounted booking.',
        },
        fleet: {
            title: 'OUR FLEET',
            subtitle1: 'Choose your ',
            subtitle2: 'Perfect car',
            desc: 'Wide selection of over 50 vehicles from premium brands (Audi, Range Rover, Seat, Peugeot, Dacia...).',
            priceFrom: 'Starting at',
            perDay: 'DH / Day',
            book: '📲 Book Now',
            photos: '📷 Photos',
            stock: 'In Stock',
            outOfStock: 'Sold Out',
            beforeDiscount: 'DH / Day (Before disc.)'
        },
        whyUs: {
            title: 'WHY US?',
            subtitle1: 'Innovative Drive &',
            subtitle2: 'Premium Quality',
            desc: 'At Saadcoches, we deliver outstanding cars at unbeatable prices, backed by innovative customer service and top-tier quality standards to ensure your journey is perfect.',
            cta: 'Contact Us 📞',
            cars: 'Available cars',
            clients: 'Happy clients',
            support: '24/7 Support',
            rating: 'Overall rating'
        },
        services: { title: 'OUR SERVICES', subtitle1: 'Exceptional ', subtitle2: 'Service' },
        process: { title: 'HOW IT WORKS', subtitle1: 'Simple process in ', subtitle2: '3 Steps' },
        faq: { title: 'FAQ', subtitle1: 'Any questions? ', subtitle2: 'Our answers' },
        footer: {
            about: 'Saadcoches, the leading premium and economy car rental agency in Tangier. Committed to excellence and innovation since 2019.',
            quickLinks: 'Quick Links',
            contact: 'Contact Info',
            rights: 'All rights reserved'
        },
        cta: {
            title1: 'Ready to drive away in your ',
            title2: 'perfect car',
            title3: '?',
            desc: 'Book via WhatsApp in one click. Fast response and free delivery in Tangier.',
        },
        contact: {
            title: 'OUR OFFICE',
            subtitle: 'Agency in Tangier',
            address: '📍 Tanger jirrari 1'

        },
        booking: {
            title: 'Book a Car',
            name: 'Full Name',
            namePlh: 'Ex: John Doe',
            phone: 'Phone Number (WhatsApp)',
            phonePlh: 'Ex: +212 6...',
            days: 'Rental days',
            total: 'Estimated total',
            submit: 'Send via WhatsApp 🚀',
            error: 'Please fill all fields',
            whatsapp: "Hello Saadcoches!\n\nI want to book: {car}\nFull name: {name}\nPhone: {phone}\nStart Date: {startDate}\nEnd Date: {endDate}\nDuration: {days} days\nTotal: {price} DH\n\nWaiting for confirmation.",
            generic: 'General booking request',
            startDate: 'Start Date',
            endDate: 'Return Date (auto)',
            daysLabel: 'Number of days'
        }
    }
};


const SERVICES = [
    {
        icon: '🛫',
        title: { ar: 'توصيل للمطار', fr: 'Transfert Aéroport', en: 'Airport Transfer' },
        desc: { ar: 'سيارتك تنتظرك بمجرد وصولك إلى مطار طنجة ابن بطوطة الدولي.', fr: 'Votre voiture vous attend dès votre arrivée à l\'aéroport Tanger Ibn Battuta.', en: 'Your car awaits you as soon as you arrive at Tangier Ibn Battuta Airport.' }
    },
    {
        icon: '🏠',
        title: { ar: 'توصيل للمنزل أو الفندق', fr: 'Livraison à Domicile', en: 'Home Delivery' },
        desc: { ar: 'نحن نقوم بتوصيل واستلام السيارة من مكانك مباشرة، مجانًا.', fr: 'Nous livrons et récupérons le véhicule directement chez vous, gratuitement.', en: 'We deliver and pick up the vehicle directly at your location, for free.' }
    },
    {
        icon: '📞',
        title: { ar: 'دعم على مدار الساعة 24/7', fr: 'Support 24/7', en: '24/7 Support' },
        desc: { ar: 'فريق متخصص متاح في أي وقت للرد على جميع استفساراتك واحتياجاتك.', fr: 'Une équipe dédiée disponible à tout moment pour répondre à vos besoins.', en: 'A dedicated team available at any time to answer your needs.' }
    },
    {
        icon: '🛡️',
        title: { ar: 'تأمين شامل', fr: 'Assurance Tous Risques', en: 'Full Insurance' },
        desc: { ar: 'جميع سياراتنا مغطاة بتأمين شامل يضمن لك الانطلاق براحة بال وموثوقية.', fr: 'Tous nos véhicules sont couverts par une assurance tous risques pour votre sérénité.', en: 'All our vehicles are covered by full insurance for your peace of mind.' }
    },
    {
        icon: '🧳',
        title: { ar: 'باقات للإيجار الممتد', fr: 'Location Longue Durée', en: 'Long Term Rental' },
        desc: { ar: 'أسعار مميزة وخصومات كبيرة لأي إيجار يتجاوز الأسبوع لتوفير أكبر.', fr: 'Tarifs spéciaux et remises importantes pour les locations de plus d\'une semaine.', en: 'Special rates and significant discounts for rentals over one week.' }
    },
    {
        icon: '🌟',
        title: { ar: 'خدمة كبار الشخصيات VIP', fr: 'Service VIP', en: 'VIP Service' },
        desc: { ar: 'استقبال شخصي استثنائي، سائق خاص، ورحلات نقل عند الطلب لراحة مطلقة.', fr: 'Accueil personnalisé, chauffeur privé et transferts sur demande.', en: 'Personalized welcome, private driver, and transfers on request.' }
    },
];

const TESTIMONIALS = [
    {
        name: { ar: 'كريم ب.', fr: 'Karim B.', en: 'Karim B.' },
        city: { ar: 'الدار البيضاء', fr: 'Casablanca', en: 'Casablanca' },
        stars: 5,
        text: { ar: 'خدمة لا تشوبها شائبة، سيارة الداسيا كانت في حالة ممتازة. التسليم للفندق خلال 20 دقيقة.', fr: 'Service impeccable, la Dacia était en excellent état. Livraison à l\'hôtel en 20 min.', en: 'Impeccable service, the Dacia was in excellent condition. Delivery to the hotel in 20 min.' }
    },
    {
        name: { ar: 'صوفيا م.', fr: 'Sofia M.', en: 'Sofia M.' },
        city: { ar: 'الرباط', fr: 'Rabat', en: 'Rabat' },
        stars: 5,
        text: { ar: 'رينج روفر كانت مذهلة! الأسعار معقولة جداً بالنسبة لجودة الخدمة. تانجيرينو كار وكالة موثوقة حقاً.', fr: 'La Range Rover était magnifique! Prix très corrects pour la qualité.', en: 'The Range Rover was amazing! Prices are very reasonable for the quality.' }
    },
];

const PROCESS = [
    {
        step: '01',
        title: { ar: 'اختر سيارتك', fr: 'Choisissez', en: 'Choose' },
        desc: { ar: 'استكشف أسطولنا المتميز واختر سيارة أحلامك من بين أكثر من 50 سيارة.', fr: 'Explorez notre flotte et choisissez votre voiture de rêve.', en: 'Explore our fleet and choose your dream car.' }
    },
    {
        step: '02',
        title: { ar: 'تواصل معنا', fr: 'Contactez-nous', en: 'Contact Us' },
        desc: { ar: 'راسلنا عبر واتساب لتأكيد التواريخ وحجز سيارتك.', fr: 'Contactez-nous sur WhatsApp pour confirmer les dates.', en: 'Message us on WhatsApp to confirm dates.' }
    },
    {
        step: '03',
        title: { ar: 'استلم المفاتيح', fr: 'Récupérez', en: 'Collect' },
        desc: { ar: 'سنسلمك المفاتيح في المطار أو الفندق. عِش تجربة VIP.', fr: 'Clés remises à l\'aéroport ou à l\'hôtel. Vivez l\'expérience VIP.', en: 'Keys delivered at the airport or hotel. Live the VIP experience.' }
    },
];

const FAQS = [
    {
        q: { ar: 'هل التأمين مشمول في السعر؟', fr: 'L\'assurance est-elle incluse?', en: 'Is insurance included?' },
        a: { ar: 'نعم، جميع أسعارنا تشمل تأميناً شاملاً لضمان راحة بالك التامة.', fr: 'Oui, tous nos prix incluent une assurance tous risques.', en: 'Yes, all our prices include full insurance.' }
    },
    {
        q: { ar: 'هل هناك حد أدنى للعمر للإيجار؟', fr: 'Quel est l\'âge minimum?', en: 'What is the minimum age?' },
        a: { ar: 'الحد الأدنى هو 21 عاماً، مع رخصة قيادة صالحة لمدة عامين على الأقل.', fr: 'L\'âge minimum est de 21 ans avec 2 ans de permis.', en: 'Minimum age is 21 with 2 years of driving license.' }
    },
];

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

const NC_API = '/api';
const IMAGE_BASE = '';
const EMPTY_DB = {
    fleet: [],
    promoCars: [],
    carsForSale: [],
    phones: { phone1: '', phone2: '', phone3: '' },
    socialLinks: { facebook: '', instagram: '', whatsapp: '' },
    settings: { ...DEFAULT_SITE_SETTINGS }
};

const fetchJsonWithTimeout = async (url: string, timeoutMs = 8000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
};

export default function ContactPage({ carSlug }: { carSlug?: string }) {
    const [scrollY, setScrollY] = useState(0);
    const [navSolid, setNavSolid] = useState(false);
    const [navVisible, setNavVisible] = useState(true);
    const lastScrollY = useRef(0);
    const [hovered, setHovered] = useState<number | null>(null);
    const [selectedSaleCar, setSelectedSaleCar] = useState<any>(null);
    const [galleryCar, setGalleryCar] = useState<any>(null);
    const [bookingCar, setBookingCar] = useState<any>(null);
    const [currentImgIndex, setCurrentImgIndex] = useState(0);
    const [gallerySliding, setGallerySliding] = useState<'left' | 'right' | null>(null);
    const touchStartX = useRef<number>(0);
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

    const formatPrice = (price: number) => {
        if (currency === 'EUR') return Math.round(price / eurRate).toString();
        return price.toString();
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const heroRef = useRef<HTMLDivElement>(null);


    const settings = getSiteSettings(db);
    const brandName = getBrandName(settings, lang);
    const brandTagline = getBrandTagline(settings, lang);
    const officeAddress = getAddress(settings, lang);
    const locationLabel = getLocationLabel(settings, lang);
    const mapEmbedUrl = getMapEmbedUrl(settings);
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
    const primaryPhone = db?.phones?.phone1 || whatsappPhone || '';
    const secondaryPhones = [db?.phones?.phone2, db?.phones?.phone3].filter(Boolean);
    const emailAddress = settings.email || '';
    const contactCards = [
        {
            key: 'whatsapp',
            title: lang === 'ar' ? 'واتساب' : lang === 'fr' ? 'WhatsApp' : 'WhatsApp',
            value: whatsappPhone || (lang === 'ar' ? 'أضف رقم واتساب من الإدارة' : lang === 'fr' ? 'Ajoutez un numero WhatsApp dans l’admin' : 'Add a WhatsApp number in admin'),
            href: WA(),
            accent: '#22c55e',
            icon: 'WhatsApp'
        },
        {
            key: 'phone',
            title: lang === 'ar' ? 'الهاتف' : lang === 'fr' ? 'Telephone' : 'Phone',
            value: primaryPhone || (lang === 'ar' ? 'أضف رقم هاتف' : lang === 'fr' ? 'Ajoutez un numero de telephone' : 'Add a phone number'),
            href: primaryPhone ? `tel:${primaryPhone}` : '#',
            accent: '#60a5fa',
            icon: 'Call'
        },
        {
            key: 'email',
            title: lang === 'ar' ? 'البريد الإلكتروني' : lang === 'fr' ? 'Email' : 'Email',
            value: emailAddress || (lang === 'ar' ? 'أضف بريدا إلكترونيا' : lang === 'fr' ? 'Ajoutez un email' : 'Add an email address'),
            href: emailAddress ? `mailto:${emailAddress}` : '#',
            accent: '#f59e0b',
            icon: 'Inbox'
        },
        {
            key: 'address',
            title: lang === 'ar' ? 'العنوان' : lang === 'fr' ? 'Adresse' : 'Address',
            value: officeAddress || locationLabel,
            href: mapEmbedUrl,
            accent: '#a78bfa',
            icon: 'Map'
        }
    ];

    return (
        <div dir={t('dir')} className="public-shell" style={{
            color: '#fff',
            fontFamily: t('font')
        }}>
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
                background: navSolid ? 'rgba(8,8,8,0.97)' : 'transparent',
                backdropFilter: navSolid ? 'blur(24px)' : 'none',
                borderBottom: navSolid ? '1px solid rgba(0, 85, 255,0.12)' : 'none',
                transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
                opacity: navVisible ? 1 : 0
            }
            }>


                <div className="site-nav-inner" style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', height: navSolid ? '70px' : '88px', transition: 'all 0.45s ease' }}>
                    {/* Logo */}
                    <a href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            position: 'relative',
                            width: navSolid ? 45 : 60,
                            height: navSolid ? 45 : 60,
                            transition: 'all 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
                            flexShrink: 0,
                            borderRadius: '12px',
                            padding: '2px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(0, 85, 255,0.2)',
                            boxShadow: navSolid ? '0 4px 15px rgba(0,0,0,0.4)' : 'none',
                            overflow: 'hidden'

                        }}>
                            <img
                                src={brandLogo}
                                alt={brandName}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain',
                                    filter: 'drop-shadow(0 4px 12px rgba(0, 85, 255,0.3))',
                                    transition: 'transform 0.3s ease'
                                }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            />
                        </div>
                        {/* Brand Name - Hidden on mobile if logo is too big */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '0.5px', color: '#0055FF', lineHeight: 1.2 }}>{brandName}</div>
                            <div style={{ fontSize: '0.52rem', letterSpacing: '2px', color: 'rgba(255,255,255,0.4)', marginTop: 1, fontWeight: 700, textTransform: 'uppercase' }}>{brandTagline} {locationLabel ? `- ${locationLabel}` : ''}</div>
                        </div>
                    </a>

                    {/* Desktop Nav */}
                    <div className="desktop-nav" style={{
                        display: 'flex',
                        gap: 'clamp(0.5rem, 1.5vw, 1.5rem)',
                        alignItems: 'center',
                        flexShrink: 0
                    }}>
                        {(hasInstagram || hasFacebook) && (
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                {hasInstagram && (
                                    <a href={IG} target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.6)', transition: 'color 0.3s' }} onMouseEnter={e => e.currentTarget.style.color = '#0055FF'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>
                                        <Instagram size={20} />
                                    </a>
                                )}
                                {hasFacebook && (
                                    <a href={FB} target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.6)', transition: 'color 0.3s' }} onMouseEnter={e => e.currentTarget.style.color = '#0055FF'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>
                                        <Facebook size={20} />
                                    </a>
                                )}
                                <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
                            </div>
                        )}
                        {[
                            { label: t('nav.fleet'), href: '/fleet', variant: 'fleet' },
                            ...(settings.luxuryEnabled ? [{ label: lang === 'fr' ? 'LUXE' : 'LUXURY', href: '/luxury', variant: 'luxury' }] : []),
                            ...(db?.promoCars?.length > 0 ? [{ label: '🔥 PROMO', href: '/promos', variant: 'promo' }] : []),
                            ...(db?.carsForSale?.length > 0 ? [{ label: lang === 'ar' ? '🟢 للبيع' : lang === 'fr' ? '🟢 À VENDRE' : '🟢 FOR SALE', href: '/for-sale', variant: 'sale' }] : []),
                            { label: t('nav.blog'), href: '/blog', variant: 'default' },
                            { label: t('nav.services'), href: '/#services', variant: 'default' },
                            { label: t('nav.reviews'), href: '/#avis', variant: 'default' },
                            { label: t('nav.contact'), href: '/contact', variant: 'default' }
                        ].map(({ label, href, variant }) => {
                            const isSpecial = variant !== 'default';
                            return (
                                <a key={label} href={href} style={{
                                    color: variant === 'promo' ? '#fca5a5' : variant === 'sale' ? '#4ade80' : variant === 'fleet' ? '#93c5fd' : variant === 'luxury' ? '#f5d97a' : 'rgba(255,255,255,0.6)', textDecoration: 'none',
                                    fontSize: '0.9rem', fontWeight: isSpecial ? 900 : 600, transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: isSpecial ? '6px 14px' : '0',
                                    borderRadius: isSpecial ? '50px' : '0',
                                    background: variant === 'promo' ? 'rgba(239,68,68,0.12)' : variant === 'sale' ? 'rgba(34,197,94,0.12)' : variant === 'fleet' ? 'rgba(0,85,255,0.12)' : variant === 'luxury' ? 'rgba(212,175,55,0.12)' : 'transparent',
                                    border: variant === 'promo' ? '1px solid rgba(239,68,68,0.4)' : variant === 'sale' ? '1px solid rgba(34,197,94,0.4)' : variant === 'fleet' ? '1px solid rgba(0,85,255,0.3)' : variant === 'luxury' ? '1px solid rgba(212,175,55,0.32)' : 'none',
                                    boxShadow: isSpecial ? '0 0 15px rgba(0,0,0,0.14)' : 'none',
                                    animation: variant === 'promo' ? 'pulse 2.8s infinite' : variant === 'sale' ? 'greenGlowPulse 3s infinite' : variant === 'fleet' ? 'pulseText 3s infinite' : variant === 'luxury' ? 'pulseText 3s infinite' : 'none'
                                }}
                                    onMouseEnter={e => {
                                        if (variant === 'promo') {
                                            e.currentTarget.style.background = '#ef4444';
                                            e.currentTarget.style.color = '#fff';
                                            e.currentTarget.style.transform = 'scale(1.05) translateY(-1px)';
                                        } else if (variant === 'sale') {
                                            e.currentTarget.style.background = '#22c55e';
                                            e.currentTarget.style.color = '#000';
                                            e.currentTarget.style.transform = 'scale(1.05) translateY(-1px)';
                                        } else if (variant === 'fleet') {
                                            e.currentTarget.style.background = 'rgba(0,85,255,0.22)';
                                            e.currentTarget.style.color = '#dbeafe';
                                            e.currentTarget.style.transform = 'scale(1.05) translateY(-1px)';
                                        } else if (variant === 'luxury') {
                                            e.currentTarget.style.background = 'rgba(212,175,55,0.22)';
                                            e.currentTarget.style.color = '#fff3c4';
                                            e.currentTarget.style.transform = 'scale(1.05) translateY(-1px)';
                                        } else {
                                            e.currentTarget.style.color = '#0055FF';
                                        }
                                    }}
                                    onMouseLeave={e => {
                                        if (variant === 'promo') {
                                            e.currentTarget.style.background = 'rgba(239,68,68,0.12)';
                                            e.currentTarget.style.color = '#fca5a5';
                                            e.currentTarget.style.transform = 'scale(1) translateY(0)';
                                        } else if (variant === 'sale') {
                                            e.currentTarget.style.background = 'rgba(34,197,94,0.12)';
                                            e.currentTarget.style.color = '#4ade80';
                                            e.currentTarget.style.transform = 'scale(1) translateY(0)';
                                        } else if (variant === 'fleet') {
                                            e.currentTarget.style.background = 'rgba(0,85,255,0.12)';
                                            e.currentTarget.style.color = '#93c5fd';
                                            e.currentTarget.style.transform = 'scale(1) translateY(0)';
                                        } else if (variant === 'luxury') {
                                            e.currentTarget.style.background = 'rgba(212,175,55,0.12)';
                                            e.currentTarget.style.color = '#f5d97a';
                                            e.currentTarget.style.transform = 'scale(1) translateY(0)';
                                        } else {
                                            e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
                                        }
                                    }}>
                                    {isForSale && <span style={{ fontSize: '1rem' }}>🏷️</span>}
                                    {label}
                                </a>
                            );
                        })}



                        {/* Currency Switcher */}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <select
                                value={currency}
                                onChange={e => setCurrency(e.target.value as any)}
                                style={{
                                    background: 'transparent', color: '#0055FF', border: 'none',
                                    fontWeight: 900, fontSize: '1rem', cursor: 'pointer',
                                    appearance: 'none', paddingRight: '1.2rem', outline: 'none',
                                    fontFamily: 'inherit'
                                }}
                            >
                                <option value="MAD" style={{ background: '#111', color: '#fff' }}>MAD</option>
                                <option value="EUR" style={{ background: '#111', color: '#fff' }}>EUR</option>
                            </select>
                            <span style={{ position: 'absolute', right: 0, pointerEvents: 'none', color: '#0055FF', fontSize: '0.7rem' }}>▼</span>
                            <span style={{ margin: '0 0.8rem', color: 'rgba(255,255,255,0.2)' }}>|</span>
                        </div>

                        {/* Language Switcher */}
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            {(['ar', 'fr', 'en'] as const).map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setLang(l)}
                                    style={{
                                        background: lang === l ? '#0055FF' : 'transparent',
                                        color: lang === l ? '#fff' : '#fff',
                                        border: 'none',
                                        padding: '4px 8px',
                                        borderRadius: '8px',
                                        fontSize: '0.75rem',
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                        transition: 'all 0.3s',
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>



                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="mobile-toggle"
                        onClick={() => setMobileMenuOpen(true)}
                        style={{
                            display: 'none', background: 'rgba(0, 85, 255,0.1)', border: '1px solid rgba(0, 85, 255,0.3)',
                            width: 50, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 24 }}>
                            <div style={{ height: 2, background: '#0055FF', width: '100%' }} />
                            <div style={{ height: 2, background: '#0055FF', width: '80%', alignSelf: t('dir') === 'rtl' ? 'flex-start' : 'flex-end' }} />
                            <div style={{ height: 2, background: '#0055FF', width: '100%' }} />
                        </div>
                    </button>

                </div>
            </nav >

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

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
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
                                    <a key={label} href={href} onClick={() => setMobileMenuOpen(false)} style={{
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

            {/* ═══════════════════ CONTACT + MAP ═══════════════════ */}
            <section id="contact" style={{ padding: '7rem 2rem', maxWidth: 1180, margin: '0 auto' }}>
                <div className="section-heading" style={{ marginBottom: '3rem' }}>
                    <div style={{ color: '#0055FF', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem' }}>— {t('contact.title')} —</div>
                    <h2 className="section-title" style={{ fontSize: 'clamp(2rem,4vw,3.2rem)', marginBottom: '0.8rem' }}>{t('contact.subtitle')}</h2>
                    <p className="section-lead" style={{ maxWidth: 760 }}>
                        {lang === 'ar'
                            ? `نحن جاهزون لمساعدتك في الحجز والاستلام السريع داخل ${locationLabel}. اختر أسرع طريقة للتواصل معنا ثم أكد الحجز عبر واتساب.`
                            : lang === 'fr'
                                ? `Nous sommes prets a vous aider pour la reservation et la remise rapide a ${locationLabel}. Choisissez le canal le plus simple puis confirmez sur WhatsApp.`
                                : `We are ready to help with booking, pickup, and quick answers in ${locationLabel}. Choose the fastest channel below, then confirm on WhatsApp.`}
                    </p>
                </div>

                <div className="contact-premium-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)', gap: '1.5rem', alignItems: 'stretch' }}>
                    <div className="surface-panel-strong" style={{ padding: '1.5rem', background: 'linear-gradient(160deg, rgba(0,85,255,0.12), rgba(255,255,255,0.04))' }}>
                        <div className="ui-pill" style={{ color: '#9ec1ff', fontWeight: 800, marginBottom: '1rem' }}>
                            {lang === 'ar' ? 'استجابة سريعة' : lang === 'fr' ? 'Reponse rapide' : 'Fast Response'}
                        </div>
                        <h3 className="hero-title" style={{ fontSize: 'clamp(1.6rem,3vw,2.3rem)', margin: '0 0 0.8rem', lineHeight: 1.08 }}>
                            {lang === 'ar' ? 'نقطة تواصل واحدة لكل ما تحتاجه' : lang === 'fr' ? 'Un point de contact pour tout gerer' : 'One contact point for everything'}
                        </h3>
                        <p style={{ color: 'rgba(255,255,255,0.64)', lineHeight: 1.75, margin: '0 0 1.25rem' }}>
                            {lang === 'ar'
                                ? 'من الاستفسار الأول إلى تأكيد الحجز، صممنا هذه الصفحة لتقود الزائر بسرعة نحو واتساب أو الاتصال المباشر أو زيارة الوكالة.'
                                : lang === 'fr'
                                    ? 'De la premiere question a la confirmation de reservation, cette page guide rapidement le visiteur vers WhatsApp, l’appel direct, ou l’agence.'
                                    : 'From the first question to reservation confirmation, this page now guides visitors quickly toward WhatsApp, direct calling, or the agency.'}
                        </p>

                        <div className="contact-card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.9rem', marginBottom: '1.2rem' }}>
                            {contactCards.map((card) => {
                                const clickable = card.href && card.href !== '#';
                                const Tag = clickable ? 'a' : 'div';
                                return (
                                    <Tag
                                        key={card.key}
                                        href={clickable ? card.href : undefined}
                                        target={card.key === 'address' ? '_blank' : undefined}
                                        rel={card.key === 'address' ? 'noreferrer' : undefined}
                                        style={{
                                            textDecoration: 'none',
                                            background: 'rgba(255,255,255,0.04)',
                                            border: `1px solid ${card.accent}33`,
                                            borderRadius: 18,
                                            padding: '1rem',
                                            minHeight: 138,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            boxShadow: '0 16px 30px rgba(0,0,0,0.18)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: 42, height: 42, borderRadius: 14, background: `${card.accent}22`, border: `1px solid ${card.accent}44`, color: card.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                                                {card.icon}
                                            </div>
                                            <div style={{ color: card.accent, fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                                                {card.title}
                                            </div>
                                        </div>
                                        <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 800, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                                            {card.value}
                                        </div>
                                        <div style={{ color: clickable ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.38)', fontSize: '0.76rem', fontWeight: 700 }}>
                                            {clickable
                                                ? (lang === 'ar' ? 'افتح الآن' : lang === 'fr' ? 'Ouvrir maintenant' : 'Open now')
                                                : (lang === 'ar' ? 'أكمل الإعداد من لوحة الإدارة' : lang === 'fr' ? "Completez ce champ dans l'admin" : 'Complete this in admin')}
                                        </div>
                                    </Tag>
                                );
                            })}
                        </div>

                        <div className="surface-panel" style={{ padding: '1rem 1.1rem', background: 'rgba(255,255,255,0.035)' }}>
                            <div style={{ color: 'rgba(255,255,255,0.48)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.9, fontWeight: 800, marginBottom: '0.5rem' }}>
                                {lang === 'ar' ? 'قنوات إضافية' : lang === 'fr' ? 'Canaux supplementaires' : 'Additional Channels'}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
                                {secondaryPhones.map((phone) => (
                                    <a key={phone as string} href={`tel:${phone}`} className="ui-pill" style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.82)', fontWeight: 700 }}>
                                        {phone as string}
                                    </a>
                                ))}
                                {IG !== '#' && <a href={IG} target="_blank" rel="noreferrer" className="ui-pill" style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.82)', fontWeight: 700 }}>Instagram</a>}
                                {FB !== '#' && <a href={FB} target="_blank" rel="noreferrer" className="ui-pill" style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.82)', fontWeight: 700 }}>Facebook</a>}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gap: '1.1rem' }}>
                        <div className="surface-panel-strong" style={{ overflow: 'hidden', padding: 0, minHeight: 420 }}>
                            <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                                <div>
                                    <div style={{ color: '#9ec1ff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
                                        {lang === 'ar' ? 'الموقع' : lang === 'fr' ? 'Localisation' : 'Location'}
                                    </div>
                                    <div style={{ color: '#fff', fontWeight: 800, fontSize: '1rem' }}>{officeAddress || locationLabel}</div>
                                </div>
                                {mapEmbedUrl && (
                                    <a href={mapEmbedUrl} target="_blank" rel="noreferrer" className="ui-pill" style={{ textDecoration: 'none', color: '#9ec1ff', fontWeight: 800 }}>
                                        {lang === 'ar' ? 'فتح الخريطة' : lang === 'fr' ? 'Ouvrir la carte' : 'Open map'}
                                    </a>
                                )}
                            </div>
                            <iframe
                                title={`Localisation ${brandName}`}
                                src={mapEmbedUrl}
                                width="100%"
                                height="420"
                                style={{ display: 'block', border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(0.85)' }}
                                allowFullScreen
                                loading="lazy"
                            />
                        </div>

                        <div className="surface-panel" style={{ padding: '1.15rem 1.2rem', background: 'rgba(255,255,255,0.04)' }}>
                            <div style={{ color: '#9ec1ff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: '0.55rem' }}>
                                {lang === 'ar' ? 'أفضل خطوة الآن' : lang === 'fr' ? 'Meilleure prochaine etape' : 'Best Next Step'}
                            </div>
                            <p style={{ color: 'rgba(255,255,255,0.62)', lineHeight: 1.7, margin: '0 0 0.9rem' }}>
                                {lang === 'ar'
                                    ? 'إذا كنت جاهزا للحجز، استخدم واتساب لتأكيد السيارة، التاريخ، ونقطة الاستلام. ستظهر لك كل البيانات داخل خطوات الحجز.'
                                    : lang === 'fr'
                                        ? 'Si vous etes pret a reserver, utilisez WhatsApp pour confirmer la voiture, la date, et le point de retrait. Toutes les infos du parcours de reservation seront deja preparees.'
                                        : 'If you are ready to book, use WhatsApp to confirm the car, date, and pickup point. The booking flow already prepares the lead details for you.'}
                            </p>
                            <div className="public-cta-actions" style={{ justifyContent: 'flex-start' }}>
                                {WA() !== '#' && (
                                    <a href={WA()} target="_blank" rel="noreferrer" className="public-phone-button public-phone-button--primary" style={{ textDecoration: 'none' }}>
                                        {lang === 'ar' ? 'ابدأ عبر واتساب' : lang === 'fr' ? 'Commencer sur WhatsApp' : 'Start on WhatsApp'}
                                    </a>
                                )}
                                {primaryPhone && (
                                    <a href={`tel:${primaryPhone}`} className="public-phone-button public-phone-button--ghost" style={{ textDecoration: 'none' }}>
                                        {lang === 'ar' ? 'اتصل الآن' : lang === 'fr' ? 'Appeler maintenant' : 'Call now'}
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════ FOOTER ═══════════════════ */}
            <footer className="public-footer">
                <div className="public-footer-inner">
                    <div className="brand-lockup">
                        <div className="brand-mark">
                            <img src={brandLogo} alt={brandName} decoding="async" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div className="brand-name">{brandName}</div>
                            <div className="brand-tagline">{brandTagline} {locationLabel ? `- ${locationLabel}` : ''}</div>
                        </div>
                    </div>
                    <div className="footer-copy">{t('footer.about')}</div>
                    <div className="footer-links">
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
                    <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>© 2026 {brandName} · {t('footer.rights')} · {locationLabel}</div>
                </div>
            </footer>

            {/* ????????????????????????????????????????????????????????? FLOATING SOCIAL BUTTONS ????????????????????????????????????????????????????????? */}
            {(hasInstagram || hasFacebook || WA() !== '#') && (
                <div className="floating-socials" style={{
                    position: 'fixed', bottom: '2rem',
                    left: lang === 'ar' ? '2.2rem' : 'auto',
                    right: lang !== 'ar' ? '2.2rem' : 'auto',
                    zIndex: 900,
                    display: 'flex', flexDirection: 'column', gap: '1rem',
                    alignItems: 'center'
                }}>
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
                            ????
                        </a>
                    )}
                </div>
            )}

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
                  .site-nav-inner { padding: 0 1rem !important; height: 64px !important; }
                  .mobile-menu-drawer { padding: 1rem 1rem 1.5rem !important; }
                  .desktop-nav { display: none !important; }
                  .mobile-toggle { display: flex !important; width: 42px !important; height: 42px !important; border-radius: 10px !important; }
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
                  .contact-premium-grid { grid-template-columns: 1fr !important; }
                  .contact-card-grid { grid-template-columns: 1fr 1fr !important; }
                  
                  .modal-content { padding: 1.5rem 1rem !important; max-width: 95vw !important; }
                  .promo-modal-content { padding: 1.5rem 0.8rem !important; }
                  .promo-grid { grid-template-columns: 1fr !important; }
                  .search-age-field { display: none !important; }
                  .search-date-field { flex: 1 1 100% !important; border-right: none !important; border-bottom: 1px solid #ddd !important; padding: 1rem !important; }
                  .search-btn-field { flex: 1 1 100% !important; padding: 1.2rem !important; }
                }

                /* ─── PHONE-SPECIFIC OVERRIDES (≤600px) ─── */
                @media (max-width: 600px) {
                  .site-nav-inner { padding: 0 0.75rem !important; height: 58px !important; }
                  .mobile-menu-drawer { padding: 0.9rem 0.85rem 1.25rem !important; }
                  .floating-socials {
                    bottom: 1rem !important;
                    left: 50% !important;
                    right: auto !important;
                    transform: translateX(-50%);
                    flex-direction: row !important;
                    gap: 0.75rem !important;
                    padding: 0.45rem 0.6rem;
                    border-radius: 999px;
                    background: rgba(4, 8, 19, 0.72);
                    backdrop-filter: blur(14px);
                    border: 1px solid rgba(255,255,255,0.08);
                    box-shadow: 0 16px 32px rgba(0,0,0,0.28);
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
                  .contact-card-grid { grid-template-columns: 1fr !important; }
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
                  .site-nav-inner { padding: 0 0.65rem !important; height: 54px !important; }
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
