import { useEffect, useMemo, useState } from 'react'
import { BarChart3, CheckCircle2, LineChart, XCircle } from 'lucide-react'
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
import { LiveMetricsKpiGrid } from './LiveMetricsKpiGrid'
import { ResultsChart } from './charts/ResultsChart'
import { type ChartMetricPoint, MAX_CHART_POINTS } from './charts/chartTypes'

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
  const [viewMode, setViewMode] = useState<'kpi' | 'chart'>('kpi')
  const [chartPoints, setChartPoints] = useState<ChartMetricPoint[]>([])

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

  useEffect(() => {
    if (!runMetrics && (!samples || samples.length === 0)) return
    const pt: ChartMetricPoint = {
      timestamp: Date.now(),
      tps: runMetrics?.throughput || stats.throughput,
      avgLatency: stats.avg,
      p90Latency: stats.p90,
      p95Latency: stats.p95,
      errorRate: stats.errorRate,
      activeThreads: runMetrics?.activeThreads || 0,
    }
    setChartPoints((prev) => {
      const next = [...prev, pt]
      return next.length > MAX_CHART_POINTS ? next.slice(next.length - MAX_CHART_POINTS) : next
    })
  }, [runMetrics, samples, stats])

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

      <div className="metrics-view-bar">
        <div className="metrics-view-tabs" role="tablist" aria-label="Dashboard view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'kpi'}
            className={`metrics-view-tab ${viewMode === 'kpi' ? 'is-active' : ''}`}
            onClick={() => setViewMode('kpi')}
          >
            <BarChart3 size={14} />
            <span>KPI &amp; Summary</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'chart'}
            className={`metrics-view-tab ${viewMode === 'chart' ? 'is-active' : ''}`}
            onClick={() => setViewMode('chart')}
          >
            <LineChart size={14} />
            <span>Grafana Canvas Charts</span>
          </button>
        </div>
        <div className="metrics-buffer-meta tabular-num">{chartPoints.length} points buffered</div>
      </div>

      {viewMode === 'chart' ? (
        <div className="metrics-canvas-wrap">
          <ResultsChart points={chartPoints} />
        </div>
      ) : (
        <>
          <LiveMetricsKpiGrid stats={stats} runMetrics={runMetrics} isRunning={isRunning} />
          <LiveMetricsCharts stats={stats} trendPoints={trendPoints} topSlowest={topSlowest} />
        </>
      )}
    </div>
  )
}
