import type { ReactNode } from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import './landing.css'

// Body text and numbers reuse the root layout's IBM Plex variables (already
// on <html>, no need to load them again). Bricolage is the one deliberate
// exception — scoped in landing.css to the three big display headlines,
// weight 800 only, so the rest of the page shares the app's type system.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-bricolage',
})

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <div className={`${bricolage.variable} landing`}>{children}</div>
}
