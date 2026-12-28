import {
  convertRadix,
  convertTemperature,
  convertUnit,
  csvToJson,
  formatUtcOffsetLabel,
  getAllTimeZones,
  getTimeZoneOffsetMinutes,
  intToRoman,
  jsonToCsv,
  localWallTimeToUtcDate,
  numberToWords,
  romanToInt,
  UNIT_CATALOG,
  type RadixType,
  type TempScale,
  type UnitCategory,
} from '../../utils/tools/converters';
import { calculateContrastRatio } from '../../utils/tools/webdesign';
import { formatNumber, parseFiniteNumber } from '../../utils/validation';
import {
  createAlertBox,
  createButton,
  createCheckbox,
  createCopyButton,
  createField,
  createInput,
  createSelect,
  createStatGrid,
  createTextarea,
  el,
  trackToolEvent,
  triggerBlobDownload,
} from '../ui-helpers';

export function mountConverterTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'unit-converter') {
    const catSel = createSelect(
      (Object.keys(UNIT_CATALOG) as UnitCategory[]).map((k) => ({ value: k, label: UNIT_CATALOG[k].label }))
    );
    const valInp = createInput('number', '10', 'Enter value', { step: 'any' });
    const fromSel = createSelect([]);
    const toSel = createSelect([]);

    const populateUnits = () => {
      const units = UNIT_CATALOG[catSel.value as UnitCategory].units;
      [fromSel, toSel].forEach((sel) => {
        sel.innerHTML = '';
        units.forEach((u) => {
          const o = el('option', '', u.label);
          o.value = u.id;
          sel.append(o);
        });
      });
      if (units.length > 1) toSel.selectedIndex = 1;
    };

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const val = parseFiniteNumber(valInp.value);
      if (val === null) return alert.showError('Enter a valid number to convert.');
      const cat = catSel.value as UnitCategory;
      const res = convertUnit(cat, val, fromSel.value, toSel.value);
      if (!res.ok) return alert.showError(res.error);
      const formatted = formatNumber(res.value, 8);
      outputWrap.dataset.copyValue = `${formatted} ${toSel.value}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Converted Result', value: `${formatted} (${toSel.value})` },
        ])
      );

      // Simultaneous all-unit table for instant comparison
      const allStats = UNIT_CATALOG[cat].units
        .filter((u) => u.id !== fromSel.value)
        .map((u) => {
          const r = convertUnit(cat, val, fromSel.value, u.id);
          return { label: u.label, value: r.ok ? formatNumber(r.value, 6) : '—' };
        });
      outputWrap.append(el('p', 'text-xs font-semibold text-slate-600', 'All Equivalent Units'), createStatGrid(allStats));
      trackToolEvent('tool_complete', slug);
    };

    catSel.addEventListener('change', () => {
      populateUnits();
      run();
    });
    populateUnits();
    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');
    grid.append(
      createField('uc-cat', 'Measurement Category', catSel),
      createField('uc-val', 'Value', valInp),
      createField('uc-from', 'From Unit', fromSel),
      createField('uc-to', 'To Unit', toSel)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert', 'primary', run),
      createButton('Swap Units', 'secondary', () => {
        const tmp = fromSel.value;
        fromSel.value = toSel.value;
        toSel.value = tmp;
        run();
      }),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug)
    );
    [valInp, fromSel, toSel].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'temperature-converter') {
    const valInp = createInput('number', '37', 'Temperature', { step: 'any' });
    const scaleSel = createSelect([
      { value: 'C', label: 'Celsius (°C)' },
      { value: 'F', label: 'Fahrenheit (°F)' },
      { value: 'K', label: 'Kelvin (K)' },
      { value: 'R', label: 'Rankine (°R)' },
    ]);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const val = parseFiniteNumber(valInp.value);
      if (val === null) return alert.showError('Enter a numeric temperature.');
      const res = convertTemperature(val, scaleSel.value as TempScale);
      if (!res.ok) return alert.showError(res.error);
      outputWrap.dataset.copyValue = `${formatNumber(res.celsius, 4)} °C = ${formatNumber(res.fahrenheit, 4)} °F = ${formatNumber(res.kelvin, 4)} K`;
      outputWrap.append(
        createStatGrid([
          { label: 'Celsius (°C)', value: `${formatNumber(res.celsius, 4)} °C` },
          { label: 'Fahrenheit (°F)', value: `${formatNumber(res.fahrenheit, 4)} °F` },
          { label: 'Kelvin (K)', value: `${formatNumber(res.kelvin, 4)} K` },
          { label: 'Rankine (°R)', value: `${formatNumber(res.rankine, 4)} °R` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const presets = el('div', 'mt-3 flex flex-wrap items-center gap-2');
    [
      { label: 'Water Freezes (0°C)', val: '0', s: 'C' },
      { label: 'Human Body (37°C)', val: '37', s: 'C' },
      { label: 'Equal Point (-40°)', val: '-40', s: 'C' },
      { label: 'Water Boils (100°C)', val: '100', s: 'C' },
    ].forEach((p) =>
      presets.append(
        createButton(p.label, 'secondary', () => {
          valInp.value = p.val;
          scaleSel.value = p.s;
          run();
        })
      )
    );

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('tc-val', 'Value', valInp), createField('tc-scale', 'Input Scale', scaleSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert Temperature', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        valInp.value = '37';
        scaleSel.value = 'C';
        run();
      })
    );
    [valInp, scaleSel].forEach((n) => n.addEventListener('input', run));
    root.append(grid, presets, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'time-zone-converter') {
    const allZones = getAllTimeZones();
    const nowLocal = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const defaultDt = `${nowLocal.getFullYear()}-${pad(nowLocal.getMonth() + 1)}-${pad(nowLocal.getDate())}T09:00`;
    const dtInp = createInput('datetime-local', defaultDt);
    const fromSel = createSelect(allZones.map((z) => ({ value: z.id, label: z.label })), 'America/New_York');
    const toSel = createSelect(allZones.map((z) => ({ value: z.id, label: z.label })), 'Asia/Kolkata');

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const instant = localWallTimeToUtcDate(dtInp.value, fromSel.value);
      if (!instant) return alert.showError('Select a valid date and time.');
      const fmt = (tz: string) =>
        new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          dateStyle: 'full',
          timeStyle: 'short',
        }).format(instant);
      const offFrom = getTimeZoneOffsetMinutes(instant, fromSel.value);
      const offTo = getTimeZoneOffsetMinutes(instant, toSel.value);
      const diffHours = (offTo - offFrom) / 60;
      const targetStr = fmt(toSel.value);
      outputWrap.dataset.copyValue = `${targetStr} (${toSel.value}, ${formatUtcOffsetLabel(offTo)})`;
      outputWrap.append(
        createStatGrid([
          { label: `Source (${formatUtcOffsetLabel(offFrom)})`, value: fmt(fromSel.value) },
          { label: `Target (${formatUtcOffsetLabel(offTo)})`, value: targetStr },
          { label: 'Offset Difference', value: `${diffHours >= 0 ? '+' : ''}${formatNumber(diffHours, 2)} hours` },
          { label: 'UTC Equivalent', value: instant.toISOString().replace('T', ' ').slice(0, 16) + ' UTC' },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('tz-dt', 'Date & Wall Time', dtInp),
      createField('tz-from', `From IANA Zone (${allZones.length} zones)`, fromSel),
      createField('tz-to', 'To IANA Zone', toSel)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert Time', 'primary', run),
      createButton('Swap Zones', 'secondary', () => {
        const t = fromSel.value;
        fromSel.value = toSel.value;
        toSel.value = t;
        run();
      }),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug)
    );
    [dtInp, fromSel, toSel].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'qr-code-generator') {
    const typeSel = createSelect([
      { value: 'text', label: 'URL or Plain Text' },
      { value: 'wifi', label: 'Wi-Fi Network Login' },
      { value: 'email', label: 'Email (mailto:)' },
      { value: 'phone', label: 'Phone Call (tel:)' },
    ]);
    const contentTa = createTextarea(3, 'Enter URL, plain text, or Wi-Fi payload...', false);
    contentTa.value = 'https://digitoolbay.com';

    const wifiSsid = createInput('text', 'GuestWiFi', 'Network Name (SSID)');
    const wifiPass = createInput('text', 'StrongPass2026', 'Wi-Fi Password');
    const wifiSec = createSelect([
      { value: 'WPA', label: 'WPA / WPA2 / WPA3' },
      { value: 'WEP', label: 'WEP' },
      { value: 'nopass', label: 'Open (No Password)' },
    ]);
    const wifiBox = el('div', 'hidden grid grid-cols-1 gap-3 sm:grid-cols-3');
    wifiBox.append(
      createField('qr-wssid', 'Wi-Fi SSID', wifiSsid),
      createField('qr-wpass', 'Password', wifiPass),
      createField('qr-wsec', 'Security', wifiSec)
    );
    const textBox = createField('qr-txt', 'QR Payload (URL or Text)', contentTa);

    const ecSel = createSelect([
      { value: 'M', label: 'M (15% recovery — balanced)' },
      { value: 'L', label: 'L (7% recovery — compact)' },
      { value: 'Q', label: 'Q (25% recovery)' },
      { value: 'H', label: 'H (30% recovery — print resilient)' },
    ], 'M');
    const sizeInp = createInput('number', '320', 'Pixel width (128–1024)', { min: '128', max: '1024', step: '32' });
    const darkInp = createInput('color', '#0f172a');
    darkInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const lightInp = createInput('color', '#ffffff');
    lightInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';

    const canvasWrap = el('div', 'mt-5 flex justify-center');
    const canvasFrame = el('div', 'rounded-2xl border border-slate-200 bg-white p-3 inline-block dtb-preserve-colors');
    const canvas = el('canvas', 'block rounded-lg dtb-preserve-colors');
    canvasFrame.append(canvas);
    canvasWrap.append(canvasFrame);
    let latestSvg = '';

    const getPayload = () => {
      if (typeSel.value === 'wifi') {
        const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
        return `WIFI:T:${wifiSec.value};S:${esc(wifiSsid.value.trim())};P:${esc(wifiPass.value)};;`;
      }
      if (typeSel.value === 'email' && !contentTa.value.trim().startsWith('mailto:')) {
        return `mailto:${contentTa.value.trim()}`;
      }
      if (typeSel.value === 'phone' && !contentTa.value.trim().startsWith('tel:')) {
        return `tel:${contentTa.value.trim()}`;
      }
      return contentTa.value.trim();
    };

    const run = async () => {
      alert.clear();
      const isWifi = typeSel.value === 'wifi';
      wifiBox.classList.toggle('hidden', !isWifi);
      textBox.classList.toggle('hidden', isWifi);
      if (typeSel.value === 'email' && contentTa.value === 'https://digitoolbay.com') contentTa.value = 'contact@digitoolbay.com';
      if (typeSel.value === 'phone' && contentTa.value === 'https://digitoolbay.com') contentTa.value = '+12025550148';

      const val = getPayload();
      if (!val || (isWifi && !wifiSsid.value.trim())) return alert.showError('Enter payload text or Wi-Fi SSID to encode.');
      const contrast = calculateContrastRatio(darkInp.value, lightInp.value);
      if (contrast.ok && contrast.ratio < 3) {
        alert.showError(`Warning: Low scan contrast (${contrast.ratio}:1). Use dark modules on a bright background for reliable phone camera scanning.`);
      }
      const width = Math.max(128, Math.min(1024, Number(sizeInp.value) || 320));
      try {
        const QRCode = (await import('qrcode')).default;
        const ec = ecSel.value as 'L' | 'M' | 'Q' | 'H';
        await QRCode.toCanvas(canvas, val, {
          width,
          margin: 2,
          errorCorrectionLevel: ec,
          color: { dark: darkInp.value, light: lightInp.value },
        });
        latestSvg = await QRCode.toString(val, {
          type: 'svg',
          margin: 2,
          errorCorrectionLevel: ec,
          color: { dark: darkInp.value, light: lightInp.value },
        });
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Input exceeds QR code data capacity.');
      }
    };

    const grid = el('div', 'mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4');
    grid.append(
      createField('qr-ec', 'Error Correction', ecSel),
      createField('qr-sz', 'PNG Width (px)', sizeInp),
      createField('qr-col', 'Foreground', darkInp),
      createField('qr-bg', 'Background', lightInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate QR Code', 'primary', () => void run()),
      createButton('Download PNG', 'secondary', () => {
        canvas.toBlob((b) => {
          if (b) triggerBlobDownload(b, 'digitoolbay-qrcode.png', slug, 'png');
        }, 'image/png');
      }),
      createButton('Download SVG', 'secondary', () => {
        if (!latestSvg) return;
        triggerBlobDownload(new Blob([latestSvg], { type: 'image/svg+xml' }), 'digitoolbay-qrcode.svg', slug, 'svg');
      })
    );
    [typeSel, contentTa, wifiSsid, wifiPass, wifiSec, ecSel, sizeInp, darkInp, lightInp].forEach((n) =>
      n.addEventListener('input', () => void run())
    );
    root.append(createField('qr-type', 'QR Content Template', typeSel), el('div', 'mt-3', ''), textBox, wifiBox, grid, actions, alert.box, canvasWrap);
    void run();
    return;
  }

  if (slug === 'barcode-generator') {
    const valInp = createInput('text', 'DTB-2026-001', 'Barcode payload');
    valInp.className += ' dtb-mono';
    const fmtSel = createSelect([
      { value: 'CODE128', label: 'CODE 128 (Any ASCII text/numbers)' },
      { value: 'EAN13', label: 'EAN-13 (12 or 13 numeric digits)' },
      { value: 'UPC', label: 'UPC-A (11 or 12 numeric digits)' },
      { value: 'CODE39', label: 'CODE 39 (Uppercase A–Z, 0–9, -. $/+%)' },
      { value: 'ITF14', label: 'ITF-14 (13 or 14 numeric digits)' },
    ]);
    const SAMPLES: Record<string, string> = {
      CODE128: 'DTB-2026-001',
      EAN13: '5901234123457',
      UPC: '012345678905',
      CODE39: 'DTB-39-SKU',
      ITF14: '12345678901231',
    };
    const svgWrap = el('div', 'mt-5 flex justify-center');
    const svgFrame = el('div', 'rounded-2xl border border-slate-200 bg-white p-4 flex justify-center max-w-full overflow-x-auto dtb-preserve-colors');
    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('class', 'mx-auto block max-w-full h-auto dtb-preserve-colors');
    svgEl.style.maxWidth = '100%';
    svgEl.style.height = 'auto';
    svgFrame.append(svgEl);
    svgWrap.append(svgFrame);
    let lastValid = false;

    const run = async () => {
      alert.clear();
      const val = valInp.value.trim();
      if (!val) {
        lastValid = false;
        return alert.showError('Enter a barcode value.');
      }
      try {
        const JsBarcode = (await import('jsbarcode')).default;
        JsBarcode(svgEl, val, {
          format: fmtSel.value,
          lineColor: '#0f172a',
          background: '#ffffff',
          width: 2,
          height: 80,
          displayValue: true,
        });
        lastValid = true;
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        lastValid = false;
        alert.showError(err instanceof Error ? err.message : `Invalid value for ${fmtSel.value} format (try sample: ${SAMPLES[fmtSel.value]}).`);
      }
    };

    fmtSel.addEventListener('change', () => {
      valInp.value = SAMPLES[fmtSel.value] || '12345678';
      void run();
    });

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('bc-val', 'Barcode Value', valInp), createField('bc-fmt', 'Symbology', fmtSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Barcode', 'primary', () => void run()),
      createButton('Use Format Sample', 'secondary', () => {
        valInp.value = SAMPLES[fmtSel.value] || '12345678';
        void run();
      }),
      createButton('Download SVG', 'secondary', () => {
        if (!lastValid) return alert.showError('Fix the barcode input before downloading.');
        const svgData = new XMLSerializer().serializeToString(svgEl);
        triggerBlobDownload(new Blob([svgData], { type: 'image/svg+xml' }), 'barcode.svg', slug, 'svg');
      }),
      createButton('Download PNG', 'secondary', () => {
        if (!lastValid) return alert.showError('Fix the barcode input before downloading.');
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const wAttr = parseInt(svgEl.getAttribute('width') || '320', 10) || 320;
        const hAttr = parseInt(svgEl.getAttribute('height') || '120', 10) || 120;
        const img = new Image();
        const url = URL.createObjectURL(new Blob([svgData], { type: 'image/svg+xml' }));
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = Math.max(300, wAttr * 2);
          c.height = Math.max(160, hAttr * 2);
          const ctx = c.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob((b) => {
            if (b) triggerBlobDownload(b, 'barcode.png', slug, 'png');
          }, 'image/png');
        };
        img.src = url;
      })
    );
    valInp.addEventListener('input', () => void run());
    root.append(grid, actions, alert.box, svgWrap);
    void run();
    return;
  }

  if (slug === 'csv-to-json-converter') {
    const inTa = createTextarea(7, 'Paste CSV text...', true);
    inTa.value = 'name,role,rate\n"Alex Morgan","Product, Lead",95\n"Priya Nair",Engineer,110';
    const outTa = createTextarea(7, 'JSON output...', true);
    outTa.readOnly = true;
    const delimSel = createSelect([
      { value: ',', label: 'Comma (,)' },
      { value: ';', label: 'Semicolon (;)' },
      { value: '\t', label: 'Tab (TSV)' },
    ]);
    const { wrap: hdrW, input: hdrCb } = createCheckbox('First row is header', true);
    const { wrap: typW, input: typCb } = createCheckbox('Infer numbers & booleans', true);
    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.csv,.tsv,text/csv';
    fileInp.className = 'sr-only';
    fileInp.addEventListener('change', async () => {
      const f = fileInp.files?.[0];
      if (!f) return;
      inTa.value = await f.text();
      run();
    });

    const run = () => {
      alert.clear();
      const res = csvToJson(inTa.value, {
        delimiter: delimSel.value,
        firstRowHeaders: hdrCb.checked,
        inferTypes: typCb.checked,
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.json;
      alert.showSuccess(`Converted ${res.rowCount} record(s) to JSON.`);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('c2j-in', 'CSV Input', inTa), createField('c2j-out', 'JSON Output', outTa));
    const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
    opts.append(createField('c2j-del', 'Delimiter', delimSel), hdrW, typW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert CSV → JSON', 'primary', run),
      createButton('Load .csv File', 'secondary', () => fileInp.click()),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .json', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/json' }), 'converted.json', slug, 'json');
      })
    );
    [inTa, delimSel, hdrCb, typCb].forEach((n) => n.addEventListener('input', run));
    root.append(fileInp, grid, opts, actions, alert.box);
    run();
    return;
  }

  if (slug === 'json-to-csv-converter') {
    const inTa = createTextarea(7, 'Paste JSON array of objects...', true);
    inTa.value = '[\n  {"id": 1, "name": "DigiToolBay", "meta": {"region": "Global"}},\n  {"id": 2, "name": "Toolkit", "meta": {"region": "US"}}\n]';
    const outTa = createTextarea(7, 'CSV output...', true);
    outTa.readOnly = true;
    const delimSel = createSelect([
      { value: ',', label: 'Comma (,)' },
      { value: ';', label: 'Semicolon (;)' },
      { value: '\t', label: 'Tab (TSV)' },
    ]);
    const { wrap: flatW, input: flatCb } = createCheckbox('Flatten nested objects (meta.region)', true);
    const { wrap: bomW, input: bomCb } = createCheckbox('Include UTF-8 BOM for Microsoft Excel', true);

    const run = () => {
      alert.clear();
      const res = jsonToCsv(inTa.value, { delimiter: delimSel.value, flatten: flatCb.checked });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.csv;
      alert.showSuccess(`Converted ${res.rowCount} object(s) to CSV.`);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('j2c-in', 'JSON Input', inTa), createField('j2c-out', 'CSV Output', outTa));
    const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
    opts.append(createField('j2c-del', 'Delimiter', delimSel), flatW, bomW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert JSON → CSV', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .csv', 'secondary', () => {
        if (!outTa.value) return;
        const content = bomCb.checked ? '\uFEFF' + outTa.value : outTa.value;
        triggerBlobDownload(new Blob([content], { type: 'text/csv;charset=utf-8' }), 'converted.csv', slug, 'csv');
      })
    );
    [inTa, delimSel, flatCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, opts, actions, alert.box);
    run();
    return;
  }

  if (slug === 'number-to-words-converter') {
    const numInp = createInput('text', '1254300.50', 'Enter integer or decimal');
    const sysSel = createSelect([
      { value: 'international', label: 'International Short Scale (Million / Billion)' },
      { value: 'indian', label: 'Indian Numbering System (Lakh / Crore)' },
    ]);
    const currSel = createSelect([
      { value: 'none', label: 'Plain Number Words' },
      { value: 'USD', label: 'Check/Currency (Dollars & Cents)' },
      { value: 'GBP', label: 'Cheque/Currency (Pounds & Pence)' },
      { value: 'INR', label: 'Cheque/Currency (Rupees & Paise)' },
    ]);
    const { wrap: andW, input: andCb } = createCheckbox('Use British "hundred and" conjunction', false);
    const outTa = createTextarea(3, 'Words output...', false);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const res = numberToWords(numInp.value, {
        system: sysSel.value as 'international' | 'indian',
        ukAnd: andCb.checked,
        currency: currSel.value,
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.words;
      trackToolEvent('tool_complete', slug);
    };

    const presets = el('div', 'mb-3 flex flex-wrap items-center gap-2');
    presets.append(el('span', 'text-xs font-semibold text-slate-500', 'Examples:'));
    [
      { label: '$1,254.50 Check', num: '1254.50', sys: 'international', cur: 'USD' },
      { label: '1,000,000 (Million)', num: '1000000', sys: 'international', cur: 'none' },
      { label: '1,00,000 (1 Lakh INR)', num: '100000', sys: 'indian', cur: 'INR' },
      { label: '1,00,00,000 (1 Crore)', num: '10000000', sys: 'indian', cur: 'none' },
    ].forEach((p) =>
      presets.append(
        createButton(p.label, 'secondary', () => {
          numInp.value = p.num;
          sysSel.value = p.sys;
          currSel.value = p.cur;
          run();
        })
      )
    );
    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('n2w-num', 'Number', numInp),
      createField('n2w-sys', 'Numbering System', sysSel),
      createField('n2w-cur', 'Format Mode', currSel)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Convert to Words', 'primary', run), createCopyButton(() => outTa.value, slug));
    [numInp, sysSel, currSel, andCb].forEach((n) => n.addEventListener('input', run));
    root.append(presets, grid, el('div', 'mt-3', ''), andW, el('div', 'mt-3', ''), createField('n2w-out', 'Words Output', outTa), actions, alert.box);
    run();
    return;
  }

  if (slug === 'binary-to-decimal-converter') {
    const valInp = createInput('text', '10110110', 'Enter Binary, Decimal, Octal, or Hex');
    valInp.className += ' dtb-mono';
    const baseSel = createSelect([
      { value: '2', label: 'Binary (Base 2)' },
      { value: '10', label: 'Decimal (Base 10)' },
      { value: '16', label: 'Hexadecimal (Base 16)' },
      { value: '8', label: 'Octal (Base 8)' },
    ], '2');

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = convertRadix(valInp.value, Number(baseSel.value) as RadixType);
      if (!res.ok) return alert.showError(res.error);
      outputWrap.dataset.copyValue = `Dec: ${res.decimal} | Bin: ${res.binary} | Hex: ${res.hex}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Decimal (Base 10)', value: res.decimal },
          { label: 'Binary (Base 2)', value: res.binary },
          { label: 'Hexadecimal (Base 16)', value: `0x${res.hex}` },
          { label: 'Octal (Base 8)', value: `0o${res.octal}` },
          { label: 'Magnitude Bit Width', value: `${res.bitLength} bits` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('rad-val', 'Input Value', valInp), createField('rad-base', 'Input Radix', baseSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Convert Base', 'primary', run), createCopyButton(() => outputWrap.dataset.copyValue || '', slug));
    [valInp, baseSel].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  // 60. Roman Numeral Converter
  const modeSel = createSelect([
    { value: 'toRoman', label: 'Number (1–3,999) → Roman Numeral' },
    { value: 'toInt', label: 'Roman Numeral → Number' },
  ]);
  const valInp = createInput('text', '2026', 'e.g. 2026 or MMXXVI');
  valInp.className += ' dtb-mono';

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    if (modeSel.value === 'toRoman') {
      const n = Number(valInp.value.trim());
      const res = intToRoman(n);
      if (!res.ok) return alert.showError(res.error);
      outputWrap.dataset.copyValue = res.roman;
      outputWrap.append(createStatGrid([{ label: 'Roman Numeral', value: res.roman }]));
    } else {
      const res = romanToInt(valInp.value);
      if (!res.ok) return alert.showError(res.error);
      outputWrap.dataset.copyValue = String(res.value);
      outputWrap.append(createStatGrid([{ label: 'Arabic Integer', value: String(res.value) }]));
    }
    trackToolEvent('tool_complete', slug);
  };

  modeSel.addEventListener('change', () => {
    valInp.value = modeSel.value === 'toRoman' ? '2026' : 'MMXXVI';
    run();
  });

  const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
  grid.append(createField('rom-mode', 'Direction', modeSel), createField('rom-val', 'Input', valInp));
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(createButton('Convert', 'primary', run), createCopyButton(() => outputWrap.dataset.copyValue || '', slug));
  valInp.addEventListener('input', run);
  root.append(grid, actions, alert.box, outputWrap);
  run();
}
