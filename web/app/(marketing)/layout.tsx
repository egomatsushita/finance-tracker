import type { ReactNode } from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import './landing.css'

// One type system across the product: body text and numbers reuse the root
// layout's IBM Plex variables (--font-ibm-sans / --font-ibm-mono — already on
// <html>, so no need to load them again here). Bricolage is the one
// deliberate exception, scoped to the landing's three big display headlines
// only (weight 800 is all any of them use) — loud, but not a different font
// system from the rest of the product.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-bricolage',
})

export default function MarketingLayout({ children }: { children: ReactNode }) {
  // The landing is a deliberate styling island: its own palette (not the app's
  // semantic tokens) and light-only, so the root `.dark` class can't recolour it.
  return <div className={`${bricolage.variable} landing`}>{children}</div>
}
