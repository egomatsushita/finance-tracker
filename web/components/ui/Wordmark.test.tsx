import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Wordmark } from './Wordmark'

describe('Wordmark', () => {
  it('renders plain text when no href is given', () => {
    render(<Wordmark />)
    expect(screen.getByText('Tracker')).toHaveClass('text-highlight')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('renders a link when href is given', () => {
    render(<Wordmark href="/" />)
    expect(screen.getByRole('link', { name: 'Finance Tracker' })).toHaveAttribute('href', '/')
  })

  it('applies a custom accent class', () => {
    render(<Wordmark accentClassName="logoAccent" />)
    expect(screen.getByText('Tracker')).toHaveClass('logoAccent')
  })
})
