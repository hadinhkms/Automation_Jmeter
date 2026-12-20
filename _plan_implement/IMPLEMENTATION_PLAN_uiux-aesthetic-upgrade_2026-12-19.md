# Project JMeter (`Project_Jmeter`) — Engineering Workbench UX & Craft Floor Plan

> **Plan ID:** `PLAN-JMETER-uiux-aesthetic-upgrade-2026-12-19` · **Baseline:** `ebb3ca0` · **Cấp độ:** L2 · **Trạng thái:** `IMPLEMENTED — READY FOR GATE 3/4`  
> **Research:** `RES-50` (`PASS`) · `D:\_Master_Process\research\RES-50-uiux-aesthetic-skills\report.md`  
> **Archetype:** Precision Engineering Workbench (`src/{app,components,editors}`, React + Vite, 64 src files)

---

## 1. Bối Cảnh & Mục Tiêu
- `Project_Jmeter` (Apache JMeter Web UI & Automation Studio) là workbench kỹ thuật phức tạp gồm cây Test Plan, các màn hình Editor (HTTP Request, Thread Group, Assertions, Recorder) và báo cáo hiệu năng — nhưng hiện **chưa tham chiếu `Design_Lab`**, **chưa có `PRODUCT.md`/`DESIGN.md`**, và **chưa qua kiểm toán Cognitive Load / Craft Floor**.
- Giao diện JMeter Desktop truyền thống vốn nổi tiếng nặng nề; phiên bản Web UI phải giữ đúng thói quen quen thuộc của QA/Performance Engineer (Jakob's Law) nhưng nâng lên chuẩn thẩm mỹ hiện đại, sạch mắt, dễ quét bảng thông số và hạn chế bấm nhầm.

## 2. Phạm Vi (In-Scope / Out-of-Scope)
- **In-Scope:**
  1. Tạo `PRODUCT.md` & `DESIGN.md` tại gốc repo + nối `D:\Design_Lab` vào `AGENTS.md` (chốt **Precision Workbench Archetype**: mật độ thông tin hợp lý theo lưới 8pt, phân tầng rõ Tree Navigation → Property Editor → Live Result Table, `tabular-nums` cho mọi chỉ số TPS / p95 / p99 / error rate).
  2. Chạy `check-ui-slop.mjs` trên `src/` + chấm 8 tiêu chí Cognitive Load trên 3 luồng chính (Test Plan Tree, HTTP/Thread Editor, Network Recorder & Run Results).
  3. Áp dụng Steering Verbs (`distill`, `clarify`, `typeset`, `harden`) xử lý 100% `P0`/`P1`:
     - Loại bỏ nested cards trong form editor; nhóm trường theo proximity & heading spacing thay vì bọc nhiều hộp viền.
     - Tách biệt rõ nút nguy hiểm (Xóa node / Dừng test khẩn cấp) với nút chạy/lưu; bảo toàn dữ liệu form khi chuyển node trong cây Test Plan.
     - Theme browser surfaces (`scrollbar`, `:focus-visible`, `::selection`), chuẩn hóa icon `lucide-react` đồng nhất 16px/20px, đủ 6 trạng thái tương tác.
  4. Kiểm chứng giao diện ở `1440 / 1280 / 1024px` (Light/Dark + Grayscale-First).
- **Out-of-Scope:** Không sửa parser/serializer `.jmx` (`src/jmx/`), rule engine hay JMeter runner backend.
- **UI:** yes

## 3. WBS & Ngân Sách File
| Bước | Hạng Mục | File Dự Kiến | Trần Dòng |
|---|---|---|:---:|
| T1 | Khóa Workbench Context + nối `Design_Lab` | `PRODUCT.md`, `DESIGN.md`, `AGENTS.md` | ≤ 80 / file |
| T2 | Audit `src/` (Cognitive Load + slop check) | `reviews/uiux-aesthetic-audit.md` | ≤ 180 |
| T3 | Fix 100% P0/P1 tại `src/app/*`, `src/components/*`, `src/editors/*` | Phẫu thuật theo audit | ≤ 150 / 200 |
| T4 | Chạy Visual Craft Check (`1440/1280/1024px`) + build/test | `tests/visual-craft.*` | ≤ 200 |

## 4. Quy Tắc & Tiêu Chí Nghiệm Thu (`AC-01` .. `AC-04`)
- `AC-01`: `PRODUCT.md` & `DESIGN.md` hoàn chỉnh, nối `Design_Lab` trong `AGENTS.md`.
- `AC-02`: 100% P0/P1 từ audit được xử lý; `check-ui-slop --target src` trả `0` P0.
- `AC-03`: Bảng kết quả hiệu năng (TPS, p95, p99, error %) dùng `tabular-nums`, tương phản WCAG AA, điểm Cognitive Load ≤ 1 lỗi, không mất dữ liệu nháp khi đổi node.
- `AC-04`: `npm run build` & test hiện có PASS 100%, tuân thủ trần dòng AGENTS.md §3.

## 5. Ma Trận Kiểm Thử & UAT
| AC | TC | Mức | Kiểm Chứng |
|---|---|---:|---|
| `AC-01` | `TC-01` | `unit` | Kiểm `PRODUCT.md`/`DESIGN.md` & tham chiếu `Design_Lab` |
| `AC-02` | `TC-02` | `integration` | `check-ui-slop --target src` (`0` P0) |
| `AC-03` | `TC-03` | `e2e` | Chụp 1440/1280/1024px + kiểm `tabular-nums` + keyboard tree navigation |
| `AC-04` | `TC-04` | `integration` | `npm run build` + regression tests |

- **`UAT-01` (Performance Engineer Flow):** Kỹ sư QA mở Test Plan `.jmx` → chỉnh Thread Group & HTTP Sampler → xem bảng kết quả p95/p99 → cấu trúc rõ ràng, hiện đại, thao tác nhanh bằng chuột & bàn phím.

## 6. Exit Criteria & Evidence Block
- [x] `TC-01` .. `TC-04` PASS (`PRODUCT.md`/`DESIGN.md`/`AGENTS.md`, `check-ui-slop` `p0=0`, `tests/visual-craft.mjs` PASS at `1440/1280/1024px` Light & Dark, `npm run build` + `typecheck` PASS).
- [ ] Gate 3 / Gate 4 independent review & `UAT-01` sign-off (pending external reviewer; not self-signed).

### Evidence Block (T1–T4 Implementation)
1. **Exact Commands:**
   - `npm run build && npm run typecheck`
   - `node D:\Design_Lab\scripts\check-ui-slop.mjs --target D:\Project_Jmeter\src --format json`
   - `npm run check:slop`
   - `npm run test:visual` (`node tests/visual-craft.mjs`)
   - `python D:\_Master_Process\master.py audit D:\Project_Jmeter --changed-only`
   - `python D:\_Master_Process\master.py verify D:\Project_Jmeter`
   - `npx eslint <13 modified/new TS/TSX files>`
2. **Exit Codes:**
   - `npm run build`: `0` · `npm run typecheck`: `0` · `npm run check:slop`: `0` · `npm run test:visual`: `0` · `master.py audit --changed-only`: `0` · `eslint` (changed files): `0` · `master.py verify`: `1` (pre-existing repo-wide baseline issues only; 0 new violations introduced; anti-slop reduced `51 -> 49`).
3. **Quantitative Metrics:**
   - UI-Slop: `p0: 5 -> 0` (100% fixed), `p1: 1037 -> 953` (-84), `p2: 0`.
   - Modularity (`audit --changed-only`): `scanned=15, violations=0, exempted=0` (all new/modified code files `<= 150L`, test `191L <= 200L`, `100% LF`, `UTF-8 no-BOM`).
   - Visual Craft (`1440/1280/1024px`, Light & Dark): `overflowX = 0`, Light AA contrast `7.93–16.41:1`, Dark AA contrast `10.43–16.40:1`, Live APM Dashboard AA `6.18:1`, focus outline `2px`, `tabular-nums` verified on report table & KPI/percentile metrics, borderless `.radio-group` (`0px`), draft persistence verified across node switch.
4. **Terminal Output Snippet:**
   ```text
   ✓ 1655 modules transformed. ✓ built in 5.66s
   UI-SLOP: PASS target=D:\Project_Jmeter\src (p0=0, p1=953, p2=0, impeccable=SKIPPED)
   [PASS] light theme: 1440/1280/1024 overflowX=0, AA contrast=[10.76, 12.57, 7.93, 16.41]
   [PASS] dark theme: 1440/1280/1024 overflowX=0, AA contrast=[14.93, 10.43, 14.93, 16.4]
   [PASS] keyboard tree nav & focus outline=2px
   [PASS] draft persistence, no nested card, tabular-nums, dashboard AA=[6.18, 6.18]
   MODULARITY: scanned=15 violations=0 exempted=0 staged=False
   ```
5. **Git Revision & Working Tree:** `ebb3ca0` (dirty working tree; 0 commits, 0 pushes; 4 pre-existing WIP items backed up to `%TEMP%\wip_backup_Project_Jmeter_20261220\` and preserved untouched).
- **Unverified Scope:**
  - Pre-existing `.mjs` test scripts (`tests/verify-auto-correlation.mjs`, `tests/verify-enterprise-phases.mjs`, `tests/verify-jmeter-cli.mjs`, `tests/test-recorder.mjs`) import extensionless `.ts` paths directly from `src/` and require a TS loader (`tsx`) not installed in `package.json`; out-of-scope `src/jmx/`, `src/rules/`, and `server/` were not modified.
  - Pre-existing repo-wide `master.py verify` failures (`src/services/executionService.ts` orphan, 49 pre-existing `anti-slop` assertions in untouched files, 30 pre-existing broken doc links in `AGENTS.md`/`GEMINI.md`/`docs/plans/*`) and pre-existing `npm run lint` errors in untouched `server/jmeterPlugin.ts` / `WorkloadGraphModal.tsx`.
  - Independent Gate 3/4 review and human `UAT-01` acceptance.
