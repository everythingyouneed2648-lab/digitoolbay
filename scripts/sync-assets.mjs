import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const workerSrc = resolve('node_modules/pdfjs-dist/build/pdf.worker.min.mjs');
const workerDest = resolve('public/assets/pdf.worker.min.mjs');

if (existsSync(workerSrc)) {
  mkdirSync(dirname(workerDest), { recursive: true });
  copyFileSync(workerSrc, workerDest);
  console.log('[sync-assets] Copied pdf.worker.min.mjs to public/assets/');
} else {
  console.warn('[sync-assets] pdf.worker.min.mjs not found at', workerSrc);
}
