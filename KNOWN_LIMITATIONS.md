# DigiToolBay — Known Limitations & Scope Boundaries

**Last Updated:** 2026-11-26

---

## 1. Tool-Level Technical & Format Boundaries

| Area | Honest Scope / Known Limitation |
| --- | --- |
| **Image Format Support** | Browser HTML5 Canvas decodes standard formats (`JPG`, `PNG`, `WebP`, `GIF`, `BMP`, `SVG`). Proprietary camera RAW files or OS-native `HEIC` without browser codec support return a clear unsupported-format message. Animated GIF/WebP inputs flatten to the first frame during Canvas export. |
| **Image EXIF Metadata** | Local binary parser inspects standard JPEG `APP1` EXIF headers (`Make`, `Model`, `Orientation`, `Date Taken`, `Exposure`, `F-Number`, `ISO`, `Focal Length`, `GPS IFD presence`). Non-JPEG formats (`PNG`, `WebP`, `SVG`) display dimensions, file size, and MIME type with an explicit notice that JPEG EXIF parsing does not apply to them. |
| **PDF Editing (`pdf-lib` & `pdfjs-dist`)** | Requires unencrypted PDFs (password-protected PDFs trigger an explicit error rather than silently failing). Visual PDF watermarks are status overlays, not cryptographic DRM. Reorder PDF Pages limits thumbnail previews to the first 30 pages to prevent mobile RAM spikes. Complex colliding `AcroForm` fields or signed digital signatures may not preserve signature validity across structural merges. |
| **View PDF Metadata** | Reads the standard PDF Document Information Dictionary (`Title`, `Author`, `Subject`, `Keywords`, `Creator`, `Producer`, dates, and page sizes). Custom embedded XMP XML metadata streams outside the Info dictionary are not parsed separately. |
| **JWT Decoder** | Decodes Base64URL JSON header and payload locally and formats `iat`/`nbf`/`exp` timestamps. **Does NOT perform cryptographic signature verification** and never certifies a token as authentic or trustworthy. Encrypted 5-part JWE tokens are outside scope. |
| **Text Encryption & Decryption** | Uses browser native Web Crypto (`PBKDF2-HMAC-SHA256`, 310,000 iterations, random 16B salt + `AES-256-GCM`, random 12B IV). Security depends heavily on passphrase strength, and no independent third-party cryptographic audit is claimed. |
| **Checksum Calculator** | Uses Web Crypto `SubtleCrypto` (`SHA-256`, `SHA-512`, `SHA-384`, legacy `SHA-1`) in browser RAM with a 250 MB safety cap; MD5 is not offered via SubtleCrypto. |
| **XML Formatter & Validator** | Checks syntactic XML 1.0 well-formedness via `fast-xml-parser` with external entity expansion disabled (XXE-safe). Does not validate against external `.xsd` or `.dtd` schemas. |
| **SEO & Website Tools** | Meta Title/Description previews measure rendered Canvas text widths as simulated aids—Google dynamically rewrites titles/snippets and ranking is never guaranteed. Keyword Density & Website Word Frequency process user-pasted text/HTML locally rather than fetching remote URLs (preventing server SSRF). |
| **Financial, Tax & Invoice Tools** | EMI, Compound Interest, Discount, Tip, and Percentage-Based Salary calculators provide mathematical estimates only—excluding lender fees, tax brackets, or personalized financial advice. The Invoice Generator creates a generic printable layout; verify regional VAT/GST/IRS legal requirements before formal tax filing. |
| **Accessibility** | Tested automated DOM/mobile layout checks and semantic HTML/focus controls across Chromium (`320px`–`1280px`). Full manual assistive-technology testing with NVDA/JAWS/VoiceOver screen readers across iOS/macOS/Windows has not yet been performed and is recommended as a follow-up audit. |

---

## 2. Deployment, DNS & Post-Launch Verification Status

- **DNS & `www` Edge Redirect Behavior:** `digitoolbay.com` is Active with SSL on Cloudflare Pages and resolves globally via `sydney.ns.cloudflare.com` and `todd.ns.cloudflare.com`. Some regional ISP DNS caches may hold stale negative NXDOMAIN entries briefly until prior TTLs expire (`www.digitoolbay.com` resolved cleanly on `1.1.1.1`/`8.8.8.8` and Cloudflare edge with `301` redirect to `https://digitoolbay.com`, while Cloudflare Pages Custom Domains lists `www.digitoolbay.com` under HTTP `Verifying` because the zone's `Redirect www to apex` rule intercepts `www` requests at the edge under Universal SSL).
- **Google Indexing & Rankings:** Ownership verification for `sc-domain:digitoolbay.com` and sitemap submission (`https://digitoolbay.com/sitemap-index.xml`, status `Success`) are complete, but Google indexing (`Discovered - currently not indexed`) and organic rankings depend on Googlebot crawling and Google's independent evaluation over time.
- **Google AdSense & Certified CMP:** Ad slots (`src/components/AdSlot.astro`) remain disabled (`PUBLIC_ADSENSE_ENABLED=false`) until the live site accumulates crawl/content evaluation, passes Google AdSense approval, and enables a Google-certified IAB TCF CMP (e.g., Google Privacy & Messaging) for EEA/UK/Switzerland visitors.
- **Analytics Telemetry (`PUBLIC_GA4_MEASUREMENT_ID` / `PUBLIC_CF_ANALYTICS_TOKEN`):** Analytics hooks are built and consent-gated, with measurement tokens unset until configured for live production traffic monitoring.
