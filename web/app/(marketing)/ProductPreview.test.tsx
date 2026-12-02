import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ProductPreview } from './ProductPreview'

describe('ProductPreview', () => {
  it('defaults to the 6-months range', () => {
    render(<ProductPreview />)
    expect(screen.getByText('Jun – Nov 2026')).toBeInTheDocument()
    expect(screen.getByText('$19,230.00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '6 months' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the active workspace item as a decorative context label', () => {
    render(<ProductPreview />)
    const label = screen.getByText('WORKSPACE / Dashboard')
    expect(label).toBeInTheDocument()
    expect(label.closest('[aria-hidden="true"]')).toBeInTheDocument()
  })

  it('switches figures and heading when a different range is selected', async () => {
    const user = userEvent.setup()
    render(<ProductPreview />)

    await user.click(screen.getByRole('button', { name: 'Year' }))
    expect(screen.getByText('2026')).toBeInTheDocument()
    expect(screen.getByText('$36,830.00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Year' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Month' }))
    expect(screen.getByText('November 2026')).toBeInTheDocument()
    expect(screen.getByText('$4,110.00')).toBeInTheDocument()
  })
})
