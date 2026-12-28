import type { ToolGuide } from './types';

export const CONVERTER_GUIDES: Record<string, ToolGuide> = {
  'unit-converter': {
    h1: 'Unit Converter',
    intro:
      'Mixing US Customary gallons (3.785 L) with UK Imperial gallons (4.546 L)—or conflating decimal gigabytes (10⁹ bytes) with binary gibibytes (2³⁰ bytes)—causes subtle engineering and recipe headaches.',
    whatItDoes:
      'Converts cleanly across six major unit families—Length, Weight/Mass, Volume (explicitly separating US and UK Imperial fluid units), Area, Speed, and Digital Storage (both SI decimal and IEC binary)—with one-click unit swapping.',
    steps: [
      'Select a Measurement Category (Length, Weight, Volume, Area, Speed, or Digital Storage).',
      'Enter Value and select From Unit and To Unit.',
      'Click Swap Units to reverse conversion instantly or Copy Output.',
    ],
    workedExample: {
      scenario: 'Compare 10 US Gallons vs. 10 UK Imperial Gallons in Liters.',
      inputs: 'Category: Volume | Value = 10 | From: US Gallons → Liters',
      output: '10 US gal = 37.854118 L (vs. 10 UK Imperial gal = 45.4609 L)',
      explanation: 'An Imperial gallon is roughly 20.1% larger than a US liquid gallon.',
    },
    methodHeading: 'Exact SI & IEC Conversion Constants',
    methodDetail:
      'Converts every unit to a canonical SI base (meter, kilogram, liter, square meter, m/s, or byte) using exact international definitions (`1 inch = 0.0254 m`, `1 lb = 0.45359237 kg`, `1 KiB = 1024 B`, `1 KB = 1000 B`).',
    useCases: [
      'Converting shipping weights and package dimensions between US, UK, EU, and Indian markets',
      'Checking hard-drive decimal GB vs. OS-reported binary GiB capacities',
      'Converting fuel consumption, wind speeds, and property areas (acres vs. hectares)',
    ],
    limitsNote: 'Converts within compatible physical quantities (cannot convert volume like cups directly into mass like grams without ingredient density).',
    commonMistakes: [
      'Using US fluid ounces (29.57 mL) for a UK Imperial recipe expecting 28.41 mL.',
      'Assuming 1 GB (1,000,000,000 B) equals 1 GiB (1,073,741,824 B) when sizing cloud storage.',
    ],
    privacyNote: 'All unit conversions execute locally in your browser.',
    faqs: [
      {
        question: 'Why does my 1 TB drive show ~931 GB in Windows?',
        answer: 'Drive makers report decimal TB (10¹² bytes = 1,000,000,000,000 B), whereas Windows displays binary GiB (2³⁰) labeled as GB: 10¹² / 2³⁰ ≈ 931.32 GiB.',
      },
      {
        question: 'Can I convert UK stone into kilograms?',
        answer: 'Yes—select Weight & Mass and pick UK Stone (1 st = 6.35029318 kg).',
      },
    ],
    nextStep: 'Converting Celsius, Fahrenheit, or Kelvin? Open our dedicated Temperature Converter.',
  },
  'temperature-converter': {
    h1: 'Temperature Converter',
    intro:
      'Checking international weather forecasts, setting European vs. US baking ovens, or converting Kelvin lab specs is far faster when every major temperature scale updates simultaneously.',
    whatItDoes:
      'Converts any temperature entered in Celsius (°C), Fahrenheit (°F), Kelvin (K), or Rankine (°R) into all four scales at once while enforcing absolute-zero thermodynamic limits.',
    steps: [
      'Type a numeric temperature value and choose its Input Scale (°C, °F, K, or °R).',
      'Inspect live outputs across all four scales simultaneously.',
    ],
    workedExample: {
      scenario: 'Convert normal human body temperature 37 °C.',
      inputs: 'Value = 37, Scale = Celsius (°C)',
      output: '37 °C = 98.6 °F = 310.15 K = 558.27 °R',
      explanation: '(37 × 9/5) + 32 = 66.6 + 32 = 98.6 °F; 37 + 273.15 = 310.15 K.',
    },
    methodHeading: 'Linear Affine Temperature Formulas',
    methodDetail:
      'Unlike ratios starting at zero, Celsius and Fahrenheit have offset zero points (`0 °C = 32 °F`), while Kelvin and Rankine anchor at absolute zero (`-273.15 °C = 0 K = -459.67 °F`).',
    formulaCode: '°F = (°C × 9/5) + 32\nK = °C + 273.15\n°R = K × 1.8',
    useCases: [
      'Translating Celsius recipes (e.g., 180 °C = 356 °F) for US ovens',
      'Checking European, Indian, or Australian weather forecasts in °F or °C',
      'Converting CPU thermals and physics data between °C and Kelvin',
    ],
    limitsNote: 'Values below physical absolute zero (`-273.15 °C` / `0 K` / `-459.67 °F`) are rejected with a clear validation notice.',
    commonMistakes: [
      'Multiplying °C by 1.8 without adding +32 (or forgetting −32 before dividing when going °F → °C).',
      'Entering negative Kelvin values (Kelvin is an absolute thermodynamic scale starting at 0 K).',
    ],
    privacyNote: 'Runs locally in browser memory.',
    faqs: [
      {
        question: 'At what temperature are Celsius and Fahrenheit exactly equal?',
        answer: 'At `-40`: `-40 °C` equals `-40 °F` (`233.15 K`).',
      },
      {
        question: 'When is Rankine (°R) used?',
        answer: 'Rankine is the Fahrenheit-sized absolute scale occasionally used in US thermodynamics and engineering.',
      },
    ],
    nextStep: 'Need other physical measurements like length or volume? Use the Unit Converter.',
  },
  'time-zone-converter': {
    h1: 'Time Zone Converter',
    intro:
      'Shorthand abbreviations like "EST" or "CST" confuse global teams—North America, Europe, and Australia shift clocks for Daylight Saving Time on different dates, and "CST" can mean US Central, China Standard, or Cuba Standard Time.',
    whatItDoes:
      'Converts any date and wall-clock time between official IANA time-zone identifiers (such as `America/New_York`, `Europe/London`, `Asia/Kolkata`, `Australia/Sydney`) using the browser’s `Intl.DateTimeFormat` engine so Daylight Saving offsets adjust automatically for the chosen date.',
    steps: [
      'Select your Date & Wall Time.',
      'Choose the source IANA Zone and target IANA Zone (or click Swap Zones).',
      'Read the target date/time, exact UTC offsets, hour difference, and UTC equivalent.',
    ],
    workedExample: {
      scenario: 'Convert 9:00 AM New York (`America/New_York`) to India (`Asia/Kolkata`).',
      inputs: '2026-11-26 09:00 America/New_York → Asia/Kolkata',
      output: '7:30 PM IST (UTC+05:30), +10.5 hours ahead of New York EST (UTC-05:00)',
      explanation: 'In late November New York is on Standard Time (UTC-5), whereas in July EDT (UTC-4) the gap shrinks to +9.5 hours—handled automatically by IANA zone rules.',
    },
    methodHeading: 'DST-Aware IANA Time Zone Database Resolution',
    methodDetail:
      'Resolves wall-clock timestamps iteratively against `Intl.DateTimeFormat` parts for your chosen date rather than hardcoding static offsets, accurately reflecting spring-forward/fall-back transitions in every region.',
    useCases: [
      'Scheduling cross-border client calls between US, UK, EU, India, and Australia',
      'Converting upcoming webinar times weeks ahead during March/October DST transitions',
      'Checking UTC equivalents alongside local office times',
    ],
    limitsNote: 'During the 1-hour autumn fallback overlap (when 1:30 AM happens twice locally), resolution picks a valid matching instant.',
    commonMistakes: [
      'Hardcoding "New York is always 9.5 hours behind India" year-round (it shifts between 9.5 and 10.5 hours depending on US DST!).',
      'Forgetting half-hour and 45-minute zones like `Asia/Kolkata` (`UTC+05:30`).',
    ],
    privacyNote: 'Evaluated locally via browser `Intl` APIs.',
    faqs: [
      {
        question: 'Why does India (`Asia/Kolkata`) not change for Daylight Saving Time?',
        answer: 'India observes `UTC+05:30` year-round, so the hour difference with US or European cities shifts by 1 hour whenever those regions enter or exit DST.',
      },
      {
        question: 'How do I compare 3–5 cities simultaneously to pick a meeting slot?',
        answer: 'Use our Meeting Time Overlap Finder to view a full 24-hour multi-city grid.',
      },
    ],
    nextStep: 'Coordinating a group meeting across 3+ cities? Open the Meeting Time Overlap Finder.',
  },
  'qr-code-generator': {
    h1: 'Static QR Code Generator',
    intro:
      'Most "free" online QR makers secretly wrap your destination inside dynamic redirect tracking URLs—then expire your printed flyers, restaurant menus, or packaging after 14 days unless you pay monthly subscriptions.',
    whatItDoes:
      'Encodes your literal URL, Wi-Fi login (`WPA`/`WEP`), email, phone, or plain text directly inside non-expiring static QR codes locally via the `qrcode` library, with adjustable error correction (`L`, `M`, `Q`, `H`), PNG pixel sizing, color controls, and clean PNG or vector SVG export.',
    steps: [
      'Choose QR Type (`Website URL`, `Wi-Fi Network`, `Email`, `Phone`, or `Plain Text`) and enter your payload.',
      'Select Error Correction Level (`M` 15% balanced for screens; `H` 30% recommended if placing on packaging or outdoors) and PNG pixel width.',
      'Click Download SVG (for vector print scaling) or Download PNG immediately.',
    ],
    workedExample: {
      scenario: 'Build a permanent static QR code for flyers or restaurant packaging.',
      inputs: 'Type = Website URL | Payload = "https://digitoolbay.com" | Error Correction = M | Foreground = #0f172a',
      output: 'Direct static SVG + crisp high-contrast PNG encoding the exact literal URL with a 2-module white quiet zone.',
      explanation: 'Zero intermediary shortlink servers sit between camera scanners and your URL, so printed codes never stop working.',
    },
    methodHeading: 'Static Direct QR Codes vs. Expiring Redirect Traps',
    methodDetail:
      'Reed-Solomon error correction (`L`=7%, `M`=15%, `Q`=25%, `H`=30%) restores readability even when printed badges get scuffed, while a white quiet-zone border (`margin >= 2`) keeps phone cameras from misreading surrounding graphics. Static encoding stores the target payload permanently inside the matrix itself rather than renting a redirect endpoint.',
    useCases: [
      'Printing permanent restaurant menus, retail packaging inserts, conference badges, and posters',
      'Sharing `WIFI:T:WPA;S:SSID;P:Pass;;` guest Wi-Fi QR cards safely without uploading Wi-Fi credentials',
      'Exporting crisp resolution-independent `.svg` QR vectors for Illustrator, Figma, and Canva layouts',
    ],
    limitsNote: 'Because static QR codes store payload text directly, extremely long URLs create dense dot grids—keep URLs short, maintain strong dark-on-light contrast, and scan-test printed proofs on multiple phones.',
    commonMistakes: [
      'Choosing low-contrast pastel foreground colors or dark backgrounds that older smartphone cameras fail to lock onto.',
      'Packing 400-character query links onto tiny 1.5 cm stickers without increasing print width.',
    ],
    privacyNote: 'QR modules render locally in browser Canvas/SVG—Wi-Fi passwords and private URLs never leave your device.',
    faqs: [
      {
        question: 'Are QR codes generated here truly permanent static QR codes?',
        answer: 'Yes. Static QR codes store your URL or text directly inside the geometric grid with zero tracking redirects or subscription expiry.',
      },
      {
        question: 'Should I download SVG or PNG for print brochures?',
        answer: 'Always pick SVG for flyers, brochures, and posters (vector scales cleanly at any size) and PNG for quick slide decks or digital sharing.',
      },
      {
        question: 'Can I encode a Wi-Fi password without sending it to a server?',
        answer: 'Yes—select Wi-Fi Network mode and everything renders strictly locally in browser memory.',
      },
    ],
    nextStep: 'Need 1D retail or warehouse product barcodes like EAN-13 or Code 128? Use our Barcode Generator.',
  },
  'barcode-generator': {
    h1: 'Barcode Generator',
    intro:
      'Retail UPC-A, international EAN-13, and warehouse Code 128 barcodes enforce strict character sets and check-digit rules—entering one wrong digit silently corrupts inventory scans.',
    whatItDoes:
      'Renders crisp linear barcodes locally using `JsBarcode` across `CODE128`, `EAN13`, `UPC`, `CODE39`, and `ITF14`, validating check digits and format length before exporting SVG or PNG.',
    steps: [
      'Enter your product SKU, GTIN, or label string.',
      'Select the exact Symbology required (`CODE128` for general text, `EAN13` for 12–13 digits, `UPC` for 11–12 digits).',
      'Download clean vector `.svg` or high-resolution `.png`.',
    ],
    workedExample: {
      scenario: 'Generate a logistics label using CODE 128.',
      inputs: 'Value = "DTB-2026-001", Symbology = CODE128',
      output: 'Valid crisp vector SVG + printable PNG with human-readable label underneath.',
      explanation: 'Code 128 supports uppercase, lowercase, digits, and hyphens compactly in shipping workflows.',
    },
    methodHeading: 'Symbology Rules & Check Digits',
    methodDetail:
      '`EAN-13` requires 12 data digits (plus 1 Modulo-10 check digit; JsBarcode computes the 13th digit if 12 are entered or validates 13). `UPC-A` uses 11–12 digits (common in US/Canada retail). `CODE128` handles full ASCII alphanumeric logistics IDs.',
    useCases: [
      'Printing internal warehouse bin labels, asset tags, and library book stickers (CODE128 / CODE39)',
      'Previewing valid EAN-13 / UPC-A retail packaging barcodes from legitimately assigned GS1 numbers',
      'Exporting sharp vector SVG barcodes for packaging templates',
    ],
    limitsNote: 'Generating a valid EAN-13/UPC barcode graphic does NOT register a commercial GTIN—public retail distribution requires licensed prefixes from GS1.',
    commonMistakes: [
      'Trying to encode letters inside `EAN-13` or `UPC-A` (both are numeric-only formats).',
      'Shrinking barcode width too tightly or printing on low-contrast colored paper.',
    ],
    privacyNote: 'Barcodes render locally in your browser with zero server storage.',
    faqs: [
      {
        question: 'Which barcode format should I pick for internal SKU or asset tracking?',
        answer: '`CODE128` is the most versatile and compact choice when you need letters, numbers, and hyphens internally.',
      },
      {
        question: 'Why did EAN-13 show an invalid input error?',
        answer: 'EAN-13 requires exactly 12 digits (check digit calculated automatically) or 13 digits whose final check digit passes Modulo-10 validation.',
      },
    ],
    nextStep: 'Need a 2D scannable square code for a URL or Wi-Fi? Switch to the QR Code Generator.',
  },
  'csv-to-json-converter': {
    h1: 'CSV to JSON Converter',
    intro:
      'Quickly writing `line.split(",")` breaks the moment a CSV field contains a comma inside quotes (`"Product, Lead"`), escaped double quotes (`""`), or regional semicolons (`;`).',
    whatItDoes:
      'Parses RFC 4180 CSV or TSV text into structured JSON arrays locally using a full state-machine parser, supporting comma/semicolon/tab delimiters, header-row mapping, and optional numeric/boolean type inference.',
    steps: [
      'Paste CSV rows into CSV Input.',
      'Select Delimiter (Comma, Semicolon for European Excel exports, or Tab) and header/type options.',
      'Click Convert CSV → JSON, then copy or download `.json`.',
    ],
    workedExample: {
      scenario: 'Convert a 2-row CSV containing a quoted comma inside a job title.',
      inputs: 'name,role,rate\\n"Alex Morgan","Product, Lead",95',
      output: '[{"name": "Alex Morgan", "role": "Product, Lead", "rate": 95}]',
      explanation: 'Quoted `"Product, Lead"` stays one string field while `95` converts cleanly to JSON number `95` when type inference is checked.',
    },
    methodHeading: 'State-Machine RFC 4180 Parsing & Type Inference',
    methodDetail:
      'Tracks quote boundaries character by character, unescapes doubled `""` quotes, and handles CRLF/LF newlines inside quoted cells. Type inference converts `"true"`, `"false"`, `"null"`, and finite numbers while keeping leading-zero IDs careful—uncheck type inference if zip codes (`02138`) must stay strings!',
    useCases: [
      'Turning Google Sheets or Excel exports into JSON seed fixtures for web apps',
      'Parsing European semicolon-separated CSV exports into API payloads',
      'Inspecting messy quoted CSV strings safely offline',
    ],
    limitsNote: 'Uncheck "Infer numbers & booleans" if your dataset contains phone numbers or postal codes with leading zeros like `00742`.',
    commonMistakes: [
      'Converting ZIP codes or IDs with type inference enabled and accidentally stripping leading zeros.',
      'Using Comma delimiter on a European Excel CSV separated by Semicolons (`;`).',
    ],
    privacyNote: 'Spreadsheets parse strictly inside browser memory—confidential tables never upload.',
    faqs: [
      {
        question: 'How do I preserve leading zeros in ZIP codes or product codes?',
        answer: 'Uncheck "Infer numbers & booleans" so every CSV cell stays a quoted JSON string.',
      },
      {
        question: 'Does this support multi-line values wrapped inside CSV quotes?',
        answer: 'Yes—our character-level state machine preserves embedded newlines inside properly closed `"..."` quotes.',
      },
    ],
    nextStep: 'Want to filter and sort your CSV as an interactive spreadsheet table? Open our CSV Viewer.',
  },
  'json-to-csv-converter': {
    h1: 'JSON to CSV Converter',
    intro:
      'API responses rarely arrive as neat flat tables—some objects add optional keys late in the array or nest sub-objects like `meta.region`, breaking simplistic key extractors.',
    whatItDoes:
      'Converts JSON arrays of objects into properly escaped RFC 4180 CSV locally, collecting the union of all keys across every record, optionally dot-flattening nested objects, and downloading a clean `.csv`.',
    steps: [
      'Paste a JSON object or array of objects into JSON Input.',
      'Pick Delimiter (Comma, Semicolon, or Tab) and keep "Flatten nested objects" checked if objects contain nested keys.',
      'Click Convert JSON → CSV, then copy or download `converted.csv`.',
    ],
    workedExample: {
      scenario: 'Export nested user objects to CSV.',
      inputs: '[{"id": 1, "name": "DigiToolBay", "meta": {"region": "Global"}}]',
      output: 'id,name,meta.region\\r\\n1,DigiToolBay,Global',
      explanation: 'Dot-flattening lifts `meta.region` into its own column instead of writing `[object Object]`.',
    },
    methodHeading: 'Union-of-Keys Header Discovery & RFC 4180 Escaping',
    methodDetail:
      'Scans every element to build a complete ordered column set (so keys missing from item #1 still get columns), wraps cells containing quotes/commas/newlines in `"..."`, and escapes literal `"` as `""`.',
    useCases: [
      'Exporting REST API JSON arrays straight into Excel or Google Sheets',
      'Turning database query JSON dumps into clean audit spreadsheets',
      'Converting JSON logs into TSV for command-line analysis',
    ],
    limitsNote: 'Deep arrays inside objects serialize as compact JSON strings inside their cell; top-level JSON must be an object or array of objects.',
    commonMistakes: [
      'Converting only the keys of `array[0]` and silently dropping optional properties that appear on row 5.',
      'Pasting trailing-comma JavaScript instead of strict JSON (validate first in our JSON Formatter).',
    ],
    privacyNote: 'API data stays strictly in your browser tab.',
    faqs: [
      {
        question: 'What happens if row 1 has `email` and row 2 adds `phone`?',
        answer: 'The converter collects the union of all keys across all objects, so both `email` and `phone` columns appear cleanly.',
      },
      {
        question: 'Can I disable nested flattening?',
        answer: 'Yes—uncheck "Flatten nested objects" to keep top-level columns only.',
      },
    ],
    nextStep: 'Need to inspect the exported CSV in a sortable table? Open the CSV Viewer.',
  },
  'number-to-words-converter': {
    h1: 'Number to Words Converter',
    intro:
      'Writing out large cheque amounts, bank drafts, real-estate deeds, or global invoices quickly breaks down across regional numbering standards: `1,000,000` is "one million" in US, UK, and international finance, whereas `10,00,000` is "ten lakh" (and `1,00,00,000` is "one crore") in Indian accounting.',
    whatItDoes:
      'Translates integers and decimals into properly spelled English words across both International Short Scale (Thousand, Million, Billion, Trillion) and the Indian Numbering System (Thousand, Lakh, Crore), complete with clickable presets, British `"hundred and"` phrasing, and USD/GBP/INR check-writing currency modes.',
    steps: [
      'Click a quick preset (`$1,254.50 Check`, `1,000,000`, `1,00,000 (1 Lakh)`, `1,00,00,000 (1 Crore)`) or enter any integer or decimal amount.',
      'Switch between International Short Scale (Million / Billion) and Indian Numbering System (Lakh / Crore).',
      'Pick Plain Words or Cheque Currency Mode (Dollars & Cents, Pounds & Pence, or Rupees & Paise) and copy the exact text.',
    ],
    workedExample: {
      scenario: 'Convert `1254300.50` across International USD check phrasing vs. Indian INR cheque phrasing.',
      inputs: 'Number = 1254300.50',
      output: 'International USD: "one million two hundred fifty-four thousand three hundred dollars and fifty cents only" | Indian INR: "twelve lakh fifty-four thousand three hundred rupees and fifty paise only"',
      explanation: 'Digit-group tokenization flips cleanly between 3-digit grouping (`1,254,300`) and 3+2+2 Indian grouping (`12,54,300`).',
    },
    methodHeading: 'International Million/Billion vs. Indian Lakh/Crore Quick Scale',
    methodDetail:
      'Standard JavaScript `Number()` math loses precision above `9,007,199,254,740,991` (53 bits). Parsing the raw decimal digit string directly preserves 100% accuracy up to Quintillions (`10¹⁸`), while mapping regional thresholds cleanly: `100,000 = 1 Lakh`, `1,000,000 = 10 Lakhs (1 Million)`, `10,000,000 = 1 Crore (10 Million)`, and `1,000,000,000 = 100 Crore (1 Billion)`.',
    formulaCode: '1 Lakh = 1,00,000 (100 Thousand)\n1 Million = 1,000,000 (10 Lakhs)\n1 Crore = 1,00,00,000 (10 Million)\n1 Billion = 1,000,000,000 (100 Crore)',
    useCases: [
      'Writing bank checks (US) and bank cheques (UK/India/Canada/Australia) cleanly without spelling or comma mistakes',
      'Translating cross-border Indian Lakh/Crore revenue figures into US/EU Million/Billion investor summaries',
      'Filling formal rental contracts, legal affidavits, and PDF invoices accurately',
    ],
    limitsNote: 'International mode supports up to 21 integer digits; Indian mode supports up to 15 integer digits (up to Neel / 99 lakh crore). Negative signs prefix cleanly with "minus".',
    commonMistakes: [
      'Typing currency symbols (`$` or `₹`) inside the number input instead of selecting Currency Format Mode.',
      'Confusing 1 Crore (`10,000,000` / 10 Million) with 1 Million (`1,000,000` / 10 Lakhs) in international invoices.',
      'Writing "one hundred thousand and cents" on formal bank cheques without including trailing `"only"`.',
    ],
    privacyNote: 'All numbers and cheque amounts remain completely inside local browser memory.',
    faqs: [
      {
        question: 'How do you write 1,00,000 or 1,000,000 in words?',
        answer: '`100,000` is `"one hundred thousand"` (International) or `"one lakh"` (Indian). `1,000,000` is `"one million"` (International) or `"ten lakh"` (Indian).',
      },
      {
        question: 'When should I enable "Use British hundred and"?',
        answer: 'UK, Indian, Australian, and Commonwealth style typically inserts `"and"` after hundreds (`"one hundred and twenty"`), whereas American check writing commonly omits `"and"` (`"one hundred twenty"`).',
      },
      {
        question: 'How do decimals behave in Plain Words vs. Check Currency Mode?',
        answer: 'Plain mode reads each decimal digit individually (`"point five zero"`), while Check Currency mode converts two decimal places into minor currency units (`"and fifty cents/pence/paise only"`).',
      },
    ],
    nextStep: 'Drafting a full itemized bill for a client? Open our Invoice Generator.',
  },
  'binary-to-decimal-converter': {
    h1: 'Binary to Decimal Converter',
    intro:
      'Standard JavaScript numbers lose exact integer precision above `9,007,199,254,740,991` (53 bits), silently mangling 64-bit bitmasks, UUID halves, and large hexadecimal IDs.',
    whatItDoes:
      'Converts arbitrarily large integers seamlessly across Binary (base-2), Decimal (base-10), Octal (base-8), and Hexadecimal (base-16) using exact `BigInt` arithmetic while displaying bit width.',
    steps: [
      'Enter an integer (optional `0b`, `0o`, `0x` prefixes and underscores/spaces allowed).',
      'Select its Input Radix (Binary, Decimal, Hexadecimal, or Octal).',
      'Read all four bases simultaneously and copy the summary.',
    ],
    workedExample: {
      scenario: 'Convert binary byte `10110110`.',
      inputs: 'Input = 10110110, Radix = Binary (Base 2)',
      output: 'Decimal: 182 | Hex: 0xB6 | Octal: 0o266 | Bit Width: 8 bits',
      explanation: '128 + 32 + 16 + 4 + 2 = 182; upper nibble `1011` = `B`, lower nibble `0110` = `6`.',
    },
    methodHeading: 'Exact Arbitrary-Precision `BigInt` Arithmetic',
    methodDetail:
      'Validates digit alphabets strictly per radix before parsing with native ES `BigInt`, preserving 100% precision on 64-bit, 128-bit, and 256-bit integers.',
    useCases: [
      'Checking Linux `chmod` octal permissions (`755` ↔ binary `111101101`)',
      'Inspecting 64-bit snowflake IDs or hardware register bitmasks',
      'Verifying computer-science binary/hex homework step by step',
    ],
    limitsNote: 'Supports whole integers (positive, zero, and negative). Fractional binary floats (like `10.11`) are outside integer `BigInt` scope.',
    commonMistakes: [
      'Entering digits `8` or `9` in Octal mode, or `2` in Binary mode.',
      'Using standard 53-bit `Number()` converters on 64-bit hex values and silently losing the bottom bits.',
    ],
    privacyNote: 'Executed locally in your browser.',
    faqs: [
      {
        question: 'Can I paste 64-bit or 128-bit hex numbers without losing accuracy?',
        answer: 'Yes. Because this converter uses `BigInt`, even 128-bit or 256-bit integers convert with zero rounding error.',
      },
      {
        question: 'Are spaces or underscores allowed for readability?',
        answer: 'Yes—spaces and underscores (like `1011_0110` or `FF 00`) are stripped cleanly before parsing.',
      },
    ],
    nextStep: 'Need to convert 6- or 8-digit hex color codes into RGB and HSL? Try the HEX to RGB Converter.',
  },
  'roman-numeral-converter': {
    h1: 'Roman Numeral Converter',
    intro:
      'Whether verifying a movie copyright year (`MMXXVI`), numbering thesis preface pages, or double-checking classical subtractive rules, invalid strings like `IIII` or `IC` trip people up easily.',
    whatItDoes:
      'Bidirectionally converts whole numbers (`1` to `3,999`) to canonical subtractive Roman numerals and validates Roman numeral strings strictly back into integers.',
    steps: [
      'Choose Direction (`Number → Roman Numeral` or `Roman Numeral → Number`).',
      'Type an integer between 1 and 3,999 or a Roman numeral string (case-insensitive).',
      'Inspect and copy the converted result.',
    ],
    workedExample: {
      scenario: 'Convert the year 2026 into canonical Roman numerals.',
      inputs: 'Direction: Number → Roman | Input: 2026',
      output: 'MMXXVI',
      explanation: '2000 (`MM`) + 20 (`XX`) + 5 (`V`) + 1 (`I`) = `MMXXVI`.',
    },
    methodHeading: 'Canonical Subtractive Notation (1–3,999)',
    methodDetail:
      'Uses standard subtractive pairs (`IV=4`, `IX=9`, `XL=40`, `XC=90`, `CD=400`, `CM=900`) and validates incoming Roman strings via strict regex (`^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$`) so malformed forms like `IIIII` or `IM` are caught rather than misread.',
    useCases: [
      'Formatting copyright dates in footers, books, and film credits',
      'Numbering formal outlines, appendices, and clock numerals',
      'Validating historical dates on monuments and documents',
    ],
    limitsNote: 'Standard Roman numerals cover 1 through 3,999 (`MMMCMXCIX`). Numbers `0`, negatives, decimals, and vinculum overbar notation (> 3,999) are outside standard scope.',
    commonMistakes: [
      'Writing `99` as `IC` instead of canonical `XCIX` (90 + 9).',
      'Expecting `0` to exist in Roman numerals (classical Roman numerals had no zero symbol).',
    ],
    privacyNote: 'Evaluated locally in browser memory.',
    faqs: [
      {
        question: 'Why does the converter stop at 3,999?',
        answer: 'Canonical subtractive Roman numerals allow at most three consecutive `M`s (`MMM`), making `3,999` (`MMMCMXCIX`) the standard upper limit without vinculum overbars.',
      },
      {
        question: 'Why is `IIII` rejected even though some clocks display it?',
        answer: 'While watchmakers historically used `IIII` for dial symmetry, standard canonical notation requires `IV` for 4.',
      },
    ],
    nextStep: 'Need to spell numbers out in English words for invoices or cheques? Open the Number to Words Converter.',
  },
};
