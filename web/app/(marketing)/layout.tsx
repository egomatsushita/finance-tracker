import type { ReactNode } from 'react'
import { Bricolage_Grotesque, DM_Mono } from 'next/font/google'
import styles from './landing.module.css'

// Fonts scoped to the marketing route only — the app elsewhere uses IBM Plex
// (root layout). These variables are applied on the landing wrapper below, so
// they never leak into the authenticated app, and the app's font-sans never
// overrides them here.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '600', '800'],
  variable: '--font-bricolage',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
})

export default function MarketingLayout({ children }: { children: ReactNode }) {
  // The landing is a deliberate styling island: its own palette (not the app's
  // semantic tokens) and light-only, so the root `.dark` class can't recolour it.
  return (
    <div className={`${bricolage.variable} ${dmMono.variable} ${styles.landing}`}>{children}</div>
  )
}
