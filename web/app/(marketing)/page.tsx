import type { Metadata } from 'next'
import { Features } from './Features'
import { FinalCta } from './FinalCta'
import { Hero } from './Hero'
import { LandingFooter } from './LandingFooter'
import { LandingHeader } from './LandingHeader'
import { ProductPreview } from './ProductPreview'

// Renders a client, auth-aware header (useAuth) under cacheComponents, so it
// can't produce a statically-verifiable instant shell — same reason the gated
// pages opt out.
export const instant = false

const description =
  'A fast tracker for income and expenses. Categories, trends and monthly change, all in one place.'

export const metadata: Metadata = {
  title: 'Finance Tracker — Know where your money goes',
  description,
  openGraph: {
    title: 'Finance Tracker — Know where your money goes',
    description,
    type: 'website',
  },
}

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>
        <Hero />
        <ProductPreview />
        <Features />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  )
}
