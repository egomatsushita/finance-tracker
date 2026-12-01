import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const { useAuthMock } = vi.hoisted(() => ({ useAuthMock: vi.fn() }))
vi.mock('@/lib/auth', () => ({ useAuth: useAuthMock }))
vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light', mounted: true, toggleTheme: vi.fn() }),
}))

import { LandingHeader } from './LandingHeader'

const aUser = { id: '1', username: 'member', email: 'm@example.com', is_active: true }

describe('LandingHeader', () => {
  it('shows Log in and Sign up when logged out', () => {
    useAuthMock.mockReturnValue({ user: null, loading: false })
    render(<LandingHeader />)

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')
    expect(screen.queryByRole('link', { name: 'Go to dashboard' })).not.toBeInTheDocument()
  })

  it('shows a single Go to dashboard link when logged in', () => {
    useAuthMock.mockReturnValue({ user: aUser, loading: false })
    render(<LandingHeader />)

    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
  })

  it('shows the logged-out links while auth is still loading', () => {
    useAuthMock.mockReturnValue({ user: null, loading: true })
    render(<LandingHeader />)

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Go to dashboard' })).not.toBeInTheDocument()
  })

  it('shows a theme toggle', () => {
    useAuthMock.mockReturnValue({ user: null, loading: false })
    render(<LandingHeader />)

    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })
})
