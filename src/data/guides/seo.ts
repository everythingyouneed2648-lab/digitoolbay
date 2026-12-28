import type { ToolGuide } from './types';

export const SEO_GUIDES: Record<string, ToolGuide> = {
  'meta-title-preview-tool': {
    h1: 'Meta Title Preview Tool',
    intro:
      'Cutting off your headline mid-word in search results wastes hard-won impressions—yet counting characters alone misleads because an `i` takes a third the horizontal space of a `W`.',
    whatItDoes:
      'Measures both character count and actual rendered Canvas pixel width (`20px Arial`), renders a simulated desktop SERP snippet mockup, and generates a clean `<title>` tag ready to copy.',
    steps: [
      'Enter your Display URL, Meta Title, and optional Meta Description.',
      'Check the rendered Title Pixel Width against the ~580–600 px desktop comfort window.',
      'Refine phrasing to keep core keywords and brand clarity visible, then copy the `<title>` tag.',
    ],
    workedExample: {
      scenario: 'Test a category title tag.',
      inputs: '"Free Percentage & Discount Calculators | DigiToolBay"',
      output: '51 characters (~460 px) — fits comfortably inside desktop preview bounds without mid-word clipping.',
      explanation: 'Keeping primary intent early ensures key context survives even on narrower mobile SERPs.',
    },
    methodHeading: 'Simulated Preview vs. Real Google Search Behavior',
    methodDetail:
      'Measures horizontal string advance via HTML5 Canvas `ctx.measureText()`. **Important reality:** Google Search dynamically truncates based on device width and occasionally rewrites titles using your page’s `<h1>`, anchor text, or brand formatting—a preview tool is a drafting aid, not a binding guarantee of how SERPs render or rank.',
    useCases: [
      'Front-loading search intent before the `| Brand` suffix',
      'Spot-checking wide ALL-CAPS titles that blow past 600 px even under 55 characters',
      'Reviewing mobile vs. desktop snippet clarity before publishing',
    ],
    limitsNote: 'Does not guarantee search rankings or prevent Google from rewriting overly stuffed, repetitive, or mismatched title tags.',
    commonMistakes: [
      'Writing titles in ALL CAPS (wide capital letters truncate much earlier by pixel width).',
      'Stuffing 4 comma-separated keywords into a title instead of writing a natural human headline.',
    ],
    privacyNote: 'Drafts remain strictly local in your browser.',
    faqs: [
      {
        question: 'Why does Google sometimes show a different title than my `<title>` tag?',
        answer: 'Google Search systems may generate an alternative title from your `<h1>` or visible heading if the `<title>` tag is overly long, keyword-stuffed, boilerplate, or doesn’t reflect page content.',
      },
      {
        question: 'Is there a strict character limit like 60 characters?',
        answer: 'No. Search engines measure available viewport pixels rather than fixed character counts, though ~50–60 characters (~580 px) is a practical target.',
      },
    ],
    nextStep: 'Drafting the snippet paragraph underneath? Check pixel bounds with our Meta Description Preview Tool.',
  },
  'meta-description-preview-tool': {
    h1: 'Meta Description Preview Tool',
    intro:
      'Even though Google does not use meta descriptions as a direct ranking signal, a vague or truncated snippet hurts click-through rate (CTR) when searchers scan results.',
    whatItDoes:
      'Tracks character length and Canvas-measured pixel width (`14px Arial`) against common ~920 px desktop snippet ceilings and outputs a copyable `<meta name="description">` tag.',
    steps: [
      'Draft your Meta Description alongside your page Title and URL.',
      'Watch the character count and pixel gauge stay near or under ~920 px (~150–160 characters).',
      'Copy the generated `<meta name="description">` HTML tag.',
    ],
    workedExample: {
      scenario: 'Write a concise, value-focused description for a calculator hub.',
      inputs: '"Run 100 fast browser-side tools for calculations, text cleanup, PDF editing, image compression, and web diagnostics without uploading files."',
      output: '139 characters (~845 px) — concise, readable, and fits cleanly.',
      explanation: 'Communicates concrete user benefit ("without uploading files") well inside desktop snippet truncation limits.',
    },
    methodHeading: 'Why Snippets Get Replaced Dynamically',
    methodDetail:
      'Search engines treat meta descriptions as suggestions. Depending on the user’s exact search query, Google frequently extracts a relevant sentence directly from on-page body copy instead of your `<meta>` tag.',
    useCases: [
      'Summarizing unique page utility cleanly for human readers',
      'Eliminating duplicated template descriptions across dozens of landing pages',
      'Keeping important value propositions inside the first ~120 characters for mobile users',
    ],
    limitsNote: 'Good meta descriptions improve clarity and CTR for humans; they do not directly raise organic rankings.',
    commonMistakes: [
      'Using the exact same generic boilerplate description on every category and tool page.',
      'Cramming repetitive keyword lists instead of writing a clear one-sentence pitch.',
    ],
    privacyNote: 'Drafting stays completely inside browser memory.',
    faqs: [
      {
        question: 'Do meta descriptions directly boost search rankings?',
        answer: 'No—Google has long confirmed meta descriptions are not a direct ranking factor, though clear descriptions encourage higher click-through rates when shown.',
      },
      {
        question: 'Why should mobile length stay shorter than desktop?',
        answer: 'Mobile result cards typically wrap fewer characters (~680 px / ~120 chars), so front-load your main takeaway first.',
      },
    ],
    nextStep: 'Setting up social share previews for LinkedIn, X, and Discord? Open the Open Graph Preview Generator.',
  },
  'open-graph-preview-generator': {
    h1: 'Open Graph Preview Generator',
    intro:
      'Sharing a newly published guide in Slack, LinkedIn, Discord, or X/Twitter only to see broken text or no thumbnail hurts credibility—and missing Twitter/Open Graph fallbacks are easy to catch upfront.',
    whatItDoes:
      'Builds complete Open Graph (`og:*`) and Twitter/X Card (`twitter:*`) HTML `<meta>` tags locally alongside a live visual share-card preview, without scraping external websites.',
    steps: [
      'Fill in `og:title`, `og:site_name`, `og:url`, `og:image` (1200×630 PNG/JPG recommended), and `og:description`.',
      'Inspect the simulated share card mockup immediately.',
      'Click Copy Meta Tags and paste them inside your `<head>`.',
    ],
    workedExample: {
      scenario: 'Generate social meta tags for DigiToolBay homepage.',
      inputs: 'og:title = "DigiToolBay — Smart Online Tools", image = https://digitoolbay.com/images/og-default.png',
      output: '10 complete `<meta property="og:...">` and `<meta name="twitter:...">` lines.',
      explanation: 'Pairs `summary_large_image` Twitter Card metadata with Open Graph tags for universal social card support.',
    },
    methodHeading: 'Open Graph & Platform Caching Realities',
    methodDetail:
      'Most social crawlers (`facebookexternalhit`, `LinkedInBot`, `Twitterbot`, `Discordbot`) cache link previews aggressively. When updating tags on an existing URL, you often must trigger a fresh scrape via each platform’s official Sharing/Card Validator.',
    useCases: [
      'Standardizing social preview cards on static Astro, Next.js, or marketing sites',
      'Ensuring PNG/JPG `1200×630` images are referenced via absolute `https://` URLs',
      'Preventing empty link boxes when articles get shared in Slack or WhatsApp',
    ],
    limitsNote: 'Most social networks do NOT render SVG images in `og:image`—always link a `1200×630` PNG, JPEG, or WebP.',
    commonMistakes: [
      'Using a relative path like `/og.png` instead of a full `https://digitoolbay.com/images/og-default.png` URL.',
      'Pointing `og:image` to an `.svg` file (Facebook, LinkedIn, WhatsApp, and X ignore SVG social images).',
    ],
    privacyNote: 'Generates tags locally without server-side URL fetching.',
    faqs: [
      {
        question: 'Why did LinkedIn or Facebook show my old title after I updated `<head>`?',
        answer: 'Social platforms cache scraped OG metadata for days; use LinkedIn Post Inspector or Meta Sharing Debugger to force a cache refresh.',
      },
      {
        question: 'Do I need separate Twitter tags if I already have Open Graph tags?',
        answer: 'While X falls back to `og:title` and `og:image`, including `twitter:card="summary_large_image"` ensures large visual cards render reliably.',
      },
    ],
    nextStep: 'Adding structured JSON-LD Schema.org data too? Open the Schema Markup Generator.',
  },
  'robots-txt-generator': {
    h1: 'Robots.txt Generator',
    intro:
      'One misplaced slash in `/robots.txt` (`Disallow: /`) left over from staging can quietly tell Googlebot and Bingbot not to crawl your entire production site.',
    whatItDoes:
      'Constructs RFC 9309 compliant `robots.txt` files locally from safe presets or custom `Allow`/`Disallow` path lists and `Sitemap:` directives, flagging dangerous rules like blocking `/` or CSS/JS assets.',
    steps: [
      'Choose a Preset Template (Allow All + Sitemap is recommended for public sites) or customize User-agent and paths.',
      'Enter your full absolute Sitemap URL (`https://example.com/sitemap-index.xml`).',
      'Review any crawl warnings, then copy or download `robots.txt`.',
    ],
    workedExample: {
      scenario: 'Publish a clean production `robots.txt` for DigiToolBay.',
      inputs: 'Preset: Allow All + Sitemap, Sitemap = https://digitoolbay.com/sitemap-index.xml',
      output: 'User-agent: *\\nAllow: /\\n\\nSitemap: https://digitoolbay.com/sitemap-index.xml',
      explanation: 'Permits full crawling of pages, CSS, and JS while pointing crawlers directly to your XML sitemap.',
    },
    methodHeading: 'RFC 9309 Rules: `Disallow` Is NOT `noindex`',
    methodDetail:
      'Per Google Search documentation and RFC 9309, `robots.txt` controls **crawling**, not **indexing** or security. If a disallowed URL receives external links, search engines may still index the bare URL without reading its content—and blocking CSS/JS folders prevents Google from rendering your mobile layout cleanly.',
    useCases: [
      'Creating clean root `/robots.txt` files for new websites and Astro deployments',
      'Pointing search bots directly to `/sitemap-index.xml`',
      'Catching accidental `Disallow: /` or `/assets/` CSS/JS blocks before launch',
    ],
    limitsNote: 'Never rely on `robots.txt` to hide private admin dashboards or confidential files—protect private routes with authentication or `<meta name="robots" content="noindex">` (while leaving them crawlable so bots actually see `noindex`).',
    commonMistakes: [
      'Using `Disallow: /admin` to block a page you actually want de-indexed with `noindex` (if Google cannot crawl the page, it never sees the `noindex` tag!).',
      'Blocking `/assets/` or `/_astro/` JavaScript/CSS bundles needed for mobile rendering.',
    ],
    privacyNote: 'Everything builds locally in your browser.',
    faqs: [
      {
        question: 'Should I add `Crawl-delay` for Googlebot?',
        answer: 'Googlebot ignores `Crawl-delay` in `robots.txt`; crawl rate issues are managed via server HTTP 429/503 status or Search Console documentation.',
      },
      {
        question: 'Where must `robots.txt` be hosted?',
        answer: 'It must live strictly at the root of each host/protocol—for example `https://digitoolbay.com/robots.txt`.',
      },
    ],
    nextStep: 'Need to generate your canonical XML sitemap to link inside `robots.txt`? Use our XML Sitemap Generator.',
  },
  'xml-sitemap-generator': {
    h1: 'XML Sitemap Generator',
    intro:
      'Submitting messy lists with redirect URLs, broken HTTP links, or duplicate query variants wastes crawl effort—clean XML sitemaps should contain only valid, indexable canonical URLs.',
    whatItDoes:
      'Converts a line-separated list of canonical `http://` or `https://` URLs into valid `sitemaps.org/schemas/sitemap/0.9` XML locally, deduplicating URLs, XML-escaping special characters, and attaching valid ISO-8601 `<lastmod>` dates.',
    steps: [
      'Paste one canonical `https://` URL per line.',
      'Optionally select a `<lastmod>` date (omit if you cannot reflect real content modification dates accurately).',
      'Click Generate Sitemap XML, then copy or download `sitemap.xml`.',
    ],
    workedExample: {
      scenario: 'Build a small canonical sitemap for 3 landing pages.',
      inputs: '3 DigiToolBay URLs + lastmod 2026-11-26',
      output: 'Valid UTF-8 `<urlset>` XML file listing 3 escaped `<url>` entries.',
      explanation: 'Omit `<priority>` and `<changefreq>` noise because Google Search documentation explicitly states it ignores both tags.',
    },
    methodHeading: 'Sitemaps.org Limits & Canonical Hygiene',
    methodDetail:
      'Each XML sitemap file is strictly capped at **50,000 URLs** and **50 MB uncompressed**. Always include only final HTTP-200 canonical URLs—never `noindex`, `404`, or `301` redirect URLs—and remember that sitemap submission speeds up discovery rather than guaranteeing indexing or rankings.',
    useCases: [
      'Generating small static sitemaps for microsites or documentation hubs',
      'Validating properly escaped `&amp;` query URLs inside XML',
      'Checking URL counts against the 50,000-URL limit',
    ],
    limitsNote: 'Does not crawl live domains across the internet (which can violate site terms or create server scraping issues); accepts explicit URL lists locally.',
    commonMistakes: [
      'Including `http://` or `www.` URLs alongside canonical `https://` apex URLs.',
      'Updating `<lastmod>` to today’s timestamp on every single page without actually changing page content.',
    ],
    privacyNote: 'URL lists stay inside browser memory.',
    faqs: [
      {
        question: 'Why doesn’t this generator include `<priority>` or `<changefreq>` tags?',
        answer: 'Google Search documentation confirms it ignores `<priority>` and `<changefreq>`, focusing instead on accurate `<loc>` and genuinely updated `<lastmod>` timestamps.',
      },
      {
        question: 'Does submitting a sitemap guarantee all pages will be indexed?',
        answer: 'No. Sitemaps aid discovery; indexing depends on crawlability, uniqueness, and perceived content quality.',
      },
    ],
    nextStep: 'Validate your generated XML formatting or inspect large XML trees in our XML Formatter & Validator.',
  },
  'schema-markup-generator': {
    h1: 'Schema Markup Generator',
    intro:
      'Hand-typing nested JSON-LD `<script type="application/ld+json">` tags leads to stray commas and invalid schema properties—and adding fake star ratings violates Google’s structured data spam policies.',
    whatItDoes:
      'Produces clean, strictly valid JSON-LD markup for `Article`, `BreadcrumbList`, `FAQPage`, `Organization`, `WebSite`, and `SoftwareApplication` using only factual properties matching visible page content.',
    steps: [
      'Select the Schema Type matching your page.',
      'Enter accurate Headline/Name, Canonical URL, Author/Publisher, and Description.',
      'Copy the complete `<script type="application/ld+json">` block and test it in Google’s Rich Results Test.',
    ],
    workedExample: {
      scenario: 'Create valid `SoftwareApplication` JSON-LD for a free browser tool.',
      inputs: 'Type = SoftwareApplication, Name = "Percentage Calculator", URL = https://digitoolbay.com/tools/percentage-calculator/',
      output: 'Valid Schema.org JSON-LD declaring `UtilitiesApplication`, `Any (Web Browser)`, and `$0` free offer.',
      explanation: 'Includes zero fabricated review scores or fake aggregateRating counts.',
    },
    methodHeading: 'Structured Data Accuracy & Rich Results Policy',
    methodDetail:
      'Google explicitly requires JSON-LD structured data to represent **visible on-page content** truthfully. Adding artificial `AggregateRating` stars or unverified author credentials can trigger structured-data manual actions—and valid schema never guarantees rich snippets.',
    useCases: [
      'Adding `BreadcrumbList` navigation markup on category and tool pages',
      'Marking up educational guides with clean `Article` and `FAQPage` JSON-LD',
      'Declaring site identity via `Organization` and `WebSite` on the homepage',
    ],
    limitsNote: 'Always validate finalized pages using Google’s official Rich Results Test and Schema Markup Validator after deployment.',
    commonMistakes: [
      'Injecting fake 5-star `aggregateRating` schema on tools that have no real verified user review system.',
      'Leaving `FAQPage` schema on pages where those questions and answers are hidden from human visitors.',
    ],
    privacyNote: 'Generates markup completely locally in your browser.',
    faqs: [
      {
        question: 'Does adding valid JSON-LD guarantee rich results or higher rankings?',
        answer: 'No. Valid structured data makes a page *eligible* for enhanced search features, but Google decides display based on quality, relevance, and policy compliance.',
      },
      {
        question: 'Should I use JSON-LD instead of Microdata?',
        answer: 'Yes—Google recommends JSON-LD because it stays cleanly separated from HTML layout markup and is easier to maintain.',
      },
    ],
    nextStep: 'Want to format or inspect existing JSON-LD objects? Open the JSON Formatter & Validator.',
  },
  'utm-link-builder': {
    h1: 'UTM Link Builder',
    intro:
      'Inconsistent tagging—like mixing `utm_source=LinkedIn` and `utm_source=linkedin` or pasting parameters after a `#section` anchor—splits analytics reports and breaks campaign attribution.',
    whatItDoes:
      'Constructs clean GA4-ready UTM campaign links using browser `URL` APIs, automatically inserting parameters *before* any `#hash` fragment and optionally forcing lowercase and hyphenated spacing.',
    steps: [
      'Enter Destination URL (e.g., `https://example.com/pricing/`).',
      'Fill required `utm_source`, `utm_medium`, and `utm_campaign`, plus optional `utm_term` / `utm_content`.',
      'Keep lowercase and hyphen spacing enabled for clean analytics, then copy the Tagged Campaign URL.',
    ],
    workedExample: {
      scenario: 'Tag a spring newsletter link pointing to an anchor section.',
      inputs: 'URL = https://example.com/guide/#pricing, source=Newsletter, medium=email, campaign=Spring Launch',
      output: 'https://example.com/guide/?utm_source=newsletter&utm_medium=email&utm_campaign=spring-launch#pricing',
      explanation: 'Notice parameters automatically sit before `#guide`, and "Spring Launch" normalizes to `spring-launch`.',
    },
    methodHeading: 'GA4 Naming Hygiene & Fragment Rule',
    methodDetail:
      'Analytics platforms like GA4 are case-sensitive (`Email` ≠ `email`). Appending UTM tags via `URL.searchParams` guarantees proper `?`/`&` joining, percent-encoding, and preservation of `#fragment` hashes at the end.',
    useCases: [
      'Tagging email newsletters, social posts, QR flyers, and partner referrals',
      'Separating A/B button variations with `utm_content`',
      'Fixing broken links where someone manually typed `#anchor?utm_source=...`',
    ],
    limitsNote: '**Never** add UTM tags to internal links inside your own website’s navigation—internal UTMs overwrite the visitor’s original external acquisition source and split sessions!',
    commonMistakes: [
      'Putting UTM tags on internal site banners or menus (ruins true traffic attribution).',
      'Leaving spaces or inconsistent casing across campaigns (`Facebook` vs `facebook`).',
    ],
    privacyNote: 'Campaign URLs are built strictly locally inside your browser.',
    faqs: [
      {
        question: 'Why must `?utm_...` come before `#section` in a URL?',
        answer: 'Browsers never send `#fragment` values to servers and parsers stop reading query strings once `#` starts—anything after `#` is ignored by standard tracking queries.',
      },
      {
        question: 'Should I put UTM parameters on internal links?',
        answer: 'No. Only use UTM tags on external links pointing *into* your website.',
      },
    ],
    nextStep: 'Want to inspect or turn your tagged UTM URL into a printable QR code? Use our URL Parser or QR Code Generator.',
  },
  'url-parser': {
    h1: 'URL Parser',
    intro:
      'Long OAuth redirects, affiliate tracking links, and webhook callbacks cram nested percent-encoded query strings onto one messy line that is hard to audit visually.',
    whatItDoes:
      'Parses any full URL via the standard WHATWG `URL` parser locally, breaking out Protocol, Hostname, Port, Pathname, Hash Fragment, and a decoded table of every `searchParams` key and value.',
    steps: [
      'Paste any complete URL (including `https://` or `http://`) into URL to Inspect.',
      'Review the summary cards and decoded Query Parameters table.',
    ],
    workedExample: {
      scenario: 'Inspect a tool URL containing query parameters and an anchor.',
      inputs: 'https://example.com/docs/json-formatter/?indent=2&sort=true#guide',
      output: 'Protocol: https: | Hostname: example.com | Pathname: /docs/json-formatter/ | Hash: #guide | Params: indent=2, sort=true',
      explanation: 'Automatically decodes `%20` and `+` query values cleanly without touching external servers.',
    },
    methodHeading: 'WHATWG Standard URL Decomposition',
    methodDetail:
      'Leverages native `new URL(input)` compliance so repeated query keys, empty parameter values, IPv6 brackets, explicit ports, and percent-decoded values resolve identically to modern browsers.',
    useCases: [
      'Auditing tracking query parameters on inbound links before sharing',
      'Debugging OAuth2 redirect URLs, scopes, and state tokens locally',
      'Verifying webhook callback pathnames and ports',
    ],
    limitsNote: 'Requires a scheme/protocol (`https://`, `http://`, etc.); relative paths without a host cannot resolve as full URLs.',
    commonMistakes: [
      'Pasting `example.com/page` without `https://` and expecting scheme parsing to succeed.',
      'Missing duplicate query keys in long URLs (e.g., `?tag=a&tag=b`).',
    ],
    privacyNote: 'Parses URL strings strictly offline in browser memory—zero HTTP pings or URL fetching.',
    faqs: [
      {
        question: 'Does pasting a private OAuth callback URL here send a request to that URL?',
        answer: 'Never. The parser strictly reads the text string in memory and makes zero outbound network requests.',
      },
      {
        question: 'What if a query parameter appears twice in the URL?',
        answer: 'Every entry in `url.searchParams.entries()` is displayed as its own row in order.',
      },
    ],
    nextStep: 'Need to encode or decode an individual query parameter string? Use the URL Encoder & Decoder.',
  },
  'keyword-density-checker': {
    h1: 'Word & Keyword Density Checker',
    intro:
      'While modern search engines evaluate topic coverage semantically rather than chasing rigid keyword percentages, checking word density and 1-word, 2-word, and 3-word phrase frequency helps writers spot awkward word repetition, thin coverage, and accidental over-optimization before publishing.',
    whatItDoes:
      'Audits pasted draft copy locally across unigram (1-word), bigram (2-word), and trigram (3-word) phrases, calculating exact word density percentage, phrase counts, visual frequency bars, optional stop-word filtering, and safe HTML tag stripping.',
    steps: [
      'Paste your article, product page, or draft paragraph into Draft Copy.',
      'Pick 1-Word (Word Density), 2-Word Phrases, or 3-Word Phrases and toggle common stop-word exclusion.',
      'Inspect repeated terms and export the CSV breakdown if sharing with editors.',
    ],
    workedExample: {
      scenario: 'Check word density across a 16-word paragraph.',
      inputs: '"Client-side browser tools run quickly in your browser without uploading files. Browser tools keep data private."',
      output: 'Total Words: 16 | Top Bigram: "browser tools" (2×) | Top Unigram: "browser" (3×)',
      explanation: 'Highlighting repeated words visually helps editors substitute natural variations without forced repetition.',
    },
    methodHeading: 'Word Density Readability vs. Keyword Stuffing Policy',
    methodDetail:
      'Google’s Search Spam Policies explicitly warn against **keyword stuffing**—repeating identical target phrases unnaturally harms readability and hurts rankings. There is no magic "2% density target"; use word density percentages strictly as an editorial diagnostic to ensure natural phrasing and thorough subtopic coverage.',
    useCases: [
      'Auditing long guides for distracting verbal repetition ("very", "tools", or overused product names)',
      'Checking word density balance across 2-word and 3-word n-gram subtopics',
      'Exporting frequency CSV tables cleanly during editorial reviews',
    ],
    limitsNote: 'Processes user-pasted copy locally (never scrapes arbitrary remote URLs, avoiding server SSRF vulnerabilities and site ToS blocks).',
    commonMistakes: [
      'Forcing extra occurrences of an exact phrase just to hit an outdated "2.5% keyword density" formula.',
      'Ignoring natural synonyms and related user questions while obsessing over a single keyword count.',
    ],
    privacyNote: 'Draft text stays purely in browser RAM with zero server logging.',
    faqs: [
      {
        question: 'Is there an ideal word density percentage for Google SEO?',
        answer: 'No. Search engines rank comprehensive, helpful content using semantic context—artificial repetition degrades readability and risks spam penalties.',
      },
      {
        question: 'What is the difference between 1-word density and 2- or 3-word n-grams?',
        answer: '1-word density tracks single words ("browser"), whereas 2-word and 3-word n-grams catch repeated phrases ("browser tools", "percentage change formula").',
      },
      {
        question: 'Why are words like "the", "and", and "of" filtered out by default?',
        answer: 'Stop-word filtering highlights meaningful topic words instead of filler; uncheck "Ignore common stop words" anytime to inspect raw counts across every token.',
      },
    ],
    nextStep: 'Checking word counts across raw exported HTML markup? Open the Website Word Frequency Counter.',
  },
  'website-word-frequency-counter': {
    h1: 'Website Word Frequency Counter',
    intro:
      'Copying visible page copy out of an HTML template without dragging `<script>`, `<style>`, or attribute names into word counts requires safely stripping markup first.',
    whatItDoes:
      'Accepts pasted raw HTML or plain page text locally, safely removes `<script>`, `<style>`, `<noscript>`, comments, and tags via pure string stripping (without executing any scripts), and ranks top repeated words or multi-word phrases.',
    steps: [
      'Paste page HTML markup or copied website copy into the input box.',
      'Keep "Strip HTML tags/scripts safely" checked when pasting raw HTML source.',
      'Review Total Words Analyzed and top term frequencies.',
    ],
    workedExample: {
      scenario: 'Count visible terms inside an HTML snippet containing `<style>` and `<h1>` tags.',
      inputs: '<article><h1>Online Tools Guide</h1><p>Browser tools process files locally.</p></article>',
      output: 'Total Words: 8 (ignores tag names `article`, `h1`, `p`).',
      explanation: 'Pure regex/string stripping removes markup cleanly without assigning untrusted HTML to the live browser DOM.',
    },
    methodHeading: 'Safe Local HTML Parsing (Zero SSRF & Zero Script Execution)',
    methodDetail:
      'Instead of building an open server proxy that fetches external URLs (which creates Server-Side Request Forgery risks) or assigning pasted HTML to `innerHTML` (XSS risk), this tool processes user-pasted markup strictly via string sanitization in memory.',
    useCases: [
      'Auditing visible word distribution across exported CMS HTML pages',
      'Checking whether boilerplate navigation/footer text dominates short landing pages',
      'Extracting plain visible word counts from raw HTML email templates',
    ],
    limitsNote: 'Analyzes pasted HTML/copy rather than scraping live remote URLs—copy page source (`Ctrl+U`) or rendered text cleanly before pasting.',
    commonMistakes: [
      'Forgetting to strip `<script>` and CSS blocks before running a plain word counter on HTML source.',
      'Including site-wide footer/sidebar boilerplate when evaluating main article content.',
    ],
    privacyNote: 'Pasted HTML never leaves your browser and scripts inside pasted HTML are never executed.',
    faqs: [
      {
        question: 'Why does this ask me to paste HTML/text instead of typing a remote URL?',
        answer: 'Fetching arbitrary URLs from a web tool requires server proxies prone to SSRF security risks and blocks by site firewalls; pasting locally is instant, private, and works on unpublished local drafts too.',
      },
      {
        question: 'Can it execute JavaScript inside pasted HTML?',
        answer: 'No. `<script>` and `<style>` blocks are stripped strictly as strings before counting.',
      },
    ],
    nextStep: 'Want full sentence, paragraph, and reading-time totals on your extracted text? Open our Word Counter.',
  },
};
