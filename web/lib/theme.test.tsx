import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ThemeProvider, useTheme } from './theme'

function Probe() {
  const { theme, mounted, toggleTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="mounted">{String(mounted)}</span>
      <button onClick={toggleTheme}>toggle</button>
    </div>
  )
}

describe('ThemeProvider / useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''
  })

  afterEach(() => {
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''
  })

  it('becomes mounted and mirrors the dark class already applied to <html>', async () => {
    document.documentElement.classList.add('dark')
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('mounted')).toHaveTextContent('true'))
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
  })

  it('mirrors light when <html> has no dark class', async () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('mounted')).toHaveTextContent('true'))
    expect(screen.getByTestId('theme')).toHaveTextContent('light')
  })

  it('toggling flips the <html> class, color-scheme, and localStorage', async () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('mounted')).toHaveTextContent('true'))

    await userEvent.click(screen.getByRole('button', { name: 'toggle' }))

    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    await userEvent.click(screen.getByRole('button', { name: 'toggle' }))

    expect(screen.getByTestId('theme')).toHaveTextContent('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('throws when useTheme is used outside a ThemeProvider', () => {
    function Bare() {
      useTheme()
      return null
    }
    expect(() => render(<Bare />)).toThrow('useTheme must be used within a ThemeProvider')
  })
})
