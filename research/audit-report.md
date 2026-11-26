# DigiToolBay — Phase 1 Workspace, Domain & Infrastructure Audit Report

**Audit Date:** 2026-11-26  
**Workspace:** `c:\Users\HP Victus\OneDrive\Desktop\digitoolbey`  
**Target Domain:** `https://digitoolbay.com`

---

## 1. Executive Summary

The workspace was empty at project start (`digitoolbey`), and the target domain `digitoolbay.com` was newly registered on **2026-11-26** through **BigRock Solutions Ltd** with default BigRock nameservers and no live DNS A/AAAA/CNAME/MX/TXT records. No existing DigiToolBay codebase or GitHub repository existed.

During Phase 1, a clean user-space developer runtime (`Node.js v26.13.1`, `npm 11.20.0`, `Git 2.56.0`, `GitHub CLI 2.106.0`) was installed and verified without requiring elevated privileges or modifying system security policies.

---

## 2. What Already Exists

| Component | Status | Verified Details |
| --- | --- | --- |
| Domain Registration | Active | `DIGITOOLBAY.COM` registered `2026-11-26T13:13:51Z`, expires `2027-11-26T13:13:51Z` via BigRock Solutions Ltd (IANA ID `1495`, RDAP handle `3173873093_DOMAIN_COM-VRSN`). |
| Nameservers | Default Registrar NS | `dns1.bigrock.in`, `dns2.bigrock.in`, `dns3.bigrock.in`, `dns4.bigrock.in`. |
| SOA Record | Present | Primary `dns1.bigrock.in`, admin `amitmndl460.gmail.com`, serial `2026112601`. |
| Git Identity | Configured | `~/.gitconfig` configured (`user.name = WantedPanda`, `user.email = amitmndl460@gmail.com`). |
| GitHub Profile | Exists | `https://github.com/WantedPanda` returns `HTTP 200`. |
| Local Browsers | Installed | Google Chrome, Microsoft Edge, Mozilla Firefox installed for real browser verification. |

---

## 3. What Can Be Reused

- Existing local Git user identity (`WantedPanda` / `amitmndl460@gmail.com`) and GitHub Desktop bundled Git binary (`2.56.0.windows.4`).
- Installed Chromium/Edge browsers for Playwright end-to-end and mobile viewport testing.
- Note on workspace folder name: local folder is named `digitoolbey` (with `e`), while canonical domain and brand are **DigiToolBay** (`digitoolbay.com`). All canonical URLs, repo names (`digitoolbay`), titles, and branding will consistently use `DigiToolBay` / `digitoolbay.com`.

---

## 4. What Is Missing

- **Project codebase:** Workspace had zero files. Full Astro + TypeScript + Tailwind CSS project must be created.
- **Public DNS / Hosting:** No `A`, `AAAA`, `CNAME`, `MX`, or `TXT` records exist on `digitoolbay.com` or `www.digitoolbay.com`. `http://` and `https://` requests fail DNS resolution (`Could not resolve host`).
- **GitHub repository:** `https://github.com/WantedPanda/digitoolbay` returned `HTTP 404` (does not exist yet).
- **Cloudflare Pages project & SSL:** Not yet provisioned; domain is not yet routed through Cloudflare or pointed to Cloudflare Pages.
- **Email DNS records:** None detected currently; before any future DNS cutover, live DNS will be re-checked so any newly added `MX`/`SPF`/`DKIM`/`DMARC`/`TXT` records are preserved.

---

## 5. What Needs Correction or Setup

- Use `npm.cmd` / `npx.cmd` in Windows PowerShell because system PowerShell execution policy is `Restricted` for `.ps1` wrappers (`npm.ps1`).
- Ensure canonical domain enforcement: `https://digitoolbay.com` as primary canonical URL, with permanent (`301`/`308`) redirects from `www.digitoolbay.com` and `http://` to `https://digitoolbay.com`.
- Ensure `*.pages.dev` preview/default hosts serve `X-Robots-Tag: noindex` via `_headers` (or host-scoped rules) so search engines do not index duplicate staging URLs.

---

## 6. What Can Be Automated Locally vs. Account-Access Blockers

### Fully Automatable Now
1. Keyword research (`research/keyword-map.csv`) and competitor analysis (`research/competitor-analysis.md`).
2. Full Astro v7 + TypeScript + Tailwind CSS v4 architecture, brand SVG logo/favicon, global search, 10 category hubs, all 100 genuinely functional client-side tools, and 100 unique original SEO guides.
3. Compliance & trust pages (About, Contact, Privacy Policy, Terms of Service, Disclaimer, Affiliate Disclosure, Editorial Policy, Cookie/Consent preferences), AdSense-ready ad slots (disabled until valid publisher ID), affiliate framework, privacy-respecting analytics events, JSON-LD, XML sitemap, `robots.txt`, `_headers`, `_redirects`.
4. Automated unit tests (Vitest), production build (`npm.cmd run build`), and real browser E2E + mobile viewport QA (Playwright + Chromium).
5. Local Git initialization, commit history, and `wrangler` installation.

### Genuine Account-Access Blockers (Require User Sign-In / Approval at Deployment Stage)
1. **GitHub Push / Repo Creation:** `gh auth status` reports no active CLI login. Creating `WantedPanda/digitoolbay` and pushing requires user authentication (`gh auth login` or GitHub Desktop sign-in).
2. **Cloudflare Pages Deployment & Custom Domain:** `wrangler` has no active Cloudflare session. Deploying to Cloudflare Pages, connecting GitHub CI/CD, and adding custom domain `digitoolbay.com` require user sign-in (`npx.cmd wrangler login` or Cloudflare Dashboard).
3. **Domain DNS / Nameserver Update (BigRock):** Updating nameservers from `dns1-4.bigrock.in` to Cloudflare nameservers (or setting CNAME/A records) requires signing in to BigRock Registrar control panel.
4. **Google Search Console & Google AdSense:** Property verification, sitemap submission, AdSense application, and Google-certified CMP activation require user Google account access and Google review.
