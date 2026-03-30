const fs = require('fs');
const path = require('path');

const storageRoot = path.resolve(process.env.STORAGE_DIR || path.join(__dirname, '..', 'storage'));
const dataFile = path.resolve(process.env.DATA_FILE || path.join(storageRoot, 'db.json'));
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(storageRoot, 'uploads'));
const bundledDataFile = path.join(__dirname, 'db.json');
const bundledUploadsDir = path.join(__dirname, '..', 'public', 'uploads');
const distDir = path.join(__dirname, '..', 'dist');
const publicDir = path.join(__dirname, '..', 'public');

const defaultData = {
  fleet: [],
  promoCars: [],
  luxuryCars: [],
  carsForSale: [],
  posts: [],
  phones: { phone1: '', phone2: '', phone3: '' },
  socialLinks: { facebook: '', instagram: '', whatsapp: '' },
  settings: {
    brandName: 'Saadcoches',
    brandNameAr: '\u0633\u0639\u062f\u0643\u0648\u0634\u064a\u0633',
    brandTagline: 'Luxury Car Rental',
    brandTaglineAr: '\u062a\u0627\u062c\u064a\u0631 \u0633\u064a\u0627\u0631\u0627\u062a \u0641\u0627\u062e\u0631\u0629',
    bookingDeliveryEnabled: true,
    bookingAgencyOptions: '',
    luxuryEnabled: true,
    luxuryHeroKicker: 'SAADCOCHES - LUXURY COLLECTION',
    luxuryHeroTitle: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629',
    luxuryHeroTitleAccent: '\u0627\u0644\u0623\u0633\u0637\u0648\u0631\u064a\u0629',
    luxuryHeroDescription: '\u0627\u0633\u062a\u0645\u062a\u0639 \u0628\u0623\u0631\u0642\u0649 \u0627\u0644\u0633\u064a\u0627\u0631\u0627\u062a \u0641\u064a \u0627\u0644\u0639\u0627\u0644\u0645 \u0645\u0639 {brandName} - \u0645\u062c\u0645\u0648\u0639\u0629 \u0641\u0627\u062e\u0631\u0629 \u062c\u0627\u0647\u0632\u0629 \u0644\u0644\u062d\u062c\u0632 \u0641\u064a {locationLabel}.',
    luxuryStat1Value: '6+',
    luxuryStat1Label: '\u0633\u064a\u0627\u0631\u0629 \u0623\u0633\u0637\u0648\u0631\u064a\u0629',
    luxuryStat2Value: 'VIP',
    luxuryStat2Label: '\u062e\u062f\u0645\u0629 \u0634\u062e\u0635\u064a\u0629',
    luxuryStat3Value: '24/7',
    luxuryStat3Label: '\u062f\u0639\u0645 \u0641\u0648\u0631\u064a',
    luxuryStat4Value: '{locationLabel}',
    luxuryStat4Label: '\u062a\u0648\u0635\u064a\u0644 \u0645\u0631\u0646',
    luxuryCtaTitle: '\u0639\u0634 \u0627\u0644\u062a\u062c\u0631\u0628\u0629 \u0627\u0644\u062a\u064a \u062a\u0633\u062a\u062d\u0642\u0647\u0627',
    luxuryCtaDescription: '\u0644\u0627 \u062a\u0646\u062a\u0638\u0631. \u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0627\u0644\u0622\u0646 \u0648\u0633\u0646\u0631\u062a\u0628 \u0644\u0643 \u062a\u062c\u0631\u0628\u0629 \u0642\u064a\u0627\u062f\u0629 \u0641\u0627\u062e\u0631\u0629 \u0645\u0639 {brandName}.',
    luxuryPrimaryCtaLabel: '\u0627\u0643\u062a\u0634\u0641 \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629',
    luxurySecondaryCtaLabel: '\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627',
    city: 'Tangier',
    cityAr: '\u0637\u0646\u062c\u0629',
    country: 'Morocco',
    countryAr: '\u0627\u0644\u0645\u063a\u0631\u0628',
    address: 'Tangier',
    addressAr: '\u0637\u0646\u062c\u0629',
    email: '',
    siteUrl: '',
    mapEmbedUrl: '',
    logoUrl: '',
    heroImageUrl: '',
    seoDefaultTitle: 'Saadcoches | Luxury Car Rental in Tangier',
    seoDefaultDescription: 'Luxury and economy car rental in Tangier with WhatsApp booking and airport delivery.',
    luxurySeoTitle: 'Saadcoches | Luxury Collection',
    luxurySeoDescription: 'Discover the premium luxury collection from Saadcoches with high-end vehicles and concierge-style booking.'
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function sanitizeString(value, fallback = '', maxLength = 5000) {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

function sanitizeNumber(value, fallback = 0, { min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY, integer = false } = {}) {
  const numberValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numberValue)) return fallback;
  const clamped = Math.min(max, Math.max(min, numberValue));
  return integer ? Math.round(clamped) : clamped;
}

function sanitizeBoolean(value, fallback = false) {
  return typeof value === 'boolean' ? value : fallback;
}

function sanitizeStringMap(value, defaults, maxLength = 500) {
  const source = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [
      key,
      sanitizeString(source[key], fallback, maxLength)
    ])
  );
}

function sanitizeLocalizedText(value, fallback = '') {
  if (value && typeof value === 'object') {
    return {
      ar: sanitizeString(value.ar, fallback, 200),
      fr: sanitizeString(value.fr, fallback, 200),
      en: sanitizeString(value.en, fallback, 200)
    };
  }

  const normalized = sanitizeString(value, fallback, 200);
  return { ar: normalized, fr: normalized, en: normalized };
}

function sanitizeImageUrl(value) {
    const normalized = sanitizeString(value, '', 1000);
    if (!normalized) return '';
    if (normalized.startsWith('/uploads/') || normalized.startsWith('/images/') || normalized.startsWith('http://') || normalized.startsWith('https://')) {
        return normalized;
  }
  return '';
}

function sanitizeStringList(value, maxItems = 10, maxLength = 80) {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => sanitizeString(entry, '', maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeSpecs(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => ({
      label: sanitizeString(entry && entry.label, '', 80),
      value: sanitizeString(entry && entry.value, '', 120)
    }))
    .filter((entry) => entry.label || entry.value)
    .slice(0, 20);
}

function sanitizeImageList(value, maxItems = 12) {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => sanitizeImageUrl(entry))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeColor(value, fallback = '#0055FF') {
    const normalized = sanitizeString(value, '', 20);
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(normalized) ? normalized : fallback;
}

function sanitizeEmail(value, fallback = '') {
    const normalized = sanitizeString(value, fallback, 160);
    if (!normalized) return '';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) ? normalized : fallback;
}

function sanitizeSiteUrl(value, fallback = '') {
    const normalized = sanitizeString(value, fallback, 500);
    if (!normalized) return '';
    if (!/^https?:\/\//i.test(normalized)) {
        return fallback;
    }
    return normalized.replace(/\/+$/, '');
}

function sanitizeHtmlContent(value) {
    let normalized = sanitizeString(value, '', 100000);

    // Strip the highest-risk HTML blocks and event handlers before persisting blog content.
    normalized = normalized
        .replace(/<\s*(script|style|iframe|object|embed|link|meta|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        .replace(/<\s*(script|style|iframe|object|embed|link|meta|base)\b[^>]*\/?>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(["'])[\s\S]*?\1/gi, '')
        .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
        .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1="#"')
        .replace(/(href|src)\s*=\s*(["'])\s*data:text\/html[\s\S]*?\2/gi, '$1="#"');

    return normalized;
}

function sanitizeSlug(value, fallback = '') {
  const normalized = sanitizeString(value, fallback, 120)
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || fallback || `item-${Date.now()}`;
}

function sanitizeFuel(value) {
  const normalized = sanitizeString(value, 'diesel', 20).toLowerCase();
  return ['diesel', 'petrol', 'both'].includes(normalized) ? normalized : 'diesel';
}

function sanitizeTransmission(value) {
  const normalized = sanitizeString(value, 'manual', 20).toLowerCase();
  return ['manual', 'auto'].includes(normalized) ? normalized : 'manual';
}

function sanitizeCondition(value) {
  const normalized = sanitizeString(value, 'excellent', 20).toLowerCase();
  return ['excellent', 'good', 'fair'].includes(normalized) ? normalized : 'excellent';
}

function sanitizeVehicleBase(item, fallbackLabel = 'Vehicle') {
  const source = item && typeof item === 'object' ? item : {};
  const id = sanitizeNumber(source.id, Date.now(), { min: 0 });
  const name = sanitizeLocalizedText(source.name, fallbackLabel);
  const subtitle = sanitizeLocalizedText(source.subtitle, '');
  const slugSource = source.slug || name.fr || name.en || name.ar || fallbackLabel;

  return {
    id,
    name,
    subtitle,
    category: sanitizeString(source.category, '', 100),
    badge: sanitizeString(source.badge, '', 100),
    price: sanitizeNumber(source.price, 0, { min: 0, max: 100000 }),
    img: sanitizeImageUrl(source.img),
    images: sanitizeImageList(source.images),
    specs: sanitizeSpecs(source.specs),
    count: sanitizeNumber(source.count, 0, { min: 0, max: 1000, integer: true }),
    fuel: sanitizeFuel(source.fuel),
    places: sanitizeNumber(source.places, 5, { min: 1, max: 20, integer: true }),
    valises: sanitizeNumber(source.valises, 0, { min: 0, max: 20, integer: true }),
    portes: sanitizeNumber(source.portes, 4, { min: 1, max: 10, integer: true }),
    clim: sanitizeString(source.clim, 'A/C', 40),
    color: sanitizeColor(source.color, '#0055FF'),
    slug: sanitizeSlug(slugSource, `${fallbackLabel}-${id}`)
  };
}

function sanitizeFleetCar(item) {
  return sanitizeVehicleBase(item, 'fleet-car');
}

function sanitizeSaleCar(item) {
  const base = sanitizeVehicleBase(item, 'sale-car');
  const source = item && typeof item === 'object' ? item : {};

  return {
    ...base,
    salePrice: sanitizeNumber(source.salePrice, 0, { min: 0, max: 100000000 }),
    km: sanitizeNumber(source.km, 0, { min: 0, max: 5000000, integer: true }),
    year: sanitizeNumber(source.year, new Date().getFullYear(), { min: 1950, max: 2100, integer: true }),
    transmission: sanitizeTransmission(source.transmission),
    condition: sanitizeCondition(source.condition),
    engineSize: sanitizeString(source.engineSize, '', 40),
    firstOwner: sanitizeBoolean(source.firstOwner, false),
    technicalControl: sanitizeBoolean(source.technicalControl, false),
    description: sanitizeLocalizedText(source.description, '')
  };
}

function sanitizePost(item) {
  const source = item && typeof item === 'object' ? item : {};
  const id = sanitizeNumber(source.id, Date.now(), { min: 0 });
  const title = sanitizeString(source.title, 'Untitled post', 200);
  const publishedAt = sanitizeString(source.publishedAt, new Date().toISOString().split('T')[0], 20);

  return {
    id,
    slug: sanitizeSlug(source.slug || title, `post-${id}`),
    title,
    excerpt: sanitizeString(source.excerpt, '', 500),
    content: sanitizeHtmlContent(source.content),
    coverImage: sanitizeImageUrl(source.coverImage),
    author: sanitizeString(source.author, defaultData.settings.brandName, 120),
    publishedAt,
    tags: sanitizeStringList(source.tags, 12, 50),
    metaTitle: sanitizeString(source.metaTitle, '', 200),
    metaDescription: sanitizeString(source.metaDescription, '', 300),
    published: sanitizeBoolean(source.published, false),
    updatedAt: sanitizeString(source.updatedAt, '', 20)
  };
}

function collectUploadUrls(value, urls = new Set()) {
  if (typeof value === 'string') {
    const normalized = value.split('?')[0];
    if (normalized.startsWith('/uploads/')) {
      urls.add(normalized);
    }
    return urls;
  }

  if (Array.isArray(value)) {
    value.forEach((entry) => collectUploadUrls(entry, urls));
    return urls;
  }

  if (value && typeof value === 'object') {
    Object.values(value).forEach((entry) => collectUploadUrls(entry, urls));
  }

  return urls;
}

function sanitizeSettings(value) {
  const source = value && typeof value === 'object' ? value : {};

  return {
    brandName: sanitizeString(source.brandName, defaultData.settings.brandName, 120),
    brandNameAr: sanitizeString(source.brandNameAr, defaultData.settings.brandNameAr, 120),
    brandTagline: sanitizeString(source.brandTagline, defaultData.settings.brandTagline, 160),
    brandTaglineAr: sanitizeString(source.brandTaglineAr, defaultData.settings.brandTaglineAr, 160),
    bookingDeliveryEnabled: sanitizeBoolean(source.bookingDeliveryEnabled, defaultData.settings.bookingDeliveryEnabled),
    bookingAgencyOptions: sanitizeString(source.bookingAgencyOptions, defaultData.settings.bookingAgencyOptions, 2000),
    luxuryEnabled: sanitizeBoolean(source.luxuryEnabled, defaultData.settings.luxuryEnabled),
    luxuryHeroKicker: sanitizeString(source.luxuryHeroKicker, defaultData.settings.luxuryHeroKicker, 160),
    luxuryHeroTitle: sanitizeString(source.luxuryHeroTitle, defaultData.settings.luxuryHeroTitle, 160),
    luxuryHeroTitleAccent: sanitizeString(source.luxuryHeroTitleAccent, defaultData.settings.luxuryHeroTitleAccent, 160),
    luxuryHeroDescription: sanitizeString(source.luxuryHeroDescription, defaultData.settings.luxuryHeroDescription, 500),
    luxuryStat1Value: sanitizeString(source.luxuryStat1Value, defaultData.settings.luxuryStat1Value, 80),
    luxuryStat1Label: sanitizeString(source.luxuryStat1Label, defaultData.settings.luxuryStat1Label, 120),
    luxuryStat2Value: sanitizeString(source.luxuryStat2Value, defaultData.settings.luxuryStat2Value, 80),
    luxuryStat2Label: sanitizeString(source.luxuryStat2Label, defaultData.settings.luxuryStat2Label, 120),
    luxuryStat3Value: sanitizeString(source.luxuryStat3Value, defaultData.settings.luxuryStat3Value, 80),
    luxuryStat3Label: sanitizeString(source.luxuryStat3Label, defaultData.settings.luxuryStat3Label, 120),
    luxuryStat4Value: sanitizeString(source.luxuryStat4Value, defaultData.settings.luxuryStat4Value, 80),
    luxuryStat4Label: sanitizeString(source.luxuryStat4Label, defaultData.settings.luxuryStat4Label, 120),
    luxuryCtaTitle: sanitizeString(source.luxuryCtaTitle, defaultData.settings.luxuryCtaTitle, 160),
    luxuryCtaDescription: sanitizeString(source.luxuryCtaDescription, defaultData.settings.luxuryCtaDescription, 500),
    luxuryPrimaryCtaLabel: sanitizeString(source.luxuryPrimaryCtaLabel, defaultData.settings.luxuryPrimaryCtaLabel, 120),
    luxurySecondaryCtaLabel: sanitizeString(source.luxurySecondaryCtaLabel, defaultData.settings.luxurySecondaryCtaLabel, 120),
    city: sanitizeString(source.city, defaultData.settings.city, 80),
    cityAr: sanitizeString(source.cityAr, defaultData.settings.cityAr, 80),
    country: sanitizeString(source.country, defaultData.settings.country, 80),
    countryAr: sanitizeString(source.countryAr, defaultData.settings.countryAr, 80),
    address: sanitizeString(source.address, defaultData.settings.address, 200),
    addressAr: sanitizeString(source.addressAr, defaultData.settings.addressAr, 200),
    email: sanitizeEmail(source.email, defaultData.settings.email),
    siteUrl: sanitizeSiteUrl(source.siteUrl, defaultData.settings.siteUrl),
    mapEmbedUrl: sanitizeSiteUrl(source.mapEmbedUrl, defaultData.settings.mapEmbedUrl),
    logoUrl: sanitizeImageUrl(source.logoUrl),
    heroImageUrl: sanitizeImageUrl(source.heroImageUrl),
    seoDefaultTitle: sanitizeString(source.seoDefaultTitle, defaultData.settings.seoDefaultTitle, 200),
    seoDefaultDescription: sanitizeString(source.seoDefaultDescription, defaultData.settings.seoDefaultDescription, 300),
    luxurySeoTitle: sanitizeString(source.luxurySeoTitle, defaultData.settings.luxurySeoTitle, 200),
    luxurySeoDescription: sanitizeString(source.luxurySeoDescription, defaultData.settings.luxurySeoDescription, 300)
  };
}

function sanitizeData(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    fleet: Array.isArray(source.fleet) ? source.fleet.slice(0, 120).map(sanitizeFleetCar) : clone(defaultData.fleet),
    promoCars: Array.isArray(source.promoCars) ? source.promoCars.slice(0, 120).map(sanitizeFleetCar) : clone(defaultData.promoCars),
    luxuryCars: Array.isArray(source.luxuryCars) ? source.luxuryCars.slice(0, 120).map(sanitizeFleetCar) : clone(defaultData.luxuryCars),
    carsForSale: Array.isArray(source.carsForSale) ? source.carsForSale.slice(0, 120).map(sanitizeSaleCar) : clone(defaultData.carsForSale),
    posts: Array.isArray(source.posts) ? source.posts.slice(0, 150).map(sanitizePost) : clone(defaultData.posts),
    phones: sanitizeStringMap(source.phones, defaultData.phones, 50),
    socialLinks: sanitizeStringMap(source.socialLinks, defaultData.socialLinks, 500),
    settings: sanitizeSettings(source.settings)
  };
}

function readBundledData() {
  try {
    return sanitizeData(JSON.parse(fs.readFileSync(bundledDataFile, 'utf8')));
  } catch (_error) {
    return clone(defaultData);
  }
}

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function syncBundledUploads() {
  ensureDirectory(uploadsDir);
  if (!fs.existsSync(bundledUploadsDir)) return;

  for (const entry of fs.readdirSync(bundledUploadsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const source = path.join(bundledUploadsDir, entry.name);
    const target = path.join(uploadsDir, entry.name);
    if (!fs.existsSync(target)) {
      try {
        fs.copyFileSync(source, target);
      } catch (error) {
        console.warn(`Warning: Could not sync bundled upload ${entry.name}: ${error.message}`);
      }
    }
  }
}

function clearUploadsDirectory() {
  ensureDirectory(uploadsDir);

  for (const entry of fs.readdirSync(uploadsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    try {
      fs.unlinkSync(path.join(uploadsDir, entry.name));
    } catch (error) {
      console.warn(`Warning: Could not remove upload ${entry.name}: ${error.message}`);
    }
  }
}

function ensureStorage() {
  ensureDirectory(path.dirname(dataFile));
  ensureDirectory(uploadsDir);

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(readBundledData(), null, 2));
  }

  syncBundledUploads();
}

function readData() {
  ensureStorage();
  try {
    return sanitizeData(JSON.parse(fs.readFileSync(dataFile, 'utf8')));
  } catch (_error) {
    const fallback = readBundledData();
    fs.writeFileSync(dataFile, JSON.stringify(fallback, null, 2));
    return fallback;
  }
}

function readPublicData() {
  return sanitizeData(readData());
}

function writeData(nextData) {
  const sanitized = sanitizeData(nextData);
  ensureStorage();
  fs.writeFileSync(dataFile, JSON.stringify(sanitized, null, 2));
  return sanitized;
}

function listUploads() {
  ensureStorage();
  const usedUploads = collectUploadUrls(readData());

  return fs.readdirSync(uploadsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => {
      const fullPath = path.join(uploadsDir, entry.name);
      const stats = fs.statSync(fullPath);
      const url = `/uploads/${entry.name}`;

      return {
        name: entry.name,
        url,
        size: stats.size,
        modifiedAt: stats.mtime.toISOString(),
        inUse: usedUploads.has(url)
      };
    })
    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
}

function deleteUpload(name) {
  ensureStorage();
  const sanitizedName = sanitizeString(name, '', 255);
  const normalizedName = path.basename(sanitizedName);

  if (!normalizedName || normalizedName !== sanitizedName) {
    return { ok: false, error: 'invalid_upload_name' };
  }

  const filePath = path.join(uploadsDir, normalizedName);
  if (!fs.existsSync(filePath)) {
    return { ok: false, error: 'upload_not_found' };
  }

  const url = `/uploads/${normalizedName}`;
  const usedUploads = collectUploadUrls(readData());
  if (usedUploads.has(url)) {
    return { ok: false, error: 'upload_in_use' };
  }

  fs.unlinkSync(filePath);
  return { ok: true, url };
}

function resetToBundledData() {
  const bundled = readBundledData();
  writeData(bundled);
  clearUploadsDirectory();
  syncBundledUploads();
  return bundled;
}

function resetToBlankStarterData() {
  const bundled = readBundledData();
  const blank = sanitizeData({
    ...bundled,
    fleet: [],
    promoCars: [],
    luxuryCars: [],
    carsForSale: [],
    posts: [],
    phones: { phone1: '', phone2: '', phone3: '' },
    socialLinks: { facebook: '', instagram: '', whatsapp: '' },
    settings: {
      ...bundled.settings,
      email: '',
      siteUrl: '',
      mapEmbedUrl: '',
      logoUrl: '',
      heroImageUrl: ''
    }
  });

  writeData(blank);
  clearUploadsDirectory();
  return blank;
}

module.exports = {
  dataFile,
  deleteUpload,
  distDir,
  ensureStorage,
  listUploads,
  publicDir,
  readData,
  readPublicData,
  resetToBlankStarterData,
  resetToBundledData,
  uploadsDir,
  writeData
};
