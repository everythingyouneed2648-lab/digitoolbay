import {
  calculateContrastRatio,
  formatCss,
  formatHtml,
  generateColorPalette,
  hslToRgb,
  minifyCss,
  minifyHtml,
  parseHexColor,
  rgbaToHex,
  rgbToHsl,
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
} from '../ui-helpers';

export function mountWebDesignTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'color-palette-generator') {
    const colorInp = createInput('color', '#0284c7');
    colorInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1';
    const hexInp = createInput('text', '#0284c7', '#0284c7');
    hexInp.className += ' dtb-mono';
    const harmSel = createSelect([
      { value: 'analogous', label: 'Analogous' },
      { value: 'complementary', label: 'Complementary' },
      { value: 'triadic', label: 'Triadic' },
      { value: 'split', label: 'Split Complementary' },
      { value: 'tetradic', label: 'Tetradic' },
      { value: 'monochromatic', label: 'Monochromatic Shades' },
    ]);
    const cssTa = createTextarea(6, '', true);
    cssTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const colors = generateColorPalette(hexInp.value, harmSel.value as HarmonyType);
      if (!colors) return alert.showError('Enter a valid 3- or 6-digit HEX color (e.g., #0284c7).');
      colorInp.value = colors[1] || hexInp.value;

      const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-5');
      colors.forEach((c, idx) => {
        const card = el('div', 'overflow-hidden rounded-xl border border-slate-200 bg-white');
        const box = el('div', 'h-20 w-full');
        box.style.backgroundColor = c;
        const meta = el('div', 'p-2.5 text-center');
        meta.append(
          el('p', 'text-xs font-bold dtb-mono text-slate-900', c.toUpperCase()),
          el('p', 'text-[11px] text-slate-500', `--color-${idx + 1}`)
        );
        card.append(box, meta);
        grid.append(card);
      });
      cssTa.value = `:root {\n${colors.map((c, i) => `  --palette-${i + 1}: ${c};`).join('\n')}\n}`;
      outputWrap.append(grid, createField('pal-css', 'CSS Custom Properties', cssTa), createCopyButton(() => cssTa.value, slug, 'Copy CSS Variables'));
      trackToolEvent('tool_complete', slug);
    };

    colorInp.addEventListener('input', () => {
      hexInp.value = colorInp.value;
      run();
    });
    hexInp.addEventListener('input', () => {
      if (parseHexColor(hexInp.value)) run();
    });
    harmSel.addEventListener('change', run);
    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('pal-pick', 'Pick Base Color', colorInp),
      createField('pal-hex', 'Base HEX', hexInp),
      createField('pal-harm', 'Harmony Scheme', harmSel)
    );
    root.append(grid, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'color-contrast-checker') {
    const fgPick = createInput('color', '#0f172a');
    fgPick.className = 'h-11 w-16 rounded-lg border border-slate-300 p-1';
    const fgHex = createInput('text', '#0f172a');
    fgHex.className += ' dtb-mono';
    const bgPick = createInput('color', '#ffffff');
    bgPick.className = 'h-11 w-16 rounded-lg border border-slate-300 p-1';
    const bgHex = createInput('text', '#ffffff');
    bgHex.className += ' dtb-mono';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = calculateContrastRatio(fgHex.value, bgHex.value);
      if (!res.ok) return alert.showError(res.error);

      outputWrap.dataset.copyValue = `${res.ratio}:1 (${fgHex.value} on ${bgHex.value})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Contrast Ratio', value: `${res.ratio}:1` },
          { label: 'WCAG AA Normal Text (4.5:1)', value: res.aaNormal ? 'PASS' : 'FAIL' },
          { label: 'WCAG AA Large / UI (3:1)', value: res.aaLarge ? 'PASS' : 'FAIL' },
          { label: 'WCAG AAA Normal (7:1)', value: res.aaaNormal ? 'PASS' : 'FAIL' },
        ])
      );
      const preview = el('div', 'rounded-xl border border-slate-200 p-6 space-y-2');
      preview.style.backgroundColor = bgHex.value;
      preview.style.color = fgHex.value;
      preview.append(
        el('p', 'text-xl font-bold', 'Large Heading Sample (18pt / 14pt Bold)'),
        el('p', 'text-sm leading-relaxed', 'Normal body copy preview: readable foreground text on your selected background helps users across bright screens and visual impairments.')
      );
      outputWrap.append(preview);
      trackToolEvent('tool_complete', slug);
    };

    fgPick.addEventListener('input', () => {
      fgHex.value = fgPick.value;
      run();
    });
    bgPick.addEventListener('input', () => {
      bgHex.value = bgPick.value;
      run();
    });
    [fgHex, bgHex].forEach((n) => n.addEventListener('input', run));

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    const fgRow = el('div', 'flex gap-2');
    fgRow.append(fgPick, fgHex);
    const bgRow = el('div', 'flex gap-2');
    bgRow.append(bgPick, bgHex);
    grid.append(createField('cc-fg', 'Text / Foreground HEX', fgRow), createField('cc-bg', 'Background HEX', bgRow));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Swap Colors', 'secondary', () => {
        const t = fgHex.value;
        fgHex.value = bgHex.value;
        bgHex.value = t;
        fgPick.value = fgHex.value.slice(0, 7);
        bgPick.value = bgHex.value.slice(0, 7);
        run();
      }),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug, 'Copy Ratio')
    );
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'css-gradient-generator') {
    const typeSel = createSelect([
      { value: 'linear', label: 'Linear Gradient' },
      { value: 'radial', label: 'Radial Gradient' },
      { value: 'conic', label: 'Conic Gradient' },
    ]);
    const angleInp = createInput('number', '135', 'Degrees', { min: '0', max: '360' });
    const c1 = createInput('color', '#0ea5e9');
    const c2 = createInput('color', '#6366f1');
    const c3 = createInput('color', '#0f172a');
    [c1, c2, c3].forEach((c) => (c.className = 'h-11 w-full rounded-lg border border-slate-300 p-1'));
    const { wrap: use3W, input: use3Cb } = createCheckbox('Include 3rd color stop', false);
    const previewBox = el('div', 'h-44 w-full rounded-2xl border border-slate-200 shadow-inner');
    const cssTa = createTextarea(3, '', true);
    cssTa.readOnly = true;

    const run = () => {
      const stops = use3Cb.checked ? `${c1.value} 0%, ${c2.value} 50%, ${c3.value} 100%` : `${c1.value} 0%, ${c2.value} 100%`;
      const deg = Number(angleInp.value) || 0;
      const fn =
        typeSel.value === 'linear'
          ? `linear-gradient(${deg}deg, ${stops})`
          : typeSel.value === 'radial'
            ? `radial-gradient(circle, ${stops})`
            : `conic-gradient(from ${deg}deg, ${stops})`;
      previewBox.style.background = fn;
      cssTa.value = `background: ${fn};`;
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-5');
    grid.append(
      createField('gr-type', 'Type', typeSel),
      createField('gr-deg', 'Angle (deg)', angleInp),
      createField('gr-c1', 'Start Stop', c1),
      createField('gr-c2', 'End / Mid Stop', c2),
      createField('gr-c3', '3rd Stop', c3)
    );
    [typeSel, angleInp, c1, c2, c3, use3Cb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-2'), use3W, el('div', 'mt-4'), previewBox, el('div', 'mt-4'), createField('gr-out', 'CSS Code', cssTa), el('div', 'mt-3'), createCopyButton(() => cssTa.value, slug, 'Copy Gradient CSS'));
    run();
    return;
  }

  if (slug === 'css-box-shadow-generator') {
    const xInp = createInput('range', '0', '', { min: '-40', max: '40' });
    const yInp = createInput('range', '14', '', { min: '-40', max: '40' });
    const blurInp = createInput('range', '28', '', { min: '0', max: '80' });
    const spreadInp = createInput('range', '-6', '', { min: '-30', max: '30' });
    const opInp = createInput('range', '0.18', '', { min: '0', max: '1', step: '0.02' });
    const colInp = createInput('color', '#0f172a');
    colInp.className = 'h-11 w-20 rounded-lg border border-slate-300 p-1';
    const { wrap: insetW, input: insetCb } = createCheckbox('Inset shadow', false);
    const previewCard = el('div', 'mx-auto my-6 flex h-36 w-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-700', 'Shadow Preview');
    const cssTa = createTextarea(3, '', true);
    cssTa.readOnly = true;

    const run = () => {
      const rgb = parseHexColor(colInp.value) || { r: 15, g: 23, b: 42, a: 1 };
      const rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opInp.value})`;
      const prefix = insetCb.checked ? 'inset ' : '';
      const val = `${prefix}${xInp.value}px ${yInp.value}px ${blurInp.value}px ${spreadInp.value}px ${rgba}`;
      previewCard.style.boxShadow = val;
      cssTa.value = `box-shadow: ${val};`;
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-2 gap-4 sm:grid-cols-3');
    grid.append(
      createField('bs-x', 'Horizontal Offset (X)', xInp),
      createField('bs-y', 'Vertical Offset (Y)', yInp),
      createField('bs-b', 'Blur Radius', blurInp),
      createField('bs-s', 'Spread Radius', spreadInp),
      createField('bs-o', 'Opacity', opInp),
      createField('bs-c', 'Shadow Color', colInp)
    );
    [xInp, yInp, blurInp, spreadInp, opInp, colInp, insetCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-2'), insetW, previewCard, createField('bs-out', 'Generated CSS', cssTa), el('div', 'mt-3'), createCopyButton(() => cssTa.value, slug, 'Copy box-shadow CSS'));
    run();
    return;
  }

  if (slug === 'hex-to-rgb-converter') {
    const hexInp = createInput('text', '#0284c7', '#RRGGBB or #RRGGBBAA');
    hexInp.className += ' dtb-mono';
    const rInp = createInput('number', '2', 'R', { min: '0', max: '255' });
    const gInp = createInput('number', '132', 'G', { min: '0', max: '255' });
    const bInp = createInput('number', '199', 'B', { min: '0', max: '255' });
    const aInp = createInput('number', '1', 'Alpha', { min: '0', max: '1', step: '0.05' });
    const swatch = el('div', 'h-16 w-full rounded-xl border border-slate-200');

    const updateReadout = (r: number, g: number, b: number, a: number, fromHex: boolean) => {
      alert.clear();
      outputWrap.innerHTML = '';
      if (!fromHex) hexInp.value = rgbaToHex({ r, g, b, a }, a < 0.999);
      const { h, s, l } = rgbToHsl(r, g, b);
      const rgbStr = a < 0.999 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
      const hslStr = a < 0.999 ? `hsla(${h}, ${s}%, ${l}%, ${a})` : `hsl(${h}, ${s}%, ${l}%)`;
      swatch.style.backgroundColor = rgbStr;
      outputWrap.dataset.copyValue = `${hexInp.value} | ${rgbStr} | ${hslStr}`;
      outputWrap.append(
        createStatGrid([
          { label: 'HEX', value: hexInp.value.toUpperCase() },
          { label: 'RGB / RGBA', value: rgbStr },
          { label: 'HSL / HSLA', value: hslStr },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    hexInp.addEventListener('input', () => {
      const parsed = parseHexColor(hexInp.value);
      if (!parsed) return alert.showError('Invalid HEX color. Use 3, 4, 6, or 8 hex digits.');
      rInp.value = String(parsed.r);
      gInp.value = String(parsed.g);
      bInp.value = String(parsed.b);
      aInp.value = String(parsed.a);
      updateReadout(parsed.r, parsed.g, parsed.b, parsed.a, true);
    });

    [rInp, gInp, bInp, aInp].forEach((n) =>
      n.addEventListener('input', () => {
        const r = Math.max(0, Math.min(255, Math.round(Number(rInp.value) || 0)));
        const g = Math.max(0, Math.min(255, Math.round(Number(gInp.value) || 0)));
        const b = Math.max(0, Math.min(255, Math.round(Number(bInp.value) || 0)));
        const a = Math.max(0, Math.min(1, Number(aInp.value) ?? 1));
        updateReadout(r, g, b, a, false);
      })
    );

    const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-5');
    grid.append(
      createField('hr-hex', 'HEX', hexInp),
      createField('hr-r', 'Red (0–255)', rInp),
      createField('hr-g', 'Green (0–255)', gInp),
      createField('hr-b', 'Blue (0–255)', bInp),
      createField('hr-a', 'Alpha (0–1)', aInp)
    );
    const hslDemo = hslToRgb(199, 98, 39);
    void hslDemo;
    root.append(grid, el('div', 'mt-4'), swatch, alert.box, outputWrap, el('div', 'mt-3'), createCopyButton(() => outputWrap.dataset.copyValue || '', slug));
    updateReadout(2, 132, 199, 1, true);
    return;
  }

  // 75-79. CSS / HTML / JS Formatters & Minifiers
  const isCss = slug === 'css-minifier' || slug === 'css-formatter';
  const isHtml = slug === 'html-minifier' || slug === 'html-formatter';
  const isMinifier = slug.endsWith('-minifier');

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

  const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
  grid.append(createField('wd-in', 'Input Code', inTa), createField('wd-out', 'Output Code', outTa));
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton(isMinifier ? 'Minify Code' : 'Format Code', 'primary', () => void run()),
    createCopyButton(() => outTa.value, slug),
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
