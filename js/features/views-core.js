/* Shared data model, typed editors and row writing for the Record, Form, Kanban, Table, Calendar, Timeline and Dashboard views. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var E = S.Engine, V = S.V = {};
  var el = V.el = S.cfEl, esc = V.esc = S.escHtml;
  V.toast = function (m, k) { try { S.showAmiyoToast(m, k || "info", 3200) } catch (e) { } };

  /* settings kept with the sheet, so they are saved in the workbook */
  V.cfg = function (kind) { var s = S.workbook.sheets[S.workbook.active]; s.vk = s.vk || {}; return s.vk[kind] = s.vk[kind] || {} };

  /* ---------- total rows ---------- */
  var SUMMARY = /^\s*(grand\s+|sub[\s-]?)?(total|totals|summary|average|overall|sum)\b/i, DOWN = /[A-Z]{1,3}\$?(\d+):\$?[A-Z]{1,3}\$?(\d+)/gi;
  S.isSumRow = function (m, i) {
    var r = m.sheetRows[i], v = m[i], first = v.filter(function (x) { return typeof x === "string" && x.trim() !== "" })[0];
    if (first === undefined || !SUMMARY.test(first)) return false;
    if (/^\s*(grand\s+|sub[\s-]?)?totals?\s*:?\s*$/i.test(first)) return true;
    return m.cols.some(function (c) {
      var x = S.cells[E.cellId(c, r)], raw = x && String(x.raw || ""), k; if (!raw || raw.charAt(0) !== "=") return false;
      DOWN.lastIndex = 0; while (k = DOWN.exec(raw)) if (+k[1] < +k[2] && +k[2] <= r) return true;
      return false;
    });
  };
  /* index of the first of the summary rows at the bottom, or the matrix length */
  S.sumStart = function (m) { var i = m.length; while (i > 1 && m.length - i < 6 && S.isSumRow(m, i - 1)) i--; return i };

  /* one undo step around several changes */
  V.once = function (fn) { var real = S.pushUndo; real(); S.pushUndo = function () { }; try { return fn() } finally { S.pushUndo = real } };

  /* The first row for n new records. They stay above a Total row, making room when the table is full. */
  S.newDataRow = function (m, peek, n) {
    var s = S.sumStart(m), last = s > 1 ? m.sheetRows[s - 1] : m.length ? m.sheetRows[0] : -1, r = last + 1, tot = s < m.length ? m.sheetRows[s] : Infinity, need = r + (n || 1) - tot;
    if (peek || !(need > 0)) return r;
    var real = S.pushUndo; real(); S.pushUndo = function () { };
    try {
      for (var q = 0; q < need; q++) S.insertRow(tot);
      for (var i = s; i < m.length; i++) m.cols.forEach(function (c) {
        var x = S.cells[E.cellId(c, m.sheetRows[i] + need)]; if (!x || typeof x.raw !== "string" || x.raw.charAt(0) !== "=") return;
        x.raw = x.raw.replace(/(:\$?[A-Z]{1,3}\$?)(\d+)(?![\d(])/gi, function (a, b, k) { return +k === tot ? b + (tot + need) : a });
      });
    } finally { S.pushUndo = real }
    /* the caller saves its own undo step next: that would split one action in two */
    var one = function () { S.pushUndo = real }; S.pushUndo = one; setTimeout(function () { if (S.pushUndo === one) S.pushUndo = real }, 0);
    return r;
  };

  /* ---------- field types ---------- */
  var RANK = [/^(backlog|idea|new|lead|open|not started|to ?do|planned|draft|pending|unassigned)/i, /^(ready|assigned|scheduled|contacted|qualified|applied)/i, /(progress|doing|active|ongoing|working|wip|processing|proposal|interview)/i, /(blocked|on hold|waiting|paused)/i, /(review|testing|qa|approval|negotiat)/i, /^(done|complete|completed|closed|finished|won|approved|paid|delivered|shipped|passed|resolved)/i, /(cancel|reject|lost|failed|dropped)/i];
  var LEVEL = [/^(critical|urgent|highest)/i, /^high/i, /^(medium|normal|med)/i, /^low/i, /^lowest/i];
  function rank(list, v) { for (var i = 0; i < list.length; i++) if (list[i].test(v)) return i; return -1 }
  V.tone = function (v, i) {
    var t = String(v).trim(), f = rank(RANK, t), l = rank(LEVEL, t);
    if (/^(yes|true|pass|present|in stock|active)$/i.test(t)) return "green";
    if (/^(no|false|fail|absent|overdue|late|out of stock|inactive|expired)$/i.test(t)) return "red";
    if (l >= 0) return ["red", "red", "amber", "blue", "gray"][l];
    if (f >= 0) return ["gray", "teal", "blue", "amber", "violet", "green", "red"][f];
    return ["blue", "orange", "teal", "violet", "pink", "amber", "green", "gray"][(i || 0) % 8];
  };
  V.isDone = function (v) { return rank(RANK, String(v).trim()) === 5 };
  V.chip = function (v, f) { return '<span class="v-chip" data-tone="' + V.tone(v, f && f.choices ? f.choices.indexOf(String(v)) : 0) + '">' + esc(v) + "</span>" };
  V.avatar = function (v) {
    var t = String(v).trim(), h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 8;
    return '<span class="v-av" data-tone="' + ["blue", "orange", "teal", "violet", "pink", "amber", "green", "gray"][h] + '" title="' + esc(t) + '">' + esc(t.split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase() }).join("")) + "</span>";
  };

  function orderChoices(list) {
    var by = function (R) { return list.every(function (v) { return rank(R, v) >= 0 }) && list.slice().sort(function (a, b) { return rank(R, a) - rank(R, b) }) };
    return by(LEVEL) || (list.filter(function (v) { return rank(RANK, v) >= 0 }).length * 2 > list.length && list.slice().sort(function (a, b) { return (rank(RANK, a) < 0 ? 2.5 : rank(RANK, a)) - (rank(RANK, b) < 0 ? 2.5 : rank(RANK, b)) })) || list;
  }

  /* the usual order of levels or stages, or null */
  V.levels = function (list) { var l = list.slice(), o = orderChoices(l); return o === l ? null : o };

  V.model = function () {
    var m = S.getSheetTableMatrix(), H = S.tableHeaders(m), end = S.sumStart(m), rows = [], i;
    for (i = 1; i < end; i++) rows.push({ r: m.sheetRows[i], v: m[i], n: i - 1 });
    var next = S.newDataRow(m, true), lastR = rows.length ? rows[rows.length - 1].r : -1, probe = rows.length > 1500 ? rows.slice(0, 1500) : rows;
    var fields = H.map(function (h, i) {
      var col = m.cols[i], src = lastR >= 0 ? S.cells[E.cellId(col, lastR)] : null, ahead = S.cells[E.cellId(col, next)];
      if (end < m.length && next === m.sheetRows[end]) ahead = null; /* that is the Total row */
      var tpl = src && src.raw !== "" && src.raw != null ? src : ahead || src, f = { i: i, h: h, col: col, src: src, tpl: tpl, type: "text" };
      var isF = function (c) { return !!(c && typeof c.raw === "string" && c.raw.charAt(0) === "=") };
      f.formula = isF(src) || (!rows.length && isF(ahead));
      f.dv = (src && src.dv) || (ahead && ahead.dv) || null;
      var vals = [], seen = [], cnt = 0, longest = 0;
      probe.forEach(function (row) { var v = row.v[i]; if (v === "" || v == null) return; vals.push(v); var t = String(v).trim(); if (t.length > longest) longest = t.length; if (seen.length < 60 && seen.indexOf(t) < 0) seen.push(t); cnt++ });
      var all = function (fn) { return vals.length > 0 && vals.every(fn) }, str = function (re) { return all(function (v) { return typeof v === "string" && re.test(v) }) };
      var widget = tpl && tpl.widget && tpl.widget.type === "checkbox";
      if (f.dv && (f.dv.type === "list" || f.dv.list)) { f.type = "choice"; f.strict = f.dv.mode !== "warn"; f.choices = S.dvListOf(f.dv, E.cellId(col, lastR >= 0 ? lastR : next)).map(String) }
      else if (widget || str(/^(true|false)$/i)) f.type = "check";
      else if (/(^|[^a-z])(date|dob|birthday|deadline)([^a-z]|$)/i.test(h) && all(function (v) { return typeof v === "number" && v > 20000 && v < 80000 })) f.type = "date"; /* date numbers without a date style */
      else if (all(function (v) { return typeof v === "number" })) f.type = "num";
      else if (vals.filter(function (v) { return typeof v === "string" && S.calParseDate(v) }).length > vals.length * .6 || (!vals.length && (f.dv && f.dv.type === "date" || /(^|\b)(date|due|deadline|dob|birthday)(\b|$)/i.test(h)))) f.type = "date";
      else if (str(/^https?:\/\/\S+$/i)) f.type = "url";
      else if (str(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) f.type = "email";
      else if (longest > 80 || vals.some(function (v) { return /\n/.test(v) })) f.type = "long";
      else if (!f.formula && vals.length && seen.length <= 14 && longest <= 28 && (seen.length <= cnt * .6 || /status|stage|state|phase|priority|type|categor|department|owner|assign/i.test(h)) && vals.some(function (v) { return typeof v === "string" })) { f.type = "choice"; f.choices = orderChoices(seen.slice()) }
      /* a formula may give a few repeating words too: good for grouping, though not for editing */
      if (f.formula && f.type === "text" && vals.length && seen.length > 1 && seen.length <= 14 && longest <= 28 && seen.length <= cnt * .6 && vals.every(function (v) { return typeof v === "string" })) f.groups = f.choices = orderChoices(seen.slice());
      if (f.type !== "text" || f.groups) { } else if (!vals.length && tpl && /^(number|currency|percent|accounting|scientific)/.test(tpl.numfmt || "")) f.type = "num";
      f.person = /owner|assign|person|responsible|member|employee|agent|doctor|teacher|staff|handled|rep\b/i.test(h) && f.type !== "num" && f.type !== "date" && longest <= 28;
      f.serial = /^(id|no\.?|sl\.? ?no\.?|s\.? ?no\.?|serial( no\.?)?|#)$/i.test(h.trim()) && all(function (v) { return /^\d+$/.test(String(v)) });
      f.filled = cnt;
      return f;
    });
    var txt = fields.filter(function (f) { return /^(text|long|choice|email)$/.test(f.type) && !f.serial });
    var title = txt.filter(function (f) { return /task|name|title|item|student|patient|customer|client|product|event|subject|project|description|lead\b/i.test(f.h) && f.type === "text" })[0] || txt.filter(function (f) { return f.type === "text" })[0] || txt[0] || fields[0];
    return { m: m, fields: fields, rows: rows, next: next, lastR: lastR, title: title, active: S.workbook.active };
  };
  V.id = function (f, r) { return E.cellId(f.col, r) };
  V.text = function (f, row) { var v = row.v[f.i]; return v === "" || v == null ? "" : S.displayValue(V.id(f, row.r)).text };
  V.raw = function (f, r) { var c = S.cells[V.id(f, r)]; return c && c.raw != null ? c.raw : "" };
  V.sorted = function (rows, f, desc) {
    var d = desc ? -1 : 1; return rows.slice().sort(function (a, b) {
      var x = a.v[f.i], y = b.v[f.i], ex = x === "" || x == null, ey = y === "" || y == null; if (ex || ey) return ex === ey ? 0 : ex ? 1 : -1;
      if (typeof x === "number" && typeof y === "number") return (x - y) * d; if (f.type === "date") return ((V.day(x) || 0) - (V.day(y) || 0)) * d;
      if (f.type === "choice") { var p = f.choices.indexOf(String(x)), q = f.choices.indexOf(String(y)); if (p >= 0 && q >= 0) return (p - q) * d } return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" }) * d;
    });
  };
  V.name = function (M, row) { return M.title && V.text(M.title, row) || "Row " + (row.r + 1) };
  V.day = function (v) { var p = v === "" || v == null ? null : S.calParseDate(v); return p ? Math.round(Date.UTC(p.y, p.m, p.d) / 864e5) : null };
  V.today = function () { var t = new Date; return Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5) };
  V.iso = function (n) { return new Date(n * 864e5).toISOString().slice(0, 10) };
  V.nice = function (n) { var y = new Date().getFullYear(), d = new Date(n * 864e5); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getUTCFullYear() === y ? undefined : "numeric", timeZone: "UTC" }) };

  /* what must be stored for a typed value (dates keep the way the column stores them) */
  function store(f, val, old) {
    if (f.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      var like = old !== "" && old != null ? old : f.src && f.src.raw, tm = /[ T](\d{1,2}:\d{2}.*)$/.exec(String(old || ""));
      if (/^\d{5}(\.\d+)?$/.test(String(like)) || f.tpl && /^(date|custom:.*[dmy])/i.test(f.tpl.numfmt || "") && !/^\d{4}-/.test(String(like || ""))) return String(V.day(val) + 25569 + (Number(old) % 1 || 0));
      return val + (tm ? " " + tm[1] : "");
    }
    return val;
  }
  V.problem = function (f, val, id) {
    val = String(val); if (val === "" || val.charAt(0) === "=") return "";
    S._dvCell = id; if (f.dv && f.dv.mode !== "warn") { var b = S.dvCheck(f.dv, val); if (b) return b }
    if (f.type === "num" && f.filled && isNaN(Number(val.replace(/[,₹$€£%\s]/g, "")))) return "Enter a number.";
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "Enter an email address.";
    return "";
  };
  /* writes = [{f, r, val}]; one undo step; returns an error text or "" */
  V.write = function (writes) {
    writes = writes.filter(function (w) { return String(V.raw(w.f, w.r)) !== String(w.val) });
    if (!writes.length) return "";
    var bad = ""; writes.forEach(function (w) { var id = V.id(w.f, w.r); if (!bad) bad = S.prCellLocked(id) ? "That cell is locked. Unprotect the sheet first." : V.problem(w.f, w.val, id) });
    if (bad) return bad;
    S.pushUndo(); writes.forEach(function (w) { var id = V.id(w.f, w.r); S.getCell(id).raw = store(w.f, String(w.val), V.raw(w.f, w.r)) });
    done(); return "";
  };
  function done() { V.busy = true; try { S.renderAll() } finally { V.busy = false } S.scheduleSave() }
  V.done = done;
  /* vals = {fieldIndex: text}; formulas, formats and rules are copied from the row above */
  V.add = function (M, vals) {
    var bad = "", ids = M.fields.map(function (f) { return V.id(f, M.next) });
    M.fields.forEach(function (f, i) { if (bad) return; if (S.workbook.readOnly && !(S.workbook.readOnly === "app" && S._appAdd)) bad = "This workbook is read-only."; else if (S.prState() && !S.workbook.readOnly && S.prCellLocked(ids[i])) bad = "That row is locked. Unprotect the sheet first."; else if (vals[i] != null && !f.formula) { var b = V.problem(f, vals[i], ids[i]); if (b) bad = f.h + ": " + b } });
    if (bad) return { error: bad };
    var r = S.newDataRow(M.m); if (r >= S.numRows) S.growSheet(r - S.numRows + 20, 0, true);
    if (r >= S.numRows) return { error: "The sheet is full." };
    S.pushUndo();
    M.fields.forEach(function (f, i) {
      var c = S.getCell(V.id(f, r)), src = f.src, own = typeof c.raw === "string" && c.raw.charAt(0) === "=";
      if (src && src !== c) { ["numfmt"].forEach(function (k) { if (src[k] && (!c[k] || c[k] === "general")) c[k] = src[k] }); ["fmt", "dv", "widget"].forEach(function (k) { if (src[k] && (!c[k] || k === "fmt" && !Object.keys(c[k]).length)) c[k] = JSON.parse(JSON.stringify(src[k])) }) }
      if (f.formula) { if (!own && src) c.raw = E.shiftFormula(src.raw, 0, r - M.lastR) }
      else if (vals[i] != null && vals[i] !== "") c.raw = store(f, String(vals[i]).trim(), "");
      else if (f.type === "check" && !own) c.raw = "FALSE";
      else if (f.serial && !own) c.raw = String(V.nextSerial(M, f));
    });
    done(); return { r: r };
  };
  V.nextSerial = function (M, f) { return M.rows.reduce(function (a, row) { return Math.max(a, +row.v[f.i] || 0) }, 0) + 1 };
  V.remove = function (rows, then) {
    S.confirmDialog({
      title: rows.length > 1 ? "Delete " + rows.length + " records" : "Delete record", message: rows.length > 1 ? "Delete these " + rows.length + " rows from the sheet?" : "Delete row " + (rows[0] + 1) + " from the sheet?", detail: "Everything in the row is removed. Undo brings it back.", confirmText: "Delete", danger: true,
      onConfirm: function () { var p = S.prState(); if (p && !p.del) { S.prToast(); return } V.once(function () { rows.slice().sort(function (a, b) { return b - a }).forEach(function (r) { S.deleteRow(r) }) }); then && then() }
    });
  };

  /* ---------- one input that fits the field ---------- */
  V.editor = function (f, val, o) {
    o = o || {}; var box = el("div", { class: "v-ed", "data-type": f.type }), inp, get, id = o.id || "ve" + (++uid);
    var fire = function () { if (o.onChange) o.onChange(get(), api) }, typing = function () { if (o.onInput) o.onInput(get(), api) };
    val = val == null ? "" : String(val);
    if (o.readonly || f.formula) {
      inp = el("output", { class: "v-in v-ro", id: id, text: o.shown != null ? o.shown : val }); box.appendChild(inp); box.appendChild(el("span", { class: "v-fx", text: "fx", title: "Worked out by a formula" })); get = function () { return null };
    } else if (f.type === "check") {
      inp = el("input", { type: "checkbox", id: id, class: "v-ck" }); inp.checked = /^true$/i.test(val); box.appendChild(inp); get = function () { return inp.checked ? "TRUE" : "FALSE" }; inp.onchange = function () { fire(); typing() };
    } else if (f.type === "choice" && f.choices) {
      inp = el("select", { class: "v-in", id: id }); var list = f.choices.slice(); if (val && list.indexOf(val) < 0) list.push(val);
      [["", "—"]].concat(list.map(function (c) { return [c, c] })).concat(f.strict ? [] : [["\u0001", "Other…"]]).forEach(function (p) { inp.appendChild(el("option", { value: p[0], text: p[1] })) });
      inp.value = val; box.appendChild(inp); get = function () { return inp.value };
      inp.onchange = function () {
        if (inp.value !== "\u0001") { typing(); return fire() }
        var t = el("input", { class: "v-in", id: id, type: "text", placeholder: "Type a new value" }); inp.replaceWith(t); inp = t; t.focus(); t.onchange = fire; t.oninput = typing;
      };
    } else if (f.type === "long") {
      inp = el("textarea", { class: "v-in", id: id, rows: "3" }); inp.value = val; box.appendChild(inp); get = function () { return inp.value }; inp.onchange = fire; inp.oninput = typing;
    } else if (f.type === "date" && (val === "" || V.day(/^\d{5}(\.\d+)?$/.test(val) ? +val : val) !== null)) {
      inp = el("input", { type: "date", class: "v-in", id: id }); var d = val === "" ? null : V.day(/^\d{5}(\.\d+)?$/.test(val) ? +val : val); inp.value = d === null ? "" : V.iso(d); inp.classList.toggle("v-empty", !inp.value);
      box.appendChild(inp); get = function () { return inp.value }; inp.onchange = function () { inp.classList.toggle("v-empty", !inp.value); typing(); fire() };
      var tb = el("button", { type: "button", class: "v-mini", text: "Today" }); tb.onclick = function () { inp.value = V.iso(V.today()); inp.onchange() }; box.appendChild(tb);
    } else {
      inp = el("input", { type: f.type === "email" ? "email" : f.type === "url" ? "url" : "text", class: "v-in", id: id, autocomplete: "off" }); if (f.type === "num") inp.setAttribute("inputmode", "decimal");
      inp.value = val; box.appendChild(inp); get = function () { return inp.value }; inp.onchange = fire; inp.oninput = typing;
      if (f.type === "url" && /^https?:/i.test(val)) box.appendChild(el("a", { class: "v-mini", href: val, target: "_blank", rel: "noopener", text: "Open" }));
    }
    var err = el("div", { class: "v-err", role: "alert" }); box.appendChild(err);
    var api = { box: box, id: id, f: f, get: function () { return get() }, input: function () { return inp }, error: function (t) { err.textContent = t || ""; box.classList.toggle("bad", !!t) }, show: function (t) { if (inp.tagName === "OUTPUT") inp.textContent = t } };
    return api;
  };
  var uid = 0;

  /* ---------- dialog with all fields of one record ---------- */
  V.dialog = function (title, body, buttons, wide) {
    var old = document.querySelector(".v-back"); if (old) old.remove();
    var back = el("div", { class: "v-back" }), box = el("div", { class: "v-dlg" + (wide ? " wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": title }), x = el("button", { type: "button", class: "v-x", "aria-label": "Close", text: "×" }), was = document.activeElement;
    var close = function () { back.remove(); document.removeEventListener("keydown", key, true); if (was && was.isConnected && !was.classList.contains("in-cell")) was.focus() };
    var key = function (e) { if (e.key === "Escape" && !document.getElementById("amiyoConfirmModal")) { e.stopPropagation(); close() } };
    x.onclick = close; box.appendChild(el("div", { class: "v-dh" }, [el("h3", { text: title }), x])); box.appendChild(el("div", { class: "v-db" }, [body]));
    if (buttons) box.appendChild(el("div", { class: "v-df" }, buttons.map(function (b) { if (!b) return null; var e = el("button", { type: "button", class: "v-btn " + (b.cls || ""), text: b.text }); e.onclick = function () { if (b.fn() !== false) close() }; return e })));
    back.appendChild(box); back.addEventListener("mousedown", function (e) { if (e.target === back) close() }); document.addEventListener("keydown", key, true); document.body.appendChild(back);
    var f = box.querySelector(".v-db input,.v-db select,.v-db textarea"); if (f) f.focus();
    return { close: close, box: box };
  };
  V.fieldRow = function (f, ed) { return el("div", { class: "v-field" }, [el("label", { class: "v-label", for: ed.id, text: f.h }), ed.box]) };
  V.openRow = function (r, then) {
    var M = V.model(), row = M.rows.filter(function (x) { return x.r === r })[0]; if (!row) return;
    var eds = M.fields.map(function (f) { return V.editor(f, V.raw(f, r), { shown: V.text(f, row) }) }), body = el("div", { class: "v-fields" }, eds.map(function (e) { return V.fieldRow(e.f, e) }));
    V.dialog(V.name(M, row), body, [{ text: "Delete", cls: "danger", fn: function () { V.remove([r], then) } }, { text: "Show in sheet", fn: function () { S.switchView("grid"); S.select("A" + (r + 1)) } }, {
      text: "Save", cls: "primary", fn: function () {
        var bad = 0; eds.forEach(function (e) { var v = e.get(), p = v === null ? "" : V.problem(e.f, v, V.id(e.f, r)); if (e.f.type === "date" && v !== null && V.day(V.raw(e.f, r)) === V.day(v)) p = ""; e.error(p); if (p) bad++ }); if (bad) return false;
        var w = eds.filter(function (e) { var v = e.get(); if (v === null) return false; if (e.f.type === "date") { var o = V.raw(e.f, r); return V.day(/^\d{5}(\.\d+)?$/.test(o) ? +o : o) !== V.day(v) } if (e.f.type === "check") return /^true$/i.test(V.raw(e.f, r)) !== (v === "TRUE"); return true }).map(function (e) { return { f: e.f, r: r, val: e.get() } });
        var b = V.write(w); if (b) { V.toast(b, "error"); return false } then && then();
      }
    }]);
  };
  /* small menu under a button: items = [{text, fn, on}] or "-" */
  V.menu = function (btn, items) {
    var old = document.querySelector(".v-menu"); if (old) { old.remove(); if (old._b === btn) return }
    var m = el("div", { class: "v-menu", role: "menu" }); m._b = btn;
    items.forEach(function (it) {
      if (it === "-") return m.appendChild(el("hr")); if (it.head) return m.appendChild(el("div", { class: "v-mh", text: it.head }));
      var b = el("button", { type: "button", role: it.on === undefined ? "menuitem" : "menuitemcheckbox", text: it.text }); if (it.on !== undefined) { b.setAttribute("aria-checked", !!it.on); b.className = it.on ? "on" : "off" }
      b.onclick = function () { if (it.keep) { it.on = !it.on; b.className = it.on ? "on" : "off"; b.setAttribute("aria-checked", it.on); it.fn(it.on) } else { shut(); it.fn() } }; m.appendChild(b);
    });
    document.body.appendChild(m); var r = btn.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + "px"; m.style.top = (r.bottom + m.offsetHeight + 6 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 4) : r.bottom + 4) + "px";
    var shut = function () { m.remove(); document.removeEventListener("pointerdown", out, true); document.removeEventListener("keydown", key, true) };
    var out = function (e) { if (!m.contains(e.target) && !btn.contains(e.target)) shut() }, key = function (e) {
      var l = Array.prototype.slice.call(m.querySelectorAll("button")), k = l.indexOf(document.activeElement);
      if (e.key === "Escape") { e.stopPropagation(); shut(); btn.focus() } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); l[(k + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus() }
    };
    document.addEventListener("pointerdown", out, true); document.addEventListener("keydown", key, true); var f = m.querySelector("button"); if (f) f.focus();
  };
  V.select = function (label, opts, val, fn) { var s = el("select", { class: "v-sel", "aria-label": label, title: label }, opts.map(function (o) { return el("option", { value: String(o[0]), text: o[1] }) })); s.value = String(val); s.onchange = function () { fn(s.value) }; return s };
  V.btn = function (text, cls, fn, title) { var b = el("button", { type: "button", class: "v-btn " + (cls || ""), text: text }); if (title) { b.title = title; if (text.length < 3) b.setAttribute("aria-label", title) } b.onclick = function () { fn(b) }; return b };
  V.empty = function (c, title, text, btns) { c.textContent = ""; c.appendChild(el("div", { class: "v-none" }, [el("b", { text: title }), el("p", { text: text }), el("div", { class: "v-df" }, btns || [])])) };
  V.download = function (blob, name) { if (typeof blob === "string") blob = new Blob([blob], { type: "text/csv;charset=utf-8" }); var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href) }, 800) };

  /* The sheet is hidden while another view is open, so keys must not reach it. */
  document.addEventListener("keydown", function (e) {
    if (S.currentView === "grid" || !S.currentView) return;
    var a = document.activeElement, hid = a && a.classList && a.classList.contains("in-cell"); if (hid) a.blur();
    if (!hid && a !== document.body && a !== null) return;
    var k = (e.key || "").toLowerCase(), cmd = e.ctrlKey || e.metaKey;
    if (cmd && k === "z") { e.preventDefault(); e.stopImmediatePropagation(); e.shiftKey ? S.redo() : S.undo(); return }
    if (cmd && k === "y") { e.preventDefault(); e.stopImmediatePropagation(); S.redo(); return }
    if (S.viewKey && S.viewKey(e)) { e.preventDefault(); e.stopImmediatePropagation(); return }
    if (!cmd && !e.altKey && (k.length === 1 || /^(delete|backspace|enter|tab|arrow|f2|home|end|page)/.test(k))) e.stopImmediatePropagation();
    if (cmd && /^[xvcbiud]$/.test(k) && !String(getSelection())) e.stopImmediatePropagation();
  }, true);
  document.addEventListener("paste", function (e) { if (S.currentView !== "grid" && (document.activeElement === document.body || document.activeElement && document.activeElement.classList.contains("in-cell"))) e.stopImmediatePropagation() }, true);
})(window.__AmiyoCtx);
