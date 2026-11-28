import Link from 'next/link'
import styles from './landing.module.css'

export function Hero() {
  return (
    <section className={styles.hero}>
      <h1 className={styles.heroTitle}>
        Know where your money goes.
        <br />
        <span className={styles.heroTitleSub}>Then tell it where to go.</span>
      </h1>
      <p className={styles.heroText}>
        A fast tracker for income and expenses. Categories, trends and monthly change, all in one
        place.
      </p>
      <div className={styles.heroCtas}>
        <Link href="/signup" className={styles.btnPrimaryLg}>
          Start tracking free
        </Link>
        <a href="#features" className={styles.btnOutline}>
          Explore features
        </a>
      </div>
    </section>
  )
}
