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
      // Still navigate away even if the logout call fails.
    }
    // Deliberate logout goes to the landing, not /login (reserved for forced
    // session expiry — lib/api.ts's handleUnauthorized). Hard navigation so
    // the authed React tree and query cache don't survive into the logged-out view.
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
