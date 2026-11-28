import type { Metadata } from 'next'
import { LandingHeader } from './LandingHeader'

// Renders a client, auth-aware header (useAuth) under cacheComponents, so it
// can't produce a statically-verifiable instant shell — same reason the gated
// pages opt out.
export const instant = false

export const metadata: Metadata = {
  title: 'Finance Tracker — Know where your money goes',
  description:
    'A fast tracker for income and expenses. Categories, trends and monthly change, all in one place.',
  openGraph: {
    title: 'Finance Tracker — Know where your money goes',
    description:
      'A fast tracker for income and expenses. Categories, trends and monthly change, all in one place.',
    type: 'website',
  },
}

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>Finance Tracker</main>
    </>
  )
}
