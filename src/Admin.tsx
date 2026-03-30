import { useEffect, useState } from 'react';
import logo from './assets/logo.png';
import { DEFAULT_SITE_SETTINGS, getSiteSettings, type SiteSettings } from './siteSettings';

const ADMIN_API = '/api';
const ADMIN_IMAGE_BASE = '';
const EMPTY_DATA = {
    fleet: [],
    promoCars: [],
    luxuryCars: [],
    carsForSale: [],
    phones: { phone1: '', phone2: '', phone3: '' },
    socialLinks: { facebook: '', instagram: '', whatsapp: '' },
    settings: { ...DEFAULT_SITE_SETTINGS },
    posts: []
};

const authError = new Error('Authentication required');

type MediaItem = {
    name: string;
    url: string;
    size: number;
    modifiedAt: string;
    inUse: boolean;
};

type AuditEntry = {
    at: string;
    action: string;
    status: string;
    user: string;
    ip: string;
    target: string;
    detail: string;
};

function resolveImageUrl(url?: string) {
    if (!url) return '';
    return url.startsWith('http') ? url : ADMIN_IMAGE_BASE + url;
}

function getImageSourceGuidance(url?: string) {
    const normalized = typeof url === 'string' ? url.trim() : '';
    if (!normalized) return null;
    if (normalized.startsWith('/uploads/')) {
        return {
            tone: 'good',
            label: 'Optimized upload',
            message: 'This image comes from the media library and is auto-optimized for faster delivery.'
        } as const;
    }
    if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
        return {
            tone: 'warn',
            label: 'External image URL',
            message: 'This remote image will not be optimized by Carago. Re-upload it through the media library for better speed.'
        } as const;
    }
    return {
        tone: 'info',
        label: 'Custom path',
        message: 'Prefer /uploads/... URLs when possible so client images stay optimized and easy to manage.'
    } as const;
}

function ImageSourceHint({ url, compact = false }: { url?: string; compact?: boolean }) {
    const guidance = getImageSourceGuidance(url);
    if (!guidance) return null;

    const palette = guidance.tone === 'good'
        ? {
            background: 'rgba(34,197,94,0.08)',
            border: 'rgba(34,197,94,0.22)',
            color: '#86efac',
            body: 'rgba(220,252,231,0.82)'
        }
        : guidance.tone === 'warn'
            ? {
                background: 'rgba(245,158,11,0.08)',
                border: 'rgba(245,158,11,0.22)',
                color: '#fcd34d',
                body: 'rgba(255,251,235,0.82)'
            }
            : {
                background: 'rgba(59,130,246,0.08)',
                border: 'rgba(59,130,246,0.22)',
                color: '#93c5fd',
                body: 'rgba(219,234,254,0.82)'
            };

    return (
        <div style={{
            marginTop: compact ? '0.45rem' : '0.6rem',
            padding: compact ? '0.55rem 0.7rem' : '0.7rem 0.85rem',
            borderRadius: 12,
            background: palette.background,
            border: `1px solid ${palette.border}`
        }}>
            <div style={{ fontSize: compact ? '0.68rem' : '0.72rem', fontWeight: 900, color: palette.color, marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: 0.4 }}>
                {guidance.label}
            </div>
            <div style={{ fontSize: compact ? '0.72rem' : '0.76rem', lineHeight: 1.45, color: palette.body }}>
                {guidance.message}
            </div>
        </div>
    );
}

async function parseJson(res: Response) {
    return res.json().catch(() => ({}));
}

async function fetchAdminSession() {
    const res = await fetch(ADMIN_API + '/admin/session', {
        credentials: 'include'
    });
    if (!res.ok) return false;
    const data = await parseJson(res);
    return Boolean(data.authenticated);
}

async function fetchAdminData() {
    const res = await fetch(ADMIN_API + '/data?_t=' + Date.now(), {
        credentials: 'include'
    });
    if (res.status === 401) throw authError;
    if (!res.ok) throw new Error('Failed to load data');
    return res.json();
}

async function saveAdminData(nextData: any) {
    const res = await fetch(ADMIN_API + '/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(nextData)
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok) {
        throw new Error(result.error || 'Failed to save changes');
    }
    return result.data || nextData;
}

async function resetAdminData(mode: 'demo' | 'blank' = 'demo') {
    const res = await fetch(ADMIN_API + '/data/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ mode })
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok) {
        throw new Error(result.error || 'Failed to reset content');
    }
    return result.data || EMPTY_DATA;
}

async function uploadAdminImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(ADMIN_API + '/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok || !result.url) {
        throw new Error(result.error || 'Upload failed');
    }
    return result.url as string;
}

async function fetchAdminUploads() {
    const res = await fetch(ADMIN_API + '/uploads?_t=' + Date.now(), {
        credentials: 'include'
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok) {
        throw new Error(result.error || 'Failed to load media library');
    }
    return Array.isArray(result.items) ? result.items as MediaItem[] : [];
}

async function deleteAdminUpload(filename: string) {
    const res = await fetch(ADMIN_API + '/uploads/' + encodeURIComponent(filename), {
        method: 'DELETE',
        credentials: 'include'
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok) {
        throw new Error(result.error || 'Failed to delete upload');
    }
    return result;
}

async function fetchAdminAudit(limit = 80) {
    const res = await fetch(`${ADMIN_API}/admin/audit?limit=${limit}&_t=${Date.now()}`, {
        credentials: 'include'
    });
    if (res.status === 401) throw authError;
    const result = await parseJson(res);
    if (!res.ok) {
        throw new Error(result.error || 'Failed to load audit log');
    }
    return Array.isArray(result.items) ? result.items as AuditEntry[] : [];
}

function removeUploadReferences(value: any, targetUrl: string): any {
    if (Array.isArray(value)) {
        return value
            .map((entry) => removeUploadReferences(entry, targetUrl))
            .filter((entry) => entry !== targetUrl);
    }

    if (value && typeof value === 'object') {
        const next: Record<string, any> = {};
        Object.entries(value).forEach(([key, entry]) => {
            if (typeof entry === 'string') {
                next[key] = entry === targetUrl ? '' : entry;
                return;
            }
            next[key] = removeUploadReferences(entry, targetUrl);
        });
        return next;
    }

    return value;
}

function formatBytes(value: number) {
    if (!Number.isFinite(value) || value <= 0) return '0 B';
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
    return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('en-GB', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

function downloadTextFile(filename: string, content: string, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
}

function buildOnboardingTasks(data: any, settings: SiteSettings) {
    const tasks = [
        {
            id: 'brand',
            label: 'Customize brand identity',
            done: Boolean(settings.brandName && settings.brandName !== DEFAULT_SITE_SETTINGS.brandName),
            target: 'settings-section'
        },
        {
            id: 'logo',
            label: 'Upload logo and hero image',
            done: Boolean(settings.logoUrl && settings.heroImageUrl),
            target: 'settings-section'
        },
        {
            id: 'contact',
            label: 'Set contact channels',
            done: Boolean((data?.phones?.phone1 || '').trim() && (settings.email || '').trim()),
            target: 'contact-section'
        },
        {
            id: 'inventory',
            label: 'Add fleet inventory',
            done: Array.isArray(data?.fleet) && data.fleet.length > 0,
            target: 'fleet-section'
        },
        {
            id: 'luxury',
            label: 'Review luxury module',
            done: !settings.luxuryEnabled || ((data?.luxuryCars?.length || 0) > 0),
            target: 'luxury-section'
        },
        {
            id: 'content',
            label: 'Publish at least one blog post',
            done: Array.isArray(data?.posts) && data.posts.length > 0,
            target: 'blog-section'
        }
    ];

    const completed = tasks.filter((task) => task.done).length;
    return { tasks, completed, total: tasks.length };
}

function buildLaunchReadinessTasks(data: any, settings: SiteSettings) {
    const phones = data?.phones || {};
    const socials = data?.socialLinks || {};
    const publishedPosts = Array.isArray(data?.posts) ? data.posts.filter((post: any) => post?.published) : [];
    const tasks = [
        {
            id: 'site-url',
            label: 'Canonical site URL is set',
            done: Boolean((settings.siteUrl || '').trim()),
            target: 'settings-section'
        },
        {
            id: 'brand-assets',
            label: 'Brand logo and hero image are uploaded',
            done: Boolean(settings.logoUrl && settings.heroImageUrl),
            target: 'settings-section'
        },
        {
            id: 'contact',
            label: 'Primary phone and contact email are filled',
            done: Boolean((phones.phone1 || '').trim() && (settings.email || '').trim()),
            target: 'contact-section'
        },
        {
            id: 'fleet',
            label: 'Main fleet has launch inventory',
            done: Array.isArray(data?.fleet) && data.fleet.length >= 3,
            target: 'fleet-section'
        },
        {
            id: 'social',
            label: 'At least one client contact channel is public',
            done: Boolean((socials.whatsapp || '').trim() || (socials.instagram || '').trim() || (socials.facebook || '').trim()),
            target: 'contact-section'
        },
        {
            id: 'seo',
            label: 'Default SEO title and description are customized',
            done: Boolean(
                settings.seoDefaultTitle &&
                settings.seoDefaultDescription &&
                (settings.seoDefaultTitle !== DEFAULT_SITE_SETTINGS.seoDefaultTitle ||
                    settings.seoDefaultDescription !== DEFAULT_SITE_SETTINGS.seoDefaultDescription)
            ),
            target: 'settings-section'
        },
        {
            id: 'content',
            label: 'At least one published blog post or disabled content plan exists',
            done: publishedPosts.length > 0,
            target: 'blog-section'
        }
    ];

    const completed = tasks.filter((task) => task.done).length;
    return { tasks, completed, total: tasks.length };
}

function OnboardingChecklist({ data, settings }: { data: any; settings: SiteSettings }) {
    const { tasks, completed, total } = buildOnboardingTasks(data, settings);
    const progress = Math.round((completed / total) * 100);

    return (
        <section className="admin-section" style={createAdminSectionStyle('rgba(96,165,250,0.28)')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.3rem' }}>Setup</span> Setup Checklist
                    </h2>
                    <div style={ADMIN_HINT_STYLE}>
                        Use this checklist after a `Blank Starter` or `Demo Starter` reset to finish a new client setup with less back-and-forth.
                    </div>
                </div>
                <div style={{ ...ADMIN_PANEL_STYLE, minWidth: 220 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', fontWeight: 800 }}>
                        <span>Progress</span>
                        <span>{completed}/{total}</span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #60a5fa, #22c55e)', borderRadius: 999 }} />
                    </div>
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.8rem' }}>
                {tasks.map((task) => (
                    <button
                        key={task.id}
                        onClick={() => document.getElementById(task.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        style={{
                            ...ADMIN_PANEL_STYLE,
                            textAlign: 'right',
                            cursor: 'pointer',
                            borderColor: task.done ? 'rgba(34,197,94,0.28)' : 'rgba(250,204,21,0.22)',
                            background: task.done ? 'rgba(34,197,94,0.08)' : 'rgba(250,204,21,0.06)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center' }}>
                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>{task.label}</div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: task.done ? '#4ade80' : '#facc15' }}>
                                {task.done ? 'Done' : 'Pending'}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </section>
    );
}

function LaunchReadinessChecklist({ data, settings }: { data: any; settings: SiteSettings }) {
    const { tasks, completed, total } = buildLaunchReadinessTasks(data, settings);
    const progress = Math.round((completed / total) * 100);
    const ready = completed >= total - 1;

    return (
        <section className="admin-section" style={createAdminSectionStyle(ready ? 'rgba(34,197,94,0.28)' : 'rgba(250,204,21,0.24)')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.3rem' }}>Launch</span> Launch Checklist
                    </h2>
                    <div style={ADMIN_HINT_STYLE}>
                        Use this as the final pre-launch pass before handing the site to a real client or pointing the live domain.
                    </div>
                </div>
                <div style={{ ...ADMIN_PANEL_STYLE, minWidth: 240 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', fontWeight: 800 }}>
                        <span>{ready ? 'Launch Status' : 'Launch Progress'}</span>
                        <span>{completed}/{total}</span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '0.65rem' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: ready ? 'linear-gradient(90deg, #22c55e, #60a5fa)' : 'linear-gradient(90deg, #f59e0b, #facc15)', borderRadius: 999 }} />
                    </div>
                    <div style={{ fontWeight: 900, color: ready ? '#4ade80' : '#facc15', fontSize: '0.86rem' }}>
                        {ready ? 'Ready for a controlled launch' : 'Needs a few launch checks first'}
                    </div>
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.8rem' }}>
                {tasks.map((task) => (
                    <button
                        key={task.id}
                        onClick={() => document.getElementById(task.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        style={{
                            ...ADMIN_PANEL_STYLE,
                            textAlign: 'right',
                            cursor: 'pointer',
                            borderColor: task.done ? 'rgba(34,197,94,0.28)' : 'rgba(250,204,21,0.22)',
                            background: task.done ? 'rgba(34,197,94,0.08)' : 'rgba(250,204,21,0.06)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center' }}>
                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>{task.label}</div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: task.done ? '#4ade80' : '#facc15' }}>
                                {task.done ? 'Ready' : 'Check'}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </section>
    );
}

const ADMIN_INPUT_STYLE: any = {
    width: '100%',
    background: 'rgba(255,255,255,0.035)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
    padding: '0.78rem 0.9rem',
    borderRadius: 14,
    fontFamily: 'inherit',
    fontSize: '0.92rem',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)'
};

const ADMIN_LABEL_STYLE: any = {
    display: 'block',
    marginBottom: 6,
    fontSize: '0.74rem',
    color: 'rgba(255,255,255,0.62)',
    fontWeight: 800,
    letterSpacing: '0.04em'
};

const ADMIN_HINT_STYLE: any = {
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.78rem',
    lineHeight: 1.7
};

function createAdminSectionStyle(accentColor: string) {
    return {
        background: 'linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.02))',
        padding: '1.5rem',
        borderRadius: 24,
        border: `1px solid ${accentColor}`,
        marginBottom: '2rem',
        boxShadow: '0 24px 60px rgba(0,0,0,0.34)'
    };
}

const ADMIN_PANEL_STYLE: any = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: '1rem'
};

const ADMIN_MUTED_PANEL_STYLE: any = {
    background: 'rgba(255,255,255,0.02)',
    border: '1px dashed rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: '1rem'
};

function LoginScreen({ onLogin }: { onLogin: () => Promise<void> | void }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [shaking, setShaking] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const res = await fetch(ADMIN_API + '/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            });
            const result = await parseJson(res);
            if (!res.ok) {
                throw new Error(result.error || 'invalid_credentials');
            }
            await onLogin();
        } catch (error) {
            setError(error instanceof Error && error.message === 'too_many_attempts'
                ? 'Too many login attempts. Please wait and try again.'
                : 'Invalid username or password');
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div dir="rtl" style={{
            background: '#0f0505', minHeight: '100vh', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-arabic)', padding: '1rem',
        }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
                @keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
                @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
                @keyframes spinRing { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
                .login-input:focus { border-color: #0055FF !important; outline: none; }
            `}</style>

            <div style={{
                width: '100%', maxWidth: 420,
                animation: shaking ? 'shake 0.5s ease' : 'fadeIn 0.6s ease',
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ position: 'relative', width: 90, height: 90, margin: '0 auto 1.2rem' }}>
                        <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', animation: 'spinRing 10s linear infinite' }}>
                            <circle cx="50" cy="50" r="47" fill="none" stroke="url(#loginRing)" strokeWidth="1.5" strokeDasharray="8 5" />
                            <defs>
                                <linearGradient id="loginRing" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#0055FF" stopOpacity="0.8" />
                                    <stop offset="50%" stopColor="#ffb3b3" stopOpacity="0.2" />
                                    <stop offset="100%" stopColor="#0055FF" stopOpacity="0.8" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <img src={logo} alt="Logo" style={{
                            position: 'absolute', inset: '12px',
                            width: 'calc(100% - 24px)', height: 'calc(100% - 24px)',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 0 12px rgba(0, 85, 255,0.5))',
                        }} />
                    </div>
                    <div style={{ fontWeight: 900, fontSize: '1.6rem', color: '#0055FF', letterSpacing: '1px', lineHeight: 1.2 }}>Rental Platform</div>
                    <div style={{ fontSize: '0.65rem', letterSpacing: '4px', color: 'rgba(255,255,255,0.4)', marginTop: 8, fontWeight: 800, textTransform: 'uppercase' }}>Business Admin</div>
                </div>

                <div style={{
                    background: '#111', border: '1px solid rgba(0, 85, 255,0.2)',
                    borderRadius: 24, padding: '2.5rem 2rem',
                    boxShadow: '0 24px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(0, 85, 255,0.05)',
                }}>
                    <h2 style={{ fontWeight: 900, fontSize: '1.4rem', marginBottom: '0.3rem', textAlign: 'center' }}>Admin Login</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.5rem' }}>Username</label>
                            <input
                                className="login-input"
                                type="text"
                                value={username}
                                onChange={e => { setUsername(e.target.value); setError(''); }}
                                style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '0.9rem 1rem', color: '#fff' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.5rem' }}>Password</label>
                            <input
                                className="login-input"
                                type="password"
                                value={password}
                                onChange={e => { setPassword(e.target.value); setError(''); }}
                                style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '0.9rem 1rem', color: '#fff' }}
                            />
                        </div>
                        {error && <div style={{ color: '#f87171', fontSize: '0.85rem', textAlign: 'center' }}>{error}</div>}
                        <button type="submit" disabled={submitting} style={{ padding: '1rem', borderRadius: 12, border: 'none', background: 'linear-gradient(45deg, #0033A0, #0055FF)', color: '#fff', fontWeight: 900, cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}>
                            {submitting ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function Admin() {
    const [authed, setAuthed] = useState<boolean | null>(null);
    const [data, setData] = useState<any>(EMPTY_DATA);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(EMPTY_DATA));
    const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
    const [mediaLoading, setMediaLoading] = useState(true);
    const [mediaBusyName, setMediaBusyName] = useState<string | null>(null);
    const [auditItems, setAuditItems] = useState<AuditEntry[]>([]);
    const [auditLoading, setAuditLoading] = useState(true);

    const isDirty = JSON.stringify(data) !== savedSnapshot;

    const refreshMediaLibrary = async (showAlert = true) => {
        setMediaLoading(true);
        try {
            const uploads = await fetchAdminUploads();
            setMediaItems(uploads);
            return uploads;
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                throw authError;
            }
            setMediaItems([]);
            if (showAlert) {
                alert(error instanceof Error ? error.message : 'Failed to load media library');
            }
            return [];
        } finally {
            setMediaLoading(false);
        }
    };

    const refreshAuditLog = async (showAlert = true) => {
        setAuditLoading(true);
        try {
            const items = await fetchAdminAudit();
            setAuditItems(items);
            return items;
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                throw authError;
            }
            setAuditItems([]);
            if (showAlert) {
                alert(error instanceof Error ? error.message : 'Failed to load audit log');
            }
            return [];
        } finally {
            setAuditLoading(false);
        }
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const nextData = await fetchAdminData();
            setData(nextData);
            setSavedSnapshot(JSON.stringify(nextData));
            await refreshMediaLibrary(false);
            await refreshAuditLog(false);
            setAuthed(true);
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                setAuthed(false);
            } else {
                alert('Backend Error');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const hasSession = await fetchAdminSession();
                if (!active) return;
                if (hasSession) {
                    await loadData();
                } else {
                    setAuthed(false);
                    setLoading(false);
                }
            } catch {
                if (!active) return;
                setAuthed(false);
                setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const persistData = async (nextData: any, successMessage?: string) => {
        setSaving(true);
        try {
            const saved = await saveAdminData(nextData);
            setData(saved);
            setSavedSnapshot(JSON.stringify(saved));
            await refreshAuditLog(false);
            if (successMessage) {
                alert(successMessage);
            }
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                setAuthed(false);
                return;
            }
            alert(error instanceof Error ? error.message : 'Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const handleUpload = async (file: File) => {
        const url = await uploadAdminImage(file);
        try {
            await refreshMediaLibrary(false);
            await refreshAuditLog(false);
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                setAuthed(false);
            }
        }
        return url;
    };

    const handleSave = async () => {
        await persistData(data, 'Changes saved successfully');
    };

    const handleReset = async (mode: 'demo' | 'blank') => {
        const label = mode === 'blank' ? 'blank starter' : 'demo starter';
        if (!confirm(`Reset the site content to the ${label}? This will overwrite the current admin data.`)) {
            return;
        }

        setSaving(true);
        try {
            const reset = await resetAdminData(mode);
            setData(reset);
            setSavedSnapshot(JSON.stringify(reset));
            await refreshMediaLibrary(false);
            await refreshAuditLog(false);
            alert(`Content reset to the ${label} successfully`);
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                setAuthed(false);
                return;
            }
            alert(error instanceof Error ? error.message : 'Failed to reset content');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUpload = async (item: MediaItem) => {
        if (!confirm(`Delete "${item.name}" from the media library?`)) {
            return;
        }

        if (item.inUse && isDirty) {
            alert('Please save or reset your unsaved changes before removing a file that is still used on the site.');
            return;
        }

        setMediaBusyName(item.name);
        try {
            await deleteAdminUpload(item.name);
            await refreshMediaLibrary(false);
            await refreshAuditLog(false);
            alert('File deleted successfully');
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                setAuthed(false);
                return;
            }

            if (error instanceof Error && error.message === 'upload_not_found') {
                await refreshMediaLibrary(false);
                alert('This file was already removed.');
                return;
            }

            if (error instanceof Error && error.message === 'upload_in_use') {
                if (!confirm('This file is still referenced in the site content. Remove those references and delete the file?')) {
                    return;
                }

                setSaving(true);
                try {
                    const nextData = removeUploadReferences(data, item.url);
                    const saved = await saveAdminData(nextData);
                    setData(saved);
                    setSavedSnapshot(JSON.stringify(saved));
                    await deleteAdminUpload(item.name);
                    await refreshMediaLibrary(false);
                    await refreshAuditLog(false);
                    alert('References removed and file deleted successfully');
                } catch (nestedError) {
                    if (nestedError === authError || (nestedError instanceof Error && nestedError.message === authError.message)) {
                        setAuthed(false);
                        return;
                    }
                    alert(nestedError instanceof Error ? nestedError.message : 'Failed to delete upload');
                } finally {
                    setSaving(false);
                }
                return;
            }

            alert(error instanceof Error ? error.message : 'Failed to delete upload');
        } finally {
            setMediaBusyName(null);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch(ADMIN_API + '/admin/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } catch {
        }
        setAuthed(false);
        setLoading(false);
    };

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!isDirty) return;
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    if (authed === null || (authed && loading)) {
        return <div style={{ background: 'var(--surface-canvas)', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>Loading...</div>;
    }

    if (!authed) {
        return <LoginScreen onLogin={loadData} />;
    }

    if (!data) {
        return <div style={{ color: '#fff', padding: '2rem' }}>Error loading data.</div>;
    }

    const settings = getSiteSettings(data);
    const adminLogo = resolveImageUrl(settings.logoUrl) || logo;

    return (
        <div dir="rtl" style={{ background: 'var(--surface-canvas)', color: '#fff', fontFamily: 'var(--font-arabic)', minHeight: '100vh', paddingBottom: '5rem' }}>
            <style>{`
                @keyframes greenGlowPulse {
                    0% { box-shadow: 0 0 10px rgba(34,197,94,0.2); border-color: rgba(34,197,94,0.3); }
                    50% { box-shadow: 0 0 25px rgba(34,197,94,0.5); border-color: rgba(34,197,94,0.6); }
                    100% { box-shadow: 0 0 10px rgba(34,197,94,0.2); border-color: rgba(34,197,94,0.3); }
                }
                .admin-section { animation: fadeIn 0.5s ease both; }
                @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
                .admin-header-outer { position: sticky; top: 0; z-index: 100; background: rgba(4,8,19,0.78); backdrop-filter: blur(18px); border-bottom: 1px solid rgba(0, 85, 255,0.18); padding: 1rem 2rem; box-shadow: 0 16px 40px rgba(0,0,0,0.22); }
                .admin-header { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
                .admin-header-logo { display: flex; align-items: center; gap: 1rem; }
                .admin-header-actions { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
                .admin-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 3rem; }
                .admin-body { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
                .admin-kpi-card { background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.025)); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; text-align: center; box-shadow: 0 18px 40px rgba(0,0,0,0.24); }
                .admin-kpi-label { font-size: 0.7rem; color: rgba(255,255,255,0.45); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 800; }
                .admin-chip { display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); box-shadow: inset 0 1px 0 rgba(255,255,255,0.02); }
                .admin-link-button { color: rgba(255,255,255,0.72); text-decoration: none; font-size: 0.85rem; font-weight: 700; padding: 0.55rem 0.95rem; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); }
                .admin-ghost-button { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.74); padding: 0.6rem 1rem; border-radius: 12px; font-weight: 800; cursor: pointer; }
                .admin-primary-button { background: linear-gradient(135deg, var(--color-primary), var(--color-primary-strong)); color: #fff; border: none; padding: 0.7rem 1.5rem; border-radius: 12px; font-weight: 900; cursor: pointer; box-shadow: 0 14px 30px rgba(0,85,255,0.24); }
                .admin-section details,
                .admin-body > details.admin-section { overflow: hidden; }
                .admin-section summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
                .admin-section summary::-webkit-details-marker { display: none; }
                .admin-section summary::after { content: '▾'; color: rgba(255,255,255,0.52); font-size: 0.95rem; transition: transform 0.2s ease; }
                .admin-section[open] summary::after { transform: rotate(180deg); }
                .admin-toolbar-note { font-size: 0.78rem; color: rgba(255,255,255,0.5); margin-top: 4px; }
                .admin-section-title-wrap { display: flex; flex-direction: column; gap: 4px; }
                .admin-inline-actions { display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; }
                @media (max-width: 768px) {
                    .admin-header-outer { padding: 0.75rem 1rem; }
                    .admin-header { flex-direction: column; gap: 0.75rem; align-items: stretch; }
                    .admin-header-logo { justify-content: center; }
                    .admin-header-logo h1 { font-size: 1rem !important; }
                    .admin-header-logo img { height: 32px !important; }
                    .admin-header-actions { justify-content: center; gap: 0.5rem; flex-wrap: wrap; }
                    .admin-header-actions > * { font-size: 0.75rem !important; }
                    .admin-header-actions button { padding: 0.5rem 0.8rem !important; font-size: 0.75rem !important; }
                    .admin-header-actions a { font-size: 0.7rem !important; }
                    .admin-stats-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 0.5rem !important; }
                    .admin-kpi-card { padding: 0.7rem !important; border-radius: 14px !important; }
                    .admin-kpi-card > div:last-child { font-size: 1.1rem !important; }
                    .admin-body { padding: 0 0.5rem; margin-top: 1rem; }
                    .admin-section { padding: 1rem !important; border-radius: 14px !important; margin-bottom: 1.2rem !important; }
                    .admin-section h2 { font-size: 1rem !important; }
                    .admin-inline-actions { width: 100%; }
                }
                @media (max-width: 480px) {
                    .admin-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
                    .admin-header-actions { gap: 0.35rem; }
                    .admin-header-actions .admin-hide-mobile { display: none; }
                }
            `}</style>

            <div className="admin-header-outer">
                <div className="admin-header">
                    <div className="admin-header-logo">
                        <img src={adminLogo} style={{ height: 44, width: 44, objectFit: 'contain', borderRadius: 14, padding: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} alt={settings.brandName} />
                        <div>
                            <div style={{ fontSize: '0.68rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 4 }}>Business Control</div>
                            <h1 style={{ fontSize: '1.28rem', fontWeight: 900, color: '#0055FF', margin: 0 }}>Admin Dashboard</h1>
                            <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{settings.brandName}</div>
                        </div>
                    </div>
                    <div className="admin-header-actions">
                        <div className="admin-chip" style={{ background: isDirty ? 'rgba(245,158,11,0.12)' : 'rgba(34,197,94,0.12)', borderColor: isDirty ? 'rgba(245,158,11,0.25)' : 'rgba(34,197,94,0.3)' }}>
                            <span style={{ fontWeight: 900, color: isDirty ? '#f59e0b' : '#22c55e' }}>{isDirty ? 'Unsaved' : 'Saved'}</span>
                        </div>
                        <div onClick={() => document.getElementById('promo-section')?.scrollIntoView({ behavior: 'smooth' })} className="admin-chip" style={{ cursor: 'pointer', background: 'rgba(0, 85, 255,0.1)', borderColor: 'rgba(0, 85, 255,0.2)' }}>
                            <span style={{ fontSize: '1.1rem' }}>Promo Cars</span><span style={{ fontWeight: 900, color: '#4D88FF' }}>{data.promoCars.length}</span>
                        </div>
                        <div onClick={() => document.getElementById('forsale-section')?.scrollIntoView({ behavior: 'smooth' })} className="admin-chip" style={{ cursor: 'pointer', background: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.3)', animation: 'greenGlowPulse 4s infinite' }}>
                            <span style={{ fontSize: '1.2rem' }}>For Sale</span><span style={{ fontWeight: 900, color: '#4ade80' }}>{(data.carsForSale || []).length}</span>
                        </div>
                        <div onClick={() => document.getElementById('blog-section')?.scrollIntoView({ behavior: 'smooth' })} className="admin-chip" style={{ cursor: 'pointer', background: 'rgba(0, 85, 255,0.1)', borderColor: 'rgba(0, 85, 255,0.2)' }}>
                            <span style={{ fontSize: '1.1rem' }}>Blog</span><span style={{ fontWeight: 900, color: '#0055FF' }}>{(data.posts || []).length}</span>
                        </div>
                        <a href="/" className="admin-link-button">Website</a>
                        <button onClick={() => handleReset('blank')} disabled={saving} className="admin-ghost-button" style={{ borderColor: 'rgba(248,113,113,0.35)', color: '#fecaca', opacity: saving ? 0.6 : 1 }}>Clear Data</button>
                        <button onClick={() => handleReset('demo')} disabled={saving} className="admin-ghost-button" style={{ borderColor: 'rgba(239,68,68,0.35)', color: '#fca5a5', opacity: saving ? 0.6 : 1 }}>Load Demo</button>
                        <button onClick={handleSave} disabled={saving || !isDirty} className="admin-primary-button" style={{ cursor: saving || !isDirty ? 'default' : 'pointer', opacity: saving || !isDirty ? 0.7 : 1 }}>{saving ? 'Saving...' : isDirty ? 'Save' : 'Saved'}</button>
                        <button onClick={handleLogout} className="admin-ghost-button" style={{ color: 'rgba(255,255,255,0.62)' }}>Logout</button>
                    </div>
                </div>
            </div>

            <div className="admin-body">
                <OnboardingChecklist data={data} settings={settings} />
                <LaunchReadinessChecklist data={data} settings={settings} />

                <div className="admin-stats-grid">
                    {[
                        ['Rental Cars', data.fleet.length, '#0055FF'],
                        ['Promos', data.promoCars.length, '#f87171'],
                        ['Luxury Cars', (data.luxuryCars || []).length, '#d4af37'],
                        ['Cars for Sale', (data.carsForSale || []).length, '#4ade80'],
                        ['Blog', (data.posts || []).length, '#fbbf24'],
                        ['Brand', settings.brandName, '#a78bfa'],
                        ['Status', 'Online', '#22c55e']
                    ].map(([label, value, color]) => (
                        <div key={label as string} className="admin-kpi-card" style={{ padding: '1rem' }}>
                            <div className="admin-kpi-label">{label}</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: color as string }}>{value}</div>
                        </div>
                    ))}
                </div>

                <div id="fleet-section">
                <CarListEditor
                    title="Rental Cars"
                    cars={data.fleet}
                    onUploadImage={handleUpload}
                    onChange={(next: any) => setData({ ...data, fleet: next })}
                    onDelete={(next: any) => {
                        const nextData = { ...data, fleet: next };
                        setData(nextData);
                        void persistData(nextData);
                    }}
                    customAction1={{
                        label: 'Promo',
                        onClick: (car: any) => {
                            const nextPromo = { ...car, id: Date.now(), images: [...(car.images || [])] };
                            const nextData = { ...data, promoCars: [...(data.promoCars || []), nextPromo] };
                            setData(nextData);
                            void persistData(nextData, 'Added to promos');
                        }
                    }}
                    customAction2={{
                        label: 'Sale',
                        color: '#22c55e',
                        onClick: (car: any) => {
                            const nextSale = { ...car, id: Date.now(), salePrice: car.price * 300, km: 0, year: 2024, images: [...(car.images || [])] };
                            const nextData = { ...data, carsForSale: [...(data.carsForSale || []), nextSale] };
                            setData(nextData);
                            void persistData(nextData, 'Added to cars for sale');
                        }
                    }}
                />
                </div>

                <div id="promo-section">
                    <CarListEditor
                        title="Promo Cars"
                        cars={data.promoCars}
                        onUploadImage={handleUpload}
                        onChange={(next: any) => setData({ ...data, promoCars: next })}
                        onDelete={(next: any) => {
                            const nextData = { ...data, promoCars: next };
                            setData(nextData);
                            void persistData(nextData);
                        }}
                    />
                </div>

                <div id="luxury-section">
                    <CarListEditor
                        title="Luxury Cars"
                        cars={data.luxuryCars || []}
                        onUploadImage={handleUpload}
                        onChange={(next: any) => setData({ ...data, luxuryCars: next })}
                        onDelete={(next: any) => {
                            const nextData = { ...data, luxuryCars: next };
                            setData(nextData);
                            void persistData(nextData);
                        }}
                    />
                </div>

                <div id="forsale-section">
                    <CarForSaleEditor
                        cars={data.carsForSale || []}
                        onUploadImage={handleUpload}
                        onChange={(next: any) => setData({ ...data, carsForSale: next })}
                        onDelete={(next: any) => {
                            const nextData = { ...data, carsForSale: next };
                            setData(nextData);
                            void persistData(nextData);
                        }}
                    />
                </div>

                <div id="blog-section">
                    <BlogEditor
                        posts={data.posts || []}
                        defaultAuthor={settings.brandName}
                        onChange={(next: any) => setData({ ...data, posts: next })}
                        onDelete={(next: any) => {
                            const nextData = { ...data, posts: next };
                            setData(nextData);
                            void persistData(nextData);
                        }}
                        onUploadImage={handleUpload}
                    />
                </div>

                <div id="settings-section">
                <SettingsEditor
                    settings={settings}
                    onChange={(nextSettings: SiteSettings) => setData({ ...data, settings: nextSettings })}
                    onUploadImage={handleUpload}
                />
                </div>
                <MediaLibrarySection
                    items={mediaItems}
                    loading={mediaLoading}
                    busyName={mediaBusyName}
                    onRefresh={() => refreshMediaLibrary()}
                    onDelete={handleDeleteUpload}
                />
                <AuditLogSection
                    items={auditItems}
                    loading={auditLoading}
                    onRefresh={() => refreshAuditLog()}
                />
                <AdminSecuritySection />
                <SocialLinksEditor links={data.socialLinks || { facebook: '', instagram: '', whatsapp: '' }} onChange={(links: any) => setData({ ...data, socialLinks: links })} />
                <div id="contact-section">
                <PhonesEditor phones={data.phones || { phone1: '', phone2: '', phone3: '' }} onChange={(phones: any) => setData({ ...data, phones })} />
                </div>
            </div>
        </div>
    );
}
function slugify(text: any, isFinal = false) {
    if (!text) return '';
    let s = text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
    if (isFinal) {
        s = s.replace(/^-+/, '').replace(/-+$/, '');
    }
    return s;
}
function CarListEditor({ title, cars, onChange, onDelete, customAction1, customAction2, onUploadImage }: any) {
    const [expanded, setExpanded] = useState<number | null>(null);
    const [uploading, setUploading] = useState(false);

    const update = (i: number, f: string, v: any) => {
        const nextCars = [...cars];
        const updatedCar = { ...nextCars[i], [f]: v };

        if (f === 'name') {
            const frName = typeof v === 'object' ? v.fr : '';
            const enName = typeof v === 'object' ? v.en : '';
            const arName = typeof v === 'object' ? v.ar : v;
            const seedName = frName || enName || arName;
            if (seedName && !updatedCar.slug) {
                updatedCar.slug = slugify(seedName, true);
            }
        }

        nextCars[i] = updatedCar;
        onChange(nextCars);
    };

    const uploadImage = async (file: File, callback: (url: string) => void) => {
        setUploading(true);
        try {
            const url = await onUploadImage(file);
            callback(url);
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                window.location.reload();
                return;
            }
            alert('Image upload failed');
        }
        setUploading(false);
    };

    const iS: any = { background: '#000', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: 8, width: '100%', fontFamily: 'inherit', fontSize: '0.85rem' };
    const labelS: any = { fontSize: '0.65rem', color: '#888', fontWeight: 800, marginBottom: 3, display: 'block' };

    return (
        <section className="admin-section" style={{ background: '#111', padding: '1.5rem', borderRadius: 20, marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div className="admin-section-title-wrap">
                    <h2 style={{ margin: 0 }}>{title}</h2>
                    <div className="admin-toolbar-note">Add, edit, delete, and update prices in one place.</div>
                </div>
                <button onClick={() => onChange([{ id: Date.now(), name: { ar: 'New', fr: 'Nouveau', en: 'New' }, price: '', img: '', specs: [], count: 1, fuel: 'diesel', places: 5, valises: 3, portes: 5, clim: 'A/C' }, ...cars])} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: 8, fontWeight: 800, cursor: 'pointer' }}>+ Add Car</button>
            </div>
            <div style={{ display: 'grid', gap: '0.8rem' }}>
                {cars.map((car: any, i: number) => {
                    const isOpen = expanded === i;
                    const carName = typeof car.name === 'object' ? (car.name.ar || car.name.fr || car.name.en || 'Car') : car.name;
                    return (
                        <div key={car.id} style={{ background: '#0a0a0a', borderRadius: 16, border: `1px solid ${isOpen ? '#0055FF' : '#222'}`, overflow: 'hidden', transition: 'all 0.3s' }}>
                            <div onClick={() => setExpanded(isOpen ? null : i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', cursor: 'pointer', background: isOpen ? 'rgba(0, 85, 255,0.05)' : 'transparent' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flex: 1, minWidth: 0 }}>
                                    {car.img && <img src={car.img.startsWith('http') ? car.img : resolveImageUrl(car.img)} alt="" style={{ width: 44, height: 32, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{carName}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#888' }}>{car.price} MAD ? {car.count > 0 ? `${car.count} available` : 'Out of stock'}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
                                    {customAction1 && <button onClick={(e) => { e.stopPropagation(); customAction1.onClick(car); }} style={{ background: '#f8717122', color: '#f87171', border: '1px solid #f8717144', padding: '0.25rem 0.5rem', borderRadius: 6, fontSize: '0.7rem', cursor: 'pointer', fontWeight: 700 }}>{customAction1.label}</button>}
                                    {customAction2 && <button onClick={(e) => { e.stopPropagation(); customAction2.onClick(car); }} style={{ background: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e44', padding: '0.25rem 0.5rem', borderRadius: 6, fontSize: '0.7rem', cursor: 'pointer', fontWeight: 700 }}>{customAction2.label}</button>}
                                    <button onClick={(e) => { e.stopPropagation(); if (confirm('Delete this car?')) { const nextCars = cars.filter((_: any, idx: number) => idx !== i); if (onDelete) onDelete(nextCars); else onChange(nextCars); } }} style={{ background: '#0055FF22', color: '#ff4444', border: 'none', borderRadius: 6, padding: '0.25rem 0.4rem', cursor: 'pointer', fontSize: '0.8rem' }}>???</button>
                                    <span style={{ color: '#555', fontSize: '0.8rem', marginLeft: 4, transition: 'transform 0.3s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>?</span>
                                </div>
                            </div>

                            {isOpen && (
                                <div style={{ padding: '1rem', borderTop: '1px solid #222', animation: 'fadeIn 0.3s ease' }}>
                                    {uploading && <div style={{ textAlign: 'center', padding: '0.5rem', color: '#0055FF', fontSize: '0.8rem', fontWeight: 800 }}>Uploading image...</div>}

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Main photo</label>
                                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                            {car.img && <img src={car.img.startsWith('http') ? car.img : resolveImageUrl(car.img)} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #333' }} />}
                                            <div style={{ flex: 1, minWidth: 150 }}>
                                                <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files[0]) uploadImage(e.target.files[0], (url) => update(i, 'img', url)); }} style={{ ...iS, padding: '0.4rem', fontSize: '0.75rem' }} />
                                                <input type="text" placeholder="Or paste an image link" value={car.img || ''} onChange={(e: any) => update(i, 'img', e.target.value)} style={{ ...iS, marginTop: 4, fontSize: '0.75rem' }} />
                                                <ImageSourceHint url={car.img} compact />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Extra photos ({(car.images || []).length})</label>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: 6 }}>
                                            {(car.images || []).map((img: string, idx: number) => (
                                                <div key={idx} style={{ position: 'relative' }}>
                                                    <img src={img.startsWith('http') ? img : resolveImageUrl(img)} alt="" style={{ width: 70, height: 50, objectFit: 'cover', borderRadius: 6, border: '1px solid #333' }} />
                                                    <button onClick={() => update(i, 'images', car.images.filter((_: any, j: number) => j !== idx))} style={{ position: 'absolute', top: -4, right: -4, background: '#0055FF', color: '#fff', border: 'none', borderRadius: '50%', width: 18, height: 18, fontSize: '0.55rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</button>
                                                </div>
                                            ))}
                                        </div>
                                        <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files[0]) uploadImage(e.target.files[0], (url) => update(i, 'images', [...(car.images || []), url])); }} style={{ ...iS, padding: '0.4rem', fontSize: '0.75rem' }} />
                                        {(car.images || []).some((img: string) => typeof img === 'string' && img.startsWith('http')) && (
                                            <ImageSourceHint url={(car.images || []).find((img: string) => typeof img === 'string' && img.startsWith('http'))} compact />
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Car name</label>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
                                            <div><label style={{ ...labelS, color: '#0055FF' }}>Arabic</label><input type="text" value={typeof car.name === 'object' ? car.name.ar || '' : car.name} onChange={(e: any) => update(i, 'name', typeof car.name === 'object' ? { ...car.name, ar: e.target.value } : { ar: e.target.value, fr: '', en: '' })} style={iS} /></div>
                                            <div><label style={{ ...labelS, color: '#3b82f6' }}>French</label><input type="text" value={typeof car.name === 'object' ? car.name.fr || '' : ''} onChange={(e: any) => update(i, 'name', { ...(typeof car.name === 'object' ? car.name : { ar: car.name }), fr: e.target.value })} style={iS} /></div>
                                            <div><label style={{ ...labelS, color: '#22c55e' }}>English</label><input type="text" value={typeof car.name === 'object' ? car.name.en || '' : ''} onChange={(e: any) => update(i, 'name', { ...(typeof car.name === 'object' ? car.name : { ar: car.name }), en: e.target.value })} style={iS} /></div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.6rem', marginBottom: '1rem' }}>
                                        <div><label style={labelS}>Price / day</label><input type="number" value={car.price ?? ''} onChange={(e: any) => update(i, 'price', e.target.value === '' ? '' : Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Available cars</label><input type="number" value={car.count ?? 0} onChange={(e: any) => update(i, 'count', Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Fuel</label>
                                            <select value={car.fuel || 'diesel'} onChange={(e: any) => update(i, 'fuel', e.target.value)} style={iS}>
                                                <option value="diesel">Diesel</option><option value="petrol">Petrol</option><option value="both">Diesel + Petrol</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '0.6rem', marginBottom: '1rem' }}>
                                        <div><label style={labelS}>Seats</label><input type="number" value={car.places ?? 5} onChange={(e: any) => update(i, 'places', Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Bags</label><input type="number" value={car.valises ?? 3} onChange={(e: any) => update(i, 'valises', Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Doors</label><input type="number" value={car.portes ?? 5} onChange={(e: any) => update(i, 'portes', Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>A/C</label><input type="text" value={car.clim || 'A/C'} onChange={(e: any) => update(i, 'clim', e.target.value)} style={iS} /></div>
                                    </div>

                                    <details style={{ marginBottom: '0.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '0.8rem' }}>
                                        <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#9ca3af' }}>More details</summary>
                                        <div style={{ marginTop: '0.9rem' }}>
                                            <div style={{ marginBottom: '1rem', background: 'rgba(0, 85, 255,0.05)', padding: '0.8rem', borderRadius: 10, border: '1px dashed rgba(0, 85, 255,0.2)' }}>
                                                <label style={labelS}>Car page link</label>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                    <input type="text" value={car.slug || ''} onChange={(e: any) => update(i, 'slug', slugify(e.target.value, false))} onBlur={(e: any) => update(i, 'slug', slugify(e.target.value, true))} style={{ ...iS, flex: 1, fontSize: '0.75rem', background: 'transparent' }} placeholder="car-slug" />
                                                    <button
                                                        onClick={() => {
                                                            const url = `${window.location.origin}/cars/${car.slug}`;
                                                            navigator.clipboard.writeText(url);
                                                            alert('Link copied to clipboard!');
                                                        }}
                                                        style={{ background: '#0055FF', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: 6, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                                                    >Copy link</button>
                                                </div>
                                                <div style={{ fontSize: '0.65rem', color: '#888', marginTop: 4 }}>
                                                    {window.location.origin}/cars/{car.slug || '...'}
                                                </div>
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <label style={labelS}>Extra specs</label>
                                                {(car.specs || []).map((spec: any, si: number) => (
                                                    <div key={si} style={{ display: 'flex', gap: '0.4rem', marginBottom: 4, alignItems: 'center' }}>
                                                        <input type="text" placeholder="Label" value={spec.label || ''} onChange={(e: any) => { const nextSpecs = [...(car.specs || [])]; nextSpecs[si] = { ...nextSpecs[si], label: e.target.value }; update(i, 'specs', nextSpecs); }} style={{ ...iS, flex: 1 }} />
                                                        <input type="text" placeholder="Value" value={spec.value || ''} onChange={(e: any) => { const nextSpecs = [...(car.specs || [])]; nextSpecs[si] = { ...nextSpecs[si], value: e.target.value }; update(i, 'specs', nextSpecs); }} style={{ ...iS, flex: 1 }} />
                                                        <button onClick={() => update(i, 'specs', car.specs.filter((_: any, j: number) => j !== si))} style={{ background: '#0055FF33', color: '#ff4444', border: 'none', borderRadius: 6, padding: '0.3rem', cursor: 'pointer', fontSize: '0.7rem' }}>?</button>
                                                    </div>
                                                ))}
                                                <button onClick={() => update(i, 'specs', [...(car.specs || []), { label: '', value: '' }])} style={{ background: '#222', color: '#888', border: '1px solid #333', padding: '0.3rem 0.8rem', borderRadius: 6, fontSize: '0.7rem', cursor: 'pointer', marginTop: 4 }}>+ Add spec</button>
                                            </div>
                                        </div>
                                    </details>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function CarForSaleEditor({ cars, onChange, onDelete, onUploadImage }: any) {
    const [expanded, setExpanded] = useState<number | null>(null);
    const [uploading, setUploading] = useState(false);
    const update = (i: number, f: string, v: any) => {
        const nextCars = [...cars];
        const updatedCar = { ...nextCars[i], [f]: v };

        if (f === 'name') {
            const frName = typeof v === 'object' ? v.fr : '';
            const enName = typeof v === 'object' ? v.en : '';
            const arName = typeof v === 'object' ? (v.ar || v) : v;
            const seedName = frName || enName || arName;
            if (seedName) {
                updatedCar.slug = slugify(seedName);
            }
        }

        nextCars[i] = updatedCar;
        onChange(nextCars);
    };
    const uploadImage = async (file: File, callback: (url: string) => void) => {
        setUploading(true);
        try {
            const url = await onUploadImage(file);
            callback(url);
        } catch (error) {
            if (error === authError || (error instanceof Error && error.message === authError.message)) {
                window.location.reload();
                return;
            }
            alert('Image upload failed');
        }
        setUploading(false);
    };
    const iS: any = { background: '#000', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: 8, width: '100%', fontFamily: 'inherit', fontSize: '0.85rem' };
    const labelS: any = { fontSize: '0.65rem', color: '#888', fontWeight: 800, marginBottom: 3, display: 'block' };

    return (
        <section className="admin-section" style={{ background: 'linear-gradient(135deg, #0a1a0a, #111)', padding: '1.5rem', borderRadius: 20, border: '1px solid #004400' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div className="admin-section-title-wrap">
                    <h2 id="forsale-section" style={{ margin: 0 }}>Cars for Sale</h2>
                    <div className="admin-toolbar-note">Add cars for sale, update sale price, and remove old listings.</div>
                </div>
                <button onClick={() => onChange([{ id: Date.now(), name: { ar: 'New car for sale', fr: 'Nouvelle voiture', en: 'New car' }, salePrice: '', km: 0, year: 2024, img: '', images: [], fuel: 'diesel', transmission: 'manual', condition: 'excellent', firstOwner: true, technicalControl: true, places: 5 }, ...cars])} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: 8, fontWeight: 800, cursor: 'pointer' }}>+ Add Car</button>
            </div>
            <div style={{ display: 'grid', gap: '0.8rem' }}>
                {cars.map((car: any, i: number) => {
                    const isOpen = expanded === i;
                    const carName = typeof car.name === 'object' ? (car.name.ar || car.name.fr || car.name.en || 'Car') : car.name;
                    return (
                        <div key={car.id} style={{ background: '#0a0a0a', borderRadius: 16, border: `1px solid ${isOpen ? '#22c55e' : '#22c55e22'}`, overflow: 'hidden', transition: 'all 0.3s' }}>
                            <div onClick={() => setExpanded(isOpen ? null : i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', cursor: 'pointer', background: isOpen ? 'rgba(34,197,94,0.05)' : 'transparent' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flex: 1, minWidth: 0 }}>
                                    {car.img && <img src={car.img.startsWith('http') ? car.img : resolveImageUrl(car.img)} alt="" style={{ width: 44, height: 32, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#4ade80', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{carName}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#888' }}>{car.salePrice?.toLocaleString()} DH ? {car.year || 'Year not set'}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
                                    <button onClick={(e) => { e.stopPropagation(); if (confirm('Delete this car?')) { const nextCars = cars.filter((_: any, idx: number) => idx !== i); if (onDelete) onDelete(nextCars); else onChange(nextCars); } }} style={{ background: '#0055FF22', color: '#ff4444', border: 'none', borderRadius: 6, padding: '0.25rem 0.4rem', cursor: 'pointer', fontSize: '0.8rem' }}>???</button>
                                    <span style={{ color: '#555', fontSize: '0.8rem', marginLeft: 4, transition: 'transform 0.3s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>?</span>
                                </div>
                            </div>

                            {isOpen && (
                                <div style={{ padding: '1rem', borderTop: '1px solid #1a3a1a', animation: 'fadeIn 0.3s ease' }}>
                                    {uploading && <div style={{ textAlign: 'center', padding: '0.5rem', color: '#22c55e', fontSize: '0.8rem', fontWeight: 800 }}>Uploading image...</div>}

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Main photo</label>
                                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                            {car.img && <img src={car.img.startsWith('http') ? car.img : resolveImageUrl(car.img)} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #22c55e33' }} />}
                                            <div style={{ flex: 1, minWidth: 150 }}>
                                                <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files[0]) uploadImage(e.target.files[0], (url) => update(i, 'img', url)); }} style={{ ...iS, padding: '0.4rem', fontSize: '0.75rem' }} />
                                                <input type="text" placeholder="Or paste an image link" value={car.img || ''} onChange={(e: any) => update(i, 'img', e.target.value)} style={{ ...iS, marginTop: 4, fontSize: '0.75rem' }} />
                                                <ImageSourceHint url={car.img} compact />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Extra photos ({(car.images || []).length})</label>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: 6 }}>
                                            {(car.images || []).map((img: string, idx: number) => (
                                                <div key={idx} style={{ position: 'relative' }}>
                                                    <img src={img.startsWith('http') ? img : resolveImageUrl(img)} alt="" style={{ width: 70, height: 50, objectFit: 'cover', borderRadius: 6, border: '1px solid #22c55e33' }} />
                                                    <button onClick={() => update(i, 'images', car.images.filter((_: any, j: number) => j !== idx))} style={{ position: 'absolute', top: -4, right: -4, background: '#0055FF', color: '#fff', border: 'none', borderRadius: '50%', width: 18, height: 18, fontSize: '0.55rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</button>
                                                </div>
                                            ))}
                                        </div>
                                        <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files[0]) uploadImage(e.target.files[0], (url) => update(i, 'images', [...(car.images || []), url])); }} style={{ ...iS, padding: '0.4rem', fontSize: '0.75rem' }} />
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Car name</label>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
                                            <div><label style={{ ...labelS, color: '#0055FF' }}>Arabic</label><input type="text" value={typeof car.name === 'object' ? car.name.ar || '' : car.name} onChange={(e: any) => update(i, 'name', typeof car.name === 'object' ? { ...car.name, ar: e.target.value } : { ar: e.target.value, fr: '', en: '' })} style={iS} /></div>
                                            <div><label style={{ ...labelS, color: '#3b82f6' }}>French</label><input type="text" value={typeof car.name === 'object' ? car.name.fr || '' : ''} onChange={(e: any) => update(i, 'name', { ...(typeof car.name === 'object' ? car.name : { ar: car.name }), fr: e.target.value })} style={iS} /></div>
                                            <div><label style={{ ...labelS, color: '#22c55e' }}>English</label><input type="text" value={typeof car.name === 'object' ? car.name.en || '' : ''} onChange={(e: any) => update(i, 'name', { ...(typeof car.name === 'object' ? car.name : { ar: car.name }), en: e.target.value })} style={iS} /></div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.6rem', marginBottom: '1rem' }}>
                                        <div><label style={labelS}>Sale price</label><input type="number" value={car.salePrice ?? ''} onChange={(e: any) => update(i, 'salePrice', e.target.value === '' ? '' : Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Mileage</label><input type="number" value={car.km || 0} onChange={(e: any) => update(i, 'km', Number(e.target.value))} style={iS} /></div>
                                        <div><label style={labelS}>Year</label><input type="number" value={car.year || 2024} onChange={(e: any) => update(i, 'year', Number(e.target.value))} style={iS} /></div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.6rem', marginBottom: '1rem' }}>
                                        <div><label style={labelS}>Fuel</label>
                                            <select value={car.fuel || 'diesel'} onChange={(e: any) => update(i, 'fuel', e.target.value)} style={iS}>
                                                <option value="diesel">Diesel</option><option value="petrol">Petrol</option><option value="both">Diesel + Petrol</option>
                                            </select>
                                        </div>
                                        <div><label style={labelS}>Transmission</label>
                                            <select value={car.transmission || 'manual'} onChange={(e: any) => update(i, 'transmission', e.target.value)} style={iS}>
                                                <option value="manual">Manual</option><option value="auto">Automatic</option>
                                            </select>
                                        </div>
                                        <div><label style={labelS}>Condition</label>
                                            <select value={car.condition || 'excellent'} onChange={(e: any) => update(i, 'condition', e.target.value)} style={iS}>
                                                <option value="excellent">Excellent</option><option value="good">Good</option><option value="fair">Fair</option>
                                            </select>
                                        </div>
                                        <div><label style={labelS}>Seats</label><input type="number" value={car.places ?? 5} onChange={(e: any) => update(i, 'places', Number(e.target.value))} style={iS} /></div>
                                    </div>

                                    <details style={{ marginBottom: '0.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '0.8rem' }}>
                                        <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#9ca3af' }}>More details</summary>
                                        <div style={{ marginTop: '0.9rem' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ccc', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                    <input type="checkbox" checked={car.firstOwner ?? true} onChange={(e: any) => update(i, 'firstOwner', e.target.checked)} /> First owner
                                                </label>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ccc', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                    <input type="checkbox" checked={car.technicalControl ?? true} onChange={(e: any) => update(i, 'technicalControl', e.target.checked)} /> Technical inspection
                                                </label>
                                            </div>
                                            <div style={{ marginBottom: '1rem', background: 'rgba(34,197,94,0.05)', padding: '0.8rem', borderRadius: 10, border: '1px dashed rgba(34,197,94,0.2)' }}>
                                                <label style={labelS}>Car page link</label>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                    <input type="text" value={car.slug || ''} onChange={(e: any) => update(i, 'slug', slugify(e.target.value, false))} onBlur={(e: any) => update(i, 'slug', slugify(e.target.value, true))} style={{ ...iS, flex: 1, fontSize: '0.75rem', background: 'transparent' }} placeholder="car-slug" />
                                                    <button
                                                        onClick={() => {
                                                            const url = `${window.location.origin}/cars/${car.slug}`;
                                                            navigator.clipboard.writeText(url);
                                                            alert('Link copied to clipboard!');
                                                        }}
                                                        style={{ background: '#22c55e', color: '#07120a', border: 'none', padding: '0.4rem 0.8rem', borderRadius: 6, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                                                    >Copy link</button>
                                                </div>
                                                <div style={{ fontSize: '0.65rem', color: '#888', marginTop: 4 }}>
                                                    {window.location.origin}/cars/{car.slug || '...'}
                                                </div>
                                            </div>
                                        </div>
                                    </details>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function SettingsEditor({
    settings,
    onChange,
    onUploadImage
}: {
    settings: SiteSettings;
    onChange: (settings: SiteSettings) => void;
    onUploadImage: (file: File) => Promise<string>;
}) {
    const [uploadingField, setUploadingField] = useState<'logoUrl' | 'heroImageUrl' | null>(null);
    const iS: any = ADMIN_INPUT_STYLE;
    const labelS: any = { ...ADMIN_LABEL_STYLE, color: '#c4b5fd' };

    const updateField = (field: keyof SiteSettings, value: string) => {
        onChange({ ...settings, [field]: value });
    };

    const updateToggle = (field: keyof SiteSettings, value: boolean) => {
        onChange({ ...settings, [field]: value } as SiteSettings);
    };

    const uploadIntoField = async (field: 'logoUrl' | 'heroImageUrl', file: File) => {
        setUploadingField(field);
        try {
            const url = await onUploadImage(file);
            onChange({ ...settings, [field]: url });
        } catch {
            alert('Image upload failed');
        } finally {
            setUploadingField(null);
        }
    };

    return (
        <section className="admin-section" style={createAdminSectionStyle('rgba(139,92,246,0.25)')}>
            <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ margin: '0 0 0.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.3rem' }}>Settings</span> Business Settings
                </h2>
                <div style={ADMIN_HINT_STYLE}>
                    Update your business name, logo, contact details, homepage images, and booking options here.
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                    <label style={labelS}>Brand Name</label>
                    <input type="text" value={settings.brandName} onChange={(e) => updateField('brandName', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Brand Name Arabic</label>
                    <input type="text" value={settings.brandNameAr} onChange={(e) => updateField('brandNameAr', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Tagline</label>
                    <input type="text" value={settings.brandTagline} onChange={(e) => updateField('brandTagline', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Tagline Arabic</label>
                    <input type="text" value={settings.brandTaglineAr} onChange={(e) => updateField('brandTaglineAr', e.target.value)} style={iS} />
                </div>
                <div style={{ ...ADMIN_PANEL_STYLE, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 110 }}>
                    <label style={{ ...labelS, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.5rem' }}>
                        <span>Delivery Option</span>
                        <input
                            type="checkbox"
                            checked={settings.bookingDeliveryEnabled}
                            onChange={(e) => updateToggle('bookingDeliveryEnabled', e.target.checked)}
                            style={{ width: 18, height: 18, accentColor: '#8b5cf6' }}
                        />
                    </label>
                    <div style={ADMIN_HINT_STYLE}>
                        Turn delivery on or off for the reservation flow without editing code.
                    </div>
                    <div style={{ ...ADMIN_HINT_STYLE, color: settings.bookingDeliveryEnabled ? '#86efac' : '#fca5a5', marginTop: '0.45rem' }}>
                        {settings.bookingDeliveryEnabled ? 'Customers can choose agency pickup or delivery.' : 'Customers will only see agency pickup.'}
                    </div>
                </div>
                <div style={{ ...ADMIN_PANEL_STYLE, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 110 }}>
                    <label style={{ ...labelS, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.5rem' }}>
                        <span>Luxury Module</span>
                        <input
                            type="checkbox"
                            checked={settings.luxuryEnabled}
                            onChange={(e) => updateToggle('luxuryEnabled', e.target.checked)}
                            style={{ width: 18, height: 18, accentColor: '#8b5cf6' }}
                        />
                    </label>
                    <div style={ADMIN_HINT_STYLE}>
                        Enable or disable the `/luxury` route for each client without touching code.
                    </div>
                    <div style={{ ...ADMIN_HINT_STYLE, color: settings.luxuryEnabled ? '#86efac' : '#fca5a5', marginTop: '0.45rem' }}>
                        {settings.luxuryEnabled ? 'Luxury showcase is currently visible.' : 'Luxury showcase is hidden and falls back to a disabled state.'}
                    </div>
                </div>
                <div>
                    <label style={labelS}>City</label>
                    <input type="text" value={settings.city} onChange={(e) => updateField('city', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>City Arabic</label>
                    <input type="text" value={settings.cityAr} onChange={(e) => updateField('cityAr', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Country</label>
                    <input type="text" value={settings.country} onChange={(e) => updateField('country', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Country Arabic</label>
                    <input type="text" value={settings.countryAr} onChange={(e) => updateField('countryAr', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Address</label>
                    <input type="text" value={settings.address} onChange={(e) => updateField('address', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Address Arabic</label>
                    <input type="text" value={settings.addressAr} onChange={(e) => updateField('addressAr', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Contact Email</label>
                    <input type="email" value={settings.email} onChange={(e) => updateField('email', e.target.value)} style={iS} />
                </div>
                <div>
                    <label style={labelS}>Canonical Site URL</label>
                    <input type="url" value={settings.siteUrl} onChange={(e) => updateField('siteUrl', e.target.value)} style={iS} placeholder="https://example.com" />
                </div>
            </div>

            <div style={{ ...ADMIN_PANEL_STYLE, marginBottom: '1rem' }}>
                <div style={{ marginBottom: '0.75rem' }}>
                    <label style={labelS}>Booking Agencies</label>
                    <div style={ADMIN_HINT_STYLE}>
                        One agency per line using `Name | Address`. These options appear in the reservation flow.
                    </div>
                </div>
                <textarea
                    value={settings.bookingAgencyOptions}
                    onChange={(e) => updateField('bookingAgencyOptions', e.target.value)}
                    style={{ ...iS, minHeight: 130, resize: 'vertical' }}
                    placeholder={`Main Office | ${settings.address || 'City Center'}\nAirport Desk | ${settings.city || 'Airport terminal'}`}
                />
                <div style={{ ...ADMIN_HINT_STYLE, marginTop: '0.45rem' }}>
                    Leave it empty to fall back to the main address above.
                </div>
            </div>

            <details style={{ ...ADMIN_PANEL_STYLE, marginBottom: '1rem', padding: '1rem 1rem 0.75rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#d8b4fe' }}>More settings</summary>
                <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                    <div>
                        <label style={labelS}>Google Maps Embed URL</label>
                        <input type="url" value={settings.mapEmbedUrl} onChange={(e) => updateField('mapEmbedUrl', e.target.value)} style={iS} placeholder="https://www.google.com/maps?q=..." />
                    </div>
                    <div>
                        <label style={labelS}>Default SEO Title</label>
                        <input type="text" value={settings.seoDefaultTitle} onChange={(e) => updateField('seoDefaultTitle', e.target.value)} style={iS} />
                    </div>
                    <div>
                        <label style={labelS}>Default SEO Description</label>
                        <textarea value={settings.seoDefaultDescription} onChange={(e) => updateField('seoDefaultDescription', e.target.value)} style={{ ...iS, minHeight: 80, resize: 'vertical' }} />
                    </div>
                    <div>
                        <label style={labelS}>Luxury SEO Title</label>
                        <input type="text" value={settings.luxurySeoTitle} onChange={(e) => updateField('luxurySeoTitle', e.target.value)} style={iS} />
                    </div>
                    <div>
                        <label style={labelS}>Luxury SEO Description</label>
                        <textarea value={settings.luxurySeoDescription} onChange={(e) => updateField('luxurySeoDescription', e.target.value)} style={{ ...iS, minHeight: 80, resize: 'vertical' }} />
                    </div>
                </div>
            </details>

            <details style={{ ...ADMIN_PANEL_STYLE, marginBottom: '1rem', padding: '1rem 1rem 0.75rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#d8b4fe' }}>Luxury page settings</summary>
                <div style={{ marginTop: '1rem' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ ...labelS, marginBottom: '0.35rem' }}>Luxury Route Copy</div>
                        <div style={ADMIN_HINT_STYLE}>
                            Edit the `/luxury` page only if you want a custom premium message.
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                        <div>
                            <label style={labelS}>Luxury Hero Kicker</label>
                            <input type="text" value={settings.luxuryHeroKicker} onChange={(e) => updateField('luxuryHeroKicker', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Hero Title</label>
                            <input type="text" value={settings.luxuryHeroTitle} onChange={(e) => updateField('luxuryHeroTitle', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Hero Accent</label>
                            <input type="text" value={settings.luxuryHeroTitleAccent} onChange={(e) => updateField('luxuryHeroTitleAccent', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Primary CTA Label</label>
                            <input type="text" value={settings.luxuryPrimaryCtaLabel} onChange={(e) => updateField('luxuryPrimaryCtaLabel', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Secondary CTA Label</label>
                            <input type="text" value={settings.luxurySecondaryCtaLabel} onChange={(e) => updateField('luxurySecondaryCtaLabel', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury CTA Title</label>
                            <input type="text" value={settings.luxuryCtaTitle} onChange={(e) => updateField('luxuryCtaTitle', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 1 Value</label>
                            <input type="text" value={settings.luxuryStat1Value} onChange={(e) => updateField('luxuryStat1Value', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 1 Label</label>
                            <input type="text" value={settings.luxuryStat1Label} onChange={(e) => updateField('luxuryStat1Label', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 2 Value</label>
                            <input type="text" value={settings.luxuryStat2Value} onChange={(e) => updateField('luxuryStat2Value', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 2 Label</label>
                            <input type="text" value={settings.luxuryStat2Label} onChange={(e) => updateField('luxuryStat2Label', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 3 Value</label>
                            <input type="text" value={settings.luxuryStat3Value} onChange={(e) => updateField('luxuryStat3Value', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 3 Label</label>
                            <input type="text" value={settings.luxuryStat3Label} onChange={(e) => updateField('luxuryStat3Label', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 4 Value</label>
                            <input type="text" value={settings.luxuryStat4Value} onChange={(e) => updateField('luxuryStat4Value', e.target.value)} style={iS} />
                        </div>
                        <div>
                            <label style={labelS}>Luxury Stat 4 Label</label>
                            <input type="text" value={settings.luxuryStat4Label} onChange={(e) => updateField('luxuryStat4Label', e.target.value)} style={iS} />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelS}>Luxury Hero Description</label>
                            <textarea value={settings.luxuryHeroDescription} onChange={(e) => updateField('luxuryHeroDescription', e.target.value)} style={{ ...iS, minHeight: 84, resize: 'vertical' }} />
                            <div style={{ ...ADMIN_HINT_STYLE, marginTop: '0.35rem' }}>{'Available placeholders: {brandName}, {locationLabel}, {address}'}</div>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelS}>Luxury CTA Description</label>
                            <textarea value={settings.luxuryCtaDescription} onChange={(e) => updateField('luxuryCtaDescription', e.target.value)} style={{ ...iS, minHeight: 84, resize: 'vertical' }} />
                            <div style={{ ...ADMIN_HINT_STYLE, marginTop: '0.35rem' }}>{'Available placeholders: {brandName}, {locationLabel}, {address}'}</div>
                        </div>
                    </div>
                </div>
            </details>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                <div style={ADMIN_PANEL_STYLE}>
                    <label style={labelS}>Logo URL</label>
                    <input type="text" value={settings.logoUrl} onChange={(e) => updateField('logoUrl', e.target.value)} style={iS} placeholder="/uploads/logo.png" />
                    <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files?.[0]) void uploadIntoField('logoUrl', e.target.files[0]); }} style={{ ...iS, marginTop: '0.75rem', padding: '0.45rem' }} />
                    <div style={{ ...ADMIN_HINT_STYLE, marginTop: '0.5rem' }}>{uploadingField === 'logoUrl' ? 'Uploading...' : 'Upload a client logo without redeploying the site.'}</div>
                    <ImageSourceHint url={settings.logoUrl} />
                    <div style={{ ...ADMIN_MUTED_PANEL_STYLE, marginTop: '0.9rem', minHeight: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {(resolveImageUrl(settings.logoUrl) || logo)
                            ? <img src={resolveImageUrl(settings.logoUrl) || logo} alt={settings.brandName} style={{ maxWidth: '100%', maxHeight: 64, objectFit: 'contain' }} />
                            : <span style={{ color: '#555' }}>No logo</span>}
                    </div>
                </div>
                <div style={ADMIN_PANEL_STYLE}>
                    <label style={labelS}>Hero Image URL</label>
                    <input type="text" value={settings.heroImageUrl} onChange={(e) => updateField('heroImageUrl', e.target.value)} style={iS} placeholder="/uploads/hero.jpg" />
                    <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files?.[0]) void uploadIntoField('heroImageUrl', e.target.files[0]); }} style={{ ...iS, marginTop: '0.75rem', padding: '0.45rem' }} />
                    <div style={{ ...ADMIN_HINT_STYLE, marginTop: '0.5rem' }}>{uploadingField === 'heroImageUrl' ? 'Uploading...' : 'Use this to swap the main website hero background per client.'}</div>
                    <ImageSourceHint url={settings.heroImageUrl} />
                    <div style={{ ...ADMIN_MUTED_PANEL_STYLE, marginTop: '0.9rem', minHeight: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {settings.heroImageUrl
                            ? <img src={resolveImageUrl(settings.heroImageUrl)} alt="Hero preview" style={{ width: '100%', height: 140, objectFit: 'cover' }} />
                            : <span style={{ color: '#555' }}>No hero image</span>}
                    </div>
                </div>
            </div>
        </section>
    );
}

function MediaLibrarySection({
    items,
    loading,
    busyName,
    onRefresh,
    onDelete
}: {
    items: MediaItem[];
    loading: boolean;
    busyName: string | null;
    onRefresh: () => Promise<MediaItem[]> | void;
    onDelete: (item: MediaItem) => Promise<void> | void;
}) {
    const usedCount = items.filter((item) => item.inUse).length;

    return (
        <details className="admin-section" style={createAdminSectionStyle('rgba(59,130,246,0.25)')}>
            <summary style={{ cursor: 'pointer', fontWeight: 900, color: '#93c5fd', listStyle: 'none' }}>Photos</summary>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', margin: '1.2rem 0', flexWrap: 'wrap' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.3rem' }}>Media</span> Photos
                    </h2>
                    <div style={{ ...ADMIN_HINT_STYLE, maxWidth: 700 }}>
                        Uploaded client assets live here. Use this section to review reusable images, copy their URLs, and remove files that are no longer needed.
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div className="admin-chip" style={{ fontSize: '0.78rem', color: '#d1d5db' }}>
                        <span>{items.length} files</span>
                        <span style={{ color: '#60a5fa' }}>{usedCount} in use</span>
                    </div>
                    <button onClick={() => void onRefresh()} disabled={loading} className="admin-ghost-button" style={{ borderColor: 'rgba(59,130,246,0.35)', color: '#93c5fd', cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ ...ADMIN_MUTED_PANEL_STYLE, textAlign: 'center', color: '#60a5fa' }}>
                    Loading media library...
                </div>
            ) : !items.length ? (
                <div style={{ ...ADMIN_MUTED_PANEL_STYLE, textAlign: 'center', color: '#6b7280' }}>
                    No uploads yet. As soon as you upload logos, hero images, or blog covers, they will appear here.
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    {items.map((item) => (
                        <article key={item.name} style={{ ...ADMIN_PANEL_STYLE, padding: 0, overflow: 'hidden' }}>
                            <div style={{ height: 150, background: '#030712', borderBottom: '1px solid #1f2937', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.75rem' }}>
                                <img src={resolveImageUrl(item.url)} alt={item.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                                    <span style={{ fontSize: '0.68rem', fontWeight: 900, color: item.inUse ? '#22c55e' : '#f59e0b', background: item.inUse ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)', border: `1px solid ${item.inUse ? 'rgba(34,197,94,0.25)' : 'rgba(245,158,11,0.25)'}`, padding: '0.22rem 0.45rem', borderRadius: 999 }}>
                                        {item.inUse ? 'Used' : 'Unused'}
                                    </span>
                                </div>
                                <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.85rem' }}>
                                    <div>{formatBytes(item.size)}</div>
                                    <div>{formatTimestamp(item.modifiedAt)}</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: '#60a5fa', background: 'rgba(59,130,246,0.08)', borderRadius: 8, padding: '0.45rem 0.55rem', overflowWrap: 'anywhere' }}>{item.url}</div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.6rem' }}>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(item.url);
                                            alert('File URL copied to clipboard');
                                        }}
                                        className="admin-ghost-button"
                                        style={{ flex: 1, background: 'rgba(59,130,246,0.12)', color: '#93c5fd', borderColor: 'rgba(59,130,246,0.2)' }}
                                    >
                                        Copy URL
                                    </button>
                                    <button
                                        onClick={() => void onDelete(item)}
                                        disabled={busyName === item.name}
                                        className="admin-ghost-button"
                                        style={{ flex: 1, background: 'rgba(239,68,68,0.12)', color: '#fca5a5', borderColor: 'rgba(239,68,68,0.2)', cursor: busyName === item.name ? 'default' : 'pointer', opacity: busyName === item.name ? 0.7 : 1 }}
                                    >
                                        {busyName === item.name ? 'Working...' : 'Delete'}
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </details>
    );
}

function AuditLogSection({
    items,
    loading,
    onRefresh
}: {
    items: AuditEntry[];
    loading: boolean;
    onRefresh: () => Promise<AuditEntry[]> | void;
}) {
    const exportAuditLog = () => {
        const content = items.map((entry) => JSON.stringify(entry)).join('\n');
        downloadTextFile(`audit-log-${new Date().toISOString().slice(0, 10)}.jsonl`, content || '', 'application/x-ndjson');
    };

    return (
        <details className="admin-section" style={{ ...createAdminSectionStyle('rgba(14,165,233,0.22)'), marginTop: '2rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 900, color: '#7dd3fc', listStyle: 'none' }}>Admin Activity</summary>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', margin: '1.2rem 0', flexWrap: 'wrap' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.3rem' }}>Audit</span> Admin Activity
                    </h2>
                    <div style={{ ...ADMIN_HINT_STYLE, maxWidth: 700 }}>
                        Review key admin actions like login attempts, saves, resets, uploads, deletes, and rejected access. This helps with client support and handoff tracing.
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div className="admin-chip" style={{ fontSize: '0.78rem', color: '#d1d5db' }}>
                        <span>{items.length} recent events</span>
                    </div>
                    <button onClick={() => void onRefresh()} disabled={loading} className="admin-ghost-button" style={{ borderColor: 'rgba(14,165,233,0.32)', color: '#7dd3fc', cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                    <button onClick={exportAuditLog} disabled={loading || !items.length} className="admin-ghost-button" style={{ borderColor: 'rgba(34,197,94,0.28)', color: '#86efac', cursor: loading || !items.length ? 'default' : 'pointer', opacity: loading || !items.length ? 0.6 : 1 }}>
                        Export JSONL
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ ...ADMIN_MUTED_PANEL_STYLE, textAlign: 'center', color: '#7dd3fc' }}>
                    Loading audit trail...
                </div>
            ) : !items.length ? (
                <div style={{ ...ADMIN_MUTED_PANEL_STYLE, textAlign: 'center', color: '#6b7280' }}>
                    No audit events yet. As soon as admins sign in or edit content, the activity log will appear here.
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                    {items.map((item, index) => (
                        <article key={`${item.at}-${item.action}-${index}`} style={{ ...ADMIN_PANEL_STYLE, display: 'grid', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 900, color: '#fff', fontSize: '0.92rem' }}>{item.action}</span>
                                    <span style={{ fontSize: '0.68rem', fontWeight: 900, color: item.status === 'ok' ? '#4ade80' : item.status === 'rejected' ? '#f87171' : '#facc15', background: item.status === 'ok' ? 'rgba(34,197,94,0.12)' : item.status === 'rejected' ? 'rgba(248,113,113,0.12)' : 'rgba(250,204,21,0.12)', border: `1px solid ${item.status === 'ok' ? 'rgba(34,197,94,0.25)' : item.status === 'rejected' ? 'rgba(248,113,113,0.25)' : 'rgba(250,204,21,0.25)'}`, padding: '0.22rem 0.45rem', borderRadius: 999 }}>
                                        {item.status}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#93c5fd' }}>{formatTimestamp(item.at)}</div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.6rem', fontSize: '0.78rem', color: '#cbd5e1' }}>
                                <div><strong style={{ color: '#fff' }}>User:</strong> {item.user || 'Anonymous'}</div>
                                <div><strong style={{ color: '#fff' }}>IP:</strong> {item.ip || '-'}</div>
                                <div><strong style={{ color: '#fff' }}>Target:</strong> {item.target || '-'}</div>
                            </div>
                            {item.detail ? (
                                <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.58)', background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '0.7rem 0.85rem' }}>
                                    {item.detail}
                                </div>
                            ) : null}
                        </article>
                    ))}
                </div>
            )}
        </details>
    );
}

function AdminSecuritySection() {
    return (
        <details className="admin-section" style={{ ...createAdminSectionStyle('rgba(124,58,237,0.2)'), marginTop: '2rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 900, color: '#c4b5fd', listStyle: 'none' }}>Login & Security</summary>
            <div style={{ ...ADMIN_PANEL_STYLE, maxWidth: 560, marginTop: '1rem' }}>
                <div style={{ ...ADMIN_HINT_STYLE, color: '#ddd' }}>
                    Admin credentials are managed only through the server environment variables <strong>ADMIN_USER</strong> and <strong>ADMIN_PASS</strong>.
                </div>
            </div>
        </details>
    );
}

function SocialLinksEditor({ links, onChange }: { links: { facebook: string; instagram: string; whatsapp: string }; onChange: (links: { facebook: string; instagram: string; whatsapp: string }) => void }) {
    const iS: any = ADMIN_INPUT_STYLE;

    return (
        <details className="admin-section" style={{ ...createAdminSectionStyle('rgba(59,130,246,0.2)'), marginTop: '2rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 900, color: '#93c5fd', listStyle: 'none' }}>Social Links</summary>

            <div style={{ ...ADMIN_PANEL_STYLE, display: 'grid', gap: '1rem', maxWidth: 560, marginTop: '1rem' }}>
                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#93c5fd' }}>Facebook</label>
                    <input
                        type="text"
                        value={links.facebook}
                        onChange={(e) => onChange({ ...links, facebook: e.target.value })}
                        style={iS}
                        placeholder="https://facebook.com/..."
                    />
                </div>

                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#f9a8d4' }}>Instagram</label>
                    <input
                        type="text"
                        value={links.instagram}
                        onChange={(e) => onChange({ ...links, instagram: e.target.value })}
                        style={iS}
                        placeholder="https://instagram.com/..."
                    />
                </div>

                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#86efac' }}>WhatsApp</label>
                    <input
                        type="text"
                        value={links.whatsapp}
                        onChange={(e) => onChange({ ...links, whatsapp: e.target.value })}
                        style={iS}
                        placeholder="Phone number (+212...)"
                    />
                </div>

                <div style={{ ...ADMIN_HINT_STYLE, fontStyle: 'italic' }}>
                    Save changes from the top bar when you finish editing.
                </div>
            </div>
        </details>
    );
}

function PhonesEditor({ phones, onChange }: { phones: { phone1: string; phone2: string; phone3: string }; onChange: (phones: { phone1: string; phone2: string; phone3: string }) => void }) {
    const iS: any = { ...ADMIN_INPUT_STYLE, direction: 'ltr', textAlign: 'left' };

    return (
        <details className="admin-section" style={{ ...createAdminSectionStyle('rgba(239,68,68,0.2)'), marginTop: '2rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 900, color: '#fca5a5', listStyle: 'none' }}>Phone Numbers</summary>

            <div style={{ ...ADMIN_PANEL_STYLE, display: 'grid', gap: '1rem', maxWidth: 560, marginTop: '1rem' }}>
                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#fca5a5' }}>Main phone</label>
                    <input
                        type="text"
                        value={phones.phone1}
                        onChange={(e) => onChange({ ...phones, phone1: e.target.value })}
                        style={iS}
                        placeholder="+212..."
                    />
                </div>

                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#fca5a5' }}>Second phone</label>
                    <input
                        type="text"
                        value={phones.phone2}
                        onChange={(e) => onChange({ ...phones, phone2: e.target.value })}
                        style={iS}
                        placeholder="+212..."
                    />
                </div>

                <div>
                    <label style={{ ...ADMIN_LABEL_STYLE, color: '#fca5a5' }}>Third phone</label>
                    <input
                        type="text"
                        value={phones.phone3}
                        onChange={(e) => onChange({ ...phones, phone3: e.target.value })}
                        style={iS}
                        placeholder="+212..."
                    />
                </div>

                <div style={{ ...ADMIN_HINT_STYLE, fontStyle: 'italic' }}>
                    Save changes from the top bar when you finish editing.
                </div>
            </div>
        </details>
    );
}

function generateSlug(str: string) {
    return str.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function BlogEditor({ posts, onChange, onDelete, onUploadImage, defaultAuthor = 'Brand' }: any) {
    const [expanded, setExpanded] = useState<number | null>(null);
    const [uploading, setUploading] = useState(false);

    const update = (i: number, f: string, v: any) => {
        const nextPosts = [...posts];
        nextPosts[i] = { ...nextPosts[i], [f]: v };
        onChange(nextPosts);
    };

    const uploadImage = async (file: File, callback: (url: string) => void) => {
        setUploading(true);
        try {
            const url = await onUploadImage(file);
            callback(url);
        } catch (error) {
            alert('Image upload failed');
        }
        setUploading(false);
    };

    const iS: any = { background: '#000', border: '1px solid #333', color: '#fff', padding: '0.6rem', borderRadius: 8, width: '100%', fontFamily: 'inherit', fontSize: '0.85rem' };
    const labelS: any = { fontSize: '0.75rem', color: '#fbbf24', fontWeight: 800, marginBottom: 5, display: 'block' };

    return (
        <section className="admin-section" style={{ background: '#111', padding: '1.5rem', borderRadius: 20, marginBottom: '2rem', border: '1px solid rgba(251,191,36,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div className="admin-section-title-wrap">
                    <h2 style={{ margin: 0, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.4rem' }}>Blog</span>
                    </h2>
                    <div className="admin-toolbar-note">Write a title, add one image, a short summary, and publish when ready.</div>
                </div>
                <button onClick={() => onChange([{
                    id: Date.now(),
                    slug: `new-post-${Date.now()}`,
                    title: 'New Article Title',
                    excerpt: 'A short summary for Google search results...',
                    content: 'Write your full HTML content here...',
                    coverImage: '',
                    author: defaultAuthor,
                    publishedAt: new Date().toISOString().split('T')[0],
                    tags: ['location', 'tanger'],
                    metaTitle: '',
                    metaDescription: '',
                    published: false
                }, ...posts])} style={{ background: '#fbbf24', color: '#000', border: 'none', padding: '0.5rem 1rem', borderRadius: 8, fontWeight: 800, cursor: 'pointer' }}>+ Add Post</button>
            </div>

            <div style={{ display: 'grid', gap: '0.8rem' }}>
                {posts.map((post: any, i: number) => {
                    const isOpen = expanded === i;
                    return (
                        <div key={post.id} style={{ background: '#0a0a0a', borderRadius: 16, border: `1px solid ${isOpen ? '#fbbf24' : '#222'}`, overflow: 'hidden', transition: 'all 0.3s' }}>
                            <div onClick={() => setExpanded(isOpen ? null : i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', cursor: 'pointer', background: isOpen ? 'rgba(251,191,36,0.05)' : 'transparent' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flex: 1, minWidth: 0 }}>
                                    {post.coverImage ? (
                                        <img src={post.coverImage.startsWith('http') ? post.coverImage : resolveImageUrl(post.coverImage)} alt="" style={{ width: 44, height: 32, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />
                                    ) : (
                                        <div style={{ width: 44, height: 32, background: '#1a1a1a', borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>??</div>
                                    )}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {post.published ? 'Published' : 'Draft'} ? {post.title}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#888' }}>
                                            {post.publishedAt} ? {post.slug}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
                                    <button onClick={(e) => { e.stopPropagation(); if (confirm('Delete this post?')) { const nextPosts = posts.filter((_: any, idx: number) => idx !== i); if (onDelete) onDelete(nextPosts); else onChange(nextPosts); } }} style={{ background: '#0055FF22', color: '#ff4444', border: 'none', borderRadius: 6, padding: '0.25rem 0.4rem', cursor: 'pointer', fontSize: '0.8rem' }}>???</button>
                                    <span style={{ color: '#555', fontSize: '0.8rem', marginLeft: 4, transition: 'transform 0.3s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>?</span>
                                </div>
                            </div>

                            {isOpen && (
                                <div style={{ padding: '1.25rem', borderTop: '1px solid #222', direction: 'ltr', textAlign: 'left' }}>
                                    {uploading && <div style={{ textAlign: 'center', padding: '0.5rem', color: '#fbbf24', fontSize: '0.8rem', fontWeight: 800 }}>Uploading image...</div>}

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', background: '#111', padding: '0.75rem', borderRadius: 10, border: '1px solid #333' }}>
                                        <label style={{ color: '#fff', fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                            <input type="checkbox" checked={post.published} onChange={e => update(i, 'published', e.target.checked)} style={{ width: 18, height: 18, accentColor: '#fbbf24' }} />
                                            Published
                                        </label>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Title</label>
                                        <input type="text" value={post.title} onChange={e => {
                                            const title = e.target.value;
                                            const slug = generateSlug(title);
                                            const nextPosts = [...posts];
                                            nextPosts[i] = { ...nextPosts[i], title, slug };
                                            onChange(nextPosts);
                                        }} style={iS} />
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Short summary</label>
                                        <textarea value={post.excerpt} onChange={e => update(i, 'excerpt', e.target.value)} style={{ ...iS, minHeight: 70, resize: 'vertical' }} />
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Cover image</label>
                                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                                            {post.coverImage && <img src={post.coverImage.startsWith('http') ? post.coverImage : resolveImageUrl(post.coverImage)} alt="" style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 6, border: '1px solid #333' }} />}
                                            <div style={{ flex: 1 }}>
                                                <input type="file" accept="image/*" onChange={(e: any) => { if (e.target.files[0]) uploadImage(e.target.files[0], (url) => update(i, 'coverImage', url)); }} style={{ ...iS, padding: '0.4rem', fontSize: '0.75rem' }} />
                                                <input type="text" value={post.coverImage || ''} onChange={e => update(i, 'coverImage', e.target.value)} style={{ ...iS, marginTop: 4, fontSize: '0.75rem' }} placeholder="/uploads/blog-cover.webp or https://..." />
                                                <ImageSourceHint url={post.coverImage} compact />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={labelS}>Content</label>
                                        <textarea value={post.content} onChange={e => update(i, 'content', e.target.value)} style={{ ...iS, minHeight: 250, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.8rem' }} />
                                    </div>

                                    <details style={{ marginBottom: '0.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '0.8rem' }}>
                                        <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#9ca3af' }}>More details</summary>
                                        <div style={{ marginTop: '0.9rem' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                                                <div>
                                                    <label style={labelS}>Author</label>
                                                    <input type="text" value={post.author} onChange={e => update(i, 'author', e.target.value)} style={iS} />
                                                </div>
                                                <div>
                                                    <label style={labelS}>Publish date</label>
                                                    <input type="date" value={post.publishedAt} onChange={e => update(i, 'publishedAt', e.target.value)} style={iS} />
                                                </div>
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <label style={labelS}>URL slug</label>
                                                <input type="text" value={post.slug} onChange={e => update(i, 'slug', e.target.value)} style={iS} />
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <label style={labelS}>Meta title</label>
                                                <input type="text" value={post.metaTitle || ''} onChange={e => update(i, 'metaTitle', e.target.value)} style={iS} placeholder={post.title} />
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <label style={labelS}>Meta description</label>
                                                <textarea value={post.metaDescription || post.excerpt} onChange={e => update(i, 'metaDescription', e.target.value)} style={{ ...iS, minHeight: 60, resize: 'vertical' }} />
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <label style={labelS}>Tags</label>
                                                <input type="text" value={(post.tags || []).join(', ')} onChange={e => update(i, 'tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))} style={iS} placeholder="morocco, tangier, rental" />
                                            </div>
                                        </div>
                                    </details>

                                    <div style={{ fontSize: '0.75rem', color: '#555', fontStyle: 'italic', marginTop: '1rem', borderTop: '1px solid #222', paddingTop: '1rem' }}>
                                        Save changes from the top bar when you finish editing.
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
