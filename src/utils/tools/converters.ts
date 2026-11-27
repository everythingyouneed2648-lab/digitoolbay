// 51. Unit Converter
export type UnitCategory = 'length' | 'weight' | 'volume' | 'area' | 'speed' | 'storage';

export interface UnitSpec {
  id: string;
  label: string;
  toBase: number;
}

export const UNIT_CATALOG: Record<UnitCategory, { label: string; units: UnitSpec[] }> = {
  length: {
    label: 'Length & Distance',
    units: [
      { id: 'm', label: 'Meters (m)', toBase: 1 },
      { id: 'km', label: 'Kilometers (km)', toBase: 1000 },
      { id: 'cm', label: 'Centimeters (cm)', toBase: 0.01 },
      { id: 'mm', label: 'Millimeters (mm)', toBase: 0.001 },
      { id: 'mi', label: 'Miles (mi)', toBase: 1609.344 },
      { id: 'yd', label: 'Yards (yd)', toBase: 0.9144 },
      { id: 'ft', label: 'Feet (ft)', toBase: 0.3048 },
      { id: 'in', label: 'Inches (in)', toBase: 0.0254 },
    ],
  },
  weight: {
    label: 'Weight & Mass',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', toBase: 1 },
      { id: 'g', label: 'Grams (g)', toBase: 0.001 },
      { id: 'mg', label: 'Milligrams (mg)', toBase: 0.000001 },
      { id: 't', label: 'Metric Tonnes (t)', toBase: 1000 },
      { id: 'lb', label: 'Pounds (lb)', toBase: 0.45359237 },
      { id: 'oz', label: 'Ounces (oz)', toBase: 0.028349523125 },
      { id: 'st', label: 'UK Stone (st)', toBase: 6.35029318 },
    ],
  },
  volume: {
    label: 'Volume (Metric, US & UK Imperial)',
    units: [
      { id: 'l', label: 'Liters (L)', toBase: 1 },
      { id: 'ml', label: 'Milliliters (mL)', toBase: 0.001 },
      { id: 'm3', label: 'Cubic Meters (m³)', toBase: 1000 },
      { id: 'us_gal', label: 'US Gallons (gal)', toBase: 3.785411784 },
      { id: 'uk_gal', label: 'UK Imperial Gallons (imp gal)', toBase: 4.54609 },
      { id: 'us_floz', label: 'US Fluid Ounces (fl oz)', toBase: 0.0295735295625 },
      { id: 'uk_floz', label: 'UK Imperial Fluid Ounces', toBase: 0.0284130625 },
      { id: 'us_cup', label: 'US Legal Cups (240 mL)', toBase: 0.24 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'm2', label: 'Square Meters (m²)', toBase: 1 },
      { id: 'km2', label: 'Square Kilometers (km²)', toBase: 1_000_000 },
      { id: 'ha', label: 'Hectares (ha)', toBase: 10_000 },
      { id: 'ac', label: 'Acres (ac)', toBase: 4046.8564224 },
      { id: 'ft2', label: 'Square Feet (ft²)', toBase: 0.09290304 },
      { id: 'yd2', label: 'Square Yards (yd²)', toBase: 0.83612736 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'mps', label: 'Meters/second (m/s)', toBase: 1 },
      { id: 'kmh', label: 'Kilometers/hour (km/h)', toBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles/hour (mph)', toBase: 0.44704 },
      { id: 'kn', label: 'Knots (kn)', toBase: 0.5144444444 },
    ],
  },
  storage: {
    label: 'Digital Storage (Decimal SI & Binary IEC)',
    units: [
      { id: 'B', label: 'Bytes (B)', toBase: 1 },
      { id: 'KB', label: 'Kilobytes (KB, 10³)', toBase: 1000 },
      { id: 'KiB', label: 'Kibibytes (KiB, 2¹⁰)', toBase: 1024 },
      { id: 'MB', label: 'Megabytes (MB, 10⁶)', toBase: 1e6 },
      { id: 'MiB', label: 'Mebibytes (MiB, 2²⁰)', toBase: 1024 ** 2 },
      { id: 'GB', label: 'Gigabytes (GB, 10⁹)', toBase: 1e9 },
      { id: 'GiB', label: 'Gibibytes (GiB, 2³⁰)', toBase: 1024 ** 3 },
      { id: 'TB', label: 'Terabytes (TB, 10¹²)', toBase: 1e12 },
    ],
  },
};

export function convertUnit(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string
): { ok: true; value: number } | { ok: false; error: string } {
  if (!Number.isFinite(value)) return { ok: false, error: 'Enter a valid numeric value.' };
  const specs = UNIT_CATALOG[category]?.units || [];
  const from = specs.find((u) => u.id === fromId);
  const to = specs.find((u) => u.id === toId);
  if (!from || !to) return { ok: false, error: 'Select valid source and target units.' };
  return { ok: true, value: (value * from.toBase) / to.toBase };
}

// 52. Temperature Converter
export type TempScale = 'C' | 'F' | 'K' | 'R';

export function convertTemperature(
  value: number,
  scale: TempScale
): { ok: true; celsius: number; fahrenheit: number; kelvin: number; rankine: number } | { ok: false; error: string } {
  if (!Number.isFinite(value)) return { ok: false, error: 'Enter a valid temperature value.' };
  let celsius: number;
  if (scale === 'C') celsius = value;
  else if (scale === 'F') celsius = ((value - 32) * 5) / 9;
  else if (scale === 'K') celsius = value - 273.15;
  else celsius = ((value - 491.67) * 5) / 9;

  if (celsius < -273.15 - 1e-9) {
    return { ok: false, error: 'Temperature cannot fall below absolute zero (-273.15 °C / 0 K).' };
  }
  const kelvin = celsius + 273.15;
  const fahrenheit = (celsius * 9) / 5 + 32;
  const rankine = kelvin * 1.8;
  return { ok: true, celsius, fahrenheit, kelvin, rankine };
}

// 53. IANA Time Zones
export const MAJOR_TIMEZONES = [
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { id: 'America/New_York', label: 'New York (US Eastern — America/New_York)' },
  { id: 'America/Chicago', label: 'Chicago (US Central — America/Chicago)' },
  { id: 'America/Denver', label: 'Denver (US Mountain — America/Denver)' },
  { id: 'America/Los_Angeles', label: 'Los Angeles (US Pacific — America/Los_Angeles)' },
  { id: 'America/Toronto', label: 'Toronto (Canada — America/Toronto)' },
  { id: 'America/Sao_Paulo', label: 'São Paulo (Brazil — America/Sao_Paulo)' },
  { id: 'Europe/London', label: 'London (UK — Europe/London)' },
  { id: 'Europe/Berlin', label: 'Berlin / Paris (Central EU — Europe/Berlin)' },
  { id: 'Europe/Dublin', label: 'Dublin (Ireland — Europe/Dublin)' },
  { id: 'Asia/Dubai', label: 'Dubai (UAE — Asia/Dubai)' },
  { id: 'Asia/Kolkata', label: 'Mumbai / Bengaluru (India — Asia/Kolkata)' },
  { id: 'Asia/Singapore', label: 'Singapore (Asia/Singapore)' },
  { id: 'Asia/Tokyo', label: 'Tokyo (Japan — Asia/Tokyo)' },
  { id: 'Australia/Sydney', label: 'Sydney (Australia — Australia/Sydney)' },
  { id: 'Pacific/Auckland', label: 'Auckland (New Zealand — Pacific/Auckland)' },
];

export function getAllTimeZones(): Array<{ id: string; label: string }> {
  const majorIds = new Set(MAJOR_TIMEZONES.map((z) => z.id));
  const out = [...MAJOR_TIMEZONES];
  try {
    const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
    if (typeof intl.supportedValuesOf === 'function') {
      const all = intl.supportedValuesOf('timeZone');
      for (const tz of all) {
        if (!majorIds.has(tz)) {
          out.push({ id: tz, label: tz.replace(/_/g, ' ') });
        }
      }
    }
  } catch {
    // fallback to MAJOR_TIMEZONES
  }
  return out;
}

export function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const zonedUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  const baseSec = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((zonedUtc - baseSec) / 60000);
}

export function localWallTimeToUtcDate(isoLocal: string, timeZone: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(isoLocal.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  const guess = new Date(Date.UTC(y, mo - 1, d, h, mi, 0));
  const offset1 = getTimeZoneOffsetMinutes(guess, timeZone);
  const adjusted1 = new Date(guess.getTime() - offset1 * 60000);
  const offset2 = getTimeZoneOffsetMinutes(adjusted1, timeZone);
  return offset2 !== offset1 ? new Date(guess.getTime() - offset2 * 60000) : adjusted1;
}

export function formatUtcOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

// 56 & 57 & 87. RFC 4180 CSV Parser & Serializer
export function parseCsv(
  input: string,
  delimiter = ','
): { ok: true; rows: string[][] } | { ok: false; error: string } {
  const text = input.replace(/^\uFEFF/, '');
  if (!text.trim()) return { ok: false, error: 'Provide CSV content or upload a CSV file.' };
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (inQuotes) {
    return { ok: false, error: 'Unclosed double-quote found in CSV input.' };
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return { ok: true, rows };
}

function inferCellValue(raw: string): unknown {
  const t = raw.trim();
  if (t === '') return '';
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (t === 'null') return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t)) {
    const n = Number(t);
    if (Number.isSafeInteger(n) || t.includes('.')) return n;
  }
  return raw;
}

export function csvToJson(
  csvText: string,
  options: { delimiter?: string; firstRowHeaders?: boolean; inferTypes?: boolean } = {}
): { ok: true; json: string; rowCount: number } | { ok: false; error: string } {
  const { delimiter = ',', firstRowHeaders = true, inferTypes = false } = options;
  const parsed = parseCsv(csvText, delimiter);
  if (!parsed.ok) return parsed;
  const rows = parsed.rows.filter((r) => !(r.length === 1 && r[0] === ''));
  if (rows.length === 0) return { ok: false, error: 'CSV contains no data rows.' };

  if (!firstRowHeaders) {
    const arr = rows.map((r) => r.map((c) => (inferTypes ? inferCellValue(c) : c)));
    return { ok: true, json: JSON.stringify(arr, null, 2), rowCount: arr.length };
  }

  const headers = rows[0].map((h, i) => (h.trim() ? h.trim() : `column_${i + 1}`));
  const objs = rows.slice(1).map((r) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      const val = r[i] ?? '';
      obj[h] = inferTypes ? inferCellValue(val) : val;
    });
    return obj;
  });
  return { ok: true, json: JSON.stringify(objs, null, 2), rowCount: objs.length };
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenObject(v as Record<string, unknown>, key));
    } else if (Array.isArray(v)) {
      out[key] = JSON.stringify(v);
    } else {
      out[key] = v;
    }
  }
  return out;
}

function escapeCsvCell(val: unknown, delimiter: string): string {
  const str = val === null || val === undefined ? '' : String(val);
  if (str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delimiter)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function jsonToCsv(
  jsonText: string,
  options: { delimiter?: string; flatten?: boolean } = {}
): { ok: true; csv: string; rowCount: number } | { ok: false; error: string } {
  const { delimiter = ',', flatten = true } = options;
  if (!jsonText.trim()) return { ok: false, error: 'Paste a JSON array of objects to convert.' };
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
  }
  const rowsInput = Array.isArray(data) ? data : [data];
  if (rowsInput.length === 0) return { ok: false, error: 'JSON array is empty.' };
  if (!rowsInput.every((r) => r && typeof r === 'object' && !Array.isArray(r))) {
    return { ok: false, error: 'JSON must be an object or an array of objects.' };
  }

  const normalized = rowsInput.map((item) =>
    flatten ? flattenObject(item as Record<string, unknown>) : (item as Record<string, unknown>)
  );
  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of normalized) {
    for (const k of Object.keys(row)) {
      if (!seen.has(k)) {
        seen.add(k);
        headers.push(k);
      }
    }
  }

  const lines = [headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter)];
  for (const row of normalized) {
    lines.push(headers.map((h) => escapeCsvCell(row[h], delimiter)).join(delimiter));
  }
  return { ok: true, csv: lines.join('\r\n'), rowCount: normalized.length };
}

// 58. Number to Words Converter (International Short Scale & Indian Lakh/Crore)
const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function underThousandToWords(n: number, useUkAnd = false): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} hundred`);
    if (rem > 0 && useUkAnd) parts.push('and');
  }
  if (rem > 0) {
    if (rem < 20) {
      parts.push(ONES[rem]);
    } else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      parts.push(o > 0 ? `${TENS[t]}-${ONES[o]}` : TENS[t]);
    }
  }
  return parts.join(' ');
}

function intStringToInternational(digits: string, useUkAnd: boolean): string {
  if (/^0+$/.test(digits)) return 'zero';
  const scales = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion'];
  const groups: number[] = [];
  for (let i = digits.length; i > 0; i -= 3) {
    groups.push(Number(digits.slice(Math.max(0, i - 3), i)));
  }
  if (groups.length > scales.length) {
    throw new Error('Number exceeds quintillion scale limit (21 digits).');
  }
  const words: string[] = [];
  for (let g = groups.length - 1; g >= 0; g--) {
    const val = groups[g];
    if (val === 0) continue;
    const chunk = underThousandToWords(val, useUkAnd);
    words.push(scales[g] ? `${chunk} ${scales[g]}` : chunk);
  }
  return words.join(' ');
}

function intStringToIndian(digits: string, useUkAnd: boolean): string {
  if (/^0+$/.test(digits)) return 'zero';
  if (digits.length > 15) throw new Error('Indian system formatter supports up to 15 digits (99 trillion / 99 lakh crore).');
  const padded = digits.padStart(15, '0');
  // Groups from right: last 3, then pairs of 2: [shankh/padma/kharab/arab/crore/lakh/thousand]
  const nLast3 = Number(digits.slice(-3));
  const rest = digits.length > 3 ? digits.slice(0, -3) : '';
  const pairs: number[] = [];
  for (let i = rest.length; i > 0; i -= 2) {
    pairs.push(Number(rest.slice(Math.max(0, i - 2), i)));
  }
  const indianScales = ['thousand', 'lakh', 'crore', 'arab', 'kharab', 'neel'];
  const parts: string[] = [];
  for (let idx = pairs.length - 1; idx >= 0; idx--) {
    if (pairs[idx] > 0) {
      parts.push(`${underThousandToWords(pairs[idx], false)} ${indianScales[idx]}`);
    }
  }
  if (nLast3 > 0) {
    parts.push(underThousandToWords(nLast3, useUkAnd));
  }
  void padded;
  return parts.join(' ');
}

export function numberToWords(
  rawInput: string,
  options: { system?: 'international' | 'indian'; ukAnd?: boolean; currency?: string } = {}
): { ok: true; words: string } | { ok: false; error: string } {
  const { system = 'international', ukAnd = false, currency = 'none' } = options;
  const cleaned = rawInput.trim().replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return { ok: false, error: 'Enter a plain numeric value (optional minus sign and decimal point).' };
  }
  const isNeg = cleaned.startsWith('-');
  const unsigned = isNeg ? cleaned.slice(1) : cleaned;
  const [intPartRaw, fracPartRaw] = unsigned.split('.');
  const intDigits = intPartRaw.replace(/^0+(?=\d)/, '');

  try {
    const intWords =
      system === 'indian'
        ? intStringToIndian(intDigits, ukAnd)
        : intStringToInternational(intDigits, ukAnd);

    let result = isNeg ? `minus ${intWords}` : intWords;
    if (currency !== 'none') {
      const [major, minor] = currency === 'INR' ? ['rupees', 'paise'] : currency === 'GBP' ? ['pounds', 'pence'] : ['dollars', 'cents'];
      const centsStr = (fracPartRaw || '').padEnd(2, '0').slice(0, 2);
      const centsNum = Number(centsStr || '0');
      const centsWords = centsNum > 0 ? ` and ${underThousandToWords(centsNum, false)} ${minor}` : '';
      result = `${result} ${major}${centsWords} only`;
    } else if (fracPartRaw) {
      const decWords = fracPartRaw
        .split('')
        .map((d) => ONES[Number(d)])
        .join(' ');
      result = `${result} point ${decWords}`;
    }

    return { ok: true, words: result };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Number is too large to format.' };
  }
}

// 59. Binary / Decimal / Octal / Hex Converter (BigInt)
export type RadixType = 2 | 8 | 10 | 16;

export function convertRadix(
  rawInput: string,
  fromBase: RadixType
):
  | {
      ok: true;
      binary: string;
      octal: string;
      decimal: string;
      hex: string;
      bitLength: number;
    }
  | { ok: false; error: string } {
  const cleaned = rawInput.trim().replace(/[\s_]/g, '');
  if (!cleaned) return { ok: false, error: 'Enter a number to convert.' };
  const isNeg = cleaned.startsWith('-');
  const body = isNeg ? cleaned.slice(1) : cleaned;
  const stripped =
    fromBase === 2
      ? body.replace(/^0b/i, '')
      : fromBase === 8
        ? body.replace(/^0o/i, '')
        : fromBase === 16
          ? body.replace(/^0x/i, '')
          : body;

  const validators: Record<RadixType, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/,
  };
  if (!validators[fromBase].test(stripped)) {
    return { ok: false, error: `Input contains digits invalid for base-${fromBase}.` };
  }

  const prefix = fromBase === 2 ? '0b' : fromBase === 8 ? '0o' : fromBase === 16 ? '0x' : '';
  const big = BigInt(prefix + stripped) * (isNeg ? -1n : 1n);
  const absBig = big < 0n ? -big : big;
  const sign = big < 0n ? '-' : '';
  const binStr = absBig.toString(2);

  return {
    ok: true,
    binary: sign + binStr,
    octal: sign + absBig.toString(8),
    decimal: big.toString(10),
    hex: sign + absBig.toString(16).toUpperCase(),
    bitLength: binStr.length,
  };
}

// 60. Roman Numeral Converter (1–3999)
const ROMAN_TABLE: Array<[number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export function intToRoman(num: number): { ok: true; roman: string } | { ok: false; error: string } {
  if (!Number.isInteger(num) || num < 1 || num > 3999) {
    return { ok: false, error: 'Standard Roman numerals represent whole integers between 1 and 3,999.' };
  }
  let rem = num;
  let out = '';
  for (const [val, sym] of ROMAN_TABLE) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return { ok: true, roman: out };
}

export function romanToInt(raw: string): { ok: true; value: number } | { ok: false; error: string } {
  const s = raw.trim().toUpperCase();
  if (!s) return { ok: false, error: 'Enter a Roman numeral string (e.g., MMXXVI).' };
  if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s)) {
    return { ok: false, error: `"${s}" is not valid canonical subtractive Roman numeral notation (1–3,999).` };
  }
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]];
    const next = map[s[i + 1]] || 0;
    total += cur < next ? -cur : cur;
  }
  return { ok: true, value: total };
}
