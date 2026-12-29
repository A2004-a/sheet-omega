/* Second layer for the views: shared helpers, Table options, saved table views, Calendar year and import, Timeline links and critical path. */
(function (S) {
  "use strict";
  var V = S.V, el = V.el, esc = V.esc, E = S.Engine, slice = Array.prototype.slice;

  /* ---------- shared ---------- */
  V.ask = function (title, val, fn, type) {
    var i = el("input", { class: "v-in", type: type || "text", "aria-label": title }); i.value = val == null ? "" : val;
    var d = V.dialog(title, i, [{ text: "Cancel", fn: function () { } }, { text: "Save", cls: "primary", fn: function () { return fn(i.value.trim()) } }]);
    i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); if (fn(i.value.trim()) !== false) d.close() } }; i.select();
  };
  /* fill the window with one view; Esc leaves */
  V.full = function (c, after) {
    var on = c.classList.toggle("v-full"), old = c.querySelector(":scope > .v-leave"); if (old) old.remove();
    if (on) { c.appendChild(V.btn("Leave full screen", "v-leave", function () { V.full(c, after) }, "Esc")) } if (after) after(on); return on;
  };
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || document.querySelector(".v-back,.v-menu,.cal-dlg-back,.dbt-menu")) return; var c = document.querySelector(".v-full"); if (c) { e.preventDefault(); e.stopPropagation(); var b = c.querySelector(".v-leave"); if (b) b.click(); else c.classList.remove("v-full") } }, true);
  var sv = S.switchView; S.switchView = function (v) { slice.call(document.querySelectorAll(".v-full")).forEach(function (c) { if (c !== S.viewContainers[v]) c.classList.remove("v-full") }); return sv.apply(this, arguments) };
  V.print = function (title, node) {
    var old = document.querySelector(".v-print"); if (old) old.remove(); var box = el("div", { class: "v-print" }, [el("h1", { text: title }), node]); document.body.appendChild(box); document.documentElement.classList.add("v-printing");
    var off = function () { document.documentElement.classList.remove("v-printing"); box.remove(); removeEventListener("afterprint", off) }; addEventListener("afterprint", off); setTimeout(function () { print() }, 50);
  };
  /* a list of records in a window; each opens for editing */
  V.listRows = function (title, M, rows, then) {
    var f2 = M.fields.filter(function (f) { return f !== M.title && (f.type === "choice" || f.type === "date" || f.type === "num") }).slice(0, 4), box = el("div", { class: "v-rows" });
    box.innerHTML = "<table><thead><tr><th>" + esc(M.title.h) + "</th>" + f2.map(function (f) { return "<th" + (f.type === "num" ? ' class="n"' : "") + ">" + esc(f.h) + "</th>" }).join("") + "</tr></thead><tbody>" + rows.slice(0, 300).map(function (r) { return '<tr data-r="' + r.r + '" tabindex="0"><td><b>' + esc(V.name(M, r)) + "</b></td>" + f2.map(function (f) { var t = V.text(f, r); return "<td" + (f.type === "num" ? ' class="n"' : "") + ">" + (f.type === "choice" && t !== "" ? V.chip(t, f) : esc(t)) + "</td>" }).join("") + "</tr>" }).join("") + "</tbody></table>" + (rows.length > 300 ? "<p>Showing the first 300 of " + rows.length + ".</p>" : rows.length ? "" : "<p>No records.</p>");
    var open = function (e) { var t = e.target.closest("[data-r]"); if (t) V.openRow(+t.dataset.r, then) }; box.onclick = open; box.onkeydown = function (e) { if (e.key === "Enter") open(e) };
    V.dialog(title + " (" + rows.length + ")", box, [{ text: "Close", cls: "primary", fn: function () { } }], true);
  };
  /* which group of a chart was clicked, or -1 */
  V.hit = function (svg, e, d) {
    var P = svg.__plot, r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, sl = e.target.closest && e.target.closest(".ch-slice"), i = -1;
    if (sl) { var pos = d.cats.map(function (_, k) { return k }).filter(function (k) { return d.series[0].vals[k] > 0 }); i = pos[slice.call(svg.querySelectorAll(".ch-slice")).indexOf(sl)] }
    else if (P && !P.scat) { var x = (e.clientX - r.left) * vb.width / r.width, y = (e.clientY - r.top) * vb.height / r.height; if (x < P.px || x > P.px + P.pw || y < P.py || y > P.py + P.ph) return -1; i = Math.floor((P.horiz ? (y - P.py) / P.ph : (x - P.px) / P.pw) * P.n) }
    if (i < 0 && !P) i = V.tipHit((e.target.closest && e.target.closest("[data-tip]") || svg).getAttribute("data-tip"), d);
    return i >= 0 && i < d.cats.length ? i : -1;
  };
  /* The group a mark stands for, read from its hover text ("Howrah: 24.7K", "Surya · Howrah: 21.6K"). The longest name wins. */
  V.tipHit = function (t, d) {
    var i = -1; if (!t) return i; d.cats.forEach(function (c, k) { var n = [c + ":", c + " cumulative:", c + " | ", c + " / "].some(function (x) { return t.indexOf(x) === 0 || t.indexOf(" · " + x) >= 0 || t.indexOf("-> " + x) >= 0 || t.indexOf("→ " + x) >= 0 }); if (n && (i < 0 || c.length > d.cats[i].length)) i = k }); return i;
  };
  /* one total for a whole column, as a gauge reads it */
  V.gaugeSet = function (f, agg, rows, goal) {
    var v = rows.map(function (r) { return f ? r.v[f.i] : null }).filter(function (n) { return typeof n === "number" }), s = v.reduce(function (a, b) { return a + b }, 0), n = agg === "count" || !f ? rows.length : !v.length ? null : agg === "avg" ? s / v.length : agg === "min" ? SOmin(null, v) : agg === "max" ? SOmax(null, v) : s, name = agg === "count" || !f ? "Records" : { avg: "Average ", min: "Lowest ", max: "Highest " }[agg] ? { avg: "Average ", min: "Lowest ", max: "Highest " }[agg] + f.h : "Total " + f.h;
    return { cats: [name], xs: [1], groups: [rows], series: [{ name: name, f: f, vals: [n] }].concat(goal > 0 ? [{ name: "goal " + (+goal).toLocaleString(), vals: [goal] }] : []), grouped: true, note: "", title: "", head: true, catCol: true };
  };
  /* Move records to another place in the sheet. before = sheet row, or null for the end. Returns an error text or "". */
  V.moveRows = function (M, rs, before) {
    var rows = M.rows.map(function (r) { return r.r }), order = rows.filter(function (r) { return rs.indexOf(r) < 0 }), at = before === null ? order.length : order.indexOf(before), mv = rs.keep ? rs : rows.filter(function (r) { return rs.indexOf(r) >= 0 }); if (at < 0) return "";
    order.splice.apply(order, [at, 0].concat(mv)); var a = 0, b = rows.length - 1; while (a <= b && order[a] === rows[a]) a++; while (b > a && order[b] === rows[b]) b--; if (a > b) return "";
    var sh = S.workbook.sheets[S.workbook.active], cols = M.fields.map(function (f) { return f.col }), bad = "", lo = rows[a], hi = rows[b];
    if ((sh.merges || []).some(function (m) { return !(m.r2 < lo || m.r1 > hi) })) return "Merged cells are in the way, so the order can't be changed.";
    for (var i = a; i <= b && !bad; i++) cols.forEach(function (c) {
      var id = E.cellId(c, rows[i]), x = S.cells[id]; if (bad || !x) return; if (S.prCellLocked(id)) { bad = "Those cells are locked. Unprotect the sheet first."; return }
      if (typeof x.raw === "string" && x.raw.charAt(0) === "=") { var k, re = /('[^']*'!|[A-Za-z_]\w*!)?\$?[A-Z]{1,3}(\$?)(\d+)(?![\d(])/g, t = x.raw.replace(/"[^"]*"/g, '""'); while (k = re.exec(t)) if (!k[1] && !k[2] && +k[3] !== rows[i] + 1) { bad = "Formulas in " + M.fields.filter(function (f) { return f.col === c })[0].h + " use other rows, so the order can't be changed."; return } }
    });
    if (bad) return bad; S.pushUndo(); var snap = {}; for (i = a; i <= b; i++) cols.forEach(function (c) { var id = E.cellId(c, order[i]); snap[id] = S.cells[id] ? JSON.parse(JSON.stringify(S.cells[id])) : null });
    for (i = a; i <= b; i++) cols.forEach(function (c) { var x = snap[E.cellId(c, order[i])], id = E.cellId(c, rows[i]); if (!x) { if (S.cells[id]) S.getCell(id).raw = ""; return } if (typeof x.raw === "string" && x.raw.charAt(0) === "=") x.raw = E.shiftFormula(x.raw, 0, rows[i] - order[i]); var y = S.getCell(id); Object.keys(y).forEach(function (k) { if (!(k in x)) delete y[k] }); Object.keys(x).forEach(function (k) { y[k] = x[k] }) });
    V.done(); return "";
  };

  /* ---------- a new column with a type ---------- */
  V.newColumn = function (then, preset) {
    var M = V.model(); if (!M.fields.length) return S.switchView("grid"); preset = preset || {};
    var name = el("input", { class: "v-in", placeholder: "Name", "aria-label": "Column name" }), type = V.select("Type", [["text", "Text"], ["num", "Number"], ["money", "Money"], ["pct", "Percent"], ["date", "Date"], ["choice", "Choice"], ["check", "Tick box"], ["fx", "Formula"]], preset.type || "text", function () { show() }), more = el("input", { class: "v-in" }), hint = el("p", { class: "vc-note" }), err = el("div", { class: "v-err", role: "alert" }); name.value = preset.name || "";
    var show = function () { var t = type.value; more.style.display = t === "choice" || t === "fx" ? "" : "none"; more.placeholder = t === "choice" ? "Choices, separated by commas" : "=[" + (M.fields[1] || M.fields[0]).h + "]*2"; more.setAttribute("aria-label", more.placeholder); hint.textContent = t === "fx" ? "Put column names in square brackets. The formula is filled in for every row." : t === "choice" ? "For example: To do, In progress, Done" : "" }; show();
    var save = function () {
      var h = name.value.trim(), t = type.value, col = M.fields[M.fields.length - 1].col + 1, head = M.m.sheetRows[0], list, fx; err.textContent = "";
      if (!h) { err.textContent = "Type a name."; name.focus(); return false } if (M.fields.some(function (f) { return f.h.toLowerCase() === h.toLowerCase() })) { err.textContent = "There is already a column with this name."; return false }
      if (t === "choice") { list = more.value.split(",").map(function (x) { return x.trim() }).filter(Boolean); if (!list.length) { err.textContent = "Type at least one choice."; return false } }
      if (t === "fx") { var miss = ""; fx = more.value.trim(); if (!fx) { err.textContent = "Type a formula."; return false } if (fx.charAt(0) !== "=") fx = "=" + fx; fx = fx.replace(/\[([^\]]+)\]/g, function (_, n) { var f = M.fields.filter(function (x) { return x.h.toLowerCase() === n.trim().toLowerCase() })[0]; if (!f) { miss = miss || n; return "" } return E.colName(f.col) + "\u0001" }); if (miss) { err.textContent = "There is no column named " + miss + "."; return false } }
      if (col >= S.numCols) S.growSheet(0, 1, true); if (S.prCellLocked(E.cellId(col, head))) { S.prToast(); return false }
      S.pushUndo(); var h0 = S.getCell(E.cellId(col - 1, head)), hc = S.getCell(E.cellId(col, head)); hc.raw = h; hc.fmt = JSON.parse(JSON.stringify(h0.fmt || {}));
      var fmt = { money: "currency_inr", pct: "percent", num: "number" }[t], like = M.fields.filter(function (f) { return f.src && /^currency/.test(f.src.numfmt || "") })[0]; if (t === "money" && like) fmt = like.src.numfmt;
      (M.rows.length ? M.rows.map(function (r) { return r.r }) : [M.next]).forEach(function (r) { var x = S.getCell(E.cellId(col, r)); if (fmt) x.numfmt = fmt; if (list) x.dv = { type: "list", list: list.slice() }; if (t === "check") { x.widget = { type: "checkbox" }; x.raw = "FALSE" } if (t === "date") x.dv = { type: "date", op: "between", a: "1900-01-01", b: "9999-12-31", mode: "warn" }; if (fx && M.rows.length) x.raw = fx.replace(/\u0001/g, String(r + 1)) });
      V.done(); then && then(h);
    };
    var d = V.dialog("New column", el("div", { class: "v-fields" }, [name, type, more, hint, err]), [{ text: "Cancel", fn: function () { } }, { text: "Add column", cls: "primary", fn: save }]); d.box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); if (save() !== false) d.close() } });
  };

  /* ---------- Table ---------- */
  S.vxRename = function (col, was, head, draw) { V.ask("Rename column", was, function (v) { if (!v) return false; if (v === was) return; var id = E.cellId(col, head); if (S.prCellLocked(id)) { S.prToast(); return } S.pushUndo(); S.getCell(id).raw = v; V.done(); draw() }) };
  S.vxColStats = function (m, i, f, rows, text) {
    var vals = rows.map(function (r) { return r.v[i] }), full = vals.filter(function (v) { return v !== "" && v != null }), uniq = new Set(full.map(String)).size, nums = full.filter(function (v) { return typeof v === "number" }), li = [["Filled", full.length + " of " + rows.length], ["Different", uniq]], nf = function (n) { return S.formatNumber(Number(n.toPrecision(12)), f.src && f.src.numfmt || "general") };
    if (nums.length && nums.length === full.length) { var s = nums.reduce(function (a, b) { return a + b }, 0), o = nums.slice().sort(function (a, b) { return a - b }), h = o.length >> 1; li.push(["Total", nf(s)], ["Average", nf(s / nums.length)], ["Middle", nf(o.length % 2 ? o[h] : (o[h - 1] + o[h]) / 2)], ["Range", nf(o[0]) + " – " + nf(o[o.length - 1])]) }
    var bar = el("dl", { class: "dbt-stats" }); li.forEach(function (x) { bar.appendChild(el("div", {}, [el("dt", { text: x[0] }), el("dd", { text: String(x[1]) })])) }); m.querySelector(".dbt-card").insertBefore(bar, m.querySelectorAll(".dbt-row")[1]);
  };
  S.vxTable = function (x) {
    var c = x.c, st = x.st, g = V.cfg("table"), bar = c.querySelector(".dbt-bar"), tb = c.querySelector("table.dbt"); if (!x.headers.length || !bar) return;
    var agg = c.querySelector("#dbAgg"), H = x.headers, cols = x.matrix.cols, box = c.querySelector(".dbt-scroll"), at = function (h) { return H.indexOf(h) }, keep = function () { S.scheduleSave(); x.draw() };
    if (box) { box.style.setProperty("--no-w", tb.querySelector("th.dbt-no").offsetWidth + "px"); box.dataset.rows = g.rows || "normal"; box.classList.toggle("dbt-freeze", g.freeze !== false) }
    c.querySelector("#btnDbAddCol").onclick = function () { V.newColumn(function () { x.draw() }) };
    var snap = function () { return { q: st.q, sort: st.sort >= 0 ? [H[st.sort], st.dir] : null, sort2: st.sort >= 0 && st.sort2 >= 0 ? [H[st.sort2], st.dir2] : null, agg: st.agg, group: st.group === null ? null : H[cols.indexOf(st.group)], f: H.map(function (h, i) { return [h, st.filters[cols[i]] || null, st.between && st.between[cols[i]] || null, !!st.hidden[cols[i]]] }).filter(function (a) { return a[1] || a[2] || a[3] }) } };
    var put = function (v) { st.q = v.q || ""; st.sort = v.sort ? at(v.sort[0]) : -1; st.dir = v.sort ? v.sort[1] : 1; st.sort2 = v.sort2 ? at(v.sort2[0]) : -1; st.dir2 = v.sort2 ? v.sort2[1] : 1; st.agg = v.agg || "Sum"; st.group = v.group && at(v.group) >= 0 ? cols[at(v.group)] : null; st.filters = {}; st.between = {}; st.hidden = {}; (v.f || []).forEach(function (a) { var i = at(a[0]); if (i < 0) return; if (a[1]) st.filters[cols[i]] = a[1]; if (a[2]) st.between[cols[i]] = a[2]; if (a[3]) st.hidden[cols[i]] = true }) };
    var same = function (v) { return JSON.stringify(v.v) === JSON.stringify(snap()) };
    var views = g.views || [], cur = views.filter(same)[0];
    bar.insertBefore(V.btn((cur ? cur.name : "View") + " ▾", "tb-btn", function (b) {
      V.menu(b, [{ head: "Saved views" }].concat(views.map(function (v) { return { text: v.name, on: v === cur, fn: function () { put(v.v); x.draw() } } }), [{ text: "All records", on: !views.length && !st.q && st.sort < 0 && !snap().f.length ? true : false, fn: function () { put({ agg: st.agg }); x.draw() } }, { text: "Save this view…", fn: function () { V.ask("Name of this view", cur ? cur.name : "", function (n) { if (!n) return false; g.views = views.filter(function (v) { return v.name !== n }).concat({ name: n, v: snap() }).slice(-20); keep() }) } }, cur ? { text: "Delete “" + cur.name + "”", fn: function () { g.views = views.filter(function (v) { return v !== cur }); keep() } } : null, "-", { text: "Columns…", fn: columns }, { text: "Keep the first column in sight", on: g.freeze !== false, fn: function () { g.freeze = g.freeze === false; keep() } }, "-", { head: "Row height" }], [["compact", "Compact"], ["normal", "Normal"], ["tall", "Tall, wrap text"]].map(function (r) { return { text: r[1], on: (g.rows || "normal") === r[0], fn: function () { g.rows = r[0]; keep() } } })).filter(Boolean));
    }, "Saved views, columns and row height"), c.querySelector("#btnDbViewAddRecord"));
    function columns() {
      var ck = H.map(function (h, i) { var k = el("input", { type: "checkbox" }); k.checked = !st.hidden[cols[i]]; return k });
      V.dialog("Columns to show", el("div", { class: "dh-flt" }, H.map(function (h, i) { return el("label", { class: "vc-tick" }, [ck[i], h]) })), [{ text: "Show all", fn: function () { ck.forEach(function (k) { k.checked = true }); return false } }, { text: "Apply", cls: "primary", fn: function () { if (!ck.some(function (k) { return k.checked })) { V.toast("Keep at least one column."); return false } st.hidden = {}; ck.forEach(function (k, i) { if (!k.checked) { st.hidden[cols[i]] = true; delete st.filters[cols[i]]; if (st.between) delete st.between[cols[i]] } }); x.draw() } }]);
    }
    if (st.selecting) {
      var dup = c.querySelector("#btnDbDup"), all = el("input", { type: "checkbox", "aria-label": "Select all rows shown" }), th = tb.querySelector("th.dbt-no"), say = function () { var n = x.picked().length; set.textContent = n ? "Set value (" + n + ")" : "Set value"; all.checked = n > 0 && n === x.shown().length };
      var set = V.btn("Set value", "tb-btn", function () {
        var rs = x.picked(); if (!rs.length) return V.toast("Tick the rows first."); var can = x.F.filter(function (f) { return !f.formula }), hold = el("div", {}), ed, pick = V.select("Column", can.map(function (f) { return [f.i, f.h] }), can[0].i, function () { mk() }), mk = function () { var f = x.F[+pick.value]; hold.textContent = ""; ed = V.editor(f, ""); hold.appendChild(ed.box) }; mk();
        V.dialog("Set a value in " + rs.length + (rs.length === 1 ? " row" : " rows"), el("div", { class: "v-fields" }, [pick, hold]), [{ text: "Cancel", fn: function () { } }, { text: "Set value", cls: "primary", fn: function () { var bad = V.write(rs.map(function (r) { return { f: ed.f, r: r, val: ed.get() } })); if (bad) { ed.error(bad); return false } x.draw(); V.toast(rs.length + (rs.length === 1 ? " row" : " rows") + " changed. Undo brings the old values back.") } }]);
      }, "Put one value in all ticked rows");
      dup.parentNode.insertBefore(set, dup); th.textContent = ""; th.appendChild(all); all.onclick = function (e) { e.stopPropagation(); var on = all.checked; st.sel = {}; if (on) x.shown().forEach(function (r) { st.sel[r.r] = true }); slice.call(c.querySelectorAll("[data-pick]")).forEach(function (k) { k.checked = on }); say() }; c.querySelector(".dbt-scroll").addEventListener("change", function () { setTimeout(say) }); say();
    }
  };

  /* ---------- Calendar: year page, stretch an event, bring in an .ics file ---------- */
  var MONN = "January February March April May June July August September October November December".split(" ");
  function icsRows(t) {
    var out = [], cur = null; t.replace(/\r?\n[ \t]/g, "").split(/\r?\n/).forEach(function (l) {
      if (l === "BEGIN:VEVENT") { cur = {}; return } if (l === "END:VEVENT") { if (cur && cur.s) out.push(cur); cur = null; return } if (!cur) return;
      var k = l.indexOf(":"), n = l.slice(0, k).split(";")[0].toUpperCase(), v = l.slice(k + 1);
      if (n === "SUMMARY") cur.t = v.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1"); if (n === "RRULE") cur.rule = v; if (n === "EXDATE") (cur.ex = cur.ex || []).push.apply(cur.ex, (v.match(/\d{8}/g) || []).map(function (d) { return Date.UTC(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)) / 864e5 })); if (n === "RRULE") cur.r = /UNTIL=|COUNT=|INTERVAL=(?!1(?:;|$))|BYDAY=[^;]*,|BYDAY=[+-]?\d|BYSETPOS|BYMONTHDAY=[^;]*[,-]/.test(v) ? "?" : { DAILY: "Daily", WEEKLY: "Weekly", MONTHLY: "Monthly", YEARLY: "Yearly" }[(/FREQ=(\w+)/.exec(v) || [])[1]];
      if (n === "DTSTART" || n === "DTEND") { var m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/.exec(v); if (!m) return; var o; if (m[4]) { var d = m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); o = { d: Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), h: ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) } } else o = { d: Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) - (n === "DTEND" ? 1 : 0), h: "" }; cur[n === "DTSTART" ? "s" : "e"] = o }
    }); return out;
  }
  /* the dates of a repeat a sheet can't keep as one row, up to two years ahead */
  function repeats(rule, s, ex) {
    var o = {}; rule.toUpperCase().split(";").forEach(function (p) { var k = p.split("="); o[k[0]] = k[1] }); if (o.BYSETPOS || o.BYWEEKNO || o.BYYEARDAY || !/^(DAILY|WEEKLY|MONTHLY|YEARLY)$/.test(o.FREQ)) return null;
    var D = "SU MO TU WE TH FR SA".split(" "), by = (o.BYDAY || "").split(",").filter(Boolean).map(function (x) { var m = /^([+-]?\d+)?(\w\w)$/.exec(x); return m && { n: +m[1] || 0, d: D.indexOf(m[2]) } }), md = (o.BYMONTHDAY || "").split(",").filter(Boolean).map(Number), mo = (o.BYMONTH || "").split(",").filter(Boolean).map(Number), iv = +o.INTERVAL || 1, left = +o.COUNT || Infinity, a = new Date(s * 864e5), u = /^(\d{4})(\d\d)(\d\d)/.exec(o.UNTIL || ""), end = Math.min(u ? Date.UTC(+u[1], u[2] - 1, +u[3]) / 864e5 : Infinity, Math.max(V.today(), s) + 731), out = [], wk = function (d) { return Math.floor((d + 3) / 7) };
    for (var d = s; d <= end && left > 0 && out.length < 800; d++) {
      var t = new Date(d * 864e5), w = t.getUTCDay(), dd = t.getUTCDate(), len = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(), ms = (t.getUTCFullYear() - a.getUTCFullYear()) * 12 + t.getUTCMonth() - a.getUTCMonth(), inDay = by.some(function (x) { return x && x.d === w && (!x.n || x.n === (x.n > 0 ? Math.ceil(dd / 7) : -Math.ceil((len - dd + 1) / 7))) }), inMd = md.some(function (x) { return x === dd || x < 0 && len + x + 1 === dd });
      var ok = o.FREQ === "DAILY" ? (d - s) % iv === 0 && (!by.length || inDay) : o.FREQ === "WEEKLY" ? (wk(d) - wk(s)) % iv === 0 && (by.length ? inDay : w === a.getUTCDay()) : (o.FREQ === "MONTHLY" ? ms % iv === 0 : (t.getUTCFullYear() - a.getUTCFullYear()) % iv === 0 && (mo.length || t.getUTCMonth() === a.getUTCMonth())) && (by.length && md.length ? inDay && inMd : by.length ? inDay : md.length ? inMd : dd === a.getUTCDate());
      if (ok && mo.length && mo.indexOf(t.getUTCMonth() + 1) < 0) ok = false; if (!ok) continue; left--; if (!ex || ex.indexOf(d) < 0) out.push(d);
    } return out;
  }
  V.icsRepeats = repeats; V.icsRows = icsRows;
  V.addIcs = function (text, x) {
    var ev = [], spread = 0; icsRows(text).forEach(function (q) { var l = q.rule && (q.r === "?" || q.ex) ? repeats(q.rule, q.s.d, q.ex) : null; if (!l) return ev.push(q); spread++; l.forEach(function (d) { ev.push({ t: q.t, s: { d: d, h: q.s.h }, e: q.e && { d: d + q.e.d - q.s.d, h: q.e.h } }) }) }); var M = V.model(), f = function (i) { return i >= 0 ? M.fields.filter(function (y) { return y.col === x.matrix.cols[i] })[0] : null }, fd = f(x.di), ft = f(x.ti), fe = f(x.endIdx), fh = f(x.timeIdx), fr = f(x.repIdx), added = 0, dup = 0, odd = 0, err = "";
    if (!ev.length) { V.toast("No events were found in that file.", "error"); return 0 } if (!fd || !ft) { V.toast("This sheet needs a title column and a date column first.", "error"); return 0 }
    var have = {}; M.rows.forEach(function (r) { have[V.text(ft, r).toLowerCase() + "|" + V.day(r.v[fd.i])] = 1 });
    V.once(function () { ev.slice(0, 2000).forEach(function (q) { if (err) return; var k = (q.t || "Event").toLowerCase() + "|" + q.s.d; if (have[k]) { dup++; return } have[k] = 1; M = V.model(); var v = {}; v[ft.i] = q.t || "Event"; v[fd.i] = V.iso(q.s.d) + (q.s.h && !fh ? " " + q.s.h : ""); if (fe && q.e) v[fe.i] = V.iso(q.e.d); if (fh && q.s.h) v[fh.i] = q.s.h; if (q.r && (q.r === "?" || !fr)) odd++; else if (q.r) v[fr.i] = q.r; var a = V.add(M, v); if (a.error) err = a.error; else added++ }) });
    V.toast((added ? added + (added === 1 ? " event" : " events") + " added." : "Nothing added.") + (dup ? " " + dup + " already there." : "") + (odd ? " " + odd + (odd === 1 ? " repeats in a way" : " repeat in ways") + " this sheet can't keep, so only the first date was added." : "") + (ev.length > 2000 ? " Only the first 2,000 events were read." : "") + (spread ? " " + spread + (spread === 1 ? " repeating event was" : " repeating events were") + " written out as separate dates, up to two years ahead." : "") + (err ? " " + err : ""), err && !added ? "error" : "info"); return added;
  };
  S.vxCalendar = function (x) {
    var c = x.c, st = x.st, wrap = x.wrap, g = x.cfg, bar = c.querySelector(".cal-bar"), M = null, field = function (i) { M = M || V.model(); return M.fields.filter(function (f) { return f.col === x.matrix.cols[i] })[0] };
    bar.insertBefore(V.btn("⋯", "ic", function (b) {
      var can = x.headers.map(function (h, i) { return i }).filter(function (i) { if (i === x.di || i === x.ti) return false; var f = field(i); return f && (f.type === "choice" || f.person) });
      V.menu(b, [{ text: "Bring in an .ics file…", fn: function () { var i = el("input", { type: "file", accept: ".ics,text/calendar" }); i.onchange = function () { var r = new FileReader(); r.onload = function () { if (V.addIcs(String(r.result), x)) x.draw() }; if (i.files[0]) r.readAsText(i.files[0]) }; i.click() } }, { text: "Print this page", fn: function () { var n = wrap.cloneNode(true); V.print("", n) } }].concat(can.length ? ["-", { head: "Colour by" }] : [], can.map(function (i) { return { text: x.headers[i], on: i === x.si, fn: function () { g.color = x.headers[i]; S.scheduleSave(); x.draw() } } })));
    }, "More calendar options"), c.querySelector("#btnCalAddEvent"));
    if (st.mode === "year") return year(); if (x.endIdx < 0) return;
    /* stretch an event by its right edge */
    slice.call(wrap.querySelectorAll(".calendar-days-grid [data-ev]:not(.cal-to)")).forEach(function (b) {
      var e = x.visible[+b.dataset.ev]; if (!e || e.rep || !e.endId) return; var f = field(x.endIdx); if (!f || f.formula) return; var gp = el("i", { class: "cal-grip", title: "Drag to change the last day" }), start = V.day(e.date.y + "-" + ("0" + (e.date.m + 1)).slice(-2) + "-" + ("0" + e.date.d).slice(-2)); b.appendChild(gp);
      gp.onclick = function (q) { q.stopPropagation() }; gp.onpointerdown = function (q) {
        q.preventDefault(); q.stopPropagation(); b.draggable = false; var to = null, mark = function () { slice.call(wrap.querySelectorAll("[data-date]")).forEach(function (d) { var n = V.day(d.dataset.date); d.classList.toggle("cal-span", to !== null && n >= start && n <= to) }) };
        var mv = function (p) { var d = document.elementsFromPoint(p.clientX, p.clientY).map(function (n) { return n.closest && n.closest("[data-date]") }).filter(Boolean)[0]; if (d) { to = Math.max(start, V.day(d.dataset.date)); mark() } }, up = function () { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); var t = to; to = null; mark(); b.draggable = true; if (t === null) return; var bad = V.write([{ f: f, r: e.row - 1, val: V.iso(t) }]); if (bad) V.toast(bad, "error"); x.draw() };
        addEventListener("pointermove", mv); addEventListener("pointerup", up);
      };
    });
    function year() {
      var y = st.y, count = {}, a = Date.UTC(y, 0, 1) / 864e5, z = Date.UTC(y, 11, 31) / 864e5, tot = 0, num = function (p) { return Math.round(Date.UTC(p.y, p.m, p.d) / 864e5) }, put = function (d, e) { if (d >= a && d <= z) { (count[d] = count[d] || []).push(e); return true } };
      x.events.forEach(function (e) {
        var s = num(e.date), f = e.end ? num(e.end) : s, un = e.until ? num(e.until) : Infinity, any = false; if (!e.rep) { for (var d = Math.max(s, a); d <= Math.min(f, z); d++) any = put(d, e) || any }
        else if (e.rep === "d" || e.rep === "w") { var p = e.rep === "d" ? 1 : 7; for (d = s + Math.max(0, Math.ceil((a - s) / p)) * p; d <= z && d <= un; d += p) any = put(d, e) || any }
        else for (var m = 0; m < 12; m++) { if (e.rep === "y" && m !== e.date.m) continue; var t = new Date(Date.UTC(y, m, e.date.d)); d = t.getTime() / 864e5; if (t.getUTCMonth() === m && d >= s && d <= un) any = put(d, e) || any } if (any) tot++;
      });
      var mx = Math.max(1, SOmax(null, Object.keys(count).map(function (k) { return count[k].length }).concat(0))), today = V.today(), html = '<div class="cal-year">' + MONN.map(function (n, m) {
        var f = new Date(Date.UTC(y, m, 1)), lead = (f.getUTCDay() + 7 - x.mon) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), h = '<section><button type="button" class="cal-ym" data-m="' + m + '">' + n + "</button><div>" + ["S", "M", "T", "W", "T", "F", "S"].map(function (_, i, l) { return "<i>" + l[(i + x.mon) % 7] + "</i>" }).join(""); for (var i = 0; i < lead; i++) h += "<span></span>";
        for (i = 1; i <= days; i++) { var d = f.getTime() / 864e5 + i - 1, l = count[d]; h += '<button type="button" data-d="' + d + '"' + (d === today ? ' class="now"' : "") + (l ? ' data-n style="--h:' + Math.round(22 + l.length / mx * 60) + '%" title="' + esc(l.slice(0, 6).map(function (e) { return e.title }).join(", ") + (l.length > 6 ? "…" : "")) + '"' : "") + ">" + i + "</button>" } return h + "</div></section>";
      }).join("") + "</div>";
      slice.call(c.querySelectorAll(".calendar-grid-header,.calendar-days-grid,.cal-agenda,.cal-legend")).forEach(function (n) { n.remove() }); bar.querySelector("strong").textContent = y; bar.querySelector(":scope > span:not(.cal-seg)").textContent = tot + " this year · " + x.events.length + " in total"; var n = el("div", {}); n.innerHTML = html; n = n.firstChild; wrap.insertBefore(n, bar.nextSibling);
      n.onclick = function (e) {
        e.stopPropagation(); var m = e.target.closest("[data-m]"), d = e.target.closest("[data-d]"); if (m) { st.m = +m.dataset.m; st.mode = "month"; return x.draw() } if (!d) return; var l = count[+d.dataset.d], p = new Date(+d.dataset.d * 864e5), open = function () { st.m = p.getUTCMonth(); st.mode = "month"; x.draw() };
        if (!l) return open(); V.menu(d, [{ head: V.nice(+d.dataset.d) }].concat(l.slice(0, 20).map(function (e2) { return { text: (e2.time ? e2.time + " " : "") + e2.title, fn: function () { x.edit(e2) } } }), ["-", { text: "Open this month", fn: open }]));
      };
    }
  };

  /* ---------- Timeline: links, critical path, overlaps, picture ---------- */
  S.vxTimeline = function (x) {
    var c = x.c, m = x.m, T = x.tasks, g = x.cfg, tools = c.querySelector(".tl-tools"), body = c.querySelector(".tl-body"); if (!tools) return;
    var idx = {}, dup = {}, all = m.tasks; all.forEach(function (t) { var k = t.title.trim().toLowerCase(); if (idx[k]) dup[k] = 1; else idx[k] = t; idx["#" + (t.row + 1)] = t });
    all.forEach(function (t) { t.pre = []; t.next = [] }); all.forEach(function (t) { if (t.dep) t.dep.split(/[,;]/).forEach(function (d) { var k = d.trim().toLowerCase(), p = idx[k] || idx["#" + k.replace(/^row\s*/, "")]; if (p && p !== t && t.pre.indexOf(p) < 0) { t.pre.push(p); p.next.push(t) } }) });
    var linked = all.filter(function (t) { return t.pre.length }), clash = linked.filter(function (t) { return t.pct !== 100 && t.pre.some(function (p) { return p.e >= t.s }) });
    /* tasks that can't slip without moving the end */
    var crit = function () { var ch = all.filter(function (t) { return t.pre.length || t.next.length }), end = SOmax(null, ch.map(function (t) { return t.e }).concat(-1e9)), seen = new Map(), lf = function (t, path) { if (seen.has(t)) return seen.get(t); if (path.indexOf(t) >= 0) return end; var v = t.next.reduce(function (a, n) { return Math.min(a, lf(n, path.concat(t)) - (n.e - n.s) - 1) }, end); seen.set(t, v); return v }; return ch.filter(function (t) { return lf(t, []) <= t.e }) };
    if (g.crit) { var cl = crit(); T.forEach(function (t, i) { var b = c.querySelector('.tl-bar[data-i="' + i + '"]'); if (b) b.classList.toggle("tl-crit", cl.indexOf(t) >= 0) }); var key = c.querySelector(".tl-key"); if (key) key.insertAdjacentHTML("afterbegin", cl.length ? '<span class="tl-ck">Critical path (' + cl.length + ")</span> " : "No critical path: link tasks first. ") }
    var push = function (start) { /* move every linked task that starts too early; returns {row:[s,e]} */
      var np = new Map(), q = start.slice(), n = 0, S0 = function (t) { return np.get(t) || [t.s, t.e] }; while (q.length && n++ < 5000) { var t = q.shift(), need = SOmax(null, t.pre.map(function (p) { return S0(p)[1] + 1 }).concat(-1e9)), s = S0(t); if (t.pct !== 100 && need > s[0]) np.set(t, [need, need + s[1] - s[0]]); if (t.pct !== 100 && need > s[0] || start.indexOf(t) >= 0 && n <= start.length) q = q.concat(t.next) } return n >= 5000 ? null : np;
    };
    var saveAll = function (np) { if (!np) return V.toast("These links go round in a circle. Check the " + m.headers[m.dep] + " column.", "error"); var k = 0, ok = true; V.once(function () { np.forEach(function (v, t) { if (ok && x.save(m, t, v[0], v[1]) === false) ok = false; else if (ok) k++ }) }); if (k) V.toast(k + (k === 1 ? " task" : " tasks") + " moved so that each starts after the one before it. Undo brings the dates back."); x.draw() };
    if (clash.length) tools.insertBefore(V.btn("Fix " + clash.length + (clash.length === 1 ? " overlap" : " overlaps"), "", function () { saveAll(push(clash)) }, "Tasks that start before the task they depend on has ended"), tools.querySelector("[data-add]"));
    tools.insertBefore(V.btn("⋯", "ic", function (b) {
      V.menu(b, [{ text: "Show the critical path", on: !!g.crit, fn: function () { g.crit = !g.crit; S.scheduleSave(); x.draw() } }, { text: "Save picture (PNG)", fn: shot }, { text: "Full screen", fn: function () { V.full(c, function () { x.draw() }) } }]);
    }, "More timeline options"), tools.querySelector("[data-add]"));
    /* drag from the dot at the end of a bar to another task */
    if (body) slice.call(body.querySelectorAll(".tl-bar")).forEach(function (b) {
      var t = T[+b.dataset.i], dot = el("i", { class: "tl-dot", title: "Drag to the task that comes next" }); b.appendChild(dot);
      dot.onpointerdown = function (e) {
        e.stopPropagation(); e.preventDefault(); var o = body.getBoundingClientRect(), nm = body.querySelector(".tl-name"), sx = dot.getBoundingClientRect(), x0 = sx.left + 4 - o.left, y0 = sx.top + 4 - o.top, box = el("div", { class: "tl-rub" }), over = null; body.appendChild(box);
        var mv = function (q) { var dx = q.clientX - o.left - x0, dy = q.clientY - o.top - y0; box.style.cssText = "left:" + x0 + "px;top:" + y0 + "px;width:" + Math.hypot(dx, dy) + "px;transform:rotate(" + Math.atan2(dy, dx) + "rad)"; var r = document.elementsFromPoint(q.clientX, q.clientY).map(function (n) { return n.closest && n.closest(".tl-row") }).filter(Boolean)[0]; if (over) over.classList.remove("tl-aim"); over = r && r.querySelector("[data-open]") ? r : null; if (over) over.classList.add("tl-aim") };
        var up = function () { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); box.remove(); if (over) { over.classList.remove("tl-aim"); link(t, T[+over.querySelector("[data-open]").dataset.open]) } }; addEventListener("pointermove", mv); addEventListener("pointerup", up);
      };
      dot.onclick = function (e) { e.stopPropagation() };
    });
    function link(a, b) {
      if (!b || a === b) return; var f, M = V.model(), name = dup[a.title.trim().toLowerCase()] || /[,;]/.test(a.title) ? "row " + (a.row + 1) : a.title, reach = function (t, seen) { return t === a || seen.indexOf(t) < 0 && t.next.some(function (n) { return reach(n, seen.concat(t)) }) };
      if (b.pre.indexOf(a) >= 0) { var left = b.dep.split(/[,;]/).map(function (s) { return s.trim() }).filter(function (d) { var k = d.toLowerCase(); return idx[k] !== a && idx["#" + k.replace(/^row\s*/, "")] !== a }); f = M.fields[m.dep]; var bad0 = V.write([{ f: f, r: b.row, val: left.join(", ") }]); V.toast(bad0 || "Link removed.", bad0 ? "error" : "info"); return x.draw() }
      if (reach(b, [])) return V.toast("That would make a circle: " + a.title + " already waits for " + b.title + ".", "error");
      V.once(function () {
        if (m.dep < 0) { var col = M.fields[M.fields.length - 1].col + 1; if (col >= S.numCols) S.growSheet(0, 1, true); if (S.prCellLocked(E.cellId(col, b.row))) return S.prToast(); var h0 = S.getCell(E.cellId(col - 1, M.m.sheetRows[0])), h = S.getCell(E.cellId(col, M.m.sheetRows[0])); h.raw = "Depends on"; h.fmt = JSON.parse(JSON.stringify(h0.fmt || {})); S.getCell(E.cellId(col, b.row)).raw = name; V.done() }
        else { f = M.fields[m.dep]; if (f.formula) return V.toast(f.h + " is worked out by a formula.", "error"); if (S.prCellLocked(V.id(f, b.row))) return S.prToast(); S.getCell(V.id(f, b.row)).raw = (b.dep.trim() ? b.dep.trim() + ", " : "") + name; V.done() }
      }); V.toast(b.title + " now comes after " + a.title + ". Draw the same link again to remove it."); x.draw();
    }
    function shot() {
      var W = 1400, left = 230, rh = 30, H = 76 + T.length * rh + 20, px = (W - left - 24) / Math.max(1, x.hi - x.lo + 1), cv = document.createElement("canvas"), k = H > 6000 ? 1 : 2; cv.width = W * k; cv.height = H * k; var q = cv.getContext("2d"), cs = getComputedStyle(document.documentElement), css = function (n, d) { return cs.getPropertyValue(n).trim() || d }, F = "-apple-system,BlinkMacSystemFont,Arial,sans-serif"; q.scale(k, k);
      q.fillStyle = css("--paper", "#fff"); q.fillRect(0, 0, W, H); q.fillStyle = css("--text", "#222"); q.font = "700 18px " + F; q.fillText(S.workbook.active, 20, 30); var X = function (n) { return left + (n - x.lo) * px }, mut = css("--text-muted", "#667"), ln = css("--line", "#ddd"), last = -99;
      for (var n = x.lo; n <= x.hi; n++) { var d = new Date(n * 864e5); if (d.getUTCDate() !== 1 && n !== x.lo) continue; q.strokeStyle = ln; q.beginPath(); q.moveTo(X(n), 48); q.lineTo(X(n), H - 16); q.stroke(); if (X(n) - last > 62) { last = X(n); q.fillStyle = mut; q.font = "500 11px " + F; q.fillText(d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }), X(n) + 4, 60) } }
      T.forEach(function (t, i) { var y = 72 + i * rh, b = c.querySelector('.tl-bar[data-i="' + i + '"]'), col = b && getComputedStyle(b).backgroundColor; q.fillStyle = css("--text", "#222"); q.font = "500 12px " + F; q.fillText(t.title.length > 32 ? t.title.slice(0, 31) + "…" : t.title, 20, y + 14, left - 30); q.fillStyle = col && !/, 0\)$/.test(col) ? col : "#257de0"; q.beginPath(); if (t.milestone) { q.arc(X(t.s + .5), y + 10, 6, 0, 7) } else if (q.roundRect) q.roundRect(X(t.s), y + 2, Math.max(4, (t.e - t.s + 1) * px), 16, 4); else q.rect(X(t.s), y + 2, Math.max(4, (t.e - t.s + 1) * px), 16); q.fill() });
      if (x.today >= x.lo && x.today <= x.hi) { q.strokeStyle = "#dc3f3f"; q.lineWidth = 1.5; q.beginPath(); q.moveTo(X(x.today + .5), 48); q.lineTo(X(x.today + .5), H - 16); q.stroke() } cv.toBlob(function (b) { if (b) V.download(b, "sheet-omega-timeline.png") });
    }
  };
})(window.__AmiyoCtx);
