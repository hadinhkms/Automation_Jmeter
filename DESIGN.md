# DESIGN.md — Precision Engineering Workbench Contract

> **Archetype:** Precision Engineering Workbench (Design Lab Archetype #5: SaaS & Technical Console)
> **Hub Reference:** `D:\Design_Lab` (`aesthetic-craft-floor.md`, `art-direction-archetypes.md`, `aesthetic-steering-verbs.md`, `scripts/check-ui-slop.mjs`)

## 1. Visual Thesis & Spatial Hierarchy
- **Primary Visual Order:** `Test Plan Tree (Left Rail)` -> `Property Editor (Primary Canvas)` -> `Live Result Table / APM Telemetry (Actionable Output)`.
- **Grid & Rhythm:** Strict `8pt` base spacing rhythm (`4px` micro-gaps, `8px` control gaps, `16px` section spacing, `24px` modal padding). Compact desktop chrome (`28px–32px` controls) preserves >= 70% viewport area for active editing and result tables.
- **Single Elevation Model:** Hairline `1px solid var(--border)` separates workbench panes and sections; shadows are reserved strictly for floating overlays (context menus, modals). Never stack heavy borders and drop shadows on the same surface.
- **Grayscale-First Legibility:** Hierarchy between panel titles, section headings, primary Run/Save actions, and destructive Stop/Clear controls must remain unambiguous in grayscale before semantic accent colors are applied.

## 2. Typography & Numeric Telemetry
- **UI Type Scale:** Body and form controls `12px–14px` (line-height `>= 1.45` for Vietnamese/Latin diacritics); metadata/labels floor `11px–12px`; headings `13px–16px` (line-height `>= 1.2`). Never use negative tracking `< -0.02em`.
- **Mandatory `tabular-nums`:** Apply `font-variant-numeric: tabular-nums` on every numeric performance indicator: TPS/Throughput (`req/s`), latency (`Avg`, `Min`, `Max`, `p50`, `p90`, `p95`, `p99`), `Error %`, sample/error counts, thread counts, durations, and numeric report table cells. Right-align numeric columns.
- **Monospace Code Surfaces:** Use monospace font stacks for URLs, headers, JSON/Groovy editors, JMeter variables (`${var}`), and console logs.

## 3. Tokens, Surfaces & Interactive Craft
- **Canonical Tokens:** All color, surface, border, and semantic tokens live in `src/styles/tokens.css` (Light default + `[data-theme="dark"]` surface parity) so feature styles and components consume `var(--...)` instead of ad-hoc hex values.
- **Browser Surfaces:** Theme `::selection`, `caret-color`, `scrollbar-color` / `::-webkit-scrollbar`, and forced-colors-safe `:focus-visible` (`outline: 2px solid var(--focus); outline-offset: 1px`).
- **Iconography:** Standardize `lucide-react` vector icons to `16px` (toolbar, tree, inline actions, tables) and `20px` (panel/modal headers, empty states). Never use raw emoji as UI navigation or status icons.
- **Destructive Action Separation:** Group destructive controls (`Stop`, `Shutdown`, `Force Stop`, `Clear All`, `Remove`) in dedicated visual clusters with semantic `--danger` styling, separated from primary `Run`/`Save` actions.
- **Motion Safety:** Honor `@media (prefers-reduced-motion: reduce)` globally by disabling non-essential animations and transitions.

## 4. Refuse List (AI-Slop & Anti-Patterns)
1. **No nested cards in form editors:** Replace boxed card-in-card / fieldset-in-fieldset wrappers with spatial grouping, heading spacing, and hairline `--line` dividers.
2. **No unguarded `backdrop-filter`:** Avoid decorative glassmorphism; any modal/overlay backdrop must work with solid opaque fallbacks and `@media (prefers-reduced-transparency: reduce)`.
3. **No suppressed focus outlines:** Never set `outline: none` or `outline: 0` without an accessible `:focus-visible` contract (`>= 2px`, WCAG `>= 3:1`).
4. **No low-contrast dark-on-light or gray-on-color metrics:** Every KPI, badge, and chart label must meet WCAG AA (`>= 4.5:1` text, `>= 3:1` graphical UI) in its active theme.
5. **No decorative gradient text, eyebrow/kicker pills, or emoji chrome.**

## 5. Overrides (`EDGE-02`)
- Desktop workbench toolbars and tree rows are exempt from mobile `44x44px` minimum height and prose `65–75ch` width constraints per Design Lab Archetype Override Matrix, while preserving `>= 4.5:1` text contrast and `>= 3:1` focus visibility.
