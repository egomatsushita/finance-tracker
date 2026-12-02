import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LandingMobileDrawer } from './LandingMobileDrawer'

const aUser = {
  id: '1',
  username: 'member',
  email: 'm@example.com',
  is_active: true,
  created_at: '',
  updated_at: '',
}

describe('LandingMobileDrawer', () => {
  it('renders nothing when closed', () => {
    render(<LandingMobileDrawer isOpen={false} onClose={vi.fn()} user={null} />)
    expect(screen.queryByRole('link', { name: 'Features' })).not.toBeInTheDocument()
  })

  it('shows Features, Log in, and Sign up when logged out', () => {
    render(<LandingMobileDrawer isOpen={true} onClose={vi.fn()} user={null} />)

    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '#features')
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')
    expect(screen.queryByRole('link', { name: 'Go to dashboard' })).not.toBeInTheDocument()
  })

  it('shows a single Go to dashboard link when logged in', () => {
    render(<LandingMobileDrawer isOpen={true} onClose={vi.fn()} user={aUser} />)

    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
  })

  it('calls onClose when a link is clicked', async () => {
    const onClose = vi.fn()
    render(<LandingMobileDrawer isOpen={true} onClose={onClose} user={null} />)

    await userEvent.click(screen.getByRole('link', { name: 'Features' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the backdrop is clicked', async () => {
    const onClose = vi.fn()
    render(<LandingMobileDrawer isOpen={true} onClose={onClose} user={null} />)

    await userEvent.click(screen.getByTestId('landing-mobile-drawer-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when Escape is pressed', async () => {
    const onClose = vi.fn()
    render(<LandingMobileDrawer isOpen={true} onClose={onClose} user={null} />)

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
