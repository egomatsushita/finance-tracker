'use client'

import { Wordmark } from '@/components/ui/Wordmark'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { LogoutButton } from './LogoutButton'
import { NavLinks } from './NavLinks'

export function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="hidden w-64 flex-col justify-between border-r border-muted-border bg-surface p-4 nav-desktop:flex">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2">
          <Wordmark className="text-lg font-semibold tracking-tight text-ink" />
          <ThemeToggle />
        </div>
        <NavLinks />
      </div>
      <LogoutButton onLogout={onLogout} />
    </div>
  )
}
