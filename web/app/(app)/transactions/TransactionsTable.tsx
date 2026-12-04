import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { getCategoryIcon } from '@/lib/categoryIcons'
import { formatCategoryLabel, formatDate, formatMoney } from '@/lib/format'
import type { Transaction } from '@/lib/types'

type TransactionsTableProps = {
  rows: Transaction[]
  sortDir: 'asc' | 'desc'
  onToggleSort: () => void
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

function SignedAmount({ transaction }: { transaction: Transaction }) {
  return (
    <>
      {transaction.kind === 'income' ? '+' : '−'}
      {formatMoney(transaction.amount)}
    </>
  )
}

export function TransactionsTable({ rows, sortDir, onToggleSort, onEdit, onDelete }: TransactionsTableProps) {
  const SortIcon = sortDir === 'asc' ? ArrowUp : ArrowDown

  return (
    <>
      <div className="md:hidden">
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onToggleSort}
            aria-label={`Sort by date, ${sortDir === 'asc' ? 'oldest' : 'newest'} first`}
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-muted-text"
          >
            Date
            <SortIcon size={14} aria-hidden="true" />
          </button>
        </div>
        <ul className="divide-y divide-muted-border rounded-2xl border border-muted-border bg-surface">
          {rows.map((row) => {
            const Icon = getCategoryIcon(row.category)
            const date = formatDate(row.transaction_date)
            return (
              <li key={row.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-ink">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted-border/60">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span className="truncate text-sm">{formatCategoryLabel(row.category)}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-sm ${row.kind === 'income' ? 'text-income' : 'text-expense'}`}
                  >
                    <SignedAmount transaction={row} />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pl-10">
                  <span className="min-w-0 truncate text-xs text-muted-text">
                    {date}
                    {row.description ? ` · ${row.description}` : ''}
                  </span>
                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      aria-label={`Edit transaction from ${date}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-muted-text hover:text-ink"
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      aria-label={`Delete transaction from ${date}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-muted-text hover:text-expense"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="hidden overflow-x-auto rounded-2xl border border-muted-border bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-muted-border text-muted-text">
              <th className="px-4 py-3 font-medium">
                <button
                  type="button"
                  onClick={onToggleSort}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-muted-text"
                >
                  Date
                  <SortIcon size={14} aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted-border">
            {rows.map((row) => {
              const Icon = getCategoryIcon(row.category)
              return (
                <tr key={row.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-ink">{formatDate(row.transaction_date)}</td>
                  <td className="px-4 py-3 text-ink">
                    <span className="inline-flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted-border/60">
                        <Icon size={14} aria-hidden="true" />
                      </span>
                      {formatCategoryLabel(row.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-text">{row.description ?? '—'}</td>
                  <td
                    className={`whitespace-nowrap px-4 py-3 text-right font-mono ${row.kind === 'income' ? 'text-income' : 'text-expense'}`}
                  >
                    <SignedAmount transaction={row} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(row)}
                        aria-label={`Edit transaction from ${formatDate(row.transaction_date)}`}
                        className="cursor-pointer text-muted-text hover:text-ink"
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        aria-label={`Delete transaction from ${formatDate(row.transaction_date)}`}
                        className="cursor-pointer text-muted-text hover:text-expense"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
