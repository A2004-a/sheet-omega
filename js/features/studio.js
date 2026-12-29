/* What-If, Query, Health, Workflow and Time Machine panels, plus Solver, Advanced Filter, Analysis Tools and Fuzzy Join. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var E = S.Engine, $ = function (i) { return document.getElementById(i) };
  var esc = function (v) { return String(v === null || v === undefined ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) };
  var fmt = function (v) { return typeof v === "number" ? (Math.abs(v) >= 1e15 || v && Math.abs(v) < 1e-4 ? v.toExponential(4) : v.toLocaleString("en-US", { maximumFractionDigits: 4 })) : v === true ? "TRUE" : v === false ? "FALSE" : v === null || v === undefined ? "" : String(v) };
  var toast = function (m, t, ms) { S.showAmiyoToast(m, t || "info", ms || 3200) };
  var act = function () { return S.workbook.active };
  var ID = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/;
  function cellOf(s, what) { s = String(s || "").trim().toUpperCase().replace(/\$/g, ""); if (!ID.test(s)) throw new Error(what + ": enter one cell, such as B5"); return s }
  /* "B1:B3, D4" -> ids on the active sheet */
  function cellsOf(s, what) {
    var out = []; String(s || "").toUpperCase().replace(/\$/g, "").split(/[,;\s]+/).filter(Boolean).forEach(function (p) {
      var ab = p.split(":"), a = E.parseRef(cellOf(ab[0], what)), b = ab[1] ? E.parseRef(cellOf(ab[1], what)) : a;
      if ((Math.abs(a.r - b.r) + 1) * (Math.abs(a.c - b.c) + 1) > 5000) throw new Error(what + ": that range is too large");
      for (var r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) for (var c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) out.push(E.cellId(c, r));
    });
    if (!out.length) throw new Error(what + ": enter a cell or range"); return out;
  }
  function numsOf(s, what) { var v = String(s || "").split(/[,;\s]+/).filter(Boolean).map(Number); if (!v.length || v.some(isNaN)) throw new Error(what + ": enter numbers separated by commas"); return v }
  /* Runs fn with a set(id, value) and a get(id) that recalculates; the sheet is put back afterwards. */
  function sandbox(fn) {
    var name = act(), sh = S.workbook.sheets[name], old = {}, cache = S.evalCache;
    var set = function (id, v) { if (!(id in old)) old[id] = sh.cells[id]; sh.cells[id] = Object.assign({}, sh.cells[id], { raw: String(v) }) };
    var get = function (id) { S.evalCache = {}; var v = S.getValue(name, id); if (v && typeof v === "object" && v.error) return NaN; return v === "" || v === null ? 0 : Number(v) };
    try { return fn(set, get) } finally { for (var id in old) if (old[id]) sh.cells[id] = old[id]; else delete sh.cells[id]; S.evalCache = cache }
  }
  function write(map) { S.pushUndo(); for (var id in map) S.getCell(id).raw = String(map[id]); S.scheduleSave(); S.renderAll() }
  function toSheet(name, m) { S.pushUndo(); var r = S.loadMatrixAsSheet(name, m, true); S.switchSheet(r.name); S.renderAll(); S.renderTabs(); S.scheduleSave(); toast("Added sheet “" + r.name + "”", "success"); return r.name }
  function table(cols, rows, max, cls) {
    max = max || 500;
    var numeric = cols.map(function (_, i) { return rows.some(function (r) { return typeof r[i] === "number" }) });
    return '<div class="st-scroll"><table class="st-table ' + (cls || "") + '"><thead><tr>' + cols.map(function (c, i) { return "<th" + (numeric[i] ? ' class="n"' : "") + ">" + esc(fmt(c)) + "</th>" }).join("") + "</tr></thead><tbody>" + rows.slice(0, max).map(function (r) { return "<tr>" + r.map(function (v, i) { return "<td" + (numeric[i] ? ' class="n"' : "") + ">" + esc(fmt(v)) + "</td>" }).join("") + "</tr>" }).join("") + "</tbody></table></div>";
  }
  function show(el, html) { el.style.display = "block"; el.innerHTML = html }
  function guard(el, fn) { return function () { try { return fn.apply(this, arguments) } catch (e) { show(el, '<div class="st-err">' + esc(e.message || e.type || "That did not work") + "</div>") } } }
  function on(id, fn) { var b = $(id); if (b) b.onclick = fn; return b }

  /* ---------- finding the input that gives a result; What-If Studio is in lab.js ---------- */
  /* secant steps first, then a widening bracket and bisection */
  function seek(f, x0) {
    var tol = 1e-12, n = 0, g = function (x) { n++; return f(x) }, a = x0, fa = g(a), b = a + (Math.abs(a) > 1 ? a * .05 : .1), fb = g(b), scale = Math.max(1, Math.abs(fa)), i;
    for (i = 0; i < 60 && isFinite(fb); i++) { if (Math.abs(fb) <= tol * scale) return { x: b, n: n }; if (fb === fa) break; var c = b - fb * (b - a) / (fb - fa); a = b; fa = fb; b = c; fb = g(b) }
    var step = Math.max(1, Math.abs(x0)) * .1, lo = x0, hi = x0, fl = g(lo), fh = fl;
    for (i = 0; i < 80; i++) { var l2 = lo - step, h2 = hi + step, a2 = g(l2), b2 = g(h2); if (a2 * fl <= 0) { hi = lo; lo = l2; fl = a2; break } if (b2 * fh <= 0) { lo = hi; fl = fh; hi = h2; break } if (isFinite(a2)) { lo = l2; fl = a2 } if (isFinite(b2)) { hi = h2; fh = b2 } step *= 1.6 }
    if (i === 80) return null;
    for (i = 0; i < 200; i++) { var m = (lo + hi) / 2, fm = g(m); if (Math.abs(fm) <= tol * scale || Math.abs(hi - lo) < 1e-13 * Math.max(1, Math.abs(m))) return Math.abs(fm) < 1e-4 * scale ? { x: m, n: n } : null; if (fm * fl <= 0) hi = m; else { lo = m; fl = fm } }
    return null;
  }
  /* ---------- Query Studio ---------- */
  var last = null, q = function (n) { return /^[A-Za-z_]\w*$/.test(n) && !/^(select|from|where|group|by|having|order|asc|desc|limit|offset|join|left|on|as|and|or|not|in|is|null|case|when|then|else|end|like|between|inner|outer|true|false|distinct)$/i.test(n) ? n : '"' + n.replace(/"/g, '""') + '"' };
  function nl(text, name) {
    var t = S.sql.table(name), s = " " + text.replace(/\s+/g, " ").trim() + " ", low = s.toLowerCase(), cols = t.cols.slice().sort(function (a, b) { return b.length - a.length });
    var find = function (frag) { frag = " " + frag.toLowerCase().replace(/[^\p{L}\p{N}_%]+/gu, " ") + " "; var best = null, at = 1e9; cols.forEach(function (c) { var k = c.toLowerCase().replace(/[^\p{L}\p{N}_%]+/gu, " ").trim(), i = -1; if (!k) return; [k, k + "s", k.replace(/s$/, ""), k.replace(/y$/, "ies")].some(function (f) { return f && (i = frag.indexOf(" " + f + " ")) >= 0 }); if (i >= 0 && i < at) { at = i; best = c } }); return best };
    var byc = {}, where = [], m, re = /(?:\bwhere\b|\bwith\b|\band\b|\bif\b|\bwhose\b|\bhaving\b)\s+(.+?)\s*(is not|is|>=|<=|!=|<>|=|>|<|contains|starts with|greater than|more than|over|above|at least|less than|under|below|at most|equals|equal to)\s*("[^"]+"|'[^']+'|[^\s,]+)/gi;
    var OP = { "greater than": ">", "more than": ">", over: ">", above: ">", "at least": ">=", "less than": "<", under: "<", below: "<", "at most": "<=", equals: "=", "equal to": "=", is: "=", "is not": "!=" };
    while ((m = re.exec(s))) { var c = find(m[1]); if (!c) continue; var op = m[2].toLowerCase(), v = m[3].replace(/^["']|["']$/g, ""), n = /^[-$€£₹]?[\d,.]+%?$/.test(v) ? Number(v.replace(/[^\d.-]/g, "")) : NaN; where.push(q(c) + (op === "contains" ? " LIKE '%" + v.replace(/'/g, "''") + "%'" : op === "starts with" ? " LIKE '" + v.replace(/'/g, "''") + "%'" : " " + (OP[op] || op) + " " + (n === n ? n : "'" + v.replace(/'/g, "''") + "'"))) }
    /* a value from the table filters by its column: "average pay of Ops" */
    var used = s; where.length && (used = s.replace(re, " ")); var hits = []; t.cols.forEach(function (c, i) { var seen = {}, k = 0; for (var r = 0; r < t.rows.length && k < 800; r++) { var w = t.rows[r][i]; if (typeof w !== "string" || seen[w] || w.trim().length < 2 || !/\p{L}/u.test(w)) continue; seen[w] = 1; k++; hits.push([c, w]) } });
    hits.sort(function (a, b) { return b[1].length - a[1].length }).forEach(function (h) { var p = h[1].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), rx = new RegExp("(^|[^\\p{L}\\p{N}])" + p + "(?=$|[^\\p{L}\\p{N}])", "iu"); if (!rx.test(used) || t.cols.some(function (c) { return c.toLowerCase() === h[1].trim().toLowerCase() })) return; used = used.replace(rx, "$1 "); (h[0] in byc ? byc[h[0]] : byc[h[0]] = []).push(h[1]) });
    Object.keys(byc).forEach(function (c) { var l = byc[c].map(function (v) { return "'" + v.replace(/'/g, "''") + "'" }); where.push(q(c) + (l.length > 1 ? " IN (" + l.join(", ") + ")" : " = " + l[0])) });
    var by = (/\b(?:grouped by|group by|per|for each|by each|by)\s+(.+?)(?= where | order | sorted | sort | top | limit | with |$)/i.exec(s.replace(/\b(?:order(?:ed)?|sort(?:ed)?) by .+$/i, " ")) || [])[1], agg = /\b(total|sum|average|avg|mean|count|how many|number of|max(?:imum)?|highest|largest|min(?:imum)?|lowest|smallest|median)\b/i.exec(low), top = /\b(top|bottom|first)\s+(\d+)/i.exec(low), lim = /\blimit\s+(\d+)/i.exec(low), ord = /\b(?:order(?:ed)?|sort(?:ed)?) by (.+?)(?: (asc|desc|ascending|descending))?(?= limit| top|$)/i.exec(s.trim());
    var g = by && find(by), A = agg && { total: "SUM", sum: "SUM", average: "AVG", avg: "AVG", mean: "AVG", count: "COUNT", "how many": "COUNT", "number of": "COUNT", median: "MEDIAN" }[agg[1]] || agg && (/^(max|high|larg)/.test(agg[1]) ? "MAX" : "MIN"), sel = "*", order = "";
    if (A && (g || !/^(MAX|MIN)$/.test(A) || !ord)) { var rest = s.slice(agg.index + agg[0].length).replace(/\b(?:where|with|by|per|for each)\b.*$/i, ""), ac = find(rest); var x = A === "COUNT" || !ac ? "COUNT(*)" : A + "(" + q(ac) + ")", lab = x === "COUNT(*)" ? "Rows" : A.charAt(0) + A.slice(1).toLowerCase() + " " + ac; sel = (g ? q(g) + ", " : "") + x + " AS " + q(lab); if (g) order = " ORDER BY " + (top || /most|highest|largest/.test(low) ? q(lab) + " DESC" : q(g)) } else g = null;
    if (ord && find(ord[1])) order = " ORDER BY " + q(find(ord[1])) + (/^desc/i.test(ord[2] || "") ? " DESC" : ""); else if (top && !A) { var bc = find((/\bby\s+(.+)$/i.exec(s) || [])[1] || ""); if (bc) order = " ORDER BY " + q(bc) + (top[1].toLowerCase() === "bottom" ? "" : " DESC") }
    return "SELECT " + sel + "\nFROM " + q(name) + (where.length ? "\nWHERE " + where.join(" AND ") : "") + (g ? "\nGROUP BY " + q(g) : "") + (order ? "\n" + order.trim() : "") + (top ? "\nLIMIT " + top[2] : lim ? "\nLIMIT " + lim[1] : "");
  }
  S.nlToSql = nl;
  var qa = $("sqlQueryResultArea");
  function runSql() {
    var t0 = performance.now(), r = S.sql.run($("sqlConsoleInput").value), ms = performance.now() - t0; last = r;
    show(qa, '<div class="st-dim">' + r.rows.length.toLocaleString() + (r.rows.length === 1 ? " row" : " rows") + " in " + (ms < 10 ? ms.toFixed(1) : Math.round(ms)) + " ms" + (r.rows.length > 500 ? ", first 500 shown" : "") + "</div>" + (r.rows.length ? table(r.cols, r.rows) : '<div class="st-dim">No rows match.</div>'));
  }
  on("btnExecuteSQL", guard(qa, runSql));
  on("btnCompileNLQuery", guard(qa, function () { var t = $("nlQueryInput").value.trim(); if (!t) throw new Error("Type a question first, such as: average Pay by Dept"); $("sqlConsoleInput").value = nl(t, act()); runSql() }));
  on("btnExportQueryResult", guard(qa, function () { if (!last) runSql(); toSheet("Query Result", [last.cols].concat(last.rows)); $("queryStudioModal").style.display = "none" }));
  on("btnSuggestJoin", guard(qa, function () {
    var names = S.workbook.order, best = null, key = function (v) { return String(v).trim().toLowerCase() }; if (names.length < 2) throw new Error("A join needs two sheets");
    var tb = names.map(function (n) { var t = S.sql.table(n); return { n: n, c: t.cols.map(function (h, i) { var s = new Set; for (var k = 0; k < t.rows.length && s.size < 3000; k++) if (t.rows[k][i] !== null) s.add(key(t.rows[k][i])); return { h: h, s: s } }) } });
    tb.forEach(function (a, i) { tb.slice(i + 1).forEach(function (b) { a.c.forEach(function (x) { b.c.forEach(function (y) { if (!x.s.size || !y.s.size) return; var hit = 0, sm = x.s.size < y.s.size ? x.s : y.s, lg = sm === x.s ? y.s : x.s; sm.forEach(function (v) { if (lg.has(v)) hit++ }); var sc = hit / sm.size * .7 + (key(x.h) === key(y.h) ? .3 : 0) + Math.min(sm.size, 50) / 1000; if (hit && (!best || sc > best.sc)) best = { sc: sc, a: a.n, b: b.n, x: x.h, y: y.h, hit: hit, of: sm.size } }) }) }) });
    if (!best || best.sc < .35) throw new Error("No two sheets share a column with matching values");
    $("sqlConsoleInput").value = "SELECT *\nFROM " + q(best.a) + " a\nJOIN " + q(best.b) + " b ON a." + q(best.x) + " = b." + q(best.y) + "\nLIMIT 100"; runSql();
    qa.insertAdjacentHTML("afterbegin", "<div><b>" + esc(best.a) + "." + esc(best.x) + "</b> matches <b>" + esc(best.b) + "." + esc(best.y) + "</b>: " + best.hit + " of " + best.of + " values are in both.</div>");
  }));
  $("sqlConsoleInput") && $("sqlConsoleInput").addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("btnExecuteSQL").click() } });
  $("nlQueryInput") && $("nlQueryInput").addEventListener("keydown", function (e) { if (e.key === "Enter") $("btnCompileNLQuery").click() });

  /* ---------- health figures for Cosmos and pipelines; the Health check window is in lab.js ---------- */
  var NUMTXT = /^\s*'\s*[-+]?\d[\d,]*(?:\.\d+)?\s*$/;
  function health(name) {
    var t = S.sql.table(name), sh = S.workbook.sheets[name], g = t.region, o = { t: t, rows: t.rows.length, cols: t.cols.length, blank: 0, dup: [], space: [], text: [], err: [], out: [], mixed: [] };
    if (!g || !t.rows.length) return null;
    var seen = new Map, vals = t.cols.map(function () { return [] }), kinds = t.cols.map(function () { return { n: 0, s: 0 } }), at = [];
    for (var r = g.r0 + 1; r <= g.r1; r++) {
      var row = [], any = false;
      for (var c = g.c0; c <= g.c1; c++) {
        var id = E.cellId(c, r), x = sh.cells[id], raw = x ? x.raw : undefined; if (raw === undefined || raw === null || raw === "") { row.push(""); continue }
        any = true; var str = String(raw), i = c - g.c0;
        if (str[0] === "=") { var v = S.getValue(name, id); if (v && v.error) o.err.push(id); row.push(v && v.error ? "#" + v.error : v); if (typeof v === "number") { vals[i].push([v, id]); kinds[i].n++ } else kinds[i].s++; continue }
        if (/^\s|\s$|\S {2,}\S/.test(str)) o.space.push(id);
        if (NUMTXT.test(str)) { o.text.push(id); kinds[i].s++ } else { var nv = str.trim() !== "" && !isNaN(str) ? +str : S.getValue(name, id); if (typeof nv === "number") { vals[i].push([nv, id]); kinds[i].n++ } else kinds[i].s++ }
        row.push(str.trim().toLowerCase());
      }
      if (!any) continue; o.blank += row.filter(function (v) { return v === "" }).length;
      var k = JSON.stringify(row); if (seen.has(k)) o.dup.push(r); else seen.set(k, r);
    }
    vals.forEach(function (v, i) { if (v.length < 8) return; var s = v.map(function (x) { return x[0] }).sort(function (a, b) { return a - b }), a = s[Math.floor(s.length * .25)], b = s[Math.floor(s.length * .75)], w = 3 * (b - a); if (w > 0) v.forEach(function (x) { if (x[0] < a - w || x[0] > b + w) o.out.push(x[1]) }) });
    kinds.forEach(function (k, i) { var n = k.n + k.s; if (n > 4 && Math.min(k.n, k.s) / n > 0 && Math.min(k.n, k.s) / n < .3) o.mixed.push(t.cols[i]) });
    var cells = o.rows * o.cols, pen = 40 * o.blank / cells + 25 * Math.min(1, o.dup.length / o.rows * 4) + 15 * Math.min(1, (o.space.length + o.text.length) / cells * 10) + 15 * Math.min(1, o.err.length / cells * 40) + 5 * Math.min(1, o.mixed.length / o.cols * 2);
    o.score = o.blank + o.dup.length + o.space.length + o.text.length + o.err.length + o.mixed.length ? Math.max(0, Math.min(99, Math.round(100 - pen))) : 100; return o;
  }
  S.dataHealth = health;
  /* ---------- Workflow rules and pipeline ---------- */
  var OPS = { "<": function (a, b) { return a < b }, ">": function (a, b) { return a > b }, "==": function (a, b) { return a === b }, "<=": function (a, b) { return a <= b }, ">=": function (a, b) { return a >= b } };
  function rules() { return S.workbook.rules || (S.workbook.rules = []) }
  function broken() { return rules().filter(function (r) { if (!S.workbook.sheets[r.sheet]) return false; var v = S.getValue(r.sheet, r.cell); r.now = v; if (v === "" || v === null || v && v.error) return false; var a = Number(v), b = Number(r.value); return isNaN(a) || isNaN(b) ? r.op === "==" && String(v).toLowerCase() === String(r.value).toLowerCase() : OPS[r.op](a, b) }) }
  function drawRules() {
    var l = rules(), hit = broken(), el = $("workflowRulesList"); if (!el) return;
    el.innerHTML = l.length ? l.map(function (r, i) { return '<div class="st-item' + (hit.indexOf(r) >= 0 ? " bad" : "") + '"><b>' + esc(r.sheet) + "!" + r.cell + " " + esc(r.op) + " " + esc(r.value) + "</b><span class='st-dim'>" + esc(r.msg || "") + " · now " + esc(fmt(r.now)) + (hit.indexOf(r) >= 0 ? " · alert" : " · fine") + '</span><button type="button" class="tb-btn" data-del="' + i + '">Delete</button></div>' }).join("") : '<div class="st-dim">No rules yet. A rule alerts you when a cell passes a limit.</div>';
    el.onclick = function (e) { var b = e.target.closest("[data-del]"); if (b) { l.splice(+b.dataset.del, 1); S.scheduleSave(); drawRules() } };
  }
  function addRule(r) { rules().push(r); S.scheduleSave(); fired[r.sheet + r.cell + r.op + r.value] = 0; watch() }
  var plog = $("pipelineExecutionLog"), fired = {};
  on("btnAddWorkflowRule", guard(plog, function () { var v = $("wfNewRuleVal").value.trim(); if (!v) throw new Error("Enter the limit"); addRule({ sheet: act(), cell: cellOf($("wfNewRuleCell").value, "Cell"), op: $("wfNewRuleOp").value, value: v, msg: $("wfNewRuleMsg").value.trim() }); ["wfNewRuleCell", "wfNewRuleVal", "wfNewRuleMsg"].forEach(function (i) { $(i).value = "" }); drawRules() }));
  var wt = 0; function watch() { if (!S.workbook.rules || !S.workbook.rules.length || wt) return; wt = setTimeout(function () { wt = 0; var hit = broken().map(function (r) { return r.sheet + r.cell + r.op + r.value }); rules().forEach(function (r) { var k = r.sheet + r.cell + r.op + r.value, on = hit.indexOf(k) >= 0; if (on && !fired[k]) toast("Alert: " + (r.msg ? r.msg + " (" : "") + r.sheet + "!" + r.cell + " is " + fmt(r.now) + (r.msg ? ")" : ""), "warning", 6000); fired[k] = on }) }, 150) }
  S._renderHooks.push(watch);
  var ca = E.SmartAlertEngine.createAlert; E.SmartAlertEngine.createAlert = function (o) { var a = ca.apply(this, arguments); if (o.targetCell) addRule({ sheet: S.workbook.sheets[o.sheet] ? o.sheet : act(), cell: String(o.targetCell).toUpperCase(), op: o.condition === "=" ? "==" : OPS[o.condition] ? o.condition : "<", value: String(o.threshold), msg: o.message || "" }); return a };
  var flow = document.querySelector("#workflowModal .pipeline-flow"), STEPS = [["read", "Read the table"], ["profile", "Check quality"], ["clean", "Clean text"], ["calc", "Recalculate"], ["sum", "Summary sheet"], ["chart", "Chart"], ["rules", "Check rules"]];
  if (flow) { flow.innerHTML = STEPS.map(function (s) { return '<label class="st-chk"><input type="checkbox" data-step="' + s[0] + '"' + (s[0] === "clean" || s[0] === "sum" || s[0] === "chart" ? "" : " checked") + (s[0] === "read" ? " disabled" : "") + "> " + s[1] + "</label>" }).join(""); flow.previousElementSibling.textContent = "Runs the ticked steps on the active sheet. Rules keep watching while you work." }
  on("btnExecutePipeline", guard(plog, function () {
    var on1 = {}, lines = [], name = act(), t = S.sql.table(name), say = function (a, b) { lines.push("<div><b>" + a + ":</b> " + b + "</div>") }; flow.querySelectorAll("input").forEach(function (i) { on1[i.dataset.step] = i.checked }); if (!t.rows.length) throw new Error("This sheet has no table to run on");
    say("Read", t.rows.length.toLocaleString() + " rows and " + t.cols.length + " columns from " + esc(name));
    if (on1.profile) { var h = health(name); say("Quality", h.score + "%, " + h.blank + " empty cells, " + h.dup.length + " duplicate rows, " + h.err.length + " errors") }
    if (on1.clean) { h = health(name); var n = h.space.length + h.text.length; if (n) $("btnAutoCleanDataset").onclick(); say("Clean", n + " cells changed") }
    if (on1.calc) { var t0 = performance.now(); S.renderAll(); say("Recalculate", "done in " + Math.round(performance.now() - t0) + " ms") }
    var nums = t.cols.map(function (_, i) { return i }).filter(function (i) { var k = 0; t.rows.forEach(function (r) { if (typeof r[i] === "number") k++ }); return k > t.rows.length * .6 }), lab = t.cols.findIndex(function (_, i) { return nums.indexOf(i) < 0 });
    if (on1.chart) { if (!nums.length) say("Chart", "skipped, no number column"); else { var g = t.region, a = lab < 0 ? nums[0] : Math.min(lab, nums[0]), b = Math.max(lab, nums[0]), ok = AmiyoApp.chart.create({ type: "column", range: E.cellId(g.c0 + a, g.r0) + ":" + E.cellId(g.c0 + b, Math.min(g.r1, g.r0 + 30)), title: t.cols[nums[0]] }); say("Chart", ok && ok.error ? esc(ok.error) : "added for " + esc(t.cols[nums[0]])) } }
    if (on1.rules) { var hit = broken(); say("Rules", rules().length ? rules().length + " checked, " + (hit.length ? hit.length + " alert: " + esc(hit.map(function (r) { return r.cell + " " + r.op + " " + r.value }).join(", ")) : "all fine") : "none set") }
    if (on1.sum) { if (!nums.length) say("Summary", "skipped, no number column"); else { var nm = toSheet(name + " summary", describe(nums.map(function (i) { return [t.cols[i], t.rows.map(function (r) { return r[i] })] }))); say("Summary", "added sheet " + esc(nm)) } }
    show(plog, lines.join("")); drawRules();
  }));

  /* ---------- Time machine ---------- */
  var hist = {}, hn = 0;
  S._onChanges = function (ch, snap) { if (ch.length > 60) return; ch.forEach(function (c) { var k = c[0] + "!" + c[1], old = snap[c[0]] && snap[c[0]][c[1]]; if (old === c[2]) return; if (hn > 20000) { hist = {}; hn = 0 } var l = hist[k] || (hist[k] = []); l.push({ t: Date.now(), a: old === undefined ? "" : String(old), b: c[2] === undefined ? "" : String(c[2]) }); hn++; if (l.length > 100) l.shift() }) };
  S.cellHistory = hist;
  function drawTime() {
    var id = S.selected, l = (hist[act() + "!" + id] || []).slice().reverse(); $("tmActiveCellRef").textContent = act() + "!" + id; $("tmExplanationBox").style.display = "none";
    $("tmHistoryList").innerHTML = (l.length ? l.map(function (h, i) { return '<div class="st-item"><span class="st-dim">' + new Date(h.t).toLocaleTimeString() + "</span><span><s>" + esc(h.a || "empty") + "</s> → <b>" + esc(h.b || "empty") + '</b></span><button type="button" class="tb-btn" data-back="' + i + '">Restore “' + esc((h.a || "empty").slice(0, 24)) + "”</button></div>" }).join("") : '<div class="st-dim">No edits to this cell since the workbook was opened.</div>')
      + '<div class="st-row"><b>Checkpoints</b><button type="button" class="tb-btn" id="tmSave">Save a checkpoint</button></div>' + (E.VersionControlEngine.versions.length ? E.VersionControlEngine.versions.map(function (v, i) { return '<div class="st-item"><b>' + esc(v.label) + '</b><span class="st-dim">' + S.versions.when(v) + '</span><button type="button" class="tb-btn" data-cmp="' + i + '">Compare</button><button type="button" class="tb-btn" data-res="' + i + '">Go back to this</button></div>' }).join("") : '<div class="st-dim">None yet. Checkpoints are kept on this computer.</div>') + '<div id="tmDiff"></div>';
    on("tmSave", function () { var v = S.versions.save(); toast("Saved " + v.label, "success"); drawTime() });
    $("tmHistoryList").onclick = function (e) {
      var b = e.target.closest("button"), d = b && b.dataset; if (!b) return;
      if (d.back) { var m = {}; m[id] = l[d.back].a; write(m); drawTime() }
      else if (d.res) { S.pushUndo(); S.restoreSnapshot(JSON.stringify(E.VersionControlEngine.versions[d.res].snapshot)); S.scheduleSave(); toast("Went back to " + E.VersionControlEngine.versions[d.res].label + ". Undo returns to where you were.", "success") }
      else if (d.cmp) { var x = E.VersionControlEngine.diff(E.VersionControlEngine.versions[d.cmp], S.workbook), rows = x.changed.map(function (c) { return [c.sheet + "!" + c.cell, "Changed", c.oldVal, c.newVal] }).concat(x.formulaChanged.map(function (c) { return [c.sheet + "!" + c.cell, "Formula", c.oldFormula, c.newFormula] }), x.added.filter(function (c) { return c.cell && c.value !== undefined && c.value !== "" }).map(function (c) { return [c.sheet + "!" + c.cell, "Added", "", c.value] }), x.removed.map(function (c) { return [c.sheet + "!" + c.cell, "Removed", c.oldValue, ""] })); $("tmDiff").innerHTML = rows.length ? table(["Cell", "Change", "Then", "Now"], rows, 200) : '<div class="st-dim">Nothing has changed since then.</div>' }
    };
  }
  on("btnExplainWhy", function () {
    var id = S.selected, raw = String((S.workbook.sheets[act()].cells[id] || {}).raw || ""), v = S.getValue(act(), id), box = $("tmExplanationBox");
    if (raw[0] !== "=") { show(box, raw ? "<b>" + id + "</b> holds a typed value, not a formula: " + esc(raw) : "<b>" + id + "</b> is empty."); return }
    var refs = E.extractFormulaReferences(raw).filter(function (r) { return !r.isRange }), tr = E.evaluateWithTrace ? E.evaluateWithTrace(raw.slice(1), act(), id, S.getValue) : null;
    show(box, "<div><b>" + id + " = " + esc(v && v.error ? "#" + v.error : fmt(v)) + "</b> from <code>" + esc(raw) + "</code></div><div>" + esc(S.lab.plain(raw, S.workbook.active)) + "</div>" + (tr && tr.steps.length ? "<ol>" + tr.steps.slice(0, 20).map(function (s) { return "<li><code>" + esc(s.expr) + "</code> = <b>" + esc(s.display) + "</b></li>" }).join("") + "</ol>" : "") + (refs.length ? table(["Used cell", "Value", "Contents"], refs.slice(0, 40).map(function (r) { var s = r.sheet || act(), x = S.getValue(s, r.id), c = S.workbook.sheets[s] && S.workbook.sheets[s].cells[r.id]; return [(r.sheet ? r.sheet + "!" : "") + r.id, x && x.error ? "#" + x.error : x, c ? c.raw : ""] })) : ""));
  });

  /* panels refresh whenever they are opened, whichever button opened them */
  [["workflowModal", drawRules], ["timeMachineModal", drawTime], ["queryStudioModal", function () { var i = $("sqlConsoleInput"); if (!i.dataset.touched) { i.dataset.touched = 1; i.value = "SELECT *\nFROM " + q(act()) + "\nLIMIT 25" } }]].forEach(function (p) {
    var m = $(p[0]), open = false; if (!m) return; m.classList.add("st-modal");
    new MutationObserver(function () { var o = m.style.display === "flex"; if (o && !open) { open = o; try { p[1]() } catch (e) { console.error(e) } } open = o }).observe(m, { attributes: true, attributeFilter: ["style"] });
  });

  S.studio = { $: $, esc: esc, fmt: fmt, toast: toast, act: act, cellOf: cellOf, cellsOf: cellsOf, sandbox: sandbox, write: write, toSheet: toSheet, table: table, show: show, guard: guard, on: on, seek: seek, q: q, numsOf: numsOf };

  function describe(cols) {
    var f = function (n, v) { try { return E.FUNCTIONS[n].fn([v], { getValue: function () { return "" } }) } catch (e) { return "" } }, names = [["Count", "COUNT"], ["Mean", "AVERAGE"], ["Median", "MEDIAN"], ["Standard deviation", "STDEV.S"], ["Variance", "VAR.S"], ["Skewness", "SKEW"], ["Kurtosis", "KURT"], ["Minimum", "MIN"], ["Maximum", "MAX"], ["Sum", "SUM"]];
    var data = cols.map(function (c) { return c[1].filter(function (v) { return typeof v === "number" }) }); return [["Statistic"].concat(cols.map(function (c) { return c[0] }))].concat(names.map(function (n) { return [n[0]].concat(data.map(function (d) { return f(n[1], d) })) }));
  }
  S.studio.describe = describe;
})(window.__AmiyoCtx);
