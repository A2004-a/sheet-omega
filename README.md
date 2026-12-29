<div align="center">
  <img src="assets/apple-touch-icon.png" alt="Sheet Omega logo" width="96" height="96" />
  <h1>Sheet Omega</h1>
  <p><strong>A spreadsheet that is also a database, a planner and a dashboard.</strong><br>
  Your workbook stays on your computer. No account needed.</p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/latest"><img src="https://img.shields.io/badge/Release-v1.0.0-0f766e?style=for-the-badge" alt="Release v1.0.0" /></a>
    <img src="https://img.shields.io/badge/Mac%20%C2%B7%20Windows%20%C2%B7%20Linux%20%C2%B7%20Android-1e3a8a?style=for-the-badge" alt="Mac, Windows, Linux and Android" />
    <img src="https://img.shields.io/badge/Runs-Offline-047857?style=for-the-badge" alt="Runs offline" />
  </p>

  <p>
    <a href="https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.dmg"><b>Mac</b></a> ·
    <a href="https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega-Setup.exe"><b>Windows</b></a> ·
    <a href="https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.apk"><b>Android</b></a> ·
    <a href="#downloads"><b>Linux and more</b></a> ·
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

Every file is version **1.0.0**, with the same features. All files and their checksums are on the [Releases page](https://github.com/A2004-a/sheet-omega/releases/latest).

| System | File | Notes |
| --- | --- | --- |
| **Mac** | [`Sheet-Omega.dmg`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.dmg) | Apple Silicon and Intel, macOS 12 or newer |
| **Windows, installer** | [`Sheet-Omega-Setup.exe`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega-Setup.exe) | 64-bit Windows 10 or 11, installs for you only, no administrator needed |
| **Windows, no installation** | [`Sheet-Omega.exe`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.exe) | The same app as one file |
| **Android** | [`Sheet-Omega.apk`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.apk) | Android 7 or newer |
| **Linux, Debian and Ubuntu** | [`Sheet-Omega.deb`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.deb) | 64-bit, Ubuntu 22.04 or newer |
| **Linux, Fedora and openSUSE** | [`Sheet-Omega.rpm`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.rpm) | 64-bit |
| **Linux, any** | [`Sheet-Omega.AppImage`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega.AppImage) | 64-bit; make it executable, then open it |
| **Any browser** | [`Sheet-Omega-Web.zip`](https://github.com/A2004-a/sheet-omega/releases/latest/download/Sheet-Omega-Web.zip) | The app as web files, see below |

**First start.** The apps do not carry a paid certificate, so your system may warn you:
- **Mac:** open System Settings → Privacy & Security and press **Open Anyway**.
- **Windows:** press **More info**, then **Run anyway**. Windows 10 may also ask for the free [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/); Windows 11 has it.
- **Android:** allow your browser or file manager to install apps. The old 0.0.1 app has another signing key, so 1.0.0 cannot update it: save your workbooks as Excel files, remove the old app, then install this one.

## Run or build it yourself

### In a browser, no build needed
Serve this folder with any static web server:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/index.html`.

### Mac
Needs only the Xcode Command Line Tools:

```bash
bash desktop/build_dmg.sh
```

### Windows and Linux
Needs Python 3, Node and Rust, and on Windows also the MSVC build tools and NSIS:

```bash
python3 desktop/build_app.py
```

### Android
Needs JDK 17 or newer and an Android SDK (`ANDROID_HOME`) with build-tools and `platforms;android-34`:

```bash
python3 android/build_apk.py
```

[`release.yml`](.github/workflows/release.yml) builds all of them on GitHub, starts each app and runs the checks in [`desktop/test`](desktop/test) inside it.

## Tests

Results for 1.0.0. The formula and quality checks also passed inside the finished Mac, Windows, Linux and Android apps.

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
desktop/       Mac app (Swift), MCP helper, Windows and Linux app (Tauri)
android/       Android app
docs/          Changelog, audit, pictures
```

The pictures use made-up example data.

## License

[MIT](LICENSE). The bundled SheetJS library keeps its own licence (Apache 2.0).
