/* Grid behaviour people expect from Excel and Google Sheets:
   long text runs over empty neighbours, narrow numbers show ####, several separate areas can be
   selected, a selection can be dragged to a new place, typing suggests earlier entries,
   Alt+Enter adds a line, and "3 1/2" is a number. */
(function () {
  var S = window.__AmiyoCtx, A = window.AmiyoApp;
  if (!S || !S.tableEl) return;
  var E = S.Engine, T = S.tableEl, F = S.formulaInput, MAC = /Mac|iPhone|iPad/.test(navigator.platform);
  var toast = function (m, k) { try { S.showAmiyoToast(m, k || "info") } catch (e) {} };
  var idOf = function (td) { return td.getAttribute("data-id") };
  var colW = function (c) { return +S.colWidths[c] || 75 };

  /* ---------- 1. Text that runs over, and numbers that do not fit ---------- */
  var ctx = document.createElement("canvas").getContext("2d"), dirty = new Set(), raf = 0, fam = "", size = "";
  /* digits are all drawn equally wide, which a canvas cannot measure, so ask the page once */
  var digits = {};
  function digitW(bold, font, px) {
    var k = (bold ? "b" : "n") + px + font; if (digits[k]) return digits[k];
    var e = document.createElement("span"); e.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font-variant-numeric:tabular-nums;font-size:" + px + "px;font-weight:" + (bold ? 700 : 400); e.style.fontFamily = font; e.textContent = "0".repeat(50);
    document.body.appendChild(e); var w = e.getBoundingClientRect().width / 50; e.remove(); return digits[k] = w || px * .63;
  }
  function textW(inner, s) {
    var st = inner.style, bold = +st.fontWeight >= 600 || st.fontWeight === "bold";
    if (!fam) { fam = getComputedStyle(inner).fontFamily || "sans-serif"; size = getComputedStyle(inner.parentNode).fontSize || "13px" }
    ctx.font = (st.fontStyle === "italic" ? "italic " : "") + (bold ? "700 " : "400 ") + (st.fontSize || size) + " " + (st.fontFamily || fam);
    s = String(s); var rest = s.replace(/\d/g, ""), px = parseFloat(st.fontSize || size) * (/pt$/.test(st.fontSize) ? 4 / 3 : 1);
    return Math.max(ctx.measureText(s).width, ctx.measureText(rest).width + (s.length - rest.length) * digitW(bold, st.fontFamily || fam, px));
  }
  function clear(td) {
    if (!td._ov) return;
    td._ov.forEach(function (n) { n.classList.remove("ov-cover") });
    td._ov = null; td.classList.remove("ov-src");
    var i = td.firstChild; if (i && i.style) { i.style.width = ""; i.style.position = ""; i.style.zIndex = ""; i.style.textOverflow = "" }
  }
  function bare(td) { var i = td.firstChild; return !!i && !i.textContent && !i.firstElementChild && td.childElementCount === 1 && !td.classList.contains("editing") }
  var wide = {}, any = 0, frozen = "";
  /* true while nobody has sized the column: it has the normal width, or the width we gave it */
  function free(c) { var w = +S.colWidths[c] || 75, sh = S.workbook.sheets[S.workbook.active]; return w === 75 || !!(sh && sh.autoW && sh.autoW[c] === w) }
  function gave(c, w) { var sh = S.workbook.sheets[S.workbook.active]; if (sh) (sh.autoW || (sh.autoW = {}))[c] = w }
  function grow() {
    any = 0; var cols = T.querySelectorAll("colgroup col"), d = 0; for (var c in wide) { var col = cols[+c + 1], w0 = colW(c); if (!col || wide[c] <= w0) continue; S.colWidths[c] = wide[c]; gave(c, wide[c]); col.style.width = wide[c] + "px"; d += wide[c] - w0 } wide = {};
    if (d) { T.style.width = (parseFloat(T.style.width) || T.offsetWidth) + d + "px"; S.refreshFit(); S.updateSelectionVisuals(); S.scheduleSave(); if (S.renderCharts) try { S.renderCharts() } catch (e) {} }
  }
  function fit(td) {
    clear(td);
    if (td.classList.contains("num-narrow")) td.classList.remove("num-narrow");
    var inner = td.firstChild;
    if (!inner || !inner.style || inner.firstElementChild || td.colSpan > 1 || td.rowSpan > 1) return;
    var s = inner.textContent; if (!s) return;
    var id = idOf(td), p = E.parseRef(id); if (!p) return;
    var w = colW(p.c) - 13;
    if (s.length * 5 < w && s.length < 7) return;
    var cell = S.cells[id], f = cell && cell.fmt || {};
    if (f.wrap || f.wrapText || f.shrink || f.rot) return;
    var need = textW(inner, s); if (need <= w) return;
    var v; try { v = S.getValue(S.workbook.active, id) } catch (e) {}
    var day = td.classList.contains("al-r");
    if (typeof v === "number" || day) {
      if (S._showFormulas) return;
      if (!day && (!cell || !cell.numfmt || cell.numfmt === "general") && v % 1 && Math.abs(v) < 1e15) {
        var ds = (s.split(".")[1] || "").length;
        for (var d = Math.min(ds, 12) - 1; d >= 0; d--) {
          var t = v.toFixed(d);
          if (textW(inner, t) <= w && (+t !== 0 || d === 0 && Math.abs(v) < .5 && w > 8)) { inner.textContent = t; td._k = null; td.title = s; td._fitT = 1; return }
        }
      }
      /* a column nobody has sized grows to show its number or date; one sized by hand shows #### */
      if (free(p.c) && need < 205) { wide[p.c] = Math.max(wide[p.c] || 0, Math.ceil(need) + 16); any = 1; return }
      td.classList.add("num-narrow"); return;
    }
    if (f.align && f.align !== "left") return;
    var room = w, n = td.nextElementSibling, c = p.c, cov = [];
    while (n && room < need && n.classList.contains("cell") && bare(n) && !n.style.display && n.colSpan === 1) { c++; room += colW(c); cov.push(n); n = n.nextElementSibling }
    if (!cov.length) return;
    td._ov = cov; td.classList.add("ov-src");
    cov.forEach(function (x) { x.classList.add("ov-cover") });
    inner.style.position = "relative"; inner.style.zIndex = "1";
    inner.style.width = Math.ceil(Math.min(need, room) + 13) + "px";
    if (room >= need) inner.style.textOverflow = "clip";
    cov[cov.length - 1].classList.remove("ov-cover");
  }
  function pass() {
    raf = 0; var list = dirty; dirty = new Set();
    list.forEach(function (td) {
      if (!td.isConnected) return;
      var has = !bare(td);
      if (has !== !!td._had) {
        td._had = has;
        var l = td.previousElementSibling, k = 0;
        while (l && k++ < 40 && l.classList.contains("cell") && bare(l)) l = l.previousElementSibling;
        if (l && l.classList.contains("cell") && !list.has(l)) fit(l);
      }
      if (has) fit(td); else clear(td);
    });
    if (any) grow();
    /* frozen rows stick at the heights they really have, which large text can change */
    var fz = S.freezeCount && S.freezeCount().rows; if (fz && S.applyFreeze) { var sig = ""; for (var r = 0; r < Math.min(fz, 40); r++) { var tr = S.getRowEl && S.getRowEl(r); if (tr) sig += tr.offsetHeight + "," } if (sig !== frozen) { frozen = sig; S.applyFreeze() } }
  }
  function mark(td) { dirty.add(td); if (!raf) raf = requestAnimationFrame(pass) }
  /* with no alignment chosen, dates go right and TRUE and FALSE go in the middle */
  function side(td, id) {
    if (td && td.firstChild) { var ce0 = S.cells[id], tx = td.firstChild.textContent, plain = tx && !(ce0 && ce0.fmt && ce0.fmt.align), isD = !!plain && /^\d{4}-\d\d-\d\d( \d\d:\d\d(:\d\d)?)?$/.test(tx), isB = !!plain && /^(TRUE|FALSE)$/.test(tx); if (isD !== td.classList.contains("al-r")) td.classList.toggle("al-r", isD); if (isB !== td.classList.contains("al-c")) td.classList.toggle("al-c", isB) }
    /* large text makes its row taller, as in Excel, unless the row was sized by hand */
    var fz = S.cells[id] && S.cells[id].fmt, px = fz && fz.size ? fz.size * 4 / 3 : 0, big = px > 19 && td.firstChild ? Math.ceil(px * 1.28) + "px" : ""; if (big || td._big) { td._big = !!big; if (td.firstChild && td.firstChild.style) td.firstChild.style.lineHeight = big }
  }
  var acd = S.applyCellDisplay;
  S.applyCellDisplay = function (td, id) {
    if (td && td._fitT) { td._fitT = 0; td.title = "" }
    var r = acd.apply(this, arguments);
    side(td, id);
    if (td) { if (td.firstChild && td.firstChild.textContent || td._had) mark(td) } return r;
  };
  S.refreshFit = function () { T.querySelectorAll("td.cell").forEach(function (td) { if (td._had || !bare(td)) { side(td, idOf(td)); mark(td) } }) };
  /* a number typed into a column of normal width makes the column wide enough, as Excel does */
  function widenFor(id) {
    var p = E.parseRef(id), td = S._tdMap && S._tdMap[id]; if (!p || !td || !free(p.c)) return;
    var v = S.getValue(S.workbook.active, id); if (typeof v !== "number") return;
    var s = S.displayValue(id).text, need = Math.ceil(textW(td.firstChild, s)) + 16;
    var c = S.cells[id]; if (need <= colW(p.c) || need > 220 || v % 1 && (!c.numfmt || c.numfmt === "general")) return;
    var col = T.querySelectorAll("colgroup col")[p.c + 1]; if (!col) return;
    var d = need - colW(p.c); S.colWidths[p.c] = need; gave(p.c, need); col.style.width = need + "px"; T.style.width = (parseFloat(T.style.width) || T.offsetWidth) + d + "px"; S.refreshFit();
  }

  /* sizes and hidden marks travel with their columns and rows when some are added or removed */
  S._structHooks.push(function (kind, at, d) {
    var col = /^c/.test(kind), sh = S.workbook.sheets[S.workbook.active]; if (!sh) return;
    var move = function (o) { if (!o) return; var x = {}, k; for (k in o) { var n = +k; if (d < 0 && n >= at && n < at - d) continue; x[n >= at ? n + d : n] = o[k] } for (k in o) delete o[k]; for (k in x) o[k] = x[k]; return x };
    var z = move(col ? S.colWidths : S.rowHeights), l = col ? ["autoW", "hiddenCols"] : ["hiddenRows"]; if (d > 0 && at > 0 && z && z[at - 1] && !(col && sh.autoW && sh.autoW[at - 1])) for (var i = 0; i < d; i++) (col ? S.colWidths : S.rowHeights)[at + i] = z[at - 1];
    l.forEach(function (n) { if (!Array.isArray(sh[n])) move(sh[n]); else sh[n] = sh[n].map(Number).filter(function (v) { return !(d < 0 && v >= at && v < at - d) }).map(function (v) { return v >= at ? v + d : v }) });
  });

  /* a border around the whole selection, and every heading it covers marked */
  var usv = S.updateSelectionVisuals, edged = [], lit = [];
  S.updateSelectionVisuals = function () {
    var r = usv.apply(this, arguments); edged.forEach(function (t) { t.classList.remove("rg", "rg-t", "rg-b", "rg-l", "rg-r") }); lit.forEach(function (t) { t.classList.remove("hl2") }); edged = []; lit = [];
    if (S.rangeAnchor === S.rangeEnd) return r; var a = E.parseRef(S.rangeAnchor), b = E.parseRef(S.rangeEnd); if (!a || !b) return r;
    var c1 = Math.min(a.c, b.c), c2 = Math.max(a.c, b.c), r1 = Math.min(a.r, b.r), r2 = Math.max(a.r, b.r);
    T.querySelectorAll("td.cell.inrange,td.cell.selected").forEach(function (td) { var p = E.parseRef(idOf(td)), k = ["rg"]; if (!p || p.c < c1 || p.c > c2 || p.r < r1 || p.r > r2) return; if (p.r === r1) k.push("rg-t"); if (p.r + td.rowSpan - 1 >= r2) k.push("rg-b"); if (p.c === c1) k.push("rg-l"); if (p.c + td.colSpan - 1 >= c2) k.push("rg-r"); td.classList.add.apply(td.classList, k); edged.push(td) });
    T.querySelectorAll("th.colhead").forEach(function (h) { var c = +h.dataset.col; if (c >= c1 && c <= c2) { h.classList.add("hl2"); lit.push(h) } }); T.querySelectorAll("tbody th.rowhead").forEach(function (h) { var n = +h.dataset.row; if (n >= r1 && n <= r2) { h.classList.add("hl2"); lit.push(h) } });
    return r;
  };

  /* ---------- 2. Typed values: new lines and fractions ---------- */
  var ce = S.commitEdit;
  S.commitEdit = function (raw) {
    var id = S.selected, c = S.getCell(id), fr = null, nl = typeof raw === "string" && raw.indexOf("\n") >= 0 && raw.charAt(0) !== "=";
    if (typeof raw === "string" && (!c.numfmt || c.numfmt === "general")) {
      var m = /^\s*(-?)(\d{1,9}) +(\d{1,4})\/(\d{1,4})\s*$/.exec(raw);
      if (m && +m[4]) { fr = 1; raw = String(+((m[1] ? -1 : 1) * (+m[2] + m[3] / m[4])).toPrecision(12)) }
    }
    var r = ce.call(this, raw); c = S.cells[id];
    if (c && fr) c.numfmt = "fraction";
    if (c && nl && !(c.fmt && c.fmt.wrap)) c.fmt = Object.assign({}, c.fmt, { wrap: true });
    if (fr || nl) { S.renderAll(); S.scheduleSave() }
    if (c && c.raw) widenFor(id);
    return r;
  };
  F.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && (e.altKey || e.metaKey && MAC && e.altKey) && S.editing) {
      e.preventDefault(); e.stopImmediatePropagation();
      var a = F.selectionStart, b = F.selectionEnd;
      F.value = F.value.slice(0, a) + "\n" + F.value.slice(b); F.setSelectionRange(a + 1, a + 1);
      F.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, true);
  S.widenCut = function () {
    var ch = 0; T.querySelectorAll("td.cell").forEach(function (td) { var i = td.firstChild, p; if (!i || !i.textContent || td._ov || td.colSpan > 1 || (S.cells[idOf(td)] || {}).fmt && S.cells[idOf(td)].fmt.wrap) return; p = E.parseRef(idOf(td)); var need = Math.ceil(textW(i, i.textContent)) + 18; if (need > colW(p.c) && need <= 260) { S.colWidths[p.c] = need; ch = 1 } });
    if (ch) { S.buildTable(); S.bindCellEvents(); S.renderAll() }
  };
  var tall = function () { F.classList.toggle("multi", F.value.indexOf("\n") >= 0) };
  F.addEventListener("input", tall);
  ["startEdit", "updateSelectionVisuals"].forEach(function (k) { var o = S[k]; S[k] = function () { var r = o.apply(this, arguments); tall(); return r } });

  /* ---------- 3. Suggest an earlier entry from the same column ---------- */
  F.addEventListener("input", function (e) {
    if (!S.editing || e.inputType !== "insertText" || S._noSuggest) return;
    var v = F.value; if (!v || /^[=+\-@'\d]/.test(v) || v.indexOf("\n") >= 0 || F.selectionEnd !== v.length) return;
    var p = E.parseRef(S.selected), low = v.toLowerCase(), hit = null, n = 0;
    function look(dir) {
      for (var r = p.r + dir, k = 0; r >= 0 && k < 2000; r += dir, k++) {
        var c = S.cells[E.cellId(p.c, r)], t = c && c.raw; if (t === void 0 || t === null || t === "") break;
        t = String(t); if (t.charAt(0) === "=" || t.length <= v.length || t.slice(0, v.length).toLowerCase() !== low) continue;
        if (hit === null) { hit = t; n = 1 } else if (hit.toLowerCase() !== t.toLowerCase()) { n = 2; return }
      }
    }
    look(-1); if (n < 2) look(1);
    if (n === 1 && !/[\n]/.test(hit)) { F.value = v + hit.slice(v.length); F.setSelectionRange(v.length, F.value.length) }
  });

  /* ---------- 4. Several separate areas (Cmd or Ctrl + click) ---------- */
  var ms = null;
  function box(a, b) {
    var p = E.parseRef(a), q = E.parseRef(b), o = [], c1 = Math.min(p.c, q.c), c2 = Math.max(p.c, q.c), r1 = Math.min(p.r, q.r), r2 = Math.max(p.r, q.r);
    if ((c2 - c1 + 1) * (r2 - r1 + 1) > 2e5) return null;
    for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) o.push(E.cellId(c, r)); return o;
  }
  function join(base, add) { var s = new Set(base); add.forEach(function (x) { s.add(x) }); return Array.from(s) }
  function show(ids, act) { S.selected = S.rangeAnchor = S.rangeEnd = act; S._specialSelection = ids; S._multi = ids; S.updateSelectionVisuals(); S.updateStatusBar(); ["statRef", "aiActiveRange"].forEach(function (k) { var e = document.getElementById(k); if (e) e.textContent = ids.length + " cells" }); var cr = document.getElementById("cellRef"); if (cr) cr.textContent = act }
  var plus = function (e) { return e.button === 0 && !e.shiftKey && !e.altKey && (MAC ? e.metaKey : e.ctrlKey) };
  T.addEventListener("mousedown", function (e) {
    if (!plus(e) || S.editing) return;
    var td = e.target.closest("td.cell"), th = !td && e.target.closest("th.colhead,th.rowhead");
    if (!td && !th || e.target.closest(".col-resize,.row-resize,.col-filter-btn,.am-cell-chk,.am-cell-star,a")) return;
    var base = S.rangeIds();
    if (th) {
      var col = th.classList.contains("colhead"), i = +th.getAttribute(col ? "data-col" : "data-row"), all = box(col ? E.cellId(i, 0) : E.cellId(0, i), col ? E.cellId(i, S.numRows - 1) : E.cellId(S.numCols - 1, i));
      if (!all || base.length > 2e5) return;
      e.preventDefault(); e.stopImmediatePropagation(); show(join(base, all), all[0]); return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    var id = idOf(td);
    if (base.length > 1 && base.indexOf(id) >= 0) { base = base.filter(function (x) { return x !== id }); show(base, base[base.length - 1]); return }
    ms = { base: base, a: id, z: id }; show(join(base, [id]), id);
  }, true);
  document.addEventListener("mousemove", function (e) {
    if (!ms) return; if (!e.buttons) { ms = null; return }
    var td = e.target.closest && e.target.closest("td.cell"), id = td && idOf(td); if (!id || id === ms.z) return;
    ms.z = id; var b = box(ms.a, id); if (b) show(join(ms.base, b), ms.a);
  });
  document.addEventListener("mouseup", function () { ms = null });
  var isMulti = function () { return !!S._multi && S._specialSelection === S._multi };
  var mv = S.moveSel; S.moveSel = function (a, b, ext) { if (ext && isMulti()) S._specialSelection = null; return mv.apply(this, arguments) };
  var sw = S.switchSheet; S.switchSheet = function () { S._specialSelection = S._multi = null; return sw.apply(this, arguments) };
  var cc = S.clipCopy;
  S.clipCopy = function (cut) {
    if (!isMulti()) return cc.apply(this, arguments);
    var ids = S._multi, rs = {}, cs = {}; ids.forEach(function (id) { var p = E.parseRef(id); rs[p.r] = cs[p.c] = 1 });
    var R = Object.keys(rs).map(Number).sort(function (a, b) { return a - b }), C = Object.keys(cs).map(Number).sort(function (a, b) { return a - b });
    if (cut || R.length * C.length !== ids.length) { toast(cut ? "Separate areas can't be cut. Select one area." : "These areas don't line up, so they can't be copied together. Pick areas in the same rows or columns.", "error"); return null }
    var a = S.rangeAnchor, z = S.rangeEnd, k;
    S._specialSelection = null; S.rangeAnchor = E.cellId(C[0], R[0]); S.rangeEnd = E.cellId(C[C.length - 1], R[R.length - 1]);
    try { k = cc.call(this, false) } finally { S.rangeAnchor = a; S.rangeEnd = z; S._specialSelection = ids }
    if (!k) return k;
    var pick = function (m) { return R.map(function (r) { return C.map(function (c) { return m[r - R[0]][c - C[0]] }) }) }, dom = document.createElement("table");
    dom.innerHTML = k.html; var H = Array.from(dom.rows).map(function (r) { return Array.from(r.cells).map(function (c) { return c.outerHTML }) });
    k.cells = pick(k.cells).map(function (row, r) { return row.map(function (x, c) { if (x && typeof x.raw === "string" && x.raw.charAt(0) === "=") x.raw = E.shiftFormula(x.raw, c + C[0] - C[c], r + R[0] - R[r]); return x }) });
    k.vals = pick(k.vals); k.w = C.length; k.h = R.length;
    k.tsv = R.map(function (r) { return C.map(function (c) { var t = ""; try { t = S.displayValue(E.cellId(c, r)).text } catch (e) {} return /[\t\n"]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }).join("\t") }).join("\n");
    k.html = "<table>" + pick(H).map(function (r) { return "<tr>" + r.join("") + "</tr>" }).join("") + "</table>";
    return k;
  };

  /* ---------- 5. Drag the edge of a selection to move it (Alt or Ctrl copies) ---------- */
  var mvs = null, ghost = document.createElement("div"); ghost.id = "moveGhost"; ghost.style.display = "none"; S.scroller.appendChild(ghost);
  function bounds() { var p = E.parseRef(S.rangeAnchor), q = E.parseRef(S.rangeEnd); return p && q && { c1: Math.min(p.c, q.c), c2: Math.max(p.c, q.c), r1: Math.min(p.r, q.r), r2: Math.max(p.r, q.r) } }
  function onEdge(e, td) {
    if (!td || S.editing || S._specialSelection || e.pointerType === "touch") return false;
    var p = E.parseRef(idOf(td)), b = bounds(); if (!p || !b || p.c < b.c1 || p.c > b.c2 || p.r < b.r1 || p.r > b.r2) return false;
    if ((b.c2 - b.c1 + 1) * (b.r2 - b.r1 + 1) > 5e4) return false;
    var r = td.getBoundingClientRect(), x = e.clientX, y = e.clientY;
    if (p.c === b.c2 && p.r === b.r2 && r.right - x < 11 && r.bottom - y < 11) return false;
    return p.c === b.c1 && x - r.left < 4 || p.c === b.c2 && r.right - x < 4 || p.r === b.r1 && y - r.top < 4 || p.r === b.r2 && r.bottom - y < 4;
  }
  T.addEventListener("mousedown", function (e) {
    if (e.button !== 0 || e.shiftKey || e.metaKey || e.ctrlKey && MAC || e.defaultPrevented || !e.isTrusted && !window.__testDrag) return;
    var td = e.target.closest("td.cell"); if (e.target.closest(".tb-chev,.am-cell-chk,.am-cell-star,a,button") || !onEdge(e, td)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    mvs = { b: bounds(), g: E.parseRef(idOf(td)), id: idOf(td), to: null };
  }, true);
  function place(id) {
    var p = E.parseRef(id), b = mvs.b, h = b.r2 - b.r1, w = b.c2 - b.c1, c = Math.max(0, p.c - (mvs.g.c - b.c1)), r = Math.max(0, p.r - (mvs.g.r - b.r1));
    mvs.to = c === b.c1 && r === b.r1 ? null : { c: c, r: r };
    var q = function (c, r) { return T.querySelector('td.cell[data-id="' + E.cellId(c, r) + '"]') }, a = q(c, r); if (!a) return;
    var ra = a.getBoundingClientRect(), sr = S.scroller.getBoundingClientRect(), W = 0, H = 0, i;
    for (i = 0; i <= w; i++) W += colW(c + i); for (i = 0; i <= h; i++) H += +S.rowHeights[r + i] || 26;
    ghost.style.cssText = "display:block;left:" + (ra.left - sr.left + S.scroller.scrollLeft) + "px;top:" + (ra.top - sr.top + S.scroller.scrollTop) + "px;width:" + W + "px;height:" + H + "px";
  }
  document.addEventListener("mousemove", function (e) {
    var td = e.target.closest && e.target.closest("td.cell");
    if (mvs) { if (!e.buttons) { mvs = null; ghost.style.display = "none"; return } if (td && idOf(td) !== mvs.last) { mvs.last = idOf(td); if (mvs.last !== mvs.id || mvs.to) place(mvs.last) } return }
    if (!e.buttons) T.classList.toggle("edge-hover", !!td && onEdge(e, td));
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mvs) { mvs = null; ghost.style.display = "none"; e.stopPropagation() } }, true);
  document.addEventListener("mouseup", function (e) {
    if (!mvs) return; var m = mvs, b = m.b; mvs = null; ghost.style.display = "none";
    if (!m.to) { S.select(m.id); return }
    var copy = e.altKey || e.ctrlKey, w = b.c2 - b.c1, h = b.r2 - b.r1, full = false;
    for (var r = 0; r <= h && !full; r++) for (var c = 0; c <= w; c++) {
      var tc = m.to.c + c, tr = m.to.r + r, inside = !copy && tc >= b.c1 && tc <= b.c2 && tr >= b.r1 && tr <= b.r2, x = S.cells[E.cellId(tc, tr)];
      if (!inside && x && x.raw !== "" && x.raw !== void 0 && x.raw !== null) { full = true; break }
    }
    if (full && !confirm("There is already data here. Replace it?")) return;
    if (!S.clipCopy(!copy)) return;
    S.select(E.cellId(m.to.c, m.to.r)); S.clipPaste(null, "all");
    S._clip = null; T.querySelectorAll(".copy-src,.is-cut").forEach(function (x) { x.classList.remove("copy-src", "is-cut") });
  }, true);

  /* ---------- 6. Filters belong to their sheet, are saved, and can be kept as named views ---------- */
  var sheet = function () { return S.workbook.sheets[S.workbook.active] };
  function packFilters() {
    var v = {}, c = S._filterConds || {}, n = 0;
    Object.keys(S.activeFilters || {}).forEach(function (k) { v[k] = Array.from(S.activeFilters[k]); n++ });
    return n || Object.keys(c).length ? { v: v, c: JSON.parse(JSON.stringify(c)) } : null;
  }
  function unpack(f) {
    S.activeFilters = {}; S._filterConds = {};
    if (!f) return;
    Object.keys(f.v || {}).forEach(function (k) { S.activeFilters[k] = new Set(f.v[k]) });
    S._filterConds = JSON.parse(JSON.stringify(f.c || {}));
  }
  var busy = false;
  S.saveFilters = function () {
    if (busy) return; var s = sheet(); if (!s) return;
    var f = packFilters(), had = JSON.stringify(s.flt || null);
    if (f) s.flt = f; else delete s.flt;
    if (had !== JSON.stringify(f)) S.scheduleSave();
  };
  var arf = S.applyRowFilters; S.applyRowFilters = function () { S.saveFilters(); return arf.apply(this, arguments) };
  function restore() { var s = sheet(), any = Object.keys(S.activeFilters || {}).length || Object.keys(S._filterConds || {}).length; if (!s || !s.flt && !any) return; busy = true; try { unpack(s.flt); S._afHidden = {}; arf.call(S) } finally { busy = false } }
  var sw2 = S.switchSheet; S.switchSheet = function (n) { var was = S.workbook.active, r = sw2.apply(this, arguments); if (S.workbook.active !== was) restore(); return r };
  ["undo", "redo"].forEach(function (k) { var o = S[k]; if (o) S[k] = function () { var r = o.apply(this, arguments); if (JSON.stringify(packFilters()) !== JSON.stringify(sheet() && sheet().flt || null)) restore(); return r } });
  setTimeout(restore, 400);
  if (S._structHooks) S._structHooks.push(function (kind, at, d) {
    if (!/^c/.test(kind)) return; var s = sheet(), fix = function (o) { var x = {}; Object.keys(o || {}).forEach(function (k) { k = +k; if (d < 0 && k >= at && k < at - d) return; x[k >= at ? k + d : k] = o[k] }); return x };
    var mv2 = function (f) { return f && { v: fix(f.v), c: fix(f.c) } };
    if (s.flt) { s.flt = mv2(s.flt); unpack(s.flt) } (s.views || []).forEach(function (w) { w.flt = mv2(w.flt) });
  });
  var list = document.getElementById("filterValuesList");
  if (list) list.addEventListener("click", function (e) {
    var b = e.target.closest(".flt-only"); if (!b) return; e.preventDefault(); e.stopPropagation();
    var sb = document.getElementById("filterSearchBox"); if (sb && sb.value) { sb.value = ""; if (sb.oninput) sb.oninput() }
    list.querySelectorAll(".chk-filter-val").forEach(function (c) { c.checked = c.getAttribute("data-val") === b.dataset.only });
    if (!list.querySelector(".chk-filter-val:checked")) { list.insertAdjacentHTML("beforeend", '<input type="checkbox" hidden checked class="chk-filter-val" data-val="' + b.dataset.only + '">') }
    S._only = 1; document.getElementById("btnFilterApply").click();
  });

  /* ---------- small dialogs ---------- */
  function dialog(title, html) {
    var d = document.createElement("dialog"); d.className = "gp-dlg"; d.setAttribute("aria-label", title);
    d.innerHTML = "<h3>" + title + '</h3><div class="gp-body">' + html + "</div>"; document.body.appendChild(d);
    d.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter" && e.target.tagName === "INPUT") { var b = d.querySelector(".primary"); if (b) { e.preventDefault(); b.click() } } });
    d.addEventListener("close", function () { d.remove() }); d.addEventListener("click", function (e) { if (e.target.closest("[data-x]")) d.close() });
    d.showModal(); return d;
  }
  var esc = function (s) { return S.escHtml(s) };
  function views() {
    var s = sheet(), d = dialog("Filter views", "");
    function draw() {
      var f = packFilters(), l = s.views || [];
      d.querySelector(".gp-body").innerHTML = "<p>Keep different filters for this sheet and switch between them.</p>" +
        (l.length ? "<ul>" + l.map(function (v, i) { return '<li><button type="button" class="tb-btn" data-go="' + i + '">' + esc(v.name) + '</button><button type="button" class="tb-btn" data-del="' + i + '" aria-label="Delete ' + esc(v.name) + '">Delete</button></li>' }).join("") + "</ul>" : "<p class='gp-mute'>No saved views yet.</p>") +
        (f ? '<label>Save the current filter as<input id="gpName" class="tb-select" maxlength="60" placeholder="Unpaid only"></label>' : '<p class="gp-mute">To save a view, filter a column first.</p>') +
        '<div class="gp-foot"><button type="button" class="tb-btn" data-all>Show all rows</button><button type="button" class="tb-btn" data-x>Close</button>' + (f ? '<button type="button" class="tb-btn primary" data-save>Save view</button>' : "") + "</div>";
    }
    draw();
    d.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.go) { unpack(s.views[+b.dataset.go].flt); S.applyRowFilters(); d.close() }
      else if (b.dataset.del) { S.pushUndo(); s.views.splice(+b.dataset.del, 1); S.scheduleSave(); draw() }
      else if (b.hasAttribute("data-all")) { unpack(null); S.applyRowFilters(); d.close() }
      else if (b.hasAttribute("data-save")) {
        var n = d.querySelector("#gpName").value.trim(); if (!n) { d.querySelector("#gpName").focus(); return }
        S.pushUndo(); s = sheet(); s.views = (s.views || []).filter(function (v) { return v.name !== n }).concat({ name: n, flt: packFilters() }); S.scheduleSave(); draw();
      }
    });
  }

  /* ---------- 7. Dropdown lists from other sheets, formulas, or another cell's choice ---------- */
  S.dvEval = function (rule, id, strict) {
    var src = String(rule.src).replace(/^=/, ""), at = E.parseRef(rule.at || id || S.selected), me = E.parseRef(id || S.selected), v;
    if (at && me && (at.c !== me.c || at.r !== me.r)) src = E.shiftFormula("=" + src, me.c - at.c, me.r - at.r).slice(1);
    try { v = E.evaluateFormula(src, S.workbook.active, id || S.selected, S.getValue) } catch (e) { return strict && !/^(NA|CALC)$/.test(e.type) ? null : [] }
    if (v && v.__arr) v = v.m; if (v && v.range) v = v.range.map(function (r) { return S.getValue(r.sheet, r.id) });
    var out = [], put = function (x) { if (Array.isArray(x)) x.forEach(put); else if (x !== "" && x !== null && x !== void 0 && typeof x !== "object" && out.indexOf(String(x)) < 0) out.push(String(x)) }; put(v);
    if (v && v.error && strict && !/^(NA|CALC)$/.test(v.error)) return null; return out;
  };
  function linked() {
    var b = bounds(), a1 = E.cellId(b.c1, b.r1), z = E.cellId(b.c2, b.r2), by = b.c1 > 0 ? E.cellId(b.c1 - 1, b.r1) : "";
    var d = dialog("Linked dropdown", "<p>The choices in one cell depend on another cell. For example, pick a country and see only its cities.</p>" +
      '<label>Cells that get the dropdown<input class="tb-select" id="gpTo" value="' + (a1 === z ? a1 : a1 + ":" + z) + '"></label>' +
      '<label>First cell they depend on<input class="tb-select" id="gpBy" value="' + by + '" placeholder="A2"></label>' +
      '<label>Two-column list: group, then item<input class="tb-select" id="gpList" placeholder="Lists!A2:B50"></label><p class="gp-err" role="alert"></p>' +
      '<div class="gp-foot"><button type="button" class="tb-btn" data-x>Cancel</button><button type="button" class="tb-btn primary" data-ok>Create</button></div>');
    d.querySelector("[data-ok]").onclick = function () {
      var g = function (i) { return d.querySelector(i).value.trim() }, err = function (m) { d.querySelector(".gp-err").textContent = m };
      var to = /^\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?$/i.exec(g("#gpTo")), dep = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(g("#gpBy")), li = /^(.*!)?\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)$/i.exec(g("#gpList"));
      if (!to) return err("Write the cells like B2:B20."); if (!dep) return err("Write one cell, like A2."); if (!li || E.colIndex(li[4].toUpperCase()) !== E.colIndex(li[2].toUpperCase()) + 1) return err("The list needs two columns side by side, like Lists!A2:B50.");
      var sh = li[1] || "", nm = sh.replace(/!$/, "").replace(/^'|'$/g, "").replace(/''/g, "'"); if (nm && !S.workbook.sheets[nm]) return err('There is no sheet called "' + nm + '".');
      var col = function (c) { return sh + "$" + c.toUpperCase() + "$" + li[3] + ":$" + c.toUpperCase() + "$" + li[5] }, first = (to[1] + to[2]).toUpperCase();
      var ids = box(first, to[3] ? (to[3] + to[4]).toUpperCase() : first); if (!ids) return err("That is too many cells.");
      S.pushUndo(); var rule = { type: "list", list: [], mode: "stop", msg: "", at: first, src: "=FILTER(" + col(li[4]) + "," + col(li[2]) + "=$" + dep[1].toUpperCase() + dep[2] + ',"")' };
      ids.forEach(function (id) { S.getCell(id).dv = Object.assign({}, rule) });
      S.renderAll(); S.scheduleSave(); S.updateSelectionVisuals(); d.close(); toast("Linked dropdown added to " + ids.length + (ids.length === 1 ? " cell." : " cells."), "success");
    };
  }

  /* ---------- 8. Protect only the formulas ---------- */
  function lockFormulas() {
    var s = sheet(); if (s.protect) { var r = A.protect.off(""); toast(r.error ? "This sheet has a password. Use Review, then Unprotect." : "Protection is off.", r.error ? "error" : "info"); return }
    if (!Object.keys(S.cells).some(function (k) { return /^=/.test(String(S.cells[k].raw || "")) })) return toast("This sheet has no formulas to protect.");
    A.protect.on({ formulasOnly: true, fmt: true, ins: true }); toast("Formulas are protected. You can still type in every other cell.", "success");
  }

  /* ---------- 9. Space ticks boxes ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== " " || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || S.editing) return;
    var t = e.target; if (t && t !== F && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName) || document.querySelector("dialog[open]")) return;
    var isBox = function (id) { var c = S.cells[id]; return c && c.widget && c.widget.type === "checkbox" && !(S.prCellLocked && S.prCellLocked(id)) }; if (!isBox(S.selected)) return;
    e.preventDefault(); e.stopImmediatePropagation(); var on = String(S.cells[S.selected].raw).toUpperCase() === "TRUE";
    S.pushUndo(); S.rangeIds().filter(isBox).forEach(function (id) { S.cells[id].raw = on ? "FALSE" : "TRUE" }); S.renderAll(); S.scheduleSave();
  }, true);

  A.gridPlus = { filterViews: views, linkedDropdown: linked, lockFormulas: lockFormulas };
  var M = window.AmiyoMenus && AmiyoMenus.specs.mData;
  if (M) { var k = M.findIndex(function (x) { return x && x.id === "btnDataClearFilters" }); M.splice(k + 1, 0, { t: "Filter views…", fn: views }); k = M.findIndex(function (x) { return x && x.id === "btnDataValidationModal" }); M.splice(k + 1, 0, { t: "Linked dropdown…", fn: linked }, { t: "Protect formulas only", fn: lockFormulas }) }
  setTimeout(S.refreshFit, 0);
})();
