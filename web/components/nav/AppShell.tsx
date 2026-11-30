'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '@/lib/auth'
import { MobileDrawer } from './MobileDrawer'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell({ children }: { children: ReactNode }) {
  const { logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = useCallback(async () => {
    try {
      await logout()
    } catch {
      // Whatever the cause, still send the user to the public landing rather
      // than leaving them stuck on a broken authed page.
    }
    // A deliberate logout returns to the public landing (the logged-out front
    // door), not the bare login form — that's reserved for forced session
    // expiry (lib/api.ts's handleUnauthorized). Hard navigation, not
    // router.replace(): a full reload tears down the authed React tree and
    // query cache so no stale user state survives into the logged-out view.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/')
  }, [logout])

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
    <div className="flex min-h-screen bg-ground">
      <Sidebar onLogout={handleLogout} />
      <div className="flex flex-1 flex-col">
        <TopBar isOpen={drawerOpen} onToggle={() => setDrawerOpen((open) => !open)} />
        <main className="flex-1">{children}</main>
      </div>
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} onLogout={handleLogout} />
    </div>
  )
}
