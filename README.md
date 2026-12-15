<div align="center">
  <img src="assets/apple-touch-icon.png" alt="Sheet Omega Logo" width="96" height="96" />
  <h1>Sheet Omega</h1>
  <p><strong>Cross-platform spreadsheet, calculation engine, visualization, and data workspace for Web, Windows, macOS, and Android.</strong></p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/tag/v0.0.1">
      <img src="https://img.shields.io/badge/Release-v0.0.1-0f766e?style=for-the-badge" alt="Release v0.0.1" />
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

## Downloads (`v0.0.1`)

Click any package below to download directly, or browse all assets on the [Releases page](https://github.com/A2004-a/sheet-omega/releases/tag/v0.0.1):

| Platform | Direct Download | Size | Notes |
| --- | --- | --- | --- |
| **Windows (Installer)** | **[Download `Sheet-Omega-Setup-v0.0.1.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Setup-v0.0.1.exe)** | 2.6 MB | Per-user NSIS installer (`%LOCALAPPDATA%\Sheet Omega`) with running-instance detection |
| **Windows (Portable)** | **[Download `Sheet-Omega.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.exe)** | 4.5 MB | Standalone Tauri v2 desktop binary (`x86_64`) |
| **macOS (Universal DMG)** | **[Download `Sheet-Omega.dmg`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.dmg)** | 7.4 MB | Universal Apple Silicon (`aarch64`) + Intel (`x86_64`) `.app` disk image *(first launch: Control-click → Open if unsigned)* |
| **macOS (Portable ZIP)** | **[Download `Sheet-Omega-Mac-v0.0.1.zip`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Mac-v0.0.1.zip)** | 2.3 MB | Offline Mac launcher (`Open-Sheet-Omega-Mac.command`) + local `.dmg` builder |
| **Android** | **[Download `Sheet-Omega.apk`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.apk)** | 1.8 MB | Signed v2/v3 APK (`minSdk 24`, `targetSdk 34`) with WebView file export & print bridge |

---

## Core Capabilities

- **Dynamic Array Spill Engine**: Supports array-returning formulas (`SEQUENCE`, `TRANSPOSE`, `UNIQUE`, `SORT`, `SORTBY`, `FILTER`, `TAKE`, `DROP`, `CHOOSECOLS`, `CHOOSEROWS`, `HSTACK`, `VSTACK`, `TOCOL`, `TOROW`, `WRAPROWS`, `WRAPCOLS`, `EXPAND`, `MAP`, `REDUCE`, `SCAN`, `MAKEARRAY`, `BYROW`, `BYCOL`, `GROUPBY`), `#SPILL!` collision detection, spill reference (`#`) tracking, and workbook persistence.
- **Incremental Dependency & Formula Engine**: Dependency graph and reverse-dependency recalculation, cross-sheet references, circular-reference detection, `LET`/`LAMBDA` support, and CSV injection sanitization (`buildSafeCsv`) on export.
- **Virtualized High-Scale Grid**: Sparse virtual row rendering verified across `10,000`, `50,000`, and `100,000` rows, persistent merged cells across virtual scroll (`210+` merged ranges verified), arbitrary freeze panes (`freezePanes(r, c)`), AutoFilter, multi-column sort, Flash Fill, conditional formatting rules, and data validation.
- **19 Chart Types**: Column, Bar, Line, Combo, Stacked, Area, Pie, Doughnut, Scatter, Histogram, Waterfall, Radar, Bubble, Box & Whisker, Funnel, Treemap, Pareto, Candlestick, and Sunburst with live cell binding.
- **Pivot Tables & Slicers**: Multi-value aggregations (`sum`, `distinct`, `median`, `stdev`, etc.), `% of grand/row/column`, report filtering, sorting, and interactive slicers.
- **9 Workspace Views**: Sheet Grid, Table, Record, Form, Kanban, Calendar, Timeline, Chart & 3D, and memoized Dashboard.
- **Number Formatting, Links & Import/Export**: Custom format codes, US / European (`number_eu`) / Indian (`number_in`) grouping, accounting red negatives, fractions, dates, arbitrary text rotation, internal `#Sheet!Cell` and validated external `HYPERLINK` navigation, Print Preview HTML export, JSON snapshot recovery, and `.xlsx`/`.csv`/`.json` import and export via bundled SheetJS (`xlsx.full.min.js`).
- **Audited Feature Catalog**: `1,013` tracked items across `30` categories classified accurately as `ENABLED` (`915`), `PARTIAL` (`49`), or `UNSUPPORTED` (`49`).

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
Requires macOS with Xcode Command Line Tools, Rust (`rustup`), and Node.js:

```bash
bash desktop/build_dmg.sh
```

Or run the **Build macOS DMG** workflow in GitHub Actions (`.github/workflows/build-mac-dmg.yml`), which builds on `macos-15-intel` targeting `universal-apple-darwin` and attaches `Sheet-Omega.dmg` on version tags (`v*`).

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
├── desktop/                          # Tauri v2 desktop wrapper, NSIS installer, macOS DMG script
├── android/                          # Native Android WebView shell & APK build script
└── .github/workflows/                # Universal macOS DMG GitHub Actions pipeline
```
