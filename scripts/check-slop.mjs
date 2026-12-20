import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const candidates = [
  process.env.DESIGN_LAB_SLOP_SCRIPT,
  process.env.DESIGN_LAB_DIR ? path.join(process.env.DESIGN_LAB_DIR, 'scripts', 'check-ui-slop.mjs') : null,
  path.resolve(rootDir, '..', 'Design_Lab', 'scripts', 'check-ui-slop.mjs'),
].filter(Boolean)

const scriptPath = candidates.find((p) => existsSync(p))
if (!scriptPath) {
  console.log('[check:slop] Skipped: Design_Lab check-ui-slop.mjs not found (set DESIGN_LAB_DIR to enable).')
  process.exit(0)
}

const extraArgs = process.argv.slice(2)
const hasTarget = extraArgs.includes('--target')
const args = [scriptPath, ...(hasTarget ? [] : ['--target', path.join(rootDir, 'src')]), ...extraArgs]
const res = spawnSync(process.execPath, args, { stdio: 'inherit', shell: false })
process.exit(res.status ?? 1)
