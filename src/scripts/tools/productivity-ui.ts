import { formatUtcOffsetLabel, getTimeZoneOffsetMinutes, MAJOR_TIMEZONES } from '../../utils/tools/converters';
import {
  addBusinessDays,
  calculateBusinessDays,
  calculateSalaryRaise,
  calculateTip,
  computeMeetingOverlap,
  settleExpenses,
} from '../../utils/tools/productivity';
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

function playSoftChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.52);
  } catch {
    // ignore audio blocks
  }
}

function fmtClockMs(ms: number, withMs = false): string {
  const safe = Math.max(0, ms);
  const totalSec = Math.floor(safe / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const base = h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (!withMs) return base;
  const cs = Math.floor((safe % 1000) / 10);
  return `${base}.${String(cs).padStart(2, '0')}`;
}

export function mountProductivityTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  if (slug === 'pomodoro-timer') {
    const workInp = createInput('number', '25', 'Focus minutes', { min: '1', max: '120' });
    const shortInp = createInput('number', '5', 'Short break', { min: '1', max: '60' });
    const longInp = createInput('number', '15', 'Long break', { min: '1', max: '90' });
    const { wrap: chimeW, input: chimeCb } = createCheckbox('Play gentle Web Audio chime on completion', true);

    let phase: 'focus' | 'short' | 'long' = 'focus';
    let remainingMs = 25 * 60 * 1000;
    let endAt: number | null = null;
    let completedFocus = 0;
    let timerId: number | null = null;

    const phaseLbl = el('p', 'text-xs font-bold uppercase tracking-wider text-sky-700', 'Focus Session');
    const clockDisplay = el('p', 'mt-2 text-5xl sm:text-6xl font-extrabold text-slate-900 dtb-mono', '25:00');
    const countLbl = el('p', 'mt-2 text-xs text-slate-500', 'Completed focus sessions: 0');
    const card = el('div', 'rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center');
    card.append(phaseLbl, clockDisplay, countLbl);

    const getPhaseMs = (p: typeof phase) => {
      const m = p === 'focus' ? Number(workInp.value) || 25 : p === 'short' ? Number(shortInp.value) || 5 : Number(longInp.value) || 15;
      return Math.max(1, m) * 60 * 1000;
    };

    const syncDisplay = () => {
      if (endAt !== null) {
        remainingMs = Math.max(0, endAt - Date.now());
        if (remainingMs === 0) {
          endAt = null;
          if (timerId) clearInterval(timerId);
          timerId = null;
          if (chimeCb.checked) playSoftChime();
          if (phase === 'focus') {
            completedFocus++;
            countLbl.textContent = `Completed focus sessions: ${completedFocus}`;
            phase = completedFocus % 4 === 0 ? 'long' : 'short';
          } else {
            phase = 'focus';
          }
          phaseLbl.textContent = phase === 'focus' ? 'Focus Session' : phase === 'short' ? 'Short Break' : 'Long Break';
          remainingMs = getPhaseMs(phase);
          alert.showSuccess('Interval finished! Ready for next block.');
          trackToolEvent('tool_complete', slug);
        }
      }
      clockDisplay.textContent = fmtClockMs(remainingMs);
    };

    const start = () => {
      alert.clear();
      if (endAt !== null) return;
      endAt = Date.now() + remainingMs;
      timerId = window.setInterval(syncDisplay, 250);
    };
    const pause = () => {
      if (endAt !== null) {
        remainingMs = Math.max(0, endAt - Date.now());
        endAt = null;
      }
      if (timerId) clearInterval(timerId);
      timerId = null;
      syncDisplay();
    };
    const reset = (newPhase: typeof phase = phase) => {
      pause();
      phase = newPhase;
      phaseLbl.textContent = phase === 'focus' ? 'Focus Session' : phase === 'short' ? 'Short Break' : 'Long Break';
      remainingMs = getPhaseMs(phase);
      syncDisplay();
    };

    const modeRow = el('div', 'flex flex-wrap justify-center gap-2');
    modeRow.append(
      createButton('Focus', 'secondary', () => reset('focus')),
      createButton('Short Break', 'secondary', () => reset('short')),
      createButton('Long Break', 'secondary', () => reset('long'))
    );
    const ctrlRow = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    ctrlRow.append(
      createButton('Start', 'primary', start),
      createButton('Pause', 'secondary', pause),
      createButton('Reset', 'secondary', () => reset(phase))
    );
    const grid = el('div', 'mt-4 grid grid-cols-3 gap-3');
    grid.append(createField('pom-w', 'Focus (min)', workInp), createField('pom-s', 'Short Break', shortInp), createField('pom-l', 'Long Break', longInp));
    root.append(modeRow, el('div', 'mt-4'), card, ctrlRow, grid, el('div', 'mt-3'), chimeW, alert.box);
    return;
  }

  if (slug === 'stopwatch') {
    let accumulatedMs = 0;
    let startedAt: number | null = null;
    let rafId: number | null = null;
    const laps: Array<{ num: number; lapMs: number; totalMs: number }> = [];
    let lastLapTotal = 0;

    const clock = el('p', 'text-5xl sm:text-6xl font-extrabold text-slate-900 dtb-mono text-center py-6 rounded-2xl border border-slate-200 bg-slate-50', '00:00.00');
    const lapsWrap = el('div', 'mt-4 space-y-2');

    const getElapsed = () => (startedAt === null ? accumulatedMs : accumulatedMs + (Date.now() - startedAt));
    const tick = () => {
      clock.textContent = fmtClockMs(getElapsed(), true);
      if (startedAt !== null) rafId = requestAnimationFrame(tick);
    };

    const renderLaps = () => {
      lapsWrap.innerHTML = '';
      if (laps.length === 0) return;
      const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200');
      const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm dtb-mono');
      const thead = el('thead', 'bg-slate-50 font-sans font-semibold text-slate-700');
      const hr = el('tr');
      ['Lap #', 'Lap Time', 'Total Split'].forEach((h) => hr.append(el('th', 'px-3 py-2', h)));
      thead.append(hr);
      const tbody = el('tbody', 'divide-y divide-slate-100 bg-white');
      [...laps].reverse().forEach((l) => {
        const tr = el('tr');
        tr.append(
          el('td', 'px-3 py-2 font-bold', `#${l.num}`),
          el('td', 'px-3 py-2', fmtClockMs(l.lapMs, true)),
          el('td', 'px-3 py-2', fmtClockMs(l.totalMs, true))
        );
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      tblWrap.append(tbl);
      lapsWrap.append(tblWrap);
    };

    const actions = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    actions.append(
      createButton('Start', 'primary', () => {
        if (startedAt !== null) return;
        startedAt = Date.now();
        tick();
      }),
      createButton('Lap', 'secondary', () => {
        const tot = getElapsed();
        if (tot <= 0) return;
        laps.push({ num: laps.length + 1, lapMs: tot - lastLapTotal, totalMs: tot });
        lastLapTotal = tot;
        renderLaps();
      }),
      createButton('Stop', 'secondary', () => {
        if (startedAt !== null) {
          accumulatedMs += Date.now() - startedAt;
          startedAt = null;
        }
        if (rafId) cancelAnimationFrame(rafId);
        tick();
      }),
      createButton('Reset', 'secondary', () => {
        startedAt = null;
        accumulatedMs = 0;
        lastLapTotal = 0;
        laps.length = 0;
        if (rafId) cancelAnimationFrame(rafId);
        clock.textContent = '00:00.00';
        renderLaps();
      }),
      createCopyButton(() => laps.map((l) => `Lap ${l.num},${fmtClockMs(l.lapMs, true)},${fmtClockMs(l.totalMs, true)}`).join('\n'), slug, 'Copy Laps CSV')
    );
    root.append(clock, actions, lapsWrap);
    return;
  }

  if (slug === 'countdown-timer') {
    const modeSel = createSelect([
      { value: 'duration', label: 'Quick Duration (Hours / Minutes / Seconds)' },
      { value: 'date', label: 'Target Future Date & Time' },
    ]);
    const hInp = createInput('number', '0', 'Hours', { min: '0', max: '999' });
    const mInp = createInput('number', '5', 'Minutes', { min: '0', max: '59' });
    const sInp = createInput('number', '0', 'Seconds', { min: '0', max: '59' });
    const targetDt = createInput('datetime-local', new Date(Date.now() + 86400000).toISOString().slice(0, 16));
    const { wrap: chimeW, input: chimeCb } = createCheckbox('Play sound when countdown hits 00:00', true);

    const durBox = el('div', 'grid grid-cols-3 gap-3');
    durBox.append(createField('ct-h', 'Hours', hInp), createField('ct-m', 'Minutes', mInp), createField('ct-s', 'Seconds', sInp));
    const dtBox = el('div', 'hidden');
    dtBox.append(createField('ct-dt', 'Target Local Date & Time', targetDt));

    const display = el('p', 'text-4xl sm:text-5xl font-extrabold text-slate-900 dtb-mono text-center py-6 rounded-2xl border border-slate-200 bg-slate-50', '05:00');
    let remainingMs = 5 * 60 * 1000;
    let endAt: number | null = null;
    let timerId: number | null = null;

    const formatRemaining = (ms: number) => {
      const days = Math.floor(ms / 86_400_000);
      const rest = ms % 86_400_000;
      return days > 0 ? `${days}d ${fmtClockMs(rest)}` : fmtClockMs(ms);
    };

    const sync = () => {
      if (endAt !== null) {
        remainingMs = Math.max(0, endAt - Date.now());
        if (remainingMs === 0) {
          endAt = null;
          if (timerId) clearInterval(timerId);
          timerId = null;
          if (chimeCb.checked) playSoftChime();
          alert.showSuccess('Countdown reached zero!');
          trackToolEvent('tool_complete', slug);
        }
      }
      display.textContent = formatRemaining(remainingMs);
    };

    const loadFromInputs = () => {
      alert.clear();
      if (modeSel.value === 'duration') {
        const ms = ((Number(hInp.value) || 0) * 3600 + (Number(mInp.value) || 0) * 60 + (Number(sInp.value) || 0)) * 1000;
        remainingMs = Math.max(0, ms);
      } else {
        const t = new Date(targetDt.value).getTime();
        if (Number.isNaN(t)) return alert.showError('Select a valid future date and time.');
        remainingMs = Math.max(0, t - Date.now());
      }
      display.textContent = formatRemaining(remainingMs);
    };

    modeSel.addEventListener('change', () => {
      durBox.classList.toggle('hidden', modeSel.value !== 'duration');
      dtBox.classList.toggle('hidden', modeSel.value !== 'date');
      loadFromInputs();
    });

    const actions = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    actions.append(
      createButton('Start', 'primary', () => {
        if (endAt !== null) return;
        if (remainingMs <= 0) loadFromInputs();
        if (remainingMs <= 0) return alert.showError('Set a duration or future time greater than 0.');
        endAt = Date.now() + remainingMs;
        timerId = window.setInterval(sync, 250);
      }),
      createButton('Pause', 'secondary', () => {
        if (endAt !== null) {
          remainingMs = Math.max(0, endAt - Date.now());
          endAt = null;
        }
        if (timerId) clearInterval(timerId);
        timerId = null;
        sync();
      }),
      createButton('Reset', 'secondary', () => {
        endAt = null;
        if (timerId) clearInterval(timerId);
        timerId = null;
        loadFromInputs();
      })
    );
    [hInp, mInp, sInp, targetDt].forEach((n) => n.addEventListener('change', loadFromInputs));
    root.append(createField('ct-mode', 'Countdown Mode', modeSel), el('div', 'mt-3'), durBox, dtBox, el('div', 'mt-4'), display, actions, el('div', 'mt-3'), chimeW, alert.box);
    return;
  }

  if (slug === 'business-days-calculator') {
    const modeSel = createSelect([
      { value: 'between', label: 'Count Business Days Between Two Dates' },
      { value: 'add', label: 'Add / Subtract Business Days From Start Date' },
    ]);
    const today = formatIsoDateUtc(new Date());
    const startInp = createInput('date', today);
    const endInp = createInput('date', formatIsoDateUtc(new Date(Date.now() + 14 * 86_400_000)));
    const offsetInp = createInput('number', '10', 'e.g. 10 or -5', { step: '1' });
    const weekendSel = createSelect([
      { value: '0,6', label: 'Saturday & Sunday (Global Default)' },
      { value: '5,6', label: 'Friday & Saturday' },
      { value: '0', label: 'Sunday Only (6-day week)' },
    ]);
    const holTa = createTextarea(2, 'Optional holiday dates YYYY-MM-DD (comma or newline separated)', true);
    const { wrap: incW, input: incCb } = createCheckbox('Include end date when counting range', true);

    const endWrap = createField('bd-end', 'End Date', endInp);
    const offWrap = createField('bd-off', 'Business Days (+/-)', offsetInp);
    offWrap.classList.add('hidden');

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      modeSel.value === 'between' ? endWrap.classList.remove('hidden') : endWrap.classList.add('hidden');
      modeSel.value === 'add' ? offWrap.classList.remove('hidden') : offWrap.classList.add('hidden');
      const weekendDays = weekendSel.value.split(',').map(Number);
      const holidays = holTa.value.split(/[\s,;]+/).filter(Boolean);

      if (modeSel.value === 'between') {
        const res = calculateBusinessDays(startInp.value, endInp.value, {
          weekendDays,
          holidays,
          inclusiveEnd: incCb.checked,
        });
        if (!res.ok) return alert.showError(res.error);
        outputWrap.dataset.copyValue = `${res.businessDays} business days`;
        outputWrap.append(
          createStatGrid([
            { label: 'Business Days', value: formatNumber(res.businessDays) },
            { label: 'Total Calendar Days', value: formatNumber(res.totalCalendarDays) },
            { label: 'Weekend Days Skipped', value: formatNumber(res.skippedWeekends) },
            { label: 'Holidays Skipped', value: formatNumber(res.skippedHolidays) },
          ])
        );
      } else {
        const res = addBusinessDays(startInp.value, Number(offsetInp.value), { weekendDays, holidays });
        if (!res.ok) return alert.showError(res.error);
        outputWrap.dataset.copyValue = res.resultIso;
        outputWrap.append(createStatGrid([{ label: 'Target Business Date', value: res.resultIso }]));
      }
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    grid.append(createField('bd-mode', 'Mode', modeSel), createField('bd-start', 'Start Date', startInp), endWrap, offWrap, createField('bd-wk', 'Weekend Pattern', weekendSel));
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Calculate', 'primary', run), createCopyButton(() => outputWrap.dataset.copyValue || '', slug));
    [modeSel, startInp, endInp, offsetInp, weekendSel, incCb].forEach((n) => n.addEventListener('change', run));
    root.append(grid, el('div', 'mt-3'), createField('bd-hol', 'Custom Holidays (YYYY-MM-DD)', holTa), el('div', 'mt-2'), incW, actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'meeting-time-overlap-finder') {
    const dateInp = createInput('date', formatIsoDateUtc(new Date()));
    const tzDefaults = ['America/New_York', 'Europe/London', 'Asia/Kolkata'];
    const tzSelectors = tzDefaults.map((def, i) =>
      createSelect(
        [{ value: '', label: '(Unused slot)' }, ...MAJOR_TIMEZONES.map((z) => ({ value: z.id, label: z.label }))],
        def || (i === 0 ? 'UTC' : '')
      )
    );
    const startHInp = createInput('number', '9', 'Work start hour (0–23)', { min: '0', max: '23' });
    const endHInp = createInput('number', '17', 'Work end hour (1–24)', { min: '1', max: '24' });

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const activeZones = tzSelectors.map((s) => s.value).filter(Boolean);
      if (activeZones.length < 2) return alert.showError('Select at least two time zones to compare overlap.');
      const ws = Math.max(0, Math.min(23, Number(startHInp.value) || 9));
      const we = Math.max(ws + 1, Math.min(24, Number(endHInp.value) || 17));
      const rows = computeMeetingOverlap(dateInp.value, activeZones, ws, we);
      const overlapCount = rows.filter((r) => r.allWorking).length;

      outputWrap.append(
        createStatGrid([
          { label: 'Compared Zones', value: String(activeZones.length) },
          { label: 'Shared Working Hours', value: `${overlapCount} hour(s)` },
        ])
      );

      const tblWrap = el('div', 'overflow-x-auto rounded-xl border border-slate-200 max-h-96');
      const tbl = el('table', 'min-w-full divide-y divide-slate-200 text-left text-xs');
      const thead = el('thead', 'bg-slate-50 font-semibold text-slate-700 sticky top-0');
      const hr = el('tr');
      hr.append(el('th', 'px-3 py-2', 'UTC'), ...activeZones.map((tz) => el('th', 'px-3 py-2', tz.split('/')[1]?.replace('_', ' ') || tz)), el('th', 'px-3 py-2', 'Status'));
      thead.append(hr);
      const tbody = el('tbody', 'divide-y divide-slate-100 bg-white dtb-mono');
      for (const r of rows) {
        const tr = el('tr', r.allWorking ? 'bg-emerald-50/70' : '');
        tr.append(el('td', 'px-3 py-2 font-semibold text-slate-700', `${String(r.utcHour).padStart(2, '0')}:00`));
        for (const s of r.slots) {
          const dayTag = s.dayOffset > 0 ? ' (+1d)' : s.dayOffset < 0 ? ' (-1d)' : '';
          tr.append(
            el(
              'td',
              `px-3 py-2 ${s.isWorkingHour ? 'text-emerald-800 font-semibold' : 'text-slate-400'}`,
              `${s.formattedTime}${dayTag}`
            )
          );
        }
        tr.append(el('td', `px-3 py-2 font-sans font-semibold ${r.allWorking ? 'text-emerald-700' : 'text-slate-400'}`, r.allWorking ? 'Overlap' : '—'));
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      tblWrap.append(tbl);
      outputWrap.append(tblWrap);
      trackToolEvent('tool_complete', slug);
    };

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    grid.append(
      createField('mt-date', 'Meeting Date', dateInp),
      createField('mt-ws', 'Workday Start (0–23)', startHInp),
      createField('mt-we', 'Workday End (1–24)', endHInp)
    );
    const zGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3');
    tzSelectors.forEach((sel, idx) => zGrid.append(createField(`mt-tz-${idx}`, `Participant ${idx + 1} Zone`, sel)));
    [dateInp, startHInp, endHInp, ...tzSelectors].forEach((n) => n.addEventListener('change', run));
    root.append(grid, zGrid, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'world-clock') {
    const pinned = ['America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
    const addSel = createSelect(MAJOR_TIMEZONES.map((z) => ({ value: z.id, label: z.label })), 'America/Los_Angeles');
    const { wrap: h24W, input: h24Cb } = createCheckbox('Use 24-hour clock', false);
    const cardsGrid = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3');

    const renderClocks = () => {
      const now = new Date();
      cardsGrid.innerHTML = '';
      pinned.forEach((tz, idx) => {
        const timeStr = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: !h24Cb.checked,
        }).format(now);
        const dateStr = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).format(now);
        const offset = formatUtcOffsetLabel(getTimeZoneOffsetMinutes(now, tz));

        const card = el('div', 'rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-2');
        const info = el('div');
        info.append(
          el('p', 'text-xs font-semibold uppercase tracking-wider text-slate-500', `${tz} (${offset})`),
          el('p', 'mt-1 text-2xl font-extrabold text-slate-900 dtb-mono', timeStr),
          el('p', 'mt-0.5 text-xs text-slate-600', dateStr)
        );
        const rm = createButton('×', 'secondary', () => {
          if (pinned.length <= 1) return;
          pinned.splice(idx, 1);
          renderClocks();
        });
        card.append(info, rm);
        cardsGrid.append(card);
      });
    };

    const tickId = window.setInterval(renderClocks, 1000);
    const obs = new MutationObserver(() => {
      if (!document.body.contains(cardsGrid)) {
        clearInterval(tickId);
        obs.disconnect();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });

    const topRow = el('div', 'flex flex-wrap items-end gap-3');
    topRow.append(
      createField('wc-add', 'Add City / IANA Zone', addSel),
      createButton('Add Clock', 'primary', () => {
        if (!pinned.includes(addSel.value)) pinned.push(addSel.value);
        renderClocks();
      }),
      h24W
    );
    root.append(topRow, cardsGrid);
    renderClocks();
    return;
  }

  if (slug === 'invoice-generator') {
    const disclaimer = el(
      'div',
      'rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 no-print',
      'Generates a generic, print-ready invoice layout in your browser. Verify regional tax-invoice rules (e.g., VAT, GST, IRS) before formal tax filing.'
    );
    const currSel = createSelect([
      { value: '$', label: 'USD ($)' },
      { value: '€', label: 'EUR (€)' },
      { value: '£', label: 'GBP (£)' },
      { value: '₹', label: 'INR (₹)' },
      { value: 'CA$', label: 'CAD (CA$)' },
      { value: 'A$', label: 'AUD (A$)' },
    ]);
    const fromTa = createTextarea(2, 'Your Business / Freelancer Name & Details');
    fromTa.value = 'Your Business Name\nCity, Country';
    const toTa = createTextarea(2, 'Client Name & Billing Details');
    toTa.value = 'Client Company\nBilling Contact';
    const invNo = createInput('text', 'INV-2026-001');
    const invDate = createInput('date', formatIsoDateUtc(new Date()));
    const taxInp = createInput('number', '0', 'Tax %', { min: '0', max: '100', step: '0.1' });
    const discInp = createInput('number', '0', 'Discount %', { min: '0', max: '100', step: '0.1' });
    const items: Array<{ desc: string; qty: number; rate: number }> = [
      { desc: 'Web Engineering & Consulting', qty: 10, rate: 85 },
      { desc: 'Technical SEO Audit', qty: 1, rate: 250 },
    ];
    const itemsContainer = el('div', 'space-y-2');
    const totalsBox = el('div', 'mt-4');

    const updateTotals = () => {
      const sym = currSel.value;
      const sub = items.reduce((s, r) => s + Math.max(0, r.qty) * Math.max(0, r.rate), 0);
      const disc = sub * ((Number(discInp.value) || 0) / 100);
      const afterDisc = sub - disc;
      const tax = afterDisc * ((Number(taxInp.value) || 0) / 100);
      const total = afterDisc + tax;
      totalsBox.innerHTML = '';
      totalsBox.append(
        createStatGrid([
          { label: 'Subtotal', value: `${sym}${sub.toFixed(2)}` },
          { label: 'Discount', value: `-${sym}${disc.toFixed(2)}` },
          { label: 'Tax', value: `${sym}${tax.toFixed(2)}` },
          { label: 'Total Due', value: `${sym}${total.toFixed(2)}` },
        ])
      );
    };

    const renderItems = () => {
      itemsContainer.innerHTML = '';
      items.forEach((item, idx) => {
        const row = el('div', 'grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-xl border border-slate-200 bg-white p-2.5');
        const dIn = createInput('text', item.desc, 'Line item description');
        dIn.className += ' sm:col-span-6';
        dIn.addEventListener('input', () => {
          item.desc = dIn.value;
        });
        const qIn = createInput('number', String(item.qty), 'Qty', { min: '0', step: 'any' });
        qIn.className += ' sm:col-span-2';
        qIn.addEventListener('input', () => {
          item.qty = Number(qIn.value) || 0;
          updateTotals();
        });
        const rIn = createInput('number', String(item.rate), 'Unit Rate', { min: '0', step: 'any' });
        rIn.className += ' sm:col-span-3';
        rIn.addEventListener('input', () => {
          item.rate = Number(rIn.value) || 0;
          updateTotals();
        });
        const rm = createButton('×', 'danger', () => {
          if (items.length <= 1) return;
          items.splice(idx, 1);
          renderItems();
          updateTotals();
        });
        rm.className += ' sm:col-span-1 no-print';
        row.append(dIn, qIn, rIn, rm);
        itemsContainer.append(row);
      });
      updateTotals();
    };

    const metaGrid = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3');
    metaGrid.append(createField('inv-no', 'Invoice #', invNo), createField('inv-date', 'Issue Date', invDate), createField('inv-cur', 'Currency', currSel));
    const partyGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2');
    partyGrid.append(createField('inv-from', 'From', fromTa), createField('inv-to', 'Bill To', toTa));
    const rateGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2');
    rateGrid.append(createField('inv-disc', 'Discount (%)', discInp), createField('inv-tax', 'Tax (%)', taxInp));
    [currSel, discInp, taxInp].forEach((n) => n.addEventListener('input', updateTotals));

    const actions = el('div', 'mt-4 flex flex-wrap gap-2 no-print');
    actions.append(
      createButton('+ Add Line Item', 'secondary', () => {
        items.push({ desc: 'New Service Item', qty: 1, rate: 100 });
        renderItems();
      }),
      createButton('Print / Save as PDF', 'primary', () => {
        trackToolEvent('tool_complete', slug);
        window.print();
      })
    );
    const area = el('div', 'print-only-area');
    area.append(metaGrid, partyGrid, el('div', 'mt-4'), itemsContainer, rateGrid, totalsBox);
    root.append(disclaimer, area, actions);
    renderItems();
    return;
  }

  if (slug === 'expense-splitter') {
    const namesInp = createInput('text', 'Alex, Priya, Sam', 'Comma-separated names');
    const expTa = createTextarea(5, 'One expense per line as "Name: Amount" (e.g., Alex: 90)', true);
    expTa.value = 'Alex: 90\nPriya: 45\nSam: 15';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const participants = namesInp.value.split(',').map((s) => s.trim()).filter(Boolean);
      const lines = expTa.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const expenses: Array<{ payer: string; amount: number }> = [];
      for (const line of lines) {
        const [payer, amtRaw] = line.split(':');
        const amt = parseFiniteNumber(amtRaw);
        if (!payer || amt === null) {
          return alert.showError(`Invalid expense line "${line}". Format as "Name: Amount".`);
        }
        expenses.push({ payer: payer.trim(), amount: amt });
      }
      const res = settleExpenses(participants, expenses);
      if (!res.ok) return alert.showError(res.error);

      outputWrap.append(
        createStatGrid([
          { label: 'Total Group Spend', value: `$${res.totalSpent.toFixed(2)}` },
          { label: 'Equal Share / Person', value: `$${res.perPersonShare.toFixed(2)}` },
          { label: 'Transfers Needed', value: String(res.transfers.length) },
        ])
      );
      const settleText =
        res.transfers.length === 0
          ? 'Everyone is already settled.'
          : res.transfers.map((t) => `${t.from} pays ${t.to} $${t.amount.toFixed(2)}`).join('\n');
      outputWrap.dataset.copyValue = settleText;

      const card = el('div', 'rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-sm');
      card.append(el('p', 'font-bold text-slate-900', 'Minimum Settlement Plan'));
      if (res.transfers.length === 0) {
        card.append(el('p', 'text-emerald-700', 'All balances are already even!'));
      } else {
        res.transfers.forEach((t) => {
          card.append(el('p', 'text-slate-800', `• ${t.from} → ${t.to}: $${t.amount.toFixed(2)}`));
        });
      }
      outputWrap.append(card);
      trackToolEvent('tool_complete', slug);
    };

    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Calculate Settlement', 'primary', run), createCopyButton(() => outputWrap.dataset.copyValue || '', slug, 'Copy Settlement Plan'));
    [namesInp, expTa].forEach((n) => n.addEventListener('input', run));
    root.append(createField('es-names', 'Participants (comma-separated)', namesInp), el('div', 'mt-3'), createField('es-exp', 'Paid Expenses (Name: Amount per line)', expTa), actions, alert.box, outputWrap);
    run();
    return;
  }

  if (slug === 'tip-calculator') {
    const billInp = createInput('number', '84.50', 'Pre-tax bill', { min: '0', step: '0.01' });
    const taxInp = createInput('number', '6.76', 'Tax amount', { min: '0', step: '0.01' });
    const tipInp = createInput('number', '18', 'Tip %', { min: '0', max: '100', step: '1' });
    const pplInp = createInput('number', '2', 'People', { min: '1', max: '100', step: '1' });
    const { wrap: preW, input: preCb } = createCheckbox('Calculate tip on pre-tax subtotal only', true);
    const { wrap: rndW, input: rndCb } = createCheckbox('Round per-person total up to whole unit', false);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const bill = parseFiniteNumber(billInp.value);
      const tax = parseFiniteNumber(taxInp.value) ?? 0;
      const tip = parseFiniteNumber(tipInp.value);
      const ppl = Number(pplInp.value);
      if (bill === null || tip === null) return alert.showError('Enter valid bill and tip percentage.');
      const res = calculateTip({
        billSubtotal: bill,
        taxAmount: tax,
        tipPercent: tip,
        tipOnPreTax: preCb.checked,
        people: ppl,
        roundPerPerson: rndCb.checked,
      });
      if (!res.ok) return alert.showError(res.error);
      outputWrap.dataset.copyValue = `Tip: $${res.tipAmount.toFixed(2)} | Total: $${res.grandTotal.toFixed(2)} | Per Person: $${res.perPersonTotal.toFixed(2)}`;
      outputWrap.append(
        createStatGrid([
          { label: 'Total Tip', value: `$${res.tipAmount.toFixed(2)}` },
          { label: 'Grand Total', value: `$${res.grandTotal.toFixed(2)}` },
          { label: 'Per Person Total', value: `$${res.perPersonTotal.toFixed(2)}` },
          { label: 'Tip Per Person', value: `$${res.perPersonTip.toFixed(2)}` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const presets = el('div', 'mt-3 flex flex-wrap gap-2');
    [10, 15, 18, 20, 25].forEach((p) =>
      presets.append(
        createButton(`${p}%`, 'secondary', () => {
          tipInp.value = String(p);
          run();
        })
      )
    );
    const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-4');
    grid.append(
      createField('tip-bill', 'Bill Subtotal', billInp),
      createField('tip-tax', 'Tax Amount', taxInp),
      createField('tip-pct', 'Tip %', tipInp),
      createField('tip-ppl', 'Split Between', pplInp)
    );
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(preW, rndW);
    [billInp, taxInp, tipInp, pplInp, preCb, rndCb].forEach((n) => n.addEventListener('input', run));
    root.append(grid, presets, opts, el('div', 'mt-4'), createCopyButton(() => outputWrap.dataset.copyValue || '', slug), alert.box, outputWrap);
    run();
    return;
  }

  // 100. Percentage-Based Salary Calculator
  const currSel = createSelect([
    { value: '$', label: 'USD ($)' },
    { value: '£', label: 'GBP (£)' },
    { value: '€', label: 'EUR (€)' },
    { value: '₹', label: 'INR (₹)' },
  ]);
  const salInp = createInput('number', '75000', 'Current annual gross salary', { min: '0', step: '500' });
  const hikeInp = createInput('number', '8', 'Percentage raise / change (%)', { step: '0.5' });
  const hrsInp = createInput('number', '40', 'Hours per week', { min: '1', max: '168' });
  const needsInp = createInput('number', '50', 'Needs %', { min: '0', max: '100' });
  const wantsInp = createInput('number', '30', 'Wants %', { min: '0', max: '100' });
  const saveInp = createInput('number', '20', 'Savings %', { min: '0', max: '100' });

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    const s = parseFiniteNumber(salInp.value);
    const h = parseFiniteNumber(hikeInp.value);
    const hrs = parseFiniteNumber(hrsInp.value) ?? 40;
    if (s === null || h === null) return alert.showError('Enter valid annual salary and raise percentage.');
    const res = calculateSalaryRaise(s, h, hrs);
    if (!res.ok) return alert.showError(res.error);
    const sym = currSel.value;
    outputWrap.dataset.copyValue = `New Annual: ${sym}${formatNumber(res.newAnnual, 2)} | Monthly: ${sym}${formatNumber(res.monthly, 2)} | Hourly: ${sym}${formatNumber(res.hourly, 2)}`;
    outputWrap.append(
      createStatGrid([
        { label: 'New Annual Gross', value: `${sym}${formatNumber(res.newAnnual, 2)}` },
        { label: 'Raise Amount', value: `${sym}${formatNumber(res.raiseAmount, 2)}` },
        { label: 'Monthly Gross', value: `${sym}${formatNumber(res.monthly, 2)}` },
        { label: 'Hourly Equivalent', value: `${sym}${formatNumber(res.hourly, 2)}` },
      ])
    );

    const nPct = Number(needsInp.value) || 0;
    const wPct = Number(wantsInp.value) || 0;
    const svPct = Number(saveInp.value) || 0;
    const sumPct = nPct + wPct + svPct;
    const allocBox = el('div', 'rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-xs sm:text-sm');
    allocBox.append(el('p', 'font-bold text-slate-900', `Monthly Gross Allocation Breakdown (Total: ${sumPct}%)`));
    if (Math.abs(sumPct - 100) > 0.01) {
      allocBox.append(el('p', 'text-amber-700', 'Tip: Adjust Needs + Wants + Savings percentages to total 100%.'));
    }
    allocBox.append(
      createStatGrid([
        { label: `Needs (${nPct}%)`, value: `${sym}${formatNumber((res.monthly * nPct) / 100, 2)}/mo` },
        { label: `Wants (${wPct}%)`, value: `${sym}${formatNumber((res.monthly * wPct) / 100, 2)}/mo` },
        { label: `Savings (${svPct}%)`, value: `${sym}${formatNumber((res.monthly * svPct) / 100, 2)}/mo` },
      ])
    );
    outputWrap.append(allocBox, el('p', 'text-xs text-slate-500', 'Calculations reflect gross pay before local income tax, social security, or benefit deductions.'));
    trackToolEvent('tool_complete', slug);
  };

  const grid = el('div', 'grid grid-cols-2 gap-3 sm:grid-cols-4');
  grid.append(
    createField('sal-cur', 'Currency', currSel),
    createField('sal-base', 'Current Annual Salary', salInp),
    createField('sal-hike', 'Raise (%)', hikeInp),
    createField('sal-hrs', 'Hours / Week', hrsInp)
  );
  const splitGrid = el('div', 'mt-3 grid grid-cols-3 gap-3');
  splitGrid.append(createField('sal-n', 'Needs %', needsInp), createField('sal-w', 'Wants %', wantsInp), createField('sal-sv', 'Savings %', saveInp));
  [currSel, salInp, hikeInp, hrsInp, needsInp, wantsInp, saveInp].forEach((n) => n.addEventListener('input', run));
  root.append(grid, splitGrid, el('div', 'mt-4'), createCopyButton(() => outputWrap.dataset.copyValue || '', slug), alert.box, outputWrap);
  run();
}
