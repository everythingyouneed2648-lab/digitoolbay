import type { ToolGuide } from './types';

export const CALCULATOR_GUIDES: Record<string, ToolGuide> = {
  'percentage-calculator': {
    h1: 'Percentage Calculator',
    intro:
      'Percentages come up everywhere—checking exam marks, verifying retail tax, splitting invoices, or comparing marketing budgets—yet switching between forward, ratio, and reverse percentage math often leads to decimal slip-ups.',
    whatItDoes:
      'This three-mode calculator handles all common percent questions in one interface: finding X% of Y, determining what percentage X represents out of Y, and reconstructing an original total when X equals a known Y%.',
    steps: [
      'Choose one of the three calculation modes from the Calculation Mode menu.',
      'Enter Value X and Value Y (decimals and negative values are supported where mathematically valid).',
      'Read the computed answer and exact formula expression instantly, or copy the result.',
    ],
    workedExample: {
      scenario: 'Find a 15% service fee on a $240 invoice.',
      inputs: 'Mode: "What is X% of Y?", Value X = 15, Value Y = 240',
      output: '36 (15% of 240)',
      explanation: 'Dividing 15 by 100 gives 0.15; multiplying 0.15 by 240 produces 36.',
    },
    methodHeading: 'Core Percentage Formulas',
    methodDetail:
      'Each mode maps directly to an algebraic rearrangement of part = (rate / 100) × whole. In reverse mode, dividing by zero is prevented when Y equals 0.',
    formulaCode: 'Percent of: (X / 100) × Y\nWhat percent: (X / Y) × 100\nReverse total: X / (Y / 100)',
    useCases: [
      'Calculating sales tax, VAT, or GST amounts on product quotes',
      'Converting raw test scores into percentage grades across US, UK, and Indian mark sheets',
      'Reconstructing pre-commission totals from a known net payout percentage',
    ],
    limitsNote:
      'Division by zero is blocked when Value Y equals 0 in "What percent" or "Reverse total" modes. Display values format up to 6 decimal places.',
    commonMistakes: [
      'Multiplying by 15 instead of 0.15 when calculating manually (yielding 3,600 instead of 36).',
      'Confusing "X is what % of Y" with "percentage increase from X to Y".',
    ],
    privacyNote: 'All numbers are evaluated locally in browser memory; nothing is transmitted to a server.',
    faqs: [
      {
        question: 'Can I calculate percentages larger than 100%?',
        answer: 'Yes. For example, 150% of 80 returns 120, and 150 out of 100 returns 150%.',
      },
      {
        question: 'How do I find the original number before a discount?',
        answer: 'If you paid $80 after a 20% discount, you paid 80% of the list price. Use "X is Y% of what number?" with X = 80 and Y = 80 to get 100.',
      },
      {
        question: 'Does this support decimals like 7.25%?',
        answer: 'Yes. Both Value X and Value Y accept decimal values cleanly.',
      },
    ],
    nextStep: 'Need to measure growth or decline between two numbers instead? Open the Percentage Change Calculator below.',
  },
  'percentage-change-calculator': {
    h1: 'Percentage Change Calculator',
    intro:
      'Comparing last month’s traffic, stock prices, or quarterly expenses requires measuring change relative to the starting baseline—not the ending figure.',
    whatItDoes:
      'Computes the relative percentage increase or decrease between an Initial Value and a New Value alongside the raw numeric difference and direction.',
    steps: [
      'Enter the baseline figure in Initial Value.',
      'Enter the updated figure in New Value.',
      'Inspect the signed percentage change, direction label (Increase, Decrease, or No Change), and absolute delta.',
    ],
    workedExample: {
      scenario: 'A product price rises from $120 to $156.',
      inputs: 'Initial Value = 120, New Value = 156',
      output: '+30% Increase (Absolute Difference: 36)',
      explanation: '(156 − 120) / |120| × 100 = 36 / 120 × 100 = +30%.',
    },
    methodHeading: 'Baseline Normalization Formula',
    methodDetail:
      'Percentage change always divides the difference (New − Initial) by the absolute magnitude of the Initial Value so decreases remain signed downward even for negative baselines.',
    formulaCode: 'Percentage Change = ((New - Initial) / |Initial|) × 100',
    useCases: [
      'Tracking month-over-month revenue or organic search click changes',
      'Checking supplier cost hikes or rent adjustments year over year',
      'Measuring fitness weight or utility bill reductions',
    ],
    limitsNote:
      'When Initial Value equals 0, percentage change is mathematically undefined because division by zero cannot express a relative baseline ratio.',
    commonMistakes: [
      'Assuming a +20% gain followed by a −20% drop returns to the start (100 → 120 → 96, not 100).',
      'Confusing percentage change with percentage-point differences (e.g., an interest rate moving from 4% to 6% is +2 percentage points, or a +50% relative increase).',
    ],
    privacyNote: 'Calculations run instantaneously in your browser with zero logging.',
    faqs: [
      {
        question: 'Why does the calculator block an Initial Value of 0?',
        answer: 'Because the formula divides by the starting value. Going from 0 to 50 is a +50 unit change, not a finite percentage.',
      },
      {
        question: 'What is the difference between percentage change and percentage difference?',
        answer: 'Percentage change is directional from a baseline (old → new), while percentage difference compares two symmetric values against their midpoint average.',
      },
    ],
    nextStep: 'Calculating retail markdowns or stacked promo codes? Try the Discount Calculator next.',
  },
  'discount-calculator': {
    h1: 'Discount Calculator',
    intro:
      'Retail promotions frequently layer an extra coupon percentage on top of an already marked-down price, then add sales tax, VAT, or GST at checkout—making mental math unreliable.',
    whatItDoes:
      'Calculates the sale price after a primary discount, applies an optional stacked extra discount, displays total money saved and effective discount percentage, and optionally adds tax.',
    steps: [
      'Pick your preferred display currency (USD, EUR, GBP, INR, CAD, or AUD).',
      'Enter Original Price and Primary Discount %.',
      'Optionally enter an Extra Discount % (applied sequentially to the reduced price) and Tax / GST / VAT %.',
    ],
    workedExample: {
      scenario: 'A $100 jacket is 25% off, with an extra 10% member coupon and 8% sales tax.',
      inputs: 'Original Price = 100, Primary = 25%, Extra = 10%, Tax = 8%',
      output: 'Sale Price: $67.50 | Final Total (incl. tax): $72.90 | Saved: $32.50 (32.5% effective)',
      explanation: 'First 25% off $100 leaves $75. An extra 10% off $75 subtracts $7.50, yielding $67.50. Adding 8% tax ($5.40) totals $72.90.',
    },
    methodHeading: 'Sequential (Compounded) Discount Math',
    methodDetail:
      'Store promo codes almost always apply multiplicatively rather than additively—meaning 25% off plus an extra 10% off equals a 32.5% combined markdown, not 35%. Tax is applied after discounts in most US, Canadian, Indian GST, and UK/EU VAT invoice workflows.',
    formulaCode: 'Sale = Price × (1 - d1/100) × (1 - d2/100)\nFinal = Sale × (1 + tax/100)',
    useCases: [
      'Checking Black Friday, seasonal, or clearance double-discount totals',
      'Verifying B2B wholesale trade discounts before regional GST/VAT',
      'Sanity-checking e-commerce cart calculations across currencies',
    ],
    limitsNote: 'Assumes tax applies to the discounted subtotal. Some jurisdictions calculate specific levies on pre-coupon amounts.',
    commonMistakes: [
      'Adding 25% + 10% directly to expect 35% off instead of sequential multiplication (32.5%).',
      'Applying tax before subtracting the promotional discount.',
    ],
    privacyNote: 'Runs completely locally in your browser.',
    faqs: [
      {
        question: 'Why is 20% off plus 10% off equal to 28% total instead of 30%?',
        answer: 'The second 10% applies only to the remaining 80% price (0.80 × 0.90 = 0.72), leaving 72% of the original price, which is a 28% total discount.',
      },
      {
        question: 'Can I leave Extra Discount and Tax at 0?',
        answer: 'Yes. Set either field to 0 to compute a simple single markdown.',
      },
    ],
    nextStep: 'Preparing a client quote or receipt? Build one in the Invoice Generator.',
  },
  'age-calculator': {
    h1: 'Age Calculator',
    intro:
      'Government portals, visa applications, school admissions, and competitive exams frequently require your exact chronological age as of a specific cutoff date—including exact years, months, and days.',
    whatItDoes:
      'Computes exact chronological age between a Date of Birth and Today (or any custom target date), along with total days lived, total weeks, and days remaining until your next birthday.',
    steps: [
      'Select or type your Date of Birth.',
      'Leave "Age on Date" at today’s date or adjust it to any historical or future eligibility date.',
      'Review the exact Years/Months/Days breakdown, total days, weeks, and next-birthday countdown.',
    ],
    workedExample: {
      scenario: 'Find age on 2026-11-26 for someone born on 1996-05-14.',
      inputs: 'Date of Birth = 1996-05-14, Age on Date = 2026-11-26',
      output: '30 yrs, 6 mos, 12 days (11,153 total days)',
      explanation: 'Calendar month subtraction accounts accurately for 30-day, 31-day, and leap-year February lengths between 1996 and 2026.',
    },
    methodHeading: 'Calendar Month Borrowing & Leap-Year Logic',
    methodDetail:
      'Unlike naive 365-day division, chronological age subtracts years, months, and days while borrowing the exact day count of the preceding calendar month when the target day is smaller than the birth day. Leap-day birthdays (Feb 29) align to Feb 28 in non-leap years for countdown tracking.',
    useCases: [
      'Verifying age eligibility on US, UK, Indian, or Australian exam and visa forms',
      'Finding exact age on a historical milestone or future retirement date',
      'Counting days remaining until a birthday anniversary',
    ],
    limitsNote: 'Target date must be on or after the date of birth. Computations use UTC calendar dates so local daylight-saving shifts never skew day counts by 1 day.',
    commonMistakes: [
      'Dividing total days by 365, which omits leap days (2000, 2004, ..., 2024) and produces off-by-several-days errors.',
      'Assuming a "month" is always 30 days in official chronological age checks.',
    ],
    privacyNote: 'Your date of birth never leaves your browser tab.',
    faqs: [
      {
        question: 'Does this account for leap years accurately?',
        answer: 'Yes. Total days use exact UTC calendar timestamps, so every leap day (February 29) between your birth year and target date is counted.',
      },
      {
        question: 'Can I calculate how old I will be in 2035?',
        answer: 'Yes—set "Age on Date" to any future date to preview exact chronological age on that day.',
      },
    ],
    nextStep: 'Need the span between two project milestones instead of a birth date? Use the Date Difference Calculator.',
  },
  'date-difference-calculator': {
    h1: 'Date Difference Calculator',
    intro:
      'Counting days between contract dates, billing periods, or visa stays manually across 28-, 30-, and 31-day months often introduces subtle off-by-one errors.',
    whatItDoes:
      'Calculates the exact elapsed duration between any two calendar dates in total days, calendar years/months/days, and weeks plus remainder days—with an optional inclusive end-date toggle.',
    steps: [
      'Select a Start Date and End Date.',
      'Check "Include end date (+1 day)" if both boundary dates count (common in hotel nights vs. leave days).',
      'Inspect the total day count, week breakdown, and calendar year/month/day span.',
    ],
    workedExample: {
      scenario: 'Count days in full calendar year 2026 with inclusive end date.',
      inputs: 'Start = 2026-01-01, End = 2026-12-31, Inclusive = checked',
      output: '365 days (52 weeks 1 day; 1y 0m 0d)',
      explanation: '2026 is a non-leap year; counting Jan 1 through Dec 31 inclusively totals 365 days (364 days exclusive).',
    },
    methodHeading: 'DST-Safe UTC Calendar Normalization',
    methodDetail:
      'In browser JavaScript, subtracting local Date objects across a Daylight Saving Time transition yields 23- or 25-hour days, causing Math.floor rounding bugs. This tool parses dates directly at UTC midnight so every calendar day is strictly 86,400,000 ms.',
    useCases: [
      'Counting notice periods, warranty durations, and rental lease spans',
      'Checking travel stay limits (e.g., 90/180-day travel windows)',
      'Planning editorial or software sprint timelines',
    ],
    limitsNote: 'Counts all calendar days including weekends and holidays. Use our Business Days Calculator if you need working days only.',
    commonMistakes: [
      'Mixing up exclusive duration (Dec 1 to Dec 5 = 4 nights) with inclusive duration (Dec 1 through Dec 5 = 5 workdays).',
      'Using US MM/DD/YYYY vs. UK/Indian DD/MM/YYYY manually—date inputs here display unambiguously.',
    ],
    privacyNote: 'Evaluated locally in your browser.',
    faqs: [
      {
        question: 'What happens if I put the later date first?',
        answer: 'The calculator automatically orders the two dates and notes that dates were auto-ordered rather than showing negative counts.',
      },
      {
        question: 'How do I count only Monday–Friday working days?',
        answer: 'Use the Business Days Calculator in Productivity Tools to exclude weekends and custom holidays.',
      },
    ],
    nextStep: 'Need to exclude Saturdays, Sundays, and public holidays? Switch to the Business Days Calculator.',
  },
  'average-calculator': {
    h1: 'Average Calculator',
    intro:
      'A single outlier in salaries, response times, or student marks can pull the arithmetic mean far away from what a typical observation actually looks like.',
    whatItDoes:
      'Analyzes any comma-, space-, or newline-separated number list to output Mean, Median, Mode(s), Count, Sum, Minimum, Maximum, and Range simultaneously.',
    steps: [
      'Paste or type numbers into the dataset box using commas, spaces, or line breaks.',
      'View Mean, Median, Mode, Count, Sum, Min/Max, and Range automatically.',
      'Copy the summary or clear the input for a new dataset.',
    ],
    workedExample: {
      scenario: 'Evaluate response latencies (ms): 14, 18, 22, 22, 29, 45.',
      inputs: '14, 18, 22, 22, 29, 45',
      output: 'Mean: 25 | Median: 22 | Mode: 22 | Count: 6 | Sum: 150 | Range: 31',
      explanation: 'Sum 150 / 6 = 25 mean; middle pair average (22+22)/2 = 22 median; 22 appears twice so Mode = 22.',
    },
    methodHeading: 'Mean, Median & Mode Definitions',
    methodDetail:
      'Arithmetic mean sums all values and divides by count. Median sorts values ascending and averages the two center entries for even counts. Mode reports all values tying for highest frequency (if frequency > 1).',
    formulaCode: 'Mean = Σx / n\nMedian = middle sorted value(s)\nRange = Max - Min',
    useCases: [
      'Comparing class test averages alongside the median score',
      'Inspecting API latency or CSV column outliers before reporting',
      'Finding repeated values (modes) in survey ratings',
    ],
    limitsNote: 'All entries must be finite numbers. Non-numeric text tokens trigger a clear validation message naming the offending token.',
    commonMistakes: [
      'Reporting only the mean on skewed datasets like income or page load time where median is more representative.',
      'Assuming every dataset has a mode—when all values appear once, there is no mode.',
    ],
    privacyNote: 'Datasets are processed locally in browser memory.',
    faqs: [
      {
        question: 'Can a dataset have more than one mode?',
        answer: 'Yes. Bimodal or multimodal sets display every value tied for the highest occurrence count.',
      },
      {
        question: 'Can I paste numbers directly from Excel or Google Sheets?',
        answer: 'Yes—newline- and tab-separated numbers copied from a spreadsheet column parse cleanly.',
      },
    ],
    nextStep: 'Working with full multi-column spreadsheets? Inspect them locally with our CSV Viewer.',
  },
  'ratio-calculator': {
    h1: 'Ratio Calculator',
    intro:
      'Whether scaling a 1920×1080 screen resolution down for a thumbnail, adjusting recipe ingredients, or sizing CSS containers, keeping proportions exact saves trial and error.',
    whatItDoes:
      'Operates in two modes: reducing any A : B ratio to lowest whole-number terms via Greatest Common Divisor (GCD), and solving for any missing value in an A : B = C : D proportion.',
    steps: [
      'Select either "Simplify Ratio" or "Solve Proportion".',
      'In Simplify mode, enter Term A and Term B to find the reduced ratio.',
      'In Solve Proportion mode, enter any three of A, B, C, and D and leave the unknown field blank.',
    ],
    workedExample: {
      scenario: 'Reduce a 1920×1080 display resolution to its simplest aspect ratio.',
      inputs: 'Mode: Simplify Ratio, Term A = 1920, Term B = 1080',
      output: '16 : 9 (GCD = 120, Decimal = 1.777778)',
      explanation: 'Both 1920 and 1080 divide evenly by 120: 1920/120 = 16 and 1080/120 = 9.',
    },
    methodHeading: 'Euclidean GCD & Cross-Multiplication',
    methodDetail:
      'Ratio simplification scales decimals cleanly and applies Euclid’s algorithm to divide both sides by their Greatest Common Divisor. Proportion solving rearranges A/B = C/D via cross-multiplication.',
    formulaCode: 'A : B = C : D  =>  A × D = B × C',
    useCases: [
      'Checking video and image aspect ratios (16:9, 4:3, 21:9)',
      'Scaling cooking ingredients, concrete mixes, or dilution formulas',
      'Calculating proportional widths when resizing web graphics',
    ],
    limitsNote: 'Simplify mode requires strictly positive numbers. Solve Proportion requires exactly one blank field and rejects division by zero.',
    commonMistakes: [
      'Leaving two fields blank in Solve Proportion instead of one.',
      'Confusing ratio part-to-part (1:3 means 4 total parts) with part-to-whole fractions (1/4).',
    ],
    privacyNote: 'Runs entirely in browser memory.',
    faqs: [
      {
        question: 'Can I simplify decimal ratios like 2.5 : 1.5?',
        answer: 'Yes. The simplifier scales decimals to integers before computing GCD, turning 2.5 : 1.5 into 5 : 3.',
      },
      {
        question: 'Which field can I leave blank when solving proportions?',
        answer: 'Any one of the four fields (A, B, C, or D) can be left blank.',
      },
    ],
    nextStep: 'Resizing a graphic to match a target ratio? Open the Image Resizer or Image Cropper.',
  },
  'fraction-calculator': {
    h1: 'Fraction Calculator',
    intro:
      'Working with woodworking measurements, culinary recipes, mechanical tolerances, or algebra in rounded decimals (like 0.3333 or 0.1667) introduces progressive rounding drift that exact integer fraction arithmetic eliminates completely.',
    whatItDoes:
      'Adds, subtracts, multiplies, and divides two integer fractions with arbitrary integer denominators, automatically normalizing signs to the numerator, reducing results via Greatest Common Divisor (GCD), and outputting exact improper fractions, mixed numbers, and decimals.',
    steps: [
      'Enter integer numerators and non-zero denominators for both fractions (use denominator 1 for whole integers).',
      'Choose Addition (+), Subtraction (−), Multiplication (×), or Division (÷).',
      'Read the reduced fraction, mixed number, and decimal equivalent simultaneously, or click Copy Output.',
    ],
    workedExample: {
      scenario: 'Add 3/4 inch trim and 2/5 inch shim in exact rational units.',
      inputs: 'Fraction 1 = 3/4 | Operation = + | Fraction 2 = 2/5',
      output: 'Reduced: 23/20 | Mixed Number: 1 3/20 | Decimal: 1.15',
      explanation: 'Multiplying across denominators yields LCM 20: (15 + 8) / 20 = 23/20, which simplifies into 1 whole and 3/20 remainder.',
    },
    methodHeading: 'Exact Cross-Denominator Integer Arithmetic & Sign Normalization',
    methodDetail:
      'Computations cross-multiply integer numerators and denominators (`a/b + c/d = (a*d + b*c)/(b*d)`, `a/b ÷ c/d = (a*d)/(b*c)`), move any minus sign cleanly into the numerator, and divide numerator and denominator by `gcd(|N|, |D|)` so floating-point precision loss never occurs even on repeating decimals like `1/3` or `1/7`.',
    formulaCode: 'Addition: (a/b) + (c/d) = (a×d + c×b) / (b×d)\nDivision: (a/b) ÷ (c/d) = (a×d) / (b×c)\nReduction: N/D ÷ gcd(|N|, |D|)',
    useCases: [
      'Adding imperial carpentry, piping, and CAD measurements (1/8, 3/16, 5/32 inches)',
      'Scaling fractional baking quantities accurately without decimal cup approximations',
      'Verifying Least Common Denominator (LCD) and reciprocal division steps for schoolwork',
    ],
    limitsNote: 'Inputs require integer numerators and denominators (convert decimals like 0.75 into 75/100 first); zero denominators and division by `0/X` are rejected.',
    commonMistakes: [
      'Adding numerators and denominators straight across (`1/2 + 1/3` equals `5/6`, never `2/5`).',
      'Forgetting to multiply by the reciprocal when dividing fractions (`(1/2) ÷ (1/4) = 2`, not `1/8`).',
      'Entering a denominator of 0 instead of 1 when combining a whole number like `4` (`4/1`).',
    ],
    privacyNote: 'Exact integer calculations stay inside your browser memory.',
    faqs: [
      {
        question: 'How do I enter a whole number like 5 in the Fraction Calculator?',
        answer: 'Enter 5 as the numerator and 1 as the denominator (`5/1`).',
      },
      {
        question: 'Are negative fractions supported?',
        answer: 'Yes—enter negative integers in either the numerator or denominator and sign normalization simplifies the reduced fraction cleanly.',
      },
      {
        question: 'Why does 1/3 + 1/6 output 1/2 instead of 3/6?',
        answer: 'Every result divides both numerator and denominator by their Greatest Common Divisor (GCD = 3 here), returning lowest terms automatically.',
      },
    ],
    nextStep: 'Need to convert imperial inches or millimeters instead? Open the Unit Converter or Ratio Calculator.',
  },
  'emi-calculator': {
    h1: 'EMI Calculator',
    intro:
      'Looking solely at a low monthly loan payment can hide how dramatically an extended loan tenure inflates total interest paid over 15 to 30 years.',
    whatItDoes:
      'Calculates the Equated Monthly Installment (EMI) on a reducing-balance loan, shows total interest and total repayment, and builds a year-by-year amortization breakdown across multiple global currencies.',
    steps: [
      'Select your display currency (USD, EUR, GBP, INR, CAD, or AUD).',
      'Enter Loan Principal, Annual Interest Rate (%), and Tenure in Months (e.g., 180 months = 15 years).',
      'Review monthly EMI, total interest cost, and the annual principal-vs-interest amortization table.',
    ],
    workedExample: {
      scenario: 'Estimate a 15-year (180-month) $250,000 loan at 6.8% annual interest.',
      inputs: 'Principal = 250,000, Annual Rate = 6.8%, Tenure = 180 months',
      output: 'Monthly EMI: $2,219.21 | Total Interest: $149,457.99 | Total Payment: $399,457.99',
      explanation: 'At monthly rate r = 0.068 / 12, early years pay mostly interest while later years accelerate principal payoff.',
    },
    methodHeading: 'Monthly Reducing-Balance Amortization Formula',
    methodDetail:
      'This calculator assumes interest compounds monthly on the remaining principal balance (standard reducing-balance home/auto loan convention), rather than flat-rate interest.',
    formulaCode: 'EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)\nwhere r = AnnualRate / 12 / 100, n = months',
    useCases: [
      'Comparing 15-year vs. 20-year vs. 30-year mortgage interest tradeoffs',
      'Evaluating auto or personal loan affordability before talking to lenders',
      'Checking how much principal remains after year 5 in an annual schedule',
    ],
    limitsNote:
      'Educational estimate only—excludes lender origination fees, stamp duty, property taxes, insurance, floating-rate resets, or prepayment penalties. Does not constitute personalized financial advice.',
    commonMistakes: [
      'Entering tenure in years (e.g., 15) instead of months (180).',
      'Comparing a reducing-balance loan quote directly against a flat-rate quote without adjusting.',
    ],
    privacyNote: 'Your loan figures are calculated strictly locally and never transmitted.',
    faqs: [
      {
        question: 'Does this assume monthly compounding or annual compounding?',
        answer: 'It uses monthly reducing-balance compounding (annual rate divided by 12 each month), standard for most personal, auto, and home EMIs.',
      },
      {
        question: 'What happens if the interest rate is 0%?',
        answer: 'At 0% interest, EMI cleanly divides Principal by the number of months.',
      },
    ],
    nextStep: 'Comparing borrowing cost against long-term savings returns? Try the Compound Interest Calculator.',
  },
  'compound-interest-calculator': {
    h1: 'Daily & Monthly Compound Interest Calculator',
    intro:
      'Understanding how daily vs. monthly compounding frequency and steady monthly contributions amplify returns over 10 to 30 years makes comparing high-yield savings accounts, CDs, fixed deposits, and retirement portfolios crystal clear.',
    whatItDoes:
      'Projects ending balance, total cash contributed, and compound interest earned across Daily (`365/yr`), Monthly (`12/yr`), Quarterly (`4/yr`), and Annual (`1/yr`) compounding alongside optional monthly additions and a year-by-year schedule.',
    steps: [
      'Pick a preset (`Daily Savings`, `Monthly Wealth Plan`, or `Annual Comparison`) or enter custom Principal and Monthly Contribution.',
      'Enter nominal Annual Interest Rate (%) and Duration in Years.',
      'Switch Compounding Frequency between Daily (365/yr), Monthly (12/yr), Quarterly (4/yr), and Annually (1/yr) to compare APY yield.',
    ],
    workedExample: {
      scenario: 'Compare $10,000 invested at 5.0% APR for 10 years under Daily (365/yr) vs. Annual compounding.',
      inputs: 'Principal = 10,000, Monthly Contribution = 0, APR = 5.0%, Years = 10, Compounding = Daily (365/yr)',
      output: 'Daily (365/yr): $16,486.65 (5.1267% APY) vs. Monthly: $16,470.09 vs. Annual: $16,288.95',
      explanation: 'Daily compounding converts 5.00% APR into 5.1267% Effective Annual Yield (APY), generating ~$197.70 extra over 10 years compared with annual compounding.',
    },
    methodHeading: 'Daily vs. Monthly Compounding & How Mortgage Interest Compounds',
    methodDetail:
      'Nominal APR converts into Effective Annual Yield (`APY = (1 + r/n)^n − 1`) so Daily (`n=365`), Monthly (`n=12`), Quarterly (`n=4`), and Annual (`n=1`) frequencies compare fairly. By contrast, most fixed-rate mortgages compound monthly on your remaining unpaid principal balance (or semi-annually by regulation in Canada) while paying principal down — which our companion EMI Calculator models row by row.',
    formulaCode: 'Daily Compounding (n = 365): A = P × (1 + r / 365)^(365 × t)\nEffective Annual Yield (APY): (1 + r / n)^n - 1',
    useCases: [
      'Calculating daily compound interest on high-yield savings accounts and money-market balances',
      'Comparing APY returns across Fixed Deposits (FDs), Certificates of Deposit (CDs), and index plans',
      'Testing how compounding frequency (daily vs. monthly vs. annual) affects long-term goals',
    ],
    limitsNote:
      'Models constant nominal rates before inflation, account fees, or capital gains taxes. Daily mode uses a 365-day year (some US banks compound 365/366 in leap years). Informational projection only — not personalized financial advice.',
    commonMistakes: [
      'Comparing quoted APR directly against APY without normalizing compounding frequency.',
      'Forgetting that mortgage interest accrues monthly on declining principal rather than growing savings balances.',
    ],
    privacyNote: 'All compound growth projections calculate locally inside your browser.',
    faqs: [
      {
        question: 'Does daily compounding make a huge difference compared with monthly compounding?',
        answer: 'At 7% APR over 10 years on $10,000, monthly compounding yields $20,096.61 while daily compounding (365/yr) yields $20,136.18 — a real edge of ~$39.57, though regular monthly contributions usually move the needle far more than frequency alone.',
      },
      {
        question: 'How is mortgage interest compounded compared to savings interest?',
        answer: 'Standard US/UK/Indian home loans compound monthly (`annual rate / 12`) against your remaining unpaid balance each month rather than adding to an investment balance. Use our EMI Calculator to see loan amortization.',
      },
      {
        question: 'When are monthly deposits added in this calculation?',
        answer: 'Each month compounds existing funds first and credits that period’s contribution at the end of the month.',
      },
    ],
    nextStep: 'Want to check monthly loan or mortgage amortization instead? Open our EMI Calculator.',
  },
};
