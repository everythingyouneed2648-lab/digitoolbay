export interface SiteConfig {
  brandName: string;
  tagline: string;
  siteUrl: string;
  contactEmail: string;
  editorialName: string;
  publishDate: string;
  adsenseEnabled: boolean;
  adsenseClient: string;
  ga4MeasurementId: string;
  cfAnalyticsToken: string;
  affiliateEnabled: boolean;
}

export const SITE: SiteConfig = {
  brandName: 'DigiToolBay',
  tagline: 'Smart Online Tools for Everyday Work.',
  siteUrl: (import.meta.env.PUBLIC_SITE_URL || 'https://digitoolbay.com').replace(/\/$/, ''),
  contactEmail: 'contact@digitoolbay.com',
  editorialName: 'DigiToolBay Editorial Team',
  publishDate: '2026-11-26',
  adsenseEnabled: import.meta.env.PUBLIC_ADSENSE_ENABLED === 'true' && Boolean(import.meta.env.PUBLIC_ADSENSE_CLIENT),
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT || '',
  ga4MeasurementId: import.meta.env.PUBLIC_GA4_MEASUREMENT_ID || '',
  cfAnalyticsToken: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN || '',
  affiliateEnabled: import.meta.env.PUBLIC_AFFILIATE_ENABLED === 'true',
};

export interface AffiliateOffer {
  id: string;
  name: string;
  categorySlugs: string[];
  summary: string;
  url: string;
  ctaLabel: string;
}

/**
 * Affiliate catalog starts disabled by default (PUBLIC_AFFILIATE_ENABLED=false)
 * and only renders genuine approved affiliate links when explicitly configured.
 */
export const AFFILIATE_OFFERS: AffiliateOffer[] = [];
