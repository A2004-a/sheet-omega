/* Page Layout: one page builder for the preview, printing and PDF. Every page is a list of things to draw at exact places,
   taken from the same steps that draw the grid, so paper looks like the screen. */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, A = window.AmiyoApp, P = window.PS, PL = window.PL; if (!S || !A || !P || !PL) return;
  var E = S.Engine, el = S.cfEl, MM = 96 / 25.4, HW = 42, HH = 22, LEFT = 46, TOP = 26, FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
  function $(id) { return document.getElementById(id) }
  function sheet() { return S.workbook.sheets[S.workbook.active] }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";" }) }
  function r2(n) { return Math.round(n * 100) / 100 }
  var pen = document.createElement("canvas").getContext("2d");

  /* ---------- sizes, hidden rows and columns ---------- */
  var ctx = null;
  function context() {
    var s = sheet(), h = window.__amiyoHiddenMap ? window.__amiyoHiddenMap(S.workbook.active) : { f: {}, m: {} }, zoom = S.gridZoom ? S.gridZoom() : 1, grown = {};
    Object.keys(s.cells).forEach(function (id) {
      var c = s.cells[id], f = c && c.fmt; if (!f || !(f.wrap || f.wrapText) || c.raw === "" || c.raw == null) return; var p = E.parseRef(id); if ((s.rowHeights || {})[p.r]) return;
      var px = (+f.size || 9.75) * 4 / 3, n = 0, w = width(p.c) - 12; pen.font = (f.bold ? "600 " : "") + px + "px " + FONT; n = lines(String(A.text(id)), w).length; grown[p.r] = Math.max(grown[p.r] || 0, Math.ceil(n * px * 1.2) + 2);
    });
    return { s: s, f: h.f || {}, m: h.m || {}, r: s.hiddenRows || {}, zoom: zoom, grown: grown };
  }
  function width(c) { return +(sheet().colWidths || {})[c] || 75 }
  function height(r) {
    var set = +(sheet().rowHeights || {})[r]; if (set) return set; var k = ctx || {}, tr = k.zoom === 1 && S.currentView === "grid" && S.getRowEl ? S.getRowEl(r) : null, h = tr && tr.isConnected ? tr.offsetHeight : 0;
    return h > 8 ? h : Math.max(26, k.grown && k.grown[r] || 0);
  }
  function noRow(r) { return !!(ctx.f[r] || ctx.m[r] || ctx.r[r]) }
  function noCol(c) { return !!(S.isColHidden && S.isColHidden(c, sheet())) }
  PL.width = width; PL.height = height;
  function lines(t, w) {
    var out = []; String(t).split("\n").forEach(function (part) {
      var cur = ""; part.split(/(\s+)/).forEach(function (word) {
        if (pen.measureText(cur + word).width <= w || !cur && pen.measureText(word).width <= w) { cur += word; return }
        if (cur.trim()) { out.push(cur.trimEnd()); cur = "" } word = word.trimStart();
        while (word && pen.measureText(word).width > w) { var n = word.length; while (n > 1 && pen.measureText(word.slice(0, n)).width > w) n--; out.push(word.slice(0, n)); word = word.slice(n) } cur = word;
      }); out.push(cur);
    }); return out;
  }

  /* ---------- what lies on the sheet beside the cells ---------- */
  function things() {
    var s = sheet(), l = [];
    (s.charts || []).forEach(function (c) { l.push({ kind: "chart", o: c, x: c.x - LEFT, y: c.y - TOP, w: c.w, h: c.h }) });
    (s.objects || []).forEach(function (o) { l.push({ kind: "object", o: o, x: o.x - LEFT, y: o.y - TOP, w: o.w, h: o.h }) });
    return l;
  }
  function edges(size, hid, n) { var at = [0], i; for (i = 0; i < n; i++) at.push(at[i] + (hid(i) ? 0 : size(i))); return at }
  function reach(at, size, px) { while (at[at.length - 1] < px && at.length < 20000) at.push(at[at.length - 1] + size(at.length - 1)); var i = 0; while (i < at.length - 1 && at[i + 1] < px) i++; return i }
  var picked = null;
  PL.area = function () {
    var s = sheet(); if (picked) return picked; if (s.printArea) return s.printArea; var c2 = -1, r2 = -1, own = !ctx; if (own) ctx = context();
    Object.keys(s.cells).forEach(function (k) { var v = s.cells[k], f = v && v.fmt; if (!v || (v.raw === "" || v.raw == null) && !(f && (f.bg || f.bd || f.border))) return; var p = E.parseRef(k); if (!p) return; c2 = Math.max(c2, p.c); r2 = Math.max(r2, p.r) });
    Object.keys(S.spillMap || {}).forEach(function (k) { var p = E.parseRef(k); if (p) { c2 = Math.max(c2, p.c); r2 = Math.max(r2, p.r) } });
    (s.merges || []).forEach(function (m) { if (m.c1 <= c2 && m.r1 <= r2) { c2 = Math.max(c2, m.c2); r2 = Math.max(r2, m.r2) } });
    (s.tables || []).forEach(function (t) { c2 = Math.max(c2, t.c2); r2 = Math.max(r2, t.r2) });
    var t = things(); if (t.length) { var X = edges(width, noCol, Math.max(c2 + 1, 1)), Y = edges(height, noRow, Math.max(r2 + 1, 1)); t.forEach(function (o) { c2 = Math.max(c2, reach(X, width, o.x + o.w)); r2 = Math.max(r2, reach(Y, height, o.y + o.h)) }) }
    if (own) ctx = null; return r2 < 0 ? null : { c1: 0, r1: 0, c2: c2, r2: r2 };
  };

  /* ---------- pages ---------- */
  function titleRows(o, first) { var a = [], n = Math.min(+o.titles || 0, first); for (var i = 0; i < n; i++) if (!noRow(i)) a.push(i); return a }
  function titleCols(o, first) { var a = [], n = Math.min(+o.tcols || 0, first); for (var i = 0; i < n; i++) if (!noCol(i)) a.push(i); return a }
  function sum(l, f) { return l.reduce(function (n, i) { return n + f(i) }, 0) }
  function groups(from, to, hid, size, room, breaks, keep) {
    var out = [], cur = [], used = 0, cut = {}, i, z; breaks.forEach(function (b) { cut[b] = 1 });
    for (i = from; i <= to; i++) {
      var man = cur.length && cut[i]; if (hid(i)) { if (cut[i]) cut[i + 1] = 1; continue } z = size(i); var lim = room(out.length ? cur[0] === undefined ? i : cur[0] : from);
      if (cur.length && (man || used + z > lim + .5)) {
        var move = []; /* a chart or picture that would be cut goes to the next page whole, if it fits there and the page is not left almost empty */
        if (!man) for (var stop = i, more = true; more;) { more = false; keep.forEach(function (k) { if (k[0] < stop && k[1] >= stop && k[0] > cur[0] && k[2] <= lim) { var at = cur.indexOf(k[0]); if (at > 0 && sum(cur.slice(0, at), size) > lim * .3) { move = cur.slice(at); stop = k[0]; more = true } } }) }
        if (move.length) cur = cur.slice(0, cur.length - move.length); out.push({ list: cur, manual: !!man }); cur = move; used = sum(move, size);
      } cur.push(i); used += z;
    } if (cur.length) out.push({ list: cur }); for (i = out.length - 1; i > 0; i--) out[i].manual = !!out[i - 1].manual; if (out.length) out[0].manual = false; return out;
  }
  function room(o) { var pg = PL.page(o), m = P.mm(o); return { pg: pg, m: m, W: (pg[0] - m.l - m.r) * MM, H: (pg[1] - m.t - m.b) * MM } }
  PL.scale = function () {
    var o = P.get(), own = !ctx; if (own) ctx = context(); try {
      if (!o.fit) return Math.min(4, Math.max(.1, (+o.scale || 100) / 100)); var a = PL.area(); if (!a) return 1;
      var q = room(o), w = o.head ? HW : 0, h = o.head ? HH : 0, i; for (i = a.c1; i <= a.c2; i++) if (!noCol(i)) w += width(i); w += sum(titleCols(o, a.c1), width); var k = Math.min(1, (q.W - 1) / w);
      if (o.fit === "page") { for (i = a.r1; i <= a.r2; i++) if (!noRow(i)) h += height(i); h += sum(titleRows(o, a.r1), height); k = Math.min(k, (q.H - 1) / h) } return k < 1 ? Math.max(.1, Math.floor(k * 1000) / 1000) : 1;
    } finally { if (own) ctx = null }
  };
  PL.paginate = function (opts) {
    var own = !ctx; if (own) ctx = context(); try {
      var o = P.get(), a = PL.area(); if (!a) return null; var q = room(o), k = opts && opts.scale || PL.scale(), W = (q.W - 1) / k - (o.head ? HW : 0), H = (q.H - 1) / k - (o.head ? HH : 0), t = things(), X = [], Y = [], kc = [], kr = [];
      if (t.length) { X = edges(width, noCol, a.c2 + 1); Y = edges(height, noRow, a.r2 + 1); t.forEach(function (b) { var c1 = reach(X, width, b.x + 14), c2 = reach(X, width, b.x + b.w), q1 = reach(Y, height, b.y + 10), q2 = reach(Y, height, b.y + b.h); /* a few pixels over an edge do not count */ kc.push([c1, c2, X[c2 + 1] - X[c1] || b.w]); kr.push([q1, q2, Y[q2 + 1] - Y[q1] || b.h]) }) }
      var cols = groups(a.c1, a.c2, noCol, width, function (f) { return W - sum(titleCols(o, f), width) }, o.fit ? [] : o.cbreaks || [], kc), rows = groups(a.r1, a.r2, noRow, height, function (f) { return H - sum(titleRows(o, f), height) }, o.fit === "page" ? [] : o.breaks || [], kr);
      if (o.fit === "page" && cols.length * rows.length > 1) { cols = [{ list: [].concat.apply([], cols.map(function (g) { return g.list })) }]; rows = [{ list: [].concat.apply([], rows.map(function (g) { return g.list })) }] } else if (o.fit && cols.length > 1) cols = [{ list: [].concat.apply([], cols.map(function (g) { return g.list })) }];
      return { area: a, cols: cols, rows: rows, W: q.W, H: q.H, pageMm: q.pg, margins: q.m, scale: k };
    } finally { if (own) ctx = null }
  };
  PL.count = function () { var p = PL.paginate(); return p ? p.rows.length * p.cols.length : 0 };

  /* ---------- one cell: run the grid's own drawing steps on a loose cell and read the result ---------- */
  function look(id, seen) {
    var c = S.cells[id], p = E.parseRef(id), inTable = (ctx.s.tables || []).some(function (t) { return p.c >= t.c1 && p.c <= t.c2 && p.r >= t.r1 && p.r <= t.r2 });
    if (!c && !inTable && !seen[id] && !(S.spillMap && S.spillMap[id] !== undefined)) return null;
    var td = document.createElement("td"), n = document.createElement("div"); td.className = "cell"; n.className = "inner"; n.setAttribute("data-id", id); td.setAttribute("data-id", id); td.appendChild(n);
    var was = S._showFormulas; try { S._showFormulas = false; S.applyCellDisplay(td, id) } catch (e) { n.textContent = A.text(id) } finally { S._showFormulas = was }
    var y = n.style, b = td.style, f = c && c.fmt || {}, z = { text: n.textContent, bg: b.backgroundColor, img: b.backgroundImage, back: b.background, ink: y.color, bold: +y.fontWeight >= 600 || y.fontWeight === "bold", it: y.fontStyle === "italic", deco: /none/.test(y.textDecoration) ? "" : y.textDecoration, font: y.fontFamily, size: /pt$/.test(y.fontSize) ? parseFloat(y.fontSize) * 4 / 3 : parseFloat(y.fontSize) || 13, al: y.textAlign === "right" || y.textAlign === "center" || y.textAlign === "justify" ? y.textAlign : "left", va: f.valign === "top" || f.valign === "bottom" ? f.valign : "middle", wrap: !!(f.wrap || f.wrapText), pl: parseFloat(y.paddingLeft) || 6, pr: parseFloat(y.paddingRight) || 6, rot: f.rot, pat: f.pattern, patc: f.patColor || "#6b7280", bt: b.borderTop, br: b.borderRight, bb: b.borderBottom, bl: b.borderLeft };
    if (z.img === "none" || z.img === "initial") z.img = ""; if (/^(transparent|initial)$/.test(z.bg) || /rgba\(0, 0, 0, 0\)/.test(z.bg)) z.bg = "";
    var svg = n.querySelector("svg"), im = n.querySelector("img"); if (svg) { z.svg = svg; z.text = n.querySelector("span") ? n.textContent : "" } else if (im) { z.pic = im.getAttribute("src"); z.text = "" } else if (n.querySelector(".cond-indicator-icon")) z.mark = { up: "#2E7D47", down: "#B43C28", gdot: "#2E7D47", ydot: "#C98A3E", rdot: "#B43C28" }[(n.querySelector(".cond-indicator-icon").className.split(" ").filter(function (k) { return k !== "cond-indicator-icon" })[0])] || "#C98A3E";
    if (z.al === "right" && z.ink === "") z.ink = ""; return z.text || z.bg || z.img || z.svg || z.pic || z.bt || z.br || z.bb || z.bl ? z : null;
  }
  function fontOf(z) { return (z.it ? "italic " : "") + (z.bold ? "600 " : "") + r2(z.size) + "px " + (z.font || FONT) }

  /* ---------- the pages as lists of boxes ---------- */
  function chartSvg(o) { try { return A.chart.draw(o, Math.round(o.w), Math.round(o.h)) } catch (e) { return null } }
  function shapeOf(o) { return S.objectView ? S.objectView(o) : null }
  function makePages(max) {
    ctx = context(); try {
      var o = P.get(), p = PL.paginate(); if (!p) return null; S._cfCtx = null; var seen = {}; if (S.cfPaintIds) S.cfPaintIds(seen); var memo = {}, merges = ctx.s.merges || [], at = {}, all = things(), X = edges(width, noCol, p.area.c2 + 2), Y = edges(height, noRow, p.area.r2 + 2), out = [];
      merges.forEach(function (m) { for (var r = m.r1; r <= m.r2 && r - m.r1 < 5000; r++) for (var c = m.c1; c <= m.c2; c++) at[c + "," + r] = m });
      all.forEach(function (t) { if (t.kind === "chart") t.svg = chartSvg(t.o); else t.view = shapeOf(t.o) });
      var get = function (c, r) { var id = E.cellId(c, r); return id in memo ? memo[id] : memo[id] = look(id, seen) }, empty = function (c, r) { var z = get(c, r); return !at[c + "," + r] && !(z && (z.text || z.svg || z.pic)) };
      p.cols.forEach(function (cg) { p.rows.forEach(function (rg) {
        if (max && out.length >= max) { out.push(null); return }
        var tc = titleCols(o, cg.list[0]), tr = titleRows(o, rg.list[0]), cs = tc.concat(cg.list), rs = tr.concat(rg.list), x0 = o.head ? HW : 0, y0 = o.head ? HH : 0, xs = [x0], ys = [y0], cells = [], done = {};
        cs.forEach(function (c, i) { xs.push(xs[i] + width(c)) }); rs.forEach(function (r, i) { ys.push(ys[i] + height(r)) });
        rs.forEach(function (r, ri) { cs.forEach(function (c, ci) {
          var m = at[c + "," + r], z, w = xs[ci + 1] - xs[ci], h = ys[ri + 1] - ys[ri];
          if (m) { var key = m.c1 + "," + m.r1 + (ri < tr.length ? "t" : "") + (ci < tc.length ? "c" : ""); if (done[key]) return; done[key] = 1; z = get(m.c1, m.r1); var i = ci, j = ri; while (i + 1 < cs.length && cs[i + 1] <= m.c2 && cs[i + 1] > c) i++; while (j + 1 < rs.length && rs[j + 1] <= m.r2 && rs[j + 1] > r) j++; w = xs[i + 1] - xs[ci]; h = ys[j + 1] - ys[ri]; cells.push({ z: z || { text: "", size: 13 }, x: xs[ci], y: ys[ri], w: w, h: h, tw: w, tx: 0, merged: true }); return }
          z = get(c, r); if (!z) return; var tw = w, tx = 0;
          if (z.text && !z.wrap && !z.rot && z.al !== "center" && !z.svg) { pen.font = fontOf(z); var need = pen.measureText(z.text).width + z.pl + z.pr, k; if (need > w) { if (z.al === "right") { k = ci - 1; while (tw < need && k >= 0 && empty(cs[k], r)) { tw += width(cs[k]); k-- } tx = w - tw } else { k = ci + 1; while (tw < need && k < cs.length && empty(cs[k], r)) { tw += width(cs[k]); k++ } } } }
          cells.push({ z: z, x: xs[ci], y: ys[ri], w: w, h: h, tw: tw, tx: tx });
        }) });
        var gx = X[cg.list[0]], gy = Y[rg.list[0]], bx = xs[tc.length], by = ys[tr.length], ex = xs[xs.length - 1], ey = ys[ys.length - 1], objs = [];
        all.forEach(function (t) { var x = bx + t.x - gx, y = by + t.y - gy; if (x < ex - 14 && y < ey - 10 && x + t.w > bx + 2 && y + t.h > by + 2 && (t.svg || t.view)) objs.push({ t: t, x: x, y: y, w: t.w, h: t.h }) });
        out.push({ cs: cs, rs: rs, xs: xs, ys: ys, w: ex, h: ey, cells: cells, objs: objs, clip: [bx, by, ex - bx, ey - by] });
      }) });
      return { o: JSON.parse(JSON.stringify(o)), info: p, name: S.workbook.active, pages: out, lineOver: false };
    } finally { ctx = null }
  }
  /* what: "" this sheet, "sel" the selected cells, "all" every sheet with something on it */
  function books(what, max) {
    if (what === "all") {
      var home = S.workbook.active, sel = [S.selected, S.rangeAnchor, S.rangeEnd], list = [], left = max; try { S.workbook.order.forEach(function (n) { if (S.workbook.sheets[n].hidden) return; if (S.workbook.active !== n) S.switchSheet(n); var b = makePages(left > 0 ? left : max ? 1 : 0); if (b) { list.push(b); if (max) left -= b.pages.length } }) } finally { if (S.workbook.active !== home) S.switchSheet(home); S.selected = sel[0]; S.rangeAnchor = sel[1]; S.rangeEnd = sel[2]; S.updateSelectionVisuals() } return list;
    }
    if (what === "sel") { var a = E.parseRef(S.rangeAnchor), b = E.parseRef(S.rangeEnd); picked = { c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) } }
    try { var one = makePages(max); return one ? [one] : [] } finally { picked = null }
  }
  function hfOf(b, n, tot) { var f = function (k) { var h = b.o[k] || {}; return ["l", "c", "r"].map(function (e) { return PL.expandHf(h[e], n, tot, b.name) }) }; return { head: f("header"), foot: f("footer") } }
  function cleanCss(v) { return String(v || "").replace(/"/g, "'").replace(/[<>;{}]/g, "") }

  /* ---------- as a web page ---------- */
  function cellHtml(c, o) {
    var z = c.z, st = "left:" + r2(c.x) + "px;top:" + r2(c.y) + "px;width:" + r2(c.w) + "px;height:" + r2(c.h) + "px", bg = z.img && !o.draft ? cleanCss(z.back) || cleanCss(z.img) : o.draft ? "" : z.bg; if (!bg && c.merged) bg = "#fff"; if (bg) st += ";background:" + cleanCss(bg);
    [["bt", "top"], ["br", "right"], ["bb", "bottom"], ["bl", "left"]].forEach(function (e) { if (z[e[0]]) st += ";border-" + e[1] + ":" + cleanCss(z[e[0]]) });
    var t = ""; if (z.text || z.svg || z.pic) {
      var s = "left:" + r2(c.tx) + "px;width:" + r2(c.tw) + "px;padding:0 " + z.pr + "px 0 " + z.pl + "px;font:" + cleanCss(fontOf(z)) + ";justify-content:" + (z.al === "center" ? "center" : z.al === "right" ? "flex-end" : "flex-start") + ";align-items:" + (z.va === "top" ? "flex-start" : z.va === "bottom" ? "flex-end" : "center") + ";text-align:" + z.al; if (z.ink) s += ";color:" + cleanCss(o.draft && z.bg ? "" : z.ink); if (z.deco) s += ";text-decoration:" + cleanCss(z.deco); if (z.wrap) s += ";white-space:pre-wrap;overflow-wrap:anywhere";
      if (z.rot === "up" || z.rot === 90) s += ";writing-mode:vertical-rl;transform:rotate(180deg);justify-content:center"; else if (z.rot === "down" || z.rot === -90) s += ";writing-mode:vertical-rl;justify-content:center"; else if (z.rot === "stack") s += ";writing-mode:vertical-rl;text-orientation:upright;justify-content:center"; else if (+z.rot) s += ";--r:" + -z.rot + "deg";
      t = '<div class="i" style="' + s + '">' + (z.svg ? z.svg.outerHTML + (z.text ? "<span>" + esc(z.text) + "</span>" : "") : z.pic ? '<img alt="" src="' + esc(z.pic) + '">' : z.mark ? '<span><b style="color:' + z.mark + '">' + esc(z.text.charAt(0)) + "</b> " + esc(z.text.slice(1)) + "</span>" : "<span" + (+z.rot && Math.abs(z.rot) !== 90 ? ' style="display:inline-block;transform:rotate(' + -z.rot + 'deg)"' : "") + ">" + esc(z.text) + "</span>") + "</div>";
    } return '<div class="c" style="' + st + '">' + t + "</div>";
  }
  function pageHtml(b, g, n, tot) {
    var o = b.o, i = b.info, k = i.scale, m = i.margins, hf = hfOf(b, n, tot), h = "", row = function (a, cls) { return a.join("") ? '<div class="hf ' + cls + '" style="left:' + m.l + "mm;right:" + m.r + "mm;height:" + (cls === "top" ? Math.max(4, m.t) : Math.max(4, m.b)) + 'mm">' + a.map(function (t) { return "<span>" + esc(t) + "</span>" }).join("") + "</div>" : "" };
    if (o.grid) { h += g.ys.map(function (y) { return '<i class="g" style="left:' + g.xs[0] + "px;top:" + r2(y) + "px;width:" + r2(g.w - g.xs[0]) + 'px;height:1px"></i>' }).join("") + g.xs.map(function (x) { return '<i class="g" style="top:' + g.ys[0] + "px;left:" + r2(x) + "px;height:" + r2(g.h - g.ys[0]) + 'px;width:1px"></i>' }).join("") }
    h += g.cells.map(function (c) { return cellHtml(c, o) }).join("");
    if (o.head) h += '<div class="h" style="left:0;top:0;width:' + HW + "px;height:" + HH + 'px"></div>' + g.cs.map(function (c, j) { return '<div class="h" style="left:' + r2(g.xs[j]) + "px;top:0;width:" + r2(g.xs[j + 1] - g.xs[j]) + "px;height:" + HH + 'px">' + E.colName(c) + "</div>" }).join("") + g.rs.map(function (r, j) { return '<div class="h" style="left:0;top:' + r2(g.ys[j]) + "px;width:" + HW + "px;height:" + r2(g.ys[j + 1] - g.ys[j]) + 'px">' + (r + 1) + "</div>" }).join("");
    if (!o.draft && g.objs.length) h += '<div class="o" style="left:' + g.clip[0] + "px;top:" + g.clip[1] + "px;width:" + (g.clip[2] + 1) + "px;height:" + (g.clip[3] + 1) + 'px">' + g.objs.map(function (q) { return '<div style="left:' + r2(q.x - g.clip[0]) + "px;top:" + r2(q.y - g.clip[1]) + "px;width:" + q.w + "px;height:" + q.h + 'px">' + (q.t.svg ? q.t.svg.outerHTML : q.t.view.html) + "</div>" }).join("") + "</div>";
    var w = i.pageMm[0], left = o.center ? "calc(" + m.l + "mm + " + r2(Math.max(0, (i.W - g.w * k) / 2)) + "px)" : m.l + "mm";
    return '<div class="pg' + (o.bw ? " pg-bw" : "") + (o.draft ? " pg-draft" : "") + '" style="width:' + w + "mm;height:" + (i.pageMm[1] - .4) + 'mm">' + row(hf.head, "top") + '<div class="s" style="left:' + left + ";top:" + m.t + "mm;width:" + r2(g.w + 1) + "px;height:" + r2(g.h + 1) + "px" + (k !== 1 ? ";transform:scale(" + k + ")" : "") + '">' + h + "</div>" + row(hf.foot, "bot") + (o.watermark ? '<div class="wm">' + esc(o.watermark) + "</div>" : "") + "</div>";
  }
  function doc(list) {
    if (!list.length) return null; var tot = list.reduce(function (n, b) { return n + b.pages.length }, 0), n = 0, first = list[0], pages = [];
    list.forEach(function (b) { b.pages.forEach(function (g) { n++; if (g) pages.push(pageHtml(b, g, n, tot)) }) });
    var css = "@page{size:" + P.cssSize(first.o) + ";margin:0}html,body{margin:0;padding:0}body{font:13px " + FONT + ";color:#14201c;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg{position:relative;overflow:hidden;background:#fff}.pg+.pg{break-before:page}.s{position:absolute;transform-origin:0 0}.c,.h,.g,.o,.o>div{position:absolute;box-sizing:border-box}.g{background:#c9ccca}.c .i{position:absolute;top:0;bottom:0;display:flex;box-sizing:border-box;overflow:hidden;white-space:pre;line-height:1.2}.i span{min-width:0}.i svg,.i img{max-width:100%;max-height:100%}.h{background:#eef0ef;border:1px solid #c9ccca;border-width:0 1px 1px 0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;color:#4a5652}.o{overflow:hidden}.o svg{display:block}.hf{position:absolute;display:flex;align-items:center;gap:12px;font-size:10.5px;color:#4a5652;white-space:pre-wrap}.hf span{flex:1}.hf span:nth-child(2){text-align:center}.hf span:nth-child(3){text-align:right}.hf.top{top:0}.hf.bot{bottom:0}.wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:64px;font-weight:800;letter-spacing:6px;color:rgba(80,95,90,.16);transform:rotate(-32deg);white-space:nowrap}.pg-bw{filter:grayscale(1) contrast(1.12)}";
    return { pages: pages, total: tot, css: css, info: first.info, list: list, html: "<!DOCTYPE html><html><head><meta charset=utf-8><title>" + esc(first.name) + "</title><style>" + css + "</style></head><body>" + pages.join("") + "</body></html>" };
  }
  PL.build = function (opts) { opts = opts || {}; return doc(books(opts.what || "", opts.max || 0)) };
  P.html = function (opts) { var x = PL.build(opts); return x ? x.html : null };

  /* ---------- as a PDF: real text, lines and fills; only pictures and letters outside the PDF fonts are images ---------- */
  var FAMILY = ["Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique", "Times-Roman", "Times-Bold", "Times-Italic", "Times-BoldItalic", "Courier", "Courier-Bold", "Courier-Oblique", "Courier-BoldOblique"], CSSF = ["Helvetica,Arial,sans-serif", "Times,'Times New Roman',serif", "Courier,'Courier New',monospace"];
  var ANSI = {}; "€ ‚ƒ„…†‡ˆ‰Š‹Œ Ž  ‘’“”•–—˜™š›œ žŸ".split("").forEach(function (c, i) { if (c !== " ") ANSI[c] = 128 + i });
  function ansi(t) { var o = ""; for (var i = 0; i < t.length; i++) { var ch = t.charAt(i), n = ch.charCodeAt(0); if (n === 0x202f || n === 0x2009) n = 32; else if (n === 0x2212) n = 45; if (n >= 32 && n < 127 || n >= 160 && n < 256) o += String.fromCharCode(n); else if (ANSI[ch]) o += String.fromCharCode(ANSI[ch]); else if (n === 10 || n === 9) o += " "; else return null } return o }
  function fam(f) { f = String(f || "").toLowerCase(); return /mono|courier|consol|menlo/.test(f) ? 2 : /times|georgia|garamond|cambria|(^|[^-])\bserif/.test(f) && !/sans-serif/.test(f) ? 1 : 0 }
  function rgb(c, d) { if (!c) return d || null; pen.fillStyle = "#010203"; pen.fillStyle = c; var v = pen.fillStyle; if (v === "#010203" && !/^#010203$/i.test(c)) return d || null; if (v.charAt(0) === "#") return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1]; var m = v.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]] }
  function flat(c) { return c.slice(0, 3).map(function (v) { return Math.round(v * c[3] + 255 * (1 - c[3])) }) }
  async function squeeze(u8) { if (typeof CompressionStream === "undefined") return { data: u8, f: "" }; var b = await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer(); return { data: new Uint8Array(b), f: "/Filter/FlateDecode" } }
  function bytes(s) { var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u }
  function loadImg(src) { return new Promise(function (ok) { var im = new Image; im.onload = function () { ok(im) }; im.onerror = function () { ok(null) }; im.src = src }) }
  async function svgImg(svg, w, h) { var c = svg.cloneNode(true); c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", w); c.setAttribute("height", h); return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c))) }
  async function toPdf(list, tick) {
    var tot = list.reduce(function (n, b) { return n + b.pages.length }, 0), objs = [], add = function (x) { objs.push(x); return objs.length }, cat = add(null), tree = add(null), fonts = FAMILY.map(function (f) { return add("<</Type/Font/Subtype/Type1/BaseFont/" + f + "/Encoding/WinAnsiEncoding>>") }), res = "/Font<<" + fonts.map(function (n, i) { return "/F" + i + " " + n + " 0 R" }).join("") + ">>", kids = [], num = 0, pics = {};
    async function image(im, w, h, key, grey) { /* returns the name of a picture object */
      if (key && grey) key += "|bw"; if (key && pics[key]) return pics[key]; var k = Math.min(3, 3000 / Math.max(w, h)), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); var g = cv.getContext("2d", { willReadFrequently: true }); if (typeof im === "function") { g.scale(k, k); im(g) } else g.drawImage(im, 0, 0, cv.width, cv.height);
      var d; try { d = g.getImageData(0, 0, cv.width, cv.height).data } catch (e) { return null } var n = cv.width * cv.height, c = new Uint8Array(n * 3), a = new Uint8Array(n), clear = false; for (var i = 0; i < n; i++) { c[i * 3] = d[i * 4]; c[i * 3 + 1] = d[i * 4 + 1]; c[i * 3 + 2] = d[i * 4 + 2]; if (grey) c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; a[i] = d[i * 4 + 3]; if (a[i] < 255) clear = true }
      var head = "/Type/XObject/Subtype/Image/Width " + cv.width + "/Height " + cv.height + "/BitsPerComponent 8", mask = ""; if (clear) { var q = await squeeze(a); mask = "/SMask " + add({ d: head + "/ColorSpace/DeviceGray" + q.f, b: q.data }) + " 0 R" } var z = await squeeze(c), id = add({ d: head + "/ColorSpace/DeviceRGB" + mask + z.f, b: z.data }); if (key) pics[key] = id; return id;
    }
    for (var bi = 0; bi < list.length; bi++) for (var pi = 0; pi < list[bi].pages.length; pi++) {
      var b = list[bi], g = b.pages[pi], o = b.o, inf = b.info, m = inf.margins, U = 72 / 96, PW = inf.pageMm[0] * MM, PH = inf.pageMm[1] * MM, k = inf.scale, s = "", used = {}; num++; if (tick) await tick(num, tot);
      var ox = m.l * MM + (o.center ? Math.max(0, (inf.W - g.w * k) / 2) : 0), oy = m.t * MM, zoom = k, f2 = function (n) { return +n.toFixed(2) }, X = function (x) { return f2((ox + x * zoom) * U) }, Y = function (y) { return f2((PH - oy - y * zoom) * U) }, L = function (v) { return f2(v * zoom * U) };
      var tone = function (c) { c = flat(c); if (o.bw) { var v = c[0] * .3 + c[1] * .59 + c[2] * .11; c = [v, v, v] } return c.map(function (q) { return f2(q / 255) }).join(" ") }, box = function (x, y, w, h, c) { s += tone(c) + " rg " + X(x) + " " + Y(y + h) + " " + L(w) + " " + L(h) + " re f\n" }, line = function (x1, y1, x2, y2, w, c, dash) { s += tone(c) + " RG " + L(w) + " w " + (dash ? "[" + dash.map(L).join(" ") + "] 0 d " : "") + X(x1) + " " + Y(y1) + " m " + X(x2) + " " + Y(y2) + " l S\n" + (dash ? "[] 0 d\n" : "") };
      var put = async function (im, x, y, w, h, key) { var id = await image(im, w, h, key, o.bw); if (!id) return; used[id] = 1; s += "q " + L(w) + " 0 0 " + L(h) + " " + X(x) + " " + Y(y + h) + " cm /I" + id + " Do Q\n" };
      var clip = function (x, y, w, h) { s += "q " + X(x) + " " + Y(y + h) + " " + L(w) + " " + L(h) + " re W n\n" };
      var text = async function (t, x, y, w, h, z) { /* fits one block of text in a box */
        if (!t) return; var fi = fam(z.font), css = (z.it ? "italic " : "") + (z.bold ? "bold " : "") + z.size + "px " + CSSF[fi], c = rgb(z.ink, [20, 32, 28, 1]), iw = w - z.pl - z.pr, ls, lh = z.size * 1.2; pen.font = css; ls = z.wrap ? lines(t, iw) : t.split("\n"); if (!c[3]) return;
        var H0 = ls.length * lh, y0 = z.va === "top" ? y : z.va === "bottom" ? y + h - H0 : y + (h - H0) / 2; if (y0 < y && z.wrap) y0 = y;
        for (var i = 0; i < ls.length; i++) {
          var tw = pen.measureText(ls[i]).width, tx = z.al === "right" ? x + w - z.pr - tw : z.al === "center" ? x + z.pl + (iw - tw) / 2 : x + z.pl, base = y0 + i * lh + lh / 2 + z.size * .345, enc = ansi(ls[i]);
          if (enc !== null) s += "BT /F" + (fi * 4 + (z.bold ? 1 : 0) + (z.it ? 2 : 0)) + " " + L(z.size) + " Tf " + tone(c) + " rg " + X(tx) + " " + Y(base) + " Td (" + enc.replace(/([\\()])/g, "\\$1") + ") Tj ET\n";
          else await (async function (str, wd, by) { var col = "rgb(" + c.slice(0, 3).join(",") + ")", id = "t" + str + css + col; await put(function (q) { q.font = css; q.fillStyle = col; q.textBaseline = "alphabetic"; q.fillText(str, 1, z.size * 1.05) }, tx - 1, by - z.size * 1.05, Math.ceil(wd) + 2, Math.ceil(z.size * 1.4), id) })(ls[i], tw, base);
          if (/underline/.test(z.deco)) line(tx, base + z.size * .12, tx + tw, base + z.size * .12, z.size * .06, c); if (/line-through/.test(z.deco)) line(tx, base - z.size * .27, tx + tw, base - z.size * .27, z.size * .06, c);
        }
      };
      if (o.grid) { g.ys.forEach(function (y) { line(g.xs[0], y, g.w, y, .6, [190, 195, 192, 1]) }); g.xs.forEach(function (x) { line(x, g.ys[0], x, g.h, .6, [190, 195, 192, 1]) }) }
      for (var ci = 0; ci < g.cells.length; ci++) {
        var c = g.cells[ci], z = c.z, bg = o.draft ? null : rgb(z.bg); if (bg && bg[3]) box(c.x, c.y, c.w, c.h, bg); else if (c.merged) box(c.x + .4, c.y + .4, c.w - .8, c.h - .8, [255, 255, 255, 1]);
        if (z.img && !o.draft) await (async function (c, z) {
          var step = 0; if (/^(horz|vert|diag|cross|dots|lightdots)$/.test(z.pat || "")) { var q = rgb(z.patc, [107, 114, 128, 1]), v; clip(c.x, c.y, c.w, c.h); if (/horz|cross/.test(z.pat)) for (v = 2; v < c.h; v += 4) line(c.x, c.y + v, c.x + c.w, c.y + v, .8, q); if (/vert|cross/.test(z.pat)) for (v = 2; v < c.w; v += 4) line(c.x + v, c.y, c.x + v, c.y + c.h, .8, q); if (z.pat === "diag") for (v = -c.h; v < c.w; v += 6) line(c.x + v, c.y + c.h, c.x + v + c.h, c.y, .8, q); if (/dots/.test(z.pat)) for (v = 3; v < c.h; v += 5) for (step = 3; step < c.w; step += 5) box(c.x + step - .6, c.y + v - .6, 1.2, 1.2, q); s += "Q\n" }
          else { var re = /linear-gradient\((?:to right|90deg), ((?:[^()]|\([^()]*\))*)\)/g, mt; while (mt = re.exec(z.img)) { var stops = mt[1].split(/,(?![^(]*\))/).map(function (t) { var a = /^\s*(.+?)\s+(-?[\d.]+)%\s*$/.exec(t); return a ? [a[1], Math.min(1, Math.max(0, a[2] / 100))] : null }); if (stops.some(function (t) { return !t }) || stops.length < 2) continue; await (async function (st) { await put(function (q) { var gr = q.createLinearGradient(0, 0, c.w, 0); st.forEach(function (t) { gr.addColorStop(t[1], t[0]) }); q.fillStyle = gr; q.fillRect(0, 0, c.w, c.h) }, c.x, c.y, c.w, c.h) })(stops) } }
        })(c, z);
        [["bt", 0, 0, 1, 0, 0, 1], ["bb", 0, 1, 1, 1, 0, -1], ["bl", 0, 0, 0, 1, 1, 0], ["br", 1, 0, 1, 1, -1, 0]].forEach(function (e) { var v = z[e[0]]; if (!v || /none/.test(v)) return; var w = parseFloat(v) || 1, q = rgb(v.replace(/^[\d.]+px\s+\w+\s*/, "") || "#000", [0, 0, 0, 1]), d = w / 2; var ln = function (off, wd) { line(c.x + e[1] * c.w + e[5] * off, c.y + e[2] * c.h + e[6] * off, c.x + e[3] * c.w + e[5] * off, c.y + e[4] * c.h + e[6] * off, wd, q, /dashed/.test(v) ? [3, 2] : /dotted/.test(v) ? [1, 1] : null) }; if (/double/.test(v)) { ln(.5, .8); ln(2.5, .8) } else ln(d, w) });
        if (z.svg) { var im = await svgImg(z.svg, z.svg.getAttribute("width") || c.w, z.svg.getAttribute("height") || c.h), vw = +z.svg.getAttribute("width") || c.w - 4, vh = +z.svg.getAttribute("height") || c.h - 4; if (im) { var fit = Math.min(1, (c.w - 4) / vw, (c.h - 2) / vh); await put(im, c.x + 6, c.y + (c.h - vh * fit) / 2, vw * fit, vh * fit) } }
        if (z.pic) { var pc = await loadImg(z.pic); if (pc) { var ft = Math.min(c.w / pc.width, c.h / pc.height); await put(pc, c.x + (c.w - pc.width * ft) / 2, c.y + (c.h - pc.height * ft) / 2, pc.width * ft, pc.height * ft, z.pic) } }
        if (z.text) { var q0 = Object.assign({}, z, o.draft && z.bg ? { ink: "" } : {}); clip(c.x + c.tx, c.y, c.tw, c.h); if (z.rot) { var ang = z.rot === "up" ? 90 : z.rot === "down" || z.rot === "stack" ? -90 : +z.rot || 0; await (async function (c, z) { await put(function (q) { q.translate(c.w / 2, c.h / 2); q.rotate(-ang * Math.PI / 180); q.font = fontOf(z); q.fillStyle = z.ink || "#14201c"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(z.text, 0, 0) }, c.x, c.y, c.w, c.h) })(c, q0) } else await text(z.text, c.x + c.tx, c.y, c.tw, c.h, q0); s += "Q\n" }
      }
      if (o.head) { var hz = { size: 11, bold: true, pl: 0, pr: 0, al: "center", va: "middle", ink: "#4a5652", deco: "" }, hd = async function (x, y, w, h, t) { box(x, y, w, h, [238, 240, 239, 1]); line(x, y + h, x + w, y + h, .6, [190, 195, 192, 1]); line(x + w, y, x + w, y + h, .6, [190, 195, 192, 1]); await text(t, x, y, w, h, hz) }; await hd(0, 0, HW, HH, ""); for (var hc = 0; hc < g.cs.length; hc++) await hd(g.xs[hc], 0, g.xs[hc + 1] - g.xs[hc], HH, E.colName(g.cs[hc])); for (var hr = 0; hr < g.rs.length; hr++) await hd(0, g.ys[hr], HW, g.ys[hr + 1] - g.ys[hr], String(g.rs[hr] + 1)) }
      if (!o.draft && g.objs.length) { clip(g.clip[0], g.clip[1], g.clip[2] + 1, g.clip[3] + 1); for (var oi = 0; oi < g.objs.length; oi++) { var q1 = g.objs[oi], pic = q1.t.svg ? await svgImg(q1.t.svg, q1.w, q1.h) : q1.t.view.src ? await loadImg(q1.t.view.src) : await svgImg(q1.t.view.svg, q1.w, q1.h); if (pic) await put(pic, q1.x, q1.y, q1.w, q1.h, "o" + bi + (q1.t.o.id || oi)); if (q1.t.view && q1.t.view.text) await text(q1.t.view.text, q1.x, q1.y, q1.w, q1.h, q1.t.view.z) } s += "Q\n" }
      zoom = 1; ox = oy = 0; var hf = hfOf(b, num, tot), zone = async function (a, y, h) { for (var i = 0; i < 3; i++) await text(a[i], m.l * MM, y, inf.W, h, { size: 10.5, pl: 0, pr: 0, al: ["left", "center", "right"][i], va: "middle", ink: "#4a5652", deco: "" }) }; await zone(hf.head, 0, Math.max(15, m.t * MM)); await zone(hf.foot, PH - Math.max(15, m.b * MM), Math.max(15, m.b * MM));
      if (o.watermark) await put(function (q) { q.translate(PW / 2, PH / 2); q.rotate(-32 * Math.PI / 180); q.font = "800 64px Helvetica,Arial,sans-serif"; q.fillStyle = "rgba(80,95,90,.16)"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(o.watermark, 0, 0) }, 0, 0, PW, PH, "wm" + o.watermark + PW);
      var st = await squeeze(bytes(s)), cid = add({ d: st.f, b: st.data }), xo = Object.keys(used); kids.push(add("<</Type/Page/Parent " + tree + " 0 R/MediaBox[0 0 " + f2(PW * U) + " " + f2(PH * U) + "]/Resources<<" + res + (xo.length ? "/XObject<<" + xo.map(function (n) { return "/I" + n + " " + n + " 0 R" }).join("") + ">>" : "") + ">>/Contents " + cid + " 0 R>>"));
    }
    objs[cat - 1] = "<</Type/Catalog/Pages " + tree + " 0 R>>"; objs[tree - 1] = "<</Type/Pages/Count " + kids.length + "/Kids[" + kids.map(function (n) { return n + " 0 R" }).join(" ") + "]>>";
    var hex = "FEFF"; list[0].name.split("").forEach(function (c) { hex += ("000" + c.charCodeAt(0).toString(16)).slice(-4) }); var info = add("<</Title<" + hex + ">/Producer(Sheet Omega)>>");
    var parts = [bytes("%PDF-1.5\n%\xE2\xE3\xCF\xD3\n")], pos = parts[0].length, off = [], push = function (x) { x = typeof x === "string" ? bytes(x) : x; parts.push(x); pos += x.length };
    objs.forEach(function (x, i) { off.push(pos); push(i + 1 + " 0 obj\n"); if (typeof x === "string") push(x); else { push("<<" + x.d + "/Length " + x.b.length + ">>stream\n"); push(x.b); push("\nendstream") } push("\nendobj\n") });
    var xr = pos; push("xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + off.map(function (n) { return ("000000000" + n).slice(-10) + " 00000 n \n" }).join("") + "trailer<</Size " + (objs.length + 1) + "/Root " + cat + " 0 R/Info " + info + " 0 R>>\nstartxref\n" + xr + "\n%%EOF\n"); return new Blob(parts, { type: "application/pdf" });
  }
  P.pdf = async function (what, tick) { var l = books(what || "", 0); return l.length ? toPdf(l, tick) : null };
  var busy = false;
  P.savePdf = async function (what) {
    if (busy) return false; busy = true; try {
      var last = Date.now(), blob = await P.pdf(what, function (n, t) { if (Date.now() - last > 60) { last = Date.now(); if (!d.hidden) $("pvInfo").textContent = "Making the PDF: page " + n + " of " + t; return new Promise(function (r) { setTimeout(r, 0) }) } });
      if (!blob) { P.toast("Nothing to save yet. Type something first."); return false }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (what === "all" ? "workbook" : S.workbook.active || "sheet").replace(/[\\/:*?"<>|]+/g, "_") + ".pdf"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href) }, 6e4); if (!d.hidden) draw(); P.toast("PDF saved."); return true;
    } catch (e) { console.error(e); if (window.showAmiyoToast) showAmiyoToast("The PDF could not be made: " + e.message, "error"); return false } finally { busy = false }
  };
  var bp = $("btnExportPdf"); if (bp) bp.onclick = function () { P.savePdf("") };

  /* ---------- preview ---------- */
  var old = $("plPreview"); if (old) old.remove(); var back = null, frame, pick = {}, LIMIT = 60;
  function choice(id, label, list, fn) { var n = el("select", { id: id, "aria-label": label, title: label }, list.map(function (x) { return el("option", { value: x[0], text: x[1] }) })); n.onchange = function () { fn(n.value) }; return pick[id] = n }
  function btn(id, text, cls, fn) { var b = el("button", { type: "button", id: id, class: cls || "", text: text }); b.onclick = fn; return b }
  var d = el("div", { id: "plPreview", role: "dialog", "aria-modal": "true", "aria-labelledby": "pvTitle" }); d.hidden = true;
  function set(fn) { PL.change(fn); draw() }
  d.appendChild(el("div", { class: "pv" }, [
    el("div", { class: "pv-bar" }, [el("h2", { id: "pvTitle" }, [el("span", { text: "Print preview" }), el("small", { id: "pvInfo", "aria-live": "polite" })]), btn("pvPrint", "Print", "pv-main", printNow), btn("pvPdf", "Save PDF", "", function () { P.savePdf(pick.pvWhat.value) }), btn("pvSave", "Save web page", "", saveHtml), btn("pvClose", "Close", "", close)]),
    el("div", { class: "pv-bar pv-set" }, [
      choice("pvWhat", "What to print", [["", "This sheet"], ["sel", "Selected cells"], ["all", "All sheets"]], draw),
      choice("pvPaper", "Paper", P.S.map(function (n, i) { return [String(i), n] }), function (v) { set(function (o) { o.paper = +v }) }),
      choice("pvLand", "Orientation", [["", "Portrait"], ["1", "Landscape"]], function (v) { set(function (o) { o.land = !!v; o.landSet = true }) }),
      choice("pvMargin", "Margins", [["0", "Normal margins"], ["1", "Narrow margins"], ["2", "Wide margins"], ["3", "Custom margins"]], function (v) { if (v === "3" && !P.get().mm) { var m = P.mm(); set(function (o) { o.margin = 3; o.mm = { t: m.t, b: m.b, l: m.l, r: m.r } }) } else set(function (o) { o.margin = +v; o.marginSet = true }) }),
      choice("pvFit", "Scale", [["", "Actual size"], ["50", "50%"], ["75", "75%"], ["90", "90%"], ["125", "125%"], ["150", "150%"], ["width", "All columns on one page"], ["page", "Sheet on one page"]], function (v) { set(function (o) { scaleTo(o, v) }) })]),
    el("div", { class: "pv-note", id: "pvNote" }), frame = el("iframe", { id: "pvFrame", title: "Pages" })]));
  document.body.appendChild(d);
  function scaleTo(o, v) { if (/^(width|page)$/.test(v)) { o.fit = v; delete o.scale } else { o.fit = ""; v = Math.round(+v || 100); if (v === 100) delete o.scale; else o.scale = Math.min(400, Math.max(10, v)) } }
  function draw() {
    var what = pick.pvWhat.value, b = PL.build({ what: what, max: LIMIT }), o = P.get(); if (!b) { P.toast("Nothing to print there."); pick.pvWhat.value = ""; b = PL.build({ max: LIMIT }); if (!b) return false }
    var wpx = b.info.pageMm[0] * MM + 40, z = Math.min(1.25, (frame.clientWidth || 900) / wpx);
    frame.srcdoc = b.html.replace("</style>", "@media screen{html{background:#6f7774;zoom:" + z.toFixed(3) + "}body{padding:8px 0 24px}.pg{margin:14px auto;box-shadow:0 4px 16px rgba(0,0,0,.35)}}</style>");
    $("pvInfo").textContent = b.total + (b.total === 1 ? " page" : " pages") + " · " + P.S[o.paper] + " " + (o.land ? "landscape" : "portrait") + " · " + Math.round(b.info.scale * 100) + "%" + (sheet().printArea && !what ? " · print area " + PL.areaName(sheet().printArea) : ""); if (b.total > b.pages.length) $("pvNote").textContent = "The preview shows the first " + b.pages.length + " pages. All " + b.total + " are printed and saved.";
    pick.pvPaper.value = String(o.paper); pick.pvLand.value = o.land ? "1" : ""; pick.pvMargin.value = String(o.margin); var f = o.fit || (o.scale ? String(o.scale) : ""); if (![].some.call(pick.pvFit.options, function (x) { return x.value === f })) pick.pvFit.appendChild(el("option", { value: f, text: f + "%" })); pick.pvFit.value = f; return true;
  }
  function close() { if (d.hidden) return; d.hidden = true; frame.srcdoc = ""; if (back && back.focus) back.focus() }
  function printNow() {
    var x = PL.build({ what: pick.pvWhat.value }); if (!x) return; var f = $("psFrame"); if (f) f.remove(); f = document.createElement("iframe"); f.id = "psFrame"; f.style.cssText = "position:fixed;left:-9999px;width:10px;height:10px;border:0"; f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { P.toast("Printing is blocked here. Use Save PDF and print that file.") } }; f.srcdoc = x.html; document.body.appendChild(f);
  }
  function saveHtml() { var x = PL.build({ what: pick.pvWhat.value }); if (!x) return; var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([x.html], { type: "text/html;charset=utf-8" })); a.download = S.workbook.active.replace(/[\\/:*?"<>|]+/g, "_") + "_print.html"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href) }, 4000) }
  P.preview = function (note, what) { if (!PL.area()) { P.toast("Nothing to print yet. Type something first."); return false } if (d.hidden) back = document.activeElement; d.hidden = false; $("pvNote").textContent = typeof note === "string" ? note : ""; pick.pvWhat.value = what || ""; draw(); $("pvPrint").focus(); return true };
  P.closePreview = close;
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); else if (e.key === "Tab") { var l = [].slice.call(d.querySelectorAll("select,button")), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus() } e.stopPropagation() });
  d.addEventListener("pointerdown", function (e) { if (e.target === d) close() });
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && /^p$/i.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (d.hidden) P.preview() } }, true);

  /* ---------- ribbon ---------- */
  var LAB = { btnPageOrientation: function (o) { return "Orientation: " + (o.land ? "Landscape" : "Portrait") }, btnPageMargins: function (o) { return "Margins: " + P.M[o.margin][0] }, btnPagePaperSize: function (o) { return "Size: " + P.S[o.paper] }, btnSetPrintArea: function () { var a = sheet().printArea; return a ? "Print area: " + PL.areaName(a) : "Set print area" }, btnClearPrintArea: function () { return "Clear area" }, btnPageBreaks: function (o) { var n = (o.breaks || []).length + (o.cbreaks || []).length; return "Breaks" + (n ? " (" + n + ")" : "") }, btnPrintGridlinesToggle: function (o) { return "Gridlines: " + (o.grid ? "On" : "Off") }, btnPrintHeadingsToggle: function (o) { return "Headings: " + (o.head ? "On" : "Off") }, btnPrintTitles: function (o) { var r = +o.titles, c = +o.tcols; return "Repeat: " + (r || c ? [r ? r === 1 ? "row 1" : "rows 1–" + r : "", c ? c === 1 ? "column A" : "columns A–" + E.colName(c - 1) : ""].filter(Boolean).join(", ") : "Off") }, btnPageScale: function (o) { return "Scale: " + (o.fit === "page" ? "One page" : o.fit ? "All columns" : (o.scale || 100) + "%") }, btnPageHeaderFooter: function (o) { return "Header & footer" + (o.watermark || Object.values(o.header || {}).concat(Object.values(o.footer || {})).some(Boolean) || o.bw || o.draft ? ": On" : "") }, btnPrintPreviewQuick: function () { return "Print preview" } };
  var host = $("btnPrintPreviewQuick"), grp = host.parentNode, label = grp.querySelector(".ribbon-group-label"), out = el("div", { class: "ribbon-group" }, [el("span", { class: "ribbon-group-label", text: "Output" })]); grp.parentNode.insertBefore(out, grp.nextSibling);
  var pdf = el("button", { type: "button", class: "tb-btn", id: "btnPagePdf", title: "Save this sheet as a PDF, with its charts and pictures", text: "Save PDF" }), same = el("button", { type: "button", class: "tb-btn", id: "btnPageAll", title: "Give every sheet the same paper, margins, scale, header and footer as this one", text: "Use on all sheets" }); [host, pdf, same].forEach(function (b) { out.insertBefore(b, out.lastChild) }); grp.insertBefore($("btnPrintTitles"), label);
  pdf.onclick = function () { P.savePdf("") };
  same.onclick = function () { var from = P.get(), n = S.workbook.active, l = S.workbook.order.filter(function (x) { return x !== n }); if (!l.length) { P.toast("This workbook has only one sheet."); return } S.pushUndo(); l.forEach(function (x) { var t = S.workbook.sheets[x], keep = t.pageSetup || {}, c = JSON.parse(JSON.stringify(from)); c.breaks = keep.breaks || []; c.cbreaks = keep.cbreaks || []; c.titles = keep.titles || 0; c.tcols = keep.tcols || 0; t.pageSetup = c }); P.save(); P.toast("Page setup copied to " + l.length + (l.length === 1 ? " sheet." : " sheets.") + " Each keeps its own breaks and repeated rows.") };
  $("btnPageScale").onclick = function () { var o = P.get(), cur = o.fit || String(o.scale || 100), it = function (v, t, s) { return { label: t, sub: s, checked: cur === v, fn: function () { PL.change(function (q) { scaleTo(q, v) }); P.toast("Scale: " + t) } } }; PL.menu(this, "Scale", [it("width", "All columns on one page"), it("page", "Sheet on one page")].concat([100, 50, 75, 90, 125, 150].map(function (n) { return it(String(n), n + "%", n === 100 ? "actual size" : "") }), [{ label: "Other size…", sub: "10 to 400%", fn: function () { ask("Scale in percent", String(o.scale || 100), function (v) { v = parseFloat(v); if (!(v >= 10 && v <= 400)) return "Type a number from 10 to 400."; PL.change(function (q) { scaleTo(q, v) }) }) } }])) };
  $("btnPrintTitles").onclick = function () {
    var o = P.get(), g = [E.parseRef(S.rangeAnchor), E.parseRef(S.rangeEnd)], rs = Math.max(g[0].r, g[1].r) + 1, cs = Math.max(g[0].c, g[1].c) + 1, rows = [0, 1, 2, 3], cols = [0, 1, 2]; if (rs > 3 && rs <= 10) rows.push(rs); if (cs > 2 && cs <= 6) cols.push(cs);
    PL.menu(this, "Repeat on every page", rows.map(function (n) { return { label: n ? n === 1 ? "Row 1" : "Rows 1 to " + n : "No rows", sub: n ? "" : "top", checked: (+o.titles || 0) === n, fn: function () { PL.change(function (q) { q.titles = n }) } } }).concat(cols.map(function (n) { return { label: n ? n === 1 ? "Column A" : "Columns A to " + E.colName(n - 1) : "No columns", sub: n ? "" : "left", checked: (+o.tcols || 0) === n, fn: function () { PL.change(function (q) { q.tcols = n }) } } })));
  };
  function ask(title, value, done) {
    var i = el("input", { type: "text", inputmode: "decimal", value: value, "aria-label": title }), e = el("div", { class: "pm-err", role: "alert" }), box = el("div", { class: "modal-overlay", role: "dialog", "aria-modal": "true", "aria-label": title }, [el("div", { class: "modal-dialog", style: "max-width:320px" }, [el("div", { class: "modal-head" }, [el("span", { class: "modal-title", text: title })]), el("div", { class: "modal-body" }, [i, e]), el("div", { class: "modal-foot", style: "display:flex;gap:8px;justify-content:flex-end" }, [btn("", "Cancel", "tb-btn", shut), btn("", "Apply", "tb-btn primary", go)])])]); box.style.display = "flex";
    function shut() { box.remove() } function go() { var m = done(i.value); if (m) { e.textContent = m; i.focus() } else shut() } box.addEventListener("keydown", function (x) { if (x.key === "Escape") shut(); if (x.key === "Enter") { x.preventDefault(); go() } x.stopPropagation() }); document.body.appendChild(box); i.focus(); i.select();
  }
  /* ---------- header, footer, watermark ---------- */
  var CODES = [["Page number", "&[Page]"], ["Number of pages", "&[Pages]"], ["Date", "&[Date]"], ["Time", "&[Time]"], ["Sheet name", "&[Sheet]"], ["File name", "&[File]"]], READY = [["Start from…", null], ["Page 1 of 3", { fc: "Page &[Page] of &[Pages]" }], ["Sheet name and page", { hl: "&[Sheet]", fr: "Page &[Page]" }], ["Report: name, date, pages", { hl: "&[Sheet]", hr: "&[Date]", fc: "Page &[Page] of &[Pages]" }], ["Nothing", {}]];
  P.openPageExtras = function () {
    var old = $("plExtrasModal"); if (old) old.remove(); var o = P.get(), hd = o.header || {}, ft = o.footer || {}, F = {}, last;
    function box(k, label, v, hint) { var i = el("input", { type: "text", id: k, value: v || "", placeholder: hint || "", "aria-label": label }); i.value = v || ""; i.onfocus = function () { last = i }; i.oninput = show; F[k] = i; return el("label", { class: "ph-f" }, [el("span", { text: label.replace(/^(Header|Footer) /, "").replace(/^./, function (c) { return c.toUpperCase() }) }), i]) }
    function tick(k, label, on) { var i = el("input", { type: "checkbox", id: k }); i.checked = !!on; F[k] = i; return el("label", { class: "ph-t" }, [i, el("span", { text: label })]) }
    var ready = el("select", { "aria-label": "Ready-made headers and footers", class: "v-sel" }, READY.map(function (r, i) { return el("option", { value: String(i), text: r[0] }) })); ready.onchange = function () { var r = READY[+ready.value][1]; if (!r) return; [["plHl", "hl"], ["plHc", "hc"], ["plHr", "hr"], ["plFl", "fl"], ["plFc", "fc"], ["plFr", "fr"]].forEach(function (k) { F[k[0]].value = r[k[1]] || "" }); show() };
    var see = el("div", { class: "ph-see", "aria-live": "polite" });
    var body = [el("div", { class: "ph-row" }, [ready].concat(CODES.map(function (c) { var b = btn("", c[0], "ph-c", function () { var i = last || F.plFc, at = i.selectionStart == null ? i.value.length : i.selectionStart; i.value = i.value.slice(0, at) + c[1] + i.value.slice(i.selectionEnd == null ? at : i.selectionEnd); i.focus(); i.setSelectionRange(at + c[1].length, at + c[1].length); show() }); b.title = "Put this in the box you are typing in"; return b }))),
      el("fieldset", {}, [el("legend", { text: "Header" }), box("plHl", "Header left", hd.l), box("plHc", "Header center", hd.c), box("plHr", "Header right", hd.r)]), el("fieldset", {}, [el("legend", { text: "Footer" }), box("plFl", "Footer left", ft.l), box("plFc", "Footer center", ft.c), box("plFr", "Footer right", ft.r)]), see,
      box("plWm", "Watermark", o.watermark, "Such as DRAFT or CONFIDENTIAL"), el("div", { class: "ph-row" }, [tick("plBw", "Black and white", o.bw), tick("plDr", "Draft: no fills, charts or pictures", o.draft)])];
    function show() { var n = Math.max(1, PL.count()), f = function (a) { return a.map(function (k) { return el("span", { text: PL.expandHf(F[k].value, 1, n, S.workbook.active) }) }) }; see.textContent = ""; see.appendChild(el("div", {}, f(["plHl", "plHc", "plHr"]))); see.appendChild(el("i", { text: F.plWm ? F.plWm.value : o.watermark || "" })); see.appendChild(el("div", {}, f(["plFl", "plFc", "plFr"]))) }
    function shut() { ov.remove(); $("btnPageHeaderFooter").focus() } function save() { var v = function (k) { return F[k].value.trim() }; PL.change(function (q) { q.header = { l: v("plHl"), c: v("plHc"), r: v("plHr") }; q.footer = { l: v("plFl"), c: v("plFc"), r: v("plFr") }; q.watermark = v("plWm"); q.bw = F.plBw.checked; q.draft = F.plDr.checked }); shut(); P.toast("Header and footer saved.") }
    var x = el("button", { type: "button", class: "modal-close", id: "plExClose", "aria-label": "Close header and footer", text: "×" }); x.onclick = shut;
    var ov = el("div", { id: "plExtrasModal", class: "modal-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Header and footer" }, [el("div", { class: "modal-dialog", style: "max-width:620px" }, [el("div", { class: "modal-head" }, [el("span", { class: "modal-title", text: "Header and footer" }), x]), el("div", { class: "modal-body ph" }, body), el("div", { class: "modal-foot", style: "display:flex;gap:8px;justify-content:flex-end" }, [btn("plExCancel", "Cancel", "tb-btn", shut), btn("plExSave", "Save", "tb-btn primary", save)])])]); ov.style.display = "flex";
    ov.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); else if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); save() } e.stopPropagation() }); document.body.appendChild(ov); show(); F.plHl.focus();
  };
  $("btnPageHeaderFooter").onclick = P.openPageExtras;
  PL.tr = function (o, first) { return titleRowsPlain(o, first) }; function titleRowsPlain(o, first) { var a = [], n = Math.min(+o.titles || 0, first); for (var i = 0; i < n; i++) a.push(i); return a } PL.th = function (o, first) { return PL.tr(o, first).reduce(function (h, i) { return h + height(i) }, 0) };
  var q = P.label; P.label = function () { q.apply(this, arguments); var o = P.get(); Object.keys(LAB).forEach(function (id) { var b = $(id); if (!b) return; var t = LAB[id](o); if (b.textContent !== t) b.textContent = t; b.setAttribute("aria-label", t) }); $("btnPrintTitles").classList.toggle("active", !!(+o.titles || +o.tcols)); $("btnPageScale").classList.toggle("active", !!(o.fit || o.scale)); $("btnPageHeaderFooter").classList.toggle("active", /On$/.test(LAB.btnPageHeaderFooter(o))) }; P.label();
  /* adding, opening or undoing a sheet also changes what the buttons say */
  var due = 0; ["renderTabs", "renderAll"].forEach(function (k) { var f = S[k]; if (typeof f !== "function") return; S[k] = function () { var v = f.apply(this, arguments); if (!due) due = setTimeout(function () { due = 0; P.label() }, 0); return v } });

  /* ---------- Excel files: page setup goes out complete and comes back in ---------- */
  var CODE = { 1: "Letter", 3: "Tabloid", 5: "Legal", 8: "A3", 9: "A4", 11: "A5" };
  var xl = P.xlsx; P.xlsx = function (s) { var x = xl(s), o = s && s.pageSetup; if (!o) return x; x = x.replace(/ scale="\d+"/, ""); return x.replace("<pageSetup ", "<pageSetup " + (o.fit ? 'fitToWidth="1" fitToHeight="' + (o.fit === "page" ? 1 : 0) + '" ' : o.scale ? 'scale="' + Math.round(o.scale) + '" ' : "")) };
  P.xlsxFit = function (s) { return s && s.pageSetup && s.pageSetup.fit ? '<pageSetUpPr fitToPage="1"/>' : "" };
  var nm = P.xlsxNames; P.xlsxNames = function (wb, names, e, quote) { var x = nm(wb, names, e, quote); wb.order.forEach(function (n, i) { var o = wb.sheets[n].pageSetup, c = o && +o.tcols; if (!c) return; var t = quote(names[i]) + "!$A:$" + E.colName(c - 1), head = '<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">'; if (x.indexOf(head) >= 0) x = x.replace(head, head + e(t) + ","); else x += head + e(t) + "</definedName>" }); return x };
  P.xlsxIn = function (wb, i, sh) {
    var read = function (p) { var f = wb.files && wb.files[p]; if (!f) return ""; var c = f.content || f; return typeof c === "string" ? c : new TextDecoder().decode(new Uint8Array(c)) }, x = read(String(wb.Directory && wb.Directory.sheets && wb.Directory.sheets[i] || "xl/worksheets/sheet" + (i + 1) + ".xml").replace(/^\//, "")), tag = function (n) { var m = new RegExp("<(?:\\w+:)?" + n + "\\b([^>]*)>").exec(x); return m && m[1] }, at = function (t, k) { var m = t && new RegExp("\\b" + k + '="([^"]*)"').exec(t); return m ? m[1] : null }, on = function (v) { return v === "1" || v === "true" };
    var mg = tag("pageMargins"), ps = tag("pageSetup"), po = tag("printOptions"), names = [].concat(wb.Workbook && wb.Workbook.Names || []).filter(function (n) { return n.Sheet === i }), of = function (k) { return names.filter(function (n) { return n.Name === "_xlnm." + k })[0] };
    var box = of("Print_Area"), ttl = of("Print_Titles"), hf = /<(?:\w+:)?oddHeader>|<(?:\w+:)?oddFooter>/.test(x), brk = /<(?:\w+:)?(row|col)Breaks\b/.test(x); if (!mg && !ps && !po && !box && !ttl && !hf && !brk) return;
    if (box) { var m = /!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(box.Ref); if (m) { var a = E.parseRef(m[1] + m[2]), b = m[3] ? E.parseRef(m[3] + m[4]) : a; sh.printArea = { c1: a.c, r1: a.r, c2: b.c, r2: b.r } } }
    var o = { land: at(ps, "orientation") === "landscape", landSet: true, margin: 0, paper: Math.max(0, P.S.indexOf(CODE[at(ps, "paperSize")] || (ps ? "Letter" : "A4"))), grid: on(at(po, "gridLines")), head: on(at(po, "headings")), breaks: [], cbreaks: [] };
    if (on(at(po, "horizontalCentered"))) o.center = true; if (on(at(ps, "blackAndWhite"))) o.bw = true; if (on(at(ps, "draft"))) o.draft = true;
    if (mg) { var v = {}; [["t", "top"], ["b", "bottom"], ["l", "left"], ["r", "right"]].forEach(function (e) { v[e[0]] = Math.min(100, Math.round((+at(mg, e[1]) || 0) * 254) / 10) }); var pre = [19, 6, 25].findIndex(function (n) { return v.t === n && v.b === n && v.l === n && v.r === n }); if (pre >= 0) o.margin = pre; else { o.margin = 3; o.mm = v } o.marginSet = true }
    if (/<(?:\w+:)?pageSetUpPr\b[^>]*fitToPage="(1|true)"/.test(x)) o.fit = at(ps, "fitToHeight") === "0" ? "width" : "page"; else if (+at(ps, "scale") && +at(ps, "scale") !== 100) o.scale = Math.min(400, Math.max(10, +at(ps, "scale")));
    [["row", "breaks"], ["col", "cbreaks"]].forEach(function (k) { var g = new RegExp("<(?:\\w+:)?" + k[0] + "Breaks\\b[^>]*>([\\s\\S]*?)</(?:\\w+:)?" + k[0] + "Breaks>").exec(x); if (g) g[1].replace(/<(?:\w+:)?brk\b([^>]*)>/g, function (z, t) { var n = +at(t, "id"); if (n > 0) o[k[1]].push(n) }) });
    if (ttl) { var r = /\$1:\$(\d+)/.exec(ttl.Ref), c = /\$A:\$([A-Z]+)/.exec(ttl.Ref); if (r) o.titles = Math.min(100, +r[1]); if (c) o.tcols = E.parseRef(c[1] + "1").c + 1 }
    [["oddHeader", "header"], ["oddFooter", "footer"]].forEach(function (k) { var g = new RegExp("<(?:\\w+:)?" + k[0] + ">([\\s\\S]*?)</").exec(x); if (!g) return; var t = g[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, function (z, n) { return String.fromCharCode(n) }).replace(/&amp;/g, "&").replace(/&"[^"]*"/g, "").replace(/&K[0-9A-Fa-f]{6}/g, "").replace(/&\d+/g, "").replace(/&[BIUESXY]/g, ""), h = { l: "", c: "", r: "" }, w = "c"; t.split(/(&[LCR])/).forEach(function (p) { if (/^&[LCR]$/.test(p)) w = p.charAt(1).toLowerCase(); else h[w] += p.replace(/&P/g, "&[Page]").replace(/&N/g, "&[Pages]").replace(/&D/g, "&[Date]").replace(/&T/g, "&[Time]").replace(/&F/g, "&[File]").replace(/&A/g, "&[Sheet]").replace(/&G/g, "").replace(/&&/g, "&") }); o[k[1]] = h });
    sh.pageSetup = o;
  };
})();
