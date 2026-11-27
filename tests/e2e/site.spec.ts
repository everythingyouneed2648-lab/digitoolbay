import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { CATEGORIES } from '../../src/data/categories';
import { TOOLS } from '../../src/data/tools';
import { BLOG_POSTS } from '../../src/data/blog';

// Valid 4x4 PNG buffer generated dynamically via canvas inside page or minimal valid PNG bytes
const MINI_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANhgEBN3n5kwAAAABJRU5ErkJggg==';

async function makeSamplePdfBuffer(pages = 2): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    const p = doc.addPage([300, 400]);
    p.drawText(`DigiToolBay Page ${i + 1}`, { x: 40, y: 340, size: 16 });
  }
  doc.setTitle('DigiToolBay QA Sample');
  doc.setAuthor('QA Suite');
  return Buffer.from(await doc.save());
}

test.describe('DigiToolBay Full-Site Route, SEO & Mobile Responsiveness Crawl', () => {
  test('homepage, categories, blog, legal, 404, robots & sitemap resolve with clean SEO and mobile viewports', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const staticRoutes = [
      '/',
      '/categories/',
      ...CATEGORIES.map((c) => `/categories/${c.slug}/`),
      '/blog/',
      ...BLOG_POSTS.map((b) => `/blog/${b.slug}/`),
      '/about/',
      '/contact/',
      '/legal/privacy-policy/',
      '/legal/terms-of-service/',
      '/legal/disclaimer/',
      '/legal/affiliate-disclosure/',
      '/legal/editorial-policy/',
    ];

    const seenTitles = new Set<string>();
    for (const route of staticRoutes) {
      const resp = await page.goto(route);
      expect(resp?.status(), `Route ${route} failed`).toBe(200);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      expect(seenTitles.has(title), `Duplicate title on ${route}: ${title}`).toBe(false);
      seenTitles.add(title);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://digitoolbay.com${route}`);
    }

    // Check 404 page has noindex
    await page.goto('/404/');
    const robots404 = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots404).toContain('noindex');

    // Check robots.txt and sitemap-index.xml
    const robotsResp = await page.request.get('/robots.txt');
    expect(robotsResp.status()).toBe(200);
    expect(await robotsResp.text()).toContain('Sitemap: https://digitoolbay.com/sitemap-index.xml');

    const smResp = await page.request.get('/sitemap-index.xml');
    expect(smResp.status()).toBe(200);

    // Test mobile viewports (320, 360, 390, 430) for zero horizontal overflow & mobile menu
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow detected at ${width}px on homepage`).toBe(false);
    }

    // Test mobile drawer toggle at 360px
    await page.setViewportSize({ width: 360, height: 740 });
    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();

    // Test consent banner choices & reopen
    await page.getByRole('button', { name: 'Essential Only' }).click();
    await expect(page.locator('#consent-banner')).toBeHidden();
    await page.getByRole('button', { name: 'Cookie & Consent Settings' }).click();
    await expect(page.locator('#consent-banner')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('every one of the 100 tool pages resolves, hydrates cleanly, has unique metadata, and has zero 360px mobile overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`${page.url()}: ${msg.text()}`);
    });

    const seenTitles = new Set<string>();
    const seenDescs = new Set<string>();

    await page.setViewportSize({ width: 360, height: 740 });
    for (const tool of TOOLS) {
      const url = `/tools/${tool.slug}/`;
      const resp = await page.goto(url);
      expect(resp?.status(), `Failed route ${url}`).toBe(200);

      // Ensure interactive workspace mounted and replaced "Loading..."
      await page.waitForFunction(() => {
        const ws = document.getElementById('tool-workspace');
        return ws && !ws.textContent?.includes('Loading ') && ws.children.length > 0;
      });

      const title = await page.title();
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(seenTitles.has(title), `Duplicate title on ${url}`).toBe(false);
      expect(seenDescs.has(desc || ''), `Duplicate meta description on ${url}`).toBe(false);
      seenTitles.add(title);
      seenDescs.add(desc || '');

      // Verify guide & FAQ exist
      await expect(page.locator('#guide-heading')).toBeVisible();

      // Verify zero horizontal overflow on mobile 360px
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow at 360px on ${url}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });
});

test.describe('Interactive Functional Tests Across All 10 Categories', () => {
  test('global search matches tools, supports keyboard navigation, and shows helpful empty state', async ({ page }) => {
    await page.goto('/');
    const search = page.locator('#dtb-global-search-input');
    await search.fill('merge pdf');
    await expect(page.locator('#dtb-search-results')).toContainText('Merge PDF');

    await search.fill('no_such_tool_xyz');
    await expect(page.locator('#dtb-search-results')).toContainText('No tools matched');

    await search.fill('percentage');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/tools\/percentage-calculator\//);
  });

  test('Calculators & Text & Developer tools handle valid, empty, and error states', async ({ page }) => {
    // Percentage calculator + division by zero
    await page.goto('/tools/percentage-calculator/');
    await page.locator('#pct-mode').selectOption('what-percent');
    await page.locator('#pct-a').fill('25');
    await page.locator('#pct-b').fill('0');
    await expect(page.getByRole('alert')).toContainText('cannot be zero');
    await page.locator('#pct-b').fill('200');
    await expect(page.locator('#tool-workspace')).toContainText('12.5%');

    // Word counter
    await page.goto('/tools/word-counter/');
    await page.locator('#wc-input').fill('One two three four.');
    await expect(page.locator('#tool-workspace')).toContainText('4');

    // JSON formatter valid + invalid
    await page.goto('/tools/json-formatter/');
    await page.locator('#jf-in').fill('{"bad": }');
    await page.getByRole('button', { name: 'Format & Validate' }).click();
    await expect(page.getByRole('alert')).toContainText('Line');

    await page.locator('#jf-in').fill('{"b":2,"a":1}');
    await page.getByRole('button', { name: 'Format & Validate' }).click();
    await expect(page.locator('#jf-out')).toHaveValue(/^\{\n/);
  });

  test('Image tools compress PNG and inspect metadata locally', async ({ page }) => {
    await page.goto('/tools/image-compressor/');
    await page.waitForFunction(() => {
      const ws = document.getElementById('tool-workspace');
      return ws && !ws.textContent?.includes('Loading ') && ws.querySelector('input[type="file"]');
    });
    const pngBuf = Buffer.from(MINI_PNG_BASE64, 'base64');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'sample.png',
      mimeType: 'image/png',
      buffer: pngBuf,
    });
    await expect(page.locator('#tool-workspace')).toContainText('4 × 4 px', { timeout: 10000 });

    await page.goto('/tools/image-metadata-viewer/');
    await page.waitForFunction(() => {
      const ws = document.getElementById('tool-workspace');
      return ws && !ws.textContent?.includes('Loading ') && ws.querySelector('input[type="file"]');
    });
    await page.locator('input[type="file"]').setInputFiles({
      name: 'sample.png',
      mimeType: 'image/png',
      buffer: pngBuf,
    });
    await expect(page.locator('#tool-workspace')).toContainText('image/png', { timeout: 10000 });
  });

  test('PDF tools merge, render PNG via local worker, inspect metadata, and reject corrupted files', async ({ page }) => {
    const pdfA = await makeSamplePdfBuffer(2);
    const pdfB = await makeSamplePdfBuffer(1);

    await page.goto('/tools/merge-pdf/');
    await page.waitForFunction(() => Boolean(document.querySelector('#tool-workspace input[type="file"]')));
    const mergeInput = page.locator('input[type="file"]');
    await mergeInput.setInputFiles([
      { name: 'a.pdf', mimeType: 'application/pdf', buffer: pdfA },
      { name: 'b.pdf', mimeType: 'application/pdf', buffer: pdfB },
    ]);
    await expect(page.locator('#tool-workspace')).toContainText('2 pages', { timeout: 10000 });
    await expect(page.locator('#tool-workspace')).toContainText('1 pages', { timeout: 10000 });
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Merge & Download PDF' }).click();
    const dl = await dlPromise;
    expect(dl.suggestedFilename()).toBe('merged-digitoolbay.pdf');

    // View metadata + corrupted file validation
    await page.goto('/tools/view-pdf-metadata/');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'broken.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('not-a-real-pdf'),
    });
    await expect(page.getByRole('alert')).toContainText('%PDF-');

    await page.locator('input[type="file"]').setInputFiles({
      name: 'valid.pdf',
      mimeType: 'application/pdf',
      buffer: pdfA,
    });
    await expect(page.locator('#tool-workspace')).toContainText('DigiToolBay QA Sample');

    // PDF Pages to PNG using same-origin pdf.worker.min.mjs
    await page.goto('/tools/pdf-pages-to-png/');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'valid.pdf',
      mimeType: 'application/pdf',
      buffer: pdfA,
    });
    await page.getByRole('button', { name: 'Render PNG Previews' }).click();
    await expect(page.locator('#tool-workspace')).toContainText('Page 1');
  });

  test('Converters, SEO, Web Design, Security & Productivity interactive tools work cleanly', async ({ page }) => {
    // QR Code
    await page.goto('/tools/qr-code-generator/');
    await expect(page.locator('#tool-workspace canvas')).toBeVisible();

    // Barcode
    await page.goto('/tools/barcode-generator/');
    await expect(page.locator('#tool-workspace svg rect')).not.toHaveCount(0);

    // JS Minifier (Terser)
    await page.goto('/tools/javascript-minifier/');
    await expect(page.locator('#wd-out')).toHaveValue(/function greetUser/);

    // Text Encryption & Decryption (Web Crypto AES-256-GCM)
    await page.goto('/tools/text-encryption-decryption/');
    await page.locator('#enc-pass').fill('super-secret-passphrase');
    await page.locator('#enc-in').fill('Hello DigiToolBay!');
    await page.getByRole('button', { name: 'Encrypt (AES-256-GCM)' }).click();
    await expect(page.getByRole('alert')).toContainText('Encrypted locally');
    const cipherJson = await page.locator('#enc-out').inputValue();
    await page.locator('#enc-in').fill(cipherJson);
    await page.getByRole('button', { name: 'Decrypt' }).click();
    await expect(page.locator('#enc-out')).toHaveValue('Hello DigiToolBay!');

    // Theme toggle works dark <-> light and persists
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#dtb-theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.goto('/categories/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('#dtb-theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Pomodoro & Invoice
    await page.goto('/tools/pomodoro-timer/');
    await page.locator('#pom-w').fill('30');
    await expect(page.locator('#tool-workspace')).toContainText('30:00');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.getByRole('button', { name: 'Pause' }).click();

    await page.goto('/tools/meeting-time-overlap-finder/');
    await expect(page.locator('#mt-tz-4')).toBeVisible();

    await page.goto('/tools/meta-title-preview-tool/');
    await expect(page.locator('#tool-workspace')).toContainText('Desktop SERP');
    await expect(page.locator('#tool-workspace')).toContainText('Mobile SERP');

    await page.goto('/tools/color-contrast-checker/');
    await page.locator('#cc-fg input[type="text"]').fill('#94a3b8');
    await page.getByRole('button', { name: /Auto-Fix FG/i }).click();
    await expect(page.getByRole('alert')).toContainText('4.5:1');

    await page.goto('/tools/invoice-generator/');
    await expect(page.locator('#tool-workspace')).toContainText('$1100.00');
  });
});
