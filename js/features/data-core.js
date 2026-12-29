/* Data core: one idea of "the table" and the jobs that change it (sort, repeated rows, split a column).
   The Data tab, the column menus, COSMOS and the AI tools all come through here. */
(function (S) {
  "use strict";
  var E = S.Engine, D = S.data = {};
  var isSet = function (c) { return !!c && c.raw !== "" && c.raw !== undefined && c.raw !== null };
  var text = function (c, r) { return String((S.displayValue(E.cellId(c, r)) || {}).text || "").trim() };
  var plain = function (s) { return String(s).trim().replace(/\s+/g, " ").toLowerCase() };
  var addr = D.addr = function (g) { return E.cellId(g.c1, g.r1) + ":" + E.cellId(g.c2, g.r2) };
  function oops(m) { var e = new Error(m); e.plain = true; throw e }
  function toast(m, k) { S.showAmiyoToast(m, k || "info", 4200) }
  /* fn throws a plain sentence when it can't be done: show it and leave the sheet alone */
  D.tell = function (fn) { try { return fn() } catch (e) { if (!e.plain) { if (e && e.message) toast(e.message, "error"); console.warn(e); return null } toast(e.message, "error"); return null } };

  /* ---------- where the table is ---------- */
  function filled() {
    var rows = new Map, id, p, add = function (id) { p = E.parseRef(id); if (!p) return; var s = rows.get(p.r); if (!s) rows.set(p.r, s = new Set); s.add(p.c) };
    for (id in S.cells) if (isSet(S.cells[id])) add(id); for (id in S.spillMap || {}) add(id); return rows;
  }
  function grow(o, c, r) {
    var g = { c1: c, c2: c, r1: r, r2: r }, more = true, hit = function (row) { var s = o.get(row), ok = false; if (s) s.forEach(function (x) { if (x >= g.c1 - 1 && x <= g.c2 + 1) ok = true }); return ok };
    var side = function (col) { for (var i = g.r1; i <= g.r2; i++) { var s = o.get(i); if (s && s.has(col)) return true } return false };
    while (more) { more = false; while (g.r1 > 0 && hit(g.r1 - 1)) { g.r1--; more = true } while (hit(g.r2 + 1)) { g.r2++; more = true } while (g.c1 > 0 && side(g.c1 - 1)) { g.c1--; more = true } while (side(g.c2 + 1)) { g.c2++; more = true } }
    while (g.r1 < g.r2 && !o.has(g.r1)) g.r1++; while (g.r2 > g.r1 && !o.has(g.r2)) g.r2--; while (g.c1 < g.c2 && !side(g.c1)) g.c1++; while (g.c2 > g.c1 && !side(g.c2)) g.c2--;
    return g;
  }
  var width = function (o, g, r) { var n = 0, s = o.get(r); if (s) s.forEach(function (c) { if (c >= g.c1 && c <= g.c2) n++ }); return n };
  function headed(g) {
    if (g.r2 <= g.r1) return false; var c, i, t, v, any = false, years = true, num = 0;
    for (c = g.c1; c <= g.c2; c++) { t = text(c, g.r1); if (!t) continue; any = true; v = Number(t); if (!isNaN(v)) { num++; if (c === g.c1 || v < 1900 || v > 2100 || v % 1) years = false } }
    if (!any || num && !years) return false; if (num) return true;
    /* a name that comes back lower down is data, unless numbers under it show that the first row is a heading */
    for (c = g.c1; c <= g.c2; c++) if (typeof S.getValue(S.workbook.active, E.cellId(c, g.r1 + 1)) === "number") return true;
    for (c = g.c1; c <= g.c2; c++) { t = plain(text(c, g.r1)); if (t) for (i = g.r1 + 1; i <= Math.min(g.r2, g.r1 + 200); i++) if (plain(text(c, i)) === t) return false } return true;
  }
  /* the summary rows at the bottom of a block */
  function sums(g, floor) {
    var n = 0, cols = [], c; for (c = g.c1; c <= g.c2; c++) cols.push(c);
    while (n < 6 && g.r2 - n > floor) { var r = g.r2 - n, m = [cols.map(function (c) { return text(c, r) })]; m.sheetRows = [r]; m.cols = cols; if (!S.isSumRow(m, 0)) break; n++ } return n;
  }
  /* o: range "A3:F9", or the selection. Fields: c1 c2 r1 r2, head (has a heading row), lo and hi (its records), sums (Total rows under them), wide (a part was selected, the whole table was taken) */
  D.table = function (o) {
    o = o || {}; var f = filled(), a = E.parseRef(o.at || S.rangeAnchor || S.selected), b = E.parseRef(o.at || S.rangeEnd || S.selected), g, sel, whole, p;
    if (o.range) { p = String(o.range).toUpperCase().replace(/\$/g, "").split(":").map(function (x) { return E.parseRef(x) }); if (!p[0] || p.length > 1 && !p[1]) oops("“" + o.range + "” is not a range. Write it like A3:F40."); a = p[0]; b = p[1] || p[0] }
    sel = { c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) };
    whole = grow(f, a.c, a.r); while (whole.r1 < whole.r2 && width(f, whole, whole.r1) === 1 && width(f, whole, whole.r1 + 1) > 1) whole.r1++;
    if (!width(f, whole, whole.r1)) return null; whole.head = headed(whole);
    var many = sel.r2 > sel.r1 || sel.c2 > sel.c1; g = whole;
    if (many) {
      var last = whole.r2; sel.r2 = Math.min(sel.r2, Math.max(sel.r1, last)); var inside = sel.c1 >= whole.c1 && sel.c2 <= whole.c2 && sel.r1 >= whole.r1;
      if (o.range && !o.widen) g = sel;
      else if (sel.r1 > whole.r2 || sel.c1 > whole.c2) g = sel;
      else if (inside && (sel.c1 > whole.c1 || sel.c2 < whole.c2)) { g = whole; g.wide = true } /* part of the columns: a record must stay together */
      else if (sel.r1 <= whole.r1 && sel.r2 >= whole.r2) g = whole;
      else g = sel;
      if (g === sel) g.head = sel.r1 === whole.r1 ? whole.head : sel.r1 > whole.r1 && sel.r2 <= whole.r2 ? false : headed(sel);
    }
    if (o.head !== undefined) g.head = !!o.head;
    g.lo = g.r1 + (g.head ? 1 : 0); g.sums = sums(g, g.lo); g.hi = g.r2 - g.sums; g.at = addr({ c1: g.c1, c2: g.c2, r1: g.r1, r2: g.hi });
    g.name = function (c) { return g.head && text(c, g.r1) || "Column " + E.colName(c) };
    g.names = function () { var l = []; for (var c = g.c1; c <= g.c2; c++) l.push(g.name(c)); return l };
    g.col = function (x) { var t = plain(x), l = g.names().map(plain), i = l.indexOf(t); if (i >= 0) return g.c1 + i; if (/^[a-z]{1,3}$/.test(t)) { i = E.colIndex(t.toUpperCase()); if (i >= g.c1 && i <= g.c2) return i } return oops("There is no column “" + x + "”. Columns: " + g.names().join(", ")) };
    return g;
  };
  D.need = function (o, n) { var g = D.table(o); if (!g || g.hi - g.lo + 1 < (n || 1)) oops(n > 1 ? "Click a cell inside a table with at least two rows of data." : "Click a cell inside a table first."); return g };
  /* the table that has this column: the one you are in, else the biggest one that spans it */
  D.tableOf = function (col) {
    var g = D.table({ at: S.selected }); if (g && col >= g.c1 && col <= g.c2 && g.hi > g.lo) return g; var best = null, r = 0, f = filled(), max = 0; f.forEach(function (_, k) { if (k > max) max = k });
    for (; r <= max; r++) if (f.has(r) && f.get(r).has(col)) { var t = D.table({ at: E.cellId(col, r) }); if (!t) continue; if (!best || t.hi - t.lo > best.hi - best.lo) best = t; r = t.r2 } return best;
  };
  /* The rows a filter may hide. The title, the headings, Total rows and notes below them always stay. */
  S.filterSpan = function () {
    var f = filled(), l = Array.from(f.keys()).sort(function (a, b) { return a - b }), i = 0, z = l.length - 1, all = { c1: Infinity, c2: 0 }; if (!l.length) return { head: 0, first: 1, last: 0 };
    f.forEach(function (s) { s.forEach(function (c) { if (c < all.c1) all.c1 = c; if (c > all.c2) all.c2 = c }) });
    while (i < z && f.get(l[i]).size === 1 && f.get(l[i + 1]).size > 1) i++;
    if (f.get(l[i]).size > 1) while (z > i + 1 && f.get(l[z]).size === 1 && l[z] - l[z - 1] > 1) z--;
    var g = { c1: all.c1, c2: all.c2, r1: l[i], r2: l[z] }, n = sums(g, l[i] + 1); return { head: l[i], first: l[i] + 1, last: l[z] - n };
  };

  /* ---------- formulas that move with their row ---------- */
  var REF = /("(?:[^"]|"")*"|\[[^\]]*\])|(^|[^A-Za-z0-9_.$\]!'])((?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?(\$?[A-Z]{1,3}\$?)(\d+)(?:(:\$?[A-Z]{1,3}\$?)(\d+))?(?![\w(!])/gi;
  /* one(row, col) and span(row, row, col, col) give the new row numbers, or null when there is none. Rows count from 0. */
  function remap(raw, own, one, span, foreign) {
    if (typeof raw !== "string" || raw.charAt(0) !== "=") return raw; var lost = false;
    var out = raw.replace(REF, function (m, str, pre, sheet, c1, r1, c2, r2) {
      if (str !== undefined) return m; if (sheet ? plain(sheet.slice(0, -1).replace(/^'|'$/g, "").replace(/''/g, "'")) !== plain(own) : foreign) return m;
      var a = E.colIndex(c1.replace(/\$/g, "").toUpperCase()), n;
      if (r2 === undefined) { n = one(+r1 - 1, a); if (n === null) { lost = true; return pre + "#REF!" } return pre + (sheet || "") + c1 + (n + 1) }
      n = span(+r1 - 1, +r2 - 1, a, E.colIndex(c2.replace(/[$:]/g, "").toUpperCase())); if (n === null) { lost = true; return pre + "#REF!" } return pre + (sheet || "") + c1 + (n[0] + 1) + c2 + (n[1] + 1);
    });
    return { raw: out, lost: lost };
  }
  function clear(g, lo, hi, what) {
    var sh = S.workbook.sheets[S.workbook.active], id, p; if (S.workbook.readOnly) oops("The workbook is read-only.");
    if ((sh.merges || []).some(function (m) { return m.r2 >= lo && m.r1 <= hi && m.c2 >= g.c1 && m.c1 <= g.c2 })) oops("Merged cells are in the way. Unmerge them first.");
    if (sh.protect) for (var r = lo; r <= hi; r++) for (var c = g.c1; c <= g.c2; c++) if (S.prCellLocked(E.cellId(c, r))) oops("Those cells are locked. Unprotect the sheet first.");
    for (id in S.spillMap || {}) { p = E.parseRef(id); if (p && p.r >= lo && p.r <= hi && p.c >= g.c1 && p.c <= g.c2) oops("A formula in this table fills several cells, so its rows can’t be " + what + ".") }
  }
  function redraw() { var af = S.activeFilters || {}, fc = S._filterConds || {}; if (Object.keys(af).length || Object.keys(fc).length) S.applyRowFilters(); else S.renderAll(); S.scheduleSave() }
  D.redraw = redraw;

  /* ---------- sort ---------- */
  var DAYS = "monday tuesday wednesday thursday friday saturday sunday".split(" "), MONTHS = "january february march april may june july august september october november december".split(" ");
  /* the usual order of a column of days, months, levels or stages; null when it has none */
  D.usual = function (vals) {
    var seen = []; vals.forEach(function (v) { v = String(v).trim(); if (v && seen.indexOf(v) < 0 && seen.length < 60) seen.push(v) }); if (seen.length < 2 || seen.length > 40) return null;
    var by = function (names) { var at = function (v) { v = v.toLowerCase().replace(/\.$/, ""); return v.length < 3 ? -1 : names.findIndex(function (n) { return n === v || n.slice(0, 3) === v || n.slice(0, 4) === v }) }; return seen.every(function (v) { return at(v) >= 0 }) ? seen.slice().sort(function (a, b) { return at(a) - at(b) }) : null };
    return by(DAYS) || by(MONTHS) || S.V.levels(seen);
  };
  function keysOf(g, lv) {
    var n = S.workbook.active, k = [], r, id, c, v, t, L = lv.sortOn || "val", list, days = 0, words = 0, raw = [];
    for (r = g.lo; r <= g.hi; r++) {
      id = E.cellId(lv.col, r); c = S.cells[id];
      if (L === "color" || L === "fontcolor") { v = c && c.fmt && c.fmt[L === "color" ? "bg" : "color"]; k.push(v ? [1, String(v).toLowerCase()] : [9, ""]); continue }
      if (!isSet(c)) { k.push([9, ""]); continue } v = S.getValue(n, id); t = text(lv.col, r);
      if (v && typeof v === "object" || /^#[A-Z\/0]+[!?A]?$/.test(t)) k.push([5, t]); else if (typeof v === "number" && isFinite(v)) k.push([0, v]); else if (!t) k.push([9, ""]); else { words++; if (/\d/.test(t) && S.V.day(t) !== null) days++; k.push([1, t]) }
    }
    if (L === "color" || L === "fontcolor") return k;
    if (days && days > words * .6) return k.map(function (x) { if (x[0] !== 1) return x; var d = /\d/.test(x[1]) ? S.V.day(x[1]) : null; return d === null ? x : [0, d + 25569] });
    list = lv.list || (L === "usual" || L === "auto") && D.usual(k.filter(function (x) { return x[0] === 1 }).map(function (x) { return x[1] })); if (!list) return k;
    list = list.map(plain); lv.used = list; return k.map(function (x) { if (x[0] === 9 || x[0] === 5) return x; var i = list.indexOf(plain(x[1])); return i < 0 ? [2, x[1]] : [0, i] });
  }
  /* o: levels [{col, sortOn: val | usual | auto | color | fontcolor, asc, list}], range, hasHeaders, caseSensitive */
  D.sort = function (o) {
    var g = o.table || D.need({ range: o.range, head: o.hasHeaders, at: o.at, widen: o.widen }, 2), lv = (o.levels || []).map(function (l) { l.col = +l.col; if (!(l.col >= g.c1 && l.col <= g.c2)) oops("Column " + E.colName(l.col) + " is not in " + g.at + "."); return l }); if (!lv.length) oops("Choose a column to sort by.");
    clear(g, g.lo, g.hi, "sorted"); var K = lv.map(function (l) { return keysOf(g, l) }), from = [], i, coll = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }), exact = o.caseSensitive;
    for (i = 0; i <= g.hi - g.lo; i++) from.push(i);
    from.sort(function (a, b) {
      for (var j = 0; j < lv.length; j++) {
        var x = K[j][a], y = K[j][b], d = lv[j].asc === false ? -1 : 1, q; if (x[0] === 9 || y[0] === 9) { if (x[0] === y[0]) continue; return x[0] === 9 ? 1 : -1 } if (x[0] !== y[0]) return (x[0] - y[0]) * d;
        q = typeof x[1] === "number" ? x[1] - y[1] : exact ? (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0) : coll.compare(x[1], y[1]); if (q) return q * d;
      } return a - b;
    });
    var out = { ok: true, sortedRows: from.length, levels: lv.length, range: addr(g), table: g, usual: lv.some(function (l) { return l.used }) }; if (from.every(function (x, i) { return x === i })) { out.already = true; return out }
    var n = S.workbook.active, moved = [], c, bad = "";
    from.forEach(function (src, dst) {
      for (c = g.c1; c <= g.c2; c++) {
        var x = S.cells[E.cellId(c, g.lo + src)]; if (!x) continue; var a = g.lo + src, b = g.lo + dst, y = x;
        if (typeof x.raw === "string" && x.raw.charAt(0) === "=" && a !== b) {
          var mine = function (k) { return k >= g.c1 && k <= g.c2 }, z = remap(x.raw, n, function (r, k) { return r === a && mine(k) ? b : r >= g.lo && r <= g.hi && mine(k) ? null : r }, function (r1, r2, k1, k2) { if (r1 > r2) { var t = r1; r1 = r2; r2 = t } if (k2 < g.c1 || k1 > g.c2 || r2 < g.lo || r1 > g.hi || r1 <= g.lo && r2 >= g.hi) return [r1, r2]; return r1 === a && r2 === a ? [b, b] : null });
          if (z.lost) { bad = bad || g.name(c) } y = Object.assign({}, x, { raw: z.raw });
        }
        moved.push([E.cellId(c, b), y]);
      }
    });
    if (bad) oops("“" + bad + "” has formulas that use other rows of the table, such as a running total. Sorting would give wrong numbers, so nothing was changed. Turn that column into values first.");
    S.pushUndo(); for (i = g.lo; i <= g.hi; i++) for (c = g.c1; c <= g.c2; c++) delete S.cells[E.cellId(c, i)]; moved.forEach(function (m) { S.cells[m[0]] = m[1] }); redraw(); return out;
  };
  D.orderWord = function (g, col, asc, usual) {
    if (usual) return asc ? "in the usual order" : "in the usual order, turned round"; for (var r = g.lo; r <= Math.min(g.hi, g.lo + 20); r++) { var t = text(col, r); if (!t) continue; var v = S.getValue(S.workbook.active, E.cellId(col, r)), d = /\d/.test(t) && S.V.day(t) !== null && isNaN(Number(t)); return d ? (asc ? "oldest first" : "newest first") : typeof v === "number" ? (asc ? "smallest first" : "largest first") : asc ? "A to Z" : "Z to A" } return asc ? "A to Z" : "Z to A";
  };
  D.quickSort = function (asc, col) {
    return D.tell(function () {
      var g = col === undefined ? D.need({}, 2) : D.tableOf(col); if (!g) oops("There is nothing to sort in this column."); if (col === undefined) col = E.parseRef(S.rangeAnchor || S.selected).c; if (col < g.c1 || col > g.c2) oops("Click a cell inside the column you want to sort by.");
      var r = D.sort({ table: g, levels: [{ col: col, asc: asc }] }), w = "by " + g.name(col) + ", " + D.orderWord(g, col, asc); toast(r.already ? "The rows are already " + w.replace("by", "in order by") + "." : "Sorted " + r.sortedRows.toLocaleString() + " rows " + w + "." + (g.sums ? " The Total row stayed at the bottom." : ""), "success"); return r;
    });
  };
  S.sortByColumn = function (c, asc) { return D.quickSort(asc !== false, c) };

  /* ---------- repeated rows ---------- */
  /* rows that repeat an earlier one (or a later one, keep: "last") in the chosen columns */
  D.repeats = function (g, cols, o) {
    o = o || {}; cols = cols && cols.length ? cols : null; var seen = new Map, out = [], n = 0, c, r;
    for (r = g.lo; r <= g.hi; r++) { var key = [], any = false; for (c = g.c1; c <= g.c2; c++) { var t = text(c, r); if (t) any = true; if (!cols || cols.indexOf(c) >= 0) key.push(o.caseSensitive ? t : plain(t)) } if (!any) continue; n++; if (key.every(function (k) { return k === "" })) continue; key = key.join("\u0001"); if (!seen.has(key)) seen.set(key, r); else if (o.keep === "last") { out.push(seen.get(key)); seen.set(key, r) } else out.push(r) }
    out.rows = n; return o.keep === "last" ? Object.assign(out.sort(function (a, b) { return a - b }), { rows: n }) : out;
  };
  /* take rows out of the table; everything that points at it follows */
  D.dropRows = function (g, gone) {
    clear(g, gone[0], g.r2, "removed"); var id, p, beside = false, f = filled(), runs = []; gone.forEach(function (r) { var l = runs[runs.length - 1]; if (l && l[1] === r - 1) l[1] = r; else runs.push([r, r]) });
    for (var r = g.lo; r <= g.r2 && !beside; r++) { var s = f.get(r); if (s) s.forEach(function (c) { if (c < g.c1 || c > g.c2) beside = true }) }
    var sh = S.workbook.sheets[S.workbook.active], n = S.workbook.active; S.pushUndo();
    if (!beside && gone.length <= 60) {
      var keep = ["pushUndo", "renderAll", "buildTable", "bindCellEvents", "scheduleSave"].map(function (k) { return [k, S[k]] }); keep.forEach(function (k) { S[k[0]] = function () { } });
      try { runs.reverse().forEach(function (x) { for (var r = x[1]; r >= x[0]; r--) S.deleteRow(r) }) } finally { keep.forEach(function (k) { S[k[0]] = k[1] }) }
      S.buildTable(); S.bindCellEvents(); redraw(); return;
    }
    /* something stands beside the table, or there are many: only the table's own cells move up */
    var np = {}, at = g.lo, out = new Set(gone), up = [], down = [], k; for (r = g.lo; r <= g.r2; r++) np[r] = out.has(r) ? -1 : at++; for (r = g.lo, k = g.lo; r <= g.r2; r++) { down[r] = k; if (np[r] >= 0) k++ } for (r = g.r2, k = at - 1; r >= g.lo; r--) { up[r] = k; if (np[r] >= 0) k-- }
    var one = function (r, c) { return c < g.c1 || c > g.c2 || !(r in np) ? r : np[r] < 0 ? null : np[r] }, span = function (a, b, c1, c2) { if (c1 < g.c1 || c2 > g.c2 || b < g.lo || a > g.r2) return [a, b]; var x = a in np ? down[a] : a, y = b in np ? up[b] : b; return y < x ? null : [x, y] }, slots = [];
    for (id in S.cells) { p = E.parseRef(id); if (p && p.r >= g.lo && p.r <= g.r2 && p.c >= g.c1 && p.c <= g.c2) { slots.push([p, S.cells[id]]); } } slots.forEach(function (x) { delete S.cells[E.cellId(x[0].c, x[0].r)] }); slots.forEach(function (x) { if (np[x[0].r] >= 0) S.cells[E.cellId(x[0].c, np[x[0].r])] = x[1] });
    S.workbook.order.forEach(function (name) { var cs = S.workbook.sheets[name].cells; for (var id in cs) { var x = cs[id]; if (x && typeof x.raw === "string" && x.raw.charAt(0) === "=") { if (name !== n && x.raw.indexOf("!") < 0) continue; var z = name === n ? remap(x.raw, n, one, span) : remap(x.raw, n, one, span, true); if (z.raw !== x.raw) x.raw = z.raw } } });
    redraw();
  };
  D.removeRepeats = function (o) {
    var g = o.table || D.need({ range: o.range, head: o.hasHeaders }, 2), gone = D.repeats(g, o.cols, o), res = { ok: true, removed: gone.length, kept: gone.rows - gone.length, table: g, rows: gone.map(function (r) { return r + 1 }) }; if (o.preview || !gone.length) { if (o.preview) res.removed = 0, res.found = gone.length; return res } D.dropRows(g, gone); return res;
  };

  /* ---------- split a column ---------- */
  var MARKS = [",", "\t", ";", "|", " / ", "/", " - ", " ", "-", "_"];
  D.markOf = function (rows) { var l = rows.filter(function (t) { return t.trim() }).slice(0, 200), best = null; MARKS.forEach(function (m) { var n = l.map(function (t) { return t.split(m).length - 1 }), has = n.filter(Boolean).length; if (!l.length || has < l.length * .7) return; var same = n.filter(function (x) { return x === n[0] }).length / l.length; if (!best || same > best.s + .15) best = { m: m, s: same } }); return best && best.m };
  D.parts = function (line, o) {
    line = String(line); if (o.widths) { var out = [], at = 0; o.widths.forEach(function (w) { out.push(line.slice(at, w).trim()); at = w }); out.push(line.slice(at).trim()); return out }
    var l = [], cur = "", q = false, i = 0, qt = o.quote === undefined ? '"' : o.quote, by = o.marks, m; while (i < line.length) { var ch = line.charAt(i); if (qt && ch === qt) { if (q && line.charAt(i + 1) === qt) { cur += qt; i += 2; continue } q = !q; i++; continue } m = !q && by.filter(function (b) { return b && line.substr(i, b.length) === b })[0]; if (m) { l.push(cur); cur = ""; i += m.length; if (o.join) while (by.some(function (b) { return b && line.substr(i, b.length) === b && (i += b.length) })); continue } cur += ch; i++ } l.push(cur); return o.trim === false ? l : l.map(function (x) { return x.trim() });
  };
  /* numbers keep their leading zeros, and text never turns into a formula */
  var safe = function (v) { return /^0\d+$/.test(v) || /^[=+@]/.test(v) && isNaN(Number(v)) || /^-\D/.test(v) ? "'" + v : v };
  /* o: col, lo, hi, dest {c, r}, head (row of the headings or -1), names, conflict: "insert" | "replace", keep, plus the options of D.parts. test: only look */
  D.split = function (o) {
    /* a first row that has the separator too, such as “Name,City” over “Mina,Pune”, is split with the rest */
    if (o.head >= 0 && o.head === o.lo - 1 && o.marks && !o.names && !(o.marks.length === 1 && o.marks[0] === " ")) { var np = function (r) { return D.parts(text(o.col, r), o).length }; if (np(o.head) > 1 && np(o.head) === np(o.lo)) o = Object.assign({}, o, { lo: o.head, head: -1 }) }
    var src = [], r, w = 1; for (r = o.lo; r <= o.hi; r++) src.push(text(o.col, r)); var m = src.map(function (t) { var p = t ? D.parts(t, o) : [""]; if (o.max && p.length > o.max) p = p.slice(0, o.max - 1).concat(p.slice(o.max - 1).join(o.marks ? o.marks[0] : "")); w = Math.max(w, p.length); return p });
    var d = o.dest || { c: o.col + (o.keep ? 1 : 0), r: o.lo }, over = 0, own = d.c === o.col && d.r === o.lo, i, j, res = { rows: src.length, columns: w, parts: m, head: o.head }; for (i = 0; i < m.length; i++) for (j = own ? 1 : 0; j < w; j++) if (isSet(S.cells[E.cellId(d.c + j, d.r + i)])) over++;
    if (own && o.head >= 0) for (j = 1; j < w; j++) if (isSet(S.cells[E.cellId(d.c + j, o.head)])) over++; res.over = over; if (o.test) return res; if (w < 2 && own) oops("There is nothing to split there. Choose another separator.");
    var ins = over && o.conflict !== "replace" ? w - (own ? 1 : 0) : 0, g = { c1: d.c, c2: d.c + w - 1 }; if (!ins) clear(g, d.r, d.r + m.length - 1, "split"); else if (S.workbook.sheets[S.workbook.active].protect) oops("The sheet is protected, so no columns can be added.");
    if (S.prState && S.prState()) for (i = 0; i < m.length; i++) if (S.prCellLocked(E.cellId(d.c, d.r + i))) oops("Those cells are locked. Unprotect the sheet first.");
    S.V.once(function () {
      if (ins) for (j = 0; j < ins; j++) S.insertCol(d.c + (own ? 1 : 0)); S.ensureGridFor(d.c + w - 1, d.r + m.length - 1); var src0 = own && S.cells[E.cellId(d.c, d.r)];
      for (i = 0; i < m.length; i++) for (j = 0; j < w; j++) { var id = E.cellId(d.c + j, d.r + i), v = m[i][j] || ""; if (v === "") { if (S.cells[id]) S.getCell(id).raw = "" } else { var x = S.getCell(id); x.raw = safe(v); if (own && j && src0 && src0.fmt) x.fmt = Object.assign({}, src0.fmt, x.fmt) } }
      if (o.head >= 0 && d.r === o.lo) { var h = text(o.col + (ins && d.c <= o.col && !own ? ins : 0), o.head) || "Part"; for (j = 0; j < w; j++) { var hc = S.getCell(E.cellId(d.c + j, o.head)), nm = o.names && o.names[j]; if (nm) hc.raw = nm; else if (!isSet(hc)) hc.raw = h + " " + (j + 1); if (j) { var h0 = S.cells[E.cellId(d.c, o.head)]; if (h0 && h0.fmt && !Object.keys(hc.fmt || {}).length) hc.fmt = Object.assign({}, h0.fmt) } } }
    });
    redraw(); res.at = addr({ c1: d.c, c2: d.c + w - 1, r1: d.r, r2: d.r + m.length - 1 }); res.inserted = ins; return res;
  };
  /* ---------- rows that meet conditions ---------- */
  D.OPS = [["equals", "is"], ["not_equals", "is not"], ["contains", "contains"], ["not_contains", "does not contain"], ["starts_with", "starts with"], ["ends_with", "ends with"], ["greater", "more than"], ["at_least", "at least"], ["less", "less than"], ["at_most", "at most"], ["between", "between"], ["blank", "is empty"], ["not_blank", "is not empty"]];
  /* conds [{col, op, value, value2}], any: one is enough, unique: leave out repeated rows. Gives row numbers. */
  D.matches = function (g, conds, any, unique) {
    var n = S.workbook.active, dayOf = function (v) { var t = String(v).trim(); return isNaN(Number(t)) && /\d/.test(t) ? S.V.day(t) : null }, T = conds.map(function (q) {
      if (!D.OPS.some(function (o) { return o[0] === q.op })) oops("“" + q.op + "” is not known. Use " + D.OPS.map(function (o) { return o[0] }).join(", ") + "."); var none = /blank$/.test(q.op); if (!none && (q.value === undefined || String(q.value).trim() === "")) oops("Give a value for “" + g.name(q.col) + "”."); if (q.op === "between" && (q.value2 === undefined || String(q.value2).trim() === "")) oops("Between needs two values.");
      var a = plain(none ? "" : q.value), b = plain(q.value2 === undefined ? "" : q.value2), na = a === "" ? NaN : Number(a), nb = b === "" ? NaN : Number(b), da = dayOf(a), db = dayOf(b);
      return function (r) {
        var t = plain(text(q.col, r)), v = S.getValue(n, E.cellId(q.col, r)), num = typeof v === "number", d, k = function (x, dx, s) { if (!t) return null; if (dx !== null) { d = dayOf(text(q.col, r)); return d === null ? null : d - dx } if (!isNaN(x)) return num ? v - x : null; return num ? null : t < s ? -1 : t > s ? 1 : 0 }, c;
        switch (q.op) {
          case "blank": return t === ""; case "not_blank": return t !== ""; case "contains": return t.indexOf(a) >= 0; case "not_contains": return t.indexOf(a) < 0; case "starts_with": return t.indexOf(a) === 0; case "ends_with": return t.slice(-a.length) === a;
          case "equals": case "not_equals": c = t === a || k(na, da, a) === 0; return q.op === "equals" ? c : !c;
        }
        c = k(na, da, a); if (c === null) return false; if (q.op === "greater") return c > 0; if (q.op === "at_least") return c >= 0; if (q.op === "less") return c < 0; if (q.op === "at_most") return c <= 0; d = k(nb, db, b); return c >= 0 && d !== null && d <= 0;
      };
    }), out = [], seen = new Set;
    for (var r = g.lo; r <= g.hi; r++) { var row = []; for (var c = g.c1; c <= g.c2; c++) row.push(plain(text(c, r))); if (!row.join("")) continue; if (T.length && !(any ? T.some(function (f) { return f(r) }) : T.every(function (f) { return f(r) }))) continue; if (unique) { var key = row.join("\u0001"); if (seen.has(key)) continue; seen.add(key) } out.push(r) } return out;
  };
  /* keep only these rows on screen */
  D.showOnly = function (g, rows) { var keep = new Set(rows), h = S.workbook.sheets[S.workbook.active].hiddenRows || {}, l = [], r; S.V.once(function () { for (r = g.lo; r <= g.hi; r++) { delete h[r]; if (!keep.has(r)) l.push(r) } if (l.length) S.hideRows(l); else S.unhideRows(g.lo, g.hi) }); return l.length };
  D.showAll = function (g) { var h = S.workbook.sheets[S.workbook.active].hiddenRows || {}, n = 0; for (var r = g.lo; r <= g.hi; r++) if (h[r]) n++; if (n) S.unhideRows(g.lo, g.hi); return n };
  /* copy the headings and these rows, with their look, as plain values */
  D.copyRows = function (g, rows, to) {
    var all = (g.head ? [g.r1] : []).concat(rows), from = S.workbook.active, src = S.cells, w = g.c2 - g.c1 + 1, put = function (d) { all.forEach(function (r, i) { for (var j = 0; j < w; j++) { var x = src[E.cellId(g.c1 + j, r)]; if (!x) continue; var v = typeof x.raw === "string" && x.raw.charAt(0) === "=" ? S.getValue(from, E.cellId(g.c1 + j, r)) : x.raw, y = S.getCell(E.cellId(d.c + j, d.r + i)); y.raw = v && typeof v === "object" ? "" : String(v === undefined || v === null ? "" : v); y.fmt = JSON.parse(JSON.stringify(x.fmt || {})); if (x.numfmt) y.numfmt = x.numfmt } }) }, name = from;
    if (to.cell) { var d = E.parseRef(to.cell); if (!to.replace) { var full = 0; all.forEach(function (_, i) { for (var j = 0; j < w; j++) if (isSet(S.cells[E.cellId(d.c + j, d.r + i)])) full++ }); if (full) oops(full + " cells there are already filled. Choose another place.") } if (d.c <= g.c2 && d.c + w > g.c1 && d.r <= g.r2 && d.r + all.length > g.r1) oops("That would lie over the table itself. Choose another place."); S.pushUndo(); S.ensureGridFor(d.c + w - 1, d.r + all.length - 1); put(d); redraw() }
    else S.V.once(function () { var base = to.sheet || from.slice(0, 22) + " filtered", i = 2; name = base; while (S.workbook.order.some(function (x) { return x.toLowerCase() === name.toLowerCase() })) name = base + " " + i++; var vals = {}; all.forEach(function (r) { for (var c = g.c1; c <= g.c2; c++) { var id = E.cellId(c, r), x = src[id]; if (x && typeof x.raw === "string" && x.raw.charAt(0) === "=") vals[id] = S.getValue(from, id) } }); S.addSheet(name); if (S.workbook.active !== name) S.switchSheet(name); S.ensureGridFor(w - 1, all.length - 1); put({ c: 0, r: 0 }); S.renderAll(); S.renderTabs(); S.scheduleSave() }); return { sheet: name, rows: rows.length };
  };
  D.text = text; D.oops = oops; D.plain = plain; D.remap = remap;
})(window.__AmiyoCtx);
