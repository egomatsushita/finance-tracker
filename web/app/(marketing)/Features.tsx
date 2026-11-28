import styles from './landing.module.css'
import { CATEGORY_SHARES, FEATURES, INCOME_EXPENSE_BARS, SAMPLE_TRANSACTIONS } from './landingData'

export function Features() {
  return (
    <section id="features" className={styles.featuresSection}>
      <h2 className={styles.featuresTitle}>
        Built for the monthly check-in.
        <br />
        <span className={styles.h2Sub}>Five minutes, full picture.</span>
      </h2>
      <div className={styles.featuresRow}>
        <div className={styles.featureCol}>
          <div className={`${styles.num} ${styles.stepLabel}`}>{FEATURES[0].step}</div>
          <h3 className={styles.featureTitle}>{FEATURES[0].title}</h3>
          <p className={styles.featureText}>
            Log an entry, pick a category, done. Every amount lands where it belongs.
          </p>
          <div className={styles.txList}>
            {SAMPLE_TRANSACTIONS.map((tx) => (
              <div key={tx.label} className={styles.txRow}>
                <span>
                  {tx.label} <span className={styles.txCat}>· {tx.category}</span>
                </span>
                <span className={`${styles.num} ${tx.income ? styles.txAmountIncome : ''}`}>
                  {tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.featureCol}>
          <div className={`${styles.num} ${styles.stepLabel}`}>{FEATURES[1].step}</div>
          <h3 className={styles.featureTitle}>{FEATURES[1].title}</h3>
          <p className={styles.featureText}>
            Totals and month-over-month change, calculated for you.
          </p>
          <div className={styles.barsChart}>
            {INCOME_EXPENSE_BARS.map((bar, i) => (
              <div key={i} className={styles.barGroup}>
                <div className={styles.barInc} style={{ height: bar.inc }} />
                <div className={styles.barExp} style={{ height: bar.exp }} />
              </div>
            ))}
          </div>
        </div>
        <div className={styles.featureColLast}>
          <div className={`${styles.num} ${styles.stepLabel}`}>{FEATURES[2].step}</div>
          <h3 className={styles.featureTitle}>{FEATURES[2].title}</h3>
          <p className={styles.featureText}>See which categories grew, and by how much.</p>
          <div className={`${styles.num} ${styles.shareList}`}>
            {CATEGORY_SHARES.map((share) => (
              <div
                key={share.name}
                className={share.muted ? styles.shareRowMuted : styles.shareRow}
              >
                <span>{share.name}</span>
                <span>{share.pct}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
