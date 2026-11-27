// Hearth & Ledger — the Alvarez household's own numbers.
// November 2026 is the live month (open: expenses can be added, bills can be
// marked paid). September and October are closed: their figures are final and
// shown as per-category totals. Every total on the site is computed from these
// rows, never typed in by hand.

export const TODAY = '2026-11-26'; // the household's "today" — Thursday 26 November 2026
export const HOUSEHOLD = 'The Alvarez household — Maya & Daniel, with Leo (9) and June (6)';

export const CATEGORIES = [
  { id: 'housing',   label: 'Housing',     group: 'needs',   color: '#1f4d3a', planned: 1850 },
  { id: 'groceries', label: 'Groceries',   group: 'needs',   color: '#2e6b52', planned: 720 },
  { id: 'dining',    label: 'Dining out',  group: 'wants',   color: '#c96f4a', planned: 240 },
  { id: 'transport', label: 'Transport',   group: 'needs',   color: '#d9a441', planned: 310 },
  { id: 'utilities', label: 'Utilities',   group: 'needs',   color: '#7a9e7e', planned: 265 },
  { id: 'kids',      label: 'Kids & school', group: 'needs', color: '#8a6d3b', planned: 380 },
  { id: 'health',    label: 'Health',      group: 'needs',   color: '#b3402e', planned: 220 },
  { id: 'fun',       label: 'Fun & streaming', group: 'wants', color: '#e07856', planned: 150 },
  { id: 'clothing',  label: 'Clothing',    group: 'wants',   color: '#5b7fa6', planned: 120 },
  { id: 'home',      label: 'Home',        group: 'needs',   color: '#a67c52', planned: 180 },
  { id: 'savings',   label: 'Savings',     group: 'savings', color: '#2f4858', planned: 1300 },
  { id: 'misc',      label: 'Everything else', group: 'wants', color: '#9b8ea6', planned: 165 },
];

export const INCOME_SOURCES = [
  { source: "Maya's salary — school office", amount: 3800 },
  { source: "Daniel's salary — bus depot", amount: 2300 },
  { source: 'Weekend market stall', amount: 300 },
];

export const BILLS = [
  { id: 'rent',      name: 'Rent — 14 Maple Street',   amount: 1850, dueDay: 1,  category: 'housing' },
  { id: 'streaming', name: 'Streaming bundle',         amount: 18,   dueDay: 5,  category: 'fun' },
  { id: 'electric',  name: 'Electric — City Power',    amount: 132,  dueDay: 12, category: 'utilities' },
  { id: 'internet',  name: 'Internet — NorthLink',     amount: 79,   dueDay: 15, category: 'utilities' },
  { id: 'water',     name: 'Water — City Water',       amount: 54,   dueDay: 18, category: 'utilities' },
  { id: 'phone',     name: 'Phones — Maya & Daniel',   amount: 96,   dueDay: 21, category: 'transport' },
  { id: 'insurance', name: 'Car insurance',            amount: 148,  dueDay: 25, category: 'transport' },
  { id: 'gym',       name: 'Gym — Riverside Fitness',  amount: 45,   dueDay: 28, category: 'fun' },
];

// Paid flags per month (September and October are settled in full).
export const BILLS_PAID_SEED = {
  '2026-09': { rent: true, streaming: true, electric: true, internet: true, water: true, phone: true, insurance: true, gym: true },
  '2026-10': { rent: true, streaming: true, electric: true, internet: true, water: true, phone: true, insurance: true, gym: true },
  '2026-11': { rent: true, streaming: true, electric: true, internet: true, water: false, phone: false, insurance: false, gym: false },
};

// November's itemised spending, in the order it happened. Category sums:
// housing 1850.00 · groceries 612.40 · dining 198.75 · transport 264.10 ·
// utilities 231.80 · kids 342.50 · health 186.00 · fun 132.40 · clothing 86.00 ·
// home 154.30 · misc 124.60 · savings 1300.00 · total 5482.85
export const NOVEMBER_EXPENSES = [
  { id: 'e01', date: '2026-11-01', category: 'housing',   amount: 1850.00, note: 'Rent — November' },
  { id: 'e02', date: '2026-11-01', category: 'transport', amount: 86.00,   note: 'Bus passes — Maya & Daniel' },
  { id: 'e03', date: '2026-11-01', category: 'savings',   amount: 1300.00, note: 'Transfer to emergency fund' },
  { id: 'e04', date: '2026-11-02', category: 'groceries', amount: 96.40,   note: 'Weekly shop — GreenMart' },
  { id: 'e05', date: '2026-11-03', category: 'dining',    amount: 42.50,   note: 'Pizza night with the kids' },
  { id: 'e06', date: '2026-11-04', category: 'transport', amount: 52.00,   note: 'Fuel — Shell, 38 litres' },
  { id: 'e07', date: '2026-11-05', category: 'fun',       amount: 18.00,   note: 'Streaming bundle' },
  { id: 'e08', date: '2026-11-06', category: 'kids',      amount: 145.00,  note: "Leo's school trip — science museum" },
  { id: 'e09', date: '2026-11-07', category: 'groceries', amount: 128.75,  note: 'Weekly shop — GreenMart' },
  { id: 'e10', date: '2026-11-07', category: 'misc',      amount: 44.60,   note: 'Birthday gift for Aunt Rosa' },
  { id: 'e11', date: '2026-11-08', category: 'health',    amount: 95.00,   note: "June's dentist check-up" },
  { id: 'e12', date: '2026-11-09', category: 'dining',    amount: 38.75,   note: 'Lunch out — Maya & Daniel' },
  { id: 'e13', date: '2026-11-09', category: 'home',      amount: 89.30,   note: 'New kettle + hallway lamp' },
  { id: 'e14', date: '2026-11-10', category: 'clothing',  amount: 54.00,   note: "June's winter coat" },
  { id: 'e15', date: '2026-11-11', category: 'groceries', amount: 84.20,   note: 'Weekly shop — GreenMart' },
  { id: 'e16', date: '2026-11-12', category: 'transport', amount: 48.50,   note: 'Fuel — Shell, 35 litres' },
  { id: 'e17', date: '2026-11-12', category: 'utilities', amount: 132.00,  note: 'Electric — City Power' },
  { id: 'e18', date: '2026-11-12', category: 'misc',      amount: 38.00,   note: 'Haircuts — Daniel & Leo' },
  { id: 'e19', date: '2026-11-13', category: 'kids',      amount: 89.00,   note: "June's dance class — term fee" },
  { id: 'e20', date: '2026-11-14', category: 'dining',    amount: 56.00,   note: 'Family dinner — noodle house' },
  { id: 'e21', date: '2026-11-14', category: 'fun',       amount: 64.00,   note: 'Cinema — Saturday matinee, 4 tickets' },
  { id: 'e22', date: '2026-11-15', category: 'groceries', amount: 142.60,  note: 'Weekly shop + Thanksgiving list' },
  { id: 'e23', date: '2026-11-15', category: 'utilities', amount: 79.00,   note: 'Internet — NorthLink' },
  { id: 'e24', date: '2026-11-16', category: 'health',    amount: 41.00,   note: 'Pharmacy — cough syrup & plasters' },
  { id: 'e25', date: '2026-11-16', category: 'home',      amount: 65.00,   note: 'Plumber — kitchen tap washer' },
  { id: 'e26', date: '2026-11-17', category: 'clothing',  amount: 32.00,   note: "Daniel's work shirt" },
  { id: 'e27', date: '2026-11-18', category: 'transport', amount: 45.60,   note: 'Fuel — Shell, 33 litres' },
  { id: 'e28', date: '2026-11-18', category: 'fun',       amount: 32.40,   note: 'Board game — rainy Sunday' },
  { id: 'e29', date: '2026-11-19', category: 'dining',    amount: 34.20,   note: 'Takeaway tacos' },
  { id: 'e30', date: '2026-11-20', category: 'groceries', amount: 76.85,   note: 'Weekly shop — GreenMart' },
  { id: 'e31', date: '2026-11-20', category: 'kids',      amount: 108.50,  note: 'After-school club — November' },
  { id: 'e32', date: '2026-11-21', category: 'transport', amount: 32.00,   note: 'Parking — downtown' },
  { id: 'e33', date: '2026-11-21', category: 'misc',      amount: 42.00,   note: "Leo's school fair stall" },
  { id: 'e34', date: '2026-11-22', category: 'health',    amount: 50.00,   note: "Maya's physio copay" },
  { id: 'e35', date: '2026-11-23', category: 'dining',    amount: 27.30,   note: 'Coffee & pastries — Sunday walk' },
  { id: 'e36', date: '2026-11-24', category: 'groceries', amount: 83.60,   note: 'Weekly shop — GreenMart' },
  { id: 'e37', date: '2026-11-25', category: 'fun',       amount: 18.00,   note: "Maya's book club — this month's pick" },
  { id: 'e38', date: '2026-11-25', category: 'utilities', amount: 20.80,   note: 'Mobile top-up — Daniel' },
];

// Closed months: final per-category spending (they add to the totals shown).
export const CLOSED_MONTHS = {
  '2026-09': {
    label: 'September 2026', income: 6400,
    spent: { housing: 1850, groceries: 688.20, dining: 212.40, transport: 288.90, utilities: 244.60, kids: 296, health: 142, fun: 118.50, clothing: 104, home: 96.40, savings: 1000, misc: 169 },
  },
  '2026-10': {
    label: 'October 2026', income: 6400,
    spent: { housing: 1850, groceries: 704.55, dining: 236.80, transport: 301.20, utilities: 258.40, kids: 358, health: 210, fun: 141.25, clothing: 78, home: 210.60, savings: 1000, misc: 137.20 },
  },
};

export const GOALS_SEED = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Three months of essentials, for the month nobody plans.' },
  { id: 'g2', name: 'Japan family trip', target: 2400, saved: 860, note: 'Flights in spring, if the fund holds. Leo wants the bullet train.' },
  { id: 'g3', name: 'New car down payment', target: 5000, saved: 1150, note: 'The old hatchback has 212,000 km on it. It will not last forever.' },
  { id: 'g4', name: "Kids' college fund", target: 10000, saved: 2300, note: 'A little every month, since they were small. It adds up.' },
];

export const MONTH_ORDER = ['2026-09', '2026-10', '2026-11'];
export const MONTH_LABELS = { '2026-09': 'September 2026', '2026-10': 'October 2026', '2026-11': 'November 2026' };
