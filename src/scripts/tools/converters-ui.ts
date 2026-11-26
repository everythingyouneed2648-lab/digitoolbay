import {
  convertRadix,
  convertTemperature,
  convertUnit,
  csvToJson,
  formatUtcOffsetLabel,
  getTimeZoneOffsetMinutes,
  intToRoman,
  jsonToCsv,
  localWallTimeToUtcDate,
  MAJOR_TIMEZONES,
  numberToWords,
  romanToInt,
  UNIT_CATALOG,
  type RadixType,
  type TempScale,
  type UnitCategory,
} from '../../utils/tools/converters';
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
      const res = convertUnit(catSel.value as UnitCategory, val, fromSel.value, toSel.value);
      if (!res.ok) return alert.showError(res.error);
      const formatted = formatNumber(res.value, 8);
      outputWrap.dataset.copyValue = `${formatted} ${toSel.value}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Converted Result', value: `${formatted} (${toSel.value})` },
        ])
      );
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
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'time-zone-converter') {
    const nowLocal = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const defaultDt = `${nowLocal.getFullYear()}-${pad(nowLocal.getMonth() + 1)}-${pad(nowLocal.getDate())}T09:00`;
    const dtInp = createInput('datetime-local', defaultDt);
    const fromSel = createSelect(MAJOR_TIMEZONES.map((z) => ({ value: z.id, label: z.label })), 'America/New_York');
    const toSel = createSelect(MAJOR_TIMEZONES.map((z) => ({ value: z.id, label: z.label })), 'Asia/Kolkata');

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
      createField('tz-from', 'From IANA Zone', fromSel),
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
    [dtInp, fromSel, toSel].forEach((n) => n.addEventListener('change', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'qr-code-generator') {
    const contentTa = createTextarea(3, 'Enter URL, plain text, or Wi-Fi payload...', false);
    contentTa.value = 'https://digitoolbay.com';
    const ecSel = createSelect([
      { value: 'M', label: 'M (15% recovery — balanced)' },
      { value: 'L', label: 'L (7% recovery — compact)' },
      { value: 'Q', label: 'Q (25% recovery)' },
      { value: 'H', label: 'H (30% recovery — print resilient)' },
    ], 'M');
    const sizeInp = createInput('number', '320', 'Pixel width (128–1024)', { min: '128', max: '1024', step: '32' });
    const darkInp = createInput('color', '#0f172a');
    darkInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1';
    const canvas = el('canvas', 'mx-auto rounded-xl border border-slate-200 bg-white p-2');
    let latestSvg = '';

    const run = async () => {
      alert.clear();
      const val = contentTa.value.trim();
      if (!val) return alert.showError('Enter text or URL to encode in the QR code.');
      const width = Math.max(128, Math.min(1024, Number(sizeInp.value) || 320));
      try {
        const QRCode = (await import('qrcode')).default;
        const ec = ecSel.value as 'L' | 'M' | 'Q' | 'H';
        await QRCode.toCanvas(canvas, val, {
          width,
          margin: 2,
          errorCorrectionLevel: ec,
          color: { dark: darkInp.value, light: '#ffffff' },
        });
        latestSvg = await QRCode.toString(val, {
          type: 'svg',
          margin: 2,
          errorCorrectionLevel: ec,
          color: { dark: darkInp.value, light: '#ffffff' },
        });
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Input exceeds QR code data capacity.');
      }
    };

    const grid = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('qr-ec', 'Error Correction', ecSel),
      createField('qr-sz', 'PNG Width (px)', sizeInp),
      createField('qr-col', 'Foreground Color', darkInp)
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
    [contentTa, ecSel, sizeInp, darkInp].forEach((n) => n.addEventListener('change', () => void run()));
    root.append(createField('qr-txt', 'QR Payload (URL or Text)', contentTa), grid, actions, alert.box, el('div', 'mt-5'), canvas);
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
    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('class', 'mx-auto max-w-full rounded-xl border border-slate-200 bg-white p-4');

    const run = async () => {
      alert.clear();
      const val = valInp.value.trim();
      if (!val) return alert.showError('Enter a barcode value.');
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
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : `Invalid value for ${fmtSel.value} format.`);
      }
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('bc-val', 'Barcode Value', valInp), createField('bc-fmt', 'Symbology', fmtSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Barcode', 'primary', () => void run()),
      createButton('Download SVG', 'secondary', () => {
        const svgData = new XMLSerializer().serializeToString(svgEl);
        triggerBlobDownload(new Blob([svgData], { type: 'image/svg+xml' }), 'barcode.svg', slug, 'svg');
      }),
      createButton('Download PNG', 'secondary', () => {
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const img = new Image();
        const url = URL.createObjectURL(new Blob([svgData], { type: 'image/svg+xml' }));
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = Math.max(300, img.width * 2);
          c.height = Math.max(160, img.height * 2);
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
    [valInp, fmtSel].forEach((n) => n.addEventListener('change', () => void run()));
    root.append(grid, actions, alert.box, el('div', 'mt-5 text-center'), svgEl);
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
      createCopyButton(() => outTa.value, slug),
      createButton('Download .json', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/json' }), 'converted.json', slug, 'json');
      })
    );
    root.append(grid, opts, actions, alert.box);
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
    opts.append(createField('j2c-del', 'Delimiter', delimSel), flatW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Convert JSON → CSV', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .csv', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'text/csv;charset=utf-8' }), 'converted.csv', slug, 'csv');
      })
    );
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

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('n2w-num', 'Number', numInp),
      createField('n2w-sys', 'Numbering System', sysSel),
      createField('n2w-cur', 'Format Mode', currSel)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Convert to Words', 'primary', run), createCopyButton(() => outTa.value, slug));
    [numInp, sysSel, currSel, andCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), andW, el('div', 'mt-3'), createField('n2w-out', 'Words Output', outTa), actions, alert.box);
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

  const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
  grid.append(createField('rom-mode', 'Direction', modeSel), createField('rom-val', 'Input', valInp));
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(createButton('Convert', 'primary', run), createCopyButton(() => outputWrap.dataset.copyValue || '', slug));
  [modeSel, valInp].forEach((n) => n.addEventListener('input', run));
  root.append(grid, actions, alert.box, outputWrap);
  run();
}
