import {
  calculateContrastRatio,
  formatCss,
  formatHtml,
  generateColorPalette,
  generateColorShades,
  hslToRgb,
  minifyCss,
  minifyHtml,
  parseHexColor,
  rgbaToHex,
  rgbToHsl,
  suggestAccessibleForeground,
  type HarmonyType,
} from '../../utils/tools/webdesign';
import { formatBytes } from '../../utils/validation';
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

export function mountWebDesignTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  // 1. Color Palette Generator (fixed base picker + 10-step tint/shade ramp)
  if (slug === 'color-palette-generator') {
    const colorInp = createInput('color', '#0284c7');
    colorInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const hexInp = createInput('text', '#0284c7', '#0284c7');
    hexInp.className += ' dtb-mono';
    const harmSel = createSelect([
      { value: 'complementary', label: 'Complementary' },
      { value: 'analogous', label: 'Analogous' },
      { value: 'triadic', label: 'Triadic' },
      { value: 'split', label: 'Split Complementary' },
      { value: 'tetradic', label: 'Tetradic' },
      { value: 'monochromatic', label: 'Monochromatic' },
    ]);

    const render = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const colors = generateColorPalette(hexInp.value, harmSel.value as HarmonyType);
      if (!colors) return alert.showError('Enter a valid 3- or 6-digit HEX color (e.g., #0284c7).');
      const parsed = parseHexColor(hexInp.value);
      if (parsed) colorInp.value = rgbaToHex({ ...parsed, a: 1 }, false);

      const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5');
      colors.forEach((c, idx) => {
        const card = el('div', 'overflow-hidden rounded-xl border border-slate-200 shadow-xs transition hover:scale-[1.02] cursor-pointer dtb-card');
        const swatch = el('div', 'h-20 w-full dtb-preserve-colors');
        swatch.style.backgroundColor = c;
        const meta = el('div', 'p-2.5 text-center');
        meta.append(
          el('div', 'text-[11px] font-medium opacity-70', idx === 0 ? 'Base' : `Swatch ${idx + 1}`),
          el('div', 'text-xs font-bold dtb-mono', c)
        );
        card.title = `Click to copy ${c}`;
        card.addEventListener('click', () => {
          void navigator.clipboard?.writeText(c);
          alert.showInfo(`Copied ${c} to clipboard.`);
        });
        card.append(swatch, meta);
        grid.append(card);
      });

      const shades = generateColorShades(hexInp.value) || [];
      const shadeWrap = el('div', 'mt-4');
      shadeWrap.append(el('div', 'mb-2 text-xs font-semibold uppercase tracking-wider opacity-70', '10-Step UI Shade Ramp (50–950)'));
      const shadeGrid = el('div', 'grid grid-cols-2 gap-2 sm:grid-cols-5 md:grid-cols-10');
      shades.forEach((st) => {
        const cell = el('button', 'overflow-hidden rounded-lg border text-left transition hover:scale-105 dtb-card');
        cell.type = 'button';
        const sw = el('div', 'h-10 w-full dtb-preserve-colors');
        sw.style.backgroundColor = st.hex;
        const lbl = el('div', 'px-1.5 py-1 text-[10px] dtb-mono', `${st.step}\n${st.hex}`);
        cell.addEventListener('click', () => {
          void navigator.clipboard?.writeText(st.hex);
          alert.showInfo(`Copied shade ${st.step} (${st.hex}).`);
        });
        cell.append(sw, lbl);
        shadeGrid.append(cell);
      });
      shadeWrap.append(shadeGrid);

      const cssVars =
        ':root {\n' +
        colors.map((c, i) => `  --color-palette-${i + 1}: ${c};`).join('\n') +
        '\n' +
        shades.map((st) => `  --color-shade-${st.step}: ${st.hex};`).join('\n') +
        '\n}';
      const cssTa = createTextarea(7, '', true);
      cssTa.readOnly = true;
      cssTa.value = cssVars;
      outputWrap.append(grid, shadeWrap, createField('pal-css', 'CSS Custom Properties', cssTa), createCopyButton(() => cssTa.value, slug, 'Copy CSS Variables'));
      trackToolEvent('tool_complete', slug);
    };

    colorInp.addEventListener('input', () => {
      hexInp.value = colorInp.value;
      render();
    });
    hexInp.addEventListener('input', render);
    harmSel.addEventListener('change', render);

    const row = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    row.append(
      createField('pal-pick', 'Pick Base Color', colorInp),
      createField('pal-hex', 'Base HEX', hexInp),
      createField('pal-harm', 'Harmony Scheme', harmSel)
    );
    root.append(row, alert.box, outputWrap);
    render();
    return;
  }

  // 2. WCAG Color Contrast Checker (with accessible suggestion solver)
  if (slug === 'color-contrast-checker') {
    const fgPick = createInput('color', '#0f172a');
    fgPick.className = 'h-11 w-14 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const fgHex = createInput('text', '#0f172a');
    fgHex.className += ' dtb-mono';
    const bgPick = createInput('color', '#ffffff');
    bgPick.className = 'h-11 w-14 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const bgHex = createInput('text', '#ffffff');
    bgHex.className += ' dtb-mono';

    const preview = el('div', 'mt-5 rounded-2xl border border-slate-200 p-6 transition-colors dtb-preserve-colors');

    const render = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = calculateContrastRatio(fgHex.value, bgHex.value);
      if (!res.ok) return alert.showError(res.error);
      const fgP = parseHexColor(fgHex.value);
      const bgP = parseHexColor(bgHex.value);
      if (fgP) fgPick.value = rgbaToHex({ ...fgP, a: 1 }, false);
      if (bgP) bgPick.value = rgbaToHex({ ...bgP, a: 1 }, false);

      preview.style.backgroundColor = bgHex.value.trim();
      preview.style.color = fgHex.value.trim();
      preview.innerHTML = '';
      preview.append(
        el('div', 'text-xs font-semibold uppercase tracking-wider opacity-75', `Contrast Ratio ${res.ratio}:1`),
        el('div', 'mt-1 text-2xl font-bold', 'Large Bold Headline Sample (18.67px+)'),
        el('p', 'mt-2 text-base leading-relaxed', 'Normal body copy sample used to inspect real legibility against your background color under WCAG 2.1 AA and AAA targets.')
      );

      outputWrap.append(
        createStatGrid([
          { label: 'Contrast Ratio', value: `${res.ratio}:1` },
          { label: 'AA Normal (4.5:1)', value: res.aaNormal ? 'PASS' : 'FAIL' },
          { label: 'AAA Normal (7:1)', value: res.aaaNormal ? 'PASS' : 'FAIL' },
          { label: 'AA Large (3:1)', value: res.aaLarge ? 'PASS' : 'FAIL' },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const fgRow = el('div', 'flex gap-2');
    fgRow.append(fgPick, fgHex);
    const bgRow = el('div', 'flex gap-2');
    bgRow.append(bgPick, bgHex);

    fgPick.addEventListener('input', () => { fgHex.value = fgPick.value; render(); });
    bgPick.addEventListener('input', () => { bgHex.value = bgPick.value; render(); });
    [fgHex, bgHex].forEach((n) => n.addEventListener('input', render));

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('cc-fg', 'Text / Foreground HEX', fgRow), createField('cc-bg', 'Background HEX', bgRow));
    const actions = el('div', 'mt-3 flex flex-wrap gap-2');
    actions.append(
      createButton('Swap Colors', 'secondary', () => {
        const tmp = fgHex.value;
        fgHex.value = bgHex.value;
        bgHex.value = tmp;
        render();
      }),
      createButton('Auto-Fix FG to WCAG AA (4.5:1)', 'primary', () => {
        const fixed = suggestAccessibleForeground(fgHex.value, bgHex.value, 4.5);
        if (!fixed) return alert.showError('Enter valid colors before running contrast auto-fix.');
        fgHex.value = fixed;
        render();
        alert.showInfo(`Adjusted foreground text to ${fixed} to meet >= 4.5:1 contrast.`);
      })
    );
    root.append(grid, actions, alert.box, preview, outputWrap);
    render();
    return;
  }

  // 3. CSS Gradient Generator (presets + stop position sliders)
  if (slug === 'css-gradient-generator') {
    const typeSel = createSelect([
      { value: 'linear', label: 'Linear Gradient' },
      { value: 'radial', label: 'Radial Gradient' },
      { value: 'conic', label: 'Conic Gradient' },
    ]);
    const angleInp = createInput('number', '135', '', { min: '0', max: '360' });
    const c1 = createInput('color', '#0ea5e9');
    const c2 = createInput('color', '#6366f1');
    const c3 = createInput('color', '#0f172a');
    [c1, c2, c3].forEach((c) => {
      c.className = 'h-11 w-full rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    });
    const use3Cb = createCheckbox('Include 3rd color stop', false);
    const previewBox = el('div', 'h-48 w-full rounded-2xl border border-slate-200 shadow-inner dtb-preserve-colors');
    const cssTa = createTextarea(3, '', true);
    cssTa.readOnly = true;

    const render = () => {
      const deg = Math.max(0, Math.min(360, Number(angleInp.value) || 0));
      const stops = use3Cb.input.checked ? `${c1.value} 0%, ${c2.value} 50%, ${c3.value} 100%` : `${c1.value} 0%, ${c2.value} 100%`;
      const grad =
        typeSel.value === 'radial'
          ? `radial-gradient(circle, ${stops})`
          : typeSel.value === 'conic'
            ? `conic-gradient(from ${deg}deg, ${stops})`
            : `linear-gradient(${deg}deg, ${stops})`;
      previewBox.style.background = grad;
      cssTa.value = `background: ${grad};`;
      trackToolEvent('tool_complete', slug);
    };

    const presetRow = el('div', 'mb-3 flex flex-wrap gap-2');
    [
      ['Cyber Ocean', '#06b6d4', '#3b82f6', '#0f172a', '135'],
      ['NVIDIA Emerald', '#10b981', '#065f46', '#020617', '120'],
      ['Apple Sunset', '#f97316', '#ec4899', '#4c1d95', '145'],
      ['Titanium Frost', '#e2e8f0', '#94a3b8', '#475569', '160'],
    ].forEach(([label, s1, s2, s3, d]) => {
      presetRow.append(
        createButton(label, 'secondary', () => {
          c1.value = s1;
          c2.value = s2;
          c3.value = s3;
          angleInp.value = d;
          render();
        })
      );
    });

    const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-5');
    grid.append(
      createField('gr-type', 'Type', typeSel),
      createField('gr-deg', 'Angle (deg)', angleInp),
      createField('gr-c1', 'Start Stop', c1),
      createField('gr-c2', 'End / Mid Stop', c2),
      createField('gr-c3', '3rd Stop', c3)
    );
    const use3W = use3Cb.wrap;
    [typeSel, angleInp, c1, c2, c3, use3Cb.input].forEach((n) => n.addEventListener('input', render));
    root.append(presetRow, grid, el('div', 'mt-2'), use3W, el('div', 'mt-4'), previewBox, el('div', 'mt-4'), createField('gr-out', 'CSS Code', cssTa), el('div', 'mt-3'), createCopyButton(() => cssTa.value, slug, 'Copy Gradient CSS'));
    render();
    return;
  }

  // 4. CSS Box Shadow Generator (bright stage so shadow is visible in dark & light themes + presets)
  if (slug === 'css-box-shadow-generator') {
    const xInp = createInput('range', '0', '', { min: '-60', max: '60' });
    const yInp = createInput('range', '16', '', { min: '-60', max: '60' });
    const blurInp = createInput('range', '32', '', { min: '0', max: '120' });
    const spreadInp = createInput('range', '-8', '', { min: '-40', max: '40' });
    const opInp = createInput('range', '0.18', '', { min: '0', max: '1', step: '0.02' });
    const colInp = createInput('color', '#0f172a');
    colInp.className = 'h-10 w-20 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const insetCb = createCheckbox('Inset shadow', false);
    const cssTa = createTextarea(3, '', true);
    cssTa.readOnly = true;

    const previewStage = el('div', 'my-4 flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-10 dtb-preserve-colors');
    const previewCard = el('div', 'flex h-28 w-full max-w-sm items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-800');
    previewCard.textContent = 'Live Box-Shadow Card';
    previewStage.append(previewCard);

    const xLbl = createField('bs-x', 'Horizontal Offset (X)', xInp);
    const yLbl = createField('bs-y', 'Vertical Offset (Y)', yInp);
    const bLbl = createField('bs-b', 'Blur Radius', blurInp);
    const sLbl = createField('bs-s', 'Spread Radius', spreadInp);
    const oLbl = createField('bs-o', 'Opacity', opInp);

    const render = () => {
      const rgb = parseHexColor(colInp.value) || { r: 15, g: 23, b: 42, a: 1 };
      const shadowVal = `${insetCb.input.checked ? 'inset ' : ''}${xInp.value}px ${yInp.value}px ${blurInp.value}px ${spreadInp.value}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opInp.value})`;
      previewCard.style.boxShadow = shadowVal;
      cssTa.value = `box-shadow: ${shadowVal};`;
      (xLbl.querySelector('label') as HTMLElement).textContent = `Horizontal Offset (${xInp.value}px)`;
      (yLbl.querySelector('label') as HTMLElement).textContent = `Vertical Offset (${yInp.value}px)`;
      (bLbl.querySelector('label') as HTMLElement).textContent = `Blur Radius (${blurInp.value}px)`;
      (sLbl.querySelector('label') as HTMLElement).textContent = `Spread Radius (${spreadInp.value}px)`;
      (oLbl.querySelector('label') as HTMLElement).textContent = `Opacity (${opInp.value})`;
      trackToolEvent('tool_complete', slug);
    };

    const presetRow = el('div', 'mb-3 flex flex-wrap gap-2');
    [
      ['Apple Card', '0', '12', '28', '-6', '0.16', false],
      ['Soft Ambient', '0', '20', '45', '-10', '0.12', false],
      ['Deep Modal', '0', '30', '60', '-12', '0.28', false],
      ['Inner Pressed', '0', '4', '12', '0', '0.20', true],
    ].forEach(([label, x, y, b, s, o, ins]) => {
      presetRow.append(
        createButton(String(label), 'secondary', () => {
          xInp.value = String(x);
          yInp.value = String(y);
          blurInp.value = String(b);
          spreadInp.value = String(s);
          opInp.value = String(o);
          insetCb.input.checked = Boolean(ins);
          render();
        })
      );
    });

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3');
    grid.append(xLbl, yLbl, bLbl, sLbl, oLbl, createField('bs-c', 'Shadow Color', colInp));
    const insetW = insetCb.wrap;
    [xInp, yInp, blurInp, spreadInp, opInp, colInp, insetCb.input].forEach((n) => n.addEventListener('input', render));
    root.append(presetRow, grid, el('div', 'mt-2'), insetW, previewStage, createField('bs-out', 'Generated CSS', cssTa), el('div', 'mt-3'), createCopyButton(() => cssTa.value, slug, 'Copy box-shadow CSS'));
    render();
    return;
  }

  // 5. HEX <-> RGB/HSL Color Converter (fixed empty alpha + synced picker)
  if (slug === 'hex-to-rgb-converter') {
    const pickInp = createInput('color', '#0284c7');
    pickInp.className = 'h-11 w-16 rounded-lg border border-slate-300 p-1 dtb-preserve-colors';
    const hexInp = createInput('text', '#0284c7', '#RRGGBB or #RRGGBBAA');
    hexInp.className += ' dtb-mono';
    const rInp = createInput('number', '2', '', { min: '0', max: '255' });
    const gInp = createInput('number', '132', '', { min: '0', max: '255' });
    const bInp = createInput('number', '199', '', { min: '0', max: '255' });
    const aInp = createInput('number', '1', '', { min: '0', max: '1', step: '0.05' });
    const swatch = el('div', 'h-20 w-full rounded-xl border border-slate-200 dtb-preserve-colors');

    const renderReadouts = (r: number, g: number, b: number, a: number) => {
      outputWrap.innerHTML = '';
      const hsl = rgbToHsl(r, g, b);
      const hex6 = rgbaToHex({ r, g, b, a: 1 }, false);
      const hex8 = rgbaToHex({ r, g, b, a }, true);
      pickInp.value = hex6;
      swatch.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${a})`;
      const rgbStr = a < 1 ? `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(2))})` : `rgb(${r}, ${g}, ${b})`;
      const hslStr = a < 1 ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${Number(a.toFixed(2))})` : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      outputWrap.append(
        createStatGrid([
          { label: 'HEX', value: hex6 },
          { label: 'HEX8 (Alpha)', value: hex8 },
          { label: 'RGB / RGBA', value: rgbStr },
          { label: 'HSL / HSLA', value: hslStr },
        ]),
        createCopyButton(() => `${hex6}\n${rgbStr}\n${hslStr}`, slug, 'Copy All Color Formats')
      );
      trackToolEvent('tool_complete', slug);
    };

    const fromHex = () => {
      alert.clear();
      const parsed = parseHexColor(hexInp.value);
      if (!parsed) return alert.showError('Enter a valid 3-, 4-, 6-, or 8-digit HEX value.');
      rInp.value = String(parsed.r);
      gInp.value = String(parsed.g);
      bInp.value = String(parsed.b);
      aInp.value = String(Number(parsed.a.toFixed(2)));
      renderReadouts(parsed.r, parsed.g, parsed.b, parsed.a);
    };

    const fromRgb = () => {
      alert.clear();
      const r = Math.max(0, Math.min(255, Math.round(Number(rInp.value) || 0)));
      const g = Math.max(0, Math.min(255, Math.round(Number(gInp.value) || 0)));
      const b = Math.max(0, Math.min(255, Math.round(Number(bInp.value) || 0)));
      const a = aInp.value.trim() === '' ? 1 : Math.max(0, Math.min(1, Number(aInp.value)));
      hexInp.value = rgbaToHex({ r, g, b, a }, a < 1);
      renderReadouts(r, g, b, a);
    };

    pickInp.addEventListener('input', () => { hexInp.value = pickInp.value; fromHex(); });
    hexInp.addEventListener('input', fromHex);
    [rInp, gInp, bInp, aInp].forEach((n) => n.addEventListener('input', fromRgb));

    const hexCombo = el('div', 'flex gap-2');
    hexCombo.append(pickInp, hexInp);
    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-5');
    grid.append(
      createField('hr-hex', 'HEX', hexCombo),
      createField('hr-r', 'Red (0–255)', rInp),
      createField('hr-g', 'Green (0–255)', gInp),
      createField('hr-b', 'Blue (0–255)', bInp),
      createField('hr-a', 'Alpha (0–1)', aInp)
    );
    const quickHsl = createButton('Random Harmonious Color', 'secondary', () => {
      const h = Math.floor(Math.random() * 360);
      const { r, g, b } = hslToRgb(h, 72, 48);
      rInp.value = String(r);
      gInp.value = String(g);
      bInp.value = String(b);
      aInp.value = '1';
      fromRgb();
    });
    root.append(grid, el('div', 'mt-3'), quickHsl, el('div', 'mt-4'), swatch, alert.box, outputWrap);
    fromHex();
    return;
  }

  // 6-10. CSS / HTML / JS Formatters & Minifiers (debounced live reactive + Download)
  const isCss = slug === 'css-minifier' || slug === 'css-formatter';
  const isHtml = slug === 'html-minifier' || slug === 'html-formatter';
  const isMinifier = slug.endsWith('-minifier');
  const fileExt = isCss ? 'css' : isHtml ? 'html' : 'js';

  const sample = isCss
    ? '.card {\n  display: flex;\n  width: calc(100% - 2rem);\n  /* subtle card border */\n  border: 1px solid #e2e8f0;\n}'
    : isHtml
      ? '<section class="card">\n  <!-- Header -->\n  <h2>DigiToolBay</h2>\n  <pre>  keep   spacing\n  here</pre>\n</section>'
      : 'function greetUser(userName) {\n  const message = "Welcome to DigiToolBay, " + userName;\n  return message.trim();\n}';

  const inTa = createTextarea(9, 'Paste code here...', true);
  inTa.value = sample;
  const outTa = createTextarea(9, 'Processed code...', true);
  outTa.readOnly = true;

  const run = async () => {
    alert.clear();
    outputWrap.innerHTML = '';
    if (!inTa.value.trim()) {
      outTa.value = '';
      return alert.showError('Paste code input to process.');
    }
    try {
      let result = '';
      if (slug === 'css-minifier') result = minifyCss(inTa.value);
      else if (slug === 'css-formatter') result = formatCss(inTa.value, 2);
      else if (slug === 'html-minifier') result = minifyHtml(inTa.value, true);
      else if (slug === 'html-formatter') result = formatHtml(inTa.value, 2);
      else {
        const { minify } = await import('terser');
        const out = await minify(inTa.value, { compress: true, mangle: true });
        result = out.code || '';
      }
      outTa.value = result;
      if (isMinifier) {
        const enc = new TextEncoder();
        const b1 = enc.encode(inTa.value).length;
        const b2 = enc.encode(result).length;
        const saved = Math.max(0, b1 - b2);
        const pct = b1 > 0 ? Math.round((saved / b1) * 100) : 0;
        outputWrap.append(
          createStatGrid([
            { label: 'Original Size', value: formatBytes(b1) },
            { label: 'Minified Size', value: formatBytes(b2) },
            { label: 'Saved', value: `${formatBytes(saved)} (${pct}%)` },
          ])
        );
      }
      trackToolEvent('tool_complete', slug);
    } catch (err) {
      outTa.value = '';
      alert.showError(err instanceof Error ? err.message : 'Syntax error while processing code.');
    }
  };

  let timer: number | null = null;
  inTa.addEventListener('input', () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => void run(), 220);
  });

  const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
  grid.append(createField('wd-in', 'Input Code', inTa), createField('wd-out', 'Output Code', outTa));
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton(isMinifier ? 'Minify Code' : 'Format Code', 'primary', () => void run()),
    createCopyButton(() => outTa.value, slug),
    createButton(`Download .${fileExt}`, 'secondary', () => {
      if (outTa.value) triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain;charset=utf-8' }), `output.${fileExt}`, slug, fileExt);
    }),
    createButton('Clear', 'secondary', () => {
      inTa.value = '';
      outTa.value = '';
      outputWrap.innerHTML = '';
      alert.clear();
    })
  );
  root.append(grid, actions, alert.box, outputWrap);
  void run();
}
