<div align="center">
  <img src="assets/apple-touch-icon.png" alt="Sheet Omega Logo" width="96" height="96" />
  <h1>Sheet Omega</h1>
  <p><strong>Cross-platform spreadsheet, calculation engine, visualization, and data workspace for Web, Windows, macOS, and Android.</strong></p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/tag/v0.8.0">
      <img src="https://img.shields.io/badge/Release-v0.8.0-0f766e?style=for-the-badge" alt="Release v0.8.0" />
    </a>
    <img src="https://img.shields.io/badge/Desktop-Windows%20%7C%20macOS%20(Universal)-1e3a8a?style=for-the-badge" alt="Windows and macOS Universal" />
    <img src="https://img.shields.io/badge/Mobile-Android%20APK%20(API%2024%2B)-047857?style=for-the-badge" alt="Android APK" />
    <img src="https://img.shields.io/badge/Zero%20Runtime%20Dependencies-HTML%20%2F%20CSS%20%2F%20JS-334155?style=for-the-badge" alt="Vanilla Web Stack" />
  </p>
</div>

---

## Screenshots

### Spreadsheet Grid, Dynamic Arrays & Live Charting
![Sheet Omega Workspace](docs/images/sheet-omega-workspace.png)

### Executive Dashboard View
![Sheet Omega Dashboard](docs/images/sheet-omega-dashboard.png)

---

## Downloads

The Mac app is version **0.8.0**. The Windows and Android files are still the older **v0.0.1**, without the features listed below. All files are on the [Releases page](https://github.com/A2004-a/sheet-omega/releases).

| Platform | Direct Download | Size | Notes |
| --- | --- | --- | --- |
| **Windows (Installer)**, v0.0.1 | **[Download `Sheet-Omega-Setup-v0.0.1.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Setup-v0.0.1.exe)** | 2.6 MB | Per-user NSIS installer (`%LOCALAPPDATA%\Sheet Omega`) with running-instance detection |
| **Windows (Portable)**, v0.0.1 | **[Download `Sheet-Omega.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.exe)** | 4.5 MB | Standalone Tauri v2 desktop binary (`x86_64`) |
| **macOS (Universal DMG), v0.8.0** | **[Download `Sheet-Omega.dmg`](https://github.com/A2004-a/sheet-omega/releases/download/v0.8.0/Sheet-Omega.dmg)** | 3.0 MB | For Apple Silicon and Intel, macOS 12 or newer. The app is not notarized by Apple: if macOS blocks the first launch, open System Settings → Privacy & Security and press **Open Anyway** |
| **macOS (Portable ZIP)**, v0.0.1 | **[Download `Sheet-Omega-Mac-v0.0.1.zip`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Mac-v0.0.1.zip)** | 2.3 MB | Offline Mac launcher (`Open-Sheet-Omega-Mac.command`) + local `.dmg` builder |
| **Android**, v0.0.1 | **[Download `Sheet-Omega.apk`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.apk)** | 1.8 MB | Signed v2/v3 APK (`minSdk 24`, `targetSdk 34`) with WebView file export & print bridge |

---

## New in 0.8.0

- **Ready tasks**: 38 small jobs that read your own column headings, such as removing repeated rows, a summary by group, a cross table, comparing two sheets or marking late dates. One Undo takes a task back. They replace 260 old "tasks" that wrote made-up values into fixed cells.
- **All commands**: one searchable list of the buttons and formula functions that really exist. It replaces the old "1000+ features" list, where many entries did nothing or something else.
- **Side panel**: sheets, columns, charts and history in four tabs.
- **Checkpoints** are kept on this computer after a restart (the last 15).
- **App view**: show a workbook without the editing tools, as look only, or look and add records. Nothing is published.
- **Query Studio**: a new window, saved queries, and questions such as "average pay of Ops" now filter correctly.
- **Fixed**: Sum could write over a filled cell; "highlight them" after an answer; repeating events in calendar files; "Item 2" now sorts before "Item 10".

## New in 0.7.0

**AI control.** Claude Code, Codex and OpenCode can work in the open workbook through MCP: 33 tools for the visible cursor (click, drag, scroll, type), cells, formulas, views, files, repeated steps and saved automations. It is off until you turn it on. The helper only listens on this computer and needs a token.

1. Press **AI control** next to the view tabs and turn it on. Choose Full control, Ask me first or Look only.
2. Copy the line for your app from that panel, or run the installer (needs Node 18 or newer):

```bash
node desktop/mcp/sheet-omega-mcp.mjs install claude
```

Use `codex` or `opencode` in place of `claude`. Inside the Mac app the helper is at `Sheet Omega.app/Contents/Resources/mcp/`. Pause and Stop stay on screen while an AI app works.

- **What-If Studio**: reach a goal by changing any number, what matters most, scenarios side by side, range of outcomes, table of results.
- **Build**: 25 ready-made workbooks of linked sheets (loan, invoice, payroll, cash book, forecast and more) with a preview, any number of rows, currency and colour.
- **Lineage**: where a number comes from, in words, step by step, with marks on the sheet.
- **Health check**: 16 kinds of problem, each with an explanation, a repair you can undo, or Ignore.

## New in 0.6.0

A second pass over the eight views.

- **Table**: saved views, choose and hide columns, row height, set one value in many records, add a typed or formula column, rename, and facts about each column.
- **Record**: sort the list, hide fields, print one record. **Form**: keeps an unfinished answer, starting answers, "only show when", question order, full screen.
- **Kanban**: filter by person, select several cards and move them together, drag a card to an exact place.
- **Calendar**: a year page, `.ics` import, drag an event's edge to change its end, colour by any choice column.
- **Timeline**: critical path, "Fix overlaps", link tasks by dragging, save as a picture.
- **Chart & 3D**: target line, a gauge with a goal, click a bar to see its records, highest and lowest in words. Date-grouped charts on a sheet now follow the data.
- **Dashboard**: date ranges compared with the time before, goals, notes, full screen, a written summary (Reports) and a line for every column (Summary).

## New in 0.5.0

All eight views next to the sheet were rebuilt or reworked. They edit the same cells as the sheet, so undo, formulas and checks still apply.

- **Table**: coloured choices, tick boxes, keyboard movement, a second sort with Shift, number and date range filters, endless rows.
- **Record** and **Form**: the right input for each column, dropdown choices, required fields and checks before saving.
- **Kanban**: drag cards, rows by a second column, search, sort, choose the card fields.
- **Calendar**: events over several days, month, week and list, and a tray for records with no date.
- **Timeline**: zoom from day to quarter, groups, colours, and arrows from a "Depends on" column.
- **Chart & 3D**: 24 flat and 7 3D charts, group, split, total or average, saved charts, and "Put on sheet".
- **Dashboard**: key figures and charts picked from your columns. Click a bar to filter, or add, move and change cards.
- **Total rows are safe**: new records go above the Total row and its formulas grow with them.

## New in 0.4.0

- **583 real templates.** 403 of the 323 AI templates and 260 tables combined were filler. Each now has its own columns, dropdowns, formulas and totals, empty and ready to fill, with sample data, or headings only.
- **Build your own table**: choose columns, types, dropdowns, formulas, totals and colours with a live preview, then save it as your own template.
- **Endless scrolling**: the sheet grows as you scroll, up to 1,048,576 rows and 16,384 columns.
- **Better grid**: long text runs over empty cells, `####` for numbers that don't fit, several separate selections, drag to move, suggestions while typing, Alt+Enter for a new line.
- **Filters** belong to their sheet, are saved, have an "Only" button, and can be kept as named filter views.
- **Linked dropdowns** and **Protect formulas only**, both in the Data menu.
- **Excel files keep more**: dropdowns, input rules, live colour rules, frozen panes and newer functions such as `XLOOKUP`.

## New in 0.3.0

- **COSMOS answers were rechecked** with 520 phrases and commands typed into the real chat box, and the wrong ones fixed: "how many boys and girls", "class 10", "top 2 in each city", "is Ram the topper", and follow-ups such as "his fees" or "only girls".
- **Reports and dashboards use your table only.** They used to fill in sample business figures.
- **More it can do**: pivot tables, forecasts, outliers, percentiles, grade rules, running totals, bands, calculated columns, drop-downs, splitting dates, SQL, unit conversion, histogram and scatter charts.
- **The panel's controls work**: modes, settings, history search, New Chat, the change log, and attaching Excel, CSV or JSON files.
- COSMOS follows written rules. It is not an AI model and works offline.

## New in 0.2.0

- **Fast formulas on large tables**: 1,000 lookups on 20,000 rows take about 0.1 s instead of 4 to 10 s, and `SUM` over a million rows about 0.25 s.
- **34 more functions** (544 in all): matrix factors, `EIGENVALUES`, `SVD`, `FFT`, `POLYFIT`, `SOLVE`, `QUERY`, `FUZZYMATCH`, `RUNNINGTOTAL` and others.
- **SQL on sheets** in Query Studio, with joins and grouping, plus plain-language questions.
- **Solver, Advanced Filter, Analysis Tools and Fuzzy Join** in the Data tab.
- **What-If, Health, Workflow and Cell History** panels now do real work; many of their buttons had no code behind them.

## New in 0.1.0

- **Search Hub** (`Cmd/Ctrl+K`): commands, functions, every cell, a calculator, 22 open data, paper and reference sources, and 21 web engines.
- **Large workbooks**: up to 1,048,576 rows and 4 million cells per import, saved in the background.
- **Modern charts**: 5 new types, instant tooltips, dark mode, SVG export, up to 20,000 points.
- **Native Mac app**: menus, Open and Save, file associations, printing. Build it with `bash desktop/build_dmg.sh`.

The audit, measurements and roadmap are in [docs/AUDIT-AND-COMPARISON.md](docs/AUDIT-AND-COMPARISON.md).

---

## Core Capabilities

- **Dynamic Array Spill Engine**: Supports array-returning formulas (`SEQUENCE`, `TRANSPOSE`, `UNIQUE`, `SORT`, `SORTBY`, `FILTER`, `TAKE`, `DROP`, `CHOOSECOLS`, `CHOOSEROWS`, `HSTACK`, `VSTACK`, `TOCOL`, `TOROW`, `WRAPROWS`, `WRAPCOLS`, `EXPAND`, `MAP`, `REDUCE`, `SCAN`, `MAKEARRAY`, `BYROW`, `BYCOL`, `GROUPBY`), `#SPILL!` collision detection, spill reference (`#`) tracking, and workbook persistence.
- **Incremental Dependency & Formula Engine**: Dependency graph and reverse-dependency recalculation, cross-sheet references, circular-reference detection, `LET`/`LAMBDA` support, and CSV injection sanitization (`buildSafeCsv`) on export.
- **Virtualized High-Scale Grid**: Sparse virtual row rendering verified across `10,000`, `50,000`, and `100,000` rows, persistent merged cells across virtual scroll (`210+` merged ranges verified), arbitrary freeze panes (`freezePanes(r, c)`), AutoFilter, multi-column sort, Flash Fill, conditional formatting rules, and data validation.
- **24 Chart Types**: Heatmap, Lollipop, Slope, Gauge, Small multiples, Column, Bar, Line, Combo, Stacked, Area, Pie, Doughnut, Scatter, Histogram, Waterfall, Radar, Bubble, Box & Whisker, Funnel, Treemap, Pareto, Candlestick, and Sunburst with live cell binding.
- **Pivot Tables & Slicers**: Multi-value aggregations (`sum`, `distinct`, `median`, `stdev`, etc.), `% of grand/row/column`, report filtering, sorting, and interactive slicers.
- **9 Workspace Views**: Sheet Grid, Table, Record, Form, Kanban, Calendar, Timeline, Chart & 3D, and memoized Dashboard.
- **Number Formatting, Links & Import/Export**: Custom format codes, US / European (`number_eu`) / Indian (`number_in`) grouping, accounting red negatives, fractions, dates, arbitrary text rotation, internal `#Sheet!Cell` and validated external `HYPERLINK` navigation, Print Preview HTML export, JSON snapshot recovery, and `.xlsx`/`.csv`/`.json` import and export via bundled SheetJS (`xlsx.full.min.js`).
- **Audited Feature Catalog**: `1,013` tracked items across `30` categories classified accurately as `ENABLED` (`940`), `PARTIAL` (`49`), or `UNSUPPORTED` (`24`).

---

## Running & Building from Source

### 1. Web Browser (No Build Required)
Serve the repository root with any static HTTP server and open `index.html`:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/index.html`.

### 2. Windows Desktop (`Sheet-Omega.exe` & `Sheet-Omega-Setup.exe`)
Requires Python (with Pillow), Rust/MSVC (`cargo`), and NSIS:

```bash
python desktop/build_exe.py
```

### 3. macOS Universal `.dmg` (`Sheet-Omega.dmg`)
Requires only macOS with the Xcode Command Line Tools:

```bash
bash desktop/build_dmg.sh
```

Or run the **Build macOS DMG** workflow in GitHub Actions (`.github/workflows/build-mac-dmg.yml`), which builds the native Swift app for Apple Silicon and Intel and attaches `Sheet-Omega.dmg` on version tags (`v*`).

### 4. Android (`Sheet-Omega.apk`)
Requires Python (with Pillow), Android SDK Build Tools (`36.0.0` + Platform `android-34`), and JDK 11+:

```bash
python android/build_apk.py
```

---

## Automated Testing & Benchmark Results

Verified in Chromium via Playwright (`0` page, console, and HTTP errors):

- **Formula Engine Tests**: `976 / 976` passing (`js/tests/formula-tests.js`)
- **Interactive & Integration Suite**: `288 / 288` passing (`js/tests/interactive-tests.js`)
- **17-Domain QA Suite**: `33 / 33` passing (`js/tests/qa-suite.js`)
- **8-Sheet Regression Benchmark**: `8` sheets, `3,424` cells, `706` formulas, `18` charts, `9` tables, `51` conditional formatting rules, `384` validation cells, `175` merged ranges, `1` pivot table, `0` formula errors (`289,857` B XLSX export)
- **Feature Catalog Audit**: `931` verified checks, `0` audit failures (`AmiyoExcelFeaturesCatalog.verify()`)

---

## Project Structure

```text
.
├── index.html                        # Application entry point & UI shell
├── assets/                           # Brand icon & SVG logo
├── css/                              # Main, polish, and dashboard stylesheets
├── docs/images/                      # README screenshots
├── js/
│   ├── core/                         # Bootloader, loaders, pako inflate
│   ├── engine/                       # Formula engine, dynamic array spill, dependency graph, templates
│   ├── app/                          # Core grid, virtualization, charts, pivots, views, dashboard
│   ├── features/                     # Ribbon modals, page layout, power tools, links, status bar
│   ├── cosmos/                       # COSMOS assistant & natural-language command packs
│   ├── data/                         # Verified feature, table, template, and workflow catalogs
│   ├── tests/                        # Formula, interactive, and 17-domain QA suites
│   └── vendor/                       # Bundled SheetJS (xlsx.full.min.js)
├── desktop/                          # Native Mac app (Swift), Tauri v2 Windows wrapper, NSIS installer
├── android/                          # Native Android WebView shell & APK build script
└── .github/workflows/                # Universal macOS DMG GitHub Actions pipeline
```
