import { parseIsoDateUtc } from '../validation';

// 1. Percentage Calculator (3 modes)
export type PercentCalcMode = 'percent-of' | 'what-percent' | 'reverse-total';

export function calculatePercentage(
  mode: PercentCalcMode,
  a: number,
  b: number
): { ok: true; value: number; formula: string } | { ok: false; error: string } {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return { ok: false, error: 'Enter valid numeric values.' };
  }
  if (mode === 'percent-of') {
    const val = (a / 100) * b;
    return { ok: true, value: val, formula: `(${a} / 100) × ${b} = ${val}` };
  }
  if (mode === 'what-percent') {
    if (b === 0) return { ok: false, error: 'The base total (Y) cannot be zero when dividing.' };
    const val = (a / b) * 100;
    return { ok: true, value: val, formula: `(${a} / ${b}) × 100 = ${val}%` };
  }
  if (b === 0) return { ok: false, error: 'Percentage (Y%) cannot be zero in reverse calculation.' };
  const val = a / (b / 100);
  return { ok: true, value: val, formula: `${a} / (${b} / 100) = ${val}` };
}

// 2. Percentage Change Calculator
export function calculatePercentageChange(
  initialValue: number,
  finalValue: number
):
  | {
      ok: true;
      percentChange: number;
      absoluteDiff: number;
      direction: 'increase' | 'decrease' | 'no-change';
    }
  | { ok: false; error: string } {
  if (!Number.isFinite(initialValue) || !Number.isFinite(finalValue)) {
    return { ok: false, error: 'Enter valid starting and ending numbers.' };
  }
  if (initialValue === 0) {
    return { ok: false, error: 'Starting value cannot be 0 because percentage change divides by the baseline.' };
  }
  const absoluteDiff = finalValue - initialValue;
  const percentChange = (absoluteDiff / Math.abs(initialValue)) * 100;
  const direction = absoluteDiff > 0 ? 'increase' : absoluteDiff < 0 ? 'decrease' : 'no-change';
  return { ok: true, percentChange, absoluteDiff, direction };
}

// 3. Discount Calculator
export function calculateDiscount(
  originalPrice: number,
  discountPercent: number,
  extraDiscountPercent = 0,
  taxPercent = 0
):
  | {
      ok: true;
      priceAfterPrimary: number;
      priceAfterExtra: number;
      totalDiscountAmount: number;
      effectiveDiscountPercent: number;
      taxAmount: number;
      finalTotal: number;
    }
  | { ok: false; error: string } {
  if (originalPrice < 0 || discountPercent < 0 || discountPercent > 100 || extraDiscountPercent < 0 || extraDiscountPercent > 100 || taxPercent < 0 || taxPercent > 100) {
    return { ok: false, error: 'Price must be non-negative and percentages must be between 0 and 100.' };
  }
  const priceAfterPrimary = originalPrice * (1 - discountPercent / 100);
  const priceAfterExtra = priceAfterPrimary * (1 - extraDiscountPercent / 100);
  const totalDiscountAmount = originalPrice - priceAfterExtra;
  const effectiveDiscountPercent = originalPrice > 0 ? (totalDiscountAmount / originalPrice) * 100 : 0;
  const taxAmount = priceAfterExtra * (taxPercent / 100);
  const finalTotal = priceAfterExtra + taxAmount;
  return {
    ok: true,
    priceAfterPrimary,
    priceAfterExtra,
    totalDiscountAmount,
    effectiveDiscountPercent,
    taxAmount,
    finalTotal,
  };
}

// 4. Age Calculator
export function calculateAge(
  birthIso: string,
  targetIso: string
):
  | {
      ok: true;
      years: number;
      months: number;
      days: number;
      totalDays: number;
      totalWeeks: number;
      remainingDaysAfterWeeks: number;
      totalHours: number;
      daysUntilNextBirthday: number;
    }
  | { ok: false; error: string } {
  const birth = parseIsoDateUtc(birthIso);
  const target = parseIsoDateUtc(targetIso);
  if (!birth || !target) {
    return { ok: false, error: 'Please provide valid calendar dates (YYYY-MM-DD).' };
  }
  if (target.getTime() < birth.getTime()) {
    return { ok: false, error: 'Target date cannot be earlier than the date of birth.' };
  }

  let years = target.getUTCFullYear() - birth.getUTCFullYear();
  let months = target.getUTCMonth() - birth.getUTCMonth();
  let days = target.getUTCDate() - birth.getUTCDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0)).getUTCDate();
    months -= 1;
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const msPerDay = 86_400_000;
  const totalDays = Math.round((target.getTime() - birth.getTime()) / msPerDay);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;
  const totalHours = totalDays * 24;

  // Next birthday calculation (handling Feb 29 cleanly)
  const bMonth = birth.getUTCMonth();
  const bDay = birth.getUTCDate();
  const makeBirthday = (yr: number) => {
    const d = new Date(Date.UTC(yr, bMonth, bDay));
    if (bMonth === 1 && bDay === 29 && d.getUTCMonth() !== 1) {
      return new Date(Date.UTC(yr, 1, 28));
    }
    return d;
  };
  let nextBday = makeBirthday(target.getUTCFullYear());
  if (nextBday.getTime() <= target.getTime()) {
    nextBday = makeBirthday(target.getUTCFullYear() + 1);
  }
  const daysUntilNextBirthday = Math.round((nextBday.getTime() - target.getTime()) / msPerDay);

  return {
    ok: true,
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalHours,
    daysUntilNextBirthday,
  };
}

// 5. Date Difference Calculator
export function calculateDateDifference(
  startIso: string,
  endIso: string,
  inclusive = false
):
  | {
      ok: true;
      swapped: boolean;
      years: number;
      months: number;
      days: number;
      totalDays: number;
      weeks: number;
      remainderDays: number;
      weekdays: number;
      weekendDays: number;
    }
  | { ok: false; error: string } {
  const d1 = parseIsoDateUtc(startIso);
  const d2 = parseIsoDateUtc(endIso);
  if (!d1 || !d2) {
    return { ok: false, error: 'Enter valid start and end dates.' };
  }
  const swapped = d2.getTime() < d1.getTime();
  const start = swapped ? d2 : d1;
  let end = swapped ? d1 : d2;

  const msPerDay = 86_400_000;
  let totalDays = Math.round((end.getTime() - start.getTime()) / msPerDay);
  if (inclusive) {
    totalDays += 1;
    end = new Date(end.getTime() + msPerDay);
  }

  let years = end.getUTCFullYear() - start.getUTCFullYear();
  let months = end.getUTCMonth() - start.getUTCMonth();
  let days = end.getUTCDate() - start.getUTCDate();
  if (days < 0) {
    const prevMonthLastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0)).getUTCDate();
    months -= 1;
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let weekdays = 0;
  let weekendDays = 0;
  const cursor = new Date(start.getTime());
  for (let i = 0; i < totalDays; i++) {
    const dow = cursor.getUTCDay();
    if (dow === 0 || dow === 6) weekendDays++;
    else weekdays++;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return {
    ok: true,
    swapped,
    years,
    months,
    days,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainderDays: totalDays % 7,
    weekdays,
    weekendDays,
  };
}

// 6. Average Calculator
export function calculateAverageStats(rawInput: string):
  | {
      ok: true;
      count: number;
      sum: number;
      mean: number;
      median: number;
      modes: number[];
      min: number;
      max: number;
      range: number;
      stdDevPop: number;
      stdDevSample: number;
    }
  | { ok: false; error: string } {
  const normalized = rawInput.includes('\n') && !rawInput.includes(', ')
    ? rawInput.replace(/(\d),(\d{3})(?=\D|$)/g, '$1$2')
    : rawInput;
  const tokens = normalized
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return { ok: false, error: 'Enter at least one number separated by commas, spaces, or new lines.' };
  }
  const nums: number[] = [];
  for (const tok of tokens) {
    const n = Number(tok);
    if (!Number.isFinite(n)) {
      return { ok: false, error: `"${tok}" is not a valid finite number.` };
    }
    nums.push(n);
  }
  const sorted = [...nums].sort((a, b) => a - b);
  const count = nums.length;
  const sum = nums.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const n of nums) {
    const f = (freq.get(n) || 0) + 1;
    freq.set(n, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v).sort((a, b) => a - b) : [];

  const sqDiffSum = nums.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const stdDevPop = Math.sqrt(sqDiffSum / count);
  const stdDevSample = count > 1 ? Math.sqrt(sqDiffSum / (count - 1)) : 0;

  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  return { ok: true, count, sum, mean, median, modes, min, max, range: max - min, stdDevPop, stdDevSample };
}

// 7. Ratio Calculator
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyRatio(
  a: number,
  b: number
): { ok: true; left: number; right: number; divisor: number; decimalRatio: number } | { ok: false; error: string } {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
    return { ok: false, error: 'Both ratio terms must be positive numbers.' };
  }
  // Support up to 4 decimal places by scaling cleanly
  const scale = 10000;
  const ia = Math.round(a * scale);
  const ib = Math.round(b * scale);
  const d = gcd(ia, ib);
  return {
    ok: true,
    left: ia / d,
    right: ib / d,
    divisor: d / scale,
    decimalRatio: a / b,
  };
}

export function solveProportion(
  a: number | null,
  b: number | null,
  c: number | null,
  d: number | null
): { ok: true; solvedField: 'A' | 'B' | 'C' | 'D'; value: number } | { ok: false; error: string } {
  const entries: Array<['A' | 'B' | 'C' | 'D', number | null]> = [
    ['A', a],
    ['B', b],
    ['C', c],
    ['D', d],
  ];
  const missing = entries.filter(([, v]) => v === null);
  if (missing.length !== 1) {
    return { ok: false, error: 'Leave exactly one of the four fields (A, B, C, or D) blank to solve.' };
  }
  const target = missing[0][0];
  if (target === 'A') {
    if (d === 0) return { ok: false, error: 'D cannot be zero.' };
    return { ok: true, solvedField: 'A', value: (b! * c!) / d! };
  }
  if (target === 'B') {
    if (c === 0) return { ok: false, error: 'C cannot be zero.' };
    return { ok: true, solvedField: 'B', value: (a! * d!) / c! };
  }
  if (target === 'C') {
    if (b === 0) return { ok: false, error: 'B cannot be zero.' };
    return { ok: true, solvedField: 'C', value: (a! * d!) / b! };
  }
  if (a === 0) return { ok: false, error: 'A cannot be zero.' };
  return { ok: true, solvedField: 'D', value: (b! * c!) / a! };
}

// 8. Fraction Calculator
export type FractionOp = '+' | '-' | '*' | '/';

export function calculateFractions(
  n1: number,
  d1: number,
  op: FractionOp,
  n2: number,
  d2: number
):
  | {
      ok: true;
      numerator: number;
      denominator: number;
      whole: number;
      remNumerator: number;
      decimal: number;
    }
  | { ok: false; error: string } {
  if (![n1, d1, n2, d2].every(Number.isInteger)) {
    return { ok: false, error: 'Enter whole integer values for numerators and denominators.' };
  }
  if (d1 === 0 || d2 === 0) {
    return { ok: false, error: 'Denominator cannot be zero.' };
  }
  if (op === '/' && n2 === 0) {
    return { ok: false, error: 'Cannot divide by a zero fraction.' };
  }
  let resN = 0;
  let resD = 1;
  if (op === '+') {
    resN = n1 * d2 + n2 * d1;
    resD = d1 * d2;
  } else if (op === '-') {
    resN = n1 * d2 - n2 * d1;
    resD = d1 * d2;
  } else if (op === '*') {
    resN = n1 * n2;
    resD = d1 * d2;
  } else {
    resN = n1 * d2;
    resD = d1 * n2;
  }
  if (resD < 0) {
    resN = -resN;
    resD = -resD;
  }
  const common = resN === 0 ? resD : gcd(resN, resD);
  const numerator = resN / common;
  const denominator = resD / common;
  const whole = numerator < 0 ? Math.ceil(numerator / denominator) : Math.floor(numerator / denominator);
  const remNumerator = Math.abs(numerator % denominator);
  return {
    ok: true,
    numerator,
    denominator,
    whole,
    remNumerator,
    decimal: numerator / denominator,
  };
}

// 9. EMI Calculator
export interface EmiYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
):
  | {
      ok: true;
      monthlyEmi: number;
      totalPayment: number;
      totalInterest: number;
      schedule: EmiYearRow[];
    }
  | { ok: false; error: string } {
  if (!Number.isFinite(principal) || principal <= 0) {
    return { ok: false, error: 'Loan principal must be greater than zero.' };
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    return { ok: false, error: 'Annual interest rate must be between 0% and 100%.' };
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1 || tenureMonths > 600) {
    return { ok: false, error: 'Loan tenure must be between 1 and 600 months.' };
  }

  const r = annualRatePercent / 12 / 100;
  const monthlyEmi =
    r === 0
      ? principal / tenureMonths
      : (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = totalPayment - principal;

  let balance = principal;
  const schedule: EmiYearRow[] = [];
  let yrPrincipal = 0;
  let yrInterest = 0;
  for (let m = 1; m <= tenureMonths; m++) {
    const interest = balance * r;
    const principalPart = Math.min(balance, monthlyEmi - interest);
    balance = Math.max(0, balance - principalPart);
    yrPrincipal += principalPart;
    yrInterest += interest;
    if (m % 12 === 0 || m === tenureMonths) {
      schedule.push({
        year: Math.ceil(m / 12),
        principalPaid: yrPrincipal,
        interestPaid: yrInterest,
        endingBalance: balance,
      });
      yrPrincipal = 0;
      yrInterest = 0;
    }
  }

  return { ok: true, monthlyEmi, totalPayment, totalInterest, schedule };
}

// 10. Compound Interest Calculator
export function calculateCompoundInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  compoundingPerYear: number,
  monthlyContribution = 0
):
  | {
      ok: true;
      finalBalance: number;
      totalContributed: number;
      totalInterest: number;
      yearlyRows: Array<{ year: number; contributed: number; interest: number; balance: number }>;
    }
  | { ok: false; error: string } {
  if (principal < 0 || monthlyContribution < 0) {
    return { ok: false, error: 'Principal and contributions cannot be negative.' };
  }
  if (annualRatePercent < 0 || annualRatePercent > 100) {
    return { ok: false, error: 'Annual rate must be between 0% and 100%.' };
  }
  if (!Number.isFinite(years) || years <= 0 || years > 100) {
    return { ok: false, error: 'Investment duration must be between 0.1 and 100 years.' };
  }
  if (![1, 4, 12, 365].includes(compoundingPerYear)) {
    return { ok: false, error: 'Invalid compounding frequency.' };
  }

  // Monthly step simulation using equivalent effective monthly rate derived from nominal APR & compounding frequency
  const nominal = annualRatePercent / 100;
  const effectiveAnnual = Math.pow(1 + nominal / compoundingPerYear, compoundingPerYear) - 1;
  const monthlyRate = Math.pow(1 + effectiveAnnual, 1 / 12) - 1;

  const totalMonths = Math.round(years * 12);
  let balance = principal;
  let totalContributed = principal;
  const yearlyRows: Array<{ year: number; contributed: number; interest: number; balance: number }> = [];

  for (let m = 1; m <= totalMonths; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    totalContributed += monthlyContribution;
    if (m % 12 === 0 || m === totalMonths) {
      yearlyRows.push({
        year: Math.ceil(m / 12),
        contributed: totalContributed,
        interest: balance - totalContributed,
        balance,
      });
    }
  }

  return {
    ok: true,
    finalBalance: balance,
    totalContributed,
    totalInterest: balance - totalContributed,
    yearlyRows,
  };
}
