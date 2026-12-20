import type { LiveStatsSummary, SlowTransactionRow, TrendBucket } from '../../utils/liveMetricsStats'

interface LiveMetricsChartsProps {
  stats: LiveStatsSummary
  trendPoints: TrendBucket[]
  topSlowest: SlowTransactionRow[]
}

export function LiveMetricsCharts({ stats, trendPoints, topSlowest }: LiveMetricsChartsProps) {
  const maxChartLatency = Math.max(...trendPoints.map((p) => Math.max(p.avg, p.p95)), 10)
  const pctOf = (count: number) => (stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : '0.0')
  const widthOf = (count: number) => `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`

  const statusRows = [
    { label: '2xx Success', count: stats.code2xx, tone: 'success' },
    { label: '3xx Redirect', count: stats.code3xx, tone: 'info' },
    { label: '4xx Client Error', count: stats.code4xx, tone: 'warning' },
    { label: '5xx Server Error', count: stats.code5xx, tone: 'danger' },
  ] as const

  const buildPath = (pick: (p: TrendBucket) => number) =>
    trendPoints
      .map((p, i) => {
        const x = 40 + (i / (trendPoints.length - 1)) * 450
        const y = 135 - (pick(p) / maxChartLatency) * 120
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
      })
      .join(' ')

  return (
    <>
      <div className="metrics-block">
        <div className="metrics-charts-grid">
          <div className="metrics-chart-pane">
            <div className="metrics-chart-header">
              <h4 className="metrics-block-title">Response Time Timeline (Avg vs P95)</h4>
              <div className="metrics-chart-legend">
                <span className="metrics-legend-avg">Avg Latency</span>
                <span className="metrics-legend-p95">P95 Latency</span>
              </div>
            </div>
            <svg viewBox="0 0 500 160" role="img" aria-label="Response time timeline chart" style={{ width: '100%', height: 160, overflow: 'visible' }}>
              <line x1="40" y1="15" x2="490" y2="15" stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <line x1="40" y1="75" x2="490" y2="75" stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <line x1="40" y1="135" x2="490" y2="135" stroke="var(--chart-axis)" />
              <line x1="40" y1="10" x2="40" y2="135" stroke="var(--chart-axis)" />
              <text x="32" y="19" fill="var(--text-muted)" fontSize="11" textAnchor="end">{maxChartLatency}</text>
              <text x="32" y="79" fill="var(--text-muted)" fontSize="11" textAnchor="end">{Math.round(maxChartLatency / 2)}</text>
              <text x="32" y="138" fill="var(--text-muted)" fontSize="11" textAnchor="end">0</text>
              {trendPoints.length > 1 ? (
                <>
                  <path d={buildPath((p) => p.p95)} fill="none" stroke="var(--metric-pink)" strokeWidth="2" strokeDasharray="4 2" />
                  <path d={buildPath((p) => p.avg)} fill="none" stroke="var(--info)" strokeWidth="2.5" />
                </>
              ) : null}
            </svg>
          </div>

          <div className="metrics-chart-pane">
            <h4 className="metrics-block-title">HTTP Response Codes</h4>
            <div className="metrics-status-list">
              {statusRows.map((row) => (
                <div key={row.label}>
                  <div className="metrics-status-row">
                    <span className={`results-cell-${row.tone === 'info' ? 'success' : row.tone}`}>{row.label}</span>
                    <span className="metrics-status-value">{row.count} ({pctOf(row.count)}%)</span>
                  </div>
                  <div className="metrics-status-track">
                    <div className={`metrics-status-fill tone-${row.tone}`} style={{ width: widthOf(row.count) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {topSlowest.length > 0 ? (
        <div className="metrics-block">
          <h4 className="metrics-block-title">Top Slowest Transactions</h4>
          <table className="results-table tabular-num">
            <thead>
              <tr>
                <th>Transaction / Sampler</th>
                <th>Count</th>
                <th>Avg Latency</th>
                <th>Max Latency</th>
                <th>Error Rate</th>
              </tr>
            </thead>
            <tbody>
              {topSlowest.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{row.count}</td>
                  <td className="results-cell-warning">{row.avg} ms</td>
                  <td className="results-cell-danger">{row.max} ms</td>
                  <td className={Number(row.errorRate) > 0 ? 'results-cell-danger' : 'results-cell-success'}>
                    {row.errorRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  )
}
