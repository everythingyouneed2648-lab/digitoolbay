import { parsePageRanges } from '../validation';

export const PDF_PAGE_PRESETS: Record<'a4' | 'letter', { width: number; height: number; label: string }> = {
  a4: { width: 595.28, height: 841.89, label: 'A4 (210 × 297 mm)' },
  letter: { width: 612, height: 792, label: 'US Letter (8.5 × 11 in)' },
};

/**
 * Parses semicolon-separated PDF split group specs like "1-3; 4-6; 7".
 */
export function parseSplitGroups(
  spec: string,
  totalPages: number
): { ok: true; groups: number[][] } | { ok: false; error: string } {
  const parts = spec
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return { ok: false, error: 'Enter page groups separated by semicolons (for example: 1-2; 3-5).' };
  }
  const groups: number[][] = [];
  for (const part of parts) {
    const parsed = parsePageRanges(part, totalPages);
    if (!parsed.ok) return parsed;
    groups.push(parsed.pages);
  }
  return { ok: true, groups };
}

export function buildChunkGroups(totalPages: number, chunkSize: number): number[][] {
  const size = Math.max(1, Math.min(totalPages, Math.floor(chunkSize)));
  const groups: number[][] = [];
  for (let start = 1; start <= totalPages; start += size) {
    const chunk: number[] = [];
    for (let p = start; p < start + size && p <= totalPages; p++) {
      chunk.push(p);
    }
    groups.push(chunk);
  }
  return groups;
}
