import { formatIsoDateUtc, parseIsoDateUtc } from '../validation';
import { getTimeZoneOffsetMinutes } from './converters';

// 94. Business Days Calculator
export function calculateBusinessDays(
  startIso: string,
  endIso: string,
  options: { weekendDays?: number[]; holidays?: string[]; inclusiveEnd?: boolean } = {}
): { ok: true; businessDays: number; totalCalendarDays: number; skippedWeekends: number; skippedHolidays: number } | { ok: false; error: string } {
  const start = parseIsoDateUtc(startIso);
  const end = parseIsoDateUtc(endIso);
  if (!start || !end) return { ok: false, error: 'Enter valid start and end dates (YYYY-MM-DD).' };
  if (end.getTime() < start.getTime()) return { ok: false, error: 'End date must be on or after start date.' };

  const weekendSet = new Set(options.weekendDays ?? [0, 6]);
  const holidaySet = new Set((options.holidays ?? []).map((h) => h.trim()).filter(Boolean));
  const inclusive = options.inclusiveEnd ?? true;

  let cur = new Date(start.getTime());
  const limitTime = inclusive ? end.getTime() : end.getTime() - 86_400_000;
  let businessDays = 0;
  let totalCalendarDays = 0;
  let skippedWeekends = 0;
  let skippedHolidays = 0;

  while (cur.getTime() <= limitTime) {
    totalCalendarDays++;
    const dow = cur.getUTCDay();
    const iso = formatIsoDateUtc(cur);
    if (weekendSet.has(dow)) skippedWeekends++;
    else if (holidaySet.has(iso)) skippedHolidays++;
    else businessDays++;
    cur = new Date(cur.getTime() + 86_400_000);
  }

  return { ok: true, businessDays, totalCalendarDays, skippedWeekends, skippedHolidays };
}

export function addBusinessDays(
  startIso: string,
  deltaBusinessDays: number,
  options: { weekendDays?: number[]; holidays?: string[] } = {}
): { ok: true; resultIso: string } | { ok: false; error: string } {
  const start = parseIsoDateUtc(startIso);
  if (!start) return { ok: false, error: 'Enter a valid start date.' };
  if (!Number.isInteger(deltaBusinessDays) || Math.abs(deltaBusinessDays) > 5000) {
    return { ok: false, error: 'Business days offset must be an integer between -5,000 and 5,000.' };
  }
  const weekendSet = new Set(options.weekendDays ?? [0, 6]);
  const holidaySet = new Set((options.holidays ?? []).map((h) => h.trim()).filter(Boolean));
  const step = deltaBusinessDays >= 0 ? 1 : -1;
  let remaining = Math.abs(deltaBusinessDays);
  let cur = new Date(start.getTime());

  while (remaining > 0) {
    cur = new Date(cur.getTime() + step * 86_400_000);
    if (!weekendSet.has(cur.getUTCDay()) && !holidaySet.has(formatIsoDateUtc(cur))) {
      remaining--;
    }
  }
  return { ok: true, resultIso: formatIsoDateUtc(cur) };
}

// 95. Meeting Time Overlap Finder
export interface OverlapHourRow {
  utcHour: number;
  slots: Array<{
    timeZone: string;
    localHour: number;
    formattedTime: string;
    dayOffset: number;
    isWorkingHour: boolean;
  }>;
  allWorking: boolean;
}

export function computeMeetingOverlap(
  dateIso: string,
  timeZones: string[],
  workStartHour = 9,
  workEndHour = 17
): OverlapHourRow[] {
  const baseDate = parseIsoDateUtc(dateIso) || new Date();
  const baseYear = baseDate.getUTCFullYear();
  const baseMonth = baseDate.getUTCMonth();
  const baseDay = baseDate.getUTCDate();

  const rows: OverlapHourRow[] = [];
  for (let h = 0; h < 24; h++) {
    const instant = new Date(Date.UTC(baseYear, baseMonth, baseDay, h, 0, 0));
    const slots = timeZones.map((tz) => {
      const offsetMin = getTimeZoneOffsetMinutes(instant, tz);
      const localMs = instant.getTime() + offsetMin * 60000;
      const localDt = new Date(localMs);
      const localHour = localDt.getUTCHours();
      const dayStart = Date.UTC(baseYear, baseMonth, baseDay);
      const localDayStart = Date.UTC(localDt.getUTCFullYear(), localDt.getUTCMonth(), localDt.getUTCDate());
      const dayOffset = Math.round((localDayStart - dayStart) / 86_400_000);
      const formattedTime = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(instant);
      const isWorkingHour = localHour >= workStartHour && localHour < workEndHour;
      return { timeZone: tz, localHour, formattedTime, dayOffset, isWorkingHour };
    });
    rows.push({
      utcHour: h,
      slots,
      allWorking: slots.length > 0 && slots.every((s) => s.isWorkingHour),
    });
  }
  return rows;
}

// 98. Expense Splitter (Greedy Minimum Transfer Netting)
export interface ExpenseEntry {
  payer: string;
  amount: number;
  description?: string;
}

export interface SettlementTransfer {
  from: string;
  to: string;
  amount: number;
}

export function settleExpenses(
  participants: string[],
  expenses: ExpenseEntry[]
):
  | {
      ok: true;
      totalSpent: number;
      perPersonShare: number;
      balances: Array<{ name: string; paid: number; net: number }>;
      transfers: SettlementTransfer[];
    }
  | { ok: false; error: string } {
  const uniqueNames = Array.from(new Set(participants.map((p) => p.trim()).filter(Boolean)));
  if (uniqueNames.length < 2) {
    return { ok: false, error: 'Add at least two participant names.' };
  }
  const paidMap = new Map<string, number>(uniqueNames.map((n) => [n, 0]));
  let totalSpent = 0;

  for (const exp of expenses) {
    if (!Number.isFinite(exp.amount) || exp.amount < 0) {
      return { ok: false, error: 'Expense amounts must be zero or positive numbers.' };
    }
    const payer = exp.payer.trim();
    if (!paidMap.has(payer)) {
      return { ok: false, error: `Payer "${payer}" is not in the participant list.` };
    }
    paidMap.set(payer, (paidMap.get(payer) || 0) + exp.amount);
    totalSpent += exp.amount;
  }

  const perPersonShare = totalSpent / uniqueNames.length;
  const balances = uniqueNames.map((name) => {
    const paid = paidMap.get(name) || 0;
    return { name, paid, net: Number((paid - perPersonShare).toFixed(2)) };
  });

  const debtors = balances
    .filter((b) => b.net < -0.005)
    .map((b) => ({ name: b.name, owes: -b.net }))
    .sort((a, b) => b.owes - a.owes);
  const creditors = balances
    .filter((b) => b.net > 0.005)
    .map((b) => ({ name: b.name, gets: b.net }))
    .sort((a, b) => b.gets - a.gets);

  const transfers: SettlementTransfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].owes, creditors[j].gets);
    if (amt > 0.005) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Number(amt.toFixed(2)),
      });
    }
    debtors[i].owes -= amt;
    creditors[j].gets -= amt;
    if (debtors[i].owes <= 0.005) i++;
    if (creditors[j].gets <= 0.005) j++;
  }

  return { ok: true, totalSpent, perPersonShare, balances, transfers };
}

// 99. Tip Calculator
export function calculateTip(options: {
  billSubtotal: number;
  taxAmount?: number;
  tipPercent: number;
  tipOnPreTax?: boolean;
  people?: number;
  roundPerPerson?: boolean;
}):
  | {
      ok: true;
      tipAmount: number;
      grandTotal: number;
      perPersonTotal: number;
      perPersonTip: number;
    }
  | { ok: false; error: string } {
  const { billSubtotal, taxAmount = 0, tipPercent, tipOnPreTax = true, people = 1, roundPerPerson = false } = options;
  if (billSubtotal < 0 || taxAmount < 0 || tipPercent < 0) {
    return { ok: false, error: 'Bill subtotal, tax, and tip percentage must be non-negative.' };
  }
  if (!Number.isInteger(people) || people < 1 || people > 100) {
    return { ok: false, error: 'Party size must be an integer between 1 and 100.' };
  }
  const tipBase = tipOnPreTax ? billSubtotal : billSubtotal + taxAmount;
  const tipAmount = tipBase * (tipPercent / 100);
  const rawGrandTotal = billSubtotal + taxAmount + tipAmount;
  let perPersonTotal = rawGrandTotal / people;
  if (roundPerPerson) perPersonTotal = Math.ceil(perPersonTotal);
  const grandTotal = roundPerPerson ? perPersonTotal * people : rawGrandTotal;
  const effectiveTip = roundPerPerson ? grandTotal - (billSubtotal + taxAmount) : tipAmount;
  return {
    ok: true,
    tipAmount: effectiveTip,
    grandTotal,
    perPersonTotal,
    perPersonTip: effectiveTip / people,
  };
}

// 100. Percentage-Based Salary Calculator
export function calculateSalaryRaise(
  currentAnnualSalary: number,
  raisePercent: number,
  hoursPerWeek = 40
):
  | {
      ok: true;
      newAnnual: number;
      raiseAmount: number;
      monthly: number;
      biweekly: number;
      weekly: number;
      hourly: number;
    }
  | { ok: false; error: string } {
  if (currentAnnualSalary < 0 || raisePercent < -100 || hoursPerWeek <= 0 || hoursPerWeek > 168) {
    return { ok: false, error: 'Enter valid non-negative salary, raise >= -100%, and hours per week (1–168).' };
  }
  const raiseAmount = currentAnnualSalary * (raisePercent / 100);
  const newAnnual = currentAnnualSalary + raiseAmount;
  return {
    ok: true,
    newAnnual,
    raiseAmount,
    monthly: newAnnual / 12,
    biweekly: newAnnual / 26,
    weekly: newAnnual / 52,
    hourly: newAnnual / (hoursPerWeek * 52),
  };
}
