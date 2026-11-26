import type { ToolGuide } from './types';

export const WEBDESIGN_GUIDES: Record<string, ToolGuide> = {
  'color-palette-generator': {
    h1: 'Color Palette Generator',
    intro:
      'Picking UI colors by guesswork often leaves buttons clashing with backgrounds or produces flat monochrome screens without clear accent hierarchy.',
    whatItDoes:
      'Generates 5-swatch harmonious palettes from any base HEX color across six schemes—Analogous, Complementary, Triadic, Split Complementary, Tetradic, and Monochromatic—complete with copyable CSS `:root` custom properties.',
    steps: [
      'Choose a Base Color using the color picker or enter a 3-/6-digit HEX value.',
      'Switch between Harmony Schemes (`Analogous`, `Complementary`, `Triadic`, `Split Complementary`, `Tetradic`, `Monochromatic`).',
      'Copy the generated `:root { --palette-1: ... }` CSS block.',
    ],
    workedExample: {
      scenario: 'Build a clean blue monochromatic scale from `#0284c7`.',
      inputs: 'Base HEX = #0284c7, Harmony = Monochromatic Shades',
      output: '5 lightness-stepped swatches from soft sky tint to deep navy-blue.',
      explanation: 'Locks hue (`199°`) and saturation while stepping lightness cleanly across 90%, 74%, 58%, 42%, and 26%.',
    },
    methodHeading: 'HSL Color Wheel Geometry',
    methodDetail:
      'Converts sRGB HEX into cylindrical Hue/Saturation/Lightness (`HSL`), then rotates hue angles mathematically (`+180°` Complementary, `±15°/30°` Analogous, `±120°` Triadic, `+150°/+210°` Split, `+90°/+180°/+270°` Tetradic).',
    useCases: [
      'Bootstrapping consistent CSS variable themes for new sites or prototypes',
      'Creating balanced chart series and status badge accents',
      'Generating light/dark shade pairs from a single client brand color',
    ],
    limitsNote: 'Always test text-on-background pairs picked from a palette in our Color Contrast Checker before using them for body text.',
    commonMistakes: [
      'Using bright complementary colors at full saturation right next to each other for body text (causes visual vibration).',
      'Forgetting to reserve neutral grays/whites for 80%+ of layout surfaces so accent colors actually stand out.',
    ],
    privacyNote: 'Color computations run strictly in browser memory.',
    faqs: [
      {
        question: 'Which harmony works best for clean SaaS or utility interfaces?',
        answer: 'Monochromatic or Analogous schemes paired with one restrained Complementary accent usually produce the cleanest, lowest-clutter UI.',
      },
      {
        question: 'Can I paste short 3-digit hex codes like #09f?',
        answer: 'Yes—both 3-digit and 6-digit HEX codes are supported.',
      },
    ],
    nextStep: 'Verify accessibility of your palette combinations immediately in the Color Contrast Checker.',
  },
  'color-contrast-checker': {
    h1: 'Color Contrast Checker',
    intro:
      'Light gray body text on white or vibrant blue text on dark slate may look crisp on a studio monitor yet become unreadable in sunlight or for visitors with low vision—and WCAG 2.x rules also apply to buttons and icons.',
    whatItDoes:
      'Computes exact WCAG 2.1/2.2 relative luminance contrast ratios (supporting 3-, 6-, and alpha-transparent 8-digit HEX values composited over white), reporting Pass/Fail status across AA Normal (4.5:1), AA Large/UI (3:1), and AAA Normal (7:1).',
    steps: [
      'Select or type your Text/Foreground HEX and Background HEX.',
      'Check the computed Contrast Ratio (`X.XX:1`) and WCAG AA/AAA badges.',
      'Use Swap Colors to preview inverse dark/light pairings and read the live sample card.',
    ],
    workedExample: {
      scenario: 'Check `#0f172a` (deep navy slate) text on `#ffffff` white.',
      inputs: 'Foreground = #0f172a, Background = #ffffff',
      output: '17.85:1 — PASSES WCAG AA Normal, AA Large/UI, and AAA Normal',
      explanation: 'High luminance separation keeps both small 14 px copy and bold headings effortlessly legible.',
    },
    methodHeading: 'WCAG Relative Luminance & Context Limits',
    methodDetail:
      'Linearizes sRGB channels and computes `L = 0.2126 R + 0.7152 G + 0.0722 B`, returning `(L_lighter + 0.05) / (L_darker + 0.05)`. **Context note:** mathematical contrast cannot evaluate background photos, busy gradients, or ultra-thin font weights (`font-weight: 100`), so inspect real rendered screens too.',
    formulaCode: 'Contrast Ratio = (L1 + 0.05) / (L2 + 0.05)',
    useCases: [
      'Auditing navigation links, primary buttons, and placeholder text accessibility',
      'Checking dark-mode slate palettes before deploying CSS themes',
      'Validating UI icons and input borders against the 3:1 non-text WCAG threshold',
    ],
    limitsNote: 'Large text in WCAG means at least `18 pt` (`24 px`) regular or `14 pt` (`~18.67 px`) bold. Normal body text requires at least `4.5:1` for AA.',
    commonMistakes: [
      'Checking only headings and forgetting subtle form borders, icons, and disabled/placeholder labels (which need 3:1 for active UI components).',
      'Using bright cyan or yellow `#ffffff` buttons (`#38bdf8` on white is well below 4.5:1 for white button labels—use darker `#0284c7` / `#0369a1`!).',
    ],
    privacyNote: 'Evaluated locally in your browser.',
    faqs: [
      {
        question: 'What contrast ratio does WCAG 2.1 Level AA require?',
        answer: 'At least `4.5:1` for normal body text, and `3:1` for large text (≥ 24 px or ≥ 18.67 px bold) and active UI components/borders.',
      },
      {
        question: 'Does this handle alpha-transparent HEX colors like #0f172a80?',
        answer: 'Yes—8-digit HEX alpha values composite over the background (and white beneath) before calculating contrast.',
      },
    ],
    nextStep: 'Converting HEX into RGB/RGBA or HSL values for your stylesheet? Open the HEX to RGB Converter.',
  },
  'css-gradient-generator': {
    h1: 'CSS Gradient Generator',
    intro:
      'Hand-coding angles, color stops, and syntax differences between `linear-gradient`, `radial-gradient`, and `conic-gradient` slows down hero and card styling.',
    whatItDoes:
      'Previews live Linear, Radial, and Conic CSS gradients with customizable angle, two or three color stops, and one-click copyable CSS `background:` declarations.',
    steps: [
      'Select Linear, Radial, or Conic gradient type.',
      'Adjust Angle (degrees) and pick your Start and End stops (or enable a 3rd midpoint stop).',
      'Inspect the live preview banner and copy the generated CSS rule.',
    ],
    workedExample: {
      scenario: 'Create a diagonal 135° hero gradient from sky blue to indigo.',
      inputs: 'Type = Linear, Angle = 135°, Start = #0ea5e9, End = #6366f1',
      output: 'background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%);',
      explanation: 'Produces clean modern standard CSS supported across all modern browsers without obsolete vendor prefixes.',
    },
    methodHeading: 'Avoiding "Muddy Gray" Midpoints & Paint Cost',
    methodDetail:
      'Blending distant hues (like bright green directly to red) in standard sRGB passes through desaturated gray in the middle—adding a balanced 3rd midpoint stop keeps transitions vibrant. Also avoid animating complex multi-layered gradients continuously on huge full-viewport divs on low-end mobile GPUs.',
    useCases: [
      'Styling hero headers, feature badges, and CTA accent cards',
      'Creating subtle radial glows behind screenshots',
      'Generating conic progress ring backgrounds',
    ],
    limitsNote: 'Outputs clean standard sRGB HEX gradients compatible with virtually every browser version.',
    commonMistakes: [
      'Placing white text over a light gradient endpoint without checking contrast at the lightest stop.',
      'Forgetting `0deg` points upward (to top) while `90deg` points right (to right) in CSS.',
    ],
    privacyNote: 'Renders locally inside your browser.',
    faqs: [
      {
        question: 'Do modern browsers still need `-webkit-linear-gradient` prefixes?',
        answer: 'No. Standard `linear-gradient()`, `radial-gradient()`, and `conic-gradient()` work unprefixed across all modern desktop and mobile browsers.',
      },
      {
        question: 'Why did my two-color gradient look grayish in the middle?',
        answer: 'When interpolating opposite hues across sRGB space, the midpoint crosses near neutral gray—enable the 3rd midpoint stop with a clean intermediate hue to stay vivid.',
      },
    ],
    nextStep: 'Adding realistic elevation underneath your gradient cards? Open the CSS Box Shadow Generator.',
  },
  'css-box-shadow-generator': {
    h1: 'CSS Box Shadow Generator',
    intro:
      'Default heavy black CSS box shadows look muddy and dated—soft, natural card elevation relies on subtle vertical offset, generous blur, negative spread, and low alpha opacity.',
    whatItDoes:
      'Lets you tune horizontal/vertical offsets, blur radius, spread radius, shadow color, opacity, and `inset` mode visually with a real-time card preview and copyable CSS rule.',
    steps: [
      'Slide Horizontal (X), Vertical (Y), Blur, Spread, and Opacity until the card elevation looks right.',
      'Optionally toggle `Inset shadow` for recessed inputs or wells.',
      'Copy the generated `box-shadow:` CSS rule.',
    ],
    workedExample: {
      scenario: 'Create a soft modern card shadow.',
      inputs: 'X = 0 px, Y = 14 px, Blur = 28 px, Spread = -6 px, Opacity = 0.18, Color = #0f172a',
      output: 'box-shadow: 0px 14px 28px -6px rgba(15, 23, 42, 0.18);',
      explanation: 'Negative spread (`-6px`) keeps the shadow tucked neatly beneath the card rather than bleeding harshly off the top and sides.',
    },
    methodHeading: 'Box-Shadow Parameters & Mobile Performance',
    methodDetail:
      'CSS `box-shadow` accepts `<offset-x> <offset-y> <blur-radius> <spread-radius> <color>`. Animating `box-shadow` directly on scroll or hover triggers expensive browser repaints—prefer animating `opacity` on a pseudo-element or `transform` instead.',
    useCases: [
      'Elevating cards, popovers, dropdown menus, and sticky toolbars',
      'Creating subtle inset depth on form fields or toggle tracks',
      'Picking balanced `rgba(...)` shadow opacities without guessing',
    ],
    limitsNote: 'Preview displays over a light card canvas; remember shadows look much subtler on dark surfaces.',
    commonMistakes: [
      'Using opaque `rgba(0,0,0,0.5)` shadows that look like dark smudges instead of subtle ambient elevation.',
      'Animating `box-shadow` over 50 cards simultaneously, hurting frame rate on mobile.',
    ],
    privacyNote: 'Runs locally inside your browser.',
    faqs: [
      {
        question: 'What does negative Spread Radius do in `box-shadow`?',
        answer: 'A negative spread shrinks the shadow bounding box before blurring, tightening the glow underneath the bottom edge of a card.',
      },
      {
        question: 'How do I make an inner shadow inside an input or button?',
        answer: 'Check "Inset shadow" to prepend the `inset` keyword cleanly.',
      },
    ],
    nextStep: 'Want to compress your final CSS stylesheet before shipping? Try our CSS Minifier.',
  },
  'css-minifier': {
    h1: 'CSS Minifier',
    intro:
      'Naive regex CSS minifiers destroy stylesheets in seconds—stripping essential spaces inside `calc(100% - 2rem)` or corrupting semicolons inside `content: ";"` strings.',
    whatItDoes:
      'Minifies CSS safely using a state-machine tokenizer that removes comments, redundant whitespace, and trailing semicolons before `}` while preserving quoted strings, custom properties, and `calc()` arithmetic spacing.',
    steps: [
      'Paste CSS rules into Input Code.',
      'Click Minify Code to view compressed CSS and exact byte savings.',
      'Copy the minified stylesheet.',
    ],
    workedExample: {
      scenario: 'Compress a card stylesheet containing a `calc()` expression and comment.',
      inputs: '.card { width: calc(100% - 2rem); /* border */ border: 1px solid #e2e8f0; }',
      output: '.card{width:calc(100% - 2rem);border:1px solid #e2e8f0}',
      explanation: 'Comments and trailing `;` disappear while `100% - 2rem` keeps required spaces around `-` so `calc()` stays valid!',
    },
    methodHeading: 'Tokenizer-Safe vs. Naive Regex CSS Minification',
    methodDetail:
      'In CSS Values & Units, `+` and `-` inside `calc()` MUST be surrounded by whitespace to avoid parsing as signed dimension tokens (`100%-2rem` is invalid!). Character-by-character quote and comment scanning prevents regex bugs.',
    useCases: [
      'Inlining compact critical CSS inside `<style>` heads for faster LCP',
      'Trimming third-party snippet styles before embedding',
      'Measuring byte savings on custom CSS modules',
    ],
    limitsNote: 'Performs lossless syntactic compression rather than merging duplicate selectors or rewriting vendor rules.',
    commonMistakes: [
      'Running simple `.replace(/\\s+/g, "")` regexes that break `margin: 10px 20px` and `calc()`.',
      'Stripping spaces inside `data:image/svg+xml` URLs accidentally.',
    ],
    privacyNote: 'Stylesheets remain solely inside your browser.',
    faqs: [
      {
        question: 'Does this keep spaces inside `calc(100% - 20px)` intact?',
        answer: 'Yes—our tokenizer explicitly protects operator spacing around `+` and `-` as well as quoted string literals.',
      },
      {
        question: 'Can I reverse minified CSS back to readable lines later?',
        answer: 'Yes—paste minified CSS into our CSS Formatter anytime.',
      },
    ],
    nextStep: 'Need to unminify a compressed stylesheet for debugging? Open the CSS Formatter.',
  },
  'css-formatter': {
    h1: 'CSS Formatter',
    intro:
      'Debugging a one-line production stylesheet or cleaning up hastily pasted CSS snippets is nearly impossible until braces, `@media` queries, and declarations indent cleanly.',
    whatItDoes:
      'Pretty-prints minified or tangled CSS locally using a brace-depth formatter that preserves comments, quoted strings, and nested `@media` / `@supports` rules.',
    steps: [
      'Paste compact or unformatted CSS into Input Code.',
      'Click Format Code to indent selectors and properties cleanly.',
      'Copy the formatted stylesheet.',
    ],
    workedExample: {
      scenario: 'Expand a single-line media query and rule.',
      inputs: '@media(min-width:640px){.box{display:flex;gap:1rem}}',
      output: 'Indented `@media` block with nested `.box` rule and aligned property lines.',
      explanation: 'Tracks brace depth accurately so nested at-rules indent cleanly without breaking strings.',
    },
    methodHeading: 'String-Safe Brace Depth Formatting',
    methodDetail:
      'Walks input character by character tracking quote delimiters and `/* ... */` comments so semicolons inside `url("data:image/svg+xml;...")` never falsely insert line breaks.',
    useCases: [
      'Reading minified CSS outputs during DevTools debugging',
      'Cleaning up team stylesheets before committing',
      'Formatting CSS snippets exported from design tools',
    ],
    limitsNote: 'Formats syntactic spacing and indentation; does not lint unknown CSS property names.',
    commonMistakes: [
      'Splitting CSS naively on `;`, which shatters Base64 Data URIs inside `background: url("data:image/png;base64,...")`.',
      'Missing an unclosed `}` earlier in a file causing nested indentation drift.',
    ],
    privacyNote: 'Formatted strictly locally inside your browser.',
    faqs: [
      {
        question: 'Does formatting break `url("data:image/...")` semicolons?',
        answer: 'No. Characters inside single or double quotes are preserved verbatim without splitting.',
      },
      {
        question: 'Are CSS custom properties (`--brand-color`) preserved?',
        answer: 'Yes—CSS variables and `var(...)` expressions format cleanly.',
      },
    ],
    nextStep: 'Want to compress your formatted CSS back down? Use the CSS Minifier.',
  },
  'html-minifier': {
    h1: 'HTML Minifier',
    intro:
      'Stripping whitespace carelessly from HTML collapses intentional formatting inside `<pre>`, `<code>`, `<textarea>`, and inline `<script>`/`<style>` blocks.',
    whatItDoes:
      'Compacts HTML markup locally via a tag-aware string tokenizer that collapses inter-tag whitespace and strips HTML comments while leaving whitespace-sensitive elements intact.',
    steps: [
      'Paste HTML markup into Input Code.',
      'Click Minify Code to compress whitespace and measure byte savings.',
      'Copy the compacted HTML.',
    ],
    workedExample: {
      scenario: 'Minify an article section containing a `<pre>` code block.',
      inputs: '<section>\\n  <!-- Header -->\\n  <h2>DigiToolBay</h2>\\n  <pre>  keep   spacing</pre>\\n</section>',
      output: '<section><h2>DigiToolBay</h2><pre>  keep   spacing</pre></section>',
      explanation: 'Comments and inter-tag newlines vanish while the exact spaces inside `<pre>` remain untouched.',
    },
    methodHeading: 'Whitespace-Sensitive Element Preservation',
    methodDetail:
      'Tracks nesting depth inside `<pre>`, `<code>`, `<textarea>`, `<script>`, and `<style>` tokens purely as strings—never parsing untrusted markup into a live browser DOM.',
    useCases: [
      'Trimming HTML email templates or static landing snippets',
      'Checking uncompressed HTML payload sizes cleanly',
      'Stripping development HTML comments before embedding templates',
    ],
    limitsNote: 'Conditional IE comments (`<!--[if ...]>`) are preserved while standard comments are stripped. Inline `<script>` inside HTML is preserved verbatim rather than JS-minified (use JavaScript Minifier for JS).',
    commonMistakes: [
      'Collapsing spaces inside `<pre>` blocks and ruining ASCII alignment or code examples.',
      'Removing spaces between inline spans/links (`<a>One</a> <a>Two</a>` merging into `OneTwo`).',
    ],
    privacyNote: 'HTML strings never leave your browser and are never executed in the DOM.',
    faqs: [
      {
        question: 'Does HTML minification execute any `<script>` tags in my pasted markup?',
        answer: 'No. Our tokenizer processes HTML strictly as text strings—nothing is injected into the DOM.',
      },
      {
        question: 'Will spaces inside `<textarea>` default values get altered?',
        answer: 'No. `<textarea>`, `<pre>`, and `<code>` contents are preserved verbatim.',
      },
    ],
    nextStep: 'Need to pretty-print compact HTML for editing? Open the HTML Formatter.',
  },
  'html-formatter': {
    h1: 'HTML Formatter',
    intro:
      'Inspecting single-line CMS exports or compact email templates is frustrating—yet passing untrusted HTML through `element.innerHTML` to re-serialize it exposes your browser to live XSS script execution.',
    whatItDoes:
      'Pretty-prints minified or messy HTML cleanly using a pure string tokenizer (never live DOM parsing), handling HTML5 void tags (`<img>`, `<br>`, `<meta>`, `<link>`, `<input>`) and preserving `<pre>`/`<code>` blocks.',
    steps: [
      'Paste HTML markup into Input Code.',
      'Click Format Code to indent nested tags cleanly.',
      'Copy the readable markup.',
    ],
    workedExample: {
      scenario: 'Beautify a compact HTML block containing void `<meta>` and `<img>` elements.',
      inputs: '<div><img src="a.png" alt="A"><p>Hello</p></div>',
      output: 'Indented tree where `<img>` does not erroneously increase indentation depth for `<p>`.',
      explanation: 'Recognizes HTML5 void elements so self-closing slashes are unnecessary to keep nesting aligned.',
    },
    methodHeading: 'Zero-DOM-Execution Security & Void Elements',
    methodDetail:
      'Matches HTML comments, tags, and text nodes strictly via string tokenization, respecting HTML5 void elements (`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `param`, `source`, `track`, `wbr`) without calling `innerHTML`.',
    useCases: [
      'Cleaning up minified email newsletters or copied template blocks',
      'Inspecting DOM markup safely without triggering embedded `<img onerror>` or `<script>` handlers',
      'Indented teaching examples for HTML tutorials',
    ],
    limitsNote: 'Does not auto-repair severely broken markup with missing closing tags (`</div>` omitted).',
    commonMistakes: [
      'Using online formatters that render pasted HTML inside an un-sandboxed preview frame.',
      'Indenting unclosed `<img>` or `<br>` tags repeatedly as if they needed closing `</img>` tags.',
    ],
    privacyNote: 'Processed strictly as text strings locally—untrusted markup never executes.',
    faqs: [
      {
        question: 'Is it safe to paste third-party HTML snippets here?',
        answer: 'Yes. Because formatting uses a pure string tokenizer and writes into a plain `<textarea>`, scripts and event handlers never execute.',
      },
      {
        question: 'Does it preserve `<pre>` and `<script>` formatting?',
        answer: 'Yes—contents inside `<pre>`, `<code>`, `<textarea>`, `<script>`, and `<style>` keep their internal whitespace.',
      },
    ],
    nextStep: 'Need to escape HTML tags for safe tutorial display? Use our HTML Entity Encoder & Decoder.',
  },
  'javascript-minifier': {
    h1: 'JavaScript Minifier',
    intro:
      'Regex-based JS minifiers break immediately on template literals, division operators vs. regex literals, and ES6 arrow functions—real JavaScript compression demands an actual AST parser.',
    whatItDoes:
      'Runs genuine `Terser` AST minification directly inside your browser (with syntax error line diagnostics, dead-code compression, and local variable mangling) without executing your code via `eval()`.',
    steps: [
      'Paste ES6+ JavaScript code into Input Code.',
      'Click Minify Code to parse, compress, and mangle locally via Terser.',
      'Inspect byte savings and copy the output.',
    ],
    workedExample: {
      scenario: 'Minify a helper function.',
      inputs: 'function greetUser(userName) { const message = "Welcome to DigiToolBay, " + userName; return message.trim(); }',
      output: 'function greetUser(e){return("Welcome to DigiToolBay, "+e).trim()} (significant byte reduction)',
      explanation: 'Terser safely inlines the temporary `message` constant and shortens local parameter `userName` to `e` while preserving external function name `greetUser`.',
    },
    methodHeading: 'AST Minification vs. Obfuscation',
    methodDetail:
      'Minification removes whitespace, folds constant expressions, and shortens local variable names for bandwidth speed while keeping behavior identical. It is **not** security obfuscation—client-side secrets must never sit inside browser JavaScript regardless of minification.',
    useCases: [
      'Compressing small inline bookmarklets or standalone browser snippets',
      'Measuring exact Terser output size on utility scripts',
      'Checking syntax validity of modern ES6+ snippets locally',
    ],
    limitsNote: 'Top-level function declarations stay intact so external callers work; syntax errors report exact parser failure messages. Loaded dynamically only on this page.',
    commonMistakes: [
      'Assuming minified JS hides API keys or passwords from DevTools (it never does!).',
      'Using naive regex minifiers that break `https://` comment lookalikes or template literals.',
    ],
    privacyNote: 'JavaScript code is parsed strictly as AST data in your browser—never executed and never uploaded.',
    faqs: [
      {
        question: 'Does this support modern ES6+ syntax like `const`, arrow functions, and optional chaining?',
        answer: 'Yes—modern Terser parses full ES2022+ JavaScript syntax cleanly.',
      },
      {
        question: 'Does this execute my JavaScript code to minify it?',
        answer: 'No. Terser parses source text into an Abstract Syntax Tree (AST) without evaluating or running any code.',
      },
    ],
    nextStep: 'Also optimizing stylesheets or markup? Open our CSS Minifier or HTML Minifier.',
  },
  'hex-to-rgb-converter': {
    h1: 'HEX to RGB Converter',
    intro:
      'Design mockups give you `#0284c7`, Tailwind/CSS opacity overlays want `rgba(2, 132, 199, 0.25)`, and theming adjustments want `hsl(199, 98%, 39%)`—converting between all three cleanly avoids rounding errors.',
    whatItDoes:
      'Bidirectionally converts between 3-, 4-, 6-, and 8-digit HEX (`#RRGGBBAA`), RGB/RGBA, and HSL/HSLA with a live swatch and instant copyable CSS values.',
    steps: [
      'Type any 3-, 4-, 6-, or 8-digit HEX value—or edit Red, Green, Blue (0–255) and Alpha (0–1) channels directly.',
      'Inspect the live color swatch and synchronized HEX, RGB/RGBA, and HSL/HSLA cards.',
      'Copy the formatted readout.',
    ],
    workedExample: {
      scenario: 'Convert DigiToolBay primary blue `#0284c7` to RGB and HSL.',
      inputs: 'HEX = #0284c7',
      output: 'RGB: rgb(2, 132, 199) | HSL: hsl(199, 98%, 39%)',
      explanation: '`02` hex = 2, `84` hex = 132, `c7` hex = 199; converting to cylindrical HSL helps adjust lightness systematically.',
    },
    methodHeading: 'CSS Color Level 4 4/8-Digit Alpha HEX',
    methodDetail:
      'Modern CSS supports 8-digit `#RRGGBBAA` (and shorthand 4-digit `#RGBA`) where the final byte encodes opacity from `00` (transparent) to `FF` (opaque). Setting Alpha below `1` updates the live HEX readout automatically with the alpha pair.',
    useCases: [
      'Translating Figma HEX tokens into CSS `rgba(...)` drop shadows and overlays',
      'Inspecting 8-digit `#RRGGBBAA` alpha colors exported from design tools',
      'Converting RGB channels into HSL to tweak lightness cleanly',
    ],
    limitsNote: 'Operates in standard sRGB 8-bit space (0–255 per channel).',
    commonMistakes: [
      'Misreading 8-digit `#00000080` as invalid hex instead of 50% opaque black.',
      'Entering RGB channels above 255.',
    ],
    privacyNote: 'All color math executes locally in your browser.',
    faqs: [
      {
        question: 'What do 4-digit and 8-digit HEX codes mean in CSS?',
        answer: 'The extra digits represent Alpha transparency (`#RGBA` or `#RRGGBBAA`)—for example `#00000080` is 50% opaque black.',
      },
      {
        question: 'Can I edit RGB numbers and get the HEX code back?',
        answer: 'Yes—typing into Red, Green, Blue, or Alpha immediately updates the HEX field and HSL card.',
      },
    ],
    nextStep: 'Want to test contrast accessibility or build a full 5-color palette from this color? Try the Color Contrast Checker.',
  },
};
