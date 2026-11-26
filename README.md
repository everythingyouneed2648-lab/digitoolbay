# DigiToolBay (`digitoolbay.com`)

**DigiToolBay — Smart Online Tools for Everyday Work.**  
A fast, mobile-first static web platform offering **100 functional browser-side tools** across **10 categories**, each paired with an original educational guide, built with **Astro 7**, **TypeScript**, and **Tailwind CSS v4** for **Cloudflare Pages**.

---

## Architecture Highlights

- **Static-First Edge Delivery:** Pure static HTML (`output: 'static'`) with zero backend database, keeping TTFB fast and attack surface minimal.
- **Privacy-First Local Execution:** Image processing (HTML5 Canvas), PDF manipulation (`pdf-lib` & same-origin `pdfjs-dist` Web Worker), Web Crypto (`crypto.getRandomValues`, `SubtleCrypto` SHA-256/512 & PBKDF2 + AES-256-GCM), and text/code utilities run locally inside the visitor's browser.
- **Per-Tool Lazy Loading:** Heavy libraries (`pdf-lib`, `pdfjs-dist`, `qrcode`, `jsbarcode`, `terser`, `js-yaml`, `fast-xml-parser`) load strictly on the tool routes that use them.
- **Central Tool & Guide Registry:**
  - `src/data/categories.ts` — 10 categories
  - `src/data/tools/*.ts` & `src/data/tools.ts` — 100 tools with unique SEO titles, descriptions, synonyms, and related tool links
  - `src/data/guides/*.ts` & `src/data/guides.ts` — 100 original topic-specific guides and FAQs
  - `src/utils/tools/*.ts` — pure TypeScript calculation, conversion, parsing, formatting, and crypto engines
  - `src/scripts/tools/*.ts` — modular UI controllers

---

## Project Structure

```text
digitoolbey/
├── public/
│   ├── assets/pdf.worker.min.mjs
│   ├── favicon.svg
│   ├── images/logo.svg
│   ├── images/og-default.png
│   ├── robots.txt
│   ├── _headers
│   └── _redirects
├── research/
│   ├── audit-report.md
│   ├── backlink-outreach.csv
│   ├── competitor-analysis.md
│   └── keyword-map.csv
├── scripts/
│   ├── generate-og.mjs
│   └── sync-assets.mjs
├── src/
│   ├── components/
│   ├── data/
│   │   ├── guides/
│   │   └── tools/
│   ├── layouts/
│   ├── pages/
│   │   ├── blog/
│   │   ├── categories/
│   │   ├── legal/
│   │   └── tools/
│   ├── scripts/tools/
│   ├── styles/
│   └── utils/tools/
├── tests/
│   ├── e2e/site.spec.ts
│   └── unit/
├── astro.config.mjs
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## Environment Variables

Copy `.env.example` to `.env` for local overrides or set variables in **Cloudflare Pages > Settings > Environment variables**:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | `https://digitoolbay.com` | Canonical domain root used for canonical tags, sitemap, and JSON-LD |
| `PUBLIC_ADSENSE_ENABLED` | `false` | Enables `AdSlot` rendering ONLY when `true` and `PUBLIC_ADSENSE_CLIENT` is set |
| `PUBLIC_ADSENSE_CLIENT` | *(empty)* | Approved AdSense publisher client ID (`ca-pub-...`) |
| `PUBLIC_GA4_MEASUREMENT_ID` | *(empty)* | Consent-gated GA4 Measurement ID (`G-...`) |
| `PUBLIC_CF_ANALYTICS_TOKEN` | *(empty)* | Consent-gated Cloudflare Web Analytics token |
| `PUBLIC_AFFILIATE_ENABLED` | `false` | Enables `AffiliateBanner` only when approved offers exist |

**Never commit `.env`, API keys, or private tokens.**

---

## Local Development & Verification

```bash
# Install dependencies
npm install

# Run local dev server (automatically syncs PDF.js worker)
npm run dev

# Run Vitest unit & registry integrity suite
npm test

# Type-check & build static production output into dist/
npm run build

# Run full Playwright Chrome E2E & mobile QA against dist/
npm run test:e2e
```

*(Note on Windows PowerShell with Restricted `.ps1` execution policy: use `npm.cmd` and `npx.cmd`.)*

---

## Cloudflare Pages Deployment Settings

- **Framework preset:** `Astro`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Production branch:** `main`
- **Node.js compatibility:** `>= 22.23.4` (set `NODE_VERSION=22` or `24`/`26` in Cloudflare Pages env if needed)
- **Canonical Redirect Rule (Cloudflare Dashboard):** Configure Bulk Redirect or Single Redirect rule so `www.digitoolbay.com/*` returns a `301` permanent redirect to `https://digitoolbay.com/$1`, and preserve any email DNS records (`MX`, `SPF`, `DKIM`, `DMARC`, `TXT`) before switching DNS.
