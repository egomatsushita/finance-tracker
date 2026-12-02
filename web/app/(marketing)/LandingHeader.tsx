'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Menu } from 'lucide-react'
import { Wordmark } from '@/components/ui/Wordmark'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/lib/auth'
import { LandingMobileDrawer } from './LandingMobileDrawer'

export function LandingHeader() {
  const { user } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)')
    const onChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) setDrawerOpen(false)
    }
    onChange(mql)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return (
    <header className="header">
      <Wordmark href="/" className="logo" accentClassName="logoAccent" />
      <nav aria-label="Main" className="nav">
        <a href="#features" className="navLink">
          Features
        </a>
      </nav>
      <div className="authBlock">
        <ThemeToggle className="themeToggle" />
        {user ? (
          <Link href="/dashboard" className="btnPrimarySm">
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link href="/login" className="loginLink">
              Log in
            </Link>
            <Link href="/signup" className="btnPrimarySm">
              Sign up
            </Link>
          </>
        )}
      </div>
      <div className="mobileHeaderControls">
        <ThemeToggle className="themeToggle" />
        <button
          type="button"
          onClick={() => setDrawerOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={drawerOpen}
          className="menuButton"
        >
          <Menu aria-hidden="true" className="menuIcon" />
        </button>
      </div>
      <LandingMobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} user={user} />
    </header>
  )
}
