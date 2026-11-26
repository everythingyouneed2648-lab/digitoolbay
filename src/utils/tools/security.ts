import { dump as yamlDump, load as yamlLoad } from 'js-yaml';
import { XMLBuilder, XMLParser, XMLValidator } from 'fast-xml-parser';
import { cryptoRandomInt } from './developer';

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 81. Password Strength Checker (100% Local, zero logging)
const COMMON_PASSWORDS = new Set([
  'password', '123456', '12345678', '123456789', 'qwerty', 'abc123', 'letmein', 'admin', 'welcome',
  'monkey', 'dragon', 'baseball', 'football', 'iloveyou', 'trustno1', 'sunshine', 'princess', 'passw0rd',
  'password1', 'password123', 'qwerty123', 'p@ssword', 'p@ssw0rd', 'changeme', '111111', '000000',
]);

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  length: number;
  entropyBits: number;
  poolSize: number;
  warnings: string[];
  tips: string[];
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const length = password.length;
  if (length === 0) {
    return {
      score: 0,
      label: 'Very Weak',
      length: 0,
      entropyBits: 0,
      poolSize: 0,
      warnings: ['Enter a test password or synthetic example to inspect its strength.'],
      tips: ['Use a unique passphrase of at least 12–16 characters or 4+ random words.'],
    };
  }

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9\s]/.test(password)) poolSize += 32;
  if (/\s/.test(password)) poolSize += 1;

  const uniqueChars = new Set(password).size;
  const warnings: string[] = [];
  const tips: string[] = [];

  const lower = password.toLowerCase();
  const normalizedLeet = lower
    .replace(/[@4]/g, 'a')
    .replace(/3/g, 'e')
    .replace(/[1!]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/7/g, 't');
  const baseStripped = lower
    .replace(/^[0-9!@#$%^&*._-]+|[0-9!@#$%^&*._-]+$/g, '')
    .replace(/[@4]/g, 'a')
    .replace(/3/g, 'e')
    .replace(/[1!]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/7/g, 't');

  let effectiveBits = length * Math.log2(Math.max(1, poolSize));

  if (
    COMMON_PASSWORDS.has(lower) ||
    COMMON_PASSWORDS.has(normalizedLeet) ||
    (baseStripped.length >= 4 && COMMON_PASSWORDS.has(baseStripped))
  ) {
    warnings.push('Matches or resembles a widely known breached/dictionary password.');
    effectiveBits = Math.min(effectiveBits, 14);
  }
  if (/(.)\1{2,}/.test(password)) {
    warnings.push('Contains 3+ repeated identical characters.');
    effectiveBits *= 0.8;
  }
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|qwer|asdf|zxcv)/i.test(password)) {
    warnings.push('Contains a predictable sequential or keyboard-walk pattern.');
    effectiveBits *= 0.78;
  }
  if (/(19\d\d|20\d\d)/.test(password)) {
    warnings.push('Contains a 4-digit year pattern often checked early in cracking wordlists.');
    effectiveBits *= 0.88;
  }
  if (uniqueChars < Math.min(6, length)) {
    warnings.push('Low character variety across the string.');
  }
  if (length < 12) {
    tips.push('Increase length to at least 12–16 characters; length adds far more security than symbol swaps.');
  }
  if (poolSize <= 36) {
    tips.push('Mix uppercase, lowercase, digits, or unexpected spaces/symbols—or use 4+ unrelated words.');
  }
  if (tips.length === 0 && warnings.length === 0) {
    tips.push('Strong length and variety. Ensure it is unique to a single account and stored in a reputable password manager.');
  }

  const entropyBits = Number(Math.max(0, effectiveBits).toFixed(1));
  let score: 0 | 1 | 2 | 3 | 4 = 0;
  if (entropyBits >= 80 && warnings.length === 0) score = 4;
  else if (entropyBits >= 60) score = 3;
  else if (entropyBits >= 40) score = 2;
  else if (entropyBits >= 24) score = 1;

  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrengthResult['label']> = {
    0: 'Very Weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very Strong',
  };

  return {
    score,
    label: labels[score],
    length,
    entropyBits,
    poolSize,
    warnings,
    tips,
  };
}

// 82. JWT Decoder (Inspection ONLY — does NOT verify signatures)
function decodeBase64UrlJson(segment: string): unknown {
  const norm = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = (4 - (norm.length % 4)) % 4;
  const padded = norm + '='.repeat(pad);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return JSON.parse(text);
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signaturePresent: boolean;
  algorithm: string;
  timeClaims: Array<{ claim: string; timestamp: number; iso: string; status?: string }>;
}

export function decodeJwtToken(token: string): { ok: true; data: DecodedJwt } | { ok: false; error: string } {
  const cleaned = token.trim().replace(/^Bearer\s+/i, '');
  const parts = cleaned.split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'A standard JWT must contain 3 dot-separated segments (header.payload.signature).' };
  }
  try {
    const header = decodeBase64UrlJson(parts[0]) as Record<string, unknown>;
    const payload = decodeBase64UrlJson(parts[1]) as Record<string, unknown>;
    const nowSec = Math.floor(Date.now() / 1000);
    const timeClaims: DecodedJwt['timeClaims'] = [];
    for (const claim of ['iat', 'nbf', 'exp']) {
      const val = payload?.[claim];
      if (typeof val === 'number' && Number.isFinite(val)) {
        const iso = new Date(val * 1000).toISOString();
        let status: string | undefined;
        if (claim === 'exp') status = val < nowSec ? 'Expired (based on your device clock)' : 'Not expired (based on your device clock)';
        timeClaims.push({ claim, timestamp: val, iso, status });
      }
    }
    return {
      ok: true,
      data: {
        header,
        payload,
        signaturePresent: parts[2].trim().length > 0,
        algorithm: typeof header?.alg === 'string' ? header.alg : 'unspecified',
        timeClaims,
      },
    };
  } catch {
    return { ok: false, error: 'Could not decode JWT header/payload as valid Base64URL JSON.' };
  }
}

// 83. Web Crypto AES-256-GCM + PBKDF2 Authenticated Text Encryption
const PBKDF2_ITERATIONS = 310_000;

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64.trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptTextAesGcm(plaintext: string, passphrase: string): Promise<string> {
  if (!plaintext) throw new Error('Enter plaintext to encrypt.');
  if (!passphrase) throw new Error('Enter a passphrase.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    new TextEncoder().encode(plaintext)
  );
  const payload = {
    v: 1,
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iter: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
  return JSON.stringify(payload);
}

export async function decryptTextAesGcm(envelopeJson: string, passphrase: string): Promise<string> {
  if (!envelopeJson.trim()) throw new Error('Paste the encrypted JSON payload to decrypt.');
  if (!passphrase) throw new Error('Enter the decryption passphrase.');
  let parsed: { v?: number; salt?: string; iv?: string; ct?: string };
  try {
    parsed = JSON.parse(envelopeJson);
  } catch {
    throw new Error('Encrypted payload is not valid JSON.');
  }
  if (!parsed.salt || !parsed.iv || !parsed.ct) {
    throw new Error('Encrypted payload is missing required salt, iv, or ciphertext fields.');
  }
  const salt = base64ToBytes(parsed.salt);
  const iv = base64ToBytes(parsed.iv);
  const ct = base64ToBytes(parsed.ct);
  const key = await deriveAesKey(passphrase, salt);
  try {
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ct as BufferSource
    );
    return new TextDecoder('utf-8', { fatal: true }).decode(plainBuf);
  } catch {
    throw new Error('Decryption failed: wrong passphrase or tampered ciphertext.');
  }
}

// 86. Random String Generator
export type StringCharset = 'alphanumeric' | 'hex' | 'base64url' | 'lowercase' | 'digits' | 'custom';

export function generateRandomStrings(options: {
  length: number;
  count: number;
  charset: StringCharset;
  customChars?: string;
}): { ok: true; values: string[]; entropyBits: number } | { ok: false; error: string } {
  const { length, count, charset, customChars = '' } = options;
  if (!Number.isInteger(length) || length < 1 || length > 256) {
    return { ok: false, error: 'String length must be between 1 and 256 characters.' };
  }
  if (!Number.isInteger(count) || count < 1 || count > 200) {
    return { ok: false, error: 'Count must be between 1 and 200 strings.' };
  }
  const presets: Record<Exclude<StringCharset, 'custom'>, string> = {
    alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    hex: '0123456789abcdef',
    base64url: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    digits: '0123456789',
  };
  const alphabet =
    charset === 'custom'
      ? Array.from(new Set(Array.from(customChars))).join('')
      : presets[charset];

  if (alphabet.length < 2) {
    return { ok: false, error: 'Character set must contain at least 2 distinct characters.' };
  }
  const values: string[] = [];
  for (let c = 0; c < count; c++) {
    let s = '';
    for (let i = 0; i < length; i++) {
      s += alphabet[cryptoRandomInt(0, alphabet.length - 1)];
    }
    values.push(s);
  }
  return {
    ok: true,
    values,
    entropyBits: Number((length * Math.log2(alphabet.length)).toFixed(1)),
  };
}

// 88. XML Formatter & Validator (Safe, XXE-free via fast-xml-parser)
export function validateAndFormatXml(
  input: string,
  options: { minify?: boolean; indent?: string } = {}
): { ok: true; output: string } | { ok: false; error: string } {
  const { minify = false, indent = '  ' } = options;
  if (!input.trim()) return { ok: false, error: 'Paste XML content to validate and format.' };

  const validation = XMLValidator.validate(input, { allowBooleanAttributes: true });
  if (validation !== true) {
    const err = validation.err;
    return { ok: false, error: `XML Error (Line ${err.line}, Col ${err.col}): ${err.msg}` };
  }

  const parser = new XMLParser({
    ignoreAttributes: false,
    preserveOrder: true,
    processEntities: false,
    commentPropName: '#comment',
    cdataPropName: '#cdata',
    trimValues: false,
  });
  const parsed = parser.parse(input);
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    preserveOrder: true,
    format: !minify,
    indentBy: indent,
    processEntities: false,
    commentPropName: '#comment',
    cdataPropName: '#cdata',
    suppressEmptyNode: false,
  });
  const built = builder.build(parsed);
  return { ok: true, output: String(built).trim() };
}

// 89 & 90. YAML <-> JSON
export function yamlToJson(
  input: string,
  indent = 2
): { ok: true; json: string } | { ok: false; error: string } {
  if (!input.trim()) return { ok: false, error: 'Paste YAML input to convert to JSON.' };
  try {
    const doc = yamlLoad(input);
    return { ok: true, json: JSON.stringify(doc ?? null, null, indent) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid YAML syntax.' };
  }
}

export function jsonToYaml(
  input: string,
  indent = 2
): { ok: true; yaml: string } | { ok: false; error: string } {
  if (!input.trim()) return { ok: false, error: 'Paste valid JSON to convert to YAML.' };
  try {
    const parsed = JSON.parse(input);
    return { ok: true, yaml: yamlDump(parsed, { indent, noRefs: true, lineWidth: 120 }) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
  }
}
