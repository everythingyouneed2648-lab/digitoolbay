import { parseCsv } from '../../utils/tools/converters';
import { cryptoRandomInt } from '../../utils/tools/developer';
import {
  decodeJwtToken,
  decryptTextAesGcm,
  encryptTextAesGcm,
  evaluatePasswordStrength,
  generateRandomStrings,
  jsonToYaml,
  validateAndFormatXml,
  yamlToJson,
  type StringCharset,
} from '../../utils/tools/security';
import { formatBytes, formatNumber } from '../../utils/validation';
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

export function mountSecurityTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  // 1. Password Strength Checker
  if (slug === 'password-strength-checker') {
    const notice = el(
      'div',
      'rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-300',
      'Evaluated 100% locally in memory. Nothing entered is ever stored, logged, or transmitted over any network.'
    );
    const pwInp = createInput('password', '', 'Enter a test password or passphrase (e.g., Correct-Horse-Staple-94!)');
    pwInp.className += ' dtb-mono';
    const maskCb = createCheckbox('Mask characters while typing', true);
    maskCb.input.addEventListener('change', () => {
      pwInp.type = maskCb.input.checked ? 'password' : 'text';
    });

    const meterWrap = el('div', 'mt-4 space-y-3');
    const barRow = el('div', 'grid grid-cols-5 gap-1.5');
    const bars = Array.from({ length: 5 }, () => el('div', 'h-2 rounded-full bg-slate-500/20 transition-colors'));
    barRow.append(...bars);

    const render = () => {
      outputWrap.innerHTML = '';
      const res = evaluatePasswordStrength(pwInp.value);
      const activeColors = ['bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-400'];
      bars.forEach((b, i) => {
        b.className = `h-2 rounded-full transition-colors ${i <= res.score && pwInp.value.length > 0 ? activeColors[res.score] : 'bg-slate-500/20'}`;
      });
      outputWrap.append(
        createStatGrid([
          { label: 'Strength Rating', value: res.label },
          { label: 'Length', value: `${res.length} chars` },
          { label: 'Estimated Entropy', value: `${res.entropyBits} bits` },
          { label: 'Character Pool', value: `${res.poolSize} symbols` },
        ])
      );
      if (res.warnings.length || res.tips.length) {
        const listCard = el('div', 'rounded-xl border p-4 text-xs dtb-card space-y-2');
        res.warnings.forEach((w) => listCard.append(el('div', 'text-amber-400 font-medium', `Warning: ${w}`)));
        res.tips.forEach((t) => listCard.append(el('div', 'opacity-80', `Tip: ${t}`)));
        outputWrap.append(listCard);
      }
      if (pwInp.value.length > 0) trackToolEvent('tool_complete', slug);
    };

    const maskW = maskCb.wrap;
    const sampleBtn = createButton('Test Strong Passphrase Example', 'secondary', () => {
      pwInp.value = 'River-Cobalt-Lantern-94!Pine';
      render();
    });
    pwInp.addEventListener('input', render);
    root.append(notice, el('div', 'mt-4'), createField('psc-in', 'Test Password / Passphrase', pwInp), el('div', 'mt-2 flex flex-wrap items-center gap-3').appendChild(maskW).parentElement!, meterWrap, outputWrap);
    meterWrap.append(barRow, sampleBtn);
    render();
    return;
  }

  // 2. JWT Decoder (color-coded token segments + copy buttons)
  if (slug === 'jwt-decoder') {
    const warn = el(
      'div',
      'rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300',
      'Inspection Only: Decodes Base64URL header & payload locally without verifying cryptographic signatures. Do not paste live production secrets.'
    );
    const sampleJwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
      'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRpZ2lUb29sQmF5IERlbW8iLCJyb2xlIjoiZWRpdG9yIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDB9.' +
      'dGVzdC1zaWduYXR1cmUtb25seQ';
    const inTa = createTextarea(4, 'Paste JWT (header.payload.signature)...', true);
    inTa.value = sampleJwt;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const raw = inTa.value.trim().replace(/^Bearer\s+/i, '');
      const parts = raw.split('.');
      const res = decodeJwtToken(inTa.value);
      if (!res.ok) return alert.showError(res.error);

      // Visual color-coded ribbon of Header.Payload.Signature
      const ribbon = el('div', 'rounded-xl border p-3.5 text-xs dtb-mono break-all dtb-card leading-relaxed');
      const hdrSpan = el('span', 'text-sky-400 font-semibold', parts[0] || '');
      const paySpan = el('span', 'text-violet-400 font-semibold', parts[1] || '');
      const sigSpan = el('span', 'text-emerald-400 font-semibold', parts[2] || '');
      ribbon.append(
        el('div', 'mb-1.5 font-sans text-[11px] font-bold uppercase tracking-wider opacity-70', 'Color-Coded Token Structure (Header · Payload · Signature)'),
        hdrSpan,
        el('span', 'opacity-50 mx-0.5', '.'),
        paySpan,
        el('span', 'opacity-50 mx-0.5', '.'),
        sigSpan
      );

      const headerJson = JSON.stringify(res.data.header, null, 2);
      const payloadJson = JSON.stringify(res.data.payload, null, 2);

      const cols = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
      const hBox = el('div', 'rounded-xl border p-4 dtb-card');
      const hTop = el('div', 'mb-2 flex items-center justify-between');
      hTop.append(el('span', 'text-xs font-bold uppercase tracking-wider text-sky-400', 'Header'), createCopyButton(() => headerJson, slug, 'Copy Header'));
      hBox.append(hTop, el('pre', 'overflow-x-auto text-xs dtb-mono whitespace-pre-wrap', headerJson));

      const pBox = el('div', 'rounded-xl border p-4 dtb-card');
      const pTop = el('div', 'mb-2 flex items-center justify-between');
      pTop.append(el('span', 'text-xs font-bold uppercase tracking-wider text-violet-400', 'Payload Claims'), createCopyButton(() => payloadJson, slug, 'Copy Payload'));
      pBox.append(pTop, el('pre', 'overflow-x-auto text-xs dtb-mono whitespace-pre-wrap', payloadJson));
      cols.append(hBox, pBox);

      const stats: Array<{ label: string; value: string }> = [
        { label: 'Algorithm (alg)', value: res.data.algorithm },
        { label: 'Signature Segment', value: res.data.signaturePresent ? 'Present (Unverified)' : 'Empty' },
      ];
      res.data.timeClaims.forEach((tc) => {
        stats.push({
          label: `${tc.claim.toUpperCase()} (${tc.iso.slice(0, 10)})`,
          value: tc.status || tc.iso,
        });
      });

      outputWrap.append(ribbon, createStatGrid(stats), cols);
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-3 flex flex-wrap gap-2');
    actions.append(
      createButton('Decode JWT', 'primary', run),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    inTa.addEventListener('input', run);
    root.append(warn, el('div', 'mt-4'), createField('jwt-in', 'JWT String', inTa), actions, alert.box, outputWrap);
    run();
    return;
  }

  // 3. Text Encryption & Decryption (Web Crypto AES-256-GCM)
  if (slug === 'text-encryption-decryption') {
    const info = el(
      'div',
      'rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300',
      'Uses Web Crypto AES-256-GCM with 120,000 PBKDF2-SHA256 key-derivation iterations, random 16-byte salt, and random 12-byte IV inside your browser.'
    );
    const passInp = createInput('password', '', 'Secret encryption/decryption passphrase');
    const showPassCb = createCheckbox('Show passphrase', false);
    showPassCb.input.addEventListener('change', () => {
      passInp.type = showPassCb.input.checked ? 'text' : 'password';
    });

    const inTa = createTextarea(7, 'Enter plaintext to encrypt, or paste encrypted JSON payload to decrypt...', true);
    const outTa = createTextarea(7, 'Encrypted JSON payload or decrypted plaintext...', true);
    outTa.readOnly = true;

    const doEncrypt = async () => {
      alert.clear();
      try {
        outTa.value = await encryptTextAesGcm(inTa.value, passInp.value);
        alert.showSuccess('Encrypted locally using AES-256-GCM (PBKDF2 120k iterations).');
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Encryption failed.');
      }
    };

    const doDecrypt = async () => {
      alert.clear();
      try {
        outTa.value = await decryptTextAesGcm(inTa.value, passInp.value);
        alert.showSuccess('Decrypted & authenticated payload locally.');
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        outTa.value = '';
        alert.showError(err instanceof Error ? err.message : 'Decryption failed.');
      }
    };

    const dz = createDropzone({
      accept: '.json,.txt,application/json,text/plain',
      label: 'Load .enc.json File',
      hint: 'Or load an exported .enc.json payload file from disk',
      onFiles: async (files) => {
        inTa.value = await files[0].text();
        alert.showInfo(`Loaded ${files[0].name} into input.`);
      },
      onError: (m) => alert.showError(m),
    });

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('enc-in', 'Input Text / Ciphertext JSON', inTa), createField('enc-out', 'Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Encrypt (AES-256-GCM)', 'primary', () => void doEncrypt()),
      createButton('Decrypt', 'secondary', () => void doDecrypt()),
      createCopyButton(() => outTa.value, slug, 'Copy Output'),
      createButton('Download .enc.json', 'secondary', () => {
        if (!outTa.value.trim()) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/json;charset=utf-8' }), 'encrypted-payload.enc.json', slug, 'json');
      })
    );
    root.append(info, el('div', 'mt-4'), createField('enc-pass', 'Passphrase', passInp), el('div', 'mt-2'), showPassCb.wrap, el('div', 'mt-3'), grid, el('div', 'mt-3'), dz.root, actions, alert.box);
    return;
  }

  // 4. File Checksum Calculator
  if (slug === 'checksum-calculator') {
    const algSel = createSelect([
      { value: 'SHA-256', label: 'SHA-256 (Standard Verification)' },
      { value: 'SHA-512', label: 'SHA-512' },
      { value: 'SHA-384', label: 'SHA-384' },
      { value: 'SHA-1', label: 'SHA-1 (Legacy compatibility only)' },
    ]);
    const expectInp = createInput('text', '', 'Optional expected hex checksum to compare against');
    expectInp.className += ' dtb-mono';
    let lastHash = '';
    let lastFile: File | null = null;

    const computeFile = async () => {
      if (!lastFile) return;
      alert.clear();
      outputWrap.innerHTML = '';
      try {
        const buf = await lastFile.arrayBuffer();
        const digest = await crypto.subtle.digest(algSel.value, buf);
        const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
        lastHash = hex;
        outputWrap.dataset.copyValue = hex;

        const exp = expectInp.value.trim().toLowerCase();
        let matchLabel = 'Not compared';
        if (exp) matchLabel = exp === hex ? 'EXACT MATCH' : 'MISMATCH';

        outputWrap.append(
          createStatGrid([
            { label: 'File Name', value: lastFile.name },
            { label: 'File Size', value: formatBytes(lastFile.size) },
            { label: 'Algorithm', value: algSel.value },
            { label: 'Verification', value: matchLabel },
          ])
        );
        const hashBox = el('pre', 'rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-100 dtb-mono break-all whitespace-pre-wrap', hex);
        outputWrap.append(hashBox, createCopyButton(() => lastHash, slug, 'Copy Checksum'));
        if (exp && exp !== hex) alert.showError('Checksum does NOT match the expected hash.');
        else if (exp && exp === hex) alert.showSuccess('Checksum matches the expected digest!');
        trackToolEvent('tool_complete', slug);
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Unable to compute file checksum.');
      }
    };

    const dz = createDropzone({
      accept: '*/*',
      label: 'Select File to Hash Locally',
      hint: 'Drop ANY file (ISO, ZIP, PDF, binary) to hash locally with Web Crypto API',
      onFiles: async (files) => {
        lastFile = files[0];
        await computeFile();
      },
      onError: (m) => alert.showError(m),
    });

    algSel.addEventListener('change', () => void computeFile());
    expectInp.addEventListener('input', () => void computeFile());
    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(createField('cs-alg', 'Digest Algorithm', algSel), createField('cs-exp', 'Expected Hash (Optional)', expectInp));
    root.append(grid, el('div', 'mt-4'), dz.root, alert.box, outputWrap);
    return;
  }

  // 5. Cryptographic Random Number Generator
  if (slug === 'random-number-generator') {
    const minInp = createInput('number', '1');
    const maxInp = createInput('number', '100');
    const cntInp = createInput('number', '10', '', { min: '1', max: '500' });
    const allowDup = createCheckbox('Allow duplicate values', true);
    const sortAsc = createCheckbox('Sort results ascending', false);
    const outTa = createTextarea(6, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const min = Math.round(Number(minInp.value));
      const max = Math.round(Number(maxInp.value));
      const cnt = Math.round(Number(cntInp.value));
      if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
        return alert.showError('Min integer must be <= Max integer.');
      }
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 500) {
        return alert.showError('Count must be between 1 and 500.');
      }
      const span = max - min + 1;
      if (!allowDup.input.checked && cnt > span) {
        return alert.showError(`Cannot draw ${cnt} unique numbers from a range of ${span} values.`);
      }
      const vals: number[] = [];
      const seen = new Set<number>();
      while (vals.length < cnt) {
        const n = cryptoRandomInt(min, max);
        if (!allowDup.input.checked) {
          if (seen.has(n)) continue;
          seen.add(n);
        }
        vals.push(n);
      }
      if (sortAsc.input.checked) vals.sort((a, b) => a - b);
      outTa.value = vals.join(', ');
      const sum = vals.reduce((a, b) => a + b, 0);
      outputWrap.append(
        createStatGrid([
          { label: 'Count', value: String(vals.length) },
          { label: 'Min Drawn', value: String(Math.min(...vals)) },
          { label: 'Max Drawn', value: String(Math.max(...vals)) },
          { label: 'Average', value: (sum / vals.length).toFixed(2) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    grid.append(createField('rng-min', 'Min Integer', minInp), createField('rng-max', 'Max Integer', maxInp), createField('rng-cnt', 'Count', cntInp));
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(allowDup.wrap, sortAsc.wrap);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Generate Numbers', 'primary', run), createCopyButton(() => outTa.value, slug));
    [minInp, maxInp, cntInp, allowDup.input, sortAsc.input].forEach((n) => n.addEventListener('change', run));
    root.append(grid, opts, actions, alert.box, outputWrap, el('div', 'mt-4'), createField('rng-out', 'Web Crypto Random Numbers', outTa));
    run();
    return;
  }

  // 6. Random String / API Token Generator
  if (slug === 'random-string-generator') {
    const lenInp = createInput('number', '32', '', { min: '1', max: '256' });
    const cntInp = createInput('number', '5', '', { min: '1', max: '200' });
    const csSel = createSelect([
      { value: 'alphanumeric', label: 'Alphanumeric (A-Z, a-z, 0-9)' },
      { value: 'base64url', label: 'Base64URL Token (A-Z, a-z, 0-9, -_)' },
      { value: 'hex', label: 'Hexadecimal (0-9, a-f)' },
      { value: 'lowercase', label: 'Lowercase Letters' },
      { value: 'digits', label: 'Numeric Digits (0-9)' },
      { value: 'custom', label: 'Custom Alphabet' },
    ]);
    const custInp = createInput('text', 'ABCDEF123456', 'Characters for custom alphabet');
    custInp.className += ' dtb-mono';
    const custField = createField('rsg-cust', 'Custom Alphabet', custInp);
    const outTa = createTextarea(7, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      custField.style.display = csSel.value === 'custom' ? '' : 'none';
      const res = generateRandomStrings({
        length: Number(lenInp.value),
        count: Number(cntInp.value),
        charset: csSel.value as StringCharset,
        customChars: custInp.value,
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.values.join('\n');
      outputWrap.append(
        createStatGrid([
          { label: 'Tokens Generated', value: String(res.values.length) },
          { label: 'Entropy / Token', value: `${res.entropyBits} bits` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4');
    grid.append(
      createField('rsg-len', 'Length', lenInp),
      createField('rsg-cnt', 'Count', cntInp),
      createField('rsg-cs', 'Character Set', csSel),
      custField
    );
    const presets = el('div', 'mb-3 flex flex-wrap items-center gap-2');
    presets.append(el('span', 'text-xs font-semibold text-slate-500', 'Quick Presets:'));
    [
      { label: '64-Char Hex (256-bit)', len: '64', cs: 'hex' },
      { label: '32-Char Hex (128-bit)', len: '32', cs: 'hex' },
      { label: '43-Char Base64URL', len: '43', cs: 'base64url' },
      { label: '24-Char Alphanumeric', len: '24', cs: 'alphanumeric' },
    ].forEach((p) =>
      presets.append(
        createButton(p.label, 'secondary', () => {
          lenInp.value = p.len;
          csSel.value = p.cs;
          run();
        })
      )
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Regenerate Tokens', 'primary', run),
      createCopyButton(() => outTa.value, slug, 'Copy All Tokens'),
      createButton('Download .txt', 'secondary', () => {
        if (outTa.value) triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain;charset=utf-8' }), 'random-tokens.txt', slug, 'txt');
      })
    );
    [lenInp, cntInp, csSel, custInp].forEach((n) => n.addEventListener('input', run));
    root.append(presets, grid, actions, alert.box, outputWrap, el('div', 'mt-4'), createField('rsg-out', 'Generated Strings', outTa));
    run();
    return;
  }

  // 7. Interactive CSV Viewer & Filter
  if (slug === 'csv-viewer') {
    const ta = createTextarea(5, 'Paste CSV or drop a .csv file...', true);
    ta.value =
      'Tool,Category,Uploads,Max_File_Limit,Price\n' +
      'Merge PDF,PDF Tools,0 (Local),RAM Only,Free\n' +
      'Image Compressor,Image Tools,0 (Local),Batch 20 + ZIP,Free\n' +
      'AES-256 Encrypt,Security,0 (Local),Unlimited,Free\n' +
      'Invoice Generator,Productivity,0 (Local),Unlimited,Free';
    const delimSel = createSelect([
      { value: ',', label: 'Comma (,)' },
      { value: ';', label: 'Semicolon (;)' },
      { value: '\t', label: 'Tab (TSV)' },
    ]);
    const filterInp = createInput('search', '', 'Filter rows across all columns...');
    let filteredCsv = '';

    const renderTable = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      if (!ta.value.trim()) {
        filteredCsv = '';
        return alert.showError('Paste CSV text or load a CSV file.');
      }
      const parsed = parseCsv(ta.value, delimSel.value);
      if (!parsed.ok) return alert.showError(parsed.error);
      const rows = parsed.rows;
      if (rows.length === 0) return alert.showError('No rows detected.');

      const headers = rows[0];
      const q = filterInp.value.trim().toLowerCase();
      const bodyRows = rows.slice(1).filter((r: string[]) => !q || r.some((cell: string) => cell.toLowerCase().includes(q)));

      const esc = (v: string) => (v.includes(',') || v.includes('"') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v);
      filteredCsv = [headers.map(esc).join(','), ...bodyRows.map((r: string[]) => r.map(esc).join(','))].join('\n');

      outputWrap.append(
        createStatGrid([
          { label: 'Columns', value: String(headers.length) },
          { label: 'Total Data Rows', value: formatNumber(rows.length - 1) },
          { label: 'Matched Rows', value: formatNumber(bodyRows.length) },
        ])
      );

      const tbl = el('table', 'min-w-full divide-y text-left text-xs');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      headers.forEach((h: string) => hr.append(el('th', 'px-3 py-2 font-bold uppercase opacity-75', h || '(col)')));
      thead.append(hr);

      const tbody = el('tbody', 'divide-y');
      bodyRows.slice(0, 250).forEach((r: string[]) => {
        const tr = document.createElement('tr');
        headers.forEach((_: string, idx: number) => tr.append(el('td', 'px-3 py-2', r[idx] ?? '')));
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      const wrap = el('div', 'max-h-[420px] overflow-auto rounded-xl border dtb-card');
      wrap.append(tbl);
      outputWrap.append(wrap);
      trackToolEvent('tool_complete', slug);
    };

    const dz = createDropzone({
      accept: '.csv,.tsv,text/csv,text/plain',
      label: 'Drop CSV or TSV File',
      hint: 'Drop .csv or .tsv file from computer (stays offline)',
      onFiles: async (files) => {
        ta.value = await files[0].text();
        renderTable();
      },
      onError: (m) => alert.showError(m),
    });

    const controls = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2');
    controls.append(createField('cv-del', 'Delimiter', delimSel), createField('cv-q', 'Filter Rows', filterInp));
    const exportBtn = createButton('Export Filtered CSV', 'secondary', () => {
      if (filteredCsv) triggerBlobDownload(new Blob([filteredCsv], { type: 'text/csv;charset=utf-8' }), 'filtered-data.csv', slug, 'csv');
    });
    [ta, delimSel, filterInp].forEach((n) => n.addEventListener('input', renderTable));
    root.append(createField('cv-ta', 'CSV Input', ta), el('div', 'mt-3'), dz.root, controls, el('div', 'mt-3').appendChild(exportBtn).parentElement!, alert.box, outputWrap);
    renderTable();
    return;
  }

  // 8. XML Formatter & Validator
  if (slug === 'xml-formatter-validator') {
    const inTa = createTextarea(9, 'Paste XML document...', true);
    inTa.value = '<catalog><tool id="101"><name>DigiToolBay</name><mode>Local</mode></tool></catalog>';
    const outTa = createTextarea(9, '', true);
    outTa.readOnly = true;
    const modeSel = createSelect([
      { value: '2', label: 'Format (2-Space Indent)' },
      { value: '4', label: 'Format (4-Space Indent)' },
      { value: 'min', label: 'Minify XML' },
    ]);

    const run = () => {
      alert.clear();
      const res = validateAndFormatXml(inTa.value, {
        minify: modeSel.value === 'min',
        indent: modeSel.value === '4' ? '    ' : '  ',
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.output;
      alert.showSuccess('Well-formed XML validated locally.');
      trackToolEvent('tool_complete', slug);
    };

    const dz = createDropzone({
      accept: '.xml,text/xml,application/xml',
      label: 'Drop XML File',
      hint: 'Or drop an .xml file to validate & pretty-print',
      onFiles: async (files) => {
        inTa.value = await files[0].text();
        run();
      },
      onError: (m) => alert.showError(m),
    });

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('xml-in', 'Input XML', inTa), createField('xml-out', 'Validated Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap items-center gap-2');
    actions.append(
      createField('xml-mode', 'Mode', modeSel),
      createButton('Format & Validate', 'primary', run),
      createCopyButton(() => outTa.value, slug, 'Copy XML'),
      createButton('Download .xml', 'secondary', () => {
        if (outTa.value) triggerBlobDownload(new Blob([outTa.value], { type: 'application/xml;charset=utf-8' }), 'formatted.xml', slug, 'xml');
      })
    );
    [inTa, modeSel].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), dz.root, actions, alert.box);
    run();
    return;
  }

  // 9-10. YAML <-> JSON Converters (live + indent + file load + download)
  const isYamlToJson = slug === 'yaml-to-json-converter';
  const indentSel = createSelect([
    { value: '2', label: '2-Space Indentation' },
    { value: '4', label: '4-Space Indentation' },
  ]);
  const inTa = createTextarea(9, isYamlToJson ? 'Paste YAML...' : 'Paste JSON...', true);
  inTa.value = isYamlToJson
    ? 'site: DigiToolBay\nprivacy:\n  uploads: false\n  offlineReady: true\ntoolsCount: 100'
    : '{\n  "site": "DigiToolBay",\n  "privacy": {\n    "uploads": false,\n    "offlineReady": true\n  },\n  "toolsCount": 100\n}';
  const outTa = createTextarea(9, '', true);
  outTa.readOnly = true;

  const run = () => {
    alert.clear();
    const indent = Number(indentSel.value) || 2;
    if (isYamlToJson) {
      const res = yamlToJson(inTa.value, indent);
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.json;
    } else {
      const res = jsonToYaml(inTa.value, indent);
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.yaml;
    }
    trackToolEvent('tool_complete', slug);
  };

  const dz = createDropzone({
    accept: isYamlToJson ? '.yaml,.yml,text/yaml' : '.json,application/json',
    label: isYamlToJson ? 'Drop YAML File' : 'Drop JSON File',
    hint: isYamlToJson ? 'Or drop a .yaml / .yml file' : 'Or drop a .json file',
    onFiles: async (files) => {
      inTa.value = await files[0].text();
      run();
    },
    onError: (m) => alert.showError(m),
  });

  const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
  grid.append(
    createField('yj-in', isYamlToJson ? 'YAML Input' : 'JSON Input', inTa),
    createField('yj-out', isYamlToJson ? 'JSON Output' : 'YAML Output', outTa)
  );
  const ext = isYamlToJson ? 'json' : 'yaml';
  const actions = el('div', 'mt-4 flex flex-wrap items-end gap-2');
  actions.append(
    createField('yj-ind', 'Indentation', indentSel),
    createButton(isYamlToJson ? 'Convert YAML -> JSON' : 'Convert JSON -> YAML', 'primary', run),
    createCopyButton(() => outTa.value, slug),
    createButton(`Download .${ext}`, 'secondary', () => {
      if (outTa.value) triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain;charset=utf-8' }), `converted.${ext}`, slug, ext);
    })
  );
  [inTa, indentSel].forEach((n) => n.addEventListener('input', run));
  root.append(grid, el('div', 'mt-3'), dz.root, actions, alert.box);
  run();
}
