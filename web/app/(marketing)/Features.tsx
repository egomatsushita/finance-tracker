import { CATEGORY_SHARES, FEATURES, INCOME_EXPENSE_BARS, SAMPLE_TRANSACTIONS } from './landingData'

export function Features() {
  const [track, analyze, overview] = FEATURES

  return (
    <section id="features" className="featuresSection">
      <h2 className="featuresTitle">
        Built for the monthly check-in.
        <br />
        <span className="h2Sub">Five minutes, full picture.</span>
      </h2>
      <div className="featuresRow">
        <div className="featureCol">
          <div className="num stepLabel">{track.step}</div>
          <h3 className="featureTitle">{track.title}</h3>
          <p className="featureText">
            Log an entry, pick a category, done. Every amount lands where it belongs.
          </p>
          <div className="txList">
            {SAMPLE_TRANSACTIONS.map((tx) => (
              <div key={tx.label} className="txRow">
                <span>
                  {tx.label} <span className="txCat">· {tx.category}</span>
                </span>
                <span className={`num ${tx.income ? 'txAmountIncome' : ''}`}>{tx.amount}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="featureCol">
          <div className="num stepLabel">{analyze.step}</div>
          <h3 className="featureTitle">{analyze.title}</h3>
          <p className="featureText">
            Totals and month-over-month change, calculated for you.
          </p>
          <div className="barsChart">
            {INCOME_EXPENSE_BARS.map((bar, i) => (
              <div key={i} className="barGroup">
                <div className="barInc" style={{ height: bar.inc }} />
                <div className="barExp" style={{ height: bar.exp }} />
              </div>
            ))}
          </div>
        </div>
        <div className="featureColLast">
          <div className="num stepLabel">{overview.step}</div>
          <h3 className="featureTitle">{overview.title}</h3>
          <p className="featureText">See which categories grew, and by how much.</p>
          <div className="num shareList">
            {CATEGORY_SHARES.map((share) => (
              <div key={share.name} className={share.muted ? 'shareRowMuted' : 'shareRow'}>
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
