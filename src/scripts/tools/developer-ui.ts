import {
  decodeBase64,
  decodeHtmlEntities,
  decodeUrlText,
  encodeBase64,
  encodeHtmlEntities,
  encodeUrlText,
  formatJson,
  generateCryptoPassword,
  generateUuids,
  hashText,
  minifyJson,
  parseUnixTimestamp,
  testRegex,
} from '../../utils/tools/developer';
import { formatBytes, formatNumber } from '../../utils/validation';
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

export function mountDeveloperTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'json-formatter') {
    const inTa = createTextarea(9, 'Paste raw or minified JSON here...', true);
    inTa.value = '{"platform":"DigiToolBay","tools":100,"clientSide":true,"features":["fast","private"]}';
    const outTa = createTextarea(9, 'Formatted JSON will appear here...', true);
    outTa.readOnly = true;
    const indentSel = createSelect([
      { value: '2', label: '2 Spaces' },
      { value: '4', label: '4 Spaces' },
      { value: 'tab', label: 'Tab' },
    ]);
    const { wrap: sortW, input: sortCb } = createCheckbox('Sort object keys alphabetically', false);

    const run = () => {
      alert.clear();
      const indent = indentSel.value === 'tab' ? '\t' : Number(indentSel.value);
      const res = formatJson(inTa.value, { indent, sortKeys: sortCb.checked });
      if (!res.ok) {
        outTa.value = '';
        alert.showError(res.error);
        trackToolEvent('tool_error', slug);
        return;
      }
      outTa.value = res.output;
      alert.showSuccess('Valid JSON formatted cleanly.');
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('jf-in', 'Input JSON', inTa), createField('jf-out', 'Formatted JSON', outTa));
    const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
    opts.append(createField('jf-indent', 'Indentation', indentSel), sortW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Format & Validate', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .json', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/json' }), 'formatted.json', slug, 'json');
      }),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    root.append(grid, opts, actions, alert.box);
    run();
    return;
  }

  if (slug === 'json-minifier') {
    const inTa = createTextarea(8, 'Paste formatted JSON to minify...', true);
    inTa.value = '{\n  "name": "DigiToolBay",\n  "version": 1,\n  "static": true\n}';
    const outTa = createTextarea(8, 'Minified JSON...', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = minifyJson(inTa.value);
      if (!res.ok) {
        outTa.value = '';
        alert.showError(res.error);
        return;
      }
      outTa.value = res.output;
      const saved = res.originalBytes - res.minifiedBytes;
      const pct = res.originalBytes > 0 ? Math.round((saved / res.originalBytes) * 100) : 0;
      outputWrap.append(
        createStatGrid([
          { label: 'Original Size', value: formatBytes(res.originalBytes) },
          { label: 'Minified Size', value: formatBytes(res.minifiedBytes) },
          { label: 'Bytes Saved', value: `${formatBytes(Math.max(0, saved))} (${pct}%)` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('jm-in', 'Input JSON', inTa), createField('jm-out', 'Minified JSON', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Minify JSON', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .json', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/json' }), 'minified.json', slug, 'json');
      }),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'base64-encoder-decoder') {
    const inTa = createTextarea(6, 'Enter UTF-8 plain text or Base64/Base64URL string...', true);
    inTa.value = 'DigiToolBay 🚀 UTF-8 ready';
    const outTa = createTextarea(6, 'Output...', true);
    outTa.readOnly = true;
    const { wrap: urlSafeW, input: urlSafeCb } = createCheckbox('Use URL-safe Base64URL (- and _, no = padding) when encoding', false);

    const doEncode = () => {
      alert.clear();
      if (!inTa.value) {
        alert.showError('Enter text to encode.');
        return;
      }
      outTa.value = encodeBase64(inTa.value, urlSafeCb.checked);
      trackToolEvent('tool_complete', slug, { action: 'encode' });
    };
    const doDecode = () => {
      alert.clear();
      const res = decodeBase64(inTa.value);
      if (!res.ok) {
        outTa.value = '';
        alert.showError(res.error);
        return;
      }
      outTa.value = res.output;
      trackToolEvent('tool_complete', slug, { action: 'decode' });
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('b64-in', 'Input', inTa), createField('b64-out', 'Result', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Encode to Base64', 'primary', doEncode),
      createButton('Decode Base64', 'secondary', doDecode),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    root.append(grid, el('div', 'mt-3'), urlSafeW, actions, alert.box);
    doEncode();
    return;
  }

  if (slug === 'url-encoder-decoder') {
    const inTa = createTextarea(5, 'Paste URL or query parameter string...', true);
    inTa.value = 'https://digitoolbay.com/tools/percentage-calculator/?q=15% of 200&ref=home';
    const outTa = createTextarea(5, 'Encoded or decoded output...', true);
    outTa.readOnly = true;
    const modeSel = createSelect([
      { value: 'component', label: 'Query Component (encodeURIComponent — encodes :, /, ?, &, =)' },
      { value: 'full', label: 'Full URL (encodeURI — keeps scheme & separators intact)' },
    ]);
    const { wrap: plusW, input: plusCb } = createCheckbox('Treat "+" as space when decoding form query strings', true);

    const doEnc = () => {
      alert.clear();
      if (!inTa.value) return alert.showError('Enter input to encode.');
      outTa.value = encodeUrlText(inTa.value, modeSel.value as 'component' | 'full');
      trackToolEvent('tool_complete', slug, { action: 'encode' });
    };
    const doDec = () => {
      alert.clear();
      if (!inTa.value) return alert.showError('Enter percent-encoded text to decode.');
      const res = decodeUrlText(inTa.value, {
        mode: modeSel.value as 'component' | 'full',
        plusAsSpace: plusCb.checked,
      });
      if (!res.ok) {
        outTa.value = '';
        alert.showError(res.error);
        return;
      }
      outTa.value = res.output;
      trackToolEvent('tool_complete', slug, { action: 'decode' });
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('url-in', 'Input', inTa), createField('url-out', 'Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Encode', 'primary', doEnc),
      createButton('Decode', 'secondary', doDec),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    root.append(createField('url-mode', 'Encoding Scope', modeSel), el('div', 'mt-3'), plusW, el('div', 'mt-3'), grid, actions, alert.box);
    doEnc();
    return;
  }

  if (slug === 'html-entity-encoder-decoder') {
    const inTa = createTextarea(6, 'Paste HTML snippet or escaped entities...', true);
    inTa.value = '<button data-tip="Save & Exit">Continue →</button>';
    const outTa = createTextarea(6, 'Escaped or unescaped text...', true);
    outTa.readOnly = true;
    const { wrap: nonAsciiW, input: nonAsciiCb } = createCheckbox('Also encode non-ASCII characters as numeric entities', false);

    const doEnc = () => {
      alert.clear();
      if (!inTa.value) return alert.showError('Enter text to encode.');
      outTa.value = encodeHtmlEntities(inTa.value, nonAsciiCb.checked);
      trackToolEvent('tool_complete', slug, { action: 'encode' });
    };
    const doDec = () => {
      alert.clear();
      if (!inTa.value) return alert.showError('Enter entities to decode.');
      outTa.value = decodeHtmlEntities(inTa.value);
      trackToolEvent('tool_complete', slug, { action: 'decode' });
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('he-in', 'Input', inTa), createField('he-out', 'Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Encode Entities', 'primary', doEnc),
      createButton('Decode Entities', 'secondary', doDec),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    root.append(grid, el('div', 'mt-3'), nonAsciiW, actions, alert.box);
    doEnc();
    return;
  }

  if (slug === 'uuid-generator') {
    const countInp = createInput('number', '5', '1–500', { min: '1', max: '500', step: '1' });
    const { wrap: upW, input: upCb } = createCheckbox('Uppercase', false);
    const { wrap: hyW, input: hyCb } = createCheckbox('Include hyphens (-)', true);
    const { wrap: brW, input: brCb } = createCheckbox('Wrap in {braces}', false);
    const outTa = createTextarea(8, 'Generated UUID v4 list...', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const cnt = Number(countInp.value);
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 500) {
        alert.showError('Count must be between 1 and 500.');
        return;
      }
      outTa.value = generateUuids(cnt, {
        uppercase: upCb.checked,
        hyphens: hyCb.checked,
        braces: brCb.checked,
      }).join('\n');
      trackToolEvent('tool_complete', slug);
    };

    const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
    opts.append(createField('uuid-cnt', 'How Many (1–500)', countInp), upW, hyW, brW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate UUIDs', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .txt', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain' }), 'uuids.txt', slug, 'txt');
      })
    );
    root.append(opts, actions, alert.box, el('div', 'mt-4'), createField('uuid-out', 'Generated RFC 9562/4122 UUID v4 Values', outTa));
    run();
    return;
  }

  if (slug === 'password-generator') {
    const lenInp = createInput('number', '18', 'Length (4–128)', { min: '4', max: '128', step: '1' });
    const { wrap: uW, input: uCb } = createCheckbox('Uppercase (A–Z)', true);
    const { wrap: lW, input: lCb } = createCheckbox('Lowercase (a–z)', true);
    const { wrap: nW, input: nCb } = createCheckbox('Numbers (0–9)', true);
    const { wrap: sW, input: sCb } = createCheckbox('Symbols (!@#$...)', true);
    const { wrap: ambW, input: ambCb } = createCheckbox('Exclude ambiguous (0, O, I, l, 1)', false);
    const outInp = createInput('text', '', '');
    outInp.readOnly = true;
    outInp.className += ' dtb-mono text-base font-semibold';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const len = Number(lenInp.value);
      const res = generateCryptoPassword({
        length: len,
        upper: uCb.checked,
        lower: lCb.checked,
        numbers: nCb.checked,
        symbols: sCb.checked,
        excludeAmbiguous: ambCb.checked,
      });
      if (!res.ok) {
        outInp.value = '';
        alert.showError(res.error);
        return;
      }
      outInp.value = res.password;
      outputWrap.append(
        createStatGrid([
          { label: 'Length', value: `${len} chars` },
          { label: 'Estimated Entropy', value: `${res.entropyBits} bits` },
          { label: 'Random Source', value: 'Web Crypto CSPRNG' },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(uW, lW, nW, sW, ambW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Password', 'primary', run),
      createCopyButton(() => outInp.value, slug, 'Copy Password')
    );
    root.append(createField('pg-len', 'Password Length (4–128)', lenInp), opts, el('div', 'mt-4'), createField('pg-out', 'Generated Password', outInp), actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'sha256-hash-generator') {
    const inTa = createTextarea(5, 'Enter text to hash via Web Crypto SubtleCrypto...', true);
    inTa.value = 'DigiToolBay';
    const algSel = createSelect([
      { value: 'SHA-256', label: 'SHA-256 (Recommended)' },
      { value: 'SHA-512', label: 'SHA-512' },
      { value: 'SHA-384', label: 'SHA-384' },
      { value: 'SHA-1', label: 'SHA-1 (Legacy compatibility only)' },
    ]);
    const hexInp = createInput('text', '', '');
    hexInp.readOnly = true;
    hexInp.className += ' dtb-mono text-xs sm:text-sm';
    const b64Inp = createInput('text', '', '');
    b64Inp.readOnly = true;
    b64Inp.className += ' dtb-mono text-xs sm:text-sm';
    const { wrap: upperW, input: upperCb } = createCheckbox('Uppercase Hex', false);

    const run = async () => {
      alert.clear();
      const res = await hashText(inTa.value, algSel.value as 'SHA-256' | 'SHA-512' | 'SHA-384' | 'SHA-1');
      hexInp.value = upperCb.checked ? res.hex.toUpperCase() : res.hex;
      b64Inp.value = res.base64;
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Compute Hash', 'primary', () => void run()),
      createCopyButton(() => hexInp.value, slug, 'Copy Hex'),
      createCopyButton(() => b64Inp.value, slug, 'Copy Base64'),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        void run();
      })
    );
    [inTa, algSel, upperCb].forEach((n) => n.addEventListener('input', () => void run()));
    root.append(
      createField('sha-in', 'Input UTF-8 Text', inTa),
      el('div', 'mt-3 flex flex-wrap items-center gap-4'),
      createField('sha-alg', 'Algorithm', algSel),
      upperW,
      el('div', 'mt-4 space-y-3'),
      createField('sha-hex', 'Hex Digest', hexInp),
      createField('sha-b64', 'Base64 Digest', b64Inp),
      actions,
      alert.box
    );
    void run();
    return;
  }

  if (slug === 'regex-tester') {
    const patInp = createInput('text', '([a-z0-9._-]+)@([a-z0-9.-]+\\.[a-z]{2,})', 'Regular expression pattern');
    patInp.className += ' dtb-mono';
    const flagsInp = createInput('text', 'gi', 'Flags (g, i, m, s, u)');
    flagsInp.className += ' dtb-mono';
    const sampleTa = createTextarea(5, 'Sample test text...', true);
    sampleTa.value = 'Contact hello@digitoolbay.com or editorial@digitoolbay.com for inquiries.';
    const replaceInp = createInput('text', '', 'Optional replacement string (e.g., [email:$1])');
    replaceInp.className += ' dtb-mono';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = testRegex(
        patInp.value,
        flagsInp.value,
        sampleTa.value,
        replaceInp.value.length > 0 ? replaceInp.value : undefined
      );
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      outputWrap.append(
        createStatGrid([
          { label: 'Total Matches', value: formatNumber(res.matches.length) + (res.truncated ? '+' : '') },
        ])
      );
      const list = el('div', 'space-y-2');
      res.matches.slice(0, 50).forEach((m, idx) => {
        const row = el('div', 'rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dtb-mono break-all');
        const gText = m.groups.length > 0 ? ` | Groups: ${m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(', ')}` : '';
        row.textContent = `#${idx + 1} @ index ${m.index}: "${m.match}"${gText}`;
        list.append(row);
      });
      outputWrap.append(list);
      if (res.replaced !== null) {
        const repBox = el('pre', 'rounded-xl border border-slate-200 bg-white p-3 text-xs dtb-mono whitespace-pre-wrap break-all');
        repBox.textContent = res.replaced;
        outputWrap.append(el('p', 'text-xs font-semibold text-slate-700', 'Replacement Preview'), repBox);
      }
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    const pWrap = createField('rx-pat', 'Pattern', patInp);
    pWrap.className += ' sm:col-span-2';
    grid.append(pWrap, createField('rx-flags', 'Flags (g, i, m, s, u)', flagsInp));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Test Regex', 'primary', run),
      createButton('Clear', 'secondary', () => {
        sampleTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    [patInp, flagsInp, sampleTa, replaceInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), createField('rx-sample', 'Test String', sampleTa), el('div', 'mt-3'), createField('rx-rep', 'Optional Replacement', replaceInp), actions, alert.box, outputWrap);
    run();
    return;
  }

  // 30. Unix Timestamp Converter
  const nowBanner = el('div', 'rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950 dtb-mono');
  const updateLiveEpoch = () => {
    const sec = Math.floor(Date.now() / 1000);
    nowBanner.textContent = `Current Unix Epoch: ${sec} seconds (${Date.now()} ms)`;
  };
  updateLiveEpoch();
  const timerId = window.setInterval(updateLiveEpoch, 1000);
  // Stop timer if removed from DOM
  const obs = new MutationObserver(() => {
    if (!document.body.contains(nowBanner)) {
      clearInterval(timerId);
      obs.disconnect();
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });

  const tsInp = createInput('text', String(Math.floor(Date.now() / 1000)), 'Unix seconds or milliseconds');
  tsInp.className += ' dtb-mono';
  const dtInp = createInput('datetime-local', new Date().toISOString().slice(0, 16));

  const runFromTs = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    const res = parseUnixTimestamp(tsInp.value);
    if (!res.ok) {
      alert.showError(res.error);
      return;
    }
    outputWrap.dataset.copyValue = `${res.isoUtc} (${res.epochSeconds}s)`;
    outputWrap.append(
      createStatGrid([
        { label: 'Detected Input Unit', value: res.unit },
        { label: 'Epoch Seconds', value: String(res.epochSeconds) },
        { label: 'Epoch Milliseconds', value: String(res.epochMs) },
        { label: 'ISO-8601 (UTC)', value: res.isoUtc },
      ])
    );
    const detail = el('div', 'rounded-xl border border-slate-200 bg-white p-4 text-sm space-y-1');
    detail.append(
      el('p', 'text-slate-700', `UTC: ${res.utcString}`),
      el('p', 'text-slate-700', `Your Device Local Time: ${res.localString}`)
    );
    outputWrap.append(detail);
    trackToolEvent('tool_complete', slug);
  };

  const runFromDate = () => {
    alert.clear();
    const d = new Date(dtInp.value);
    if (Number.isNaN(d.getTime())) {
      alert.showError('Select a valid local date and time.');
      return;
    }
    tsInp.value = String(Math.floor(d.getTime() / 1000));
    runFromTs();
  };

  const grid = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2');
  grid.append(
    createField('ts-epoch', 'Unix Timestamp (s / ms / µs)', tsInp),
    createField('ts-dt', 'Or Pick Local Date & Time', dtInp)
  );
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton('Convert Timestamp', 'primary', runFromTs),
    createButton('Convert Date → Epoch', 'secondary', runFromDate),
    createButton('Use Current Time', 'secondary', () => {
      tsInp.value = String(Math.floor(Date.now() / 1000));
      runFromTs();
    }),
    createCopyButton(() => outputWrap.dataset.copyValue || '', slug)
  );
  tsInp.addEventListener('input', runFromTs);
  root.append(nowBanner, grid, actions, alert.box, outputWrap);
  runFromTs();
}
