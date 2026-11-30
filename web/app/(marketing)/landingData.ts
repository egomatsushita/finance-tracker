// Static marketing illustration — not live data. Values are internally
// consistent per range so the preview holds up to scrutiny.

export const PREVIEW_NAV = ['Dashboard', 'Transactions', 'Categories', 'Reports', 'Settings']

export type RangeKey = 'month' | '6months' | 'year'

export const RANGE_TABS: { key: RangeKey; label: string }[] = [
  { key: 'month', label: 'Month' },
  { key: '6months', label: '6 months' },
  { key: 'year', label: 'Year' },
]

type Kpi = { label: string; value: string; delta: string; valueGold: boolean; deltaRed: boolean }

type RangeData = {
  heading: string
  netTitle: string
  netValues: number[]
  netLabels: string[]
  kpis: Kpi[]
  categories: [string, number][]
}

const money = (value: number) => `$${value.toLocaleString('en-US')}.00`

export const RANGES: Record<RangeKey, RangeData> = {
  month: {
    heading: 'November 2026',
    netTitle: 'Net per week',
    netValues: [980, 1120, 905, 1105],
    netLabels: ['W1', 'W2', 'W3', 'W4'],
    kpis: [
      { label: 'Net', value: money(4110), delta: '+3.3% vs Oct', valueGold: true, deltaRed: false },
      { label: 'Income', value: money(10950), delta: '+2.3% vs Oct', valueGold: false, deltaRed: false },
      { label: 'Expenses', value: money(6840), delta: '+1.8% vs Oct', valueGold: false, deltaRed: true },
    ],
    categories: [
      ['Housing', 2650],
      ['Groceries', 1120],
      ['Dining out', 830],
      ['Transport', 735],
      ['Utilities', 525],
    ],
  },
  '6months': {
    heading: 'Jun – Nov 2026',
    netTitle: 'Net per month',
    netValues: [2650, 2380, 3220, 2890, 3980, 4110],
    netLabels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    kpis: [
      { label: 'Net', value: money(19230), delta: '+8.4% vs prior 6 mo', valueGold: true, deltaRed: false },
      { label: 'Income', value: money(61650), delta: '+4.1% vs prior 6 mo', valueGold: false, deltaRed: false },
      { label: 'Expenses', value: money(42420), delta: '+1.2% vs prior 6 mo', valueGold: false, deltaRed: true },
    ],
    categories: [
      ['Housing', 15900],
      ['Groceries', 6720],
      ['Dining out', 4600],
      ['Transport', 4310],
      ['Utilities', 3150],
    ],
  },
  year: {
    heading: '2026',
    netTitle: 'Net per month',
    netValues: [2500, 2350, 2800, 2900, 3250, 2650, 2380, 3220, 2890, 3980, 4110, 3800],
    netLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    kpis: [
      { label: 'Net', value: money(36830), delta: '+11.2% vs 2025', valueGold: true, deltaRed: false },
      { label: 'Income', value: money(121750), delta: '+6.0% vs 2025', valueGold: false, deltaRed: false },
      { label: 'Expenses', value: money(84920), delta: '+3.4% vs 2025', valueGold: false, deltaRed: true },
    ],
    categories: [
      ['Housing', 31800],
      ['Groceries', 13450],
      ['Dining out', 9200],
      ['Transport', 8600],
      ['Utilities', 6300],
    ],
  },
}

// Build the area + line SVG paths from a net series, mapping the highest value
// near the top of the 600×160 viewBox and the lowest near the bottom.
export function buildNetPaths(values: number[]) {
  const width = 600
  const height = 160
  const top = 20
  const bottom = 140
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const n = values.length

  const points = values.map((v, i) => {
    const x = n === 1 ? width / 2 : Math.round((i / (n - 1)) * width)
    const y = Math.round(top + (1 - (v - min) / span) * (bottom - top))
    return [x, y] as const
  })

  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
  const area = `${line} L${width} ${height} L0 ${height} Z`
  return { line, area }
}

export function netAriaLabel(data: RangeData) {
  const series = data.netValues
    .map((v, i) => `${data.netLabels[i]} $${v.toLocaleString('en-US')}`)
    .join(', ')
  return `${data.netTitle}: ${series}`
}

// Assumes a non-empty, all-positive `categories` array (true for every RANGES
// entry above) — Math.max on an empty array would make every pct NaN%.
export function categoryBars(categories: [string, number][]) {
  const max = Math.max(...categories.map(([, v]) => v))
  return categories.map(([name, value]) => ({
    name,
    amount: `$${value.toLocaleString('en-US')}`,
    pct: `${Math.round((value / max) * 100)}%`,
  }))
}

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
