import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { formatDate } from '@/lib/format'
import type { Transaction } from '@/lib/types'
import { TransactionsTable } from './TransactionsTable'

const rows: Transaction[] = [
  {
    id: 1,
    user_id: 'u1',
    amount: '50.00',
    kind: 'expense',
    category: 'groceries',
    description: 'Weekly shop',
    transaction_date: '2026-03-05T00:00:00Z',
    created_at: '2026-03-05T00:00:00Z',
    updated_at: '2026-03-05T00:00:00Z',
  },
  {
    id: 2,
    user_id: 'u1',
    amount: '1000.00',
    kind: 'income',
    category: 'salary',
    description: null,
    transaction_date: '2026-03-01T00:00:00Z',
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-03-01T00:00:00Z',
  },
]

describe('TransactionsTable', () => {
  it('renders a row per transaction with formatted category and amount', () => {
    render(
      <TransactionsTable
        rows={rows}
        sortDir="desc"
        onToggleSort={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    const table = within(screen.getByRole('table'))
    expect(table.getByText('Groceries')).toBeInTheDocument()
    expect(table.getByText('Salary')).toBeInTheDocument()
    expect(table.getByText(/50\.00/)).toBeInTheDocument()
    expect(table.getByText(/1,000\.00/)).toBeInTheDocument()
  })

  it('toggles sort direction when the date header is clicked', async () => {
    const onToggleSort = vi.fn()
    render(
      <TransactionsTable
        rows={rows}
        sortDir="desc"
        onToggleSort={onToggleSort}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    within(screen.getByRole('table')).getByRole('button', { name: /date/i }).click()
    expect(onToggleSort).toHaveBeenCalledTimes(1)
  })

  it('calls onEdit and onDelete with the row when actions are clicked', () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(
      <TransactionsTable rows={rows} sortDir="desc" onToggleSort={vi.fn()} onEdit={onEdit} onDelete={onDelete} />,
    )
    const table = within(screen.getByRole('table'))
    table.getAllByRole('button', { name: /edit/i })[0].click()
    expect(onEdit).toHaveBeenCalledWith(rows[0])

    table.getAllByRole('button', { name: /delete/i })[0].click()
    expect(onDelete).toHaveBeenCalledWith(rows[0])
  })

  describe('mobile card list', () => {
    const renderTable = (overrides: Partial<React.ComponentProps<typeof TransactionsTable>> = {}) =>
      render(
        <TransactionsTable
          rows={rows}
          sortDir="desc"
          onToggleSort={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          {...overrides}
        />,
      )

    it('renders a card per transaction with category, signed amount and description', () => {
      renderTable()
      const cards = within(screen.getByRole('list')).getAllByRole('listitem')
      expect(cards).toHaveLength(2)
      expect(within(cards[0]).getByText('Groceries')).toBeInTheDocument()
      expect(within(cards[0]).getByText(/−.*50\.00/)).toBeInTheDocument()
      expect(within(cards[0]).getByText(/Weekly shop/)).toBeInTheDocument()
      expect(within(cards[1]).getByText('Salary')).toBeInTheDocument()
      expect(within(cards[1]).getByText(/\+.*1,000\.00/)).toBeInTheDocument()
    })

    it('shows the date alone when there is no description', () => {
      renderTable()
      const card = within(screen.getByRole('list')).getAllByRole('listitem')[1]
      expect(card).toHaveTextContent(formatDate(rows[1].transaction_date))
      expect(card).not.toHaveTextContent('·')
    })

    it('calls onToggleSort from the mobile sort toggle', () => {
      const onToggleSort = vi.fn()
      renderTable({ onToggleSort })
      screen.getByRole('button', { name: /sort by date/i }).click()
      expect(onToggleSort).toHaveBeenCalledTimes(1)
    })

    it('calls onEdit and onDelete with the card transaction', () => {
      const onEdit = vi.fn()
      const onDelete = vi.fn()
      renderTable({ onEdit, onDelete })
      const card = within(screen.getByRole('list')).getAllByRole('listitem')[1]
      within(card).getByRole('button', { name: /edit/i }).click()
      expect(onEdit).toHaveBeenCalledWith(rows[1])
      within(card).getByRole('button', { name: /delete/i }).click()
      expect(onDelete).toHaveBeenCalledWith(rows[1])
    })
  })
})
