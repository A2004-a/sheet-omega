/* Record, Form and Kanban views. */
(function (S) {
  "use strict";
  var V = S.V, el = V.el, esc = V.esc, E = S.Engine;
  var place = function (c, node) { c.textContent = ""; c.style.padding = "0"; c.style.alignItems = "stretch"; c.appendChild(node) };
  var iconBtn = function (t, title, fn, off) { var b = V.btn(t, "ic", fn, title); if (off) b.disabled = true; return b };

  /* ================= RECORD ================= */
  var rq = { q: "", sheet: "" };
  S.recordView = function () {
    var c = S.viewContainers.record; if (!c) return; if (rq.sheet !== S.workbook.active) { rq = { q: "", sheet: S.workbook.active } }
    var M = V.model();
    if (!M.fields.length) return V.empty(c, "This sheet is empty", "Type column names in the first row, or start from a ready-made table.", [V.btn("Go to the sheet", "primary", function () { S.switchView("grid") })]);
    if (!M.rows.length) return V.empty(c, "No records yet", "Your columns are ready. Add the first record.", [V.btn("+ New record", "primary", function () { S.switchView("form") })]);
    if (!(S.recIndex >= 0 && S.recIndex < M.rows.length)) S.recIndex = 0;
    var had = c.querySelector(".vr-list"), top = had ? had.scrollTop : null;
    var side = el("aside", { class: "vr-side" }), list = el("div", { class: "vr-list", role: "listbox", "aria-label": "Records" }), find = el("input", { type: "search", class: "v-in", placeholder: "Search " + M.rows.length + " records", "aria-label": "Search records" }), card = el("section", { class: "vr-card" });
    find.value = rq.q; var g = V.cfg("record"), srt = V.select("Sort records by", [["", "Sheet order"]].concat(M.fields.filter(function (f) { return !f.serial }).map(function (f) { return [f.h, f.h] })), g.sort || "", function (v) { if (v) g.sort = v; else delete g.sort; S.scheduleSave(); match(); drawList(); drawCard() }), dirB = iconBtn("⇅", "Turn the order round", function () { g.desc = !g.desc; S.scheduleSave(); match(); drawList(); drawCard() }); side.appendChild(el("div", { class: "vr-find" }, [find, el("div", { class: "vr-sort" }, [srt, dirB])])); side.appendChild(list);
    var sub = M.fields.filter(function (f) { return f !== M.title && (f.type === "choice" || f.type === "date" || f.type === "num") }).slice(0, 2), hits = [];
    function match() { var q = rq.q.toLowerCase(); hits = !q ? M.rows : M.rows.filter(function (row) { return M.fields.some(function (f) { return String(V.text(f, row)).toLowerCase().indexOf(q) >= 0 }) }); var sf = M.fields.filter(function (f) { return f.h === g.sort })[0]; if (sf) hits = V.sorted(hits, sf, g.desc); else if (g.desc) hits = hits.slice().reverse() }
    function drawList() {
      var at = Math.max(0, hits.map(function (x) { return x.n }).indexOf(S.recIndex)), from = Math.max(0, Math.min(at - 100, hits.length - 250));
      list.innerHTML = (from ? '<div class="v-note">' + from + " earlier</div>" : "") + hits.slice(from, from + 250).map(function (row) {
        return '<button type="button" role="option" data-n="' + row.n + '" aria-selected="' + (row.n === S.recIndex) + '"><b>' + esc(V.name(M, row)) + "</b><small>" + sub.map(function (f) { var t = V.text(f, row); return t === "" ? "" : f.type === "choice" ? V.chip(t, f) : "<span>" + esc(t) + "</span>" }).join("") + "</small></button>";
      }).join("") + (hits.length > from + 250 ? '<div class="v-note">' + (hits.length - from - 250) + " more. Search to narrow.</div>" : "") + (hits.length ? "" : '<div class="v-note">No record matches.</div>');
    }
    function go(n) { S.recIndex = n; drawList(); drawCard(); var on = list.querySelector('[aria-selected="true"]'); if (on) on.scrollIntoView({ block: "nearest" }) }
    function step(d) { var k = hits.map(function (x) { return x.n }).indexOf(S.recIndex) + d; if (k >= 0 && k < hits.length) go(hits[k].n) }
    function drawCard() {
      var row = M.rows[S.recIndex], at = hits.indexOf(row), eds = [], state = el("span", { class: "vr-state", role: "status", text: "Each change is saved when you leave the field" });
      card.textContent = "";
      card.appendChild(el("header", { class: "vr-head" }, [el("div", {}, [el("h2", { text: V.name(M, row) }), el("p", { text: "Record " + (S.recIndex + 1) + " of " + M.rows.length + " · sheet row " + (row.r + 1) })]), el("div", { class: "v-tools" }, [
        iconBtn("‹", "Previous record (Alt+↑)", function () { step(-1) }, at <= 0), iconBtn("›", "Next record (Alt+↓)", function () { step(1) }, at < 0 || at >= hits.length - 1),
        V.btn("+ New", "primary", newRec), iconBtn("⋯", "More actions", function (b) {
          V.menu(b, [{ text: "Duplicate", fn: dup }, { text: "Show in sheet", fn: function () { S.switchView("grid"); S.select("A" + (row.r + 1)) } }, { text: "Choose fields…", fn: function () { var hid = g.hide || [], ck = M.fields.map(function (f) { var k = el("input", { type: "checkbox" }); k.checked = hid.indexOf(f.h) < 0; return k }); V.dialog("Fields to show", el("div", { class: "dh-flt" }, M.fields.map(function (f, i) { return el("label", { class: "vc-tick" }, [ck[i], f.h]) })), [{ text: "Apply", cls: "primary", fn: function () { if (!ck.some(function (k) { return k.checked })) return false; g.hide = M.fields.filter(function (f, i) { return !ck[i].checked }).map(function (f) { return f.h }); S.scheduleSave(); S.recordView() } }]) } }, { text: "Print this record", fn: function () { var t = el("table", {}, M.fields.filter(function (f) { return (g.hide || []).indexOf(f.h) < 0 }).map(function (f) { return el("tr", {}, [el("th", { text: f.h }), el("td", { text: String(V.text(f, row)) })]) })); V.print(V.name(M, row), t) } }, { text: "Copy as text", fn: function () { navigator.clipboard.writeText(M.fields.map(function (f) { return f.h + ": " + V.text(f, row) }).join("\n")).then(function () { V.toast("Copied.") }, function () { V.toast("Copying is blocked here.", "error") }) } }, "-", { text: "Delete record", fn: function () { V.remove([row.r], function () { S.recIndex = Math.max(0, S.recIndex - 1); S.recordView() }) } }]);
        })])]));
      var grid = el("div", { class: "v-fields two" }), hidN = (g.hide || []).filter(function (h) { return M.fields.some(function (f) { return f.h === h }) }).length;
      M.fields.forEach(function (f) {
        if ((g.hide || []).indexOf(f.h) >= 0) return;
        var ed = V.editor(f, V.raw(f, row.r), {
          shown: V.text(f, row), onChange: function (v, me) {
            var bad = V.write([{ f: f, r: row.r, val: v }]); me.error(bad); if (bad) { state.textContent = "Not saved"; return }
            state.textContent = "✓ Saved " + f.h + ". Undo brings the old value back."; M = V.model(); match(); drawList(); row = M.rows[S.recIndex] || row; card.querySelector("h2").textContent = V.name(M, row);
            eds.forEach(function (x) { if (x.f.formula) x.show(V.text(M.fields[x.f.i], row)) });
          }
        }); eds.push(ed); var r = V.fieldRow(f, ed); if (f.type === "long") r.classList.add("full"); grid.appendChild(r);
      });
      card.appendChild(grid); card.appendChild(el("footer", { class: "vr-foot" }, [state, hidN ? V.btn("Show " + hidN + " hidden " + (hidN === 1 ? "field" : "fields"), "", function () { delete g.hide; S.scheduleSave(); S.recordView() }) : null]));
      function dup() { var vals = {}; M.fields.forEach(function (f) { if (!f.formula && !f.serial) vals[f.i] = f.type === "date" ? (V.day(row.v[f.i]) === null ? "" : V.iso(V.day(row.v[f.i]))) : V.raw(f, row.r) }); var a = V.add(M, vals); if (a.error) return V.toast(a.error, "error"); S.recIndex = M.rows.length; rq.q = ""; S.recordView(); V.toast("Duplicated to row " + (a.r + 1) + ".") }
    }
    function newRec() { S.switchView("form") }
    list.onclick = function (e) { var b = e.target.closest("[data-n]"); if (b) go(+b.dataset.n) };
    find.oninput = function () { rq.q = find.value; match(); if (hits.length && hits.indexOf(M.rows[S.recIndex]) < 0) { S.recIndex = hits[0].n } drawList(); drawCard() };
    var root = el("div", { class: "vr" }, [side, card]);
    root.addEventListener("keydown", function (e) { if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); step(e.key === "ArrowDown" ? 1 : -1) } });
    S.viewKey = function (e) { if (S.currentView === "record" && /^Arrow(Up|Down)$/.test(e.key)) { step(e.key === "ArrowDown" ? 1 : -1); return true } if (S.viewKeyTable) return S.viewKeyTable(e) };
    match(); drawList(); drawCard(); place(c, root); if (top !== null) list.scrollTop = top; var on = list.querySelector('[aria-selected="true"]'); if (on && top === null) on.scrollIntoView({ block: "nearest" });
  };

  /* ================= FORM ================= */
  var fs = { key: "", v: {}, pins: {}, added: 0, edit: false };
  S.formView = function (note) {
    var c = S.viewContainers.form; if (!c) return; var M = V.model();
    if (!M.fields.length) return V.empty(c, "This sheet has no columns yet", "Type column names in the first row, or build a table, then use this form to add records.", [V.btn("Go to the sheet", "primary", function () { S.switchView("grid") })]);
    var key = M.active + "|" + M.fields.map(function (f) { return f.h }).join("|"); if (fs.key !== key) { fs = { key: key, v: {}, pins: {}, added: 0, edit: false }; try { fs.v = JSON.parse(localStorage.getItem("amiyoForm:" + key)) || {} } catch (e) { } }
    var draft = function () { try { if (Object.keys(fs.v).some(function (k) { return fs.v[k] !== "" && fs.v[k] !== "FALSE" })) localStorage.setItem("amiyoForm:" + key, JSON.stringify(fs.v)); else localStorage.removeItem("amiyoForm:" + key) } catch (e) { } };
    var g = V.cfg("form"), F = g.f = g.f || {}, set = function (f) { return F[f.h] || {} }, keep = function (f, k, v) { var o = F[f.h] = F[f.h] || {}; if (v) o[k] = v; else delete o[k]; S.scheduleSave() };
    var eds = [], prog = el("i"), wrap = el("div", { class: "vf" }), card = el("section", { class: "vf-card" }), warned = "";
    var ti = el(fs.edit ? "input" : "h2", fs.edit ? { class: "v-in", "aria-label": "Form title" } : { text: g.title || "Add to " + M.active }), de = fs.edit ? el("textarea", { class: "v-in", rows: "2", placeholder: "Instructions (optional)", "aria-label": "Instructions" }) : el("p", { text: g.desc || "Fills row " + (M.next + 1) + " of the sheet." });
    if (fs.edit) { ti.value = g.title || "Add to " + M.active; ti.onchange = function () { g.title = ti.value.trim(); S.scheduleSave() }; de.value = g.desc || ""; de.onchange = function () { g.desc = de.value.trim(); S.scheduleSave() } }
    card.appendChild(el("header", { class: "vf-head" }, [el("div", {}, [ti, de]), el("div", { class: "v-tools" }, [fs.edit ? null : V.btn("Full screen", "vf-fs", function () { V.full(c) }, "Show only the form, for a shared screen or tablet"), V.btn(fs.edit ? "✓ Done" : "Customise", fs.edit ? "primary" : "", function () { fs.edit = !fs.edit; S.formView() }, "Change the questions, their order, help text and the title")])]));
    if (!fs.edit) card.appendChild(el("div", { class: "vf-prog", title: "How much is filled in" }, [prog]));
    var body = el("div", { class: "v-fields" });
    function pct() { var ask = eds.filter(function (x) { return x.f.type !== "check" && !x.f.formula }); prog.style.width = (ask.length ? ask.filter(function (x) { return x.get() !== "" }).length / ask.length * 100 : 0) + "%" }
    var qs = M.fields.slice(); if (g.order) qs.sort(function (a, b) { var x = g.order.indexOf(a.h), y = g.order.indexOf(b.h); return (x < 0 ? 999 + a.i : x) - (y < 0 ? 999 + b.i : y) });
    function when() { eds.forEach(function (x) { var w = set(x.f).when, src = w && eds.filter(function (y) { return y.f.h === w[0] })[0], v = src && src.get(), on = !src || (w[1] === "" ? v !== "" && v !== "FALSE" : String(v).trim().toLowerCase() === String(w[1]).trim().toLowerCase()); x.off = !on; x.row.style.display = on ? "" : "none" }) }
    qs.forEach(function (f, qi) {
      var o = set(f); if (o.hide && !fs.edit) return;
      if (fs.edit) {
        var chk = function (k, t) { var i = el("input", { type: "checkbox" }); i.checked = !!o[k]; i.onchange = function () { keep(f, k, i.checked) }; return el("label", { class: "vf-opt" }, [i, t]) }, help = el("input", { class: "v-in", placeholder: "Help text (optional)", "aria-label": "Help text for " + f.h }); help.value = o.help || ""; help.onchange = function () { keep(f, "help", help.value.trim()) };
        var defI = el("input", { class: "v-in", placeholder: f.type === "date" ? "Starting answer (today or a date)" : "Starting answer (optional)", "aria-label": "Starting answer for " + f.h }); defI.value = o.def || ""; defI.onchange = function () { keep(f, "def", /^today$/i.test(defI.value.trim()) ? "today" : defI.value.trim()) };
        var whenB = V.btn(o.when ? "Shown when " + o.when[0] + (o.when[1] === "" ? " is filled in" : " is " + o.when[1]) : "Always shown", "", function (b) { var ot = M.fields.filter(function (y) { return y !== f && !y.formula && (y.type === "choice" || y.type === "check") }); V.menu(b, [{ text: "Always shown", on: !o.when, fn: function () { keep(f, "when", null); S.formView() } }, { head: "Only show when" }].concat(ot.reduce(function (l, y) { return l.concat((y.type === "check" ? ["TRUE"] : y.choices).slice(0, 12).map(function (ch) { return { text: y.h + " is " + (ch === "TRUE" ? "ticked" : ch), on: !!o.when && o.when[0] === y.h && o.when[1] === ch, fn: function () { keep(f, "when", [y.h, ch]); S.formView() } } })) }, []))) }, "When this question is shown"), mv = function (d) { return iconBtn(d < 0 ? "↑" : "↓", (d < 0 ? "Move up: " : "Move down: ") + f.h, function () { var l = qs.map(function (y) { return y.h }), t2 = l[qi]; l[qi] = l[qi + d]; l[qi + d] = t2; g.order = l; S.scheduleSave(); S.formView() }, qi + d < 0 || qi + d >= qs.length) };
        body.appendChild(el("div", { class: "vf-set" }, [el("div", {}, [el("b", { text: f.h }), el("small", { text: f.formula ? "Formula" : { num: "Number", date: "Date", choice: "Choice", check: "Tick box", long: "Long text", url: "Link", email: "Email", text: "Text" }[f.type] })]), f.formula ? null : el("div", { class: "vf-opts" }, [chk("req", "Required"), chk("hide", "Hidden"), help, defI, whenB]), el("div", { class: "vf-ord" }, [mv(-1), mv(1)])])); return;
      }
      var val = fs.v[f.i] != null ? fs.v[f.i] : f.serial ? String(V.nextSerial(M, f)) : "", dv0 = val === "" && fs.v[f.i] == null && o.def ? o.def === "today" && f.type === "date" ? V.iso(V.today()) : o.def : val, ed = V.editor(f, val = dv0, { shown: "Worked out automatically", onInput: function (v) { fs.v[f.i] = v; draft(); when(); pct() }, onChange: function (v, me) { me.error(V.problem(f, v, V.id(f, M.next))) } });
      if (f.type === "choice" && f.choices.length <= 5 && f.choices.length > 1 && f.choices.join("").length < 60) pills(ed, f, val);
      eds.push(ed); var row = V.fieldRow(f, ed), lab = row.querySelector("label"); if (o.req) lab.appendChild(el("i", { class: "vf-req", text: " *", title: "Required" }));
      if (o.help) ed.box.appendChild(el("small", { class: "vf-help", text: o.help }));
      if (!f.formula && !f.serial) { var p = el("button", { type: "button", class: "vf-pin", text: "Keep", title: "Keep this answer for the next record", "aria-pressed": String(!!fs.pins[f.i]), "aria-label": "Keep " + f.h + " for the next record" }); p.onclick = function () { fs.pins[f.i] = !fs.pins[f.i]; p.setAttribute("aria-pressed", String(fs.pins[f.i])) }; lab.appendChild(p) }
      ed.row = row; body.appendChild(row);
    });
    function pills(ed, f, val) {
      var s = ed.input(), box = el("div", { class: "vf-pills", role: "radiogroup", "aria-label": f.h }); s.style.display = "none";
      var paint = function () { Array.prototype.forEach.call(box.children, function (b) { b.setAttribute("aria-checked", String(b.dataset.v === s.value)) }) };
      f.choices.forEach(function (ch) { var b = el("button", { type: "button", role: "radio", "data-v": ch, "data-tone": V.tone(ch, f.choices.indexOf(ch)), text: ch }); b.onclick = function () { s.value = s.value === ch ? "" : ch; s.onchange(); paint() }; box.appendChild(b) });
      if (!f.strict) { var ob = el("button", { type: "button", class: "vf-other", text: "Other…" }); ob.onclick = function () { box.remove(); s.style.display = ""; s.value = "\u0001"; s.onchange() }; box.appendChild(ob) }
      ed.box.insertBefore(box, s); if (val && f.choices.indexOf(val) < 0) { box.remove(); s.style.display = "" } paint();
    }
    card.appendChild(body); var say = el("div", { class: "vf-say", role: "status", text: note || "" });
    function submit() {
      var bad = null; if (!eds.some(function (x) { return x.get() !== null && x.get() !== "" && x.get() !== "FALSE" && !x.f.serial })) { say.className = "vf-say bad"; say.textContent = "Fill in at least one answer."; return }
      eds.forEach(function (x) { var v = x.get(); if (v === null || x.off) return; var p = set(x.f).req && (v === "" || v === "FALSE") ? "This answer is required." : V.problem(x.f, v, V.id(x.f, M.next)); x.error(p); if (p && !bad) bad = x });
      if (bad) { say.className = "vf-say bad"; say.textContent = "Please check the answers marked in red."; var bi = bad.input(); (bi.offsetParent ? bi : bad.box.querySelector("button") || bi).focus(); return }
      var vals = {}; eds.forEach(function (x) { if (x.get() !== null && !x.off) vals[x.f.i] = x.get() });
      var sig = JSON.stringify(vals), same = M.rows.filter(function (row) { return eds.every(function (x) { if (x.f.formula || x.f.serial) return true; var a = V.raw(x.f, row.r), b = vals[x.f.i] || ""; return x.f.type === "date" ? V.day(row.v[x.f.i]) === V.day(b) : String(a).trim().toLowerCase() === b.trim().toLowerCase() }) })[0];
      if (same && warned !== sig) { warned = sig; say.className = "vf-say bad"; say.textContent = "Row " + (same.r + 1) + " already has these answers. Press Add again to save it anyway."; return }
      var a = V.add(M, vals); if (a.error) { say.className = "vf-say bad"; say.textContent = a.error; return }
      var kept = {}; Object.keys(fs.pins).forEach(function (i) { if (fs.pins[i]) kept[i] = vals[i] }); fs.v = kept; draft(); fs.added++;
      S.formView("✓ Added to row " + (a.r + 1) + (fs.added > 1 ? " (" + fs.added + " added now)" : "") + ". Undo removes it.");
      var f1 = Array.prototype.filter.call(c.querySelectorAll(".vf-card .v-in,.vf-pills button"), function (x) { return x.offsetParent && !x.value && x.tagName !== "OUTPUT" })[0]; if (f1) f1.focus();
    }
    if (!fs.edit) {
      card.appendChild(say); card.appendChild(el("footer", { class: "v-df" }, [V.btn("Clear", "", function () { fs.v = {}; draft(); S.formView() }), V.btn("Add record", "primary", submit, "Add record (Cmd/Ctrl+Enter)")]));
      card.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" || e.isComposing) return; if (e.metaKey || e.ctrlKey) { e.preventDefault(); if (document.activeElement.onchange) document.activeElement.onchange(); return submit() }
        if (/^(TEXTAREA|BUTTON)$/.test(e.target.tagName)) return; e.preventDefault();
        var l = Array.prototype.filter.call(body.querySelectorAll("input,select,textarea,.vf-pills button:first-child"), function (x) { return x.offsetParent }), k = l.indexOf(e.target); if (k >= 0 && l[k + 1]) l[k + 1].focus(); else submit();
      });
    }
    wrap.appendChild(card);
    if (!fs.edit && M.rows.length) {
      var rec = el("aside", { class: "vf-recent" }, [el("h3", { text: "Latest records" })]);
      M.rows.slice(-6).reverse().forEach(function (row) {
        var b = el("button", { type: "button" }); b.innerHTML = "<b>" + esc(V.name(M, row)) + "</b><small>Row " + (row.r + 1) + M.fields.filter(function (f) { return f !== M.title && V.text(f, row) !== "" }).slice(0, 2).map(function (f) { return " · " + esc(V.text(f, row)) }).join("") + "</small>";
        b.onclick = function () { V.openRow(row.r, function () { S.formView() }) }; rec.appendChild(b);
      }); wrap.appendChild(rec);
    }
    var leave = c.querySelector(":scope > .v-leave"); place(c, wrap); if (leave) c.appendChild(leave); if (!fs.edit) when(); pct();
  };

  /* ================= KANBAN ================= */
  var kq = { q: "", sheet: "", more: {} };
  S.kanbanView = function () {
    var c = S.viewContainers.kanban; if (!c) return; var M = V.model(), g = V.cfg("kanban"); if (kq.sheet !== S.workbook.active) kq = { q: "", sheet: S.workbook.active, more: {}, sel: {}, who: "" }; kq.sel = kq.sel || {};
    var by = function (h) { return M.fields.filter(function (f) { return f.h === h })[0] };
    if (!M.fields.length) return V.empty(c, "This sheet is empty", "Add a table with a column such as Status. Each value becomes a list on the board.", [V.btn("Go to the sheet", "primary", function () { S.switchView("grid") })]);
    var can = M.fields.filter(function (f) { return f.type === "choice" || f.type === "check" || f.groups }), gf = by(g.by); if (gf && can.indexOf(gf) < 0) gf = null;
    gf = gf || can.filter(function (f) { return /status|stage|state|phase|progress/i.test(f.h) })[0] || can.filter(function (f) { return f.type === "choice" })[0] || can.filter(function (f) { return f.groups && f.groups.length > 2 })[0] || can[0];
    if (!gf) return V.empty(c, "No column to make lists from", "A board needs a column with a few repeating values, such as Status. I can add one with To do, In progress and Done.", [V.btn("Add a Status column", "primary", function () {
      var col = M.fields[M.fields.length - 1].col + 1; if (col >= S.numCols) S.growSheet(0, 1, true); var head = M.m.sheetRows[0];
      if (S.prCellLocked(E.cellId(col, head))) return S.prToast(); S.pushUndo(); var h0 = S.getCell(E.cellId(col - 1, head)), h = S.getCell(E.cellId(col, head)); h.raw = "Status"; h.fmt = JSON.parse(JSON.stringify(h0.fmt || {}));
      M.rows.forEach(function (r) { var x = S.getCell(E.cellId(col, r.r)); x.raw = "To do"; x.dv = { type: "list", list: ["To do", "In progress", "Done"] } }); V.done(); S.kanbanView();
    })]);
    if (g.head !== gf.h) { g.head = gf.h; g.extra = []; g.limit = {}; g.shut = {}; g.order = null }
    var isCk = gf.type === "check", names = isCk ? ["FALSE", "TRUE"] : (gf.choices || gf.groups).slice(); (g.extra || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n) });
    if (g.order) names.sort(function (a, b) { var x = g.order.indexOf(a), y = g.order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) });
    var label = function (n) { return n === "" ? "No " + gf.h.toLowerCase() : isCk ? (n === "TRUE" ? gf.h : "Not " + gf.h.toLowerCase()) : n };
    var others = M.fields.filter(function (f) { return f !== gf && f !== M.title && !f.serial }), person = others.filter(function (f) { return f.person })[0], due = others.filter(function (f) { return f.type === "date" && /due|deadline|end|finish/i.test(f.h) })[0] || others.filter(function (f) { return f.type === "date" })[0];
    var auto = others.filter(function (f) { return f === person || f === due || f.type === "choice" && f.choices.length <= 6 }).slice(0, 4); others.forEach(function (f) { if (auto.length < 3 && f.type === "num" && auto.indexOf(f) < 0) auto.push(f) });
    var show = g.show ? others.filter(function (f) { return g.show.indexOf(f.h) >= 0 }) : auto, sum = by(g.sum), lane = by(g.lane); if (lane === gf) lane = null;
    var sortF = by(g.sort), today = V.today(), q = kq.q.toLowerCase(), canon = {}; names.forEach(function (n) { canon[n.trim().toLowerCase()] = n });
    var rows = M.rows.filter(function (row) { return !(kq.who && person && V.text(person, row) !== kq.who) && (!q || M.fields.some(function (f) { return String(V.text(f, row)).toLowerCase().indexOf(q) >= 0 })) });
    if (sortF) rows = rows.slice().sort(function (a, b) { var x = a.v[sortF.i], y = b.v[sortF.i]; if (x === "" || y === "") return x === y ? 0 : x === "" ? 1 : -1; if (sortF.type === "date") return V.day(x) - V.day(y); if (sortF.type === "choice") return sortF.choices.indexOf(String(x)) - sortF.choices.indexOf(String(y)); return typeof x === "number" && typeof y === "number" ? y - x : String(x).localeCompare(String(y), undefined, { numeric: true }) });
    var keyOf = function (row) { var t = V.text(gf, row).trim(); return t === "" ? isCk ? "FALSE" : "" : canon[t.toLowerCase()] || t };
    if (rows.some(function (r) { return keyOf(r) === "" })) names.unshift("");
    rows.forEach(function (r) { var k = keyOf(r); if (names.indexOf(k) < 0) names.push(k) });
    var lanes = lane ? (lane.type === "choice" ? lane.choices.concat("") : rows.map(function (r) { return V.text(lane, r) }).filter(function (v, i, a) { return a.indexOf(v) === i }).slice(0, 30)) : [null];
    lanes = lanes.filter(function (L) { return L === null || rows.some(function (r) { return V.text(lane, r) === L }) });
    var nf = function (f, v) { return S.formatNumber(Number(v.toPrecision(12)), f.src && f.src.numfmt || "general") };
    function face(row) {
      var bits = [], foot = "";
      show.forEach(function (f) {
        var t = V.text(f, row); if (t === "") return;
        if (f === person) return; if (f.type === "date") { var d = V.day(row.v[f.i]), late = f === due && d !== null && d < today && !V.isDone(keyOf(row)) && !(isCk && keyOf(row) === "TRUE"); foot += '<span class="vk-date' + (late ? " late" : "") + '" title="' + esc(f.h + (late ? ": overdue" : "")) + '">' + (late ? "Overdue · " : "") + esc(d === null ? t : V.nice(d)) + "</span>"; return }
        if (f.type === "choice") bits.push(V.chip(t, f)); else if (f.type === "check") bits.push('<span class="vk-kv">' + (/^true$/i.test(t) ? "☑ " : "☐ ") + esc(f.h) + "</span>"); else bits.push('<span class="vk-kv">' + esc(f.h) + " <b>" + esc(t) + "</b></span>");
      });
      if (person && show.indexOf(person) >= 0 && V.text(person, row)) foot += '<span class="vk-sp"></span>' + V.avatar(V.text(person, row));
      return '<article class="vk-card' + (kq.sel[row.r] ? " picked" : "") + '" draggable="true" tabindex="0" data-r="' + row.r + '" aria-label="' + esc(V.name(M, row) + ", " + label(keyOf(row))) + '"><div class="vk-t">' + esc(V.name(M, row)) + '</div>' + (bits.length ? '<div class="vk-b">' + bits.join("") + "</div>" : "") + (foot ? '<div class="vk-f">' + foot + "</div>" : "") + '<button type="button" class="vk-mv" data-mv aria-label="Move ' + esc(V.name(M, row)) + '" title="Move to another list">⇄</button></article>';
    }
    var html = ""; lanes.forEach(function (L, li) {
      var inL = L === null ? rows : rows.filter(function (r) { return V.text(lane, r) === L });
      if (L !== null) html += '<h3 class="vk-lane">' + (L === "" ? "No " + esc(lane.h.toLowerCase()) : esc(L)) + " <small>" + inL.length + "</small></h3>";
      html += '<div class="vk-row">' + names.map(function (n) {
        var list = inL.filter(function (r) { return keyOf(r) === n }), total = rows.filter(function (r) { return keyOf(r) === n }).length, lim = (g.limit || {})[n], shut = (g.shut || {})[n], k = li + "|" + n, cap = kq.more[k] || 60;
        return '<section class="vk-col' + (shut ? " shut" : "") + (lim && total > lim ? " over" : "") + '" data-col="' + esc(n) + '" data-lane="' + li + '"><header data-tone="' + (n === "" ? "gray" : isCk ? (n === "TRUE" ? "green" : "gray") : V.tone(n, names.indexOf(n))) + '"><i></i><b title="' + esc(label(n)) + '">' + esc(label(n)) + "</b><span>" + list.length + (lim ? " / " + lim : "") + '</span><button type="button" data-cm aria-label="Options for ' + esc(label(n)) + '">⋯</button></header>' + (sum && !shut ? '<p class="vk-sum">' + esc(sum.h) + " <b>" + esc(nf(sum, list.reduce(function (a, r) { var v = r.v[sum.i]; return a + (typeof v === "number" ? v : 0) }, 0))) + "</b></p>" : "") + (shut ? "" : '<div class="vk-list">' + list.slice(0, cap).map(face).join("") + (list.length > cap ? '<button type="button" class="vk-more" data-more="' + esc(k) + '">Show ' + Math.min(60, list.length - cap) + " more of " + (list.length - cap) + "</button>" : "") + '</div><button type="button" class="vk-add" data-add>+ Add card</button>') + "</section>";
      }).join("") + (li === 0 && !isCk ? '<button type="button" class="vk-new" data-newlist>+ Add list</button>' : "") + "</div>";
    });
    var find = el("input", { type: "search", class: "v-in v-find", placeholder: "Search cards", "aria-label": "Search cards" }); find.value = kq.q;
    var keep = function (k) { return function (v) { if (v) g[k] = v; else delete g[k]; S.scheduleSave(); S.kanbanView() } }, optF = function (l, none) { return (none ? [["", none]] : []).concat(l.map(function (f) { return [f.h, f.h] })) };
    var doneN = M.rows.filter(function (r) { var k = keyOf(r); return isCk ? k === "TRUE" : V.isDone(k) }).length;
    var faces = null, who = person ? (person.choices || M.rows.map(function (r) { return V.text(person, r) }).filter(function (v, i, a) { return v && a.indexOf(v) === i })).slice(0, 7) : []; if (kq.who && who.indexOf(kq.who) < 0) who.push(kq.who);
    if (who.length > 1) { faces = el("div", { class: "vk-who", role: "group", "aria-label": "Show one person" }); who.forEach(function (w) { var b = el("button", { type: "button", "aria-pressed": String(kq.who === w), title: kq.who === w ? "Show everyone" : "Only " + w, "aria-label": w }); b.innerHTML = V.avatar(w); b.firstChild.removeAttribute("title"); b.onclick = function () { kq.who = kq.who === w ? "" : w; S.kanbanView() }; faces.appendChild(b) }) }
    var bar = el("div", { class: "v-bar" }, [el("div", { class: "v-ttl" }, [el("b", { text: M.rows.length + (M.rows.length === 1 ? " card" : " cards") }), doneN ? el("span", { text: Math.round(doneN / M.rows.length * 100) + "% done" }) : null, doneN ? el("div", { class: "vk-prog" }, [el("i", { style: "width:" + doneN / M.rows.length * 100 + "%" })]) : null]), find, faces,
      el("label", { class: "v-l" }, ["Lists", V.select("Make lists from", optF(can), gf.h, keep("by"))]), el("label", { class: "v-l" }, ["Rows", V.select("Split into rows by", optF(M.fields.filter(function (f) { return f !== gf && (f.type === "choice" || f.person) }), "None"), lane ? lane.h : "", keep("lane"))]),
      el("label", { class: "v-l" }, ["Sort", V.select("Sort cards by", optF(others, "Sheet order"), sortF ? sortF.h : "", keep("sort"))]),
      V.btn("Card fields", "", function (b) { V.menu(b, [{ head: "Show on each card" }].concat(others.map(function (f) { return { text: f.h, on: show.indexOf(f) >= 0, keep: true, fn: function (on) { var l = (g.show || show.map(function (x) { return x.h })).filter(function (h) { return h !== f.h }); if (on) l.push(f.h); g.show = l; S.scheduleSave(); S.kanbanView() } } })).concat("-", { head: "Add up in each list" }, M.fields.filter(function (f) { return f.type === "num" && !f.serial }).map(function (f) { return { text: f.h, on: sum === f, fn: function () { keep("sum")(sum === f ? "" : f.h) } } }))) }),
      V.btn("+ Add card", "primary", function () { inline(board.querySelector(".vk-col:not(.shut)")) })]);
    var board = el("div", { class: "vk" + (lane ? " lanes" : "") }), old = c.querySelector(".vk"), pos = old ? [old.scrollLeft, old.scrollTop].concat(Array.prototype.map.call(old.querySelectorAll(".vk-list"), function (x) { return x.scrollTop })) : null;
    board.innerHTML = html; var picks = M.rows.filter(function (r) { return kq.sel[r.r] }).map(function (r) { return r.r }), acts = picks.length ? el("div", { class: "vk-acts", role: "status" }, [el("b", { text: picks.length + " selected" }), V.btn("Move to ▾", "", function (b) { V.menu(b, names.map(function (n) { return { text: label(n), fn: function () { move(picks, n) } } })) }), V.btn("Delete", "", function () { V.remove(picks, function () { kq.sel = {}; S.kanbanView() }) }), V.btn("Clear", "", function () { kq.sel = {}; S.kanbanView() })]) : null;
    place(c, el("div", { class: "vk-wrap" }, [bar, acts, board]));
    if (pos) { board.scrollLeft = pos[0]; board.scrollTop = pos[1]; Array.prototype.forEach.call(board.querySelectorAll(".vk-list"), function (x, i) { x.scrollTop = pos[i + 2] || 0 }) }
    function move(rs, to, L, before) {
      rs = [].concat(rs); var r = rs[0], w = [], list = M.rows.filter(function (x) { return rs.indexOf(x.r) >= 0 }); if (!list.length) return;
      if (gf.formula) return V.toast(gf.h + " is worked out by a formula, so cards can't be moved.", "error");
      var laneBad = false; list.forEach(function (row) { if (to !== keyOf(row)) w.push({ f: gf, r: row.r, val: to }); if (lane && L !== undefined && lanes[L] !== V.text(lane, row)) { if (lane.formula) laneBad = true; else w.push({ f: lane, r: row.r, val: lanes[L] }) } }); if (laneBad) return V.toast(lane.h + " is worked out by a formula.", "error");
      if (!w.length && before === undefined) return; var bad = "", bad2 = ""; V.once(function () { if (w.length) bad = V.write(w); if (!bad && before !== undefined && !sortF) bad2 = V.moveRows(V.model(), rs, before) }); if (bad) return V.toast("Not moved. " + bad, "error"); if (bad2) V.toast(bad2, "error"); kq.sel = {}; S.kanbanView();
      var lim = (g.limit || {})[to]; if (lim && w.length && names.length && M.rows.filter(function (x) { return keyOf(x) === to }).length + 1 > lim) V.toast(label(to) + " is over its limit of " + lim + " cards."); var again = board.isConnected ? null : c.querySelector('.vk-card[data-r="' + r + '"]'); if (again) again.focus({ preventScroll: true });
    }
    function inline(col) {
      if (!col) return; var li = col.querySelector(".vk-list"), had2 = board.querySelector(".vk-in"); if (had2) had2.remove();
      var t = el("textarea", { class: "v-in vk-in", rows: "2", placeholder: M.title.h + ", then Enter", "aria-label": "New card" }), ok = false; li.appendChild(t); t.scrollIntoView({ block: "nearest" }); t.focus();
      t.onkeydown = function (e) {
        e.stopPropagation(); if (e.key === "Escape") { ok = true; t.remove() } if (e.key !== "Enter" || e.shiftKey) return; e.preventDefault(); if (!t.value.trim()) return; ok = true;
        var vals = {}; vals[M.title.i] = t.value.trim(); if (!gf.formula) vals[gf.i] = col.dataset.col; if (lane && !lane.formula) vals[lane.i] = lanes[+col.dataset.lane];
        var a = V.add(M, vals); if (a.error) { V.toast(a.error, "error"); return } kq.more[col.dataset.lane + "|" + col.dataset.col] = 1e4; S.kanbanView(); inline(Array.prototype.filter.call(c.querySelectorAll(".vk-col"), function (x) { return x.dataset.col === col.dataset.col && x.dataset.lane === col.dataset.lane })[0]);
      }; t.onblur = function () { if (!ok && !t.value.trim()) t.remove() };
    }
    var ask = function (title, val, fn, num) { var i = el("input", { class: "v-in", type: num ? "number" : "text", min: "0" }); i.value = val; var d = V.dialog(title, i, [{ text: "Cancel", fn: function () { } }, { text: "Save", cls: "primary", fn: function () { return fn(i.value.trim()) } }]); i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); if (fn(i.value.trim()) !== false) d.close() } } };
    board.onclick = function (e) {
      var t = e.target, col = t.closest(".vk-col"), card = t.closest(".vk-card"), n = col && col.dataset.col;
      if (t.closest("[data-mv]")) return V.menu(t.closest("[data-mv]"), [{ head: "Move to" }].concat(names.map(function (x) { return { text: label(x), on: x === n, fn: function () { move(+card.dataset.r, x) } } })));
      if (card && (e.metaKey || e.ctrlKey || e.shiftKey)) { if (kq.sel[+card.dataset.r]) delete kq.sel[+card.dataset.r]; else kq.sel[+card.dataset.r] = 1; return S.kanbanView() }
      if (card) return V.openRow(+card.dataset.r, S.kanbanView);
      if (t.closest("[data-more]")) { var k = t.dataset.more; kq.more[k] = (kq.more[k] || 60) + 60; return S.kanbanView() }
      if (t.closest("[data-add]")) return inline(col);
      if (t.closest("[data-newlist]")) return ask("Name of the new list", "", function (v) {
        if (!v) return false; if (names.some(function (x) { return x.toLowerCase() === v.toLowerCase() })) { V.toast("That list is already there."); return false }
        if (gf.dv && gf.dv.src) { V.toast("These lists come from a dropdown in the sheet. Add the value there.", "error"); return }
        (g.extra = g.extra || []).push(v); if (gf.dv && gf.dv.list) { S.pushUndo(); M.rows.forEach(function (r) { var x = S.getCell(V.id(gf, r.r)); if (x.dv && x.dv.list && x.dv.list.indexOf(v) < 0) x.dv.list = x.dv.list.concat(v) }) } S.scheduleSave(); S.kanbanView();
      });
      if (t.closest("[data-cm]")) {
        var at = names.indexOf(n), swap = function (d) { var l = names.filter(function (x) { return x !== "" }), i = l.indexOf(n), j = i + d; if (j < 0 || j >= l.length) return; l[i] = l[j]; l[j] = n; g.order = l; S.scheduleSave(); S.kanbanView() };
        V.menu(t.closest("[data-cm]"), [n !== "" && !isCk ? {
          text: "Rename list", fn: function () {
            ask("Rename list", n, function (v) {
              if (!v || v === n) return; if (gf.formula || gf.dv && gf.dv.src) { V.toast("These names come from the sheet. Change them there.", "error"); return } S.pushUndo();
              M.rows.forEach(function (r) { var x = S.getCell(V.id(gf, r.r)); if (keyOf(r) === n) x.raw = v; if (x.dv && x.dv.list) x.dv.list = x.dv.list.map(function (y) { return y === n ? v : y }).filter(function (y, i, a) { return a.indexOf(y) === i }) });
              if (g.order) g.order = g.order.map(function (y) { return y === n ? v : y }); g.extra = (g.extra || []).map(function (y) { return y === n ? v : y }); V.done(); S.kanbanView();
            })
          }
        } : null, { text: (g.shut || {})[n] ? "Open list" : "Fold list", fn: function () { g.shut = g.shut || {}; if (g.shut[n]) delete g.shut[n]; else g.shut[n] = 1; S.scheduleSave(); S.kanbanView() } }, { text: "Set a card limit…", fn: function () { ask("Most cards allowed in " + label(n) + " (empty = no limit)", (g.limit || {})[n] || "", function (v) { g.limit = g.limit || {}; if (+v > 0) g.limit[n] = +v; else delete g.limit[n]; S.scheduleSave(); S.kanbanView() }, true) } }, at > 0 && n !== "" ? { text: "Move left", fn: function () { swap(-1) } } : null, at < names.length - 1 && n !== "" ? { text: "Move right", fn: function () { swap(1) } } : null].filter(Boolean));
      }
    };
    board.onkeydown = function (e) {
      var card = e.target.classList.contains("vk-card") && e.target; if (!card) return; var col = card.closest(".vk-col"), i = names.indexOf(col.dataset.col);
      if (e.key === " ") { e.preventDefault(); var kr = +card.dataset.r; if (kq.sel[kr]) delete kq.sel[kr]; else kq.sel[kr] = 1; S.kanbanView(); var bk = c.querySelector('.vk-card[data-r="' + kr + '"]'); if (bk) bk.focus() }
      else if (e.key === "Enter") { e.preventDefault(); V.openRow(+card.dataset.r, S.kanbanView) }
      else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.altKey) { e.preventDefault(); var n = names[i + (e.key === "ArrowRight" ? 1 : -1)]; if (n !== undefined) move(+card.dataset.r, n) }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var x = card[e.key === "ArrowDown" ? "nextElementSibling" : "previousElementSibling"]; if (x && x.focus) x.focus() }
    };
    var held = null, over = null, spot = null, line = el("div", { class: "vk-line" });
    var place2 = function (e, col) { /* the card the dragged one goes before; null = end of the list; undefined = keep the order */
      if (sortF) return undefined; var li = col.querySelector(".vk-list"); if (!li) return undefined; var cs = Array.prototype.filter.call(li.querySelectorAll(".vk-card"), function (x) { return x !== held && !(held && kq.sel[+held.dataset.r] && kq.sel[+x.dataset.r]) }), nx = cs.filter(function (x) { var b = x.getBoundingClientRect(); return e.clientY < b.top + b.height / 2 })[0]; if (nx) { li.insertBefore(line, nx); return +nx.dataset.r }
      var la = cs[cs.length - 1]; li.insertBefore(line, la ? la.nextSibling : li.firstChild); if (!la) return undefined; var ix = M.rows.map(function (r) { return r.r }), k = ix.indexOf(+la.dataset.r) + 1, mine = kq.sel[+held.dataset.r] ? kq.sel : {}; while (k < ix.length && (ix[k] === +held.dataset.r || mine[ix[k]])) k++; return k < ix.length ? ix[k] : null;
    }; board.ondragstart = function (e) { held = e.target.closest(".vk-card"); if (!held) return; held.classList.add("held"); e.dataTransfer.setData("text/plain", held.dataset.r); e.dataTransfer.effectAllowed = "move" };
    board.ondragover = function (e) { var col = e.target.closest(".vk-col"); if (!held || !col) return; e.preventDefault(); if (over !== col) { if (over) over.classList.remove("drop"); over = col; col.classList.add("drop") } spot = place2(e, col); var b = board.getBoundingClientRect(); if (e.clientX > b.right - 60) board.scrollLeft += 14; else if (e.clientX < b.left + 60) board.scrollLeft -= 14 };
    board.ondrop = function (e) { var col = e.target.closest(".vk-col"); if (!held || !col) return; e.preventDefault(); spot = place2(e, col); move(kq.sel[+held.dataset.r] ? Object.keys(kq.sel).map(Number) : +held.dataset.r, col.dataset.col, +col.dataset.lane, spot) };
    board.ondragend = function () { if (held) held.classList.remove("held"); if (over) over.classList.remove("drop"); line.remove(); held = over = null };
    find.oninput = function () { kq.q = find.value; S.kanbanView(); var n = c.querySelector(".v-find"); n.focus(); n.setSelectionRange(n.value.length, n.value.length) };
  };
})(window.__AmiyoCtx);
