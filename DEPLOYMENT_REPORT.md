# DigiToolBay — Deployment & Domain Report

**Report Date:** 2026-11-26  
**Target Production Domain:** `https://digitoolbay.com`

---

## 1. Current Verified Infrastructure State

| Resource | Verified Status | Evidence & Notes |
| --- | --- | --- |
| **Local Production Build** | **PASSED** | `npm.cmd run build` (`astro check && astro build`) built **125 static pages**, `sitemap-index.xml`, `sitemap-0.xml`, `robots.txt`, `_headers`, and `_redirects` into `dist/` with **0 errors, 0 warnings**. |
| **Local Git Repository** | **INITIALIZED** | `git init -b main` initialized locally with `.gitignore` protecting `node_modules/`, `dist/`, `.env`, `.astro/`, `.wrangler/`, and test reports. |
| **GitHub Repository (`WantedPanda/digitoolbay`)** | **PENDING USER AUTH** | Remote repo returned `HTTP 404` (does not exist yet). `gh auth status` reports no active CLI login. |
| **Cloudflare Pages Project** | **PENDING USER AUTH** | `npx.cmd wrangler whoami` reports not authenticated (`wrangler login` required). |
| **Domain DNS (`digitoolbay.com`)** | **PARKED AT BIGROCK** | Registered `2026-11-26` via BigRock Solutions Ltd (`dns1.bigrock.in`–`dns4.bigrock.in`). Zero `A`, `AAAA`, `CNAME`, `MX`, or `TXT` records currently exist; HTTP/HTTPS fails DNS resolution until connected. |
| **Google Search Console** | **BLOCKED ON LIVE DNS** | Cannot verify domain ownership or submit `https://digitoolbay.com/sitemap-index.xml` until DNS resolves and user signs into Search Console. |

---

## 2. Exact Steps Required to Go Live (Shortest Action Path)

1. **Authenticate GitHub & Push Code:**
   Run in PowerShell from `c:\Users\HP Victus\OneDrive\Desktop\digitoolbey`:
   ```powershell
   gh auth login
   gh repo create WantedPanda/digitoolbay --public --source . --remote origin --push
   ```
   *(Or sign into GitHub Desktop, publish repository `digitoolbay`, and push `main`.)*

2. **Connect GitHub to Cloudflare Pages (Recommended CI/CD):**
   - Sign in at [dash.cloudflare.com](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Select `WantedPanda/digitoolbay`, branch `main`, Framework preset **Astro**, Build command `npm run build`, Build output directory `dist`.
   - Deploy and verify `https://<project>.pages.dev` loads cleanly (and notice `public/_headers` sends `X-Robots-Tag: noindex` on `*.pages.dev` automatically).

3. **Connect Custom Domain & Preserve Email Records:**
   - Check BigRock DNS first for any newly added `MX`, `SPF`, `DKIM`, or `DMARC` records before making changes (none existed on `2026-11-26`).
   - Add `digitoolbay.com` to Cloudflare (either by switching BigRock nameservers to your Cloudflare zone nameservers and importing/recreating any email records, or adding the custom domain in Cloudflare Pages).
   - In **Cloudflare Pages > Custom Domains**, bind `digitoolbay.com` (and `www.digitoolbay.com`).
   - Enable **Always Use HTTPS** and create a **Single Redirect / Bulk Redirect** rule: `www.digitoolbay.com` → `https://digitoolbay.com` (`301` permanent redirect, preserving path/query).

4. **Verify Live Production Site:**
   - Confirm `https://digitoolbay.com/`, `https://digitoolbay.com/tools/percentage-calculator/`, `https://digitoolbay.com/robots.txt`, and `https://digitoolbay.com/sitemap-index.xml` return `HTTP 200` over HTTPS, and `http://` + `https://www.digitoolbay.com` redirect `301` to `https://digitoolbay.com`.

5. **Google Search Console Verification:**
   - Add domain property `digitoolbay.com` in Google Search Console, verify via the Cloudflare TXT DNS record, and submit `https://digitoolbay.com/sitemap-index.xml`.
