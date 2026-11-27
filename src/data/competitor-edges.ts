export interface CategoryEdgeProfile {
  headlineAdvantage: string;
  competitorFlawSolved: string;
  pillars: string[];
  visualCaption: string;
  showcaseImage: string;
}

export const CATEGORY_EDGE_MAP: Record<string, CategoryEdgeProfile> = {
  calculators: {
    headlineAdvantage: 'Transparent Formulas + Zero Ad Clutter',
    competitorFlawSolved: 'Unlike legacy calculator portals with cramped mobile tables, hidden formulas, and single-currency locks.',
    pillars: ['Multi-Currency Presets', 'Live Formula Proof', 'Mobile-First Inputs'],
    visualCaption: 'Precision math & amortization workflows computed locally with instant multi-currency formatting.',
    showcaseImage: '/images/showcase/cat-calculators.webp',
  },
  'text-tools': {
    headlineAdvantage: 'Unicode-Safe + Live Zero-Upload Engine',
    competitorFlawSolved: 'Unlike ad-heavy text tools that corrupt emojis, break on large lists, or require clicking past popups.',
    pillars: ['Intl.Segmenter Emoji-Safe', 'Zero Server Text Logging', 'Instant Live Transforms'],
    visualCaption: 'Grapheme-safe counting, Myers line/word diffing, and multi-convention developer case transforms.',
    showcaseImage: '/images/showcase/cat-text-tools.webp',
  },
  'developer-tools': {
    headlineAdvantage: 'CSPRNG Precision + Line/Col Diagnostics',
    competitorFlawSolved: 'Unlike legacy formatters that hide exact syntax errors, corrupt UTF-8 in btoa(), or use weak Math.random().',
    pillars: ['Web Crypto CSPRNG', 'UTF-8 & Base64URL Native', 'Exact Parse Diagnostics'],
    visualCaption: 'Developer debugging, RFC-compliant parsing, and Web Crypto random/digest inspection in browser RAM.',
    showcaseImage: '/images/showcase/cat-developer-tools.webp',
  },
  'image-tools': {
    headlineAdvantage: '50 MB Local Processing + Target KB & Batch ZIP',
    competitorFlawSolved: 'Unlike cloud compressors with 5 MB paywalls, daily file caps, or black backgrounds on transparent PNGs.',
    pillars: ['No 5 MB Upload Cap', 'Interactive Touch Crop', 'Alpha Channel Safe'],
    visualCaption: 'Client-side HTML5 Canvas compression, touch cropping, pixel color sampling, and multi-size ICO packaging.',
    showcaseImage: '/images/showcase/cat-image-tools.webp',
  },
  'pdf-tools': {
    headlineAdvantage: 'Zero Daily Caps + 100% On-Device PDF Assembly',
    competitorFlawSolved: 'Unlike cloud PDF suites that throttle to 2 free tasks/day or upload private tax & contract PDFs.',
    pillars: ['Unlimited Local Tasks', 'Same-Origin PDF.js Worker', 'One-Click ZIP Export'],
    visualCaption: 'Vector-preserving pdf-lib page assembly and local PDF.js rendering without external file uploads.',
    showcaseImage: '/images/showcase/cat-pdf-tools.webp',
  },
  'converters-and-utilities': {
    headlineAdvantage: '400+ DST IANA Zones + Static Non-Expiring QR',
    competitorFlawSolved: 'Unlike "free" QR sites that hijack printed codes with paid redirect traps or ignore Daylight Saving rules.',
    pillars: ['Direct Static QR (No Traps)', 'BigInt Exact Radix', 'US & UK Imperial Units'],
    visualCaption: 'Accurate unit, base, CSV/JSON, IANA time-zone, and print-ready vector QR/barcode workflows.',
    showcaseImage: '/images/showcase/cat-converters-and-utilities.webp',
  },
  'seo-and-website-tools': {
    headlineAdvantage: 'Real Canvas Pixel Width + Zero SSRF Scraping',
    competitorFlawSolved: 'Unlike thin SEO pages pushing outdated keyword-stuffing myths or unsafe remote URL proxies.',
    pillars: ['Desktop & Mobile SERP', 'Multi-Item JSON-LD', 'Honest Policy Caveats'],
    visualCaption: 'Rendered pixel-width SERP previews, social OG mockups, valid XML sitemaps, and safe copy audits.',
    showcaseImage: '/images/showcase/cat-seo-and-website-tools.webp',
  },
  'web-design-and-css-tools': {
    headlineAdvantage: 'Tokenizer-Safe Minification + WCAG Alpha Contrast',
    competitorFlawSolved: 'Unlike regex minifiers that break calc() spacing or execute untrusted HTML via innerHTML.',
    pillars: ['Terser ES6+ AST Engine', 'WCAG AA/AAA Alpha Math', 'Live Multi-Stop Previews'],
    visualCaption: 'Calibrated color harmonies, WCAG luminance checks, layered shadows, and safe front-end minifiers.',
    showcaseImage: '/images/showcase/cat-web-design-and-css-tools.webp',
  },
  'data-and-security-tools': {
    headlineAdvantage: 'AES-256-GCM + Honest Cryptographic Scope',
    competitorFlawSolved: 'Unlike sketchy crypto tools with unclear encryption modes or JWT decoders implying decoded = verified.',
    pillars: ['PBKDF2 310k Iterations', 'XXE-Safe XML & YAML', 'Zero Network Payloads'],
    visualCaption: 'Browser-native SubtleCrypto digests, AES-GCM authenticated encryption, JWT inspection, and CSV/YAML tools.',
    showcaseImage: '/images/showcase/cat-data-and-security-tools.webp',
  },
  'productivity-tools': {
    headlineAdvantage: 'Drift-Free Clocks + No-Signup Printable Invoices',
    competitorFlawSolved: 'Unlike timers that lag in background tabs or invoice builders locking PDF prints behind accounts.',
    pillars: ['Timestamp-Delta Accuracy', '5-City Overlap Heatmap', 'Clean Print-Only Invoices'],
    visualCaption: 'Drift-free timers, global team overlap planners, clean printable invoices, and minimum-transfer splitters.',
    showcaseImage: '/images/showcase/cat-productivity-tools.webp',
  },
};

export const TOOL_HIGHLIGHT_MAP: Partial<Record<string, string[]>> = {
  'image-compressor': ['Target KB Optimizer', 'Batch Multi-File + ZIP', 'Before/After Byte Diff'],
  'image-cropper': ['Drag & Touch Crop Box', '1:1 / 16:9 / 4:3 / 9:16', 'Alpha PNG Preserved'],
  'qr-code-generator': ['URL, Wi-Fi, Email, vCard', 'Never Expires (Static)', 'Crisp SVG & PNG'],
  'barcode-generator': ['Auto-Sample per Format', 'CODE128 / EAN13 / UPC', 'Vector SVG & PNG'],
  'merge-pdf': ['Unlimited File Count', 'Vector Quality Intact', 'Instant Local Merge'],
  'split-pdf': ['Every Page / Chunks / Ranges', 'One-Click ZIP Pack', 'Zero Daily Task Limit'],
  'pdf-pages-to-png': ['Up to 3× Crisp DPI', 'Same-Origin PDF.js Worker', 'Download All ZIP'],
  'invoice-generator': ['Clean Print-Only Layout', 'Auto Line Totals & Tax', 'Zero Account Required'],
  'regex-tester': ['Inline Highlighted Matches', 'Capture Group Pills', 'Preset Pattern Library'],
  'meeting-time-overlap-finder': ['Up to 5 Global IANA Zones', 'Best Overlap Summary', 'DST-Aware Rules'],
  'open-graph-preview-generator': ['Live Image Render Check', 'X, LinkedIn & FB Cards', 'Copy OG + Twitter Tags'],
  'emi-calculator': ['Years or Months Toggle', 'Principal vs Interest Visual', 'Full Annual Schedule'],
};
