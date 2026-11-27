// Hearth & Ledger — router and wiring. Hash routes, one page per section:
// #/ dashboard · #/planner · #/expenses · #/goals · #/bills · #/reports.
// All state lives in state.js; this file only routes, renders and wires controls.
import { MONTH_ORDER, MONTH_LABELS, TODAY } from './data.js';
import {
  state, currentMonth, monthTotals, setMonth, stepMonth,
  addExpense, deleteExpense, setPlanned, applyPreset,
  toggleBill, contributeToGoal, addGoal, resetState, saveState,
} from './state.js';
import {
  renderDashboard, afterDashboard,
  renderPlanner, renderExpenses, renderGoals, renderBills,
  renderReports, afterReports,
} from './views.js';

const app = document.getElementById('app');
let expenseFilter = 'all';

const ROUTES = {
  '': { render: renderDashboard, after: afterDashboard },
  'planner': { render: renderPlanner, after: null },
  'expenses': { render: () => renderExpenses(expenseFilter), after: null },
  'goals': { render: renderGoals, after: null },
  'bills': { render: renderBills, after: null },
  'reports': { render: renderReports, after: afterReports },
};

function route() {
  const hash = (location.hash || '#/').replace(/^#\/?/, '');
  const key = hash.split('/')[0];
  const page = ROUTES[key] || ROUTES[''];
  app.innerHTML = page.render();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === (ROUTES[key] ? key : ''));
  });
  updateMonthLabel();
  if (page.after) page.after();
  window.scrollTo(0, 0);
}

function updateMonthLabel() {
  const label = document.getElementById('month-label');
  if (label) label.textContent = MONTH_LABELS[state.currentMonth];
  const prev = document.getElementById('month-prev');
  const next = document.getElementById('month-next');
  if (prev) prev.disabled = MONTH_ORDER.indexOf(state.currentMonth) === 0;
  if (next) next.disabled = MONTH_ORDER.indexOf(state.currentMonth) === MONTH_ORDER.length - 1;
}

function rerender() { route(); }

document.getElementById('month-prev').addEventListener('click', () => { stepMonth(-1); rerender(); });
document.getElementById('month-next').addEventListener('click', () => { stepMonth(1); rerender(); });
document.getElementById('reset-data').addEventListener('click', () => {
  resetState();
  expenseFilter = 'all';
  rerender();
});

// One delegated handler for every control inside the page.
app.addEventListener('click', (event) => {
  const preset = event.target.closest('[data-preset]');
  if (preset) {
    document.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    preset.setAttribute('aria-pressed', 'true');
    applyPreset(preset.dataset.preset);
    rerender();
    return;
  }
  const del = event.target.closest('[data-delete]');
  if (del) {
    deleteExpense(del.dataset.delete);
    rerender();
    return;
  }
  const bill = event.target.closest('[data-bill]');
  if (bill) {
    toggleBill(bill.dataset.bill);
    rerender();
  }
});

app.addEventListener('change', (event) => {
  const plan = event.target.closest('[data-plan]');
  if (plan) {
    setPlanned(plan.dataset.plan, Number(plan.value) || 0);
    rerender();
    return;
  }
  if (event.target.id === 'filter-category') {
    expenseFilter = event.target.value;
    rerender();
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'expense-form') {
    const amount = Number(document.getElementById('f-amount').value);
    const entry = addExpense({
      date: document.getElementById('f-date').value || TODAY,
      category: document.getElementById('f-category').value,
      amount,
      note: document.getElementById('f-note').value.trim(),
    });
    if (entry) rerender();
    return;
  }
  if (form.id === 'goal-form') {
    const name = document.getElementById('g-name').value.trim();
    const target = Number(document.getElementById('g-target').value);
    if (name && target > 0) {
      addGoal(name, target);
      rerender();
    }
    return;
  }
  const goalForm = form.dataset.goalForm;
  if (goalForm) {
    const amount = Number(form.querySelector('input[type="number"]').value);
    if (amount > 0) {
      contributeToGoal(goalForm, amount);
      rerender();
    }
  }
});

window.addEventListener('hashchange', route);

// Test hook for the playtest: read-only totals plus the live month's figures.
window.__budget = {
  state: () => ({
    month: state.currentMonth,
    income: currentMonth().income,
    totals: monthTotals(currentMonth()),
    goals: state.goals.map((g) => ({ id: g.id, name: g.name, saved: g.saved, target: g.target })),
    billsPaid: { ...currentMonth().billsPaid },
    expenseCount: (currentMonth().expenses || []).length,
  }),
};

route();
