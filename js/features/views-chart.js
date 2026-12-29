/* Chart & 3D view, and the grouping used by it and by the Dashboard. */
(function (S) {
  "use strict";
  var V = S.V, el = V.el, esc = V.esc, E = S.Engine, Z = S.vzk, VZ = Z.V, MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  var AGG = [["sum", "Total"], ["avg", "Average"], ["count", "Number of records"], ["min", "Lowest"], ["max", "Highest"]];

  /* ---------- grouping: rows -> categories and series ---------- */
  function bucket(per) {
    return function (n) {
      var d = new Date(V.iso(n) + "T00:00:00Z"), y = d.getUTCFullYear(), m = d.getUTCMonth();
      if (per === "year") return [y, String(y)]; if (per === "quarter") return [y * 4 + Math.floor(m / 3), "Q" + (Math.floor(m / 3) + 1) + " " + y]; if (per === "month") return [y * 12 + m, MON[m] + " " + y];
      if (per === "week") { var w = n - (d.getUTCDay() + 6) % 7; return [Math.round((w - 4) / 7), V.nice(w)] } return [n, V.nice(n)];
    };
  }
  /* first day of a time step and of the next one */
  function span(per, i) { var D = function (y, m) { return Math.round(Date.UTC(y, m, 1) / 864e5) }; return per === "year" ? [D(i, 0), D(i + 1, 0)] : per === "quarter" ? [D(Math.floor(i / 4), i % 4 * 3), D(Math.floor(i / 4), i % 4 * 3 + 3)] : per === "month" ? [D(Math.floor(i / 12), i % 12), D(Math.floor(i / 12), i % 12 + 1)] : per === "week" ? [i * 7 + 4, i * 7 + 11] : [i, i + 1] }
  V.autoPer = function (days) { var lo = SOmin(null, days), hi = SOmax(null, days), s = hi - lo; return s <= 31 ? "day" : s <= 190 ? "week" : s <= 1200 ? "month" : s <= 3700 ? "quarter" : "year" };
  /* Notes typed under a table are not records: leave out the last rows that fill one column only. */
  V.tidy = function (M) {
    if (M.fields.length < 3) return M; var n = M.rows.length; while (n > 1) { var v = M.rows[n - 1].v, k = 0; M.fields.forEach(function (f) { if (v[f.i] !== "" && v[f.i] != null) k++ }); if (k > 1) break; n-- }
    return n === M.rows.length || n < 2 ? M : Object.assign({}, M, { rows: M.rows.slice(0, n), left: M.rows.length - n });
  };
  /* o: {cat, cols, agg ("" = every row), per, split, sort, top}; fields, not names */
  V.dataset = function (M, o, rows) {
    rows = rows || M.rows; var out = { cats: [], series: [], xs: [], groups: [], head: true, catCol: true, title: "", note: "", grouped: !!o.agg }, cat = o.cat, cols = o.cols.slice(), agg = o.agg, i;
    if (!agg) {
      if (rows.length > 500) out.note = "Showing the first 500 of " + rows.length + " rows. Choose a total to include all rows."; rows = rows.slice(0, 500);
      if (cat && cat.type === "date") rows = rows.slice().sort(function (a, b) { return (V.day(a.v[cat.i]) || 0) - (V.day(b.v[cat.i]) || 0) });
      out.cats = rows.map(function (r) { return cat ? cat.type === "date" && V.day(r.v[cat.i]) !== null ? V.nice(V.day(r.v[cat.i])) : String(V.text(cat, r)) || "(blank)" : "Row " + (r.r + 1) }); out.groups = rows.map(function (r) { return [r] });
      out.series = cols.map(function (f) { return { name: f.h, f: f, vals: rows.map(function (r) { var v = r.v[f.i]; return typeof v === "number" ? v : null }) } });
    } else {
      var map = {}, list = [], isD = cat && cat.type === "date", days = isD ? rows.map(function (r) { return V.day(r.v[cat.i]) }).filter(function (x) { return x !== null }) : [], per = isD && days.length ? o.per || V.autoPer(days) : "", bk = per && bucket(per);
      out.per = per;
      rows.forEach(function (r) {
        var k, t; if (bk) { var n = V.day(r.v[cat.i]); if (n === null) { k = "~"; t = "No date" } else { var b = bk(n); k = "d" + b[0]; t = b[1]; if (!map[k]) { list.push(map[k] = { k: k, t: t, n: b[0], rows: [] }) } } } else { t = cat ? String(V.text(cat, r)).trim() || "(blank)" : "All records"; k = "t" + t.toLowerCase() }
        if (!map[k]) list.push(map[k] = { k: k, t: t, n: Infinity, rows: [] }); map[k].rows.push(r);
      });
      if (bk) {
        list.sort(function (a, b) { return a.n - b.n }); var real = list.filter(function (g) { return isFinite(g.n) }), lo = real[0].n, hi = real[real.length - 1].n;
        if (hi - lo < 120) { var full = []; for (i = lo; i <= hi; i++) { var h = map["d" + i], t2 = per === "year" ? String(i) : per === "quarter" ? "Q" + (i % 4 + 1) + " " + Math.floor(i / 4) : per === "month" ? MON[i % 12] + " " + Math.floor(i / 12) : V.nice(per === "week" ? i * 7 + 4 : i); full.push(h || { t: t2, n: i, rows: [], gap: true }) } list = full.concat(list.filter(function (g) { return !isFinite(g.n) })) }
      } else if (cat && cat.choices) list.sort(function (a, b) { var x = cat.choices.indexOf(a.t), y = cat.choices.indexOf(b.t); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y) });
      var calc = function (f, rs) {
        if (o.split && !rs.length) return null;
        if (agg === "count") return rs.length; var v = rs.map(function (r) { return r.v[f.i] }).filter(function (x) { return typeof x === "number" }); if (!v.length) return agg === "sum" ? 0 : null;
        if (agg === "min") return SOmin(null, v); if (agg === "max") return SOmax(null, v); var s = v.reduce(function (a, b) { return a + b }, 0); return +(agg === "avg" ? s / v.length : s).toPrecision(12);
      };
      out.cats = list.map(function (g) { return g.t }); if (bk) out.span = list.map(function (g) { return isFinite(g.n) ? span(per, g.n) : null }); out.groups = list.map(function (g) { return g.rows });
      if (o.split) {
        var f0 = cols[0], names = {}, sp = []; rows.forEach(function (r) { var t = String(V.text(o.split, r)).trim() || "(blank)"; if (!names[t]) { names[t] = 1; sp.push(t) } }); if (o.split.choices) sp.sort(function (a, b) { return o.split.choices.indexOf(a) - o.split.choices.indexOf(b) });
        if (sp.length > 8) { out.note = "Showing 8 of " + sp.length + " values of " + o.split.h + "."; sp = sp.slice(0, 8) }
        out.series = sp.map(function (t) { return { name: t, f: f0, split: t, vals: list.map(function (g) { return calc(f0, g.rows.filter(function (r) { return (String(V.text(o.split, r)).trim() || "(blank)") === t })) }) } });
      } else out.series = (agg === "count" ? [null] : cols).map(function (f) { return { name: agg === "count" ? "Records" : f.h, f: f, vals: list.map(function (g) { return calc(f, g.rows) }) } });
    }
    var ord = out.cats.map(function (_, k) { return k }), tot = function (k) { return out.series.reduce(function (a, s) { return a + (s.vals[k] || 0) }, 0) };
    if (out.series.length && (o.sort === "high" || o.sort === "low")) { ord.sort(function (a, b) { return (tot(b) - tot(a)) * (o.sort === "high" ? 1 : -1) }) } else if (o.sort === "name") ord.sort(function (a, b) { return out.cats[a].localeCompare(out.cats[b], undefined, { numeric: true }) });
    if (o.top && ord.length > o.top) { out.note = "Showing " + o.top + " of " + ord.length + " groups."; ord = ord.slice(0, o.top) }
    var pick = function (a) { return ord.map(function (k) { return a[k] }) }; out.cats = pick(out.cats); out.groups = pick(out.groups); if (out.span) out.span = pick(out.span); out.series.forEach(function (s) { s.vals = pick(s.vals) }); out.xs = out.cats.map(function (_, k) { return k + 1 });
    if (out.series.length === 1) out.title = out.series[0].name; return out;
  };
  /* number columns that can share one axis with the first one */
  V.alike = function (M, cols) {
    var top = function (f) { var m = 0; M.rows.forEach(function (r) { var v = r.v[f.i]; if (typeof v === "number") m = Math.max(m, Math.abs(v)) }); return m }, a = cols.length ? top(cols[0]) : 0;
    return cols.filter(function (f, i) { if (!i) return true; var b = top(f); return a > 0 && b > 0 && a / b < 12 && b / a < 12 });
  };

  /* ---------- types ---------- */
  var T = [["column", "Column", "M4 20V9h4v11M10 20V4h4v16M16 20v-8h4v8"], ["bar", "Bar", "M4 4h12v4H4M4 10h16v4H4M4 16h8v4H4"], ["stacked", "Stacked", "M5 20v-6h5v6M5 14V9h5v5M14 20v-9h5v9M14 11V5h5v6"], ["line", "Line", "M3 17l6-7 4 4 8-10"], ["area", "Area", "M3 20v-6l6-6 4 4 8-8v16z"], ["combo", "Combo", "M4 20v-7h4v7M10 20v-9h4v9M16 20v-5h4v5M3 9l7-5 5 3 6-4"],
  ["pie", "Pie", "M12 3a9 9 0 1 0 9 9h-9zM15 3v6h6a7 7 0 0 0-6-6"], ["doughnut", "Doughnut", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 3v5M20 16l-4-2"], ["scatter", "Scatter", "M6 16h.1M10 11h.1M14 14h.1M16 7h.1M20 5h.1M3 3v18h18"], ["bubble", "Bubble", "M8 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6M16 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8"], ["histogram", "Histogram", "M3 20v-4h4v4M7 20V10h4v10M11 20V5h4v15M15 20v-8h4v8"], ["box", "Box", "M8 7h8v9H8zM8 12h8M12 3v4M12 16v5"],
  ["waterfall", "Waterfall", "M3 20v-6h4v6M8 14V9h4v5M13 9V4h4v5M18 20V4h3v16"], ["funnel", "Funnel", "M3 4h18l-3 5H6zM7 11h10l-2 4H9zM10 17h4v3h-4z"], ["treemap", "Treemap", "M3 4h10v16H3zM15 4h6v9h-6zM15 15h6v5h-6z"], ["sunburst", "Sunburst", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6M12 3v6M12 15v6M3 12h6"], ["pareto", "Pareto", "M4 20V6h4v14M10 20v-9h4v9M16 20v-5h4v5M4 5c6-2 10-2 16-2"], ["radar", "Radar", "M12 3l9 7-3 11H6L3 10zM12 8l4 3-1 5H9l-1-5z"],
  ["heatmap", "Heat map", "M3 4h5v5H3zM10 4h5v5h-5zM17 4h4v5h-4zM3 11h5v5H3zM10 11h5v5h-5zM17 11h4v5h-4zM3 18h18"], ["lollipop", "Lollipop", "M3 6h12M3 12h16M3 18h8M17 6h.1M21 12h.1M13 18h.1"], ["slope", "Slope", "M5 3v18M19 3v18M5 16L19 6M5 8l14 7"], ["gauge", "Gauge", "M3 17a9 9 0 0 1 18 0M12 17l5-6"], ["multiples", "Small charts", "M3 9l3-4 3 3M14 9l3-5 4 4M3 20l3-3 3 2M14 20l3-4 4 2"], ["candlestick", "Candle", "M7 3v4M7 15v5M5 7h4v8H5zM17 4v5M17 17v4M15 9h4v8h-4z"]];
  var T3 = [["bar3d", "Columns", "M4 20V10l4-2 4 2v10l-4 1zM13 20V6l4-2 4 2v14l-4 1z"], ["line3d", "Lines", "M3 15l6-6 4 4 8-9M3 20l6-5 4 3 8-7"], ["area3d", "Areas", "M3 16l6-6 4 3 8-9v9l-8 7H3z"], ["surf3d", "Surface", "M3 14c4-8 6 4 10-2s5-4 8-2M3 19c4-8 6 4 10-2s5-4 8-2M3 14v5M21 10v5"], ["scat3d", "Points", "M5 17h.1M9 9h.1M13 14h.1M17 6h.1M19 13h.1M3 21l5-4M3 21V8M3 21h16"], ["pie3d", "Pie", "M3 10c0-3 4-6 9-6s9 3 9 6-4 6-9 6-9-3-9-6v4c0 3 4 6 9 6s9-3 9-6v-4M12 10l8-3"], ["math3d", "Formula", "M4 6h7M7 6v12M14 9l6 8M20 9l-6 8"]];
  var is3 = function (t) { return /3d$/.test(t) }, ONE = /^(pie|doughnut|waterfall|funnel|treemap|pareto|lollipop|histogram|pie3d)$/, sv = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>' };
  var sheetN = "", inst = null, ro = null, demo = { type: "" };

  function pickDefaults(M, g) {
    var nums = M.fields.filter(function (f) { return f.type === "num" && !f.serial && f.filled !== 0 }), ch = M.fields.filter(function (f) { return (f.type === "choice" || f.groups && f.groups.length > 2) && !f.person }).concat(M.fields.filter(function (f) { return f.person })), by = function (h) { return M.fields.filter(function (f) { return f.h === h })[0] };
    if (g.cat === undefined) { var many = M.rows.length > 12 && ch.length; g.cat = many ? ch[0].h : (M.title || M.fields[0] || {}).h; g.agg = many ? "sum" : ""; var auto = true }
    var cols = (g.cols || []).map(by).filter(function (f) { return f && nums.indexOf(f) >= 0 });
    if (!cols.length && nums.length) { var use = nums.filter(function (f) { return !/^\W*(lat|latitude|lng|lon|long|longitude)\b/i.test(f.h) }); if (use.length) nums = use; var best = nums.filter(function (f) { return /amount|cost|total|price|sales|revenue|value|salary|budget|score|marks/i.test(f.h) })[0] || nums[nums.length - 1]; cols = g.type === "scat3d" && nums.length > 1 ? nums.slice(0, 3) : V.alike(M, [best].concat(nums.filter(function (f) { return f !== best && !/%|percent|rate|ratio/i.test(f.h) }))).slice(0, 3); if (auto && g.agg === "sum" && /\bmag(nitude)?\b|\bdepth\b|temperature|altitude|elevation|humidity|pressure|\bage\b|rating|average|percent|%/i.test(cols[0].h)) g.agg = "avg"; cols.sort(function (a, b) { return a.i - b.i }) }
    /* these need several columns: fill up what is missing, in sheet order */
    var need = { bubble: 3, scat3d: 3, scatter: 2 }[g.type]; if (need && cols.length < need) { var more = nums.filter(function (f) { return cols.indexOf(f) < 0 }).slice(0, need - cols.length); cols = nums.filter(function (f) { return cols.indexOf(f) >= 0 || more.indexOf(f) >= 0 }) }
    if (g.type === "candlestick" && !(g.cols && cols.length > 2)) { var ohlc = ["open", "high", "low", "close"].map(function (n) { return nums.filter(function (f) { return new RegExp("(^|[^a-z])" + n + "([^a-z]|$)", "i").test(f.h) })[0] }); cols = ohlc.every(Boolean) ? ohlc : [] }
    return { nums: nums, cat: g.cat === "" ? null : by(g.cat), cols: cols, split: by(g.split), by: by, cats: M.fields.filter(function (f) { return f.type !== "num" || f.serial }) };
  }
  var DEMO = [["Month", "Sales", "Cost", "Profit"], ["Jan", 120, 80, 40], ["Feb", 150, 90, 60], ["Mar", 90, 70, 20], ["Apr", 180, 100, 80], ["May", 210, 120, 90], ["Jun", 170, 110, 60]];
  function demoData() { return { cats: DEMO.slice(1).map(function (r) { return r[0] }), xs: [1, 2, 3, 4, 5, 6], groups: [], series: [1, 2, 3].map(function (c) { return { name: DEMO[0][c], vals: DEMO.slice(1).map(function (r) { return r[c] }) } }), head: true, catCol: true, title: "", note: "", demo: true } }

  var LIM = { funnel: 12, radar: 16 };
  /* a pie of many slices: the small ones become one slice */
  V.fold = fold;
  function fold(d) {
    var v = d.series[0].vals, n = d.cats.length, ord = v.map(function (_, i) { return i }).sort(function (a, b) { return (v[b] || 0) - (v[a] || 0) }), keep = {}, rest = []; if (n <= 10) return d;
    ord.forEach(function (i, k) { if (k < 9) keep[i] = 1; else rest.push(i) }); rest = rest.filter(function (i) { return v[i] > 0 }); var ks = Object.keys(keep).map(Number), add = function (a, x) { return ks.map(function (i) { return a[i] }).concat(rest.length ? [x] : []) };
    return Object.assign({}, d, { cats: add(d.cats, "Other (" + rest.length + ")"), xs: add(d.xs, 0), groups: add(d.groups, rest.reduce(function (a, i) { return a.concat(d.groups[i] || []) }, [])), series: [Object.assign({}, d.series[0], { vals: add(v, rest.reduce(function (a, i) { return a + v[i] }, 0)) })], span: null });
  }
  var TG = /^(column|bar|line|area|combo|stacked)$/, FLAT = { bar3d: "column", line3d: "line", area3d: "area", pie3d: "pie", surf3d: "heatmap", scat3d: "bubble" };
  S.amVizLab = function (c) {
    if (inst) { inst.dead = true; cancelAnimationFrame(inst.raf) } inst = {}; if (ro) ro.disconnect();
    var full = document.fullscreenElement && c.contains(document.fullscreenElement); if (full) { var kept = c.querySelector(".vc"); }
    var M = V.tidy(V.model()), g = V.cfg("chart"); if (!g.type) g.type = "column"; if (sheetN !== S.workbook.active) { sheetN = S.workbook.active; Z.home() }
    var P = pickDefaults(M, g), noData = !P.nums.length && !M.rows.length, d3 = is3(g.type), again = function () { S.scheduleSave(); S.amVizLab(c) }, set = function (k) { return function (v) { g[k] = v; again() } };
    var oldTop = (c.querySelector(".vc-side") || {}).scrollTop || 0;
    ["wire", "smoothSurf", "clip", "log", "auto", "lab"].forEach(function (k) { if (g[k] !== undefined) VZ[k] = g[k]; else VZ[k] = k === "smoothSurf" }); VZ.trend = !!g.trend; VZ.pal = g.pal || "office"; VZ.title = ""; VZ.mode = g.type;
    if (g.fn) VZ.fn = g.fn; if (g.span) VZ.span = g.span;
    var pal = Z.pals[g.pal] || Z.pals.office, stage = el("div", { class: "vc-stage", id: "canvas3dWrap" }), foot = el("p", { class: "vc-note" }), side = el("aside", { class: "vc-side", "aria-label": "Chart options" }), d, msg = [];
    /* data */
    function build() {
      if (noData) return demoData(); var agg = g.agg || "", cols = P.cols; if (!P.nums.length) agg = "count"; if (/^(histogram|box|scatter|bubble|candlestick|scat3d)$/.test(g.type)) agg = "";
      return V.dataset(M, { cat: P.cat, cols: cols, agg: agg, per: g.per, split: agg && P.split && P.split !== P.cat && !ONE.test(g.type) ? P.split : null, sort: g.sort, top: +g.top || 0 });
    }
    function err(t) { stage.textContent = ""; stage.appendChild(el("p", { class: "vc-err", text: t })) }
    function draw(again2) {
      head();
      stage.textContent = ""; msg = []; lw = stage.clientWidth; lh = stage.clientHeight; var W = Math.max(280, lw), H = Math.max(240, lh);
      try {
        if (g.type === "math3d") { stage3(Z.math(VZ.fn, VZ.span)); msg.push("This surface comes from the formula, not from the sheet."); return note() }
        d = build(); if (!d.series.length || !d.cats.length) return err(g.type === "candlestick" ? "A candle chart needs four number columns: open, high, low and close. Tick them under Open, high, low, close." : "Tick at least one number column on the right.");
        if (g.type === "bubble" && d.series.length < 3) return err("A bubble chart needs three number columns: X, Y and size. This sheet has " + P.nums.length + ".");
        full = d; if (/^(pie|doughnut|pie3d)$/.test(g.type) && !/^(avg|min|max)$/.test(g.agg || "")) { d = fold(d); if (d !== full) msg.push("The smallest " + (full.cats.length - 9) + " are together in one slice.") }
        if (LIM[g.type] && d.cats.length > LIM[g.type]) msg.push("Showing the first " + LIM[g.type] + " of " + d.cats.length + ".");
        if (g.type === "slope" && d.cats.length > 2) msg.push("Compares the first and the last only.");
        if (g.type === "combo" && d.series.length === 1) msg.push("Tick a second column to add the line."); if (g.type === "stacked" && d.series.length === 1) msg.push("Tick more columns, or choose Split by, to see the parts.");
        var ser = d.series;
        if (d3) {
          var sel = ser.map(function (s) { return { name: s.name, vals: s.vals } }), p2 = pal; d.catName = P.cat ? P.cat.h : "Row"; if ((VZ.clip || VZ.log) && g.type !== "pie3d") { var x = Z.xform(sel); sel = x.sel; if (x.note) msg.push(x.note) }
          if (g.type === "scat3d" && sel.length < 3) msg.push("Tick three columns for length, depth and height.");
          var sc = g.type === "bar3d" ? Z.bars(d, sel, p2) : g.type === "surf3d" ? Z.surf(d, sel) : g.type === "pie3d" ? Z.pie(d, sel, p2) : g.type === "scat3d" ? Z.scat(d, sel, p2) : Z.line(d, sel, p2, g.type === "area3d"); if (sc.note) msg.push(sc.note); stage3(sc);
        } else {
          var o = {}, s = { type: g.type, title: g.title || "", legend: g.legend !== false, stacked: g.type === "stacked" || !!g.stacked && /^(column|bar|area)$/.test(g.type), opt: o, w: W, h: H }, dd = d;
          if (g.pal && g.pal !== "office") o.pal = g.pal; if (g.lab) o.lab = true; if (g.smooth) o.smooth = true; if (g.log) o.log = true; if (g.pct && s.stacked) o.pct = true; if (g.grid === false) o.grid = false; if (g.xT) o.xT = g.xT; if (g.yT) o.yT = g.yT;
          if (ONE.test(g.type) && ser.length > 1) { dd = Object.assign({}, d, { series: [ser[0]], title: ser[0].name }); msg.push("This type shows one column: " + ser[0].name + ".") }
          if (g.type === "gauge") { dd = V.gaugeSet(P.nums.length ? ser[0].f || P.cols[0] : null, P.nums.length ? g.agg || "sum" : "count", M.rows, +g.goal); msg = []; if (!g.goal) msg.push("Type a goal on the right to see how far you are.") }
          if (g.tgt && TG.test(g.type)) { o.tgt = g.tgt; if (g.tgtT) o.tgtT = g.tgtT }
          if (g.type === "scatter") { if (ser.length > 1) dd = Object.assign({}, d, { xs: ser[0].vals, series: ser.slice(1) }); if (!o.xT) o.xT = ser.length > 1 ? ser[0].name : "Row"; if (!o.yT && dd.series.length === 1) o.yT = dd.series[0].name }
          if (g.trend && /^(column|line|area|scatter)$/.test(g.type)) { o.ser = {}; dd.series.forEach(function (_, k) { o.ser[k] = { tr: g.trend === true ? "linear" : g.trend } }) }
          if (g.type === "combo" && g.sec && ser.length > 1) { o.ser = o.ser || {}; o.ser[ser.length - 1] = { t: "line", ax: 2 }; msg.push(ser[ser.length - 1].name + " uses the axis on the right.") }
          var k0 = W > 1100 ? 1.35 : W > 620 ? 1.2 : 1, w1 = Math.round(W / k0), h1 = Math.round(H / k0), svg = Z.svg(s, dd, w1, h1); svg.style.width = W + "px"; svg.style.height = H + "px"; stage.appendChild(svg); if (!g.title && dd.series.length === 1 && !/^(gauge|multiples|histogram|waterfall|funnel|treemap|pareto|box|sunburst)$/.test(g.type)) stage.setAttribute("aria-label", dd.series[0].name);
          S.chLive({ shown: inst.shown }, svg, s, dd); inst.shown = true;
          /* a point is one record; a histogram bar is the records in its range */
          if (/^(scatter|bubble|histogram)$/.test(g.type)) { svg.style.cursor = "default"; svg.addEventListener("click", function (e) {
            var n = e.target.closest && e.target.closest("[data-tip]"); if (!n) return; var all = [].slice.call(svg.querySelectorAll("[data-tip]")), k = all.indexOf(n), v0 = d.series[0].vals;
            if (g.type === "histogram") { var ok = v0.filter(function (v) { return v !== null }), lo = SOmin(null, ok), w = (SOmax(null, ok) - lo) / all.length || 1, rs = d.groups.filter(function (_, i) { return v0[i] !== null && Math.min(all.length - 1, Math.floor((v0[i] - lo) / w)) === k }).map(function (x) { return x[0] }); if (rs.length) V.listRows(n.getAttribute("data-tip").split(": ")[0], M, rs, again); return }
            var at2 = []; if (g.type === "bubble") d.cats.forEach(function (_, i) { if (d.series.slice(0, 3).every(function (s) { return s.vals[i] !== null })) at2.push(i) }); else dd.series.forEach(function (s) { s.vals.forEach(function (v, i) { if (v !== null && dd.xs[i] !== null) at2.push(i) }) });
            if (at2.length === all.length && d.groups[at2[k]]) V.openRow(d.groups[at2[k]][0].r, again);
          }) }
          if (!/^(scatter|bubble|histogram|box|gauge)$/.test(g.type)) { svg.style.cursor = "pointer"; svg.addEventListener("click", function (e) { openGroup(V.hit(svg, e, dd)) }) }
          var openGroup = function (i) { if (i < 0 || !d.groups[i] || !d.groups[i].length) return; if (d.groups[i].length === 1 && !d.grouped) V.openRow(d.groups[i][0].r, again); else V.listRows((P.cat ? P.cat.h + ": " : "") + d.cats[i], M, d.groups[i], again) }; inst.openGroup = openGroup;
          if (d.grouped && dd.series.length === 1 && dd.cats.length > 1 && g.type !== "gauge") { var vv = dd.series[0].vals, sm2 = 0, hiK = -1, loK = -1; vv.forEach(function (v, k) { if (v === null) return; sm2 += v; if (hiK < 0 || v > vv[hiK]) hiK = k; if (loK < 0 || v < vv[loK]) loK = k }); if (hiK >= 0 && vv[hiK] !== vv[loK]) { var nf = function (v) { return v.toLocaleString(undefined, { maximumFractionDigits: 2 }) }, pc = (g.agg === "sum" || g.agg === "count" || !P.nums.length) && !dd.series[0].vals.some(function (v) { return v < 0 }) && !g.top ? ", " + Math.round(vv[hiK] / sm2 * 100) + "% of all" : ""; msg.push("Highest: " + dd.cats[hiK] + " (" + nf(vv[hiK]) + pc + "). Lowest: " + dd.cats[loK] + " (" + nf(vv[loK]) + ").") } }
          if (/^(column|bar|line|area|combo|stacked|lollipop)$/.test(g.type) && ser.length > 1 && !(g.type === "combo" && g.sec)) {
            var tops = ser.map(function (q) { return SOmax(null, q.vals.map(function (v) { return Math.abs(v || 0) })) }), mx = SOmax(null, tops), sm = ser.filter(function (_, k) { return tops[k] > 0 && mx / tops[k] > 15 });
            if (sm.length) { warn = el("div", { class: "vc-warn" }, [sm.map(function (q) { return q.name }).join(", ") + (sm.length > 1 ? " are" : " is") + " too small to see next to the others. ", V.btn("Show separate charts", "", function () { g.type = "multiples"; again() })]); stage.appendChild(warn) }
          }
        }
      } catch (x2) { err(x2 && x2.message || "This chart could not be drawn.") }
      note(); if (again2 !== 1 && !d3 && (Math.abs(stage.clientWidth - lw) > 2 || Math.abs(stage.clientHeight - lh) > 2)) draw(1); /* the title or the line below took another row */
    }
    var warn, lw = 0, lh = 0, full = null;
    function stage3(scene) { var tip = el("div", { class: "vc-tip" }); inst.scene = scene; Z.stage(stage, scene, tip, inst); if (g.type === "math3d") return;
      var cv = stage.querySelector("canvas"), at = null; cv.addEventListener("pointerdown", function (e) { at = [e.clientX, e.clientY] }); cv.addEventListener("click", function (e) {
        if (!at || Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 4) return; var r = cv.getBoundingClientRect(), t = inst.at(e.clientX - r.left, e.clientY - r.top), i = g.type === "scat3d" ? -1 : V.tipHit(t, d); if (i < 0 || !d.groups[i] || !d.groups[i].length) return;
        if (d.groups[i].length === 1 && !d.grouped) V.openRow(d.groups[i][0].r, again); else V.listRows((P.cat ? P.cat.h + ": " : "") + d.cats[i], M, d.groups[i], again);
      }) }
    function head() {
      var h = c.querySelector(".vc-h"); if (!h) return; if (noData || g.type === "math3d") return h.textContent = noData && g.type !== "math3d" ? "Example chart" : "z = " + VZ.fn; if (g.title && !d3) return h.textContent = S.workbook.active;
      if (!d || !d.series.length) return; var a = AGG.filter(function (x) { return x[0] === (P.nums.length ? g.agg : "count") })[0], n = d.series.map(function (s) { return s.split ? s.f.h : s.name }).filter(function (x, i, q) { return q.indexOf(x) === i });
      h.textContent = (d.grouped ? a[0] === "count" ? "Number of records" : a[1] + " " + n.join(", ") : n.join(", ")) + (P.cat && !/^(histogram|box|scatter|bubble|gauge)$/.test(g.type) ? " by " + P.cat.h : "") + (d.series[0].split ? " and " + P.split.h : "");
    }
    function note() { head(); if (d && d.note) msg.push(d.note); foot.textContent = (g.type === "math3d" ? "" : noData ? "Example numbers. Type a heading row and some numbers in the sheet to see your own. " : (d && d.grouped && g.type !== "gauge" ? M.rows.length + " records in " + d.cats.length + (d.cats.length === 1 ? " group. " : " groups. ") : M.rows.length + " records. ")) + msg.join(" ") + (d3 ? " Drag to turn, scroll to zoom, double-click to reset." : "") }
    /* options */
    var sec = function (t, kids) { return el("section", {}, [el("h4", { text: t })].concat(kids)) }, row = function (t, node) { return el("label", { class: "vc-row" }, [el("span", { text: t }), node]) };
    var tick = function (k, t, dflt) { var i = el("input", { type: "checkbox" }); i.checked = g[k] === undefined ? !!dflt : !!g[k]; i.onchange = function () { g[k] = i.checked; again() }; return el("label", { class: "vc-tick" }, [i, t]) };
    var gal = function (list) { var b = el("div", { class: "vc-types", role: "radiogroup", "aria-label": "Chart type" }); b.innerHTML = list.map(function (t) { return '<button type="button" role="radio" data-t="' + t[0] + '" aria-checked="' + (g.type === t[0]) + '" title="' + t[1] + '">' + sv(t[2]) + "<span>" + t[1] + "</span></button>" }).join(""); b.onclick = function (e) { var t = e.target.closest("[data-t]"); if (t) { var was3 = d3; g.type = t.dataset.t; if (is3(g.type) !== was3) Z.home(); again(); var n = c.querySelector('[data-t="' + g.type + '"]'); if (n) n.focus({ preventScroll: true }) } }; return b };
    side.appendChild(el("div", { class: "cal-seg vc-dim", role: "group", "aria-label": "Chart kind" }, [["2D", false], ["3D", true]].map(function (x) { return el("button", { type: "button", "aria-pressed": String(d3 === x[1]), text: x[0] + " charts", on: { click: function () { if (d3 === x[1]) return; g["last" + (d3 ? 3 : 2)] = g.type; g.type = g["last" + (x[1] ? 3 : 2)] || (x[1] ? "bar3d" : "column"); if (x[1] && g.agg && !g.split) { var oc = M.fields.filter(function (f) { return f.type === "choice" && f !== P.cat })[0]; if (oc) g.split = oc.h } Z.home(); again() } } }) })));
    side.appendChild(gal(d3 ? T3 : T));
    if (g.type === "math3d") {
      var fi = el("input", { class: "v-in", id: "vzFn", spellcheck: "false", "aria-label": "Formula in x and y" }); fi.value = VZ.fn; var go = function () { g.fn = fi.value; again() }; fi.onkeydown = function (e) { if (e.key === "Enter") go() };
      side.appendChild(sec("Height z =", [fi, el("div", { class: "vc-ex" }, ["sin(x)*cos(y)", "x^2 - y^2", "sin(sqrt(x^2+y^2))", "exp(-(x^2+y^2))*3", "sin(x*y)/2"].map(function (f) { return V.btn(f, "", function () { g.fn = f; again() }) })), row("x and y from", V.select("Range", [["1", "−1 to 1"], ["2", "−2 to 2"], ["3", "−3 to 3"], ["6", "−6 to 6"], ["10", "−10 to 10"]], String(VZ.span), function (v) { g.span = +v; g.fn = fi.value; again() })), V.btn("Draw", "primary", go)]));
    } else if (!noData) {
      var raw = /^(histogram|box|scatter|bubble|candlestick|scat3d)$/.test(g.type), box = [];
      if (!/^(histogram|box|gauge)$/.test(g.type)) box.push(row(raw ? "Name points by" : "Groups", V.select("Groups", P.cats.map(function (f) { return [f.h, f.h] }).concat([["", "Row number"]]), P.cat ? P.cat.h : "", function (v) { g.cat = v; if (!raw && !g.agg && P.by(v) && P.by(v).type === "choice") g.agg = "sum"; again() })));
      if (!raw) { box.push(row("Show", V.select("Show", (P.nums.length ? [["", "Each row"]] : []).concat(P.nums.length ? AGG : [AGG[2]]), P.nums.length ? g.agg || "" : "count", set("agg")))); if ((g.agg || !P.nums.length) && P.cat && P.cat.type === "date") box.push(row("Time step", V.select("Time step", [["", "Automatic"], ["day", "Day"], ["week", "Week"], ["month", "Month"], ["quarter", "Quarter"], ["year", "Year"]], g.per || "", set("per")))) }
      if (!raw && (g.agg || !P.nums.length) && !ONE.test(g.type)) box.push(row("Split by", V.select("Split by", [["", "Nothing"]].concat(M.fields.filter(function (f) { return f.type === "choice" && f !== P.cat }).map(function (f) { return [f.h, f.h] })), P.split ? P.split.h : "", set("split"))));
      if (!raw && g.type !== "gauge") box.push(row("Order", V.select("Order", [["", "Sheet order"], ["high", "Largest first"], ["low", "Smallest first"], ["name", "A to Z"]], g.sort || "", set("sort"))), row("Limit", V.select("Limit", [["", "All"], ["5", "First 5"], ["10", "First 10"], ["20", "First 20"]], String(g.top || ""), set("top"))));
      side.appendChild(sec("Data", box));
      if (P.nums.length && g.agg !== "count") {
        var multi = !(P.split && g.agg && !raw && !ONE.test(g.type));
        side.appendChild(sec(g.type === "scat3d" ? "Length, depth, height" : g.type === "bubble" ? "X, Y and size" : g.type === "scatter" ? "X, then Y" : g.type === "candlestick" ? "Open, high, low, close" : "Numbers", P.nums.map(function (f) { var i = el("input", { type: ONE.test(g.type) || !multi ? "radio" : "checkbox", name: "vcCol" }); i.checked = (ONE.test(g.type) || !multi ? P.cols[0] === f : P.cols.indexOf(f) >= 0); i.onchange = function () { var on = i.type === "radio" ? [f.h] : P.cols.map(function (x) { return x.h }).filter(function (h) { return h !== f.h }).concat(i.checked ? [f.h] : []); if (!on.length) { i.checked = true; return } if (!/^(scatter|bubble|scat3d)$/.test(g.type)) on.sort(function (a, b) { return P.by(a).i - P.by(b).i }); g.cols = on; again() }; return el("label", { class: "vc-tick" }, [i, f.h]) })));
      }
    }
    var look = []; if (!d3) { var ti = el("input", { class: "v-in", placeholder: "Title (optional)", "aria-label": "Chart title" }); ti.value = g.title || ""; ti.onchange = function () { g.title = ti.value.trim(); again() }; look.push(ti) }
    if (!/^(surf3d|math3d|scat3d|heatmap|candlestick|waterfall)$/.test(g.type)) look.push(row("Colours", V.select("Colours", Z.palNames, g.pal || "office", set("pal"))));
    if (/^(column|bar|area)$/.test(g.type) && P.cols.length + (P.split ? 1 : 0) > 1) look.push(tick("stacked", "Stack the parts")); if (g.type === "stacked" || g.stacked && /^(column|bar)$/.test(g.type)) look.push(tick("pct", "Show as 100%"));
    if (/^(column|bar|line|area|stacked|combo|pie|doughnut|bar3d)$/.test(g.type)) look.push(tick("lab", "Values on the chart")); if (/^(line|area)$/.test(g.type)) look.push(tick("smooth", "Smooth lines")); if (g.type === "combo") look.push(tick("sec", "Last column on a right axis"));
    if (/^(column|line|area|scatter)$/.test(g.type)) look.push(row("Trend line", V.select("Trend line", [["", "None"], ["linear", "Straight"], ["poly2", "Curved"], ["exp", "Exponential"], ["avg", "Moving average"]], g.trend || "", set("trend"))));
    if (/^(column|bar|line|area|bar3d|surf3d|line3d|area3d)$/.test(g.type)) look.push(tick("log", "Log scale")); if (/^(column|bar|line|area|scatter|combo|stacked)$/.test(g.type)) look.push(tick("grid", "Grid lines", true)); if (!d3 && !/^(histogram|box|waterfall|funnel|treemap|pareto|gauge|multiples|heatmap|slope|lollipop|sunburst|candlestick)$/.test(g.type)) look.push(tick("legend", "Colour key", true));
    if (/^(column|line|area|scatter|combo|stacked)$/.test(g.type)) [["xT", "Name of the bottom axis"], ["yT", "Name of the side axis"]].forEach(function (a) { var i = el("input", { class: "v-in", placeholder: a[1], "aria-label": a[1] }); i.value = g[a[0]] || ""; i.onchange = function () { g[a[0]] = i.value.trim(); again() }; look.push(i) });
    if (TG.test(g.type) || g.type === "gauge") { var tk = g.type === "gauge" ? "goal" : "tgt", ty = el("input", { class: "v-in", type: "number", step: "any", placeholder: g.type === "gauge" ? "Goal" : "Target line at", "aria-label": g.type === "gauge" ? "Goal" : "Target line at" }); ty.value = g[tk] || ""; ty.onchange = function () { g[tk] = ty.value; again() }; look.push(ty); if (g.tgt && g.type !== "gauge") { var tn = el("input", { class: "v-in", placeholder: "Name of the target", "aria-label": "Name of the target" }); tn.value = g.tgtT || ""; tn.onchange = function () { g.tgtT = tn.value.trim(); again() }; look.push(tn) } }
    if (/^(surf3d|math3d)$/.test(g.type)) look.push(tick("wire", "Lines only")); if (g.type === "surf3d") look.push(tick("smoothSurf", "Smooth surface", true)); if (/^(bar3d|surf3d|line3d|area3d|scat3d)$/.test(g.type)) look.push(tick("clip", "Flatten extreme values"));
    side.appendChild(sec("Look", look));
    var saved = g.saved || []; side.appendChild(sec("My charts", [el("div", { class: "vc-saved" }, saved.map(function (x, i) { return el("span", {}, [V.btn(x.name, "", function () { var s0 = g.saved; Object.keys(g).forEach(function (k) { delete g[k] }); Object.assign(g, JSON.parse(JSON.stringify(x.g)), { saved: s0 }); again() }), V.btn("×", "ic", function () { g.saved.splice(i, 1); again() }, "Remove " + x.name)]) })), V.btn("Save this chart", "", function () {
      var i = el("input", { class: "v-in", "aria-label": "Name" }); i.value = g.title || (T.concat(T3).filter(function (t) { return t[0] === g.type })[0] || [])[1] + (P.cat ? " by " + P.cat.h : ""); var ok = function () { if (!i.value.trim()) return false; var copy = JSON.parse(JSON.stringify(g)); delete copy.saved; g.saved = (g.saved || []).concat({ name: i.value.trim(), g: copy }).slice(-20); again() }, dg = V.dialog("Save this chart", i, [{ text: "Cancel", fn: function () { } }, { text: "Save", cls: "primary", fn: ok }]); i.onkeydown = function (e) { if (e.key === "Enter" && ok() !== false) dg.close() };
    })]));
    /* actions */
    var name = "sheet-omega-" + g.type, png = function (fn) {
      if (inst.canvas) return inst.canvas.toBlob(fn); var svg = stage.querySelector("svg"); if (!svg) return; var W = +svg.getAttribute("width"), H = +svg.getAttribute("height"), u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" })), im = new Image();
      im.onload = function () { var cv = document.createElement("canvas"); cv.width = W * 2.5; cv.height = H * 2.5; var x = cv.getContext("2d"); x.scale(2.5, 2.5); x.drawImage(im, 0, 0, W, H); URL.revokeObjectURL(u); cv.toBlob(fn) }; im.onerror = function () { URL.revokeObjectURL(u); V.toast("The picture could not be made.", "error") }; im.src = u;
    };
    var bar = el("div", { class: "v-bar" }, [el("div", { class: "v-ttl" }, [el("b", { class: "vc-h", text: S.workbook.active })])]);
    if (d3) {
      bar.appendChild(el("span", { class: "vc-ang", id: "vzAngles" })); var look3 = function (a, b) { return function () { VZ.rx = a; VZ.ry = b; VZ.auto = false; g.auto = false; inst.draw() } };
      bar.appendChild(el("div", { class: "cal-seg", role: "group", "aria-label": "View from" }, [["Corner", null], ["Front", look3(.08, 0)], ["Side", look3(.08, -1.57)], ["Top", look3(1.4, 0)]].map(function (x) { return el("button", { type: "button", text: x[0], on: { click: x[1] || function () { Z.home(); inst.draw() } } }) })));
      bar.appendChild(V.btn("−", "ic", function () { VZ.zoom = Math.max(.4, VZ.zoom / 1.2); inst.draw() }, "Zoom out")); bar.appendChild(V.btn("+", "ic", function () { VZ.zoom = Math.min(3, VZ.zoom * 1.2); inst.draw() }, "Zoom in"));
      var sp = V.btn(VZ.auto ? "Stop" : "Spin", "", function () { VZ.auto = g.auto = !VZ.auto; sp.textContent = VZ.auto ? "Stop" : "Spin" }, "Turn the chart by itself"); bar.appendChild(sp);
    }
    if (!d3 && !noData) bar.appendChild(V.btn("Numbers", "", function () { table() }, "Show the numbers behind this chart"));
    bar.appendChild(V.btn("Export", "", function (b) { V.menu(b, [{ text: "Picture (PNG)", fn: function () { png(function (x) { if (x) Z.download(x, name + ".png") }) } }, d3 ? null : { text: "Vector picture (SVG)", fn: function () { var s = stage.querySelector("svg"); if (s) Z.download(new Blob([new XMLSerializer().serializeToString(s)], { type: "image/svg+xml" }), name + ".svg") } }, { text: "Copy picture", fn: function () { png(function (x) { try { navigator.clipboard.write([new ClipboardItem({ "image/png": x })]).then(function () { V.toast("Picture copied.") }, function () { V.toast("Copying pictures is blocked here. Use PNG.", "error") }) } catch (e) { V.toast("Copying pictures is blocked here. Use PNG.", "error") } }) } }].filter(Boolean)) }));
    if (S.viewContainers.graphing.requestFullscreen || S.viewContainers.graphing.webkitRequestFullscreen) bar.appendChild(V.btn("Full screen", "", function () { root.classList.toggle("big"); setTimeout(function () { draw() }, 30) }, "Use the whole window (Esc to leave)"));
    if (g.type !== "math3d" && !noData) bar.appendChild(V.btn("Put on sheet", "primary", put, d3 ? "Add a flat version of this chart to the workbook" : "Add this chart to the workbook. It follows the data."));
    function table() {
      var t = '<table class="vc-tab"><thead><tr><th>' + esc(P.cat ? P.cat.h : "Row") + "</th>" + d.series.map(function (s) { return "<th>" + esc(s.name) + "</th>" }).join("") + "</tr></thead><tbody>" + d.cats.map(function (x, i) { return "<tr><th>" + esc(x) + "</th>" + d.series.map(function (s) { return "<td>" + (s.vals[i] === null || s.vals[i] === undefined ? "" : esc(s.vals[i].toLocaleString(undefined, { maximumFractionDigits: 2 }))) + "</td>" }).join("") + "</tr>" }).join("") + "</tbody></table>", b = el("div", {}); b.innerHTML = t;
      V.dialog("Numbers behind this chart", b, [{ text: "Export CSV", fn: function () { var q = function (x) { return '"' + String(x == null ? "" : x).replace(/"/g, '""') + '"' }; V.download("\uFEFF" + [[P.cat ? P.cat.h : "Row"].concat(d.series.map(function (s) { return s.name }))].concat(d.cats.map(function (x, i) { return [x].concat(d.series.map(function (s) { return s.vals[i] })) })).map(function (r) { return r.map(q).join(",") }).join("\r\n"), name + ".csv", "text/csv"); return false } }, { text: "Close", cls: "primary", fn: function () { } }], true);
    }
    /* for the AI cursor and the MCP tools: every mark with the point to click, and what the chart shows */
    V.chartNow = {
      stage: stage,
      marks: function () {
        var r = stage.getBoundingClientRect(), out = []; if (g.type === "math3d") return out; if (r.top < 0 || r.bottom > innerHeight) { stage.scrollIntoView({ block: "nearest" }); r = stage.getBoundingClientRect() }
        if (d3) { var cv = stage.querySelector("canvas"), sp = cv && inst.spots ? inst.spots() : {}, q = cv ? cv.getBoundingClientRect() : r; Object.keys(sp).forEach(function (t) { out.push({ t: t, x: q.left + sp[t][0], y: q.top + sp[t][1] }) }); return out }
        [].forEach.call(stage.querySelectorAll("svg [data-tip]"), function (n) {
          var b = n.getBoundingClientRect(), on = function (x, y) { return document.elementFromPoint(x, y) === n }, x = b.left + b.width / 2, y = b.top + b.height / 2, i, j, ok = on(x, y);
          for (i = 1; i < 8 && !ok; i++) for (j = 1; j < 8 && !ok; j++) if (on(b.left + b.width * i / 8, b.top + b.height * j / 8)) { ok = true; x = b.left + b.width * i / 8; y = b.top + b.height * j / 8 }
          out.push({ t: n.getAttribute("data-tip"), x: x, y: y, hidden: !ok });
        }); return out;
      },
      find: function (w) {
        var l = V.chartNow.marks(), low = String(w).trim().toLowerCase(), full = l.filter(function (m) { return m.t.toLowerCase() === low }); if (full.length) return full[0];
        var k = d ? d.cats.map(function (c) { return c.toLowerCase() }).indexOf(low) : -1, hit = k >= 0 ? l.filter(function (m) { return V.tipHit(m.t, d) === k }) : []; if (!hit.length) hit = l.filter(function (m) { return m.t.toLowerCase().indexOf(low) >= 0 }); return hit.filter(function (m) { return !m.hidden })[0] || hit[0] || null;
      },
      info: function () { var h = c.querySelector(".vc-h"), er = stage.querySelector(".vc-err"); return { type: g.type, title: h ? h.textContent : "", note: foot.textContent.trim(), problem: er ? er.textContent : undefined, columns: M.fields.map(function (f) { return f.h }), number_columns: P.nums.map(function (f) { return f.h }), using: { group_by: P.cat ? P.cat.h : "", numbers: P.cols.map(function (f) { return f.h }), show: P.nums.length ? g.agg || "each_row" : "count", split_by: P.split ? P.split.h : "" }, data: d && g.type !== "math3d" ? [[P.cat ? P.cat.h : "Row"].concat(d.series.map(function (s) { return s.name }))].concat(d.cats.slice(0, 200).map(function (x, i) { return [x].concat(d.series.map(function (s) { return s.vals[i] })) })) : undefined } },
      put: put, view: function (o) { if (!d3) return false; if (o.tilt !== undefined) VZ.rx = o.tilt * Math.PI / 180; if (o.turn !== undefined) VZ.ry = o.turn * Math.PI / 180; if (o.zoom !== undefined) VZ.zoom = Math.max(.4, Math.min(3, o.zoom / 100)); inst.draw(); return true }
    };
    /* a sheet with live formulas and the chart next to them */
    function put() {
      var src = S.workbook.active, q = "'" + src.replace(/'/g, "''") + "'!", first = M.rows[0].r + 1, last = M.rows[M.rows.length - 1].r + 1, rg = function (f) { var L = E.colName(f.col); return q + "$" + L + "$" + first + ":$" + L + "$" + last }, live = true, FN = { sum: "SUMIFS", avg: "AVERAGEIFS", min: "MINIFS", max: "MAXIFS" }, odd = function (t) { return /^[<>=(]|[*?~"]/.test(t) || t === "" };
      var chk = [], ft = FLAT[g.type] || g.type; var agg = d.grouped, dt = agg && P.cat && P.cat.type === "date", mx = [[P.cat ? P.cat.h : "Row"].concat(d.series.map(function (s) { return s.name }))];
      d.cats.forEach(function (x, i) {
        var line = [x], rr = d.groups[i][0], ref = "$A" + (i + 2);
        d.series.forEach(function (s, k) {
          var v = s.vals[i], raw = v === null || v === undefined ? "" : String(v);
          if (!agg) line.push(rr && v !== null ? "=" + q + E.colName(s.f.col) + (rr.r + 1) : raw);
          else if (dt && d.span && d.span[i] && !(s.split && odd(s.split))) { var DT = function (n) { var q3 = V.iso(n).split("-"); return "DATE(" + +q3[0] + "," + +q3[1] + "," + +q3[2] + ")" }, cd = rg(P.cat) + ',">="&' + DT(d.span[i][0]) + "," + rg(P.cat) + ',"<"&' + DT(d.span[i][1]) + (s.split ? "," + rg(P.split) + "," + E.colName(k + 1) + "$1" : ""); chk.push([k + 1, i + 1, raw]); line.push(!s.f || g.agg === "count" ? "=COUNTIFS(" + cd + ")" : "=" + (g.agg === "sum" ? "" : "IFERROR(") + FN[g.agg] + "(" + rg(s.f) + "," + cd + ")" + (g.agg === "sum" ? "" : ',"")')) }
          else if (dt || !P.cat || odd(x) || s.split && odd(s.split)) { live = false; line.push(raw) }
          else { var crit = rg(P.cat) + "," + ref + (s.split ? "," + rg(P.split) + "," + E.colName(k + 1) + "$1" : ""); line.push(!s.f || g.agg === "count" ? "=COUNTIFS(" + crit + ")" : "=" + FN[g.agg] + "(" + rg(s.f) + "," + crit + ")") }
        }); mx.push(line);
      });
      if (g.type === "gauge") { var gs = V.gaugeSet(P.nums.length ? P.cols[0] : null, P.nums.length ? g.agg || "sum" : "count", M.rows, +g.goal), gf = P.cols[0], G2 = { sum: "SUM", avg: "AVERAGE", min: "MIN", max: "MAX" }; live = true; mx = [["Value"].concat(gs.series.map(function (s) { return s.name })), ["All records", P.nums.length && g.agg !== "count" ? "=" + G2[g.agg || "sum"] + "(" + rg(gf) + ")" : "=ROWS(" + rg(M.fields[0]) + ")"].concat(gs.series[1] ? [String(g.goal)] : [])] }
      var nm = S.loadMatrixAsSheet((src + " chart").slice(0, 28), mx, true).name; S.switchSheet(nm); S.switchView("grid"); var off = chk.filter(function (a) { var v = S.getValue(nm, E.cellId(a[0], a[1])); return Math.abs((+v || 0) - (+a[2] || 0)) > 1e-6 * Math.max(1, Math.abs(+a[2])) }); if (off.length) { live = false; chk.forEach(function (a) { S.getCell(E.cellId(a[0], a[1])).raw = a[2] }); S.renderAll() } var o = {}; if (g.tgt && TG.test(g.type)) { o.tgt = g.tgt; if (g.tgtT) o.tgtT = g.tgtT } ["pal", "lab", "smooth", "log", "pct", "xT", "yT"].forEach(function (k) { if (g[k] && g[k] !== "office") o[k] = g[k] }); if (g.grid === false) o.grid = false;
      if (g.trend && /^(column|line|area|scatter)$/.test(g.type)) { o.ser = {}; d.series.forEach(function (_, k) { o.ser[k] = { tr: g.trend } }) } if (g.type === "combo" && g.sec) { o.ser = {}; o.ser[d.series.length - 1] = { t: "line", ax: 2 } }
      var td = S._tdMap && S._tdMap[E.cellId(d.series.length + 2, 1)], r = Z.create({ type: ft, range: "A1:" + E.colName(mx[0].length - 1) + mx.length, title: g.title || (d.series.length === 1 ? d.series[0].name : "") + (P.cat && d.series.length === 1 ? " by " + P.cat.h : ""), stacked: g.stacked || g.type === "stacked", legend: g.legend !== false, w: 560, h: 340, opt: o, x: td ? td.offsetLeft : undefined, y: td ? td.offsetTop : undefined });
      V.toast(r && r.error ? r.error : "Added on the new sheet " + nm + (live ? ". It changes when " + src + " changes." : ". Its numbers are a copy."), r && r.error ? "error" : "info");
    }
    var root = el("div", { class: "vc" + (c.querySelector(".vc.big") ? " big" : "") }, [el("div", { class: "vc-main" }, [bar, stage, foot]), side]);
    c.textContent = ""; c.style.padding = "0"; c.appendChild(root); side.scrollTop = oldTop; draw();
    if (window.ResizeObserver && !d3) { ro = new ResizeObserver(function () { if (!stage.isConnected) return ro.disconnect(); if (Math.abs(stage.clientWidth - lw) < 3 && Math.abs(stage.clientHeight - lh) < 3) return; requestAnimationFrame(function () { if (stage.isConnected) draw() }) }); ro.observe(stage) }
    S.viewKey = function (e) { if (S.currentView === "graphing" && e.key === "Escape" && root.classList.contains("big")) { root.classList.remove("big"); setTimeout(function () { draw() }, 30); return true } if (S.currentView === "database" && S.viewKeyTable) return S.viewKeyTable(e) };
  };
  new MutationObserver(function () { if (S.currentView === "graphing") S.amVizLab(S.viewContainers.graphing) }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})(window.__AmiyoCtx);
