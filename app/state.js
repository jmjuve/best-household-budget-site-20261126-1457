// Hearth & Ledger — state: one household, three months, saved in this browser.
// Everything the pages show is derived here, so the numbers always agree.
import {
  CATEGORIES, INCOME_SOURCES, BILLS, BILLS_PAID_SEED,
  NOVEMBER_EXPENSES, CLOSED_MONTHS, GOALS_SEED, MONTH_ORDER, MONTH_LABELS,
} from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money0 = (n) => '$' + Math.round(Number(n)).toLocaleString('en-US');
export const pct = (n) => Math.round(n * 10) / 10 + '%';

function seedState() {
  const planned = {};
  for (const c of CATEGORIES) planned[c.id] = c.planned;
  const months = {};
  for (const key of MONTH_ORDER) {
    if (key === '2026-11') {
      months[key] = {
        income: INCOME_SOURCES.reduce((s, x) => s + x.amount, 0),
        planned: { ...planned },
        expenses: NOVEMBER_EXPENSES.map((e) => ({ ...e })),
        billsPaid: { ...BILLS_PAID_SEED[key] },
        closed: false,
      };
    } else {
      months[key] = {
        income: CLOSED_MONTHS[key].income,
        planned: { ...planned },
        spentByCategory: { ...CLOSED_MONTHS[key].spent },
        billsPaid: { ...BILLS_PAID_SEED[key] },
        closed: true,
      };
    }
  }
  return { currentMonth: '2026-11', months, goals: GOALS_SEED.map((g) => ({ ...g })) };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.months || !parsed.months['2026-11']) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode: keep it in memory */ }
}

export function resetState() {
  const fresh = seedState();
  state.currentMonth = fresh.currentMonth;
  state.months = fresh.months;
  state.goals = fresh.goals;
  saveState();
}

export function monthLabel(key) { return MONTH_LABELS[key] || key; }
export function currentMonth() { return state.months[state.currentMonth]; }
export function setMonth(key) {
  if (state.months[key]) { state.currentMonth = key; saveState(); }
}
export function stepMonth(dir) {
  const i = MONTH_ORDER.indexOf(state.currentMonth);
  const next = MONTH_ORDER[i + dir];
  if (next) setMonth(next);
  return state.currentMonth;
}

// --- derived figures for one month ---
export function spentByCategory(month) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  if (month.expenses) {
    for (const e of month.expenses) out[e.category] = (out[e.category] || 0) + e.amount;
  } else if (month.spentByCategory) {
    for (const c of CATEGORIES) out[c.id] = month.spentByCategory[c.id] || 0;
  }
  return out;
}

export function monthTotals(month) {
  const spent = spentByCategory(month);
  const totalSpent = Object.values(spent).reduce((s, x) => s + x, 0);
  const totalPlanned = Object.values(month.planned).reduce((s, x) => s + x, 0);
  const saved = spent.savings || 0;
  return {
    spent, totalSpent, totalPlanned,
    income: month.income,
    left: month.income - totalSpent,
    unallocated: month.income - totalPlanned,
    savingsRate: month.income ? (saved / month.income) * 100 : 0,
  };
}

export function groupShare(month, group) {
  const totals = monthTotals(month);
  const planned = CATEGORIES.filter((c) => c.group === group)
    .reduce((s, c) => s + (month.planned[c.id] || 0), 0);
  return { planned, share: month.income ? (planned / month.income) * 100 : 0, totals };
}

export function billsFor(monthKey) {
  const paid = state.months[monthKey].billsPaid;
  return BILLS.map((b) => ({ ...b, paid: !!paid[b.id] }));
}

export function billsTotals(monthKey) {
  const bills = billsFor(monthKey);
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const paid = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return { total, paid, unpaid: total - paid, count: bills.length, unpaidCount: bills.filter((b) => !b.paid).length };
}

// --- mutations (live month only for expenses; bills and goals any month shown) ---
export function addExpense({ date, category, amount, note }) {
  const month = currentMonth();
  if (month.closed) return null;
  const id = 'e' + Date.now().toString(36);
  const entry = { id, date, category, amount: Math.round(amount * 100) / 100, note: note || 'No note' };
  month.expenses.push(entry);
  month.expenses.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState();
  return entry;
}

export function deleteExpense(id) {
  const month = currentMonth();
  if (month.closed) return false;
  const i = month.expenses.findIndex((e) => e.id === id);
  if (i === -1) return false;
  month.expenses.splice(i, 1);
  saveState();
  return true;
}

export function setPlanned(categoryId, amount) {
  const month = currentMonth();
  month.planned[categoryId] = Math.max(0, Math.round(amount * 100) / 100);
  saveState();
}

export function applyPreset(name) {
  const month = currentMonth();
  const income = month.income;
  const presets = {
    balanced: { housing: 1850, groceries: 720, dining: 240, transport: 310, utilities: 265, kids: 380, health: 220, fun: 150, clothing: 120, home: 180, savings: 1300, misc: 165 },
    saver: { housing: 1850, groceries: 640, dining: 120, transport: 280, utilities: 250, kids: 350, health: 220, fun: 60, clothing: 60, home: 120, savings: 1800, misc: 80 },
    easy: { housing: 1850, groceries: 780, dining: 320, transport: 340, utilities: 280, kids: 420, health: 240, fun: 220, clothing: 160, home: 220, savings: 900, misc: 220 },
  };
  const preset = presets[name];
  if (!preset) return false;
  month.planned = { ...preset };
  saveState();
  return true;
}

export function toggleBill(billId) {
  const month = currentMonth();
  month.billsPaid[billId] = !month.billsPaid[billId];
  saveState();
  return month.billsPaid[billId];
}

export function contributeToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || !(amount > 0)) return null;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState();
  return goal;
}

export function addGoal(name, target) {
  const goal = { id: 'g' + Date.now().toString(36), name, target: Math.round(target * 100) / 100, saved: 0, note: 'Started this month.' };
  state.goals.push(goal);
  saveState();
  return goal;
}

export function categoryById(id) { return CATEGORIES.find((c) => c.id === id); }
