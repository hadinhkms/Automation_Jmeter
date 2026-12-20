import {
  Activity,
  Clipboard,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FilePlus2,
  FolderArchive,
  FolderOpen,
  GitBranch,
  PauseOctagon,
  Play,
  Radio,
  Save,
  Scissors,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react'
import type { AppCommands } from '../menu/MenuBar'
import { useJMeterStore } from '../../store/jmeterStore'
import { EnvironmentSwitcher } from './EnvironmentSwitcher'
import { ToolButton, ToolbarRightActions } from './ToolbarControls'

export function Toolbar({
  commands,
  disabled,
  activeModal,
}: {
  commands: AppCommands
  disabled: Partial<Record<keyof AppCommands, boolean>>
  activeModal?: string | null
}) {
  const store = useJMeterStore()

  return (
    <div className="toolbar" role="toolbar" aria-label="JMeter actions">
      <div className="toolbar-group" role="group" aria-label="File actions">
        <ToolButton title="New test plan" action={commands.newPlan}><FilePlus2 size={16} /></ToolButton>
        <ToolButton title="Open JMX" action={commands.openJmx}><FolderOpen size={16} /></ToolButton>
        <ToolButton title="Save" action={commands.save} disabled={disabled.save}><Save size={16} /></ToolButton>
        <ToolButton title="Export JMX" action={commands.exportJmx}><Download size={16} /></ToolButton>
      </div>

      <span className="toolbar-separator" aria-hidden="true" />

      <div className="toolbar-group" role="group" aria-label="Workbench tools">
        <ToolButton title="Enterprise Template Gallery" action={commands.openTemplateGallery} active={activeModal === 'templates'}>
          <Sparkles size={16} className="toolbar-icon-amber" />
        </ToolButton>
        <ToolButton title="Visual Workload Curve & VUs Ramp-Up" action={commands.openWorkloadGraph} active={activeModal === 'workload'}>
          <Activity size={16} className="toolbar-icon-info" />
        </ToolButton>
        <ToolButton title="SLA Quality Gates & Alerting" action={commands.openSlaSettings} active={activeModal === 'sla'}>
          <ShieldCheck size={16} className="toolbar-icon-success" />
        </ToolButton>
        <ToolButton title="Git Version Control & Visual Diff" action={commands.openGitManager} active={activeModal === 'git'}>
          <GitBranch size={16} className="toolbar-icon-purple" />
        </ToolButton>
        <ToolButton title="Import from cURL… (Tools -> Import from cURL)" action={commands.importCurl} active={activeModal === 'curl'}>
          <FileCode2 size={16} />
        </ToolButton>
        <ToolButton title="Import Postman Collection… (Tools -> Import Postman Collection)" action={commands.importPostman} active={activeModal === 'postman'}>
          <FileJson size={16} className="toolbar-icon-amber" />
        </ToolButton>
        <ToolButton title="Project File Manager (upload CSV, attachments, files)" action={commands.openAssetManager} active={activeModal === 'assets'}>
          <FolderArchive size={16} />
        </ToolButton>
        <ToolButton title="Browser & Network API Recorder… (Tools -> Browser Recorder)" action={commands.openBrowserRecorder} active={activeModal === 'recorder'}>
          <Radio size={16} className="toolbar-icon-accent" />
        </ToolButton>
      </div>

      <span className="toolbar-separator" aria-hidden="true" />

      <div className="toolbar-group" role="group" aria-label="Clipboard actions">
        <ToolButton title="Cut selected node" action={commands.cut} disabled={disabled.cut}><Scissors size={16} /></ToolButton>
        <ToolButton title="Copy selected node" action={commands.copy}><Copy size={16} /></ToolButton>
        <ToolButton title="Paste into selected node" action={commands.paste} disabled={disabled.paste}><Clipboard size={16} /></ToolButton>
      </div>

      <span className="toolbar-separator" aria-hidden="true" />
      <EnvironmentSwitcher />
      <span className="toolbar-separator" aria-hidden="true" />

      <div className="toolbar-run-group" role="group" aria-label="Run execution">
        <ToolButton
          title={store.executionMode === 'real' ? 'Start real JMeter run (jmeter.bat -n)' : 'Start mock simulation'}
          action={commands.start}
          disabled={disabled.start}
          variant="primary"
        >
          <Play size={16} className="run-color" />
        </ToolButton>
      </div>

      <div className="toolbar-danger-group" role="group" aria-label="Stop and clear actions">
        <ToolButton title="Stop test" action={commands.stop} disabled={disabled.stop} variant="danger">
          <Square size={16} className="stop-color" />
        </ToolButton>
        <ToolButton title="Shutdown test" action={commands.shutdown} disabled={disabled.shutdown} variant="danger">
          <PauseOctagon size={16} className="stop-color" />
        </ToolButton>
        <ToolButton title="Clear results" action={commands.clear} disabled={disabled.clear} variant="danger">
          <Trash2 size={16} />
        </ToolButton>
        <button
          type="button"
          className="tool-text-button tool-text-button-danger"
          title="Clear all listener results"
          onClick={commands.clear}
          disabled={disabled.clear}
        >
          Clear All
        </button>
      </div>

      <span className="toolbar-spacer" />
      <ToolbarRightActions />
    </div>
  )
}
