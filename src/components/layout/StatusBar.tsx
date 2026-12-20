import type { RunMetrics, RunState } from '../../models/jmeter'
import { FileCode } from 'lucide-react'

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

export function StatusBar({
  state,
  metrics,
  dirty,
  fileName,
}: {
  state: RunState
  metrics: RunMetrics
  dirty: boolean
  fileName?: string | null
}) {
  const errorRate = metrics.samples ? (metrics.errors / metrics.samples) * 100 : 0
  return (
    <footer className="status-bar">
      <span className={`run-state state-${state.toLowerCase()}`}><i />{state}</span>
      <span className="status-bar-file" title={fileName ? `Active file: ${fileName}` : 'Untitled Test Plan'}>
        <FileCode size={16} className="status-bar-icon" />
        <span>{fileName || 'Untitled.jmx'}</span>
        {dirty ? <span className="dirty-dot" title="Unsaved changes" aria-label="Unsaved changes" /> : null}
      </span>
      {dirty ? <span className="dirty-state">Unsaved changes</span> : <span>Saved</span>}
      <span className="status-spacer" />
      <span>Threads: <strong className="tabular-num">{metrics.activeThreads} / {metrics.totalThreads}</strong></span>
      <span>Samples: <strong className="tabular-num">{metrics.samples.toLocaleString()}</strong></span>
      <span>Errors: <strong className="tabular-num">{metrics.errors}</strong></span>
      <span>Error: <strong className="tabular-num">{errorRate.toFixed(2)}%</strong></span>
      <span>Throughput: <strong className="tabular-num">{metrics.throughput} req/s</strong></span>
      <span>Duration: <strong className="tabular-num">{formatDuration(metrics.durationSeconds)}</strong></span>
    </footer>
  )
}
