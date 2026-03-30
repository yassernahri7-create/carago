import { useEffect, useState } from 'react';
import logo from './assets/logo.webp';
import g63Image from './assets/g63.webp';
import { IMAGE_BASE, NC_API } from './constants';
import { getSiteSettings, type SiteSettings } from './siteSettings';

interface Post {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string;
    author: string;
    publishedAt: string;
    tags: string[];
    metaTitle?: string;
    metaDescription?: string;
    published: boolean;
}

interface SiteData {
    posts?: Post[];
    settings?: unknown;
}

function formatDate(dateStr: string): string {
    if (!dateStr) return '';
    try {
        return new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(dateStr));
    } catch {
        return dateStr;
    }
}

function resolveImage(img: string): string {
    if (!img) return '';
    return img.startsWith('http') ? img : IMAGE_BASE + img;
}

function BlogFooter({ settings }: { settings: SiteSettings }) {
    const brandName = settings.brandName;
    const brandTagline = settings.brandTagline;
    const locationLabel = settings.city || settings.address || settings.country;
    const logoSrc = resolveImage(settings.logoUrl || '') || logo;

    return (
        <footer className="public-footer">
            <div className="public-footer-inner">
                <div className="brand-lockup">
                    <div className="brand-mark">
                        <img src={logoSrc} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className="brand-name">{brandName}</div>
                        <div className="brand-tagline">{brandTagline}{locationLabel ? ` - ${locationLabel}` : ''}</div>
                    </div>
                </div>
                <div className="footer-copy">
                    Travel guides, local rental tips, and blog content that keeps the website alive between bookings.
                </div>
                <div className="footer-links">
                    <a href="/" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem' }}>Home</a>
                    <a href="/fleet" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem' }}>Fleet</a>
                    <a href="/contact" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem' }}>Contact</a>
                    <a href="/blog" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'none', fontSize: '0.9rem' }}>Blog</a>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>© 2026 {brandName} · Blog & editorial content</div>
            </div>
        </footer>
    );
}

function BlogNav({ brandName, logoSrc, backHref, backLabel }: { brandName: string; logoSrc: string; backHref: string; backLabel: string }) {
    return (
        <nav className="site-nav" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999, background: 'rgba(8,8,8,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0, 85, 255,0.12)', padding: '0 2rem', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, padding: 4, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0, 85, 255,0.2)' }}>
                    <img src={logoSrc} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ color: '#fff', fontWeight: 900, fontSize: '1.05rem' }}>{brandName}</span>
                    <span style={{ color: '#0055FF', fontWeight: 800, fontSize: '0.62rem', letterSpacing: 1.6, textTransform: 'uppercase' }}>Journal & Guides</span>
                </div>
            </a>
            <a href={backHref} style={{ color: 'rgba(255,255,255,0.68)', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0055FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.68)'}>
                {backLabel}
            </a>
        </nav>
    );
}

function BlogPost({ post, settings }: { post: Post; settings: SiteSettings }) {
    const brandName = settings.brandName;
    const city = settings.city;
    const logoSrc = resolveImage(settings.logoUrl || '') || logo;
    const heroSrc = resolveImage(settings.heroImageUrl || '') || g63Image;

    useEffect(() => {
        document.title = post.metaTitle || `${post.title} | ${brandName}`;
        window.scrollTo(0, 0);
    }, [brandName, post]);

    return (
        <div className="public-shell" style={{ minHeight: '100vh', color: '#fff', fontFamily: 'var(--font-sans)' }}>
            <div style={{
                position: 'fixed',
                inset: 0,
                zIndex: -1,
                backgroundImage: `linear-gradient(rgba(2, 8, 20, 0.84), rgba(2, 8, 20, 0.92)), url(${heroSrc})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                pointerEvents: 'none'
            }} />

            <BlogNav brandName={brandName} logoSrc={logoSrc} backHref="/blog" backLabel="Retour au blog" />

            <section className="section-padding" style={{ paddingBottom: '2rem' }}>
                <div style={{ maxWidth: 820, margin: '0 auto', paddingTop: '2rem' }}>
                    {post.tags?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                            {post.tags.map((tag) => (
                                <span key={tag} className="ui-pill" style={{ color: '#9ec1ff', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>{tag}</span>
                            ))}
                        </div>
                    )}

                    <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', fontWeight: 900, lineHeight: 1.08, marginBottom: 20 }}>{post.title}</h1>

                    <div className="surface-panel" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, color: 'rgba(255,255,255,0.48)', fontSize: '0.85rem', flexWrap: 'wrap', padding: '0.95rem 1.15rem' }}>
                        <span>{post.author || brandName}</span>
                        <span>•</span>
                        <span>{formatDate(post.publishedAt)}</span>
                        <span>•</span>
                        <span>{city}</span>
                    </div>

                    {post.coverImage && (
                        <div className="surface-panel-strong" style={{ width: '100%', minHeight: 320, aspectRatio: '16 / 9', overflow: 'hidden', marginBottom: 40, background: '#1a1a1a' }}>
                            <img src={resolveImage(post.coverImage)} alt={post.title} loading="lazy" decoding="async" width={1600} height={900} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    )}

                    <div
                        className="blog-content"
                        style={{ lineHeight: 1.9, fontSize: '1.05rem', color: 'rgba(255,255,255,0.82)' }}
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />

                    <div className="surface-panel-strong" style={{ marginTop: 56, padding: '2rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(0, 85, 255,0.12), rgba(0, 51, 160,0.06))' }}>
                        <p style={{ marginBottom: 16, fontWeight: 700, fontSize: '1.1rem' }}>Pret a louer votre voiture a {city} ?</p>
                        <a href="/fleet" className="public-phone-button public-phone-button--primary" style={{ display: 'inline-flex', textDecoration: 'none' }}>
                            Voir notre flotte
                        </a>
                    </div>
                </div>
            </section>

            <BlogFooter settings={settings} />

            <style>{`
                .blog-content h2 { color: #fff; font-size: 1.6rem; font-weight: 900; margin: 2.5rem 0 1rem; }
                .blog-content h3 { color: #0055FF; font-size: 1.2rem; font-weight: 800; margin: 2rem 0 0.75rem; }
                .blog-content p { margin-bottom: 1.25rem; }
                .blog-content ul, .blog-content ol { margin: 1rem 0 1rem 1.5rem; }
                .blog-content li { margin-bottom: 0.5rem; }
                .blog-content strong { color: #fff; font-weight: 800; }
                .blog-content a { color: #0055FF; }
                .blog-content blockquote { border-left: 3px solid #0055FF; padding-left: 1.25rem; margin: 1.5rem 0; color: rgba(255,255,255,0.55); font-style: italic; }
                .blog-content img { max-width: 100%; border-radius: 18px; border: 1px solid rgba(255,255,255,0.08); }
                @media (max-width: 720px) {
                    .site-nav { padding: 0 1rem !important; height: 68px !important; }
                }
                @media (max-width: 600px) {
                    .blog-content h2 { font-size: 1.3rem; }
                }
            `}</style>
        </div>
    );
}

function BlogList({ posts, settings }: { posts: Post[]; settings: SiteSettings }) {
    const brandName = settings.brandName;
    const city = settings.city;
    const logoSrc = resolveImage(settings.logoUrl || '') || logo;
    const heroSrc = resolveImage(settings.heroImageUrl || '') || g63Image;

    useEffect(() => {
        document.title = settings.seoDefaultTitle || `Blog ${brandName} | Car rental tips in ${city}`;
        window.scrollTo(0, 0);
    }, [brandName, city, settings.seoDefaultTitle]);

    const published = posts.filter((post) => post.published);

    return (
        <div className="public-shell" style={{ minHeight: '100vh', color: '#fff', fontFamily: 'var(--font-sans)' }}>
            <div style={{
                position: 'fixed',
                inset: 0,
                zIndex: -1,
                backgroundImage: `linear-gradient(rgba(2, 8, 20, 0.84), rgba(2, 8, 20, 0.92)), url(${heroSrc})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                pointerEvents: 'none'
            }} />

            <BlogNav brandName={brandName} logoSrc={logoSrc} backHref="/" backLabel="Accueil" />

            <section className="section-padding" style={{ paddingBottom: '2rem', textAlign: 'center' }}>
                <div className="container-wide" style={{ maxWidth: 1040 }}>
                    <div className="ui-pill" style={{ justifyContent: 'center', margin: '0 auto 1.2rem', color: '#9ec1ff', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1.4 }}>
                        Blog
                    </div>
                    <h1 className="hero-title" style={{ fontSize: 'clamp(2.3rem, 6vw, 4.4rem)', margin: '0 0 1rem', lineHeight: 1.03 }}>
                        Conseils, guides et <span className="accent-text-gradient">inspiration</span>
                    </h1>
                    <p className="section-lead" style={{ marginBottom: '2rem' }}>
                        {settings.seoDefaultDescription || `Astuces, guides de voyage et actualites pour profiter au maximum de votre sejour a ${city}.`}
                    </p>
                    <div className="surface-panel" style={{ display: 'inline-flex', padding: '0.9rem 1.1rem', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <span style={{ color: 'rgba(255,255,255,0.72)', fontWeight: 700 }}>{published.length} article{published.length > 1 ? 's' : ''}</span>
                        <span style={{ color: 'rgba(255,255,255,0.28)' }}>•</span>
                        <span style={{ color: 'rgba(255,255,255,0.72)', fontWeight: 700 }}>{brandName}</span>
                        <span style={{ color: 'rgba(255,255,255,0.28)' }}>•</span>
                        <span style={{ color: 'rgba(255,255,255,0.72)', fontWeight: 700 }}>{city}</span>
                    </div>
                </div>
            </section>

            <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 1.5rem 6rem' }}>
                {published.length === 0 ? (
                    <div className="surface-panel" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)', padding: '4rem 2rem', fontSize: '1.1rem' }}>
                        Aucun article publie pour le moment.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 28 }}>
                        {published.map((post) => (
                            <a key={post.id} href={`/blog/${post.slug}`} className="surface-panel blog-card" style={{ textDecoration: 'none', display: 'block', overflow: 'hidden', cursor: 'pointer' }}>
                                <div style={{ minHeight: 200, aspectRatio: '16 / 9', background: post.coverImage ? 'transparent' : 'linear-gradient(135deg, #1a1a1a, #102040)', overflow: 'hidden', position: 'relative' }}>
                                    {post.coverImage
                                        ? <img src={resolveImage(post.coverImage)} alt={post.title} loading="lazy" decoding="async" width={1600} height={900} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>Blog</div>
                                    }
                                </div>

                                <div style={{ padding: '1.35rem' }}>
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                                        {post.tags?.slice(0, 2).map((tag) => (
                                            <span key={tag} className="ui-pill" style={{ color: '#9ec1ff', fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>{tag}</span>
                                        ))}
                                    </div>

                                    <h2 style={{ color: '#fff', fontWeight: 900, fontSize: '1.12rem', lineHeight: 1.35, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.title}</h2>

                                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.65, marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.excerpt}</p>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                                        <span style={{ color: 'rgba(255,255,255,0.32)', fontSize: '0.78rem' }}>{formatDate(post.publishedAt)}</span>
                                        <span style={{ color: '#9ec1ff', fontWeight: 800, fontSize: '0.82rem' }}>Lire l'article</span>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                )}
            </section>

            <BlogFooter settings={settings} />

            <style>{`
                .blog-card { transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease; }
                .blog-card:hover { transform: translateY(-6px); box-shadow: 0 24px 50px rgba(0,0,0,0.35); border-color: rgba(0,85,255,0.24); }
                @media (max-width: 720px) {
                    .site-nav { padding: 0 1rem !important; height: 68px !important; }
                }
            `}</style>
        </div>
    );
}

export default function Blog() {
    const [siteData, setSiteData] = useState<SiteData>({});
    const [loading, setLoading] = useState(true);

    const slug = window.location.pathname.replace(/^\/blog\/?/, '');
    const settings = getSiteSettings(siteData);
    const posts = Array.isArray(siteData.posts) ? siteData.posts : [];

    useEffect(() => {
        fetch(`${NC_API}/data`, { cache: 'no-store' })
            .then((response) => response.json())
            .then((data) => { setSiteData(data || {}); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div style={{ background: '#0a0a0a', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ color: '#0055FF', fontSize: '1.5rem', animation: 'pulse 1.5s infinite' }}>•</div>
            </div>
        );
    }

    if (slug && slug !== '') {
        const post = posts.find((entry) => entry.slug === slug && entry.published);
        if (!post) {
            return (
                <div style={{ background: '#0a0a0a', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', gap: 20 }}>
                    <div style={{ fontSize: '4rem' }}>Blog</div>
                    <h1 style={{ fontWeight: 900 }}>Article introuvable</h1>
                    <a href="/blog" style={{ color: '#0055FF', fontWeight: 800, textDecoration: 'none' }}>Retour au blog</a>
                </div>
            );
        }
        return <BlogPost post={post} settings={settings} />;
    }

    return <BlogList posts={posts} settings={settings} />;
}
