# UI/UX Aesthetic & Cognitive Load Audit — Project JMeter

> **Plan ID:** `PLAN-JMETER-uiux-aesthetic-upgrade-2026-12-19` · **Date:** 2026-12-20 · **Baseline:** `ebb3ca0`
> **Rubric:** `D:\Design_Lab` (`aesthetic-craft-floor.md`, `art-direction-archetypes.md`, `aesthetic-steering-verbs.md`)
> **Archetype:** Precision Engineering Workbench (`DESIGN.md`)

---

## 1. Automated UI-Slop Baseline (`check-ui-slop.mjs`)

Command: `node D:\Design_Lab\scripts\check-ui-slop.mjs --target D:\Project_Jmeter\src --format json`

| Severity | Rule ID | Count | Primary Locations | Steering Verb |
|---|---|---:|---|---|
| **P0** | `motion-unreduced` | 1 | `src/app/App.css:1548` (`@keyframes` without `prefers-reduced-motion`) | `harden` |
| **P0** | `glass-abuse-no-fallback` | 4 | `src/app/App.css:2168,2169,3129,3235` (`backdrop-filter` without fallback) | `quieter` |
| **P1** | `hardcoded-hex` | 1037 | `src/app/App.css` (609), `BrowserRecorderModal.tsx` (140), `PluginsManagerModal.tsx` (71), `LiveMetricsDashboard.tsx` (59), `GitManagerModal.tsx` (41), 13 other `.tsx` files (117) | `colorize` |
| **P2** | `eyebrow-pill-slop` / `text-gradient-slop` | 0 | None | — |

**Baseline Totals:** `p0 = 5`, `p1 = 1037`, `p2 = 0` (`ok: false`, exit `1`).

---

## 2. Cognitive Load 8-Criteria Audit (3 Core Flows)

Scoring: `1` = violation present, `0` = compliant (`0–1` Good, `2–3` Medium, `4+` Overloaded).

| # | Cognitive Load Criterion | Test Plan Tree & Toolbar | HTTP / Thread Editor | Network Recorder & Run Results |
|---|---|:---:|:---:|:---:|
| 1 | **Single Focus** | 0 | 0 | 0 |
| 2 | **Chunking (`<= 4`)** | 1 (toolbar runs 20 flat icons in 1 row; destructive buttons sit next to Run) | 0 | 1 (LiveMetricsDashboard mixes dark-palette KPIs on light workbench canvas) |
| 3 | **Spatial Grouping** | 0 | 1 (`.editor-section` + `.radio-group` double-bordered nested fieldset boxes) | 1 (nested boxed containers in percentile/status cards) |
| 4 | **Visual Hierarchy** | 1 (Stop/Shutdown/Clear lack distinct danger separation vs Run/Save) | 0 | 1 (missing `tabular-nums`; light pastel `#93c5fd`/`#fbbf24` text on white fails Grayscale-First & AA) |
| 5 | **One Decision at a Time** | 0 | 0 | 0 |
| 6 | **Choice Cap (`<= 4`)** | 0 (exempt per Workbench Override Matrix, but needs grouping) | 0 | 0 |
| 7 | **Working Memory** | 0 (draft edits persist immediately to Zustand + localStorage) | 0 (field values persist on node switch) | 0 |
| 8 | **Progressive Disclosure** | 0 | 0 (Scheduler & Body/cURL tabs disclosed cleanly) | 0 (Console drawer & APM tab disclosed cleanly) |
| | **Baseline Score** | **2 / 8 (Medium)** | **1 / 8 (Good -> tighten)** | **3 / 8 (Medium -> distill/harden)** |

**Target Post-T3 Score:** `<= 1` across all 3 flows (0–1 Good).

---

## 3. Prioritized Findings Table (`P0–P3`)

| ID | Sev | Location | Measurable Issue | Verb | Target Action |
|---|---|---|---|---|---|
| F-01 | **P0** | `src/app/App.css:1548` | `@keyframes` (`new-sample-flash`, `modalOverlayFadeIn`, `modalWindowPopIn`, `bounce`) lack `@media (prefers-reduced-motion: reduce)` fallback. | `harden` | Add global `prefers-reduced-motion: reduce` rule disabling non-essential animation/transition durations. |
| F-02 | **P0** | `src/app/App.css:2168,2169,3129,3235` | `backdrop-filter: blur(...)` on `.modal-overlay`, `.global-dropzone-modal`, `.vrt-drag-drop-overlay` has no `@supports` / `prefers-reduced-transparency` fallback. | `quieter` | Replace decorative blur with opaque token scrims and guard optional transparency under `@media (prefers-reduced-transparency: reduce)`. |
| F-03 | **P0** | `src/components/tree/TestPlanTree.tsx:124-138` | `role="treeitem"` rows lack `tabIndex` and keyboard handler (`ArrowUp/Down/Left/Right`, `Home/End`, `Enter`), breaking keyboard tree navigation. | `harden` | Implement roving/focusable `tabIndex` and ARIA tree keyboard navigation; apply forced-colors-safe `:focus-visible` (`outline: 2px solid var(--focus)`). |
| F-04 | **P0** | `src/components/results/LiveMetricsDashboard.tsx:212-430` | Hardcoded dark-mode palette (`#93c5fd`, `#34d399`, `#fbbf24`, `#888`, `rgba(0,0,0,0.2)`) renders on the light workbench surface (`contrast < 2.2:1`, WCAG AA fail) and uses emoji `🟢` as status icon. | `colorize` + `clarify` | Refactor to semantic CSS classes backed by `src/styles/tokens.css` achieving `>= 4.5:1` contrast in both Light and Dark themes; replace emoji with vector status dot. |
| F-05 | **P1** | `src/app/App.css:787-850`, `src/editors/CoreEditors.tsx:88-100` | Nested fieldset boxes (`.editor-section` wrapping bordered `.radio-group`) create card-in-card visual clutter in form editors. | `distill` | Flatten `.editor-section` and `.radio-group` to clean hairline dividers + heading/proximity spacing (8pt rhythm) with zero nested card frames. |
| F-06 | **P1** | `src/app/App.css:987-1005,2016-2035`, `LiveMetricsDashboard.tsx`, `StatusBar.tsx` | Performance metrics (TPS, Avg, p50/p90/p95/p99, Error %, sample counts, durations) omit `font-variant-numeric: tabular-nums`, causing column jitter. | `typeset` | Apply `tabular-nums` across `.report-table`, `.status-bar`, `.live-progress-metrics`, `.live-metrics-dashboard`, and `.vrt-*` numeric metrics. |
| F-07 | **P1** | `src/components/toolbar/Toolbar.tsx:128-146`, `src/components/context-menu/ContextMenu.tsx:122` | Destructive controls (`Stop`, `Shutdown`, `Clear`, `Clear All`, `Remove`) share visual styling and tight adjacency with primary `Run`/`Save`. | `clarify` | Separate Run/Save (primary/success cluster) from destructive Stop/Shutdown/Clear/Remove cluster with semantic `--danger` hover/border styling and clear spacing. |
| F-08 | **P1** | `src/app/App.css:1-60` | Browser surfaces (`::selection`, `caret-color`, `scrollbar-color`, `::-webkit-scrollbar`) are unstyled globally; `:focus-visible` misses `[role="treeitem"]` and `[tabindex]`. | `harden` | Theme global browser surfaces and forced-colors-safe `2px` `:focus-visible` outline in `src/styles/workbench-craft.css` via `src/styles/tokens.css`. |
| F-09 | **P1** | `Toolbar.tsx`, `TestPlanTree.tsx`, `StatusBar.tsx`, `ComponentEditorRouter.tsx`, `ListenerEditors.tsx` | Mixed `lucide-react` icon sizes (`12px`, `13px`, `14px`, `15px`, `17px`, `18px`) create uneven stroke density. | `polish` | Normalize `lucide-react` icon sizing to `16px` (toolbar, tree, inline actions, status) and `20px` (panel/editor title headers, modals). |
| F-10 | **P1** | `src/app/App.css:1-23` + touched components | `:root` tokens are defined inside `App.css` instead of a dedicated `tokens.css` file, inflating `hardcoded-hex` counts and blocking Light/Dark parity. | `colorize` | Extract canonical Light + `[data-theme="dark"]` tokens into `src/styles/tokens.css` and eliminate inline hex colors in touched workbench components. |
| F-11 | **P2** | `src/components/common/BrowserRecorderModal.tsx:528` | Modal header title uses hardcoded `#f8fafc` on light `var(--bg-secondary)` surface. | `colorize` | Override modal header contrast cleanly in `src/styles/workbench-craft.css` without destabilizing the 1853L modal monolith. |
| F-12 | **P3** | `src/app/App.css` (`4405L`) & untouched modals | Legacy hardcoded hexes remain in untouched modals (`PluginsManagerModal`, `GitManagerModal`, `BrowserRecorderModal`). | `colorize` | Track as Wave 5 token-migration follow-up; keep L2 diff surgical and focused on P0 + high-impact P1 craft floor items. |

---

## 4. Verification Criteria Mapping
- **AC-01 (`PRODUCT.md`, `DESIGN.md`, `AGENTS.md`):** Done in T1.
- **AC-02 (`p0 === 0`):** Re-run `check-ui-slop.mjs --target src` after T3; verify `summary.p0 === 0` and P1 reduction.
- **AC-03 (`tabular-nums`, AA contrast, Cognitive Load `<= 1`, draft persistence, keyboard tree nav):** Verified via `tests/visual-craft.mjs` at `1440 / 1280 / 1024px` (Light & Dark).
- **AC-04 (Build, tests, LOC hygiene):** Verified via `npm run build`, `npm run typecheck`, `master.py verify`, `master.py audit --changed-only`.
