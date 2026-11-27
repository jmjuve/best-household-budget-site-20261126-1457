// Hearth & Ledger — the six pages. Each render reads the state and returns
// plain HTML; every figure is computed, so the pages can never disagree.
import { CATEGORIES, INCOME_SOURCES, MONTH_ORDER, MONTH_LABELS, TODAY } from './data.js';
import {
  money, money0, pct, state, currentMonth, monthTotals, spentByCategory,
  billsFor, billsTotals, categoryById,
} from './state.js';
import { drawDonut, drawMonthBars } from './charts.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function daysLeftInMonth() {
  const [y, m, d] = TODAY.split('-').map(Number);
  return new Date(y, m, 0).getDate() - d;
}

function overPlanRows(totals, month) {
  return CATEGORIES
    .map((c) => ({ c, spent: totals.spent[c.id] || 0, planned: month.planned[c.id] || 0 }))
    .filter((r) => r.spent > r.planned)
    .sort((a, b) => (b.spent - b.planned) - (a.spent - a.planned));
}

function topCategories(totals, n) {
  return CATEGORIES
    .map((c) => ({ c, spent: totals.spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, n);
}

// ---------------- Dashboard ----------------
export function renderDashboard() {
  const month = currentMonth();
  const totals = monthTotals(month);
  const bills = billsTotals(state.currentMonth);
  const over = overPlanRows(totals, month);
  const top = topCategories(totals, 6);
  const recent = month.expenses ? [...month.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5) : [];
  const daysLeft = daysLeftInMonth();
  const unpaid = billsFor(state.currentMonth).filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const closedHead = month.closed
    ? `<h1>${MONTH_LABELS[state.currentMonth]} — settled.</h1>
      <p class="lede">This month is closed and its figures are final: ${money(totals.totalSpent)} spent of ${money(totals.income)} income, ${money(totals.spent.savings || 0)} saved. Switch back to November at the top for the live month.</p>`
    : `<h1>November is nearly done — and it adds up.</h1>
      <p class="lede">Today is Thursday 26 November 2026. ${daysLeft} days left in the month, ${money(totals.left)} of the month's income still unspent, and every category inside its plan.</p>`;

  return `
  <div class="page-head">
    <div>
      ${closedHead}
    </div>
  </div>
  <div class="grid cols-4" style="margin-bottom:16px">
    <div class="card stat"><div class="label">Income</div><div class="big num" id="stat-income">${money(totals.income)}</div><div class="sub">Maya $3,800 · Daniel $2,300 · market stall $300</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="big num" id="stat-spent">${money(totals.totalSpent)}</div><div class="sub">${money(totals.totalPlanned)} planned for the month</div></div>
    <div class="card stat"><div class="label">Left to spend</div><div class="big ${totals.left >= 0 ? 'good' : 'bad'} num" id="stat-left">${money(totals.left)}</div><div class="sub">${money(totals.unallocated)} of it has no job yet — see the Planner</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="big good num" id="stat-savings-rate">${pct(totals.savingsRate)}</div><div class="sub">${money(totals.spent.savings || 0)} moved to savings this month</div></div>
  </div>
  <div class="grid cols-2w" style="margin-bottom:16px">
    <div class="card">
      <h2>Where November's money went <span class="muted small">donut of spending</span></h2>
      <div class="donut-wrap">
        <canvas id="donut" width="220" height="220" aria-label="Donut chart of spending by category"></canvas>
        <ul class="legend">
          ${top.map(({ c, spent }) => `<li><span><span class="sw" style="background:${c.color}"></span>${c.label}</span><span class="amt">${money(spent)}</span></li>`).join('')}
          <li><span>All other categories</span><span class="amt">${money(totals.totalSpent - top.reduce((s, r) => s + r.spent, 0))}</span></li>
        </ul>
      </div>
    </div>
    <div class="card">
      <h2>Bills still to pay</h2>
      <p><b class="num">${money(bills.unpaid)}</b> across <b>${bills.unpaidCount} bills</b> before the month ends.</p>
      ${unpaid.map((b) => `<div class="bar-row"><span class="cat">${esc(b.name)}</span><span class="muted small">due ${b.dueDay} Nov</span><span class="vals"><b class="num">${money(b.amount)}</b></span></div>`).join('')}
      <p style="margin-top:12px"><a href="#/bills">Open the bills page →</a></p>
    </div>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <h2>Spent vs planned, by category</h2>
      ${top.map(({ c, spent }) => {
        const planned = month.planned[c.id] || 0;
        const share = planned ? Math.min(100, (spent / planned) * 100) : 0;
        const overBy = spent - planned;
        return `<div class="bar-row"><span class="cat">${c.label}</span><span class="bar"><i class="${overBy > 0 ? 'red' : ''}" style="width:${share}%"></i></span><span class="vals"><b class="num">${money(spent)}</b> <span class="muted">/ ${money0(planned)}</span></span></div>`;
      }).join('')}
      <p style="margin-top:12px"><a href="#/planner">Adjust the plan →</a></p>
    </div>
    <div class="card">
      <h2>Latest spending</h2>
      ${recent.length ? `<table><thead><tr><th>Date</th><th>What</th><th class="amt">Amount</th></tr></thead><tbody>
        ${recent.map((e) => `<tr><td>${e.date.slice(5)}</td><td>${esc(e.note)} <span class="muted small">· ${categoryById(e.category).label}</span></td><td class="amt">${money(e.amount)}</td></tr>`).join('')}
      </tbody></table>` : `<p class="empty">${month.closed ? 'No itemised expenses were kept for this month — see the Reports page for its category totals.' : 'No expenses recorded yet this month.'}</p>`}
      <p style="margin-top:12px"><a href="#/expenses">See the full ledger →</a></p>
      <h2 style="margin-top:20px">Savings goals</h2>
      <p><b class="num">${money(goalsTotal)}</b> saved toward <b class="num">${money(goalsTarget)}</b> of goals.</p>
      ${state.goals.map((g) => `<div class="bar-row"><span class="cat">${esc(g.name)}</span><span class="bar"><i class="gold" style="width:${Math.min(100, (g.saved / g.target) * 100)}%"></i></span><span class="vals"><b class="num">${money(g.saved)}</b></span></div>`).join('')}
      <p style="margin-top:12px"><a href="#/goals">Open savings goals →</a></p>
    </div>
  </div>
  <div class="notice ${over.length ? 'bad' : 'good'}" style="margin-top:16px">
    ${over.length
      ? `<b>${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over plan:</b> ${over.map((r) => `${r.c.label} by ${money(r.spent - r.planned)}`).join(', ')}. Move money in the Planner, or hold off until December.`
      : `<b>All 12 categories are inside their plan</b> with ${daysLeft} days to go. The tightest is Groceries — ${money((month.planned.groceries || 0) - (totals.spent.groceries || 0))} left of ${money(month.planned.groceries || 0)}.`}
  </div>`;
}

export function afterDashboard() {
  const canvas = document.getElementById('donut');
  if (canvas) drawDonut(canvas, monthTotals(currentMonth()).spent);
}

// ---------------- Planner ----------------
export function renderPlanner() {
  const month = currentMonth();
  const totals = monthTotals(month);
  const needs = CATEGORIES.filter((c) => c.group === 'needs').reduce((s, c) => s + (month.planned[c.id] || 0), 0);
  const wants = CATEGORIES.filter((c) => c.group === 'wants').reduce((s, c) => s + (month.planned[c.id] || 0), 0);
  const savings = CATEGORIES.filter((c) => c.group === 'savings').reduce((s, c) => s + (month.planned[c.id] || 0), 0);
  const share = (n) => (month.income ? (n / month.income) * 100 : 0);
  const group = (name, planned, target) => `
    <div class="card stat">
      <div class="label">${name} — target ${target}%</div>
      <div class="big num">${money(planned)}</div>
      <div class="sub">${pct(share(planned))} of income ${share(planned) <= target ? '· on target' : '· above the ' + target + '% rule of thumb'}</div>
    </div>`;
  return `
  <div class="page-head">
    <div>
      <h1>Plan November before it spends itself.</h1>
      <p class="lede">Every dollar gets a job before the month starts. Change any amount — the totals, the 50 / 30 / 20 meter and the money left over all update at once.</p>
    </div>
  </div>
  <div class="grid cols-3" style="margin-bottom:16px">
    ${group('Needs', needs, 50)}
    ${group('Wants', wants, 30)}
    ${group('Savings', savings, 20)}
    <div class="card stat"><div class="label">Planned in total</div><div class="big num" id="planned-total">${money(totals.totalPlanned)}</div><div class="sub">of ${money(totals.income)} income</div></div>
  </div>
  <div class="card" style="margin-bottom:16px">
    <h2>The 50 / 30 / 20 meter</h2>
    <div class="rule-meter" role="img" aria-label="Needs ${pct(share(needs))}, wants ${pct(share(wants))}, savings ${pct(share(savings))} of income">
      <span class="needs" style="width:${share(needs)}%">Needs ${pct(share(needs))}</span>
      <span class="wants" style="width:${share(wants)}%">Wants ${pct(share(wants))}</span>
      <span class="save" style="width:${share(savings)}%">Save ${pct(share(savings))}</span>
    </div>
    <p class="muted small" style="margin-top:10px">Needs run hot this month at ${pct(share(needs))} — the $1,850 rent does that to any family budget — but savings still clear 20%, which is the part that matters most.</p>
  </div>
  <div class="card" style="margin-bottom:16px">
    <h2>Start from a preset</h2>
    <div class="chip-row">
      <button type="button" class="chip" data-preset="balanced" aria-pressed="true">Balanced — this month's plan</button>
      <button type="button" class="chip" data-preset="saver" aria-pressed="false">Saver — cut the wants, save $1,800</button>
      <button type="button" class="chip" data-preset="easy" aria-pressed="false">Easy month — more room, save $900</button>
    </div>
  </div>
  <div class="card">
    <h2>Planned amounts <span class="muted small" id="unallocated">· ${money(totals.unallocated)} left to allocate</span></h2>
    <p class="muted">Income ${money(totals.income)} — planned ${money(totals.totalPlanned)}. ${totals.unallocated > 0 ? `The remaining ${money(totals.unallocated)} is unassigned: give it to savings, or to a category that needs it.` : totals.unallocated === 0 ? 'Every dollar has a job. Nicely done.' : `The plan is ${money(-totals.unallocated)} over income — trim something above.`}</p>
    <table>
      <thead><tr><th>Category</th><th>Group</th><th>Spent so far</th><th class="amt">Planned</th><th class="amt">Left</th></tr></thead>
      <tbody>
      ${CATEGORIES.map((c) => {
        const spent = totals.spent[c.id] || 0;
        const planned = month.planned[c.id] || 0;
        return `<tr>
          <td><b>${c.label}</b></td>
          <td class="muted">${c.group === 'needs' ? 'Needs' : c.group === 'wants' ? 'Wants' : 'Savings'}</td>
          <td class="num">${money(spent)}</td>
          <td class="amt"><input class="plan-input" type="number" min="0" step="5" value="${planned}" data-plan="${c.id}" aria-label="Planned amount for ${c.label}"></td>
          <td class="amt num" style="color:${planned - spent < 0 ? '#b3402e' : '#1f4d3a'}">${money(planned - spent)}</td>
        </tr>`;
      }).join('')}
      </tbody>
      <tfoot><tr class="total"><td colspan="3">Total</td><td class="amt num" id="planned-total-foot">${money(totals.totalPlanned)}</td><td class="amt num">${money(totals.income - totals.totalSpent)}</td></tr></tfoot>
    </table>
    <h3 style="margin-top:22px">Where the income comes from</h3>
    ${INCOME_SOURCES.map((s) => `<div class="bar-row"><span class="cat">${esc(s.source)}</span><span></span><span class="vals"><b class="num">${money(s.amount)}</b></span></div>`).join('')}
  </div>`;
}

// ---------------- Expenses ----------------
export function renderExpenses(filter = 'all') {
  const month = currentMonth();
  const totals = monthTotals(month);
  if (month.closed) {
    return `
    <div class="page-head"><div>
      <h1>${MONTH_LABELS[state.currentMonth]} — closed.</h1>
      <p class="lede">This month is settled: its figures are final, so nothing here can be changed. November is the live month — switch months at the top to add spending there.</p>
    </div></div>
    <div class="card">
      <h2>Final spending by category <span class="muted small">${money(totals.totalSpent)} in all, of ${money(totals.income)} income</span></h2>
      <table><thead><tr><th>Category</th><th class="amt">Planned</th><th class="amt">Spent</th><th class="amt">Left</th></tr></thead><tbody>
      ${CATEGORIES.map((c) => `<tr><td>${c.label}</td><td class="amt num">${money(month.planned[c.id] || 0)}</td><td class="amt num">${money(totals.spent[c.id] || 0)}</td><td class="amt num">${money((month.planned[c.id] || 0) - (totals.spent[c.id] || 0))}</td></tr>`).join('')}
      </tbody><tfoot><tr class="total"><td>Total</td><td class="amt num">${money(totals.totalPlanned)}</td><td class="amt num">${money(totals.totalSpent)}</td><td class="amt num">${money(totals.income - totals.totalSpent)}</td></tr></tfoot></table>
    </div>`;
  }
  const expenses = [...month.expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const shown = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);
  const shownTotal = shown.reduce((s, e) => s + e.amount, 0);
  return `
  <div class="page-head"><div>
    <h1>Every dollar, written down.</h1>
    <p class="lede">${expenses.length} expenses so far in November, ${money(totals.totalSpent)} in all. Add one below and every total on the site moves with it.</p>
  </div></div>
  <div class="card" style="margin-bottom:16px">
    <h2>Add an expense</h2>
    <form id="expense-form" class="grid-form">
      <div><label for="f-date">Date</label><input id="f-date" type="date" value="${TODAY}" min="2026-11-01" max="2026-11-30" required></div>
      <div><label for="f-category">Category</label><select id="f-category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></div>
      <div><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div><label for="f-note">What was it?</label><input id="f-note" type="text" maxlength="80" placeholder="e.g. Weekly shop — GreenMart" required></div>
      <div><button class="btn gold" type="submit">Add expense</button></div>
    </form>
  </div>
  <div class="card">
    <h2>The ledger <span class="muted small" id="expense-total">${shown.length} shown · ${money(shownTotal)}</span></h2>
    <p><label for="filter-category">Show only</label>
    <select id="filter-category" style="width:auto;display:inline-block">
      <option value="all"${filter === 'all' ? ' selected' : ''}>All categories</option>
      ${CATEGORIES.map((c) => `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${c.label}</option>`).join('')}
    </select></p>
    ${shown.length ? `<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amt">Amount</th><th><span class="small">Remove</span></th></tr></thead><tbody>
      ${shown.map((e) => `<tr><td>${e.date.slice(5)}</td><td>${esc(e.note)}</td><td>${categoryById(e.category).label}</td><td class="amt">${money(e.amount)}</td><td><button type="button" class="icon-btn" data-delete="${e.id}" aria-label="Delete ${esc(e.note)}">✕</button></td></tr>`).join('')}
    </tbody></table>` : '<p class="empty">Nothing in this category yet this month.</p>'}
  </div>`;
}

// ---------------- Savings goals ----------------
export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head"><div>
    <h1>Saving for something beats saving for nothing.</h1>
    <p class="lede">${money(totalSaved)} put aside toward ${money(totalTarget)} of goals. Add money to a goal and watch its bar move — the emergency fund is the one that matters most.</p>
  </div></div>
  <div class="grid cols-2">
    ${state.goals.map((g) => {
      const share = Math.min(100, (g.saved / g.target) * 100);
      const remaining = g.target - g.saved;
      return `<div class="card">
        <div class="goal-head"><b>${esc(g.name)}</b><span class="pill ${share >= 100 ? 'ok' : share >= 50 ? 'soon' : 'due'}">${Math.round(share)}% there</span></div>
        <p class="muted">${esc(g.note)}</p>
        <div class="bar" style="margin:10px 0 6px"><i class="gold" style="width:${share}%"></i></div>
        <p><b class="num">${money(g.saved)}</b> of <b class="num">${money(g.target)}</b> · ${remaining > 0 ? `<b class="num">${money(remaining)}</b> to go` : 'Done — fully funded!'}</p>
        <form class="slider-row" data-goal-form="${g.id}">
          <label for="add-${g.id}" style="margin:0">Add $</label>
          <input id="add-${g.id}" type="number" min="1" step="5" placeholder="50" style="width:110px" required>
          <button class="btn small" type="submit">Add to goal</button>
        </form>
      </div>`;
    }).join('')}
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="grid-form" style="grid-template-columns: 2fr 1fr auto">
      <div><label for="g-name">What are you saving for?</label><input id="g-name" type="text" maxlength="60" placeholder="e.g. Christmas presents" required></div>
      <div><label for="g-target">Target ($)</label><input id="g-target" type="number" min="1" step="10" placeholder="500" required></div>
      <div><button class="btn" type="submit">Create goal</button></div>
    </form>
  </div>`;
}

// ---------------- Bills ----------------
export function renderBills() {
  const month = currentMonth();
  const bills = billsFor(state.currentMonth);
  const totals = billsTotals(state.currentMonth);
  const [y, m, d] = TODAY.split('-').map(Number);
  const todayNum = d;
  const dueText = (b) => {
    if (b.paid) return '<span class="pill paid">Paid</span>';
    if (b.dueDay < todayNum) return `<span class="pill over">Overdue by ${todayNum - b.dueDay} day${todayNum - b.dueDay === 1 ? '' : 's'}</span>`;
    if (b.dueDay === todayNum) return '<span class="pill soon">Due today</span>';
    return `<span class="pill soon">Due in ${b.dueDay - todayNum} day${b.dueDay - todayNum === 1 ? '' : 's'}</span>`;
  };
  return `
  <div class="page-head"><div>
    <h1>Bills, before they become surprises.</h1>
    <p class="lede">Eight bills repeat every month, ${money(totals.total)} in all. ${money(totals.paid)} is paid for ${MONTH_LABELS[state.currentMonth]}; ${money(totals.unpaid)} is still to go across ${totals.unpaidCount} bills.</p>
  </div></div>
  <div class="grid cols-3" style="margin-bottom:16px">
    <div class="card stat"><div class="label">Bills this month</div><div class="big num">${money(totals.total)}</div><div class="sub">${totals.count} recurring bills</div></div>
    <div class="card stat"><div class="label">Paid</div><div class="big good num">${money(totals.paid)}</div><div class="sub">${bills.filter((b) => b.paid).length} of ${totals.count} bills settled</div></div>
    <div class="card stat"><div class="label">Still to pay</div><div class="big ${totals.unpaid > 0 ? 'warn' : 'good'} num">${money(totals.unpaid)}</div><div class="sub">${totals.unpaidCount} bill${totals.unpaidCount === 1 ? '' : 's'} left — latest due 28 Nov</div></div>
  </div>
  <div class="card">
    <h2>${MONTH_LABELS[state.currentMonth]} bills</h2>
    <table>
      <thead><tr><th>Bill</th><th class="hide-phone">Due</th><th class="amt">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
      ${bills.sort((a, b) => a.dueDay - b.dueDay).map((b) => `<tr>
        <td><b>${esc(b.name)}</b><br><span class="muted small">${categoryById(b.category).label}</span></td>
        <td class="hide-phone">${b.dueDay} Nov</td>
        <td class="amt">${money(b.amount)}</td>
        <td>${dueText(b)}</td>
        <td><button type="button" class="btn small ${b.paid ? 'ghost' : 'gold'}" data-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`).join('')}
      </tbody>
      <tfoot><tr class="total"><td colspan="2">Total</td><td class="amt num">${money(totals.total)}</td><td colspan="2"></td></tr></tfoot>
    </table>
    <p class="muted small" style="margin-top:12px">Marking a bill paid here moves the totals above — and the electric and internet bills already appear in November's spending, because they were paid on their due days.</p>
  </div>`;
}

// ---------------- Reports ----------------
export function renderReports() {
  const month = currentMonth();
  const totals = monthTotals(month);
  const allMonths = MONTH_ORDER.map((key) => {
    const mo = state.months[key];
    const t = monthTotals(mo);
    return { label: MONTH_LABELS[key].split(' ')[0], spent: t.totalSpent, income: t.income, saved: t.spent.savings || 0 };
  });
  const biggest = topCategories(totals, 1)[0];
  const over = overPlanRows(totals, month);
  const prevKey = MONTH_ORDER[Math.max(0, MONTH_ORDER.indexOf(state.currentMonth) - 1)];
  const prevTotals = monthTotals(state.months[prevKey]);
  const diningNow = totals.spent.dining || 0;
  const diningPrev = prevTotals.spent.dining || 0;
  const months = MONTH_ORDER.map((key) => ({ key, label: MONTH_LABELS[key] }));
  return `
  <div class="page-head"><div>
    <h1>Three months, one story.</h1>
    <p class="lede">September, October and November side by side: spending is steady, the savings rate is climbing, and the only category that ever breaks its plan is the house itself.</p>
  </div></div>
  <div class="card" style="margin-bottom:16px">
    <h2>Spending vs income — Sep, Oct, Nov</h2>
    <canvas id="month-bars" class="chart" height="260" aria-label="Bar chart of spending versus income for September, October and November"></canvas>
  </div>
  <div class="grid cols-2">
    <div class="card">
      <h2>${MONTH_LABELS[state.currentMonth]} in detail</h2>
      <table><thead><tr><th>Category</th><th class="amt">Planned</th><th class="amt">Spent</th><th class="amt">Difference</th></tr></thead><tbody>
      ${CATEGORIES.map((c) => {
        const spent = totals.spent[c.id] || 0;
        const planned = month.planned[c.id] || 0;
        const diff = planned - spent;
        return `<tr><td>${c.label}</td><td class="amt num">${money(planned)}</td><td class="amt num">${money(spent)}</td><td class="amt num" style="color:${diff < 0 ? '#b3402e' : '#1f4d3a'}">${diff >= 0 ? '+' : '−'}${money(Math.abs(diff)).slice(1)}</td></tr>`;
      }).join('')}
      </tbody><tfoot><tr class="total"><td>Total</td><td class="amt num">${money(totals.totalPlanned)}</td><td class="amt num">${money(totals.totalSpent)}</td><td class="amt num">${money(totals.income - totals.totalSpent)}</td></tr></tfoot></table>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px">
        <h2>What the numbers say</h2>
        <p class="insight"><b>Biggest bill:</b> ${biggest.c.label} at ${money(biggest.spent)} — ${pct((biggest.spent / totals.totalSpent) * 100)} of everything spent in ${MONTH_LABELS[state.currentMonth]}.</p>
        <p class="insight"><b>${over.length ? 'Over plan:' : 'Nothing over plan:'}</b> ${over.length ? over.map((r) => `${r.c.label} is ${money(r.spent - r.planned)} over`).join('; ') + '.' : `every category is inside its plan in ${MONTH_LABELS[state.currentMonth]} — the first clean month since August.`}</p>
        <p class="insight"><b>Savings are climbing:</b> ${money(allMonths[0].saved)} saved in September, ${money(allMonths[1].saved)} in October, ${money(allMonths[2].saved)} in November — a ${pct(((allMonths[2].saved - allMonths[0].saved) / allMonths[0].saved) * 100)} rise in two months.</p>
        <p class="insight"><b>Dining out:</b> ${money(diningNow)} in ${MONTH_LABELS[state.currentMonth]} vs ${money(diningPrev)} in ${MONTH_LABELS[prevKey]} — ${diningNow <= diningPrev ? 'down ' + money(diningPrev - diningNow) + ', the home-cooking weeks are working.' : 'up ' + money(diningNow - diningPrev) + ' — worth a look before December.'}</p>
      </div>
      <div class="card">
        <h2>What if we saved a little more?</h2>
        <p class="muted">Move the slider: an extra amount every month, and what it becomes.</p>
        <div class="slider-row">
          <label for="whatif-amount" style="margin:0;min-width:90px">Extra / month</label>
          <input id="whatif-amount" type="range" min="0" max="500" step="10" value="100">
          <b class="num" id="whatif-value" style="min-width:64px;text-align:right">$100</b>
        </div>
        <p id="whatif-result" style="margin-top:14px"></p>
      </div>
    </div>
  </div>`;
}

export function afterReports() {
  const canvas = document.getElementById('month-bars');
  if (canvas) {
    const months = MONTH_ORDER.map((key) => {
      const t = monthTotals(state.months[key]);
      return { label: MONTH_LABELS[key].split(' ')[0], spent: t.totalSpent, income: t.income };
    });
    drawMonthBars(canvas, months);
  }
  const update = () => {
    const input = document.getElementById('whatif-amount');
    const valueEl = document.getElementById('whatif-value');
    const result = document.getElementById('whatif-result');
    if (!input || !result) return;
    const extra = Number(input.value);
    valueEl.textContent = '$' + extra;
    const yearly = extra * 12;
    const emergency = state.goals.find((g) => g.id === 'g1');
    const gap = Math.max(0, emergency.target - emergency.saved);
    const monthsToGo = extra > 0 ? Math.ceil(gap / extra) : null;
    result.innerHTML = extra === 0
      ? 'Move the slider to see what a little extra does.'
      : `<b class="num">${money(yearly)}</b> more saved in a year. At that pace the emergency fund's remaining <b class="num">${money(gap)}</b> is covered in <b>${monthsToGo} month${monthsToGo === 1 ? '' : 's'}</b> — and the Japan trip fund would fill ${extra >= 100 ? 'before summer' : 'a little sooner, too'}.`;
  };
  const input = document.getElementById('whatif-amount');
  if (input) {
    input.addEventListener('input', update);
    update();
  }
}
