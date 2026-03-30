const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const { createCorsOptions, parsePort } = require('./backend/server-common.cjs');
const { distDir, ensureStorage, readPublicData, uploadsDir } = require('./backend/site-store.cjs');

const app = express();
const port = parsePort(process.env.WEBSITE_PORT || process.env.PORT, 3009);
const devFrontendUrl = process.env.DEV_FRONTEND_URL || 'http://localhost:5173';
const distIndex = path.join(distDir, 'index.html');
const DEFAULT_SITE_URL = process.env.SITE_URL || `http://localhost:${port}`;
const DEFAULT_SETTINGS = {
  brandName: 'Saadcoches',
  brandTagline: 'Luxury Car Rental',
  city: 'Tangier',
  country: 'Morocco',
  address: 'Tangier',
  siteUrl: '',
  logoUrl: '',
  seoDefaultTitle: 'Saadcoches | Luxury Car Rental in Tangier',
  seoDefaultDescription: 'Luxury and economy car rental in Tangier with WhatsApp booking and airport delivery.',
  luxurySeoTitle: 'Saadcoches | Luxury Collection',
  luxurySeoDescription: 'Discover the premium luxury collection from Saadcoches with high-end vehicles and concierge-style booking.',
  heroImageUrl: ''
};

ensureStorage();

app.use(cors(createCorsOptions()));
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

function getSiteSettings(db) {
  const settings = db && typeof db.settings === 'object' && db.settings ? db.settings : {};
  return {
    ...DEFAULT_SETTINGS,
    ...settings
  };
}

function normalizeSiteUrl(url) {
  return (url || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

function pickLocalizedText(value, fallback = '') {
  if (value && typeof value === 'object') {
    return value.en || value.fr || value.ar || fallback;
  }
  return typeof value === 'string' ? value : fallback;
}

function resolveLogoUrl(settings, siteUrl) {
  if (!settings.logoUrl) {
    return `${siteUrl}/images/logo.png`;
  }
  return settings.logoUrl.startsWith('http') ? settings.logoUrl : `${siteUrl}${settings.logoUrl}`;
}

function resolveHeroImageUrl(settings, siteUrl) {
  if (!settings.heroImageUrl) {
    return `${siteUrl}/images/logo.png`;
  }
  return settings.heroImageUrl.startsWith('http') ? settings.heroImageUrl : `${siteUrl}${settings.heroImageUrl}`;
}

function injectMeta(html, { title, description, image, url, jsonLd }) {
  const og = `
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:type" content="article" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <link rel="canonical" href="${url}" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}`;

  return html
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`)
    .replace('</head>', og + '\n</head>');
}

function buildLocalBusinessJsonLd(settings, siteUrl, logoUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.brandName || DEFAULT_SETTINGS.brandName,
    url: siteUrl,
    image: logoUrl,
    logo: logoUrl,
    email: settings.email || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: settings.city || DEFAULT_SETTINGS.city,
      addressCountry: settings.country || DEFAULT_SETTINGS.country,
      streetAddress: settings.address || settings.city || DEFAULT_SETTINGS.address
    }
  };
}

function sendMetaPage(res, html, meta) {
  res.type('text/html').send(injectMeta(html, meta));
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'website' });
});

app.get('/api/data', (_req, res) => {
  res.json(readPublicData());
});

app.get('/robots.txt', (_req, res) => {
  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);

  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml`
  );
});

app.get('/sitemap.xml', (_req, res) => {
  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const posts = Array.isArray(db.posts) ? db.posts.filter((post) => post.published) : [];

  const staticPages = [
    { loc: siteUrl, priority: '1.0', changefreq: 'weekly' },
    { loc: `${siteUrl}/fleet`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${siteUrl}/contact`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${siteUrl}/blog`, priority: '0.9', changefreq: 'daily' },
    ...(settings.luxuryEnabled === false ? [] : [{ loc: `${siteUrl}/luxury`, priority: '0.8', changefreq: 'weekly' }])
  ];

  const postPages = posts.map((post) => ({
    loc: `${siteUrl}/blog/${post.slug}`,
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: post.updatedAt || post.publishedAt || new Date().toISOString().split('T')[0]
  }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticPages, ...postPages].map((page) => `  <url>
    <loc>${page.loc}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    ${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

app.get('/blog', (_req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/blog`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const city = settings.city || DEFAULT_SETTINGS.city;
  const logoUrl = resolveLogoUrl(settings, siteUrl);

  let html = fs.readFileSync(distIndex, 'utf8');
  html = injectMeta(html, {
    title: settings.seoDefaultTitle || `Blog ${brandName} | Car rental tips in ${city}`,
    description: settings.seoDefaultDescription || `Tips, travel guides, and rental advice from ${brandName} in ${city}.`,
    image: logoUrl,
    url: `${siteUrl}/blog`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: `Blog ${brandName}`,
      url: `${siteUrl}/blog`,
      publisher: { '@type': 'Organization', name: brandName, url: siteUrl }
    }
  });

  res.type('text/html').send(html);
});

app.get('/', (_req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const city = settings.city || DEFAULT_SETTINGS.city;
  const tagline = settings.brandTagline || DEFAULT_SETTINGS.brandTagline;
  const logoUrl = resolveLogoUrl(settings, siteUrl);
  const imageUrl = resolveHeroImageUrl(settings, siteUrl);
  const html = fs.readFileSync(distIndex, 'utf8');

  sendMetaPage(res, html, {
    title: settings.seoDefaultTitle || `${brandName} | ${tagline} in ${city}`,
    description: settings.seoDefaultDescription || `${brandName} offers premium and economy car rental in ${city} with flexible booking and direct support.`,
    image: imageUrl,
    url: siteUrl,
    jsonLd: buildLocalBusinessJsonLd(settings, siteUrl, logoUrl)
  });
});

app.get('/fleet', (_req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/fleet`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const city = settings.city || DEFAULT_SETTINGS.city;
  const imageUrl = resolveHeroImageUrl(settings, siteUrl);
  const html = fs.readFileSync(distIndex, 'utf8');
  const fleetCount = Array.isArray(db.fleet) ? db.fleet.length : 0;

  sendMetaPage(res, html, {
    title: `${brandName} Fleet | Car Rental in ${city}`,
    description: `Browse ${fleetCount || 'our'} rental vehicles from ${brandName} in ${city}, with flexible booking and client-ready fleet options.`,
    image: imageUrl,
    url: `${siteUrl}/fleet`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${brandName} Fleet`,
      url: `${siteUrl}/fleet`,
      description: `Rental fleet from ${brandName} in ${city}.`,
      publisher: { '@type': 'Organization', name: brandName, url: siteUrl }
    }
  });
});

app.get('/contact', (_req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/contact`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const city = settings.city || DEFAULT_SETTINGS.city;
  const logoUrl = resolveLogoUrl(settings, siteUrl);
  const html = fs.readFileSync(distIndex, 'utf8');

  sendMetaPage(res, html, {
    title: `Contact ${brandName} | Car Rental in ${city}`,
    description: `Contact ${brandName} for car rental bookings, WhatsApp assistance, and local delivery details in ${city}.`,
    image: logoUrl,
    url: `${siteUrl}/contact`,
    jsonLd: buildLocalBusinessJsonLd(settings, siteUrl, logoUrl)
  });
});

app.get('/blog/:slug', (req, res) => {
  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const post = Array.isArray(db.posts) ? db.posts.find((entry) => entry.slug === req.params.slug && entry.published) : null;

  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/blog/${req.params.slug}`);
    return;
  }

  let html = fs.readFileSync(distIndex, 'utf8');

  if (post) {
    const postUrl = `${siteUrl}/blog/${post.slug}`;
    const coverImage = post.coverImage
      ? (post.coverImage.startsWith('http') ? post.coverImage : `${siteUrl}${post.coverImage}`)
      : resolveLogoUrl(settings, siteUrl);

    html = injectMeta(html, {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt || '',
      image: coverImage,
      url: postUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        image: coverImage,
        url: postUrl,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        author: { '@type': 'Organization', name: post.author || brandName },
        publisher: {
          '@type': 'Organization',
          name: brandName,
          logo: { '@type': 'ImageObject', url: resolveLogoUrl(settings, siteUrl) }
        },
        keywords: Array.isArray(post.tags) ? post.tags.join(', ') : ''
      }
    });
  }

  res.type('text/html').send(html);
});

app.get('/cars/:slug', (req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/cars/${req.params.slug}`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const allCars = [
    ...(Array.isArray(db.fleet) ? db.fleet : []),
    ...(Array.isArray(db.promoCars) ? db.promoCars : []),
    ...(Array.isArray(db.luxuryCars) ? db.luxuryCars : []),
    ...(Array.isArray(db.carsForSale) ? db.carsForSale : [])
  ];
  const car = allCars.find((entry) => entry.slug === req.params.slug);
  const html = fs.readFileSync(distIndex, 'utf8');

  if (!car) {
    sendMetaPage(res, html, {
      title: `${brandName} | Vehicle Details`,
      description: settings.seoDefaultDescription || `Explore vehicle details and rental availability from ${brandName}.`,
      image: resolveLogoUrl(settings, siteUrl),
      url: `${siteUrl}/cars/${req.params.slug}`
    });
    return;
  }

  const carName = pickLocalizedText(car.name, 'Vehicle');
  const carSubtitle = pickLocalizedText(car.subtitle, car.category || '');
  const carImage = car.img
    ? (car.img.startsWith('http') ? car.img : `${siteUrl}${car.img}`)
    : resolveHeroImageUrl(settings, siteUrl);

  sendMetaPage(res, html, {
    title: `${carName} | ${brandName}`,
    description: carSubtitle || `Discover ${carName} from ${brandName}.`,
    image: carImage,
    url: `${siteUrl}/cars/${car.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: carName,
      image: carImage,
      description: carSubtitle || `Vehicle details for ${carName}.`,
      brand: { '@type': 'Brand', name: brandName },
      offers: car.price ? {
        '@type': 'Offer',
        price: car.price,
        priceCurrency: 'MAD'
      } : undefined
    }
  });
});

app.get('/luxury', (_req, res) => {
  if (!fs.existsSync(distIndex)) {
    res.redirect(302, `${devFrontendUrl}/luxury`);
    return;
  }

  const db = readPublicData();
  const settings = getSiteSettings(db);
  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const brandName = settings.brandName || DEFAULT_SETTINGS.brandName;
  const city = settings.city || DEFAULT_SETTINGS.city;
  const imageUrl = resolveHeroImageUrl(settings, siteUrl);

  let html = fs.readFileSync(distIndex, 'utf8');
  if (settings.luxuryEnabled === false) {
    html = injectMeta(html, {
      title: `${brandName} | Premium Services`,
      description: `Explore premium rental options and custom packages from ${brandName} in ${city}.`,
      image: imageUrl,
      url: `${siteUrl}/luxury`
    });

    res.type('text/html').send(html);
    return;
  }

  html = injectMeta(html, {
    title: settings.luxurySeoTitle || `${brandName} | Luxury Collection`,
    description: settings.luxurySeoDescription || `Discover the premium luxury collection from ${brandName} in ${city}.`,
    image: imageUrl,
    url: `${siteUrl}/luxury`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${brandName} Luxury Collection`,
      url: `${siteUrl}/luxury`,
      description: settings.luxurySeoDescription || `Discover the premium luxury collection from ${brandName} in ${city}.`,
      publisher: { '@type': 'Organization', name: brandName, url: siteUrl }
    }
  });

  res.type('text/html').send(html);
});

app.use('/uploads', express.static(uploadsDir));
app.use(express.static(distDir, { index: false }));

app.get(/^\/admin(?:\/.*)?$/, (_req, res) => {
  if (process.env.ADMIN_DOMAIN) {
    res.redirect(302, `https://${process.env.ADMIN_DOMAIN}/admin`);
    return;
  }
  res.status(404).type('text/plain').send('Admin is available on the admin domain.');
});

app.get(/^(?!\/(api|uploads)).*/, (req, res) => {
  if (fs.existsSync(distIndex)) {
    res.sendFile(distIndex);
    return;
  }
  res.redirect(302, `${devFrontendUrl}${req.originalUrl || '/'}`);
});

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: 'not_found' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Website server running on 0.0.0.0:${port}`);
});
