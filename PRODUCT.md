# PRODUCT.md — Apache JMeter Web UI & Automation Studio

> **Product:** `jmeter-web-ui` (`D:\Project_Jmeter`) · **Stack:** React 18, TypeScript 5, Vite 6, Zustand 5, Apache JMeter 5.6.3 CLI
> **Design Contract:** [DESIGN.md](DESIGN.md) · **UI/UX Craft Reference:** `D:\Design_Lab`

## 1. Product Purpose & Target Users
- **Mission:** Deliver a fast, browser-based Apache JMeter workbench that preserves familiar JMeter Desktop mental models (Jakob's Law) while removing visual clutter, preventing accidental destructive clicks, and accelerating script authoring and live performance triage.
- **Primary Users:** QA Engineers, Performance Engineers, and SDETs building, recording, running, and diagnosing `.jmx` load-test plans.
- **Core Value Proposition:** Edit `.jmx` test plans losslessly, record browser traffic via DevTools/HAR with auto-correlation, run real Apache JMeter CLI executions with live JTL telemetry, and evaluate SLA quality gates from one desktop-grade web workspace.

## 2. Primary User Journeys (Top 3 Flows)
1. **Test Plan Tree Navigation & Authoring:** Open or create a `.jmx` plan, navigate the component hierarchy by mouse or keyboard (`ArrowUp/Down/Left/Right`, `F2`, `Delete`), drag-and-drop nodes, and switch between elements without losing unsaved form edits.
2. **Sampler & Thread Configuration:** Configure Thread Groups (concurrency, ramp-up, scheduler) and HTTP/Protocol Samplers (URL, headers, JSON body, parameters, file uploads) with immediate inline validation and clear section hierarchy.
3. **Network Recording & Live Run Results:** Capture browser requests or import `.har`/cURL, execute JMeter runs, inspect `View Results Tree`, `Summary Report`, `Aggregate Report`, and `Live APM Dashboard` metrics (TPS, Avg, p50/p90/p95/p99, Error %), and open HTML Dashboard reports.

## 3. Product Boundaries & Safety Invariants
- **JMX Fidelity:** Every `.jmx` import/export round-trip (`src/jmx/`) must preserve unsupported components and raw XML properties without silent data loss.
- **Non-Destructive Editing:** Switching nodes in the Test Plan Tree must immediately persist draft property edits to store and local storage; destructive actions (Delete node, Stop/Shutdown/Force Stop, Clear All results) must remain visually separated from primary Save/Run actions.
- **Execution Truthfulness:** Real JMeter CLI runs and Mock simulations must always display an unmistakable execution-mode badge and live run status.

## 4. Quality & Craft Targets
- **Accessibility Floor:** WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI/focus indicators), full keyboard operability for Test Plan Tree and toolbars, and `prefers-reduced-motion` support.
- **Responsive Desktop Viewport Floor:** Zero horizontal page overflow (`overflowX === 0`) at `1440px`, `1280px`, and `1024px` desktop widths.
- **Verification Gates:** `npm run build`, `npm run typecheck`, `npm run check:slop` (`p0 === 0`), `tests/visual-craft.mjs`, and Master Process `verify`/`audit`.
