'use client'

import { useState } from 'react'
import {
  PREVIEW_NAV,
  RANGE_TABS,
  RANGES,
  type RangeKey,
  buildNetPaths,
  categoryBars,
  netAriaLabel,
} from './landingData'

export function ProductPreview() {
  const [range, setRange] = useState<RangeKey>('6months')
  const data = RANGES[range]
  const { line, area } = buildNetPaths(data.netValues)
  const categories = categoryBars(data.categories)

  return (
    <section aria-label="Product preview" className="previewSection">
      <div className="previewCard">
        <div className="previewBody">
          {/* Decorative app chrome — not a real nav. */}
          <aside className="previewSidebar" aria-hidden="true">
            <div className="previewSidebarLabel">WORKSPACE</div>
            {PREVIEW_NAV.map((label, i) => (
              <div key={label} className={i === 0 ? 'navItemActive' : 'navItem'}>
                {label}
              </div>
            ))}
          </aside>
          <div className="previewMain">
            <div className="previewContextLabel" aria-hidden="true">
              WORKSPACE / {PREVIEW_NAV[0]}
            </div>
            <div className="previewHeader">
              <div className="previewMonth">{data.heading}</div>
              <div className="previewToggle" role="group" aria-label="Time range">
                {RANGE_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRange(tab.key)}
                    aria-pressed={tab.key === range}
                    className={tab.key === range ? 'toggleItemActive' : 'toggleItem'}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="kpiRow">
              {data.kpis.map((kpi) => (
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
                <div className="netTitle">{data.netTitle}</div>
                <svg
                  role="img"
                  aria-label={netAriaLabel(data)}
                  viewBox="0 0 600 160"
                  preserveAspectRatio="none"
                  className="netChart"
                >
                  <path d={area} fill="var(--gold-fill)" />
                  <path
                    d={line}
                    fill="none"
                    stroke="var(--gold-logo)"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className="num netAxis">
                  {data.netLabels.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              </div>
              <div className="catCard">
                <div className="catTitle">Top categories</div>
                {categories.map((cat) => (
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
