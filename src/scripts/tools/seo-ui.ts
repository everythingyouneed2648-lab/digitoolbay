import {
  analyzeKeywordDensity,
  buildUtmUrl,
  generateRobotsTxt,
  generateXmlSitemap,
  parseUrlDetails,
} from '../../utils/tools/seo';
import { formatNumber, isValidHttpUrl } from '../../utils/validation';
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

function measurePixelWidth(text: string, font: string): number {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) return text.length * 9;
  ctx.font = font;
  return Math.round(ctx.measureText(text).width);
}

export function mountSeoTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'meta-title-preview-tool' || slug === 'meta-description-preview-tool') {
    const isTitle = slug === 'meta-title-preview-tool';
    const titleInp = createInput(
      'text',
      'Free Percentage & Discount Calculators | DigiToolBay',
      'Enter page title tag...'
    );
    const descTa = createTextarea(
      3,
      'Enter meta description...',
      false
    );
    descTa.value = 'Run 100 fast browser-side tools for calculations, text cleanup, PDF editing, image compression, and web diagnostics without uploading files.';
    const urlInp = createInput('url', 'https://digitoolbay.com/categories/calculators/', 'Canonical URL');

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const tVal = titleInp.value.trim();
      const dVal = descTa.value.trim();
      const tPx = measurePixelWidth(tVal, '20px Arial, sans-serif');
      const dPx = measurePixelWidth(dVal, '14px Arial, sans-serif');

      outputWrap.append(
        createStatGrid([
          { label: 'Title Length', value: `${tVal.length} chars (${tPx} px)` },
          { label: 'Title Guideline (~580–600px)', value: tPx <= 600 ? 'Fits desktop preview' : 'Likely truncated' },
          { label: 'Description Length', value: `${dVal.length} chars (${dPx} px)` },
          { label: 'Desc Guideline (~920px)', value: dPx <= 920 ? 'Fits desktop preview' : 'May truncate on desktop' },
        ])
      );

      const serp = el('div', 'rounded-xl border border-slate-200 bg-white p-5 space-y-1.5 max-w-2xl');
      serp.append(
        el('p', 'text-[11px] font-semibold uppercase tracking-wider text-slate-400', 'Simulated Search Snippet Preview (Not Official Google Rendering)'),
        el('p', 'text-xs text-emerald-700 truncate', urlInp.value || 'https://example.com/page/'),
        el('p', 'text-lg font-medium text-blue-700 leading-snug break-words', tVal || 'Untitled Page'),
        el('p', 'text-sm text-slate-600 leading-relaxed break-words', dVal || 'No meta description provided.')
      );

      const tagStr = isTitle
        ? `<title>${tVal}</title>`
        : `<meta name="description" content="${dVal.replace(/"/g, '&quot;')}" />`;
      outputWrap.dataset.copyValue = tagStr;
      outputWrap.append(
        serp,
        el('p', 'text-xs text-slate-500', 'Note: Search engines dynamically rewrite titles or pull on-page text snippets depending on the user query; matching pixel budgets does not guarantee higher rankings.')
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'space-y-3');
    grid.append(
      createField('serp-url', 'Display URL', urlInp),
      createField('serp-title', 'Meta Title (<title>)', titleInp),
      createField('serp-desc', 'Meta Description', descTa)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug, isTitle ? 'Copy <title> Tag' : 'Copy <meta> Tag'),
      createButton('Reset', 'secondary', () => {
        titleInp.value = 'Free Percentage & Discount Calculators | DigiToolBay';
        descTa.value = 'Run 100 fast browser-side tools for calculations, text cleanup, PDF editing, image compression, and web diagnostics without uploading files.';
        run();
      })
    );
    [titleInp, descTa, urlInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'open-graph-preview-generator') {
    const titleInp = createInput('text', 'DigiToolBay — Smart Online Tools for Everyday Work');
    const descTa = createTextarea(3, 'Social share description...');
    descTa.value = '100 browser-side calculators, developer formatters, image editors, and PDF tools.';
    const urlInp = createInput('url', 'https://digitoolbay.com/');
    const imgUrlInp = createInput('url', 'https://digitoolbay.com/images/og-default.png');
    const siteInp = createInput('text', 'DigiToolBay');
    const outTa = createTextarea(7, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const esc = (s: string) => s.replace(/"/g, '&quot;');
      const tags = [
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(siteInp.value)}" />`,
        `<meta property="og:title" content="${esc(titleInp.value)}" />`,
        `<meta property="og:description" content="${esc(descTa.value)}" />`,
        `<meta property="og:url" content="${esc(urlInp.value)}" />`,
        `<meta property="og:image" content="${esc(imgUrlInp.value)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(titleInp.value)}" />`,
        `<meta name="twitter:description" content="${esc(descTa.value)}" />`,
        `<meta name="twitter:image" content="${esc(imgUrlInp.value)}" />`,
      ].join('\n');
      outTa.value = tags;

      const card = el('div', 'max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs');
      const banner = el('div', 'flex h-36 items-center justify-center bg-slate-900 px-6 text-center text-white font-bold');
      banner.textContent = imgUrlInp.value ? 'OG Image Preview (1200×630 recommended)' : 'No og:image URL set';
      const body = el('div', 'p-4 space-y-1');
      let domain = 'digitoolbay.com';
      try {
        domain = new URL(urlInp.value).hostname;
      } catch {
        // ignore invalid url while typing
      }
      body.append(
        el('p', 'text-[11px] uppercase tracking-wider text-slate-500', domain),
        el('p', 'font-bold text-slate-900 text-sm', titleInp.value || 'Untitled'),
        el('p', 'text-xs text-slate-600 line-clamp-2', descTa.value || '')
      );
      card.append(banner, body);
      outputWrap.append(card);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(
      createField('og-title', 'og:title', titleInp),
      createField('og-site', 'og:site_name', siteInp),
      createField('og-url', 'og:url', urlInp),
      createField('og-img', 'og:image URL', imgUrlInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createCopyButton(() => outTa.value, slug, 'Copy Meta Tags'));
    [titleInp, descTa, urlInp, imgUrlInp, siteInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), createField('og-desc', 'og:description', descTa), el('div', 'mt-4'), outputWrap, el('div', 'mt-4'), createField('og-code', 'Generated HTML Tags', outTa), actions);
    run();
    return;
  }

  if (slug === 'robots-txt-generator') {
    const presetSel = createSelect([
      { value: 'allow-all', label: 'Allow All Crawlers + Sitemap (Recommended Default)' },
      { value: 'disallow-admin', label: 'Allow All + Disallow /admin/ and /private/' },
      { value: 'block-all', label: 'Block All Crawlers (Staging / Non-production only)' },
    ]);
    const uaInp = createInput('text', '*', 'User-agent');
    const allowTa = createTextarea(3, 'Allowed paths (one per line, e.g. /)', true);
    allowTa.value = '/';
    const disallowTa = createTextarea(3, 'Disallowed paths (one per line, e.g. /admin/)', true);
    const smInp = createInput('url', 'https://digitoolbay.com/sitemap-index.xml', 'Sitemap URL');
    const outTa = createTextarea(8, '', true);
    outTa.readOnly = true;

    const applyPreset = () => {
      if (presetSel.value === 'allow-all') {
        uaInp.value = '*';
        allowTa.value = '/';
        disallowTa.value = '';
      } else if (presetSel.value === 'disallow-admin') {
        uaInp.value = '*';
        allowTa.value = '/';
        disallowTa.value = '/admin/\n/private/';
      } else {
        uaInp.value = '*';
        allowTa.value = '';
        disallowTa.value = '/';
      }
      run();
    };

    const run = () => {
      alert.clear();
      const res = generateRobotsTxt(
        [
          {
            userAgent: uaInp.value,
            allow: allowTa.value.split('\n').filter(Boolean),
            disallow: disallowTa.value.split('\n').filter(Boolean),
          },
        ],
        [smInp.value]
      );
      outTa.value = res.content;
      if (res.warnings.length > 0) alert.showError(res.warnings.join(' '));
      trackToolEvent('tool_complete', slug);
    };

    presetSel.addEventListener('change', applyPreset);
    [uaInp, allowTa, disallowTa, smInp].forEach((n) => n.addEventListener('input', run));
    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('rb-allow', 'Allow Paths', allowTa), createField('rb-dis', 'Disallow Paths', disallowTa));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createCopyButton(() => outTa.value, slug, 'Copy robots.txt'),
      createButton('Download robots.txt', 'secondary', () =>
        triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain' }), 'robots.txt', slug, 'txt')
      )
    );
    root.append(
      createField('rb-pre', 'Preset Template', presetSel),
      el('div', 'mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2').appendChild(createField('rb-ua', 'User-agent', uaInp)).parentElement!,
      el('div', 'mt-3'),
      createField('rb-sm', 'Sitemap URL', smInp),
      el('div', 'mt-3'),
      grid,
      alert.box,
      el('div', 'mt-4'),
      createField('rb-out', 'Generated robots.txt', outTa),
      actions
    );
    run();
    return;
  }

  if (slug === 'xml-sitemap-generator') {
    const urlsTa = createTextarea(7, 'One canonical URL per line...', true);
    urlsTa.value = 'https://digitoolbay.com/\nhttps://digitoolbay.com/categories/calculators/\nhttps://digitoolbay.com/tools/percentage-calculator/';
    const modInp = createInput('date', new Date().toISOString().slice(0, 10));
    const outTa = createTextarea(9, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const res = generateXmlSitemap(urlsTa.value, modInp.value);
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.xml;
      alert.showSuccess(`Generated valid sitemaps.org XML for ${res.urlCount} canonical URL(s).`);
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate Sitemap XML', 'primary', run),
      createCopyButton(() => outTa.value, slug, 'Copy XML'),
      createButton('Download sitemap.xml', 'secondary', () => {
        if (!outTa.value) return;
        triggerBlobDownload(new Blob([outTa.value], { type: 'application/xml' }), 'sitemap.xml', slug, 'xml');
      })
    );
    root.append(
      createField('sm-urls', 'Canonical URLs (1 per line)', urlsTa),
      el('div', 'mt-3'),
      createField('sm-mod', 'Optional <lastmod> Date', modInp),
      actions,
      alert.box,
      el('div', 'mt-4'),
      createField('sm-out', 'Generated sitemap.xml', outTa)
    );
    run();
    return;
  }

  if (slug === 'schema-markup-generator') {
    const typeSel = createSelect([
      { value: 'Article', label: 'Article / BlogPosting' },
      { value: 'BreadcrumbList', label: 'BreadcrumbList' },
      { value: 'FAQPage', label: 'FAQPage' },
      { value: 'Organization', label: 'Organization' },
      { value: 'WebSite', label: 'WebSite' },
      { value: 'SoftwareApplication', label: 'SoftwareApplication (Web Tool)' },
    ]);
    const nameInp = createInput('text', 'How Browser-Side Calculators Protect User Privacy');
    const urlInp = createInput('url', 'https://digitoolbay.com/blog/client-side-privacy/');
    const descTa = createTextarea(2, 'Concise summary matching visible page content...');
    descTa.value = 'Why client-side execution keeps user documents and sensitive text off third-party servers.';
    const authorInp = createInput('text', 'DigiToolBay Editorial Team');
    const outTa = createTextarea(10, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      if (!isValidHttpUrl(urlInp.value)) {
        alert.showError('Enter a valid https:// URL for schema identifiers.');
      }
      const t = typeSel.value;
      let schema: Record<string, unknown>;
      if (t === 'Article') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: nameInp.value.trim(),
          description: descTa.value.trim(),
          mainEntityOfPage: urlInp.value.trim(),
          author: { '@type': 'Organization', name: authorInp.value.trim() || 'DigiToolBay Editorial Team' },
          datePublished: '2026-11-26',
        };
      } else if (t === 'BreadcrumbList') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://digitoolbay.com/' },
            { '@type': 'ListItem', position: 2, name: nameInp.value.trim() || 'Current Page', item: urlInp.value.trim() },
          ],
        };
      } else if (t === 'FAQPage') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: nameInp.value.trim() || 'How does this tool process data?',
              acceptedAnswer: { '@type': 'Answer', text: descTa.value.trim() },
            },
          ],
        };
      } else if (t === 'Organization') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: nameInp.value.trim(),
          url: urlInp.value.trim(),
          description: descTa.value.trim(),
        };
      } else if (t === 'WebSite') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: nameInp.value.trim(),
          url: urlInp.value.trim(),
          description: descTa.value.trim(),
        };
      } else {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: nameInp.value.trim(),
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any (Web Browser)',
          url: urlInp.value.trim(),
          description: descTa.value.trim(),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        };
      }
      outTa.value = `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(
      createField('sc-type', 'Schema Type', typeSel),
      createField('sc-name', 'Headline / Name / Question', nameInp),
      createField('sc-url', 'Canonical URL', urlInp),
      createField('sc-auth', 'Author / Publisher Name', authorInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createCopyButton(() => outTa.value, slug, 'Copy JSON-LD Script'));
    [typeSel, nameInp, urlInp, descTa, authorInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), createField('sc-desc', 'Description / Answer', descTa), alert.box, el('div', 'mt-4'), createField('sc-out', 'Generated JSON-LD Markup', outTa), actions);
    run();
    return;
  }

  if (slug === 'utm-link-builder') {
    const urlInp = createInput('url', 'https://digitoolbay.com/tools/percentage-calculator/', 'Destination URL');
    const srcInp = createInput('text', 'newsletter', 'e.g. newsletter, google, linkedin');
    const medInp = createInput('text', 'email', 'e.g. email, cpc, social');
    const campInp = createInput('text', 'spring-launch', 'e.g. spring-launch');
    const termInp = createInput('text', '', 'Optional utm_term');
    const contInp = createInput('text', '', 'Optional utm_content');
    const { wrap: lowW, input: lowCb } = createCheckbox('Force lowercase parameters', true);
    const { wrap: spW, input: spCb } = createCheckbox('Replace spaces with hyphens (-)', true);
    const outTa = createTextarea(3, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      const res = buildUtmUrl({
        baseUrl: urlInp.value,
        source: srcInp.value,
        medium: medInp.value,
        campaign: campInp.value,
        term: termInp.value,
        content: contInp.value,
        lowercase: lowCb.checked,
        replaceSpaces: spCb.checked,
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.url;
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    grid.append(
      createField('utm-url', 'Destination URL *', urlInp),
      createField('utm-src', 'Source (utm_source) *', srcInp),
      createField('utm-med', 'Medium (utm_medium) *', medInp),
      createField('utm-camp', 'Campaign (utm_campaign) *', campInp),
      createField('utm-term', 'Term (utm_term)', termInp),
      createField('utm-cont', 'Content (utm_content)', contInp)
    );
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(lowW, spW);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Build URL', 'primary', run), createCopyButton(() => outTa.value, slug, 'Copy UTM URL'));
    [urlInp, srcInp, medInp, campInp, termInp, contInp, lowCb, spCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, opts, alert.box, el('div', 'mt-4'), createField('utm-out', 'Tagged Campaign URL', outTa), actions);
    run();
    return;
  }

  if (slug === 'url-parser') {
    const urlInp = createInput('url', 'https://digitoolbay.com/tools/json-formatter/?indent=2&sort=true#guide', 'Paste full URL...');
    urlInp.className += ' dtb-mono';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = parseUrlDetails(urlInp.value);
      if (!res.ok) return alert.showError(res.error);
      outputWrap.append(
        createStatGrid([
          { label: 'Protocol', value: res.protocol },
          { label: 'Hostname', value: res.hostname },
          { label: 'Port', value: res.port },
          { label: 'Pathname', value: res.pathname },
          { label: 'Hash Fragment', value: res.hash },
          { label: 'Query Params', value: String(res.params.length) },
        ])
      );
      if (res.params.length > 0) {
        const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200');
        const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm');
        const thead = el('thead', 'bg-slate-50 font-semibold text-slate-700');
        const hr = el('tr');
        hr.append(el('th', 'px-3 py-2', 'Query Key'), el('th', 'px-3 py-2', 'Decoded Value'));
        thead.append(hr);
        const tbody = el('tbody', 'divide-y divide-slate-100 bg-white dtb-mono');
        for (const [k, v] of res.params) {
          const tr = el('tr');
          tr.append(el('td', 'px-3 py-2 font-semibold text-slate-900', k), el('td', 'px-3 py-2 text-slate-700 break-all', v));
          tbody.append(tr);
        }
        tbl.append(thead, tbody);
        tblWrap.append(tbl);
        outputWrap.append(tblWrap);
      }
      trackToolEvent('tool_complete', slug);
    };

    urlInp.addEventListener('input', run);
    root.append(createField('up-url', 'URL to Inspect', urlInp), el('div', 'mt-3'), createButton('Parse URL', 'primary', run), alert.box, outputWrap);
    run();
    return;
  }

  // 69. Keyword Density Checker & 70. Website Word Frequency Counter
  const isHtmlFreq = slug === 'website-word-frequency-counter';
  const ta = createTextarea(
    7,
    isHtmlFreq
      ? 'Paste webpage HTML markup or article text locally (never fetches remote URLs)...'
      : 'Paste draft article or copy to inspect word and phrase density...',
    isHtmlFreq
  );
  ta.value = isHtmlFreq
    ? '<article><h1>Online Tools Guide</h1><p>Browser tools process files locally. Browser privacy protects user text and files.</p></article>'
    : 'Client-side browser tools run quickly in your browser without uploading files. Browser tools keep data private while offering fast utility workflows.';
  const ngramSel = createSelect([
    { value: '1', label: '1-Word Terms (Unigrams)' },
    { value: '2', label: '2-Word Phrases (Bigrams)' },
    { value: '3', label: '3-Word Phrases (Trigrams)' },
  ]);
  const { wrap: stopW, input: stopCb } = createCheckbox('Exclude common English stop words (the, and, of...)', true);
  const { wrap: stripW, input: stripCb } = createCheckbox('Strip HTML tags/scripts safely before counting', isHtmlFreq);

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    if (!ta.value.trim()) return alert.showError('Paste text or HTML content to analyze.');
    const res = analyzeKeywordDensity(ta.value, {
      n: Number(ngramSel.value) as 1 | 2 | 3,
      excludeStopWords: stopCb.checked,
      stripHtml: stripCb.checked,
      limit: 30,
    });
    outputWrap.append(
      createStatGrid([
        { label: 'Total Words Analyzed', value: formatNumber(res.totalWords) },
        { label: 'Unique Terms / Phrases', value: formatNumber(res.uniqueTerms) },
      ])
    );
    if (res.rows.length > 0) {
      const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200');
      const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm');
      const thead = el('thead', 'bg-slate-50 font-semibold text-slate-700');
      const hr = el('tr');
      ['Term / Phrase', 'Occurrences', 'Share (%)'].forEach((h) => hr.append(el('th', 'px-3 py-2', h)));
      thead.append(hr);
      const tbody = el('tbody', 'divide-y divide-slate-100 bg-white');
      for (const r of res.rows) {
        const tr = el('tr');
        tr.append(
          el('td', 'px-3 py-2 font-medium text-slate-900', r.phrase),
          el('td', 'px-3 py-2 dtb-tabular text-slate-700', String(r.count)),
          el('td', 'px-3 py-2 dtb-tabular text-slate-700', `${r.densityPercent}%`)
        );
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      tblWrap.append(tbl);
      outputWrap.append(tblWrap);
    }
    trackToolEvent('tool_complete', slug);
  };

  const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
  opts.append(createField('kd-n', 'Phrase Length', ngramSel), stopW, stripW);
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton('Analyze Copy', 'primary', run),
    createButton('Clear', 'secondary', () => {
      ta.value = '';
      outputWrap.innerHTML = '';
      alert.clear();
    })
  );
  root.append(createField('kd-ta', isHtmlFreq ? 'Pasted Page HTML or Text' : 'Draft Copy', ta), opts, actions, alert.box, outputWrap);
  run();
}
