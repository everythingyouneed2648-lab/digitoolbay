import {
  calculateAge,
  calculateAverageStats,
  calculateCompoundInterest,
  calculateDateDifference,
  calculateDiscount,
  calculateEmi,
  calculateFractions,
  calculatePercentage,
  calculatePercentageChange,
  simplifyRatio,
  solveProportion,
  type FractionOp,
  type PercentCalcMode,
} from '../../utils/tools/calculators';
import { formatIsoDateUtc, formatNumber, parseFiniteNumber } from '../../utils/validation';
import {
  createAlertBox,
  createButton,
  createCheckbox,
  createCopyButton,
  createField,
  createInput,
  createSelect,
  createStatGrid,
  createTextarea,
  el,
  trackToolEvent,
} from '../ui-helpers';

const CURRENCIES: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  CAD: 'CA$',
  AUD: 'A$',
};

function fmtMoney(n: number, code: string): string {
  const sym = CURRENCIES[code] || '$';
  return `${sym}${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
}

export function mountCalculatorTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'percentage-calculator') {
    const modeSel = createSelect([
      { value: 'percent-of', label: 'What is X% of Y?' },
      { value: 'what-percent', label: 'X is what percent of Y?' },
      { value: 'reverse-total', label: 'X is Y% of what number?' },
    ]);
    const valA = createInput('number', '15', 'Value X', { step: 'any' });
    const valB = createInput('number', '240', 'Value Y', { step: 'any' });
    const resultText = () => outputWrap.dataset.copyValue || '';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const a = parseFiniteNumber(valA.value);
      const b = parseFiniteNumber(valB.value);
      if (a === null || b === null) {
        alert.showError('Enter valid numeric values for both fields.');
        return;
      }
      const mode = modeSel.value as PercentCalcMode;
      const res = calculatePercentage(mode, a, b);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const formatted = mode === 'what-percent' ? `${formatNumber(res.value)}%` : formatNumber(res.value);
      outputWrap.dataset.copyValue = `${formatted} (${res.formula})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Result', value: formatted },
          { label: 'Formula', value: res.formula },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-3');
    grid.append(
      createField('pct-mode', 'Calculation Mode', modeSel),
      createField('pct-a', 'Value X', valA),
      createField('pct-b', 'Value Y', valB)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate', 'primary', run),
      createCopyButton(resultText, slug),
      createButton('Reset', 'secondary', () => {
        valA.value = '15';
        valB.value = '240';
        modeSel.value = 'percent-of';
        run();
      })
    );
    [modeSel, valA, valB].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'percentage-change-calculator') {
    const startInp = createInput('number', '120', 'Starting value', { step: 'any' });
    const endInp = createInput('number', '156', 'Final value', { step: 'any' });
    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const s = parseFiniteNumber(startInp.value);
      const e = parseFiniteNumber(endInp.value);
      if (s === null || e === null) {
        alert.showError('Enter both starting and final numbers.');
        return;
      }
      const res = calculatePercentageChange(s, e);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const sign = res.percentChange > 0 ? '+' : '';
      const pctLabel = `${sign}${formatNumber(res.percentChange, 4)}%`;
      const dirLabel =
        res.direction === 'increase' ? 'Increase' : res.direction === 'decrease' ? 'Decrease' : 'No Change';
      outputWrap.dataset.copyValue = `${pctLabel} (${dirLabel}, Diff: ${formatNumber(res.absoluteDiff)})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Percentage Change', value: pctLabel },
          { label: 'Direction', value: dirLabel },
          { label: 'Absolute Difference', value: formatNumber(res.absoluteDiff) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };
    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('pc-start', 'Initial Value', startInp), createField('pc-end', 'New Value', endInp));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Change', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        startInp.value = '120';
        endInp.value = '156';
        run();
      })
    );
    [startInp, endInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'discount-calculator') {
    const currSel = createSelect(Object.keys(CURRENCIES).map((c) => ({ value: c, label: `${c} (${CURRENCIES[c]})` })), 'USD');
    const priceInp = createInput('number', '100', 'Original price', { step: 'any', min: '0' });
    const discInp = createInput('number', '25', 'Discount (%)', { step: 'any', min: '0', max: '100' });
    const extraInp = createInput('number', '10', 'Extra stacked discount (%)', { step: 'any', min: '0', max: '100' });
    const taxInp = createInput('number', '8', 'Sales Tax / VAT / GST (%)', { step: 'any', min: '0', max: '100' });

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const p = parseFiniteNumber(priceInp.value);
      const d = parseFiniteNumber(discInp.value);
      const ex = parseFiniteNumber(extraInp.value) ?? 0;
      const tx = parseFiniteNumber(taxInp.value) ?? 0;
      if (p === null || d === null) {
        alert.showError('Enter valid price and discount percentage.');
        return;
      }
      const res = calculateDiscount(p, d, ex, tx);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const code = currSel.value;
      outputWrap.dataset.copyValue = `Final Total: ${fmtMoney(res.finalTotal, code)} (Saved: ${fmtMoney(res.totalDiscountAmount, code)})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Final Total (incl. tax)', value: fmtMoney(res.finalTotal, code) },
          { label: 'Sale Price (pre-tax)', value: fmtMoney(res.priceAfterExtra, code) },
          { label: 'Total Saved', value: fmtMoney(res.totalDiscountAmount, code) },
          { label: 'Effective Discount', value: `${formatNumber(res.effectiveDiscountPercent, 2)}%` },
          { label: 'Tax Amount', value: fmtMoney(res.taxAmount, code) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5');
    grid.append(
      createField('disc-curr', 'Currency', currSel),
      createField('disc-price', 'Original Price', priceInp),
      createField('disc-pct', 'Primary Discount %', discInp),
      createField('disc-extra', 'Extra Discount %', extraInp),
      createField('disc-tax', 'Tax / GST / VAT %', taxInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Price', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        priceInp.value = '100';
        discInp.value = '25';
        extraInp.value = '10';
        taxInp.value = '8';
        run();
      })
    );
    [currSel, priceInp, discInp, extraInp, taxInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'age-calculator') {
    const todayIso = formatIsoDateUtc(new Date());
    const dobInp = createInput('date', '1996-05-14');
    const targetInp = createInput('date', todayIso);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = calculateAge(dobInp.value, targetInp.value);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const ageLabel = `${res.years} yrs, ${res.months} mos, ${res.days} days`;
      outputWrap.dataset.copyValue = ageLabel;
      outputWrap.append(
        createStatGrid([
          { label: 'Exact Age', value: ageLabel },
          { label: 'Total Days', value: formatNumber(res.totalDays) },
          { label: 'Total Weeks', value: `${formatNumber(res.totalWeeks)} wks ${res.remainingDaysAfterWeeks}d` },
          { label: 'Next Birthday In', value: `${res.daysUntilNextBirthday} days` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('age-dob', 'Date of Birth', dobInp), createField('age-target', 'Age on Date', targetInp));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Age', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        dobInp.value = '1996-05-14';
        targetInp.value = todayIso;
        run();
      })
    );
    [dobInp, targetInp].forEach((n) => n.addEventListener('change', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'date-difference-calculator') {
    const startInp = createInput('date', '2026-01-01');
    const endInp = createInput('date', '2026-12-31');
    const { wrap: incWrap, input: incCb } = createCheckbox('Include end date (+1 day inclusive count)', false);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = calculateDateDifference(startInp.value, endInp.value, incCb.checked);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const span = `${res.years}y ${res.months}m ${res.days}d`;
      outputWrap.dataset.copyValue = `${res.totalDays} days (${span})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Total Days', value: formatNumber(res.totalDays) },
          { label: 'Calendar Breakdown', value: span },
          { label: 'Weeks + Days', value: `${formatNumber(res.weeks)}w ${res.remainderDays}d` },
          { label: 'Order Note', value: res.swapped ? 'Dates auto-ordered' : 'Start to End' },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    grid.append(createField('dd-start', 'Start Date', startInp), createField('dd-end', 'End Date', endInp));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Duration', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        startInp.value = '2026-01-01';
        endInp.value = '2026-12-31';
        incCb.checked = false;
        run();
      })
    );
    [startInp, endInp, incCb].forEach((n) => n.addEventListener('change', run));
    root.append(grid, el('div', 'mt-3'), incWrap, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'average-calculator') {
    const ta = createTextarea(5, 'Enter numbers separated by commas, spaces, or new lines (e.g. 12, 18, 22, 22, 35)', true);
    ta.value = '14, 18, 22, 22, 29, 45';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const res = calculateAverageStats(ta.value);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const modeStr = res.modes.length > 0 ? res.modes.map((m) => formatNumber(m)).join(', ') : 'None (all unique)';
      outputWrap.dataset.copyValue = `Mean: ${formatNumber(res.mean)}, Median: ${formatNumber(res.median)}, Mode: ${modeStr}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Mean (Average)', value: formatNumber(res.mean, 4) },
          { label: 'Median', value: formatNumber(res.median, 4) },
          { label: 'Mode', value: modeStr },
          { label: 'Count', value: formatNumber(res.count) },
          { label: 'Sum', value: formatNumber(res.sum, 4) },
          { label: 'Min / Max', value: `${formatNumber(res.min)} / ${formatNumber(res.max)}` },
          { label: 'Range', value: formatNumber(res.range, 4) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Stats', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Clear', 'secondary', () => {
        ta.value = '';
        outputWrap.innerHTML = '';
        alert.clear();
      })
    );
    ta.addEventListener('input', run);
    root.append(createField('avg-input', 'Number Dataset', ta), actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'ratio-calculator') {
    const modeSel = createSelect([
      { value: 'simplify', label: 'Simplify Ratio (A : B)' },
      { value: 'solve', label: 'Solve Proportion (A : B = C : D — leave 1 blank)' },
    ]);
    const inA = createInput('number', '1920', 'A', { step: 'any' });
    const inB = createInput('number', '1080', 'B', { step: 'any' });
    const inC = createInput('number', '1280', 'C', { step: 'any' });
    const inD = createInput('number', '', 'Leave blank to solve', { step: 'any' });
    const propBox = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    propBox.append(createField('rat-c', 'Term C', inC), createField('rat-d', 'Term D', inD));

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      propBox.classList.toggle('hidden', modeSel.value === 'simplify');

      if (modeSel.value === 'simplify') {
        const a = parseFiniteNumber(inA.value);
        const b = parseFiniteNumber(inB.value);
        if (a === null || b === null) {
          alert.showError('Enter both ratio terms A and B.');
          return;
        }
        const res = simplifyRatio(a, b);
        if (!res.ok) {
          alert.showError(res.error);
          return;
        }
        const simplified = `${formatNumber(res.left)} : ${formatNumber(res.right)}`;
        outputWrap.dataset.copyValue = simplified;
        outputWrap.append(
          createStatGrid([
            { label: 'Simplified Ratio', value: simplified },
            { label: 'Decimal (A / B)', value: formatNumber(res.decimalRatio, 6) },
            { label: 'Divisor (GCD)', value: formatNumber(res.divisor) },
          ])
        );
      } else {
        const res = solveProportion(
          parseFiniteNumber(inA.value),
          parseFiniteNumber(inB.value),
          parseFiniteNumber(inC.value),
          parseFiniteNumber(inD.value)
        );
        if (!res.ok) {
          alert.showError(res.error);
          return;
        }
        outputWrap.dataset.copyValue = `${res.solvedField} = ${formatNumber(res.value, 6)}`;
        outputWrap.append(
          createStatGrid([
            { label: `Solved ${res.solvedField}`, value: formatNumber(res.value, 6) },
          ])
        );
      }
      trackToolEvent('tool_complete', slug);
    };

    const topGrid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2');
    topGrid.append(createField('rat-a', 'Term A', inA), createField('rat-b', 'Term B', inB));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Ratio', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        inA.value = '1920';
        inB.value = '1080';
        inC.value = '1280';
        inD.value = '';
        run();
      })
    );
    [modeSel, inA, inB, inC, inD].forEach((n) => n.addEventListener('input', run));
    root.append(createField('rat-mode', 'Mode', modeSel), el('div', 'mt-4'), topGrid, el('div', 'mt-4'), propBox, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'fraction-calculator') {
    const n1 = createInput('number', '3', 'Num 1', { step: '1' });
    const d1 = createInput('number', '4', 'Den 1', { step: '1' });
    const opSel = createSelect([
      { value: '+', label: '+ Add' },
      { value: '-', label: '− Subtract' },
      { value: '*', label: '× Multiply' },
      { value: '/', label: '÷ Divide' },
    ]);
    const n2 = createInput('number', '2', 'Num 2', { step: '1' });
    const d2 = createInput('number', '5', 'Den 2', { step: '1' });

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const a1 = parseFiniteNumber(n1.value);
      const b1 = parseFiniteNumber(d1.value);
      const a2 = parseFiniteNumber(n2.value);
      const b2 = parseFiniteNumber(d2.value);
      if (a1 === null || b1 === null || a2 === null || b2 === null) {
        alert.showError('Enter integer numerators and denominators.');
        return;
      }
      const res = calculateFractions(a1, b1, opSel.value as FractionOp, a2, b2);
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const fracStr = res.denominator === 1 ? `${res.numerator}` : `${res.numerator}/${res.denominator}`;
      const mixedStr =
        res.remNumerator === 0
          ? `${res.whole}`
          : res.whole !== 0
            ? `${res.whole} ${res.remNumerator}/${res.denominator}`
            : fracStr;
      outputWrap.dataset.copyValue = `${fracStr} (${formatNumber(res.decimal, 6)})`;
      outputWrap.append(
        createStatGrid([
          { label: 'Reduced Fraction', value: fracStr },
          { label: 'Mixed Number', value: mixedStr },
          { label: 'Decimal Value', value: formatNumber(res.decimal, 6) },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-5');
    grid.append(
      createField('fr-n1', 'Numerator 1', n1),
      createField('fr-d1', 'Denominator 1', d1),
      createField('fr-op', 'Operation', opSel),
      createField('fr-n2', 'Numerator 2', n2),
      createField('fr-d2', 'Denominator 2', d2)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate Fraction', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        n1.value = '3';
        d1.value = '4';
        opSel.value = '+';
        n2.value = '2';
        d2.value = '5';
        run();
      })
    );
    [n1, d1, opSel, n2, d2].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'emi-calculator') {
    const currSel = createSelect(Object.keys(CURRENCIES).map((c) => ({ value: c, label: `${c} (${CURRENCIES[c]})` })), 'USD');
    const principalInp = createInput('number', '250000', 'Loan amount', { step: '100', min: '1' });
    const rateInp = createInput('number', '6.8', 'Annual interest %', { step: '0.1', min: '0', max: '100' });
    const tenureInp = createInput('number', '180', 'Tenure in months', { step: '1', min: '1', max: '600' });

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const p = parseFiniteNumber(principalInp.value);
      const r = parseFiniteNumber(rateInp.value);
      const t = parseFiniteNumber(tenureInp.value);
      if (p === null || r === null || t === null) {
        alert.showError('Enter loan principal, annual interest rate, and tenure in months.');
        return;
      }
      const res = calculateEmi(p, r, Math.round(t));
      if (!res.ok) {
        alert.showError(res.error);
        return;
      }
      const code = currSel.value;
      outputWrap.dataset.copyValue = `Monthly EMI: ${fmtMoney(res.monthlyEmi, code)} | Total Interest: ${fmtMoney(res.totalInterest, code)}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Monthly EMI', value: fmtMoney(res.monthlyEmi, code) },
          { label: 'Total Interest', value: fmtMoney(res.totalInterest, code) },
          { label: 'Total Payment', value: fmtMoney(res.totalPayment, code) },
          { label: 'Assumed Method', value: 'Monthly reducing balance' },
        ])
      );

      const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200');
      const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm');
      const thead = el('thead', 'bg-slate-50 font-semibold text-slate-700');
      const trH = el('tr');
      ['Year', 'Principal Paid', 'Interest Paid', 'Ending Balance'].forEach((h) =>
        trH.append(el('th', 'px-3 py-2.5', h))
      );
      thead.append(trH);
      const tbody = el('tbody', 'divide-y divide-slate-100 bg-white dtb-tabular');
      for (const row of res.schedule) {
        const tr = el('tr');
        tr.append(
          el('td', 'px-3 py-2 font-medium text-slate-900', `Year ${row.year}`),
          el('td', 'px-3 py-2 text-slate-700', fmtMoney(row.principalPaid, code)),
          el('td', 'px-3 py-2 text-slate-700', fmtMoney(row.interestPaid, code)),
          el('td', 'px-3 py-2 font-medium text-slate-900', fmtMoney(row.endingBalance, code))
        );
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      tblWrap.append(tbl);
      outputWrap.append(
        tblWrap,
        el('p', 'text-xs text-slate-500', 'Educational estimate only — does not include lender fees, taxes, insurance, or constitute personalized financial advice.')
      );
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');
    grid.append(
      createField('emi-curr', 'Currency', currSel),
      createField('emi-prin', 'Loan Principal', principalInp),
      createField('emi-rate', 'Annual Interest Rate (%)', rateInp),
      createField('emi-ten', 'Loan Tenure (Months)', tenureInp)
    );
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate EMI', 'primary', run),
      createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
      createButton('Reset', 'secondary', () => {
        principalInp.value = '250000';
        rateInp.value = '6.8';
        tenureInp.value = '180';
        run();
      })
    );
    [currSel, principalInp, rateInp, tenureInp].forEach((n) => n.addEventListener('input', run));
    root.append(grid, actions, alert.box, outputWrap);
    run();
    return;
  }

  // 10. Compound Interest Calculator
  const currSel = createSelect(Object.keys(CURRENCIES).map((c) => ({ value: c, label: `${c} (${CURRENCIES[c]})` })), 'USD');
  const prinInp = createInput('number', '10000', 'Initial principal', { step: '100', min: '0' });
  const monthlyInp = createInput('number', '250', 'Monthly contribution', { step: '10', min: '0' });
  const rateInp = createInput('number', '7', 'Annual rate (%)', { step: '0.1', min: '0', max: '100' });
  const yrsInp = createInput('number', '15', 'Years', { step: '1', min: '1', max: '100' });
  const freqSel = createSelect([
    { value: '12', label: 'Monthly (12/yr)' },
    { value: '4', label: 'Quarterly (4/yr)' },
    { value: '1', label: 'Annually (1/yr)' },
    { value: '365', label: 'Daily (365/yr)' },
  ], '12');

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    const p = parseFiniteNumber(prinInp.value);
    const m = parseFiniteNumber(monthlyInp.value) ?? 0;
    const r = parseFiniteNumber(rateInp.value);
    const y = parseFiniteNumber(yrsInp.value);
    const f = Number(freqSel.value);
    if (p === null || r === null || y === null) {
      alert.showError('Enter valid principal, annual rate, and duration.');
      return;
    }
    const res = calculateCompoundInterest(p, r, y, f, m);
    if (!res.ok) {
      alert.showError(res.error);
      return;
    }
    const code = currSel.value;
    outputWrap.dataset.copyValue = `Projected Future Value: ${fmtMoney(res.finalBalance, code)} (Interest: ${fmtMoney(res.totalInterest, code)})`;
    outputWrap.append(
      createStatGrid([
        { label: 'Future Value', value: fmtMoney(res.finalBalance, code) },
        { label: 'Total Contributed', value: fmtMoney(res.totalContributed, code) },
        { label: 'Compound Interest', value: fmtMoney(res.totalInterest, code) },
        { label: 'Compounding', value: freqSel.selectedOptions[0]?.textContent || 'Monthly' },
      ])
    );

    const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200');
    const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm');
    const thead = el('thead', 'bg-slate-50 font-semibold text-slate-700');
    const trH = el('tr');
    ['Year', 'Total Contributed', 'Interest Earned', 'Ending Balance'].forEach((h) =>
      trH.append(el('th', 'px-3 py-2.5', h))
    );
    thead.append(trH);
    const tbody = el('tbody', 'divide-y divide-slate-100 bg-white dtb-tabular');
    for (const row of res.yearlyRows) {
      const tr = el('tr');
      tr.append(
        el('td', 'px-3 py-2 font-medium text-slate-900', `Year ${row.year}`),
        el('td', 'px-3 py-2 text-slate-700', fmtMoney(row.contributed, code)),
        el('td', 'px-3 py-2 text-slate-700', fmtMoney(row.interest, code)),
        el('td', 'px-3 py-2 font-medium text-slate-900', fmtMoney(row.balance, code))
      );
      tbody.append(tr);
    }
    tbl.append(thead, tbody);
    tblWrap.append(tbl);
    outputWrap.append(
      tblWrap,
      el('p', 'text-xs text-slate-500', 'Projection assumes constant nominal return before inflation, fees, or taxes; not personalized financial advice.')
    );
    trackToolEvent('tool_complete', slug);
  };

  const grid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3');
  grid.append(
    createField('ci-curr', 'Currency', currSel),
    createField('ci-prin', 'Starting Principal', prinInp),
    createField('ci-mon', 'Monthly Contribution', monthlyInp),
    createField('ci-rate', 'Annual Interest Rate (%)', rateInp),
    createField('ci-yrs', 'Duration (Years)', yrsInp),
    createField('ci-freq', 'Compounding Frequency', freqSel)
  );
  const actions = el('div', 'mt-4 flex flex-wrap gap-2');
  actions.append(
    createButton('Calculate Growth', 'primary', run),
    createCopyButton(() => outputWrap.dataset.copyValue || '', slug),
    createButton('Reset', 'secondary', () => {
      prinInp.value = '10000';
      monthlyInp.value = '250';
      rateInp.value = '7';
      yrsInp.value = '15';
      freqSel.value = '12';
      run();
    })
  );
  [currSel, prinInp, monthlyInp, rateInp, yrsInp, freqSel].forEach((n) => n.addEventListener('input', run));
  root.append(grid, actions, alert.box, outputWrap);
  run();
}
