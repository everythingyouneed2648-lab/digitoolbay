# DigiToolBay — Monetization & Compliance Plan

**Last Updated:** 2026-11-26  
**Target Channels:** Google AdSense & Relevant Disclosed Affiliate Partnerships

---

## 1. Google AdSense Readiness Status

DigiToolBay has built the complete technical, editorial, and policy infrastructure required *before* submitting an AdSense application:

- **100 working tools + 100 original educational guides** (avoiding "thin / low-value content" rejections common on bare utility wrappers).
- **Required Trust & Legal Pages** linked from every page footer:
  - `/about/` (About Us)
  - `/contact/` (Contact Us)
  - `/legal/privacy-policy/` (Privacy Policy with explicit Google AdSense cookie disclosure and Google partner-sites link)
  - `/legal/terms-of-service/` (Terms of Service)
  - `/legal/disclaimer/` (Financial, Tax, Security & SEO Disclaimers)
  - `/legal/affiliate-disclosure/` (Affiliate Disclosure)
  - `/legal/editorial-policy/` (Editorial & Fact-Checking Standards)
- **Clean `AdSlot` Component (`src/components/AdSlot.astro`):**
  - Strictly separated below the tool workspace (never overlapping buttons, dropzones, or download controls).
  - Reserves container minimum height (`min-h-[100px]`) to prevent Cumulative Layout Shift (CLS).
  - **Currently disabled by default (`PUBLIC_ADSENSE_ENABLED=false`)** with zero placeholder ads and zero fabricated publisher IDs.

### Required Before Enabling Live Ads
1. Complete deployment on live `https://digitoolbay.com` HTTPS.
2. Submit domain for Google AdSense review (approval is solely Google’s decision).
3. For visitors in the **EEA, UK, and Switzerland**, activate a **Google-certified Consent Management Platform (CMP)** supporting IAB TCF v2.2 (such as Google AdSense **Privacy & Messaging**) before serving personalized ads.
4. Configure approved `PUBLIC_ADSENSE_ENABLED=true`, `PUBLIC_ADSENSE_CLIENT=ca-pub-...`, and `public/ads.txt` using verified publisher details only.
5. Obtain jurisdiction-specific legal review of Privacy Policy and Terms as appropriate for target markets.

---

## 2. Privacy & Consent Architecture

- `src/components/ConsentBanner.astro` presents immediate **Essential Only** vs. **Accept Optional Analytics** controls and stores user choice in `localStorage` (`dtb_consent_v1`), reopenable anytime via **Cookie & Consent Settings** in the footer.
- `src/components/AnalyticsHook.astro` never loads GA4 or Cloudflare Web Analytics until consent is granted and valid IDs are configured, and strictly filters telemetry keys (`tool_slug`, `category`, `action`, `format`, `query_length`) so passwords, JWTs, text inputs, and uploaded filenames are never collected.

---

## 3. Affiliate Readiness Plan

- `src/components/AffiliateBanner.astro` reads strictly from `AFFILIATE_OFFERS` when `PUBLIC_AFFILIATE_ENABLED=true` (currently `false` with zero unapproved/fake links).
- Uses `rel="sponsored noopener noreferrer"`, clear "Partner Resource (Affiliate Link)" labeling, and links directly to `/legal/affiliate-disclosure/`.
- **High-fit future categories (only after legitimate affiliate account approval):**
  - Web Hosting / Domains / Edge Services on SEO & Web Design pages
  - Password Managers / Security Suites on Password & Security tool pages
  - Cloud Document / Creative SaaS where genuinely relevant to Productivity & Design visitors
