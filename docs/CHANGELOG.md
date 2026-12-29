# Changelog

What changed in each version of Sheet Omega, newest first.

## 1.0.0

**Downloads**
- The Windows and Android apps are now the same version as the Mac app; they had stayed at 0.0.1. Linux is new.
- Links to web pages open in your usual browser on Windows and Linux, and the Android app can open several files at once.
- On phones, the second scrollbar beside the sheet is gone.

**Grid**
- Cell boxes are clearly visible in every theme and at phone width, as in Excel and Google Sheets. Gridlines and headings are now a setting of each sheet, can be undone, and travel in Excel files both ways. Before, one switch hid them everywhere.
- A selected range has a border around it, all its headings are marked, and its first cell stays the active one, so typing goes there. Enter and Tab move inside the range, Shift+Enter moves up, and arrows step over hidden rows and columns.
- Dates sit on the right, TRUE and FALSE in the middle. A column nobody has sized grows to show its numbers and dates; one sized by hand shows ####. Large text makes its row taller.
- Resizing can be undone, and several selected columns or rows resize together. Widths, heights and hidden marks move with their columns and rows when some are added or removed.
- Long text is shown in full in frozen rows, and frozen rows with large text no longer slide under each other.
- The status bar no longer counts empty cells as zeros. Renaming a sheet also updates dropdown lists, pivot tables and slicers that use it.
- AI control: a dropdown can take its choices from a range, a choice and the list it depends on can be written in one step, sheets can be renamed while the window is in the background, and typing keeps the selected range.

**Page Layout**
- One page builder now draws the preview, the printout, the web page and the PDF, so all four match. The PDF is made inside the app, with selectable text, charts, shapes and any script.
- New: repeat columns as well as rows, any scale from 10 to 400 percent, Save PDF, Use on all sheets, and a header and footer window with ready-made choices, a live sample, watermark, black and white, and draft.
- Ctrl/Cmd+P opens the preview. Page breaks no longer cut through charts and pictures. Excel files keep the page setup both ways.

**Formulas**
- Insert Function lists all 556 functions with their arguments and a description, searchable by what they do.
- A form for each function: click or drag on any sheet to fill a box, and see the value of every box and the result as you go.
- Help while typing a formula: matching functions and names, and the argument you are on.
- Trace Precedents and Trace Dependents draw real arrows, level by level, with other sheets named and errors in red.
- Evaluate Formula shows every step in the right order, including the test inside IF, and can look inside a cell.
- Check for errors explains each problem and can fix numbers kept as text and formulas that differ from their neighbours.
- New on the tab: Lookup & Array, More, Name Manager, Use a name, Names from top row, Calculate now.
- Average, Count, Max and Min now choose cells the same way as Sum, in one undo step.

**Chart & 3D**
- Every bar, slice, point and 3D shape can be clicked to open the records behind it.
- The names under a chart are no longer cut off, and notes typed below a table are not counted as records.
- Points in scatter, bubble, radar and lollipop charts show their values again when you hover.
- An axis uses one unit (5K, 10K), narrow funnel bars have readable names, and a pie with many slices puts the smallest into “Other”.
- Bubble, scatter and 3D points choose enough columns by themselves. Candle finds Open, High, Low and Close, and says what is missing.
- 3D columns with one series are square instead of long walls, and the 3D pie shows full names.

**Dashboard**
- One bar for all tabs: sheet, search, dates, filter, export and add card. The dates chosen there now hold for every tab; before, there were two date menus that did not agree. Single months and years can be chosen too.
- Tabs open at once. Before, each stayed blank for most of a second while an entrance effect played.
- The Reports tab, with the written summary, shows on every sheet with records. It was missing on most.
- Every bar, slice, point and small chart can be clicked: a choice filters the dashboard, anything else opens its records.
- Notes typed below a table are no longer counted as records, and Open, High, Low and Close are averaged instead of added up.
- Number cards fill their rows evenly, Records shows its trend, the breakdown table is no longer cut off, and the pivot table starts with a column that has groups.
- Export has one menu: picture, PDF, Excel, copied values. Changes to cards can be undone.

**Data**
- Every Data button now finds the table the same way, also below a title. Headings, titles and Total rows stay where they are.
- Sorting moves whole records and their formulas together. Before, sorting from the column menu could move the headings and the Total row and break formulas. Formulas that depend on other rows, such as a running balance, are refused with a reason.
- Sort window: several levels, your own or the usual order (days, months, Low to High), and colours.
- Filters keep the title, blank rows above the table and the Total row on screen, and Clear Filters shows how many are on.
- Text to Columns finds the separator, shows a preview, and makes room with new columns instead of writing over the next one.
- Remove Duplicates shows the repeated rows before anything goes, can colour them instead, and corrects totals.
- Advanced Filter is new: conditions in plain words, a live count, and show only these rows or copy them.
- Flash Fill uses every column of the table, leaves the Total row alone, and no longer repeats one example down the column when it found no pattern.
- Solver suggests the goal and the cells to change. Import accepts several files at once, also ODS and TXT.
- Sorting a column stops at a fully blank row, as in other spreadsheets.

**AI control**
- New `data_tools` tool: repeated rows, splitting columns, filling by example, filters with several conditions, statistics, matching nearly equal names, Solver, cell history and checkpoints. `preview` only looks.
- `sheet_sort` takes several columns and your own order, and `sheet_filter` works when the headings are not in row 1.
- The cursor opens ribbon tabs by name and waits a moment for a control that is just appearing.
- New `dashboard` tool: one call sets the tab, dates, filters, search and cards, and returns every number shown. A mistake changes nothing and says what is possible.
- “mark Howrah in Total Amount by City” clicks a mark on any dashboard chart, and every dashboard menu has a name.
- Undo takes back a chart or dashboard set-up by itself, not the cell change before it.
- New `chart_view` tool: one call sets up any 2D or 3D chart and returns its title, finding and numbers.
- The cursor can click a chart mark by name, such as “mark Howrah”, drag a 3D chart to turn it, and choose options such as “None” and “All”, which were refused before.
- Setup for OpenCode 2 uses its current layout; older entries are updated. `install all` sets up all three apps, `install` repairs an entry that points to a moved file and keeps your own settings, and `doctor` checks each app.

**Fixed**
- Saving: when a large save finished after a newer small one, the newer edits could be lost. The newest copy is now always kept, and edits made just before closing are saved.
- The buttons in the Watch Window and some finance and script windows did nothing when clicked.
- Download chart as PNG failed.
- A hover label could stay on screen after its chart was redrawn, and the open view’s tab could be out of sight in a narrow window.
- Record view: a long column name pushed the “Turn the order round” button out of reach.
- The built-in self-test runs on a blank sheet and leaves your workbook as it was.

- **The AI cursor moves like a hand.** It glides to its target, arrives before it clicks, follows the cell while typing and shows each press. Before, clicks fired while the drawn pointer was still on its way.
- **Filters and slicers on long sheets** show every matching row. Before, rows further down stayed missing. Clearing the filters also clears slicers, and pivots count the right rows again.
- **Each sheet opens where you left it**, instead of at the place the last sheet was scrolled to.
- **The Shape button works straight away.** Before, it failed until another tool in More tools had been opened. New shapes and text boxes stay off data, charts and slicers.
- **Averages instead of totals** for magnitudes, depths, temperatures and similar numbers in the dashboard and charts. Latitude, longitude and dates are no longer added up.
- **Kanban can group by a formula column** that has only a few different values.
- **AI control takes Excel number patterns** such as `0.0%` and `d mmm yyyy`, reads the window that is open in front, and closes a studio before it opens the next view.
- **Pictures, shapes and text boxes** on the sheet (Insert). Paste or drop a picture, pick from 13 shapes, write in them, move, resize, copy and recolour. They are saved in Excel files and read back from them.
- **The slicer now works on plain data.** Before, it lit up a button but hid nothing. A small window asks which columns to use, each value shows its row count, long lists have a search, and the slicer keeps up when rows are added or moved.
- **All notes**: one list with search, jump and delete for every note in the workbook.
- **Better first choices**: the pivot table starts with a column worth grouping, charts leave out columns that hold only words, the 16 charts add up repeated names and let you choose the columns, and the dashboard leads with the amount instead of adding up unit prices.
- **Tables and templates can go on the current sheet**, at the selected cell, without touching existing data. Template search understands several words, small typing mistakes and more everyday words.
- **More symbols** in seven groups, or any character by its code. The developer self-test is gone from the More tools window.
- **The AI cursor is more exact.** It can say which one it means (“Use table near Fuel log”, “Use table #2”), finds a button on another ribbon tab, sets a field by the label beside it, waits for a new window to be ready, and names the window that is in the way. Text it types into a box is saved even when Sheet Omega is behind another window. Long runs skip the show and type many cells about eight times faster.
- **One undo takes back a whole AI run**, also in large workbooks and workbooks with pictures. Before, only part of it came back.
- **New AI tool for pictures, shapes and text boxes**, including picture files from this computer.
- **Charts, slicers and chart pictures find a free place** beside the data instead of covering it or each other. Dates are no longer drawn as amounts, and a chart placed “at H2” by the AI really starts at H2.
- **The AI cursor is about three times faster.** Fixed waits are gone: it goes on as soon as the page is still. It keeps its speed when Sheet Omega is behind another window. The usual speed is now “Very fast”; you can change it under AI control.
- **The AI cursor can do everything a mouse can**: press, move and let go, drag along a path, drag to cells far down the sheet, hold, triple and middle click, scroll to a place, and turn the wheel over a chart. It can aim at “column C”, “row 5”, a range or any words on screen, and it tells where it is.
- **Many actions in one call**: `cursor_sequence` clicks, types, drags and presses keys in a row and stops at the first problem.
- **Fixed in the AI cursor**: in a sheet scrolled sideways it could click a row number instead of the cell; it could click a cell behind an open window; quick drags lost small bars in the timeline; copy and paste did nothing. It has a clipboard of its own and never reads yours.
- **Escape closes the right-click menu.**
- **AI control has 42 tools instead of 33.** New: charts can be listed, changed, moved and deleted; filters; input rules such as dropdown lists; colour rules; pivot tables; SQL questions; notes on cells. Cells can be merged too.
- **AI control reads and writes better**: ranges such as `Sales!B2:C9` and `2:5`, plain numbers without currency signs, one formula for a whole range, and CSV export of any sheet. The steps of a long run are checked before the first one starts.
- **Fixed in AI control**: adding several rows took several undo steps; the right-click menu could not be seen; a search for “pivot” found no command; windows were all called “Dialog”; a blocked list was not reported.
- **Names for screen readers**: every button and field with an id now has a readable name, and the Undo button says how many steps are left.
- **Charts in Excel files are opened.** Before this, opening a .xlsx dropped every chart. Column, bar, line, area, pie, doughnut, scatter, bubble and radar charts come in with their data, title, place and size. A chart that uses another sheet or skips columns is left out, and the app says so. Saved charts also sit on the right cells.
- **Notes on cells are kept in Excel files.** Before this, saving as .xlsx or opening one lost them.
- **Health check** finds formulas whose list has no room (#SPILL!).
- **Summary by group** and similar tasks add up Amount before Price.

## 0.8.0

- **Ready tasks**: 38 small jobs that read your own column headings, such as removing repeated rows, a summary by group, a cross table, comparing two sheets or marking late dates. One Undo takes a task back. They replace 260 old "tasks" that wrote made-up values into fixed cells.
- **All commands**: one searchable list of the buttons and formula functions that really exist. It replaces the old "1000+ features" list, where many entries did nothing or something else.
- **Side panel**: sheets, columns, charts and history in four tabs.
- **Checkpoints** are kept on this computer after a restart (the last 15).
- **App view**: show a workbook without the editing tools, as look only, or look and add records. Nothing is published.
- **Query Studio**: a new window, saved queries, and questions such as "average pay of Ops" now filter correctly.
- **Fixed**: Sum could write over a filled cell; "highlight them" after an answer; repeating events in calendar files; "Item 2" now sorts before "Item 10".

## 0.7.0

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

## 0.6.0

A second pass over the eight views.

- **Table**: saved views, choose and hide columns, row height, set one value in many records, add a typed or formula column, rename, and facts about each column.
- **Record**: sort the list, hide fields, print one record. **Form**: keeps an unfinished answer, starting answers, "only show when", question order, full screen.
- **Kanban**: filter by person, select several cards and move them together, drag a card to an exact place.
- **Calendar**: a year page, `.ics` import, drag an event's edge to change its end, colour by any choice column.
- **Timeline**: critical path, "Fix overlaps", link tasks by dragging, save as a picture.
- **Chart & 3D**: target line, a gauge with a goal, click a bar to see its records, highest and lowest in words. Date-grouped charts on a sheet now follow the data.
- **Dashboard**: date ranges compared with the time before, goals, notes, full screen, a written summary (Reports) and a line for every column (Summary).

## 0.5.0

All eight views next to the sheet were rebuilt or reworked. They edit the same cells as the sheet, so undo, formulas and checks still apply.

- **Table**: coloured choices, tick boxes, keyboard movement, a second sort with Shift, number and date range filters, endless rows.
- **Record** and **Form**: the right input for each column, dropdown choices, required fields and checks before saving.
- **Kanban**: drag cards, rows by a second column, search, sort, choose the card fields.
- **Calendar**: events over several days, month, week and list, and a tray for records with no date.
- **Timeline**: zoom from day to quarter, groups, colours, and arrows from a "Depends on" column.
- **Chart & 3D**: 24 flat and 7 3D charts, group, split, total or average, saved charts, and "Put on sheet".
- **Dashboard**: key figures and charts picked from your columns. Click a bar to filter, or add, move and change cards.
- **Total rows are safe**: new records go above the Total row and its formulas grow with them.

## 0.4.0

- **583 real templates.** 403 of the 323 AI templates and 260 tables combined were filler. Each now has its own columns, dropdowns, formulas and totals, empty and ready to fill, with sample data, or headings only.
- **Build your own table**: choose columns, types, dropdowns, formulas, totals and colours with a live preview, then save it as your own template.
- **Endless scrolling**: the sheet grows as you scroll, up to 1,048,576 rows and 16,384 columns.
- **Better grid**: long text runs over empty cells, `####` for numbers that don't fit, several separate selections, drag to move, suggestions while typing, Alt+Enter for a new line.
- **Filters** belong to their sheet, are saved, have an "Only" button, and can be kept as named filter views.
- **Linked dropdowns** and **Protect formulas only**, both in the Data menu.
- **Excel files keep more**: dropdowns, input rules, live colour rules, frozen panes and newer functions such as `XLOOKUP`.

## 0.3.0

- **COSMOS answers were rechecked** with 520 phrases and commands typed into the real chat box, and the wrong ones fixed: "how many boys and girls", "class 10", "top 2 in each city", "is Ram the topper", and follow-ups such as "his fees" or "only girls".
- **Reports and dashboards use your table only.** They used to fill in sample business figures.
- **More it can do**: pivot tables, forecasts, outliers, percentiles, grade rules, running totals, bands, calculated columns, drop-downs, splitting dates, SQL, unit conversion, histogram and scatter charts.
- **The panel's controls work**: modes, settings, history search, New Chat, the change log, and attaching Excel, CSV or JSON files.
- COSMOS follows written rules. It is not an AI model and works offline.

## 0.2.0

- **Fast formulas on large tables**: 1,000 lookups on 20,000 rows take about 0.1 s instead of 4 to 10 s, and `SUM` over a million rows about 0.25 s.
- **34 more functions** (544 in all): matrix factors, `EIGENVALUES`, `SVD`, `FFT`, `POLYFIT`, `SOLVE`, `QUERY`, `FUZZYMATCH`, `RUNNINGTOTAL` and others.
- **SQL on sheets** in Query Studio, with joins and grouping, plus plain-language questions.
- **Solver, Advanced Filter, Analysis Tools and Fuzzy Join** in the Data tab.
- **What-If, Health, Workflow and Cell History** panels now do real work; many of their buttons had no code behind them.

## 0.1.0

- **Search Hub** (`Cmd/Ctrl+K`): commands, functions, every cell, a calculator, 22 open data, paper and reference sources, and 21 web engines.
- **Large workbooks**: up to 1,048,576 rows and 4 million cells per import, saved in the background.
- **Modern charts**: 5 new types, instant tooltips, dark mode, SVG export, up to 20,000 points.
- **Native Mac app**: menus, Open and Save, file associations, printing. Build it with `bash desktop/build_dmg.sh`.
