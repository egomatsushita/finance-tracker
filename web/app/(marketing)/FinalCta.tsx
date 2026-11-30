import Link from 'next/link'

export function FinalCta() {
  return (
    <section className="finalCta">
      <h2 className="finalCtaTitle">Close the month with clarity.</h2>
      <Link href="/signup" className="btnPrimaryLg finalCtaBtn">
        Start tracking free
      </Link>
      <p className="finalCtaNote">Free, no card needed · Your data stays private</p>
    </section>
  )
}
