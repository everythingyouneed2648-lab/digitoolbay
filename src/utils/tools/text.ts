import { diffLines, diffWordsWithSpace } from 'diff';

// 11 & 12. Word & Character Statistics
export interface TextStats {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  graphemes: number;
  utf8Bytes: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
}

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('en', { granularity: 'grapheme' })
    : null;

export function countGraphemes(text: string): number {
  if (!text) return 0;
  if (segmenter) {
    let count = 0;
    for (const _ of segmenter.segment(text)) count++;
    return count;
  }
  return Array.from(text).length;
}

export function analyzeText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const charactersWithSpaces = text.length;
  const charactersWithoutSpaces = text.replace(/\s/g, '').length;
  const graphemes = countGraphemes(text);
  const utf8Bytes = new TextEncoder().encode(text).length;
  const sentences = trimmed
    ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length || (words > 0 ? 1 : 0)
    : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n+/).filter((p) => p.trim().length > 0).length : 0;
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    graphemes,
    utf8Bytes,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes: words > 0 ? Math.max(0.1, Number((words / 200).toFixed(1))) : 0,
    speakingTimeMinutes: words > 0 ? Math.max(0.1, Number((words / 130).toFixed(1))) : 0,
  };
}

// 13. Case Converter
export type CaseMode =
  | 'upper'
  | 'lower'
  | 'sentence'
  | 'title'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab'
  | 'alternating'
  | 'inverse';

const MINOR_TITLE_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet',
]);

function splitIdentifierWords(line: string): string[] {
  return line
    .replace(/([a-z\p{Ll}])([A-Z\p{Lu}])/gu, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertTextCase(text: string, mode: CaseMode): string {
  if (!text) return '';
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'sentence':
      return text
        .toLowerCase()
        .replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, prefix, ch) => prefix + ch.toUpperCase());
    case 'title': {
      const words = text.split(/(\s+)/);
      let wordIdx = 0;
      const nonSpaceTotal = words.filter((w) => !/^\s+$/.test(w) && w.length > 0).length;
      return words
        .map((part) => {
          if (!part || /^\s+$/.test(part)) return part;
          const lower = part.toLowerCase();
          const isEdge = wordIdx === 0 || wordIdx === nonSpaceTotal - 1;
          wordIdx++;
          if (!isEdge && MINOR_TITLE_WORDS.has(lower)) return lower;
          return lower.replace(/^([^\p{L}]*)(\p{L})/u, (_, pre, ch) => pre + ch.toUpperCase());
        })
        .join('');
    }
    case 'camel':
      return text
        .split(/\r?\n/)
        .map((line) => {
          const words = splitIdentifierWords(line);
          return words
            .map((w, i) => {
              const l = w.toLowerCase();
              return i === 0 ? l : l.charAt(0).toUpperCase() + l.slice(1);
            })
            .join('');
        })
        .join('\n');
    case 'pascal':
      return text
        .split(/\r?\n/)
        .map((line) =>
          splitIdentifierWords(line)
            .map((w) => {
              const l = w.toLowerCase();
              return l.charAt(0).toUpperCase() + l.slice(1);
            })
            .join('')
        )
        .join('\n');
    case 'snake':
      return text
        .split(/\r?\n/)
        .map((line) => splitIdentifierWords(line).map((w) => w.toLowerCase()).join('_'))
        .join('\n');
    case 'kebab':
      return text
        .split(/\r?\n/)
        .map((line) => splitIdentifierWords(line).map((w) => w.toLowerCase()).join('-'))
        .join('\n');
    case 'alternating': {
      let toggle = false;
      return Array.from(text)
        .map((ch) => {
          if (/\p{L}/u.test(ch)) {
            const out = toggle ? ch.toUpperCase() : ch.toLowerCase();
            toggle = !toggle;
            return out;
          }
          return ch;
        })
        .join('');
    }
    case 'inverse':
      return Array.from(text)
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
  }
}

// 14. Remove Duplicate Lines
export function removeDuplicateLines(
  text: string,
  options: { caseSensitive?: boolean; trimWhitespace?: boolean; sortResult?: boolean; removeEmpty?: boolean } = {}
): { output: string; originalCount: number; uniqueCount: number; removedCount: number } {
  const { caseSensitive = true, trimWhitespace = true, sortResult = false, removeEmpty = false } = options;
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const raw of lines) {
    const val = trimWhitespace ? raw.trim() : raw;
    if (removeEmpty && val === '') continue;
    const key = caseSensitive ? val : val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      kept.push(val);
    }
  }

  if (sortResult) {
    kept.sort((a, b) => a.localeCompare(b));
  }

  return {
    output: kept.join('\n'),
    originalCount: lines.length,
    uniqueCount: kept.length,
    removedCount: lines.length - kept.length,
  };
}

// 15. Text Diff Checker
export interface DiffSegment {
  value: string;
  added: boolean;
  removed: boolean;
}

export function computeTextDiff(
  original: string,
  modified: string,
  options: { mode?: 'lines' | 'words'; ignoreCase?: boolean; ignoreWhitespace?: boolean } = {}
): { segments: DiffSegment[]; addedCount: number; removedCount: number } {
  const { mode = 'lines', ignoreCase = false, ignoreWhitespace = false } = options;
  const normA = original.replace(/\r\n/g, '\n');
  const normB = modified.replace(/\r\n/g, '\n');

  const rawParts =
    mode === 'words'
      ? diffWordsWithSpace(normA, normB, { ignoreCase })
      : diffLines(normA, normB, { ignoreWhitespace });

  let addedCount = 0;
  let removedCount = 0;
  const segments = rawParts.map((part) => {
    const count = part.count || 1;
    if (part.added) addedCount += count;
    if (part.removed) removedCount += count;
    return {
      value: part.value,
      added: Boolean(part.added),
      removed: Boolean(part.removed),
    };
  });

  return { segments, addedCount, removedCount };
}

// 16. Whitespace Cleaner
export function cleanWhitespace(
  text: string,
  options: {
    collapseSpaces?: boolean;
    trimLines?: boolean;
    removeBlankLines?: boolean;
    tabsToSpaces?: boolean;
    stripInvisible?: boolean;
  } = {}
): string {
  const {
    collapseSpaces = true,
    trimLines = true,
    removeBlankLines = true,
    tabsToSpaces = true,
    stripInvisible = true,
  } = options;

  let out = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (stripInvisible) {
    out = out.replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ');
  }
  if (tabsToSpaces) {
    out = out.replace(/\t+/g, ' ');
  }
  let lines = out.split('\n');
  if (collapseSpaces) {
    lines = lines.map((l) => l.replace(/ {2,}/g, ' '));
  }
  if (trimLines) {
    lines = lines.map((l) => l.trim());
  }
  if (removeBlankLines) {
    lines = lines.filter((l) => l.length > 0);
  }
  return lines.join('\n').trim();
}

// 17. Text to Slug Converter
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'is', 'it', 'of', 'on', 'or', 'that', 'the', 'to', 'with',
]);

export function textToSlug(
  input: string,
  options: { separator?: '-' | '_'; removeStopWords?: boolean; lowercase?: boolean } = {}
): string {
  const { separator = '-', removeStopWords = false, lowercase = true } = options;
  let normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (lowercase) normalized = normalized.toLowerCase();

  let tokens = normalized
    .replace(/[^a-zA-Z0-9\s_-]+/g, ' ')
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean);

  if (removeStopWords && tokens.length > 1) {
    const filtered = tokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()));
    if (filtered.length > 0) tokens = filtered;
  }

  return tokens.join(separator);
}

// 18. Lorem Ipsum Generator
const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor',
  'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis',
  'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat',
  'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla',
  'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui',
  'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'curabitur', 'pretium', 'tincidunt', 'lacus',
  'nulla', 'gravida', 'orci', 'a', 'odio', 'nullam', 'varius', 'turpis', 'commodo', 'pharetra',
];

const CLASSIC_SENTENCE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

export function generateLoremIpsum(
  unit: 'paragraphs' | 'sentences' | 'words',
  count: number,
  options: { startWithClassic?: boolean; asHtml?: boolean } = {}
): string {
  const { startWithClassic = true, asHtml = false } = options;
  const clamped = Math.max(1, Math.min(50, Math.round(count)));

  const buildSentence = (seed: number): string => {
    const len = 10 + (seed % 8);
    const words: string[] = [];
    for (let i = 0; i < len; i++) {
      words.push(LOREM_WORDS[(seed * 7 + i * 3) % LOREM_WORDS.length]);
    }
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return words.join(' ') + '.';
  };

  if (unit === 'words') {
    const words: string[] = [];
    const classicWords = CLASSIC_SENTENCE.replace(/[.,]/g, '').split(/\s+/);
    for (let i = 0; i < clamped; i++) {
      if (startWithClassic && i < classicWords.length) {
        words.push(classicWords[i]);
      } else {
        words.push(LOREM_WORDS[i % LOREM_WORDS.length]);
      }
    }
    return asHtml ? `<p>${words.join(' ')}</p>` : words.join(' ');
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < clamped; i++) {
      sentences.push(i === 0 && startWithClassic ? CLASSIC_SENTENCE : buildSentence(i + 1));
    }
    const text = sentences.join(' ');
    return asHtml ? `<p>${text}</p>` : text;
  }

  const paragraphs: string[] = [];
  for (let p = 0; p < clamped; p++) {
    const sCount = 3 + (p % 3);
    const sentences: string[] = [];
    for (let s = 0; s < sCount; s++) {
      if (p === 0 && s === 0 && startWithClassic) {
        sentences.push(CLASSIC_SENTENCE);
      } else {
        sentences.push(buildSentence(p * 10 + s + 2));
      }
    }
    const joined = sentences.join(' ');
    paragraphs.push(asHtml ? `<p>${joined}</p>` : joined);
  }
  return paragraphs.join('\n\n');
}

// 19. Sort Text Lines
export type SortMode = 'az' | 'za' | 'natural-asc' | 'natural-desc' | 'length-asc' | 'length-desc' | 'shuffle';

export function sortTextLines(
  text: string,
  mode: SortMode,
  options: { caseSensitive?: boolean; ignoreEmpty?: boolean } = {}
): string {
  const { caseSensitive = false, ignoreEmpty = false } = options;
  let lines = text.replace(/\r\n/g, '\n').split('\n');
  if (ignoreEmpty) lines = lines.filter((l) => l.trim().length > 0);

  if (mode === 'shuffle') {
    const arr = [...lines];
    const rand = new Uint32Array(1);
    for (let i = arr.length - 1; i > 0; i--) {
      crypto.getRandomValues(rand);
      const j = rand[0] % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('\n');
  }

  const naturalCollator = new Intl.Collator('en', {
    numeric: true,
    sensitivity: caseSensitive ? 'variant' : 'base',
  });
  const alphaCollator = new Intl.Collator('en', {
    numeric: false,
    sensitivity: caseSensitive ? 'variant' : 'base',
  });

  const sorted = [...lines].sort((a, b) => {
    if (mode === 'az') return alphaCollator.compare(a, b);
    if (mode === 'za') return alphaCollator.compare(b, a);
    if (mode === 'natural-asc') return naturalCollator.compare(a, b);
    if (mode === 'natural-desc') return naturalCollator.compare(b, a);
    if (mode === 'length-asc') return a.length - b.length || alphaCollator.compare(a, b);
    return b.length - a.length || alphaCollator.compare(a, b);
  });

  return sorted.join('\n');
}

// 20. Reverse Text Generator
export function reverseText(text: string, mode: 'characters' | 'words' | 'lines'): string {
  if (!text) return '';
  if (mode === 'lines') {
    return text.replace(/\r\n/g, '\n').split('\n').reverse().join('\n');
  }
  if (mode === 'words') {
    return text
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim().split(/\s+/).reverse().join(' '))
      .join('\n');
  }
  if (segmenter) {
    return Array.from(segmenter.segment(text), (s) => s.segment).reverse().join('');
  }
  return Array.from(text).reverse().join('');
}
