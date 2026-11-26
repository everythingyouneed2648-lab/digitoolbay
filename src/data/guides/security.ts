import type { ToolGuide } from './types';

export const SECURITY_GUIDES: Record<string, ToolGuide> = {
  'password-strength-checker': {
    h1: 'Password Strength Checker',
    intro:
      'Many people trust short passwords like `P@ssw0rd1!` because they pass legacy uppercase/number/symbol rules—yet automated cracking tools normalize leetspeak and crack 8-character patterns almost instantly.',
    whatItDoes:
      'Evaluates length, character pool size, effective entropy estimate, keyboard walks, repeats, 4-digit years, and leetspeak dictionary matches completely inside browser memory—with zero logging or network transmission.',
    steps: [
      'Type a synthetic test password or passphrase structure (for safety, avoid entering your actual active bank/email password anywhere online).',
      'Review the assessment bar, effective entropy readout, and specific pattern warnings.',
      'Follow recommendations to strengthen length and unpredictability.',
    ],
    workedExample: {
      scenario: 'Compare `P@ssw0rd1!` against a multi-word passphrase.',
      inputs: 'Test 1: "P@ssw0rd1!" vs. Test 2: "correct-horse-battery-staple-42"',
      output: '"P@ssw0rd1!" flags dictionary/leetspeak match (~14 bits effective); the 31-char passphrase achieves Very Strong.',
      explanation: 'Normalized leetspeak instantly catches `@→a`, `0→o`, `1→i`, while long unrelated words scale search space exponentially.',
    },
    methodHeading: 'Why Length Beats Complex Short Strings',
    methodDetail:
      'Applies pool-based Shannon calculation discounted heavily for known dictionary patterns, leetspeak swaps, repeated runs (`aaa`), keyboard sequences (`qwer`, `1234`), and year patterns (`1998`, `2026`). **Safety habit:** even though this tool makes zero network requests, never test your real live credentials on any website—use a password manager and generate fresh keys locally.',
    useCases: [
      'Testing whether a proposed password structure relies on predictable substitutions',
      'Teaching teams why 16+ character passphrases outperform 8-character symbol strings',
      'Auditing pattern weaknesses offline',
    ],
    limitsNote: 'Checks local heuristic rules and an embedded compact list of common passwords rather than querying an external breached-password API (keeping your input strictly on-device).',
    commonMistakes: [
      'Typing your real active email or banking password into any web checker.',
      'Thinking adding `!` at the end of a dictionary word plus a birth year makes it secure.',
    ],
    privacyNote: '100% browser-memory execution; entered strings are never sent to any server, logged, or stored in analytics.',
    faqs: [
      {
        question: 'Is it safe to type my real password into an online checker?',
        answer: 'As a strict security rule, never type your actual active password into *any* website—test similar synthetic variants here, or generate a brand-new password with our Password Generator.',
      },
      {
        question: 'Why did `P@ssw0rd!` rate Very Weak despite having symbols and uppercase?',
        answer: 'Cracking wordlists test common words with `@`, `0`, `1`, and `!` substitutions immediately.',
      },
    ],
    nextStep: 'Ready to create a genuinely random 18+ character password? Open our Password Generator.',
  },
  'jwt-decoder': {
    h1: 'JWT Decoder',
    intro:
      'Debugging OAuth2/OIDC authentication errors often starts by inspecting what `sub`, `scope`, `aud`, or `exp` claims live inside a Bearer token—without leaking active production session tokens to remote tools.',
    whatItDoes:
      'Splits and decodes the Base64URL header and JSON payload of a JWT locally inside your browser, converts numeric `iat`, `nbf`, and `exp` claims to ISO-8601 timestamps, and warns clearly if `alg: "none"` appears.',
    steps: [
      'Paste a three-part JWT (`header.payload.signature`, optional `Bearer ` prefix stripped automatically).',
      'Inspect the formatted Header, Payload, Declared Algorithm, and expiration timestamps.',
    ],
    workedExample: {
      scenario: 'Inspect the demo token claims.',
      inputs: 'eyJhbGci... (3 dot-separated Base64URL segments)',
      output: 'Header `{"alg":"HS256","typ":"JWT"}`, Payload claims, and ISO dates for `iat` & `exp`.',
      explanation: 'Base64URL decodes both header and payload UTF-8 bytes locally into clean JSON.',
    },
    methodHeading: 'Critical Distinction: Decoding Is NOT Signature Verification',
    methodDetail:
      'Per RFC 7519, JWT header and payload segments are merely Base64URL-encoded—anyone holding the token can read them unless the token is encrypted (JWE). **This tool does NOT verify cryptographic signatures.** Never treat a decoded JWT payload as trusted, valid, or authentic merely because it decoded cleanly; backend servers MUST verify signatures against trusted public keys/secrets and reject unexpected `alg` headers.',
    useCases: [
      'Checking token expiration (`exp`) timestamps during local API debugging',
      'Inspecting OAuth scopes, issuer (`iss`), and audience (`aud`) claims',
      'Teaching the three-segment `header.payload.signature` JWT format',
    ],
    limitsNote: 'Does not support encrypted JWE (5-segment) tokens and performs zero cryptographic signature verification.',
    commonMistakes: [
      'Assuming a token is genuine just because a decoder parsed valid JSON inside the payload.',
      'Pasting sensitive live production admin/user session tokens onto third-party remote decoders.',
    ],
    privacyNote: 'Decodes strictly in your browser tab with zero network traffic or logging.',
    faqs: [
      {
        question: 'Does decoding a JWT prove it has not been forged or tampered with?',
        answer: 'No! Anyone can craft or edit a JWT payload and re-encode it in Base64URL. Only cryptographic verification using the issuer’s key proves authenticity.',
      },
      {
        question: 'Why does the signature segment look unreadable?',
        answer: 'The third segment contains raw binary HMAC/RSA/ECDSA signature bytes encoded in Base64URL rather than JSON text.',
      },
    ],
    nextStep: 'Inspecting raw Base64URL strings or Unix timestamps directly? Try Base64 Encoder & Decoder or Unix Timestamp Converter.',
  },
  'text-encryption-decryption': {
    h1: 'Text Encryption & Decryption',
    intro:
      'Sending a sensitive Wi-Fi key, configuration secret, or private note over an ordinary messaging channel exposes plaintext permanently—unless you encrypt it first with authenticated browser cryptography.',
    whatItDoes:
      'Encrypts and decrypts UTF-8 text locally using the native Web Crypto API: **PBKDF2-HMAC-SHA256** (310,000 iterations with a fresh random 16-byte salt) deriving a 256-bit key for **AES-256-GCM** authenticated encryption (with a fresh random 12-byte IV per message).',
    steps: [
      'Enter a strong Passphrase (share this passphrase via a separate secure channel from the encrypted output).',
      'Type plaintext and click Encrypt (AES-256-GCM) to produce a self-contained JSON ciphertext envelope (`v`, `alg`, `kdf`, `iter`, `salt`, `iv`, `ct`).',
      'To decrypt later, paste the JSON envelope into Input, enter the same Passphrase, and click Decrypt.',
    ],
    workedExample: {
      scenario: 'Encrypt a short config note.',
      inputs: 'Plaintext: "staging-db-port=5433" + strong passphrase',
      output: '{"v":1,"alg":"AES-256-GCM","kdf":"PBKDF2-SHA256","iter":310000,"salt":"...","iv":"...","ct":"..."}',
      explanation: 'AES-GCM provides both confidentiality and integrity authentication—tampering with any byte or using the wrong passphrase triggers an authentication failure.',
    },
    methodHeading: 'Cryptographic Implementation & Honest Limitations',
    methodDetail:
      'Uses standard browser `crypto.subtle` primitives (zero custom cipher code). Every encryption generates a fresh 128-bit salt and 96-bit GCM IV via `crypto.getRandomValues()`, preventing IV reuse. **Limitations:** overall security depends heavily on choosing an unguessable passphrase (weak short passphrases remain vulnerable to offline PBKDF2 brute-forcing), and this open utility has not undergone a formal third-party cryptographic security audit.',
    useCases: [
      'Protecting temporary snippets with a shared high-entropy passphrase before pasting in chat',
      'Demonstrating authenticated Web Crypto AES-256-GCM + PBKDF2 key derivation',
      'Decrypting messages encrypted with this exact envelope format offline',
    ],
    limitsNote: 'If you lose or mistype the passphrase, decryption is mathematically impossible—DigiToolBay stores neither keys nor ciphertexts. No independent security audit is claimed.',
    commonMistakes: [
      'Sending the encrypted payload and the passphrase in the exact same Slack message or email.',
      'Choosing a weak 6-letter passphrase (making offline dictionary guessing feasible).',
    ],
    privacyNote: 'All key derivation, random salt/IV generation, encryption, and decryption run strictly inside browser SubtleCrypto.',
    faqs: [
      {
        question: 'Why does encrypting the same text twice produce different ciphertext?',
        answer: 'Because every encryption generates a brand-new random 16-byte salt and 12-byte IV, preventing pattern leakage and catastrophic GCM nonce reuse.',
      },
      {
        question: 'Can DigiToolBay recover my text if I forget the passphrase?',
        answer: 'No. Nothing is transmitted or stored anywhere, and without the exact passphrase AES-256-GCM cannot decrypt.',
      },
    ],
    nextStep: 'Need a strong random passphrase to pair with this tool? Generate one in our Password Generator.',
  },
  'checksum-calculator': {
    h1: 'Checksum Calculator',
    intro:
      'When downloading open-source installers, firmware images, or large archives, verifying the vendor’s published SHA-256 checksum confirms your file wasn’t corrupted in transit or silently replaced.',
    whatItDoes:
      'Reads any local file directly in browser memory via `File.arrayBuffer()`, computes `SHA-256`, `SHA-512`, `SHA-384`, or legacy `SHA-1` digests using Web Crypto `SubtleCrypto`, and optionally compares against an Expected Hash.',
    steps: [
      'Drop or pick any local file (up to 250 MB safety limit; files stay strictly on your device).',
      'Choose the Digest Algorithm matching the publisher’s checksum (usually `SHA-256`).',
      'Optionally paste the vendor’s expected hex string to see an instant EXACT MATCH / MISMATCH check.',
    ],
    workedExample: {
      scenario: 'Verify a newly downloaded ZIP archive against a vendor SHA-256 line.',
      inputs: 'File: installer.zip, Algorithm: SHA-256, Expected Hash: pasted hex string',
      output: 'Displays exact 64-character hex digest and green "Checksum matches the expected hash exactly" banner.',
      explanation: 'Even a single flipped bit inside a 100 MB archive changes the computed SHA-256 hash completely.',
    },
    methodHeading: 'Why SHA-256 Replaced MD5 & SHA-1',
    methodDetail:
      'MD5 and SHA-1 suffer from practical collision attacks where crafted distinct files can yield identical digests. Modern software distributions publish `SHA-256` or `SHA-512` checksums instead (`SHA-1` remains included only for legacy file verification).',
    useCases: [
      'Verifying Linux ISOs, CLI binaries, and firmware packages against official SHA-256 checksums',
      'Confirming two local backup files are byte-for-byte identical',
      'Detecting silent file corruption after USB transfers',
    ],
    limitsNote: 'Very large multi-gigabyte ISOs exceed single-buffer `arrayBuffer()` browser RAM limits (capped safely at 250 MB here; use OS CLI `Get-FileHash` / `sha256sum` for multi-GB ISOs).',
    commonMistakes: [
      'Copying trailing filename text alongside the hex string into Expected Hash.',
      'Checking a file’s SHA-1 hash against a vendor’s SHA-256 checksum.',
    ],
    privacyNote: 'Files are hashed completely locally in browser RAM—zero upload bandwidth used.',
    faqs: [
      {
        question: 'Why isn’t MD5 included as the primary checksum?',
        answer: 'MD5 is cryptographically broken for collision resistance and unsupported natively by browser Web Crypto `SubtleCrypto`, which standardizes on SHA-256/384/512.',
      },
      {
        question: 'Does file name affect the checksum?',
        answer: 'No. Only the exact raw binary bytes inside the file determine its hash.',
      },
    ],
    nextStep: 'Need to hash short text strings or API messages instead of binary files? Use our SHA-256 Hash Generator.',
  },
  'random-number-generator': {
    h1: 'Random Number Generator',
    intro:
      'Running a classroom draw, giveaway, or statistical sample with `Math.random()` multiplied by range length introduces slight modulo bias and lacks cryptographic unpredictability.',
    whatItDoes:
      'Generates 1 to 500 random integers within any inclusive `[Min, Max]` integer interval using `crypto.getRandomValues()` with unbiased rejection sampling, optional no-duplicates unique mode, and ascending sorting.',
    steps: [
      'Enter Min Integer and Max Integer (inclusive bounds).',
      'Set Count (1 to 500) and toggle Unique numbers only or Sort ascending.',
      'Click Generate Numbers and copy the output.',
    ],
    workedExample: {
      scenario: 'Draw 5 unique winners from ticket numbers 1 through 100.',
      inputs: 'Min = 1, Max = 100, Count = 5, Unique = ON, Sort = ON',
      output: '5 distinct uniformly random integers sorted ascending (e.g., `7, 19, 44, 68, 92`).',
      explanation: 'Rejection sampling guarantees every integer from 1 to 100 has exact probability 1/100.',
    },
    methodHeading: 'Eliminating Modulo Bias With Rejection Sampling',
    methodDetail:
      'When dividing a 32-bit random unsigned integer (`0..2³²−1`) by a range like `100`, the remainder slightly favors smaller outputs unless values above the largest multiple of `100` are discarded and resampled—which `cryptoRandomInt()` enforces cleanly.',
    useCases: [
      'Picking fair raffle, giveaway, or classroom student numbers',
      'Generating randomized dice rolls, lottery test sets, or sampling indices',
      'Creating non-repeating random draw orders',
    ],
    limitsNote: 'When "Unique numbers only" is checked, Count cannot exceed `Max - Min + 1`.',
    commonMistakes: [
      'Forgetting to check "Unique numbers only" when drawing multiple raffle winners (allowing one ticket to win twice).',
      'Typing decimals in integer bounds.',
    ],
    privacyNote: 'Random values draw locally from browser OS entropy.',
    faqs: [
      {
        question: 'Are Min and Max numbers inclusive?',
        answer: 'Yes. Setting Min = 1 and Max = 6 models a standard 6-sided die where both 1 and 6 can appear.',
      },
      {
        question: 'Why does this use Web Crypto instead of `Math.random()`?',
        answer: 'Web Crypto `getRandomValues()` uses OS cryptographic entropy and prevents predictable PRNG states.',
      },
    ],
    nextStep: 'Need random alphanumeric tokens or hex keys instead of numbers? Open the Random String Generator.',
  },
  'random-string-generator': {
    h1: 'Random String Generator',
    intro:
      'Generating webhook verification secrets, test API tokens, invite codes, or cryptographic salts quickly requires exact character alphabets without predictable `Math.random()` bias.',
    whatItDoes:
      'Generates 1 to 200 unbiased cryptographic random strings (1–256 chars long) via `crypto.getRandomValues()` rejection sampling across Alphanumeric, Hex, Base64URL, Lowercase, Digits, or Custom character sets.',
    steps: [
      'Set Length (1–256) and Count (1–200).',
      'Choose a Character Set (`Hex`, `Base64URL`, `Alphanumeric`, etc.) or supply your own Custom Alphabet.',
      'Click Generate Strings and inspect the theoretical entropy per string.',
    ],
    workedExample: {
      scenario: 'Generate a 256-bit (64-char) hexadecimal webhook secret.',
      inputs: 'Length = 64, Count = 1, Character Set = Hexadecimal (0–9, a–f)',
      output: '64 hex characters (~256.0 bits of entropy)',
      explanation: 'Each hex digit carries 4 bits of entropy (log₂ 16 = 4); 64 digits deliver 256 bits.',
    },
    methodHeading: 'Alphabet Entropy & Safe Token Sizing',
    methodDetail:
      'Entropy equals `length × log₂(uniqueAlphabetSize)`. Using a 16-character hex alphabet needs twice as many characters as a 64-character Base64URL alphabet to hold the same bit strength (`64 hex ≈ 43 Base64URL`).',
    useCases: [
      'Creating local webhook signing secrets and CSRF/session test tokens',
      'Generating non-predictable coupon or invite codes with custom alphabets',
      'Producing random salts or fixtures for automated unit tests',
    ],
    limitsNote: 'Custom alphabets deduplicate repeated characters automatically and require at least 2 distinct characters.',
    commonMistakes: [
      'Picking an 8-character lowercase string for an API key (far too short against brute force).',
      'Passing ambiguous characters (`0/O/1/l`) into human-typed invite codes (use a Custom Alphabet omitting them).',
    ],
    privacyNote: 'Strings generate solely inside your browser and are never transmitted or stored.',
    faqs: [
      {
        question: 'How long should a webhook or API secret string be?',
        answer: 'Aim for at least 128–256 bits of entropy—for example, 32–64 hex characters or 22–43 Base64URL characters.',
      },
      {
        question: 'What happens if I type duplicate letters in Custom Alphabet?',
        answer: 'Duplicates are deduplicated automatically before sampling so character weights remain uniform.',
      },
    ],
    nextStep: 'Generating RFC-formatted v4 UUIDs specifically? Open our UUID Generator.',
  },
  'csv-viewer': {
    h1: 'CSV Viewer',
    intro:
      'Opening a quick CSV export in heavyweight spreadsheet software often stalls your laptop—and worse, spreadsheets silently reformat leading-zero IDs (`00421` → `421`) and mangle dates.',
    whatItDoes:
      'Parses local `.csv`/`.tsv` files or pasted CSV text directly inside your browser via a full RFC 4180 parser, rendering a searchable, click-to-sort responsive table without altering raw string values.',
    steps: [
      'Paste CSV text or drop a `.csv`/`.tsv` file into the dropzone.',
      'Verify Delimiter (`Comma`, `Semicolon`, or `Tab`) and type into Filter Rows to search across columns.',
      'Click any table column header to sort ascending or descending naturally.',
    ],
    workedExample: {
      scenario: 'Inspect an export containing quoted commas and leading zeros.',
      inputs: 'Drop `orders.csv` or inspect sample rows',
      output: 'Clean tabular view showing Column count, Visible Rows, search filtering, and sortable columns.',
      explanation: 'Raw cell text like `00421` stays intact as literal `"00421"` rather than stripping zeros.',
    },
    methodHeading: 'Zero-Upload Tabular Inspection',
    methodDetail:
      'Combines our RFC 4180 state-machine CSV parser with `Intl.Collator(..., { numeric: true })` column sorting and safe `textContent` rendering (protecting against HTML/formula injection inside cells).',
    useCases: [
      'Previewing database dumps, bank exports, or Analytics CSVs privately without Excel',
      'Filtering thousands of local rows by keyword in milliseconds',
      'Auditing European semicolon-delimited CSVs before importing into apps',
    ],
    limitsNote: 'Caps visible table DOM rendering at the first 500 matching rows to keep mobile browsers responsive (use Filter Rows to narrow larger files).',
    commonMistakes: [
      'Opening sensitive customer CSVs in cloud spreadsheets when you only need a quick check.',
      'Forgetting to switch delimiter to Semicolon (`;`) on continental European Excel CSV exports.',
    ],
    privacyNote: 'CSV datasets never leave your browser memory.',
    faqs: [
      {
        question: 'Does this handle commas and line breaks inside quoted CSV cells?',
        answer: 'Yes—quoted fields (`"Smith, Jane"`) stay neatly inside a single column cell.',
      },
      {
        question: 'How do I sort numeric columns properly instead of `10` before `2`?',
        answer: 'Clicking any column header uses numeric-aware collation automatically.',
      },
    ],
    nextStep: 'Want to convert your inspected CSV table into structured JSON? Open CSV to JSON Converter.',
  },
  'xml-formatter-validator': {
    h1: 'XML Formatter & Validator',
    intro:
      'Unclosed XML tags, mismatched element casing, and unescaped `&` symbols break RSS feeds, Android manifests, SAML responses, and sitemaps—and server-side XML validators can expose XXE vulnerabilities.',
    whatItDoes:
      'Checks XML syntax well-formedness locally via `fast-xml-parser` (`XMLValidator`) with entity expansion disabled (zero XXE risk), reporting exact line and column errors and formatting or minifying valid XML.',
    steps: [
      'Paste XML markup into Input XML.',
      'Click Validate & Format (pretty print) or Validate & Minify.',
      'Copy or download `formatted.xml`.',
    ],
    workedExample: {
      scenario: 'Pretty-print a compact catalog XML snippet.',
      inputs: '<catalog><tool id="88"><name>XML Formatter</name><local>true</local></tool></catalog>',
      output: 'Clean 2-space indented XML tree preserving attributes, comments, and CDATA.',
      explanation: 'Validates structural pairing and well-formedness before rebuilding formatted lines.',
    },
    methodHeading: 'Well-Formed XML vs. XSD Schema Validation',
    methodDetail:
      'Verifies XML 1.0 **well-formedness** (matching start/end tags, single root node, valid attributes, properly escaped `&amp;`/`&lt;`). Note that syntactic formatters do **not** fetch external DTD/XSD schemas (`processEntities: false` intentionally prevents XXE network/entity expansion).',
    useCases: [
      'Debugging RSS/Atom feeds, Maven `pom.xml`, and SVG/Android resource XMLs',
      'Inspecting compact SAML/SOAP XML payloads safely offline',
      'Minifying verbose XML before storing or transmitting',
    ],
    limitsNote: 'Checks syntactic well-formedness rather than external XSD/DTD business-rule schemas.',
    commonMistakes: [
      'Leaving a raw ampersand `&` in XML text (`AT&T` instead of `AT&amp;T`).',
      'Expecting HTML-style unclosed `<br>` or mismatched case (`<Tag></tag>`) to pass strict XML validation.',
    ],
    privacyNote: 'XML documents stay completely in browser memory with external entity fetching disabled.',
    faqs: [
      {
        question: 'Can this validate my XML against a custom `.xsd` file?',
        answer: 'No. It validates strict XML syntax well-formedness; validating domain rules requires an XSD-specific validator.',
      },
      {
        question: 'Why did my XML fail with an unescaped `&` error?',
        answer: 'In XML, literal `&` starts an entity reference—write `&amp;` or wrap raw blocks in `<![CDATA[...]]>`.',
      },
    ],
    nextStep: 'Building a `sitemap.xml` from canonical URLs? Try our XML Sitemap Generator.',
  },
  'yaml-to-json-converter': {
    h1: 'YAML to JSON Converter',
    intro:
      'Kubernetes manifests, Docker Compose files, and GitHub Actions workflows rely heavily on YAML indentation—where one stray tab character or an unquoted `NO`/`ON` causes cryptic CI failures.',
    whatItDoes:
      'Parses YAML safely into formatted JSON locally via `js-yaml` (`yaml.load`), displaying exact line/column syntax errors when indentation, tabs, or mappings break.',
    steps: [
      'Paste YAML configuration into YAML Input.',
      'Click Convert YAML → JSON to validate syntax and inspect the JSON tree.',
      'Copy the converted JSON output.',
    ],
    workedExample: {
      scenario: 'Convert a site metadata YAML file into JSON.',
      inputs: 'site:\\n  name: DigiToolBay\\n  static: true',
      output: '{\\n  "site": {\\n    "name": "DigiToolBay",\\n    "static": true\\n  }\\n}',
      explanation: 'Resolves nested keys, arrays, numbers, and booleans cleanly into strict JSON.',
    },
    methodHeading: 'YAML Indentation Rules & Safe Schema Parsing',
    methodDetail:
      'Uses `js-yaml` v5 safe parsing (which forbids arbitrary JS code execution tags) and follows YAML 1.2 rules where tabs are disallowed for indentation.',
    useCases: [
      'Debugging GitHub Actions, Docker Compose, or Kubernetes YAML structure as crisp JSON',
      'Converting OpenAPI/Swagger YAML specs into JSON for API tooling',
      'Catching accidental tab-vs-space indentation errors before pushing CI edits',
    ],
    limitsNote: 'YAML `# comments` do not exist in standard JSON and are omitted during conversion.',
    commonMistakes: [
      'Using Tab characters for YAML indentation instead of spaces (YAML forbids tabs for block indentation!).',
      'Forgetting that YAML comments are dropped when converting to JSON.',
    ],
    privacyNote: 'CI/CD and Kubernetes configs remain strictly inside your browser.',
    faqs: [
      {
        question: 'Why did YAML complain about tabs?',
        answer: 'The YAML specification forbids tab characters for structural indentation—always indent with spaces (typically 2 spaces).',
      },
      {
        question: 'What happens to `# comments` during conversion?',
        answer: 'JSON has no comment syntax, so YAML comments are stripped in the JSON output.',
      },
    ],
    nextStep: 'Need to convert JSON back into clean indented YAML? Open JSON to YAML Converter.',
  },
  'json-to-yaml-converter': {
    h1: 'JSON to YAML Converter',
    intro:
      'Turning verbose API JSON payloads into human-readable Kubernetes manifests, Ansible vars, or OpenAPI specs manually takes forever—and forgetting to quote colons or boolean-like words breaks YAML parsers.',
    whatItDoes:
      'Validates strict JSON first and dumps clean 2-space indented YAML locally via `js-yaml`, automatically quoting ambiguous strings like `"true"`, `"123"`, or strings containing `: `.',
    steps: [
      'Paste valid JSON into JSON Input.',
      'Click Convert JSON → YAML.',
      'Copy the resulting YAML configuration.',
    ],
    workedExample: {
      scenario: 'Convert a DigiToolBay JSON object to YAML.',
      inputs: '{"site":{"name":"DigiToolBay","static":true},"categories":["Calculators","Security"]}',
      output: 'site:\\n  name: DigiToolBay\\n  static: true\\ncategories:\\n  - Calculators\\n  - Security',
      explanation: 'Produces clean block-style YAML lists and mappings.',
    },
    methodHeading: 'Safe Quoting & Reference-Free Serialization',
    methodDetail:
      'Validates JSON via `JSON.parse` before calling `yaml.dump(parsed, { indent: 2, noRefs: true })`, guaranteeing valid YAML 1.2 output without fragile YAML anchor/alias surprises.',
    useCases: [
      'Bootstrapping Kubernetes or Helm `values.yaml` files from JSON payloads',
      'Converting JSON configuration snippets into cleaner GitHub/Docker YAML',
      'Improving readability of deeply nested JSON objects',
    ],
    limitsNote: 'Requires valid RFC 8259 JSON input (no trailing commas or unquoted keys).',
    commonMistakes: [
      'Pasting trailing-comma JavaScript objects instead of strict JSON.',
      'Hand-editing converted strings containing colons (`"http://..."`) without keeping quotes intact.',
    ],
    privacyNote: 'Executed strictly locally inside your browser.',
    faqs: [
      {
        question: 'Why does the output add quotes around strings like `"123"` or `"yes"`?',
        answer: 'Without quotes, YAML parsers might reinterpret `"123"` as a number or boolean-like string in older YAML 1.1 tools, so quoting preserves original JSON string types.',
      },
      {
        question: 'Can I convert the generated YAML back to identical JSON?',
        answer: 'Yes—test round-tripping anytime in our YAML to JSON Converter.',
      },
    ],
    nextStep: 'Want to inspect or pretty-print your source JSON first? Use the JSON Formatter & Validator.',
  },
};
