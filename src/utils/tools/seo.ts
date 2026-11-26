import { isValidHttpUrl } from '../validation';
import { escapeXml } from './security';

// 64. Robots.txt Generator
export interface RobotsRuleBlock {
  userAgent: string;
  allow: string[];
  disallow: string[];
}

export function generateRobotsTxt(
  blocks: RobotsRuleBlock[],
  sitemapUrls: string[]
): { content: string; warnings: string[] } {
  const warnings: string[] = [];
  const lines: string[] = [];

  for (const b of blocks) {
    const ua = b.userAgent.trim() || '*';
    lines.push(`User-agent: ${ua}`);
    for (const a of b.allow) {
      const p = a.trim();
      if (p) lines.push(`Allow: ${p}`);
    }
    for (const d of b.disallow) {
      const p = d.trim();
      if (p) {
        lines.push(`Disallow: ${p}`);
        if (ua === '*' && p === '/') {
          warnings.push('Warning: "User-agent: *" combined with "Disallow: /" blocks all search crawlers from the entire site.');
        }
        if (/(\.css|\.js|\/assets\/|\/static\/)/i.test(p)) {
          warnings.push(`Caution: Disallowing "${p}" may block CSS or JavaScript needed to render pages cleanly.`);
        }
      }
    }
    if (b.allow.length === 0 && b.disallow.length === 0) {
      lines.push('Allow: /');
    }
    lines.push('');
  }

  for (const sm of sitemapUrls) {
    const s = sm.trim();
    if (!s) continue;
    if (!isValidHttpUrl(s)) {
      warnings.push(`Sitemap URL "${s}" should be an absolute http:// or https:// URL.`);
    }
    lines.push(`Sitemap: ${s}`);
  }

  return { content: lines.join('\n').trim() + '\n', warnings };
}

// 65. XML Sitemap Generator
export function generateXmlSitemap(
  rawUrls: string,
  lastmodDate?: string
): { ok: true; xml: string; urlCount: number; warnings: string[] } | { ok: false; error: string } {
  const lines = rawUrls
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { ok: false, error: 'Enter at least one canonical http:// or https:// URL (one per line).' };
  }

  const seen = new Set<string>();
  const validUrls: string[] = [];
  const warnings: string[] = [];

  for (const line of lines) {
    if (!isValidHttpUrl(line)) {
      return { ok: false, error: `Invalid URL "${line}". Include full https:// or http:// protocol.` };
    }
    if (!seen.has(line)) {
      seen.add(line);
      validUrls.push(line);
    }
  }

  if (validUrls.length > 50000) {
    warnings.push('Single XML sitemaps are limited to 50,000 URLs by sitemaps.org; split across a sitemap index.');
  }

  const lastmodTag = lastmodDate && /^\d{4}-\d{2}-\d{2}$/.test(lastmodDate)
    ? `\n    <lastmod>${lastmodDate}</lastmod>`
    : '';

  const items = validUrls
    .map((u) => `  <url>\n    <loc>${escapeXml(u)}</loc>${lastmodTag}\n  </url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
  return { ok: true, xml, urlCount: validUrls.length, warnings };
}

// 67. UTM Link Builder
export interface UtmParamsInput {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
  lowercase?: boolean;
  replaceSpaces?: boolean;
}

export function buildUtmUrl(input: UtmParamsInput): { ok: true; url: string } | { ok: false; error: string } {
  if (!isValidHttpUrl(input.baseUrl)) {
    return { ok: false, error: 'Enter a valid destination URL starting with https:// or http://.' };
  }
  const cleanVal = (v: string | undefined) => {
    let s = (v || '').trim();
    if (input.lowercase) s = s.toLowerCase();
    if (input.replaceSpaces) s = s.replace(/\s+/g, '-');
    return s;
  };

  const source = cleanVal(input.source);
  const medium = cleanVal(input.medium);
  const campaign = cleanVal(input.campaign);
  if (!source || !medium || !campaign) {
    return { ok: false, error: 'Campaign source, medium, and campaign name are required.' };
  }

  const u = new URL(input.baseUrl.trim());
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', medium);
  u.searchParams.set('utm_campaign', campaign);
  const term = cleanVal(input.term);
  const content = cleanVal(input.content);
  if (term) u.searchParams.set('utm_term', term);
  else u.searchParams.delete('utm_term');
  if (content) u.searchParams.set('utm_content', content);
  else u.searchParams.delete('utm_content');

  return { ok: true, url: u.toString() };
}

// 68. URL Parser
export function parseUrlDetails(rawUrl: string):
  | {
      ok: true;
      href: string;
      protocol: string;
      origin: string;
      hostname: string;
      port: string;
      pathname: string;
      search: string;
      hash: string;
      params: Array<[string, string]>;
    }
  | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { ok: false, error: 'Enter a URL to parse.' };
  try {
    const u = new URL(trimmed);
    return {
      ok: true,
      href: u.href,
      protocol: u.protocol,
      origin: u.origin,
      hostname: u.hostname,
      port: u.port || '(default)',
      pathname: u.pathname,
      search: u.search || '(none)',
      hash: u.hash || '(none)',
      params: Array.from(u.searchParams.entries()),
    };
  } catch {
    return { ok: false, error: 'Invalid URL. Include a valid protocol such as https://.' };
  }
}

// 69 & 70. Safe Keyword Density & Visible HTML Word Frequency
const EN_STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'all', 'am', 'an', 'and', 'any', 'are', 'as', 'at', 'be', 'because',
  'been', 'before', 'being', 'between', 'both', 'but', 'by', 'can', 'did', 'do', 'does', 'doing', 'down', 'during',
  'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself',
  'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more',
  'most', 'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the',
  'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to',
  'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'whom', 'why', 'will', 'with', 'you', 'your', 'yours', 'yourself', 'yourselves',
]);

export function extractVisibleTextFromHtmlSafe(rawInput: string): string {
  // Pure string stripping of script/style/noscript/comments/tags without DOM insertion or script execution
  return rawInput
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface NgramRow {
  phrase: string;
  count: number;
  densityPercent: number;
}

export function analyzeKeywordDensity(
  rawText: string,
  options: { n?: 1 | 2 | 3; excludeStopWords?: boolean; stripHtml?: boolean; limit?: number } = {}
): { totalWords: number; uniqueTerms: number; rows: NgramRow[] } {
  const { n = 1, excludeStopWords = true, stripHtml = false, limit = 25 } = options;
  const plain = stripHtml ? extractVisibleTextFromHtmlSafe(rawText) : rawText;
  const words = (plain.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).map((w) =>
    w.replace(/^['’-]+|['’-]+$/g, '')
  ).filter(Boolean);

  const totalWords = words.length;
  if (totalWords === 0) return { totalWords: 0, uniqueTerms: 0, rows: [] };

  const counts = new Map<string, number>();
  for (let i = 0; i <= words.length - n; i++) {
    const slice = words.slice(i, i + n);
    if (excludeStopWords && slice.every((w) => EN_STOP_WORDS.has(w))) continue;
    if (excludeStopWords && n === 1 && EN_STOP_WORDS.has(slice[0])) continue;
    const phrase = slice.join(' ');
    counts.set(phrase, (counts.get(phrase) || 0) + 1);
  }

  const totalNgrams = Math.max(1, words.length - n + 1);
  const rows = [...counts.entries()]
    .map(([phrase, count]) => ({
      phrase,
      count,
      densityPercent: Number((((count * n) / Math.max(1, totalWords)) * 100).toFixed(2)),
    }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase))
    .slice(0, limit);

  void totalNgrams;
  return { totalWords, uniqueTerms: counts.size, rows };
}
