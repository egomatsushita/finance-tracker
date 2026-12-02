'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import type { User } from '@/lib/types'

export function LandingMobileDrawer({
  isOpen,
  onClose,
  user,
}: {
  isOpen: boolean
  onClose: () => void
  user: User | null
}) {
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="drawerBackdropWrap">
      <div data-testid="landing-mobile-drawer-backdrop" onClick={onClose} className="drawerBackdrop" />
      <div className="drawer">
        <a href="#features" onClick={onClose} className="drawerLink">
          Features
        </a>
        {user ? (
          <Link href="/dashboard" onClick={onClose} className="drawerLink">
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link href="/login" onClick={onClose} className="drawerLink">
              Log in
            </Link>
            <Link href="/signup" onClick={onClose} className="drawerLinkPrimary">
              Sign up
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
