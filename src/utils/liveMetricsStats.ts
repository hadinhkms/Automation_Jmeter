import type { JtlSample } from '../../server/jmeterRunner'

export interface LiveRunMetricsInput {
  samples: number
  errors: number
  throughput: number
  activeThreads: number
  durationSeconds: number
}

export interface LiveStatsSummary {
  total: number
  errors: number
  errorRate: number
  avg: number
  min: number
  max: number
  p50: number
  p90: number
  p95: number
  p99: number
  throughput: number
  code2xx: number
  code3xx: number
  code4xx: number
  code5xx: number
  otherCodes: number
}

export interface SlowTransactionRow {
  label: string
  count: number
  avg: number
  max: number
  errorRate: string
}

export interface TrendBucket {
  x: number
  avg: number
  p95: number
}

export function computeLiveStats(
  samples: JtlSample[],
  runMetrics?: LiveRunMetricsInput,
): LiveStatsSummary {
  if (!samples || samples.length === 0) {
    return {
      total: 0, errors: 0, errorRate: 0, avg: 0, min: 0, max: 0,
      p50: 0, p90: 0, p95: 0, p99: 0,
      throughput: runMetrics?.throughput || 0,
      code2xx: 0, code3xx: 0, code4xx: 0, code5xx: 0, otherCodes: 0,
    }
  }

  const total = samples.length
  const errors = samples.filter((s) => !s.success).length
  const errorRate = total > 0 ? (errors / total) * 100 : 0
  const sorted = samples.map((s) => s.elapsed).sort((a, b) => a - b)
  const avg = Math.round(sorted.reduce((acc, v) => acc + v, 0) / total)
  const pct = (p: number) => sorted[Math.min(Math.floor((p / 100) * sorted.length), sorted.length - 1)] ?? 0

  let code2xx = 0
  let code3xx = 0
  let code4xx = 0
  let code5xx = 0
  let otherCodes = 0
  for (const s of samples) {
    const c = Number(s.code)
    if (c >= 200 && c < 300) code2xx++
    else if (c >= 300 && c < 400) code3xx++
    else if (c >= 400 && c < 500) code4xx++
    else if (c >= 500 && c < 600) code5xx++
    else otherCodes++
  }

  return {
    total, errors, errorRate, avg,
    min: sorted[0] ?? 0,
    max: sorted[sorted.length - 1] ?? 0,
    p50: pct(50), p90: pct(90), p95: pct(95), p99: pct(99),
    throughput: runMetrics?.throughput || (total / Math.max(1, runMetrics?.durationSeconds || 1)),
    code2xx, code3xx, code4xx, code5xx, otherCodes,
  }
}

export function computeTopSlowest(samples: JtlSample[]): SlowTransactionRow[] {
  const map = new Map<string, { label: string; count: number; totalElapsed: number; errors: number; maxElapsed: number }>()
  for (const s of samples) {
    const entry = map.get(s.label) || { label: s.label, count: 0, totalElapsed: 0, errors: 0, maxElapsed: 0 }
    entry.count++
    entry.totalElapsed += s.elapsed
    entry.maxElapsed = Math.max(entry.maxElapsed, s.elapsed)
    if (!s.success) entry.errors++
    map.set(s.label, entry)
  }
  return Array.from(map.values())
    .map((e) => ({
      label: e.label,
      count: e.count,
      avg: Math.round(e.totalElapsed / e.count),
      max: e.maxElapsed,
      errorRate: ((e.errors / e.count) * 100).toFixed(1),
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5)
}

export function computeTrendBuckets(samples: JtlSample[]): TrendBucket[] {
  if (samples.length === 0) return []
  const bucketCount = Math.min(40, samples.length)
  const bucketSize = Math.max(1, Math.floor(samples.length / bucketCount))
  const pts: TrendBucket[] = []
  for (let i = 0; i < samples.length; i += bucketSize) {
    const slice = samples.slice(i, i + bucketSize)
    if (slice.length === 0) continue
    const elapseds = slice.map((s) => s.elapsed).sort((a, b) => a - b)
    const avg = Math.round(elapseds.reduce((a, b) => a + b, 0) / elapseds.length)
    const p95 = elapseds[Math.floor(elapseds.length * 0.95)] || elapseds[elapseds.length - 1]
    pts.push({ x: i, avg, p95 })
  }
  return pts
}
