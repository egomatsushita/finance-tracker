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
    <section aria-label="Product preview" className="previewSection">
      {/* Illustration only — hide the fake dashboard's controls from screen readers. */}
      <div className="previewCard" aria-hidden="true">
        <div className="previewBody">
          <aside className="previewSidebar">
            <div className="previewSidebarLabel">WORKSPACE</div>
            {PREVIEW_NAV.map((label, i) => (
              <div key={label} className={i === 0 ? 'navItemActive' : 'navItem'}>
                {label}
              </div>
            ))}
          </aside>
          <div className="previewMain">
            <div className="previewHeader">
              <div className="previewMonth">November 2026</div>
              <div className="previewToggle">
                <span className="toggleItem">Month</span>
                <span className="toggleItemActive">6 months</span>
                <span className="toggleItem">Year</span>
              </div>
            </div>
            <div className="kpiRow">
              {KPIS.map((kpi) => (
                <div key={kpi.label} className="kpiCell">
                  <div className="kpiLabel">{kpi.label}</div>
                  <div className={`num kpiValue ${kpi.valueGold ? 'kpiValueGold' : ''}`}>
                    {kpi.value}
                  </div>
                  <div className={`num kpiDelta ${kpi.deltaRed ? 'kpiDeltaRed' : ''}`}>
                    {kpi.delta}
                  </div>
                </div>
              ))}
            </div>
            <div className="previewCharts">
              <div className="netCard">
                <div className="netTitle">Net per month</div>
                <svg
                  role="img"
                  aria-label={NET_ARIA}
                  viewBox="0 0 600 160"
                  preserveAspectRatio="none"
                  className="netChart"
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
                <div className="num netAxis">
                  {NET_MONTHS.map((month) => (
                    <span key={month}>{month}</span>
                  ))}
                </div>
              </div>
              <div className="catCard">
                <div className="catTitle">Top categories</div>
                {PREVIEW_CATEGORIES.map((cat) => (
                  <div key={cat.name} className="catRow">
                    <div className="catRowHead">
                      <span>{cat.name}</span>
                      <span className="num catAmount">{cat.amount}</span>
                    </div>
                    <div className="catTrack">
                      <div className="catFill" style={{ width: cat.pct }} />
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
