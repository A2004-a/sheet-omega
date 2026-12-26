/* Column cache for range formulas. Each column used by a range is read once into typed arrays, edited cells are
   patched in place, and exact matches use an index. A function returns undefined to hand over to the normal version. */
(function (root) {
  "use strict";
  var E = root.AmiyoSheetEngine, H = E.fastHelpers, Err = E.FormulaError, S = null, store = new WeakMap(), DIRTY = 255;
  /* flags: 0 blank, 1 number, 2 text, 3 error, 4 ISO date text, 5 TRUE/FALSE, 6 other, 255 not evaluated yet */
  function ready(gv, sheet) {
    S = S || root.__AmiyoCtx; if (!S || !S.workbook || !S.evalCache) return null;
    while (gv.base) gv = gv.base; if (gv !== S.getValue) return null;
    var sh = S.workbook.sheets[sheet], k; if (!sh) return null;
    if (sheet === S.workbook.active && S.spillMap) for (k in S.spillMap) return null;
    if (sh.spillChildren) for (k in sh.spillChildren) return null;
    return sh;
  }
  function put(e, r, v) {
    var t = typeof v, f = 6;
    if (t === "number") { if (v === v) { e.f[r] = 1; e.n[r] = v; return } }
    else if (t === "string") f = H.ISO_RX.test(v) ? 4 : 2; else if (t === "boolean") f = 5; else if (v && v.error) f = 3;
    e.f[r] = f; (e.v || (e.v = []))[r] = v;
  }
  function build(sheet, sh, c, need) {
    var size = Math.max(sh.numRows || 0, need), e = { sheet: sheet, name: E.colName(c), size: size, n: new Float64Array(size), f: new Uint8Array(size), v: null, dirty: 0, ix: {}, seen: {} }, cells = sh.cells;
    for (var r = 0; r < size; r++) {
      var x = cells[e.name + (r + 1)], raw = x && x.raw; if (raw === undefined || raw === null || raw === "") continue;
      if (typeof raw === "number") { put(e, r, raw); continue }
      if (typeof raw === "string") {
        var ch = raw.charCodeAt(0);
        if (ch === 61) { e.f[r] = DIRTY; e.dirty++; continue }
        if (ch >= 48 && ch <= 57 || ch === 45) { var n = +raw; if (n === n) { e.f[r] = 1; e.n[r] = n; continue } }
        /* plain words; T, F, N, R and I can start TRUE, FALSE, NaN, Rs and INR */
        else if ((ch >= 65 && ch <= 90 || ch >= 97 && ch <= 122) && !/[tfnri]/i.test(raw[0])) { e.f[r] = 2; (e.v || (e.v = []))[r] = raw; continue }
      }
      put(e, r, S.getValue(sheet, e.name + (r + 1)));
    }
    return e;
  }
  function column(sheet, sh, c, r1, r2) {
    var m = store.get(S.evalCache); if (!m) store.set(S.evalCache, m = Object.create(null));
    var o = m[sheet] || (m[sheet] = Object.create(null)), k = E.colName(c), e = o[k]; if (!e || e.size <= r2) e = o[k] = build(sheet, sh, c, r2 + 1);
    if (e.dirty) for (var r = r1; r <= r2; r++) if (e.f[r] === DIRTY) {
      var id = k + (r + 1), x = sh.cells[id], raw = x && x.raw, v = raw === undefined || raw === null || raw === "" ? undefined : S.getValue(sheet, id);
      if (e.f[r] === DIRTY) { e.dirty--; if (v === undefined) e.f[r] = 0; else put(e, r, v) }
    }
    return e;
  }
  function touch(keys) {
    var ctx = root.__AmiyoCtx, m = ctx && store.get(ctx.evalCache); if (!m) return;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], b = k.lastIndexOf("!"), o = m[k.slice(0, b)]; if (!o) continue;
      var q = /^([A-Z]+)(\d+)$/.exec(k.slice(b + 1)); if (!q || !o[q[1]]) continue; var e = o[q[1]], r = q[2] - 1;
      if (r >= e.size) { delete o[q[1]]; continue } if (e.f[r] !== DIRTY) { e.f[r] = DIRTY; e.dirty++ } e.ix = {}; e.seen = {};
    }
  }
  function cols(b, gv) { var sh = ready(gv, b.sheet); if (!sh) return null; var o = []; for (var c = b.c1; c <= b.c2; c++) o.push(column(b.sheet, sh, c, b.r1, b.r2)); return o }
  /* one-column range */
  function strip(a, gv) { if (!a || !a.box || a.box.c1 !== a.box.c2) return null; var l = cols(a.box, gv); return l && { e: l[0], r1: a.box.r1, n: a.box.r2 - a.box.r1 + 1 } }

  /* An index is built the second time the same range is searched. */
  function index(x, kind, keyOf, all) {
    var e = x.e, k = kind + x.r1 + ":" + x.n; if (e.ix[k]) return e.ix[k]; if (!e.seen[k]) { e.seen[k] = 1; return null }
    var m = new Map; for (var i = 0; i < x.n; i++) { var r = x.r1 + i, f = e.f[r]; if (!f) continue; if (f === 5 && all) { [+e.v[r], "s" + e.v[r]].forEach(function (q) { var l = m.get(q); if (l) l.push(i); else m.set(q, [i]) }); continue } var q = keyOf(f, f === 1 ? e.n[r] : e.v[r]); if (q === undefined) continue; if (!all) { if (!m.has(q)) m.set(q, i) } else { var l = m.get(q); if (l) l.push(i); else m.set(q, [i]) } }
    return e.ix[k] = m;
  }
  function find(x, kind, keyOf, key) {
    var m = index(x, kind, keyOf), e = x.e; if (m) return m.has(key) ? m.get(key) : -1;
    for (var i = 0; i < x.n; i++) { var r = x.r1 + i, f = e.f[r]; if (f && keyOf(f, f === 1 ? e.n[r] : e.v[r]) === key) return i } return -1;
  }
  var lkKey = function (f, v) { return f === 1 ? v : f === 2 || f === 4 ? v === "" ? undefined : v.toLowerCase() : f === 5 ? (v ? "\u0001T" : "\u0001F") : undefined };
  var xlKey = function (f, v) { return f === 3 || f === 6 ? undefined : String(v).toLowerCase() };
  /* the row of val in x with MATCH rules; undefined means use the normal version */
  function match(x, val, mode) {
    var t = typeof val; if (val === "" || t !== "number" && t !== "string" && t !== "boolean" || val !== val) return undefined;
    if (mode === 0) { if (t === "string" && /[*?]/.test(val)) return undefined; return find(x, "l", lkKey, t === "number" ? val : t === "string" ? val.toLowerCase() : val ? "\u0001T" : "\u0001F") }
    var e = x.e, k = "s" + x.r1 + ":" + x.n, up = e.ix[k], i;
    if (up === undefined) { up = true; for (i = 0; i < x.n && up; i++) if (e.f[x.r1 + i] !== 1 || i && e.n[x.r1 + i] < e.n[x.r1 + i - 1]) up = false; e.ix[k] = up }
    if (up && t === "number" && mode === 1) { var lo = 0, hi = x.n; while (lo < hi) { var m = lo + hi >> 1; if (e.n[x.r1 + m] <= val) lo = m + 1; else hi = m } return lo - 1 }
    k = "a" + k; var keys = e.ix[k]; if (!keys) { keys = new Array(x.n); for (i = 0; i < x.n; i++) { var f = e.f[x.r1 + i]; keys[i] = !f || f === 3 || f === 6 ? "" : f === 1 ? e.n[x.r1 + i] : e.v[x.r1 + i] } e.ix[k] = keys }
    return H.lkFind(keys, val, mode);
  }

  /* criteria: a test per cell, plus an index key when it is a plain "equals" */
  var ciKey = function (f, v) { if (f === 1) return v; if (f === 5) return +v; if (f === 3 || f === 6 || v === "") return undefined; var n = Number(v); return n === n ? n : "s" + v.toLowerCase() };
  function criterion(c) {
    var t = typeof c; if (t !== "number" && t !== "string" && t !== "boolean") return null;
    var o = { blank: H.matchCriteria("", c), memo: new Map }, m = t === "number" ? null : /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)); if (t !== "number" && !m) return null;
    var op = m ? m[1] || "=" : "=", rhs = m ? m[2] : c, n = rhs === "" ? NaN : Number(rhs);
    if (op === "=" && rhs !== "" && (n === n || !/[*?~]/.test(rhs))) o.key = n === n ? n : "s" + rhs.toLowerCase();
    o.num = n === n ? { "=": function (v) { return v === n }, "<>": function (v) { return v !== n }, "<": function (v) { return v < n }, ">": function (v) { return v > n }, "<=": function (v) { return v <= n }, ">=": function (v) { return v >= n } }[op] : function (v) { return H.matchCriteria(v, c) };
    o.other = function (v) { if (typeof v !== "string") return H.matchCriteria(v, c); var r = o.memo.get(v); if (r === undefined) { r = H.matchCriteria(v, c); if (o.memo.size < 1e5) o.memo.set(v, r) } return r };
    return o;
  }
  /* calls hit(flag, value) for each matching row of base; false when the fast path does not apply */
  function scan(base, pairs, gv, hit) {
    var P = [], n = -1, i, j; for (i = 0; i < pairs.length; i++) { var x = strip(pairs[i][0], gv), c = x && criterion(pairs[i][1]); if (!c) return false; if (n < 0) n = x.n; else if (n !== x.n) return false; P.push({ x: x, c: c }) }
    if (!P.length) return false; var B = P[0].x;
    if (base) { if (!base.box) return false; var b = base.box; if (b.c1 !== b.c2) return false; if (b.r2 - b.r1 + 1 !== n) { if (pairs.length > 1 || !pairs.stretch) return false; b = { sheet: b.sheet, c1: b.c1, c2: b.c1, r1: b.r1, r2: b.r1 + n - 1 } } B = strip({ box: b }, gv); if (!B) return false }
    var rows = null; for (i = 0; i < P.length && !rows; i++) if (P[i].c.key !== undefined) { var m = index(P[i].x, "c", ciKey, true); if (m) { rows = m.get(P[i].c.key) || []; P.splice(i, 1); break } }
    var total = rows ? rows.length : n, be = B.e, br = B.r1;
    outer: for (i = 0; i < total; i++) {
      var k = rows ? rows[i] : i;
      for (j = 0; j < P.length; j++) { var e = P[j].x.e, r = P[j].x.r1 + k, f = e.f[r], q = P[j].c; if (!(f === 1 ? q.num(e.n[r]) : f === 0 ? q.blank : q.other(e.v[r]))) continue outer }
      r = br + k; f = be.f[r]; hit(f, f === 1 ? be.n[r] : f ? be.v[r] : "");
    }
    return true;
  }
  function pairsOf(a, i) { if ((a.length - i) % 2) return null; var p = []; for (; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return p }
  /* a criterion given as one cell */
  function plain(c, gv) { var b = c && c.box; if (!b) return c; return b.r1 === b.r2 && b.c1 === b.c2 ? gv(b.sheet, E.cellId(b.c1, b.r1)) : c }
  function agg(kind, single) {
    return function (a, gv) {
      var base = kind === "count" ? null : single ? a[2] || a[0] : a[0], pairs = single ? [[a[0], a[1]]] : pairsOf(a, kind === "count" ? 0 : 1); if (!pairs) return undefined; pairs.forEach(function (p) { p[1] = plain(p[1], gv) }); pairs.stretch = single;
      var n = 0, t = 0, best = null, ok = scan(base, pairs, gv, kind === "count" ? function () { n++ } : function (f, v) {
        if (f !== 1) { if (f === 0 || f === 3 || f === 6 || v === "") return; v = Number(v); if (v !== v) return }
        n++; t += v; if (best === null || (kind === "max" ? v > best : v < best)) best = v;
      });
      if (!ok) return undefined; if (kind === "avg") { if (!n) throw new Err("DIV0"); return t / n } return kind === "count" ? n : kind === "sum" ? t : best === null ? 0 : best;
    };
  }
  function tally(test) { return function (a, gv) { var L = []; for (var i = 0; i < a.length; i++) { var c = a[i] && a[i].box && cols(a[i].box, gv); if (!c) return undefined; L.push(c) } var n = 0; L.forEach(function (c, i) { var b = a[i].box; c.forEach(function (e) { for (var r = b.r1; r <= b.r2; r++) if (test(e.f[r], e, r)) n++ }) }); return n } }
  function at(b, r, c, gv) { return gv(b.sheet, E.cellId(b.c1 + c, b.r1 + r)) }
  var FAST = {
    COUNTIF: agg("count", true), SUMIF: agg("sum", true), AVERAGEIF: agg("avg", true), COUNTIFS: agg("count"), SUMIFS: agg("sum"), AVERAGEIFS: agg("avg"), MAXIFS: agg("max"), MINIFS: agg("min"),
    COUNT: tally(function (f) { return f === 1 || f === 4 }), COUNTA: tally(function (f) { return f !== 0 }), COUNTBLANK: tally(function (f, e, r) { return f === 0 || f === 2 && e.v[r] === "" }),
    MATCH: function (a, gv) { var m = a[2] === undefined ? 1 : Number(a[2]), x = strip(a[1], gv); if (!x || m !== m) return undefined; var i = match(x, a[0], m > 0 ? 1 : m < 0 ? -1 : 0); if (i === undefined) return i; if (i < 0) throw new Err("NA"); return i + 1 },
    XMATCH: function (a, gv) { if (a[2] || a[3] !== undefined && a[3] !== 1) return undefined; var x = strip(a[1], gv), i = x ? match(x, a[0], 0) : undefined; if (i === undefined) return i; if (i < 0) throw new Err("NA"); return i + 1 },
    VLOOKUP: function (a, gv) { var b = a[1] && a[1].box, k = Number(a[2]); if (!b || !(k >= 1) || a[3] && typeof a[3] === "object") return undefined; if (k > b.c2 - b.c1 + 1) throw new Err("REF"); var x = strip({ box: { sheet: b.sheet, c1: b.c1, c2: b.c1, r1: b.r1, r2: b.r2 } }, gv), i = x ? match(x, a[0], a[3] !== undefined && !H.truthy(a[3]) ? 0 : 1) : undefined; if (i === undefined) return i; if (i < 0) throw new Err("NA"); return at(b, i, Math.trunc(k) - 1, gv) },
    XLOOKUP: function (a, gv) {
      var t = typeof a[0], b = a[2] && a[2].box; if (!b || t !== "number" && t !== "string" || a[0] === "" || a[4] !== undefined && a[4] !== "" && a[4] !== 0 || a[5] !== undefined && a[5] !== "" && a[5] !== 1) return undefined;
      var x = strip(a[1], gv); if (!x || x.n < 2) return undefined; var i = find(x, "x", xlKey, String(a[0]).toLowerCase()); if (i < 0) { if (a[3] !== undefined) return a[3]; throw new Err("NA") } if (i > b.r2 - b.r1) throw new Err("NA");
      if (b.c1 === b.c2) return at(b, i, 0, gv); var row = []; for (var c = 0; c <= b.c2 - b.c1; c++) row.push(at(b, i, c, gv)); return [row];
    },
    INDEX: function (a, gv) { var b = a[0] && a[0].box, r = a[1], c = a[2]; if (!b || typeof r !== "number" || a.length > 3) return undefined; var h = b.r2 - b.r1 + 1, w = b.c2 - b.c1 + 1; if (c === undefined) { if (h === 1) { c = r; r = 1 } else if (w === 1) c = 1; else return undefined } if (typeof c !== "number") return undefined; r = Math.trunc(r); c = Math.trunc(c); if (!(r > 0 && c > 0)) return undefined; if (r > h || c > w) throw new Err("REF"); return at(b, r - 1, c - 1, gv) },
    ROWS: function (a) { var b = a[0] && a[0].box; return b ? b.r2 - b.r1 + 1 : undefined }, COLUMNS: function (a) { var b = a[0] && a[0].box; return b ? b.c2 - b.c1 + 1 : undefined },
    SUMPRODUCT: function (a, gv) {
      var L = [], b0 = a[0] && a[0].box, i, j, c, r; if (!b0) return undefined; var h = b0.r2 - b0.r1 + 1, w = b0.c2 - b0.c1 + 1;
      for (i = 0; i < a.length; i++) { var b = a[i] && a[i].box; if (!b || b.r2 - b.r1 + 1 !== h || b.c2 - b.c1 + 1 !== w) return undefined; var x = cols(b, gv); if (!x) return undefined; for (c = 0; c < w; c++) for (r = b.r1; r <= b.r2; r++) if (x[c].f[r] > 2) return undefined; L.push({ x: x, r: b.r1 }) }
      var t = 0; for (r = 0; r < h; r++) for (c = 0; c < w; c++) { var p = 1; for (j = 0; j < L.length; j++) { var e = L[j].x[c], q = L[j].r + r, v = e.f[q] === 1 ? e.n[q] : e.f[q] === 2 ? Number(e.v[q] === "" ? NaN : e.v[q]) || 0 : 0; p *= v } t += p } return t;
    }
  };
  /* appends the numbers of a range to out; false when the normal reader has to do it */
  FAST.nums = function (b, gv, out) {
    var L = cols(b, gv); if (!L) return false;
    for (var r = b.r1; r <= b.r2; r++) for (var c = 0; c < L.length; c++) { var e = L[c], f = e.f[r]; if (f === 1) out.push(e.n[r]); else if (f === 3) throw new Err(e.v[r].error); else if (f === 4) { out.push(H.dtSerial(e.v[r])); out.dates = (out.dates || 0) + 1 } }
    return true;
  };
  E.setFast(FAST); E.fastRanges = { on: function (v) { E.setFast(v === false ? null : FAST) }, touch: touch };
})(window);
