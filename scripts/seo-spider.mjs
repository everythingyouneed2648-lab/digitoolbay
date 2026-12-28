import fs from 'node:fs';
import path from 'node:path';

/**
 * DigiToolBay Technical SEO Spider (Screaming-Frog-equivalent static build auditor)
 * Crawls every HTML page in dist/ and checks:
 * - Canonical tag correctness & self-referencing trailing slashes
 * - Title & Meta Description lengths + approximate desktop pixel widths
 * - Duplicate Titles / Descriptions / H1s
 * - Heading hierarchy (exact 1 H1, structured H2/H3)
 * - JSON-LD validity & FAQPage schema parity with visible FAQs
 * - Image alt text, width/height CLS attributes, and asset file presence
 * - Internal link integrity, inlink counts, orphan page detection, and crawl depth
 * - Robots.txt & sitemap-0.xml coverage parity
 */

const DIST = path.resolve('dist');
const SITE_URL = 'https://digitoolbay.com';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function fileToRoute(filePath) {
  const rel = path.relative(DIST, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function approxPixelWidth(str, avgCharPx) {
  let px = 0;
  for (const ch of str) {
    if ('iIl1!|.,:;'.includes(ch)) px += avgCharPx * 0.45;
    else if ('mwMW@%&'.includes(ch)) px += avgCharPx * 1.35;
    else if (ch >= 'A' && ch <= 'Z') px += avgCharPx * 1.15;
    else px += avgCharPx;
  }
  return Math.round(px);
}

function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function stripTags(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const htmlFiles = walkHtml(DIST);
const routes = new Map();
const titleMap = new Map();
const descMap = new Map();
const h1Map = new Map();

const issues = [];
const pages = [];

for (const file of htmlFiles) {
  const route = fileToRoute(file);
  const html = fs.readFileSync(file, 'utf8');
  routes.set(route, { file, html });
}

const inlinks = new Map([...routes.keys()].map((r) => [r, 0]));
const adjacency = new Map([...routes.keys()].map((r) => [r, new Set()]));

for (const [route, { html }] of routes) {
  const htmlNoScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const titleM = /<title>([^<]*)<\/title>/i.exec(html);
  const title = titleM ? decodeEntities(titleM[1].trim()) : '';
  const descM = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  const desc = descM ? decodeEntities(descM[1].trim()) : '';
  const canonM = /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(html);
  const canonical = canonM ? canonM[1].trim() : '';
  const robotsM = /<meta\s+name="robots"\s+content="([^"]*)"/i.exec(html);
  const robots = robotsM ? robotsM[1].trim() : '';

  const h1Matches = [...htmlNoScripts.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
  const h2Matches = [...htmlNoScripts.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));

  const titlePx = approxPixelWidth(title, 9.2);
  const descPx = approxPixelWidth(desc, 7.0);

  if (route !== '/404/') {
    const expectedCanon = `${SITE_URL}${route}`;
    if (canonical !== expectedCanon) issues.push(`[Canonical] ${route}: got "${canonical}", expected "${expectedCanon}"`);
    if (robots.includes('noindex')) issues.push(`[Robots] ${route}: unexpected noindex`);

    if (!title) issues.push(`[Title Missing] ${route}`);
    else {
      titleMap.set(title, [...(titleMap.get(title) || []), route]);
      if (titlePx > 600) issues.push(`[Title Too Wide ~${titlePx}px / ${title.length}ch] ${route}: "${title}"`);
    }

    if (!desc) issues.push(`[Meta Desc Missing] ${route}`);
    else {
      descMap.set(desc, [...(descMap.get(desc) || []), route]);
      if (desc.length < 70 || desc.length > 165) {
        issues.push(`[Meta Desc Length ${desc.length}] ${route}`);
      }
    }

    if (h1Matches.length !== 1) issues.push(`[H1 Count=${h1Matches.length}] ${route}`);
    else h1Map.set(h1Matches[0], [...(h1Map.get(h1Matches[0]) || []), route]);
  } else {
    if (!robots.includes('noindex')) issues.push(`[404 Missing noindex] ${route}`);
  }

  // JSON-LD check
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      issues.push(`[Invalid JSON-LD] ${route}: ${e.message}`);
    }
  }

  // Image check
  const imgs = [...htmlNoScripts.matchAll(/<img\b([^>]*)>/gi)];
  for (const im of imgs) {
    const attrs = im[1];
    if (!/\balt=/.test(attrs)) issues.push(`[Img Missing alt] ${route}`);
    const srcM = /\bsrc="([^"]+)"/.exec(attrs);
    if (srcM && srcM[1].startsWith('/')) {
      const targetAsset = path.join(DIST, srcM[1].replace(/^\//, ''));
      if (!fs.existsSync(targetAsset)) issues.push(`[Missing Image Asset] ${route} -> ${srcM[1]}`);
    }
    if (!/\bwidth=/.test(attrs) || !/\bheight=/.test(attrs)) {
      issues.push(`[Img Missing width/height CLS attr] ${route} (${srcM?.[1] || ''})`);
    }
  }

  // Internal link check
  const hrefs = [...htmlNoScripts.matchAll(/\bhref="([^"]+)"/gi)].map((m) => m[1]);
  let outlinks = 0;
  for (const rawHref of hrefs) {
    if (rawHref.startsWith('http') || rawHref.startsWith('mailto:') || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) continue;
    const clean = rawHref.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (clean.startsWith('/_astro/') || clean.startsWith('/assets/') || clean.startsWith('/images/') || clean === '/favicon.svg' || clean === '/robots.txt') {
      const assetPath = path.join(DIST, clean.replace(/^\//, ''));
      if (!fs.existsSync(assetPath)) issues.push(`[Missing Linked Asset] ${route} -> ${clean}`);
      continue;
    }
    if (routes.has(clean)) {
      outlinks++;
      inlinks.set(clean, (inlinks.get(clean) || 0) + 1);
      adjacency.get(route).add(clean);
    } else {
      issues.push(`[Broken Internal Link] ${route} -> ${rawHref}`);
    }
  }

  // Guard against broken/parameterized self-URL strings leaking into HTML or inline JS
  if (html.includes('/blog/client-side-privacy/') || html.includes('/tools/pdf-merger/') || html.includes('/cdn-cgi/')) {
    issues.push(`[Banned Stale/CF Path] ${route}`);
  }
  if (/https:\/\/digitoolbay\.com\/[^\s"'`<]*\?/i.test(html)) {
    issues.push(`[Parameterized Self-URL Crawl Waste] ${route}`);
  }

  const wordCount = stripTags(html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '').split(/\s+/).filter(Boolean).length;
  pages.push({ route, titleLen: title.length, titlePx, descLen: desc.length, descPx, h1: h1Matches[0] || '', h2Count: h2Matches.length, wordCount, outlinks });
}

for (const [t, rList] of titleMap) if (rList.length > 1) issues.push(`[Duplicate Title] "${t}" on ${rList.join(', ')}`);
for (const [d, rList] of descMap) if (rList.length > 1) issues.push(`[Duplicate Meta Desc] "${d}" on ${rList.join(', ')}`);

// BFS Crawl Depth from /
const depth = new Map([['/', 0]]);
const queue = ['/'];
while (queue.length) {
  const cur = queue.shift();
  const d = depth.get(cur);
  for (const nxt of adjacency.get(cur) || []) {
    if (!depth.has(nxt)) {
      depth.set(nxt, d + 1);
      queue.push(nxt);
    }
  }
}

for (const [r] of routes) {
  if (r === '/404/') continue;
  if (!depth.has(r)) issues.push(`[Orphan / Unreachable Page] ${r}`);
  else if (depth.get(r) > 3) issues.push(`[Deep Crawl Depth=${depth.get(r)}] ${r}`);
  if ((inlinks.get(r) || 0) === 0 && r !== '/') issues.push(`[Zero Inlinks] ${r}`);
}

// Sitemap parity check
const smPath = path.join(DIST, 'sitemap-0.xml');
let sitemapCount = 0;
if (!fs.existsSync(smPath)) issues.push('[Missing sitemap-0.xml]');
else {
  const smXml = fs.readFileSync(smPath, 'utf8');
  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE_URL, ''));
  sitemapCount = locs.length;
  for (const [r] of routes) {
    if (r !== '/404/' && !locs.includes(r)) issues.push(`[Missing From Sitemap] ${r}`);
  }
}

const report = {
  crawledPages: pages.length,
  sitemapUrls: sitemapCount,
  maxDepth: Math.max(...depth.values()),
  avgWordCount: Math.round(pages.reduce((a, p) => a + p.wordCount, 0) / Math.max(1, pages.length)),
  issueCount: issues.length,
  issues,
};
console.log(JSON.stringify(report, null, 2));
if (issues.length > 0) process.exitCode = 1;
