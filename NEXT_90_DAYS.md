# DigiToolBay — Next 90 Days Launch & Growth Roadmap

**Start Reference:** Post-Deployment Day 1 (`2026-11-26` baseline)

---

## Days 1–14: Deployment, Indexing & Telemetry Verification
- **[Done]** GitHub repository (`everythingyouneed2648-lab/digitoolbay`), Cloudflare Pages auto-deploy (`digitoolbay`), BigRock/Cloudflare DNS cutover (`sydney.ns.cloudflare.com`, `todd.ns.cloudflare.com`), **Full (strict)** HTTPS verification, and `www.digitoolbay.com -> https://digitoolbay.com` `301` permanent redirect completed and verified live.
- **[Done]** Verified `sc-domain:digitoolbay.com` domain ownership in Google Search Console via Cloudflare DNS TXT and submitted `https://digitoolbay.com/sitemap-index.xml` (`Success`).
- Configure privacy-safe Cloudflare Web Analytics (`PUBLIC_CF_ANALYTICS_TOKEN`) and/or consented GA4 (`PUBLIC_GA4_MEASUREMENT_ID`) in Cloudflare Pages environment variables to observe real tool usage, zero-result searches, and device breakdowns.
- Run Google Rich Results Test and PageSpeed Insights on representative homepage, category, and tool URLs using live `https://digitoolbay.com` production URLs, and monitor initial Search Console indexing progression.

## Days 15–45: Search Console Monitoring & Early Optimization
- Review Search Console Index Coverage and fix any crawl/canonical anomalies immediately.
- Identify queries with real impressions and low CTR to refine titles/meta descriptions and expand FAQs on matching tool pages.
- Review zero-result search telemetry (`search_zero_results`) to spot missing keyword synonyms or user phrasing gaps in `src/data/tools/*.ts`.
- Publish 4 additional high-intent `/blog/` tutorials targeting real tool workflows (e.g., *Preparing Visa & Form Photos Under 100 KB Locally*, *A4 vs. US Letter PDF Layout Guide*, *Avoiding CSV Encoding Errors Across Excel Regions*, *Testing JWT Expiration & Web Crypto Hashing Safely*).

## Days 46–75: AdSense Readiness Audit & Ethical Outreach
- Confirm clean indexing across core routes, zero console/layout issues, and real organic engagement before applying for Google AdSense.
- Activate Google Privacy & Messaging (certified IAB TCF CMP) in AdSense for EEA/UK/Switzerland once approved, then set `PUBLIC_ADSENSE_ENABLED=true` and verify CLS stays ≤ 0.1 on mobile (`360px`–`430px`).
- Begin personalized, rule-compliant 1-to-1 outreach from [backlink-outreach.csv](file:///c:/Users/HP%20Victus/OneDrive/Desktop/digitoolbey/research/backlink-outreach.csv) and publish helpful technical articles on DEV / Hashnode where genuinely useful.

## Days 76–90: Data-Driven Iteration & Affiliate Testing
- Audit top 20 landing pages in Search Console + analytics; deepen worked examples, regional terminology, and internal links on high-potential tools.
- Evaluate relevant, verified affiliate programs (e.g., reputable password managers on Security pages, cloud/hosting services on Developer/SEO pages) and enable only genuine approved offers with `rel="sponsored"`.
- Compile the first full Monthly SEO & Performance Report based exclusively on verified live telemetry.
