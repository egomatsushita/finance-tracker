import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const { useAuthMock } = vi.hoisted(() => ({ useAuthMock: vi.fn() }))
vi.mock('@/lib/auth', () => ({ useAuth: useAuthMock }))
vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light', mounted: true, toggleTheme: vi.fn() }),
}))

import LandingPage from './page'

describe('LandingPage', () => {
  it('renders the hero headline and a features landmark', () => {
    useAuthMock.mockReturnValue({ user: null, loading: false })
    const { container } = render(<LandingPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: /Know where your money goes/i }),
    ).toBeInTheDocument()
    expect(container.querySelector('#features')).toBeInTheDocument()
  })

  it('points the primary CTAs at signup and the features anchor', () => {
    useAuthMock.mockReturnValue({ user: null, loading: false })
    render(<LandingPage />)

    const startLinks = screen.getAllByRole('link', { name: 'Start tracking free' })
    expect(startLinks.length).toBeGreaterThanOrEqual(1)
    startLinks.forEach((link) => expect(link).toHaveAttribute('href', '/signup'))

    expect(screen.getByRole('link', { name: 'Explore features' })).toHaveAttribute(
      'href',
      '#features',
    )
  })
})
