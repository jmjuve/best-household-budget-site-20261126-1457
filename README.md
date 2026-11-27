# 🏠 Hearth & Ledger — a household budget site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jmjuve/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jmjuve/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

An original household budget site for the [make.fun best-household-budget-site-20261126-1457 bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

**The Alvarez household keeps its budget here.** Maya & Daniel, with Leo (9) and June (6), bring home $6,400 a month — and every dollar gets a job before the month starts. The site runs offline in a desktop browser or on a phone, from its own files, with no account and no network: the numbers stay in the browser.

## The site

- **Dashboard** — income, spent, left to spend and the savings rate at a glance; a donut of where November's money went; the bills still to pay; the latest spending; and the savings goals, all with real figures that always agree.
- **Planner** — every category's planned amount, editable in place. A 50 / 30 / 20 meter shows needs, wants and savings against income, with three one-click presets (Balanced, Saver, Easy month) and the money left unallocated.
- **Expenses** — a ledger of all 38 November expenses, add-a-purchase form (date, category, amount, note), filter by category, delete any row. September and October are closed months: their final figures are shown read-only.
- **Savings goals** — emergency fund, Japan trip, car down payment, college fund, each with a progress bar; add money to any goal or start a new one.
- **Bills** — the eight recurring bills with due days, amounts and paid / overdue / due-soon status; mark any bill paid and the totals move.
- **Reports** — September, October and November side by side in a bar chart, a planned-vs-spent table, plain-word insights computed from the numbers, and a what-if slider: an extra $100 a month becomes $1,200 a year.

## The numbers

November 2026: $6,400 income, $5,900 planned, $5,482.85 spent so far, $917.15 left, 20.3% savings rate. Rent is $1,850, groceries $612.40 of $720, and all 12 categories are inside their plan with four days to go. Unpaid bills: water $54, phones $96, car insurance $148, gym $45 — $343 in all.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies, no network requests: `app/` is plain HTML, CSS and ES modules, and everything it shows comes from its own files. Your changes are saved in the browser (localStorage), with a reset link in the footer to restore the sample month.

## Files

- `app/` — the site: `index.html`, `style.css`, `data.js` (the household's numbers), `state.js` (store + totals), `charts.js` (canvas donut and bars), `views.js` (the six pages), `app.js` (hash router + wiring)
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the site running in headless Chrome (dashboard, planner, reports, phone dashboard)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
