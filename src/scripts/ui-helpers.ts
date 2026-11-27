import { formatBytes } from '../utils/validation';

export function trackToolEvent(
  eventName: 'tool_start' | 'tool_complete' | 'tool_download' | 'tool_copy' | 'tool_error',
  slug: string,
  extra?: { action?: string; format?: string }
): void {
  const w = window as unknown as { dtbTrack?: (e: string, d: Record<string, unknown>) => void };
  w.dtbTrack?.(eventName, {
    tool_slug: slug,
    ...(extra?.action ? { action: extra.action } : {}),
    ...(extra?.format ? { format: extra.format } : {}),
  });
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  textContent?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent !== undefined) node.textContent = textContent;
  return node;
}

export function createAlertBox(): {
  box: HTMLDivElement;
  showError: (msg: string) => void;
  showSuccess: (msg: string) => void;
  showInfo: (msg: string) => void;
  clear: () => void;
} {
  const box = el('div', 'hidden rounded-xl border px-4 py-3 text-sm font-medium');
  box.setAttribute('role', 'alert');
  box.setAttribute('aria-live', 'polite');

  return {
    box,
    showError(msg: string) {
      box.className = 'rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800';
      box.textContent = msg;
    },
    showSuccess(msg: string) {
      box.className = 'rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800';
      box.textContent = msg;
    },
    showInfo(msg: string) {
      box.className = 'rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800';
      box.textContent = msg;
    },
    clear() {
      box.className = 'hidden';
      box.textContent = '';
    },
  };
}

export function createField(
  id: string,
  label: string,
  control: HTMLElement,
  hint?: string
): HTMLDivElement {
  const wrap = el('div', 'min-w-0 space-y-1.5');
  const lbl = el('label', 'block text-sm font-semibold text-slate-800', label);
  lbl.setAttribute('for', id);
  control.id = id;
  wrap.append(lbl, control);
  if (hint) {
    wrap.append(el('p', 'text-xs text-slate-500', hint));
  }
  return wrap;
}

export function createInput(
  type = 'text',
  defaultValue = '',
  placeholder = '',
  attrs: Record<string, string> = {}
): HTMLInputElement {
  const inp = el('input', 'dtb-input');
  inp.type = type;
  inp.value = defaultValue;
  if (placeholder) inp.placeholder = placeholder;
  for (const [k, v] of Object.entries(attrs)) inp.setAttribute(k, v);
  return inp;
}

export function createTextarea(
  rows = 7,
  placeholder = '',
  mono = false
): HTMLTextAreaElement {
  const ta = el('textarea', `dtb-textarea ${mono ? 'dtb-mono text-sm' : ''}`);
  ta.rows = rows;
  ta.placeholder = placeholder;
  return ta;
}

export function createSelect(options: Array<{ value: string; label: string }>, selected?: string): HTMLSelectElement {
  const sel = el('select', 'dtb-select');
  for (const opt of options) {
    const o = el('option', '', opt.label);
    o.value = opt.value;
    if (selected !== undefined && opt.value === selected) o.selected = true;
    sel.append(o);
  }
  return sel;
}

export function createCheckbox(label: string, checked = false): { wrap: HTMLLabelElement; input: HTMLInputElement } {
  const wrap = el('label', 'inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm text-slate-700 select-none');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.className = 'h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500';
  wrap.append(input, el('span', '', label));
  return { wrap, input };
}

export function createButton(
  label: string,
  variant: 'primary' | 'secondary' | 'danger' = 'primary',
  onClick?: () => void
): HTMLButtonElement {
  const btn = el('button', `dtb-btn dtb-btn-${variant}`, label);
  btn.type = 'button';
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}

export function createCopyButton(getText: () => string, slug: string, label = 'Copy Output'): HTMLButtonElement {
  const btn = createButton(label, 'secondary');
  btn.addEventListener('click', async () => {
    const val = getText();
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = val;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
    }
    trackToolEvent('tool_copy', slug);
    const prev = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.textContent = prev || label;
    }, 1500);
  });
  return btn;
}

export function triggerBlobDownload(blob: Blob, filename: string, slug?: string, format?: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  if (slug) trackToolEvent('tool_download', slug, { format });
}

export function createStatGrid(items: Array<{ label: string; value: string }>): HTMLDivElement {
  const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4');
  for (const item of items) {
    const card = el('div', 'rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 min-w-0 transition-colors hover:border-sky-400/50');
    card.append(
      el('p', 'text-xs font-medium text-slate-500 truncate', item.label),
      el('p', 'mt-1 text-base sm:text-lg font-bold text-slate-900 dtb-tabular break-words', item.value)
    );
    grid.append(card);
  }
  return grid;
}

export function createRatioBar(segments: Array<{ label: string; value: number; colorClass: string }>): HTMLDivElement {
  const total = segments.reduce((s, seg) => s + Math.max(0, seg.value), 0);
  const wrap = el('div', 'rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2');
  const track = el('div', 'flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dtb-preserve-colors');
  const legend = el('div', 'flex flex-wrap gap-4 text-xs');
  for (const seg of segments) {
    const pct = total > 0 ? Math.max(0, (seg.value / total) * 100) : 0;
    const bar = el('div', `${seg.colorClass} h-full transition-all duration-300 dtb-preserve-colors`);
    bar.style.width = `${pct.toFixed(2)}%`;
    track.append(bar);
    const dotRow = el('span', 'inline-flex items-center gap-1.5 text-slate-700');
    const dot = el('span', `h-2.5 w-2.5 rounded-full ${seg.colorClass} dtb-preserve-colors`);
    dotRow.append(dot, el('span', '', `${seg.label} (${pct.toFixed(1)}%)`));
    legend.append(dotRow);
  }
  wrap.append(track, legend);
  return wrap;
}

export function createDropzone(options: {
  accept: string;
  multiple?: boolean;
  label: string;
  hint: string;
  maxSizeBytes?: number;
  onFiles: (files: File[]) => void;
  onError: (msg: string) => void;
}): { root: HTMLDivElement; input: HTMLInputElement; resetFile: () => void } {
  const maxBytes = options.maxSizeBytes ?? 50 * 1024 * 1024;
  const root = el('div', 'dtb-dropzone p-6 text-center cursor-pointer');
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = options.accept;
  input.multiple = Boolean(options.multiple);
  input.className = 'sr-only';
  input.id = 'dtb-file-input-' + Math.random().toString(36).slice(2, 7);

  const title = el('p', 'text-sm font-semibold text-slate-800', options.label);
  const sub = el('p', 'mt-1 text-xs text-slate-500', options.hint);
  const pickBtn = el('span', 'mt-3 inline-flex dtb-btn dtb-btn-secondary text-xs', options.multiple ? 'Choose Files' : 'Choose File');

  const lbl = document.createElement('label');
  lbl.setAttribute('for', input.id);
  lbl.className = 'block cursor-pointer';
  lbl.append(title, sub, pickBtn);
  root.append(input, lbl);

  const handleList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    for (const f of files) {
      if (f.size === 0) {
        options.onError(`File "${f.name}" is empty (0 bytes).`);
        return;
      }
      if (f.size > maxBytes) {
        options.onError(`File "${f.name}" (${formatBytes(f.size)}) exceeds the ${formatBytes(maxBytes)} browser safety limit.`);
        return;
      }
    }
    options.onFiles(files);
  };

  input.addEventListener('change', () => handleList(input.files));
  root.addEventListener('dragover', (e) => {
    e.preventDefault();
    root.classList.add('is-dragover');
  });
  root.addEventListener('dragleave', () => root.classList.remove('is-dragover'));
  root.addEventListener('drop', (e) => {
    e.preventDefault();
    root.classList.remove('is-dragover');
    handleList(e.dataTransfer?.files || null);
  });

  return {
    root,
    input,
    resetFile() {
      input.value = '';
    },
  };
}
