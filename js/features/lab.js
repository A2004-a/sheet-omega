/* What-If Studio, Lineage and Health check. S.lab holds the logic, so the windows, Cosmos and the AI connection share one set of answers. */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, st = S.studio, V = S.V, E = S.Engine, el = V.el, esc = V.esc, L = S.lab = {}, $ = function (id) { return document.getElementById(id) };
  function act() { return S.workbook.active }
  function fail(m) { throw new Error(m) }
  function raw(s, id) { var c = S.workbook.sheets[s] && S.workbook.sheets[s].cells[id], r = c && c.raw; return r === undefined || r === null ? "" : r }
  function isF(s, id) { var r = raw(s, id); return typeof r === "string" && r.length > 1 && r.charCodeAt(0) === 61 }
  function val(s, id) { return S.getValue(s, id) }
  function num(s, id) { var v = val(s, id); return typeof v === "number" ? v : v === "" || v === null || typeof v === "object" || typeof v === "boolean" ? NaN : Number(v) }
  function trim(n) { return String(+(+n).toPrecision(12)) }
  function nfOf(s, id) { var c = S.workbook.sheets[s] && S.workbook.sheets[s].cells[id]; return c && c.numfmt || "general" }
  function look(v, s, id) { if (v && typeof v === "object") return v.error ? "#" + v.error : "list"; if (v === "" || v === null || v === undefined) return "blank"; if (typeof v !== "number") return String(v); if (!isFinite(v)) return "no answer"; var f = s ? nfOf(s, id) : "general"; return f && f !== "general" ? String(S.formatNumber(v, f)) : st.fmt(+v.toPrecision(9)) }
  function show(s, id) { return look(val(s, id), s, id) }
  function qs(s) { return /^[A-Za-z_][\w.]*$/.test(s) ? s : "'" + s.replace(/'/g, "''") + "'" }
  function nameOf(s, id, home) { return (s === (home || act()) ? "" : qs(s) + "!") + id }
  function realSheet(n) { if (S.workbook.sheets[n]) return n; n = String(n).toLowerCase(); return S.workbook.order.filter(function (x) { return x.toLowerCase() === n })[0] }
  /* "D6", "Sales!D6" or a name → {s, id} */
  function where(t, home, what) {
    t = String(t || "").trim(); var i = t.lastIndexOf("!"), s = home || act(), id = t;
    if (i >= 0) { s = realSheet(t.slice(0, i).replace(/^'|'$/g, "").replace(/''/g, "'")); if (!s) fail("There is no sheet called “" + t.slice(0, i) + "”"); id = t.slice(i + 1) }
    else { var n = (S.workbook.names || []).filter && window.AmiyoApp.names.list().filter(function (x) { return x.name.toLowerCase() === t.toLowerCase() })[0]; if (n && /^\$?[A-Z]+\$?\d+$/.test(n.ref)) { s = n.sheet; id = n.ref } }
    id = id.replace(/\$/g, "").toUpperCase(); if (!/^[A-Z]{1,3}[1-9]\d*$/.test(id)) fail((what || "The cell") + " should look like B5" + (t ? ", not “" + t + "”" : "")); return { s: s, id: id };
  }

  /* ---------- what a formula uses ---------- */
  var RX = /(?:'((?:[^']|'')+)'!|([A-Za-z_\u00C0-\uFFFF][\w.\u00C0-\uFFFF]*)!)?(?:(\$?[A-Za-z]{1,3}\$?\d+)(?::(\$?[A-Za-z]{1,3}\$?\d+))?|(\$?[A-Za-z]{1,3}):(\$?[A-Za-z]{1,3}))(?![\w(.!])/g;
  function full(f) { try { var x = window.AmiyoApp.names.expand(f); return x.charAt(0) === "#" ? f : x } catch (e) { return f } }
  function noText(f) { return f.replace(/"(?:[^"]|"")*"/g, function (m) { return m.replace(/[^]/g, " ") }) }
  function groups(s, f) {
    var t = noText(full(f)), m, out = [], seen = {}; RX.lastIndex = 0;
    while ((m = RX.exec(t))) {
      if (m.index && /[\w.$\]]/.test(t.charAt(m.index - 1))) continue; var sh = m[1] || m[2] ? realSheet((m[1] || m[2]).replace(/''/g, "'")) : s, a, b, col = !!m[5]; if (!sh) continue;
      if (col) { a = { c: E.colIndex(m[5].replace("$", "").toUpperCase()), r: 0 }; b = { c: E.colIndex(m[6].replace("$", "").toUpperCase()), r: (S.workbook.sheets[sh].numRows || 100) - 1 } } else { a = E.parseRef(m[3].replace(/\$/g, "").toUpperCase()); b = m[4] ? E.parseRef(m[4].replace(/\$/g, "").toUpperCase()) : a } if (!a || !b) continue;
      var g = { s: sh, c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) }; g.one = g.c1 === g.c2 && g.r1 === g.r2; g.ref = col ? E.colName(g.c1) + ":" + E.colName(g.c2) : E.cellId(g.c1, g.r1) + (g.one ? "" : ":" + E.cellId(g.c2, g.r2)); g.key = sh + "!" + g.ref; if (!seen[g.key]) { seen[g.key] = 1; out.push(g) }
    } return out;
  }
  /* the filled cells of a group */
  function members(g) {
    if (g.ids) return g.ids; var cs = S.workbook.sheets[g.s].cells, out = [], n = (g.c2 - g.c1 + 1) * (g.r2 - g.r1 + 1), r, c, id;
    if (n < 60000) { for (r = g.r1; r <= g.r2; r++) for (c = g.c1; c <= g.c2; c++) { id = E.cellId(c, r); if (raw(g.s, id) !== "") out.push(id) } }
    else for (id in cs) { var p = E.parseRef(id); if (p && p.r >= g.r1 && p.r <= g.r2 && p.c >= g.c1 && p.c <= g.c2 && raw(g.s, id) !== "") out.push(id) } return g.ids = out;
  }
  function uses(s, id) {
    if (!isF(s, id)) return []; var g = groups(s, raw(s, id)), has = function (q, p) { return g.some(function (x) { return x.s === q && p.r >= x.r1 && p.r <= x.r2 && p.c >= x.c1 && p.c <= x.c2 }) }, more = [];
    if (/\[/.test(raw(s, id)) || !g.length) S.depGraph.getPrecedents(s, id).slice(0, 300).forEach(function (k) { var i = k.lastIndexOf("!"), q = k.slice(0, i), t = k.slice(i + 1), p = E.parseRef(t); if (p && S.workbook.sheets[q] && !has(q, p)) more.push({ s: q, ref: t, one: true, c1: p.c, c2: p.c, r1: p.r, r2: p.r, key: k }) }); return g.concat(more);
  }
  function usedBy(s, id) { return S.depGraph.getDependents(s, id).map(function (k) { var i = k.lastIndexOf("!"); return { s: k.slice(0, i), id: k.slice(i + 1) } }).filter(function (x) { return S.workbook.sheets[x.s] && isF(x.s, x.id) }) }
  /* follows every formula below a cell; path = the first loop met */
  function loop(s, id, done) {
    done = done || {}; var stack = [], on = {}, n = 0, memo = {};
    function kids(k) { var i = k.lastIndexOf("!"), out = []; uses(k.slice(0, i), k.slice(i + 1)).forEach(function (g) { var l = memo[g.key] || (memo[g.key] = members(g).filter(function (x) { return isF(g.s, x) }).map(function (x) { return g.s + "!" + x })); for (var j = 0; j < l.length; j++) out.push(l[j]) }); return out }
    var k0 = s + "!" + id; if (done[k0] || !isF(s, id)) return { path: null, n: 0 }; stack.push([k0, kids(k0), 0]); on[k0] = 1;
    while (stack.length) { var top = stack[stack.length - 1]; if (top[2] >= top[1].length) { stack.pop(); delete on[top[0]]; done[top[0]] = 1; continue } var k = top[1][top[2]++]; if (on[k]) { var p = stack.map(function (x) { return x[0] }); return { path: p.slice(p.indexOf(k)).concat(k), n: n } } if (done[k]) continue; if (++n > 40000) break; on[k] = 1; stack.push([k, kids(k), 0]) }
    return { path: null, n: n + 1 };
  }
  /* a short name for a cell from the words beside and above it */
  var DULL = /^(value|amount|result|figure|input|number|metric|item|kpi|parameter|calculated value|computed result|amount \(.\))$/i;
  function words(s, id) { var r = raw(s, id); if (r === "" || typeof r !== "string" || r.charCodeAt(0) === 61 || !isNaN(+r) || /^\d{4}-\d\d-\d\d/.test(r) || /^(TRUE|FALSE)$/i.test(r)) return ""; return r.replace(/\s+/g, " ").trim().slice(0, 40) }
  function label(s, id) {
    var p = E.parseRef(id), left = "", up = "", i; if (!p || !S.workbook.sheets[s]) return "";
    for (i = p.c - 1; i >= 0 && i > p.c - 40; i--) { var a = E.cellId(i, p.r), w = words(s, a); if (w) { left = w; if (i === 0 || raw(s, E.cellId(i - 1, p.r)) === "") break; } else if (raw(s, a) === "" && left) break }
    for (i = p.r - 1; i >= 0 && i > p.r - 6000; i--) { var u = E.cellId(p.c, i), x = words(s, u); if (x) { up = x; break } if (raw(s, u) === "" && i < p.r - 1 && raw(s, E.cellId(p.c, i + 1)) === "") break }
    if (up && DULL.test(up) && left) up = ""; return up && left && up.toLowerCase() !== left.toLowerCase() ? up + " · " + left : up || left;
  }
  function named(s, id, home) { var l = label(s, id); return nameOf(s, id, home) + (l ? " · " + l : "") }
  /* the typed numbers a result finally rests on */
  function inputs(s, id, max) {
    var out = [], seen = {}, q = [[s, id]], gs = {}, n = 0; max = max || 300;
    while (q.length && out.length < max && n++ < 20000) { var k = q.shift(); uses(k[0], k[1]).forEach(function (g) { if (gs[g.key]) return; gs[g.key] = 1; members(g).forEach(function (x) { var key = g.s + "!" + x; if (seen[key]) return; seen[key] = 1; if (isF(g.s, x)) q.push([g.s, x]); else { var r = raw(g.s, x), v = val(g.s, x); if (typeof v === "string" && v.trim() !== "" && !isNaN(v) && String(r).charAt(0) !== "'") v = +v; if (typeof v === "number" && isFinite(v) && out.length < max) out.push({ s: g.s, id: x, v: v }) } }) }) } return out;
  }

  /* ---------- a formula in words ---------- */
  function cut(x, sep) { var d = 0, q = "", a = 0, out = []; for (var i = 0; i < x.length; i++) { var c = x[i]; if (q) { if (c === q) q = ""; continue } if (c === '"' || c === "'") q = c; else if (c === "(" || c === "{") d++; else if (c === ")" || c === "}") d--; else if (c === sep && !d) { out.push(x.slice(a, i)); a = i + 1 } } out.push(x.slice(a)); return out.map(function (y) { return y.trim() }) }
  function op(x, re) { var d = 0, q = "", hit = null; for (var i = 0; i < x.length; i++) { var c = x[i]; if (q) { if (c === q) q = ""; continue } if (c === '"' || c === "'") { q = c; continue } if (c === "(" || c === "{") d++; else if (c === ")" || c === "}") d--; else if (!d && i) { var m = re.exec(x.slice(i, i + 2)); if (m && !/[-+*\/^&=<>(,]\s*$/.test(x.slice(0, i)) && !(/[-+]/.test(m[0]) && /\d[eE]$/.test(x.slice(0, i)))) { hit = [x.slice(0, i), m[0], x.slice(i + m[0].length)]; i += m[0].length - 1 } } } return hit }
  var CMP = { "=": " is ", "<>": " is not ", ">=": " is at least ", "<=": " is at most ", ">": " is more than ", "<": " is less than " }, OPS = { "+": " plus ", "-": " minus ", "*": " times ", "/": " divided by ", "^": " to the power of ", "&": " joined with " };
  function list(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1] }
  function crit(x, w) { var m = /^"(<=|>=|<>|<|>|=)?(.*)"$/.exec(x); return m ? (CMP[m[1] || "="] || " is ") + "“" + m[2] + "”" : " is " + w(x) }
  function pairs(a, w) { var o = []; for (var i = 0; i + 1 < a.length; i += 2) o.push(w(a[i]) + crit(a[i + 1], w)); return list(o) }
  var FN = {
    SUM: function (a, w) { return "the sum of " + list(a.map(w)) }, AVERAGE: function (a, w) { return "the average of " + list(a.map(w)) }, MIN: function (a, w) { return "the smallest of " + list(a.map(w)) }, MAX: function (a, w) { return "the largest of " + list(a.map(w)) }, MEDIAN: function (a, w) { return "the middle value of " + list(a.map(w)) },
    COUNT: function (a, w) { return "how many numbers are in " + list(a.map(w)) }, COUNTA: function (a, w) { return "how many filled cells are in " + list(a.map(w)) }, COUNTBLANK: function (a, w) { return "how many empty cells are in " + w(a[0]) }, PRODUCT: function (a, w) { return list(a.map(w)) + " multiplied together" },
    IF: function (a, w) { return "if " + w(a[0]) + ", then " + w(a[1] || '""') + (a.length > 2 ? "; otherwise " + w(a[2]) : "") }, IFS: function (a, w) { var o = []; for (var i = 0; i + 1 < a.length; i += 2) o.push(/^(1|TRUE)$/i.test(a[i]) ? "otherwise " + w(a[i + 1]) : "if " + w(a[i]) + ", then " + w(a[i + 1])); return o.join("; ") }, IFERROR: function (a, w) { return w(a[0]) + ", or " + w(a[1] || '""') + " when that gives an error" }, AND: function (a, w) { return list(a.map(w)) }, OR: function (a, w) { return a.map(w).join(" or ") }, NOT: function (a, w) { return "not (" + w(a[0]) + ")" },
    SUMIF: function (a, w) { return "the sum of " + w(a[2] || a[0]) + " where " + w(a[0]) + crit(a[1] || "", w) }, COUNTIF: function (a, w) { return "how many times " + w(a[0]) + crit(a[1] || "", w) }, AVERAGEIF: function (a, w) { return "the average of " + w(a[2] || a[0]) + " where " + w(a[0]) + crit(a[1] || "", w) }, SUMIFS: function (a, w) { return "the sum of " + w(a[0]) + " where " + pairs(a.slice(1), w) }, AVERAGEIFS: function (a, w) { return "the average of " + w(a[0]) + " where " + pairs(a.slice(1), w) }, COUNTIFS: function (a, w) { return "how many rows have " + pairs(a, w) },
    ROUND: function (a, w) { return w(a[0]) + (a[1] === "0" || !a[1] ? ", rounded to a whole number" : ", rounded to " + w(a[1]) + " decimals") }, ROUNDUP: function (a, w) { return w(a[0]) + ", rounded up" }, ROUNDDOWN: function (a, w) { return w(a[0]) + ", rounded down" }, INT: function (a, w) { return "the whole part of " + w(a[0]) }, ABS: function (a, w) { return w(a[0]) + " without its minus sign" }, SQRT: function (a, w) { return "the square root of " + w(a[0]) },
    XLOOKUP: function (a, w) { return "find " + w(a[0]) + " in " + w(a[1]) + " and give the matching " + w(a[2]) + (a[3] ? ", or " + w(a[3]) + " if it is not there" : "") }, VLOOKUP: function (a, w) { return "find " + w(a[0]) + " in the first column of " + w(a[1]) + " and give column " + w(a[2]) }, TODAY: function () { return "today’s date" }, NOW: function () { return "the time now" }, PMT: function (a, w) { return "the regular loan payment at rate " + w(a[0]) + " over " + w(a[1]) + " payments on " + w(a[2]) }, RANK: function (a, w) { return "the place of " + w(a[0]) + " within " + w(a[1]) }, "STDEV.S": function (a, w) { return "the spread (standard deviation) of " + w(a[0]) }, STDEV: function (a, w) { return "the spread (standard deviation) of " + w(a[0]) }, SUMPRODUCT: function (a, w) { return "the row by row product of " + list(a.map(w)) + ", added up" }, YEAR: function (a, w) { return "the year of " + w(a[0]) }, MONTH: function (a, w) { return "the month of " + w(a[0]) }
  };
  function plain(f, s) {
    s = s || act(); var deep = 0;
    function w(x) {
      x = String(x).trim(); if (!x) return "nothing"; if (deep++ > 400) return x; var m, h;
      while (x[0] === "(" && x.slice(-1) === ")" && cut(x.slice(1, -1), ")").length === 1) x = x.slice(1, -1).trim();
      if (h = op(x, /^(<=|>=|<>|=|<|>)/)) return w(h[0]) + CMP[h[1]] + w(h[2]);
      if (h = op(x, /^&/) || op(x, /^[-+]/) || op(x, /^[*\/]/) || op(x, /^\^/)) { var b = function (y) { y = y.trim(); return y[0] === "(" && op(y.slice(1, -1), /^[-+]/) ? "(" + w(y) + ")" : w(y) }; return b(h[0]) + OPS[h[1]] + b(h[2]) }
      if (x === '""') return "blank"; if (/^"/.test(x)) return "“" + x.slice(1, -1).replace(/""/g, '"') + "”"; if (/^-/.test(x)) return "minus " + w(x.slice(1));
      if (m = /^([A-Za-z][\w.]*)\((.*)\)$/.exec(x)) { var a = m[2].trim() ? cut(m[2], ",") : [], fn = FN[m[1].toUpperCase()]; return fn && (a.length || /^(TODAY|NOW)$/i.test(m[1])) ? fn(a, w) : m[1].toUpperCase() + (a.length ? " of " + list(a.map(w)) : "") }
      if (!/[^\w$!:'. ]/.test(x) && /[A-Za-z]\$?\d|:/.test(x)) { var g = groups(s, "=" + x)[0]; if (g) { var t = g.one ? label(g.s, g.ref) : g.c1 === g.c2 && g.r2 > g.r1 ? words(g.s, E.cellId(g.c1, 0)) : ""; return nameOf(g.s, g.ref, s) + (t ? " (" + t + ")" : "") } }
      return x;
    }
    if (typeof f !== "string" || f[0] !== "=") return ""; try { var o = w(f.slice(1)); return o.charAt(0).toUpperCase() + o.slice(1) + "." } catch (e) { return "" }
  }
  L.plain = plain; L.label = label; L.inputs = inputs; L.groups = groups;

  /* ---------- trying values without touching the sheet ---------- */
  function trial(fn) {
    var old = [], seen = {}, cache = S.evalCache, er = S._evalRaw; S._evalRaw = {};
    var set = function (s, id, v) { var sh = S.workbook.sheets[s], k = s + "!" + id; if (!seen[k]) { seen[k] = 1; old.push([sh, id, sh.cells[id]]) } sh.cells[id] = Object.assign({}, sh.cells[id], { raw: typeof v === "number" ? String(v) : v }) };
    var get = function (s, id) { S.evalCache = {}; return num(s, id) };
    try { return fn(set, get) } finally { old.forEach(function (o) { if (o[2]) o[0].cells[o[1]] = o[2]; else delete o[0].cells[o[1]] }); S.evalCache = cache; S._evalRaw = er }
  }
  /* real changes: locks and rules are respected, one undo step */
  function put(w) {
    w.forEach(function (x) { var sh = S.workbook.sheets[x.s], c = sh.cells[x.id]; if (sh.protect && (x.s !== act() || S.prCellLocked(x.id))) fail(nameOf(x.s, x.id) + " is locked. Remove the protection first."); var m = c && c.dv && S.dvCheck(c.dv, String(x.v)); if (m) fail(nameOf(x.s, x.id) + ": " + m) });
    S.pushUndo(); w.forEach(function (x) { var sh = S.workbook.sheets[x.s]; (sh.cells[x.id] || (sh.cells[x.id] = { raw: "", fmt: {}, numfmt: "general" })).raw = String(x.v) }); S.scheduleSave(); S.renderAll();
  }
  function reader(t) { if (typeof t === "number") return t; t = String(t).trim(); var p = /%$/.test(t), n = Number(t.replace(/[^\d.eE+-]/g, "")); return t === "" || isNaN(n) ? NaN : p ? n / 100 : n }
  function mustF(o) { if (!isF(o.s, o.id)) fail(nameOf(o.s, o.id) + " is typed in, not worked out by a formula, so nothing can change it. Choose a cell with a formula."); return o }
  /* biggest effect first */
  function ranked(o) {
    var l = inputs(o.s, o.id); if (!l.length) return l; var t0 = performance.now();
    trial(function (set, get) { var b = get(o.s, o.id); l.forEach(function (i, k) { if (performance.now() - t0 > 700) { i.w = -k / 1e6; return } set(i.s, i.id, i.v ? i.v * 1.01 : 1); i.w = Math.abs(get(o.s, o.id) - b); if (isNaN(i.w)) i.w = 0; set(i.s, i.id, i.v) }) }); return l.sort(function (a, b) { return b.w - a.w });
  }
  function solve(o, i, goal) {
    return trial(function (set, get) {
      var f = function (x) { set(i.s, i.id, x); return get(o.s, o.id) - goal }, r = st.seek(f, i.v), tol = 1e-9 * Math.max(1, Math.abs(goal)); if (!r || !isFinite(r.x)) return null; if (Math.abs(f(r.x)) > 1e-4 * Math.max(1, Math.abs(goal))) return null;
      for (var p = 3; p < 15; p++) { var x = +r.x.toPrecision(p); if (Math.abs(f(x)) <= tol) return x } return +r.x.toPrecision(15);
    });
  }
  function goals(o, goal, l) { var t0 = performance.now(); return l.map(function (i) { var x = performance.now() - t0 > 4000 ? undefined : solve(o, i, goal), d = x === null || x === undefined ? null : i.v ? (x - i.v) / Math.abs(i.v) * 100 : null; return { i: i, x: x, d: d } }).sort(function (a, b) { return (a.x == null) - (b.x == null) || Math.abs(a.d === null ? 1e9 : a.d) - Math.abs(b.d === null ? 1e9 : b.d) }) }
  function swing(o, l, pct) { return trial(function (set, get) { var b = get(o.s, o.id); return l.map(function (i) { var step = i.v ? Math.abs(i.v) * pct / 100 : pct / 100; set(i.s, i.id, i.v - step); var a = get(o.s, o.id); set(i.s, i.id, i.v + step); var z = get(o.s, o.id); set(i.s, i.id, i.v); return { i: i, lo: a, hi: z, w: Math.max(Math.abs(a - b), Math.abs(z - b)) || 0 } }) }).sort(function (a, b) { return b.w - a.w }) }
  /* the same question always gives the same answer: a fixed starting point for the random numbers */
  function dice(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function pick(q, u) { var a = q.lo, b = q.hi; if (q.even) return a + u * (b - a); var m = Math.min(b, Math.max(a, q.i.v)), k = b === a ? 0 : (m - a) / (b - a); return u < k ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)) }
  function pct(a, p) { var x = (a.length - 1) * p, i = Math.floor(x); return a[i] + (a[Math.min(a.length - 1, i + 1)] - a[i]) * (x - i) }
  function risk(o, qs, runs, tick) {
    var rnd = dice(20260), all = [], bad = 0, t0 = performance.now(); runs = Math.max(100, Math.min(50000, runs || 5000));
    return new Promise(function (ok, no) { (function slice() { try { if (tick && tick(all.length + bad, runs) === false) return ok(null); trial(function (set, get) { var t = performance.now(); while (all.length + bad < runs && performance.now() - t < 45) { qs.forEach(function (q) { set(q.i.s, q.i.id, pick(q, rnd())) }); var v = get(o.s, o.id); if (isFinite(v)) all.push(v); else bad++ } }); if (all.length + bad < runs && performance.now() - t0 < 20000) return setTimeout(slice, 0); if (!all.length) fail("Every try gave an error. Check that the lowest and highest values make sense."); var m = all.reduce(function (a, b) { return a + b }, 0) / all.length; all.sort(function (a, b) { return a - b }); ok({ v: all, bad: bad, mean: m, p10: pct(all, .1), p50: pct(all, .5), p90: pct(all, .9), min: all[0], max: all[all.length - 1], sd: Math.sqrt(all.reduce(function (a, b) { return a + (b - m) * (b - m) }, 0) / Math.max(1, all.length - 1)) }) } catch (e) { no(e) } })() });
  }
  function chance(v, t) { var a = 0, b = v.length; while (a < b) { var m = a + b >> 1; if (v[m] < t) a = m + 1; else b = m } return (v.length - a) / v.length }

  L.whatIf = async function (a) {
    var o = mustF(where(a.result, act(), "result")), now = num(o.s, o.id), t = function (i) { return { cell: nameOf(i.s, i.id), name: label(i.s, i.id), now: i.v } }, all = function () { var l = a.inputs ? a.inputs.map(function (x) { var p = where(x, act(), "An input"); if (isF(p.s, p.id)) fail(nameOf(p.s, p.id) + " holds a formula, so it can't be varied"); p.v = num(p.s, p.id) || 0; return p }) : ranked(o).slice(0, 12); if (!l.length) fail(nameOf(o.s, o.id) + " does not rest on any typed number"); return l }, head = { result: nameOf(o.s, o.id), name: label(o.s, o.id), now: now }, P = a.change === undefined ? 10 : a.change;
    if (a.kind === "goal_seek") {
      if (typeof a.target !== "number") fail("Give target: the result you want"); if (a.input) a.inputs = [a.input]; var g = goals(o, a.target, all()); head.target = a.target; head.answers = g.map(function (x) { return Object.assign(t(x.i), x.x == null ? { needed: null, note: "cannot reach it alone" } : { needed: x.x, change_percent: x.d === null ? null : +x.d.toFixed(2) }) });
      if (a.apply) { if (!a.input) fail("Give input as well when apply is true, so it is clear which cell to change"); if (g[0].x == null) fail("No value of " + a.input + " gives " + a.target); put([{ s: g[0].i.s, id: g[0].i.id, v: trim(g[0].x) }]); head.applied = true; head.result_now = num(o.s, o.id) } return head;
    }
    if (a.kind === "sensitivity") { head.change_percent = P; head.inputs = swing(o, all(), P).map(function (x) { return Object.assign(t(x.i), { result_if_lower: x.lo, result_if_higher: x.hi, effect: x.w }) }); return head }
    if (a.kind === "scenarios") { var n = Object.keys(a.scenarios || {}); if (!n.length) fail("Give scenarios, such as {\"Best\": {\"B2\": 120}}"); head.scenarios = n.map(function (k) { var c = a.scenarios[k]; return trial(function (set, get) { for (var r in c) { var p = where(r, act(), "A scenario cell"), x = reader(c[r]); set(p.s, p.id, isNaN(x) ? String(c[r]) : x) } var v = get(o.s, o.id); return { name: k, result: isNaN(v) ? null : v, difference: isNaN(v) ? null : v - now } }) }); return head }
    if (a.kind === "monte_carlo") { var q = all().map(function (i) { var d = Math.abs(i.v) * P / 100; return { i: i, lo: i.v - d, hi: i.v + d } }), r = await risk(o, q, a.runs); return Object.assign(head, { runs: r.v.length, varied: q.map(function (x) { return Object.assign(t(x.i), { from: x.lo, to: x.hi }) }), average: r.mean, low_10_percent: r.p10, middle: r.p50, high_10_percent: r.p90, lowest: r.min, highest: r.max }, typeof a.target === "number" ? { chance_of_at_least_target: chance(r.v, a.target) } : {}) }
    fail("kind must be goal_seek, sensitivity, scenarios or monte_carlo");
  };

  /* ---------- where a number comes from ---------- */
  function node(s, id, depth, seen, home) {
    var o = { cell: nameOf(s, id, home), name: label(s, id), value: show(s, id) }; if (!isF(s, id)) return o; o.formula = raw(s, id); if (depth <= 0) { o.more = true; return o } if (seen[s + "!" + id]) { o.shown_above = true; return o } seen[s + "!" + id] = 1;
    o.uses = uses(s, id).map(function (g) { if (g.one) return node(g.s, g.ref, depth - 1, seen, home); var m = members(g), f = m.filter(function (x) { return isF(g.s, x) }); return { range: nameOf(g.s, g.ref, home), filled_cells: m.length, with_formulas: f.length, cells: m.slice(0, 12).map(function (x) { return x + " = " + show(g.s, x) }) } }); return o;
  }
  L.trace = function (s, cell, depth) {
    var o = where(cell, s), lp = loop(o.s, o.id), r = node(o.s, o.id, Math.max(1, Math.min(8, depth || 3)), {}, o.s), by = usedBy(o.s, o.id); if (r.formula) { r.in_words = plain(r.formula, o.s); try { r.steps = E.evaluateWithTrace(full(r.formula), o.s, o.id, S.getValue).steps.slice(0, 15).map(function (x) { return x.expr + " = " + x.display }) } catch (e) { } r.rests_on = inputs(o.s, o.id, 40).map(function (i) { return named(i.s, i.id, o.s) + " = " + show(i.s, i.id) }) }
    r.used_by = by.slice(0, 100).map(function (x) { return { cell: nameOf(x.s, x.id, o.s), name: label(x.s, x.id), value: show(x.s, x.id), formula: raw(x.s, x.id) } }); r.loop = lp.path ? lp.path.map(function (k) { var i = k.lastIndexOf("!"); return nameOf(k.slice(0, i), k.slice(i + 1), o.s) }).join(" → ") : null; return r;
  };

  /* ---------- health ---------- */
  var ERR = { DIV0: ["Dividing by zero or an empty cell", "Fill in the empty cell, or use IFERROR"], REF: ["A cell it used was deleted", "Undo the delete, or point the formula at the right cell"], NAME: ["A word the app does not know", "Check the spelling of the function or name, and put text in quotes"], VALUE: ["Text where a number is needed", "Look for text or a stray space in the cells it uses"], NA: ["The lookup found nothing", "Check the value being looked up"], NUM: ["A number that cannot be worked out", "Check for a negative or very large number"], CIRCULAR: ["The formula uses its own result", "Break the loop by changing one of its cells"], SPILL: ["No room for the list", "Clear the cells below or beside it"], SYNTAX: ["The formula is not complete", "Check brackets, commas and quotes"] };
  var IDS = /\b(id|ids|code|sku|roll|phone|mobile|tel|zip|pin|postcode|postal|account|a\/c|ref|serial|passport|aadhaar|pan|gst|isbn|barcode)\b|\bno\b\.?$|number$/i, TOTAL = /^(grand |sub[- ]?|overall )?(totals?|sum|average|avg|mean|count|min|max|minimum|maximum)\b/i, NUMTX = /^\s*'?\s*[-+]?\s*[$€£₹]?\s*(\d{1,3}(,\d{2,3})+|\d+)(\.\d+)?\s*%?\s*$/;
  var W = { error: 30, loop: 30, sum: 16, formula: 14, dup: 14, text: 12, ids: 9, rule: 9, dates: 9, mixed: 8, heads: 8, variant: 6, space: 5, blank: 4, typo: 2, odd: 1 };
  function sig(f, r) { return noText(f).replace(/(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\w(])/g, function (_, a, c, b, n) { return a + c.toUpperCase() + (b ? "$" + n : "{" + (n - 1 - r) + "}") }) + "|" + (f.match(/"(?:[^"]|"")*"/g) || []).join("|") }
  function near(a, b) { if (Math.abs(a.length - b.length) > 1 || a === b) return false; var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2) }
  function realDate(x) { var m = /^(\d{4})-(\d\d?)-(\d\d?)/.exec(x), d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return !!d && d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3] }
  function survey(name) {
    var sh = S.workbook.sheets[name], g = S.sql.region(sh), out = [], id, r, c; if (!g) return { sheet: name, empty: true, issues: [], score: 100, rows: 0, cols: 0 };
    var cells = [], ns = name, add = function (kind, col, level, title, why, l, o) { if (l.length) out.push(Object.assign({ id: kind + (col === null ? "" : ":" + col), kind: kind, level: level, title: title, why: why, cells: l }, o)) }, R = function (i, j) { return raw(ns, E.cellId(i, j)) }, many = function (n, a, b) { return n.toLocaleString() + " " + (n === 1 ? a : b || a + "s") };
    for (id in sh.cells) if (raw(ns, id) !== "") cells.push(id);
    /* a real table: words across the top and records below */
    var heads = [], tab = g.c1 > g.c0 && g.r1 - g.r0 >= 3, full0 = 0; for (c = g.c0; c <= g.c1; c++) { var h = String(R(c, g.r0)); heads.push(h.trim()); if (h !== "" && h[0] !== "=" && isNaN(h)) full0++ } tab = tab && full0 >= Math.max(2, (g.c1 - g.c0 + 1) * .7);
    var first = g.r0 + 1, last = g.r1, tot = Infinity; if (tab) for (r = g.r1; r > g.r0 + 1 && r > g.r1 - 6; r--) { var w = "", f = 0; for (c = g.c0; c <= g.c1; c++) { var x = String(R(c, r)); if (!w && x && isNaN(x) && x[0] !== "=") w = x.trim(); if (/^=.*\b(SUM|AVERAGE|COUNT|COUNTA|MIN|MAX|SUBTOTAL|MEDIAN)\(/i.test(x)) f++ } if (TOTAL.test(w) || f && !w) { tot = r; last = r - 1 } else if (r === g.r1 || tot < Infinity) { if (tot < Infinity || w || f) break } }
    while (tab && last > first) { var any = false; for (c = g.c0; c <= g.c1; c++) if (R(c, last) !== "") any = true; if (any) break; last-- }
    var rows = tab ? last - first + 1 : 0;
    /* errors: only where they start */
    var errs = cells.filter(function (i) { if (!isF(ns, i)) return false; var v = val(ns, i); return v && typeof v === "object" && v.error }), spill = ns === S.workbook.active && window.AmiyoApp && AmiyoApp.spillInfo ? Object.keys(AmiyoApp.spillInfo().err || {}).filter(function (i) { return errs.indexOf(i) < 0 }) : [], loops = [], done = {}, inLoop = {}, by = {};
    errs.forEach(function (i) { if (val(ns, i).error === "CIRCULAR" || val(ns, i).error === "CIRC") { if (inLoop[i]) return; var p = loop(ns, i, done).path; if (p) { p.forEach(function (k) { if (k.indexOf(ns + "!") === 0) inLoop[k.slice(ns.length + 1)] = 1 }); loops.push(p) } } });
    loops.forEach(function (p, k) { var l = p.slice(0, -1).map(function (x) { var i = x.lastIndexOf("!"); return nameOf(x.slice(0, i), x.slice(i + 1), ns) }); add("loop", k + 1, "bad", "Formulas that go round in a loop", l.concat(l[0]).slice(0, 8).join(" → ") + ". Each one waits for the other, so none has a result.", l) });
    var down = 0; errs.forEach(function (i) { var e = val(ns, i).error; if (inLoop[i]) return; var from = uses(ns, i).some(function (q) { return members(q).some(function (z) { if (!isF(q.s, z)) return false; var v = val(q.s, z); return v && typeof v === "object" && v.error }) }); if (from) down++; else (by[e] = by[e] || []).push(i) });
    if (spill.length) by.SPILL = (by.SPILL || []).concat(spill);
    Object.keys(by).forEach(function (e) { var t = ERR[e] || ["The formula gives #" + e, "Open Lineage on the cell to see why"]; add("error", e, "bad", t[0] + " (#" + e + ")", t[1] + "." + (down ? " " + many(down, "other cell shows", "other cells show") + " an error only because of cells like " + (by[e].length === 1 ? "this" : "these") + "." : ""), by[e]) });
    if (down && !Object.keys(by).length && !loops.length) add("error", "FROM", "bad", "Errors that come from another sheet", "The cells these formulas use show an error. Fix those first.", errs.slice(0, 200));
    /* spaces and numbers kept as text */
    var sp = [], tx = []; cells.forEach(function (i) { var t = raw(ns, i); if (typeof t !== "string" || t[0] === "=") return; if (/^\s|\s$|\S {2,}\S/.test(t)) sp.push(i); if (!NUMTX.test(t) || typeof val(ns, i) === "number") return; var b = t.replace(/^\s*'\s*/, "").trim(); if (b !== t && !isNaN(b) || isNaN(b)) { var d = b.replace(/\D/g, ""), p = E.parseRef(i), hd = tab && p.c >= g.c0 && p.c <= g.c1 ? heads[p.c - g.c0] : ""; if (p.r === g.r0 && tab || /^0\d/.test(b) || d.length > 10 || IDS.test(hd)) return; tx.push(i) } });
    var numOf = function (t) { var p = /%\s*$/.test(t), n = +t.replace(/[^\d.+-]/g, ""); return String(p ? +(n / 100).toPrecision(12) : n) };
    add("text", null, "warn", "Numbers kept as text", "Sums and charts skip them.", tx, { safe: 1, fix: "Turn into numbers", run: function () { return tx.map(function (i) { return [i, numOf(raw(ns, i))] }) } });
    var isTx = {}; tx.forEach(function (i) { isTx[i] = 1 }); sp = sp.filter(function (i) { return !isTx[i] });
    add("space", null, "note", "Extra spaces", "“Pune ” and “Pune” count as two different things.", sp, { safe: 1, fix: "Remove the spaces", run: function () { return sp.map(function (i) { return [i, raw(ns, i).trim().replace(/ {2,}/g, " ")] }) } });
    var rl = []; cells.forEach(function (i) { var k = sh.cells[i]; if (!k.dv || isF(ns, i)) return; S._dvCell = i; if (S.dvCheck(k.dv, k.raw)) rl.push(i) }); add("rule", null, "warn", "Values that break the cell’s own rule", "These cells only allow certain values, but hold something else.", rl);
    if (!tab) return finish();
    /* headings */
    var seenH = {}, dh = [], bh = []; heads.forEach(function (h, i) { var id = E.cellId(g.c0 + i, g.r0), k = h.toLowerCase(); if (!h) bh.push(id); else if (seenH[k]) dh.push(id); seenH[k] = 1 });
    add("heads", null, "warn", "Missing or repeated column names", "Filters, charts and formulas by name need every column to have its own name.", bh.concat(dh), { fix: "Give them names", run: function () { var used = Object.assign({}, seenH); return bh.map(function (i) { return [i, "Column " + i.replace(/\d+/, "")] }).concat(dh.map(function (i) { var b = String(raw(ns, i)).trim(), n = 2; while (used[(b + " " + n).toLowerCase()]) n++; used[(b + " " + n).toLowerCase()] = 1; return [i, b + " " + n] })) } });
    /* repeated rows */
    var seen = new Map, dup = []; for (r = first; r <= last; r++) { var k = [], some = 0; for (c = g.c0; c <= g.c1; c++) { var t = R(c, r); if (typeof t === "string" && t[0] === "=") { t = val(ns, E.cellId(c, r)); if (t && typeof t === "object") t = "#" } else if (t !== "") some++; k.push(String(t).trim().toLowerCase()) } if (some < 2) continue; k = JSON.stringify(k); if (seen.has(k)) dup.push(r); else seen.set(k, r) }
    add("dup", null, "warn", "Repeated rows", "Every value is the same as in an earlier row, so totals may count it twice.", dup.map(function (x) { return E.cellId(g.c0, x) }), { rows: dup, fix: "Delete the repeats", run: function () { return { rows: dup } } });
    var isDup = {}; dup.forEach(function (x) { isDup[x] = 1 });
    heads.forEach(function (h, ci) {
      var c = g.c0 + ci, r, L1 = E.colName(c), H = h || "Column " + L1, col = [], fs = {}, fn = 0, blank = [], nums = [], txt = []; for (r = first; r <= last; r++) { var i = E.cellId(c, r), t = R(c, r); if (t === "") { blank.push(i); continue } if (typeof t === "string" && t[0] === "=") { fn++; var q = sig(t, r); (fs[q] = fs[q] || []).push(r); continue } var v = typeof t === "number" ? t : val(ns, i); if (typeof v === "number" && !isTx[i]) nums.push([v, i]); else txt.push([String(t), i]); }
      var filled = rows - blank.length, best = Object.keys(fs).sort(function (a, b) { return fs[b].length - fs[a].length })[0];
      /* one formula all the way down */
      if (best && fs[best].length >= 3 && fs[best].length >= rows * .6 && fs[best].length < rows) { var off = []; for (r = first; r <= last; r++) if (fs[best].indexOf(r) < 0) { var rowUsed = false; for (var z = g.c0; z <= g.c1; z++) if (z !== c && R(z, r) !== "") rowUsed = true; if (rowUsed) off.push(r) } if (off.length === 1 && off[0] === first && isF(ns, E.cellId(c, first))) off = []; add("formula", L1, "warn", "“" + H + "” is not worked out the same way in every row", "Most rows use the same formula. " + (off.length === 1 ? "This row has" : "These rows have") + " a typed value, a different formula or nothing.", off.map(function (x) { return E.cellId(c, x) }), { fix: "Use the same formula", run: function () { return off.map(function (x) { var src = fs[best].reduce(function (a, b) { return Math.abs(b - x) < Math.abs(a - x) ? b : a }); return [E.cellId(c, x), E.shiftFormula(R(c, src), 0, x - src)] }) } }) }
      else if (!fn && blank.length && filled >= rows * .8 && rows >= 5) add("blank", L1, "note", "“" + H + "” has gaps", many(blank.length, "row has", "rows have") + " nothing here, while the others do.", blank);
      if (fn) return;
      /* dates */
      var iso = txt.filter(function (x) { return /^\d{4}-\d\d?-\d\d?/.test(x[0]) }), notReal = iso.filter(function (x) { return !realDate(x[0]) }), isD = iso.length >= 3 && iso.length >= filled * .6;
      if (isD) { var bd = notReal.concat(txt.filter(function (x) { return !/^\d{4}-\d\d?-\d\d?/.test(x[0]) }), nums).map(function (x) { return x[1] }); add("dates", L1, "warn", "“" + H + "” holds something that is not a date", "Calendar, Timeline and date sums leave these out.", bd) }
      else if (nums.length && txt.length && filled > 4) { var less = nums.length < txt.length ? nums : txt, ltx = less.filter(function (x) { return !isTx[x[1]] && !/^(-|–|n\/?a|nil|none)$/i.test(x[0]) }); if (ltx.length && ltx.length / filled < .3) add("mixed", L1, "warn", "“" + H + "” mixes numbers and words", "Nearly every row holds " + (less === txt ? "a number" : "words") + ", but not " + (ltx.length === 1 ? "this one" : "these") + ".", ltx.map(function (x) { return x[1] })) }
      /* the same thing spelled in two ways, repeated IDs */
      if (txt.length >= 4 && !isD) {
        var g1 = {}, ex = {}; txt.forEach(function (x) { var b = x[0].trim().replace(/\s+/g, " "), k = b.toLowerCase(); (g1[k] = g1[k] || {}); (g1[k][b] = g1[k][b] || []).push(x[1]) }); var ks = Object.keys(g1), idc = IDS.test(H) && !nums.length;
        if (ks.length <= Math.max(3, txt.length * .5) && ks.length <= 80) {
          var fx = []; ks.forEach(function (k) { var v = Object.keys(g1[k]).sort(function (a, b) { return g1[k][b].length - g1[k][a].length || (b[0] !== b[0].toLowerCase()) - (a[0] !== a[0].toLowerCase()) || (a === a.toUpperCase()) - (b === b.toUpperCase()) }); v.slice(1).forEach(function (y) { g1[k][y].forEach(function (i) { fx.push([i, v[0]]) }) }) });
          add("variant", L1, "warn", "“" + H + "” writes the same thing in two ways", "Only capitals differ: " + fx.slice(0, 3).map(function (x) { return "“" + String(raw(ns, x[0])).trim() + "” and “" + x[1] + "”" }).filter(function (x, i, a) { return a.indexOf(x) === i }).join(", ") + ".", fx.map(function (x) { return x[0] }), { safe: 1, fix: "Write them the same", run: function () { return fx } });
          var ty = [], cnt = function (k) { return Object.keys(g1[k]).reduce(function (a, b) { return a + g1[k][b].length }, 0) }; ks.forEach(function (k) { if (k.length < 5 || /\d/.test(k) || cnt(k) > 1) return; var m = ks.filter(function (o) { return cnt(o) >= 3 && near(k, o) })[0]; if (m) { var rt = Object.keys(g1[m]).sort(function (a, b) { return g1[m][b].length - g1[m][a].length })[0]; g1[k][Object.keys(g1[k])[0]].forEach(function (i) { ty.push([i, rt]) }) } });
          add("typo", L1, "note", "“" + H + "” may have a spelling slip", ty.slice(0, 3).map(function (x) { return "“" + String(raw(ns, x[0])).trim() + "” looks like “" + x[1] + "”" }).join(", ") + ".", ty.map(function (x) { return x[0] }), { fix: "Correct the spelling", run: function () { return ty } });
        }
        if (idc && ks.length >= txt.length * .8 && ks.length < txt.length) { var rp = []; ks.forEach(function (k) { var l = [].concat.apply([], Object.keys(g1[k]).map(function (y) { return g1[k][y] })).filter(function (i) { return !isDup[E.parseRef(i).r] }); if (l.length > 1) rp = rp.concat(l.slice(1)) }); add("ids", L1, "warn", "“" + H + "” is used twice", "Each row should have its own, or lookups find the wrong row.", rp) }
      }
      if (nums.length >= 8 && !IDS.test(H)) { var s1 = nums.map(function (x) { return x[0] }).sort(function (a, b) { return a - b }), a1 = pct(s1, .25), b1 = pct(s1, .75), wd = 3 * (b1 - a1); if (wd > 0) add("odd", L1, "note", "“" + H + "” has unusual values", "Far from the rest, which mostly lie between " + look(a1) + " and " + look(b1) + ". They may be right; just look.", nums.filter(function (x) { return x[0] < a1 - wd || x[0] > b1 + wd }).map(function (x) { return x[1] })) }
    });
    /* totals that stop too early */
    if (tot < Infinity) { var sf = []; for (r = tot; r <= g.r1; r++) for (c = g.c0; c <= g.c1; c++) { var ff = R(c, r); if (typeof ff !== "string" || ff[0] !== "=") continue; groups(ns, ff).forEach(function (q) { if (q.s === ns && q.c1 === c && q.c2 === c && !q.one && q.r1 <= first + 1 && q.r1 >= g.r0 && q.r2 < last && q.r2 >= first) { var left = 0; for (var z = q.r2 + 1; z <= last; z++) if (R(c, z) !== "") left++; if (left) sf.push([E.cellId(c, r), ff.replace(new RegExp("(\\$?" + E.colName(c) + "\\$?" + (q.r1 + 1) + ":\\$?" + E.colName(c) + "\\$?)" + (q.r2 + 1) + "(?!\\d)", "gi"), "$1" + (last + 1))]) } }) } add("sum", null, "bad", "A total leaves out rows", "The formula stops before the last row, so the answer is too small.", sf.map(function (x) { return x[0] }), { safe: 1, fix: "Include every row", run: function () { return sf } }) }
    return finish();
    function finish() {
      var ig = S.workbook.healthIgnore && S.workbook.healthIgnore[ns] || [], size = Math.max(rows, 10), pen = 0, live = out.filter(function (x) { return ig.indexOf(x.id) < 0 }), rank = { bad: 0, warn: 1, note: 2 };
      live.forEach(function (x) { pen += W[x.kind] * (.4 + .6 * Math.min(1, x.cells.length / size * 5)) }); live.sort(function (a, b) { return rank[a.level] - rank[b.level] || W[b.kind] - W[a.kind] });
      return { sheet: ns, issues: live, ignored: out.filter(function (x) { return ig.indexOf(x.id) >= 0 }), score: live.length ? Math.max(0, Math.min(99, Math.round(100 - pen))) : 100, rows: rows, cols: g.c1 - g.c0 + 1, cells: cells.length, formulas: cells.filter(function (i) { return isF(ns, i) }).length, table: tab, region: g };
    }
  }
  var last1 = {};
  function check(n) { var k = S._dataEpoch || 0, c = last1[n]; if (c && c.k === k && c.sh === S.workbook.sheets[n]) return c.r; var r = survey(n); last1[n] = { k: k, sh: S.workbook.sheets[n], r: r }; return r }
  L.check = check; L.fresh = function () { last1 = {} };
  function beside(n, r, g) { var cs = S.workbook.sheets[n].cells; for (var id in cs) { var p = E.parseRef(id); if (p && p.r === r && (p.c < g.c0 || p.c > g.c1) && raw(n, id) !== "") return true } return false }
  /* repairs the chosen problems; returns how many cells or rows changed */
  L.fix = function (n, ids) {
    var rep = check(n), todo = rep.issues.filter(function (x) { return x.run && (ids[0] === "all" ? x.safe : ids.indexOf(x.id) >= 0) }), sh = S.workbook.sheets[n], home = act(), count = 0; if (!todo.length) return { fixed: 0 };
    if (sh.protect) fail("“" + n + "” is protected. Remove the protection first."); todo.sort(function (a, b) { return (a.kind === "dup") - (b.kind === "dup") });
    var del = todo.filter(function (x) { return x.kind === "dup" })[0]; if (del) { var bad = del.rows.filter(function (r) { return beside(n, r, rep.region) })[0]; if (bad !== undefined) fail("Row " + (bad + 1) + " also holds something beside the table, so it was not deleted. Move that first.") }
    V.once(function () {
      todo.forEach(function (x) { var w = x.run(); if (w.rows) { if (home !== n) S.switchSheet(n); w.rows.slice().sort(function (a, b) { return b - a }).forEach(function (r) { S.deleteRow(r); count++ }); if (home !== n) S.switchSheet(home); return } w.forEach(function (p) { var c = sh.cells[p[0]] || (sh.cells[p[0]] = { raw: "", fmt: {}, numfmt: "general" }); if (c.raw !== p[1]) { c.raw = p[1]; count++ } }) });
      S.scheduleSave(); S.renderAll();
    }); L.fresh(); return { fixed: count, what: todo.map(function (x) { return x.title }) };
  };
  L.ignore = function (n, id, on) { var w = S.workbook.healthIgnore || (S.workbook.healthIgnore = {}), l = (w[n] || []).filter(function (x) { return x !== id }); if (on) l.push(id); w[n] = l; S.scheduleSave(); L.fresh() };
  L.health = function (a) {
    a = a || {}; var names = a.all_sheets ? S.workbook.order.slice() : [act()], done = []; if (a.fix && a.fix.length) names.forEach(function (n) { var r = L.fix(n, a.fix); if (r.fixed) done.push({ sheet: n, changed: r.fixed, fixed: r.what }) });
    var res = names.map(function (n) { var r = check(n); return r.empty ? { sheet: n, empty: true } : { sheet: n, score: r.score, rows: r.rows, problems: r.issues.map(function (x) { return { id: x.id, level: { bad: "error", warn: "warning", note: "look" }[x.level], problem: x.title, about: x.why, count: x.cells.length, cells: x.cells.slice(0, 25), can_fix: x.run ? x.safe ? "yes, safe" : "yes: " + x.fix : "no" } }) } }); var o = a.all_sheets ? { sheets: res } : res[0]; if (a.fix) { o.repaired = done; var rest = [].concat.apply([], res.map(function (r) { return (r.problems || []).filter(function (p) { return /^yes: /.test(p.can_fix) }).map(function (p) { return p.id }) })).filter(function (x, i, l) { return l.indexOf(x) === i }); if (rest.length) o.next = "“all” leaves out repairs that delete rows or guess a value. If the user wants them, name them in fix: " + rest.join(", ") } return o;
  };
  var oldHealth = S.dataHealth; S.dataHealth = function (n) { var h = oldHealth(n); if (!h) return h; var c = check(n), r2 = c.table ? c.region.r0 + c.rows : Infinity; h.score = c.score; h.out = h.out.filter(function (i) { return E.parseRef(i).r <= r2 }); return h };

  L._ = { act: act, raw: raw, isF: isF, val: val, num: num, look: look, show: show, nameOf: nameOf, where: where, uses: uses, usedBy: usedBy, members: members, loop: loop, label: label, named: named, inputs: inputs, ranked: ranked, goals: goals, swing: swing, risk: risk, chance: chance, trial: trial, put: put, reader: reader, full: full, trim: trim, plain: plain, fail: fail };
})();
