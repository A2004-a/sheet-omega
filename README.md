<div align="center">
  <img src="assets/apple-touch-icon.png" alt="Sheet Omega logo" width="96" height="96" />
  <h1>Sheet Omega</h1>
  <p><strong>A spreadsheet that is also a database, a planner and a dashboard.</strong><br>
  Your workbook stays on your computer. No account needed.</p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/latest"><img src="https://img.shields.io/badge/Release-v0.8.0-0f766e?style=for-the-badge" alt="Release v0.8.0" /></a>
    <img src="https://img.shields.io/badge/macOS-Apple%20Silicon%20%2B%20Intel-1e3a8a?style=for-the-badge" alt="macOS, Apple Silicon and Intel" />
    <img src="https://img.shields.io/badge/Runs-Offline-047857?style=for-the-badge" alt="Runs offline" />
  </p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/download/v0.8.0/Sheet-Omega.dmg"><b>Download for Mac</b></a> ·
    <a href="#downloads">Windows and Android</a> ·
    <a href="#run-or-build-it-yourself">Run in a browser</a> ·
    <a href="docs/CHANGELOG.md">What’s new</a>
  </p>
</div>

![Sheet Omega with an orders table, SUMIF totals and a chart](docs/images/sheet.png)

## One sheet, nine views

Type your data once. Every view shows and edits the same cells, so formulas, checks and undo work everywhere.

![Dashboard made from the orders table](docs/images/dashboard.png)

<table>
<tr>
<td width="50%"><img src="docs/images/table.png" alt="Table"><br><b>Table</b>: coloured choices, filters, sorting, saved views and totals</td>
<td width="50%"><img src="docs/images/kanban.png" alt="Kanban"><br><b>Kanban</b>: drag cards between lists, with people, priorities and due dates</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/calendar.png" alt="Calendar"><br><b>Calendar</b>: month, week, year and list, with events over several days</td>
<td width="50%"><img src="docs/images/timeline.png" alt="Timeline"><br><b>Timeline</b>: links between tasks, overlaps, the critical path and late work</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/charts.png" alt="Chart &amp; 3D"><br><b>Chart &amp; 3D</b>: 24 flat and 7 3D chart types; group and split by any column</td>
<td width="50%"><img src="docs/images/dashboard-dark.png" alt="Dashboard in dark mode"><br><b>Dashboard in dark mode</b>: click a bar to filter, or add and move cards</td>
</tr>
</table>

There are also **Record** and **Form** views for reading and adding one entry at a time.

## Tools for your data

<table>
<tr>
<td width="50%"><img src="docs/images/cosmos.png" alt="COSMOS assistant"><br><b>COSMOS assistant</b>: ask about your columns, such as “top 3 by Amount and highlight them”</td>
<td width="50%"><img src="docs/images/query-studio.png" alt="Query Studio"><br><b>Query Studio</b>: ask in plain words or write SQL, with joins across sheets</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/tasks.png" alt="Ready tasks"><br><b>Ready tasks</b>: 38 jobs that work on your own columns, each undone in one step</td>
<td width="50%"><img src="docs/images/what-if.png" alt="What-If Studio"><br><b>What-If Studio</b>: reach a goal, see what matters most, compare scenarios</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/templates.png" alt="Templates"><br><b>Templates</b>: 583 designs with formulas, dropdowns and totals, or build your own</td>
<td width="50%"><img src="docs/images/search.png" alt="Search"><br><b>Search</b>: every cell, command and function, plus open web sources</td>
</tr>
</table>

## What it can do

- **Formulas**: 544 functions, including `XLOOKUP`, `LET`, `LAMBDA`, `FILTER`, `GROUPBY`, and matrix, statistics and finance functions. Results that fill several cells are supported.
- **Large sheets**: up to 1,048,576 rows and 16,384 columns. The sheet grows as you scroll.
- **Files**: opens and saves Excel (`.xlsx`), CSV and JSON. Dropdowns, rules, frozen panes and colours are kept in Excel files.
- **Analysis**: pivot tables, slicers, Solver, goal seek, forecasts, conditional formatting and data validation.
- **Safety**: health check with repairs you can undo, sheet protection, and checkpoints that stay after a restart.
- **25 linked workbooks**: loan planner, invoice, payroll, cash book, forecast and more.

## Let an AI app work in your sheet

Claude Code, Codex and OpenCode can work in the open workbook through MCP. There are 45 tools for cells, formulas, data cleaning, charts, dashboards, pictures and shapes, pivots, filters, rules, SQL, views, files and a cursor you can watch.

It is **off until you turn it on**. The helper listens only on your computer and needs a token. You choose Full control, Ask me first or Look only, and Pause and Stop stay on screen.

1. Press **AI control** next to the view tabs and turn it on.
2. Copy the line for your app from that panel, or run this from the project folder (needs Node 18 or newer):

```bash
node desktop/mcp/sheet-omega-mcp.mjs install claude
```

Use `codex`, `opencode` or `all` in place of `claude`. To check every app's setup and the connection, run the same line with `doctor` instead of `install claude`. In the Mac app, the helper is at `Sheet Omega.app/Contents/Resources/mcp/`.

COSMOS, the built-in assistant, is different: it follows written rules, is not an AI model, and works offline.

## Downloads

The Mac app is version **0.8.0**. The Windows and Android files are still the older **v0.0.1**, without most of what you see on this page. To use 0.8.0 on those systems, run it in a browser. All files are on the [Releases page](https://github.com/A2004-a/sheet-omega/releases).

| Platform | Direct Download | Size | Notes |
| --- | --- | --- | --- |
| **Windows (Installer)**, v0.0.1 | **[Download `Sheet-Omega-Setup-v0.0.1.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Setup-v0.0.1.exe)** | 2.6 MB | Per-user NSIS installer (`%LOCALAPPDATA%\Sheet Omega`) with running-instance detection |
| **Windows (Portable)**, v0.0.1 | **[Download `Sheet-Omega.exe`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.exe)** | 4.5 MB | Standalone Tauri v2 desktop binary (`x86_64`) |
| **macOS (Universal DMG), v0.8.0** | **[Download `Sheet-Omega.dmg`](https://github.com/A2004-a/sheet-omega/releases/download/v0.8.0/Sheet-Omega.dmg)** | 3.0 MB | For Apple Silicon and Intel, macOS 12 or newer. The app is not notarized by Apple: if macOS blocks the first launch, open System Settings → Privacy & Security and press **Open Anyway** |
| **macOS (Portable ZIP)**, v0.0.1 | **[Download `Sheet-Omega-Mac-v0.0.1.zip`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega-Mac-v0.0.1.zip)** | 2.3 MB | Offline Mac launcher (`Open-Sheet-Omega-Mac.command`) + local `.dmg` builder |
| **Android**, v0.0.1 | **[Download `Sheet-Omega.apk`](https://github.com/A2004-a/sheet-omega/releases/download/v0.0.1/Sheet-Omega.apk)** | 1.8 MB | Signed v2/v3 APK (`minSdk 24`, `targetSdk 34`) with WebView file export & print bridge |

## Run or build it yourself

### In a browser, no build needed
Serve this folder with any static web server:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/index.html`.

### Windows (`Sheet-Omega.exe` & `Sheet-Omega-Setup.exe`)
Requires Python (with Pillow), Rust/MSVC (`cargo`), and NSIS:

```bash
python desktop/build_exe.py
```

### macOS (`Sheet-Omega.dmg`)
Requires only macOS with the Xcode Command Line Tools:

```bash
bash desktop/build_dmg.sh
```

Or run the **Build macOS DMG** workflow in GitHub Actions (`.github/workflows/build-mac-dmg.yml`), which builds the native Swift app for Apple Silicon and Intel and attaches `Sheet-Omega.dmg` on version tags (`v*`).

### Android (`Sheet-Omega.apk`)
Requires Python (with Pillow), Android SDK Build Tools (`36.0.0` + Platform `android-34`), and JDK 11+:

```bash
python android/build_apk.py
```

## Tests

Results for 0.8.0, run in WebKit on macOS:

| Suite | Passed |
| --- | --- |
| Formula engine (`js/tests/formula-tests.js`) | 976 of 976 |
| Interactive (`js/tests/interactive-tests.js`) | 288 of 288 |
| Quality checks (`js/tests/qa-suite.js`) | 33 of 33 |

## Not there yet

Working together live, spell check, translation, split panes, password-protected files and add-ins. The full comparison with other spreadsheet apps, with measurements, is in [docs/AUDIT-AND-COMPARISON.md](docs/AUDIT-AND-COMPARISON.md).

## Project layout

```text
index.html     The app page
css/           Styles
js/engine/     Formulas, dependencies, fast ranges
js/app/        Grid, charts, pivots, views, storage
js/features/   Views, tools, tasks, queries, AI control
js/cosmos/     COSMOS assistant
js/data/       Tables and templates
js/tests/      Test suites
desktop/       Mac app (Swift), MCP helper, Windows app (Tauri)
android/       Android app
docs/          Changelog, audit, pictures
```

The pictures use made-up example data.
