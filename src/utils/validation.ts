export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseFiniteNumber(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  const cleaned = raw.trim().replace(/,/g, '');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function formatNumber(n: number, maxDecimals = 6): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.abs(n) < 1e-12 ? 0 : n;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxDecimals,
  }).format(rounded);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let val = bytes / 1024;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2)} ${units[idx]}`;
}

export function isValidIsoDate(dateStr: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function parseIsoDateUtc(dateStr: string): Date | null {
  if (!isValidIsoDate(dateStr)) return null;
  const [y, m, d] = dateStr.trim().split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Parses 1-indexed page ranges like "1-3, 5, 8-10" against totalPages.
 */
export function parsePageRanges(
  spec: string,
  totalPages: number
): { ok: true; pages: number[] } | { ok: false; error: string } {
  const cleaned = spec.trim();
  if (!cleaned) {
    return { ok: false, error: 'Enter at least one page number or range (for example: 1-3, 5).' };
  }
  if (totalPages < 1) {
    return { ok: false, error: 'Document has no pages.' };
  }
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    return { ok: false, error: 'Enter a valid page selection.' };
  }
  const result: number[] = [];
  for (const part of parts) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          ok: false,
          error: `Page range "${part}" is outside the document range (1-${totalPages}).`,
        };
      }
      if (start <= end) {
        for (let p = start; p <= end; p++) result.push(p);
      } else {
        for (let p = start; p >= end; p--) result.push(p);
      }
      continue;
    }
    const singleMatch = /^(\d+)$/.exec(part);
    if (singleMatch) {
      const p = Number(singleMatch[1]);
      if (p < 1 || p > totalPages) {
        return {
          ok: false,
          error: `Page ${p} is outside the document range (1-${totalPages}).`,
        };
      }
      result.push(p);
      continue;
    }
    return {
      ok: false,
      error: `Invalid page syntax "${part}". Use numbers and hyphens such as "1-3, 5".`,
    };
  }
  return { ok: true, pages: result };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeFilename(name: string, fallback = 'digitoolbay-output'): string {
  const cleaned = name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}
