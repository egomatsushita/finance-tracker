'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import styles from './landing.module.css'

export function LandingHeader() {
  const { user } = useAuth()

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        Finance <span className={styles.logoAccent}>Tracker</span>
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <a href="#features" className={styles.navLink}>
          Features
        </a>
      </nav>
      <div className={styles.authBlock}>
        {user ? (
          <Link href="/dashboard" className={styles.btnPrimarySm}>
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link href="/login" className={styles.loginLink}>
              Log in
            </Link>
            <Link href="/signup" className={styles.btnPrimarySm}>
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
