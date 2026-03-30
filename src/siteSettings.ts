export type SupportedLanguage = 'ar' | 'fr' | 'en';

export type SiteSettings = {
  brandName: string;
  brandNameAr: string;
  brandTagline: string;
  brandTaglineAr: string;
  bookingDeliveryEnabled: boolean;
  bookingAgencyOptions: string;
  luxuryEnabled: boolean;
  luxuryHeroKicker: string;
  luxuryHeroTitle: string;
  luxuryHeroTitleAccent: string;
  luxuryHeroDescription: string;
  luxuryStat1Value: string;
  luxuryStat1Label: string;
  luxuryStat2Value: string;
  luxuryStat2Label: string;
  luxuryStat3Value: string;
  luxuryStat3Label: string;
  luxuryStat4Value: string;
  luxuryStat4Label: string;
  luxuryCtaTitle: string;
  luxuryCtaDescription: string;
  luxuryPrimaryCtaLabel: string;
  luxurySecondaryCtaLabel: string;
  city: string;
  cityAr: string;
  country: string;
  countryAr: string;
  address: string;
  addressAr: string;
  email: string;
  siteUrl: string;
  mapEmbedUrl: string;
  logoUrl: string;
  heroImageUrl: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  luxurySeoTitle: string;
  luxurySeoDescription: string;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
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
};

export function getSiteSettings(source: unknown): SiteSettings {
  const settingsSource =
    source && typeof source === 'object' && 'settings' in source && source.settings && typeof source.settings === 'object'
      ? source.settings
      : source && typeof source === 'object'
        ? source
        : {};

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...settingsSource
  };
}

function pickLocalizedValue(defaultValue: string, arabicValue: string, lang: SupportedLanguage) {
  if (lang === 'ar' && arabicValue) return arabicValue;
  return defaultValue;
}

export function getBrandName(settings: SiteSettings, lang: SupportedLanguage) {
  return pickLocalizedValue(settings.brandName, settings.brandNameAr, lang);
}

export function getBrandTagline(settings: SiteSettings, lang: SupportedLanguage) {
  return pickLocalizedValue(settings.brandTagline, settings.brandTaglineAr, lang);
}

export function getCity(settings: SiteSettings, lang: SupportedLanguage) {
  return pickLocalizedValue(settings.city, settings.cityAr, lang);
}

export function getCountry(settings: SiteSettings, lang: SupportedLanguage) {
  return pickLocalizedValue(settings.country, settings.countryAr, lang);
}

export function getAddress(settings: SiteSettings, lang: SupportedLanguage) {
  return pickLocalizedValue(settings.address, settings.addressAr, lang);
}

export function getLocationLabel(settings: SiteSettings, lang: SupportedLanguage) {
  const city = getCity(settings, lang);
  const country = getCountry(settings, lang);
  return [city, country].filter(Boolean).join(', ');
}

export function getMapEmbedUrl(settings: SiteSettings) {
  if (settings.mapEmbedUrl) return settings.mapEmbedUrl;

  const query = [settings.address, settings.city, settings.country]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(', ');

  if (!query) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function getBookingAgencies(settings: SiteSettings, lang: SupportedLanguage) {
  const fallbackName =
    lang === 'ar'
      ? '\u0627\u0644\u0648\u0643\u0627\u0644\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629'
      : lang === 'fr'
        ? 'Agence principale'
        : 'Main office';

  const lines = settings.bookingAgencyOptions
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = lines
    .map((line, index) => {
      const [namePart, ...addressParts] = line.split('|').map((part) => part.trim());
      return {
        id: `agency-${index + 1}`,
        name: namePart || `${fallbackName} ${index + 1}`,
        address: addressParts.join(' | ') || getAddress(settings, lang) || getLocationLabel(settings, lang)
      };
    })
    .filter((agency) => agency.name || agency.address);

  if (parsed.length > 0) return parsed;

  const fallbackAddress = getAddress(settings, lang) || getLocationLabel(settings, lang);
  if (!fallbackAddress) return [];

  return [{ id: 'agency-1', name: fallbackName, address: fallbackAddress }];
}
