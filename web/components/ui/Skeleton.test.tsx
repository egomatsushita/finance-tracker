import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppShellSkeleton, Skeleton, TransactionsSkeleton } from './Skeleton'

describe('Skeleton', () => {
  it('renders a pulsing block', () => {
    render(<Skeleton className="h-4 w-4" />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('stops the decorative pulse animation when the user prefers reduced motion', () => {
    render(<Skeleton className="h-4 w-4" />)
    expect(screen.getByRole('status').className).toContain('motion-reduce:animate-none')
  })
})

describe('AppShellSkeleton', () => {
  it('renders a status role for the overall shell skeleton', () => {
    render(<AppShellSkeleton />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})

describe('TransactionsSkeleton', () => {
  it('renders a status role for the transactions page skeleton', () => {
    render(<TransactionsSkeleton />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
