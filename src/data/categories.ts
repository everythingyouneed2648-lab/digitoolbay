export interface CategoryMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  accentClass: string;
  badgeClass: string;
  iconKey: string;
  introParagraph: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Percentage, financial, date, age, ratio, fraction, and statistical math calculators with clear formulas.',
    seoTitle: 'Online Calculators — Math, Finance & Dates | DigiToolBay',
    seoDescription: 'Use 10 free browser calculators for percentages, percentage change, discounts, age, date differences, averages, ratios, fractions, EMI, and compound growth.',
    accentClass: 'text-sky-700',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconKey: 'calculator',
    introParagraph: 'Quick, transparent calculators built for daily finance, classroom math, project scheduling, and commerce—complete with worked formulas and regional format awareness.',
  },
  {
    slug: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text Tools',
    description: 'Word counting, case transformation, deduplication, line sorting, diff comparison, and slug generation.',
    seoTitle: 'Online Text Tools — Word Count, Diff & Slug | DigiToolBay',
    seoDescription: 'Clean, analyze, compare, and format text locally in your browser with 10 fast tools including word counter, character count, text diff, and slug maker.',
    accentClass: 'text-indigo-700',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconKey: 'text',
    introParagraph: 'Unicode-safe writing and text-processing utilities that run instantly on your device without uploading drafts, manuscripts, or private lists.',
  },
  {
    slug: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'JSON formatting, Base64/URL/HTML encoding, UUIDs, Web Crypto hashing, regex testing, and Unix epoch tools.',
    seoTitle: 'Developer Tools — JSON, Base64 & Regex | DigiToolBay',
    seoDescription: 'Debug payloads and generate IDs locally with 10 client-side developer tools: JSON formatter, minifier, Base64, URL/HTML encoding, UUID, SHA-256, and regex.',
    accentClass: 'text-emerald-700',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconKey: 'code',
    introParagraph: 'Inspect payloads, format structured strings, test ECMAScript regular expressions, and generate Web Crypto hashes or UUIDs right inside your browser.',
  },
  {
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Images',
    description: 'Browser-side image compression, resizing, cropping, format conversion, favicons, color picking, and metadata inspection.',
    seoTitle: 'Browser Image Tools — Compress, Crop & Convert | DigiToolBay',
    seoDescription: 'Compress, resize, crop, convert JPG, PNG, and WebP, build favicons, pick colors, and strip EXIF metadata privately in your browser.',
    accentClass: 'text-amber-700',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    iconKey: 'image',
    introParagraph: 'Process photos, logos, and screenshots locally via the HTML5 Canvas and File APIs—keeping your visual files on your device with zero server uploads.',
  },
  {
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF Tools',
    description: 'Merge, split, rotate, extract, reorder, watermark, paginate, convert images, render PNGs, and inspect PDF metadata locally.',
    seoTitle: 'Client-Side PDF Tools — Merge, Split & Edit | DigiToolBay',
    seoDescription: 'Edit and inspect PDF documents locally inside your browser: merge, split, rotate, extract pages, convert images to PDF, render PNGs, watermark, and clean metadata.',
    accentClass: 'text-rose-700',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    iconKey: 'pdf',
    introParagraph: 'Handle multi-page PDF documents privately on your own computer or phone using client-side pdf-lib and PDF.js rendering—no document upload queue required.',
  },
  {
    slug: 'converters-and-utilities',
    name: 'Converters and Utilities',
    shortName: 'Converters',
    description: 'Units, temperatures, IANA time zones, QR codes, barcodes, CSV/JSON conversion, number words, binary, and Roman numerals.',
    seoTitle: 'Converters & Utilities — Units, QR & CSV | DigiToolBay',
    seoDescription: 'Convert units, temperatures, DST-aware time zones, CSV/JSON tables, binary/hex bases, Roman numerals, static QR codes, and barcodes online.',
    accentClass: 'text-cyan-700',
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    iconKey: 'convert',
    introParagraph: 'Everyday conversion utilities supporting metric and imperial measurements, IANA daylight-saving rules, static QR/barcode exports, and clean structured data transforms.',
  },
  {
    slug: 'seo-and-website-tools',
    name: 'SEO and Website Tools',
    shortName: 'SEO Tools',
    description: 'SERP snippet previews, Open Graph builders, robots.txt, XML sitemaps, JSON-LD schema, UTM URLs, URL parsing, and word frequency.',
    seoTitle: 'SEO & Website Tools — SERP, Schema & Sitemap | DigiToolBay',
    seoDescription: 'Preview meta titles and descriptions, build Open Graph tags, robots.txt, XML sitemaps, JSON-LD schema, UTM campaign URLs, and analyze copy locally.',
    accentClass: 'text-teal-700',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    iconKey: 'seo',
    introParagraph: 'Practical technical SEO and marketing preparation tools designed around current search guidelines—without deceptive ranking promises or risky server URL scraping.',
  },
  {
    slug: 'web-design-and-css-tools',
    name: 'Web Design and CSS Tools',
    shortName: 'Web & CSS',
    description: 'Color palettes, WCAG contrast checking, CSS gradients, box shadows, HEX/RGB conversion, and HTML/CSS/JS minifiers & formatters.',
    seoTitle: 'Web Design & CSS Tools — Contrast & Gradients | DigiToolBay',
    seoDescription: 'Build color palettes, verify WCAG contrast ratios, craft CSS gradients and box shadows, convert HEX/RGB, and minify CSS, HTML, or JavaScript.',
    accentClass: 'text-violet-700',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    iconKey: 'design',
    introParagraph: 'Visual CSS builders, WCAG accessibility contrast checkers, and safe client-side front-end code formatters and minifiers.',
  },
  {
    slug: 'data-and-security-tools',
    name: 'Data and Security Tools',
    shortName: 'Data & Security',
    description: 'Password strength checking, JWT inspection, AES-GCM encryption, file checksums, CSPRNG generators, CSV viewing, XML, and YAML.',
    seoTitle: 'Data & Security Tools — AES-GCM, JWT & YAML | DigiToolBay',
    seoDescription: 'Check password entropy, decode JWT claims, encrypt text with AES-256-GCM, verify SHA checksums, and convert CSV, XML, JSON, and YAML privately.',
    accentClass: 'text-slate-800',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    iconKey: 'shield',
    introParagraph: 'Privacy-critical cryptographic, data-inspection, and configuration-conversion utilities powered by native Web Crypto APIs so sensitive strings stay in your browser.',
  },
  {
    slug: 'productivity-tools',
    name: 'Productivity Tools',
    shortName: 'Productivity',
    description: 'Drift-free Pomodoro/stopwatch/countdown timers, business days, meeting overlaps, world clock, invoices, expense splitting, tips, and salary math.',
    seoTitle: 'Productivity Tools — Timers, Clock & Invoices | DigiToolBay',
    seoDescription: 'Organize work across time zones with free Pomodoro timers, stopwatches, business day calculators, meeting overlap grids, world clocks, and invoices.',
    accentClass: 'text-orange-700',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    iconKey: 'clock',
    introParagraph: 'No-signup daily productivity tools built for remote global teams, freelancers, and everyday money and time calculations.',
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
);
