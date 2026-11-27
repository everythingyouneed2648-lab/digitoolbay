# DigiToolBay — Deployment & Domain Report

**Report Date:** 2026-11-27  
**Canonical Production URL:** `https://digitoolbay.com`

---

## 1. Verified Live Infrastructure State

| Resource | Verified Status | Evidence & Notes |
| --- | --- | --- |
| **Local Tests & Build** | **PASSED** | `npm.cmd run test` passed `20/20` Vitest checks; `npm.cmd run build` (`astro check && astro build`) built `131` static pages (`sitemap-index.xml`, `sitemap-0.xml`, `robots.txt`, `_headers`, `_redirects`) with `0` errors, `0` warnings; `node scripts/seo-spider.mjs` reported `0` SEO issues; `npm.cmd run test:e2e` passed `7/7` Playwright Chrome suites (`49.7s`); 100-tool desktop & mobile Chrome audit passed (`AUDIT_DONE 0 0`). |
| **GitHub Repository** | **LIVE & SYNCED** | `https://github.com/everythingyouneed2648-lab/digitoolbay` (public, branch `main`, initial deployment commit `7d276ab`). |
| **Cloudflare Pages Project** | **LIVE (FREE TIER)** | Project `digitoolbay` (`58b549b5-9f1c-47f9-a6dc-a61e0e202180`) connected via Cloudflare GitHub App to `everythingyouneed2648-lab/digitoolbay` (`main`), Preset `Astro`, Build command `npm run build`, Output `dist`, `NODE_VERSION=24`. Deployed 155 files; preview `https://digitoolbay.pages.dev/` returns `HTTP 200` with `X-Robots-Tag: noindex`. |
| **Cloudflare DNS & SSL Zone** | **ACTIVE (FREE TIER)** | Zone `digitoolbay.com` (`3deb26426f75946987bb6fb1af5fc9f1`). Nameservers `sydney.ns.cloudflare.com` and `todd.ns.cloudflare.com`. Proxied `CNAME` records for `digitoolbay.com` and `www.digitoolbay.com` → `digitoolbay.pages.dev`, plus DNS-only `TXT` record for Google Search Console verification. Preserved email safety (0 pre-existing `MX`/`SPF`/`DKIM`/`DMARC` records existed on registrar DNS). |
| **Registrar Nameservers (BigRock)** | **UPDATED & ACTIVE** | BigRock Order `127777916` updated from `dns1.bigrock.in`–`dns4.bigrock.in` to `sydney.ns.cloudflare.com` and `todd.ns.cloudflare.com`. Verified active across `1.1.1.1`, `8.8.8.8`, and Cloudflare authoritative edge. |
| **HTTPS & Canonical Redirects** | **VERIFIED LIVE** | SSL/TLS mode **Full (strict)**, **Always Use HTTPS: ON**, **Automatic HTTPS Rewrites: ON**. Single Redirect Rule `Redirect www to apex` returns `301 Moved Permanently` preserving path and query string from `www.digitoolbay.com` → `https://digitoolbay.com`. |
| **Google Search Console** | **VERIFIED & SUBMITTED** | Domain property `sc-domain:digitoolbay.com` verified via Cloudflare DNS TXT; `https://digitoolbay.com/sitemap-index.xml` submitted with status **`Success`** (`Last read: Nov 26, 2026`). Live URL inspection currently shows `Discovered - currently not indexed` pending Googlebot crawl. |

---

## 2. Live Production Verification Summary

Verified against live Cloudflare edge responses and headless Google Chrome (`390px` viewport):
- `https://digitoolbay.com/` → `HTTP 200 OK` (no `X-Robots-Tag: noindex`, security headers present: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`)
- `http://digitoolbay.com/` → `301 Moved Permanently` → `https://digitoolbay.com/`
- `https://www.digitoolbay.com/` and `http://www.digitoolbay.com/` → `301 Moved Permanently` → `https://digitoolbay.com/`
- `https://www.digitoolbay.com/tools/json-formatter/?a=1` → `301 Moved Permanently` → `https://digitoolbay.com/tools/json-formatter/?a=1`
- `https://digitoolbay.com/robots.txt` → `HTTP 200 OK`, advertising `Sitemap: https://digitoolbay.com/sitemap-index.xml`
- `https://digitoolbay.com/sitemap-index.xml` & `https://digitoolbay.com/sitemap-0.xml` → `HTTP 200 OK` (`124` `<loc>` entries; `/404/` excluded)
- `https://digitoolbay.com/assets/pdf.worker.min.mjs` → `HTTP 200 OK` (`application/javascript`)
- `https://digitoolbay.com/nonexistent-page-check/` → `HTTP 404 Not Found`
- Live headless Chrome checks across `/`, `/categories/`, `/blog/`, `/about/`, `/contact/`, `/legal/privacy-policy/`, `/tools/percentage-calculator/`, `/tools/json-formatter/`, `/tools/merge-pdf/`, `/tools/qr-code-generator/`, and interactive `/tools/password-generator/`: `HTTP 200`, `0px` horizontal overflow, `0` console/page/network errors.

---

## 3. Environment Variables Configured on Cloudflare Pages

- `NODE_VERSION` = `24`
- `PUBLIC_SITE_URL` = `https://digitoolbay.com`
- `PUBLIC_ADSENSE_ENABLED` = `false` (keep disabled until live Google AdSense review/approval + certified IAB TCF CMP)
- `PUBLIC_AFFILIATE_ENABLED` = `false` (keep disabled until affiliate programs approve the live domain)
