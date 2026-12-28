import type { ToolGuide } from './types';

export const TEXT_GUIDES: Record<string, ToolGuide> = {
  'word-counter': {
    h1: 'Word Counter',
    intro:
      'Whether you are hitting a 500-word scholarship cap, estimating podcast script runtime, or pacing an SEO article, switching tabs to heavy word processors just to check counts wastes time.',
    whatItDoes:
      'Calculates words, characters (with and without spaces), sentences, paragraphs, line count, and estimated reading and speaking times live as you type or paste.',
    steps: [
      'Paste or type your draft directly into the Input Text area.',
      'Inspect live stat cards updating instantly underneath without reloading.',
      'Use Copy Text or Clear when moving to another draft.',
    ],
    workedExample: {
      scenario: 'Measure a short blog introduction.',
      inputs: '"DigiToolBay helps writers, developers, and teams inspect word counts privately."',
      output: '11 words | 83 characters (with spaces) | 73 characters (no spaces) | 1 sentence',
      explanation: 'Whitespace-delimited tokens equal 11 words; reading time defaults to ~200 words per minute (0.1 min minimum).',
    },
    methodHeading: 'Tokenization & Reading-Time Assumptions',
    methodDetail:
      'Words are tokenized on whitespace boundaries after trimming leading/trailing spaces. Reading time assumes 200 words per minute (average silent adult reading pace), while speaking time uses 130 words per minute.',
    useCases: [
      'Meeting strict university essay, grant, or journalism word limits',
      'Timing keynote presentations, voiceovers, or YouTube scripts',
      'Checking content length across blog drafts before publishing',
    ],
    limitsNote: 'Hyphenated compounds (e.g., "client-side") count as one whitespace-delimited word, which can differ slightly from editors that split on hyphens.',
    commonMistakes: [
      'Using word count when a form enforces character count (such as SMS or meta tags).',
      'Copying text from PDFs containing invisible non-breaking spaces or broken line wraps without cleaning first.',
    ],
    privacyNote: 'Manuscripts and drafts remain solely inside your browser tab.',
    faqs: [
      {
        question: 'Why can word counts differ slightly between Word, Google Docs, and web tools?',
        answer: 'Word processors vary on whether hyphenated terms, standalone numbers, or symbols count as one or multiple words.',
      },
      {
        question: 'How is speaking time calculated?',
        answer: 'Total words divided by 130 words per minute—a comfortable conversational presentation pace.',
      },
    ],
    nextStep: 'Need exact UTF-8 byte lengths or emoji-safe character limits? Open the Character Counter.',
  },
  'character-counter': {
    h1: 'Character Counter',
    intro:
      'Developers hitting database VARCHAR byte limits and marketers fitting social posts often discover too late that emojis and accented letters consume more UTF-8 bytes—or two UTF-16 units in JavaScript—than plain ASCII letters.',
    whatItDoes:
      'Counts JavaScript UTF-16 code units with and without spaces, visual Unicode grapheme clusters via Intl.Segmenter, exact UTF-8 byte size, and visual bars for SEO and messaging limits.',
    steps: [
      'Type or paste text into the input box.',
      'Compare Characters (with/without spaces), Unicode Graphemes, and UTF-8 Bytes.',
      'Monitor the progress bars for SEO titles (~60), meta descriptions (~155), X posts (280), and GSM SMS (160).',
    ],
    workedExample: {
      scenario: 'Check a short social CTA containing an emoji: "Launch 🚀"',
      inputs: '"Launch 🚀"',
      output: '9 UTF-16 chars | 8 Unicode Graphemes | 11 UTF-8 bytes',
      explanation: 'The rocket emoji counts as 1 visual grapheme, 2 JavaScript UTF-16 code units, and 4 bytes in UTF-8 encoding.',
    },
    methodHeading: 'Graphemes vs. UTF-16 vs. UTF-8 Bytes',
    methodDetail:
      'Uses browser Intl.Segmenter to count visual user-perceived characters (graphemes) alongside TextEncoder().encode().length for accurate UTF-8 payload byte sizing.',
    useCases: [
      'Checking MySQL/PostgreSQL column byte or character constraints',
      'Keeping X/Twitter posts, SMS blasts, and meta tags under truncation ceilings',
      'Debugging why an emoji-rich headline exceeds backend validation',
    ],
    limitsNote: 'SMS 160-character bars reflect single GSM-7 segments; texts containing Unicode emojis switch carriers to 70-character UCS-2 segments.',
    commonMistakes: [
      'Assuming every character equals 1 byte in UTF-8 (accented characters take 2 bytes; emojis take 4+ bytes).',
      'Counting spaces out when platforms enforce total characters including whitespace.',
    ],
    privacyNote: 'Runs 100% client-side with zero input logging.',
    faqs: [
      {
        question: 'Why does an emoji show fewer Graphemes than Characters?',
        answer: 'Standard JavaScript `.length` counts UTF-16 code units, where most emojis occupy 2 units (a surrogate pair), whereas Intl.Segmenter counts 1 visual character.',
      },
      {
        question: 'Should SEO titles stop strictly at 60 characters?',
        answer: '60 characters is a rough rule of thumb; Google actually truncates by rendered pixel width—check exact widths in our Meta Title Preview Tool.',
      },
    ],
    nextStep: 'Want to preview how your title looks in search results? Test it in the Meta Title Preview Tool.',
  },
  'case-converter': {
    h1: 'Case Converter',
    intro:
      'Accidentally typing an entire paragraph with Caps Lock on—or reformatting spreadsheet headers into clean camelCase or snake_case variable names—takes seconds with a dedicated converter instead of retyping.',
    whatItDoes:
      'Transforms text across eight prose and developer naming styles: UPPERCASE, lowercase, Sentence case, Title Case, camelCase, PascalCase, snake_case, and kebab-case.',
    steps: [
      'Enter or paste your source text or multi-line list of identifiers.',
      'Click any target style button (e.g., Title Case or snake_case).',
      'Copy the converted text from the output panel.',
    ],
    workedExample: {
      scenario: 'Convert a heading to Title Case and snake_case.',
      inputs: '"smart online tools for everyday work"',
      output: 'Title Case: "Smart Online Tools for Everyday Work" | snake_case: "smart_online_tools_for_everyday_work"',
      explanation: 'Title Case keeps minor interior prepositions like "for" lowercase while capitalizing edge and content words.',
    },
    methodHeading: 'Prose & Identifier Splitting Rules',
    methodDetail:
      'Title Case respects common minor words ("a", "an", "and", "for", "of", "the", etc.) except at the start or end. Programming formats split across spaces, hyphens, underscores, and camelCase boundaries.',
    useCases: [
      'Fixing Caps Lock emails and capitalized CSV data exports',
      'Standardizing blog headline capitalization',
      'Converting JSON or database column labels between camelCase and snake_case',
    ],
    limitsNote: 'Brand-specific mixed capitalization (e.g., "iPhone" or "GitHub") is normalized by standard rules and should be reviewed manually in headings.',
    commonMistakes: [
      'Using Title Case blindly on code identifiers instead of camelCase/snake_case.',
      'Capitalizing short prepositions like "of" or "in" inside formal English titles.',
    ],
    privacyNote: 'Processed entirely in your browser.',
    faqs: [
      {
        question: 'What is the difference between camelCase and PascalCase?',
        answer: 'camelCase starts the first word lowercase (userProfileId), whereas PascalCase capitalizes every word including the first (UserProfileId).',
      },
      {
        question: 'Does Sentence case handle multiple lines?',
        answer: 'Yes. It capitalizes the first letter of the text, after sentence punctuation (. ! ?), and at the start of new lines.',
      },
    ],
    nextStep: 'Turning a headline into a web-safe URL path? Use the Text to Slug Converter.',
  },
  'remove-duplicate-lines': {
    h1: 'Remove Duplicate Lines',
    intro:
      'Duplicate email subscribers, repeated log lines, or overlapping keyword exports skew counts and waste time if cleaned manually in a spreadsheet.',
    whatItDoes:
      'Removes repeated lines while preserving the exact order of first appearance, with optional case sensitivity, whitespace trimming, empty-line removal, and A–Z sorting.',
    steps: [
      'Paste your line-separated list into Input Lines.',
      'Configure checkboxes for Case sensitive, Trim surrounding spaces, Sort output, or Remove empty lines.',
      'Click Remove Duplicates to see the cleaned output and exact count of duplicates removed.',
    ],
    workedExample: {
      scenario: 'Deduplicate a mixed-case fruit list.',
      inputs: 'apple\\nbanana\\nApple\\norange\\nbanana\\n  orange  ',
      output: 'With Case sensitive ON + Trim ON: 4 unique lines (apple, banana, Apple, orange) — 2 duplicates removed.',
      explanation: 'Trimming turns "  orange  " into "orange" so it matches the earlier line cleanly; turning Case sensitive OFF also merges "Apple" into "apple".',
    },
    methodHeading: 'Order-Preserving Set Deduplication',
    methodDetail:
      'Scans lines sequentially using a JavaScript Set keyed by either exact or lowercased strings so original list ordering stays intact unless you explicitly check "Sort unique output A–Z".',
    useCases: [
      'Deduplicating mailing lists, SKU codes, or IP addresses from server logs',
      'Cleaning merged keyword lists before SEO clustering',
      'Removing accidental blank rows from pasted data',
    ],
    limitsNote: 'Large lists of tens of thousands of lines process within milliseconds locally; single-line comma lists should be split to newlines first.',
    commonMistakes: [
      'Forgetting trailing spaces on one line, causing "email@example.com " to look distinct from "email@example.com".',
      'Sorting a list when preserving original chronological log order mattered.',
    ],
    privacyNote: 'Lists and logs stay strictly on your device.',
    faqs: [
      {
        question: 'Which duplicate copy is kept when Case Sensitive is turned off?',
        answer: 'The first occurrence encountered from top to bottom is kept.',
      },
      {
        question: 'Why should I leave Trim Surrounding Spaces enabled?',
        answer: 'Invisible trailing spaces copied from editors or CSVs frequently hide exact duplicates.',
      },
    ],
    nextStep: 'Want to sort your deduplicated list alphabetically or naturally by number? Open Sort Text Lines.',
  },
  'text-diff-checker': {
    h1: 'Text Diff Checker',
    intro:
      'Spotting one subtle edit across two 500-word contract clauses or JSON configs by eye is slow and error-prone—especially when Windows vs. Mac line endings differ invisibly.',
    whatItDoes:
      'Compares two texts using Myers diff in either Line-by-Line or Word-by-Word mode, normalizing CRLF/LF line endings and highlighting insertions in green and deletions in red.',
    steps: [
      'Paste the baseline version in Original Text and the revised copy in Modified Text.',
      'Select Line-by-Line Diff (best for code/configs) or Word-by-Word Diff (best for prose).',
      'Toggle Ignore Whitespace or Ignore Case if formatting noise obscures real edits.',
    ],
    workedExample: {
      scenario: 'Compare a privacy sentence edit.',
      inputs: 'Original: "processed on our server" | Modified: "processed locally in your browser"',
      output: 'Highlights "on our server" as removed and "locally in your browser" as added.',
      explanation: 'Word-by-word diff isolates only the changed words instead of flagging the entire paragraph.',
    },
    methodHeading: 'Myers Diff & Line-Ending Normalization',
    methodDetail:
      'Powered by the `diff` library implementing Myers O(ND) difference computation. Windows CRLF (\\r\\n) endings normalize automatically to LF (\\n) before comparison.',
    useCases: [
      'Reviewing edits between two blog or legal contract drafts',
      'Spotting configuration drift between staging and production files',
      'Inspecting LLM prompt revisions or refactored code blocks',
    ],
    limitsNote: 'Text blocks reordered completely into different sections will display as a deletion plus an addition rather than a move.',
    commonMistakes: [
      'Using line-by-line diff on single-paragraph prose (making the whole paragraph look changed for one typo).',
      'Leaving whitespace differences enabled when comparing differently indented files.',
    ],
    privacyNote: 'Drafts and code snippets stay inside your browser—never uploaded to diff servers.',
    faqs: [
      {
        question: 'When should I choose Word-by-Word Diff over Line-by-Line Diff?',
        answer: 'Choose Word-by-Word for essays, emails, or single-line JSON; choose Line-by-Line for multi-line code, logs, or lists.',
      },
      {
        question: 'Can I swap Original and Modified panels quickly?',
        answer: 'Yes—click the Swap button to reverse comparison direction instantly.',
      },
    ],
    nextStep: 'Need to strip messy whitespace before comparing? Run your text through the Whitespace Cleaner.',
  },
  'whitespace-cleaner': {
    h1: 'Whitespace Cleaner',
    intro:
      'Copying paragraphs from PDFs, emails, or rich-text docs routinely drags along double spaces, stray tabs, empty lines, and invisible Unicode characters like non-breaking spaces (NBSP) or zero-width spaces.',
    whatItDoes:
      'Normalizes messy text in one pass with toggles to collapse repeated spaces, trim line ends, strip blank lines, convert tabs to spaces, and remove invisible Unicode spacing characters.',
    steps: [
      'Paste messy copied text into the Input panel.',
      'Toggle the cleanup checkboxes according to how strict you want spacing normalized.',
      'Copy the cleaned output immediately.',
    ],
    workedExample: {
      scenario: 'Clean text pasted from a PDF containing double spaces, tabs, and an NBSP (\\u00A0).',
      inputs: '"  This   sentence\\thas\\u00A0extra   spaces.  \\n\\n\\n   And   blank   lines!  "',
      output: '"This sentence has extra spaces.\\nAnd blank lines!"',
      explanation: 'Invisible NBSP and tabs normalize into single spaces while blank gaps and trailing spaces are stripped.',
    },
    methodHeading: 'Invisible Unicode Character Handling',
    methodDetail:
      'Targets common invisible pests including U+00A0 (non-breaking space), U+200B–U+200D (zero-width spaces/joiners), and U+FEFF (byte order mark) alongside standard ASCII spaces and tabs.',
    useCases: [
      'Cleaning copy-pasted text extracted from PDFs or scanned OCR outputs',
      'Preparing clean prose before word counting or JSON serialization',
      'Stripping zero-width space artifacts that silently break exact string matches',
    ],
    limitsNote: 'If you intentionally want to keep paragraph breaks (blank lines), uncheck "Remove blank lines".',
    commonMistakes: [
      'Leaving "Remove blank lines" checked on multi-paragraph Markdown articles where blank lines separate paragraphs.',
      'Assuming standard Find & Replace for space removes non-breaking spaces (\\u00A0).',
    ],
    privacyNote: 'All cleanup happens locally inside your browser.',
    faqs: [
      {
        question: 'Why do zero-width spaces break URLs or code lookups?',
        answer: 'Because characters like U+200B look invisible on screen yet change string length and equality checks.',
      },
      {
        question: 'Does this remove intentional single spaces between words?',
        answer: 'No. Collapsing spaces reduces runs of 2 or more spaces down to 1 single space.',
      },
    ],
    nextStep: 'Want to check word or byte counts after cleaning? Paste it into the Character Counter.',
  },
  'text-to-slug-converter': {
    h1: 'Text to Slug Converter',
    intro:
      'Raw article titles with accents, punctuation, uppercase letters, and long filler words create ugly URLs like `/My%20Guide%20%26%20Tips!` that break easily when shared.',
    whatItDoes:
      'Normalizes accented Latin characters (such as é → e, ñ → n) using Unicode NFD decomposition, strips unsafe punctuation, lowercases text, and joins words with SEO-preferred hyphens (or underscores).',
    steps: [
      'Type or paste your article headline, product title, or filename.',
      'Choose Hyphens (-) or Underscores (_), and optionally toggle English stop-word removal.',
      'Copy the generated URL slug.',
    ],
    workedExample: {
      scenario: 'Create a clean permalink from an accented headline.',
      inputs: '"10 Smart Ways to Optimize Café Menus in 2026!" (Stop words removed = OFF)',
      output: '10-smart-ways-to-optimize-cafe-menus-in-2026',
      explanation: 'Accented "é" decomposes cleanly to "e", punctuation is stripped, and spaces join with hyphens.',
    },
    methodHeading: 'Unicode NFD Diacritic Transliteration',
    methodDetail:
      'Applies String.prototype.normalize("NFD") followed by stripping combining diacritical marks (U+0300–U+036F) before filtering to ASCII alphanumeric slug tokens.',
    useCases: [
      'Creating readable blog post, category, and documentation URLs',
      'Generating safe lowercase filenames for uploaded images or static assets',
      'Shortening long headlines by stripping minor stop words ("to", "in", "the")',
    ],
    limitsNote: 'Non-Latin scripts (such as Cyrillic, Arabic, or CJK) are stripped rather than phonetically transliterated.',
    commonMistakes: [
      'Using underscores (_) instead of hyphens (-) in public URLs (search engines treat hyphens as word separators).',
      'Changing live published URLs after indexing without setting a 301 redirect.',
    ],
    privacyNote: 'Runs locally with zero tracking.',
    faqs: [
      {
        question: 'Should I use hyphens or underscores in SEO URLs?',
        answer: 'Google Search documentation recommends hyphens (-) rather than underscores (_) for separating words in URLs.',
      },
      {
        question: 'When should I remove stop words?',
        answer: 'Remove stop words when a headline is very long, unless removing them changes the meaning (e.g., "how-to-guide" needs "to").',
      },
    ],
    nextStep: 'Preview how your complete URL and title look in search snippets with the Meta Title Preview Tool.',
  },
  'lorem-ipsum-generator': {
    h1: 'Lorem Ipsum Generator',
    intro:
      'Testing typography hierarchy, responsive card wrapping, and line-clamp truncation before final copy is approved works far better with realistic Latin-cadence text than repeating "test test test".',
    whatItDoes:
      'Generates customizable paragraphs, sentences, or word counts of Lorem Ipsum placeholder copy, with toggles for the traditional opening sentence and HTML `<p>` tag wrapping.',
    steps: [
      'Select Paragraphs, Sentences, or Words and enter an amount (1 to 50).',
      'Optionally toggle starting with "Lorem ipsum dolor sit amet..." or wrapping in `<p>` tags.',
      'Click Generate Text and copy into your mockup or template.',
    ],
    workedExample: {
      scenario: 'Generate 2 HTML-wrapped placeholder paragraphs for a wireframe.',
      inputs: 'Unit: Paragraphs, Amount: 2, HTML <p> tags: Checked',
      output: 'Two balanced Latin-style paragraphs wrapped in <p>...</p> tags ready for pasting.',
      explanation: 'Produces natural varied word lengths without repeating identical single-sentence loops.',
    },
    methodHeading: 'Deterministic Placeholder Word Sequencing',
    methodDetail:
      'Assembles multi-sentence paragraphs from classical Lorem Ipsum vocabulary (derived historically from Cicero’s *De Finibus Bonorum et Malorum*) with varied sentence lengths between 10 and 17 words.',
    useCases: [
      'Testing responsive CSS cards, line heights, and overflow clamping',
      'Demonstrating blog templates and Figma/HTML wireframes',
      'Seeding non-sensitive local UI fixtures during development',
    ],
    limitsNote: 'Limited to 50 units per generation to keep browser copying crisp. Remember to replace all placeholder text before publishing live pages.',
    commonMistakes: [
      'Shipping unfinished "Lorem ipsum" pages to production and letting search engines index them.',
      'Assuming placeholder text matches real German, French, or mobile copy length without testing edge-case word lengths.',
    ],
    privacyNote: 'Generated locally with zero external calls.',
    faqs: [
      {
        question: 'Does Lorem Ipsum hurt SEO if left on a live page?',
        answer: 'Yes. Search engines and AdSense reviewers treat placeholder copy on live pages as unfinished or low-value content—always replace it before launch.',
      },
      {
        question: 'Can I generate an exact number of words?',
        answer: 'Yes—switch Unit to "Words" and enter any integer from 1 to 50.',
      },
    ],
    nextStep: 'Formatting the HTML template holding your mockup? Try the HTML Formatter.',
  },
  'sort-text-lines': {
    h1: 'Sort Text Lines',
    intro:
      'Standard alphabetical sorting puts "Item 10" ahead of "Item 2", creating annoying ordering glitches in numbered lists, versions, or inventory rows.',
    whatItDoes:
      'Sorts lines across seven modes: Natural Numeric (Item 1, Item 2, Item 10), standard A–Z, Z–A, Natural Descending, Line Length (shortest or longest first), and cryptographically unbiased Random Shuffle.',
    steps: [
      'Paste multi-line text into Unsorted Lines.',
      'Select your preferred Sort Order (default is Natural Numeric & A–Z).',
      'Toggle Case Sensitive or Ignore Blank Lines, then click Sort Lines.',
    ],
    workedExample: {
      scenario: 'Sort numbered tasks cleanly.',
      inputs: 'Item 10\\nItem 2\\nItem 1\\nBanana\\napple',
      output: 'Natural Numeric: apple, Banana, Item 1, Item 2, Item 10',
      explanation: 'Intl.Collator with `numeric: true` compares embedded numbers numerically (1 < 2 < 10) instead of character-by-character ("1" < "2").',
    },
    methodHeading: 'Intl.Collator Numeric & Web Crypto Shuffle',
    methodDetail:
      'Alphabetical and natural modes leverage browser Intl.Collator for clean Unicode collation. Random Shuffle uses Fisher-Yates powered by `crypto.getRandomValues()` rather than weak `Math.random()`.',
    useCases: [
      'Ordering CSS properties, bibliographies, or invoice line references',
      'Randomizing giveaway entrants or flashcard decks fairly via Web Crypto',
      'Finding longest or shortest URLs/lines in an export',
    ],
    limitsNote: 'Each line is treated as an independent record. For multi-column CSV files, use our CSV Viewer to sort while keeping row columns aligned.',
    commonMistakes: [
      'Sorting comma-separated CSV rows line-by-line without realizing the header row will move alphabetically into the middle.',
      'Expecting ASCII sort to handle "2" before "10" without natural numeric mode.',
    ],
    privacyNote: 'Sorting runs locally inside browser memory.',
    faqs: [
      {
        question: 'How do I randomize a list fairly for a drawing?',
        answer: 'Choose "Random Shuffle (Web Crypto)"—it uses Fisher-Yates shuffling backed by the browser cryptographic RNG.',
      },
      {
        question: 'Does Natural sort handle case sensitivity?',
        answer: 'Yes—check "Case sensitive" if uppercase letters must sort strictly separately from lowercase.',
      },
    ],
    nextStep: 'Need to drop duplicates from your sorted list? Use Remove Duplicate Lines.',
  },
  'reverse-text-generator': {
    h1: 'Reverse Text Generator',
    intro:
      'Naive JavaScript text reversers split strings on UTF-16 code units rather than human-perceived visual characters, turning emojis (like 🚀 or 👨‍👩‍👧), accented letters, and combining diacritics into corrupted replacement boxes.',
    whatItDoes:
      'Reverses any text cleanly across three specialized modes—Grapheme-Safe Character Reversal, Word-Order Reversal per line, and full Line-Order Reversal—so both text formatting and server log analysis work accurately.',
    steps: [
      'Paste text, names, or multi-line logs into Original Text.',
      'Pick Reverse Characters, Reverse Word Order (Per Line), or Reverse Line Order.',
      'Copy the flipped output immediately with one click.',
    ],
    workedExample: {
      scenario: 'Reverse text containing a 2-unit emoji without corrupting surrogate pairs.',
      inputs: 'Mode: Reverse Characters | Input: "DigiToolBay 🚀"',
      output: '"🚀 yaBlooTigiD"',
      explanation: 'Browser `Intl.Segmenter` groups surrogate pairs cleanly into a single indivisible grapheme cluster.',
    },
    methodHeading: 'Intl.Segmenter Grapheme Safety vs. UTF-16 .split("")',
    methodDetail:
      'In JavaScript, `"🚀".length` equals `2` because emojis outside the Basic Multilingual Plane occupy two UTF-16 code units. Calling `.split("").reverse().join("")` flips the surrogate halves backwards into broken mojibake—whereas iterating `Intl.Segmenter("en", { granularity: "grapheme" })` preserves complex ZWJ family emojis, flags, and accented glyphs intact.',
    useCases: [
      'Flipping chronological server logs, CSV history lines, or chat transcripts oldest-to-newest',
      'Reversing "Last, First" name sequences or testing palindrome strings',
      'Generating mirror-order strings safely without breaking Unicode emojis or accents',
    ],
    limitsNote: 'Very old browsers lacking `Intl.Segmenter` fall back automatically to `Array.from()` Unicode code-point splitting. Directional RTL scripts (Arabic/Hebrew) follow Unicode Bidi ordering rules inside editors.',
    commonMistakes: [
      'Selecting Character Reversal when you actually want the bottom log line moved to the top (use Reverse Line Order).',
      'Using naive `.split("").reverse()` in JavaScript code on user strings with emojis or accents.',
    ],
    privacyNote: 'Reversal runs instantaneously inside browser memory.',
    faqs: [
      {
        question: 'How do I reverse lines top-to-bottom without flipping words backward?',
        answer: 'Select "Reverse Line Order" from the mode selector—each line stays readable while line sequence flips bottom-to-top.',
      },
      {
        question: 'Why do emojis stay intact instead of breaking into question marks?',
        answer: 'Because browser `Intl.Segmenter` segments visual grapheme clusters before reversing, keeping multi-byte surrogate emojis unbroken.',
      },
      {
        question: 'Can I flip "John Doe" into "Doe John" across multiple rows?',
        answer: 'Yes—choose "Reverse Word Order (Per Line)" to reverse token ordering cleanly on each line independently.',
      },
    ],
    nextStep: 'Need to clean duplicate lines or sort alphabetical lists too? Use Sort Text Lines or Remove Duplicate Lines.',
  },
};
