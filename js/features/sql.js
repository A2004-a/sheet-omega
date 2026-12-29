/* SQL over sheets. SELECT [DISTINCT] … FROM … [INNER|LEFT] JOIN … ON … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT … OFFSET.
   Expressions compile to closures once and then run per row. Used by Query Studio, the pipeline and the QUERY() function. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var KW = /^(select|distinct|from|where|group|by|having|order|asc|desc|limit|offset|join|inner|left|outer|on|as|and|or|not|in|between|like|is|null|case|when|then|else|end|true|false)$/i;
  function lex(s) {
    var out = [], re = /\s+|--[^\n]*|(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|'((?:[^']|'')*)'|"((?:[^"]|"")*)"|\[([^\]]+)\]|`([^`]+)`|([\p{L}_][\p{L}\p{N}_]*)|(<>|!=|<=|>=|\|\||[-+*\/%(),.=<>;])/uy, m;
    while (re.lastIndex < s.length) {
      var at = re.lastIndex; m = re.exec(s);
      if (!m) throw new Error("Unexpected character “" + s[at] + "” at position " + (at + 1));
      if (m[1] !== undefined) out.push({ t: "num", v: +m[1], at: at });
      else if (m[2] !== undefined) out.push({ t: "str", v: m[2].replace(/''/g, "'"), at: at });
      else if (m[3] !== undefined || m[4] || m[5]) out.push({ t: "id", v: m[3] !== undefined ? m[3].replace(/""/g, '"') : m[4] || m[5], q: 1, at: at });
      else if (m[6]) out.push(KW.test(m[6]) ? { t: "kw", v: m[6].toLowerCase(), raw: m[6], at: at } : { t: "id", v: m[6], at: at });
      else if (m[7] && m[7] !== ";") out.push({ t: "op", v: m[7], at: at });
    }
    return out;
  }
  var nul = function (v) { return v === null || v === undefined || v === "" };
  var numy = function (v) { return typeof v === "number" ? v : typeof v === "boolean" ? +v : typeof v === "string" && v.trim() !== "" ? +v : NaN };
  function cmp(a, b) {
    var x = numy(a), y = numy(b);
    if (x === x && y === y) return x < y ? -1 : x > y ? 1 : 0;
    a = String(a).toLowerCase(); b = String(b).toLowerCase(); return a < b ? -1 : a > b ? 1 : 0;
  }
  function need(v, what) { var n = numy(v); if (n !== n) throw new Error(/^#[A-Z]/.test(v) ? "A cell holds the error " + v + ". Fix it or leave it out with WHERE." : what + " needs a number, got “" + v + "”"); return n }
  var FN = {
    upper: function (a) { return nul(a) ? null : String(a).toUpperCase() }, lower: function (a) { return nul(a) ? null : String(a).toLowerCase() }, trim: function (a) { return nul(a) ? null : String(a).trim() },
    length: function (a) { return nul(a) ? 0 : String(a).length }, abs: function (a) { return nul(a) ? null : Math.abs(need(a, "ABS")) }, sqrt: function (a) { return nul(a) ? null : Math.sqrt(need(a, "SQRT")) },
    round: function (a, d) { if (nul(a)) return null; var p = Math.pow(10, d || 0); return Math.round((need(a, "ROUND") + Number.EPSILON) * p) / p }, floor: function (a) { return nul(a) ? null : Math.floor(need(a, "FLOOR")) }, ceil: function (a) { return nul(a) ? null : Math.ceil(need(a, "CEIL")) },
    substr: function (a, i, n) { return nul(a) ? null : String(a).substr(Math.max(0, (i || 1) - 1), n === undefined ? undefined : n) }, replace: function (a, b, c) { return nul(a) ? null : String(a).split(b).join(c) },
    concat: function () { return [].map.call(arguments, function (x) { return nul(x) ? "" : x }).join("") }, coalesce: function () { for (var i = 0; i < arguments.length; i++) if (!nul(arguments[i])) return arguments[i]; return null },
    ifnull: function (a, b) { return nul(a) ? b : a }, nullif: function (a, b) { return cmp(a, b) === 0 ? null : a },
    year: function (a) { var d = date(a); return d && +d.slice(0, 4) }, month: function (a) { var d = date(a); return d && +d.slice(5, 7) }, day: function (a) { var d = date(a); return d && +d.slice(8, 10) }
  };
  FN.len = FN.length; FN.substring = FN.substr; FN.ceiling = FN.ceil; FN.iif = FN["if"] = function (c, a, b) { return c ? a : b };
  function date(v) {
    if (nul(v)) return null;
    if (v instanceof Date) return v.toISOString();
    if (typeof v === "number") return new Date(Math.round((v - 25569) * 864e5)).toISOString();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v); return m ? m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0") : null;
  }
  var AGG = {
    count: function (v) { return v.length }, sum: function (v) { return v.length ? v.reduce(function (a, b) { return a + need(b, "SUM") }, 0) : null }, avg: function (v) { return v.length ? AGG.sum(v) / v.length : null },
    min: function (v) { return v.length ? v.reduce(function (a, b) { return cmp(b, a) < 0 ? b : a }) : null }, max: function (v) { return v.length ? v.reduce(function (a, b) { return cmp(b, a) > 0 ? b : a }) : null },
    median: function (v) { if (!v.length) return null; var s = v.map(numy).sort(function (a, b) { return a - b }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 },
    stdev: function (v) { if (v.length < 2) return null; var m = AGG.avg(v), t = 0; v.forEach(function (x) { t += (x - m) * (x - m) }); return Math.sqrt(t / (v.length - 1)) },
    group_concat: function (v) { return v.join(", ") }
  };
  AGG.average = AGG.avg; AGG.mean = AGG.avg;

  /* getTable(name) -> { cols: [names], rows: [[…]] } or null */
  function run(sql, getTable, implicit) {
    var tk = lex(sql), p = 0, tabs = [], inAgg = false, aggs = [];
    var peek = function (v) { var t = tk[p]; return !!t && (t.t === "kw" || t.t === "op") && t.v === v };
    var take = function (v) { if (peek(v)) { p++; return true } return false };
    var fail = function (w) { var t = tk[p]; throw new Error("Expected " + w + (t ? " but found “" + (t.raw || t.v) + "” at position " + (t.at + 1) : " at the end of the query")) };
    var want = function (v) { if (!take(v)) fail(v.toUpperCase()) };
    function ident(w) { var t = tk[p]; if (!t || t.t !== "id") fail(w); p++; return t.v }

    function col(name, tab) {
      var n = name.toLowerCase(), hit = [];
      tabs.forEach(function (t, ti) { if (tab && t.alias.toLowerCase() !== tab.toLowerCase() && t.name.toLowerCase() !== tab.toLowerCase()) return; t.cols.forEach(function (c, ci) { if (String(c).trim().toLowerCase() === n) hit.push([ti, ci]) }) });
      if (!hit.length && /^[a-z]{1,2}$/i.test(name)) tabs.forEach(function (t, ti) { var ci = S.Engine.colIndex(name.toUpperCase()) - (t.c0 || 0); if (ci >= 0 && ci < t.cols.length && (!tab || t.alias.toLowerCase() === tab.toLowerCase())) hit.push([ti, ci]) });
      if (!hit.length) throw new Error("No column named “" + (tab ? tab + "." : "") + name + "”. Columns: " + tabs.map(function (t) { return t.cols.join(", ") }).join(", "));
      if (hit.length > 1 && !tab && hit[0][0] !== hit[1][0]) throw new Error("“" + name + "” is in more than one table. Write it as " + tabs[hit[0][0]].alias + "." + name);
      var a = hit[0][0], b = hit[0][1], f = function (r) { return r.t[a] ? r.t[a][b] : null };
      f.label = tabs[a].cols[b]; f.pos = hit[0]; return f;
    }
    function lab(f, l) { f.label = l; return f }
    function prim() {
      var t = tk[p]; if (!t) fail("a value");
      if (t.t === "num" || t.t === "str") { p++; var c = t.v; return lab(function () { return c }, String(c)) }
      if (take("null")) return lab(function () { return null }, "null");
      if (take("true")) return lab(function () { return true }, "true");
      if (take("false")) return lab(function () { return false }, "false");
      if (take("-")) { var u = prim(); return lab(function (r) { var v = u(r); return nul(v) ? null : -need(v, "Minus") }, "-" + u.label) }
      if (take("+")) return prim();
      if (take("(")) { var e = or(); want(")"); return e }
      if (take("case")) {
        var base = peek("when") ? null : or(), arms = [], els = null;
        while (take("when")) { var w = or(); want("then"); arms.push([w, or()]) }
        if (take("else")) els = or();
        want("end");
        return lab(function (r) { var b = base && base(r); for (var i = 0; i < arms.length; i++) { var c = arms[i][0](r); if (base ? cmp(b, c) === 0 : c) return arms[i][1](r) } return els ? els(r) : null }, "case");
      }
      if (t.t === "kw" && /^(left)$/.test(t.v) && tk[p + 1] && tk[p + 1].v === "(") { p++; return call("left") }
      if (t.t === "id") {
        p++;
        if (!t.q && peek("(")) return call(t.v);
        if (take(".")) { if (peek("*")) fail("a column name"); return col(ident("a column name"), t.v) }
        return col(t.v);
      }
      fail("a value");
    }
    function call(name) {
      var n = name.toLowerCase(), args = []; want("(");
      if (AGG[n]) {
        if (inAgg) throw new Error("Aggregates cannot be nested");
        var dis = take("distinct"), star = !dis && take("*"), arg = null;
        if (!star) { inAgg = true; arg = or(); inAgg = false }
        want(")");
        if (star && n !== "count") throw new Error(name.toUpperCase() + "(*) is not supported; name a column");
        var ix = aggs.push(function (rows) {
          if (star) return rows.length;
          var v = []; for (var i = 0; i < rows.length; i++) { var x = arg(rows[i]); if (!nul(x)) v.push(x) }
          if (dis) { var s = new Set; v = v.filter(function (x) { var k = String(x).toLowerCase(); return !s.has(k) && s.add(k) }) }
          return AGG[n](v);
        }) - 1;
        var f = lab(function (r) { return r.g[ix] }, n + "(" + (dis ? "distinct " : "") + (star ? "*" : arg.label) + ")"); return f;
      }
      if (!peek(")")) do args.push(or()); while (take(","));
      want(")");
      var fn = n === "left" ? function (a, k) { return nul(a) ? null : String(a).slice(0, k) } : n === "right" ? function (a, k) { return nul(a) ? null : k ? String(a).slice(-k) : "" } : FN[n];
      if (!fn) throw new Error("Unknown function " + name.toUpperCase() + "()");
      return lab(function (r) { return fn.apply(null, args.map(function (a) { return a(r) })) }, n + "(" + args.map(function (a) { return a.label }).join(", ") + ")");
    }
    function bin(next, ops) {
      return function () {
        var a = next();
        for (;;) {
          var o = tk[p]; if (!o || o.t !== "op" || !ops[o.v]) return a; p++;
          a = (function (x, y, f, v) { return lab(function (r) { return f(x(r), y(r)) }, x.label + " " + v + " " + y.label) })(a, next(), ops[o.v], o.v);
        }
      };
    }
    var ar = function (w, f) { return function (a, b) { return nul(a) || nul(b) ? null : f(need(a, w), need(b, w)) } };
    var mul = bin(prim, { "*": ar("Multiply", function (a, b) { return a * b }), "/": ar("Divide", function (a, b) { return b === 0 ? null : a / b }), "%": ar("Modulo", function (a, b) { return b === 0 ? null : a % b }) });
    var add = bin(mul, { "+": ar("Plus", function (a, b) { return a + b }), "-": ar("Minus", function (a, b) { return a - b }), "||": function (a, b) { return FN.concat(a, b) } });
    function comp() {
      var a = add(), o = tk[p]; if (!o) return a;
      if (o.t === "op" && /^(=|!=|<>|<|>|<=|>=)$/.test(o.v)) {
        p++; var b = add(), v = o.v;
        /* an empty cell equals '' and nothing else */
        return function (r) { var x = a(r), y = b(r); if (nul(x) || nul(y)) { var e = nul(x) && nul(y); return v === "=" ? e : v === "!=" || v === "<>" ? !e : false } var c = cmp(x, y); return v === "=" ? c === 0 : v === "!=" || v === "<>" ? c !== 0 : v === "<" ? c < 0 : v === ">" ? c > 0 : v === "<=" ? c <= 0 : c >= 0 };
      }
      if (take("is")) { var n0 = take("not"); want("null"); return function (r) { return nul(a(r)) !== n0 } }
      var neg = false; if (peek("not") && tk[p + 1] && /^(in|like|between)$/.test(tk[p + 1].v)) { p++; neg = true }
      if (take("like")) {
        var pt = add(), last = null, rx = null;
        return function (r) { var x = a(r), s = String(pt(r)); if (s !== last) { last = s; rx = new RegExp("^" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, "[\\s\\S]*").replace(/_/g, "[\\s\\S]") + "$", "i") } return !nul(x) && rx.test(String(x)) !== neg };
      }
      if (take("in")) { want("("); var l = []; do l.push(or()); while (take(",")); want(")"); return function (r) { var x = a(r); return !nul(x) && l.some(function (f) { return cmp(x, f(r)) === 0 }) !== neg } }
      if (take("between")) { var lo = add(); want("and"); var hi = add(); return function (r) { var x = a(r); return !nul(x) && (cmp(x, lo(r)) >= 0 && cmp(x, hi(r)) <= 0) !== neg } }
      return a;
    }
    function not() { if (take("not")) { var f = not(); return function (r) { return !f(r) } } return comp() }
    function and() { var a = not(); while (take("and")) a = (function (x, y) { return function (r) { return !!x(r) && !!y(r) } })(a, not()); return a }
    function or() { var a = and(); while (take("or")) a = (function (x, y) { return function (r) { return !!x(r) || !!y(r) } })(a, and()); return a }

    /* FROM is read first so that names in SELECT can be resolved */
    want("select"); var distinct = take("distinct"), selAt = p, depth = 0;
    while (p < tk.length && !(depth === 0 && (peek("from") || implicit && /^(where|group|order|limit|having|offset)$/.test(tk[p].v) && tk[p].t === "kw"))) { if (peek("(")) depth++; if (peek(")")) depth--; p++ }
    function table() {
      var n = ident("a sheet name"), t = getTable(n); if (!t) throw new Error("No sheet named “" + n + "”. Put names with spaces in double quotes.");
      var alias = n; if (take("as")) alias = ident("a table alias"); else if (tk[p] && tk[p].t === "id") alias = tk[p++].v;
      var o = { name: n, alias: alias, cols: t.cols, rows: t.rows, c0: t.c0 }; tabs.push(o); return o;
    }
    var rows;
    if (implicit) { tabs.push(Object.assign({ name: "data", alias: "data" }, implicit)); rows = implicit.rows.map(function (r) { return { t: [r] } }) }
    else { want("from"); rows = table().rows.map(function (r) { return { t: [r] } }) }
    while (peek("join") || peek("inner") || peek("left")) {
      var left = take("left"); if (left) take("outer"); else take("inner"); want("join");
      var T = table(), ti = tabs.length - 1; want("on");
      var a0 = add(); want("="); var b0 = add(), ka = a0, kb = b0; if (a0.pos && a0.pos[0] === ti) { ka = b0; kb = a0 }
      if (!kb.pos || kb.pos[0] !== ti) throw new Error("ON must compare a column of “" + T.alias + "” with an earlier table");
      var ix = new Map, ci = kb.pos[1], key = function (v) { var n = numy(v); return n === n ? n : String(v).trim().toLowerCase() };
      T.rows.forEach(function (r) { if (nul(r[ci])) return; var k = key(r[ci]), l = ix.get(k); if (l) l.push(r); else ix.set(k, [r]) });
      var nx = []; rows.forEach(function (r) { var v = ka(r), l = nul(v) ? null : ix.get(key(v)); if (l) l.forEach(function (x) { nx.push({ t: r.t.concat([x]) }) }); else if (left) nx.push({ t: r.t.concat([null]) }); if (nx.length > 2e6) throw new Error("This join makes more than 2 million rows. Check the ON columns.") });
      rows = nx;
    }
    var fromEnd = p; p = selAt;
    var sel = [];
    do {
      if (take("*")) { tabs.forEach(function (t, i) { t.cols.forEach(function (c, j) { sel.push(lab(function (r) { return r.t[i] ? r.t[i][j] : null }, c)) }) }); continue }
      var ex = or(), nm = ex.label; if (take("as")) { nm = ident("a column alias") } else if (tk[p] && tk[p].t === "id") nm = tk[p++].v;
      sel.push((function (f, n) { return lab(function (r) { return f(r) }, n || "expr") })(ex, nm));
    } while (take(","));
    if (!(peek("from") || implicit)) fail("FROM or a comma");
    p = fromEnd;
    if (take("where")) { var na = aggs.length, w = or(); if (aggs.length > na) throw new Error("Use HAVING, not WHERE, for totals like SUM or COUNT"); rows = rows.filter(w) }
    var alias = function () { var t = tk[p], nxt = tk[p + 1]; if (t && t.t === "num" && (!nxt || nxt.v !== "(" )) { if (!nxt || /^(,|asc|desc|limit|having|order|offset)$/.test(nxt.v)) { p++; if (!sel[t.v - 1]) throw new Error("There is no column " + t.v); return sel[t.v - 1] } } if (t && t.t === "id" && (!nxt || !/^[.(]$/.test(nxt.v))) for (var i = 0; i < sel.length; i++) if (String(sel[i].label).toLowerCase() === t.v.toLowerCase()) { p++; if (!nxt || !/^[-+*\/%|=<>]/.test(nxt.v)) return sel[i]; p--; break } return or() };
    var grp = null; if (take("group")) { want("by"); grp = []; do grp.push(alias()); while (take(",")) }
    var hav = take("having") ? or() : null, ord = [];
    if (take("order")) { want("by"); do { var f0 = alias(), d = take("desc") ? -1 : (take("asc"), 1); ord.push([f0, d]) } while (take(",")) }
    var lim = Infinity, off = 0, n1 = function () { var t = tk[p]; if (!t || t.t !== "num") fail("a number"); p++; return t.v };
    if (take("limit")) { lim = n1(); if (take(",")) { off = lim; lim = n1() } } if (take("offset")) off = n1();
    if (p < tk.length) fail("the end of the query");
    if (grp || aggs.length) {
      var gs = new Map;
      if (!grp) gs.set("", rows); else rows.forEach(function (r) { var k = JSON.stringify(grp.map(function (g) { var v = g(r); return nul(v) ? null : typeof v === "string" ? v : String(v) })), l = gs.get(k); if (l) l.push(r); else gs.set(k, [r]) });
      rows = []; gs.forEach(function (l) { rows.push({ t: l[0] ? l[0].t : tabs.map(function () { return null }), g: aggs.map(function (a) { return a(l) }) }) });
      if (hav) rows = rows.filter(hav);
    } else if (hav) throw new Error("HAVING needs GROUP BY or a total");
    if (ord.length) {
      rows = rows.map(function (r, i) { return [r, i, ord.map(function (o) { return o[0](r) })] });
      rows.sort(function (a, b) { for (var i = 0; i < ord.length; i++) { var x = a[2][i], y = b[2][i], c = nul(x) || nul(y) ? (nul(x) ? 1 : 0) - (nul(y) ? 1 : 0) : cmp(x, y) * ord[i][1]; if (c) return c } return a[1] - b[1] });
      rows = rows.map(function (x) { return x[0] });
    }
    var res;
    if (distinct) { var seen = new Set; res = []; rows.forEach(function (r) { var o = sel.map(function (f) { return f(r) }), k = JSON.stringify(o); if (!seen.has(k)) { seen.add(k); res.push(o) } }); res = res.slice(off, off + lim) }
    else res = rows.slice(off, off + lim).map(function (r) { return sel.map(function (f) { return f(r) }) });
    return { cols: sel.map(function (f) { return String(f.label) }), rows: res };
  }

  /* the table on a sheet: header in its first used row */
  function region(sh) {
    var r0 = Infinity, c0 = Infinity, r1 = -1, c1 = -1, used = {};
    for (var id in sh.cells) { var x = sh.cells[id]; if (!x || x.raw === undefined || x.raw === null || x.raw === "") continue; var q = S.Engine.parseRef(id); if (!q) continue; if (q.r < r0) r0 = q.r; if (q.r > r1) r1 = q.r; if (q.c < c0) c0 = q.c; if (q.c > c1) c1 = q.c; used[q.c] = 1 }
    /* a blank column ends the table */
    for (var k = c0; k <= c1; k++) if (!used[k]) { c1 = k - 1; break }
    if (r1 < 0) return null;
    /* a title above the headings is not a heading, and the rows between are empty */
    var n = {}, l; for (id in sh.cells) { x = sh.cells[id]; if (!x || x.raw === undefined || x.raw === null || x.raw === "") continue; q = S.Engine.parseRef(id); if (q && q.c >= c0 && q.c <= c1) n[q.r] = (n[q.r] || 0) + 1 }
    l = Object.keys(n).map(Number).sort(function (a, b) { return a - b }); for (k = 0; k + 1 < l.length && n[l[k]] === 1 && n[l[k + 1]] > 1; k++) r0 = l[k + 1];
    return { r0: r0, c0: c0, r1: r1, c1: c1 };
  }
  function val(name, sh, id) {
    var c = sh.cells[id], raw = c && c.raw;
    if (raw === undefined || raw === null || raw === "") { if (!sh.spillValues || sh.spillValues[id] === undefined) return null; return sh.spillValues[id] }
    if (typeof raw === "string" && raw.charCodeAt(0) !== 61) { var n = raw.trim() === "" ? NaN : +raw; if (n === n) return n }
    var v = S.getValue(name, id); return v && typeof v === "object" && v.error ? "#" + v.error : v;
  }
  function sheetTable(name) {
    var real = S.workbook.order.find(function (n) { return n.toLowerCase() === name.toLowerCase() }) || S.workbook.order.find(function (n) { return n.replace(/\W+/g, "").toLowerCase() === name.replace(/\W+/g, "").toLowerCase() });
    if (!real) return null;
    var sh = S.workbook.sheets[real], g = region(sh); if (!g) return { cols: [], rows: [], name: real, c0: 0 };
    var cols = [], rows = []; for (var c = g.c0; c <= g.c1; c++) { var h = val(real, sh, S.Engine.cellId(c, g.r0)); cols.push(h === null ? S.Engine.colName(c) : String(h).trim()) }
    for (var r = g.r0 + 1; r <= g.r1; r++) { var row = [], any = false; for (var k = g.c0; k <= g.c1; k++) { var v = val(real, sh, S.Engine.cellId(k, r)); if (v !== null) any = true; row.push(v) } if (any) rows.push(row) }
    return { cols: cols, rows: rows, name: real, c0: g.c0, region: g };
  }
  S.sql = { run: function (q) { var memo = {}; return run(q, function (n) { return memo[n] || (memo[n] = sheetTable(n)) }) }, exec: run, table: sheetTable, region: region, cmp: cmp };
})(window.__AmiyoCtx);
