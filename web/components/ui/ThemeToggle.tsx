'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/theme'

const DEFAULT_COLOR_CLASSES = 'text-muted-text hover:bg-ground hover:text-ink'

export function ThemeToggle({ className = DEFAULT_COLOR_CLASSES }: { className?: string }) {
  const { theme, mounted, toggleTheme } = useTheme()

  if (!mounted) {
    return <span aria-hidden="true" className="inline-block h-9 w-9" />
  }

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`cursor-pointer rounded-lg p-2 transition-colors ${className}`}
    >
      {isDark ? <Moon aria-hidden="true" className="h-5 w-5" /> : <Sun aria-hidden="true" className="h-5 w-5" />}
    </button>
  )
}
