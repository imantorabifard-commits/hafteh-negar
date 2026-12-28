'use strict';

const STORAGE_KEY = 'hafteh-negar-habits';

const WEEKDAYS = [
  { short: 'ش', full: 'شنبه' },
  { short: 'ی', full: 'یکشنبه' },
  { short: 'د', full: 'دوشنبه' },
  { short: 'س', full: 'سه‌شنبه' },
  { short: 'چ', full: 'چهارشنبه' },
  { short: 'پ', full: 'پنجشنبه' },
  { short: 'ج', full: 'جمعه' },
];

const defaultHabits = [
  {
    id: 'habit-1',
    title: 'پیاده‌روی ۲۰ دقیقه',
    checks: [true, true, false, true, true, true, false],
  },
  {
    id: 'habit-2',
    title: 'بدون شبکه قبل از ظهر',
    checks: [true, false, false, true, true, false, false],
  },
  {
    id: 'habit-3',
    title: 'تمرین کد ۳۰ دقیقه',
    checks: [true, true, true, true, true, true, false],
  },
  {
    id: 'habit-4',
    title: 'خواب قبل از ۱۲',
    checks: [true, true, false, false, true, true, false],
  },
];

const weekRangeText = document.getElementById('week-range-text');
const overallPercentEl = document.getElementById('stat-overall-percent');
const overallBreakdownEl = document.getElementById('stat-overall-breakdown');
const activeHabitsEl = document.getElementById('stat-active-habits');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const bestStreakEl = document.getElementById('stat-best-streak');
const bestStreakLabel = document.getElementById('stat-best-streak-label');
const todayScoreEl = document.getElementById('stat-today-score');
const todayLabelEl = document.getElementById('stat-today-label');
const habitForm = document.getElementById('habit-form');
const habitInput = document.getElementById('habit-input');
const formError = document.getElementById('form-error');
const habitList = document.getElementById('habit-list');
const emptyState = document.getElementById('empty-state');
const resetWeekBtn = document.getElementById('reset-week-btn');

const todayIndex = (new Date().getDay() + 1) % 7;
let habits = loadHabits();

function toFa(num) {
  return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

function countDone(checks) {
  let count = 0;
  for (const done of checks) {
    if (done) count += 1;
  }
  return count;
}

function completion(checks) {
  if (!checks.length) return 0;
  return Math.round((countDone(checks) / checks.length) * 100);
}

function longestStreak(checks) {
  let best = 0;
  let current = 0;

  for (const done of checks) {
    if (done) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }

  return best;
}

function getStats(list) {
  const totalHabits = list.length;
  const totalPossible = totalHabits * WEEKDAYS.length;

  let totalDone = 0;
  let todayDone = 0;
  let bestStreak = 0;
  let bestStreakTitle = '';

  list.forEach((habit) => {
    totalDone += countDone(habit.checks);

    if (habit.checks[todayIndex]) {
      todayDone += 1;
    }

    const streak = longestStreak(habit.checks);
    if (streak > bestStreak) {
      bestStreak = streak;
      bestStreakTitle = habit.title;
    }
  });

  const overallPercent = totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100);

  return {
    totalHabits,
    totalPossible,
    totalDone,
    overallPercent,
    todayDone,
    todayRemaining: totalHabits - todayDone,
    bestStreak,
    bestStreakTitle,
  };
}

function getWeekRangeLabel() {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - todayIndex);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  try {
    const dayFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' });
    const monthFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' });

    const startDay = dayFmt.format(start);
    const endDay = dayFmt.format(end);
    const startMonth = monthFmt.format(start);
    const endMonth = monthFmt.format(end);

    if (startMonth === endMonth) {
      return `${startDay} تا ${endDay} ${endMonth}`;
    }
    return `${startDay} ${startMonth} تا ${endDay} ${endMonth}`;
  } catch {
    return 'هفته جاری';
  }
}

function copyDefaults() {
  return defaultHabits.map((h) => ({
    id: h.id,
    title: h.title,
    checks: [...h.checks],
  }));
}

function isValidHabit(item) {
  return (
    item &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    Array.isArray(item.checks) &&
    item.checks.length === 7 &&
    item.checks.every((v) => typeof v === 'boolean')
  );
}

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return copyDefaults();
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every(isValidHabit)) {
      return parsed;
    }
  } catch {
    return copyDefaults();
  }
  return copyDefaults();
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch {
    return;
  }
}

function createTrashIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon icon--sm');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const top = document.createElementNS(ns, 'path');
  top.setAttribute('d', 'M3 6h18');

  const body = document.createElementNS(ns, 'path');
  body.setAttribute('d', 'M8 6V4h8v2M6 6l1 14h10l1-14');

  const l1 = document.createElementNS(ns, 'line');
  l1.setAttribute('x1', '10');
  l1.setAttribute('y1', '11');
  l1.setAttribute('x2', '10');
  l1.setAttribute('y2', '16');

  const l2 = document.createElementNS(ns, 'line');
  l2.setAttribute('x1', '14');
  l2.setAttribute('y1', '11');
  l2.setAttribute('x2', '14');
  l2.setAttribute('y2', '16');

  svg.append(top, body, l1, l2);
  return svg;
}

function createHabitItem(habit) {
  const doneCount = countDone(habit.checks);
  const percent = completion(habit.checks);

  const li = document.createElement('li');
  li.className = 'habit-item';

  const head = document.createElement('header');
  head.className = 'habit-item__head';

  const info = document.createElement('section');
  info.className = 'habit-item__info';

  const title = document.createElement('h2');
  title.className = 'habit-item__title';
  title.textContent = habit.title;

  const meta = document.createElement('p');
  meta.className = 'habit-item__meta';
  meta.textContent = `${toFa(doneCount)} از ${toFa(7)} روز این هفته`;

  info.append(title, meta);

  const actions = document.createElement('span');
  actions.className = 'habit-item__actions';

  const percentSpan = document.createElement('span');
  percentSpan.className = 'habit-item__percent';
  percentSpan.textContent = `${toFa(percent)}٪`;

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.dataset.id = habit.id;
  deleteBtn.setAttribute('aria-label', `حذف عادت ${habit.title}`);
  deleteBtn.title = 'حذف عادت';
  deleteBtn.appendChild(createTrashIcon());

  actions.append(percentSpan, deleteBtn);
  head.append(info, actions);

  const daysGrid = document.createElement('ul');
  daysGrid.className = 'days-grid';
  daysGrid.setAttribute('aria-label', `روزهای هفته برای ${habit.title}`);

  WEEKDAYS.forEach((day, dayIdx) => {
    const isDone = habit.checks[dayIdx];
    const isToday = dayIdx === todayIndex;

    const col = document.createElement('li');
    col.className = 'day-col';

    const label = document.createElement('span');
    label.className = isToday ? 'day-label day-label--today' : 'day-label';
    label.textContent = day.short;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stamp-btn';
    if (isDone) btn.classList.add('stamp-btn--done');
    if (isToday) btn.classList.add('stamp-btn--today');

    btn.dataset.action = 'toggle';
    btn.dataset.id = habit.id;
    btn.dataset.day = String(dayIdx);
    btn.setAttribute('aria-pressed', String(isDone));
    btn.setAttribute('aria-label', `${habit.title} - ${day.full}: ${isDone ? 'انجام شده' : 'انجام نشده'}`);

    col.append(label, btn);
    daysGrid.appendChild(col);
  });

  li.append(head, daysGrid);
  return li;
}

function render() {
  const stats = getStats(habits);

  weekRangeText.textContent = getWeekRangeLabel();

  overallPercentEl.textContent = `${toFa(stats.overallPercent)}٪`;
  overallBreakdownEl.textContent = `${toFa(stats.totalDone)} از ${toFa(stats.totalPossible)} تیک`;
  activeHabitsEl.textContent = `${toFa(stats.totalHabits)} عادت فعال`;
  progressFill.style.width = `${stats.overallPercent}%`;
  progressBar.setAttribute('aria-valuenow', String(stats.overallPercent));

  bestStreakEl.textContent = toFa(stats.bestStreak);
  if (stats.bestStreak > 0 && stats.bestStreakTitle) {
    bestStreakLabel.textContent = `روز پیاپی · ${stats.bestStreakTitle}`;
  } else {
    bestStreakLabel.textContent = 'روز پیاپی';
  }

  todayScoreEl.textContent = `${toFa(stats.todayDone)} / ${toFa(stats.totalHabits)}`;
  const todayName = WEEKDAYS[todayIndex].full;
  if (stats.totalHabits === 0) {
    todayLabelEl.textContent = `${todayName} · بدون عادت`;
  } else if (stats.todayRemaining === 0) {
    todayLabelEl.textContent = `${todayName} · همه انجام شد`;
  } else {
    todayLabelEl.textContent = `${todayName} · ${toFa(stats.todayRemaining)} عادت مانده`;
  }

  const fragment = document.createDocumentFragment();
  habits.forEach((habit) => {
    fragment.appendChild(createHabitItem(habit));
  });
  habitList.replaceChildren(fragment);

  const isEmpty = habits.length === 0;
  emptyState.hidden = !isEmpty;
  resetWeekBtn.disabled = isEmpty || stats.totalDone === 0;
}

habitForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = habitInput.value.trim();
  if (!title) {
    formError.textContent = 'لطفاً نام عادت را وارد کنید.';
    habitInput.focus();
    return;
  }

  habits.unshift({
    id: `h-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    checks: [false, false, false, false, false, false, false],
  });

  saveHabits();
  habitInput.value = '';
  formError.textContent = '';
  render();
  habitInput.focus();
});

habitInput.addEventListener('input', () => {
  if (formError.textContent) {
    formError.textContent = '';
  }
});

habitList.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id, day } = btn.dataset;

  if (action === 'toggle') {
    const habit = habits.find((h) => h.id === id);
    const dayIdx = Number(day);
    if (!habit || dayIdx < 0 || dayIdx > 6) return;

    habit.checks[dayIdx] = !habit.checks[dayIdx];
    saveHabits();
    render();
  }

  if (action === 'delete') {
    habits = habits.filter((h) => h.id !== id);
    saveHabits();
    render();
  }
});

resetWeekBtn.addEventListener('click', () => {
  if (habits.length === 0) return;
  if (!confirm('همه تیک‌های این هفته پاک شود؟ نام عادت‌ها باقی می‌ماند.')) return;

  habits = habits.map((h) => ({
    id: h.id,
    title: h.title,
    checks: [false, false, false, false, false, false, false],
  }));

  saveHabits();
  render();
});

render();
