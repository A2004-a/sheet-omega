/* The Data tab: its dialogs and buttons. The work itself is in data-core.js. */
(function (S) {
  "use strict";
  var E = S.Engine, A = window.AmiyoApp, D = S.data, U = S.studio, el = S.cfEl, $ = function (i) { return document.getElementById(i) };
  var toast = function (m, k) { S.showAmiyoToast(m, k || "success", 4200) }, many = function (n, w) { return n.toLocaleString() + " " + w + (n === 1 ? "" : "s") };
  /* one look for every dialog here; ok() returns false to stay open */
  function dialog(id, title, body, okText, ok, extra) {
    var old = $(id); if (old) old.remove(); var back = document.activeElement, err = el("div", { class: "st-err", role: "alert", hidden: "" }), fail = function (m) { err.textContent = m || ""; err.hidden = !m };
    var x = el("button", { type: "button", class: "modal-close", "aria-label": "Close", text: "×" }), okB = el("button", { type: "button", class: "tb-btn primary", text: okText }), no = el("button", { type: "button", class: "tb-btn", text: "Cancel" });
    var ov = el("div", { id: id, class: "modal-overlay st-modal dt-modal", role: "dialog", "aria-modal": "true", "aria-label": title, style: "display:flex" }, [el("div", { class: "modal-dialog" }, [el("div", { class: "modal-head" }, [el("span", { class: "modal-title", text: title }), x]), el("div", { class: "modal-body" }, body.concat(err)), el("div", { class: "modal-foot dt-foot" }, (extra || []).concat(no, okB))])]);
    var close = function () { ov.remove(); if (back && back.isConnected && back !== document.body) back.focus() }, run = function (fn) { fail(""); try { if (fn() !== false) close() } catch (e) { if (!e.plain) console.warn(e); fail(e.message) } };
    x.onclick = no.onclick = close; okB.onclick = function () { run(ok) }; ov.addEventListener("mousedown", function (e) { if (e.target === ov) close() });
    ov.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") close(); else if (e.key === "Enter" && !/^(BUTTON|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); okB.click() } });
    document.body.appendChild(ov); return { ov: ov, ok: okB, close: close, fail: fail, run: run };
  }
  var tick = function (label, on, fn, id) { var i = el("input", { type: "checkbox" }); if (id) i.id = id; i.checked = !!on; i.onchange = fn; return { i: i, l: el("label", { class: "st-chk" }, [i, label]) } };
  var choose = function (name, list, v, fn) { var s = el("select", { class: "tb-select", "aria-label": name }, list.map(function (o) { return el("option", { value: o[0], text: o[1] }) })); s.value = v; if (fn) s.onchange = function () { fn(s.value) }; return s };
  var cols = function (g) { var l = []; for (var c = g.c1; c <= g.c2; c++) l.push([c, g.name(c)]); return l };
  var note = function (g) { return el("p", { class: "st-dim", text: g.at + ", " + many(g.hi - g.lo + 1, "row") + (g.sums ? ". The Total row stays where it is." : "") }) };

  /* ---------- sort by several columns ---------- */
  function openSort() {
    return D.tell(function () {
      var g = D.need({}, 2), now = E.parseRef(S.rangeAnchor || S.selected).c; if (now < g.c1 || now > g.c2) now = g.c1; var L = [{ col: now, sortOn: "val", asc: true }], box = el("div", { class: "dt-levels", id: "csLevelsBox" }), info = el("div");
      var head = tick("The first row has the headings", g.head, function () { g = D.table({ head: head.i.checked }); draw() }, "csHasHeaders"), cs = tick("Capital letters count", false, null, "csCaseSens");
      var add = el("button", { type: "button", class: "tb-btn", id: "csAddLevelBtn", text: "+ Then by" }); add.onclick = function () { for (var c = g.c1; c < g.c2 && L.some(function (l) { return l.col === c });) c++; L.push({ col: c, sortOn: "val", asc: true }); draw(); box.lastChild.querySelector("select").focus() };
      function draw() {
        box.textContent = ""; info.textContent = ""; info.appendChild(note(g)); add.disabled = L.length > g.c2 - g.c1; L.forEach(function (l, i) {
          var n = i + 1, vals = []; for (var r = g.lo; r <= Math.min(g.hi, g.lo + 400); r++) vals.push(D.text(l.col, r)); var us = D.usual(vals), on = [["val", "Values"], ["color", "Cell colour"], ["fontcolor", "Text colour"]]; if (us) on.splice(1, 0, ["usual", "Usual order (" + us.slice(0, 3).join(", ") + "…)"]); else if (l.sortOn === "usual") l.sortOn = "val";
          var a = l.sortOn === "val" ? D.orderWord(g, l.col, true) : l.sortOn === "usual" ? "First to last" : "Coloured first", z = l.sortOn === "val" ? D.orderWord(g, l.col, false) : l.sortOn === "usual" ? "Last to first" : "Coloured first, turned round", cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1) };
          var up = el("button", { type: "button", class: "tb-btn dt-i", title: "Move up", "aria-label": "Move level " + n + " up", text: "↑" }), rm = el("button", { type: "button", class: "tb-btn dt-i", title: "Remove", "aria-label": "Remove level " + n, text: "×" }); up.disabled = !i; rm.disabled = L.length < 2; up.onclick = function () { L.splice(i - 1, 0, L.splice(i, 1)[0]); draw() }; rm.onclick = function () { L.splice(i, 1); draw() };
          box.appendChild(el("div", { class: "dt-lv" }, [el("span", { text: i ? "Then by" : "Sort by" }), choose("Column " + n, cols(g), String(l.col), function (v) { l.col = +v; draw() }), choose("Sort on " + n, on, l.sortOn, function (v) { l.sortOn = v; draw() }), choose("Order " + n, [["1", cap(a)], ["0", cap(z)]], l.asc ? "1" : "0", function (v) { l.asc = v === "1" }), up, rm]));
        });
      }
      draw(); var d = dialog("customSortModal", "Sort", [info, box, el("div", { class: "st-row" }, [add, head.l, cs.l])], "Sort", function () { var r = D.sort({ table: g, levels: L, caseSensitive: cs.i.checked }); toast(r.already ? "The rows are already in that order." : "Sorted " + many(r.sortedRows, "row") + " by " + L.map(function (l) { return g.name(l.col) }).join(", then ") + "."); }); d.ok.id = "csApplyBtn"; box.querySelector("select").focus(); return d;
    });
  }
  A.multiSort = window.AmiyoCustomSort = { open: openSort, run: function (o) { try { return D.sort(o) } catch (e) { return { error: e.message } } } };

  /* ---------- repeated rows ---------- */
  function openRepeats() {
    return D.tell(function () {
      var g = D.need({}, 2), say = el("div", { class: "dt-say", role: "status" }), list = el("div", { class: "rd-cols", id: "rdCols" }), peek = el("div"), gone = [], off = {};
      var head = tick("The first row has the headings", g.head, function () { g = D.table({ head: head.i.checked }); fill(); count() }, "rdHasHeaders"), cs = tick("Capital letters count", false, count), keep = choose("Which one stays", [["first", "Keep the first one"], ["last", "Keep the last one"]], "first", count);
      var picked = function () { return [].filter.call(list.querySelectorAll("input"), function (i) { return i.checked }).map(function (i) { return +i.getAttribute("data-col") }) };
      function fill() { list.textContent = ""; cols(g).forEach(function (c) { var t = tick(c[1], !off[c[0]], function () { off[c[0]] = !t.i.checked; count() }); t.i.setAttribute("data-col", c[0]); list.appendChild(t.l) }) }
      function count() {
        var p = picked(); gone = p.length ? D.repeats(g, p, { caseSensitive: cs.i.checked, keep: keep.value }) : []; if (d) { d.ok.disabled = mark.disabled = !gone.length; d.fail("") }
        say.textContent = !p.length ? "Tick at least one column to compare." : gone.length ? many(gone.length, "repeated row") + " of " + gone.rows.toLocaleString() + ". " + (gone.rows - gone.length).toLocaleString() + " will stay." : "No repeated rows. " + (p.length > 1 ? "To compare less, untick a column such as an ID." : ""); peek.textContent = "";
        if (gone.length) U.show(peek, U.table(["Row"].concat(g.names()), gone.slice(0, 5).map(function (r) { var l = [r + 1]; for (var c = g.c1; c <= g.c2; c++) l.push(D.text(c, r)); return l })) + (gone.length > 5 ? '<p class="st-dim">and ' + many(gone.length - 5, "more row").replace("rows", "rows") + "</p>" : ""));
      }
      var all = el("button", { type: "button", class: "tb-btn", id: "rdAll", text: "All columns" }), none = el("button", { type: "button", class: "tb-btn", id: "rdNone", text: "No columns" }); all.onclick = function () { off = {}; fill(); count() }; none.onclick = function () { cols(g).forEach(function (c) { off[c[0]] = true }); fill(); count() };
      var d, mark = el("button", { type: "button", class: "tb-btn", id: "rdMark", text: "Colour them instead" }); mark.onclick = function () { d.run(function () { S.pushUndo(); gone.forEach(function (r) { for (var c = g.c1; c <= g.c2; c++) { var x = S.getCell(E.cellId(c, r)); x.fmt = Object.assign({}, x.fmt, { bg: "#FDE68A" }) } }); D.redraw(); toast(many(gone.length, "repeated row") + " coloured. Nothing was removed.") }) };
      fill(); d = dialog("removeDupsModal", "Remove Duplicates", [note(g), el("p", { text: "Rows count as repeated when these columns are the same:" }), el("div", { class: "st-row" }, [all, none]), list, el("div", { class: "st-row" }, [head.l, cs.l, keep]), say, peek], "Remove", function () {
        if (!gone.length) return false; var r = D.removeRepeats({ table: g, cols: picked(), caseSensitive: cs.i.checked, keep: keep.value }); toast("Removed " + many(r.removed, "repeated row") + ", kept " + r.kept.toLocaleString() + ". Undo brings them back.");
      }, [mark]); d.ok.id = "rdOk"; count(); list.querySelector("input").focus(); return d;
    });
  }
  A.tools2 = A.tools2 || {}; A.tools2.openRemoveDups = openRepeats; A.tools2.removeDups = function (o) { o = o || {}; try { var r = D.removeRepeats({ range: o.range, hasHeaders: o.hasHeaders, cols: o.cols, caseSensitive: o.caseSensitive, keep: o.keep }); if (!o.silent) toast(r.removed ? "Removed " + many(r.removed, "repeated row") + ", kept " + r.kept + ". Undo brings them back." : "There are no repeated rows.", r.removed ? "success" : "info"); return r } catch (e) { if (!o.silent) toast(e.message, "error"); return { error: e.message } } };

  /* ---------- text to columns ---------- */
  function openSplit() {
    return D.tell(function () {
      var a = E.parseRef(S.rangeAnchor || S.selected), b = E.parseRef(S.rangeEnd || S.selected), c = Math.min(a.c, b.c), lo = Math.min(a.r, b.r), hi = Math.max(a.r, b.r), g = D.table({ at: E.cellId(c, lo) }); if (!g) D.oops("Click a cell in the column you want to split.");
      if (lo === hi) { hi = g.hi; lo = g.lo } else { hi = Math.min(hi, g.hi); if (g.head && lo <= g.r1 && hi > g.r1) lo = g.lo } if (hi < lo) hi = lo;
      var src = [], r; for (r = lo; r <= hi; r++) src.push(D.text(c, r)); if (!src.some(Boolean)) D.oops("There is no text in this column to split.");
      var head = g.head && lo > g.r1 ? g.r1 : -1, auto = D.markOf(src) || ",", o = { col: c, lo: lo, hi: hi, head: head, conflict: "insert" }, known = [[",", "Comma", "ttcComma"], ["\t", "Tab", "ttcTab"], [";", "Semicolon", "ttcSemi"], [" ", "Space", "ttcSpace"]], on = {}, other = el("input", { type: "text", class: "tb-select", id: "ttcCustom", maxlength: "6", placeholder: "such as |", "aria-label": "Other separator" }); known.forEach(function (k) { on[k[0]] = k[0] === auto }); if (!(auto in on)) other.value = auto; other.oninput = look;
      var mode = choose("How to split", [["delim", "At a separator"], ["fixed", "At fixed positions"]], "delim", look), marks = known.map(function (k) { return tick(k[1], on[k[0]], function (e) { on[k[0]] = e.target.checked; look() }, k[2]) }), join = tick("Several in a row count as one", auto === " ", look, "ttcConsec"), quote = choose("Text in quotes stays whole", [['"', 'Double quotes "'], ["'", "Single quotes '"], ["", "No quotes"]], '"', look), widths = el("input", { type: "text", class: "tb-select", id: "ttcWidths", value: "5, 12", "aria-label": "Split after these characters" }), keep = tick("Keep the original column", false, function () { dest.value = ""; look() }, "ttcKeep"), dest = el("input", { type: "text", class: "tb-select", id: "ttcDest", placeholder: E.cellId(c, lo), "aria-label": "Put the parts at" }); widths.oninput = dest.oninput = look;
      var dBox = el("div", { class: "dt-stack" }, [el("div", { class: "st-row" }, marks.map(function (m) { return m.l }).concat(other)), el("div", { class: "st-row" }, [join.l, quote])]), fBox = el("label", { class: "st-lab" }, ["Split after these characters", widths]), peek = el("div"), clash = el("div", { class: "dt-clash" }), way = choose("What to do with filled cells", [["insert", "Make room with new columns"], ["replace", "Replace them"]], "insert", function (v) { o.conflict = v });
      mode.id = "ttcMode"; var say = el("span"); clash.appendChild(say); clash.appendChild(way);
      function look() {
        var fixed = mode.value === "fixed", p; dBox.hidden = fixed; fBox.hidden = !fixed; if (d) d.fail(""); delete o.widths; delete o.dest;
        if (fixed) o.widths = widths.value.split(/[\s,;]+/).map(Number).filter(function (n) { return n > 0 && n % 1 === 0 }).sort(function (x, y) { return x - y }); else { o.marks = known.filter(function (k) { return on[k[0]] }).map(function (k) { return k[0] }); if (other.value) o.marks.unshift(other.value) }
        o.join = join.i.checked; o.quote = quote.value; o.keep = keep.i.checked; if (dest.value.trim()) { p = E.parseRef(dest.value.trim().toUpperCase().replace(/\$/g, "")); if (!p) { if (d) d.fail("“" + dest.value + "” is not a cell."); return false } o.dest = { c: p.c, r: p.r } }
        var t = D.split(Object.assign({ test: true }, o)), h = t.head >= 0 && !o.dest ? D.text(c, head) : "Part"; U.show(peek, U.table(Array.from({ length: t.columns }, function (_, i) { return i || o.keep ? h + " " + (i + 1) : h }), t.parts.slice(0, 6).map(function (x) { while (x.length < t.columns) x.push(""); return x })) + '<p class="st-dim">' + many(t.rows, "row") + " into " + many(t.columns, "column") + "</p>"); if (d) d.ok.disabled = t.columns < 2; clash.hidden = !t.over; say.textContent = many(t.over, "cell") + " next to it " + (t.over === 1 ? "is" : "are") + " already filled."; return true;
      }
      var d = dialog("textToColsModal", "Text to Columns", [el("p", { class: "st-dim", text: E.cellId(c, lo) + ":" + E.cellId(c, hi) + (head >= 0 ? ", " + D.text(c, head) : "") }), mode, dBox, fBox, el("div", { class: "st-row" }, [keep.l, el("label", { class: "st-chk" }, ["Put the parts at", dest])]), clash, peek], "Split", function () { if (!look()) return false; var x = D.split(o); toast("Split " + many(x.rows, "row") + " into " + many(x.columns, "column") + (x.inserted ? ". " + many(x.inserted, "new column") + " made room for them." : ".")); S.select(x.at.split(":")[0]) }); d.ok.id = "ttcApplyBtn"; look(); mode.focus(); return d;
    });
  }
  window.AmiyoTextToColumns = { open: openSplit };

  /* ---------- rows that meet conditions ---------- */
  var kept = {};
  D.openFilter = function () {
    return D.tell(function () {
      var g = D.need({}), key = S.workbook.active + g.c1 + "," + g.r1, was = kept[key] || {}, C = (was.C || []).filter(function (q) { return q.col >= g.c1 && q.col <= g.c2 }); if (!C.length) C = [{ col: Math.max(g.c1, Math.min(g.c2, E.parseRef(S.selected).c)), op: "equals", value: "" }];
      var box = el("div", { class: "dt-levels" }), say = el("div", { class: "dt-say", role: "status" }), hits = [], any = choose("How they combine", [["all", "All of these must be true"], ["any", "Any one is enough"]], was.any || "all", count), uniq = tick("Leave out repeated rows", was.uniq, count, "afUniq"), to = choose("What to do with the rows", [["hide", "Show only these rows"], ["sheet", "Copy them to a new sheet"], ["here", "Copy them to a cell"]], was.to || "hide", function (v) { dest.hidden = v !== "here"; if (d) d.ok.textContent = v === "hide" ? "Show" : "Copy" }), dest = el("input", { type: "text", class: "tb-select", id: "afDest", placeholder: E.colName(g.c2 + 2) + (g.r1 + 1), "aria-label": "Copy to this cell" }); dest.hidden = to.value !== "here"; to.id = "afTo"; any.id = "afAny";
      var add = el("button", { type: "button", class: "tb-btn", id: "afAdd", text: "+ Condition" }); add.onclick = function () { C.push({ col: C[C.length - 1].col, op: "equals", value: "" }); draw(); box.lastChild.querySelector("select").focus() };
      function draw() {
        box.textContent = ""; C.forEach(function (q, i) {
          var n = i + 1, id = "afVals" + n, list = el("datalist", { id: id }), seen = {}, k = 0; for (var r = g.lo; r <= g.hi && k < 60; r++) { var t = D.text(q.col, r); if (t && !seen[t]) { seen[t] = 1; k++; list.appendChild(el("option", { value: t })) } }
          var inp = function (f, name) { var x = el("input", { type: "text", class: "tb-select", "aria-label": name + " " + n, list: id }); x.value = q[f] === undefined ? "" : q[f]; x.oninput = function () { q[f] = x.value; count() }; return x }, none = /blank$/.test(q.op);
          var rm = el("button", { type: "button", class: "tb-btn dt-i", title: "Remove", "aria-label": "Remove condition " + n, text: "×" }); rm.disabled = C.length < 2; rm.onclick = function () { C.splice(i, 1); draw() };
          box.appendChild(el("div", { class: "dt-lv" }, [choose("Column " + n, cols(g), String(q.col), function (v) { q.col = +v; draw() }), choose("Test " + n, D.OPS, q.op, function (v) { q.op = v; draw() }), none ? null : inp("value", "Value"), q.op === "between" ? inp("value2", "And value") : null, list, rm].filter(Boolean)));
        }); count();
      }
      function live() { return C.filter(function (q) { return /blank$/.test(q.op) || String(q.value).trim() !== "" && (q.op !== "between" || String(q.value2 || "").trim() !== "") }) }
      function count() { hits = D.matches(g, live(), any.value === "any", uniq.i.checked); say.textContent = hits.length.toLocaleString() + " of " + many(g.hi - g.lo + 1, "row") + " match."; if (d) { d.fail(""); d.ok.disabled = !hits.length } }
      var all = el("button", { type: "button", class: "tb-btn", id: "afAll", text: "Show every row" }), d; all.onclick = function () { var n = D.showAll(g); toast(n ? many(n, "row") + " came back." : "No row was hidden.", n ? "success" : "info"); d.close() };
      d = dialog("advFilterModal", "Advanced Filter", [note(g), any, box, el("div", { class: "st-row" }, [add, uniq.l]), say, el("div", { class: "st-row" }, [to, dest])], to.value === "hide" ? "Show" : "Copy", function () {
        kept[key] = { C: C, any: any.value, uniq: uniq.i.checked, to: to.value }; if (to.value === "hide") { var n = D.showOnly(g, hits); toast("Showing " + many(hits.length, "row") + ". " + many(n, "row") + " hidden. “Show every row” in Advanced Filter brings them back."); return }
        if (to.value === "here") { var c = (dest.value.trim() || dest.placeholder).toUpperCase().replace(/\$/g, ""); if (!E.parseRef(c)) D.oops("“" + dest.value + "” is not a cell."); D.copyRows(g, hits, { cell: c }); toast(many(hits.length, "row") + " copied to " + c + "."); return } var r = D.copyRows(g, hits, {}); toast(many(hits.length, "row") + " copied to the sheet “" + r.sheet + "”.");
      }, [all]); d.ok.id = "afRun"; draw(); return d;
    });
  };

  /* ---------- the buttons ---------- */
  var on = function (id, fn) { var b = $(id); if (b) b.onclick = function (e) { e.stopPropagation(); fn() } };
  on("btnDataSortAsc", function () { D.quickSort(true) }); on("btnDataSortDesc", function () { D.quickSort(false) }); on("btnSortAsc", function () { D.quickSort(true) }); on("btnSortDesc", function () { D.quickSort(false) });
  on("btnCustomSort", openSort); on("btnRemoveDuplicates", openRepeats); on("btnTextToColumns", openSplit);
  /* filters: how many are on, and what clearing them brought back */
  D.filters = function () { return Object.keys(Object.assign({}, S.activeFilters, S._filterConds)).length };
  D.clearFilters = function () { var n = Object.keys(S._afHidden || {}).filter(function (r) { return +r <= S.filterSpan().last }).length, had = D.filters(); S.clearSlicers(); S.activeFilters = {}; S._filterConds = {}; S.applyRowFilters(); if (S.saveFilters) S.saveFilters(); state(); return { had: had, rows: n } };
  on("btnDataClearFilters", function () { var r = D.clearFilters(); toast(r.rows ? "Filters cleared. " + many(r.rows, "row") + " came back." : r.had ? "Filters cleared." : "No filter is on.", r.had ? "success" : "info") });
  function state() {
    var f = $("btnDataAutoFilter"), c = $("btnDataClearFilters"), on = !!S.isAutoFilterActive, n = D.filters(), t; if (f) { t = "Filter: " + (on ? "On" : "Off"); if (f.textContent !== t) f.textContent = t; f.classList.toggle("active", on); f.setAttribute("aria-pressed", String(on)); f.setAttribute("aria-label", t) } if (c) { t = "Clear Filters" + (n ? " (" + n + ")" : ""); if (c.textContent !== t) { c.textContent = t; c.setAttribute("aria-label", t) } c.classList.toggle("dt-off", !n) }
  }
  D.state = state; var af = S.applyRowFilters; S.applyRowFilters = function () { var r = af.apply(this, arguments); state(); return r }; var bt = S.buildTable; S.buildTable = function () { var r = bt.apply(this, arguments); state(); return r }; state();
})(window.__AmiyoCtx);
