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

  if (slug === 'password-strength-checker') {
    const notice = el(
      'div',
      'rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900',
      'Privacy Guarantee: Evaluation happens strictly inside your browser memory. Never enter live bank or primary passwords on public sites; use synthetic test variants or our Password Generator.'
    );
    const pwInp = createInput('text', 'correct-horse-battery-staple-42', 'Enter a synthetic test string...');
    pwInp.className += ' dtb-mono';
    pwInp.autocomplete = 'off';
    const { wrap: maskW, input: maskCb } = createCheckbox('Mask characters', false);
    maskCb.addEventListener('change', () => {
      pwInp.type = maskCb.checked ? 'password' : 'text';
    });

    const run = () => {
      outputWrap.innerHTML = '';
      const res = evaluatePasswordStrength(pwInp.value);
      const colors = ['bg-rose-600', 'bg-orange-500', 'bg-amber-500', 'bg-sky-600', 'bg-emerald-600'];
      const barTrack = el('div', 'h-3 w-full overflow-hidden rounded-full bg-slate-200');
      const barFill = el('div', `h-full transition-all ${colors[res.score]}`);
      barFill.style.width = `${(res.score + 1) * 20}%`;
      barTrack.append(barFill);

      outputWrap.append(
        barTrack,
        createStatGrid([
          { label: 'Assessment', value: res.label },
          { label: 'Length', value: `${res.length} chars` },
          { label: 'Character Pool', value: `${res.poolSize} chars` },
          { label: 'Effective Entropy (Est.)', value: `${res.entropyBits} bits` },
        ])
      );
      if (res.warnings.length > 0) {
        const wCard = el('div', 'rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900 space-y-1');
        wCard.append(el('p', 'font-bold', 'Pattern Warnings'));
        res.warnings.forEach((w) => wCard.append(el('p', '', `• ${w}`)));
        outputWrap.append(wCard);
      }
      const tCard = el('div', 'rounded-xl border border-slate-200 bg-white p-4 text-xs sm:text-sm text-slate-700 space-y-1');
      tCard.append(el('p', 'font-bold text-slate-900', 'Recommendations'));
      res.tips.forEach((t) => tCard.append(el('p', '', `• ${t}`)));
      outputWrap.append(tCard);
    };

    pwInp.addEventListener('input', run);
    root.append(notice, el('div', 'mt-4'), createField('psc-in', 'Test Password / Passphrase', pwInp), el('div', 'mt-2'), maskW, outputWrap);
    run();
    return;
  }

  if (slug === 'jwt-decoder') {
    const warn = el(
      'div',
      'rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950 font-medium',
      'Important Security Notice: Decoding a JWT only reads its Base64URL JSON header and payload. It does NOT verify the cryptographic signature or prove the token is authentic or trustworthy.'
    );
    const inTa = createTextarea(4, 'Paste JWT token (header.payload.signature)...', true);
    inTa.value = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRpZ2lUb29sQmF5IERlbW8iLCJpYXQiOjE3NjQxNjAwMDAsImV4cCI6MTc5NTY5NjAwMH0.demo-signature-not-verified';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      if (!inTa.value.trim()) return;
      const res = decodeJwtToken(inTa.value);
      if (!res.ok) return alert.showError(res.error);
      const d = res.data;
      outputWrap.append(
        createStatGrid([
          { label: 'Declared Algorithm', value: d.algorithm },
          { label: 'Signature Segment', value: d.signaturePresent ? 'Present (Unverified)' : 'Empty / Unsigned' },
        ])
      );
      if (d.algorithm.toLowerCase() === 'none') {
        alert.showError('Warning: Token declares alg="none" (unprotected/unsigned JWT).');
      }
      if (d.timeClaims.length > 0) {
        const claimsBox = el('div', 'rounded-xl border border-slate-200 bg-white p-4 text-xs sm:text-sm space-y-1');
        claimsBox.append(el('p', 'font-bold text-slate-900', 'Timestamp Claims'));
        d.timeClaims.forEach((tc) => {
          claimsBox.append(el('p', 'dtb-mono text-slate-700', `${tc.claim}: ${tc.iso} (${tc.timestamp})${tc.status ? ` — ${tc.status}` : ''}`));
        });
        outputWrap.append(claimsBox);
      }
      const hPre = el('pre', 'rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100 dtb-mono overflow-x-auto');
      hPre.textContent = JSON.stringify(d.header, null, 2);
      const pPre = el('pre', 'rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100 dtb-mono overflow-x-auto');
      pPre.textContent = JSON.stringify(d.payload, null, 2);
      outputWrap.append(
        el('p', 'text-xs font-semibold text-slate-700', 'Decoded Header'),
        hPre,
        el('p', 'text-xs font-semibold text-slate-700', 'Decoded Payload'),
        pPre
      );
      trackToolEvent('tool_complete', slug);
    };

    inTa.addEventListener('input', run);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Decode JWT', 'primary', run),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    root.append(warn, el('div', 'mt-4'), createField('jwt-in', 'JWT String', inTa), actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'text-encryption-decryption') {
    const info = el(
      'div',
      'rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs sm:text-sm text-sky-950',
      'Uses standard browser Web Crypto API: PBKDF2-HMAC-SHA256 (310,000 iterations, random 16-byte salt) + AES-256-GCM authenticated encryption (random 12-byte IV). Provided as an open utility; no independent third-party audit is claimed.'
    );
    const passInp = createInput('password', '', 'Enter strong encryption passphrase');
    const inTa = createTextarea(6, 'Enter plaintext to encrypt OR paste encrypted JSON envelope to decrypt...', true);
    const outTa = createTextarea(6, 'Encrypted envelope or decrypted plaintext...', true);
    outTa.readOnly = true;

    const doEnc = async () => {
      alert.clear();
      try {
        outTa.value = await encryptTextAesGcm(inTa.value, passInp.value);
        alert.showSuccess('Encrypted locally with fresh random salt & IV.');
        trackToolEvent('tool_complete', slug, { action: 'encrypt' });
      } catch (err) {
        alert.showError(err instanceof Error ? err.message : 'Encryption failed.');
      }
    };
    const doDec = async () => {
      alert.clear();
      try {
        outTa.value = await decryptTextAesGcm(inTa.value, passInp.value);
        alert.showSuccess('Authenticated decryption succeeded.');
        trackToolEvent('tool_complete', slug, { action: 'decrypt' });
      } catch (err) {
        outTa.value = '';
        alert.showError(err instanceof Error ? err.message : 'Decryption failed.');
      }
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('enc-in', 'Input Text / Ciphertext JSON', inTa), createField('enc-out', 'Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Encrypt (AES-256-GCM)', 'primary', () => void doEnc()),
      createButton('Decrypt', 'secondary', () => void doDec()),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        inTa.value = '';
        outTa.value = '';
        passInp.value = '';
        alert.clear();
      })
    );
    root.append(info, el('div', 'mt-4'), createField('enc-pass', 'Passphrase', passInp), el('div', 'mt-3'), grid, actions, alert.box);
    return;
  }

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
      const hashBox = el('pre', 'rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100 dtb-mono break-all whitespace-pre-wrap', hex);
      outputWrap.append(hashBox, createCopyButton(() => lastHash, slug, 'Copy Checksum'));
      if (exp && exp !== hex) alert.showError('Checksum does NOT match the expected hash.');
      else if (exp && exp === hex) alert.showSuccess('Checksum matches the expected hash exactly.');
      trackToolEvent('tool_complete', slug);
    };

    const dz = createDropzone({
      accept: '*/*',
      maxSizeBytes: 250 * 1024 * 1024,
      label: 'Drop any file here to compute its local Web Crypto checksum',
      hint: 'Hashed completely in browser memory (files are never uploaded)',
      onFiles: (files) => {
        lastFile = files[0];
        void computeFile();
      },
      onError: (m) => alert.showError(m),
    });

    algSel.addEventListener('change', () => void computeFile());
    expectInp.addEventListener('input', () => void computeFile());
    const grid = el('div', 'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('cs-alg', 'Digest Algorithm', algSel), createField('cs-exp', 'Expected Hash (Optional)', expectInp));
    root.append(dz.root, grid, alert.box, outputWrap);
    return;
  }

  if (slug === 'random-number-generator') {
    const minInp = createInput('number', '1', 'Minimum integer', { step: '1' });
    const maxInp = createInput('number', '100', 'Maximum integer', { step: '1' });
    const cntInp = createInput('number', '5', 'How many numbers (1–500)', { min: '1', max: '500', step: '1' });
    const { wrap: uniqW, input: uniqCb } = createCheckbox('Unique numbers only (no duplicates)', true);
    const { wrap: sortW, input: sortCb } = createCheckbox('Sort generated numbers ascending', false);
    const outTa = createTextarea(4, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const min = Number(minInp.value);
      const max = Number(maxInp.value);
      const cnt = Number(cntInp.value);
      if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
        return alert.showError('Enter whole integers where Minimum <= Maximum.');
      }
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 500) {
        return alert.showError('Count must be between 1 and 500.');
      }
      const span = max - min + 1;
      if (uniqCb.checked && cnt > span) {
        return alert.showError(`Cannot pick ${cnt} unique integers from a range of only ${span} values.`);
      }
      const vals: number[] = [];
      const used = new Set<number>();
      while (vals.length < cnt) {
        const pick = cryptoRandomInt(min, max);
        if (uniqCb.checked) {
          if (used.has(pick)) continue;
          used.add(pick);
        }
        vals.push(pick);
      }
      if (sortCb.checked) vals.sort((a, b) => a - b);
      outTa.value = vals.join(', ');
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(createField('rng-min', 'Min Integer', minInp), createField('rng-max', 'Max Integer', maxInp), createField('rng-cnt', 'Count', cntInp));
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(uniqW, sortW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Generate Numbers', 'primary', run), createCopyButton(() => outTa.value, slug));
    root.append(grid, opts, actions, alert.box, el('div', 'mt-4'), createField('rng-out', 'Web Crypto Random Numbers', outTa));
    run();
    return;
  }

  if (slug === 'random-string-generator') {
    const lenInp = createInput('number', '24', 'Length (1–256)', { min: '1', max: '256', step: '1' });
    const cntInp = createInput('number', '5', 'Count (1–200)', { min: '1', max: '200', step: '1' });
    const csSel = createSelect([
      { value: 'alphanumeric', label: 'Alphanumeric (A–Z, a–z, 0–9)' },
      { value: 'hex', label: 'Hexadecimal (0–9, a–f)' },
      { value: 'base64url', label: 'Base64URL (A–Z, a–z, 0–9, -, _)' },
      { value: 'lowercase', label: 'Lowercase Letters (a–z)' },
      { value: 'digits', label: 'Digits Only (0–9)' },
      { value: 'custom', label: 'Custom Alphabet' },
    ]);
    const custInp = createInput('text', 'ABCDEF0123456789', 'Custom characters');
    const outTa = createTextarea(6, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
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
      outputWrap.append(createStatGrid([{ label: 'Estimated Entropy per String', value: `${res.entropyBits} bits` }]));
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');
    grid.append(
      createField('rsg-len', 'Length', lenInp),
      createField('rsg-cnt', 'Count', cntInp),
      createField('rsg-cs', 'Character Set', csSel),
      createField('rsg-cust', 'Custom Alphabet', custInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Generate Strings', 'primary', run), createCopyButton(() => outTa.value, slug));
    root.append(grid, actions, alert.box, outputWrap, el('div', 'mt-4'), createField('rsg-out', 'Generated Strings', outTa));
    run();
    return;
  }

  if (slug === 'csv-viewer') {
    const ta = createTextarea(5, 'Paste CSV text or drop a .csv file below...', true);
    ta.value = 'tool,category,processing\nPercentage Calculator,Calculators,Local Browser\nMerge PDF,PDF Tools,Local Browser\nJWT Decoder,Data & Security,Local Browser';
    const delimSel = createSelect([
      { value: ',', label: 'Comma (,)' },
      { value: ';', label: 'Semicolon (;)' },
      { value: '\t', label: 'Tab (TSV)' },
    ]);
    const filterInp = createInput('search', '', 'Filter rows...');
    let sortCol = -1;
    let sortAsc = true;

    const renderTable = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const parsed = parseCsv(ta.value, delimSel.value);
      if (!parsed.ok) return alert.showError(parsed.error);
      const rows = parsed.rows.filter((r) => !(r.length === 1 && r[0] === ''));
      if (rows.length === 0) return alert.showError('CSV has no rows.');

      const headers = rows[0];
      let dataRows = rows.slice(1);
      const q = filterInp.value.trim().toLowerCase();
      if (q) {
        dataRows = dataRows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
      }
      if (sortCol >= 0) {
        dataRows = [...dataRows].sort((a, b) => {
          const av = a[sortCol] || '';
          const bv = b[sortCol] || '';
          return sortAsc ? av.localeCompare(bv, undefined, { numeric: true }) : bv.localeCompare(av, undefined, { numeric: true });
        });
      }

      outputWrap.append(
        createStatGrid([
          { label: 'Columns', value: formatNumber(headers.length) },
          { label: 'Visible Rows', value: `${formatNumber(dataRows.length)} / ${formatNumber(rows.length - 1)}` },
        ])
      );

      const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200 max-h-96');
      const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm');
      const thead = el('thead', 'bg-slate-50 font-semibold text-slate-800 sticky top-0');
      const hr = el('tr');
      headers.forEach((h, idx) => {
        const th = el('th', 'px-3 py-2.5 cursor-pointer hover:bg-slate-100 select-none');
        th.textContent = `${h || `Col ${idx + 1}`}${sortCol === idx ? (sortAsc ? ' ↑' : ' ↓') : ''}`;
        th.addEventListener('click', () => {
          if (sortCol === idx) sortAsc = !sortAsc;
          else {
            sortCol = idx;
            sortAsc = true;
          }
          renderTable();
        });
        hr.append(th);
      });
      thead.append(hr);
      const tbody = el('tbody', 'divide-y divide-slate-100 bg-white');
      dataRows.slice(0, 500).forEach((r) => {
        const tr = el('tr');
        headers.forEach((_, idx) => {
          tr.append(el('td', 'px-3 py-2 text-slate-700 whitespace-pre-wrap', r[idx] ?? ''));
        });
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      tblWrap.append(tbl);
      outputWrap.append(tblWrap);
      trackToolEvent('tool_complete', slug);
    };

    const dz = createDropzone({
      accept: '.csv,.tsv,text/csv',
      label: 'Drop a local CSV/TSV file or paste text above',
      hint: 'Parsed locally in your browser — click any column header to sort',
      onFiles: async (files) => {
        ta.value = await files[0].text();
        renderTable();
      },
      onError: (m) => alert.showError(m),
    });

    const controls = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2');
    controls.append(createField('cv-del', 'Delimiter', delimSel), createField('cv-q', 'Filter Rows', filterInp));
    [ta, delimSel, filterInp].forEach((n) => n.addEventListener('input', renderTable));
    root.append(createField('cv-ta', 'CSV Input', ta), el('div', 'mt-3'), dz.root, controls, alert.box, outputWrap);
    renderTable();
    return;
  }

  if (slug === 'xml-formatter-validator') {
    const inTa = createTextarea(8, 'Paste XML document...', true);
    inTa.value = '<catalog><tool id="88"><name>XML Formatter</name><local>true</local></tool></catalog>';
    const outTa = createTextarea(8, 'Formatted XML...', true);
    outTa.readOnly = true;

    const run = (minify: boolean) => {
      alert.clear();
      const res = validateAndFormatXml(inTa.value, { minify });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.output;
      alert.showSuccess('XML is well-formed (no external entity expansion performed).');
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
    grid.append(createField('xml-in', 'Input XML', inTa), createField('xml-out', 'Validated Output', outTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Validate & Format', 'primary', () => run(false)),
      createButton('Validate & Minify', 'secondary', () => run(true)),
      createCopyButton(() => outTa.value, slug),
      createButton('Download .xml', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/xml' }), 'formatted.xml', slug, 'xml');
      })
    );
    root.append(grid, actions, alert.box);
    run(false);
    return;
  }

  // 89. YAML to JSON & 90. JSON to YAML
  const isYamlToJson = slug === 'yaml-to-json-converter';
  const inTa = createTextarea(8, isYamlToJson ? 'Paste YAML config...' : 'Paste JSON payload...', true);
  inTa.value = isYamlToJson
    ? 'site:\n  name: DigiToolBay\n  static: true\ncategories:\n  - Calculators\n  - Security'
    : '{\n  "site": {\n    "name": "DigiToolBay",\n    "static": true\n  },\n  "categories": ["Calculators", "Security"]\n}';
  const outTa = createTextarea(8, 'Converted output...', true);
  outTa.readOnly = true;

  const run = () => {
    alert.clear();
    const res = isYamlToJson ? yamlToJson(inTa.value, 2) : jsonToYaml(inTa.value, 2);
    if (!res.ok) {
      outTa.value = '';
      return alert.showError(res.error);
    }
    outTa.value = 'json' in res ? res.json : res.yaml;
    alert.showSuccess(isYamlToJson ? 'Converted YAML to JSON cleanly.' : 'Converted JSON to YAML cleanly.');
    trackToolEvent('tool_complete', slug);
  };

  const grid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');
  grid.append(
    createField('yj-in', isYamlToJson ? 'YAML Input' : 'JSON Input', inTa),
    createField('yj-out', isYamlToJson ? 'JSON Output' : 'YAML Output', outTa)
  );
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton(isYamlToJson ? 'Convert YAML → JSON' : 'Convert JSON → YAML', 'primary', run),
    createCopyButton(() => outTa.value, slug),
    createButton('Clear', 'secondary', () => {
      inTa.value = '';
      outTa.value = '';
      alert.clear();
    })
  );
  root.append(grid, actions, alert.box);
  run();
}
