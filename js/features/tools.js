/* Solver, Advanced Filter, Analysis Tools and Fuzzy Join: dialogs, ribbon buttons and commands. */
(function (S) {
  "use strict";
  var E = S.Engine, U = S.studio, L = E.linalg, $ = U.$, esc = U.esc, fmt = U.fmt;
  function modal(id, title, body, open) {
    var m = document.createElement("div"); m.className = "modal-overlay st-modal"; m.id = id; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", title);
    m.innerHTML = '<div class="modal-dialog" style="max-width:660px"><div class="modal-head"><span class="modal-title">' + title + '</span><button type="button" class="modal-close" aria-label="Close">×</button></div><div class="modal-body">' + body + '<div class="st-out" id="' + id + 'Out"></div></div></div>';
    document.body.appendChild(m); var close = function () { m.style.display = "none" };
    m.querySelector(".modal-close").onclick = close; m.addEventListener("mousedown", function (e) { if (e.target === m) close() });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.style.display === "flex") { close(); e.stopPropagation() } }, true);
    return function () { m.style.display = "flex"; $(id + "Out").innerHTML = ""; if (open) open(); var i = m.querySelector("input,select"); if (i) i.focus() };
  }
  var field = function (l, id, ph, v) { return "<label>" + l + '<input id="' + id + '" class="tb-select" placeholder="' + esc(ph || "") + '" value="' + esc(v || "") + '"></label>' };
  var pick = function (l, id, o) { return "<label>" + l + '<select id="' + id + '" class="tb-select">' + o.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>" }).join("") + "</select></label>" };
  function selRange() { var a = E.parseRef(S.rangeAnchor), b = E.parseRef(S.rangeEnd); if (a.r === b.r && a.c === b.c) { var g = S.sql.region(S.workbook.sheets[U.act()]); if (g) { a = { r: g.r0, c: g.c0 }; b = { r: g.r1, c: g.c1 } } } return E.cellId(Math.min(a.c, b.c), Math.min(a.r, b.r)) + ":" + E.cellId(Math.max(a.c, b.c), Math.max(a.r, b.r)) }
  function box(s, what) { var p = String(s || "").toUpperCase().replace(/\$/g, "").trim().split(":"), a = E.parseRef(U.cellOf(p[0], what)), b = p[1] ? E.parseRef(U.cellOf(p[1], what)) : a; return { r0: Math.min(a.r, b.r), r1: Math.max(a.r, b.r), c0: Math.min(a.c, b.c), c1: Math.max(a.c, b.c) } }
  function read(b, name) { name = name || U.act(); var sh = S.workbook.sheets[name], o = [], g = S.sql.region(sh), end = g ? Math.min(b.r1, g.r1) : b.r1; for (var r = b.r0; r <= end; r++) { var row = []; for (var c = b.c0; c <= b.c1; c++) { var id = E.cellId(c, r), x = sh.cells[id], v = x && x.raw !== "" && x.raw !== undefined && x.raw !== null || sh.spillValues && sh.spillValues[id] !== undefined ? S.getValue(name, id) : null; row.push(v && v.error ? null : v === "" ? null : v) } o.push(row) } return o }

  /* ---------- Solver ---------- */
  /* maximise c·x, rows {a, op, b}, x >= 0. Two-phase simplex with Bland's rule. */
  function simplex(c, rows) {
    var n = c.length, m = rows.length, slack = 0, art = 0; rows = rows.map(function (r) { return r.b < 0 ? { a: r.a.map(function (v) { return -v }), op: { "<=": ">=", ">=": "<=", "=": "=" }[r.op], b: -r.b } : r });
    rows.forEach(function (r) { if (r.op !== "=") slack++; if (r.op !== "<=") art++ });
    var N = n + slack + art, t = [], basis = [], s = n, a = n + slack;
    rows.forEach(function (r) { var x = r.a.concat(new Array(slack + art + 1).fill(0)); x[N] = r.b; if (r.op === "<=") { x[s] = 1; basis.push(s++) } else { if (r.op === ">=") x[s++] = -1; x[a] = 1; basis.push(a++) } t.push(x) });
    function go(cost, lim) {
      var z = new Array(N + 1).fill(0), i, j; for (j = 0; j <= N; j++) { z[j] = j < N ? -cost[j] : 0; for (i = 0; i < m; i++) z[j] += cost[basis[i]] * t[i][j] }
      for (var it = 0; it < 20000; it++) {
        var e = -1; for (j = 0; j < lim; j++) if (z[j] < -1e-9) { e = j; break } if (e < 0) return z[N];
        var l = -1, best = Infinity; for (i = 0; i < m; i++) if (t[i][e] > 1e-9) { var q = t[i][N] / t[i][e]; if (q < best - 1e-12 || q < best + 1e-12 && basis[i] < basis[l]) { best = q; l = i } } if (l < 0) return Infinity;
        var p = t[l][e]; for (j = 0; j <= N; j++) t[l][j] /= p; for (i = 0; i < m; i++) if (i !== l && t[i][e]) { p = t[i][e]; for (j = 0; j <= N; j++) t[i][j] -= p * t[l][j] } p = z[e]; for (j = 0; j <= N; j++) z[j] -= p * t[l][j]; basis[l] = e;
      }
      throw new Error("The solver ran out of steps");
    }
    if (art) { var c1 = new Array(N).fill(0); for (var j = n + slack; j < N; j++) c1[j] = -1; if (go(c1, N) < -1e-7) return { status: "infeasible" }; for (var i = 0; i < m; i++) if (basis[i] >= n + slack) for (j = 0; j < n + slack; j++) if (Math.abs(t[i][j]) > 1e-9) { var p = t[i][j]; t[i] = t[i].map(function (v) { return v / p }); for (var k = 0; k < m; k++) if (k !== i && t[k][j]) { var f = t[k][j]; t[k] = t[k].map(function (v, q) { return v - f * t[i][q] }) } basis[i] = j; break } }
    var v = go(c.concat(new Array(slack + art).fill(0)), n + slack); if (v === Infinity) return { status: "unbounded" };
    var x = new Array(n).fill(0); basis.forEach(function (b, i) { if (b < n) x[b] = t[i][N] }); return { status: "ok", x: x, v: v };
  }
  function integer(c, rows, ints) {
    var best = null, st = [[]], n = 0, t0 = performance.now(), top = null;
    while (st.length) {
      if (++n > 4000 || performance.now() - t0 > 8000) { if (best) best.partial = true; else throw new Error("No whole-number answer found in the time allowed"); break }
      var add = st.pop(), r = simplex(c, rows.concat(add)); if (!top) { top = r; if (r.status !== "ok") return r } if (r.status !== "ok" || best && r.v <= best.v + 1e-7) continue;
      var k = -1, w = 1e-6; ints.forEach(function (i) { var d = Math.abs(r.x[i] - Math.round(r.x[i])); if (d > w) { w = d; k = i } });
      if (k < 0) { ints.forEach(function (i) { r.x[i] = Math.round(r.x[i]) }); best = r; continue }
      var a = c.map(function (_, i) { return i === k ? 1 : 0 }), f = Math.floor(r.x[k]); st.push(add.concat([{ a: a, op: ">=", b: f + 1 }]), add.concat([{ a: a, op: "<=", b: f }]));
    }
    return best || { status: "infeasible" };
  }
  /* Nelder–Mead from several starts, with a growing penalty for broken limits */
  function curved(f, pen, x0, whole) {
    var n = x0.length, best = null, t0 = performance.now(), snap = function (x) { return x.map(function (v, i) { return whole[i] ? Math.round(v) : v }) };
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647 };
    for (var s = 0; s < 14 && performance.now() - t0 < 6000; s++) {
      var x = x0.map(function (v) { return s ? (Math.abs(v) + 1) * (rnd() * 4 - (s % 2 ? 0 : 2)) : v });
      for (var mu = 10; mu <= 1e9; mu *= 100) {
        var g = function (y) { y = snap(y); var v = f(y), p = pen(y); return isFinite(v) && isFinite(p) ? v + mu * p : 1e300 }, P = [x].concat(x.map(function (v, i) { var y = x.slice(); y[i] += Math.max(whole[i] ? 2 : .05, Math.abs(v) * .15); return y })).map(function (y) { return [g(y), y] });
        for (var it = 0; it < 250 * n; it++) {
          P.sort(function (a, b) { return a[0] - b[0] }); if (Math.abs(P[n][0] - P[0][0]) <= 1e-13 * (Math.abs(P[0][0]) + 1e-13) && Math.max.apply(null, P[n][1].map(function (v, i) { return Math.abs(v - P[0][1][i]) })) < 1e-9 * (1 + Math.abs(P[0][1][0]))) break;
          var c = x.map(function (_, i) { var q = 0; for (var k = 0; k < n; k++) q += P[k][1][i]; return q / n }), at = function (h) { var y = c.map(function (v, i) { return v + h * (P[n][1][i] - v) }); return [g(y), y] }, r = at(-1);
          if (r[0] < P[0][0]) { var e = at(-2); P[n] = e[0] < r[0] ? e : r } else if (r[0] < P[n - 1][0]) P[n] = r; else { var q = r[0] < P[n][0] ? at(-.5) : at(.5); if (q[0] < Math.min(r[0], P[n][0])) P[n] = q; else for (var k = 1; k <= n; k++) { var y = P[k][1].map(function (v, i) { return (v + P[0][1][i]) / 2 }); P[k] = [g(y), y] } }
        }
        x = P.sort(function (a, b) { return a[0] - b[0] })[0][1];
      }
      x = snap(x); var bad = pen(x), v = f(x); if (isFinite(v) && bad < 1e-7 && (!best || v < best.v)) best = { x: x, v: v, status: "ok" };
    }
    if (best) for (s = 4; s < 10; s++) { x = best.x.map(function (v) { return +v.toPrecision(s) }); v = f(x); if (pen(x) < 1e-18 && v <= best.v + 1e-7 * (1 + Math.abs(best.v))) { best.x = x; best.v = v; break } }
    return best || { status: "infeasible" };
  }
  function parseLimits(txt) {
    return txt.split(/\n|;/).map(function (l) { return l.trim() }).filter(Boolean).map(function (l) {
      var m = /^(\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?)\s*(<=|>=|=<|=>|=|≤|≥|\bint\b|\bwhole\b|\bbin\b)\s*(.*)$/i.exec(l); if (!m) throw new Error("Limit not understood: “" + l + "”. Use B4 <= 100, B4 >= C4 or B1:B3 int");
      var ids = U.cellsOf(m[1], "Limit"), op = { "≤": "<=", "≥": ">=", "=<": "<=", "=>": ">=" }[m[2]] || m[2].toLowerCase(); if (/int|whole|bin/.test(op)) return { ids: ids, op: op === "bin" ? "bin" : "int" };
      var rhs = m[3].trim(); if (!rhs) throw new Error("Missing the limit in “" + l + "”"); if (!isNaN(rhs)) return { ids: ids, op: op, b: ids.map(function () { return Number(rhs) }) };
      var rs = U.cellsOf(rhs, "Limit"); if (rs.length !== 1 && rs.length !== ids.length) throw new Error("Both sides of “" + l + "” need the same number of cells"); return { ids: ids, op: op, r: ids.map(function (_, i) { return rs[rs.length === 1 ? 0 : i] }) };
    });
  }
  function solver(o) {
    var vars = U.cellsOf(o.vars, "Changing cells"), goal = U.cellOf(o.goal, "Goal cell"), lim = parseLimits(o.limits || ""), n = vars.length, whole = vars.map(function () { return false }), rows = [], sgn = o.mode === "min" ? -1 : 1;
    if (n > 200) throw new Error("Use at most 200 changing cells"); if (String(S.getCell(goal).raw || "")[0] !== "=") throw new Error(goal + " has no formula");
    lim.forEach(function (l) { l.ids.forEach(function (id, i) { if (l.op === "int" || l.op === "bin") { var k = vars.indexOf(id); if (k < 0) throw new Error(id + " is not a changing cell"); whole[k] = true; if (l.op === "bin") rows.push({ id: id, op: "<=", b: 1 }); return } rows.push({ id: id, op: l.op, b: l.b ? l.b[i] : 0, r: l.r && l.r[i] }) }) });
    var now = vars.map(function (id) { return Number(S.getValue(U.act(), id)) || 0 }), t0 = performance.now();
    return U.sandbox(function (set, get) {
      var ev = function (x) { x.forEach(function (v, i) { set(vars[i], v) }); return [get(goal)].concat(rows.map(function (r) { return get(r.id) - (r.r ? get(r.r) : r.b) })) };
      var z = ev(vars.map(function () { return 0 })), cf = vars.map(function (_, i) { return ev(vars.map(function (_, j) { return i === j ? 1 : 0 })).map(function (v, k) { return v - z[k] }) });
      var linear = z.every(isFinite) && [3.7, 11.3].every(function (h) { var x = vars.map(function (_, i) { return h + (i * 5) % 7 }), a = ev(x); return a.every(function (v, k) { var p = z[k]; for (var i = 0; i < n; i++) p += cf[i][k] * x[i]; return Math.abs(p - v) <= 1e-7 * (1 + Math.abs(v)) }) }), res, how;
      if (linear && o.mode !== "value") {
        /* a free variable is split into two that cannot go below zero */
        var free = !o.nonneg, C = [], ints = []; for (var i = 0; i < n; i++) { C.push(sgn * cf[i][0]); if (whole[i]) ints.push(i) } if (free) C = C.concat(C.map(function (v) { return -v }));
        var R = rows.map(function (r, k) { var a = cf.map(function (c) { return c[k + 1] }); return { a: free ? a.concat(a.map(function (v) { return -v })) : a, op: r.op, b: -z[k + 1] } });
        if (free && ints.length) ints = ints.concat(ints.map(function (i) { return i + n })); res = ints.length ? integer(C, R, ints) : simplex(C, R); how = ints.length ? "Whole-number linear" : "Linear (simplex)"; if (res.x && free) res.x = res.x.slice(0, n).map(function (v, i) { return v - res.x[i + n] });
      } else {
        if (n > 12) throw new Error("Curved problems can have at most 12 changing cells"); how = "Curved (several starts)";
        var tgt = Number(o.value), last = "", lv = null, both = function (x) { var k = x.join(); if (k !== last) { last = k; lv = ev(x) } return lv };
        res = curved(function (x) { var v = both(x)[0]; return o.mode === "value" ? (v - tgt) * (v - tgt) : -sgn * v }, function (x) { var e = both(x), p = 0; rows.forEach(function (r, k) { var d = e[k + 1], q = r.op === "<=" ? Math.max(0, d) : r.op === ">=" ? Math.max(0, -d) : d; p += q * q }); if (o.nonneg) x.forEach(function (v) { if (v < 0) p += v * v }); return p }, now, whole);
        if (o.mode === "value" && res.status === "ok" && res.v > 1e-6 * (1 + tgt * tgt)) res = { status: "infeasible" };
      }
      if (res.status !== "ok") return { status: res.status, how: how };
      var x = res.x.map(function (v) { var r = Math.round(v); return Math.abs(v - r) < 1e-7 ? r : +v.toPrecision(10) }), e = ev(x);
      return { status: "ok", how: how, partial: res.partial, vars: vars, now: now, x: x, goal: goal, value: e[0], ms: performance.now() - t0, limits: rows.map(function (r, k) { var rhs = r.r ? get(r.r) : r.b; return [r.id, r.op + " " + fmt(rhs) + (r.r ? " (" + r.r + ")" : ""), get(r.id), Math.abs(e[k + 1]) < 1e-6 ? "at the limit" : fmt(Math.abs(e[k + 1])) + " spare"] }) };
    });
  }
  S.solver = solver;
  var openSolver = modal("solverModal", "Solver", '<p class="st-dim">Finds the best input values within the limits you set.</p><div class="st-form">' + field("Goal cell (a formula)", "svGoal", "B6") + pick("Aim", "svMode", [["max", "Highest"], ["min", "Lowest"], ["value", "This value"]]) + field("Value", "svVal", "only for “This value”") + field("Changing cells", "svVars", "B2:B3") + '</div><label class="st-lab">Limits, one per line<textarea id="svLim" class="tb-select" rows="4" placeholder="B4 &lt;= 100&#10;B5 &lt;= C5&#10;B2:B3 int"></textarea></label><label class="st-chk"><input type="checkbox" id="svPos" checked> Changing cells cannot go below zero</label><div class="st-row"><button type="button" class="tb-btn primary" id="svRun">Solve</button></div>', function () { var s = S.workbook.solver; if (s && s.sheet === U.act()) { $("svGoal").value = s.goal; $("svVars").value = s.vars; $("svLim").value = s.limits; $("svMode").value = s.mode; $("svVal").value = s.value } else if (String(S.getCell(S.selected).raw || "")[0] === "=") $("svGoal").value = S.selected });
  U.on("svRun", U.guard($("solverModalOut"), function () {
    var o = { goal: $("svGoal").value, mode: $("svMode").value, value: $("svVal").value, vars: $("svVars").value, limits: $("svLim").value, nonneg: $("svPos").checked }; if (o.mode === "value" && (o.value === "" || isNaN(o.value))) throw new Error("Enter the value to reach");
    var r = solver(o), out = $("solverModalOut"); S.workbook.solver = { sheet: U.act(), goal: o.goal, vars: o.vars, limits: o.limits, mode: o.mode, value: o.value };
    if (r.status !== "ok") { U.show(out, '<div class="st-err">' + (r.status === "unbounded" ? "The goal can grow without end. Add a limit." : "No values meet all the limits.") + "</div>"); return }
    U.show(out, "<div><b>" + r.goal + " = " + fmt(r.value) + '</b> <span class="st-dim">' + r.how + ", " + Math.round(r.ms) + " ms" + (r.partial ? ", best found in the time allowed" : "") + "</span></div>" + U.table(["Cell", "Before", "Best"], r.vars.map(function (v, i) { return [v, r.now[i], r.x[i]] })) + (r.limits.length ? U.table(["Limit on", "Rule", "Result", "Room left"], r.limits) : "") + '<div class="st-row"><button type="button" class="tb-btn primary" id="svKeep">Put them in the sheet</button><button type="button" class="tb-btn" id="svRep">Report on a new sheet</button></div>');
    U.on("svKeep", function () { var m = {}; r.vars.forEach(function (v, i) { m[v] = r.x[i] }); U.write(m); $("solverModal").style.display = "none"; U.toast("Solver values are in the sheet. Undo brings the old ones back.", "success") });
    U.on("svRep", function () { U.toSheet("Solver Report", [["Goal", r.goal, r.value], [], ["Cell", "Before", "Best"]].concat(r.vars.map(function (v, i) { return [v, r.now[i], r.x[i]] }), [[], ["Limit on", "Rule", "Result", "Room left"]], r.limits)); $("solverModal").style.display = "none" });
  }));

  /* ---------- Advanced filter ---------- */
  /* criteria: same headers on top; cells in one row must all match, any row may match */
  function advFilter(data, crit, unique) {
    var head = data[0].map(function (h) { return String(h === null ? "" : h).trim().toLowerCase() }), cols = crit[0].map(function (h) { var k = String(h === null ? "" : h).trim().toLowerCase(), i = head.indexOf(k); if (k && i < 0) throw new Error("“" + h + "” in the criteria is not a column of the list"); return i });
    var sets = crit.slice(1).map(function (r) { return r.map(function (v, i) { return v === null || cols[i] < 0 ? null : test(cols[i], v) }).filter(Boolean) }).filter(function (r) { return r.length }), seen = new Set, out = [];
    function test(i, v) {
      var m = /^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(String(v)), op = m[1] || "", x = m[2].trim(), n = x === "" ? NaN : Number(x), rx = new RegExp("^" + x.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + (op ? "$" : ""), "i");
      return function (r) { var c = r[i]; if (op === "<" || op === ">" || op === "<=" || op === ">=") { if (c === null) return false; if (n === n && typeof c !== "number") return false; var k = S.sql.cmp(c, n === n ? n : x); return op === "<" ? k < 0 : op === ">" ? k > 0 : op === "<=" ? k <= 0 : k >= 0 } var eq = n === n && typeof c === "number" ? c === n : x === "" ? c === null : c !== null && rx.test(String(c)); return op === "<>" ? !eq : eq };
    }
    for (var k = 1; k < data.length; k++) { var r = data[k]; if (r.every(function (v) { return v === null })) continue; if (sets.length && !sets.some(function (s) { return s.every(function (f) { return f(r) }) })) continue; if (unique) { var key = JSON.stringify(r); if (seen.has(key)) continue; seen.add(key) } out.push(k) } return out;
  }
  S.advFilter = advFilter;
  var openFilter = modal("advFilterModal", "Advanced Filter", '<p class="st-dim">Put column names above your conditions. Conditions in one row must all be true. Each further row is another way to match. Use &gt;, &lt;, &lt;&gt;, * and ?.</p><div class="st-form">' + field("List", "afList", "A1:F200") + field("Criteria range", "afCrit", "H1:I3") + pick("Result", "afTo", [["sheet", "Copy to a new sheet"], ["here", "Copy to a cell"], ["hide", "Hide the other rows"]]) + field("Copy to", "afDest", "K1") + '</div><label class="st-chk"><input type="checkbox" id="afUniq"> Unique rows only</label><div class="st-row"><button type="button" class="tb-btn primary" id="afRun">Filter</button><button type="button" class="tb-btn" id="afAll">Show all rows</button></div>', function () { $("afList").value = selRange() });
function hideOthers(from, to, keep) { var h = S.workbook.sheets[U.act()].hiddenRows || {}, k = new Set(keep), l = [], r; S.pushUndo(); for (r = from; r <= to; r++) { delete h[r]; if (!k.has(r)) l.push(r) } if (l.length) S.hideRows(l); else S.unhideRows(from, to) }
  U.on("afAll", U.guard($("advFilterModalOut"), function () { var b = box($("afList").value, "List"); S.unhideRows(b.r0, Math.min(b.r1, S.numRows - 1)); $("advFilterModalOut").innerHTML = "" }));
  U.on("afRun", U.guard($("advFilterModalOut"), function () {
    var b = box($("afList").value, "List"), data = read(b), crit = $("afCrit").value.trim() ? read(box($("afCrit").value, "Criteria range")) : [[]], hit = advFilter(data, crit, $("afUniq").checked), to = $("afTo").value, rows = [data[0]].concat(hit.map(function (i) { return data[i] })), done = $("advFilterModalOut");
    if (!hit.length) { U.show(done, '<div class="st-err">No rows match.</div>'); return }
    if (to === "sheet") { U.toSheet("Filtered", rows); $("advFilterModal").style.display = "none"; return }
    if (to === "here") { var d = E.parseRef(U.cellOf($("afDest").value, "Copy to")), map = {}, full = 0; rows.forEach(function (r, i) { r.forEach(function (v, j) { var id = E.cellId(d.c + j, d.r + i), x = S.workbook.sheets[U.act()].cells[id]; if (x && x.raw !== undefined && x.raw !== "" && x.raw !== null) full++; map[id] = v === null ? "" : v }) }); if (full && !confirm(full + " cells there already have content. Replace them?")) return; U.write(map) }
    else hideOthers(b.r0 + 1, b.r0 + data.length - 1, hit.map(function (i) { return b.r0 + i }))
    U.show(done, "<b>" + hit.length.toLocaleString() + "</b> of " + (data.length - 1).toLocaleString() + " rows match.");
  }));

  /* ---------- Analysis tools ---------- */
  var ctx = { getValue: function () { return "" } }, F = function (n) { return E.FUNCTIONS[n].fn([].slice.call(arguments, 1), ctx) };
  function columns(m) { var hd = m[0].some(function (v) { return typeof v === "string" }) , n = m[0].map(function (v, i) { return hd && v !== null ? String(v) : "Column " + (i + 1) }), d = hd ? m.slice(1) : m; return n.map(function (h, i) { return { h: h, v: d.map(function (r) { return r[i] }) } }) }
  var nums = function (c) { return c.v.filter(function (v) { return typeof v === "number" }) }, mean = function (v) { return v.reduce(function (a, b) { return a + b }, 0) / v.length }, ss = function (v) { var m = mean(v); return v.reduce(function (a, b) { return a + (b - m) * (b - m) }, 0) };
  function numeric(cs) { cs = cs.filter(function (c) { return nums(c).length > 1 }); if (!cs.length) throw new Error("The range has no number columns"); return cs }
  var TOOLS = {
    describe: function (cs) { return U.describe(numeric(cs).map(function (c) { return [c.h, c.v] })) },
    correlation: function (cs) { cs = numeric(cs); if (cs.length < 2) throw new Error("Correlation needs two or more number columns"); return [[""].concat(cs.map(function (c) { return c.h }))].concat(cs.map(function (a) { return [a.h].concat(cs.map(function (b) { return L.corr(a.v, b.v) })) })) },
    regression: function (cs) {
      cs = numeric(cs); if (cs.length < 2) throw new Error("Regression needs the result column first, then one or more input columns"); var y = [], X = [], p = cs.length;
      cs[0].v.forEach(function (_, i) { var r = cs.map(function (c) { return c.v[i] }); if (r.every(function (v) { return typeof v === "number" })) { y.push(r[0]); X.push([1].concat(r.slice(1))) } }); var n = y.length, df = n - p; if (df < 1) throw new Error("There are too few complete rows");
      var f = L.qr(X), qt = L.transpose(f.q).map(function (q) { return q.reduce(function (s, v, i) { return s + v * y[i] }, 0) }), b = L.solve(f.r, qt); if (!b) throw new Error("Two input columns say the same thing. Remove one.");
      var sse = 0; X.forEach(function (r, i) { var e = y[i] - r.reduce(function (s, v, k) { return s + v * b[k] }, 0); sse += e * e }); var sst = ss(y), ssr = Math.max(0, sst - sse), mse = sse / df, r2 = sst ? 1 - sse / sst : 1, inv = f.r.map(function (_, k) { return L.solve(f.r, f.r.map(function (_, i) { return i === k ? 1 : 0 })) }), Fv = ssr / (p - 1) / mse, tc = F("T.INV.2T", .05, df);
      return [["Fit", ""], ["R squared", r2], ["Adjusted R squared", 1 - (1 - r2) * (n - 1) / df], ["Standard error", Math.sqrt(mse)], ["Rows used", n], ["F", isFinite(Fv) ? Fv : ""], ["Significance F", isFinite(Fv) ? F("F.DIST.RT", Fv, p - 1, df) : 0], [], ["Term", "Coefficient", "Standard error", "t", "p-value", "Lower 95%", "Upper 95%"]].concat(b.map(function (v, k) { var s = 0; for (var j = 0; j < p; j++) s += inv[j][k] * inv[j][k]; var se = Math.sqrt(s * mse), t = v / se; return [k ? cs[k].h : "Intercept", v, se, isFinite(t) ? t : "", isFinite(t) ? F("T.DIST.2T", Math.abs(t), df) : 0, v - tc * se, v + tc * se] }));
    },
    ttest: function (cs) { cs = numeric(cs); if (cs.length < 2) throw new Error("A t-test compares two number columns"); var a = nums(cs[0]), b = nums(cs[1]), va = ss(a) / (a.length - 1), vb = ss(b) / (b.length - 1), q = va / a.length + vb / b.length, t = (mean(a) - mean(b)) / Math.sqrt(q), df = q * q / (Math.pow(va / a.length, 2) / (a.length - 1) + Math.pow(vb / b.length, 2) / (b.length - 1)); return [["", cs[0].h, cs[1].h], ["Mean", mean(a), mean(b)], ["Variance", va, vb], ["Count", a.length, b.length], [], ["t (unequal variances)", t], ["Degrees of freedom", df], ["p-value, two sides", 2 * (1 - tcdf(Math.abs(t), df))], ["Difference in means", mean(a) - mean(b)]] },
    anova: function (cs) { cs = numeric(cs); if (cs.length < 2) throw new Error("ANOVA compares two or more number columns"); var g = cs.map(nums), all = [].concat.apply([], g), w = g.reduce(function (s, v) { return s + ss(v) }, 0), b = ss(all) - w, d1 = g.length - 1, d2 = all.length - g.length, f = b / d1 / (w / d2); return [["Group", "Count", "Mean", "Variance"]].concat(cs.map(function (c, i) { return [c.h, g[i].length, mean(g[i]), ss(g[i]) / (g[i].length - 1)] }), [[], ["Source", "Sum of squares", "df", "Mean square", "F", "p-value"], ["Between groups", b, d1, b / d1, f, F("F.DIST.RT", f, d1, d2)], ["Within groups", w, d2, w / d2], ["Total", b + w, d1 + d2]]) },
    histogram: function (cs) { var c = numeric(cs)[0], v = nums(c).sort(function (a, b) { return a - b }), n = v.length, lo = v[0], hi = v[n - 1], iqr = v[Math.floor(n * .75)] - v[Math.floor(n * .25)], w = iqr ? 2 * iqr / Math.cbrt(n) : (hi - lo) / 10, mag, k; w = Math.min(w, (hi - lo) / Math.ceil(Math.log2(n) + 1)); if (hi === lo) return [["From", "To", "Count", "Share"], [lo, hi, n, 1]]; w = Math.max(w, (hi - lo) / 60); mag = Math.pow(10, Math.floor(Math.log10(w))); w = [1, 2, 2.5, 5, 10].map(function (x) { return x * mag }).find(function (x) { return x >= w * .999 }); var s = Math.floor(lo / w) * w, bins = new Array(Math.floor((hi - s) / w) + 1).fill(0); v.forEach(function (x) { k = Math.min(bins.length - 1, Math.floor((x - s) / w + 1e-9)); bins[k]++ }); return [["From", "To", "Count", "Share"]].concat(bins.map(function (b, i) { return [+(s + i * w).toPrecision(12), +(s + (i + 1) * w).toPrecision(12), b, b / n] })) },
    smooth: function (cs) { var c = numeric(cs)[0], v = nums(c), best = null; for (var a = .05; a < 1; a += .05) { var s = v[0], e = 0; for (var i = 1; i < v.length; i++) { e += (v[i] - s) * (v[i] - s); s += a * (v[i] - s) } if (!best || e < best.e) best = { a: +a.toFixed(2), e: e } } var x = v[0]; return [["Row", c.h, "3-row average", "Smoothed (" + best.a + ")"]].concat(v.map(function (y, i) { var o = [i + 1, y, i > 1 ? (y + v[i - 1] + v[i - 2]) / 3 : "", x]; x += best.a * (y - x); return o })) }
  };
  /* Student t for fractional degrees of freedom, through the incomplete beta function */
  function tcdf(t, df) { return 1 - .5 * F("BETA.DIST", df / (df + t * t), df / 2, .5, true) }
  S.analysisTools = TOOLS; S.analysisColumns = columns;
  var openTools = modal("analysisModal", "Analysis Tools", '<div class="st-form">' + pick("Tool", "anTool", [["describe", "Descriptive statistics"], ["regression", "Regression (first column is the result)"], ["correlation", "Correlation matrix"], ["ttest", "t-test, two columns"], ["anova", "ANOVA, one column per group"], ["histogram", "Histogram table"], ["smooth", "Moving average and smoothing"]]) + field("Range, with column names", "anRange", "A1:D50") + '</div><div class="st-row"><button type="button" class="tb-btn primary" id="anRun">Run</button></div>', function () { $("anRange").value = selRange() });
  U.on("anRun", U.guard($("analysisModalOut"), function () {
    var t = $("anTool"), m = TOOLS[t.value](columns(read(box($("anRange").value, "Range")))), parts = [[]], w; m.forEach(function (r) { if (r.length) parts[parts.length - 1].push(r); else parts.push([]) });
    U.show($("analysisModalOut"), parts.map(function (p) { w = Math.max.apply(null, p.map(function (r) { return r.length })); p = p.map(function (r) { return r.concat(new Array(w - r.length).fill("")) }); return U.table(p[0], p.slice(1), 200) }).join("") + '<div class="st-row"><button type="button" class="tb-btn" id="anOut">Put on a new sheet</button></div>');
    U.on("anOut", function () { U.toSheet(t.options[t.selectedIndex].text.replace(/[(,].*/, "").trim(), m); $("analysisModal").style.display = "none" });
  }));

  /* ---------- Fuzzy join ---------- */
  function fuzzyJoin(A, B, ka, kb, min) {
    var i = A.cols.indexOf(ka), j = B.cols.indexOf(kb); if (i < 0 || j < 0) throw new Error("Choose a column on both sides");
    var keys = B.rows.map(function (r) { return r[j] === null ? "" : r[j] }), m = L.matcher(keys), memo = new Map, n = 0;
    var rows = A.rows.map(function (r) { var k = r[i], h = null; if (k !== null) { if (!memo.has(k)) memo.set(k, m(k)); h = memo.get(k) } if (h && h.score >= min) { n++; return r.concat(B.rows[h.index], [Math.round(h.score * 100) / 100]) } return r.concat(B.cols.map(function () { return null }), [null]) });
    return { cols: A.cols.concat(B.cols.map(function (c) { return A.cols.indexOf(c) >= 0 ? c + " (2)" : c }), ["Match score"]), rows: rows, hits: n };
  }
  S.fuzzyJoin = fuzzyJoin;
  var openFuzzy = modal("fuzzyModal", "Fuzzy Join", '<p class="st-dim">Joins two sheets on names that are nearly the same, such as “Microsft Corp” and “Microsoft Corp.”</p><div class="st-form">' + pick("First sheet", "fzA", []) + pick("Its column", "fzAc", []) + pick("Second sheet", "fzB", []) + pick("Its column", "fzBc", []) + pick("How close", "fzMin", [[".6", "Normal"], [".8", "Strict"], [".45", "Loose"]]) + '</div><div class="st-row"><button type="button" class="tb-btn primary" id="fzRun">Preview</button></div>', function () {
    var o = S.workbook.order, opt = function (l) { return l.map(function (n) { return "<option>" + esc(n) + "</option>" }).join("") }; $("fzA").innerHTML = $("fzB").innerHTML = opt(o); $("fzA").value = U.act(); $("fzB").value = o.find(function (n) { return n !== U.act() }) || o[0];
    var fill = function () { $("fzAc").innerHTML = opt(S.sql.table($("fzA").value).cols); $("fzBc").innerHTML = opt(S.sql.table($("fzB").value).cols) }; $("fzA").onchange = $("fzB").onchange = fill; fill();
  });
  U.on("fzRun", U.guard($("fuzzyModalOut"), function () { var r = fuzzyJoin(S.sql.table($("fzA").value), S.sql.table($("fzB").value), $("fzAc").value, $("fzBc").value, Number($("fzMin").value)); U.show($("fuzzyModalOut"), "<div><b>" + r.hits.toLocaleString() + "</b> of " + r.rows.length.toLocaleString() + " rows found a match.</div>" + U.table(r.cols, r.rows, 100) + '<div class="st-row"><button type="button" class="tb-btn primary" id="fzOut">Put on a new sheet</button></div>'); U.on("fzOut", function () { U.toSheet("Fuzzy Join", [r.cols].concat(r.rows)); $("fuzzyModal").style.display = "none" }) }));

  /* ---------- where to find them ---------- */
  var openTime = function () { $("timeMachineModal").style.display = "flex" };
  var ITEMS = [["btnSolver", "Solver", "Find the best inputs within limits (linear, whole-number and curved problems)", openSolver, "chart"], ["btnAdvFilter", "Advanced Filter", "Filter by a criteria range, copy the matches elsewhere", openFilter, "table"], ["btnAnalysisTools", "Analysis Tools", "Regression, ANOVA, t-test, correlation, histogram, statistics", openTools, "chart"], ["btnFuzzyJoin", "Fuzzy Join", "Join two sheets on nearly matching names", openFuzzy, "table"], ["btnTimeMachine", "Cell History", "Edits to this cell, checkpoints, compare and restore", openTime, "calendar"]];
  var at = $("btnGoalSeek"); ITEMS.slice().reverse().forEach(function (x) { if (!at) return; var b = document.createElement("button"); b.type = "button"; b.className = at.className; b.id = x[0]; b.title = x[2]; b.innerHTML = S.icon(x[4]) + esc(x[1]); b.onclick = x[3]; at.parentNode.insertBefore(b, at.nextSibling) });
  if (window.AMIYO_COMMANDS) ITEMS.concat([["", "Sensitivity table", "Try many values for one or two inputs", function () { S.openWhatIfStudio("sensitivity") }], ["", "Scenario manager", "Save, compare and show sets of inputs", function () { S.openWhatIfStudio("scenarios") }], ["", "SQL query on sheets", "SELECT, JOIN, GROUP BY over your sheets", function () { $("queryStudioModal").style.display = "flex" }], ["", "Data health check", "Empty cells, duplicates, text numbers, errors", function () { $("healthModal").style.display = "flex" }], ["", "Workflow and alert rules", "Alert when a cell passes a limit; run a pipeline", function () { $("workflowModal").style.display = "flex" }]]).forEach(function (x) { AMIYO_COMMANDS.push({ category: "Advanced", title: x[1], desc: x[2], action: x[3] }) });
  /* entries of the feature list that open these tools; power-tools.js loads later */
  document.addEventListener("DOMContentLoaded", function () {
    var A = window.AmiyoApp, old = A && A._dispatchFeature; if (!old) return;
    A._dispatchFeature = function (f) {
      var k = f && /^so:(.+)$/.exec(f.actionKey || ""); if (!k) return old.apply(this, arguments); k = k[1];
      if ($(k)) { $(k).click(); return "Opened " + $(k).textContent }
      if (k === "scenarios") { S.openWhatIfStudio("scenarios"); return "Opened Scenarios" }
      if (k === "query") { $("queryStudioModal").style.display = "flex"; return "Opened Query Studio" }
      setTimeout(function () { S.startEdit("=" + k + "(") }, 60); return "Type the range for " + k;
    };
  });
})(window.__AmiyoCtx);
