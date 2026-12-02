import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

    // Two instances in the DOM, one for the desktop row and one for the
    // mobile row next to the hamburger — same pattern as Sidebar/TopBar.
    expect(screen.getAllByRole('button', { name: 'Switch to dark mode' })).toHaveLength(2)
  })

  it('opens the mobile drawer when the hamburger is clicked, and closes it on link click', async () => {
    const user = userEvent.setup()
    useAuthMock.mockReturnValue({ user: null, loading: false })
    render(<LandingHeader />)

    const toggle = screen.getByRole('button', { name: 'Toggle navigation menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByTestId('landing-mobile-drawer-backdrop')).not.toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('landing-mobile-drawer-backdrop')).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Features' })[1])
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByTestId('landing-mobile-drawer-backdrop')).not.toBeInTheDocument()
  })

  it('passes the current auth state through to the mobile drawer', async () => {
    const user = userEvent.setup()
    useAuthMock.mockReturnValue({ user: aUser, loading: false })
    render(<LandingHeader />)

    await user.click(screen.getByRole('button', { name: 'Toggle navigation menu' }))
    expect(screen.getAllByRole('link', { name: 'Go to dashboard' })).toHaveLength(2)
  })
})
