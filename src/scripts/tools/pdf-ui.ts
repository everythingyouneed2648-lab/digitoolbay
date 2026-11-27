import { buildChunkGroups, PDF_PAGE_PRESETS, parseSplitGroups } from '../../utils/tools/pdf';
import { formatBytes, parsePageRanges, sanitizeFilename } from '../../utils/validation';
import { buildZipArchive } from '../../utils/zip';
import {
  createAlertBox,
  createButton,
  createDropzone,
  createField,
  createInput,
  createSelect,
  createStatGrid,
  el,
  trackToolEvent,
  triggerBlobDownload,
} from '../ui-helpers';

async function loadPdfLib() {
  return import('pdf-lib');
}

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.mjs';
  return pdfjs;
}

function validatePdfSignature(bytes: Uint8Array, name: string): void {
  if (bytes.length < 5) {
    throw new Error(`"${name}" is too small to be a valid PDF file.`);
  }
  const head = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4]);
  if (!head.startsWith('%PDF-')) {
    throw new Error(`"${name}" does not start with a %PDF- header. Select a valid PDF document.`);
  }
}

function friendlyPdfError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/encrypted/i.test(msg)) {
    return 'This PDF is password-encrypted. Browser-side editing requires an unencrypted PDF.';
  }
  return msg || 'Failed to process PDF document.';
}

export function mountPdfTool(slug: string, root: HTMLElement): void {
  // Warm PDF runtime bundle asynchronously while user chooses files
  if (slug !== 'pdf-pages-to-png') void loadPdfLib();
  const alert = createAlertBox();
  const statusLine = el('p', 'hidden text-xs font-medium text-sky-500');
  const stageWrap = el('div', 'mt-5 space-y-4');
  let activeUrls: string[] = [];
  const clearUrls = () => {
    activeUrls.forEach((u) => URL.revokeObjectURL(u));
    activeUrls = [];
  };

  const setProgress = (msg: string | null) => {
    if (!msg) {
      statusLine.classList.add('hidden');
      statusLine.textContent = '';
    } else {
      statusLine.classList.remove('hidden');
      statusLine.textContent = msg;
    }
  };

  if (slug === 'merge-pdf') {
    const queue: Array<{ file: File; bytes: Uint8Array; pageCount: number }> = [];
    const listWrap = el('div', 'space-y-2');
    const summaryBar = el('div', '');

    const renderQueue = () => {
      listWrap.innerHTML = '';
      summaryBar.innerHTML = '';
      if (queue.length > 0) {
        const totPages = queue.reduce((s, q) => s + q.pageCount, 0);
        const totBytes = queue.reduce((s, q) => s + q.file.size, 0);
        summaryBar.append(
          createStatGrid([
            { label: 'Queued PDFs', value: String(queue.length) },
            { label: 'Combined Pages', value: String(totPages) },
            { label: 'Total Input Size', value: formatBytes(totBytes) },
          ])
        );
      }
      queue.forEach((item, idx) => {
        const row = el('div', 'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm');
        const info = el('div', 'min-w-0');
        info.append(
          el('p', 'font-semibold text-slate-900 truncate', `${idx + 1}. ${item.file.name}`),
          el('p', 'text-xs text-slate-500', `${item.pageCount} pages · ${formatBytes(item.file.size)}`)
        );
        const btns = el('div', 'flex items-center gap-1.5');
        const up = createButton('↑', 'secondary', () => {
          if (idx === 0) return;
          [queue[idx - 1], queue[idx]] = [queue[idx], queue[idx - 1]];
          renderQueue();
        });
        up.disabled = idx === 0;
        const down = createButton('↓', 'secondary', () => {
          if (idx === queue.length - 1) return;
          [queue[idx + 1], queue[idx]] = [queue[idx], queue[idx + 1]];
          renderQueue();
        });
        down.disabled = idx === queue.length - 1;
        const del = createButton('Remove', 'danger', () => {
          queue.splice(idx, 1);
          renderQueue();
        });
        btns.append(up, down, del);
        row.append(info, btns);
        listWrap.append(row);
      });
    };

    const mergeNow = async () => {
      alert.clear();
      if (queue.length < 2) {
        return alert.showError('Add at least two PDF files to merge.');
      }
      setProgress('Merging PDF pages locally...');
      try {
        const { PDFDocument } = await loadPdfLib();
        const merged = await PDFDocument.create();
        for (const item of queue) {
          const doc = await PDFDocument.load(item.bytes);
          const copied = await merged.copyPages(doc, doc.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const outBytes = await merged.save();
        triggerBlobDownload(new Blob([outBytes as BlobPart], { type: 'application/pdf' }), 'merged-digitoolbay.pdf', slug, 'pdf');
        alert.showSuccess(`Merged ${queue.length} PDFs (${merged.getPageCount()} total pages).`);
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(friendlyPdfError(err));
      } finally {
        setProgress(null);
      }
    };

    const dz = createDropzone({
      accept: 'application/pdf,.pdf',
      multiple: true,
      label: 'Drop multiple PDF files here or click to add',
      hint: 'Up to 50 MB per file — merged locally via pdf-lib with zero daily caps',
      onFiles: async (files) => {
        alert.clear();
        setProgress('Reading PDF page counts...');
        try {
          const { PDFDocument } = await loadPdfLib();
          for (const f of files) {
            const bytes = new Uint8Array(await f.arrayBuffer());
            validatePdfSignature(bytes, f.name);
            const doc = await PDFDocument.load(bytes);
            queue.push({ file: f, bytes, pageCount: doc.getPageCount() });
          }
          renderQueue();
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      },
      onError: (m) => alert.showError(m),
    });

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Merge & Download PDF', 'primary', () => void mergeNow()),
      createButton('Clear All', 'secondary', () => {
        queue.length = 0;
        renderQueue();
        dz.resetFile();
        alert.clear();
      })
    );
    root.append(dz.root, statusLine, alert.box, el('div', 'mt-4', ''), summaryBar, el('div', 'mt-3', ''), listWrap, actions);
    return;
  }

  if (slug === 'images-to-pdf') {
    const images: Array<{ file: File; dataUrl: string }> = [];
    const listWrap = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-4');
    const sizeSel = createSelect([
      { value: 'a4', label: 'A4 Portrait/Landscape Auto-Fit' },
      { value: 'letter', label: 'US Letter Auto-Fit' },
      { value: 'original', label: 'Match Each Image Size' },
    ]);
    const marginSel = createSelect([
      { value: '24', label: 'Standard Margin (24 pt)' },
      { value: '0', label: 'Borderless (0 pt)' },
      { value: '48', label: 'Wide Margin (48 pt)' },
    ]);

    const renderList = () => {
      listWrap.innerHTML = '';
      images.forEach((item, idx) => {
        const card = el('div', 'rounded-xl border border-slate-200 bg-white p-2.5 text-center space-y-2');
        const img = el('img', 'mx-auto h-24 w-full object-contain rounded bg-slate-50 dtb-preserve-colors');
        img.src = item.dataUrl;
        img.alt = item.file.name;
        const row = el('div', 'flex justify-center gap-1');
        const leftBtn = createButton('←', 'secondary', () => {
          if (idx === 0) return;
          [images[idx - 1], images[idx]] = [images[idx], images[idx - 1]];
          renderList();
        });
        leftBtn.disabled = idx === 0;
        const rightBtn = createButton('→', 'secondary', () => {
          if (idx === images.length - 1) return;
          [images[idx + 1], images[idx]] = [images[idx], images[idx + 1]];
          renderList();
        });
        rightBtn.disabled = idx === images.length - 1;
        row.append(
          leftBtn,
          rightBtn,
          createButton('×', 'danger', () => {
            images.splice(idx, 1);
            renderList();
          })
        );
        card.append(img, el('p', 'text-xs truncate text-slate-700', item.file.name), row);
        listWrap.append(card);
      });
    };

    const buildPdf = async () => {
      alert.clear();
      if (images.length === 0) return alert.showError('Add at least one JPG, PNG, or WebP image.');
      setProgress('Building PDF locally...');
      try {
        const { PDFDocument } = await loadPdfLib();
        const doc = await PDFDocument.create();
        const margin = Number(marginSel.value) || 0;
        for (const item of images) {
          let embedded;
          if (item.file.type === 'image/jpeg') {
            const rawBytes = new Uint8Array(await item.file.arrayBuffer());
            embedded = await doc.embedJpg(rawBytes);
          } else {
            const imgEl = new Image();
            await new Promise<void>((res, rej) => {
              imgEl.onload = () => res();
              imgEl.onerror = () => rej(new Error(`Could not decode ${item.file.name}`));
              imgEl.src = item.dataUrl;
            });
            const c = document.createElement('canvas');
            c.width = imgEl.naturalWidth || 800;
            c.height = imgEl.naturalHeight || 600;
            const ctx = c.getContext('2d')!;
            ctx.drawImage(imgEl, 0, 0);
            const blob = await new Promise<Blob>((res, rej) =>
              c.toBlob((b) => (b ? res(b) : rej(new Error(`Failed to encode ${item.file.name}`))), 'image/png')
            );
            const bytes = new Uint8Array(await blob.arrayBuffer());
            embedded = await doc.embedPng(bytes);
          }

          if (sizeSel.value === 'original') {
            const page = doc.addPage([embedded.width, embedded.height]);
            page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
          } else {
            const preset = PDF_PAGE_PRESETS[sizeSel.value as 'a4' | 'letter'];
            const landscape = embedded.width > embedded.height;
            const pw = landscape ? preset.height : preset.width;
            const ph = landscape ? preset.width : preset.height;
            const page = doc.addPage([pw, ph]);
            const scale = Math.min((pw - margin * 2) / embedded.width, (ph - margin * 2) / embedded.height);
            const dw = embedded.width * scale;
            const dh = embedded.height * scale;
            page.drawImage(embedded, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
          }
        }
        const out = await doc.save();
        triggerBlobDownload(new Blob([out as BlobPart], { type: 'application/pdf' }), 'images-digitoolbay.pdf', slug, 'pdf');
        alert.showSuccess(`Created ${images.length}-page PDF locally.`);
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Could not build PDF.');
      } finally {
        setProgress(null);
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      multiple: true,
      label: 'Drop JPG, PNG, or WebP images here',
      hint: 'Convert multiple scans or photos into one PDF locally',
      onFiles: async (files) => {
        alert.clear();
        for (const f of files) {
          const dataUrl = await new Promise<string>((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(String(r.result));
            r.onerror = () => rej(new Error('Failed to read image'));
            r.readAsDataURL(f);
          });
          images.push({ file: f, dataUrl });
        }
        renderList();
      },
      onError: (m) => alert.showError(m),
    });

    const opts = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2');
    opts.append(createField('i2p-size', 'Page Layout', sizeSel), createField('i2p-margin', 'Margin', marginSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Create & Download PDF', 'primary', () => void buildPdf()),
      createButton('Clear', 'secondary', () => {
        images.length = 0;
        renderList();
        dz.resetFile();
        alert.clear();
      })
    );
    root.append(dz.root, opts, statusLine, alert.box, el('div', 'mt-4', ''), listWrap, actions);
    return;
  }

  // Single-PDF tools: Split, Rotate, Extract, PDF->PNG, Page Numbers, Watermark, Reorder, Metadata
  let activeFile: File | null = null;
  let activeBytes: Uint8Array | null = null;
  let pageCount = 0;

  const infoBar = el('div', 'hidden');
  const controlsBox = el('div', 'space-y-4');

  const dz = createDropzone({
    accept: 'application/pdf,.pdf',
    label: 'Drop a PDF file here or click to select',
    hint: 'Up to 50 MB — processed 100% locally in your browser',
    onFiles: async (files) => {
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();
      setProgress('Loading PDF...');
      try {
        const f = files[0];
        const bytes = new Uint8Array(await f.arrayBuffer());
        validatePdfSignature(bytes, f.name);
        const { PDFDocument } = await loadPdfLib();
        const doc = await PDFDocument.load(bytes);
        activeFile = f;
        activeBytes = bytes;
        pageCount = doc.getPageCount();
        infoBar.className = 'block';
        infoBar.innerHTML = '';
        infoBar.append(
          createStatGrid([
            { label: 'File Name', value: f.name },
            { label: 'File Size', value: formatBytes(f.size) },
            { label: 'Total Pages', value: String(pageCount) },
          ])
        );
        await onPdfLoaded(doc, bytes, f);
      } catch (err) {
        alert.showError(friendlyPdfError(err));
      } finally {
        setProgress(null);
      }
    },
    onError: (m) => alert.showError(m),
  });

  async function onPdfLoaded(doc: import('pdf-lib').PDFDocument, bytes: Uint8Array, file: File) {
    controlsBox.innerHTML = '';
    stageWrap.innerHTML = '';
    clearUrls();
    const baseName = sanitizeFilename(file.name);

    if (slug === 'view-pdf-metadata') {
      const pages = doc.getPages();
      const firstSize = pages[0] ? pages[0].getSize() : { width: 0, height: 0 };
      const rows = [
        ['Title', doc.getTitle() || '(not set)'],
        ['Author', doc.getAuthor() || '(not set)'],
        ['Subject', doc.getSubject() || '(not set)'],
        ['Keywords', doc.getKeywords() || '(not set)'],
        ['Creator Application', doc.getCreator() || '(not set)'],
        ['PDF Producer', doc.getProducer() || '(not set)'],
        ['Creation Date', doc.getCreationDate()?.toISOString() || '(not set)'],
        ['Modification Date', doc.getModificationDate()?.toISOString() || '(not set)'],
        ['Page 1 Size', `${Math.round(firstSize.width)} × ${Math.round(firstSize.height)} pt (${(firstSize.width / 72).toFixed(2)} × ${(firstSize.height / 72).toFixed(2)} in)`],
      ];
      const card = el('div', 'rounded-xl border border-slate-200 bg-white p-4 divide-y divide-slate-100');
      for (const [k, v] of rows) {
        const r = el('div', 'flex flex-col sm:flex-row sm:justify-between gap-1 py-2 text-sm');
        r.append(el('span', 'font-semibold text-slate-700', k), el('span', 'dtb-mono text-slate-900 break-all', v));
        card.append(r);
      }
      const stripBtn = createButton('Strip Metadata & Download Clean PDF', 'primary', async () => {
        try {
          setProgress('Removing PDF Info dictionary fields...');
          const { PDFDocument } = await loadPdfLib();
          const cleanDoc = await PDFDocument.load(bytes);
          cleanDoc.setTitle('');
          cleanDoc.setAuthor('');
          cleanDoc.setSubject('');
          cleanDoc.setKeywords([]);
          cleanDoc.setCreator('');
          cleanDoc.setProducer('');
          const out = await cleanDoc.save();
          triggerBlobDownload(new Blob([out as BlobPart], { type: 'application/pdf' }), `${baseName}-clean-metadata.pdf`, slug, 'pdf');
          alert.showSuccess('Metadata fields cleared and clean PDF downloaded.');
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      });
      stageWrap.append(card, stripBtn);
      trackToolEvent('tool_complete', slug);
      return;
    }

    if (slug === 'split-pdf') {
      const modeSel = createSelect([
        { value: 'every', label: 'Split every single page into separate PDFs' },
        { value: 'chunks', label: 'Split into fixed N-page chunks' },
        { value: 'ranges', label: 'Split by custom semicolon groups (e.g. 1-2; 3-4)' },
      ]);
      const specInp = createInput('text', '2', 'Chunk size or semicolon ranges');
      const specField = createField('sp-spec', 'Chunk Size / Page Groups', specInp);
      const syncSpecVis = () => {
        specField.classList.toggle('hidden', modeSel.value === 'every');
        const lbl = specField.querySelector('label')!;
        if (modeSel.value === 'chunks') {
          lbl.textContent = 'Pages per Chunk (N)';
          specInp.placeholder = 'e.g. 2';
          if (!/^\d+$/.test(specInp.value.trim())) specInp.value = '2';
        } else if (modeSel.value === 'ranges') {
          lbl.textContent = 'Semicolon Page Groups';
          specInp.placeholder = 'e.g. 1-2; 3-4';
          if (/^\d+$/.test(specInp.value.trim()) && pageCount >= 2) specInp.value = `1-${Math.ceil(pageCount / 2)}; ${Math.min(pageCount, Math.ceil(pageCount / 2) + 1)}-${pageCount}`;
        }
      };
      modeSel.addEventListener('change', syncSpecVis);
      syncSpecVis();

      const run = async () => {
        alert.clear();
        stageWrap.innerHTML = '';
        let groups: number[][];
        if (modeSel.value === 'every') {
          groups = buildChunkGroups(pageCount, 1);
        } else if (modeSel.value === 'chunks') {
          const n = Number(specInp.value);
          if (!Number.isInteger(n) || n < 1) return alert.showError('Enter a chunk size of 1 or more.');
          groups = buildChunkGroups(pageCount, n);
        } else {
          const parsed = parseSplitGroups(specInp.value, pageCount);
          if (!parsed.ok) return alert.showError(parsed.error);
          groups = parsed.groups;
        }
        setProgress(`Generating ${groups.length} split PDF files...`);
        try {
          const { PDFDocument } = await loadPdfLib();
          const src = await PDFDocument.load(bytes);
          const zipItems: Array<{ name: string; data: Uint8Array }> = [];
          const grid = el('div', 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3');
          for (let i = 0; i < groups.length; i++) {
            const g = groups[i];
            const outDoc = await PDFDocument.create();
            const copied = await outDoc.copyPages(src, g.map((p) => p - 1));
            copied.forEach((p) => outDoc.addPage(p));
            const outBytes = await outDoc.save();
            const fname = `${baseName}-part-${i + 1}.pdf`;
            zipItems.push({ name: fname, data: outBytes });
            const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
            const label = `Part ${i + 1} (pages ${g.join(', ')})`;
            const row = el('div', 'flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs');
            row.append(
              el('span', 'font-semibold text-slate-800 truncate', label),
              createButton('Download', 'secondary', () =>
                triggerBlobDownload(blob, fname, slug, 'pdf')
              )
            );
            grid.append(row);
          }
          const zipBtn = createButton(`Download All ${groups.length} PDFs (.zip)`, 'primary', () => {
            triggerBlobDownload(buildZipArchive(zipItems), `${baseName}-split.zip`, slug, 'zip');
          });
          stageWrap.append(zipBtn, grid);
          trackToolEvent('tool_complete', slug);
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };
      controlsBox.append(createField('sp-mode', 'Split Method', modeSel), specField, createButton('Split PDF', 'primary', () => void run()));
      return;
    }

    if (slug === 'extract-pdf-pages') {
      const rangeInp = createInput('text', pageCount >= 2 ? '1-2' : '1', 'e.g. 1-3, 5');
      const selected = new Set<number>(pageCount >= 2 ? [1, 2] : [1]);
      const thumbGrid = el('div', 'grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6');

      const syncInputFromSet = () => {
        rangeInp.value = [...selected].sort((a, b) => a - b).join(', ');
      };

      const renderClickableThumbs = async () => {
        try {
          const pdfjs = await loadPdfJs();
          const pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
          const limit = Math.min(pageCount, 24);
          for (let p = 1; p <= limit; p++) {
            const page = await pdfDoc.getPage(p);
            const vp = page.getViewport({ scale: 0.25 });
            const c = document.createElement('canvas');
            c.width = Math.round(vp.width);
            c.height = Math.round(vp.height);
            await page.render({ canvasContext: c.getContext('2d')!, canvas: c, viewport: vp }).promise;
            const btn = el('button', `rounded-xl border p-2 text-center transition-all ${selected.has(p) ? 'border-sky-500 ring-2 ring-sky-500/30 bg-sky-50' : 'border-slate-200 bg-white'}`);
            btn.type = 'button';
            const img = el('img', 'mx-auto h-20 w-full object-contain rounded bg-white dtb-preserve-colors');
            img.src = c.toDataURL('image/png');
            img.alt = `Page ${p}`;
            btn.append(img, el('p', 'mt-1 text-[11px] font-semibold text-slate-800', `Page ${p}`));
            btn.addEventListener('click', () => {
              if (selected.has(p)) selected.delete(p);
              else selected.add(p);
              btn.className = `rounded-xl border p-2 text-center transition-all ${selected.has(p) ? 'border-sky-500 ring-2 ring-sky-500/30 bg-sky-50' : 'border-slate-200 bg-white'}`;
              syncInputFromSet();
            });
            thumbGrid.append(btn);
          }
        } catch {
          // fallback cleanly to text range input if thumbnail preview unavailable
        }
      };
      void renderClickableThumbs();

      const run = async () => {
        alert.clear();
        const parsed = parsePageRanges(rangeInp.value, pageCount);
        if (!parsed.ok) return alert.showError(parsed.error);
        setProgress('Extracting selected pages...');
        try {
          const { PDFDocument } = await loadPdfLib();
          const src = await PDFDocument.load(bytes);
          const outDoc = await PDFDocument.create();
          const copied = await outDoc.copyPages(src, parsed.pages.map((p) => p - 1));
          copied.forEach((p) => outDoc.addPage(p));
          const outBytes = await outDoc.save();
          triggerBlobDownload(new Blob([outBytes as BlobPart], { type: 'application/pdf' }), `${baseName}-extracted.pdf`, slug, 'pdf');
          alert.showSuccess(`Extracted ${parsed.pages.length} page(s).`);
          trackToolEvent('tool_complete', slug);
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };
      controlsBox.append(thumbGrid, createField('ex-pages', `Pages to Extract (1–${pageCount})`, rangeInp), createButton('Extract & Download PDF', 'primary', () => void run()));
      return;
    }

    if (slug === 'rotate-pdf') {
      const degSel = createSelect([
        { value: '90', label: '90° Clockwise' },
        { value: '180', label: '180° Upside-Down' },
        { value: '270', label: '270° (90° Counter-Clockwise)' },
      ]);
      const pagesInp = createInput('text', `1-${pageCount}`, `e.g. 1-${pageCount} or 2, 4`);
      const previewCard = el('div', 'rounded-xl border border-slate-200 bg-slate-50 p-4 text-center space-y-2');
      const previewImg = el('img', 'mx-auto h-36 object-contain rounded border border-slate-200 bg-white transition-transform duration-300 dtb-preserve-colors');
      previewImg.alt = 'Page 1 rotation preview';
      previewCard.append(el('p', 'text-xs font-semibold text-slate-600', 'Live Rotation Preview (Page 1)'), previewImg);

      const syncPreview = () => {
        previewImg.style.transform = `rotate(${Number(degSel.value)}deg)`;
      };
      degSel.addEventListener('change', syncPreview);
      syncPreview();

      void (async () => {
        try {
          const pdfjs = await loadPdfJs();
          const pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
          const p1 = await pdfDoc.getPage(1);
          const vp = p1.getViewport({ scale: 0.35 });
          const c = document.createElement('canvas');
          c.width = Math.round(vp.width);
          c.height = Math.round(vp.height);
          await p1.render({ canvasContext: c.getContext('2d')!, canvas: c, viewport: vp }).promise;
          previewImg.src = c.toDataURL('image/png');
        } catch {}
      })();

      const run = async () => {
        alert.clear();
        const parsed = parsePageRanges(pagesInp.value, pageCount);
        if (!parsed.ok) return alert.showError(parsed.error);
        setProgress('Applying permanent rotation...');
        try {
          const { PDFDocument, degrees } = await loadPdfLib();
          const targetDoc = await PDFDocument.load(bytes);
          const delta = Number(degSel.value);
          const pages = targetDoc.getPages();
          for (const pNum of new Set(parsed.pages)) {
            const p = pages[pNum - 1];
            const cur = p.getRotation().angle;
            p.setRotation(degrees((cur + delta) % 360));
          }
          const outBytes = await targetDoc.save();
          triggerBlobDownload(new Blob([outBytes as BlobPart], { type: 'application/pdf' }), `${baseName}-rotated.pdf`, slug, 'pdf');
          alert.showSuccess(`Rotated ${new Set(parsed.pages).size} page(s) by ${delta}° and saved.`);
          trackToolEvent('tool_complete', slug);
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };
      controlsBox.append(
        previewCard,
        createField('rot-deg', 'Rotation Angle', degSel),
        createField('rot-pages', `Pages to Rotate (1–${pageCount})`, pagesInp),
        createButton('Rotate & Download PDF', 'primary', () => void run())
      );
      return;
    }

    if (slug === 'pdf-pages-to-png') {
      const scaleSel = createSelect([
        { value: '1', label: '1× Standard (72 DPI base)' },
        { value: '1.5', label: '1.5× Crisp Screen' },
        { value: '2', label: '2× High Resolution' },
        { value: '3', label: '3× Print / Ultra-Sharp' },
      ], '1.5');
      const pagesInp = createInput('text', `1-${Math.min(pageCount, 10)}`, `e.g. 1-${pageCount}`);
      const renderNow = async () => {
        alert.clear();
        stageWrap.innerHTML = '';
        clearUrls();
        const parsed = parsePageRanges(pagesInp.value, pageCount);
        if (!parsed.ok) return alert.showError(parsed.error);
        setProgress('Rendering PDF pages on local Canvas...');
        try {
          const pdfjs = await loadPdfJs();
          const task = pdfjs.getDocument({ data: new Uint8Array(bytes) });
          const pdfDoc = await task.promise;
          const scale = Number(scaleSel.value);
          const uniquePages = Array.from(new Set(parsed.pages));
          const zipItems: Array<{ name: string; data: Uint8Array }> = [];
          const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
          for (let i = 0; i < uniquePages.length; i++) {
            const pNum = uniquePages[i];
            setProgress(`Rendering page ${pNum} (${i + 1}/${uniquePages.length})...`);
            const page = await pdfDoc.getPage(pNum);
            const vp = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(vp.width);
            canvas.height = Math.round(vp.height);
            const ctx = canvas.getContext('2d')!;
            await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
            const blob = await new Promise<Blob>((res, rej) =>
              canvas.toBlob((b) => (b ? res(b) : rej(new Error(`Failed to render page ${pNum}`))), 'image/png')
            );
            const fname = `${baseName}-page-${pNum}.png`;
            zipItems.push({ name: fname, data: new Uint8Array(await blob.arrayBuffer()) });
            const url = URL.createObjectURL(blob);
            activeUrls.push(url);
            const card = el('div', 'rounded-xl border border-slate-200 bg-white p-3 space-y-2');
            const img = el('img', 'w-full max-h-72 object-contain rounded border border-slate-100 bg-slate-50 dtb-preserve-colors');
            img.src = url;
            img.alt = `Rendered PDF page ${pNum}`;
            card.append(
              img,
              el('p', 'text-xs font-semibold text-slate-700', `Page ${pNum} (${canvas.width} × ${canvas.height} px · ${formatBytes(blob.size)})`),
              createButton(`Download Page ${pNum} PNG`, 'secondary', () =>
                triggerBlobDownload(blob, fname, slug, 'png')
              )
            );
            grid.append(card);
          }
          if (zipItems.length > 1) {
            stageWrap.append(
              createButton(`Download All ${zipItems.length} PNGs (.zip)`, 'primary', () => {
                triggerBlobDownload(buildZipArchive(zipItems), `${baseName}-pages-png.zip`, slug, 'zip');
              })
            );
          }
          stageWrap.append(grid);
          trackToolEvent('tool_complete', slug, { format: 'png' });
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };
      controlsBox.append(
        createField('p2p-scale', 'Render Scale', scaleSel),
        createField('p2p-pages', `Pages to Render (1–${pageCount})`, pagesInp),
        createButton('Render PNG Previews', 'primary', () => void renderNow())
      );
      return;
    }

    if (slug === 'add-page-numbers-pdf') {
      const posSel = createSelect([
        { value: 'bottom-center', label: 'Bottom Center' },
        { value: 'bottom-right', label: 'Bottom Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'top-center', label: 'Top Center' },
        { value: 'top-right', label: 'Top Right' },
        { value: 'top-left', label: 'Top Left' },
      ]);
      const fmtSel = createSelect([
        { value: 'num', label: '1, 2, 3' },
        { value: 'page-n', label: 'Page 1, Page 2' },
        { value: 'of', label: 'Page 1 of N' },
      ], 'of');
      const startInp = createInput('number', '1', 'Start numbering from page', { min: '1', max: String(pageCount) });
      const sizeInp = createInput('number', '11', 'Font size (pt)', { min: '6', max: '36' });

      const run = async () => {
        alert.clear();
        const startPage = Math.max(1, Math.min(pageCount, Number(startInp.value) || 1));
        const fontSize = Math.max(6, Math.min(36, Number(sizeInp.value) || 11));
        setProgress('Adding page numbers locally...');
        try {
          const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
          const targetDoc = await PDFDocument.load(bytes);
          const font = await targetDoc.embedFont(StandardFonts.Helvetica);
          const pages = targetDoc.getPages();
          pages.forEach((p, idx) => {
            const pNum = idx + 1;
            if (pNum < startPage) return;
            const text =
              fmtSel.value === 'num'
                ? `${pNum}`
                : fmtSel.value === 'page-n'
                  ? `Page ${pNum}`
                  : `Page ${pNum} of ${pages.length}`;
            const { width, height } = p.getSize();
            const tw = font.widthOfTextAtSize(text, fontSize);
            const margin = 24;
            const isTop = posSel.value.startsWith('top');
            const y = isTop ? height - margin - fontSize : margin;
            let x = (width - tw) / 2;
            if (posSel.value.endsWith('left')) x = margin;
            else if (posSel.value.endsWith('right')) x = width - margin - tw;
            p.drawText(text, { x, y, size: fontSize, font, color: rgb(0.2, 0.24, 0.3) });
          });
          const out = await targetDoc.save();
          triggerBlobDownload(new Blob([out as BlobPart], { type: 'application/pdf' }), `${baseName}-numbered.pdf`, slug, 'pdf');
          alert.showSuccess('Added page numbers and downloaded PDF.');
          trackToolEvent('tool_complete', slug);
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };
      const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4');
      grid.append(
        createField('pn-pos', 'Position', posSel),
        createField('pn-fmt', 'Format', fmtSel),
        createField('pn-start', 'Start On Page', startInp),
        createField('pn-size', 'Font Size (pt)', sizeInp)
      );
      controlsBox.append(grid, createButton('Add Page Numbers & Download', 'primary', () => void run()));
      return;
    }

    if (slug === 'add-watermark-pdf') {
      const textInp = createInput('text', 'CONFIDENTIAL', 'Watermark text');
      const opacityInp = createInput('number', '0.25', 'Opacity (0.05–0.9)', { min: '0.05', max: '0.9', step: '0.05' });
      const angleInp = createInput('number', '45', 'Angle degrees', { min: '-90', max: '90', step: '5' });
      const sizeInp = createInput('number', '44', 'Font size', { min: '12', max: '120' });
      const colorInp = createInput('color', '#dc2626');
      colorInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
      const layoutSel = createSelect([
        { value: 'center', label: 'Centered Single Stamp' },
        { value: 'tiled', label: 'Tiled Repeated Pattern' },
      ]);

      const run = async () => {
        alert.clear();
        if (!textInp.value.trim()) return alert.showError('Enter watermark text.');
        setProgress('Stamping watermark locally...');
        try {
          const { PDFDocument, StandardFonts, rgb, degrees } = await loadPdfLib();
          const targetDoc = await PDFDocument.load(bytes);
          const font = await targetDoc.embedFont(StandardFonts.HelveticaBold);
          const hex = (colorInp.value || '#dc2626').replace('#', '');
          const r = parseInt(hex.slice(0, 2), 16) / 255;
          const g = parseInt(hex.slice(2, 4), 16) / 255;
          const b = parseInt(hex.slice(4, 6), 16) / 255;
          const size = Math.max(12, Math.min(120, Number(sizeInp.value) || 44));
          const opacity = Math.max(0.05, Math.min(0.95, Number(opacityInp.value) || 0.25));
          const angle = Number(angleInp.value) || 0;
          const rad = (angle * Math.PI) / 180;
          const wmText = textInp.value.trim();

          for (const p of targetDoc.getPages()) {
            const { width, height } = p.getSize();
            const tw = font.widthOfTextAtSize(wmText, size);
            const th = size * 0.7;
            if (layoutSel.value === 'tiled') {
              const stepX = Math.max(160, tw + 70);
              const stepY = Math.max(140, size * 3.2);
              for (let y = 40; y < height; y += stepY) {
                for (let x = 20; x < width; x += stepX) {
                  p.drawText(wmText, { x, y, size: Math.max(12, size * 0.65), font, color: rgb(r, g, b), opacity, rotate: degrees(angle) });
                }
              }
            } else {
              const cx = width / 2 - (tw / 2) * Math.cos(rad) + (th / 2) * Math.sin(rad);
              const cy = height / 2 - (tw / 2) * Math.sin(rad) - (th / 2) * Math.cos(rad);
              p.drawText(wmText, {
                x: cx,
                y: cy,
                size,
                font,
                color: rgb(r, g, b),
                opacity,
                rotate: degrees(angle),
              });
            }
          }
          const out = await targetDoc.save();
          triggerBlobDownload(new Blob([out as BlobPart], { type: 'application/pdf' }), `${baseName}-watermarked.pdf`, slug, 'pdf');
          alert.showSuccess('Applied watermark and downloaded PDF.');
          trackToolEvent('tool_complete', slug);
        } catch (err) {
          alert.showError(friendlyPdfError(err));
        } finally {
          setProgress(null);
        }
      };

      const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6');
      grid.append(
        createField('wm-txt', 'Text', textInp),
        createField('wm-lay', 'Layout', layoutSel),
        createField('wm-op', 'Opacity', opacityInp),
        createField('wm-ang', 'Angle (°)', angleInp),
        createField('wm-sz', 'Font Size', sizeInp),
        createField('wm-col', 'Color', colorInp)
      );
      controlsBox.append(grid, createButton('Apply Watermark & Download', 'primary', () => void run()));
      return;
    }

    // 49. Reorder PDF Pages
    let order = Array.from({ length: pageCount }, (_, i) => i + 1);
    const thumbCache = new Map<number, string>();
    const gridWrap = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4');

    const renderOrderGrid = () => {
      gridWrap.innerHTML = '';
      order.forEach((origPage, idx) => {
        const card = el('div', 'rounded-xl border border-slate-200 bg-white p-3 space-y-2 text-center');
        const thumbSrc = thumbCache.get(origPage);
        if (thumbSrc) {
          const img = el('img', 'mx-auto h-32 w-full object-contain rounded border border-slate-100 bg-slate-50 dtb-preserve-colors');
          img.src = thumbSrc;
          img.alt = `Original page ${origPage}`;
          card.append(img);
        }
        card.append(el('p', 'text-xs font-semibold text-slate-800', `Pos ${idx + 1} (Orig. p.${origPage})`));
        const btns = el('div', 'flex justify-center gap-1');
        btns.append(
          createButton('←', 'secondary', () => {
            if (idx === 0) return;
            [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
            renderOrderGrid();
          }),
          createButton('→', 'secondary', () => {
            if (idx === order.length - 1) return;
            [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
            renderOrderGrid();
          }),
          createButton('×', 'danger', () => {
            if (order.length <= 1) return alert.showError('At least 1 page must remain.');
            order.splice(idx, 1);
            renderOrderGrid();
          })
        );
        card.append(btns);
        gridWrap.append(card);
      });
    };

    setProgress('Rendering page thumbnails locally...');
    try {
      const pdfjs = await loadPdfJs();
      const pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
      const limitThumbs = Math.min(pageCount, 30);
      for (let p = 1; p <= limitThumbs; p++) {
        const page = await pdfDoc.getPage(p);
        const vp = page.getViewport({ scale: 0.35 });
        const c = document.createElement('canvas');
        c.width = Math.round(vp.width);
        c.height = Math.round(vp.height);
        await page.render({ canvasContext: c.getContext('2d')!, canvas: c, viewport: vp }).promise;
        thumbCache.set(p, c.toDataURL('image/png'));
      }
    } catch (err) {
      alert.showError(friendlyPdfError(err));
    } finally {
      setProgress(null);
    }

    renderOrderGrid();
    const saveReordered = async () => {
      alert.clear();
      setProgress('Rebuilding reordered PDF...');
      try {
        const { PDFDocument } = await loadPdfLib();
        const src = await PDFDocument.load(bytes);
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(src, order.map((p) => p - 1));
        copied.forEach((p) => outDoc.addPage(p));
        const out = await outDoc.save();
        triggerBlobDownload(new Blob([out as BlobPart], { type: 'application/pdf' }), `${baseName}-reordered.pdf`, slug, 'pdf');
        alert.showSuccess(`Saved reordered ${order.length}-page PDF.`);
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(friendlyPdfError(err));
      } finally {
        setProgress(null);
      }
    };

    const topActions = el('div', 'flex flex-wrap gap-2');
    topActions.append(
      createButton('Reverse Page Order', 'secondary', () => {
        order.reverse();
        renderOrderGrid();
      }),
      createButton('Reset Original Order', 'secondary', () => {
        order = Array.from({ length: pageCount }, (_, i) => i + 1);
        renderOrderGrid();
      }),
      createButton('Save Reordered PDF', 'primary', () => void saveReordered())
    );
    controlsBox.append(topActions, gridWrap);
  }

  void activeFile;
  void activeBytes;
  root.append(dz.root, statusLine, alert.box, el('div', 'mt-4', ''), infoBar, el('div', 'mt-4', ''), controlsBox, stageWrap);
}
