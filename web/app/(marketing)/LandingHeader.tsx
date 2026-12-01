'use client'

import Link from 'next/link'
import { Wordmark } from '@/components/ui/Wordmark'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/lib/auth'

export function LandingHeader() {
  const { user } = useAuth()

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
    </header>
  )
}
