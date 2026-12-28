import type { ToolGuide } from './types';

export const DEVELOPER_GUIDES: Record<string, ToolGuide> = {
  'json-formatter': {
    h1: 'JSON Formatter & Validator',
    intro:
      'Debugging a single-line 4 KB API payload—or tracking down a stray trailing comma in a config file—turns painless when strict RFC 8259 validation pinpoints the exact syntax error location.',
    whatItDoes:
      'Validates strict JSON via native `JSON.parse`, pinpoints error line and column offsets where reported by the parser, pretty-prints with 2 spaces, 4 spaces, or tabs, and optionally sorts object keys alphabetically.',
    steps: [
      'Paste raw, compact, or broken JSON into Input JSON.',
      'Select indentation (2 Spaces, 4 Spaces, or Tab) and optionally toggle Alphabetical Key Sorting.',
      'Click Format & Validate, then copy or download the `.json` file.',
    ],
    workedExample: {
      scenario: 'Pretty-print a minified API metadata object.',
      inputs: '{"platform":"DigiToolBay","tools":100,"clientSide":true}',
      output: 'Indented 3-key JSON object verified as valid RFC 8259 JSON.',
      explanation: 'Strict validation rejects JavaScriptisms like unquoted keys or trailing commas before formatting.',
    },
    methodHeading: 'RFC 8259 Strict Syntax Rules',
    methodDetail:
      'Unlike relaxed JavaScript object literals, standard JSON (RFC 8259) requires double-quoted property names, double-quoted strings, no trailing commas after the final array/object item, and no comments or `undefined` values.',
    useCases: [
      'Inspecting REST/GraphQL webhook payloads locally without leaking API responses',
      'Comparing two JSON configs consistently after sorting object keys alphabetically',
      'Catching missing quotes or unescaped Windows backslashes before deploying configs',
    ],
    limitsNote: 'Very large JSON numbers exceeding `Number.MAX_SAFE_INTEGER` (2^53 − 1) round to IEEE-754 doubles during standard browser `JSON.parse`.',
    commonMistakes: [
      'Leaving a trailing comma on the last line of an object (`{"a": 1,}`).',
      'Using single quotes (`\'key\'`) instead of mandatory double quotes (`"key"`).',
    ],
    privacyNote: 'API responses and JSON configs never leave your browser.',
    faqs: [
      {
        question: 'Why does valid JavaScript fail JSON validation?',
        answer: 'JSON forbids comments (`//`), single-quoted strings, trailing commas, `undefined`, and `NaN` that JavaScript permits.',
      },
      {
        question: 'Does sorting keys change array element ordering?',
        answer: 'No. Only object property keys are sorted alphabetically; array positions remain untouched.',
      },
    ],
    nextStep: 'Need compact single-line JSON for environment variables? Switch to the JSON Minifier.',
  },
  'json-minifier': {
    h1: 'JSON Minifier',
    intro:
      'Storing multi-line formatted JSON inside `.env` environment variables, Docker labels, HTTP headers, or browser `localStorage` bloats payloads and introduces fragile escaped-newline bugs.',
    whatItDoes:
      'Validates strict RFC 8259 JSON syntax first and then re-serializes it onto a single compact line without indentation or extra gaps, displaying exact original vs. minified UTF-8 byte counts and percentage savings.',
    steps: [
      'Paste formatted JSON (or drop/load a `.json` file) into Input JSON.',
      'Inspect the live compact output and exact byte savings (e.g., KB/bytes trimmed).',
      'Copy the single-line JSON string or click Download `.json`.',
    ],
    workedExample: {
      scenario: 'Compress a multi-line config block for an environment variable.',
      inputs: '{\\n  "name": "DigiToolBay",\\n  "version": 1,\\n  "static": true\\n}',
      output: '{"name":"DigiToolBay","version":1,"static":true} (46 B vs 62 B — 26% saved)',
      explanation: 'Spaces inside quoted string values stay untouched while indentation newlines and separator padding vanish.',
    },
    methodHeading: 'AST Parse-Serialize vs. Fragile Regex Stripping',
    methodDetail:
      'Running naive whitespace-stripping regexes across JSON silently breaks spaces inside string values (like `"DigiToolBay Tools"` → `"DigiToolBayTools"`) and fails to catch trailing commas. Parsing with `JSON.parse()` and emitting `JSON.stringify(parsed)` preserves 100% semantic fidelity while rejecting syntax errors.',
    useCases: [
      'Packing Firebase, AWS, or Node service credentials cleanly onto one `.env` line',
      'Trimming API fixture payloads and JSON-LD script blocks before embedding',
      'Verifying structural validity alongside byte-compression ratios',
    ],
    limitsNote: 'Follows strict RFC 8259 JSON rules: strips non-standard `// comments` manually first and rejects trailing commas or single-quoted strings.',
    commonMistakes: [
      'Using `.replace(/\\s+/g, "")` regexes that corrupt human-readable text inside string values.',
      'Leaving `// comments` or trailing commas from JSONC/JS objects inside strict JSON.',
    ],
    privacyNote: 'API secrets and configs parse and compact solely in browser RAM.',
    faqs: [
      {
        question: 'Does minifying JSON alter strings, numbers, or boolean values?',
        answer: 'No. Every property key, string literal space, number, and array order stays 100% intact.',
      },
      {
        question: 'How do I restore minified JSON back into indented readable format?',
        answer: 'Paste any single-line JSON into our JSON Formatter & Validator anytime.',
      },
      {
        question: 'Does it report UTF-8 byte savings rather than just character length?',
        answer: 'Yes—exact UTF-8 byte size before and after minification is displayed via `TextEncoder`.',
      },
    ],
    nextStep: 'Converting JSON arrays into Excel/Sheets tables? Switch to our JSON to CSV Converter or JSON Formatter.',
  },
  'base64-encoder-decoder': {
    h1: 'Base64 Encoder & Decoder',
    intro:
      'Classic browser `btoa()` and `atob()` throw `InvalidCharacterError` as soon as your text contains accented characters, currency symbols, or emojis—and standard `+` and `/` break URL query parameters.',
    whatItDoes:
      'Encodes and decodes UTF-8 strings cleanly across Standard Base64 (RFC 4648) and URL-safe Base64URL (`-` and `_`, without `=` padding) while validating input characters and padding length.',
    steps: [
      'Paste plain UTF-8 text (to encode) or a Base64/Base64URL string (to decode).',
      'Check "Use URL-safe Base64URL" if encoding tokens for URLs or JWT-style payloads.',
      'Click Encode to Base64 or Decode Base64 and copy the result.',
    ],
    workedExample: {
      scenario: 'Encode a UTF-8 string containing an emoji.',
      inputs: '"DigiToolBay 🚀"',
      output: 'RGlnaVRvb2xCYXkg8J+agA==',
      explanation: 'TextEncoder converts "🚀" to 4 UTF-8 bytes before Base64 encodes those raw bytes into ASCII characters.',
    },
    methodHeading: 'UTF-8 Bytes & RFC 4648 Alphabet Rules',
    methodDetail:
      'Encodes UTF-8 byte streams via `TextEncoder`, mapping every 3 bytes (24 bits) to 4 ASCII characters (~33% size overhead). Base64URL replaces `+` with `-`, `/` with `_`, and strips `=` padding.',
    useCases: [
      'Building HTTP `Authorization: Basic` credentials locally without external tools',
      'Inspecting URL-safe Base64URL strings from webhooks or configuration snippets',
      'Encoding non-ASCII UTF-8 text safely for ASCII-only transport layers',
    ],
    limitsNote: 'Base64 is an encoding, NOT encryption—anyone can decode a Base64 string immediately without a key. Binary images work best in our Image to Base64 Converter.',
    commonMistakes: [
      'Treating Base64 strings as encrypted or secure secrets.',
      'Feeding URL-safe Base64URL (`-`/`_`) into a strict decoder expecting standard `+`/`/` without normalization.',
    ],
    privacyNote: 'Tokens and credentials never leave your local browser memory.',
    faqs: [
      {
        question: 'Why does Base64 text end with = or ==?',
        answer: 'Base64 outputs blocks of 4 characters (representing 3 bytes). Trailing `=` characters pad inputs whose byte length is not divisible by 3.',
      },
      {
        question: 'Does Base64 decoding work for binary PDFs or PNGs?',
        answer: 'This text tool decodes UTF-8 text cleanly and alerts you if raw binary bytes cannot decode as valid UTF-8.',
      },
    ],
    nextStep: 'Inspecting full three-part JSON Web Tokens? Open the JWT Decoder.',
  },
  'url-encoder-decoder': {
    h1: 'URL Encoder & Decoder',
    intro:
      'Choosing the wrong encoding function breaks links fast: `encodeURI` fails to escape `&` inside a nested query parameter, whereas `encodeURIComponent` mangles `https://` when applied to a full URL.',
    whatItDoes:
      'Provides dedicated Query Component (`encodeURIComponent`) and Full URL (`encodeURI`) modes along with safe decoding and optional `+`-to-space conversion for HTML form strings.',
    steps: [
      'Select Query Component (for parameter values) or Full URL (for entire links).',
      'Toggle "Treat + as space" when decoding `application/x-www-form-urlencoded` query strings.',
      'Click Encode or Decode and copy the clean string.',
    ],
    workedExample: {
      scenario: 'Encode a search parameter containing spaces and `&`.',
      inputs: 'Mode: Query Component | Input: "15% of 200 & more"',
      output: '15%25%20of%20200%20%26%20more',
      explanation: 'Notice `%`, spaces, and `&` all percent-encode so the query value stays safely inside one URL parameter.',
    },
    methodHeading: 'RFC 3986 Percent-Encoding vs. Form Plus Encoding',
    methodDetail:
      '`encodeURIComponent` escapes reserved URI delimiters (`:`, `/`, `?`, `#`, `&`, `=`), making it right for individual query values. `encodeURI` preserves structural separators so a full URL remains clickable.',
    useCases: [
      'Safely embedding callback URLs inside OAuth `redirect_uri` query strings',
      'Decoding messy tracking URLs or server access logs',
      'Fixing broken UTF-8 characters inside shared links',
    ],
    limitsNote: 'Malformed percent sequences such as `%E0%A4%A` or trailing `%` trigger explicit URI decoding errors.',
    commonMistakes: [
      'Double-encoding an already percent-encoded URL (`%20` turning into `%2520`).',
      'Forgetting `+` represents a space in HTML form query strings but literally `+` in path segments.',
    ],
    privacyNote: 'URLs are processed locally without network requests.',
    faqs: [
      {
        question: 'Why do spaces sometimes become %20 and sometimes +?',
        answer: 'RFC 3986 URL encoding uses `%20`, while legacy `application/x-www-form-urlencoded` query submissions use `+`.',
      },
      {
        question: 'Which mode should I use for an entire URL with parameters?',
        answer: 'Use Full URL (`encodeURI`) for a complete link, or encode only the parameter values with Query Component.',
      },
    ],
    nextStep: 'Want to inspect every parsed key-value parameter of a link? Try the URL Parser.',
  },
  'html-entity-encoder-decoder': {
    h1: 'HTML Entity Encoder & Decoder',
    intro:
      'Displaying code examples inside HTML—or escaping user-submitted characters safely—requires turning `<`, `>`, `&`, `"`, and `\'` into character entities without inadvertently executing untrusted markup.',
    whatItDoes:
      'Escapes reserved HTML characters (and optionally all non-ASCII characters as numeric entities) or decodes named and numeric (`&#123;`, `&#x1F680;`) references strictly as pure text.',
    steps: [
      'Paste raw HTML markup or escaped entity text into Input.',
      'Check "Also encode non-ASCII characters" if targeting legacy 7-bit ASCII email or HTML templates.',
      'Click Encode Entities or Decode Entities and copy Output.',
    ],
    workedExample: {
      scenario: 'Escape a UI button snippet for safe documentation display.',
      inputs: '<button data-tip="Save & Exit">Continue →</button>',
      output: '&lt;button data-tip=&quot;Save &amp; Exit&quot;&gt;Continue →&lt;/button&gt;',
      explanation: 'Reserved `<`, `>`, `&`, and `"` turn into safe entities while readable UTF-8 arrows stay intact unless non-ASCII escaping is enabled.',
    },
    methodHeading: 'Zero-DOM-Execution String Escaping',
    methodDetail:
      'Unlike risky utilities that assign untrusted strings to `element.innerHTML` to decode entities (creating DOM XSS risk), this decoder parses `&name;`, `&#dec;`, and `&#xhex;` references purely in string logic.',
    useCases: [
      'Preparing `<pre><code>` HTML snippets for blog tutorials and docs',
      'Fixing double-escaped `&amp;quot;` strings in CMS exports',
      'Encoding trademark, copyright, and currency symbols as numeric entities',
    ],
    limitsNote: 'Supports core HTML named entities (`&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&nbsp;`, `&copy;`, etc.) plus every valid Unicode decimal and hex numeric entity.',
    commonMistakes: [
      'Decoding entities twice and accidentally turning escaped user text back into active `<script>` tags.',
      'Forgetting to escape `&` inside URL attributes (`href="...&amp;..."`).',
    ],
    privacyNote: 'Text stays strictly local and never touches the live DOM as executable HTML.',
    faqs: [
      {
        question: 'Is HTML entity encoding enough to prevent XSS everywhere?',
        answer: 'HTML entity encoding protects standard HTML body text and quoted attributes, but JavaScript event attributes, CSS, and `javascript:` URLs require context-specific validation.',
      },
      {
        question: 'Does decoding handle hex entities like &#x1F680;?',
        answer: 'Yes—both decimal (`&#128640;`) and hexadecimal (`&#x1F680;`) Unicode code points decode cleanly.',
      },
    ],
    nextStep: 'Need full indentation of an HTML document? Use our HTML Formatter.',
  },
  'uuid-generator': {
    h1: 'UUID Generator',
    intro:
      'Generating unique database primary keys, correlation IDs, or test fixtures manually—or relying on weak `Math.random()` snippets—risks subtle collisions and predictable sequences.',
    whatItDoes:
      'Produces 1 to 500 RFC 9562 / RFC 4122 version-4 UUIDs using browser Web Crypto randomness, with formatting toggles for uppercase, hyphens, and `{braces}`.',
    steps: [
      'Choose how many UUIDs to generate (1 to 500).',
      'Toggle Uppercase, Include hyphens, or Wrap in `{braces}` to match your database or language format.',
      'Click Generate UUIDs, then copy or download `uuids.txt`.',
    ],
    workedExample: {
      scenario: 'Generate a compact hyphen-free uppercase UUID for a token fixture.',
      inputs: 'Count = 1, Uppercase = ON, Include hyphens = OFF',
      output: 'Example format: 550E8400E29B41D4A716446655440000 (32 hex chars)',
      explanation: 'Standard v4 UUIDs embed 122 random bits while fixing version nibble `4` and variant bits `10xx`.',
    },
    methodHeading: 'Web Crypto `randomUUID()` & Bit Layout',
    methodDetail:
      'Invokes native `crypto.randomUUID()` (backed by OS CSPRNG entropy) or sets RFC 4122/9562 version (`0x40`) and variant (`0x80`) bits atop `crypto.getRandomValues()`.',
    useCases: [
      'Seeding PostgreSQL, SQLite, or DynamoDB sample rows',
      'Assigning unique request IDs or idempotency keys during API testing',
      'Creating Microsoft-style `{GUID}` constants when braces are enabled',
    ],
    limitsNote: 'UUID v4 has 122 random bits (astronomically low accidental collision odds), though sortable time-ordered primary keys (like UUID v7) are often preferred for large clustered SQL indexes.',
    commonMistakes: [
      'Using `Math.random()` polyfills that can repeat across fast loops or expose PRNG state.',
      'Storing 36-character UUID strings inefficiently instead of native `uuid`/16-byte binary columns in heavy tables.',
    ],
    privacyNote: 'Generated purely locally in your browser; DigiToolBay never sees or logs generated IDs.',
    faqs: [
      {
        question: 'What is the difference between a UUID and a GUID?',
        answer: 'In practice they refer to the same 128-bit identifier standard—Microsoft ecosystems commonly call it GUID and often display it uppercase or wrapped in `{braces}`.',
      },
      {
        question: 'Can generated UUIDs collide?',
        answer: 'With 122 random bits per UUID v4, the probability of collision across realistic datasets is effectively negligible.',
      },
    ],
    nextStep: 'Need fixed-length alphanumeric or hex secrets instead of UUIDs? Open the Random String Generator.',
  },
  'password-generator': {
    h1: 'Password Generator',
    intro:
      'Humans are notoriously predictable at inventing passwords—favoring capitalized words, birth years, and trailing exclamation marks (`Spring2026!`) that cracking rigs guess in seconds.',
    whatItDoes:
      'Creates cryptographically random passwords between 4 and 128 characters using `crypto.getRandomValues()` with unbiased rejection sampling, optional ambiguous-character exclusion, and live entropy readout.',
    steps: [
      'Choose Password Length (16+ recommended for important accounts).',
      'Toggle Uppercase, Lowercase, Numbers, Symbols, and optionally Exclude ambiguous characters (`0, O, I, l, 1`).',
      'Click Generate Password and copy it directly into your password manager.',
    ],
    workedExample: {
      scenario: 'Generate an 18-character high-entropy account password.',
      inputs: 'Length = 18, all 4 character sets enabled (88-char pool)',
      output: '18 random characters with ~116.3 bits of theoretical entropy',
      explanation: 'Guarantees at least one character from each selected pool, then shuffles positions using CSPRNG Fisher-Yates.',
    },
    methodHeading: 'Unbiased Web Crypto Rejection Sampling',
    methodDetail:
      'Using `random % pool.length` introduces slight modulo bias when 2³² is not evenly divisible by the alphabet size. This generator discards out-of-bounds draws via rejection sampling so every symbol is uniformly probable.',
    useCases: [
      'Creating unique passwords for banking, cloud consoles, and email logins',
      'Generating readable temporary passwords (excluding `0/O` and `1/l/I`) for onboarding',
      'Comparing password length vs. pool entropy tradeoffs',
    ],
    limitsNote: 'Always store generated passwords in a trusted password manager and pair critical accounts with multi-factor authentication (MFA).',
    commonMistakes: [
      'Generating a 6-character password with symbols instead of a 16+ character password (length dominates security).',
      'Reusing one generated password across multiple websites.',
    ],
    privacyNote: '100% browser-local Web Crypto execution—never sent over the network or logged.',
    faqs: [
      {
        question: 'Why does excluding ambiguous characters matter?',
        answer: 'Characters like `0` vs `O` or `1` vs `l` vs `I` are easy to misread when typing recovery codes or sharing one-time secrets aloud.',
      },
      {
        question: 'Is this safer than `Math.random()` generators?',
        answer: 'Yes. `Math.random()` is a non-cryptographic PRNG; `crypto.getRandomValues()` draws from the operating system CSPRNG.',
      },
    ],
    nextStep: 'Want to understand why common human patterns fail cracking wordlists? Test synthetic patterns in our Password Strength Checker.',
  },
  'sha256-hash-generator': {
    h1: 'SHA-256 Hash Generator & Checker',
    intro:
      'Generating API webhook signatures, checking string fingerprints, or verifying whether an expected SHA-256 digest matches an input payload requires deterministic one-way digests—not reversible encryption.',
    whatItDoes:
      'Computes SHA-256, SHA-512, SHA-384, or legacy SHA-1 cryptographic digests on UTF-8 text locally using `window.crypto.subtle.digest`, outputs lowercase/uppercase hex and Base64, and lets you check an Expected Hex Digest for instant match verification.',
    steps: [
      'Type or paste exact UTF-8 text into Input UTF-8 Text (watch trailing spaces or newlines!).',
      'Select Algorithm (`SHA-256` default) and optionally paste a digest into Verify Against Expected Hex to run a live SHA-256 check.',
      'Copy either the Hex Digest or Base64 Digest.',
    ],
    workedExample: {
      scenario: 'Generate and verify the SHA-256 hash of "DigiToolBay".',
      inputs: 'Algorithm: SHA-256 | Input: "DigiToolBay" (no trailing newline)',
      output: 'Deterministic 64-char hexadecimal digest (`256 bits`) + instant Match / Mismatch status when comparing.',
      explanation: 'Even changing one uppercase character or adding a single trailing space completely scrambles the 256-bit output (avalanche effect).',
    },
    methodHeading: 'SHA-256 Verification Checker & Password KDF Warning',
    methodDetail:
      'SHA-256 is a fast, deterministic, collision-resistant one-way function standardized by NIST FIPS 180-4. Because SHA-256 runs billions of hashes per second on GPUs, **never** store user passwords with unsalted SHA-256—use Argon2id, scrypt, or high-iteration PBKDF2. Use the Expected Hex Checker whenever validating HMAC test strings or string fingerprints.',
    useCases: [
      'Running quick SHA-256 hash checks against webhook payloads and API signatures',
      'Generating deterministic content fingerprints for deduplication or cache keys',
      'Comparing Hex vs. Base64 encodings of SHA-256, SHA-384, and SHA-512 digests',
    ],
    limitsNote: 'Hashes strings in UTF-8 text mode. To check binary `.zip`, `.exe`, `.dmg`, or `.iso` installers locally, switch to our File Checksum Calculator.',
    commonMistakes: [
      'Copying a trailing newline (`\\n`) when hashing a password or key and getting a mismatch.',
      'Confusing one-way SHA-256 hashing with encryption (hashes cannot be decrypted back into plaintext).',
    ],
    privacyNote: 'Strings and digests execute solely locally inside SubtleCrypto.',
    faqs: [
      {
        question: 'How do I use this as a SHA-256 checker?',
        answer: 'Paste the original text in the top box and paste the expected 64-character hex string into "Verify Against Expected Hex"—the status alert immediately shows EXACT MATCH or MISMATCH.',
      },
      {
        question: 'Can a SHA-256 hash be reversed back into the original text?',
        answer: 'No. Cryptographic hashes are strictly one-way; only matching an identical candidate input reproduces the digest.',
      },
      {
        question: 'How do I check the SHA-256 hash of a binary file like an ISO or ZIP?',
        answer: 'Open our Checksum Calculator tool to drop any local binary file cleanly without uploading it.',
      },
    ],
    nextStep: 'Checking a downloaded `.zip` or `.iso` binary file? Switch to our Checksum Calculator.',
  },
  'regex-tester': {
    h1: 'Regex Tester',
    intro:
      'Regular expressions behave differently across JavaScript, Python, and PCRE—and small flag mistakes (like missing `g` or `m`) can silently break form validation or search-and-replace scripts.',
    whatItDoes:
      'Evaluates standard ECMAScript `RegExp` patterns against test strings locally, listing match indices, captured groups (`$1`, `$2`, ...), and optional `String.replace()` output.',
    steps: [
      'Enter your Regular Expression pattern (without outer `/slashes/`) and Flags (such as `g`, `i`, `m`, `s`, `u`).',
      'Paste sample lines or log text into Test String.',
      'Optionally enter a Replacement pattern (like `[$1]`) to preview transformations.',
    ],
    workedExample: {
      scenario: 'Extract username and domain from email addresses.',
      inputs: 'Pattern: ([a-z0-9._-]+)@([a-z0-9.-]+\\.[a-z]{2,}) | Flags: gi | Text: "Contact hello@digitoolbay.com"',
      output: 'Match #1 @ index 8: "hello@digitoolbay.com" | $1="hello", $2="digitoolbay.com"',
      explanation: 'Parentheses create capture groups `$1` and `$2`, while `g` finds every occurrence and `i` ignores letter casing.',
    },
    methodHeading: 'ECMAScript RegExp Engine & ReDoS Caveats',
    methodDetail:
      'Runs using your browser’s native JavaScript `RegExp` engine. Note that JS regex lacks certain PCRE features like possessive quantifiers (`++`) or atomic groups, and deeply nested ambiguous quantifiers like `(a+)+$` can cause catastrophic backtracking (ReDoS) on adversarial non-matching input.',
    useCases: [
      'Testing email, slug, or invoice-number validation patterns before shipping JS code',
      'Extracting structured tokens and capture groups from pasted server logs',
      'Previewing batch find-and-replace rules safely',
    ],
    limitsNote: 'Caps displayed match listings at 500 matches per run to keep browser rendering snappy on large pastes. Avoid nested quantifiers on untrusted inputs.',
    commonMistakes: [
      'Forgetting the `g` (global) flag and wondering why only the first occurrence matches.',
      'Forgetting to escape literal dots `\\.` (which otherwise match any character).',
    ],
    privacyNote: 'Patterns and sample logs stay strictly inside your browser.',
    faqs: [
      {
        question: 'What do the flags g, i, m, s, and u mean?',
        answer: '`g` finds all matches, `i` ignores case, `m` makes `^`/`$` match line boundaries, `s` (dotAll) lets `.` match newlines, and `u` enables full Unicode mode.',
      },
      {
        question: 'Why did my regex match differently in PHP/Python vs. here?',
        answer: 'This tool runs the standard JavaScript ECMAScript regex flavor, which differs slightly from PCRE and Python `re`.',
      },
    ],
    nextStep: 'Comparing log lines before and after cleanup? Try the Text Diff Checker.',
  },
  'unix-timestamp-converter': {
    h1: 'Unix Timestamp Converter',
    intro:
      'API responses mix 10-digit Unix seconds (`1764160000`) with 13-digit JavaScript milliseconds (`1764160000000`), leaving engineers squinting at raw numbers to tell when a JWT expires or a log event fired.',
    whatItDoes:
      'Displays a live ticking Unix epoch clock, auto-detects seconds vs. milliseconds vs. microseconds, converts numeric timestamps into ISO-8601 UTC and device local time, and converts calendar dates back to Unix epoch values.',
    steps: [
      'Paste any Unix timestamp (10-digit seconds, 13-digit milliseconds, or 16-digit microseconds) into Unix Timestamp.',
      'Or select a calendar date and time in the right-hand picker and click Convert Date → Epoch.',
      'Inspect UTC, ISO-8601, and local clock output or copy the result.',
    ],
    workedExample: {
      scenario: 'Convert a 10-digit Unix timestamp.',
      inputs: '1764160000',
      output: 'Detected unit: seconds | ISO-8601 UTC: 2025-11-26T12:26:40.000Z',
      explanation: 'Values under 1e11 are treated as seconds since 1970-01-01T00:00:00Z; values ≥ 1e11 parse as milliseconds.',
    },
    methodHeading: 'POSIX Epoch Definition & 2038 Context',
    methodDetail:
      'Unix time counts elapsed seconds since `1970-01-01T00:00:00Z` UTC (ignoring leap seconds per POSIX convention). JavaScript `Date` stores milliseconds safely up to ±8.64×10¹⁵ ms—far past the Year 2038 32-bit signed integer rollover (`2,147,483,647`).',
    useCases: [
      'Decoding `exp`, `iat`, and `nbf` claims from OAuth/JWT tokens',
      'Translating database epoch columns into human-readable UTC timestamps',
      'Generating future epoch cutoffs for cache TTLs or API queries',
    ],
    limitsNote: 'Auto-detection treats magnitudes ≥ 1e14 as microseconds and ≥ 1e11 as milliseconds; timestamps very close to 1970-01-01 in ms may need manual unit scaling.',
    commonMistakes: [
      'Passing seconds into JavaScript `new Date(sec)` instead of `new Date(sec * 1000)` (landing in January 1970!).',
      'Assuming Unix timestamps carry a time zone—Unix epoch is always anchored to UTC.',
    ],
    privacyNote: 'All conversions execute locally in your browser.',
    faqs: [
      {
        question: 'How do I quickly tell seconds from milliseconds?',
        answer: 'Modern seconds timestamps have 10 digits (e.g., `176...`), while millisecond timestamps have 13 digits (`176...000`).',
      },
      {
        question: 'Can I convert negative timestamps before 1970?',
        answer: 'Yes—negative numbers map cleanly to pre-1970 dates.',
      },
    ],
    nextStep: 'Need to compare exact times across New York, London, and India? Open the Time Zone Converter.',
  },
};
