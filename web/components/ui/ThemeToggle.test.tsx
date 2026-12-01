import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeToggle } from './ThemeToggle'

const { useThemeMock } = vi.hoisted(() => ({ useThemeMock: vi.fn() }))

vi.mock('@/lib/theme', () => ({ useTheme: useThemeMock }))

describe('ThemeToggle', () => {
  beforeEach(() => {
    useThemeMock.mockReset()
  })

  it('renders an inert placeholder before mounted, with no button', () => {
    useThemeMock.mockReturnValue({ theme: 'light', mounted: false, toggleTheme: vi.fn() })
    render(<ThemeToggle />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows a "switch to dark mode" button while in light mode', () => {
    useThemeMock.mockReturnValue({ theme: 'light', mounted: true, toggleTheme: vi.fn() })
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('shows a "switch to light mode" button while in dark mode', () => {
    useThemeMock.mockReturnValue({ theme: 'dark', mounted: true, toggleTheme: vi.fn() })
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })

  it('calls toggleTheme when clicked', async () => {
    const toggleTheme = vi.fn()
    useThemeMock.mockReturnValue({ theme: 'light', mounted: true, toggleTheme })
    render(<ThemeToggle />)
    await userEvent.click(screen.getByRole('button'))
    expect(toggleTheme).toHaveBeenCalledTimes(1)
  })
})
