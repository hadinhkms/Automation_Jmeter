import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    path.join(rootDir, 'node_modules', 'playwright'),
    path.resolve(rootDir, '..', 'Design_Lab', 'node_modules', 'playwright'),
  ].filter(Boolean)
  for (const modPath of candidates) {
    if (existsSync(modPath)) return require(modPath)
  }
  return require('playwright')
}

function checkSlopP0() {
  const res = spawnSync(process.execPath, [path.join(rootDir, 'scripts', 'check-slop.mjs'), '--format', 'json'], {
    encoding: 'utf8',
    cwd: rootDir,
  })
  const out = (res.stdout || '').trim()
  if (out.startsWith('{')) {
    const parsed = JSON.parse(out)
    assert.equal(parsed.summary.p0, 0, `Expected p0 === 0, got ${parsed.summary.p0}`)
    console.log(`[PASS] slop check: p0=${parsed.summary.p0}, p1=${parsed.summary.p1}, p2=${parsed.summary.p2}`)
  } else {
    assert.equal(res.status, 0, `check-slop failed: ${res.stderr || out}`)
    console.log(`[PASS] slop check (env-skipped): ${out}`)
  }
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url)
      if (r.ok) return
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms at ${url}`)
}

function startPreview(port) {
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')
  return spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

async function stopPreview(proc) {
  if (!proc || proc.killed) return
  if (process.platform === 'win32' && proc.pid) {
    spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    proc.kill('SIGTERM')
  }
}

const CONTRAST_SCRIPT = (selectors) => {
  const parseRgba = (str) => {
    const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
    return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null
  }
  const lum = ([r, g, b]) => {
    const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const effectiveBg = (el) => {
    let cur = el
    while (cur) {
      const bg = parseRgba(getComputedStyle(cur).backgroundColor)
      if (bg && bg[3] > 0.05) return bg
      cur = cur.parentElement
    }
    return [255, 255, 255, 1]
  }
  return selectors.map((sel) => {
    const el = document.querySelector(sel)
    if (!el) return { sel, missing: true }
    const fg = parseRgba(getComputedStyle(el).color) || [0, 0, 0, 1]
    const bg = effectiveBg(el)
    const l1 = lum(fg), l2 = lum(bg)
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    return { sel, ratio: Number(ratio.toFixed(2)) }
  })
}

async function launchBrowser(chromium) {
  for (const opts of [{ headless: true }, { headless: true, channel: 'chrome' }, { headless: true, channel: 'msedge' }]) {
    try { return await chromium.launch(opts) } catch { /* try next channel */ }
  }
  return chromium.launch({ headless: true })
}

async function run() {
  checkSlopP0()
  const { chromium } = loadPlaywright()
  const port = 4189
  const url = `http://127.0.0.1:${port}/`
  const preview = startPreview(port)
  let browser
  const pageErrors = []

  try {
    await waitForServer(url)
    browser = await launchBrowser(chromium)
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    page.on('pageerror', (err) => pageErrors.push(err.message))
    await page.goto(url, { waitUntil: 'networkidle' })

    // 1. Responsive overflow & Light/Dark WCAG AA contrast at 1440, 1280, 1024
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') {
        await page.locator('button[title="Switch to dark theme"]').click()
        await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark')
      }
      for (const vp of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }]) {
        await page.setViewportSize(vp)
        const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert.ok(overflowX <= 0, `Overflow ${overflowX}px at ${vp.width}px (${theme})`)
      }
      const contrasts = await page.evaluate(CONTRAST_SCRIPT, ['.panel-heading', '.tree-label', '.status-bar', '.editor-section > legend'])
      for (const c of contrasts) {
        assert.ok(!c.missing && c.ratio >= 4.5, `Contrast fail on ${c.sel} (${theme}): ${c.ratio}`)
      }
      console.log(`[PASS] ${theme} theme: 1440/1280/1024 overflowX=0, AA contrast=${JSON.stringify(contrasts)}`)
    }
    await page.locator('button[title="Switch to light theme"]').click()
    await page.setViewportSize({ width: 1440, height: 900 })

    // 2. Destructive button separation & keyboard tree navigation + focus ring
    assert.equal(await page.locator('.toolbar-run-group').count(), 1, 'Missing .toolbar-run-group')
    assert.equal(await page.locator('.toolbar-danger-group').count(), 1, 'Missing .toolbar-danger-group')
    const firstItem = page.locator('[role="treeitem"][aria-selected="true"]').first()
    const firstId = await firstItem.getAttribute('data-node-id')
    await firstItem.focus()
    await page.keyboard.press('ArrowDown')
    const secondItem = page.locator('[role="treeitem"][aria-selected="true"]').first()
    const secondId = await secondItem.getAttribute('data-node-id')
    assert.notEqual(secondId, firstId, 'ArrowDown must advance selected treeitem')
    const outlineWidth = await secondItem.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth))
    assert.ok(outlineWidth >= 2, `Expected >=2px focus outline on treeitem, got ${outlineWidth}px`)
    console.log(`[PASS] keyboard tree nav (${firstId} -> ${secondId}) & focus outline=${outlineWidth}px`)

    // 3. Nested card elimination on Thread Group + draft persistence on node switch
    const tgItem = page.locator('[role="treeitem"]', { hasText: 'Thread Group' }).first()
    await tgItem.click()
    if ((await tgItem.getAttribute('aria-expanded')) === 'false') {
      await tgItem.focus()
      await page.keyboard.press('ArrowRight')
    }
    const radioBorder = await page.locator('.radio-group').first().evaluate((el) => getComputedStyle(el).borderTopWidth)
    assert.equal(radioBorder, '0px', `Expected borderless .radio-group, got ${radioBorder}`)
    const nameInput = page.locator('input[aria-label="Component name"]')
    await nameInput.fill('Draft Thread Group')
    await page.locator('[role="treeitem"]', { hasText: 'Summary Report' }).first().click()
    const reportTabNum = await page.locator('.report-table td').first().evaluate((el) => getComputedStyle(el).fontVariantNumeric)
    assert.ok(reportTabNum.includes('tabular-nums'), `Expected tabular-nums on report table, got ${reportTabNum}`)
    await page.locator('[role="treeitem"]', { hasText: 'Draft Thread Group' }).first().click()
    assert.equal(await nameInput.inputValue(), 'Draft Thread Group', 'Draft name lost on node switch')

    // 4. Live APM Dashboard tabular-nums & AA contrast
    await page.locator('[role="treeitem"]', { hasText: 'View Results Tree' }).first().click()
    await page.locator('button', { hasText: 'Live APM Dashboard' }).click()
    const kpiTabNum = await page.locator('.metrics-kpi-value').first().evaluate((el) => getComputedStyle(el).fontVariantNumeric)
    assert.ok(kpiTabNum.includes('tabular-nums'), `Expected tabular-nums on KPI, got ${kpiTabNum}`)
    const dashContrasts = await page.evaluate(CONTRAST_SCRIPT, ['.metrics-kpi-value', '.metrics-percentile-value'])
    for (const c of dashContrasts) {
      assert.ok(!c.missing && c.ratio >= 4.5, `Dashboard AA contrast fail on ${c.sel}: ${c.ratio}`)
    }
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`)
    console.log(`[PASS] draft persistence, no nested card, tabular-nums, dashboard AA=${JSON.stringify(dashContrasts)}`)
  } finally {
    if (browser) await browser.close()
    await stopPreview(preview)
  }
}

run().catch((err) => {
  console.error('[FAIL] visual-craft:', err)
  process.exit(1)
})
