import Link from 'next/link'

export function Hero() {
  return (
    <section className="hero">
      <h1 className="heroTitle">
        Know where your money goes.
        <br />
        <span className="heroTitleSub">Then tell it where to go.</span>
      </h1>
      <p className="heroText">
        A fast tracker for income and expenses. Categories, trends and monthly change, all in one
        place.
      </p>
      <div className="heroCtas">
        <Link href="/signup" className="btnPrimaryLg">
          Start tracking free
        </Link>
        <a href="#features" className="btnOutline">
          Explore features
        </a>
      </div>
    </section>
  )
}
