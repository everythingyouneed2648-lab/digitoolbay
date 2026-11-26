import { buildIcoFromPngBuffers, extractJpegExif } from '../../utils/tools/image';
import { rgbaToHex, rgbToHsl } from '../../utils/tools/webdesign';
import { formatBytes, formatNumber, sanitizeFilename } from '../../utils/validation';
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
    let loadedFile: File | null = null;
    let loadedImg: HTMLImageElement | null = null;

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
    const qualityLbl = el('span', 'text-xs font-mono text-slate-600', '82%');
    const bgColorInp = createInput('color', '#ffffff');
    bgColorInp.className = 'h-11 w-20 cursor-pointer rounded-lg border border-slate-300 bg-white p-1';
    const bgWrap = createField('img-bg', 'Transparency Fill Color (for JPEG)', bgColorInp);

    const updateControlVisibility = () => {
      const fmt = formatSel.value;
      qualityInp.disabled = fmt === 'image/png';
      bgWrap.classList.toggle('hidden', fmt !== 'image/jpeg');
    };

    const processImage = async () => {
      if (!loadedFile || !loadedImg) return;
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();
      updateControlVisibility();

      const fmt = formatSel.value;
      const q = Number(qualityInp.value) / 100;
      const w = loadedImg.naturalWidth || loadedImg.width || 1;
      const h = loadedImg.naturalHeight || loadedImg.height || 1;

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return alert.showError('Canvas 2D context unavailable.');

      if (fmt === 'image/jpeg') {
        ctx.fillStyle = bgColorInp.value || '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(loadedImg, 0, 0, w, h);

      try {
        const outBlob = await canvasToBlob(canvas, fmt, fmt === 'image/png' ? undefined : q);
        const outUrl = URL.createObjectURL(outBlob);
        activeObjectUrls.push(outUrl);

        const ext = fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg';
        const diff = loadedFile.size - outBlob.size;
        const pct = loadedFile.size > 0 ? Math.round((diff / loadedFile.size) * 100) : 0;

        stageWrap.append(
          createStatGrid([
            { label: 'Original Size', value: formatBytes(loadedFile.size) },
            { label: 'Output Size', value: formatBytes(outBlob.size) },
            { label: 'Change', value: diff >= 0 ? `-${pct}% saved` : `+${Math.abs(pct)}% larger` },
            { label: 'Dimensions', value: `${w} × ${h} px` },
          ])
        );

        if (fmt === 'image/png' && outBlob.size > loadedFile.size) {
          stageWrap.append(
            el('p', 'text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2', 'Note: PNG is lossless, so converting a lossy JPEG to PNG typically increases file size without restoring lost photo detail.')
          );
        }

        const preview = el('img', 'max-h-72 rounded-xl border border-slate-200 bg-slate-100 object-contain mx-auto');
        preview.src = outUrl;
        preview.alt = 'Processed output image preview';

        const dlRow = el('div', 'flex flex-wrap gap-2');
        dlRow.append(
          createButton(`Download .${ext}`, 'primary', () => {
            triggerBlobDownload(outBlob, `${sanitizeFilename(loadedFile!.name)}.${ext}`, slug, ext);
          }),
          createButton('Reset', 'secondary', () => {
            loadedFile = null;
            loadedImg = null;
            dz.resetFile();
            stageWrap.innerHTML = '';
            clearUrls();
          })
        );
        stageWrap.append(preview, dlRow);
        trackToolEvent('tool_complete', slug, { format: ext });
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Image conversion failed.');
      }
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image here or click to choose a file',
      hint: 'Supports JPG, PNG, WebP, GIF, BMP, SVG up to 50 MB — processed 100% locally',
      onFiles: async (files) => {
        alert.clear();
        clearUrls();
        try {
          const { img, objectUrl } = await loadImageFromFile(files[0]);
          loadedFile = files[0];
          loadedImg = img;
          activeObjectUrls.push(objectUrl);
          await processImage();
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Failed to open image.');
        }
      },
      onError: (msg) => alert.showError(msg),
    });

    const controls = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3');
    const qRow = el('div', 'flex items-center gap-3');
    qRow.append(qualityInp, qualityLbl);
    controls.append(
      createField('img-fmt', 'Output Format', formatSel),
      createField('img-q', 'Quality (JPEG/WebP)', qRow),
      bgWrap
    );
    updateControlVisibility();

    qualityInp.addEventListener('input', () => {
      qualityLbl.textContent = `${qualityInp.value}%`;
    });
    [formatSel, qualityInp, bgColorInp].forEach((n) => n.addEventListener('change', () => void processImage()));
    root.append(dz.root, controls, alert.box, stageWrap);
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

      const imgPrev = el('img', 'max-h-72 rounded-xl border border-slate-200 bg-slate-100 mx-auto');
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
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image to resize',
      hint: 'Supports JPG, PNG, WebP, GIF, SVG — 100% browser Canvas scaling',
      onFiles: async (files) => {
        alert.clear();
        clearUrls();
        try {
          const { img, objectUrl } = await loadImageFromFile(files[0]);
          loadedFile = files[0];
          loadedImg = img;
          activeObjectUrls.push(objectUrl);
          aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          wInp.value = String(img.naturalWidth);
          hInp.value = String(img.naturalHeight);
          await resizeNow();
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Unable to load image.');
        }
      },
      onError: (msg) => alert.showError(msg),
    });

    const grid = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(createField('rs-w', 'Width (px)', wInp), createField('rs-h', 'Height (px)', hInp), createField('rs-fmt', 'Output Format', fmtSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Resize Image', 'primary', () => void resizeNow()),
      createButton('50% Half Size', 'secondary', () => {
        if (!loadedImg) return;
        wInp.value = String(Math.max(1, Math.round(loadedImg.naturalWidth * 0.5)));
        hInp.value = String(Math.max(1, Math.round(loadedImg.naturalHeight * 0.5)));
        void resizeNow();
      }),
      createButton('Reset', 'secondary', () => {
        loadedFile = null;
        loadedImg = null;
        dz.resetFile();
        stageWrap.innerHTML = '';
        clearUrls();
      })
    );
    root.append(dz.root, grid, el('div', 'mt-3'), lockW, actions, alert.box, stageWrap);
    return;
  }

  if (slug === 'image-cropper') {
    let loadedFile: File | null = null;
    let loadedImg: HTMLImageElement | null = null;

    const xInp = createInput('number', '0', 'X', { min: '0' });
    const yInp = createInput('number', '0', 'Y', { min: '0' });
    const wInp = createInput('number', '400', 'Width', { min: '1' });
    const hInp = createInput('number', '400', 'Height', { min: '1' });
    const ratioSel = createSelect([
      { value: 'free', label: 'Free Crop' },
      { value: '1:1', label: '1:1 Square' },
      { value: '16:9', label: '16:9 Landscape' },
      { value: '4:3', label: '4:3 Standard' },
      { value: '9:16', label: '9:16 Vertical' },
    ]);
    const fmtSel = createSelect([
      { value: 'image/png', label: 'PNG (Preserves Transparency)' },
      { value: 'image/webp', label: 'WebP' },
      { value: 'image/jpeg', label: 'JPEG' },
    ]);

    const canvas = el('canvas', 'max-w-full rounded-xl border border-slate-200 bg-slate-100 mx-auto block');
    const previewWrap = el('div', 'hidden space-y-4');
    previewWrap.append(canvas);

    const drawCropOverlay = () => {
      if (!loadedImg) return;
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      const maxDisp = 600;
      const scale = Math.min(1, maxDisp / iw);
      canvas.width = Math.round(iw * scale);
      canvas.height = Math.round(ih * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);

      const cx = Math.max(0, Math.min(iw - 1, Number(xInp.value) || 0));
      const cy = Math.max(0, Math.min(ih - 1, Number(yInp.value) || 0));
      const cw = Math.max(1, Math.min(iw - cx, Number(wInp.value) || iw));
      const ch = Math.max(1, Math.min(ih - cy, Number(hInp.value) || ih));

      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(loadedImg, cx, cy, cw, ch, cx * scale, cy * scale, cw * scale, ch * scale);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx * scale, cy * scale, cw * scale, ch * scale);
    };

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
      trackToolEvent('tool_complete', slug, { format: ext });
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image to crop',
      hint: 'Adjust aspect presets or exact pixel X / Y / Width / Height locally',
      onFiles: async (files) => {
        alert.clear();
        clearUrls();
        try {
          const { img, objectUrl } = await loadImageFromFile(files[0]);
          loadedFile = files[0];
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
      },
      onError: (msg) => alert.showError(msg),
    });

    ratioSel.addEventListener('change', applyRatioPreset);
    [xInp, yInp, wInp, hInp].forEach((n) => n.addEventListener('input', drawCropOverlay));

    const grid = el('div', 'mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6');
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
    root.append(dz.root, grid, actions, alert.box, el('div', 'mt-4'), previewWrap);
    return;
  }

  if (slug === 'image-color-picker') {
    let loadedImg: HTMLImageElement | null = null;
    const canvas = el('canvas', 'max-w-full rounded-xl border border-slate-200 cursor-crosshair mx-auto block');
    const swatch = el('div', 'h-12 w-12 rounded-xl border border-slate-300 shrink-0');
    const hexOut = createInput('text', '#0284c7', '');
    hexOut.readOnly = true;
    hexOut.className += ' dtb-mono';
    const rgbOut = createInput('text', 'rgb(2, 132, 199)', '');
    rgbOut.readOnly = true;
    rgbOut.className += ' dtb-mono';
    const hslOut = createInput('text', 'hsl(199, 98%, 39%)', '');
    hslOut.readOnly = true;
    hslOut.className += ' dtb-mono';
    const historyWrap = el('div', 'flex flex-wrap gap-2');

    const pickAt = (clientX: number, clientY: number) => {
      if (!loadedImg) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(((clientX - rect.left) / rect.width) * canvas.width)));
      const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(((clientY - rect.top) / rect.height) * canvas.height)));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
      const hex = rgbaToHex({ r, g, b, a: a / 255 });
      const { h, s, l } = rgbToHsl(r, g, b);
      hexOut.value = hex;
      rgbOut.value = `rgb(${r}, ${g}, ${b})`;
      hslOut.value = `hsl(${h}, ${s}%, ${l}%)`;
      swatch.style.backgroundColor = hex;

      const chip = el('button', 'h-8 w-8 rounded-lg border border-slate-300 shadow-xs');
      chip.type = 'button';
      chip.title = hex;
      chip.style.backgroundColor = hex;
      chip.addEventListener('click', () => {
        hexOut.value = hex;
        rgbOut.value = `rgb(${r}, ${g}, ${b})`;
        hslOut.value = `hsl(${h}, ${s}%, ${l}%)`;
        swatch.style.backgroundColor = hex;
      });
      historyWrap.prepend(chip);
      if (historyWrap.children.length > 16) historyWrap.lastChild?.remove();
      trackToolEvent('tool_complete', slug);
    };

    canvas.addEventListener('click', (e) => pickAt(e.clientX, e.clientY));

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop an image or click to pick pixel colors',
      hint: 'Click or tap anywhere on the loaded image to sample HEX, RGB, and HSL',
      onFiles: async (files) => {
        alert.clear();
        clearUrls();
        try {
          const { img, objectUrl } = await loadImageFromFile(files[0]);
          loadedImg = img;
          activeObjectUrls.push(objectUrl);
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx?.drawImage(img, 0, 0);
          canvas.classList.remove('hidden');
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Unable to decode image.');
        }
      },
      onError: (msg) => alert.showError(msg),
    });

    swatch.style.backgroundColor = '#0284c7';
    const readout = el('div', 'mt-4 flex flex-wrap items-end gap-3');
    readout.append(
      swatch,
      createField('cp-hex', 'HEX', hexOut),
      createField('cp-rgb', 'RGB', rgbOut),
      createField('cp-hsl', 'HSL', hslOut),
      createCopyButton(() => hexOut.value, slug, 'Copy HEX')
    );
    canvas.classList.add('hidden');
    root.append(dz.root, alert.box, el('div', 'mt-4'), canvas, readout, el('div', 'mt-3'), historyWrap);
    return;
  }

  if (slug === 'favicon-generator') {
    let loadedImg: HTMLImageElement | null = null;
    const bgInp = createInput('color', '#ffffff');
    bgInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1';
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

      const pngBlobs: Array<{ size: number; blob: Blob }> = [];
      for (const s of sizes) {
        pngBlobs.push({ size: s, blob: await renderPngSize(loadedImg, s) });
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
        const thumb = el('img', 'mx-auto h-10 w-10 rounded border border-slate-200 object-contain');
        thumb.src = url;
        thumb.alt = `${item.size}px favicon preview`;
        const fname = item.size === 180 ? 'apple-touch-icon.png' : `favicon-${item.size}x${item.size}.png`;
        card.append(
          thumb,
          el('p', 'text-xs font-semibold text-slate-800', `${item.size}×${item.size}`),
          createButton('PNG', 'secondary', () => triggerBlobDownload(item.blob, fname, slug, 'png'))
        );
        cards.append(card);
      }

      const snippetTa = createTextarea(5, '', true);
      snippetTa.readOnly = true;
      snippetTa.value = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`;

      stageWrap.append(cards, createField('fav-html', 'HTML <head> Tags', snippetTa), createCopyButton(() => snippetTa.value, slug, 'Copy HTML Tags'));
      trackToolEvent('tool_complete', slug);
    };

    const dz = createDropzone({
      accept: 'image/*',
      label: 'Drop your square logo or icon',
      hint: 'Generates favicon.ico (16+32px) and PNG sizes 16, 32, 180, 192, 512px locally',
      onFiles: async (files) => {
        alert.clear();
        try {
          const { img, objectUrl } = await loadImageFromFile(files[0]);
          loadedImg = img;
          activeObjectUrls.push(objectUrl);
          await generateAll();
        } catch (err) {
          alert.showError(err instanceof Error ? err.message : 'Could not open image.');
        }
      },
      onError: (msg) => alert.showError(msg),
    });

    [bgInp, padCb].forEach((n) => n.addEventListener('change', () => void generateAll()));
    root.append(dz.root, el('div', 'mt-4 flex flex-wrap items-center gap-4'), createField('fav-bg', 'Padding Background', bgInp), padW, alert.box, stageWrap);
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

    const dz = createDropzone({
      accept: 'image/*',
      maxSizeBytes: 10 * 1024 * 1024,
      label: 'Drop an image to convert to Base64',
      hint: 'Best for icons/logos under 100 KB; max 10 MB locally via FileReader',
      onFiles: (files) => {
        alert.clear();
        stageWrap.innerHTML = '';
        const f = files[0];
        const reader = new FileReader();
        reader.onload = () => {
          lastDataUri = String(reader.result || '');
          updateOutput();
          stageWrap.append(
            createStatGrid([
              { label: 'Original File', value: formatBytes(f.size) },
              { label: 'Data URI Length', value: formatBytes(lastDataUri.length) },
              { label: 'MIME Type', value: f.type || 'unknown' },
            ])
          );
          trackToolEvent('tool_complete', slug);
        };
        reader.onerror = () => alert.showError('Failed to read image file.');
        reader.readAsDataURL(f);
      },
      onError: (msg) => alert.showError(msg),
    });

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
    root.append(dz.root, el('div', 'mt-4'), createField('i2b-mode', 'Output Format', modeSel), el('div', 'mt-3'), createField('i2b-out', 'Encoded Output', outTa), actions, alert.box, stageWrap);
    return;
  }

  // 40. Image Metadata Viewer
  const dz = createDropzone({
    accept: 'image/*',
    label: 'Drop an image to inspect local file & JPEG EXIF metadata',
    hint: 'Reads file size, MIME type, dimensions, and JPEG APP1 EXIF tags locally with zero upload',
    onFiles: async (files) => {
      alert.clear();
      stageWrap.innerHTML = '';
      clearUrls();
      const file = files[0];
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
        stageWrap.append(exifBox);
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Unable to inspect image metadata.');
      }
    },
    onError: (msg) => alert.showError(msg),
  });
  root.append(dz.root, alert.box, stageWrap);
}
