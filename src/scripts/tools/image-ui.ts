import { buildIcoFromPngBuffers, extractJpegExif } from '../../utils/tools/image';
import { rgbaToHex, rgbToHsl } from '../../utils/tools/webdesign';
import { formatBytes, formatNumber, sanitizeFilename } from '../../utils/validation';
import { buildZipArchive } from '../../utils/zip';
import {
  createAlertBox,
  createButton,
  createCheckbox,
  createCopyButton,
  createDropzone,
  createField,
  createInput,
  createSelect,
  createStatGrid,
  createTextarea,
  el,
  trackToolEvent,
  triggerBlobDownload,
} from '../ui-helpers';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/svg+xml']);

async function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  if (file.type && !ALLOWED_IMAGE_MIMES.has(file.type) && !file.type.startsWith('image/')) {
    throw new Error(`Unsupported file type "${file.type}". Please select a JPEG, PNG, WebP, GIF, BMP, or SVG image.`);
  }
  const objectUrl = URL.createObjectURL(file);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode "${file.name}". The file may be corrupted or an unsupported format (such as raw HEIC).`));
    };
    img.src = objectUrl;
  });
  return { img, objectUrl };
}

async function fetchSamplePhotoFile(): Promise<File> {
  const resp = await fetch('/images/showcase/cat-image-tools.webp');
  if (!resp.ok) throw new Error('Could not load sample image.');
  const blob = await resp.blob();
  return new File([blob], 'sample-studio-lens.webp', { type: blob.type || 'image/webp' });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) reject(new Error(`Browser Canvas could not encode ${mime}.`));
        else resolve(b);
      },
      mime,
      quality
    );
  });
}

async function compressToTargetBytes(
  img: HTMLImageElement,
  fmt: string,
  targetBytes: number,
  bgFill: string
): Promise<{ blob: Blob; qualityUsed: number }> {
  const w = img.naturalWidth || img.width || 1;
  const h = img.naturalHeight || img.height || 1;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (fmt === 'image/jpeg') {
    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);

  if (fmt === 'image/png') {
    const blob = await canvasToBlob(canvas, 'image/png');
    return { blob, qualityUsed: 100 };
  }

  let low = 0.1;
  let high = 0.96;
  let bestBlob = await canvasToBlob(canvas, fmt, low);
  let bestQ = low;

  if (bestBlob.size <= targetBytes) {
    for (let i = 0; i < 6; i++) {
      const mid = (low + high) / 2;
      const probe = await canvasToBlob(canvas, fmt, mid);
      if (probe.size <= targetBytes) {
        bestBlob = probe;
        bestQ = mid;
        low = mid;
      } else {
        high = mid;
      }
    }
  }
  return { blob: bestBlob, qualityUsed: Math.round(bestQ * 100) };
}

export function mountImageTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const stageWrap = el('div', 'mt-5 space-y-4');
  let activeObjectUrls: string[] = [];
  const clearUrls = () => {
    activeObjectUrls.forEach((u) => URL.revokeObjectURL(u));
    activeObjectUrls = [];
  };

  if (
    slug === 'image-compressor' ||
    slug === 'jpg-to-png-converter' ||
    slug === 'png-to-jpg-converter' ||
    slug === 'webp-converter'
  ) {
    let loadedItems: Array<{ file: File; img: HTMLImageElement }> = [];

    const formatSel = createSelect(
      slug === 'jpg-to-png-converter'
        ? [{ value: 'image/png', label: 'PNG (Lossless)' }]
        : slug === 'png-to-jpg-converter'
          ? [{ value: 'image/jpeg', label: 'JPEG (.jpg)' }]
          : slug === 'webp-converter'
            ? [
                { value: 'image/webp', label: 'WebP (.webp)' },
                { value: 'image/png', label: 'PNG (.png)' },
                { value: 'image/jpeg', label: 'JPEG (.jpg)' },
              ]
            : [
                { value: 'image/webp', label: 'WebP (Best compression + transparency)' },
                { value: 'image/jpeg', label: 'JPEG (Smallest for photos)' },
                { value: 'image/png', label: 'PNG (Lossless)' },
              ]
    );

    const qualityInp = createInput('range', '82', '', { min: '10', max: '100', step: '1' });
    const qualityLbl = el('span', 'text-xs font-mono text-slate-600 shrink-0', '82%');
    const targetKbInp = createInput('number', '', 'Optional target KB (e.g. 100)', { min: '10', max: '10000', step: '10' });
    const bgColorInp = createInput('color', '#ffffff');
    bgColorInp.className = 'h-11 w-20 cursor-pointer rounded-lg border border-slate-300 bg-white p-1 dtb-preserve-colors';
    const bgWrap = createField('img-bg', 'Transparency Fill (JPEG)', bgColorInp);

    const updateControlVisibility = () => {
      const fmt = formatSel.value;
      qualityInp.disabled = fmt === 'image/png';
      targetKbInp.disabled = fmt === 'image/png';
      bgWrap.classList.toggle('hidden', fmt !== 'image/jpeg');
    };

    const processImages = async () => {
      if (loadedItems.length === 0) return;
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();
      updateControlVisibility();

      const fmt = formatSel.value;
      const q = Number(qualityInp.value) / 100;
      const targetKb = Number(targetKbInp.value);
      const useTarget = Number.isFinite(targetKb) && targetKb >= 10 && fmt !== 'image/png';
      const ext = fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg';

      let totalOrig = 0;
      let totalOut = 0;
      const zipEntries: Array<{ name: string; data: Uint8Array }> = [];
      const cardsGrid = el('div', loadedItems.length > 1 ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : 'space-y-4');

      try {
        for (const item of loadedItems) {
          const w = item.img.naturalWidth || item.img.width || 1;
          const h = item.img.naturalHeight || item.img.height || 1;
          let outBlob: Blob;
          let qNote = `${qualityInp.value}%`;

          if (useTarget) {
            const fitted = await compressToTargetBytes(item.img, fmt, targetKb * 1024, bgColorInp.value || '#ffffff');
            outBlob = fitted.blob;
            qNote = `Auto ${fitted.qualityUsed}%`;
          } else {
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas 2D context unavailable.');
            if (fmt === 'image/jpeg') {
              ctx.fillStyle = bgColorInp.value || '#ffffff';
              ctx.fillRect(0, 0, w, h);
            }
            ctx.drawImage(item.img, 0, 0, w, h);
            outBlob = await canvasToBlob(canvas, fmt, fmt === 'image/png' ? undefined : q);
          }

          totalOrig += item.file.size;
          totalOut += outBlob.size;
          const outUrl = URL.createObjectURL(outBlob);
          activeObjectUrls.push(outUrl);
          const outName = `${sanitizeFilename(item.file.name)}.${ext}`;
          zipEntries.push({ name: outName, data: new Uint8Array(await outBlob.arrayBuffer()) });

          const diff = item.file.size - outBlob.size;
          const pct = item.file.size > 0 ? Math.round((diff / item.file.size) * 100) : 0;

          if (loadedItems.length === 1) {
            stageWrap.append(
              createStatGrid([
                { label: 'Original Size', value: formatBytes(item.file.size) },
                { label: 'Output Size', value: formatBytes(outBlob.size) },
                { label: 'Change', value: diff >= 0 ? `-${pct}% saved` : `+${Math.abs(pct)}% larger` },
                { label: 'Dimensions', value: `${w} × ${h} px` },
              ])
            );
            if (fmt === 'image/png' && outBlob.size > item.file.size) {
              stageWrap.append(
                el('p', 'text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2', 'Note: PNG is lossless, so converting a lossy JPEG/WebP to PNG typically increases file size without restoring lost photo detail.')
              );
            }
            const preview = el('img', 'max-h-72 rounded-xl border border-slate-200 bg-slate-100 object-contain mx-auto dtb-preserve-colors');
            preview.src = outUrl;
            preview.alt = 'Processed output image preview';
            cardsGrid.append(preview);
          } else {
            const card = el('div', 'rounded-xl border border-slate-200 bg-white p-3 space-y-2');
            const preview = el('img', 'h-36 w-full rounded-lg border border-slate-200 bg-slate-100 object-contain dtb-preserve-colors');
            preview.src = outUrl;
            preview.alt = outName;
            card.append(
              preview,
              el('p', 'text-xs font-semibold text-slate-900 truncate', outName),
              el('p', 'text-xs text-slate-600 dtb-mono', `${formatBytes(item.file.size)} → ${formatBytes(outBlob.size)} (${diff >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`}, ${qNote})`),
              createButton(`Download .${ext}`, 'secondary', () => triggerBlobDownload(outBlob, outName, slug, ext))
            );
            cardsGrid.append(card);
          }
        }

        if (loadedItems.length > 1) {
          const totDiff = totalOrig - totalOut;
          const totPct = totalOrig > 0 ? Math.round((totDiff / totalOrig) * 100) : 0;
          stageWrap.append(
            createStatGrid([
              { label: 'Batch Files', value: String(loadedItems.length) },
              { label: 'Total Original', value: formatBytes(totalOrig) },
              { label: 'Total Output', value: formatBytes(totalOut) },
              { label: 'Total Saved', value: totDiff >= 0 ? `-${totPct}%` : `+${Math.abs(totPct)}%` },
            ])
          );
        }

        stageWrap.append(cardsGrid);
        const dlRow = el('div', 'flex flex-wrap gap-2');
        if (loadedItems.length === 1) {
          const singleBlob = new Blob([zipEntries[0].data as BlobPart], { type: fmt });
          dlRow.append(
            createButton(`Download .${ext}`, 'primary', () => triggerBlobDownload(singleBlob, zipEntries[0].name, slug, ext))
          );
        } else {
          dlRow.append(
            createButton(`Download All (${loadedItems.length}) .zip`, 'primary', () => {
              const zipBlob = buildZipArchive(zipEntries);
              triggerBlobDownload(zipBlob, `digitoolbay-${slug}.zip`, slug, 'zip');
            })
          );
        }
        dlRow.append(
          createButton('Reset', 'secondary', () => {
            loadedItems = [];
            dz.resetFile();
            stageWrap.innerHTML = '';
            clearUrls();
          })
        );
        stageWrap.append(dlRow);
        trackToolEvent('tool_complete', slug, { format: ext });
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Image conversion failed.');
      }
    };

    const loadFiles = async (files: File[]) => {
      alert.clear();
      clearUrls();
      loadedItems = [];
      try {
        for (const f of files.slice(0, 20)) {
          const { img, objectUrl } = await loadImageFromFile(f);
          activeObjectUrls.push(objectUrl);
          loadedItems.push({ file: f, img });
        }
        await processImages();
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Failed to open image.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      multiple: true,
      label: 'Drop one or multiple images here (up to 20 files)',
      hint: 'Supports JPG, PNG, WebP, GIF, BMP, SVG up to 50 MB — 100% local, zero server upload',
      onFiles: (files) => void loadFiles(files),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(
      createButton('Try Sample Studio Photo', 'secondary', async () => {
        try {
          const sample = await fetchSamplePhotoFile();
          await loadFiles([sample]);
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Sample failed to load.');
        }
      })
    );

    const controls = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');
    const qRow = el('div', 'flex items-center gap-3 min-h-[44px]');
    qRow.append(qualityInp, qualityLbl);
    controls.append(
      createField('img-fmt', 'Output Format', formatSel),
      createField('img-q', 'Quality (JPEG/WebP)', qRow),
      createField('img-tkb', 'Target Max KB (Optional)', targetKbInp),
      bgWrap
    );
    updateControlVisibility();

    let debounceTimer: number | null = null;
    qualityInp.addEventListener('input', () => {
      qualityLbl.textContent = `${qualityInp.value}%`;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => void processImages(), 120);
    });
    targetKbInp.addEventListener('input', () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => void processImages(), 220);
    });
    [formatSel, bgColorInp].forEach((n) => n.addEventListener('change', () => void processImages()));
    root.append(dz.root, sampleRow, controls, alert.box, stageWrap);
    return;
  }

  if (slug === 'image-resizer') {
    let loadedFile: File | null = null;
    let loadedImg: HTMLImageElement | null = null;
    let aspect = 1;

    const wInp = createInput('number', '', 'Width (px)', { min: '1', max: '10000' });
    const hInp = createInput('number', '', 'Height (px)', { min: '1', max: '10000' });
    const { wrap: lockW, input: lockCb } = createCheckbox('Lock aspect ratio', true);
    const fmtSel = createSelect([
      { value: 'image/png', label: 'PNG' },
      { value: 'image/jpeg', label: 'JPEG' },
      { value: 'image/webp', label: 'WebP' },
    ]);

    wInp.addEventListener('input', () => {
      if (lockCb.checked && loadedImg && Number(wInp.value) > 0) {
        hInp.value = String(Math.max(1, Math.round(Number(wInp.value) / aspect)));
      }
    });
    hInp.addEventListener('input', () => {
      if (lockCb.checked && loadedImg && Number(hInp.value) > 0) {
        wInp.value = String(Math.max(1, Math.round(Number(hInp.value) * aspect)));
      }
    });

    const resizeNow = async () => {
      if (!loadedFile || !loadedImg) return alert.showError('Select an image file first.');
      const tw = Math.round(Number(wInp.value));
      const th = Math.round(Number(hInp.value));
      if (!Number.isInteger(tw) || !Number.isInteger(th) || tw < 1 || th < 1 || tw > 10000 || th > 10000) {
        return alert.showError('Width and height must be between 1 and 10,000 pixels.');
      }
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();

      try {
        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (fmtSel.value === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, tw, th);
        }
        ctx.drawImage(loadedImg, 0, 0, tw, th);
        const blob = await canvasToBlob(canvas, fmtSel.value, 0.9);
        const url = URL.createObjectURL(blob);
        activeObjectUrls.push(url);
        const ext = fmtSel.value === 'image/png' ? 'png' : fmtSel.value === 'image/webp' ? 'webp' : 'jpg';

        const imgPrev = el('img', 'max-h-72 rounded-xl border border-slate-200 bg-slate-100 mx-auto dtb-preserve-colors');
        imgPrev.src = url;
        imgPrev.alt = `Resized preview ${tw} by ${th}`;
        stageWrap.append(
          createStatGrid([
            { label: 'Original', value: `${loadedImg.naturalWidth} × ${loadedImg.naturalHeight}` },
            { label: 'Resized', value: `${tw} × ${th} px` },
            { label: 'Output Size', value: formatBytes(blob.size) },
          ]),
          imgPrev,
          createButton(`Download ${tw}×${th}.${ext}`, 'primary', () => {
            triggerBlobDownload(blob, `${sanitizeFilename(loadedFile!.name)}-${tw}x${th}.${ext}`, slug, ext);
          })
        );
        trackToolEvent('tool_complete', slug, { format: ext });
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Failed to resize image.');
      }
    };

    const loadImg = async (file: File) => {
      alert.clear();
      clearUrls();
      try {
        const { img, objectUrl } = await loadImageFromFile(file);
        loadedFile = file;
        loadedImg = img;
        activeObjectUrls.push(objectUrl);
        aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        wInp.value = String(img.naturalWidth);
        hInp.value = String(img.naturalHeight);
        await resizeNow();
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Unable to load image.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image to resize',
      hint: 'Supports JPG, PNG, WebP, GIF, SVG — 100% browser Canvas scaling',
      onFiles: (files) => void loadImg(files[0]),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(
      createButton('Try Sample Studio Photo', 'secondary', async () => {
        await loadImg(await fetchSamplePhotoFile());
      })
    );

    const grid = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(createField('rs-w', 'Width (px)', wInp), createField('rs-h', 'Height (px)', hInp), createField('rs-fmt', 'Output Format', fmtSel));
    const presets = el('div', 'mt-3 flex flex-wrap gap-2');
    [
      { label: '50% Scale', scale: 0.5 },
      { label: '25% Scale', scale: 0.25 },
      { label: '1920×1080', w: 1920, h: 1080 },
      { label: '1200×630 (OG)', w: 1200, h: 630 },
      { label: '1080×1080', w: 1080, h: 1080 },
    ].forEach((p) => {
      presets.append(
        createButton(p.label, 'secondary', () => {
          if (!loadedImg) return alert.showError('Load an image first.');
          if (p.scale) {
            wInp.value = String(Math.max(1, Math.round(loadedImg.naturalWidth * p.scale)));
            hInp.value = String(Math.max(1, Math.round(loadedImg.naturalHeight * p.scale)));
          } else if (p.w && p.h) {
            wInp.value = String(p.w);
            hInp.value = String(p.h);
          }
          void resizeNow();
        })
      );
    });
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Resize Image', 'primary', () => void resizeNow()),
      createButton('Reset', 'secondary', () => {
        loadedFile = null;
        loadedImg = null;
        dz.resetFile();
        stageWrap.innerHTML = '';
        clearUrls();
      })
    );
    root.append(dz.root, sampleRow, grid, el('div', 'mt-3', ''), lockW, presets, actions, alert.box, stageWrap);
    return;
  }

  if (slug === 'image-cropper') {
    let loadedFile: File | null = null;
    let loadedImg: HTMLImageElement | null = null;
    let dispScale = 1;
    let dragMode: 'move' | 'draw' | null = null;
    let startPt = { x: 0, y: 0 };
    let origRect = { x: 0, y: 0, w: 0, h: 0 };

    const xInp = createInput('number', '0', 'X', { min: '0' });
    const yInp = createInput('number', '0', 'Y', { min: '0' });
    const wInp = createInput('number', '400', 'Width', { min: '1' });
    const hInp = createInput('number', '400', 'Height', { min: '1' });
    const ratioSel = createSelect([
      { value: 'free', label: 'Free Crop' },
      { value: '1:1', label: '1:1 Square' },
      { value: '16:9', label: '16:9 Wide' },
      { value: '4:3', label: '4:3 Standard' },
      { value: '9:16', label: '9:16 Story' },
    ]);
    const fmtSel = createSelect([
      { value: 'image/png', label: 'PNG' },
      { value: 'image/webp', label: 'WebP' },
      { value: 'image/jpeg', label: 'JPEG' },
    ]);

    const canvas = el('canvas', 'max-w-full rounded-xl border border-slate-200 bg-slate-100 mx-auto block cursor-crosshair dtb-preserve-colors');
    canvas.style.touchAction = 'none';
    const hintText = el('p', 'text-xs text-slate-500 text-center', 'Drag inside the blue frame to reposition, or drag outside to draw a new crop selection (mouse & touch supported).');
    const previewWrap = el('div', 'hidden space-y-2');
    previewWrap.append(hintText, canvas);

    const drawCropOverlay = () => {
      if (!loadedImg) return;
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      const maxDisp = 680;
      dispScale = Math.min(1, maxDisp / iw);
      canvas.width = Math.round(iw * dispScale);
      canvas.height = Math.round(ih * dispScale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);

      const cx = Math.max(0, Math.min(iw - 1, Number(xInp.value) || 0));
      const cy = Math.max(0, Math.min(ih - 1, Number(yInp.value) || 0));
      const cw = Math.max(1, Math.min(iw - cx, Number(wInp.value) || iw));
      const ch = Math.max(1, Math.min(ih - cy, Number(hInp.value) || ih));

      ctx.fillStyle = 'rgba(7, 11, 20, 0.55)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(loadedImg, cx, cy, cw, ch, cx * dispScale, cy * dispScale, cw * dispScale, ch * dispScale);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx * dispScale, cy * dispScale, cw * dispScale, ch * dispScale);
    };

    const getImgCoords = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const ix = ((clientX - r.left) / Math.max(1, r.width)) * (loadedImg?.naturalWidth || canvas.width);
      const iy = ((clientY - r.top) / Math.max(1, r.height)) * (loadedImg?.naturalHeight || canvas.height);
      return {
        x: Math.max(0, Math.min(loadedImg?.naturalWidth || 0, Math.round(ix))),
        y: Math.max(0, Math.min(loadedImg?.naturalHeight || 0, Math.round(iy))),
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (!loadedImg) return;
      canvas.setPointerCapture(e.pointerId);
      const pt = getImgCoords(e.clientX, e.clientY);
      const cx = Number(xInp.value) || 0;
      const cy = Number(yInp.value) || 0;
      const cw = Number(wInp.value) || 0;
      const ch = Number(hInp.value) || 0;
      startPt = pt;
      origRect = { x: cx, y: cy, w: cw, h: ch };
      if (pt.x >= cx && pt.x <= cx + cw && pt.y >= cy && pt.y <= cy + ch) {
        dragMode = 'move';
      } else {
        dragMode = 'draw';
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragMode || !loadedImg) return;
      const pt = getImgCoords(e.clientX, e.clientY);
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      if (dragMode === 'move') {
        const dx = pt.x - startPt.x;
        const dy = pt.y - startPt.y;
        const nx = Math.max(0, Math.min(iw - origRect.w, origRect.x + dx));
        const ny = Math.max(0, Math.min(ih - origRect.h, origRect.y + dy));
        xInp.value = String(Math.round(nx));
        yInp.value = String(Math.round(ny));
      } else {
        let nx = Math.min(startPt.x, pt.x);
        let ny = Math.min(startPt.y, pt.y);
        let nw = Math.max(10, Math.abs(pt.x - startPt.x));
        let nh = Math.max(10, Math.abs(pt.y - startPt.y));
        if (ratioSel.value !== 'free') {
          const [rw, rh] = ratioSel.value.split(':').map(Number);
          nh = Math.round(nw / (rw / rh));
          if (ny + nh > ih) {
            nh = ih - ny;
            nw = Math.round(nh * (rw / rh));
          }
        }
        nx = Math.max(0, Math.min(iw - 10, nx));
        ny = Math.max(0, Math.min(ih - 10, ny));
        xInp.value = String(Math.round(nx));
        yInp.value = String(Math.round(ny));
        wInp.value = String(Math.min(iw - nx, Math.round(nw)));
        hInp.value = String(Math.min(ih - ny, Math.round(nh)));
      }
      drawCropOverlay();
    });

    const endDrag = () => { dragMode = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    const applyRatioPreset = () => {
      if (!loadedImg) return;
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      const val = ratioSel.value;
      if (val === 'free') return drawCropOverlay();
      const [rw, rh] = val.split(':').map(Number);
      const targetRatio = rw / rh;
      let cw = iw;
      let ch = Math.round(iw / targetRatio);
      if (ch > ih) {
        ch = ih;
        cw = Math.round(ih * targetRatio);
      }
      xInp.value = String(Math.floor((iw - cw) / 2));
      yInp.value = String(Math.floor((ih - ch) / 2));
      wInp.value = String(cw);
      hInp.value = String(ch);
      drawCropOverlay();
    };

    const exportCrop = async () => {
      if (!loadedFile || !loadedImg) return alert.showError('Select an image file first.');
      const cx = Math.max(0, Math.round(Number(xInp.value)));
      const cy = Math.max(0, Math.round(Number(yInp.value)));
      const cw = Math.max(1, Math.round(Number(wInp.value)));
      const ch = Math.max(1, Math.round(Number(hInp.value)));
      if (cx + cw > loadedImg.naturalWidth || cy + ch > loadedImg.naturalHeight) {
        return alert.showError(`Crop bounds exceed image dimensions (${loadedImg.naturalWidth} × ${loadedImg.naturalHeight}).`);
      }
      alert.clear();
      try {
        const out = document.createElement('canvas');
        out.width = cw;
        out.height = ch;
        const ctx = out.getContext('2d');
        if (!ctx) return;
        if (fmtSel.value === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
        }
        ctx.drawImage(loadedImg, cx, cy, cw, ch, 0, 0, cw, ch);
        const blob = await canvasToBlob(out, fmtSel.value, 0.92);
        const ext = fmtSel.value === 'image/png' ? 'png' : fmtSel.value === 'image/webp' ? 'webp' : 'jpg';
        triggerBlobDownload(blob, `${sanitizeFilename(loadedFile.name)}-crop.${ext}`, slug, ext);
        alert.showSuccess(`Cropped to ${cw} × ${ch} px and downloaded.`);
        trackToolEvent('tool_complete', slug, { format: ext });
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Failed to crop image.');
      }
    };

    const loadImg = async (file: File) => {
      alert.clear();
      clearUrls();
      try {
        const { img, objectUrl } = await loadImageFromFile(file);
        loadedFile = file;
        loadedImg = img;
        activeObjectUrls.push(objectUrl);
        xInp.value = '0';
        yInp.value = '0';
        wInp.value = String(img.naturalWidth);
        hInp.value = String(img.naturalHeight);
        previewWrap.classList.remove('hidden');
        applyRatioPreset();
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Unable to open image.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image to crop',
      hint: 'Drag directly on image (desktop or touch) or enter exact pixel X / Y / Width / Height',
      onFiles: (files) => void loadImg(files[0]),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(createButton('Try Sample Studio Photo', 'secondary', async () => void loadImg(await fetchSamplePhotoFile())));

    ratioSel.addEventListener('change', applyRatioPreset);
    [xInp, yInp, wInp, hInp].forEach((n) => n.addEventListener('input', drawCropOverlay));

    const grid = el('div', 'mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6');
    grid.append(
      createField('cr-ratio', 'Aspect Preset', ratioSel),
      createField('cr-x', 'X (px)', xInp),
      createField('cr-y', 'Y (px)', yInp),
      createField('cr-w', 'Width (px)', wInp),
      createField('cr-h', 'Height (px)', hInp),
      createField('cr-fmt', 'Format', fmtSel)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Crop & Download', 'primary', () => void exportCrop()),
      createButton('Reset', 'secondary', () => {
        loadedFile = null;
        loadedImg = null;
        previewWrap.classList.add('hidden');
        dz.resetFile();
        clearUrls();
      })
    );
    root.append(dz.root, sampleRow, grid, actions, alert.box, el('div', 'mt-4', ''), previewWrap);
    return;
  }

  if (slug === 'image-color-picker') {
    let loadedImg: HTMLImageElement | null = null;
    const canvas = el('canvas', 'max-w-full rounded-xl border border-slate-200 cursor-crosshair mx-auto block dtb-preserve-colors');
    const swatch = el('div', 'h-12 w-12 rounded-xl border border-slate-300 shrink-0 dtb-preserve-colors');
    const hexOut = createInput('text', '#0284c7', '');
    hexOut.readOnly = true;
    hexOut.className += ' dtb-mono';
    const rgbOut = createInput('text', 'rgb(2, 132, 199)', '');
    rgbOut.readOnly = true;
    rgbOut.className += ' dtb-mono';
    const hslOut = createInput('text', 'hsl(199, 98%, 39%)', '');
    hslOut.readOnly = true;
    hslOut.className += ' dtb-mono';
    const paletteWrap = el('div', 'space-y-2');
    const historyWrap = el('div', 'flex flex-wrap gap-2');

    const setPicked = (r: number, g: number, b: number, a = 255) => {
      const hex = rgbaToHex({ r, g, b, a: a / 255 });
      const { h, s, l } = rgbToHsl(r, g, b);
      hexOut.value = hex;
      rgbOut.value = `rgb(${r}, ${g}, ${b})`;
      hslOut.value = `hsl(${h}, ${s}%, ${l}%)`;
      swatch.style.backgroundColor = hex;
    };

    const extractDominantColors = () => {
      if (!loadedImg) return;
      paletteWrap.innerHTML = '';
      const mini = document.createElement('canvas');
      mini.width = 24;
      mini.height = 24;
      const mctx = mini.getContext('2d')!;
      mctx.drawImage(loadedImg, 0, 0, 24, 24);
      const data = mctx.getImageData(0, 0, 24, 24).data;
      const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const key = `${r},${g},${b}`;
        const prev = buckets.get(key) || { count: 0, r: data[i], g: data[i + 1], b: data[i + 2] };
        prev.count++;
        buckets.set(key, prev);
      }
      const top = [...buckets.values()].sort((a, b) => b.count - a.count).slice(0, 8);
      if (top.length > 0) {
        const row = el('div', 'flex flex-wrap gap-2 items-center');
        row.append(el('span', 'text-xs font-semibold text-slate-600', 'Extracted Palette:'));
        top.forEach((c) => {
          const hex = rgbaToHex({ r: c.r, g: c.g, b: c.b, a: 1 });
          const btn = el('button', 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dtb-mono');
          btn.type = 'button';
          const dot = el('span', 'h-3.5 w-3.5 rounded-sm border border-slate-300 dtb-preserve-colors');
          dot.style.backgroundColor = hex;
          btn.append(dot, el('span', 'text-slate-800', hex.toUpperCase()));
          btn.addEventListener('click', () => setPicked(c.r, c.g, c.b));
          row.append(btn);
        });
        paletteWrap.append(row);
      }
    };

    const pickAt = (clientX: number, clientY: number) => {
      if (!loadedImg) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(((clientX - rect.left) / rect.width) * canvas.width)));
      const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(((clientY - rect.top) / rect.height) * canvas.height)));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
      setPicked(r, g, b, a);
      const hex = hexOut.value;

      const chip = el('button', 'h-8 w-8 rounded-lg border border-slate-300 shadow-xs dtb-preserve-colors');
      chip.type = 'button';
      chip.title = hex;
      chip.style.backgroundColor = hex;
      chip.addEventListener('click', () => setPicked(r, g, b, a));
      historyWrap.prepend(chip);
      if (historyWrap.children.length > 16) historyWrap.lastChild?.remove();
      trackToolEvent('tool_complete', slug);
    };

    canvas.addEventListener('click', (e) => pickAt(e.clientX, e.clientY));

    const loadImg = async (file: File) => {
      alert.clear();
      clearUrls();
      try {
        const { img, objectUrl } = await loadImageFromFile(file);
        loadedImg = img;
        activeObjectUrls.push(objectUrl);
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx?.drawImage(img, 0, 0);
        canvas.classList.remove('hidden');
        extractDominantColors();
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Unable to decode image.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image or click to pick pixel colors',
      hint: 'Auto-extracts top palette colors + click/tap anywhere on the image to sample HEX, RGB, HSL',
      onFiles: (files) => void loadImg(files[0]),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(createButton('Try Sample Studio Photo', 'secondary', async () => void loadImg(await fetchSamplePhotoFile())));

    swatch.style.backgroundColor = '#0284c7';
    const readout = el('div', 'mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end');
    const swWrap = el('div', 'flex items-center gap-3');
    swWrap.append(swatch, createCopyButton(() => hexOut.value, slug, 'Copy HEX'));
    readout.append(
      swWrap,
      createField('cp-hex', 'HEX', hexOut),
      createField('cp-rgb', 'RGB', rgbOut),
      createField('cp-hsl', 'HSL', hslOut)
    );
    canvas.classList.add('hidden');
    root.append(dz.root, sampleRow, alert.box, el('div', 'mt-4', ''), canvas, el('div', 'mt-3', ''), paletteWrap, readout, el('div', 'mt-3', ''), historyWrap);
    return;
  }

  if (slug === 'favicon-generator') {
    let loadedImg: HTMLImageElement | null = null;
    const bgInp = createInput('color', '#ffffff');
    bgInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const { wrap: padW, input: padCb } = createCheckbox('Add square background padding (prevents rectangular logo distortion)', true);
    const sizes = [16, 32, 180, 192, 512];

    const renderPngSize = async (img: HTMLImageElement, size: number): Promise<Blob> => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d')!;
      if (padCb.checked) {
        ctx.fillStyle = bgInp.value || '#ffffff';
        ctx.fillRect(0, 0, size, size);
        const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight) * 0.88;
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      } else {
        ctx.drawImage(img, 0, 0, size, size);
      }
      return canvasToBlob(c, 'image/png');
    };

    const generateAll = async () => {
      if (!loadedImg) return;
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();

      try {
        const pngBlobs: Array<{ size: number; blob: Blob; fname: string }> = [];
        for (const s of sizes) {
          const fname = s === 180 ? 'apple-touch-icon.png' : `favicon-${s}x${s}.png`;
          pngBlobs.push({ size: s, blob: await renderPngSize(loadedImg, s), fname });
        }
        const icoInputs = await Promise.all(
          pngBlobs
            .filter((x) => x.size === 16 || x.size === 32)
            .map(async (x) => ({
              width: x.size,
              height: x.size,
              pngBytes: new Uint8Array(await x.blob.arrayBuffer()),
            }))
        );
        const icoBytes = buildIcoFromPngBuffers(icoInputs);
        const icoBlob = new Blob([icoBytes as BlobPart], { type: 'image/x-icon' });

        const zipEntries: Array<{ name: string; data: Uint8Array }> = [{ name: 'favicon.ico', data: icoBytes }];
        for (const item of pngBlobs) {
          zipEntries.push({ name: item.fname, data: new Uint8Array(await item.blob.arrayBuffer()) });
        }
        const manifest = JSON.stringify({
          icons: [
            { src: '/favicon-192x192.png', type: 'image/png', sizes: '192x192' },
            { src: '/favicon-512x512.png', type: 'image/png', sizes: '512x512' },
          ],
        }, null, 2);
        zipEntries.push({ name: 'site.webmanifest', data: new TextEncoder().encode(manifest) });

        const cards = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6');
        const icoCard = el('div', 'rounded-xl border border-sky-200 bg-sky-50 p-3 text-center space-y-2');
        icoCard.append(
          el('p', 'text-xs font-bold text-slate-900', 'favicon.ico'),
          el('p', 'text-[11px] text-slate-600', '16px + 32px'),
          createButton('Download .ico', 'primary', () => triggerBlobDownload(icoBlob, 'favicon.ico', slug, 'ico'))
        );
        cards.append(icoCard);

        for (const item of pngBlobs) {
          const url = URL.createObjectURL(item.blob);
          activeObjectUrls.push(url);
          const card = el('div', 'rounded-xl border border-slate-200 bg-white p-3 text-center space-y-2');
          const thumb = el('img', 'mx-auto h-10 w-10 rounded border border-slate-200 object-contain dtb-preserve-colors');
          thumb.src = url;
          thumb.alt = `${item.size}px favicon preview`;
          card.append(
            thumb,
            el('p', 'text-xs font-semibold text-slate-800', `${item.size}×${item.size}`),
            createButton('PNG', 'secondary', () => triggerBlobDownload(item.blob, item.fname, slug, 'png'))
          );
          cards.append(card);
        }

        const snippetTa = createTextarea(4, '', true);
        snippetTa.readOnly = true;
        snippetTa.value = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`;

        const btnsRow = el('div', 'flex flex-wrap gap-2');
        btnsRow.append(
          createButton('Download Full Favicon Pack (.zip)', 'primary', () => {
            triggerBlobDownload(buildZipArchive(zipEntries), 'digitoolbay-favicons.zip', slug, 'zip');
          }),
          createCopyButton(() => snippetTa.value, slug, 'Copy HTML Tags')
        );

        stageWrap.append(cards, createField('fav-html', 'HTML <head> Tags', snippetTa), btnsRow);
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Failed to build favicon pack.');
      }
    };

    const loadImg = async (file: File) => {
      alert.clear();
      try {
        const { img, objectUrl } = await loadImageFromFile(file);
        loadedImg = img;
        activeObjectUrls.push(objectUrl);
        await generateAll();
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Could not open image.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop your square logo or icon',
      hint: 'Generates favicon.ico, PNG sizes 16/32/180/192/512px, site.webmanifest, and full ZIP locally',
      onFiles: (files) => void loadImg(files[0]),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(createButton('Try Sample Studio Photo', 'secondary', async () => void loadImg(await fetchSamplePhotoFile())));

    const optBar = el('div', 'mt-4 flex flex-wrap items-center gap-4');
    optBar.append(createField('fav-bg', 'Padding Background', bgInp), padW);

    [bgInp, padCb].forEach((n) => n.addEventListener('change', () => void generateAll()));
    root.append(dz.root, sampleRow, optBar, alert.box, stageWrap);
    return;
  }

  if (slug === 'image-to-base64-converter') {
    const outTa = createTextarea(6, 'Base64 / Data URI output...', true);
    outTa.readOnly = true;
    const modeSel = createSelect([
      { value: 'datauri', label: 'Data URI (data:image/...;base64,...)' },
      { value: 'raw', label: 'Raw Base64 String Only' },
      { value: 'html', label: 'HTML <img> Tag' },
      { value: 'css', label: 'CSS background-image: url(...)' },
    ]);
    let lastDataUri = '';

    const updateOutput = () => {
      if (!lastDataUri) return;
      const raw = lastDataUri.split(',')[1] || '';
      if (modeSel.value === 'raw') outTa.value = raw;
      else if (modeSel.value === 'html') outTa.value = `<img src="${lastDataUri}" alt="Embedded image" />`;
      else if (modeSel.value === 'css') outTa.value = `background-image: url("${lastDataUri}");`;
      else outTa.value = lastDataUri;
    };

    const loadFile = (f: File) => {
      alert.clear();
      stageWrap.innerHTML = '';
      const reader = new FileReader();
      reader.onload = () => {
        lastDataUri = String(reader.result || '');
        updateOutput();
        const thumb = el('img', 'max-h-36 rounded-xl border border-slate-200 mx-auto dtb-preserve-colors');
        thumb.src = lastDataUri;
        thumb.alt = f.name;
        stageWrap.append(
          createStatGrid([
            { label: 'Original File', value: formatBytes(f.size) },
            { label: 'Data URI Length', value: formatBytes(lastDataUri.length) },
            { label: 'MIME Type', value: f.type || 'unknown' },
          ]),
          thumb
        );
        trackToolEvent('tool_complete', slug);
      };
      reader.onerror = () => alert.showError('Failed to read image file.');
      reader.readAsDataURL(f);
    };

    const dz = createDropzone({
      accept: 'image/*',
      maxSizeBytes: 10 * 1024 * 1024,
      label: 'Drop an image to convert to Base64',
      hint: 'Best for icons/logos under 100 KB; max 10 MB locally via FileReader',
      onFiles: (files) => loadFile(files[0]),
      onError: (msg) => alert.showError(msg),
    });

    const sampleRow = el('div', 'mt-2 flex justify-end');
    sampleRow.append(createButton('Try Sample Studio Photo', 'secondary', async () => loadFile(await fetchSamplePhotoFile())));

    modeSel.addEventListener('change', updateOutput);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        lastDataUri = '';
        outTa.value = '';
        stageWrap.innerHTML = '';
        dz.resetFile();
      })
    );
    root.append(dz.root, sampleRow, el('div', 'mt-4', ''), createField('i2b-mode', 'Output Format', modeSel), el('div', 'mt-3', ''), createField('i2b-out', 'Encoded Output', outTa), actions, alert.box, stageWrap);
    return;
  }

  // 40. Image Metadata Viewer
  const inspectFile = async (file: File) => {
    alert.clear();
    stageWrap.innerHTML = '';
    clearUrls();
    try {
      const buffer = await file.arrayBuffer();
      const { img, objectUrl } = await loadImageFromFile(file);
      activeObjectUrls.push(objectUrl);

      const exif = extractJpegExif(buffer, file.type);
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      stageWrap.append(
        createStatGrid([
          { label: 'File Name', value: file.name },
          { label: 'File Size', value: formatBytes(file.size) },
          { label: 'MIME Type', value: file.type || 'Unknown' },
          { label: 'Dimensions', value: `${w} × ${h} px` },
          { label: 'Megapixels', value: `${formatNumber((w * h) / 1_000_000, 2)} MP` },
          { label: 'Last Modified', value: new Date(file.lastModified).toISOString().slice(0, 10) },
        ])
      );

      const exifBox = el('div', 'rounded-xl border border-slate-200 bg-white p-4 space-y-2');
      exifBox.append(el('h3', 'text-sm font-bold text-slate-900', 'JPEG EXIF Inspection'));
      if (exif.reason) {
        exifBox.append(el('p', 'text-xs text-slate-600', exif.reason));
      }
      const entries = Object.entries(exif.tags);
      if (entries.length > 0) {
        const dl = el('dl', 'grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs');
        for (const [k, v] of entries) {
          const row = el('div', 'flex justify-between gap-2 border-b border-slate-100 py-1.5');
          row.append(el('dt', 'font-semibold text-slate-700', k), el('dd', 'dtb-mono text-slate-900', v));
          dl.append(row);
        }
        exifBox.append(dl);
      }

      const stripBtn = createButton('Strip All EXIF & Download Clean Copy', 'primary', async () => {
        try {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d')!;
          ctx.drawImage(img, 0, 0);
          const mime = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
          const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
          const cleanBlob = await canvasToBlob(c, mime, 0.92);
          triggerBlobDownload(cleanBlob, `${sanitizeFilename(file.name)}-no-exif.${ext}`, slug, ext);
          alert.showSuccess('Downloaded clean copy with all EXIF & GPS headers stripped.');
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Could not strip metadata.');
        }
      });

      stageWrap.append(exifBox, stripBtn);
      trackToolEvent('tool_complete', slug);
    } catch (err) {
      alert.showError(err instanceof Error ? err.message : 'Unable to inspect image metadata.');
    }
  };

  const dz = createDropzone({
    accept: 'image/*',
    label: 'Drop an image to inspect local file & JPEG EXIF metadata',
    hint: 'Reads file size, MIME type, dimensions, and JPEG APP1 EXIF tags locally + lets you strip EXIF cleanly',
    onFiles: (files) => void inspectFile(files[0]),
    onError: (msg) => alert.showError(msg),
  });
  const sampleRow = el('div', 'mt-2 flex justify-end');
  sampleRow.append(createButton('Try Sample Studio Photo', 'secondary', async () => void inspectFile(await fetchSamplePhotoFile())));
  root.append(dz.root, sampleRow, alert.box, stageWrap);
}
