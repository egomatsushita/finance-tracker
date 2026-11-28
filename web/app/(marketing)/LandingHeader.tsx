'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/auth'

export function LandingHeader() {
  const { user } = useAuth()

  return (
    <header className="header">
      <Link href="/" className="logo">
        Finance <span className="logoAccent">Tracker</span>
      </Link>
      <nav aria-label="Main" className="nav">
        <a href="#features" className="navLink">
          Features
        </a>
      </nav>
      <div className="authBlock">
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
