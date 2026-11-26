import {
  analyzeText,
  cleanWhitespace,
  computeTextDiff,
  convertTextCase,
  generateLoremIpsum,
  removeDuplicateLines,
  reverseText,
  sortTextLines,
  textToSlug,
  type CaseMode,
  type SortMode,
} from '../../utils/tools/text';
import { formatNumber } from '../../utils/validation';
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

export function mountTextTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'word-counter' || slug === 'character-counter') {
    const ta = createTextarea(8, 'Paste or type your text here to analyze counts in real time...');
    ta.value = 'DigiToolBay helps writers, developers, and teams inspect word counts and UTF-8 character limits privately in the browser.';

    const run = () => {
      const s = analyzeText(ta.value);
      outputWrap.innerHTML = '';
      if (slug === 'word-counter') {
        outputWrap.append(
          createStatGrid([
            { label: 'Words', value: formatNumber(s.words) },
            { label: 'Characters (with spaces)', value: formatNumber(s.charactersWithSpaces) },
            { label: 'Characters (no spaces)', value: formatNumber(s.charactersWithoutSpaces) },
            { label: 'Sentences', value: formatNumber(s.sentences) },
            { label: 'Paragraphs', value: formatNumber(s.paragraphs) },
            { label: 'Lines', value: formatNumber(s.lines) },
            { label: 'Est. Reading Time', value: `${s.readingTimeMinutes} min` },
            { label: 'Est. Speaking Time', value: `${s.speakingTimeMinutes} min` },
          ])
        );
      } else {
        const limits = [
          { name: 'SEO Title Target (~60)', max: 60 },
          { name: 'Meta Description (~155)', max: 155 },
          { name: 'X / Twitter Post (280)', max: 280 },
          { name: 'Single GSM SMS (160)', max: 160 },
        ];
        outputWrap.append(
          createStatGrid([
            { label: 'Characters (with spaces)', value: formatNumber(s.charactersWithSpaces) },
            { label: 'Characters (no spaces)', value: formatNumber(s.charactersWithoutSpaces) },
            { label: 'Unicode Graphemes', value: formatNumber(s.graphemes) },
            { label: 'UTF-8 Bytes', value: formatNumber(s.utf8Bytes) },
            { label: 'Words', value: formatNumber(s.words) },
            { label: 'Lines', value: formatNumber(s.lines) },
          ])
        );
        const bars = el('div', 'grid grid-cols-1 gap-2 sm:grid-cols-2');
        for (const lim of limits) {
          const pct = Math.min(100, Math.round((s.graphemes / lim.max) * 100));
          const over = s.graphemes > lim.max;
          const card = el('div', 'rounded-xl border border-slate-200 bg-white p-3');
          const top = el('div', 'flex items-center justify-between text-xs font-medium');
          top.append(
            el('span', 'text-slate-700', lim.name),
            el('span', over ? 'text-rose-700 font-semibold' : 'text-slate-600', `${s.graphemes} / ${lim.max}`)
          );
          const track = el('div', 'mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100');
          const fill = el('div', `h-full rounded-full ${over ? 'bg-rose-500' : 'bg-sky-600'}`);
          fill.style.width = `${pct}%`;
          track.append(fill);
          card.append(top, track);
          bars.append(card);
        }
        outputWrap.append(bars);
      }
      outputWrap.dataset.copyValue = ta.value;
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createCopyButton(() => ta.value, slug, 'Copy Text'),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        run();
      })
    );
    ta.addEventListener('input', run);
    root.append(createField('wc-input', 'Input Text', ta), actions, outputWrap);
    run();
    return;
  }

  if (slug === 'case-converter') {
    const ta = createTextarea(6, 'Paste text or identifier names...');
    ta.value = 'Smart online tools for everyday work';
    const outTa = createTextarea(6, 'Converted output will appear here...');
    outTa.readOnly = true;

    const applyMode = (mode: CaseMode) => {
      alert.clear();
      if (!ta.value.trim()) {
        alert.showError('Enter some text before converting case.');
        return;
      }
      outTa.value = convertTextCase(ta.value, mode);
      trackToolEvent('tool_complete', slug, { action: mode });
    };

    const modes: Array<{ mode: CaseMode; label: string }> = [
      { mode: 'upper', label: 'UPPERCASE' },
      { mode: 'lower', label: 'lowercase' },
      { mode: 'sentence', label: 'Sentence case' },
      { mode: 'title', label: 'Title Case' },
      { mode: 'camel', label: 'camelCase' },
      { mode: 'pascal', label: 'PascalCase' },
      { mode: 'snake', label: 'snake_case' },
      { mode: 'kebab', label: 'kebab-case' },
    ];
    const btns = el('div', 'mt-4 flex flex-wrap gap-2');
    modes.forEach((m) => btns.append(createButton(m.label, 'secondary', () => applyMode(m.mode))));
    btns.append(
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        outTa.value = '';
        alert.clear();
      })
    );

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('cc-in', 'Input Text', ta), createField('cc-out', 'Converted Output', outTa));
    root.append(grid, btns, alert.box);
    applyMode('title');
    return;
  }

  if (slug === 'remove-duplicate-lines') {
    const ta = createTextarea(7, 'Paste one item per line...', true);
    ta.value = 'apple\nbanana\nApple\norange\nbanana\n  orange  ';
    const outTa = createTextarea(7, 'Unique lines will appear here...', true);
    outTa.readOnly = true;
    const { wrap: caseW, input: caseCb } = createCheckbox('Case sensitive', true);
    const { wrap: trimW, input: trimCb } = createCheckbox('Trim surrounding spaces', true);
    const { wrap: sortW, input: sortCb } = createCheckbox('Sort unique output A–Z', false);
    const { wrap: emptyW, input: emptyCb } = createCheckbox('Remove empty lines', true);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      if (!ta.value.trim()) {
        alert.showError('Enter or paste lines to deduplicate.');
        outTa.value = '';
        return;
      }
      const res = removeDuplicateLines(ta.value, {
        caseSensitive: caseCb.checked,
        trimWhitespace: trimCb.checked,
        sortResult: sortCb.checked,
        removeEmpty: emptyCb.checked,
      });
      outTa.value = res.output;
      outputWrap.append(
        createStatGrid([
          { label: 'Original Lines', value: formatNumber(res.originalCount) },
          { label: 'Unique Lines Kept', value: formatNumber(res.uniqueCount) },
          { label: 'Duplicates Removed', value: formatNumber(res.removedCount) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(caseW, trimW, sortW, emptyW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Remove Duplicates', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        outTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('rd-in', 'Input Lines', ta), createField('rd-out', 'Deduplicated Output', outTa));
    root.append(grid, opts, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'text-diff-checker') {
    const origTa = createTextarea(7, 'Original text...', true);
    origTa.value = 'DigiToolBay processes files on our server.\nLine two stays unchanged.\nOld endpoint: /v1/tools';
    const modTa = createTextarea(7, 'Modified text...', true);
    modTa.value = 'DigiToolBay processes files locally in your browser.\nLine two stays unchanged.\nNew endpoint: /v2/tools';
    const modeSel = createSelect([
      { value: 'lines', label: 'Line-by-Line Diff' },
      { value: 'words', label: 'Word-by-Word Diff' },
    ]);
    const { wrap: wsW, input: wsCb } = createCheckbox('Ignore whitespace changes', false);
    const { wrap: icW, input: icCb } = createCheckbox('Ignore case (word diff)', false);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      if (!origTa.value && !modTa.value) {
        alert.showError('Enter text in at least one panel to compare.');
        return;
      }
      const res = computeTextDiff(origTa.value, modTa.value, {
        mode: modeSel.value as 'lines' | 'words',
        ignoreWhitespace: wsCb.checked,
        ignoreCase: icCb.checked,
      });
      outputWrap.append(
        createStatGrid([
          { label: 'Added Segments', value: formatNumber(res.addedCount) },
          { label: 'Removed Segments', value: formatNumber(res.removedCount) },
        ])
      );
      const pre = el('pre', 'max-h-96 overflow-auto rounded-xl border border-slate-200 bg-white p-4 dtb-mono text-xs sm:text-sm whitespace-pre-wrap break-words');
      for (const seg of res.segments) {
        const span = document.createElement('span');
        if (seg.added) span.className = 'bg-emerald-100 text-emerald-950 rounded px-0.5';
        else if (seg.removed) span.className = 'bg-rose-100 text-rose-950 line-through rounded px-0.5';
        else span.className = 'text-slate-700';
        span.textContent = seg.value;
        pre.append(span);
      }
      outputWrap.append(pre);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('diff-a', 'Original Text', origTa), createField('diff-b', 'Modified Text', modTa));
    const controls = el('div', 'mt-4 flex flex-wrap items-center gap-4');
    controls.append(createField('diff-mode', 'Mode', modeSel), wsW, icW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Compare Texts', 'primary', run),
      createButton('Swap', 'secondary', () => {
        const tmp = origTa.value;
        origTa.value = modTa.value;
        modTa.value = tmp;
        run();
      }),
      createButton('Clear', 'secondary', () => {
        origTa.value = '';
        modTa.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    root.append(grid, controls, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'whitespace-cleaner') {
    const ta = createTextarea(6, 'Paste messy text copied from PDFs, emails, or web pages...');
    ta.value = '  This   sentence\thas\u00A0extra   spaces.  \n\n\n   And   blank   lines!  ';
    const outTa = createTextarea(6, 'Cleaned output...', true);
    outTa.readOnly = true;
    const { wrap: w1, input: cCollapse } = createCheckbox('Collapse multiple spaces', true);
    const { wrap: w2, input: cTrim } = createCheckbox('Trim line ends', true);
    const { wrap: w3, input: cBlank } = createCheckbox('Remove blank lines', true);
    const { wrap: w4, input: cTabs } = createCheckbox('Convert tabs to spaces', true);
    const { wrap: w5, input: cInvis } = createCheckbox('Strip invisible NBSP / zero-width chars', true);

    const run = () => {
      alert.clear();
      if (!ta.value) {
        alert.showError('Enter text to clean.');
        outTa.value = '';
        return;
      }
      outTa.value = cleanWhitespace(ta.value, {
        collapseSpaces: cCollapse.checked,
        trimLines: cTrim.checked,
        removeBlankLines: cBlank.checked,
        tabsToSpaces: cTabs.checked,
        stripInvisible: cInvis.checked,
      });
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('ws-in', 'Messy Input', ta), createField('ws-out', 'Cleaned Output', outTa));
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(w1, w2, w3, w4, w5);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Clean Whitespace', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    [ta, cCollapse, cTrim, cBlank, cTabs, cInvis].forEach((n) => n.addEventListener('input', run));
    root.append(grid, opts, actions, alert.box);
    run();
    return;
  }

  if (slug === 'text-to-slug-converter') {
    const inp = createInput('text', '10 Smart Ways to Optimize Core Web Vitals in 2026!', 'Enter heading, title, or phrase...');
    const sepSel = createSelect([
      { value: '-', label: 'Hyphens (-)' },
      { value: '_', label: 'Underscores (_)' },
    ]);
    const { wrap: stopW, input: stopCb } = createCheckbox('Remove common English stop words', false);
    const outInp = createInput('text', '', 'Generated URL slug...');
    outInp.readOnly = true;
    outInp.className += ' dtb-mono';

    const run = () => {
      alert.clear();
      if (!inp.value.trim()) {
        outInp.value = '';
        alert.showError('Enter text to generate a URL slug.');
        return;
      }
      outInp.value = textToSlug(inp.value, {
        separator: sepSel.value as '-' | '_',
        removeStopWords: stopCb.checked,
      });
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('slug-in', 'Source Title or Text', inp), createField('slug-sep', 'Separator', sepSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Slug', 'primary', run),
      createCopyButton(() => outInp.value, slug, 'Copy Slug'),
      createButton('Clear', 'secondary', () => {
        inp.value = '';
        outInp.value = '';
        alert.clear();
      })
    );
    [inp, sepSel, stopCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), stopW, el('div', 'mt-4'), createField('slug-out', 'Generated Slug', outInp), actions, alert.box);
    run();
    return;
  }

  if (slug === 'lorem-ipsum-generator') {
    const unitSel = createSelect([
      { value: 'paragraphs', label: 'Paragraphs' },
      { value: 'sentences', label: 'Sentences' },
      { value: 'words', label: 'Words' },
    ]);
    const countInp = createInput('number', '3', 'Count (1–50)', { min: '1', max: '50', step: '1' });
    const { wrap: classicW, input: classicCb } = createCheckbox('Start with "Lorem ipsum dolor sit amet..."', true);
    const { wrap: htmlW, input: htmlCb } = createCheckbox('Wrap paragraphs in <p> HTML tags', false);
    const outTa = createTextarea(9, 'Generated placeholder text...', false);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const cnt = Number(countInp.value);
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 50) {
        alert.showError('Count must be an integer between 1 and 50.');
        return;
      }
      outTa.value = generateLoremIpsum(unitSel.value as 'paragraphs' | 'sentences' | 'words', cnt, {
        startWithClassic: classicCb.checked,
        asHtml: htmlCb.checked,
      });
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('li-unit', 'Unit', unitSel), createField('li-cnt', 'Amount (1–50)', countInp));
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(classicW, htmlW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Text', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Reset', 'secondary', () => {
        unitSel.value = 'paragraphs';
        countInp.value = '3';
        classicCb.checked = true;
        htmlCb.checked = false;
        run();
      })
    );
    root.append(grid, opts, actions, alert.box, el('div', 'mt-4'), createField('li-out', 'Placeholder Output', outTa));
    run();
    return;
  }

  if (slug === 'sort-text-lines') {
    const ta = createTextarea(7, 'Paste one line per item...', true);
    ta.value = 'Item 10\nItem 2\nItem 1\nBanana\napple\nCherry';
    const outTa = createTextarea(7, 'Sorted lines...', true);
    outTa.readOnly = true;
    const modeSel = createSelect([
      { value: 'natural-asc', label: 'Natural Numeric & A–Z (Item 1, Item 2, Item 10)' },
      { value: 'az', label: 'Alphabetical (A–Z)' },
      { value: 'za', label: 'Reverse Alphabetical (Z–A)' },
      { value: 'natural-desc', label: 'Natural Numeric Descending' },
      { value: 'length-asc', label: 'Shortest Line First' },
      { value: 'length-desc', label: 'Longest Line First' },
      { value: 'shuffle', label: 'Random Shuffle (Web Crypto)' },
    ]);
    const { wrap: caseW, input: caseCb } = createCheckbox('Case sensitive', false);
    const { wrap: emptyW, input: emptyCb } = createCheckbox('Ignore blank lines', true);

    const run = () => {
      alert.clear();
      if (!ta.value.trim()) {
        alert.showError('Enter at least one line to sort.');
        outTa.value = '';
        return;
      }
      outTa.value = sortTextLines(ta.value, modeSel.value as SortMode, {
        caseSensitive: caseCb.checked,
        ignoreEmpty: emptyCb.checked,
      });
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
    grid.append(createField('st-in', 'Unsorted Lines', ta), createField('st-out', 'Sorted Output', outTa));
    const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
    opts.append(createField('st-mode', 'Sort Order', modeSel), caseW, emptyW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Sort Lines', 'primary', run),
      createCopyButton(() => outTa.value, slug),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        outTa.value = '';
        alert.clear();
      })
    );
    root.append(grid, opts, actions, alert.box);
    run();
    return;
  }

  // 20. Reverse Text Generator
  const ta = createTextarea(6, 'Enter text to reverse...');
  ta.value = 'DigiToolBay 🚀 Browser Utilities';
  const outTa = createTextarea(6, 'Reversed output...');
  outTa.readOnly = true;
  const modeSel = createSelect([
    { value: 'characters', label: 'Reverse Characters (Unicode grapheme-safe)' },
    { value: 'words', label: 'Reverse Word Order (per line)' },
    { value: 'lines', label: 'Reverse Line Order' },
  ]);

  const run = () => {
    alert.clear();
    if (!ta.value) {
      alert.showError('Enter text to reverse.');
      outTa.value = '';
      return;
    }
    outTa.value = reverseText(ta.value, modeSel.value as 'characters' | 'words' | 'lines');
    trackToolEvent('tool_complete', slug);
  };

  const grid = el('div', 'grid grid-cols-1 gap-4 md:grid-cols-2');
  grid.append(createField('rev-in', 'Original Text', ta), createField('rev-out', 'Reversed Output', outTa));
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton('Reverse Text', 'primary', run),
    createCopyButton(() => outTa.value, slug),
    createButton('Clear', 'secondary', () => {
      ta.value = '';
      outTa.value = '';
      alert.clear();
    })
  );
  [ta, modeSel].forEach((n) => n.addEventListener('input', run));
  root.append(createField('rev-mode', 'Reversal Mode', modeSel), el('div', 'mt-4'), grid, actions, alert.box);
  run();
}
