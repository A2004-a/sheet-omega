/* Line icons in place of emoji and symbol glyphs, and the search button in the top bar. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var P = {
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>', undo: '<path d="M5.5 3 2.5 6l3 3"/><path d="M2.5 6H9a4 4 0 0 1 0 8H6"/>', redo: '<path d="m10.5 3 3 3-3 3"/><path d="M13.5 6H7a4 4 0 0 0 0 8h3"/>',
    cut: '<circle cx="4.5" cy="12" r="1.8"/><circle cx="11.5" cy="12" r="1.8"/><path d="M5.5 10.5 11 2M10.5 10.5 5 2"/>', copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
    paste: '<rect x="3" y="3" width="10" height="11" rx="1.5"/><path d="M6 3a2 2 0 0 1 4 0v1H6z"/>', brush: '<path d="M3 2.5h9v4H3zM12 4.5h1.5V8H8v2M7 10h2v4H7z"/>', bucket: '<path d="m7 2 6 6-5 5a1.4 1.4 0 0 1-2 0L3 10a1.4 1.4 0 0 1 0-2z"/><path d="M3 8.5h9.5"/><path d="M14 11.5v1.5"/>',
    left: '<path d="M2.5 4h11M2.5 8h7M2.5 12h9"/>', center: '<path d="M2.5 4h11M4.500 8h7M3.500 12h9"/>', right: '<path d="M2.5 4h11M6.500 8h7M4.500 12h9"/>', top: '<path d="M2.500 2.500h11M8 13.500V6M5 8.500 8 5.500l3 3"/>', mid: '<path d="M2.500 8h11M8 1.500V5M8 14.500V11"/>', bot: '<path d="M2.500 13.500h11M8 2.500V10M5 7.500l3 3 3-3"/>',
    outdent: '<path d="M7.500 4h6M7.500 8h6M7.500 12h6M5 6 3 8l2 2"/>', indent: '<path d="M7.500 4h6M7.500 8h6M7.500 12h6M3 6l2 2-2 2"/>', wrap: '<path d="M2.500 4h11M2.500 8H11a2.200 2.200 0 0 1 0 4.400H8M9.500 10.800 8 12.400 9.500 14M2.500 12H5"/>', filter: '<path d="M2 3h12L9.500 8.500V13l-3-1.500v-3z"/>',
    grid: '<rect x="2" y="2.500" width="12" height="11" rx="1.500"/><path d="M2 6.200h12M2 9.800h12M6 2.500v11"/>', table: '<rect x="2" y="2.500" width="12" height="11" rx="1.500"/><path d="M2 6.200h12"/>', record: '<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/><path d="M5 6h6M5 9h4"/>', form: '<path d="M3 2.500h10v11H3zM5.500 5.500h5M5.500 8h5M5.500 10.500h2.500"/>',
    kanban: '<rect x="2" y="2.500" width="3.400" height="11" rx="1"/><rect x="6.300" y="2.500" width="3.400" height="7" rx="1"/><rect x="10.600" y="2.500" width="3.400" height="9" rx="1"/>', calendar: '<rect x="2" y="3" width="12" height="11" rx="1.500"/><path d="M2 6.500h12M5 1.500v3M11 1.500v3"/>', timeline: '<path d="M2 4h6M5 8h7M8 12h6"/>', chart: '<path d="M2.500 2v11.500H14M5 10.500l3-3.500 2 2 3.500-4.500"/>', dash: '<rect x="2" y="2" width="5" height="6" rx="1"/><rect x="9" y="2" width="5" height="4" rx="1"/><rect x="2" y="10" width="5" height="4" rx="1"/><rect x="9" y="8" width="5" height="6" rx="1"/>',
    folder: '<path d="M2 4.500a1 1 0 0 1 1-1h3l1.500 1.500H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>', gear: '<circle cx="8" cy="8" r="2.200"/><path d="M8 1.800v2M8 12.200v2M1.800 8h2M12.200 8h2M3.600 3.600 5 5M11 11l1.400 1.400M3.600 12.400 5 11M11 5l1.400-1.400"/>', image: '<rect x="2" y="3" width="12" height="10" rx="1.500"/><circle cx="5.500" cy="6.500" r="1"/><path d="m2.500 12 3.500-3.500 2 2 2.500-3 3 3.500"/>', x: '<path d="m4 4 8 8M12 4l-8 8"/>', down: '<path d="M8 2.500V13M4 9l4 4 4-4"/>', across: '<path d="M2.500 8H13M9 4l4 4-4 4"/>'
  };
  var svg = function (n) { return P[n] ? '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true">' + P[n] + "</svg>" : "" };
  var GLYPH = { "⚙": "gear", "🖼": "image", "⧉": "copy", "✕": "x" };
  S.icon = function (n) { return svg(GLYPH[n] || n) };
  var BY_ID = { btnUndo: "undo", btnRedo: "redo", btnCut: "cut", btnCopy: "copy", btnPaste: "paste", btnPasteSpecial: "paste", btnFmtPainter: "brush", btnApplyFill: "bucket", btnLeft: "left", btnCenter: "center", btnRight: "right", btnVTop: "top", btnVMid: "mid", btnVBot: "bot", btnOutdent: "outdent", btnIndent: "indent", btnWrapText: "wrap", btnFilter: "filter", btnFillDown: "down", btnFillRight: "across",
    vtabGrid: "grid", vtabDatabase: "table", vtabRecord: "record", vtabForm: "form", vtabKanban: "kanban", vtabCalendar: "calendar", vtabTimeline: "timeline", vtabGraphing: "chart", vtabDashboard: "dash" };
  var LEAD = /^\s*(?:[\p{Extended_Pictographic}\uFE0F\u200D⟸⟹⤒⤓⇤⇥↩⏷⬇➡➕▦]+\s*)+/u;

  function strip(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) { var t = n.nodeValue.replace(LEAD, ""); if (t.trim() || BY_ID[el.id]) n.nodeValue = t; return }
      if (n.nodeType === 1 && n.tagName === "SPAN" && !n.textContent.replace(LEAD, "").trim() && el.textContent.replace(LEAD, "").trim()) { n.remove(); i-- }
    }
  }
  document.querySelectorAll("#excelRibbonBar .tb-btn,#excelRibbonBar .menu-btn,#excelRibbonBar .ribbon-tab,#datasetViewsBar button").forEach(function (b) {
    var name = BY_ID[b.id];
    if (!b.title && !b.getAttribute("aria-label")) b.title = b.textContent.trim();
    if (name && /^(btnUndo|btnRedo|btnCut|btnCopy|btnPaste|btnApplyFill|btnLeft|btnCenter|btnRight|btnV\w+|btnOutdent|btnIndent)$/.test(b.id)) { b.innerHTML = svg(name); b.classList.add("so-ic"); return }
    strip(b);
    if (name) b.insertAdjacentHTML("afterbegin", svg(name));
    else if (b.classList.contains("tb-btn") && b.textContent.trim().length <= 3) b.classList.add("so-ic");
  });
  var side = document.querySelector("#navSidebar .sidebar-title span");
  if (side && /^\p{Extended_Pictographic}/u.test(side.textContent.trim())) side.innerHTML = svg("folder");

  /* A fresh workbook. One undo brings the old one back. */
  window.SONewWorkbook = function () {
    S.pushUndo();
    var n = "Sheet 1", wb = { sheets: {}, order: [n], active: n };
    wb.sheets[n] = S.createSheet();
    S.workbook = wb;
    S.activateSheet(n); S.buildTable(); S.bindCellEvents(); S.renderTabs(); S.select("A1"); S.renderAll(); S.runHooks(S._restoreHooks); S.scheduleSave();
    S.showAmiyoToast("New workbook. Undo brings the previous one back.", "info");
  };

  var line = document.getElementById("amiyoOneLine");
  if (line) {
    var b = document.createElement("button");
    b.id = "soSearchBtn"; b.type = "button"; b.title = "Search commands, cells, functions, data, papers and the web";
    b.innerHTML = svg("search") + "<span>Search</span><kbd>" + (/Mac/.test(navigator.platform) ? "⌘K" : "Ctrl K") + "</kbd>";
    b.onclick = function () { window.SOSearchHub && SOSearchHub.open("all") };
    line.appendChild(b);
  }
})(window.__AmiyoCtx);
