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

function truncateToMaxPx(text: string, font: string, maxPx: number): string {
  const cleaned = text.trim();
  if (measurePixelWidth(cleaned, font) <= maxPx) return cleaned;
  let lo = 0;
  let hi = cleaned.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${cleaned.slice(0, mid)}...`;
    if (measurePixelWidth(candidate, font) <= maxPx) lo = mid;
    else hi = mid - 1;
  }
  return `${cleaned.slice(0, lo).trimEnd()}...`;
}

export function mountSeoTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  // 1-2. Meta Title & Meta Description Pixel Width Preview (Desktop + Mobile SERP)
  if (slug === 'meta-title-preview-tool' || slug === 'meta-description-preview-tool') {
    const urlInp = createInput('url', 'https://example.com/tools/merge-pdf/');
    const titleInp = createInput(
      'text',
      'Merge PDF Online Free — Combine Files Offline | DigiToolBay',
      'Target <= 580px / 50–60 chars'
    );
    const descTa = createTextarea(
      3,
      'Target <= 920px / 120–158 chars...',
      false
    );
    descTa.value =
      'Combine multiple PDF documents into one clean file inside your browser with zero uploads, zero watermarks, and zero daily limits.';

    const previewGrid = el('div', 'mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2');
    const serpDesktop = el(
      'div',
      'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dtb-preserve-colors'
    );
    const serpMobile = el(
      'div',
      'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dtb-preserve-colors'
    );
    previewGrid.append(serpDesktop, serpMobile);

    const buildSnippetCard = (
      container: HTMLElement,
      modeLabel: string,
      maxWidthClass: string,
      titleMaxPx: number,
      descMaxPx: number,
      titleVal: string,
      descVal: string,
      rawUrl: string
    ) => {
      container.innerHTML = '';
      const head = el('div', 'mb-3 flex items-center justify-between border-b border-slate-100 pb-2');
      head.append(
        el('span', 'text-[11px] font-bold uppercase tracking-wider text-slate-500', modeLabel),
        el('span', 'text-[11px] text-slate-400', `Limit: ${titleMaxPx}px title`)
      );

      let domain = 'digitoolbay.com';
      let crumb = 'https://digitoolbay.com › tools';
      try {
        const u = new URL(rawUrl.trim());
        domain = u.hostname;
        const parts = u.pathname.split('/').filter(Boolean);
        crumb = `${u.origin}${parts.length ? ` › ${parts.join(' › ')}` : ''}`;
      } catch {
        // Fallback breadcrumb text
      }

      const card = el('div', `${maxWidthClass}`);
      const siteRow = el('div', 'flex items-center gap-2');
      const faviconDot = el(
        'div',
        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700',
        domain.slice(0, 1).toUpperCase()
      );
      const citeWrap = el('div', 'min-w-0');
      citeWrap.append(
        el('div', 'truncate text-xs font-medium text-slate-800', domain),
        el('div', 'truncate text-[11px] text-slate-500', crumb)
      );
      siteRow.append(faviconDot, citeWrap);

      const shownTitle = truncateToMaxPx(titleVal || 'Enter your page title...', '20px Arial, sans-serif', titleMaxPx);
      const shownDesc = truncateToMaxPx(
        descVal || 'Enter your meta description to preview pixel truncation...',
        '14px Arial, sans-serif',
        descMaxPx
      );

      const hTitle = el(
        'div',
        'mt-1.5 text-[19px] leading-snug font-normal text-[#1a0dab] hover:underline',
        shownTitle
      );
      const pDesc = el('p', 'mt-1 text-sm leading-relaxed text-[#4d5156]', shownDesc);
      card.append(siteRow, hTitle, pDesc);
      container.append(head, card);
    };

    const render = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const t = titleInp.value.trim();
      const d = descTa.value.trim();
      const titlePx = measurePixelWidth(t, '20px Arial, sans-serif');
      const descPx = measurePixelWidth(d, '14px Arial, sans-serif');

      const titleStatus = titlePx === 0 ? 'Empty' : titlePx <= 580 ? 'Optimal' : titlePx <= 600 ? 'Near Limit' : 'Truncated';
      const descStatus = descPx === 0 ? 'Empty' : descPx <= 920 ? 'Optimal' : 'Truncated';

      buildSnippetCard(
        serpDesktop,
        'Desktop SERP (~600px)',
        'max-w-[600px]',
        580,
        920,
        t,
        d,
        urlInp.value
      );
      buildSnippetCard(
        serpMobile,
        'Mobile SERP (~360px)',
        'max-w-[345px]',
        520,
        740,
        t,
        d,
        urlInp.value
      );

      outputWrap.append(
        createStatGrid([
          { label: 'Title Length', value: `${t.length} chars (${titlePx}px)` },
          { label: 'Desktop Title', value: titleStatus },
          { label: 'Description Length', value: `${d.length} chars (${descPx}px)` },
          { label: 'Desktop Desc', value: descStatus },
        ])
      );
      if (titlePx > 600) {
        alert.showInfo('Title exceeds ~600px Google desktop cutoff and is clipped in the SERP cards above.');
      } else if (descPx > 920) {
        alert.showInfo('Meta description exceeds ~920px desktop cutoff; tighten the opening hook so key terms stay visible.');
      }
      trackToolEvent('tool_complete', slug);
    };

    const snippetText = () =>
      `<title>${titleInp.value.trim()}</title>\n<meta name="description" content="${descTa.value.trim().replace(/"/g, '&quot;')}" />`;

    const grid = el('div', 'grid grid-cols-1 gap-4');
    grid.append(
      createField('serp-url', 'Display URL', urlInp),
      createField('serp-title', 'Meta Title (<title>)', titleInp),
      createField('serp-desc', 'Meta Description', descTa)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createCopyButton(snippetText, slug, 'Copy HTML Meta Tags'));
    [urlInp, titleInp, descTa].forEach((n) => n.addEventListener('input', render));
    root.append(grid, actions, alert.box, previewGrid, outputWrap);
    render();
    return;
  }

  // 3. Open Graph Social Card Preview Generator
  if (slug === 'open-graph-preview-generator') {
    const titleInp = createInput('text', 'Free Browser Image, PDF & Developer Tools — DigiToolBay');
    const siteInp = createInput('text', 'DigiToolBay');
    const urlInp = createInput('url', 'https://digitoolbay.com/tools/image-compressor/');
    const imgUrlInp = createInput('text', '/images/showcase/hero-platform.webp', 'https://... or /images/...');
    const descTa = createTextarea(2);
    descTa.value = 'Compress JPG, PNG, and WebP photos offline in your browser with instant quality control and ZIP download.';
    const outTa = createTextarea(8, '', true);
    outTa.readOnly = true;

    const buildOgImageBlock = (url: string, altText: string) => {
      const box = el(
        'div',
        'relative flex aspect-[1.91/1] w-full items-center justify-center overflow-hidden bg-slate-900 text-xs font-medium text-slate-300'
      );
      if (!url) {
        box.textContent = 'No og:image URL configured (1200×630 recommended)';
        return box;
      }
      const img = document.createElement('img');
      img.src = url;
      img.alt = altText;
      img.className = 'h-full w-full object-cover';
      img.addEventListener('error', () => {
        box.innerHTML = '';
        box.textContent = `Could not render image preview from "${url}" (check URL or cross-origin policy).`;
      });
      box.append(img);
      return box;
    };

    const render = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const rawImg = imgUrlInp.value.trim();
      const canonicalImg = rawImg.startsWith('/') ? `https://digitoolbay.com${rawImg}` : rawImg;
      const esc = (s: string) => s.replace(/"/g, '&quot;');

      const tags = [
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(siteInp.value.trim())}" />`,
        `<meta property="og:title" content="${esc(titleInp.value.trim())}" />`,
        `<meta property="og:description" content="${esc(descTa.value.trim())}" />`,
        `<meta property="og:url" content="${esc(urlInp.value.trim())}" />`,
        canonicalImg ? `<meta property="og:image" content="${esc(canonicalImg)}" />` : '',
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(titleInp.value.trim())}" />`,
        `<meta name="twitter:description" content="${esc(descTa.value.trim())}" />`,
        canonicalImg ? `<meta name="twitter:image" content="${esc(canonicalImg)}" />` : '',
      ]
        .filter(Boolean)
        .join('\n');
      outTa.value = tags;

      const host = (() => {
        try {
          return new URL(urlInp.value.trim()).hostname.toUpperCase();
        } catch {
          return 'DIGITOOLBAY.COM';
        }
      })();

      const previewGrid = el('div', 'grid grid-cols-1 gap-4 lg:grid-cols-2');

      // Card A: Facebook / LinkedIn large link card
      const fbWrap = el('div', 'space-y-1.5');
      fbWrap.append(el('div', 'text-xs font-bold uppercase tracking-wider opacity-70', 'LinkedIn / Facebook Card (1.91:1)'));
      const fbCard = el('div', 'overflow-hidden rounded-xl border border-slate-300 bg-[#f0f2f5] text-slate-900 shadow-xs dtb-preserve-colors');
      const fbBody = el('div', 'border-t border-slate-200 p-3.5');
      fbBody.append(
        el('div', 'text-[11px] font-semibold uppercase tracking-wide text-slate-500', `${host} · ${siteInp.value.trim() || 'Website'}`),
        el('div', 'mt-0.5 text-sm font-bold text-slate-900 line-clamp-2', titleInp.value.trim() || 'Page Title'),
        el('div', 'mt-1 text-xs text-slate-600 line-clamp-2', descTa.value.trim())
      );
      fbCard.append(buildOgImageBlock(rawImg, titleInp.value.trim() || 'Open Graph preview'), fbBody);
      fbWrap.append(fbCard);

      // Card B: X / Twitter summary_large_image card
      const xWrap = el('div', 'space-y-1.5');
      xWrap.append(el('div', 'text-xs font-bold uppercase tracking-wider opacity-70', 'X / Twitter summary_large_image'));
      const xCard = el('div', 'overflow-hidden rounded-2xl border border-slate-300 bg-white text-slate-900 shadow-xs dtb-preserve-colors');
      const xImgWrap = el('div', 'relative');
      const xBadge = el(
        'span',
        'absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white',
        host.toLowerCase()
      );
      xImgWrap.append(buildOgImageBlock(rawImg, titleInp.value.trim() || 'Twitter card preview'), xBadge);
      const xBody = el('div', 'p-3.5');
      xBody.append(
        el('div', 'text-sm font-semibold text-slate-900 line-clamp-1', titleInp.value.trim() || 'Page Title'),
        el('div', 'mt-0.5 text-xs text-slate-600 line-clamp-2', descTa.value.trim())
      );
      xCard.append(xImgWrap, xBody);
      xWrap.append(xCard);

      previewGrid.append(fbWrap, xWrap);
      outputWrap.append(previewGrid);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(
      createField('og-title', 'og:title', titleInp),
      createField('og-site', 'og:site_name', siteInp),
      createField('og-url', 'og:url', urlInp),
      createField('og-img', 'og:image URL', imgUrlInp)
    );
    const actions = el('div', 'mt-3 flex flex-wrap gap-2');
    actions.append(createCopyButton(() => outTa.value, slug, 'Copy OG Meta Tags'));
    [titleInp, siteInp, urlInp, imgUrlInp, descTa].forEach((n) => n.addEventListener('input', render));
    root.append(grid, el('div', 'mt-3'), createField('og-desc', 'og:description', descTa), el('div', 'mt-4'), outputWrap, el('div', 'mt-4'), createField('og-code', 'Generated HTML Tags', outTa), actions);
    render();
    return;
  }

  // 4. Robots.txt Generator
  if (slug === 'robots-txt-generator') {
    const presetSel = createSelect([
      { value: 'default', label: 'Standard Allow All + Admin Disallow' },
      { value: 'wordpress', label: 'WordPress Standard Rules' },
      { value: 'block-ai', label: 'Standard + Disallow AI Training Bots' },
      { value: 'block-all', label: 'Block All Crawlers (Staging / Private)' },
    ]);
    const uaInp = createInput('text', '*');
    const allowTa = createTextarea(3, 'Paths to explicitly allow (1 per line)');
    allowTa.value = '/';
    const disallowTa = createTextarea(3, 'Paths to disallow (1 per line)');
    disallowTa.value = '/admin/\n/private/';
    const smInp = createInput('url', 'https://digitoolbay.com/sitemap-index.xml');
    const outTa = createTextarea(10, '', true);
    outTa.readOnly = true;

    const applyPreset = () => {
      if (presetSel.value === 'wordpress') {
        uaInp.value = '*';
        allowTa.value = '/wp-admin/admin-ajax.php';
        disallowTa.value = '/wp-admin/\n/wp-login.php\n/search/';
      } else if (presetSel.value === 'block-all') {
        uaInp.value = '*';
        allowTa.value = '';
        disallowTa.value = '/';
      } else {
        uaInp.value = '*';
        allowTa.value = '/';
        disallowTa.value = '/admin/\n/private/';
      }
      render();
    };

    const render = () => {
      alert.clear();
      const blocks = [
        {
          userAgent: uaInp.value,
          allow: allowTa.value.split(/\r?\n/),
          disallow: disallowTa.value.split(/\r?\n/),
        },
      ];
      if (presetSel.value === 'block-ai') {
        ['GPTBot', 'CCBot', 'ClaudeBot', 'Google-Extended'].forEach((bot) => {
          blocks.push({ userAgent: bot, allow: [], disallow: ['/'] });
        });
      }
      const res = generateRobotsTxt(
        blocks,
        smInp.value.trim() ? [smInp.value.trim()] : []
      );
      outTa.value = res.content;
      if (res.warnings.length > 0) alert.showInfo(res.warnings.join(' '));
      trackToolEvent('tool_complete', slug);
    };

    presetSel.addEventListener('change', applyPreset);
    [uaInp, allowTa, disallowTa, smInp].forEach((n) => n.addEventListener('input', render));

    const topRow = el('div', 'mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2');
    topRow.append(createField('rb-ua', 'User-agent', uaInp), createField('rb-sm', 'Sitemap URL', smInp));

    const grid = el('div', 'mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('rb-allow', 'Allow Paths', allowTa), createField('rb-dis', 'Disallow Paths', disallowTa));
    const actions = el('div', 'mt-3 flex flex-wrap gap-2');
    actions.append(
      createCopyButton(() => outTa.value, slug, 'Copy robots.txt'),
      createButton('Download robots.txt', 'secondary', () =>
        triggerBlobDownload(new Blob([outTa.value], { type: 'text/plain;charset=utf-8' }), 'robots.txt', slug, 'txt')
      )
    );
    root.append(
      createField('rb-pre', 'Preset Template', presetSel),
      topRow,
      grid,
      alert.box,
      el('div', 'mt-4'),
      createField('rb-out', 'Generated robots.txt', outTa),
      actions
    );
    render();
    return;
  }

  // 5. XML Sitemap Generator
  if (slug === 'xml-sitemap-generator') {
    const urlsTa = createTextarea(7, 'https://example.com/\nhttps://example.com/about/', true);
    urlsTa.value =
      'https://digitoolbay.com/\nhttps://digitoolbay.com/tools/merge-pdf/\nhttps://digitoolbay.com/tools/json-formatter/\nhttps://digitoolbay.com/blog/';
    const modInp = createInput('date', new Date().toISOString().slice(0, 10));
    const outTa = createTextarea(10, '', true);
    outTa.readOnly = true;

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = generateXmlSitemap(urlsTa.value, modInp.value || undefined);
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.xml;
      outputWrap.append(
        createStatGrid([
          { label: 'Valid URLs', value: formatNumber(res.urlCount) },
          { label: 'Warnings', value: String(res.warnings.length) },
        ])
      );
      if (res.warnings.length) alert.showInfo(res.warnings.join(' | '));
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Generate sitemap.xml', 'primary', run),
      createButton('Deduplicate Lines', 'secondary', () => {
        const uniq = Array.from(new Set(urlsTa.value.split(/\r?\n/).map((u) => u.trim()).filter(Boolean)));
        urlsTa.value = uniq.join('\n');
        run();
      }),
      createCopyButton(() => outTa.value, slug, 'Copy XML'),
      createButton('Download sitemap.xml', 'secondary', () => {
        if (outTa.value) triggerBlobDownload(new Blob([outTa.value], { type: 'application/xml;charset=utf-8' }), 'sitemap.xml', slug, 'xml');
      })
    );
    [urlsTa, modInp].forEach((n) => n.addEventListener('input', run));
    root.append(
      createField('sm-urls', 'Canonical URLs (1 per line)', urlsTa),
      el('div', 'mt-3 max-w-xs'),
      createField('sm-mod', 'Optional <lastmod> Date', modInp),
      actions,
      alert.box,
      outputWrap,
      el('div', 'mt-4'),
      createField('sm-out', 'Generated sitemap.xml', outTa)
    );
    run();
    return;
  }

  // 6. Schema Markup (JSON-LD) Generator
  if (slug === 'schema-markup-generator') {
    const typeSel = createSelect([
      { value: 'Article', label: 'Article / BlogPosting' },
      { value: 'FAQPage', label: 'FAQPage (Multi-Q&A)' },
      { value: 'BreadcrumbList', label: 'BreadcrumbList (Multi-Step)' },
      { value: 'Organization', label: 'Organization' },
      { value: 'WebSite', label: 'WebSite' },
      { value: 'SoftwareApplication', label: 'SoftwareApplication (Web Tool)' },
    ]);
    const nameInp = createInput('text', 'How Browser-Side Tools Protect User Privacy');
    const urlInp = createInput('url', 'https://digitoolbay.com/blog/how-client-side-browser-tools-protect-privacy/');
    const descTa = createTextarea(2, 'Concise summary matching visible page content...');
    descTa.value = 'Why client-side execution keeps user documents and sensitive text off third-party servers.';
    const authorInp = createInput('text', 'DigiToolBay Editorial Team');
    const outTa = createTextarea(12, '', true);
    outTa.readOnly = true;

    const faqRows: Array<{ q: string; a: string }> = [
      { q: 'Are files uploaded to DigiToolBay servers?', a: 'No. Every PDF, image, and encryption tool executes strictly inside your browser sandbox.' },
      { q: 'Are all tools free without accounts?', a: 'Yes, all 100 utilities run with zero login walls and zero daily file caps.' },
    ];
    const crumbRows: Array<{ name: string; url: string }> = [
      { name: 'Home', url: 'https://digitoolbay.com/' },
      { name: 'PDF Tools', url: 'https://digitoolbay.com/categories/pdf-tools/' },
      { name: 'Merge PDF', url: 'https://digitoolbay.com/tools/merge-pdf/' },
    ];

    const extraBuilder = el('div', 'mt-3 space-y-2');
    const authField = createField('sc-auth', 'Author / Publisher Name', authorInp);
    const nameField = createField('sc-name', 'Headline / Entity Name', nameInp);
    const descField = createField('sc-desc', 'Description / Summary', descTa);

    const run = () => {
      alert.clear();
      const t = typeSel.value;
      authField.style.display = t === 'Article' ? '' : 'none';
      const showMainFields = t !== 'FAQPage' && t !== 'BreadcrumbList';
      nameField.style.display = showMainFields ? '' : 'none';
      descField.style.display = showMainFields ? '' : 'none';

      if (showMainFields && !isValidHttpUrl(urlInp.value)) {
        alert.showError('Enter a valid https:// URL for schema identifiers.');
      }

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
          itemListElement: crumbRows
            .filter((r) => r.name.trim())
            .map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name.trim(), item: r.url.trim() })),
        };
      } else if (t === 'FAQPage') {
        schema = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqRows
            .filter((f) => f.q.trim() && f.a.trim())
            .map((f) => ({
              '@type': 'Question',
              name: f.q.trim(),
              acceptedAnswer: { '@type': 'Answer', text: f.a.trim() },
            })),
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

    const renderExtraBuilder = () => {
      extraBuilder.innerHTML = '';
      const t = typeSel.value;
      if (t === 'FAQPage') {
        extraBuilder.append(el('div', 'text-xs font-semibold uppercase tracking-wider opacity-70', 'FAQ Question & Answer Pairs'));
        faqRows.forEach((row, idx) => {
          const box = el('div', 'grid grid-cols-1 gap-2 rounded-xl border p-3 dtb-card');
          const qIn = createInput('text', row.q, 'Question');
          const aTa = createTextarea(2, 'Accepted Answer');
          aTa.value = row.a;
          qIn.addEventListener('input', () => { row.q = qIn.value; run(); });
          aTa.addEventListener('input', () => { row.a = aTa.value; run(); });
          const rm = createButton('Remove Question', 'danger', () => {
            if (faqRows.length <= 1) return;
            faqRows.splice(idx, 1);
            renderExtraBuilder();
            run();
          });
          box.append(qIn, aTa, el('div', 'flex justify-end').appendChild(rm).parentElement!);
          extraBuilder.append(box);
        });
        extraBuilder.append(
          createButton('+ Add FAQ Pair', 'secondary', () => {
            faqRows.push({ q: 'New frequently asked question?', a: 'Clear factual answer.' });
            renderExtraBuilder();
            run();
          })
        );
      } else if (t === 'BreadcrumbList') {
        extraBuilder.append(el('div', 'text-xs font-semibold uppercase tracking-wider opacity-70', 'Breadcrumb Items (In Order)'));
        crumbRows.forEach((row, idx) => {
          const box = el('div', 'grid grid-cols-1 gap-2 sm:grid-cols-11 items-center rounded-xl border p-2.5 dtb-card');
          const nIn = createInput('text', row.name, 'Label');
          nIn.className += ' sm:col-span-4';
          const uIn = createInput('url', row.url, 'https://...');
          uIn.className += ' sm:col-span-6';
          nIn.addEventListener('input', () => { row.name = nIn.value; run(); });
          uIn.addEventListener('input', () => { row.url = uIn.value; run(); });
          const rm = createButton('×', 'danger', () => {
            if (crumbRows.length <= 1) return;
            crumbRows.splice(idx, 1);
            renderExtraBuilder();
            run();
          });
          rm.className += ' sm:col-span-1';
          box.append(nIn, uIn, rm);
          extraBuilder.append(box);
        });
        extraBuilder.append(
          createButton('+ Add Crumb Step', 'secondary', () => {
            crumbRows.push({ name: 'Categories', url: 'https://digitoolbay.com/categories/' });
            renderExtraBuilder();
            run();
          })
        );
      }
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(
      createField('sc-type', 'Schema Type', typeSel),
      createField('sc-url', 'Canonical URL', urlInp),
      nameField,
      authField
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createCopyButton(() => outTa.value, slug, 'Copy JSON-LD Script'));
    typeSel.addEventListener('change', () => { renderExtraBuilder(); run(); });
    [nameInp, urlInp, descTa, authorInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, el('div', 'mt-3'), descField, extraBuilder, alert.box, el('div', 'mt-4'), createField('sc-out', 'Generated JSON-LD Markup', outTa), actions);
    renderExtraBuilder();
    run();
    return;
  }

  // 7. UTM Link Builder
  if (slug === 'utm-link-builder') {
    const urlInp = createInput('url', 'https://digitoolbay.com/tools/merge-pdf/');
    const srcInp = createInput('text', 'newsletter', 'e.g., google, newsletter, linkedin');
    const medInp = createInput('text', 'email', 'e.g., cpc, email, social');
    const campInp = createInput('text', 'november_launch', 'e.g., spring_sale');
    const termInp = createInput('text', '', 'Optional keyword');
    const contInp = createInput('text', '', 'Optional banner/link variant');
    const lowerCb = createCheckbox('Lowercase all parameters', true);
    const spaceCb = createCheckbox('Replace spaces with hyphens', true);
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
        lowercase: lowerCb.input.checked,
        replaceSpaces: spaceCb.input.checked,
      });
      if (!res.ok) {
        outTa.value = '';
        return alert.showError(res.error);
      }
      outTa.value = res.url;
      trackToolEvent('tool_complete', slug);
    };

    const presetRow = el('div', 'mb-4 flex flex-wrap gap-2');
    [
      ['Google Ads CPC', 'google', 'cpc', 'search_tools'],
      ['Email Newsletter', 'newsletter', 'email', 'weekly_digest'],
      ['LinkedIn Post', 'linkedin', 'social', 'product_launch'],
      ['YouTube Bio', 'youtube', 'video', 'demo_walkthrough'],
    ].forEach(([label, s, m, c]) => {
      presetRow.append(
        createButton(label, 'secondary', () => {
          srcInp.value = s;
          medInp.value = m;
          campInp.value = c;
          run();
        })
      );
    });

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2');
    grid.append(
      createField('utm-url', 'Destination URL *', urlInp),
      createField('utm-src', 'Source (utm_source) *', srcInp),
      createField('utm-med', 'Medium (utm_medium) *', medInp),
      createField('utm-camp', 'Campaign (utm_campaign) *', campInp),
      createField('utm-term', 'Term (utm_term)', termInp),
      createField('utm-cont', 'Content (utm_content)', contInp)
    );
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(lowerCb.wrap, spaceCb.wrap);
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createCopyButton(() => outTa.value, slug, 'Copy UTM URL'));
    [urlInp, srcInp, medInp, campInp, termInp, contInp, lowerCb.input, spaceCb.input].forEach((n) =>
      n.addEventListener('input', run)
    );
    root.append(presetRow, grid, opts, alert.box, el('div', 'mt-4'), createField('utm-out', 'Tagged Campaign URL', outTa), actions);
    run();
    return;
  }

  // 8. URL Parser & Query Inspector
  if (slug === 'url-parser') {
    const urlInp = createInput('url', 'https://example.com/tools/json-formatter/?indent=2&sort=true#guide', 'Paste full URL...');

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = parseUrlDetails(urlInp.value);
      if (!res.ok) return alert.showError(res.error);

      outputWrap.append(
        createStatGrid([
          { label: 'Protocol', value: res.protocol },
          { label: 'Hostname', value: res.hostname },
          { label: 'Port', value: res.port || '(default)' },
          { label: 'Pathname', value: res.pathname },
          { label: 'Hash', value: res.hash || '(none)' },
          { label: 'Query Params', value: String(res.params.length) },
        ])
      );

      if (res.params.length > 0) {
        const tbl = el('table', 'min-w-full divide-y text-left text-xs');
        tbl.innerHTML = `<thead><tr><th class="px-3 py-2 font-bold uppercase opacity-70">Parameter Key</th><th class="px-3 py-2 font-bold uppercase opacity-70">Decoded Value</th></tr></thead><tbody class="divide-y"></tbody>`;
        const tb = tbl.querySelector('tbody')!;
        res.params.forEach(([k, v]) => {
          const tr = document.createElement('tr');
          tr.append(
            el('td', 'px-3 py-2 font-semibold dtb-mono', k),
            el('td', 'px-3 py-2 break-all dtb-mono', v || '(empty)')
          );
          tb.append(tr);
        });
        const card = el('div', 'overflow-x-auto rounded-xl border dtb-card');
        card.append(tbl);
        outputWrap.append(card);
      }
      trackToolEvent('tool_complete', slug);
    };

    urlInp.addEventListener('input', run);
    root.append(createField('up-url', 'URL to Inspect', urlInp), el('div', 'mt-3'), createButton('Parse URL', 'primary', run), alert.box, outputWrap);
    run();
    return;
  }

  // 9-10. Keyword Density Checker & Website Word Frequency Counter
  const isHtmlFreq = slug === 'website-word-frequency-counter';
  const ta = createTextarea(
    7,
    isHtmlFreq
      ? 'Paste full webpage HTML or extracted page copy...'
      : 'Paste blog draft or landing page copy to inspect keyword density...'
  );
  ta.value = isHtmlFreq
    ? '<article><h1>Fast Browser PDF Tools</h1><p>Merge PDF files online in seconds with privacy-first browser PDF tools. Fast local processing keeps PDF documents safe.</p></article>'
    : 'DigiToolBay builds fast privacy-first browser tools. Fast browser tools run locally on your device without server uploads or paywalls.';

  const ngramSel = createSelect([
    { value: '1', label: '1-Word (Unigrams)' },
    { value: '2', label: '2-Word Phrases (Bigrams)' },
    { value: '3', label: '3-Word Phrases (Trigrams)' },
  ]);
  const stopCb = createCheckbox('Ignore common stop words', true);
  const stripCb = createCheckbox('Strip HTML tags & scripts safely', isHtmlFreq);
  let lastRows: Array<{ phrase: string; count: number; densityPercent: number }> = [];

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    if (!ta.value.trim()) {
      lastRows = [];
      return alert.showError('Paste text or HTML to analyze.');
    }
    const res = analyzeKeywordDensity(ta.value, {
      n: Number(ngramSel.value) as 1 | 2 | 3,
      excludeStopWords: stopCb.input.checked,
      stripHtml: stripCb.input.checked,
      limit: 30,
    });
    lastRows = res.rows;
    outputWrap.append(
      createStatGrid([
        { label: 'Total Words', value: formatNumber(res.totalWords) },
        { label: 'Unique Phrases', value: formatNumber(res.uniqueTerms) },
        { label: 'Top Phrases Shown', value: String(res.rows.length) },
      ])
    );
    if (res.rows.length > 0) {
      const tbl = el('table', 'min-w-full divide-y text-left text-xs');
      tbl.innerHTML = `<thead><tr><th class="px-3 py-2 font-bold uppercase opacity-70">Keyword / Phrase</th><th class="px-3 py-2 font-bold uppercase opacity-70">Count</th><th class="px-3 py-2 font-bold uppercase opacity-70">Density</th></tr></thead><tbody class="divide-y"></tbody>`;
      const tb = tbl.querySelector('tbody')!;
      const maxCount = Math.max(1, ...res.rows.map((r) => r.count));
      res.rows.forEach((r) => {
        const tr = document.createElement('tr');
        const tdPhrase = el('td', 'px-3 py-2 font-semibold');
        const barTrack = el('div', 'mt-1 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-slate-500/20');
        const barFill = el('div', 'h-full rounded-full bg-emerald-500');
        barFill.style.width = `${Math.max(4, Math.round((r.count / maxCount) * 100))}%`;
        barTrack.append(barFill);
        tdPhrase.append(el('span', '', r.phrase), barTrack);

        tr.append(
          tdPhrase,
          el('td', 'px-3 py-2 dtb-mono', String(r.count)),
          el('td', 'px-3 py-2 dtb-mono', `${r.densityPercent.toFixed(2)}%`)
        );
        tb.append(tr);
      });
      const card = el('div', 'overflow-x-auto rounded-xl border dtb-card');
      card.append(tbl);
      outputWrap.append(card);
    }
    trackToolEvent('tool_complete', slug);
  };

  const opts = el('div', 'mt-3 flex flex-wrap items-center gap-4');
  opts.append(createField('kd-n', 'Phrase Length', ngramSel), stopCb.wrap, stripCb.wrap);
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton('Analyze Frequency', 'primary', run),
    createButton('Export CSV', 'secondary', () => {
      if (!lastRows.length) return;
      const csv = ['Phrase,Count,Density (%)', ...lastRows.map((r) => `"${r.phrase.replace(/"/g, '""')}",${r.count},${r.densityPercent.toFixed(2)}`)].join('\n');
      triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'keyword-density.csv', slug, 'csv');
    })
  );
  [ta, ngramSel, stopCb.input, stripCb.input].forEach((n) => n.addEventListener('input', run));
  root.append(createField('kd-ta', isHtmlFreq ? 'Pasted Page HTML or Text' : 'Draft Copy', ta), opts, actions, alert.box, outputWrap);
  run();
}
