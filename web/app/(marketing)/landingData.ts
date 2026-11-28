// Static marketing illustration — not live data. Values come from the design
// spec's "Sample numbers" section; kept together so they stay consistent.

export const PREVIEW_NAV = ['Dashboard', 'Transactions', 'Categories', 'Reports', 'Settings']

export const KPIS = [
  { label: 'Net', value: '$4,110.00', delta: '+3.3% vs Oct', valueGold: true, deltaRed: false },
  { label: 'Income', value: '$10,950.00', delta: '+2.3% vs Oct', valueGold: false, deltaRed: false },
  { label: 'Expenses', value: '$6,840.00', delta: '+1.8% vs Oct', valueGold: false, deltaRed: true },
] as const

export const NET_MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
export const NET_AREA_PATH = 'M0 68 L120 76 L240 50 L360 60 L480 26 L600 22 L600 160 L0 160 Z'
export const NET_LINE_PATH = 'M0 68 L120 76 L240 50 L360 60 L480 26 L600 22'
export const NET_ARIA =
  'Net per month: June $2,650, July $2,380, August $3,220, September $2,890, October $3,980, November $4,110'

const TOP_CATEGORIES: [string, number][] = [
  ['Housing', 2650],
  ['Groceries', 1120],
  ['Dining out', 830],
  ['Transport', 735],
  ['Utilities', 525],
]
export const PREVIEW_CATEGORIES = TOP_CATEGORIES.map(([name, value]) => ({
  name,
  amount: `$${value.toLocaleString('en-US')}`,
  pct: `${Math.round((value / 2650) * 100)}%`,
}))

const RAW_BARS: [number, number][] = [
  [9800, 7150],
  [9800, 7420],
  [10200, 6980],
  [10200, 7310],
  [10700, 6720],
  [10950, 6840],
]
export const INCOME_EXPENSE_BARS = RAW_BARS.map(([inc, exp]) => ({
  inc: `${Math.round((inc / 11000) * 100)}%`,
  exp: `${Math.round((exp / 11000) * 100)}%`,
}))

export const SAMPLE_TRANSACTIONS = [
  { label: 'Salary', category: 'Income', amount: '+5,475.00', income: true },
  { label: 'Groceries', category: 'Groceries', amount: '−142.18', income: false },
  { label: 'Rent', category: 'Housing', amount: '−2,650.00', income: false },
] as const

export const CATEGORY_SHARES = [
  { name: 'Housing', pct: '39%', muted: false },
  { name: 'Groceries', pct: '16%', muted: false },
  { name: 'Dining out', pct: '12%', muted: false },
  { name: '5 more', pct: '33%', muted: true },
]

export const FEATURES = [
  { step: '01 / TRACK', title: 'Categorized transactions' },
  { step: '02 / ANALYZE', title: 'Income vs. expenses' },
  { step: '03 / OVERVIEW', title: 'Spending by category' },
] as const
