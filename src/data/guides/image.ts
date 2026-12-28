import type { ToolGuide } from './types';

export const IMAGE_GUIDES: Record<string, ToolGuide> = {
  'image-compressor': {
    h1: 'Image Compressor',
    intro:
      'Web forms, email portals, and Core Web Vitals audits routinely reject multi-megabyte photos—yet uploading sensitive ID scans or unreleased graphics to third-party servers creates unnecessary privacy risk.',
    whatItDoes:
      'Re-encodes JPG, WebP, and PNG images directly on an HTML5 Canvas inside your browser, letting you adjust quality (10%–100%), compare exact original vs. output byte counts, and download immediately.',
    steps: [
      'Drop or select an image file (JPG, PNG, WebP, GIF, BMP, or SVG up to 50 MB).',
      'Pick Output Format (WebP offers top compression with transparency; JPEG is compact for photos) and tune the Quality slider.',
      'Inspect the visual preview and byte savings, then download the compressed file.',
    ],
    workedExample: {
      scenario: 'Shrink a 2.4 MB digital photo for fast web loading.',
      inputs: 'Output: WebP, Quality: 82%',
      output: 'Typical reduction to ~180–350 KB with crisp visual detail intact',
      explanation: 'Modern WebP lossy encoding discards imperceptible high-frequency color noise while keeping edges sharp.',
    },
    methodHeading: 'Lossy vs. Lossless Canvas Re-Encoding',
    methodDetail:
      'Browser `canvas.toBlob(mime, quality)` controls quantization for JPEG and WebP. PNG is strictly lossless, so re-encoding an already compressed JPEG or WebP as PNG will increase file size rather than shrink it.',
    useCases: [
      'Meeting strict 100 KB–500 KB passport, visa, or job-portal upload caps',
      'Shrinking hero and blog images to improve Largest Contentful Paint (LCP)',
      'Compressing UI screenshots before attaching them to bug reports',
    ],
    limitsNote: 'Canvas re-encoding strips embedded EXIF camera metadata and uses standard sRGB color space. Resizing oversized 4000 px photos first yields even larger savings.',
    commonMistakes: [
      'Selecting PNG to shrink a noisy camera photo (PNG works best for flat UI art, not photos).',
      'Trying to crush a 5000×4000 px photo with quality alone instead of resizing dimensions down first.',
    ],
    privacyNote: 'Images stay strictly in your device memory—zero files touch our servers.',
    faqs: [
      {
        question: 'Why did converting a JPG to PNG make the file bigger?',
        answer: 'PNG uses lossless compression, which preserves every pixel without lossy quantization and cannot compress continuous photographic gradients as tightly as JPEG or WebP.',
      },
      {
        question: 'Does WebP keep transparent backgrounds?',
        answer: 'Yes—both WebP and PNG preserve alpha transparency, while JPEG flattens transparent pixels onto your chosen background color.',
      },
    ],
    nextStep: 'If your photo dimensions are huge (e.g., 4000 px wide), resize it first with the Image Resizer.',
  },
  'image-resizer': {
    h1: 'Image Resizer',
    intro:
      'Serving a 4000×3000 camera image inside a 400 px blog card wastes bandwidth and degrades page speed—yet stretching width and height independently distorts faces and logos.',
    whatItDoes:
      'Resizes images to exact pixel dimensions (up to 10,000 × 10,000 px) or 50% scale in your browser with automatic aspect-ratio locking, high-smoothing Canvas resampling, and PNG/JPEG/WebP export.',
    steps: [
      'Load your image file via drag-and-drop or the file chooser.',
      'Keep "Lock aspect ratio" checked and type either Width or Height—the paired dimension updates proportionally.',
      'Pick Output Format and click Resize Image, then download.',
    ],
    workedExample: {
      scenario: 'Scale a 1920×1080 hero banner down for a 960 px content column.',
      inputs: 'Width = 960, Lock Aspect Ratio = ON, Output = WebP',
      output: '960 × 540 px crisp WebP ready for web embed',
      explanation: 'Maintaining the exact 16:9 ratio prevents stretching while quartering total pixel count.',
    },
    methodHeading: 'High-Quality Canvas Downscaling',
    methodDetail:
      'Draws the source bitmap onto a target HTML5 Canvas with `imageSmoothingEnabled = true` and `imageSmoothingQuality = "high"`.',
    useCases: [
      'Matching exact social card dimensions (e.g., 1200×630 Open Graph previews)',
      'Preparing consistent square product thumbnails for e-commerce stores',
      'Halving oversized Retina screenshots before sharing in Slack or Jira',
    ],
    limitsNote: 'Upscaling a tiny 200 px photo up to 2000 px creates softness because new pixel detail cannot be invented from thin air.',
    commonMistakes: [
      'Unchecking aspect-ratio lock and accidentally squashing people or brand marks.',
      'Uploading full-resolution phone camera dimensions when only 800 px width is needed.',
    ],
    privacyNote: 'Resizing runs completely locally in browser memory.',
    faqs: [
      {
        question: 'Will resizing reduce file size automatically?',
        answer: 'Yes. Reducing width and height by 50% cuts total pixel count by 75%, substantially lowering file size.',
      },
      {
        question: 'Can I convert format while resizing?',
        answer: 'Yes—choose PNG, JPEG, or WebP in the Output Format menu before clicking Resize Image.',
      },
    ],
    nextStep: 'Need to trim unwanted edges instead of scaling the entire frame? Open the Image Cropper.',
  },
  'image-cropper': {
    h1: 'Image Cropper',
    intro:
      'Preparing a square avatar, a 16:9 video thumbnail, or a 9:16 mobile preview from a larger photo requires exact aspect framing without throwing away PNG transparency.',
    whatItDoes:
      'Provides interactive aspect-ratio presets (Free, 1:1, 16:9, 4:3, 9:16) paired with live visual crop previews and exact X/Y/Width/Height pixel controls, exporting cleanly to PNG, WebP, or JPEG.',
    steps: [
      'Upload an image file to display its full dimensions and visual crop overlay.',
      'Select an Aspect Preset (like 1:1 Square or 16:9) or refine X, Y, Width, and Height in pixels.',
      'Choose PNG/WebP (to preserve alpha transparency) or JPEG, then click Crop & Download.',
    ],
    workedExample: {
      scenario: 'Crop a centered 1:1 square from a 1200×800 photo.',
      inputs: 'Aspect Preset: 1:1 Square → auto-computes X=200, Y=0, Width=800, Height=800',
      output: '800 × 800 px square export',
      explanation: 'Maximizes the square height (800 px) and centers horizontally at X=200.',
    },
    methodHeading: 'Exact Sub-Rectangle Canvas Extraction',
    methodDetail:
      'Uses Canvas `drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)` so cropped pixels retain 1:1 native sharpness without unintended resampling blur.',
    useCases: [
      'Framing 1:1 profile avatars and team headshots',
      'Trimming 16:9 presentation slides or YouTube thumbnail artwork',
      'Cutting excess margin around transparent PNG UI icons',
    ],
    limitsNote: 'Crop X + Width and Y + Height must stay within the source image’s natural pixel bounds.',
    commonMistakes: [
      'Saving a cropped transparent logo as JPEG (which flattens transparency onto white) instead of PNG or WebP.',
      'Cropping out too small a rectangle and then scaling it up later, creating pixelation.',
    ],
    privacyNote: 'All cropping runs locally on your device.',
    faqs: [
      {
        question: 'Does cropping preserve transparent PNG backgrounds?',
        answer: 'Yes—select PNG or WebP output and transparent regions remain intact.',
      },
      {
        question: 'How do I shift a preset crop box left or down?',
        answer: 'After picking a preset like 1:1 or 16:9, adjust the X (horizontal) or Y (vertical) pixel offset and watch the preview box update.',
      },
    ],
    nextStep: 'Want to shrink the cropped image’s file size further? Pass it through the Image Compressor.',
  },
  'jpg-to-png-converter': {
    h1: 'JPG to PNG Converter',
    intro:
      'Print labs, university application portals, UI graphic workflows, and overlay templates frequently demand `.png` files even when your camera or scanner output is a `.jpg`—and re-saving JPEGs repeatedly causes visible compression blotches.',
    whatItDoes:
      'Decodes JPG and JPEG photos locally via HTML5 Canvas (`image/png`), outputting true lossless PNG buffers with side-by-side preview, exact byte comparison, and batch-safe single downloads.',
    steps: [
      'Drop or choose a `.jpg` or `.jpeg` file from your computer or phone (processed offline).',
      'Inspect rendered resolution, pixel preview, and output PNG byte weight.',
      'Click Download `.png` immediately with preserved dimensions.',
    ],
    workedExample: {
      scenario: 'Convert a 120 KB JPEG product photo into lossless PNG prior to cropping or graphic edits.',
      inputs: 'product-photo.jpg (120 KB, 1200×800)',
      output: 'product-photo.png (lossless 24-bit RGBA bitmap preserving crisp post-decode pixels)',
      explanation: 'Converts decoded RGB image frames into lossless PNG compression so subsequent edits suffer zero extra JPEG quantization.',
    },
    methodHeading: 'Lossy-to-Lossless Decoding Explained Honestly',
    methodDetail:
      'JPEG uses lossy 8×8 DCT compression that permanently discards high-frequency visual detail at capture time. Converting `.jpg` to `.png` halts *future* generational degradation when editing text/graphics over the image, though it cannot restore detail already blurred by original JPEG compression—and lossless PNG output is naturally larger than the compressed `.jpg`.',
    useCases: [
      'Meeting government, academic, or marketplace form rules that accept only `.png` images',
      'Converting a source photo into lossless `.png` before running cropping or annotation layers',
      'Unifying asset file extensions cleanly across design projects offline',
    ],
    limitsNote: 'Source `.jpg` files contain no alpha transparency channel, so converted PNGs stay opaque unless transparent regions are painted later in an editor. Browser Canvas also normalizes CMYK JPEGs to standard sRGB color.',
    commonMistakes: [
      'Expecting JPG-to-PNG conversion to shrink file size (lossless PNG is typically 3–6× larger than `.jpg`).',
      'Converting an entire photo gallery to PNG for websites instead of WebP or optimized JPEG (which hurts LCP speed).',
    ],
    privacyNote: 'Your photos decode and convert locally in browser RAM without touching external servers.',
    faqs: [
      {
        question: 'Does converting JPG to PNG sharpen blurry photos or improve quality?',
        answer: 'No. It locks current decoded pixels losslessly and avoids additional JPEG loss during future edits, but cannot reconstruct discarded detail.',
      },
      {
        question: 'Why did my file size increase after converting from JPG to PNG?',
        answer: 'PNG uses lossless Deflate compression, which needs more bytes for natural camera noise and skin gradients than lossy JPEG.',
      },
      {
        question: 'Can I make the background transparent during conversion?',
        answer: 'Plain format conversion retains opaque pixels; removing a solid background cleanly requires a dedicated masking/cutout editor.',
      },
    ],
    nextStep: 'Need the reverse—compressing bulky PNG screenshots into small JPG or WebP files? Try PNG to JPG Converter or WebP Converter.',
  },
  'png-to-jpg-converter': {
    h1: 'PNG to JPG Converter',
    intro:
      'Screenshots and exported graphics saved as PNG often weigh several megabytes—and naive PNG-to-JPG converters flatten transparent backgrounds onto solid black.',
    whatItDoes:
      'Converts PNG images into compact JPEG files locally with a customizable Quality slider and a Transparency Fill Color picker (defaulting to crisp white `#ffffff`).',
    steps: [
      'Upload a PNG file via drag-and-drop or file picker.',
      'Choose a Transparency Fill Color (white by default, or match your website backdrop) and set JPEG Quality.',
      'Compare original vs. JPEG byte sizes and click Download `.jpg`.',
    ],
    workedExample: {
      scenario: 'Convert a 1.8 MB transparent PNG product cutout onto white for a catalog.',
      inputs: 'Fill Color = #ffffff, Quality = 82%',
      output: 'Compact white-background `.jpg` (often 70–85% smaller)',
      explanation: 'Pre-filling the canvas with `#ffffff` before `drawImage()` prevents transparent areas from defaulting to black.',
    },
    methodHeading: 'Alpha Channel Flattening Explained',
    methodDetail:
      'The JPEG standard (ISO/IEC 10918) does not support an alpha transparency channel. Before encoding, this tool composites the PNG over your chosen solid background color.',
    useCases: [
      'Shrinking oversized desktop PNG screenshots for email or support tickets',
      'Meeting portals that require `.jpg` files with white backgrounds',
      'Reducing photo-heavy PNG banners to fast-loading JPEGs',
    ],
    limitsNote: 'Output is opaque JPEG—if you need both small file sizes AND transparent backgrounds, use WebP instead.',
    commonMistakes: [
      'Converting crisp UI diagrams or logos with thin text at low JPEG quality, causing fuzzy halo artifacts around text.',
      'Forgetting JPEG drops all transparency permanently.',
    ],
    privacyNote: 'Images are never sent off your computer or phone.',
    faqs: [
      {
        question: 'Why do transparent PNGs turn black in some converters?',
        answer: 'Uninitialized RGBA canvas pixels default to transparent black `(0,0,0,0)`; stripping alpha without compositing leaves black RGB values behind.',
      },
      {
        question: 'What quality setting works best for everyday photos?',
        answer: '78%–85% generally hits the best balance between crisp detail and compact file size.',
      },
    ],
    nextStep: 'Want transparency AND tiny file size? Convert your PNG using our WebP Converter.',
  },
  'webp-converter': {
    h1: 'WebP Converter',
    intro:
      'WebP cuts image payloads sharply for faster websites while keeping alpha transparency—yet older desktop apps and submission portals often reject `.webp` files downloaded from the web.',
    whatItDoes:
      'Works bidirectionally in your browser: convert PNG/JPG/GIF/BMP images into lightweight WebP, or convert WebP images back into universal PNG or JPEG files.',
    steps: [
      'Drop or choose a source image (either a WebP to unpack or a JPG/PNG to optimize).',
      'Select Output Format (`WebP`, `PNG`, or `JPEG`) and adjust Quality.',
      'Preview the rendered image and byte change, then download.',
    ],
    workedExample: {
      scenario: 'Convert a 650 KB transparent PNG UI asset to WebP.',
      inputs: 'Output: WebP, Quality: 82%',
      output: 'Typically ~90–160 KB `.webp` with intact transparent background',
      explanation: 'WebP supports alpha channels alongside efficient lossy compression, saving dramatic bandwidth on web pages.',
    },
    methodHeading: 'Bidirectional Browser WebP Codec',
    methodDetail:
      'Uses native browser image decoding and HTML5 Canvas `toBlob("image/webp", quality)` encoding—zero server upload and full sRGB/alpha support in all modern Chromium, Safari, and Firefox browsers.',
    useCases: [
      'Converting blog graphics and hero banners to WebP for better LCP scores',
      'Opening saved `.webp` web images and exporting `.png` or `.jpg` for legacy office suites',
      'Maintaining transparent stickers and logos at a fraction of PNG weight',
    ],
    limitsNote: 'Animated multi-frame WebP files flatten to their first frame when exported via static HTML5 Canvas.',
    commonMistakes: [
      'Uploading multi-megabyte PNG screenshots to websites without converting to WebP first.',
      'Converting a lossy WebP to PNG expecting smaller size (choose JPEG if you just want universal compatibility and small bytes).',
    ],
    privacyNote: 'All encoding and decoding runs locally inside your browser.',
    faqs: [
      {
        question: 'Are WebP images supported across modern browsers?',
        answer: 'Yes—Chrome, Safari, Edge, and Firefox all natively decode WebP images.',
      },
      {
        question: 'Does converting WebP to PNG preserve transparency?',
        answer: 'Yes. Choosing PNG keeps alpha transparency intact; choosing JPEG composites transparency onto your chosen fill color.',
      },
    ],
    nextStep: 'Want to sample exact brand colors from your image? Try the Image Color Picker.',
  },
  'image-color-picker': {
    h1: 'Image Color Picker',
    intro:
      'Matching an exact accent blue from a client screenshot or extracting brand colors from a logo graphic shouldn’t require opening heavy desktop photo suites.',
    whatItDoes:
      'Loads any image onto a local HTML5 Canvas so every click or tap samples the exact RGBA pixel and displays copyable HEX, RGB, and HSL values alongside a clickable recent-swatches history.',
    steps: [
      'Drop or select an image file.',
      'Click or tap anywhere on the displayed image.',
      'Inspect the color swatch and copy HEX, RGB, or HSL—or click earlier swatches in the history strip.',
    ],
    workedExample: {
      scenario: 'Sample a bright accent pixel from a DigiToolBay banner.',
      inputs: 'Click pixel at (120, 48)',
      output: 'HEX: #0284c7 | RGB: rgb(2, 132, 199) | HSL: hsl(199, 98%, 39%)',
      explanation: 'Reads exact 8-bit sRGB channels directly from `ctx.getImageData(x, y, 1, 1)`.',
    },
    methodHeading: 'Canvas Pixel Sampling & Color Space Conversion',
    methodDetail:
      'Maps visual CSS click coordinates proportionally onto the image’s natural pixel width and height, reads raw `[R, G, B, A]` bytes via `getImageData`, and transforms to HEX and HSL mathematically.',
    useCases: [
      'Matching brand hex colors from logos and design mockups',
      'Testing foreground/background pairs extracted from screenshots for WCAG accessibility',
      'Building CSS theme variables from photography',
    ],
    limitsNote: 'JPEG compression slightly shifts individual pixels near sharp edges; sample solid interior regions for cleanest brand HEX values.',
    commonMistakes: [
      'Picking an anti-aliased edge pixel instead of the center of a letter or shape.',
      'Skipping contrast verification after picking light pastel brand colors for body text.',
    ],
    privacyNote: 'Images stay strictly in your browser; pixel reads never upload anything.',
    faqs: [
      {
        question: 'Does this work on touchscreens / mobile phones?',
        answer: 'Yes—tapping anywhere on the image samples that exact coordinate cleanly.',
      },
      {
        question: 'Can I save multiple colors from one image?',
        answer: 'Yes—each tap appends a swatch chip underneath so you can revisit and copy up to 16 recent picks.',
      },
    ],
    nextStep: 'Verify whether your sampled foreground and background colors pass WCAG AA/AAA readability in our Color Contrast Checker.',
  },
  'favicon-generator': {
    h1: 'Favicon Generator',
    intro:
      'Shipping a single 32×32 PNG isn’t enough for modern browsers—desktop tabs want a multi-size `.ico` or SVG, iPhones look for a 180×180 `apple-touch-icon.png`, and PWAs expect 192×192 and 512×512 icons.',
    whatItDoes:
      'Generates 16×16, 32×32, 180×180, 192×192, and 512×512 PNG icons plus a real multi-resolution `favicon.ico` binary file (16+32 px) and copyable `<head>` HTML tags right inside your browser.',
    steps: [
      'Upload your square or rectangular logo/mark.',
      'Keep "Add square background padding" checked if your logo is rectangular or needs breathing room around edges.',
      'Download `favicon.ico`, individual PNG sizes, and copy the HTML `<link>` snippet.',
    ],
    workedExample: {
      scenario: 'Generate a full favicon kit from a high-res 512×512 PNG emblem.',
      inputs: 'logo.png, Square padding = ON, Background = #ffffff',
      output: 'favicon.ico (16+32px) + 5 PNG assets + ready `<link>` HTML block',
      explanation: 'Constructs an official Windows ICONDIR header embedding uncompressed PNG frames for both 16×16 and 32×32 sizes.',
    },
    methodHeading: 'Multi-Size Binary ICO Container Construction',
    methodDetail:
      'Builds an authentic `.ico` file header (`ICONDIR` + `ICONDIRENTRY` table) in a `Uint8Array` `DataView` embedding 16×16 and 32×32 PNG payloads—supported natively by modern browsers and Windows.',
    useCases: [
      'Launching new static websites, Astro/Next.js apps, and SaaS dashboards',
      'Fixing blurry mobile home-screen shortcuts with proper 180×180 Apple Touch icons',
      'Creating a fallback `/favicon.ico` alongside crisp vector `favicon.svg` marks',
    ],
    limitsNote: 'For ultra-simple geometric marks, pairing these exports with a crisp SVG favicon provides infinite Retina sharpness.',
    commonMistakes: [
      'Stretching a wide horizontal wordmark into a 16×16 square without padding (making it unreadable).',
      'Thinking your new favicon didn’t update when your browser is just aggressively caching the old `/favicon.ico` (test in an Incognito window).',
    ],
    privacyNote: 'Brand assets and `.ico` assembly happen purely locally in your browser.',
    faqs: [
      {
        question: 'Why isn’t my newly uploaded favicon showing up right away?',
        answer: 'Browsers cache favicons aggressively. Try a hard refresh, clear site cache, or check in a private window.',
      },
      {
        question: 'What sizes do I actually need in `<head>`?',
        answer: 'For most sites, `/favicon.ico` (or `/favicon.svg`), `32×32` PNG, `180×180` Apple Touch icon, plus `192×192` & `512×512` for manifests cover virtually every platform.',
      },
    ],
    nextStep: 'Want to inline a tiny UI icon directly inside CSS? Try the Image to Base64 Converter.',
  },
  'image-to-base64-converter': {
    h1: 'Image to Base64 Converter',
    intro:
      'Embedding tiny icons directly in HTML emails or single-file CSS avoids extra HTTP requests—but doing the same for normal photos bloats stylesheets by ~33% and ruins browser caching.',
    whatItDoes:
      'Encodes local PNG, JPG, WebP, or SVG images into raw Base64, Data URIs, ready-to-paste `<img>` tags, or CSS `background-image: url(...)` rules while displaying exact encoded byte length.',
    steps: [
      'Drop or choose an image file (best under 50–100 KB; local safety cap 10 MB).',
      'Select your preferred output format: Data URI, Raw Base64, HTML `<img>`, or CSS `url(...)`.',
      'Copy the generated snippet.',
    ],
    workedExample: {
      scenario: 'Inline a small 1.2 KB SVG checkmark icon into CSS.',
      inputs: 'check.svg (1.2 KB), Format: CSS background-image',
      output: 'background-image: url("data:image/svg+xml;base64,..."); (~1.6 KB)',
      explanation: 'Base64 encodes 3 binary bytes into 4 ASCII characters, adding ~33% raw string overhead.',
    },
    methodHeading: 'Data URI Payload Tradeoffs',
    methodDetail:
      'Uses `FileReader.readAsDataURL()` locally. While eliminating one network round-trip for tiny (< 4 KB) UI glyphs, Base64 Data URIs cannot be cached independently across pages and block CSS parsing when large.',
    useCases: [
      'Embedding tiny brand logos into self-contained HTML email signatures',
      'Quickly inlining small SVG/PNG icons in single-file widgets or tests',
      'Inspecting valid MIME headers inside Data URIs',
    ],
    limitsNote: 'Avoid inlining hero photos or large screenshots as Base64 in production CSS—serve optimized external `.webp`/`.avif` files instead.',
    commonMistakes: [
      'Converting a 500 KB banner into a 670 KB CSS Base64 string and harming Largest Contentful Paint.',
      'Forgetting the `data:image/...;base64,` prefix when pasting into an `<img>` `src` attribute.',
    ],
    privacyNote: 'Images stay completely inside your browser via `FileReader`.',
    faqs: [
      {
        question: 'Why is the Base64 text larger than my original image file?',
        answer: 'Base64 maps every 3 binary bytes to 4 printable ASCII characters, increasing payload size by roughly 33%.',
      },
      {
        question: 'Should I Base64-encode website photos?',
        answer: 'No. Standard linked images benefit from parallel HTTP/2+ downloads, lazy loading, and separate browser caching.',
      },
    ],
    nextStep: 'Need to shrink an image before encoding or hosting it? Open the Image Compressor.',
  },
  'image-metadata-viewer': {
    h1: 'Image Metadata Viewer',
    intro:
      'Before posting a smartphone photo publicly—or when verifying image resolution before print—knowing exactly what camera, timestamp, or GPS metadata sits inside the file header protects your privacy.',
    whatItDoes:
      'Displays file size, MIME type, last modified date, exact pixel dimensions, megapixels, and locally parsed JPEG APP1 EXIF tags (Make, Model, Orientation, Date Taken, Exposure, ISO, Focal Length, and GPS IFD presence).',
    steps: [
      'Drop or choose an image file locally.',
      'Inspect the top summary cards for dimensions, size, and MIME type.',
      'Scroll to JPEG EXIF Inspection to review parsed EXIF headers (or see why non-JPEG files have no JPEG EXIF block).',
    ],
    workedExample: {
      scenario: 'Audit a camera JPEG before publishing to a blog.',
      inputs: 'sample-photo.jpg (3.2 MB)',
      output: 'Displays 4032 × 3024 px, 12.19 MP, Camera Make/Model, Date Taken, ISO, and whether GPS IFD tags exist.',
      explanation: 'Directly parses TIFF/IFD0 and ExifIFD binary tags inside JPEG APP1 segments via `DataView` without uploading the photo.',
    },
    methodHeading: 'Supported Formats & Honest EXIF Scope',
    methodDetail:
      'All browser-decodable image formats (`JPG`, `PNG`, `WebP`, `GIF`, `BMP`, `SVG`) show pixel dimensions, MIME type, and file size. Embedded EXIF parsing inspects standard JPEG `0xFFE1` APP1 headers; PNG `eXIf` chunks, WebP RIFF EXIF chunks, and proprietary RAW/HEIC camera metadata are not parsed and are clearly noted.',
    useCases: [
      'Checking whether a JPEG photo still contains camera or GPS location tags before sharing',
      'Verifying exact pixel width/height and aspect ratio of local files',
      'Confirming that re-compressed exports actually stripped EXIF metadata',
    ],
    limitsNote: 'Does not modify files directly—if you want to strip JPEG EXIF metadata privately, run the photo through our Image Compressor or Resizer, which writes a fresh Canvas image without EXIF.',
    commonMistakes: [
      'Assuming PNG screenshots or social-media-downloaded JPEGs still contain camera EXIF data (social platforms normally strip EXIF).',
      'Uploading private personal photos to remote EXIF sites just to check dimensions.',
    ],
    privacyNote: '100% local `ArrayBuffer` + `DataView` parsing—your photos never leave your device.',
    faqs: [
      {
        question: 'How do I remove EXIF metadata from a JPEG photo?',
        answer: 'Pass the photo through our Image Compressor or JPG/WebP Converter—re-encoding via HTML5 Canvas outputs fresh pixel data without any EXIF headers.',
      },
      {
        question: 'Why does a PNG show "EXIF APP1 parsing applies to JPEG files"?',
        answer: 'Because our local binary parser targets standard JPEG APP1 segments rather than PNG/WebP/HEIC containers, while still reading basic image dimensions and file attributes.',
      },
    ],
    nextStep: 'Want to strip EXIF metadata and reduce file size at the same time? Open the Image Compressor.',
  },
};
