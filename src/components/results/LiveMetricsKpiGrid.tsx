import { Activity, AlertTriangle, Clock, Gauge, Zap } from 'lucide-react'
import type { LiveRunMetricsInput, LiveStatsSummary } from '../../utils/liveMetricsStats'

interface LiveMetricsKpiGridProps {
  stats: LiveStatsSummary
  runMetrics?: LiveRunMetricsInput
  isRunning: boolean
}

export function LiveMetricsKpiGrid({ stats, runMetrics, isRunning }: LiveMetricsKpiGridProps) {
  const percentiles = [
    { label: 'P50 (Median)', value: stats.p50, tone: 'info' },
    { label: 'P90', value: stats.p90, tone: 'purple' },
    { label: 'P95', value: stats.p95, tone: 'pink' },
    { label: 'P99', value: stats.p99, tone: 'danger' },
    { label: 'Max Peak', value: stats.max, tone: 'danger' },
  ] as const

  return (
    <>
      <div className="metrics-kpi-grid">
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-head">
            <span>Total Requests</span>
            <Activity size={16} className="toolbar-icon-info" />
          </div>
          <div className="metrics-kpi-value tone-info">{stats.total.toLocaleString()}</div>
          <div className="metrics-kpi-meta">
            {isRunning ? <><span className="metrics-live-dot" aria-hidden="true" /> Stream live executing</> : 'Completed samples'}
          </div>
        </div>

        <div className="metrics-kpi-card">
          <div className="metrics-kpi-head">
            <span>Throughput (TPS)</span>
            <Zap size={16} className="toolbar-icon-success" />
          </div>
          <div className="metrics-kpi-value tone-success">
            {stats.throughput.toFixed(1)} <span className="metrics-kpi-unit">req/s</span>
          </div>
          <div className="metrics-kpi-meta tabular-num">Duration: {runMetrics?.durationSeconds || 0}s</div>
        </div>

        <div className="metrics-kpi-card">
          <div className="metrics-kpi-head">
            <span>Avg Latency</span>
            <Clock size={16} className="toolbar-icon-amber" />
          </div>
          <div className="metrics-kpi-value tone-warning">
            {stats.avg} <span className="metrics-kpi-unit">ms</span>
          </div>
          <div className="metrics-kpi-meta tabular-num">Min: {stats.min} ms | Max: {stats.max} ms</div>
        </div>

        <div className="metrics-kpi-card">
          <div className="metrics-kpi-head">
            <span>Error Rate</span>
            <AlertTriangle size={16} className={stats.errorRate > 0 ? 'tool-button-danger' : 'toolbar-icon-success'} />
          </div>
          <div className={`metrics-kpi-value ${stats.errorRate > 0 ? 'tone-danger' : 'tone-success'}`}>
            {stats.errorRate.toFixed(2)}%
          </div>
          <div className="metrics-kpi-meta tabular-num">{stats.errors} failed / {stats.total} total</div>
        </div>
      </div>

      <div className="metrics-block">
        <h4 className="metrics-block-title">
          <Gauge size={16} className="toolbar-icon-purple" />
          <span>Live Response Time Percentiles (SLA Indicators)</span>
        </h4>
        <div className="metrics-percentile-row">
          {percentiles.map((item) => (
            <div key={item.label} className="metrics-percentile-cell">
              <div className="metrics-percentile-label">{item.label}</div>
              <div className={`metrics-percentile-value tone-${item.tone}`}>{item.value} ms</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
