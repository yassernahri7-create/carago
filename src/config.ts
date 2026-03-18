// ─────────────────────────────────────────────────────────────────────────────
// CLIENT BRAND CONFIG
// Edit this file for each new client. Then rebuild and redeploy.
// ─────────────────────────────────────────────────────────────────────────────

const config = {
  /** Brand display name (Latin script) — used in navbar, footer, loading screen */
  brandName: 'Saadcoches',

  /** Brand display name (Arabic script) — used when Arabic language is active */
  brandNameAr: 'سعدكوشيس',

  /** Short tagline shown below brand name in the navbar */
  brandTagline: 'Luxury Car Rental · Tanger',

  /** Primary color — used for buttons, accents, active states, borders */
  primaryColor: '#0055FF',

  /** Primary color slightly darker — used for hover and gradient end states */
  primaryColorDark: '#0033A0',

  /** Secondary accent color — can be same as primaryColor, or a complement */
  secondaryColor: '#4D88FF',

  /**
   * City / location displayed in hero badge, footer, contact section
   * e.g. "Tanger, Maroc" or "Casablanca, Maroc"
   */
  city: 'Tanger, Maroc',

  /**
   * Currency label used in the site
   * e.g. "DH" for Moroccan Dirham, "€" for Euro, "SAR" for Saudi Riyal
   */
  currency: 'DH',
} as const;

export default config;
