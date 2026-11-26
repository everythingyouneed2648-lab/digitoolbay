import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const html = `<!doctype html>
<html>
<body style="margin:0;width:1200px;height:630px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f172a 0%,#1e293b 65%,#0369a1 100%);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#fff;">
  <div style="width:1040px;padding:64px;border-radius:32px;background:rgba(15,23,42,0.55);border:1px solid rgba(56,189,248,0.28);box-sizing:border-box;">
    <div style="display:flex;align-items:center;gap:20px;">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="76" height="76">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        <path d="M18 18h14c9.389 0 16 6.268 16 14s-6.611 14-16 14H18V18z" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linejoin="round"/>
        <rect x="25" y="26" width="12" height="12" rx="3" fill="#38bdf8"/>
        <circle cx="46" cy="18" r="4" fill="#34d399"/>
      </svg>
      <div style="font-size:48px;font-weight:800;letter-spacing:-0.03em;">DigiTool<span style="color:#38bdf8;">Bay</span></div>
    </div>
    <h1 style="margin:28px 0 16px;font-size:52px;line-height:1.15;font-weight:800;">Smart Online Tools for Everyday Work.</h1>
    <p style="margin:0;font-size:26px;color:#cbd5e1;line-height:1.45;">100 fast, privacy-first browser utilities across Calculators, Text, Dev, Images, PDFs, Converters, SEO, Web Design, Security &amp; Productivity.</p>
    <div style="margin-top:36px;display:flex;gap:16px;font-size:20px;font-weight:600;color:#7dd3fc;">
      <span>digitoolbay.com</span>
      <span>&middot;</span>
      <span>Client-Side Browser Processing</span>
    </div>
  </div>
</body>
</html>`;

mkdirSync(resolve('public/images'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: resolve('public/images/og-default.png') });
await browser.close();
console.log('[generate-og] Created public/images/og-default.png');
