import { useMemo } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gauge,
  XCircle,
  Zap,
} from 'lucide-react'
import type { JtlSample } from '../../../server/jmeterRunner'
import type { SlaEvaluationResult, SlaThresholds } from '../../models/jmeter'
import { evaluateSla } from '../../utils/slaEvaluator'
import {
  computeLiveStats,
  computeTopSlowest,
  computeTrendBuckets,
  type LiveRunMetricsInput,
} from '../../utils/liveMetricsStats'
import { LiveMetricsCharts } from './LiveMetricsCharts'

interface LiveMetricsDashboardProps {
  samples: JtlSample[]
  summaryRows?: string[][]
  aggregateRows?: string[][]
  runMetrics?: LiveRunMetricsInput
  slaThresholds?: SlaThresholds
  isRunning?: boolean
}

export function LiveMetricsDashboard({
  samples,
  runMetrics,
  slaThresholds,
  isRunning = false,
}: LiveMetricsDashboardProps) {
  const stats = useMemo(() => computeLiveStats(samples, runMetrics), [samples, runMetrics])
  const topSlowest = useMemo(() => computeTopSlowest(samples), [samples])
  const trendPoints = useMemo(() => computeTrendBuckets(samples), [samples])

  const slaResult: SlaEvaluationResult | null = useMemo(() => {
    if (!slaThresholds || !slaThresholds.enabled || samples.length === 0) return null
    return evaluateSla(slaThresholds, {
      totalSamples: stats.total,
      errors: stats.errors,
      errorRate: stats.errorRate,
      avgLatency: stats.avg,
      p90Latency: stats.p90,
      p95Latency: stats.p95,
      p99Latency: stats.p99,
      throughput: stats.throughput,
    })
  }, [slaThresholds, samples.length, stats])

  const percentiles = [
    { label: 'P50 (Median)', value: stats.p50, tone: 'info' },
    { label: 'P90', value: stats.p90, tone: 'purple' },
    { label: 'P95', value: stats.p95, tone: 'pink' },
    { label: 'P99', value: stats.p99, tone: 'danger' },
    { label: 'Max Peak', value: stats.max, tone: 'danger' },
  ] as const

  return (
    <div className="live-metrics-dashboard">
      {slaResult ? (
        <div className={`metrics-sla-banner ${slaResult.passed ? 'is-pass' : 'is-fail'}`}>
          <div className="metrics-sla-lead">
            {slaResult.passed ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <div>
              <strong className="metrics-sla-title">
                {slaResult.passed ? 'SLA Quality Gates: PASSED' : 'SLA Quality Gates: FAILED (Thresholds Breached)'}
              </strong>
              <div className="metrics-sla-summary">{slaResult.summaryText}</div>
            </div>
          </div>
          <div className="metrics-sla-pills">
            {slaResult.rules.map((r, i) => (
              <span key={i} className={`metrics-sla-pill ${r.passed ? 'is-pass' : 'is-fail'}`}>
                {r.name}: {r.actual}{r.unit} ({r.operator}{r.target})
              </span>
            ))}
          </div>
        </div>
      ) : null}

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

      <LiveMetricsCharts stats={stats} trendPoints={trendPoints} topSlowest={topSlowest} />
    </div>
  )
}
