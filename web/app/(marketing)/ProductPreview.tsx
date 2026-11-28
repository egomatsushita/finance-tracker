import styles from './landing.module.css'
import {
  KPIS,
  NET_ARIA,
  NET_AREA_PATH,
  NET_LINE_PATH,
  NET_MONTHS,
  PREVIEW_CATEGORIES,
  PREVIEW_NAV,
} from './landingData'

export function ProductPreview() {
  return (
    <section aria-label="Product preview" className={styles.previewSection}>
      <div className={styles.previewCard}>
        <div className={styles.previewBody}>
          <aside className={styles.previewSidebar}>
            <div className={styles.previewSidebarLabel}>WORKSPACE</div>
            {PREVIEW_NAV.map((label, i) => (
              <div key={label} className={i === 0 ? styles.navItemActive : styles.navItem}>
                {label}
              </div>
            ))}
          </aside>
          <div className={styles.previewMain}>
            <div className={styles.previewHeader}>
              <div className={styles.previewMonth}>November 2026</div>
              <div className={styles.previewToggle}>
                <span className={styles.toggleItem}>Month</span>
                <span className={styles.toggleItemActive}>6 months</span>
                <span className={styles.toggleItem}>Year</span>
              </div>
            </div>
            <div className={styles.kpiRow}>
              {KPIS.map((kpi) => (
                <div key={kpi.label} className={styles.kpiCell}>
                  <div className={styles.kpiLabel}>{kpi.label}</div>
                  <div
                    className={`${styles.num} ${styles.kpiValue} ${kpi.valueGold ? styles.kpiValueGold : ''}`}
                  >
                    {kpi.value}
                  </div>
                  <div
                    className={`${styles.num} ${styles.kpiDelta} ${kpi.deltaRed ? styles.kpiDeltaRed : ''}`}
                  >
                    {kpi.delta}
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.previewCharts}>
              <div className={styles.netCard}>
                <div className={styles.netTitle}>Net per month</div>
                <svg
                  role="img"
                  aria-label={NET_ARIA}
                  viewBox="0 0 600 160"
                  preserveAspectRatio="none"
                  className={styles.netChart}
                >
                  <path d={NET_AREA_PATH} fill="var(--gold-fill)" />
                  <path
                    d={NET_LINE_PATH}
                    fill="none"
                    stroke="var(--gold-logo)"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className={`${styles.num} ${styles.netAxis}`}>
                  {NET_MONTHS.map((month) => (
                    <span key={month}>{month}</span>
                  ))}
                </div>
              </div>
              <div className={styles.catCard}>
                <div className={styles.catTitle}>Top categories</div>
                {PREVIEW_CATEGORIES.map((cat) => (
                  <div key={cat.name} className={styles.catRow}>
                    <div className={styles.catRowHead}>
                      <span>{cat.name}</span>
                      <span className={`${styles.num} ${styles.catAmount}`}>{cat.amount}</span>
                    </div>
                    <div className={styles.catTrack}>
                      <div className={styles.catFill} style={{ width: cat.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
