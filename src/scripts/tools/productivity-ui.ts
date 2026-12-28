import { formatUtcOffsetLabel, getAllTimeZones, getTimeZoneOffsetMinutes } from '../../utils/tools/converters';
import {
  addBusinessDays,
  calculateBusinessDays,
  calculateSalaryRaise,
  calculateTip,
  computeMeetingOverlap,
  settleExpenses,
} from '../../utils/tools/productivity';
import { formatIsoDateUtc, formatLocalDateTimeInput, formatNumber, parseFiniteNumber } from '../../utils/validation';
import {
  createAlertBox,
  createButton,
  createCheckbox,
  createCopyButton,
  createField,
  createInput,
  createRatioBar,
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
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Ignore audio context restriction
  }
}

function fmtClockMs(ms: number, withMs = false): string {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const hh = hrs > 0 ? `${String(hrs).padStart(2, '0')}:` : '';
  const base = `${hh}${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  if (!withMs) return base;
  const cs = Math.floor((clamped % 1000) / 10);
  return `${base}.${String(cs).padStart(2, '0')}`;
}

function observeDisconnect(target: HTMLElement, cleanup: () => void): void {
  const mo = new MutationObserver(() => {
    if (!document.body.contains(target)) {
      cleanup();
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

export function mountProductivityTool(slug: string, root: HTMLElement): void {
  const alert = createAlertBox();
  const outputWrap = el('div', 'mt-5 space-y-4');

  // 1. Pomodoro Focus Timer (with SVG ring, live paused duration edit & cleanup)
  if (slug === 'pomodoro-timer') {
    const taskInp = createInput('text', 'Deep Work Sprint', 'Current focus task (optional)');
    const workInp = createInput('number', '25', '', { min: '1', max: '120' });
    const shortInp = createInput('number', '5', '', { min: '1', max: '45' });
    const longInp = createInput('number', '15', '', { min: '1', max: '60' });
    const soundCb = createCheckbox('Play subtle Web Audio chime on phase completion', true);

    let phase: 'focus' | 'short' | 'long' = 'focus';
    let completedCount = 0;
    let totalPhaseMs = 25 * 60_000;
    let remainingMs = totalPhaseMs;
    let endAt: number | null = null;
    let timerId: number | null = null;

    const ringRadius = 52;
    const circumference = 2 * Math.PI * ringRadius;
    const ringSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ringSvg.setAttribute('viewBox', '0 0 120 120');
    ringSvg.setAttribute('class', 'h-32 w-32 -rotate-90 mx-auto');
    const trackCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    trackCircle.setAttribute('cx', '60');
    trackCircle.setAttribute('cy', '60');
    trackCircle.setAttribute('r', String(ringRadius));
    trackCircle.setAttribute('fill', 'none');
    trackCircle.setAttribute('stroke', 'rgba(148,163,184,0.22)');
    trackCircle.setAttribute('stroke-width', '8');
    const progCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    progCircle.setAttribute('cx', '60');
    progCircle.setAttribute('cy', '60');
    progCircle.setAttribute('r', String(ringRadius));
    progCircle.setAttribute('fill', 'none');
    progCircle.setAttribute('stroke', '#10b981');
    progCircle.setAttribute('stroke-width', '8');
    progCircle.setAttribute('stroke-linecap', 'round');
    progCircle.setAttribute('stroke-dasharray', String(circumference));
    ringSvg.append(trackCircle, progCircle);

    const statusBadge = el('div', 'text-xs font-bold uppercase tracking-widest text-emerald-400', 'Focus Session #1');
    const clockDisplay = el('div', 'my-2 text-5xl font-extrabold tracking-tight dtb-mono sm:text-6xl', '25:00');
    const sessionCounter = el('div', 'text-xs opacity-70', 'Completed Focus Blocks: 0');
    const card = el('div', 'rounded-2xl border p-6 text-center dtb-card');
    card.append(ringSvg, el('div', 'mt-2'), statusBadge, clockDisplay, sessionCounter);

    const phaseDurationMs = () => {
      const m = phase === 'focus' ? Number(workInp.value) || 25 : phase === 'short' ? Number(shortInp.value) || 5 : Number(longInp.value) || 15;
      return Math.max(1, m) * 60_000;
    };

    const syncDisplay = () => {
      clockDisplay.textContent = fmtClockMs(remainingMs);
      const label = phase === 'focus' ? `Focus Session #${completedCount + 1}` : phase === 'short' ? 'Short Break' : 'Long Break';
      statusBadge.textContent = taskInp.value.trim() && phase === 'focus' ? `${label} · ${taskInp.value.trim()}` : label;
      statusBadge.className = `text-xs font-bold uppercase tracking-widest ${phase === 'focus' ? 'text-emerald-400' : 'text-sky-400'}`;
      progCircle.setAttribute('stroke', phase === 'focus' ? '#10b981' : '#38bdf8');
      const frac = totalPhaseMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalPhaseMs)) : 0;
      progCircle.setAttribute('stroke-dashoffset', String(circumference * (1 - frac)));
      sessionCounter.textContent = `Completed Focus Blocks: ${completedCount}`;
    };

    const stopTimer = () => {
      if (timerId !== null) window.clearInterval(timerId);
      timerId = null;
      endAt = null;
    };

    const switchPhase = (next: 'focus' | 'short' | 'long') => {
      stopTimer();
      phase = next;
      totalPhaseMs = phaseDurationMs();
      remainingMs = totalPhaseMs;
      syncDisplay();
    };

    const tick = () => {
      if (endAt === null) return;
      remainingMs = Math.max(0, endAt - Date.now());
      syncDisplay();
      if (remainingMs <= 0) {
        stopTimer();
        if (soundCb.input.checked) playSoftChime();
        if (phase === 'focus') {
          completedCount++;
          switchPhase(completedCount % 4 === 0 ? 'long' : 'short');
          alert.showSuccess('Focus sprint complete! Switched cleanly to break mode.');
        } else {
          switchPhase('focus');
          alert.showInfo('Break complete! Ready for the next focus sprint.');
        }
        trackToolEvent('tool_complete', slug);
      }
    };

    const start = () => {
      alert.clear();
      if (endAt !== null) return;
      endAt = Date.now() + remainingMs;
      timerId = window.setInterval(tick, 200);
    };

    const pause = () => {
      if (endAt !== null) {
        remainingMs = Math.max(0, endAt - Date.now());
        stopTimer();
        syncDisplay();
      }
    };

    // Update clock immediately when editing durations while paused
    [workInp, shortInp, longInp, taskInp].forEach((inp) =>
      inp.addEventListener('input', () => {
        if (endAt === null) {
          totalPhaseMs = phaseDurationMs();
          remainingMs = totalPhaseMs;
        }
        syncDisplay();
      })
    );

    observeDisconnect(root, stopTimer);

    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-4');
    grid.append(
      createField('pom-task', 'Focus Label', taskInp),
      createField('pom-w', 'Focus (min)', workInp),
      createField('pom-s', 'Short Break', shortInp),
      createField('pom-l', 'Long Break', longInp)
    );
    const controls = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    controls.append(
      createButton('Start', 'primary', start),
      createButton('Pause', 'secondary', pause),
      createButton('Reset', 'secondary', () => switchPhase(phase)),
      createButton('Short Break', 'secondary', () => switchPhase('short')),
      createButton('Long Break', 'secondary', () => switchPhase('long'))
    );
    root.append(grid, el('div', 'mt-4'), card, controls, el('div', 'mt-3 flex justify-center').appendChild(soundCb.wrap).parentElement!, alert.box);
    syncDisplay();
    return;
  }

  // 2. High-Precision Stopwatch
  if (slug === 'stopwatch') {
    let running = false;
    let accumulatedMs = 0;
    let startedAt = 0;
    let rafId = 0;
    const laps: Array<{ num: number; total: number; split: number }> = [];

    const display = el('div', 'rounded-2xl border p-8 text-center text-5xl font-extrabold dtb-mono sm:text-6xl dtb-card', '00:00.00');
    const startBtn = createButton('Start', 'primary', () => start());
    const lapBtn = createButton('Lap', 'secondary', () => lap());
    lapBtn.disabled = true;

    const currentElapsed = () => (running ? accumulatedMs + (performance.now() - startedAt) : accumulatedMs);

    const frame = () => {
      display.textContent = fmtClockMs(currentElapsed(), true);
      if (running) rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) {
        accumulatedMs += performance.now() - startedAt;
        running = false;
        cancelAnimationFrame(rafId);
        startBtn.textContent = 'Resume';
        lapBtn.disabled = true;
        display.textContent = fmtClockMs(accumulatedMs, true);
      } else {
        running = true;
        startedAt = performance.now();
        startBtn.textContent = 'Pause';
        lapBtn.disabled = false;
        rafId = requestAnimationFrame(frame);
      }
    };

    const renderLaps = () => {
      outputWrap.innerHTML = '';
      if (laps.length === 0) return;
      const tbl = el('table', 'min-w-full divide-y text-left text-xs');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      ['Lap #', 'Lap Time', 'Total Split'].forEach((h) => hr.append(el('th', 'px-3 py-2 font-bold uppercase opacity-70', h)));
      thead.append(hr);
      const tbody = el('tbody', 'divide-y');
      laps.slice().reverse().forEach((l) => {
        const tr = document.createElement('tr');
        tr.append(
          el('td', 'px-3 py-2 font-bold', `#${l.num}`),
          el('td', 'px-3 py-2 dtb-mono', fmtClockMs(l.split, true)),
          el('td', 'px-3 py-2 dtb-mono', fmtClockMs(l.total, true))
        );
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      const card = el('div', 'overflow-x-auto rounded-xl border dtb-card');
      card.append(tbl);
      outputWrap.append(card);
    };

    const lap = () => {
      if (!running) return;
      const total = currentElapsed();
      const prev = laps.length ? laps[laps.length - 1].total : 0;
      laps.push({ num: laps.length + 1, total, split: total - prev });
      renderLaps();
      trackToolEvent('tool_complete', slug);
    };

    const reset = () => {
      running = false;
      cancelAnimationFrame(rafId);
      accumulatedMs = 0;
      laps.length = 0;
      startBtn.textContent = 'Start';
      lapBtn.disabled = true;
      display.textContent = '00:00.00';
      renderLaps();
    };

    observeDisconnect(root, () => {
      running = false;
      cancelAnimationFrame(rafId);
    });

    const actions = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    actions.append(startBtn, lapBtn, createButton('Reset', 'secondary', reset));
    root.append(display, actions, outputWrap);
    return;
  }

  // 3. Countdown Timer (fixed local datetime-local default + quick presets + cleanup)
  if (slug === 'countdown-timer') {
    const modeSel = createSelect([
      { value: 'duration', label: 'Duration (Hours / Minutes / Seconds)' },
      { value: 'datetime', label: 'Target Local Date & Time' },
    ]);
    const hInp = createInput('number', '0', '', { min: '0', max: '999' });
    const mInp = createInput('number', '5', '', { min: '0', max: '59' });
    const sInp = createInput('number', '0', '', { min: '0', max: '59' });
    const targetDt = createInput('datetime-local', formatLocalDateTimeInput(new Date(Date.now() + 86_400_000)));
    const chimeCb = createCheckbox('Play subtle Web Audio alert on zero', true);

    let remainingMs = 300_000;
    let endAt: number | null = null;
    let timerId: number | null = null;
    const display = el('div', 'rounded-2xl border p-8 text-center text-5xl font-extrabold dtb-mono sm:text-6xl dtb-card', '05:00');

    const computeInitialMs = () => {
      if (modeSel.value === 'duration') {
        const hrs = Math.max(0, Number(hInp.value) || 0);
        const mins = Math.max(0, Number(mInp.value) || 0);
        const secs = Math.max(0, Number(sInp.value) || 0);
        return (hrs * 3600 + mins * 60 + secs) * 1000;
      }
      const d = new Date(targetDt.value);
      return Number.isNaN(d.getTime()) ? 0 : Math.max(0, d.getTime() - Date.now());
    };

    const syncMode = () => {
      durBox.style.display = modeSel.value === 'duration' ? '' : 'none';
      dtBox.style.display = modeSel.value === 'datetime' ? '' : 'none';
      if (endAt === null) {
        remainingMs = computeInitialMs();
        display.textContent = fmtClockMs(remainingMs);
      }
    };

    const stopTimer = () => {
      if (timerId !== null) window.clearInterval(timerId);
      timerId = null;
      endAt = null;
    };

    const tick = () => {
      if (endAt === null) return;
      remainingMs = Math.max(0, endAt - Date.now());
      display.textContent = fmtClockMs(remainingMs);
      if (remainingMs <= 0) {
        stopTimer();
        if (chimeCb.input.checked) playSoftChime();
        alert.showSuccess('Countdown reached zero!');
        trackToolEvent('tool_complete', slug);
      }
    };

    const start = () => {
      alert.clear();
      if (endAt !== null) return;
      if (remainingMs <= 0) remainingMs = computeInitialMs();
      if (remainingMs <= 0) return alert.showError('Set a non-zero duration or future target date/time.');
      endAt = Date.now() + remainingMs;
      timerId = window.setInterval(tick, 200);
    };

    observeDisconnect(root, stopTimer);

    const presets = el('div', 'mb-3 flex flex-wrap gap-2');
    [
      ['1 min', 0, 1, 0],
      ['5 min', 0, 5, 0],
      ['10 min', 0, 10, 0],
      ['15 min', 0, 15, 0],
      ['30 min', 0, 30, 0],
    ].forEach(([lbl, h, m, s]) => {
      presets.append(
        createButton(String(lbl), 'secondary', () => {
          stopTimer();
          modeSel.value = 'duration';
          hInp.value = String(h);
          mInp.value = String(m);
          sInp.value = String(s);
          remainingMs = computeInitialMs();
          display.textContent = fmtClockMs(remainingMs);
          syncMode();
        })
      );
    });

    const durBox = el('div', 'grid grid-cols-3 gap-3');
    durBox.append(createField('ct-h', 'Hours', hInp), createField('ct-m', 'Minutes', mInp), createField('ct-s', 'Seconds', sInp));
    const dtBox = el('div', 'max-w-xs');
    dtBox.append(createField('ct-dt', 'Target Local Date & Time', targetDt));

    [modeSel, hInp, mInp, sInp, targetDt].forEach((n) => n.addEventListener('input', syncMode));

    const actions = el('div', 'mt-4 flex flex-wrap justify-center gap-2');
    actions.append(
      createButton('Start', 'primary', start),
      createButton('Pause', 'secondary', () => {
        if (endAt !== null) {
          remainingMs = Math.max(0, endAt - Date.now());
          stopTimer();
        }
      }),
      createButton('Reset', 'secondary', () => {
        stopTimer();
        remainingMs = computeInitialMs();
        display.textContent = fmtClockMs(remainingMs);
      })
    );
    const chimeW = chimeCb.wrap;
    root.append(presets, createField('ct-mode', 'Countdown Mode', modeSel), el('div', 'mt-3'), durBox, dtBox, el('div', 'mt-4'), display, actions, el('div', 'mt-3 flex justify-center').appendChild(chimeW).parentElement!, alert.box);
    syncMode();
    return;
  }

  // 4. Business Days Calculator
  if (slug === 'business-days-calculator') {
    const modeSel = createSelect([
      { value: 'count', label: 'Count Business Days Between Dates' },
      { value: 'add', label: 'Add / Subtract Business Days from Start Date' },
    ]);
    const today = formatIsoDateUtc(new Date());
    const startInp = createInput('date', today);
    const endInp = createInput('date', formatIsoDateUtc(new Date(Date.now() + 30 * 86_400_000)));
    const offsetInp = createInput('number', '10');
    const weekendSel = createSelect([
      { value: '0,6', label: 'Saturday & Sunday (Global Standard)' },
      { value: '5,6', label: 'Friday & Saturday (Middle East)' },
      { value: '0', label: 'Sunday Only' },
    ]);
    const holTa = createTextarea(2, 'Optional YYYY-MM-DD holiday dates (comma or newline separated)');
    const incCb = createCheckbox('Include end date when counting', true);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const weekendDays = weekendSel.value.split(',').map(Number);
      const holidays = holTa.value.split(/[\s,]+/).filter(Boolean);

      if (modeSel.value === 'count') {
        const res = calculateBusinessDays(startInp.value, endInp.value, {
          weekendDays,
          holidays,
          inclusiveEnd: incCb.input.checked,
        });
        if (!res.ok) return alert.showError(res.error);
        outputWrap.append(
          createStatGrid([
            { label: 'Working Business Days', value: formatNumber(res.businessDays) },
            { label: 'Total Calendar Days', value: formatNumber(res.totalCalendarDays) },
            { label: 'Skipped Weekends', value: formatNumber(res.skippedWeekends) },
            { label: 'Skipped Holidays', value: formatNumber(res.skippedHolidays) },
          ])
        );
      } else {
        const res = addBusinessDays(startInp.value, Number(offsetInp.value), { weekendDays, holidays });
        if (!res.ok) return alert.showError(res.error);
        outputWrap.append(
          createStatGrid([
            { label: 'Start Date', value: startInp.value },
            { label: 'Business Day Offset', value: `${Number(offsetInp.value) >= 0 ? '+' : ''}${offsetInp.value} days` },
            { label: 'Target Business Date', value: res.resultIso },
          ])
        );
      }
      trackToolEvent('tool_complete', slug);
    };

    const endWrap = createField('bd-end', 'End Date', endInp);
    const offWrap = createField('bd-off', 'Business Days (+/-)', offsetInp);
    const incW = incCb.wrap;
    const syncVis = () => {
      const isCount = modeSel.value === 'count';
      endWrap.style.display = isCount ? '' : 'none';
      incW.style.display = isCount ? '' : 'none';
      offWrap.style.display = isCount ? 'none' : '';
      run();
    };
    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4');
    grid.append(createField('bd-mode', 'Mode', modeSel), createField('bd-start', 'Start Date', startInp), endWrap, offWrap, createField('bd-wk', 'Weekend Pattern', weekendSel));
    const actions = el('div', 'mt-3 flex flex-wrap gap-2');
    actions.append(
      createButton('Calculate', 'primary', run),
      createButton('Add 10 Business Days', 'secondary', () => {
        modeSel.value = 'add';
        offsetInp.value = '10';
        syncVis();
      }),
      createButton('Count Next 30 Days', 'secondary', () => {
        modeSel.value = 'count';
        startInp.value = formatIsoDateUtc(new Date());
        endInp.value = formatIsoDateUtc(new Date(Date.now() + 30 * 86_400_000));
        syncVis();
      }),
      createButton('Sample Holidays', 'secondary', () => {
        holTa.value = `${new Date().getFullYear()}-01-01, ${new Date().getFullYear()}-07-04, ${new Date().getFullYear()}-12-25`;
        run();
      })
    );
    [modeSel, startInp, endInp, offsetInp, weekendSel, holTa, incCb.input].forEach((n) => n.addEventListener('input', syncVis));
    root.append(grid, el('div', 'mt-3'), createField('bd-hol', 'Custom Holidays (YYYY-MM-DD)', holTa), el('div', 'mt-2'), incW, actions, alert.box, outputWrap);
    syncVis();
    return;
  }

  // 5. Meeting Time Overlap Finder (full 5-participant IANA matrix + best-overlap summary)
  if (slug === 'meeting-time-overlap-finder') {
    const allZones = getAllTimeZones();
    const dateInp = createInput('date', formatIsoDateUtc(new Date()));
    const startHInp = createInput('number', '9', '', { min: '0', max: '23' });
    const endHInp = createInput('number', '17', '', { min: '1', max: '24' });
    const tzDefaults = ['America/New_York', 'Europe/London', 'Asia/Kolkata', '', ''];
    const tzSelectors = tzDefaults.map((def) =>
      createSelect(
        [{ value: '', label: '(Unused Slot)' }, ...allZones.map((z) => ({ value: z.id, label: z.label }))],
        def
      )
    );

    const render = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const activeZones = tzSelectors.map((s) => s.value).filter(Boolean);
      if (activeZones.length < 2) return alert.showError('Select at least 2 participant time zones.');
      const ws = Number(startHInp.value) || 9;
      const we = Number(endHInp.value) || 17;
      const rows = computeMeetingOverlap(dateInp.value, activeZones, ws, we);
      const perfect = rows.filter((r) => r.allWorking);

      outputWrap.append(
        createStatGrid([
          { label: 'Active Time Zones', value: String(activeZones.length) },
          { label: 'Overlap Slots Found', value: `${perfect.length} hours` },
          {
            label: 'Best UTC Window',
            value: perfect.length ? `${String(perfect[0].utcHour).padStart(2, '0')}:00–${String(perfect[perfect.length - 1].utcHour).padStart(2, '0')}:00 UTC` : 'None inside strict hours',
          },
        ])
      );

      if (perfect.length > 0) {
        const bestCard = el('div', 'rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs');
        bestCard.append(el('div', 'mb-2 font-bold text-emerald-400', 'Recommended Shared Meeting Hours'));
        const pills = el('div', 'flex flex-wrap gap-2');
        perfect.slice(0, 8).forEach((r) => {
          pills.append(
            el(
              'span',
              'rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 dtb-mono font-medium',
              r.slots.map((sl) => `${sl.timeZone.split('/').pop()?.replace(/_/g, ' ')}: ${sl.formattedTime}`).join(' | ')
            )
          );
        });
        bestCard.append(pills);
        outputWrap.append(bestCard);
      }

      const tbl = el('table', 'min-w-full divide-y text-left text-xs');
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      hr.append(el('th', 'px-3 py-2 font-bold opacity-75', 'UTC'));
      activeZones.forEach((tz) => hr.append(el('th', 'px-3 py-2 font-bold opacity-75', tz.split('/').pop()?.replace(/_/g, ' ') || tz)));
      thead.append(hr);

      const tbody = el('tbody', 'divide-y');
      rows.forEach((r) => {
        const tr = document.createElement('tr');
        tr.className = r.allWorking ? 'bg-emerald-500/15 font-semibold' : '';
        tr.append(el('td', 'px-3 py-2 dtb-mono', `${String(r.utcHour).padStart(2, '0')}:00`));
        r.slots.forEach((s) => {
          const td = el('td', `px-3 py-2 dtb-mono ${s.isWorkingHour ? 'text-emerald-400' : 'opacity-60'}`);
          td.textContent = `${s.formattedTime}${s.dayOffset !== 0 ? ` (${s.dayOffset > 0 ? '+1d' : '-1d'})` : ''}`;
          tr.append(td);
        });
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      const wrap = el('div', 'overflow-x-auto rounded-xl border dtb-card');
      wrap.append(tbl);
      outputWrap.append(wrap);
      trackToolEvent('tool_complete', slug);
    };

    const topGrid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-3');
    topGrid.append(
      createField('mt-date', 'Meeting Date', dateInp),
      createField('mt-ws', 'Workday Start (0–23)', startHInp),
      createField('mt-we', 'Workday End (1–24)', endHInp)
    );
    const zGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5');
    tzSelectors.forEach((sel, idx) => zGrid.append(createField(`mt-tz-${idx}`, `Participant ${idx + 1} Zone`, sel)));
    [dateInp, startHInp, endHInp, ...tzSelectors].forEach((n) => n.addEventListener('change', render));
    root.append(topGrid, zGrid, alert.box, outputWrap);
    render();
    return;
  }

  // 6. Live World Clock (non-destructive 1-second updates + global IANA search)
  if (slug === 'world-clock') {
    const allZones = getAllTimeZones();
    const activeZones = ['America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'];
    const addSel = createSelect(allZones.map((z) => ({ value: z.id, label: z.label })));
    const cardsGrid = el('div', 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');

    interface ClockRefs {
      tz: string;
      timeEl: HTMLElement;
      dateEl: HTMLElement;
      offEl: HTMLElement;
    }
    let refs: ClockRefs[] = [];

    const updateTick = () => {
      const now = new Date();
      refs.forEach(({ tz, timeEl, dateEl, offEl }) => {
        const timeStr = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(now);
        const dateStr = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).format(now);
        const off = formatUtcOffsetLabel(getTimeZoneOffsetMinutes(now, tz));
        if (timeEl.textContent !== timeStr) timeEl.textContent = timeStr;
        if (dateEl.textContent !== dateStr) dateEl.textContent = dateStr;
        if (offEl.textContent !== off) offEl.textContent = off;
      });
    };

    const rebuildGrid = () => {
      cardsGrid.innerHTML = '';
      refs = [];
      activeZones.forEach((tz, idx) => {
        const city = tz.split('/').pop()?.replace(/_/g, ' ') || tz;
        const card = el('div', 'rounded-2xl border p-4 shadow-xs dtb-card');
        const head = el('div', 'flex items-start justify-between gap-2');
        const titleBox = el('div', '');
        const offEl = el('div', 'text-[11px] font-semibold text-emerald-400', '');
        titleBox.append(el('div', 'text-sm font-bold', city), offEl);
        const rm = createButton('×', 'secondary', () => {
          if (activeZones.length <= 1) return;
          activeZones.splice(idx, 1);
          rebuildGrid();
        });
        head.append(titleBox, rm);
        const timeEl = el('div', 'mt-3 text-2xl font-extrabold dtb-mono', '');
        const dateEl = el('div', 'mt-1 text-xs opacity-70', '');
        card.append(head, timeEl, dateEl);
        cardsGrid.append(card);
        refs.push({ tz, timeEl, dateEl, offEl });
      });
      updateTick();
    };

    const topRow = el('div', 'mb-4 flex flex-wrap items-end gap-3');
    topRow.append(
      createField('wc-add', 'Add City / IANA Zone', addSel),
      createButton('+ Add City', 'primary', () => {
        if (!activeZones.includes(addSel.value)) {
          activeZones.push(addSel.value);
          rebuildGrid();
          trackToolEvent('tool_complete', slug);
        }
      })
    );
    const id = window.setInterval(updateTick, 1000);
    observeDisconnect(root, () => window.clearInterval(id));
    root.append(topRow, cardsGrid);
    rebuildGrid();
    return;
  }

  // 7. Invoice Generator (print-isolated clean white sheet + due date + logo + line totals)
  if (slug === 'invoice-generator') {
    const disclaimer = el(
      'div',
      'rounded-xl border border-slate-500/30 bg-slate-500/10 px-4 py-2.5 text-xs opacity-85 no-print',
      'Generates a print-ready invoice card locally in your browser. Verify regional tax rules (VAT, GST, IRS) before formal accounting.'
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
    const dueDate = createInput('date', formatIsoDateUtc(new Date(Date.now() + 14 * 86_400_000)));
    const taxInp = createInput('number', '0', 'Tax %', { min: '0', max: '100', step: '0.1' });
    const discInp = createInput('number', '0', 'Discount %', { min: '0', max: '100', step: '0.1' });
    const notesTa = createTextarea(2, 'Payment terms, bank IBAN, or thank-you note...');
    notesTa.value = 'Payment due within 14 days via ACH or wire transfer.';

    let logoDataUrl = '';
    const logoInp = document.createElement('input');
    logoInp.type = 'file';
    logoInp.accept = 'image/*';
    logoInp.className = 'hidden';
    const logoPreview = el('img', 'hidden h-12 w-auto rounded object-contain') as HTMLImageElement;
    logoInp.addEventListener('change', () => {
      const f = logoInp.files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        logoDataUrl = String(fr.result || '');
        if (logoDataUrl) {
          logoPreview.src = logoDataUrl;
          logoPreview.classList.remove('hidden');
        }
      };
      fr.readAsDataURL(f);
    });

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
      const sym = currSel.value;
      items.forEach((item, idx) => {
        const row = el('div', 'grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-900');
        const dIn = createInput('text', item.desc, 'Line item description');
        dIn.className = 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 sm:col-span-5';
        const qIn = createInput('number', String(item.qty), 'Qty', { min: '0', step: 'any' });
        qIn.className = 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 sm:col-span-2';
        const rIn = createInput('number', String(item.rate), 'Unit Rate', { min: '0', step: 'any' });
        rIn.className = 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 sm:col-span-2';
        const lineTot = el('div', 'text-right text-xs font-bold text-slate-900 dtb-mono sm:col-span-2', `${sym}${(item.qty * item.rate).toFixed(2)}`);

        dIn.addEventListener('input', () => { item.desc = dIn.value; });
        qIn.addEventListener('input', () => {
          item.qty = Number(qIn.value) || 0;
          lineTot.textContent = `${currSel.value}${(Math.max(0, item.qty) * Math.max(0, item.rate)).toFixed(2)}`;
          updateTotals();
        });
        rIn.addEventListener('input', () => {
          item.rate = Number(rIn.value) || 0;
          lineTot.textContent = `${currSel.value}${(Math.max(0, item.qty) * Math.max(0, item.rate)).toFixed(2)}`;
          updateTotals();
        });
        const rm = createButton('×', 'danger', () => {
          if (items.length <= 1) return;
          items.splice(idx, 1);
          renderItems();
          updateTotals();
        });
        rm.className += ' sm:col-span-1 no-print';
        row.append(dIn, qIn, rIn, lineTot, rm);
        itemsContainer.append(row);
      });
      updateTotals();
    };

    const metaGrid = el('div', 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4');
    metaGrid.append(
      createField('inv-no', 'Invoice #', invNo),
      createField('inv-date', 'Issue Date', invDate),
      createField('inv-due', 'Due Date', dueDate),
      createField('inv-cur', 'Currency', currSel)
    );
    const partyGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2');
    partyGrid.append(createField('inv-from', 'From', fromTa), createField('inv-to', 'Bill To', toTa));
    const rateGrid = el('div', 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2');
    rateGrid.append(createField('inv-disc', 'Discount (%)', discInp), createField('inv-tax', 'Tax (%)', taxInp));
    currSel.addEventListener('change', renderItems);
    [discInp, taxInp].forEach((n) => n.addEventListener('input', updateTotals));

    const actions = el('div', 'mt-4 flex flex-wrap gap-2 no-print');
    actions.append(
      createButton('+ Add Line Item', 'secondary', () => {
        items.push({ desc: 'New Service Item', qty: 1, rate: 100 });
        renderItems();
      }),
      createButton('Upload Business Logo', 'secondary', () => logoInp.click()),
      createButton('Print / Save as PDF', 'primary', () => {
        trackToolEvent('tool_complete', slug);
        window.print();
      })
    );

    const sheet = el('div', 'mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dtb-preserve-colors print-only-area');
    const sheetHead = el('div', 'flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4');
    sheetHead.append(el('div', 'text-2xl font-extrabold tracking-tight text-slate-900', 'INVOICE'), logoPreview, logoInp);
    sheet.append(sheetHead, metaGrid, partyGrid, el('div', 'mt-4'), itemsContainer, rateGrid, totalsBox, el('div', 'mt-4'), createField('inv-notes', 'Payment Terms & Notes', notesTa));
    root.append(disclaimer, sheet, actions);
    renderItems();
    return;
  }

  // 8. Group Expense Splitter (with currency selector + balance table)
  if (slug === 'expense-splitter') {
    const currSel = createSelect([
      { value: '$', label: 'USD ($)' },
      { value: '€', label: 'EUR (€)' },
      { value: '£', label: 'GBP (£)' },
      { value: '₹', label: 'INR (₹)' },
    ]);
    const namesInp = createInput('text', 'Alex, Priya, Sam', 'Comma-separated names');
    const expTa = createTextarea(5, 'One expense per line as "Name: Amount" (e.g., Alex: 90)', true);
    expTa.value = 'Alex: 120\nPriya: 60\nSam: 0';

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const sym = currSel.value;
      const participants = namesInp.value.split(',').map((s) => s.trim()).filter(Boolean);
      const expenses = expTa.value
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          const [payer, amtRaw] = line.split(/[:=]/);
          return { payer: (payer || '').trim(), amount: Number((amtRaw || '').trim()) };
        });
      const res = settleExpenses(participants, expenses);
      if (!res.ok) return alert.showError(res.error);

      outputWrap.append(
        createStatGrid([
          { label: 'Total Group Spend', value: `${sym}${res.totalSpent.toFixed(2)}` },
          { label: 'Fair Equal Share', value: `${sym}${res.perPersonShare.toFixed(2)}` },
          { label: 'Min Settlements', value: String(res.transfers.length) },
        ])
      );

      const balCard = el('div', 'rounded-xl border p-4 dtb-card space-y-2');
      balCard.append(el('div', 'text-xs font-bold uppercase tracking-wider opacity-75', 'Individual Balances'));
      res.balances.forEach((b) => {
        const netLabel = b.net >= 0 ? `Gets back ${sym}${b.net.toFixed(2)}` : `Owes ${sym}${Math.abs(b.net).toFixed(2)}`;
        balCard.append(el('div', 'flex justify-between text-xs', '').appendChild(el('span', 'font-semibold', `${b.name} (paid ${sym}${b.paid.toFixed(2)})`)).parentElement!);
        balCard.lastElementChild?.append(el('span', `dtb-mono font-bold ${b.net >= 0 ? 'text-emerald-400' : 'text-amber-400'}`, netLabel));
      });
      outputWrap.append(balCard);

      const list = el('div', 'space-y-2');
      if (res.transfers.length === 0) {
        list.append(el('div', 'rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400', 'Everyone is already settled cleanly!'));
      } else {
        res.transfers.forEach((t) => {
          list.append(
            el('div', 'rounded-xl border p-3 text-sm dtb-card', `${t.from} pays ${t.to} ${sym}${t.amount.toFixed(2)}`)
          );
        });
      }
      outputWrap.append(
        list,
        createCopyButton(() => res.transfers.map((t) => `${t.from} -> ${t.to}: ${sym}${t.amount.toFixed(2)}`).join('\n') || 'Settled', slug, 'Copy Settlements')
      );
      trackToolEvent('tool_complete', slug);
    };

    const topRow = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-4');
    topRow.append(
      createField('es-names', 'Participants (comma-separated)', namesInp),
      createField('es-cur', 'Currency', currSel)
    );
    topRow.firstElementChild?.classList.add('sm:col-span-3');
    const actions = el('div', 'mt-4 flex flex-wrap gap-2');
    actions.append(createButton('Settle Group Expenses', 'primary', run));
    [currSel, namesInp, expTa].forEach((n) => n.addEventListener('input', run));
    root.append(topRow, el('div', 'mt-3'), createField('es-exp', 'Paid Expenses (Name: Amount per line)', expTa), actions, alert.box, outputWrap);
    run();
    return;
  }

  // 9. Tip Calculator & Bill Splitter
  if (slug === 'tip-calculator') {
    const currSel = createSelect([
      { value: '$', label: 'USD ($)' },
      { value: '€', label: 'EUR (€)' },
      { value: '£', label: 'GBP (£)' },
      { value: '₹', label: 'INR (₹)' },
    ]);
    const billInp = createInput('number', '85', '', { min: '0', step: 'any' });
    const taxInp = createInput('number', '6.8', '', { min: '0', step: 'any' });
    const tipInp = createInput('number', '18', '', { min: '0', step: 'any' });
    const pplInp = createInput('number', '3', '', { min: '1', max: '100' });
    const preTaxCb = createCheckbox('Calculate tip on pre-tax subtotal only', true);
    const roundCb = createCheckbox('Round per-person total up to nearest whole currency unit', false);

    const run = () => {
      alert.clear();
      outputWrap.innerHTML = '';
      const bill = parseFiniteNumber(billInp.value);
      const tax = parseFiniteNumber(taxInp.value) ?? 0;
      const pct = parseFiniteNumber(tipInp.value);
      const ppl = parseFiniteNumber(pplInp.value) ?? 1;
      if (bill === null || pct === null) return alert.showError('Enter valid numeric bill and tip percentage.');
      const res = calculateTip({
        billSubtotal: bill,
        taxAmount: tax,
        tipPercent: pct,
        tipOnPreTax: preTaxCb.input.checked,
        people: ppl,
        roundPerPerson: roundCb.input.checked,
      });
      if (!res.ok) return alert.showError(res.error);
      const sym = currSel.value;
      outputWrap.append(
        createStatGrid([
          { label: 'Tip Amount', value: `${sym}${res.tipAmount.toFixed(2)}` },
          { label: 'Grand Total', value: `${sym}${res.grandTotal.toFixed(2)}` },
          { label: 'Each Person Pays', value: `${sym}${res.perPersonTotal.toFixed(2)}` },
          { label: 'Tip per Person', value: `${sym}${res.perPersonTip.toFixed(2)}` },
        ])
      );
      trackToolEvent('tool_complete', slug);
    };

    const pctPills = el('div', 'mb-3 flex flex-wrap items-center gap-2');
    pctPills.append(el('span', 'text-xs font-medium opacity-75', 'Quick Tip:'));
    [10, 15, 18, 20, 25].forEach((p) =>
      pctPills.append(createButton(`${p}%`, 'secondary', () => { tipInp.value = String(p); run(); }))
    );
    const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5');
    grid.append(
      createField('tip-cur', 'Currency', currSel),
      createField('tip-bill', 'Bill Subtotal', billInp),
      createField('tip-tax', 'Tax Amount', taxInp),
      createField('tip-pct', 'Tip %', tipInp),
      createField('tip-ppl', 'Split Between', pplInp)
    );
    const opts = el('div', 'mt-3 flex flex-wrap gap-4');
    opts.append(preTaxCb.wrap, roundCb.wrap);
    [currSel, billInp, taxInp, tipInp, pplInp, preTaxCb.input, roundCb.input].forEach((n) => n.addEventListener('input', run));
    root.append(pctPills, grid, opts, alert.box, outputWrap);
    run();
    return;
  }

  // 10. Percentage-Based Salary & Budget Planner
  const currSel = createSelect([
    { value: '$', label: 'USD ($)' },
    { value: '€', label: 'EUR (€)' },
    { value: '£', label: 'GBP (£)' },
    { value: '₹', label: 'INR (₹)' },
  ]);
  const salInp = createInput('number', '75000', '', { min: '0', step: 'any' });
  const hikeInp = createInput('number', '8', '', { min: '-99', step: 'any' });
  const hrsInp = createInput('number', '40', '', { min: '1', max: '168' });
  const needsInp = createInput('number', '50');
  const wantsInp = createInput('number', '30');
  const saveInp = createInput('number', '20');

  const run = () => {
    alert.clear();
    outputWrap.innerHTML = '';
    const base = parseFiniteNumber(salInp.value);
    const hike = parseFiniteNumber(hikeInp.value);
    const hrs = parseFiniteNumber(hrsInp.value) ?? 40;
    if (base === null || hike === null) return alert.showError('Enter numeric salary and raise percentage values.');

    const res = calculateSalaryRaise(base, hike, hrs);
    if (!res.ok) return alert.showError(res.error);

    const nPct = Math.max(0, Number(needsInp.value) || 0);
    const wPct = Math.max(0, Number(wantsInp.value) || 0);
    const sPct = Math.max(0, Number(saveInp.value) || 0);
    const sym = currSel.value;

    outputWrap.append(
      createStatGrid([
        { label: 'New Annual Salary', value: `${sym}${formatNumber(res.newAnnual, 2)}` },
        { label: 'Raise Delta / Year', value: `${res.raiseAmount >= 0 ? '+' : ''}${sym}${formatNumber(res.raiseAmount, 2)}` },
        { label: 'Gross Monthly', value: `${sym}${formatNumber(res.monthly, 2)}` },
        { label: 'Biweekly / Weekly', value: `${sym}${formatNumber(res.biweekly, 2)} / ${sym}${formatNumber(res.weekly, 2)}` },
        { label: `Hourly (${hrs}h/wk)`, value: `${sym}${formatNumber(res.hourly, 2)}` },
      ]),
      createRatioBar([
        { label: `Needs (${sym}${formatNumber((res.monthly * nPct) / 100, 0)}/mo)`, value: nPct, colorClass: 'bg-sky-500' },
        { label: `Wants (${sym}${formatNumber((res.monthly * wPct) / 100, 0)}/mo)`, value: wPct, colorClass: 'bg-violet-500' },
        { label: `Savings (${sym}${formatNumber((res.monthly * sPct) / 100, 0)}/mo)`, value: sPct, colorClass: 'bg-emerald-500' },
      ])
    );

    if (Math.abs(nPct + wPct + sPct - 100) > 0.01) {
      alert.showInfo(`Budget percentages currently sum to ${(nPct + wPct + sPct).toFixed(0)}% (target is 100%).`);
    }
    trackToolEvent('tool_complete', slug);
  };

  const grid = el('div', 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4');
  grid.append(
    createField('sal-cur', 'Currency', currSel),
    createField('sal-base', 'Current Annual Salary', salInp),
    createField('sal-hike', 'Raise (%)', hikeInp),
    createField('sal-hrs', 'Hours / Week', hrsInp)
  );
  const splitGrid = el('div', 'mt-3 grid grid-cols-3 gap-3');
  splitGrid.append(createField('sal-n', 'Needs %', needsInp), createField('sal-w', 'Wants %', wantsInp), createField('sal-sv', 'Savings %', saveInp));
  const resetBudget = createButton('Reset 50 / 30 / 20 Split', 'secondary', () => {
    needsInp.value = '50';
    wantsInp.value = '30';
    saveInp.value = '20';
    run();
  });
  [currSel, salInp, hikeInp, hrsInp, needsInp, wantsInp, saveInp].forEach((n) => n.addEventListener('input', run));
  root.append(grid, splitGrid, el('div', 'mt-3').appendChild(resetBudget).parentElement!, alert.box, outputWrap);
  run();
}
