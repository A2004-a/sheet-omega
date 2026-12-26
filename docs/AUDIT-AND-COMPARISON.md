# Sheet Omega: audit, comparison and improvement list

26 December 2026 · version 0.0.1 audited, versions 0.1.0 to 0.5.0 improved · measured on an Apple Silicon Mac in WebKit

## 1. Audit by area

| Area | State in 0.0.1 | Rating | Now (0.1.0) |
| --- | --- | --- | --- |
| Saving | Workbooks past the browser's ~5 MB store **were not saved** (50,000 × 10 cells failed) | Critical | Large workbooks save to IndexedDB in the background; 500,000 cells saved and reloaded intact |
| File import | Big files were cut short: 150,000 rows became 75,000, with only a brief message | Critical | Complete up to 4 million cells, 250 MB and 1,048,576 rows; a clear warning beyond that |
| Speed, tall sheets | 47 ms per edit at 50,000 rows | Weak | 7 ms |
| Speed, wide sheets | 9 fps scrolling 400 columns | Weak | 57 fps; only visible columns are drawn |
| Charts | Dated look, two hard-to-tell colours, slow browser tooltips, 500-point limit, no SVG | Weak | New palette and styling, instant tooltips, dark mode, 5 new types, 20,000 points, SVG and 4× PNG |
| Search | Command list only | Weak | One Search Hub: commands, functions, all cells, calculator, 22 online sources, 21 web engines |
| Interface | Four ribbon tabs cut off at 1,360 px, tools in one very long row, emoji icons, duplicate buttons | Weak | All tabs visible from 900 px, two-row ribbon, line icons, system fonts |
| Mac app | Bare web window, no menus, Open, Save or file association | Weak | Native Swift app with all of these, printing and safe quit |
| PDF export | Loaded a library from the internet | Fair | Mac app uses the system print dialog; the web version is unchanged |
| Formulas | 976 of 976 checks pass, 510 registered functions | Strong | 976 of 976 still pass; 544 functions in 0.2.0 |
| Pivot tables, Excel round trip, conditional formatting | 288 of 288 checks pass | Strong | Unchanged |
| Collaboration | None | Missing | Still missing |

### Second audit, for 0.2.0

Every ribbon button and command was run one by one. These problems turned up and are fixed.

| Area | What was wrong | Now (0.2.0) |
| --- | --- | --- |
| Query Studio, Health, Workflow, Scenarios, Sensitivity, Cell History | Many buttons had no code behind them | All work, including SQL with joins and grouping |
| Lookups on large tables | 1,000 lookups on 20,000 rows took 4–10 s | About 0.1 s |
| Every formula | The calculator set up `SUBTOTAL` again each time it ran | Set up once |
| `MIN`, `MAX` and similar | Failed in Chrome on very large ranges (seen at 300,000 values) | Work |
| Merge & Center | Stopped with an error | Works, warns before discarding data, and unmerges |
| `AVERAGEIF(S)`, `MINIFS`, `MAXIFS`, lookups of 0 | Treated blank cells as 0 | Blanks are ignored |
| Functions called with no arguments | Some returned "undefined" | `#VALUE!` |
| Tablet and mobile preview | Did not resize the sheet | 834 and 390 px wide |
| Health badge | Always said 100% | Shows the real score; above 5,000 rows it says "check" and is worked out when opened |

Added in 0.2.0: Solver, Advanced Filter, Analysis Tools, Fuzzy Join, 34 functions. The feature list went from 915 to 940 working entries; 49 are partial and 24 are not supported.

**How it was checked:** 976 formula checks, 288 app checks, 33 QA areas and 26 chart checks all pass. SQL gave the same answers as SQLite on 16 of 17 queries; the other, `SELECT` without `FROM`, is not supported. The faster formulas matched the original ones on all 22,416 comparisons.

### Third audit, for 0.4.0: templates and grid

| Area | What was wrong | Now (0.4.0) |
| --- | --- | --- |
| Templates | 403 of 583 were filler with the same generic columns | Each has a real design; all 583 calculate without errors |
| Your own tables | Only a text prompt | A designer with live preview |
| Sheet size | Stopped at 100 rows until you asked for more | Grows while you scroll |
| Column resize in the Mac app | Dragging a column edge could set its width to 0 | Works |
| Filters | A filter also hid rows on other sheets, was lost on reopening, and searching then pressing OK did nothing | Kept per sheet and saved; search works |
| Excel export | Dropdowns and input rules were dropped, colour rules became fixed colours, and new functions lacked the prefix Excel needs | All written properly and read back |
| Excel import | Dropdowns, colour rules and frozen panes were ignored | Read |
| Line breaks | Shown as a symbol while editing | Real multi-line editing |
| Array formulas | `LEN`, `MONTH`, `SEARCH` and others failed on ranges; `INDEX` failed on lists | Work |
| Insert or delete a column, 200,000 rows | 1.3 s | about 10 ms |

### Fourth audit, for 0.5.0: the eight views

| View | What was wrong | Now (0.5.0) |
|---|---|---|
| Table | Did not refresh after undo; new records went below the Total row | Refreshes; records go above the Total and its ranges grow; choices, tick boxes, keys, range filters |
| Record, Form | Plain text boxes for every column | Inputs by column type, choices, checks, one undo per change |
| Kanban | Basic columns | Drag, second grouping, search, sort, chosen card fields |
| Calendar | One-day events only | Events over several days, week and list, tray for undated records |
| Timeline | Few zoom levels, no links between tasks | Day to quarter and Fit, groups, "Depends on" arrows, Done tick counts as 100% |
| Chart & 3D | Charted rows as they were | Group, split, time steps, saved charts, live chart on a sheet; 3D follows the theme |
| Dashboard | First page nearly empty; the Pro page hid its figures under settings | Figures and charts from your columns, click to filter, own cards; settings folded away |

**Limits:** 3D charts can be saved as pictures but not placed on a sheet. A date-grouped "Put on sheet" chart copied its numbers and did not update (fixed in 0.6.0). With 20,000 rows the Dashboard takes about 1.2 seconds to open (it was 1.8); the other views take 0.4 seconds or less.

### Fifth audit, for 0.6.0: the parts not reached before

| View | What was wrong or missing | Now (0.6.0) |
|---|---|---|
| Table | No saved views, no bulk edit, new columns had no type | Saved views, set value in many records, typed and formula columns, column facts |
| Record, Form | Fixed order; an unfinished answer was lost | Sort, hide, print; draft kept, starting answers, conditions, question order |
| Kanban | One card at a time; no order inside a list | Several cards at once, person filter, exact position |
| Calendar | No year page or calendar import | Year page, `.ics` import, drag to change the end date, colour by |
| Timeline | Links had to be typed | Drag to link, critical path, fix overlaps, picture |
| Chart & 3D | Gauge showed only the last group; Numbers "Export CSV" failed; date charts on a sheet were frozen | Gauge shows the whole total and a goal; export works; date charts use live formulas; target line |
| Dashboard | No date range or comparison; Reports and Summary were thin | Date ranges, change from the time before, goals, notes, written summary, column table |

**Limits:** a 3D chart is placed on a sheet as its flat version. Kanban cards cannot be put in an exact place when a formula uses values from other rows, or when rows are merged or locked. Calendar import keeps simple daily, weekly, monthly and yearly repeats when the sheet has a repeat column; for other repeats it adds the first date and says so.

### Sixth audit, for 0.7.0: AI control, What-If, Build, Lineage, Health

| Part | What was wrong or missing | Now (0.7.0) |
| --- | --- | --- |
| AI apps (MCP) | The old panel showed setup text for a server that did not exist | A real MCP helper with 32 tools. Codex and OpenCode connected to it and listed the tools; Claude Code accepted the setup, but its start was not tested because it waits for the user to trust the folder |
| Cursor | Only played built-in demos | Clicks, drags, scrolls and types on any control, with Pause, Stop, Ask me first and Look only |
| What-If | Fixed examples and few choices | Works on any formula in the workbook; nothing changes until a button says so |
| Build | 6 of 12 models could be reached; Home budget and Cash flow value had formulas that gave errors; a second copy pointed at the first one's sheets | 25 models, checked with example rows, more rows and no rows |
| Lineage | A flat list of cells | Steps in words, branches, ranges, named ranges, other sheets, marks on the sheet |
| Health | A score with little explanation, and automatic clean-up | 16 checks, repair one or all safe ones, one undo, Ignore |
| Formula explanations | Split nested commas in the wrong place | Read nested formulas correctly |

**Limits:** no AI model was run against the helper in the tests, only the apps' own connections and a test client. AI control needs Node 18 or newer and works on the workbook that is open.

### Seventh audit, for 0.8.0: everything not reached before

290 buttons and menus were pressed one by one.

| Part | What was wrong | Now (0.8.0) |
| --- | --- | --- |
| "250+ tasks" | 260 entries wrote made-up values into fixed cells of the open sheet, then said "verified" | 38 real tasks on the user's own columns |
| "1000+ features" | Unknown entries coloured the selection, cleared filters or only said "Feature Ready" | A list read from the real ribbon and function table |
| Sum | Wrote over a filled cell under the numbers | Uses the first empty cell below. Average, count, highest and lowest do the same |
| Publish App | Changing the role gave an error, roles limited nothing, nothing was published | App view with roles that work on this computer, and no claim to publish |
| Checkpoints | Lost when the app closed | Stored on this computer |
| Side panel | Ten tabs, half of them cut off | Four tabs |
| Query Studio | "average pay of Ops" gave the average of everybody | Values in the question filter the rows |
| Python in Excel | Typed a formula that does not exist | Replaced by Statistics |
| Goal Seek button | Opened an old box | Opens What-If Studio |
| Formula audit | Listed cells in use as unused | Fixed |
| Calendar files | Kept only the first date of complex repeats | Written out as separate dates, up to two years ahead |

**Limits:** app view is for showing, not for security: anyone at this computer can press "Back to the sheet". `DETECTLANGUAGE` works from letters and common words, so short text can be wrong. Translation, spell check, split panes, live sharing and password-encrypted files are still missing.

### Compared with other apps

Based on the vendors' release notes and tested here. "Added" means new in 0.4.0.

| Feature | Seen in | Sheet Omega |
| --- | --- | --- |
| One-click "Only" in the filter menu | Google Sheets, December 2026 [5] | Added |
| Saved filter views | Google Sheets | Added |
| Separate selections, drag to move, text overflow, entry suggestions | Excel, Google Sheets, LibreOffice | Added |
| Natural sort (Item 2 before Item 10) | LibreOffice 26.2 [6] | Already there |
| Row and column highlight (Focus Cell) | Excel | Already there, as Crosshair Spotlight |
| Regular expression lookups, `GROUPBY`, `PIVOTBY` | Excel | Already there |
| Explanations on error cells | Excel, November 2026 [7] | Already there |
| Connector shapes | LibreOffice 26.2 [6] | **Missing** |
| AI fill that understands meaning | Google Sheets, Excel | **Missing**; COSMOS follows written rules |
| Working together live | Excel, Google Sheets | **Missing** |
| Password-encrypted files, spell check, split panes, add-ins | Excel | **Missing** |

[5] [Google Workspace Updates](https://workspaceupdates.googleblog.com/2026/12/filter-data-to-single-value-in-one-click-in-Google-Sheets.html) · [6] [LibreOffice 26.2](https://whatsnew.libreoffice.org/26.2/) · [7] [Excel, November 2026](https://techcommunity.microsoft.com/blog/excelblog/whats-new-in-excel-november-2026/4573867)

The Excel files were checked by reading them back in the app and checking the file structure, not in Excel itself, which is not installed on the test Mac.

## 2. Measurements

| Test | Before | After |
| --- | --- | --- |
| Edit a cell, 50,000 × 10 | 47 ms | 7 ms |
| Edit a cell, 2,000 × 150 | 30 ms | 6 ms |
| Scroll 400 columns | 9 fps, worst frame 272 ms | 57 fps, worst 49 ms |
| Scroll 50,000 rows | 52 fps, worst 137 ms | 59 fps, worst 54 ms |
| Scroll 1,000,000 rows | not possible | 59 fps, worst 70 ms |
| Import 150,000 × 4 | half the rows lost | complete in 0.4 s |
| Import 1,000,000 × 3 | not possible | complete in 2.0 s |
| Edit a cell, 1,000,000 rows | not possible | 6–20 ms |
| 1,000 `VLOOKUP`s on 20,000 rows | 4.1 s | 0.1 s |
| 1,000 `XLOOKUP`s on 20,000 rows | 8.1 s | 0.1 s |
| 1,000 `SUMIF`s on 20,000 rows | 10.0 s | 0.15 s |
| `SUM` of 1,000,000 rows, first time | about 1 s | 0.26 s |
| Edit a cell that 1,000,000-row formulas use | about 0.8 s | 25–41 ms |

"Before" is 0.0.1, except the last five rows, which compare 0.1.0 with 0.2.0.

**Still slow:** undoing a whole-sheet change at 50,000 rows takes 221 ms (it was 21 ms, traded for much faster edits; undoing a cell edit takes 23 ms). `FILTER` over 300,000 rows takes about 0.4 s. The fast path is not used on sheets with spilled arrays, so lookups there run at the old speed. Jump-scrolling thousands of rows per frame drops to about 40 fps.

## 3. Comparison

Competitor facts come from the linked pages. "Not checked" means I did not verify it.

| | Sheet Omega 0.2.0 | Microsoft Excel | Google Sheets | LibreOffice Calc | Apple Numbers |
| --- | --- | --- | --- | --- | --- |
| Size limit | 1,048,576 rows, 4 million cells per import | 1,048,576 × 16,384 [1] | 20 million cells [2] | not checked | 1,000,000 × 1,000 [4, third party] |
| Works offline, no account | Yes | not checked | not checked | Yes | not checked |
| Free / open source | Free; the repository has no licence file | Paid versions | Free tier | Free, open source [3] | not checked |
| Built-in search of open data and papers | Yes, 22 sources | not checked | not checked | not checked | not checked |
| Real-time collaboration | **No** | Yes | Yes | not checked | Yes |
| Macros in the Excel (VBA) language | **No** | Yes | No (Apps Script) | not checked | not checked |
| Signed Mac app | **No** | Yes | Browser | Yes | Yes |

[1] [Microsoft: Excel limits](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits) · [2] [Google Workspace Updates](https://workspaceupdates.googleblog.com/2026/09/doubled-cell-limits-in-google-sheets-now-generally-available.html) · [3] [OMG Ubuntu on LibreOffice 26.8](https://www.omgubuntu.co.uk/2026/08/libreoffice-268-released/amp) · [4] [Row Zero](https://rowzero.com/blog/apple-numbers-row-limit). Collaboration, macro and signing rows are general knowledge, not looked up for this audit.

**Where Sheet Omega leads:** open data and papers imported straight into a sheet, many views of one table, a small app. **Where it trails:** collaboration, VBA, and trust at install time.

## 4. Improvement list

Done in 0.1.0, in priority order:

1. Save large workbooks reliably, and wait for the save when quitting.
2. Import whole files; warn clearly at real limits.
3. Draw only visible columns; fast edits and undo steps on large sheets.
4. Modern charts, plus heatmap, lollipop, slope, gauge and small multiples.
5. Search Hub (⌘K).
6. Cleaner, lighter interface in light and dark themes.
7. Native universal Mac app and `.dmg`.

Done in 0.2.0:

1. Make every panel button work.
2. Column cache and index for formulas on large ranges.
3. SQL, Solver, Advanced Filter, Analysis Tools, Fuzzy Join, scenarios and cell history.
4. 34 more functions and the fixes listed above.

Done in 0.3.0 (COSMOS):

| Was dead, fake or wrong | Now |
| --- | --- |
| "Business report" wrote invented sample records | Built from your table with live formulas; refuses when there is no table |
| `/dashboard` showed wrong student figures | Live formulas, a breakdown and a chart |
| Mode menu had no effect | Ask (read only), Edit, Formula and Chart each behave differently; five empty modes removed |
| Settings for style, formulas and selection did nothing and were not saved | Saved and used; one setting with no meaning removed |
| History search had no code and most messages were not kept | Every message is kept and searchable |
| Attaching XLSX or JSON gave garbage | Uses the real importers |
| "and fees?" could add a column by mistake | Follow-ups share one memory and never edit |
| Said it was an AI assistant | Says plainly that it is rule-based |

COSMOS still understands set kinds of wording, not free conversation. It cannot translate, browse, or convert currencies.

Next, in the order I would do them:

1. **Sign and notarize the Mac app.** Needs an Apple Developer account; the build script already accepts `SIGN_ID`.
2. **Use the fast path on sheets with spilled arrays**, and speed up whole-sheet undo.
3. **Add a licence file.** Without one, others cannot legally reuse the code.
4. **Bundle the PDF library** so web PDF export works offline.
5. Add `TRANSLATE`, and a file-based workflow (recent files, one window per workbook).
6. Collaboration. This needs a server, so it is a product decision rather than a fix.

## 5. Online sources

- **Papers:** OpenAlex, Crossref, Europe PMC, arXiv (inside the Mac app; the web version links out), DOAJ
- **Data:** Our World in Data, World Bank, exchange rates, weather, Zenodo, DataCite (often takes 15–30 s), Figshare, Hugging Face, GitHub
- **Reference:** Wikipedia, dictionary, Wikidata, Open Library, PubChem
- **How-to:** Stack Overflow, Super User, Hacker News
- **Web engines, opened in your browser:** Google, Bing, DuckDuckGo, Brave, Startpage, Ecosia, Qwant, Yahoo, Mojeek, Perplexity, and 11 specialist ones

Nothing is sent until you open an online tab. Exchange rates, weather, Our World in Data, World Bank and Zenodo tables import into a new sheet; imported text is never run as a formula.
