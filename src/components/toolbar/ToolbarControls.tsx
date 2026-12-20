import { useEffect, useState } from 'react'
import { ExternalLink, Moon, Settings2, Sun, Terminal } from 'lucide-react'
import { useJMeterStore } from '../../store/jmeterStore'
import { jmeterRunnerService } from '../../services/jmeterRunnerService'

const THEME_STORAGE_KEY = 'jmeter_web_theme'

export function ToolButton({
  title,
  action,
  disabled,
  active,
  variant,
  children,
}: {
  title: string
  action: () => void
  disabled?: boolean
  active?: boolean
  variant?: 'primary' | 'danger'
  children: React.ReactNode
}) {
  const variantClass = variant === 'primary'
    ? 'tool-button-primary'
    : variant === 'danger'
      ? 'tool-button-danger'
      : ''
  return (
    <button
      type="button"
      className={`tool-button ${active ? 'active-tool' : ''} ${variantClass}`.trim()}
      title={title}
      aria-label={title}
      onClick={action}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export function ThemeToggleButton() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage write error
    }
  }, [theme])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  return (
    <ToolButton
      title={`Switch to ${nextTheme} theme`}
      action={() => setTheme(nextTheme)}
      active={theme === 'dark'}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </ToolButton>
  )
}

export function ToolbarRightActions() {
  const store = useJMeterStore()

  const openHtmlReport = () => {
    if (store.activeRunId) {
      window.open(jmeterRunnerService.getReportUrl(store.activeRunId), '_blank')
    }
  }

  return (
    <div className="toolbar-right-actions">
      <button
        type="button"
        className={`mode-badge ${store.executionMode === 'real' ? 'mode-real' : 'mode-mock'}`}
        title="Click to configure JMeter environment and execution mode"
        onClick={() => store.setSettingsOpen(true)}
      >
        <span className="mode-dot" />
        <span>
          {store.executionMode === 'real'
            ? (store.jmeterConfig.version ? `JMeter ${store.jmeterConfig.version}` : 'Real JMeter')
            : 'Mock Mode'}
        </span>
      </button>

      {store.hasHtmlReport ? (
        <button
          type="button"
          className="tool-report-button"
          title="Open generated JMeter HTML Dashboard Report in new tab"
          onClick={openHtmlReport}
        >
          <ExternalLink size={16} />
          <span>HTML Report</span>
        </button>
      ) : null}

      <ThemeToggleButton />

      <ToolButton
        title={store.isConsoleOpen ? 'Hide Console Log' : 'Show JMeter Live Console Log'}
        action={() => store.setConsoleOpen(!store.isConsoleOpen)}
        active={store.isConsoleOpen}
      >
        <Terminal size={16} />
      </ToolButton>

      <ToolButton
        title="JMeter Settings & Configuration"
        action={() => store.setSettingsOpen(true)}
      >
        <Settings2 size={16} />
      </ToolButton>
    </div>
  )
}
