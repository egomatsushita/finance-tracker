import Link from 'next/link'
import styles from './landing.module.css'

export function FinalCta() {
  return (
    <section className={styles.finalCta}>
      <h2 className={styles.finalCtaTitle}>Close the month with clarity.</h2>
      <Link href="/signup" className={`${styles.btnPrimaryLg} ${styles.finalCtaBtn}`}>
        Start tracking free
      </Link>
    </section>
  )
}
