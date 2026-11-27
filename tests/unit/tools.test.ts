import { describe, expect, it } from 'vitest';
import {
  calculateAge,
  calculateAverageStats,
  calculateCompoundInterest,
  calculateDateDifference,
  calculateDiscount,
  calculateEmi,
  calculateFractions,
  calculatePercentage,
  calculatePercentageChange,
  simplifyRatio,
  solveProportion,
} from '../../src/utils/tools/calculators';
import {
  analyzeText,
  cleanWhitespace,
  computeTextDiff,
  convertTextCase,
  generateLoremIpsum,
  removeDuplicateLines,
  reverseText,
  sortTextLines,
  textToSlug,
} from '../../src/utils/tools/text';
import {
  decodeBase64,
  decodeHtmlEntities,
  decodeUrlText,
  encodeBase64,
  encodeHtmlEntities,
  encodeUrlText,
  formatJson,
  generateCryptoPassphrase,
  generateCryptoPassword,
  generateUuids,
  hashText,
  minifyJson,
  parseUnixTimestamp,
  testRegex,
} from '../../src/utils/tools/developer';
import { buildIcoFromPngBuffers, extractJpegExif } from '../../src/utils/tools/image';
import { buildChunkGroups, parseSplitGroups } from '../../src/utils/tools/pdf';
import {
  convertRadix,
  convertTemperature,
  convertUnit,
  csvToJson,
  getAllTimeZones,
  intToRoman,
  jsonToCsv,
  localWallTimeToUtcDate,
  numberToWords,
  romanToInt,
} from '../../src/utils/tools/converters';
import {
  analyzeKeywordDensity,
  buildUtmUrl,
  generateRobotsTxt,
  generateXmlSitemap,
  parseUrlDetails,
} from '../../src/utils/tools/seo';
import {
  calculateContrastRatio,
  formatCss,
  formatHtml,
  generateColorPalette,
  generateColorShades,
  minifyCss,
  minifyHtml,
  parseHexColor,
  suggestAccessibleForeground,
} from '../../src/utils/tools/webdesign';
import {
  decodeJwtToken,
  decryptTextAesGcm,
  encryptTextAesGcm,
  evaluatePasswordStrength,
  generateRandomStrings,
  jsonToYaml,
  validateAndFormatXml,
  yamlToJson,
} from '../../src/utils/tools/security';
import {
  addBusinessDays,
  calculateBusinessDays,
  calculateSalaryRaise,
  calculateTip,
  computeMeetingOverlap,
  settleExpenses,
} from '../../src/utils/tools/productivity';
import { formatLocalDateTimeInput, parsePageRanges } from '../../src/utils/validation';
import { buildZipArchive } from '../../src/utils/zip';

describe('Calculators (Tools 1–10)', () => {
  it('handles percentage math and prevents division by zero', () => {
    expect(calculatePercentage('percent-of', 15, 240)).toMatchObject({ ok: true, value: 36 });
    expect(calculatePercentage('what-percent', 30, 0).ok).toBe(false);
    expect(calculatePercentage('reverse-total', 80, 80)).toMatchObject({ ok: true, value: 100 });
  });

  it('calculates percentage change and rejects 0 baseline', () => {
    expect(calculatePercentageChange(120, 156)).toMatchObject({ ok: true, percentChange: 30, direction: 'increase' });
    expect(calculatePercentageChange(0, 50).ok).toBe(false);
  });

  it('calculates stacked discounts and tax accurately', () => {
    const r = calculateDiscount(100, 25, 10, 8);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.priceAfterExtra).toBeCloseTo(67.5, 4);
      expect(r.finalTotal).toBeCloseTo(72.9, 4);
    }
  });

  it('handles leap-year age and inclusive date difference', () => {
    const age = calculateAge('2000-02-29', '2026-03-01');
    expect(age.ok).toBe(true);
    if (age.ok) expect(age.years).toBe(26);

    const diff = calculateDateDifference('2026-01-01', '2026-12-31', true);
    expect(diff).toMatchObject({ ok: true, totalDays: 365 });
  });

  it('computes mean, median, mode, ratios, fractions, EMI, and compound interest', () => {
    expect(calculateAverageStats('10, 20, 20, 30')).toMatchObject({ ok: true, mean: 20, median: 20, modes: [20] });
    expect(simplifyRatio(1920, 1080)).toMatchObject({ ok: true, left: 16, right: 9 });
    expect(solveProportion(16, 9, 1280, null)).toMatchObject({ ok: true, solvedField: 'D', value: 720 });
    expect(calculateFractions(3, 4, '+', 2, 5)).toMatchObject({ ok: true, numerator: 23, denominator: 20 });
    expect(calculateFractions(1, 2, '/', 0, 5).ok).toBe(false);

    const emi = calculateEmi(250000, 6.8, 180);
    expect(emi.ok).toBe(true);
    if (emi.ok) {
      expect(emi.monthlyEmi).toBeCloseTo(2219.21, 1);
      expect(emi.schedule).toHaveLength(15);
    }

    const ci = calculateCompoundInterest(10000, 7, 15, 12, 250);
    expect(ci.ok).toBe(true);
    if (ci.ok) expect(ci.finalBalance).toBeGreaterThan(100000);
  });
});

describe('Text Tools (Tools 11–20)', () => {
  it('counts Unicode graphemes, UTF-8 bytes, case modes, duplicates, diff, whitespace, slugs, lorem, sort, reverse', () => {
    const stats = analyzeText('Launch 🚀');
    expect(stats.graphemes).toBe(8);
    expect(stats.utf8Bytes).toBe(11);

    expect(convertTextCase('smart online tools', 'title')).toBe('Smart Online Tools');
    expect(convertTextCase('user profile id', 'camel')).toBe('userProfileId');
    expect(removeDuplicateLines('a\nb\nA\n b ', { caseSensitive: false, trimWhitespace: true }).uniqueCount).toBe(2);
    expect(computeTextDiff('a\nb', 'a\nc').addedCount).toBe(1);
    expect(cleanWhitespace('  hello\u00A0  world  \n\n  ok ')).toBe('hello world\nok');
    expect(textToSlug('Café Menu & Tips 2026!')).toBe('cafe-menu-tips-2026');
    expect(generateLoremIpsum('words', 5, { startWithClassic: true })).toBe('Lorem ipsum dolor sit amet');
    expect(sortTextLines('Item 10\nItem 2\nItem 1', 'natural-asc')).toBe('Item 1\nItem 2\nItem 10');
    expect(reverseText('AB 🚀', 'characters')).toBe('🚀 BA');
  });
});

describe('Developer Tools (Tools 21–30)', () => {
  it('validates JSON, Base64 UTF-8, URL/HTML entities, CSPRNG UUID/passwords, SubtleCrypto SHA-256, Regex, Epoch', async () => {
    expect(formatJson('{"b":1,"a":2}', { sortKeys: true }).ok).toBe(true);
    expect(formatJson('{"bad":}').ok).toBe(false);
    expect(minifyJson('{\n  "a": 1\n}')).toMatchObject({ ok: true, output: '{"a":1}' });

    const b64 = encodeBase64('DigiToolBay 🚀', true);
    expect(b64).not.toContain('=');
    expect(decodeBase64(b64)).toMatchObject({ ok: true, output: 'DigiToolBay 🚀' });
    expect(decodeBase64('!invalid!')).toMatchObject({ ok: false });

    expect(encodeUrlText('a & b', 'component')).toBe('a%20%26%20b');
    expect(decodeUrlText('%E0%A4%A').ok).toBe(false);

    expect(encodeHtmlEntities('<script>')).toBe('&lt;script&gt;');
    expect(decodeHtmlEntities('&lt;b&gt;&#x1F680;')).toBe('<b>🚀');

    expect(generateUuids(5, { hyphens: false })[0]).toMatch(/^[0-9a-f]{32}$/);
    const pw = generateCryptoPassword({ length: 20 });
    expect(pw.ok).toBe(true);
    if (pw.ok) expect(pw.password).toHaveLength(20);

    const h = await hashText('DigiToolBay', 'SHA-256');
    expect(h.hex).toHaveLength(64);

    const rx = testRegex('([a-z]+)@([a-z]+)', 'g', 'hi@example');
    expect(rx.ok).toBe(true);
    if (rx.ok) expect(rx.matches[0].groups).toEqual(['hi', 'example']);

    expect(parseUnixTimestamp('1764160000')).toMatchObject({ ok: true, unit: 'seconds' });
  });
});

describe('Image & PDF Helpers (Tools 31–50)', () => {
  it('builds valid ICO header and parses JPEG EXIF gracefully', () => {
    const ico = buildIcoFromPngBuffers([{ width: 16, height: 16, pngBytes: new Uint8Array([1, 2, 3, 4]) }]);
    expect(ico[2]).toBe(1);
    expect(ico[4]).toBe(1);

    const nonJpg = extractJpegExif(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer, 'image/png');
    expect(nonJpg.supported).toBe(false);
  });

  it('validates PDF page ranges and split groups accurately', () => {
    expect(parsePageRanges('1-3, 5', 6)).toMatchObject({ ok: true, pages: [1, 2, 3, 5] });
    expect(parsePageRanges('1-9', 6).ok).toBe(false);
    expect(parseSplitGroups('1-2; 3-4', 4)).toMatchObject({ ok: true, groups: [[1, 2], [3, 4]] });
    expect(buildChunkGroups(5, 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe('Converters, SEO, Web Design, Security & Productivity (Tools 51–100)', () => {
  it('converts units, temperatures, DST time zones, CSV/JSON, words, radix, and Roman numerals', () => {
    const gal = convertUnit('volume', 10, 'us_gal', 'l');
    expect(gal.ok).toBe(true);
    if (gal.ok) expect(gal.value).toBeCloseTo(37.8541, 3);

    expect(convertTemperature(-40, 'C')).toMatchObject({ ok: true, fahrenheit: -40 });
    expect(convertTemperature(-300, 'C').ok).toBe(false);

    const dt = localWallTimeToUtcDate('2026-11-26T09:00', 'America/New_York');
    expect(dt?.toISOString()).toBe('2026-11-26T14:00:00.000Z');

    const jsonRes = csvToJson('name,role\n"Alex","Lead, UI"', { inferTypes: true });
    expect(jsonRes.ok).toBe(true);
    if (jsonRes.ok) expect(JSON.parse(jsonRes.json)[0].role).toBe('Lead, UI');

    const csvRes = jsonToCsv('[{"a":1,"b":{"c":"x,y"}}]');
    expect(csvRes.ok).toBe(true);
    if (csvRes.ok) expect(csvRes.csv).toContain('"x,y"');

    expect(numberToWords('1250000', { system: 'indian' })).toMatchObject({ ok: true, words: 'twelve lakh fifty thousand' });
    expect(convertRadix('10110110', 2)).toMatchObject({ ok: true, decimal: '182', hex: 'B6', octal: '266' });
    expect(intToRoman(2026)).toMatchObject({ ok: true, roman: 'MMXXVI' });
    expect(romanToInt('IIII').ok).toBe(false);
  });

  it('builds SEO files, UTM links, URL parses, and analyzes safe HTML text', () => {
    expect(generateRobotsTxt([{ userAgent: '*', allow: [], disallow: ['/'] }], []).warnings.length).toBeGreaterThan(0);
    expect(generateXmlSitemap('https://digitoolbay.com/').ok).toBe(true);
    const utm = buildUtmUrl({
      baseUrl: 'https://digitoolbay.com/#sec',
      source: 'News Letter',
      medium: 'Email',
      campaign: 'Launch',
      lowercase: true,
      replaceSpaces: true,
    });
    expect(utm.ok).toBe(true);
    if (utm.ok) {
      expect(utm.url).toContain('utm_source=news-letter');
      expect(utm.url.endsWith('#sec')).toBe(true);
    }
    expect(parseUrlDetails('https://digitoolbay.com/?a=1').ok).toBe(true);
    expect(analyzeKeywordDensity('<script>alert(1)</script><p>hello hello world</p>', { stripHtml: true }).totalWords).toBe(3);
  });

  it('handles Web Design contrast, palettes, and tokenizer-safe CSS/HTML minification', () => {
    expect(generateColorPalette('#0284c7', 'triadic')).toHaveLength(5);
    const contrast = calculateContrastRatio('#0f172a', '#ffffff');
    expect(contrast.ok).toBe(true);
    if (contrast.ok) expect(contrast.ratio).toBeGreaterThan(15);

    expect(parseHexColor('#0284c780')?.a).toBeCloseTo(0.502, 2);
    expect(minifyCss('.a { width: calc(100% - 2rem); /* c */ }')).toBe('.a{width:calc(100% - 2rem)}');
    expect(formatCss('.a{color:red;}')).toContain('  color: red;');
    expect(minifyHtml('<div>\n  <pre>  a  b  </pre>\n</div>')).toBe('<div><pre>  a  b  </pre></div>');
    expect(formatHtml('<div><img src="x"><p>Hi</p></div>')).toContain('  <p>');
  });

  it('verifies Security & Data utilities including Web Crypto AES-256-GCM', async () => {
    expect(evaluatePasswordStrength('P@ssw0rd1!').score).toBeLessThanOrEqual(1);
    expect(decodeJwtToken('invalid').ok).toBe(false);

    const enc = await encryptTextAesGcm('secret-note', 'correct-horse-battery');
    const dec = await decryptTextAesGcm(enc, 'correct-horse-battery');
    expect(dec).toBe('secret-note');
    await expect(decryptTextAesGcm(enc, 'wrong-pass')).rejects.toThrow();

    expect(generateRandomStrings({ length: 16, count: 3, charset: 'hex' }).ok).toBe(true);
    expect(validateAndFormatXml('<a><b>1</b></a>').ok).toBe(true);
    expect(validateAndFormatXml('<a><b>1</a>').ok).toBe(false);
    expect(yamlToJson('a: 1').ok).toBe(true);
    expect(jsonToYaml('{"a":1}').ok).toBe(true);
  });

  it('computes Productivity business days, overlap grid, expense settlement, tips, and salary', () => {
    expect(addBusinessDays('2026-11-30', 10)).toMatchObject({ ok: true, resultIso: '2026-12-14' });
    expect(calculateBusinessDays('2026-11-30', '2026-12-04')).toMatchObject({ ok: true, businessDays: 5 });
    expect(computeMeetingOverlap('2026-11-26', ['America/New_York', 'Europe/London'])).toHaveLength(24);
    const settled = settleExpenses(['Alex', 'Priya', 'Sam'], [
      { payer: 'Alex', amount: 90 },
      { payer: 'Priya', amount: 45 },
      { payer: 'Sam', amount: 15 },
    ]);
    expect(settled.ok).toBe(true);
    if (settled.ok) expect(settled.transfers).toHaveLength(2);
    expect(calculateTip({ billSubtotal: 100, taxAmount: 10, tipPercent: 20, tipOnPreTax: true, people: 2 })).toMatchObject({
      ok: true,
      tipAmount: 20,
      grandTotal: 130,
      perPersonTotal: 65,
    });
    expect(calculateSalaryRaise(100000, 10, 40)).toMatchObject({ ok: true, newAnnual: 110000 });
  });

  it('supports upgraded helpers: PKZIP archive, UUID v7, passphrases, timezones, shades & AA solver', async () => {
    const zipBlob = buildZipArchive([
      { name: 'hello.txt', data: new TextEncoder().encode('DigiToolBay ZIP QA') },
    ]);
    const zipBytes = new Uint8Array(await zipBlob.arrayBuffer());
    expect(zipBytes[0]).toBe(0x50); // 'P'
    expect(zipBytes[1]).toBe(0x4b); // 'K'

    expect(formatLocalDateTimeInput(new Date(2026, 10, 27, 9, 5))).toBe('2026-11-27T09:05');
    expect(convertTextCase('Hello', 'inverse')).toBe('hELLO');
    expect(convertTextCase('abcd', 'alternating')).toBe('aBcD');

    const v7s = generateUuids(3, { version: 'v7' });
    expect(v7s).toHaveLength(3);
    for (const id of v7s) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }

    const phrase = generateCryptoPassphrase({ wordCount: 5 });
    expect(phrase.ok).toBe(true);
    if (phrase.ok) expect(phrase.passphrase.split('-')).toHaveLength(5);

    const zones = getAllTimeZones();
    expect(zones.length).toBeGreaterThan(50);
    expect(zones.some((z) => z.id === 'America/New_York')).toBe(true);

    const shades = generateColorShades('#0284c7');
    expect(shades).toHaveLength(10);

    const fixedFg = suggestAccessibleForeground('#94a3b8', '#ffffff', 4.5);
    expect(fixedFg).not.toBeNull();
    if (fixedFg) {
      const check = calculateContrastRatio(fixedFg, '#ffffff');
      expect(check.ok).toBe(true);
      if (check.ok) expect(check.ratio).toBeGreaterThanOrEqual(4.5);
    }
  });
});
