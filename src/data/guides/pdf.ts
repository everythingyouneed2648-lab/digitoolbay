import type { ToolGuide } from './types';

export const PDF_GUIDES: Record<string, ToolGuide> = {
  'merge-pdf': {
    h1: 'Merge PDF',
    intro:
      'Tax receipts, signed contracts, and scanned onboarding forms frequently arrive as separate PDF attachments that you need combined cleanly without uploading sensitive personal documents to remote servers.',
    whatItDoes:
      'Joins two or more unencrypted PDF files into one sequential PDF directly inside your browser via `pdf-lib`, letting you inspect page counts, reorder files up or down, and download immediately.',
    steps: [
      'Drop or choose multiple PDF files (up to 50 MB each).',
      'Check each file’s page count and use the ↑ / ↓ buttons to set the exact sequence.',
      'Click Merge & Download PDF.',
    ],
    workedExample: {
      scenario: 'Combine a 2-page cover letter and a 5-page portfolio PDF.',
      inputs: '1. cover-letter.pdf (2 pages), 2. portfolio.pdf (5 pages)',
      output: 'merged-digitoolbay.pdf (7 pages in exact sequence)',
      explanation: 'Copies page trees natively with `pdf-lib` rather than rasterizing pages to blurry images.',
    },
    methodHeading: 'Vector-Preserving Client-Side Page Assembly',
    methodDetail:
      'Creates a fresh `PDFDocument` in memory and calls `copyPages()` from each loaded PDF so crisp vector text, selectable paragraphs, and original fonts remain intact.',
    useCases: [
      'Joining monthly invoices and receipts into a single accounting PDF',
      'Assembling visa, mortgage, or university application packets privately',
      'Combining separate report chapters in the right reading order',
    ],
    limitsNote: 'Requires unencrypted PDFs (password-locked PDFs show a clear notice). Combining PDFs with active cryptographic digital signatures or complex colliding AcroForm field names may flatten or invalidate signatures.',
    commonMistakes: [
      'Selecting multiple files at once without verifying their top-to-bottom order before merging.',
      'Trying to merge a password-protected bank statement without unlocking it first.',
    ],
    privacyNote: 'Your PDFs stay strictly inside your browser memory and are never uploaded.',
    faqs: [
      {
        question: 'Does merging PDFs reduce text sharpness or rasterize pages?',
        answer: 'No. Pages are copied structurally via `pdf-lib`, preserving crisp vector fonts and selectable text.',
      },
      {
        question: 'Why did an encrypted PDF fail to merge?',
        answer: 'Password-protected or owner-restricted PDFs block reading page objects without decryption credentials.',
      },
    ],
    nextStep: 'Need to rearrange individual pages inside the combined file? Open Reorder PDF Pages.',
  },
  'split-pdf': {
    h1: 'Split PDF',
    intro:
      'Sending a 30-page scanned bundle when a recipient only needs pages 4–7—or breaking a multi-invoice download into individual files—requires splitting cleanly without server upload queues.',
    whatItDoes:
      'Splits an unencrypted PDF locally across three flexible modes: burst every single page into its own PDF, split into fixed N-page chunks, or define custom semicolon-separated groups (e.g., `1-2; 3-5; 6`).',
    steps: [
      'Load your PDF file to inspect total page count.',
      'Pick a Split Method (Every single page, Fixed N-page chunks, or Custom semicolon groups).',
      'Click Split PDF and download each generated part.',
    ],
    workedExample: {
      scenario: 'Split a 6-page PDF into three 2-page packets.',
      inputs: 'Mode: Fixed N-page chunks, Chunk Size = 2',
      output: 'Part 1 (pages 1, 2), Part 2 (pages 3, 4), Part 3 (pages 5, 6)',
      explanation: 'Each output PDF contains only its requested pages while keeping original vector formatting intact.',
    },
    methodHeading: 'Custom Range & Chunk Grouping',
    methodDetail:
      'Validates every page index strictly against `1..totalPages` before assembling independent `PDFDocument` instances in memory.',
    useCases: [
      'Separating combined monthly vendor invoices into per-invoice PDFs',
      'Breaking oversized chapters into smaller email-friendly attachments',
      'Bursting multi-page certificates into individual single-page downloads',
    ],
    limitsNote: 'Very large 200+ page splits generate many download buttons at once; if you only want one subset PDF, use Extract PDF Pages instead.',
    commonMistakes: [
      'Typing commas instead of semicolons between separate output documents in custom groups (`1-2; 3-5` creates 2 files, whereas `1-2, 3-5` in one group keeps them together).',
      'Entering page numbers beyond the actual document page count.',
    ],
    privacyNote: 'All splitting happens privately inside browser memory.',
    faqs: [
      {
        question: 'What is the difference between Split PDF and Extract PDF Pages?',
        answer: 'Split PDF creates *multiple* separate output PDFs (one per page, chunk, or semicolon group), whereas Extract PDF Pages pulls selected pages into *one* new PDF.',
      },
      {
        question: 'Does splitting work offline once the page is loaded?',
        answer: 'Yes—because `pdf-lib` runs entirely in your browser tab.',
      },
    ],
    nextStep: 'Only want a single custom subset extracted into one PDF? Use Extract PDF Pages.',
  },
  'rotate-pdf': {
    h1: 'Rotate PDF',
    intro:
      'Rotating a sideways scanned page inside a PDF viewer only changes your temporary screen view—as soon as you email the file, the recipient still sees it sideways.',
    whatItDoes:
      'Permanently updates the PDF `/Rotate` page property by 90°, 180°, or 270° across all pages or only the exact pages/ranges you specify.',
    steps: [
      'Drop or choose an unencrypted PDF file.',
      'Pick the rotation angle (90° Clockwise, 180° Upside-Down, or 270° Counter-Clockwise).',
      'Keep all pages selected (`1-N`) or enter specific pages (e.g. `2, 4-5`), then click Rotate & Download PDF.',
    ],
    workedExample: {
      scenario: 'Fix page 3 and page 4 which were scanned sideways in a 6-page contract.',
      inputs: 'Angle = 90° Clockwise, Pages to Rotate = "3-4"',
      output: 'Updated 6-page PDF where pages 3 and 4 open upright permanently.',
      explanation: 'Adds 90° modulo 360° only to pages 3 and 4 while leaving pages 1, 2, 5, and 6 untouched.',
    },
    methodHeading: 'Persistent PDF `/Rotate` Dictionary Modification',
    methodDetail:
      'Reads each target page’s existing rotation angle via `page.getRotation().angle` and writes `(current + delta) % 360` back into the saved PDF structure without re-rendering page graphics.',
    useCases: [
      'Fixing upside-down mobile scans before submitting expense receipts',
      'Orienting mixed landscape spreadsheets inside portrait PDF reports',
      'Permanently correcting rotated fax or scanner outputs',
    ],
    limitsNote: 'Rotation steps support standard 90° increments (0°, 90°, 180°, 270°), matching PDF viewer specifications.',
    commonMistakes: [
      'Rotating every page when only one appendix table was sideways.',
      'Confusing 90° clockwise vs. 270° (90° counter-clockwise) when a top header faces left vs. right.',
    ],
    privacyNote: 'Documents stay locally on your device throughout rotation.',
    faqs: [
      {
        question: 'Does rotating a PDF reduce image or text quality?',
        answer: 'No. Updating the page rotation flag does not re-compress embedded images or vector text.',
      },
      {
        question: 'Can I rotate only page 2 out of a 10-page file?',
        answer: 'Yes—enter `2` in Pages to Rotate and only page 2 will turn.',
      },
    ],
    nextStep: 'Want to preview thumbnails and delete blank scans too? Open Reorder PDF Pages.',
  },
  'extract-pdf-pages': {
    h1: 'Extract PDF Pages',
    intro:
      'When you only need a signed signature sheet, tax form, or two-page executive summary out of a 60-page PDF report, uploading private contracts to cloud converters wastes daily quotas and risks confidentiality.',
    whatItDoes:
      'Extracts any combination of single pages and page ranges (such as `1, 4-6, 12` or reverse order) into one standalone downloadable PDF locally via `pdf-lib` while keeping vector text, embedded fonts, and resolution intact.',
    steps: [
      'Drop or choose a local PDF file (validates PDF header and displays exact total page count).',
      'Enter pages or hyphen ranges separated by commas (for example, `1, 3-5, 10`).',
      'Click Extract & Download PDF to save the trimmed document locally.',
    ],
    workedExample: {
      scenario: 'Pull only the cover page and signed closing sheet from a 12-page MSA contract.',
      inputs: 'Pages to Extract = "1, 12"',
      output: 'Extracted 2-page PDF (`extracted-pages.pdf`) preserving crisp selectable vector text.',
      explanation: 'Bounds-checks both indices against 1–12 and copies raw page object trees cleanly via `pdf-lib`.',
    },
    methodHeading: 'Vector Object Subsetting & Range Validation',
    methodDetail:
      'Unlike browser "Print to PDF" tricks that flatten pages into giant low-res raster images or break internal link boxes, `pdf-lib` `copyPages()` extracts the underlying PDF page object stream directly. Strict range validation catches typos (`0`, negative indices, or `99` on a 10-page document) immediately before output generation.',
    useCases: [
      'Saving just signature pages, invoices, or legal exhibits out of lengthy contracts',
      'Removing confidential HR or pricing appendices by extracting only approved page ranges',
      'Extracting specific textbook chapters or slide handouts into lighter files cleanly',
    ],
    limitsNote: 'Requires unencrypted PDFs (encrypted/owner-locked files show a clear error rather than hanging). Page indexing starts at `1`, not `0`.',
    commonMistakes: [
      'Entering page `0` when expecting the cover page (PDF extractors here use standard 1-based numbering).',
      'Forgetting commas between separate pages (`1 5` instead of `1, 5`).',
      'Trying to use Extract Pages when you actually want to save *every page separately* as a ZIP (use Split PDF instead).',
    ],
    privacyNote: 'PDF documents parse and subset completely inside local browser memory with zero upload.',
    faqs: [
      {
        question: 'Can I extract pages in custom or reverse order like `5, 2-3`?',
        answer: 'Yes. The extractor retains the exact sequence you write (`5, 2, 3`) inside the new PDF.',
      },
      {
        question: 'Does extracting pages reduce font sharpness or blur scanned PDFs?',
        answer: 'No. Pages are copied structurally at native vector/scan fidelity without raster re-compression.',
      },
      {
        question: 'Does this overwrite my original PDF on disk?',
        answer: 'Never—your source file stays untouched and a clean subset PDF downloads separately.',
      },
    ],
    nextStep: 'Need to split a file into separate single-page PDFs inside a ZIP, or drag thumbnails to reorder? Try Split PDF or Reorder PDF Pages.',
  },
  'images-to-pdf': {
    h1: 'Images to PDF',
    intro:
      'Turning smartphone receipt photos or scanned IDs into a single printable PDF often either distorts proportions or forces private documents onto cloud upload queues.',
    whatItDoes:
      'Converts JPG, PNG, and WebP images (normalized smoothly via Canvas) into one multi-page PDF locally, supporting A4, US Letter, or exact original image dimensions with queue reordering.',
    steps: [
      'Drop or pick one or more JPG, PNG, or WebP images.',
      'Use ← and × buttons on the thumbnail grid to arrange page order.',
      'Choose Page Layout (A4, US Letter, or Match Each Image Size) and click Create & Download PDF.',
    ],
    workedExample: {
      scenario: 'Bundle two landscape receipts and one portrait ID photo onto A4 pages.',
      inputs: '3 image files, Page Layout = A4 Portrait/Landscape Auto-Fit',
      output: '3-page A4 PDF where each page auto-orients cleanly with 24 pt margins and preserved aspect ratio.',
      explanation: 'Automatically chooses A4 Portrait for tall images and A4 Landscape for wide images.',
    },
    methodHeading: 'A4 vs. US Letter & Aspect-Preserving Scaling',
    methodDetail:
      'A4 measures 595.28 × 841.89 pt (210 × 297 mm, standard across UK, Europe, India, Australia) while US Letter measures 612 × 792 pt (8.5 × 11 in, standard in US/Canada). Images scale proportionally inside safe margins.',
    useCases: [
      'Combining photographed receipts for reimbursement claims',
      'Converting scanned application documents into a unified PDF upload',
      'Turning PNG slides or design boards into a shareable deck',
    ],
    limitsNote: 'Browser memory handles dozens of typical photos smoothly; extremely massive 50+ high-res scans may take a few seconds to embed.',
    commonMistakes: [
      'Using US Letter when printing on A4 office paper (or vice versa), leaving awkward cutoffs.',
      'Uploading images out of sequence without checking the thumbnail order before clicking Create.',
    ],
    privacyNote: 'Images convert locally inside your browser without touching any server.',
    faqs: [
      {
        question: 'Can I mix PNG, JPG, and WebP files in the same PDF?',
        answer: 'Yes—each image normalizes cleanly before embedding via `pdf-lib`.',
      },
      {
        question: 'When should I choose "Match Each Image Size"?',
        answer: 'Pick it when viewing on screen (such as digital portfolios or comics) so zero margins surround your artwork.',
      },
    ],
    nextStep: 'Want to extract images *out* of an existing PDF instead? Open PDF Pages to PNG.',
  },
  'pdf-pages-to-png': {
    h1: 'PDF Pages to PNG',
    intro:
      'Embedding a PDF chart inside a slide deck or verifying layout typography across browsers often requires turning specific PDF pages into crisp PNG images without uploading private docs.',
    whatItDoes:
      'Renders selected PDF pages onto HTML5 Canvas locally using a same-origin PDF.js Web Worker (`pdfjs-dist`), supporting selectable 1×, 1.5×, 2×, and 3× resolution scales.',
    steps: [
      'Drop or choose an unencrypted PDF document.',
      'Select Render Scale (2× High Resolution is ideal for crisp text) and specify which pages to render (e.g. `1-4`).',
      'Click Render PNG Previews and download individual pages.',
    ],
    workedExample: {
      scenario: 'Render page 1 of a US Letter (612 × 792 pt) report at 2× scale.',
      inputs: 'Pages = "1", Scale = 2×',
      output: '1224 × 1584 px crisp transparent/white PNG preview & download',
      explanation: 'PDF points default to 72 DPI at 1× scale; 2× doubles pixels per dimension for sharp Retina/slide display.',
    },
    methodHeading: 'Same-Origin PDF.js Web Worker Rendering',
    methodDetail:
      'Uses `pdfjs-dist` with a local `/assets/pdf.worker.min.mjs` worker so page parsing happens off the UI thread and zero third-party CDNs ever inspect your document.',
    useCases: [
      'Converting PDF presentation slides or infographics into PNGs for blogs and social posts',
      'Saving crisp high-DPI diagrams from technical whitepapers',
      'Quickly inspecting PDF pages as flat images on mobile',
    ],
    limitsNote: 'Rendering dozens of pages simultaneously at 3× scale uses substantial browser Canvas memory—render batches (e.g., `1-10`, then `11-20`) for large books.',
    commonMistakes: [
      'Exporting at 1× scale when embedding text-heavy charts into high-DPI presentations (2× looks noticeably sharper).',
      'Rendering 100 pages all at once at 3× on mobile RAM.',
    ],
    privacyNote: 'Pages render entirely in local Canvas memory via our same-origin Web Worker.',
    faqs: [
      {
        question: 'Does this send my PDF to any external PDF.js CDN?',
        answer: 'No. Both `pdfjs-dist` and its worker script are hosted locally alongside the tool and execute entirely on your device.',
      },
      {
        question: 'Can I render just pages 3 and 7?',
        answer: 'Yes—enter `3, 7` in Pages to Render.',
      },
    ],
    nextStep: 'Need to convert the resulting PNGs back into a PDF later? Use Images to PDF.',
  },
  'add-page-numbers-pdf': {
    h1: 'Add Page Numbers to PDF',
    intro:
      'Merging reports or appendices from separate exports leaves pages unnumbered or inconsistently numbered—making printed legal briefs, manuals, and theses hard to navigate.',
    whatItDoes:
      'Draws crisp Helvetica page numbers locally across your PDF in six selectable header/footer positions, with format options (`1`, `Page 1`, `Page 1 of N`), font size, and custom starting page (e.g., skip cover page 1).',
    steps: [
      'Load an unencrypted PDF file.',
      'Choose Position (e.g., Bottom Center or Bottom Right), Format (`Page 1 of N`), Start On Page, and Font Size.',
      'Click Add Page Numbers & Download.',
    ],
    workedExample: {
      scenario: 'Number a 12-page proposal while skipping the cover page.',
      inputs: 'Position = Bottom Center, Format = Page 1 of N, Start On Page = 2, Font Size = 11 pt',
      output: 'Page 1 stays clean; pages 2–12 display "Page 2 of 12" through "Page 12 of 12".',
      explanation: 'Measures string width with `font.widthOfTextAtSize` to center labels cleanly at a 24 pt margin.',
    },
    methodHeading: 'PDF Coordinate System & Margin Placement',
    methodDetail:
      'PDF coordinates originate at bottom-left `(0, 0)` measured in points (`1 pt = 1/72 inch`). Text width is computed dynamically per page so landscape and portrait pages center accurately.',
    useCases: [
      'Paginating merged court filings, theses, and client deliverables',
      'Skipping cover or title sheets when numbering multi-section reports',
      'Adding bottom-right "Page X of Y" audit trails before printing',
    ],
    limitsNote: 'Draws visible Helvetica text over existing PDF content at a 24 pt margin; ensure source documents don’t place critical content inside that outer 24 pt edge.',
    commonMistakes: [
      'Numbering a cover page when you meant to start on page 2.',
      'Using a huge font size that overlaps dense footer disclaimers.',
    ],
    privacyNote: 'Stamping runs locally in your browser via `pdf-lib`.',
    faqs: [
      {
        question: 'Can I skip numbering the first cover page?',
        answer: 'Yes—set "Start On Page" to `2` and page 1 remains unmarked.',
      },
      {
        question: 'Does this work when a PDF mixes portrait and landscape pages?',
        answer: 'Yes. Each page’s own `width` and `height` are read independently before centering or aligning numbers.',
      },
    ],
    nextStep: 'Want to stamp "DRAFT" or "CONFIDENTIAL" across pages too? Use Add Watermark to PDF.',
  },
  'add-watermark-pdf': {
    h1: 'Add Watermark to PDF',
    intro:
      'Sending draft proposals, sample templates, or internal financial statements externally benefits from a clear visual watermark so recipients immediately recognize document status.',
    whatItDoes:
      'Stamps customizable text (such as `DRAFT`, `CONFIDENTIAL`, or `SAMPLE`) diagonally or horizontally across every PDF page locally with controls for opacity, angle, font size, and color.',
    steps: [
      'Load your unencrypted PDF document.',
      'Enter Watermark Text and adjust Opacity (0.15–0.35 keeps body text readable), Angle (45° diagonal default), Font Size, and Color.',
      'Click Apply Watermark & Download.',
    ],
    workedExample: {
      scenario: 'Stamp a red diagonal DRAFT watermark across a 5-page contract.',
      inputs: 'Text = "DRAFT", Opacity = 0.25, Angle = 45°, Font Size = 44, Color = #dc2626',
      output: 'Watermarked PDF with semi-transparent diagonal stamps across all 5 pages.',
      explanation: 'Low opacity keeps underlying contract text legible while making draft status unmistakable.',
    },
    methodHeading: 'Visual Overlay vs. Cryptographic Security',
    methodDetail:
      'Draws semi-transparent vector text using `pdf-lib` HelveticaBold and alpha opacity. **Important limitation:** a visual watermark is a status indicator, not cryptographic DRM—recipients with PDF editors can still extract text or alter unprotected PDFs.',
    useCases: [
      'Marking draft contracts, review proofs, and unreleased pitch decks',
      'Labeling sample invoices or educational handouts clearly',
      'Adding subtle internal distribution stamps before printing',
    ],
    limitsNote: 'Visual text stamps do not encrypt or lock a PDF against copying or editing.',
    commonMistakes: [
      'Setting opacity too high (e.g., 0.85), making dark underlying body text unreadable.',
      'Assuming a visual "CONFIDENTIAL" stamp prevents copying text.',
    ],
    privacyNote: 'PDF watermarking executes locally in your browser without uploads.',
    faqs: [
      {
        question: 'What opacity setting keeps text easy to read underneath?',
        answer: 'Values between `0.15` and `0.30` usually remain clearly visible without obscuring underlying paragraphs.',
      },
      {
        question: 'Can I make the watermark horizontal instead of diagonal?',
        answer: 'Yes—set Angle to `0` degrees for horizontal centered text.',
      },
    ],
    nextStep: 'Want to check hidden Author/Creator metadata inside your PDF before sharing? Open View PDF Metadata.',
  },
  'reorder-pdf-pages': {
    h1: 'Reorder PDF Pages',
    intro:
      'Multi-page scanner feeders love scrambling pages backwards or dropping blank backsides into your PDF—and guessing page numbers blindly without visual thumbnails leads to mistakes.',
    whatItDoes:
      'Renders real page thumbnails locally via `pdfjs-dist` so you can move pages left/right, reverse the entire sequence in one click, delete unwanted blank pages, and rebuild a clean PDF via `pdf-lib`.',
    steps: [
      'Drop or choose an unencrypted PDF file and wait briefly while thumbnails render locally.',
      'Use `←` / `→` to move pages, `×` to remove blank/unwanted pages, or click Reverse Page Order.',
      'Click Save Reordered PDF.',
    ],
    workedExample: {
      scenario: 'Fix a 4-page PDF scanned backwards with a blank page 2.',
      inputs: 'Original order [1, 2, 3, 4] → delete page 2 → Reverse Page Order',
      output: 'Clean 3-page PDF in sequence [4, 3, 1].',
      explanation: 'Thumbnails confirm visually which pages stay and in what exact position before `pdf-lib` copies them.',
    },
    methodHeading: 'Visual Thumbnail Preview + Non-Destructive Copy',
    methodDetail:
      'Renders thumbnail previews up to the first 30 pages at 0.35× scale via our local PDF.js worker while keeping full vector fidelity in the final `pdf-lib` rebuilt document.',
    useCases: [
      'Deleting stray blank scanner pages from PDF contracts',
      'Flipping reverse-ordered scanner stacks with one click',
      'Re-sequencing presentation slides exported to PDF',
    ],
    limitsNote: 'At least 1 page must remain in the document. Thumbnails render for the first 30 pages to prevent excessive RAM usage on huge books.',
    commonMistakes: [
      'Deleting pages and overwriting your only local copy manually—save downloads as `-reordered.pdf` safely.',
      'Reversing pages blindly without checking page 1/2 visually.',
    ],
    privacyNote: 'Thumbnails and PDF rebuilding occur completely inside your browser.',
    faqs: [
      {
        question: 'Does previewing thumbnails at low resolution blur my final PDF?',
        answer: 'No. Thumbnails are only visual previews; the saved PDF copies full-quality original pages via `pdf-lib`.',
      },
      {
        question: 'Can I undo my edits before saving?',
        answer: 'Yes—click Reset Original Order anytime before saving.',
      },
    ],
    nextStep: 'Want to combine pages from *multiple* separate PDFs? Use Merge PDF.',
  },
  'view-pdf-metadata': {
    h1: 'View PDF Metadata',
    intro:
      'PDF files often silently embed author usernames, software producer versions, creation timestamps, and internal titles inside document properties—details you may want to verify before sending externally.',
    whatItDoes:
      'Inspects an unencrypted PDF’s Info dictionary locally via `pdf-lib` to reveal Title, Author, Subject, Keywords, Creator Application, PDF Producer, Creation/Modification dates, page count, and Page 1 dimensions.',
    steps: [
      'Drop or choose any local PDF file.',
      'Review the extracted document property table and page dimensions immediately.',
    ],
    workedExample: {
      scenario: 'Audit a contract export before sharing with an external client.',
      inputs: 'proposal-final.pdf',
      output: 'Shows Author, Creator (e.g., LibreOffice / Chrome), CreationDate, and Page 1 size (595 × 842 pt / A4).',
      explanation: 'Reads standard PDF Document Information Dictionary fields locally without transmitting document bytes.',
    },
    methodHeading: 'PDF Info Dictionary vs. XMP Streams',
    methodDetail:
      'Reads standard `pdf-lib` Info dictionary properties (`Title`, `Author`, `Subject`, `Keywords`, `Creator`, `Producer`, `CreationDate`, `ModDate`) and page MediaBox point dimensions (`1 inch = 72 pt`). Custom embedded XMP XML packets beyond the Info dictionary are not parsed separately.',
    useCases: [
      'Verifying document dimensions (A4 vs. US Letter) before printing',
      'Auditing whether employee usernames or software versions appear in Author/Creator fields',
      'Checking original creation timestamps on archived PDFs',
    ],
    limitsNote: 'Cannot inspect encrypted/password-locked PDFs without unlocking. Inspects the standard Info dictionary rather than custom third-party XMP schemas.',
    commonMistakes: [
      'Assuming a PDF is blank of personal info just because the visible page text looks clean.',
      'Uploading confidential legal or HR PDFs to online metadata websites.',
    ],
    privacyNote: '100% browser-local PDF inspection with zero uploads.',
    faqs: [
      {
        question: 'Why do some fields display "(not set)"?',
        answer: 'Many modern browser "Print to PDF" or privacy-conscious exporters omit optional Author, Subject, or Keywords fields.',
      },
      {
        question: 'How do I convert page points into inches or millimeters?',
        answer: 'Divide points by 72 for inches, or multiply inches by 25.4 for millimeters—this viewer computes inches for Page 1 automatically.',
      },
    ],
    nextStep: 'Want to check metadata inside JPEG photos as well? Try our Image Metadata Viewer.',
  },
};
