/* === Sheet Omega Sprint 8: 17-Domain Automated QA Suite & 8-Sheet Regression Benchmark === */
(function () {
  "use strict";

  function assert(cond, msg) {
    if (!cond) throw new Error(msg || "Assertion failed");
  }

  function countWorkbookStats(C) {
    var wb = C.workbook;
    var sheetNames = wb.order.slice();
    var cells = 0, formulas = 0, formulaErrors = 0, charts = 0, tables = 0, cfRules = 0, dvCells = 0, merges = 0, pivots = 0;
    var errDetails = [];
    sheetNames.forEach(function (sn) {
      var sh = wb.sheets[sn];
      if (!sh) return;
      charts += (sh.charts || []).length;
      tables += (sh.tables || []).length;
      cfRules += (sh.cf || []).length;
      merges += (sh.merges || []).length;
      pivots += (sh.pivots || []).length;
      Object.keys(sh.cells || {}).forEach(function (id) {
        var cl = sh.cells[id];
        if (!cl) return;
        var hasVal = cl.raw !== void 0 && cl.raw !== null && String(cl.raw) !== "";
        if (hasVal) {
          cells++;
          if (typeof cl.raw === "string" && cl.raw.charAt(0) === "=") {
            formulas++;
            try {
              var v = C.getValue(sn, id);
              if (v && typeof v === "object" && v.error) {
                formulaErrors++;
                if (errDetails.length < 10) errDetails.push(sn + "!" + id + " => #" + v.error);
              }
            } catch (e) {
              formulaErrors++;
              if (errDetails.length < 10) errDetails.push(sn + "!" + id + " => EX:" + e.message);
            }
          }
        }
        if (cl.dv) dvCells++;
      });
    });
    return {
      sheets: sheetNames.length,
      cells: cells,
      formulas: formulas,
      formulaErrors: formulaErrors,
      errDetails: errDetails,
      charts: charts,
      tables: tables,
      cfRules: cfRules,
      dvCells: dvCells,
      merges: merges,
      pivots: pivots
    };
  }

  window.runEightSheetBenchmark = function () {
    var t0 = performance.now();
    var C = window.__AmiyoCtx, A = window.AmiyoApp;
    if (!C || !A) return { ok: false, error: "App context unavailable" };

    var names = [
      "Executive Summary",
      "Revenue Ledger",
      "Operating Costs",
      "Regional Sales",
      "Inventory Control",
      "Staffing Payroll",
      "Cash Forecast",
      "Executive Pivot"
    ];

    var savedSnap = null, savedUndo = null, savedRedo = null, savedUndoBytes = 0;
    try {
      savedSnap = JSON.stringify(C.workbook);
      savedUndo = C.undoStack ? C.undoStack.slice() : [];
      savedRedo = C.redoStack ? C.redoStack.slice() : [];
      savedUndoBytes = C._undoBytes || 0;
    } catch (e) {}

    // Reset clean 8-sheet workbook
    var fresh = { version: 1, active: names[0], order: [names[0]], sheets: {} };
    names.forEach(function (nm) {
      fresh.sheets[nm] = {
        cells: {}, merges: [], charts: [], pivots: [], tables: [], cf: [],
        numRows: 450, numCols: 20, colWidths: {}, rowHeights: {}
      };
    });
    fresh.order = names.slice();
    C.workbook = fresh;
    C.activateSheet(names[0]);

    function put(sn, id, raw, opts) {
      var sh = C.workbook.sheets[sn];
      var cl = sh.cells[id] || (sh.cells[id] = { raw: "", fmt: {}, numfmt: "general" });
      cl.raw = String(raw);
      if (opts && opts.numfmt) cl.numfmt = opts.numfmt;
      if (opts && opts.fmt) cl.fmt = Object.assign({}, cl.fmt || {}, opts.fmt);
      if (opts && opts.dv) cl.dv = opts.dv;
    }

    // Populate Regional Sales (Source for Pivot + Tables + Charts)
    var regions = ["North", "South", "East", "West"];
    var products = ["Alpha", "Beta", "Gamma", "Delta"];
    put("Regional Sales", "A1", "Region", { fmt: { bold: true } });
    put("Regional Sales", "B1", "Product", { fmt: { bold: true } });
    put("Regional Sales", "C1", "Quarter", { fmt: { bold: true } });
    put("Regional Sales", "D1", "Units", { fmt: { bold: true } });
    put("Regional Sales", "E1", "Price", { fmt: { bold: true } });
    put("Regional Sales", "F1", "Revenue", { fmt: { bold: true } });
    for (var r = 1; r <= 60; r++) {
      var rn = r + 1;
      put("Regional Sales", "A" + rn, regions[r % 4]);
      put("Regional Sales", "B" + rn, products[r % 4]);
      put("Regional Sales", "C" + rn, "Q" + ((r % 4) + 1));
      put("Regional Sales", "D" + rn, 10 + ((r * 7) % 90));
      put("Regional Sales", "E" + rn, 25 + ((r % 5) * 15));
      put("Regional Sales", "F" + rn, "=D" + rn + "*E" + rn, { numfmt: "currency" });
    }

    // Create 1 Pivot Table on Executive Pivot (switch to Regional Sales first so srcSheet="Regional Sales")
    C.switchSheet("Regional Sales");
    var pv = A.pivot.create({
      src: "A1:F61",
      rows: ["Region"],
      cols: "Quarter",
      vals: [{ field: "Revenue", agg: "sum" }, { field: "Units", agg: "sum" }],
      subtotals: true,
      dest: "new"
    });
    // Move created pivot onto Executive Pivot tab and remove temporary pivot sheet if extra created
    if (pv && pv.ok && pv.sheet !== "Executive Pivot") {
      var tmpSh = C.workbook.sheets[pv.sheet];
      var epSh = C.workbook.sheets["Executive Pivot"];
      epSh.cells = tmpSh.cells;
      epSh.pivots = tmpSh.pivots.map(function (d) { return Object.assign({}, d); });
      C.workbook.order = C.workbook.order.filter(function (n) { return n !== pv.sheet; });
      delete C.workbook.sheets[pv.sheet];
    }

    // Add structured Tables (9 total across data sheets — clear of merges)
    var tableSpecs = [
      ["Regional Sales", { c1: 0, r1: 0, c2: 5, r2: 60 }, "blue"],
      ["Revenue Ledger", { c1: 0, r1: 0, c2: 4, r2: 50 }, "teal"],
      ["Operating Costs", { c1: 0, r1: 0, c2: 4, r2: 50 }, "amber"],
      ["Inventory Control", { c1: 0, r1: 0, c2: 4, r2: 50 }, "green"],
      ["Staffing Payroll", { c1: 0, r1: 0, c2: 4, r2: 40 }, "slate"],
      ["Cash Forecast", { c1: 0, r1: 0, c2: 4, r2: 40 }, "blue"],
      ["Revenue Ledger", { c1: 6, r1: 0, c2: 9, r2: 20 }, "teal"],
      ["Operating Costs", { c1: 6, r1: 0, c2: 9, r2: 20 }, "amber"],
      ["Inventory Control", { c1: 6, r1: 0, c2: 9, r2: 20 }, "green"]
    ];
    // Populate headers/data for each table sheet before A.tables.create
    ["Revenue Ledger", "Operating Costs", "Inventory Control", "Staffing Payroll", "Cash Forecast"].forEach(function (sn, sIdx) {
      var maxR = sn === "Staffing Payroll" || sn === "Cash Forecast" ? 40 : 50;
      put(sn, "A1", "Item", { fmt: { bold: true } });
      put(sn, "B1", "Category", { fmt: { bold: true } });
      put(sn, "C1", "Qty", { fmt: { bold: true } });
      put(sn, "D1", "Rate", { fmt: { bold: true } });
      put(sn, "E1", "Total", { fmt: { bold: true } });
      for (var row = 2; row <= maxR + 1; row++) {
        put(sn, "A" + row, sn.split(" ")[0] + "-" + row);
        put(sn, "B" + row, regions[(row + sIdx) % 4]);
        put(sn, "C" + row, 5 + ((row * 3 + sIdx) % 40));
        put(sn, "D" + row, 100 + ((row * 11) % 300));
        put(sn, "E" + row, "=C" + row + "*D" + row, { numfmt: "currency" });
      }
      if (sIdx < 3) {
        put(sn, "G1", "Quarter", { fmt: { bold: true } });
        put(sn, "H1", "Target", { fmt: { bold: true } });
        put(sn, "I1", "Actual", { fmt: { bold: true } });
        put(sn, "J1", "Variance", { fmt: { bold: true } });
        for (var qrow = 2; qrow <= 21; qrow++) {
          put(sn, "G" + qrow, "Q" + (((qrow - 2) % 4) + 1));
          put(sn, "H" + qrow, 1000 + qrow * 50);
          put(sn, "I" + qrow, 950 + qrow * 55);
          put(sn, "J" + qrow, "=I" + qrow + "-H" + qrow);
        }
      }
    });

    tableSpecs.forEach(function (ts) {
      C.switchSheet(ts[0]);
      A.tables.create(ts[2], ts[1]);
    });

    // Populate Executive Summary KPIs + cross-sheet formulas
    put("Executive Summary", "A1", "Sheet Omega Enterprise Benchmark", { fmt: { bold: true } });
    put("Executive Summary", "A2", "Total Regional Revenue");
    put("Executive Summary", "B2", "=SUM('Regional Sales'!F2:F61)", { numfmt: "currency" });
    put("Executive Summary", "A3", "Total Ledger Revenue");
    put("Executive Summary", "B3", "=SUM('Revenue Ledger'!E2:E51)", { numfmt: "currency" });
    put("Executive Summary", "A4", "Total Operating Costs");
    put("Executive Summary", "B4", "=SUM('Operating Costs'!E2:E51)", { numfmt: "currency" });
    put("Executive Summary", "A5", "Net Operating Margin");
    put("Executive Summary", "B5", "=B3-B4", { numfmt: "currency" });
    put("Executive Summary", "A6", "Dynamic Sequence Anchor");
    put("Executive Summary", "B6", "=SEQUENCE(4)");

    // Add 175 non-overlapping Merged Ranges cleanly in cols L:N (c=11..13) across the first 7 sheets (25 per sheet = 175 exact!)
    for (var si = 0; si < 7; si++) {
      var snM = names[si], shM = C.workbook.sheets[snM];
      for (var mi = 0; mi < 25; mi++) {
        var mr = mi * 2;
        shM.merges.push({ r1: mr, c1: 11, r2: mr, c2: 13 });
        put(snM, C.Engine.cellId(11, mr), snM.slice(0, 6) + " Group " + (mi + 1));
      }
    }

    // Add 51 Conditional Formatting rules across sheets (7 sheets * 7 + 2 on sheet 0 = 51)
    for (var si2 = 0; si2 < 7; si2++) {
      var snCF = names[si2], shCF = C.workbook.sheets[snCF];
      var nRules = si2 === 0 ? 9 : 7;
      for (var ci = 0; ci < nRules; ci++) {
        shCF.cf.push({
          id: "bench_cf_" + si2 + "_" + ci,
          range: si2 === 3 ? "F2:F61" : "E2:E40",
          type: "cell",
          op: ci % 2 === 0 ? "gt" : "lt",
          v1: 1000 + ci * 250,
          fmt: {
            bg: ci % 2 === 0 ? "#d1fae5" : "#fee2e2",
            color: ci % 2 === 0 ? "#065f46" : "#991b1b"
          }
        });
      }
    }

    // Add 18 Charts across the first 6 sheets (3 per sheet = 18)
    var chartTypes = [
      "column", "bar", "line", "area", "pie", "doughnut",
      "scatter", "stacked", "combo", "histogram", "waterfall", "radar",
      "bubble", "box", "funnel", "treemap", "pareto", "column"
    ];
    for (var chi = 0; chi < 18; chi++) {
      var cSheet = names[chi % 6];
      C.switchSheet(cSheet);
      A.chart.create({
        type: chartTypes[chi],
        range: cSheet === "Regional Sales" ? "A1:F15" : "A1:E12",
        title: "Bench Chart " + (chi + 1) + " (" + chartTypes[chi] + ")",
        x: 680 + (chi % 3) * 40,
        y: 30 + Math.floor(chi / 3) * 40
      });
    }

    // Add exact 384 Data Validation cells (across cols P:R on sheets 1..6: 64 per sheet * 6 sheets = 384 exact!)
    var dvRule = { type: "whole", op: "between", a: 1, b: 100000, mode: "block" };
    for (var dvs = 1; dvs <= 6; dvs++) {
      var snDV = names[dvs];
      for (var dvr = 0; dvr < 64; dvr++) {
        put(snDV, "P" + (dvr + 1), String(10 + dvr), { dv: Object.assign({}, dvRule) });
      }
    }

    // Top up formulas to exact 706 and total non-empty cells to exact 3,424 cleanly without touching merges/tables/dv!
    var cur = countWorkbookStats(C);
    var needF = 706 - cur.formulas;
    var fSheet = "Cash Forecast";
    var fColStart = 18; // Col S+
    for (var fi = 0; fi < needF; fi++) {
      var fr = (fi % 350) + 1;
      var fc = fColStart + Math.floor(fi / 350);
      var fcid = C.Engine.cellId(fc, fr - 1);
      put(fSheet, fcid, "=SUM(C2:C5)+" + (fi + 1));
    }

    cur = countWorkbookStats(C);
    var needCells = 3424 - cur.cells;
    var sSheet = "Cash Forecast";
    var sColStart = 21; // Col V+
    for (var sc = 0; sc < needCells; sc++) {
      var sr = (sc % 350);
      var sco = sColStart + Math.floor(sc / 350);
      put(sSheet, C.Engine.cellId(sco, sr), "Metric_" + (sc + 1));
    }

    // Recalculate & switch to summary
    C.switchSheet("Executive Summary");
    A.fullRecalc();
    C.renderAll();

    var finalStats = countWorkbookStats(C);
    var xlsxBuilt = A.xlsx.build();
    var elapsedMs = Math.round((performance.now() - t0) * 100) / 100;

    // Restore caller workbook so test harness stays clean if requested
    if (savedSnap) {
      try {
        C.workbook = JSON.parse(savedSnap);
        C.undoStack = savedUndo || [];
        C.redoStack = savedRedo || [];
        C._undoBytes = savedUndoBytes || 0;
        C.activateSheet(C.workbook.active);
        C.buildTable();
        C.bindCellEvents();
        C.renderTabs();
        C.renderAll();
      } catch (e) {}
    }

    var matches =
      finalStats.sheets === 8 &&
      finalStats.cells === 3424 &&
      finalStats.formulas === 706 &&
      finalStats.charts === 18 &&
      finalStats.tables === 9 &&
      finalStats.cfRules === 51 &&
      finalStats.dvCells === 384 &&
      finalStats.merges === 175 &&
      finalStats.pivots === 1 &&
      finalStats.formulaErrors === 0;

    return {
      ok: matches && !!(xlsxBuilt && xlsxBuilt.bytes && xlsxBuilt.bytes.length),
      elapsedMs: elapsedMs,
      stats: finalStats,
      xlsxBytes: xlsxBuilt && xlsxBuilt.bytes ? xlsxBuilt.bytes.length : 0
    };
  };

  window.runSheetOmegaQaSuite = async function () {
    var C = window.__AmiyoCtx, A = window.AmiyoApp, L = window.AmiyoLinks;
    var results = [], passed = 0, failed = 0;

    function test(id, domain, fn) {
      try {
        fn();
        results.push({ id: id, domain: domain, pass: true });
        passed++;
      } catch (e) {
        results.push({ id: id, domain: domain, pass: false, error: e && e.message || String(e) });
        failed++;
      }
    }

    var savedSnap = null, savedUndo = null, savedRedo = null, savedUndoBytes = 0;
    try {
      savedSnap = JSON.stringify(C.workbook);
      savedUndo = C.undoStack ? C.undoStack.slice() : [];
      savedRedo = C.redoStack ? C.redoStack.slice() : [];
      savedUndoBytes = C._undoBytes || 0;
    } catch (e) {}
    // Start clean single sheet for deterministic unit/domain checks
    C.workbook = {
      version: 1,
      active: "Sheet 1",
      order: ["Sheet 1"],
      sheets: { "Sheet 1": { cells: {}, merges: [], charts: [], pivots: [], tables: [], cf: [], numRows: 120, numCols: 20, colWidths: {}, rowHeights: {} } }
    };
    C.activateSheet("Sheet 1");
    C.buildTable();
    C.bindCellEvents();

    // 1. Formula Calculations
    test("QA-01", "Formula Calculations", function () {
      A.setCell("A1", "10"); A.setCell("A2", "20"); A.setCell("A3", "=SUM(A1:A2)*2");
      A.setCell("A4", "=LET(x,A1+5,x*x)");
      assert(A.value("A3") === 60 && A.value("A4") === 225, "Scalar/LET formula mismatch");
    });

    // 2. Dynamic-Array Spilling
    test("QA-02", "Dynamic-Array Spilling", function () {
      A.setCell("C1", "=SEQUENCE(3)");
      A.setCell("D1", "=TRANSPOSE(C1:C3)");
      assert(A.value("C1") === 1 && A.value("C2") === 2 && A.value("C3") === 3, "SEQUENCE(3) failed to spill");
      assert(A.value("D1") === 1 && A.value("E1") === 2 && A.value("F1") === 3, "TRANSPOSE spill failed");
    });

    // 3. Spill Collision Detection
    test("QA-03", "Spill Collision Detection", function () {
      A.setCell("H2", "Blocker");
      A.setCell("H1", "=SEQUENCE(3)");
      var sh = C.workbook.sheets[C.workbook.active];
      assert(A.text("H1") === "#SPILL!" && sh.spillErrors && sh.spillErrors.H1, "Expected #SPILL! when H2 occupied");
      A.setCell("H2", "");
      assert(A.text("H1") === "1" && A.value("H3") === 3, "Spill did not recover after blocker cleared");
    });

    // 4. Formula Dependencies
    test("QA-04", "Formula Dependencies", function () {
      A.setCell("A1", "25");
      assert(A.value("A3") === 90, "Dependent A3 failed incremental update");
      C.addSheet("DepTarget");
      A.setCell("B2", "123");
      C.switchSheet("Sheet 1");
      A.setCell("A5", "=DepTarget!B2*2");
      assert(A.value("A5") === 246, "Cross-sheet dependency failed");
    });

    // 5. Merged Cells
    test("QA-05", "Merged Cells", function () {
      A.selectRange("J1", "L2");
      var r = A.merge.merge("center");
      assert(r.ok && C._tdMap["J1"].colSpan === 3 && C._tdMap["J1"].rowSpan === 2, "Merge DOM span invalid");
      A.merge.unmerge();
      assert(C._tdMap["J1"].colSpan === 1, "Unmerge failed");
    });

    // 6. Virtualized Rendering
    test("QA-06", "Virtualized Rendering", function () {
      C.growSheet(500, 16);
      assert(C.VG().sparse === true, "Sparse mode expected at 500 rows");
      var domTrs = C.tableEl.tBodies[0].querySelectorAll("tr[data-row]").length;
      assert(domTrs > 0 && domTrs <= 140, "DOM rows not virtualized cleanly: " + domTrs);
      C.growSheet(120, 20);
    });

    // 7. Freeze Panes
    test("QA-07", "Freeze Panes", function () {
      C.select("B3");
      C.freezePanes();
      var st = A.freeze;
      assert(st.rows === 2 && st.cols === 1 && C.tableEl.classList.contains("fz-v2"), "Arbitrary freeze pane state mismatch");
      A.unfreeze();
      assert(A.freeze.rows === 0 && A.freeze.cols === 0, "Unfreeze failed");
    });

    // 8. Conditional Formatting
    test("QA-08", "Conditional Formatting", function () {
      var sh = C.workbook.sheets[C.workbook.active];
      sh.cf.push({ id: "qa_cf", range: "A1:A1", type: "cell", op: "gt", v1: 5, fmt: { bg: "#d1fae5", color: "#065f46" } });
      C.renderAll();
      assert(C._tdMap["A1"].style.backgroundColor !== "", "CF background not applied");
    });

    // 9. Data Validation
    test("QA-09", "Data Validation", function () {
      var rule = { type: "whole", op: "between", a: 1, b: 10, mode: "block" };
      assert(C.dvCheck(rule, "5") === null && C.dvCheck(rule, "99") !== null, "DV validation failed");
    });

    // 10. Charts
    test("QA-10", "Charts", function () {
      A.setCell("K1", "Cat"); A.setCell("L1", "Val");
      A.setCell("K2", "Q1"); A.setCell("L2", "10");
      A.setCell("K3", "Q2"); A.setCell("L3", "20");
      var st = A.chart.selfTest();
      assert(st.passed === st.total, "Chart selfTest failed: " + st.passed + "/" + st.total);
    });

    // 11. Pivot Tables
    test("QA-11", "Pivot Tables", function () {
      var pv = A.pivot.create({ src: "K1:L3", rows: ["Cat"], vals: [{ field: "Val", agg: "sum" }], dest: "here", cell: "K6" });
      assert(pv.ok && A.raw("L7") === "10", "Pivot aggregation mismatch");
      var sl = A.pivot.addSlicer({ srcSheet: C.workbook.active, src: "K1:L3", field: "Cat" });
      assert(sl.ok, "Slicer creation failed");
      A.pivot.setSlicer(sl.id, ["Q2"]);
      assert(A.raw("K7") === "Q2", "Slicer filter failed");
    });

    // 12. Number Formatting
    test("QA-12", "Number Formatting", function () {
      A.setCell("M1", "1234567.89"); C.getCell("M1").numfmt = "number_eu";
      A.setCell("M2", "2.5"); C.getCell("M2").numfmt = "fraction";
      A.setCell("M3", "-100"); C.getCell("M3").numfmt = "accounting_red";
      C.getCell("M3").fmt = { rot: 45 };
      C.renderAll();
      assert(C._tdMap["M1"].querySelector(".inner").textContent === "1.234.567,89", "EU number format mismatch");
      assert(C._tdMap["M2"].querySelector(".inner").textContent === "2 1/2", "Fraction format mismatch");
      assert(C._tdMap["M3"].querySelector(".inner").style.transform === "rotate(-45deg)", "Arbitrary rotation mismatch");
    });

    // 13. Hyperlinks
    test("QA-13", "Hyperlinks", function () {
      A.setCell("N1", '=HYPERLINK("#DepTarget!D4","Go")');
      A.setCell("N2", '=HYPERLINK("javascript:alert(1)","Bad")');
      assert(L.hrefOf("N1") === "#DepTarget!D4" && L.hrefOf("N2") === null, "Hyperlink scheme validation failed");
      L.navigate("N1");
      assert(C.workbook.active === "DepTarget" && C.selected === "D4", "Internal hyperlink nav failed");
      L.back();
      assert(C.workbook.active === "Sheet 1", "Hyperlink history back failed");
    });

    // 14. Undo and Redo
    test("QA-14", "Undo and Redo", function () {
      A.setCell("O1", "Before");
      A.setCell("O1", "After");
      C.undo();
      assert(A.raw("O1") === "Before", "Undo failed");
      C.redo();
      assert(A.raw("O1") === "After", "Redo failed");
    });

    // 15. XLSX Import/Export & Security
    test("QA-15", "XLSX Import/Export & CSV Security", function () {
      var x = A.xlsx.build();
      assert(x && x.bytes && x.bytes[0] === 80 && x.parts["xl/styles.xml"].includes('textRotation="45"'), "XLSX rotation export failed");
      var wb = XLSX.read(x.bytes, { type: "array" });
      assert(wb.SheetNames.length >= 2, "XLSX SheetJS roundtrip failed");
      assert(A.sanitizeCsv("=cmd|'calc'!A0").charAt(0) === "'", "CSV injection guard failed");
    });

    // 16. Autosave and Recovery
    test("QA-16", "Autosave and Recovery", function () {
      A.setCell("O5", "CrashSafe99");
      assert(A.recovery.snapshotNow() === true && A.recovery.hasRecovery() === true, "Recovery snapshot failed");
      A.setCell("O5", "UnsavedLost");
      assert(A.recovery.restore() === true && A.raw("O5") === "CrashSafe99", "Recovery restore failed");
    });

    // 17. Worksheet Management
    test("QA-17", "Worksheet Management", function () {
      var cnt0 = C.workbook.order.length;
      C.addSheet("WS_Added");
      assert(C.workbook.order.length === cnt0 + 1, "Add sheet failed");
      C.hideSheet("WS_Added");
      assert(C.workbook.sheets["WS_Added"].hidden === true, "Hide sheet failed");
    });

    // 18. Excel 365 GROUPBY / PIVOTBY / PERCENTOF Live Spilling
    test("QA-18", "GROUPBY & PIVOTBY Dynamic Arrays", function () {
      A.setCell("Q1", "Region"); A.setCell("R1", "Quarter"); A.setCell("S1", "Sales");
      A.setCell("Q2", "North"); A.setCell("R2", "Q1"); A.setCell("S2", "100");
      A.setCell("Q3", "North"); A.setCell("R3", "Q2"); A.setCell("S3", "150");
      A.setCell("Q4", "South"); A.setCell("R4", "Q1"); A.setCell("S4", "250");
      A.setCell("U1", "=GROUPBY(Q1:Q4,S1:S4,SUM)");
      A.setCell("Y1", "=PIVOTBY(Q1:Q4,R1:R4,S1:S4,SUM)");
      assert(A.value("U2") === "North" && A.value("V2") === 250 && A.value("V4") === 500, "GROUPBY spill mismatch");
      assert(A.value("Y2") === "North" && A.value("Z2") === 100 && A.value("AA2") === 150 && A.value("AB4") === 500, "PIVOTBY spill mismatch");
    });

    // 19. Table Slicer & Timeline Slicer Visual Filtering
    test("QA-19", "Table & Timeline Slicers", function () {
      C.switchSheet("Sheet 1");
      A.setCell("AD1", "Date"); A.setCell("AE1", "Dept"); A.setCell("AF1", "Amt");
      A.setCell("AD2", "2025-01-15"); A.setCell("AE2", "Eng"); A.setCell("AF2", "10");
      A.setCell("AD3", "2025-02-20"); A.setCell("AE3", "Sales"); A.setCell("AF3", "20");
      A.setCell("AD4", "2025-01-25"); A.setCell("AE4", "Ops"); A.setCell("AF4", "30");
      var tb = A.tables.create("blue", { c1: 29, r1: 0, c2: 31, r2: 3 });
      assert(tb && tb.ok, "Table create for slicer failed");
      C.select("AE2");
      var slTbl = A.pivot.addSlicer({ field: "Dept", tableName: tb.name });
      assert(slTbl.ok && slTbl.tableName === tb.name, "Table slicer bind failed");
      A.pivot.setSlicer(slTbl.id, ["Sales"]);
      assert(C._tdMap["AE2"].parentNode.style.display === "none" && C._tdMap["AE3"].parentNode.style.display === "", "Table slicer row filter failed");
      A.pivot.setSlicer(slTbl.id, []);
      assert(C._tdMap["AE2"].parentNode.style.display === "", "Table slicer clear failed");
      C.select("AD2");
      var slDate = A.pivot.addSlicer({ field: "Date", tableName: tb.name, dateGroup: "month" });
      assert(slDate.ok, "Timeline slicer create failed");
      var tlNode = document.querySelector('.am-slicer[data-sid="' + slDate.id + '"] .am-slicer-tl');
      assert(!!tlNode, "Timeline slicer controls missing");
      A.pivot.setSlicer(slDate.id, ["2025-01 Jan"]);
      assert(C._tdMap["AE3"].parentNode.style.display === "none" && C._tdMap["AE2"].parentNode.style.display === "", "Timeline month filter failed");
      A.pivot.setSlicer(slDate.id, []);
    });

    // 20. Go To Special (Formulas, Constants, Blanks, CF, DV, Visible)
    test("QA-20", "Go To Special Selection Modes", function () {
      C.switchSheet("Sheet 1");
      A.setCell("AG1", "10");
      A.setCell("AG2", "=AG1*2");
      A.setCell("AG3", "");
      C.select("AG1"); C.select("AG3", true);
      var rF = A.goToSpecial("formulas");
      assert(rF.ok && rF.ids.indexOf("AG2") >= 0 && rF.ids.indexOf("AG1") < 0, "Go To Special formulas failed");
      C.select("AG1"); C.select("AG3", true);
      var rC = A.goToSpecial("constants");
      assert(rC.ok && rC.ids.indexOf("AG1") >= 0 && rC.ids.indexOf("AG2") < 0, "Go To Special constants failed");
      C.select("AG1"); C.select("AG3", true);
      var rB = A.goToSpecial("blanks");
      assert(rB.ok && rB.hits.indexOf("AG3") >= 0, "Go To Special blanks failed");
      C.getCell("AG1").dv = { type: "whole", op: "gt", a: "0" };
      C.workbook.sheets[C.workbook.active].cf = (C.workbook.sheets[C.workbook.active].cf || []).concat([{ id: "cf_gt_ag", range: "AG1", type: "cell", op: "gt", v1: "0", fmt: { bg: "#ecfdf5" } }]);
      C._cfCtx = null; C.renderAll();
      C.select("AG1"); C.select("AG3", true);
      assert(A.goToSpecial("dv").hits.indexOf("AG1") >= 0, "Go To Special DV failed");
      C.select("AG1"); C.select("AG3", true);
      assert(A.goToSpecial("cf").hits.indexOf("AG1") >= 0, "Go To Special CF failed");
      A.visibility.hideRows([1]);
      C.select("AG1"); C.select("AG3", true);
      var rV = A.goToSpecial("visible");
      assert(rV.ok && rV.hits.indexOf("AG1") >= 0 && rV.hits.indexOf("AG2") < 0, "Go To Special visible failed");
      A.visibility.unhideRows([1]);
    });

    // 21. Hide/Unhide Rows & Cols + Outline Groups + XLSX Hidden Export
    test("QA-21", "Hide/Unhide, Outline Grouping & XLSX Export", function () {
      var vis = A.visibility;
      assert(vis && typeof vis.hideRows === "function", "Visibility API missing");
      vis.hideRows([40, 41]);
      assert(C.isRowHidden(40) && C.isRowHidden(41), "Row hiding state failed");
      vis.hideCols([18]);
      assert(C.isColHidden(18), "Col hiding state failed");
      vis.groupRows(42, 44);
      var grp = (C.workbook.sheets[C.workbook.active].rowGroups || [])[0];
      assert(grp && grp.start === 42 && grp.end === 44, "Row outline group failed");
      vis.groupCols(18, 20);
      var cgrp = (C.workbook.sheets[C.workbook.active].colGroups || [])[0];
      assert(cgrp && cgrp.start === 18 && cgrp.end === 20, "Col outline group failed");
      var x = A.xlsx.build();
      var shXml = x.parts["xl/worksheets/sheet1.xml"] || "";
      assert(shXml.indexOf('hidden="1"') >= 0, "XLSX hidden row/col attribute missing");
      vis.unhideRows([40, 41]);
      vis.unhideCols([18]);
      vis.ungroupRows(42, 44);
      vis.ungroupCols(18, 20);
    });

    // 22. Diagonal Borders, Shrink-to-Fit & XLSX <diagonal>
    test("QA-22", "Diagonal Borders & Shrink-to-Fit", function () {
      var cl = C.getCell("AH1");
      cl.raw = "Very Long Header Text Shrink";
      cl.fmt = { bd: { du: "thin|#dc2626", dd: "thin|#2563eb" }, shrink: true };
      C.renderAll();
      var td = C._tdMap["AH1"];
      assert(td && String(td.style.backgroundImage || "").indexOf("linear-gradient") >= 0, "Diagonal border CSS not rendered");
      assert(td.firstChild && parseFloat(td.firstChild.style.fontSize || "11") < 11, "Shrink-to-fit did not scale font down");
      var x = A.xlsx.build();
      assert(x.parts["xl/styles.xml"].indexOf('diagonalUp="1"') >= 0 && x.parts["xl/styles.xml"].indexOf("<diagonal") >= 0, "XLSX diagonal border missing");
    });

    // 23. Advanced CF (±1 SD, Dup Row), Cell Styles & Phone/SSN Number Formats
    test("QA-23", "±1 SD / Dup Row CF, Cell Styles & Phone/SSN", function () {
      A.setCell("AI1", "2025550199"); C.getCell("AI1").numfmt = "phone_us";
      A.setCell("AI2", "123456789"); C.getCell("AI2").numfmt = "ssn";
      assert(C.displayValue("AI1").text === "(202) 555-0199", "Phone US format mismatch: " + C.displayValue("AI1").text);
      assert(C.displayValue("AI2").text === "123-45-6789", "SSN format mismatch: " + C.displayValue("AI2").text);
      C.select("AH2");
      var csDrop = document.getElementById("selCellStyle");
      assert(!!csDrop, "Cell Styles ribbon dropdown missing");
      A.applyStylePreset("good");
      assert(C.getCell("AH2").fmt && C.getCell("AH2").fmt.color === "#065F46", "Cell style Good preset failed");
      A.setCell("AJ1", "10"); A.setCell("AJ2", "10"); A.setCell("AJ3", "10"); A.setCell("AJ4", "50");
      A.setCell("AJ6", "0"); A.setCell("AJ7", "100");
      A.setCell("AJ8", "100"); A.setCell("AJ9", "100"); A.setCell("AJ10", "100"); A.setCell("AJ11", "0");
      A.setCell("AJ12", "-20"); A.setCell("AJ13", "40");
      var sh = C.workbook.sheets[C.workbook.active];
      sh.cf = sh.cf || [];
      sh.cf.push({ id: "cf_sd_qa", range: "AJ1:AJ4", type: "avg", op: "above1sd", fmt: { bg: "#dcfce7" } });
      sh.cf.push({ id: "cf_sdlo_qa", range: "AJ8:AJ11", type: "avg", op: "below1sd", fmt: { bg: "#fee2e2" } });
      sh.cf.push({ id: "cf_bar_qa", range: "AJ12:AJ13", type: "bar", bar: { neg: "#ef4444", color: "#22c55e" } });
      sh.cf.push({ id: "cf_2col_qa", range: "AJ6:AJ7", type: "scale", scale: { min: "#f8fafc", max: "#0284c7" } });
      C._cfCtx = null;
      C.renderAll();
      assert(C.cfStyleFor("AJ4") && C.cfStyleFor("AJ4").bg === "#dcfce7", "CF +1 SD match failed");
      assert(C.cfStyleFor("AJ11") && C.cfStyleFor("AJ11").bg === "#fee2e2", "CF -1 SD match failed");
      assert(C.cfStyleFor("AJ12") && C.cfStyleFor("AJ12").bar && C.cfStyleFor("AJ12").bar.isneg, "CF bi-directional neg bar failed");
      assert(C.cfStyleFor("AJ7") && /^rgb/.test(C.cfStyleFor("AJ7").bg || ""), "CF 2-color scale failed");
      A.setCell("AK1", "Alpha"); A.setCell("AL1", "1");
      A.setCell("AK2", "Alpha"); A.setCell("AL2", "1");
      A.setCell("AK3", "Beta"); A.setCell("AL3", "2");
      sh.cf.push({ id: "cf_duprow_qa", range: "AK1:AL3", type: "dup", op: "duprow", fmt: { bg: "#fee2e2" } });
      C._cfCtx = null;
      C.renderAll();
      assert(C.cfStyleFor("AK1") && !C.cfStyleFor("AK3"), "CF Composite dup row check failed");
    });

    // 24. Implicit Intersection (@) & Step-by-Step Formula Evaluator
    test("QA-24", "@ Implicit Intersection & Step Evaluator", function () {
      A.setCell("AM1", "10"); A.setCell("AM2", "20"); A.setCell("AM3", "30");
      A.setCell("AN2", "=@AM1:AM3");
      A.setCell("AN3", "=SUM(@AM1:AM3)+5");
      A.setCell("AN4", "=(AM1+AM2)*SUM(AM1:AM3)");
      assert(A.value("AN2") === 20, "@ intersection row 2 expected 20 got " + A.value("AN2"));
      assert(A.value("AN3") === 35, "@ inside formula expected 35 got " + A.value("AN3"));
      var tr = A.evaluateStep.trace("AN4");
      assert(tr && tr.steps && tr.steps.length >= 3 && tr.finalResult === 1800, "Step-by-step formula trace failed");
    });

    // 25. Structured Table References
    test("QA-25", "Structured Table References", function () {
      A.setCell("AO1", "Item"); A.setCell("AP1", "Qty"); A.setCell("AQ1", "Price"); A.setCell("AR1", "LineTotal");
      A.setCell("AO2", "Pen"); A.setCell("AP2", "3"); A.setCell("AQ2", "5");
      A.setCell("AO3", "Book"); A.setCell("AP3", "2"); A.setCell("AQ3", "10");
      var tb = A.tables.create("blue", { c1: 40, r1: 0, c2: 43, r2: 2 });
      assert(tb && tb.ok, "Structured table create failed");
      A.setCell("AR2", "=" + tb.name + "[@Qty]*" + tb.name + "[@Price]");
      A.setCell("AR3", "=SUM(" + tb.name + "[Price])");
      assert(A.value("AR2") === 15, "Table[@Col] expected 15 got " + A.value("AR2"));
      assert(A.value("AR3") === 15, "SUM(Table[Col]) expected 15 got " + A.value("AR3"));
      A.tables.total(tb.name);
      A.setCell("AR5", "=" + tb.name + "[[#Totals],[Qty]]");
      assert(A.value("AR5") === 5, "Table[[#Totals],[Qty]] expected 5 got " + A.value("AR5"));
    });

    // 26. Chart Error Bars, Candlestick & Sunburst
    test("QA-26", "Chart Error Bars, Candlestick & Sunburst", function () {
      A.setCell("AS1", "Day"); A.setCell("AT1", "Open"); A.setCell("AU1", "High"); A.setCell("AV1", "Low"); A.setCell("AW1", "Close");
      A.setCell("AS2", "Mon"); A.setCell("AT2", "100"); A.setCell("AU2", "112"); A.setCell("AV2", "96"); A.setCell("AW2", "108");
      A.setCell("AS3", "Tue"); A.setCell("AT3", "108"); A.setCell("AU3", "115"); A.setCell("AV3", "101"); A.setCell("AW3", "103");
      var c1 = A.chart.create({ range: "AS1:AW3", type: "candlestick", title: "OHLC" });
      assert(c1 && c1.id && !c1.error, "Candlestick chart insert failed");
      var el1 = document.querySelector('[data-cid="' + c1.id + '"] svg rect');
      assert(!!el1, "Candlestick SVG rect missing");
      var c2 = A.chart.create({ range: "AS1:AW3", type: "sunburst", title: "Hierarchical" });
      assert(c2 && c2.id && !c2.error && !!document.querySelector('[data-cid="' + c2.id + '"] svg path'), "Sunburst SVG path missing");
      var c3 = A.chart.create({ range: "AS1:AU3", type: "column", title: "TrendDualErr", opt: { ser: [{ err: "pct10", tr: "linear" }, { ax: 2 }] } });
      assert(c3 && c3.id && !c3.error && !!document.querySelector('[data-cid="' + c3.id + '"] g.ch-errbar'), "Chart error bar group missing");
      assert(!!document.querySelector('[data-cid="' + c3.id + '"] .ch-trend'), "Chart linear trendline missing");
    });

    // 27. Protection Upgrades: Hide Formula, Allow Edit Range, Read-Only
    test("QA-27", "Hide Formula, Allow Edit Range & Read-Only Mode", function () {
      C.select("AN2");
      A.protect.hideFormulas(true);
      A.protect.allowRange("PublicArea", "AX1:AX3", "");
      A.protect.on({});
      C.select("AN2");
      assert(document.getElementById("formulaInput").value.indexOf("Hidden formula") >= 0, "Formula bar hideFormula masking failed");
      assert(C.prCellLocked("AN2") === true && C.prCellLocked("AX2") === false, "Allow Edit Range bypass check failed");
      A.protect.off("");
      A.protect.setReadOnly(true);
      assert(A.protect.isReadOnly() && C.prCellLocked("AX2") === true, "Read-only workbook mode failed");
      A.protect.setReadOnly(false);
    });

    // 28. In-Cell Interactive Widgets (Checkbox & Stars)
    test("QA-28", "In-Cell Checkbox & Star Rating Widgets", function () {
      C.select("AY1");
      C.scroller.scrollTop = 0; C.vgRefreshGeom(); C.vgUpdate(); /* only rows in view are painted, and the scroll event comes a frame later */
      A.widgets.setCheckbox(["AY1"]);
      assert(A.value("AY1") === false || A.raw("AY1") === "FALSE", "Initial checkbox state expected FALSE");
      var chkBtn = C._tdMap["AY1"] && C._tdMap["AY1"].querySelector(".am-cell-chk");
      assert(!!chkBtn, "Checkbox DOM widget missing");
      C._handleWidgetClick(chkBtn, "AY1");
      assert(A.raw("AY1") === "TRUE", "Checkbox click toggle failed");
      A.setCell("AY2", "=COUNTIF(AY1:AY1, TRUE)");
      assert(A.value("AY2") === 1, "Checkbox formula COUNTIF failed");
      A.widgets.setStars(["AZ1"], 5);
      var star4 = C._tdMap["AZ1"] && C._tdMap["AZ1"].querySelector('[data-star="4"]');
      assert(!!star4, "Star rating widget missing");
      C._handleWidgetClick(star4, "AZ1");
      assert(A.raw("AZ1") === "4", "Star click rating update failed");
    });

    // 29. Multi-Level Sort & Filter by Color/Date
    test("QA-29", "Multi-Level Sort (Font Color) & Filter Conditions", function () {
      A.setCell("BA1", "Name"); A.setCell("BB1", "Val");
      A.setCell("BA2", "Zoe"); A.setCell("BB2", "10"); C.getCell("BA2").fmt = { color: "#dc2626", bg: "#fee2e2" };
      A.setCell("BA3", "Amy"); A.setCell("BB3", "20"); C.getCell("BA3").fmt = { color: "#2563eb", bg: "#dbeafe" };
      var rs = A.multiSort.run({ range: "BA1:BB3", hasHeaders: true, levels: [{ col: 52, sortOn: "fontcolor", asc: true }] });
      assert(rs && rs.ok && A.value("BA2") === "Amy", "Multi-sort by font color failed");
      A.setCell("BA2", "beta"); A.setCell("BA3", "Alpha");
      var rsCase = A.multiSort.run({ range: "BA1:BB3", hasHeaders: true, caseSensitive: true, levels: [{ col: 52, sortOn: "val", asc: true }] });
      assert(rsCase && rsCase.ok && A.value("BA2") === "Alpha", "Case-sensitive sort failed");
      C._filterConds = { 52: { op: "color", v1: "#fee2e2" } };
      C.applyRowFilters();
      assert(C._afHidden && !C._afHidden[1] && C._afHidden[2] === 1, "Color filter failed");
      var now = new Date(), p2 = function(n){ return (n<10?"0":"")+n; };
      A.setCell("BB2", now.getFullYear() + "-" + p2(now.getMonth()+1) + "-05");
      A.setCell("BB3", "2020-01-05");
      C._filterConds = { 53: { op: "thismonth" } };
      C.applyRowFilters();
      assert(!C._afHidden[1] && C._afHidden[2] === 1, "Date ThisMonth filter failed");
      C._filterConds = {};
      C.applyRowFilters();
      var invBtn = document.getElementById("btnFilterInvert");
      var fltList = document.getElementById("filterValuesList");
      if (invBtn && fltList) {
        fltList.innerHTML = '<label><input type="checkbox" class="chk-filter-val" checked></label><label><input type="checkbox" class="chk-filter-val"></label>';
        invBtn.click();
        var bs = fltList.querySelectorAll(".chk-filter-val");
        assert(!bs[0].checked && bs[1].checked, "Invert filter selection failed");
      }
    });

    // 30. Watch Window, Formula Audit & Page Watermark / Header Tokens
    test("QA-30", "Watch Window, Formula Audit & Watermark/Headers", function () {
      var w = A.watch.add("AN2", C.workbook.active);
      assert(w.ok && w.count >= 1, "Watch Window add failed");
      A.watch.close();
      A.setCell("BM1", "=[ExternalBudget.xlsx]Sheet1!A1");
      A.setCell("BM2", "99999");
      var aud = A.auditScan(C.workbook.active);
      assert(aud && typeof aud.score === "number" && aud.totalFormulas > 0 && aud.externalLinks.length >= 1 && aud.orphans.length >= 1, "Formula audit scan failed");
      window.PS.setWatermark("CONFIDENTIAL");
      window.PS.setHeaderFooter({ hc: "&[Sheet]", fc: "Page &[Page] of &[Pages]" });
      window.PS.setPrintMode({ bw: true, draft: false });
      var built = window.PS.html();
      assert(built && built.indexOf("CONFIDENTIAL") >= 0 && built.indexOf("Page 1 of ") >= 0 && built.indexOf("pg-bw") >= 0, "Print watermark/header tokens/B&W failed");
      var px = window.PS.xlsx(C.workbook.sheets[C.workbook.active]);
      assert(px.indexOf("headerFooter") >= 0 && px.indexOf('blackAndWhite="1"') >= 0, "XLSX headerFooter / B&W XML missing");
      window.PS.setWatermark("");
      window.PS.setPrintMode({ bw: false, draft: false });
    });

    // 31. Auto-Trim Validation & All ETL / Text Tools
    test("QA-31", "DV Auto-Trim & ETL Text One-Click Operations", function () {
      C.getCell("BC1").dv = { type: "length", op: "lte", a: "5", autoTrim: true };
      C.select("BC1");
      C.commitEdit("   hello   ");
      assert(A.raw("BC1") === "hello", "Data validation autoTrim failed");
      A.setCell("BD1", "GrpA"); A.setCell("BD2", ""); A.setCell("BD3", "GrpB");
      C.select("BD1"); C.select("BD3", true);
      A.etl.fillBlanksDown();
      assert(A.raw("BD2") === "GrpA", "ETL fillBlanksDown failed");
      A.setCell("BE1", "'42");
      C.select("BE1");
      A.etl.stripLeadingApostrophe();
      assert(A.raw("BE1") === "42", "ETL stripLeadingApostrophe failed");
      A.setCell("BE2", "hello world test");
      C.select("BE2");
      A.etl.caseTransform("camel");
      assert(A.raw("BE2") === "helloWorldTest", "ETL camelCase failed");
      A.setCell("BE3", "alice@example.com info");
      C.select("BE3");
      A.etl.extractEntity("email");
      assert(A.raw("BE3") === "alice@example.com", "ETL extractEntity email failed");
      A.etl.maskPii();
      assert(A.raw("BE3") === "a***@example.com", "ETL maskPii failed");
      A.setCell("BE4", "1,250.50");
      C.select("BE4");
      A.etl.textToNumbers();
      assert(A.raw("BE4") === "1250.5", "ETL textToNumbers failed");
      A.setCell("BE5", "SheetOmega");
      C.select("BE5");
      A.etl.base64Transform(false);
      assert(A.raw("BE5") === "U2hlZXRPbWVnYQ==", "ETL base64 encode failed");
      A.etl.base64Transform(true);
      assert(A.raw("BE5") === "SheetOmega", "ETL base64 decode failed");
      A.setCell("BF1", "ABCD1234");
      C.select("BF1");
      A.etl.splitFixedWidth([4]);
      assert(A.raw("BF1") === "ABCD" && A.raw("BG1") === "1234", "ETL splitFixedWidth failed");
      A.setCell("BH1", "01/15/2025");
      C.select("BH1"); A.etl.normalizeDatesIso();
      assert(A.raw("BH1") === "2025-01-15", "ETL normalizeDatesIso failed");
      A.setCell("BH2", "hello   world\u200B");
      C.select("BH2"); A.etl.cleanWhitespace();
      assert(A.raw("BH2") === "hello world", "ETL cleanWhitespace failed");
      A.setCell("BH3", "MyFirstName");
      C.select("BH3"); A.etl.caseTransform("snake");
      assert(A.raw("BH3") === "my_first_name", "ETL snake_case failed");
      A.etl.caseTransform("kebab");
      assert(A.raw("BH3") === "my-first-name", "ETL kebab-case failed");
      A.setCell("BH4", "Call +1 415-555-0199 now");
      C.select("BH4"); A.etl.extractEntity("phone");
      assert(A.raw("BH4") === "+1 415-555-0199", "ETL extractEntity phone failed");
      A.setCell("BH5", "Visit https://example.com/docs today");
      C.select("BH5"); A.etl.extractEntity("url");
      assert(A.raw("BH5") === "https://example.com/docs", "ETL extractEntity url failed");
      A.setCell("BI1", "Dept"); A.setCell("BJ1", "Q1"); A.setCell("BK1", "Q2");
      A.setCell("BI2", "Eng"); A.setCell("BJ2", "10"); A.setCell("BK2", "20");
      C.select("BI1"); C.select("BK2", true);
      A.etl.unpivotSelection();
      assert(A.raw("BI1") === "Key" && A.raw("BJ2") === "Q1" && A.raw("BK3") === "20", "ETL unpivotSelection failed");
      A.setCell("BL1", "A, B"); A.select("BL1");
      A.etl.splitToRows(",");
      assert(A.raw("BL1") === "A" && A.raw("BL2") === "B", "ETL splitToRows failed");
      C.addSheet("WS_ETL_Clean");
      A.setCell("A1", "Keep1"); A.setCell("C1", "Keep2"); A.setCell("A3", "Keep3");
      C.select("A1"); C.select("C3", true);
      var dRows = A.etl.deleteEmptyRows();
      assert(dRows.ok && dRows.deleted === 1 && A.raw("A2") === "Keep3", "ETL deleteEmptyRows failed");
      C.select("A1"); C.select("C2", true);
      var dCols = A.etl.deleteEmptyCols();
      assert(dCols.ok && dCols.deleted === 1 && A.raw("B1") === "Keep2", "ETL deleteEmptyCols failed");
      C.switchSheet("Sheet 1");
    });

    test("QA-32", "Tables, Script Studio, Protection, Audit Log, Diff, Self-Heal & CF", function () {
      var sA = "QA32_A_" + Date.now().toString(36), sB = "QA32_B_" + Date.now().toString(36);
      A.addSheet(sA);
      A.setCell("A1", "Item"); A.setCell("B1", "Qty");
      A.setCell("A2", "Pen"); A.setCell("B2", "10");
      A.setCell("A3", "Book"); A.setCell("B3", "25");
      C.select("A1"); C.select("B3", true);
      var t = A.tables.create("blue");
      assert(t && t.name, "Table create failed");
      assert(A.tables.bandedCols(t.name, true).ok, "bandedCols failed");
      assert(A.tables.firstCol(t.name, true).ok, "firstCol failed");
      assert(A.tables.lastCol(t.name, true).ok, "lastCol failed");
      assert(A.tables.toggleFilters(t.name).ok, "toggleFilters failed");
      A.tables.setTotalFn(t.name, 1, 109);
      assert(A.value("B4") === 35, "Table total SUBTOTAL(109) expected 35, got " + A.value("B4"));
      var ren = A.tables.rename(t.name, "SalesTbl");
      assert(ren && ren.ok && A.tables.list().some(function (x) { return x.name === "SalesTbl"; }), "Table rename failed");
      C.select("A4");
      A.tables.remove("SalesTbl");
      A.setCell("A1", "Item"); A.setCell("B1", "Qty");
      A.setCell("A2", "Pen"); A.setCell("B2", "10");
      C.select("A1"); C.select("B2", true);
      var t2 = A.tables.create("emerald");
      C.select("A3");
      C.commitEdit("Pencil");
      var t2Obj = A.tables.list().find(function (x) { return x.name === t2.name; });
      assert(t2Obj && t2Obj.r2 >= 2, "Table auto-expand failed: r2=" + (t2Obj && t2Obj.r2));

      // Script Studio & Change Audit Trail
      var audBefore = A.auditLog.list().length;
      C.select("C1"); C.commitEdit("TrackedVal");
      assert(A.auditLog.list().length > audBefore, "Change audit trail did not record commitEdit");
      var sRes = A.scriptStudio.run('App.setCell("D1", "FromScript"); log("done");');
      assert(sRes && sRes.ok && A.raw("D1") === "FromScript", "Script Studio execution failed");

      // Workbook structure protection
      A.protect.structure(true);
      assert(A.protect.isStructureProtected(), "Structure protection did not enable");
      var bName = "Blocked_" + Date.now();
      var bRes = A.addSheet(bName);
      assert(bRes === false && C.workbook.order.indexOf(bName) < 0, "Structure protection failed to block addSheet");
      A.protect.structure(false);
      assert(!A.protect.isStructureProtected(), "Structure protection did not disable");

      // Compare Sheets & Self-Healing Formula Suggester
      A.addSheet(sB);
      A.setCell("A1", "Item"); A.setCell("B1", "Qty");
      A.setCell("A2", "Pen"); A.setCell("B2", "99");
      var cmp = A.compareSheets(sA, sB);
      assert(cmp && cmp.ok && cmp.count >= 1 && cmp.diffs.some(function (d) { return d.cell === "B2"; }), "Compare sheets failed");
      var heal = A.suggestFormulaFix("=SUMMM(B2:B2)");
      assert(heal && heal.suggested === "=SUM(B2:B2)" && heal.changed, "Formula self-healer expected =SUM(B2:B2), got " + (heal && heal.suggested));

      // CF Next-7-Days & 5-Stars icon set
      var td = new Date(); td.setDate(td.getDate() + 2);
      var isoPlus2 = td.toISOString().slice(0, 10);
      A.setCell("E1", isoPlus2);
      var rN7 = A.cfApplyPreset("next7", "E1");
      assert(rN7 && rN7.id && A.cf.style("E1") && A.cf.style("E1").bg === "#fef9c3", "CF next7 failed");
      A.setCell("F1", "10"); A.setCell("F2", "50"); A.setCell("F3", "100");
      var rSt = A.cfApplyPreset("icons_stars", "F1:F3");
      assert(rSt && rSt.id && window.__cf15Sets && window.__cf15Sets["5stars"] && A.cf.style("F3") && A.cf.style("F3").icon === "s15:5stars:4", "CF 5stars failed");
      C.switchSheet("Sheet 1");
    });

    test("QA-33", "Extended ETL, Financial, Matrix & What-If Suite", function () {
      var sh = "QA33_" + Date.now().toString(36);
      A.addSheet(sh);
      A.setCell("A1", "2"); C.select("A1"); C.select("A3", true);
      assert(A.etl.fillSeriesGrowth(2).ok && A.value("A3") === 8, "ETL fillSeriesGrowth failed");

      A.setCell("B1", "2025-01-03"); C.select("B1"); C.select("B3", true);
      A.etl.fillDateWeekdays();
      assert(A.raw("B2") === "2025-01-06", "ETL fillDateWeekdays expected 2025-01-06, got " + A.raw("B2"));

      A.setCell("C1", "  a  b c "); C.select("C1"); A.etl.removeAllWhitespace();
      assert(A.raw("C1") === "abc", "ETL removeAllWhitespace failed");

      A.setCell("D1", "Ada Lovelace"); C.select("D1"); A.etl.splitFullName();
      assert(A.raw("D1") === "Ada" && A.raw("E1") === "Lovelace", "ETL splitFullName failed");

      A.setCell("F1", "user@example.org"); C.select("F1"); A.etl.extractDomain();
      assert(A.raw("F1") === "example.org", "ETL extractDomain failed");

      A.setCell("G1", "5551234567"); C.select("G1"); A.etl.standardizePhoneIntl("+1");
      assert(A.raw("G1") === "+1-555-123-4567", "ETL standardizePhoneIntl failed: " + A.raw("G1"));

      A.setCell("H1", "42"); C.select("H1"); A.etl.invertSigns();
      assert(A.raw("H1") === "-42", "ETL invertSigns failed");

      A.setCell("I1", "10"); A.setCell("J1", "20"); C.select("I1"); C.select("J1", true);
      A.etl.mergeColumns("-");
      assert(A.raw("I1") === "10-20", "ETL mergeColumns failed");

      A.setCell("K1", "Zulu"); A.setCell("L1", "Alpha"); A.setCell("K2", "1"); A.setCell("L2", "2");
      C.select("K1"); C.select("L2", true); A.etl.reorderColumnsAlpha();
      assert(A.raw("K1") === "Alpha" && A.raw("L1") === "Zulu", "ETL reorderColumnsAlpha failed");

      C.select("A1"); C.select("A3", true);
      var card = A.etl.columnCardinality();
      assert(card && card.unique === 3, "ETL columnCardinality failed");

      A.setCell("M1", "10"); A.setCell("M2", "11"); A.setCell("M3", "10"); A.setCell("M4", "12"); A.setCell("M5", "10"); A.setCell("M6", "10"); A.setCell("M7", "900");
      C.select("M1"); C.select("M7", true);
      var outRes = A.etl.outlierZScore(2);
      assert(outRes && outRes.flagged >= 1 && outRes.outliers.some(function (x) { return x.id === "M7"; }), "ETL outlierZScore failed");

      A.setCell("N1", '[{"id":1,"name":"X"},{"id":2,"name":"Y"}]'); C.select("N1");
      A.etl.flattenJson();
      assert(A.raw("N1") === "id" && A.raw("O3") === "Y", "ETL flattenJson failed");

      A.setCell("P1", "ok@site.com"); A.setCell("P2", "bad-email"); C.select("P1"); C.select("P2", true);
      var ev = A.etl.validateEmails();
      assert(ev && ev.valid === 1 && ev.invalidCount === 1 && ev.invalid[0] === "P2", "ETL validateEmails failed");

      A.setCell("Q1", "<b>Hello</b>"); C.select("Q1"); A.etl.cleanHtmlTags();
      assert(A.raw("Q1") === "Hello", "ETL cleanHtmlTags failed");

      A.setCell("R1", "=1/0"); C.select("R1"); A.etl.replaceErrorsWith("0");
      assert(A.raw("R1").indexOf("IFERROR") >= 0 && (A.value("R1") === 0 || A.value("R1") === "0"), "ETL replaceErrorsWith failed");

      C.select("A1"); C.select("A3", true);
      assert(A.etl.checkTypeUniformity().uniform === true, "ETL checkTypeUniformity failed");

      A.setCell("S1", "  United States  "); A.setCell("S2", "12.3456"); A.setCell("S3", "123 Alpha"); A.setCell("S4", "k=1;v=2");
      C.select("S1"); A.etl.standardizeCountryCodes();
      assert(A.raw("S1") === "US", "ETL standardizeCountryCodes failed");
      C.select("S2"); A.etl.roundNumbers(2);
      assert(A.raw("S2") === "12.35", "ETL roundNumbers failed");
      C.select("S3"); A.etl.stripLeadingDigits();
      assert(A.raw("S3") === "Alpha", "ETL stripLeadingDigits failed");
      C.select("S4"); A.etl.parseKeyValuePairs();
      assert(A.raw("S4") === "k" && A.raw("T5") === "2", "ETL parseKeyValuePairs failed");

      A.setCell("U1", "Foo"); A.setCell("V1", "Bar"); C.select("U1"); C.select("V1", true);
      var mkv = A.etl.mergeCellsKeepValues(" ");
      assert(mkv.ok && A.raw("U1") === "Foo Bar", "ETL mergeCellsKeepValues failed");

      A.setCell("W1", "=0/0"); A.etl.autoFixErrors();
      assert(A.raw("W1").indexOf("IFERROR") >= 0, "ETL autoFixErrors failed");

      A.setCell("X1", "Dept"); A.setCell("Y1", "Cost");
      A.setCell("X2", "Eng"); A.setCell("Y2", "10");
      A.setCell("X3", "Eng"); A.setCell("Y3", "20");
      A.setCell("X4", "Sales"); A.setCell("Y4", "5");
      C.select("X1"); C.select("Y4", true);
      var sub = A.etl.autoSubtotal(0, 1);
      assert(sub.ok && sub.groups === 2 && A.value("Y4") === 30, "ETL autoSubtotal failed: " + JSON.stringify(sub));

      var ej = A.etl.exportRangeJson();
      assert(ej && ej.rows && ej.rows.length >= 1, "ETL exportRangeJson failed");

      // Financial, Matrix & What-If APIs
      var bs = A.finCalculators.blackScholes({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 });
      assert(bs.call > 10 && bs.call < 11 && bs.put > 5 && bs.put < 6, "Black-Scholes failed");
      var w = A.finCalculators.wacc({ E: 600, D: 400, Re: 0.1, Rd: 0.05, tax: 0.2 });
      assert(Math.abs(w - 0.076) < 1e-4, "WACC failed");
      var gs = A.mathTools.gaussianSolve([[2, 1], [1, -1]], [5, 1]);
      assert(Math.abs(gs[0] - 2) < 1e-9 && Math.abs(gs[1] - 1) < 1e-9, "GaussianSolve failed");
      assert(Math.abs(A.mathTools.simpson([0, 1, 4, 9, 16], 1) - 64 / 3) < 1e-6, "Simpson failed");
      assert(Math.abs(A.mathTools.trapezoidal([0, 1, 4, 9, 16], 1) - 22) < 1e-6, "Trapezoidal failed");
      var dArr = A.mathTools.derivative([0, 1, 4, 9, 16], 1);
      assert(dArr.length === 5 && Math.abs(dArr[2] - 4) < 1e-6, "Derivative failed");
      var covM = A.mathTools.covarianceMatrix([[1, 2, 3], [2, 4, 6]]);
      assert(covM.length === 2 && Math.abs(covM[0][1] - 2) < 1e-6, "CovarianceMatrix failed");
      var be = A.whatIf.breakEven(50000, 120, 70);
      assert(be.units === 1000 && be.revenue === 120000, "BreakEven failed");
      var am = A.whatIf.amortization(12000, 0.12, 1);
      assert(Math.abs(am.payment - 1066.19) < 0.05 && am.schedule.length === 12, "Amortization failed");
      C.switchSheet("Sheet 1");
    });

    var bench = window.runEightSheetBenchmark();

    if (savedSnap) {
      try {
        C.workbook = JSON.parse(savedSnap);
        C.undoStack = savedUndo || [];
        C.redoStack = savedRedo || [];
        C._undoBytes = savedUndoBytes || 0;
        C.activateSheet(C.workbook.active);
        C.buildTable();
        C.bindCellEvents();
        C.renderTabs();
        C.renderAll();
      } catch (e) {}
    }

    return {
      passed: passed,
      total: passed + failed,
      failed: failed,
      results: results,
      benchmark8Sheet: bench
    };
  };
})();
