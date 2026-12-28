import type { ToolGuide } from './types';

export const PRODUCTIVITY_GUIDES: Record<string, ToolGuide> = {
  'pomodoro-timer': {
    h1: 'Pomodoro Timer',
    intro:
      'Many browser timers count down with naive `setInterval` ticks that fall minutes behind whenever your laptop sleeps or Chrome throttles background tabs.',
    whatItDoes:
      'Runs Focus, Short Break, and Long Break intervals using drift-free `Date.now()` target-timestamp math, customizable durations (default 25 / 5 / 15 min), completed session tracking, and an optional Web Audio chime.',
    steps: [
      'Customize Focus, Short Break, and Long Break minutes if desired.',
      'Click Start to begin a focus block (automatically advances to Short Break or every-4th Long Break when finished).',
      'Pause or Reset anytime; keep the Audio chime toggle checked for completion alerts.',
    ],
    workedExample: {
      scenario: 'Run two focused coding sprints.',
      inputs: 'Focus = 25 min, Short Break = 5 min',
      output: 'Counts down accurately even across tab switches, then plays a soft synthesized chime and cues Short Break.',
      explanation: 'Computes `endAt - Date.now()` on every tick rather than decrementing a counter, so background tab throttling never causes clock drift.',
    },
    methodHeading: 'Drift-Free Timestamp Timing & Flow Flexibility',
    methodDetail:
      'Tracks wall-clock `endAt = Date.now() + remainingMs` so even if your browser suspends background intervals for 5 minutes, waking the tab snaps immediately to true remaining time. **Productivity tip:** 25 minutes isn’t mandatory—for deep programming or writing, adjust Focus to 45 or 50 minutes when needed.',
    useCases: [
      'Structuring remote workdays, exam study blocks, and writing sprints',
      'Preventing deep-work burnout by scheduling automatic short breaks',
      'Running distraction-free timing without creating accounts or installing apps',
    ],
    limitsNote: 'Browsers require at least one user click (like clicking Start) before allowing Web Audio chimes to play—system mute or Do Not Disturb settings affect audibility.',
    commonMistakes: [
      'Forcing a jarring stop right in the peak of deep creative flow—finish your sentence/thought cleanly or widen Focus to 45–50 minutes.',
      'Opening social media during a 5-minute break and stretching it to 25 minutes.',
    ],
    privacyNote: 'Runs 100% locally in your browser with zero accounts or tracking.',
    faqs: [
      {
        question: 'Will the timer lose accuracy if I switch to another tab?',
        answer: 'No. Because remaining time is computed from `endAt - Date.now()`, switching tabs never causes cumulative drift.',
      },
      {
        question: 'Can I adjust work intervals from 25 minutes to 50 minutes?',
        answer: 'Yes—type any duration (1–120 minutes) into Focus and click Reset to load it.',
      },
    ],
    nextStep: 'Need a custom H/M/S or future-date event timer instead? Try the Countdown Timer.',
  },
  'stopwatch': {
    h1: 'Stopwatch',
    intro:
      'Timing workouts, speeches, cooking steps, or manual QA benchmarks in a browser tab requires reliable millisecond tracking and instant lap/split recording without drift.',
    whatItDoes:
      'Tracks elapsed time to hundredths of a second (`MM:SS.cs`) using `Date.now()` monotonic deltas, records unlimited Lap Time and Total Split rows, and copies results cleanly as CSV.',
    steps: [
      'Click Start to begin counting.',
      'Press Lap at each checkpoint to log both the individual Lap Time and Cumulative Total Split.',
      'Click Stop to pause, Copy Laps CSV to export splits, or Reset to clear.',
    ],
    workedExample: {
      scenario: 'Record 3 presentation rehearsal sections.',
      inputs: 'Start → Lap @ 01:12.40 → Lap @ 02:45.10 → Lap @ 03:30.00',
      output: 'Lap #1: 01:12.40 (Total 01:12.40) | Lap #2: 01:32.70 (Total 02:45.10) | Lap #3: 00:44.90 (Total 03:30.00)',
      explanation: 'Lap Time measures delta since the previous lap, while Total Split shows cumulative elapsed time.',
    },
    methodHeading: 'Timestamp-Delta Accuracy vs. Frame Counting',
    methodDetail:
      'Updates display via `requestAnimationFrame` while computing elapsed milliseconds strictly from `accumulatedMs + (Date.now() - startedAt)`, preventing frame-rate drops from slowing down the clock.',
    useCases: [
      'Timing rehearsal sections of talks, demos, or podcasts',
      'Logging interval splits for workouts, study drills, or lab benchmarks',
      'Copying CSV lap splits straight into spreadsheets',
    ],
    limitsNote: 'Closing or refreshing the browser tab clears active stopwatch state.',
    commonMistakes: [
      'Confusing individual Lap Time (split delta since last press) with Total Split (elapsed from 00:00).',
      'Refreshing the page mid-run before copying recorded laps.',
    ],
    privacyNote: 'Runs entirely locally in browser memory.',
    faqs: [
      {
        question: 'What is the difference between Lap Time and Total Split?',
        answer: 'Lap Time shows only how long that specific segment took since the last lap click; Total Split shows total elapsed time since Start.',
      },
      {
        question: 'How do I export my recorded laps?',
        answer: 'Click Copy Laps CSV to copy `Lap #,Lap Time,Total Split` lines ready for Excel or Google Sheets.',
      },
    ],
    nextStep: 'Want a timer that counts *down* to zero with an audio chime? Open the Countdown Timer.',
  },
  'countdown-timer': {
    h1: 'Countdown Timer',
    intro:
      'Sometimes you need a quick 5- or 15-minute desk timer for presentations, workouts, or kitchen prep, while other times you want a live multi-day countdown ticking steadily toward an exam, webinar, or launch deadline.',
    whatItDoes:
      'Unites two drift-free modes in one tool: a preset Quick Duration (`HH:MM:SS`) countdown timer and a live Target Future Date & Time event clock synchronized via `Date.now()` deltas with an optional Web Audio chime.',
    steps: [
      'Tap a Quick Preset (`1 min`, `5 min`, `10 min`, `15 min`, `30 min`) or enter custom Hours, Minutes, and Seconds.',
      'Alternatively, switch Countdown Mode to "Target Future Date & Time" to count down days, hours, minutes, and seconds to a calendar date.',
      'Click Start (pause, resume, or reset anytime) with optional Web Audio chime enabled.',
    ],
    workedExample: {
      scenario: 'Run a 15-minute sprint review timer or monitor a product launch date.',
      inputs: 'Mode = Quick Duration | Preset = 15 min (or Target Date 24h+ away)',
      output: 'Displays live `15:00` (or `Xd HH:MM:SS` in date mode) and plays a synthesized chime at zero.',
      explanation: 'Computes remaining time from `endTimestamp - Date.now()` on each tick rather than decrementing a naive interval counter.',
    },
    methodHeading: 'Timestamp-Delta Accuracy When Browser Tabs Sleep',
    methodDetail:
      'Modern mobile and desktop browsers aggressively throttle background `setInterval` timers to 1 tick per minute when you switch tabs. By storing the fixed target end timestamp (`Date.now() + durationMs`) instead of relying on tick count, the display snaps cleanly to exact wall-clock accuracy whenever you return.',
    useCases: [
      'Keeping lightning talks, standups, and classroom tests strictly on schedule',
      'Counting down live days and hours to upcoming release dates or ticket deadlines',
      'Running distraction-free silent or soft-chime workshop timers on tablets and phones',
    ],
    limitsNote: 'Audio chimes and visual completion require keeping this browser tab open (browsers mute closed tabs); mute/silent phone modes can silence Web Audio playback.',
    commonMistakes: [
      'Picking a past timestamp in Target Future Date mode (automatically resets cleanly to `00:00`).',
      'Putting a laptop to sleep or closing the browser tab while expecting an alarm to sound.',
    ],
    privacyNote: 'Runs strictly inside browser memory with no server heartbeat or tracking.',
    faqs: [
      {
        question: 'Can I count down to a specific date weeks away?',
        answer: 'Yes—switch Countdown Mode to "Target Future Date & Time" and select your exact future date and clock time.',
      },
      {
        question: 'Does the timer lose seconds if I open another tab?',
        answer: 'No. Because it calculates `targetTime - Date.now()`, switching back to the tab instantly displays true remaining time without cumulative drift.',
      },
      {
        question: 'Why did I not hear the end chime on iPhone or Android?',
        answer: 'Mobile browsers block audio if your hardware mute switch is on or if autoplay audio was blocked before tapping Start directly.',
      },
    ],
    nextStep: 'Need structured 25/5 focus-and-break cycles? Switch to the Pomodoro Timer or Stopwatch.',
  },
  'business-days-calculator': {
    h1: 'Business Days Calculator',
    intro:
      'When contracts, visa processing timelines, bank settlements, or shipping SLAs specify "10 business days" or you need to count business days between two dates accurately, skipping non-standard weekends and public holidays manually frequently causes ±1 day scheduling mistakes.',
    whatItDoes:
      'Operates in two modes: counting exact working business days between two calendar dates (breaking down total calendar days, skipped weekends, and skipped holidays), and adding or subtracting N business days from any start date—with selectable weekend schedules and custom regional holiday exclusions.',
    steps: [
      'Select "Count Business Days Between Dates" or "Add / Subtract Business Days from Start Date" (or click a quick preset).',
      'Choose Start Date and End Date (or enter a positive/negative business-day offset).',
      'Pick your regional Weekend Pattern (Saturday & Sunday, Friday & Saturday, or Sunday Only) and paste any `YYYY-MM-DD` public holidays.',
    ],
    workedExample: {
      scenario: 'Count business days between dates or project +10 working days from Monday 2026-11-30.',
      inputs: 'Mode = Add/Subtract | Start = 2026-11-30 | Offset = +10 | Weekend = Sat & Sun',
      output: 'Target Business Date: 2026-12-14 (skips Dec 5–6 and Dec 12–13)',
      explanation: 'Skips 4 weekend days across two workweeks and lands cleanly on Monday December 14, 2026.',
    },
    methodHeading: 'Count Working Days Across Global Workweeks & Holidays',
    methodDetail:
      'Public holidays vary widely across US federal observances, UK bank holidays, Indian state calendars, Canadian provincial dates, and Middle Eastern Fri–Sat workweeks. Rather than applying hidden country assumptions, this tool computes pure UTC calendar traversal against your chosen weekend mask and pasted `YYYY-MM-DD` holiday dates.',
    useCases: [
      'Counting working business days between two contract, sprint, or invoice dates',
      'Projecting +5, +10, or +30 business-day SLA shipping and bank settlement dates',
      'Counting workdays under Friday–Saturday or 6-day Monday–Saturday schedules',
    ],
    limitsNote: 'Add/Subtract offsets support up to ±5,000 business days. Review the "Include end date" toggle in count mode so day-1 boundaries match your agreement.',
    commonMistakes: [
      'Forgetting whether your contract counts the start/end date inclusively or exclusively when both fall on weekdays.',
      'Assuming public holidays in New York automatically match London, Toronto, Sydney, or Bengaluru.',
    ],
    privacyNote: 'Dates, schedules, and holiday lists remain strictly locally in your browser.',
    faqs: [
      {
        question: 'How do I count business days between two dates excluding public holidays?',
        answer: 'Keep Mode on "Count Business Days Between Dates", pick your Start and End dates, and paste your regional holiday dates as `YYYY-MM-DD` (comma or line separated) into Custom Holidays.',
      },
      {
        question: 'Why aren’t public holidays hardcoded automatically?',
        answer: 'Holidays differ by country, state, bank vs. federal calendar, and industry—explicitly entering your exact dates ensures transparent accuracy with zero hidden surprises.',
      },
      {
        question: 'Can I count backward using negative business days?',
        answer: 'Yes—switch to "Add / Subtract Business Days" and enter a negative number like `-10` to find a deadline start date.',
      },
    ],
    nextStep: 'Need total calendar days including every weekend and holiday? Switch to the Date Difference Calculator.',
  },
  'meeting-time-overlap-finder': {
    h1: 'Meeting Time Overlap Finder',
    intro:
      'Scheduling a call across New York, London, and Bengaluru—or San Francisco, Berlin, and Sydney—frequently triggers awkward early-morning mistakes, cross-midnight date confusion, and seasonal DST mismatches.',
    whatItDoes:
      'Compares up to three (or five via custom zones) global IANA cities simultaneously across a 24-hour UTC grid for any chosen calendar date, highlighting shared working hours and flagging `(+1d)` / `(-1d)` next-day shifts.',
    steps: [
      'Select the target Meeting Date (important so Daylight Saving rules match that exact week!).',
      'Set your desired Workday Start and Workday End hours (default 9 AM – 5 PM local).',
      'Choose participant IANA time zones and scan the green highlighted "Overlap" rows.',
    ],
    workedExample: {
      scenario: 'Find 9 AM – 5 PM overlap across New York (`America/New_York`), London (`Europe/London`), and India (`Asia/Kolkata`) on 2026-11-26.',
      inputs: 'New York + London + Kolkata, 09:00–17:00 window',
      output: 'No triple overlap inside strict 9–5 (London 9 AM = NY 4 AM; NY 9 AM = Kolkata 7:30 PM); expanding End to 20 (8 PM) reveals clean 14:00–15:00 UTC overlap!',
      explanation: 'Visualizing all 24 hours makes cross-continental compromises (like 9 AM NY / 2 PM London / 7:30 PM IST) immediately obvious.',
    },
    methodHeading: 'DST-Aware Multi-City Grid & Cross-Midnight Badges',
    methodDetail:
      'Evaluates `Intl.DateTimeFormat` offsets independently for every UTC hour on your selected date rather than assuming static offsets, surfacing `(+1d)` whenever late evening in the Americas already crosses midnight into the next day in Asia-Pacific.',
    useCases: [
      'Finding humane standup slots for distributed US–Europe–India engineering teams',
      'Preventing off-by-one-day mistakes when scheduling calls between US West Coast and Australia/Japan',
      'Checking upcoming DST transition weeks before sending recurring calendar invites',
    ],
    limitsNote: 'Checks working-hour windows uniformly across selected zones; widen Workday Start/End slightly when linking Americas with Asia-Pacific.',
    commonMistakes: [
      'Assuming a 9 AM–5 PM triple overlap exists between California, London, and Tokyo without flexible windows.',
      'Forgetting that "Tuesday 8 PM Los Angeles" is already "Wednesday morning" in Sydney and Tokyo.',
    ],
    privacyNote: 'Evaluated locally in your browser.',
    faqs: [
      {
        question: 'What do the `(+1d)` and `(-1d)` tags mean?',
        answer: 'They show that the participant’s local clock has already crossed midnight into the next calendar day (`+1d`) or remains on the previous calendar day (`-1d`) relative to the selected date.',
      },
      {
        question: 'Why does changing the Meeting Date sometimes shift the overlap?',
        answer: 'North America, Europe, and Australia start and end Daylight Saving Time on different dates, shifting relative hour gaps temporarily by 1 hour.',
      },
    ],
    nextStep: 'Want a live ticking board of global cities right now? Open the World Clock.',
  },
  'world-clock': {
    h1: 'World Clock',
    intro:
      'Remote teams, international freelancers, and global support desks frequently double-check what time it is right now in partner offices without hunting through cluttered ad-heavy time websites.',
    whatItDoes:
      'Displays live ticking clocks, dates, and exact UTC offsets across major global cities (`New York`, `London`, `Berlin`, `Kolkata`, `Tokyo`, `Sydney`), lets you pin any major IANA city, and toggles cleanly between 12-hour and 24-hour formats.',
    steps: [
      'View current live local times and UTC offsets across pinned global hubs.',
      'Pick any additional city from "Add City / IANA Zone" and click Add Clock (or remove cities with `×`).',
      'Toggle "Use 24-hour clock" whenever preferred.',
    ],
    workedExample: {
      scenario: 'Compare current London vs. Mumbai vs. New York UTC offsets.',
      inputs: 'Default pinned board',
      output: 'Live synced second-by-second times showing `UTC-05:00`, `UTC+00:00`, `UTC+01:00`, `UTC+05:30`, `UTC+09:00`, `UTC+11:00`.',
      explanation: 'Reflects active winter/summer Daylight Saving offsets automatically based on your device clock and browser IANA database.',
    },
    methodHeading: 'UTC Offset & System Clock Dependency',
    methodDetail:
      'Formats `new Date()` continuously using `Intl.DateTimeFormat` with explicit IANA zone identifiers. Accuracy relies on your device’s own system clock being set accurately.',
    useCases: [
      'Keeping a clean second-monitor global reference for distributed teammates',
      'Checking market opening hours across New York, London, and Tokyo',
      'Confirming whether a city is currently observing standard vs. daylight saving offset',
    ],
    limitsNote: 'Pinned clocks reset to defaults if you refresh the page; relies on your operating system clock for exact current UTC time.',
    commonMistakes: [
      'Confusing UK `GMT` (`UTC+0`) with summer `BST` (`UTC+1`), or forgetting Australia’s southern-hemisphere DST runs October–April.',
      'Relying on an outdated system clock when traveling across time zones.',
    ],
    privacyNote: 'Runs strictly locally using your browser clock.',
    faqs: [
      {
        question: 'How is UTC different from GMT?',
        answer: 'For everyday scheduling they align at `00:00` offset, though UTC is the modern atomic standard and London shifts from GMT (`UTC+0`) to BST (`UTC+1`) during summer.',
      },
      {
        question: 'Can I switch between AM/PM and 24-hour military time?',
        answer: 'Yes—check or uncheck "Use 24-hour clock" anytime.',
      },
    ],
    nextStep: 'Need to convert a specific *future* meeting time between two zones? Open the Time Zone Converter.',
  },
  'invoice-generator': {
    h1: 'Invoice Generator',
    intro:
      'Freelancers and small consultants often just need to prepare a clean, itemized PDF invoice in minutes without registering for bloated subscription accounting platforms.',
    whatItDoes:
      'Builds a customizable generic invoice in your browser with multi-currency symbols (`USD`, `EUR`, `GBP`, `INR`, `CAD`, `AUD`), unlimited line items, discount and tax percentages, live totals, and one-click Print / Save as PDF.',
    steps: [
      'Enter Invoice #, Issue Date, Currency, From (your details), and Bill To (client details).',
      'Edit or add line items (`Description`, `Qty`, `Unit Rate`) and optional Discount % / Tax %.',
      'Click Print / Save as PDF and choose "Save as PDF" in your browser print dialog.',
    ],
    workedExample: {
      scenario: 'Prepare a 2-item consulting invoice.',
      inputs: '10 hrs @ $85 + 1 audit @ $250, 0% discount, 0% tax',
      output: 'Subtotal: $1,100.00 | Total Due: $1,100.00 formatted cleanly for print/PDF.',
      explanation: '`@media print` CSS automatically hides site headers, footers, and action buttons so only your clean invoice prints.',
    },
    methodHeading: 'Generic Template Scope & Regional Tax Compliance',
    methodDetail:
      'Produces a general-purpose itemized invoice layout. **Legal compliance note:** Formal statutory tax invoices vary sharply by country (for example, VAT registration numbers in the UK/EU, GSTIN/HSN codes and IGST/CGST splits in India, or local tax rules in US/Canada/Australia). Always verify mandatory legal disclosures with a local accountant before issuing official tax invoices.',
    useCases: [
      'Creating quick generic freelance project bills or client estimates',
      'Printing clean multi-currency receipts via browser Save-as-PDF with zero cloud storage',
      'Calculating itemized subtotals, discounts, and flat tax lines accurately',
    ],
    limitsNote: 'Does not generate country-specific statutory e-invoice XML/QR tax filings (such as Indian GST e-Invoice IRN or EU PEPPOL). Discount applies before tax.',
    commonMistakes: [
      'Forgetting to add your payment instructions, due date, or required tax ID inside the From/Bill To boxes.',
      'Assuming one generic template automatically meets mandatory VAT/GST statutory tax-invoice rules worldwide.',
    ],
    privacyNote: 'Client names, rates, and billing details stay 100% locally in your browser tab.',
    faqs: [
      {
        question: 'How do I download the invoice as a PDF file?',
        answer: 'Click "Print / Save as PDF" and select "Save as PDF" as the destination in Chrome, Edge, Safari, or Firefox.',
      },
      {
        question: 'Does this save my client invoices on DigiToolBay servers?',
        answer: 'No. Nothing is transmitted or saved remotely—save your resulting PDF directly to your computer.',
      },
    ],
    nextStep: 'Need to spell out the final invoice amount in words? Open the Number to Words Converter.',
  },
  'expense-splitter': {
    h1: 'Expense Splitter',
    intro:
      'After a weekend trip or shared dinner where three different friends paid for gas, groceries, and tickets, figuring out who owes whom without writing six confusing back-and-forth payments is surprisingly tricky.',
    whatItDoes:
      'Accepts multiple participants and multi-payer expense lines (`Name: Amount`), calculates total spend and equal per-person share, and runs a greedy balance-netting algorithm to emit the minimum number of settlement transfers.',
    steps: [
      'List all Participants separated by commas (for example, `Alex, Priya, Sam`).',
      'Enter each paid expense as `Name: Amount` on its own line.',
      'Read the Minimum Settlement Plan and click Copy Settlement Plan to share in your group chat.',
    ],
    workedExample: {
      scenario: 'Three friends split $150 total where Alex paid $90, Priya paid $45, and Sam paid $15.',
      inputs: 'Participants: Alex, Priya, Sam | Expenses: Alex: 90, Priya: 45, Sam: 15',
      output: 'Equal Share: $50.00 | Transfers Needed: 2 (Sam pays Alex $35.00; Priya pays Alex $5.00)',
      explanation: 'Net balances (+40 Alex, -5 Priya, -35 Sam) settle cleanly in just 2 transfers instead of 6 pairwise reimbursements.',
    },
    methodHeading: 'Greedy Minimum-Transfer Netting Algorithm',
    methodDetail:
      'Computes each person’s net balance (`paid - equalShare`), separates debtors from creditors, and greedily matches the largest remaining debtor with the largest creditor—reducing N-person bills down to at most `N − 1` transfers.',
    useCases: [
      'Settling weekend group trips, road trips, and Airbnb stays without installing an app',
      'Balancing shared roommate utility and grocery bills monthly',
      'Splitting multi-payer team lunches cleanly',
    ],
    limitsNote: 'Splits total group spend equally across all listed participants; for restaurant meals where you only want to split one bill + tip evenly, use our Tip Calculator.',
    commonMistakes: [
      'Listing someone in an expense line whose name is missing or misspelled compared to the Participants box.',
      'Including a participant who didn’t attend part of the trip when computing an equal split.',
    ],
    privacyNote: 'Group expenses remain strictly inside your browser.',
    faqs: [
      {
        question: 'Can one person have multiple expense lines?',
        answer: 'Yes—list `Alex: 40` and `Alex: 50` on separate lines and both amounts sum under Alex automatically.',
      },
      {
        question: 'Why does it show fewer transfers than I expected?',
        answer: 'Netting offsets reciprocal debts automatically so nobody pays someone who also owes them.',
      },
    ],
    nextStep: 'Calculating gratuity and equal splits on a single restaurant check? Open our Tip Calculator.',
  },
  'tip-calculator': {
    h1: 'Tip Calculator',
    intro:
      'Splitting a restaurant bill among friends often sparks the same two debates: should the tip percentage apply *before* or *after* sales tax, and how do we split fairly without shortchanging the server via downward rounding?',
    whatItDoes:
      'Calculates gratuity, grand total, and per-person split with a toggle to calculate tips strictly on the pre-tax food subtotal (standard US/Canadian etiquette) or post-tax total, quick percentage buttons, and optional round-up per person.',
    steps: [
      'Enter Bill Subtotal and optional Tax Amount.',
      'Click a preset (`10%`, `15%`, `18%`, `20%`, `25%`) or type a custom Tip %.',
      'Set Split Between (number of guests) and toggle pre-tax calculation or per-person round-up.',
    ],
    workedExample: {
      scenario: 'Split an $84.50 dinner ($6.76 tax) evenly between 2 guests with an 18% pre-tax tip.',
      inputs: 'Subtotal = 84.50, Tax = 6.76, Tip = 18%, Pre-tax = ON, People = 2',
      output: 'Total Tip: $15.21 | Grand Total: $106.47 | Per Person: $53.24',
      explanation: '18% of $84.50 equals $15.21 (avoiding tipping on top of the $6.76 tax).',
    },
    methodHeading: 'Pre-Tax Subtotal vs. International Tipping Norms',
    methodDetail:
      'Tipping etiquette varies globally: 15%–20%+ pre-tax is customary in the US and Canada; 10%–12.5% discretionary or included service charge is common in the UK; round-ups or 5%–10% in parts of Europe/India (check whether a service charge is already included on the receipt!).',
    useCases: [
      'Splitting group restaurant bills accurately on mobile at the table',
      'Checking whether a pre-printed "suggested tip" on a receipt was calculated on post-tax totals',
      'Rounding per-person shares cleanly when splitting cash',
    ],
    limitsNote: 'Always inspect your restaurant receipt first to confirm a mandatory large-party gratuity (e.g., 18% auto-service charge) was not already added.',
    commonMistakes: [
      'Accidentally double-tipping on top of an automatic service charge already printed on the bill.',
      'Calculating percentage on top of government sales tax when intending a pre-tax tip.',
    ],
    privacyNote: 'Evaluated locally in your browser.',
    faqs: [
      {
        question: 'Should tips be calculated before or after tax?',
        answer: 'Standard tipping etiquette in the US and Canada calculates tips on the pre-tax subtotal—keep "Calculate tip on pre-tax subtotal only" checked for that behavior.',
      },
      {
        question: 'What does "Round per-person total up" do?',
        answer: 'It rounds each person’s share up to the next whole dollar/currency unit so everyone pays an easy round number.',
      },
    ],
    nextStep: 'Splitting multiple bills paid by different people on a trip? Open the Expense Splitter.',
  },
  'percentage-based-salary-calculator': {
    h1: 'Percentage-Based Salary Calculator',
    intro:
      'When evaluating a job offer or an annual appraisal raise (e.g., "8% hike"), seeing how that translates across annual, monthly, biweekly, and hourly rates—plus planning budget buckets like 50/30/20—gives immediate clarity.',
    whatItDoes:
      'Computes your new gross annual salary after a percentage raise or adjustment alongside monthly and hourly equivalents (based on your weekly hours), and breaks monthly gross pay into customizable percentage budget allocations.',
    steps: [
      'Choose Currency and enter Current Annual Salary, Raise (%), and Hours / Week.',
      'Optionally customize Needs %, Wants %, and Savings % (defaults to 50 / 30 / 20).',
      'Review updated Annual, Raise Amount, Monthly, Hourly, and allocation readouts.',
    ],
    workedExample: {
      scenario: 'Evaluate an 8% raise on a $75,000 salary working 40 hours/week.',
      inputs: 'Current = 75,000, Raise = 8%, Hours/Week = 40',
      output: 'New Annual Gross: $81,000.00 | Raise: +$6,000.00 | Monthly: $6,750.00 | Hourly: $38.94',
      explanation: 'Divides $81,000 by `40 × 52 = 2,080` annual work hours to derive the gross hourly rate.',
    },
    methodHeading: 'Gross Pay Math vs. Net Take-Home Pay',
    methodDetail:
      'Hourly equivalent divides annual gross by `hoursPerWeek × 52`. **Important caveat:** all outputs reflect **gross pre-tax salary**—local income tax brackets, social security/NI/PF deductions, health premiums, and unpaid PTO materially reduce actual net take-home pay.',
    useCases: [
      'Comparing an annual salary offer against an hourly contractor rate',
      'Estimating monthly gross cash-flow impact of a 5%–15% appraisal hike',
      'Drafting a rough 50/30/20 percentage savings plan before detailed tax budgeting',
    ],
    limitsNote: 'Does not model country- or state-specific income tax brackets, pension/401(k)/EPF withholdings, or paid time off adjustments. Not personalized financial or tax advice.',
    commonMistakes: [
      'Dividing annual salary by 8,760 hours in a year instead of ~2,080 working hours.',
      'Budgeting rent or EMI payments from *gross* monthly pay instead of *net* after-tax take-home pay.',
    ],
    privacyNote: 'Salary figures remain strictly in browser memory.',
    faqs: [
      {
        question: 'How does the calculator convert annual salary to an hourly rate?',
        answer: 'It divides your new annual salary by `Hours/Week × 52 weeks` (for example, 2,080 hours for a 40-hour week).',
      },
      {
        question: 'Can I model a pay cut or partial hours adjustment?',
        answer: 'Yes—enter a negative percentage (e.g., `-10`) in Raise (%) to model a 10% reduction.',
      },
    ],
    nextStep: 'Planning a loan payment or investment contribution from your updated salary? Check our EMI Calculator or Compound Interest Calculator.',
  },
};
