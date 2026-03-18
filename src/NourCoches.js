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
const TRANSLATIONS = {
    ar: {
        dir: 'rtl',
        font: "'Cairo', sans-serif",
        nav: { fleet: 'الأسطول', blog: 'المدونة', services: 'الخدمات', reviews: 
        }
    }
};
export {};
