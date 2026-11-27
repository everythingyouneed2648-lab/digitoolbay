// 21 & 22. JSON Formatter & Minifier
function sortObjectKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortObjectKeysDeep);
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(obj).sort((a, b) => a.localeCompare(b))) {
      out[k] = sortObjectKeysDeep(obj[k]);
    }
    return out;
  }
  return val;
}

function findJsonErrorLineCol(input: string): { line: number; col: number } {
  const stack: string[] = [];
  let line = 1;
  let col = 1;
  let i = 0;

  const advance = (count = 1) => {
    for (let k = 0; k < count && i < input.length; k++) {
      if (input[i] === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };

  const skipWs = () => {
    while (i < input.length && /\s/.test(input[i])) advance();
  };

  let expectValue = true;
  while (i < input.length) {
    skipWs();
    if (i >= input.length) break;
    const ch = input[i];
    if (expectValue) {
      if (ch === '{' || ch === '[') {
        stack.push(ch === '{' ? '}' : ']');
        advance();
        skipWs();
        if (i < input.length && input[i] === stack[stack.length - 1]) {
          stack.pop();
          advance();
          expectValue = false;
        }
        continue;
      }
      if (ch === '"') {
        advance();
        while (i < input.length && input[i] !== '"') {
          if (input[i] === '\\') advance(2);
          else advance();
        }
        if (i >= input.length) return { line, col };
        advance();
        expectValue = false;
        continue;
      }
      if (/[-0-9]/.test(ch)) {
        const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(input.slice(i));
        if (!m) return { line, col };
        advance(m[0].length);
        expectValue = false;
        continue;
      }
      if (input.startsWith('true', i)) {
        advance(4);
        expectValue = false;
        continue;
      }
      if (input.startsWith('false', i)) {
        advance(5);
        expectValue = false;
        continue;
      }
      if (input.startsWith('null', i)) {
        advance(4);
        expectValue = false;
        continue;
      }
      return { line, col };
    } else {
      if (ch === ':') {
        advance();
        expectValue = true;
        continue;
      }
      if (ch === ',') {
        advance();
        expectValue = true;
        continue;
      }
      if (stack.length > 0 && ch === stack[stack.length - 1]) {
        stack.pop();
        advance();
        expectValue = false;
        continue;
      }
      return { line, col };
    }
  }
  return { line, col };
}

export function locateJsonError(input: string, err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const posMatch = /position\s+(\d+)/i.exec(msg);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const before = input.slice(0, pos);
    const lines = before.split('\n');
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    return `${msg} (Line ${line}, Column ${col})`;
  }
  const loc = findJsonErrorLineCol(input);
  return `${msg} (near Line ${loc.line}, Column ${loc.col})`;
}

export function formatJson(
  input: string,
  options: { indent?: number | '\t'; sortKeys?: boolean } = {}
): { ok: true; output: string; keysCount: number } | { ok: false; error: string } {
  const { indent = 2, sortKeys = false } = options;
  if (!input.trim()) return { ok: false, error: 'Paste JSON input to format and validate.' };
  try {
    const parsed = JSON.parse(input);
    const target = sortKeys ? sortObjectKeysDeep(parsed) : parsed;
    const output = JSON.stringify(target, null, indent);
    const keysCount = typeof parsed === 'object' && parsed !== null ? Object.keys(parsed).length : 0;
    return { ok: true, output, keysCount };
  } catch (err) {
    return { ok: false, error: locateJsonError(input, err) };
  }
}

export function minifyJson(input: string):
  | { ok: true; output: string; originalBytes: number; minifiedBytes: number }
  | { ok: false; error: string } {
  if (!input.trim()) return { ok: false, error: 'Paste JSON input to minify.' };
  try {
    const parsed = JSON.parse(input);
    const output = JSON.stringify(parsed);
    const enc = new TextEncoder();
    return {
      ok: true,
      output,
      originalBytes: enc.encode(input).length,
      minifiedBytes: enc.encode(output).length,
    };
  } catch (err) {
    return { ok: false, error: locateJsonError(input, err) };
  }
}

// 23. UTF-8 Safe Base64 & Base64URL
export function encodeBase64(input: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

export function decodeBase64(input: string): { ok: true; output: string } | { ok: false; error: string } {
  const cleaned = input.trim().replace(/\s+/g, '');
  if (!cleaned) return { ok: false, error: 'Enter a Base64 or Base64URL string to decode.' };
  const standard = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(standard)) {
    return { ok: false, error: 'Input contains characters outside the valid Base64 / Base64URL alphabet.' };
  }
  const padLen = (4 - (standard.length % 4)) % 4;
  if (padLen === 3) {
    return { ok: false, error: 'Invalid Base64 length (cannot end with a single 6-bit quantum).' };
  }
  const padded = standard + '='.repeat(padLen);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, output: decoded };
  } catch {
    return { ok: false, error: 'Could not decode Base64 as valid UTF-8 text (check padding or binary bytes).' };
  }
}

// 24. URL Encoder / Decoder
export function encodeUrlText(input: string, mode: 'component' | 'full'): string {
  return mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
}

export function decodeUrlText(
  input: string,
  options: { mode?: 'component' | 'full'; plusAsSpace?: boolean } = {}
): { ok: true; output: string } | { ok: false; error: string } {
  const { mode = 'component', plusAsSpace = false } = options;
  const target = plusAsSpace ? input.replace(/\+/g, ' ') : input;
  try {
    return { ok: true, output: mode === 'component' ? decodeURIComponent(target) : decodeURI(target) };
  } catch {
    return { ok: false, error: 'Malformed percent-encoding sequence (for example, an incomplete % escape).' };
  }
}

// 25. HTML Entity Encoder / Decoder (Safe string-based; never injects untrusted HTML into live DOM)
const NAMED_DECODE_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00A0',
  copy: '©',
  reg: '®',
  trade: '™',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  laquo: '«',
  raquo: '»',
  euro: '€',
  pound: '£',
  yen: '¥',
  cent: '¢',
};

export function encodeHtmlEntities(input: string, encodeAllNonAscii = false): string {
  const basic = input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  if (!encodeAllNonAscii) return basic;
  return Array.from(basic)
    .map((ch) => {
      const cp = ch.codePointAt(0)!;
      return cp > 127 ? `&#${cp};` : ch;
    })
    .join('');
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const cp = parseInt(entity.slice(2), 16);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (entity.startsWith('#')) {
      const cp = parseInt(entity.slice(1), 10);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    return NAMED_DECODE_MAP[entity] ?? full;
  });
}

// 26. UUID v4 & v7 Generator (Web Crypto)
export function generateUuids(
  count: number,
  options: { uppercase?: boolean; hyphens?: boolean; braces?: boolean; version?: 'v4' | 'v7' } = {}
): string[] {
  const { uppercase = false, hyphens = true, braces = false, version = 'v4' } = options;
  const clamped = Math.max(1, Math.min(500, Math.round(count)));
  const out: string[] = [];
  for (let i = 0; i < clamped; i++) {
    let id: string;
    if (version === 'v7') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      const nowMs = BigInt(Date.now());
      bytes[0] = Number((nowMs >> 40n) & 0xffn);
      bytes[1] = Number((nowMs >> 32n) & 0xffn);
      bytes[2] = Number((nowMs >> 24n) & 0xffn);
      bytes[3] = Number((nowMs >> 16n) & 0xffn);
      bytes[4] = Number((nowMs >> 8n) & 0xffn);
      bytes[5] = Number(nowMs & 0xffn);
      bytes[6] = (bytes[6] & 0x0f) | 0x70;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    } else if (typeof crypto.randomUUID === 'function') {
      id = crypto.randomUUID();
    } else {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    if (!hyphens) id = id.replace(/-/g, '');
    if (uppercase) id = id.toUpperCase();
    if (braces) id = `{${id}}`;
    out.push(id);
  }
  return out;
}

// 27 & 85 & 86. Unbiased CSPRNG Rejection Sampling
export function cryptoRandomInt(minInclusive: number, maxInclusive: number): number {
  if (!Number.isInteger(minInclusive) || !Number.isInteger(maxInclusive) || minInclusive > maxInclusive) {
    throw new Error('Invalid integer bounds');
  }
  const range = BigInt(maxInclusive) - BigInt(minInclusive) + 1n;
  if (range <= 1n) return minInclusive;
  const maxUint32 = 0x1_0000_0000n;
  if (range <= maxUint32) {
    const limit = maxUint32 - (maxUint32 % range);
    const buf = new Uint32Array(1);
    while (true) {
      crypto.getRandomValues(buf);
      const val = BigInt(buf[0]);
      if (val < limit) return Number(BigInt(minInclusive) + (val % range));
    }
  }
  const buf = new Uint32Array(2);
  const maxUint64 = 0x1_0000_0000_0000_0000n;
  const limit = maxUint64 - (maxUint64 % range);
  while (true) {
    crypto.getRandomValues(buf);
    const val = (BigInt(buf[0]) << 32n) | BigInt(buf[1]);
    if (val < limit) return Number(BigInt(minInclusive) + (val % range));
  }
}

export function generateCryptoPassword(options: {
  length: number;
  upper?: boolean;
  lower?: boolean;
  numbers?: boolean;
  symbols?: boolean;
  excludeAmbiguous?: boolean;
}): { ok: true; password: string; entropyBits: number } | { ok: false; error: string } {
  const {
    length,
    upper = true,
    lower = true,
    numbers = true,
    symbols = true,
    excludeAmbiguous = false,
  } = options;
  if (!Number.isInteger(length) || length < 4 || length > 128) {
    return { ok: false, error: 'Password length must be between 4 and 128 characters.' };
  }

  let U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let L = 'abcdefghijklmnopqrstuvwxyz';
  let N = '0123456789';
  let S = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (excludeAmbiguous) {
    const amb = /[O0Il1]/g;
    U = U.replace(amb, '');
    L = L.replace(amb, '');
    N = N.replace(amb, '');
  }

  const pools: string[] = [];
  if (upper) pools.push(U);
  if (lower) pools.push(L);
  if (numbers) pools.push(N);
  if (symbols) pools.push(S);
  if (pools.length === 0) {
    return { ok: false, error: 'Select at least one character set.' };
  }

  const combined = pools.join('');
  const chars: string[] = [];
  // Ensure at least one character from each enabled pool when length allows
  for (const pool of pools) {
    if (chars.length < length) {
      chars.push(pool[cryptoRandomInt(0, pool.length - 1)]);
    }
  }
  while (chars.length < length) {
    chars.push(combined[cryptoRandomInt(0, combined.length - 1)]);
  }
  // Fisher-Yates shuffle using CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(0, i);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  const entropyBits = Number((length * Math.log2(combined.length)).toFixed(1));
  return { ok: true, password: chars.join(''), entropyBits };
}

const EFF_SAMPLE_WORDS = [
  'amber', 'anchor', 'apron', 'atlas', 'autumn', 'beacon', 'breeze', 'bridge', 'bronze', 'cactus',
  'candle', 'canyon', 'cedar', 'citrus', 'cobalt', 'comet', 'copper', 'coral', 'crater', 'crystal',
  'dawn', 'delta', 'dolphin', 'drizzle', 'echo', 'ember', 'emerald', 'falcon', 'fjord', 'flint',
  'forest', 'fossil', 'frost', 'galaxy', 'garden', 'garnet', 'geyser', 'glacier', 'granite', 'harbor',
  'harvest', 'hazel', 'horizon', 'indigo', 'island', 'ivory', 'jasper', 'juniper', 'kelp', 'kestrel',
  'lagoon', 'lantern', 'larch', 'laser', 'laurel', 'linen', 'lotus', 'lunar', 'magnet', 'maple',
  'marble', 'meadow', 'meteor', 'mirror', 'mist', 'monarch', 'monolith', 'moss', 'nebula', 'nectar',
  'nimbus', 'oak', 'oasis', 'obsidian', 'ocean', 'olive', 'onyx', 'opal', 'orbit', 'orchard',
  'osprey', 'otter', 'paper', 'pebble', 'pelican', 'pepper', 'petal', 'phoenix', 'pine', 'pixel',
  'planet', 'plume', 'polar', 'prism', 'pulse', 'quartz', 'quiver', 'radar', 'raven', 'redwood',
  'reef', 'ridge', 'ripple', 'river', 'rocket', 'saffron', 'sage', 'sapphire', 'saturn', 'sequoia',
  'shadow', 'shimmer', 'sierra', 'silver', 'slate', 'solstice', 'sonar', 'spark', 'spruce', 'starlight',
  'summit', 'sundial', 'surf', 'tangerine', 'tempo', 'thistle', 'thunder', 'tidal', 'timber', 'topaz',
  'torch', 'trail', 'tulip', 'tundra', 'umber', 'valley', 'velvet', 'vertex', 'violet', 'voyage',
  'walnut', 'wave', 'willow', 'winter', 'wren', 'zenith', 'zephyr', 'zircon',
];

export function generateCryptoPassphrase(options: {
  wordCount?: number;
  separator?: string;
  capitalize?: boolean;
  includeNumber?: boolean;
} = {}): { ok: true; passphrase: string; entropyBits: number } | { ok: false; error: string } {
  const { wordCount = 5, separator = '-', capitalize = true, includeNumber = true } = options;
  if (!Number.isInteger(wordCount) || wordCount < 3 || wordCount > 10) {
    return { ok: false, error: 'Passphrase word count must be between 3 and 10 words.' };
  }
  const picked: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    let w = EFF_SAMPLE_WORDS[cryptoRandomInt(0, EFF_SAMPLE_WORDS.length - 1)];
    if (capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
    picked.push(w);
  }
  if (includeNumber) {
    const idx = cryptoRandomInt(0, picked.length - 1);
    picked[idx] = `${picked[idx]}${cryptoRandomInt(10, 99)}`;
  }
  const baseEntropy = wordCount * Math.log2(EFF_SAMPLE_WORDS.length) + (includeNumber ? Math.log2(90) : 0);
  return {
    ok: true,
    passphrase: picked.join(separator),
    entropyBits: Number(baseEntropy.toFixed(1)),
  };
}

// 28. SHA Hash Generator (SubtleCrypto)
export async function hashText(
  input: string,
  algorithm: 'SHA-256' | 'SHA-512' | 'SHA-384' | 'SHA-1' = 'SHA-256'
): Promise<{ hex: string; base64: string }> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, data);
  const bytes = new Uint8Array(digest);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return { hex, base64: btoa(bin) };
}

// 29. Regex Tester
export interface RegexMatchInfo {
  index: number;
  match: string;
  groups: string[];
}

export function testRegex(
  pattern: string,
  flags: string,
  sampleText: string,
  replaceWith?: string
):
  | {
      ok: true;
      matches: RegexMatchInfo[];
      replaced: string | null;
      truncated: boolean;
    }
  | { ok: false; error: string } {
  if (!pattern) return { ok: false, error: 'Enter a regular expression pattern.' };
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid regular expression.' };
  }

  const matches: RegexMatchInfo[] = [];
  const MAX_MATCHES = 500;
  let truncated = false;

  if (re.global) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(sampleText)) !== null) {
      matches.push({ index: m.index, match: m[0], groups: m.slice(1).map((g) => g ?? '') });
      if (m[0].length === 0) re.lastIndex++;
      if (matches.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }
    }
  } else {
    const m = re.exec(sampleText);
    if (m) {
      matches.push({ index: m.index, match: m[0], groups: m.slice(1).map((g) => g ?? '') });
    }
  }

  let replaced: string | null = null;
  if (replaceWith !== undefined) {
    replaced = sampleText.replace(new RegExp(pattern, flags), replaceWith);
  }
  return { ok: true, matches, replaced, truncated };
}

// 30. Unix Timestamp Converter
export function parseUnixTimestamp(raw: string):
  | {
      ok: true;
      unit: 'seconds' | 'milliseconds' | 'microseconds';
      epochSeconds: number;
      epochMs: number;
      isoUtc: string;
      utcString: string;
      localString: string;
    }
  | { ok: false; error: string } {
  const cleaned = raw.trim();
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return { ok: false, error: 'Enter a valid numeric Unix timestamp (e.g., 1764160000 or 1764160000000).' };
  }
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return { ok: false, error: 'Timestamp is out of finite number range.' };

  const abs = Math.abs(n);
  let unit: 'seconds' | 'milliseconds' | 'microseconds' = 'seconds';
  let ms = n * 1000;
  if (abs >= 1e14) {
    unit = 'microseconds';
    ms = n / 1000;
  } else if (abs >= 1e11) {
    unit = 'milliseconds';
    ms = n;
  }

  const dt = new Date(ms);
  if (Number.isNaN(dt.getTime())) {
    return { ok: false, error: 'Timestamp falls outside valid ECMAScript Date range (±8.64e15 ms).' };
  }

  return {
    ok: true,
    unit,
    epochSeconds: Math.floor(ms / 1000),
    epochMs: Math.round(ms),
    isoUtc: dt.toISOString(),
    utcString: dt.toUTCString(),
    localString: dt.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'long' }),
  };
}
