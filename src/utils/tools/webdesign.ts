// 80. Color Conversion (HEX <-> RGB <-> HSL)
export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseHexColor(input: string): RgbaColor | null {
  let hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('') + 'ff';
  } else if (/^[0-9a-fA-F]{4}$/.test(hex)) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  } else if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    hex += 'ff';
  } else if (!/^[0-9a-fA-F]{8}$/.test(hex)) {
    return null;
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: Number((parseInt(hex.slice(6, 8), 16) / 255).toFixed(3)),
  };
}

export function rgbaToHex(c: RgbaColor, includeAlpha = false): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  const base = `#${h(c.r)}${h(c.g)}${h(c.b)}`;
  if (!includeAlpha && c.a >= 0.999) return base;
  return base + h(c.a * 255);
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

// 71. Color Palette Generator
export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split' | 'tetradic' | 'monochromatic';

export function generateColorPalette(baseHex: string, harmony: HarmonyType): string[] | null {
  const rgb = parseHexColor(baseHex);
  if (!rgb) return null;
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const toHex = (hh: number, ss: number, ll: number) => rgbaToHex({ ...hslToRgb(hh, ss, ll), a: 1 });

  switch (harmony) {
    case 'complementary':
      return [toHex(h, s, Math.min(92, l + 22)), toHex(h, s, l), toHex(h, s, Math.max(12, l - 22)), toHex(h + 180, s, l), toHex(h + 180, s, Math.max(15, l - 18))];
    case 'analogous':
      return [toHex(h - 30, s, l), toHex(h - 15, s, l), toHex(h, s, l), toHex(h + 15, s, l), toHex(h + 30, s, l)];
    case 'triadic':
      return [toHex(h, s, l), toHex(h + 120, s, l), toHex(h + 240, s, l), toHex(h, Math.max(20, s - 20), Math.min(88, l + 25)), toHex(h + 120, s, Math.max(18, l - 18))];
    case 'split':
      return [toHex(h, s, l), toHex(h + 150, s, l), toHex(h + 210, s, l), toHex(h, s, Math.min(90, l + 24)), toHex(h + 150, s, Math.max(16, l - 18))];
    case 'tetradic':
      return [toHex(h, s, l), toHex(h + 90, s, l), toHex(h + 180, s, l), toHex(h + 270, s, l), toHex(h, Math.max(15, s - 25), Math.min(92, l + 28))];
    case 'monochromatic':
      return [90, 74, 58, 42, 26].map((lum) => toHex(h, s, lum));
  }
}

export function generateColorShades(baseHex: string): Array<{ step: number; hex: string }> | null {
  const rgb = parseHexColor(baseHex);
  if (!rgb) return null;
  const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const steps: Array<[number, number]> = [
    [50, 96],
    [100, 91],
    [200, 82],
    [300, 70],
    [400, 58],
    [500, 48],
    [600, 39],
    [700, 31],
    [800, 23],
    [900, 15],
  ];
  return steps.map(([step, l]) => ({ step, hex: rgbaToHex({ ...hslToRgb(h, s, l), a: 1 }) }));
}

// 72. WCAG Color Contrast Checker
function linearChannel(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

export function compositeOverWhite(fg: RgbaColor, bg: RgbaColor): { fgRgb: RgbaColor; bgRgb: RgbaColor } {
  const bgA = bg.a;
  const bgRgb: RgbaColor = {
    r: bg.r * bgA + 255 * (1 - bgA),
    g: bg.g * bgA + 255 * (1 - bgA),
    b: bg.b * bgA + 255 * (1 - bgA),
    a: 1,
  };
  const fgA = fg.a;
  const fgRgb: RgbaColor = {
    r: fg.r * fgA + bgRgb.r * (1 - fgA),
    g: fg.g * fgA + bgRgb.g * (1 - fgA),
    b: fg.b * fgA + bgRgb.b * (1 - fgA),
    a: 1,
  };
  return { fgRgb, bgRgb };
}

export function calculateContrastRatio(fgHex: string, bgHex: string):
  | {
      ok: true;
      ratio: number;
      aaNormal: boolean;
      aaLarge: boolean;
      aaaNormal: boolean;
      aaaLarge: boolean;
      uiComponent: boolean;
    }
  | { ok: false; error: string } {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) return { ok: false, error: 'Enter valid 3-, 6-, or 8-digit HEX colors.' };
  const comp = compositeOverWhite(fg, bg);
  const l1 = relativeLuminance(comp.fgRgb.r, comp.fgRgb.g, comp.fgRgb.b);
  const l2 = relativeLuminance(comp.bgRgb.r, comp.bgRgb.g, comp.bgRgb.b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  const ratio = Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
  return {
    ok: true,
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
    uiComponent: ratio >= 3.0,
  };
}

export function suggestAccessibleForeground(fgHex: string, bgHex: string, targetRatio = 4.5): string | null {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) return null;
  const { h, s } = rgbToHsl(fg.r, fg.g, fg.b);
  let bestHex: string | null = null;
  let bestDist = Infinity;
  const origL = rgbToHsl(fg.r, fg.g, fg.b).l;
  for (let l = 0; l <= 100; l += 2) {
    const candidate = rgbaToHex({ ...hslToRgb(h, s, l), a: 1 });
    const res = calculateContrastRatio(candidate, bgHex);
    if (res.ok && res.ratio >= targetRatio) {
      const dist = Math.abs(l - origL);
      if (dist < bestDist) {
        bestDist = dist;
        bestHex = candidate;
      }
    }
  }
  return bestHex;
}

// 75 & 76. Tokenizer-safe CSS Minifier & Formatter
export function minifyCss(input: string): string {
  let out = '';
  let i = 0;
  let inQuote: string | null = null;
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    if (inQuote) {
      out += ch;
      if (ch === '\\' && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      out += ch;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = input.indexOf('*/', i + 2);
      i = end === -1 ? input.length : end + 2;
      continue;
    }
    if (/\s/.test(ch)) {
      const prev = out[out.length - 1] || '';
      let j = i + 1;
      while (j < input.length && /\s/.test(input[j])) j++;
      const upcoming = input[j] || '';
      const noSpaceChars = '{};:,>';
      if (
        prev &&
        upcoming &&
        !noSpaceChars.includes(prev) &&
        !noSpaceChars.includes(upcoming) &&
        prev !== '(' &&
        upcoming !== ')'
      ) {
        out += ' ';
      } else if ((prev === '+' || prev === '-') && upcoming) {
        // Keep space around operators inside calc() safely
        out += ' ';
      }
      i = j;
      continue;
    }
    if (ch === '}' && out.endsWith(';')) {
      out = out.slice(0, -1);
    }
    out += ch;
    i++;
  }
  return out.trim();
}

export function formatCss(input: string, indentSize = 2): string {
  const pad = (depth: number) => ' '.repeat(Math.max(0, depth) * indentSize);
  let out = '';
  let i = 0;
  let depth = 0;
  let inQuote: string | null = null;
  let lineStart = true;

  const pushText = (txt: string) => {
    if (lineStart && txt.trim()) {
      out += pad(depth);
      lineStart = false;
    }
    out += txt;
  };

  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    if (inQuote) {
      pushText(ch);
      if (ch === '\\' && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      pushText(ch);
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = input.indexOf('*/', i + 2);
      const comment = end === -1 ? input.slice(i) : input.slice(i, end + 2);
      if (!lineStart) out += '\n';
      out += pad(depth) + comment + '\n';
      lineStart = true;
      i = end === -1 ? input.length : end + 2;
      continue;
    }
    if (ch === '{') {
      out = out.replace(/[ \t]+$/, '');
      if (lineStart) out += pad(depth);
      out += ' {\n';
      depth++;
      lineStart = true;
      i++;
      continue;
    }
    if (ch === '}') {
      depth = Math.max(0, depth - 1);
      out = out.replace(/[ \t]+$/, '');
      if (!lineStart) out += '\n';
      out += pad(depth) + '}\n';
      if (depth === 0) out += '\n';
      lineStart = true;
      i++;
      continue;
    }
    if (ch === ':') {
      pushText(':');
      // Add space after ':' only inside property declarations (next ';' or '}' appears before '{')
      const rest = input.slice(i + 1);
      const nextBrace = rest.indexOf('{');
      const nextSemi = rest.indexOf(';');
      const nextClose = rest.indexOf('}');
      const propEnd = nextSemi !== -1 && (nextClose === -1 || nextSemi < nextClose) ? nextSemi : nextClose;
      if (depth > 0 && propEnd !== -1 && (nextBrace === -1 || propEnd < nextBrace)) {
        out += ' ';
        while (input[i + 1] === ' ' || input[i + 1] === '\t') i++;
      }
      i++;
      continue;
    }
    if (ch === ';') {
      out = out.replace(/[ \t]+$/, '') + ';\n';
      lineStart = true;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      if (!lineStart && !out.endsWith(' ') && !out.endsWith('\n')) {
        out += ' ';
      }
      i++;
      continue;
    }
    pushText(ch);
    i++;
  }
  return out.trim();
}

// 77 & 78. Pure String HTML Minifier & Formatter (Never uses innerHTML / DOM execution)
const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
const RAW_WHITESPACE_TAGS = new Set(['pre', 'code', 'textarea', 'script', 'style']);

export function minifyHtml(input: string, stripComments = true): string {
  const tokens = input.match(/(<!--[\s\S]*?-->|<[^>]+>|[^<]+)/g) || [];
  let rawTagDepth = 0;
  let out = '';

  for (const tok of tokens) {
    if (tok.startsWith('<!--')) {
      if (!stripComments || tok.startsWith('<!--[')) out += tok;
      continue;
    }
    if (tok.startsWith('<')) {
      const m = /^<\/?\s*([a-zA-Z0-9:-]+)/.exec(tok);
      const tag = m ? m[1].toLowerCase() : '';
      const isClose = tok.startsWith('</');
      if (RAW_WHITESPACE_TAGS.has(tag)) {
        if (isClose) rawTagDepth = Math.max(0, rawTagDepth - 1);
        else if (!tok.endsWith('/>')) rawTagDepth++;
      }
      out += tok.replace(/\s+/g, ' ').replace(/\s+>/g, '>');
      continue;
    }
    if (rawTagDepth > 0) {
      out += tok;
    } else {
      const collapsed = tok.replace(/\s+/g, ' ');
      if (collapsed === ' ' && (out.endsWith('>') || out === '')) {
        continue;
      }
      out += collapsed;
    }
  }
  return out.trim();
}

export function formatHtml(input: string, indentSize = 2): string {
  const tokens = input.match(/(<!--[\s\S]*?-->|<[^>]+>|[^<]+)/g) || [];
  let depth = 0;
  let rawTagDepth = 0;
  const lines: string[] = [];
  const pad = (d: number) => ' '.repeat(Math.max(0, d) * indentSize);

  for (const tok of tokens) {
    if (tok.startsWith('<!--')) {
      lines.push(pad(depth) + tok.trim());
      continue;
    }
    if (tok.startsWith('<')) {
      const isClose = tok.startsWith('</');
      const isDecl = tok.startsWith('<!') || tok.startsWith('<?');
      const isSelfClose = tok.endsWith('/>');
      const m = /^<\/?\s*([a-zA-Z0-9:-]+)/.exec(tok);
      const tag = m ? m[1].toLowerCase() : '';

      if (isClose) {
        if (RAW_WHITESPACE_TAGS.has(tag)) rawTagDepth = Math.max(0, rawTagDepth - 1);
        depth = Math.max(0, depth - 1);
      }

      if (rawTagDepth > 0 && !(isClose && RAW_WHITESPACE_TAGS.has(tag))) {
        lines.push(tok);
      } else {
        lines.push(pad(depth) + tok.trim());
      }

      if (!isClose && !isDecl && !isSelfClose && !VOID_HTML_TAGS.has(tag)) {
        if (RAW_WHITESPACE_TAGS.has(tag)) rawTagDepth++;
        depth++;
      }
      continue;
    }
    if (rawTagDepth > 0) {
      lines.push(tok);
    } else {
      const clean = tok.replace(/\s+/g, ' ').trim();
      if (clean) lines.push(pad(depth) + clean);
    }
  }
  return lines.join('\n').trim();
}
