/* Templates and tables: options bar, live previews, one loader for every template, and "Build your own table". */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, T = window.AmiyoTemplates, TC = window.AmiyoCursorTemplatesCatalog, BC = window.AmiyoSheetTablesCatalog; if (!S || !T || !TC || !BC) return;
  var MINE = "My templates", KEY = "so_my_tables", esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) };
  function $(id) { return document.getElementById(id) }
  function toast(m, k) { if (window.showAmiyoToast) window.showAmiyoToast(m, k || "info") }
  function el(html) { var d = document.createElement("template"); d.innerHTML = html.trim(); return d.content.firstChild }

  /* ---------- your own templates ---------- */
  function mine() { try { return JSON.parse(localStorage.getItem(KEY) || "[]") } catch (e) { return [] } }
  function keep(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true } catch (e) { toast("Could not save: the browser storage is full or blocked.", "error"); return false } }
  function register() {
    for (var i = TC.TEMPLATES.length - 1; i >= 0; i--) if (TC.TEMPLATES[i].domain === MINE) TC.TEMPLATES.splice(i, 1);
    mine().slice().reverse().forEach(function (m) { try { TC.TEMPLATES.unshift(T.make(compile(m), m.title, "Your own table with " + m.cols.length + " columns.")) } catch (e) { console.warn("saved table", e) } });
  }

  /* ---------- loading ---------- */
  function load(t, o) {
    o = Object.assign(T.opts(), o || {}); if (!t) return null;
    if (o.at) {
      var name = S.workbook.active, sh = S.workbook.sheets[name], g = T.grid(t, o), used = 0;
      if (S.prState && S.prState()) { toast("This sheet is protected. Remove the protection first, or use a new sheet.", "error"); return null }
      for (var r = 0; r < g.last + 1; r++) for (var c = 0; c < g.headers.length; c++) { var x = sh.cells[T.L(o.at.c + c) + (o.at.r + r + 1)]; if (x && x.raw !== "" && x.raw != null) used++ }
      if (used && !o.over) { toast("There is already data in the way (" + used + " cells). Pick an empty place or a new sheet.", "error"); return null }
      S.pushUndo(); T.write(t, sh, o); S.activateSheet(name); redraw(); return name;
    }
    var nm = S.addSheet(t.title.slice(0, 40)), s = S.workbook.sheets[nm]; T.write(t, s, o); s.freeze = { rows: 1, cols: 0 };
    S.activateSheet(nm); S.selected = S.rangeAnchor = S.rangeEnd = "A2"; redraw(); return nm;
  }
  function redraw() { S.buildTable(); S.bindCellEvents(); S.renderAll(); if (S.renderTabs) S.renderTabs(); S.scheduleSave(); var on = S.workbook.active; requestAnimationFrame(function () { requestAnimationFrame(function () { if (S.widenCut && S.workbook.active === on) S.widenCut() }) }) }
  T.load = load;
  function said(t, nm) { if (!nm) return; var o = T.opts(), f = o.mode === "heads" ? "only the headings" : o.mode === "sample" ? "sample data you can overwrite" : "empty rows ready to fill; the results appear as you type"; S.appendChatMessage("amiyo", "Made <strong>" + esc(t.title) + "</strong> with " + t.headers.length + " columns and " + f + ".") }
  function use(t) { var p = T.opts().place === "here" && S.Engine.parseRef(S.selected), nm = load(t, p ? { at: { c: p.c, r: p.r } } : null); if (!nm) return null; closeAll(); said(t, nm); return nm }
  T.use = use;

  /* ---------- options bar in both windows ---------- */
  var MODES = [["ready", "Ready to fill", "Headings, dropdowns, formulas and totals on empty rows"], ["sample", "With sample data", "The same table filled with example rows"], ["heads", "Headings only", "Only the first row"]], CUR = [["none", "No symbol"], ["inr", "₹ Rupee"], ["usd", "$ Dollar"], ["eur", "€ Euro"], ["gbp", "£ Pound"]];
  function optsBar(withNew) {
    var b = el('<div class="ts-opts"><div class="ts-seg" role="group" aria-label="What to put in the sheet">' + MODES.map(function (m) { return '<button type="button" data-m="' + m[0] + '" title="' + m[2] + '">' + m[1] + "</button>" }).join("") + '</div><label class="ts-rows">Rows <input type="number" min="2" max="5000" data-o="rows"></label><label>Money <select data-o="currency">' + CUR.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>" }).join("") + "</select></label><label>Put it in <select data-o=\"place\"><option value=\"new\">New sheet</option><option value=\"here\">This sheet</option></select></label>" + (withNew ? '<button type="button" class="ts-new">+ Build your own table</button>' : "") + "</div>");
    b.addEventListener("click", function (e) { var m = e.target.closest("[data-m]"); if (m) { var o = T.opts(); o.mode = m.getAttribute("data-m"); T.setOpts(o); syncOpts() } else if (e.target.closest(".ts-new")) builder() });
    b.addEventListener("change", function (e) { var k = e.target.getAttribute("data-o"); if (!k) return; var o = T.opts(); o[k] = k === "rows" ? Math.max(2, Math.min(5000, Math.round(+e.target.value) || 20)) : e.target.value; T.setOpts(o); syncOpts(); if (k === "currency") document.querySelectorAll(".ts-mini").forEach(function (x) { x.remove() }), decorate() });
    return b;
  }
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest("#btnTemplates,#btnAmiyoTablesModal")) return; var o = T.opts(); if (o.place === "here") { o.place = "new"; T.setOpts(o) } syncOpts() }, true);
  function syncOpts() { var o = T.opts(); document.querySelectorAll(".ts-opts").forEach(function (b) { b.querySelectorAll("[data-m]").forEach(function (x) { var on = x.getAttribute("data-m") === o.mode; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on) }); b.querySelector('[data-o="rows"]').value = o.rows; b.querySelector(".ts-rows").style.visibility = o.mode === "ready" ? "" : "hidden"; b.querySelector('[data-o="currency"]').value = o.currency; var pl = b.querySelector('[data-o="place"]'); pl.value = o.place === "here" ? "here" : "new"; pl.options[1].textContent = "This sheet, at " + S.selected }); document.querySelectorAll(".amiyo-sample-rows-cb").forEach(function (c) { c.checked = !!window.AMIYO_SAMPLE_ROWS }) }
  document.querySelectorAll(".amiyo-sample-toggle").forEach(function (l) { l.style.display = "none"; l.parentNode.insertBefore(optsBar(true), l) });
  document.querySelectorAll(".amiyo-sample-rows-cb").forEach(function (c) { c.addEventListener("change", function () { var o = T.opts(); o.mode = c.checked ? "sample" : "ready"; T.setOpts(o); syncOpts() }) });

  /* ---------- small tables with real numbers ---------- */
  function show(c) { var v = c.v; if (v === "" || v == null) return ""; if (v && v.error) return "#" + v.error; if (c.box) return v === true || v === "TRUE" ? "☑" : "☐"; if (v === true) return "TRUE"; if (v === false) return "FALSE"; if (typeof v === "number") return c.nf !== "general" && c.nf !== "number_plain" && S.formatNumber ? S.formatNumber(v, c.nf) : v.toLocaleString(undefined, { maximumFractionDigits: 3 }); return v }
  function html(p, rows, cols, total) {
    var hs = p.headers.slice(0, cols), list = p.rows.length > rows ? p.rows.slice(0, rows) : p.rows, last = total && p.total && p.rows.length > rows ? p.rows[p.rows.length - 1] : null; if (last) list = p.rows.slice(0, rows - 1).concat([last]);
    return "<table><thead><tr>" + hs.map(function (h) { return "<th>" + esc(h) + "</th>" }).join("") + "</tr></thead><tbody>" + list.map(function (r, i) { return '<tr class="' + (p.total && r === p.rows[p.rows.length - 1] ? "tot" : "") + '">' + r.slice(0, cols).map(function (c) { return '<td class="' + (typeof c.v === "number" ? "n" : "") + (c.calc ? " f" : "") + '">' + esc(show(c)) + "</td>" }).join("") + "</tr>" }).join("") + "</tbody></table>";
  }
  function tOf(card) { var id = card.getAttribute("data-tpl-id"); if (!id) { var b = card.querySelector("[data-tbl-build]"); id = b && b.getAttribute("data-tbl-build") } return id && T.find(id) }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); mini(e.target) } }) }, { rootMargin: "200px" }) : null;
  function mini(card) { var box = card.querySelector(".ts-mini"), t = tOf(card); if (!box || !t) return; try { box.innerHTML = html(T.preview(t, { currency: T.opts().currency }), 3, 5) } catch (e) { box.textContent = "" } }
  function decorate() { document.querySelectorAll("#tplModalBody .tpl-300-card,#amiyoTablesCatalogGrid .tbl-catalog-card").forEach(function (c) { if (c.querySelector(".ts-mini")) return; var acts = c.lastElementChild, box = el('<div class="ts-mini" aria-hidden="true"></div>'); c.insertBefore(box, acts); if (io) io.observe(c); else mini(c) }) }
  ["tplModalBody", "amiyoTablesCatalogGrid"].forEach(function (id) { var g = $(id); if (!g) return; new MutationObserver(decorate).observe(g, { childList: true }); g.addEventListener("click", function (e) { if (e.target.closest("button")) { var cz = e.target.closest("[data-customize]"); if (cz) builder(T.find(cz.getAttribute("data-customize"))); return } var c = e.target.closest(".tpl-300-card,.tbl-catalog-card"), t = c && tOf(c); if (t) details(t) }) });

  /* ---------- windows ---------- */
  function closeAll() { ["tplModal", "amiyoTablesModal"].forEach(function (i) { var m = $(i); if (m) m.style.display = "none" }); document.querySelectorAll(".ts-over").forEach(function (m) { m.remove() }) }
  function win(title, body, foot, cls) {
    var back = document.activeElement, m = el('<div class="modal-overlay ts-over ' + (cls || "") + '" style="display:flex"><div class="modal-dialog ts-dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal-head"><span class="modal-title">' + esc(title) + '</span><button type="button" class="modal-close" aria-label="Close" title="Close (Esc)">×</button></div><div class="ts-body"></div><div class="modal-foot ts-foot"></div></div></div>');
    m.querySelector(".ts-body").appendChild(body); foot.forEach(function (f) { m.querySelector(".ts-foot").appendChild(f) });
    m.close = function () { m.remove(); try { back && back.focus() } catch (e) { } }; m.querySelector(".modal-close").onclick = function () { (m.ask || m.close)() };
    m.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); (m.ask || m.close)() } else if (e.key === "Tab") { var f = [].filter.call(m.querySelectorAll("button,input,select,textarea"), function (x) { return !x.disabled && x.offsetParent }), a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus() } } });
    document.body.appendChild(m); return m;
  }
  function btn(text, kind, fn) { var b = el('<button type="button" class="tb-btn ' + (kind || "") + '">' + esc(text) + "</button>"); b.onclick = fn; return b }
  function details(t) {
    var p = T.preview(t, { currency: T.opts().currency }), d = T.model(t), m, calc = d.cols ? d.cols.filter(function (c) { return c.f || c.rel }).length : 0, dd = d.cols ? d.cols.filter(function (c) { return c.list }).length : 0;
    var b = el('<div class="ts-det"><p>' + esc(t.desc || "") + '</p><p class="ts-facts">' + t.headers.length + " columns" + (calc ? " · " + calc + " worked out for you" : "") + (dd ? " · " + dd + " with a dropdown" : "") + (p.total ? " · total row" : "") + '</p><div class="ts-big">' + html(p, 14, 60, true) + '</div><p class="ts-note">Shown with sample data. Green cells are formulas.</p></div>'); b.appendChild(optsBar(false));
    var foot = [btn("Watch it build", "", function () { m.close(); closeAll(); S.AmiyoSheetCursor.runTemplateTour(t) })]; if (t.domain === MINE) foot.push(btn("Delete", "danger", function () { if (!confirm('Delete your template "' + t.title + '"? This cannot be undone.')) return; keep(mine().filter(function (x) { return x.id !== t.id })); register(); m.close(); refresh() }));
    foot.push(btn("Change columns", "", function () { m.close(); builder(t) }), btn("Use this template", "primary", function () { use(t) }));
    m = win(t.title, b, foot); syncOpts(); foot[foot.length - 1].focus();
  }
  function refresh() { if ($("tplModal") && $("tplModal").style.display === "flex" && S.openAmiyoTemplatesModal) S.openAmiyoTemplatesModal() }

  /* ---------- build your own ---------- */
  var TYPES = [["t", "Text"], ["#", "Number"], ["$", "Money"], ["%", "Percent"], ["d", "Date"], ["s", "Dropdown list"], ["b", "Tick box"], ["a", "Auto number"], ["=", "Formula"]];
  var OUT = [["#", "Number"], ["$", "Money"], ["%", "Percent"], ["d", "Date"], ["s", "Text"]], AGG = [["", "No total"], ["sum", "Sum"], ["avg", "Average"], ["count", "Count"], ["min", "Smallest"], ["max", "Largest"]];
  function isNum(c) { return /[#.$%]/.test(c.t) || c.t === "=" && /[#$%.]/.test(c.out || "#") }
  /* [Price] → C@ and so on */
  function toCode(f, cols, self) {
    var bad = null, out = f.replace(/^\s*=/, "").split(/("(?:[^"]|"")*")/).map(function (part, i) { return i % 2 ? part : part.replace(/\[([^\]]+)\]/g, function (_, n) { var m = /^(.*?)(?::(all|above|below|first|name))?$/.exec(n.trim()), k = cols.findIndex(function (c) { return c.h.trim().toLowerCase() === m[1].trim().toLowerCase() }); if (k < 0) { bad = bad || 'There is no column called "' + m[1] + '".'; return "0" } if (k === self && m[2] !== "above" && m[2] !== "name") { bad = bad || "A formula cannot use its own column."; return "0" } var L = T.L(k); return m[2] === "all" ? L + "#" : m[2] === "above" ? L + "<" : m[2] === "below" ? L + ">" : m[2] === "first" ? L + "$2" : m[2] === "name" ? "$" + L + "$1" : L + "@" }) }).join("");
    if (!out.trim()) bad = "Type a formula, or pick a ready-made one."; return { f: out, bad: bad };
  }
  function fromCode(f, cols) { return f.split(/("(?:[^"]|"")*")/).map(function (p, i) { return i % 2 ? p : p.replace(/\$?\b([A-Z]{1,2})(@|#|<(?![="])|>(?==|[),])|\$2\b|\$1\b)/g, function (m, c, k) { var col = cols[T.idx(c)]; if (!col) return m; return "[" + col.h + ({ "@": "", "#": ":all", "<": ":above", ">": ":below", "$2": ":first", "$1": ":name" }[k]) + "]" }) }).join("") }
  function relCode(rel) { var f = rel.replace(/(\$?)([A-Z]{1,2})\{F\}:\$?\2\{L\}/g, "$2#").replace(/\$?([A-Z]{1,2})\{0\}/g, "$1@").replace(/\$?([A-Z]{1,2})\{-1\}/g, "$1<").replace(/\$?([A-Z]{1,2})\{1\}/g, "$1>").replace(/\$?([A-Z]{1,2})\{F\}/g, "$1$$2").replace(/\$?([A-Z]{1,2})\{H\}/g, "$$$1$$1"); return /\{/.test(f) ? null : f.replace(/^=/, "") }
  /* designer state → template design */
  function compile(st) {
    var cols = st.cols.map(function (c, i) {
      var o = { h: c.h.trim() || "Column " + (i + 1), t: c.t }; if (c.agg) o.agg = c.agg;
      if (c.t === "a") { o.t = "#"; o.f = "ROW()-1" } else if (c.t === "=") { var r = toCode(c.f || "", st.cols, i); o.t = c.out || "#"; o.f = r.bad ? '""' : r.f } else if (c.t === "s") o.list = (c.list || "").split(/[,\n;]/).map(function (x) { return x.trim() }).filter(Boolean); else if (c.t === "t") { if (c.vals) o.vals = c.vals; else if (/name|student|customer|teacher|employee|person|patient|guest|client/i.test(c.h) && !/product|item|company/i.test(c.h)) o.t = "n"; else if (/company|supplier|vendor|firm/i.test(c.h)) o.t = "c"; else if (/city|place|town/i.test(c.h)) o.t = "y"; else if (/\b(id|code|no)\b/i.test(c.h)) { o.t = "i"; o.pre = c.h.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() } } else if (c.range || c.vals) { o.range = c.range; o.vals = c.vals }
      if (o.t === "s" && !o.f && !(o.list || []).length) { o.t = "t"; delete o.list } return o;
    });
    return { id: st.id || "my_preview", kind: "table", own: 1, cols: cols, total: !!st.total && cols.some(function (c) { return c.agg }), theme: st.theme || "green", band: !!st.band };
  }
  /* a list of names → sensible columns */
  function guessCols(text) {
    var names = text.replace(/^\s*(?:create|make|build|i want|i need|give me)?\s*(?:a|an|the)?\s*(?:new\s*)?(?:table|sheet)?\s*(?:with|for|of|having)?\s*(?:columns?|headings?)?\s*(?:named|called)?\s*[:\-]?\s*/i, "").split(/[,;\n\t|]+|\s+and\s+/i).map(function (x) { return x.trim().replace(/\.$/, "") }).filter(Boolean).slice(0, 60), seen = {}, cols = [];
    names.forEach(function (n) { var h = n.charAt(0).toUpperCase() + n.slice(1), b = h, k = 2; while (seen[h.toLowerCase()]) h = b + " " + k++; seen[h.toLowerCase()] = 1; cols.push(guess(h, cols)) }); return cols;
  }
  function guess(h, before) {
    var l = h.toLowerCase(), nums = before.filter(isNum), has = function (re) { return before.filter(function (c) { return re.test(c.h) && isNum(c) })[0] }, F = function (f, out, agg) { return { h: h, t: "=", f: f, out: out, agg: agg || "" } }, m = function (c) { return "[" + c.h + "]" };
    var qty = has(/qty|quantity|units|hours|days|nights|litres|kg\b/i), price = has(/price|rate|cost|fee|wage/i), marks = nums.filter(function (c) { return c.t === "#" && !/age|roll|year|id\b|no\b/i.test(c.h) }), paid = has(/paid|received|advance/i), tot = has(/total|amount|bill|fee|rent|price|salary/i), pct = has(/percent|%|average/i), sale = has(/sale|sell|revenue|income/i), cost = has(/cost|expense|buy|purchase/i);
    if (/^(s\.?l?\.?\s*no\.?|si\.? ?no\.?|serial( no\.?| number)?|sr\.? ?no\.?|#)$/.test(l)) return { h: h, t: "a", agg: "" };
    if (/balance|due amount|left to pay|remaining|pending amount/.test(l) && paid && tot && paid !== tot) return F(m(tot) + "-" + m(paid), "$", "sum");
    if (/profit/.test(l) && sale && cost) return F(m(sale) + "-" + m(cost), "$", "sum");
    if (/^(total|amount|line total|value|total price|total cost|pay|gross pay)$/.test(l) && qty && price) return F(m(qty) + "*" + m(price), "$", "sum");
    if (/^(total|total marks|grand total|sum)$/.test(l) && nums.length > 1) return F((marks.length > 1 ? marks : nums).map(m).join("+"), marks.length > 1 ? "#" : "$", "sum");
    if (/^(percent|percentage|%|average|avg)( marks)?$/.test(l) && marks.length > 1) return F("ROUND(AVERAGE(" + marks.filter(function (c) { return c.t === "#" }).map(m).join(",") + "),1)", /av/.test(l) ? "#" : "%", "avg");
    if (/^grade$/.test(l) && pct) return F("IFS(" + m(pct) + '>=90,"A+",' + m(pct) + '>=75,"A",' + m(pct) + '>=60,"B",' + m(pct) + '>=40,"C",1,"F")', "s");
    if (/^(result|pass ?\/ ?fail)$/.test(l) && pct) return F("IF(" + m(pct) + '>=40,"Pass","Fail")', "s");
    if (/^rank$/.test(l) && (pct || tot)) return F("RANK([" + (pct || tot).h + "],[" + (pct || tot).h + ":all])", "#");
    if (/^(tax|gst|vat)$/.test(l) && tot) return F("ROUND(" + m(tot) + "*0.18,2)", "$", "sum");
    if (/^status$/.test(l) && before.some(function (c) { return /balance/i.test(c.h) })) return F('IF([' + before.filter(function (c) { return /balance/i.test(c.h) })[0].h + ']<=0,"Paid","Due")', "s");
    if (/date|birthday|\bdob\b|deadline|due on|joined|expiry/.test(l)) return { h: h, t: "d", agg: "" };
    var lists = [[/^status$/, "Not started, In progress, Done"], [/priority/, "High, Medium, Low"], [/gender|sex/, "Male, Female, Other"], [/payment|paid by|pay mode/, "Cash, Card, UPI, Bank"], [/attendance|present\?/, "Present, Absent, Leave"], [/category|type/, "Type A, Type B, Type C"], [/size/, "S, M, L, XL"], [/yes ?\/ ?no|\?$/, "Yes, No"]]; for (var i = 0; i < lists.length; i++) if (lists[i][0].test(l)) return { h: h, t: "s", list: lists[i][1], agg: "" };
    if (/^(done|checked|tick|completed)$/.test(l)) return { h: h, t: "b", agg: "" };
    if (/%|percent|discount/.test(l)) return { h: h, t: "%", agg: "" };
    if (/price|cost|fee|salary|amount|paid|rent|budget|expense|income|sale|revenue|bill|advance|wage|tax|₹|\$/.test(l)) return { h: h, t: "$", agg: /price|rate/.test(l) ? "" : "sum" };
    if (/qty|quantity|marks|score|age|count|number of|hours|days|stock|units|weight|height|km|english|maths?\b|science|history|physics|chemistry|biology/.test(l) && !/subject|name/.test(l)) return { h: h, t: "#", agg: /age|weight|height/.test(l) ? "avg" : /english|math|science|history|physics|chemistry|biology|marks|score/.test(l) ? "avg" : "sum" };
    return { h: h, t: "t", agg: "" };
  }
  function fromTemplate(t) {
    var d = T.model(t); if (!d.cols) return null; var st = { title: t.title, theme: d.theme || "green", band: !!d.band, total: d.total !== undefined ? d.total : !!(d.tail || d.cols.some(function (c) { return c.add })), cols: [] };
    var own = t.domain === MINE && mine().filter(function (m) { return m.id === t.id })[0]; if (own) return JSON.parse(JSON.stringify(own)); var bad = false;
    st.cols = d.cols.map(function (c, i) { var o = { h: c.h, t: c.f || c.rel ? "=" : /[ncyi]/.test(c.t) ? "t" : c.t === "." ? "#" : c.t, agg: c.agg || (c.add ? "sum" : "") }; if (c.list) { o.t = "s"; o.list = c.list.join(", ") } if (c.vals && !c.list) o.vals = c.vals.slice(0, 5); if (c.fixed !== undefined) o.vals = [c.fixed]; if (c.range && c.t !== "d") o.range = c.range; if (o.t === "=") { o.out = c.t === "=" ? "#" : c.t === "." ? "#" : c.t; o.code = c.f || relCode(c.rel); if (o.code == null) bad = true } if (d.tail && /^=SUM\(/.test(String(d.tail[i]))) o.agg = "sum"; else if (d.tail && /AVERAGE\(/.test(String(d.tail[i]))) o.agg = "avg"; return o });
    if (bad) return null; var used = {}; st.cols.forEach(function (c) { c.h = c.h.replace(/[\[\]]/g, ""); var b = c.h, k = 2; while (used[c.h.toLowerCase()]) c.h = b + " " + k++; used[c.h.toLowerCase()] = 1 });
    st.cols.forEach(function (c) { if (c.code !== undefined) { c.f = fromCode(c.code, st.cols); delete c.code } }); if (!st.cols.some(function (c) { return c.agg })) st.total = false; return st;
  }
  T.toBuilder = fromTemplate; T.compile = compile; T.guessCols = guessCols;

  function builder(from) {
    var st = from && (from.cols && !from.headers ? from : fromTemplate(from)); if (from && !st) { toast("This one is a fixed layout, so its columns cannot be changed here. Load it and edit the sheet directly.", "info"); return }
    st = st || { title: "My table", theme: "green", band: true, total: true, cols: guessCols("Item, Quantity, Price, Amount, Date, Status") }; var base = JSON.stringify(st.cols), place = "new", dirty = false, timer = 0, rows = T.opts().rows, m, drag = -1;
    var b = el('<div class="ts-b"><div class="ts-left"><div class="ts-line"><label class="grow">Table name <input data-k="title" maxlength="60"></label><label>Colour <select data-k="theme">' + Object.keys(T.THEMES).map(function (k) { return '<option value="' + k + '">' + k.charAt(0).toUpperCase() + k.slice(1) + "</option>" }).join("") + '</select></label><label>Money <select data-k="cur">' + CUR.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>" }).join("") + '</select></label><label>Rows <input type="number" min="2" max="5000" data-k="rows" style="width:74px"></label></div>' +
      '<div class="ts-line ts-quick"><label class="grow">Quick start: type your column names with commas <input data-q placeholder="Student name, Maths, Science, English, Total, Percent, Grade"></label><button type="button" class="tb-btn" data-a="quick">Fill columns</button></div><div class="ts-cols" role="list" aria-label="Columns"></div><div class="ts-line"><button type="button" class="tb-btn" data-a="add">+ Add column</button><label class="chk"><input type="checkbox" data-k="total"> Total row</label><label class="chk"><input type="checkbox" data-k="band"> Shade every other row</label></div></div>' +
      '<div class="ts-right"><div class="ts-ptitle">Live preview <span>with example data</span></div><div class="ts-big ts-live"></div><p class="ts-msg" role="status"></p><div class="ts-line"><label class="chk"><input type="radio" name="tsPlace" value="new" checked> In a new sheet</label><label class="chk"><input type="radio" name="tsPlace" value="here"> In this sheet, at ' + esc(S.selected) + "</label></div></div></div>");
    var list = b.querySelector(".ts-cols"), live = b.querySelector(".ts-live"), msg = b.querySelector(".ts-msg");
    function opt(a, v) { return a.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>" }).join("") }
    function presets(i) {
      var n = st.cols.filter(function (c, k) { return k !== i && isNum(c) }), a = n[0], z = n[1], d = st.cols.filter(function (c) { return c.t === "d" })[0], w = function (c) { return "[" + c.h + "]" }, o = [];
      if (n.length > 1) { o.push(["Add them all up", n.map(w).join("+"), "#"], ["Average of them", "ROUND(AVERAGE(" + n.map(w).join(",") + "),2)", "#"], [a.h + " × " + z.h, w(a) + "*" + w(z), "$"], [a.h + " − " + z.h, w(a) + "-" + w(z), "#"], [a.h + " as % of " + z.h, "ROUND(" + w(a) + "/" + w(z) + "*100,1)", "%"]) }
      if (a) o.push(["10% of " + a.h, "ROUND(" + w(a) + "*10%,2)", "#"], ["Rank by " + a.h, "RANK(" + w(a) + ",[" + a.h + ":all])", "#"], ["Running total of " + a.h, "SUM([" + a.h + ":first]:" + w(a) + ")", "#"], ["Share of total %", "ROUND(" + w(a) + "/SUM([" + a.h + ":all])*100,1)", "%"], ["Yes or No test", "IF(" + w(a) + '>=50,"Yes","No")', "s"], ["Grade from marks", "IFS(" + w(a) + '>=90,"A+",' + w(a) + '>=75,"A",' + w(a) + '>=60,"B",' + w(a) + '>=40,"C",1,"F")', "s"]);
      if (d) o.push(["Days until " + d.h, w(d) + "-TODAY()", "#"], [d.h + " + 30 days", w(d) + "+30", "d"], ["Month of " + d.h, "TEXT(" + w(d) + ',"mmm yyyy")', "s"]); return o;
    }
    function rowHtml(c, i) {
      var x = c.t === "s" ? '<input class="wide" data-c="list" value="' + esc(c.list || "") + '" placeholder="Choices with commas: Paid, Due" aria-label="Choices">' : c.t === "=" ? '<div class="ts-fx"><span>=</span><input class="wide" data-c="f" value="' + esc(c.f || "") + '" placeholder="[Quantity]*[Price]" aria-label="Formula" spellcheck="false"><select data-x="pre" aria-label="Ready-made formulas"><option value="">Ready-made…</option>' + presets(i).map(function (p, k) { return '<option value="' + k + '">' + esc(p[0]) + "</option>" }).join("") + '</select><select data-x="ins" aria-label="Insert a column name"><option value="">Insert column…</option>' + st.cols.map(function (q, k) { return k === i ? "" : "<option>" + esc(q.h) + "</option>" }).join("") + '</select><select data-c="out" aria-label="Result type">' + opt(OUT, c.out || "#") + "</select></div>" : "";
      return '<div class="ts-col" role="listitem" data-i="' + i + '"><div class="ts-c1"><span class="ts-grip" draggable="true" title="Drag to move" aria-hidden="true">⠿</span><b>' + T.L(i) + '</b><input data-c="h" value="' + esc(c.h) + '" aria-label="Column ' + (i + 1) + ' name" maxlength="60"><select data-c="t" aria-label="Type">' + opt(TYPES, c.t) + '</select><select data-c="agg" aria-label="Total"' + (st.total ? "" : " disabled") + ">" + opt(AGG, c.agg || "") + '</select><button type="button" data-a="up" title="Move left" aria-label="Move left"' + (i ? "" : " disabled") + '>↑</button><button type="button" data-a="down" title="Move right" aria-label="Move right"' + (i < st.cols.length - 1 ? "" : " disabled") + '>↓</button><button type="button" data-a="copy" title="Copy column" aria-label="Copy column">⧉</button><button type="button" data-a="del" title="Remove column" aria-label="Remove column"' + (st.cols.length > 1 ? "" : " disabled") + ">×</button></div>" + x + '<div class="ts-err"></div></div>';
    }
    function draw() { list.innerHTML = st.cols.map(rowHtml).join(""); check() }
    function check() {
      var bad = 0, names = {}, errs = st.cols.map(function (c, i) { var k = c.h.trim().toLowerCase(), e = ""; if (!k) e = "Give this column a name."; else if (names[k]) e = "Two columns have this name."; else if (/[\[\]]/.test(c.h)) e = "Please leave out [ and ]."; names[k] = 1; if (!e && c.t === "=") e = toCode(c.f || "", st.cols, i).bad || ""; if (!e && c.t === "s" && !(c.list || "").trim()) e = "Type at least one choice."; return e });
      try { var t = T.make(compile(st), st.title || "My table"), p = T.preview(t, { currency: T.opts().currency }), th = T.THEMES[st.theme] || T.THEMES.green; delete T.design.my_preview; live.style.setProperty("--h", th[0]); live.style.setProperty("--t", th[1]); live.style.setProperty("--b", th[2]); live.classList.toggle("band", !!st.band); live.innerHTML = html(p, 7, 60); st.cols.forEach(function (c, i) { if (!errs[i] && c.t === "=") { var v = p.rows[0] && p.rows[0][i].v; if (v && v.error) errs[i] = { NAME: "A word in this formula is not known. Column names need [ ].", SYNTAX: "This formula is not complete.", DIV0: "This divides by zero.", CIRC: "These formulas use each other." }[v.error] || "This formula gives an error (" + v.error + ")." } }) } catch (e) { live.textContent = "Preview is not possible yet." }
      list.querySelectorAll(".ts-col").forEach(function (r, i) { r.querySelector(".ts-err").textContent = errs[i] || ""; if (errs[i]) bad++ }); msg.textContent = bad ? "Fix " + bad + (bad === 1 ? " column" : " columns") + " marked in red to continue." : ""; make.disabled = save.disabled = !!bad;
    }
    function later() { dirty = true; clearTimeout(timer); timer = setTimeout(check, 160) }
    function move(a, z) { if (z < 0 || z >= st.cols.length || a === z) return; st.cols.splice(z, 0, st.cols.splice(a, 1)[0]); dirty = true; draw() }
    list.addEventListener("input", function (e) { var k = e.target.getAttribute("data-c"), r = e.target.closest(".ts-col"); if (!k || e.target.tagName === "SELECT") return; var c = st.cols[+r.getAttribute("data-i")]; if (k === "h") { var old = c.h; c.h = e.target.value; delete c.vals; if (old.trim() && c.h.trim()) st.cols.forEach(function (q, i) { if (q.f) { q.f = q.f.split("[" + old + "]").join("[" + c.h + "]").split("[" + old + ":").join("[" + c.h + ":"); var inp = list.querySelector('[data-i="' + i + '"] [data-c="f"]'); if (inp) inp.value = q.f } }) } else c[k] = e.target.value; later() });
    list.addEventListener("change", function (e) {
      var s = e.target, r = s.closest(".ts-col"), i = r && +r.getAttribute("data-i"), c = r && st.cols[i], k = s.getAttribute("data-c"), x = s.getAttribute("data-x"); if (!r) return; dirty = true;
      if (x === "pre" && s.value !== "") { var p = presets(i)[+s.value]; c.f = p[1]; c.out = p[2]; draw() } else if (x === "ins" && s.value) { var inp = r.querySelector('[data-c="f"]'), at = inp.selectionStart == null ? inp.value.length : inp.selectionStart; c.f = inp.value.slice(0, at) + "[" + s.value + "]" + inp.value.slice(inp.selectionEnd == null ? at : inp.selectionEnd); inp.value = c.f; s.value = ""; inp.focus(); inp.selectionStart = inp.selectionEnd = at + inp.value.length; check() }
      else if (k === "h") draw(); else if (s.tagName === "SELECT" && k) { c[k] = s.value; if (k === "t") { delete c.vals; delete c.range; if (c.t === "s" && !c.list) c.list = "Yes, No"; if (c.t === "=" && !c.f) { var g = guess(c.h, st.cols.slice(0, i)); if (g.t === "=") { c.f = g.f; c.out = g.out } else { var ps = presets(i)[0]; if (ps) { c.f = ps[1]; c.out = ps[2] } } } draw() } else check() }
    });
    list.addEventListener("click", function (e) { var a = e.target.closest("[data-a]"); if (!a) return; var i = +a.closest(".ts-col").getAttribute("data-i"), k = a.getAttribute("data-a"); dirty = true; if (k === "up") move(i, i - 1); else if (k === "down") move(i, i + 1); else if (k === "copy") { var q = JSON.parse(JSON.stringify(st.cols[i])), n = 2; while (st.cols.some(function (c) { return c.h === q.h + " " + n })) n++; q.h += " " + n; st.cols.splice(i + 1, 0, q); draw() } else if (k === "del") { st.cols.splice(i, 1); draw() } });
    list.addEventListener("dragstart", function (e) { var r = e.target.closest(".ts-col"); if (!r) return; drag = +r.getAttribute("data-i"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); e.dataTransfer.setDragImage(r, 10, 10) });
    list.addEventListener("dragover", function (e) { var r = e.target.closest(".ts-col"); if (drag < 0 || !r) return; e.preventDefault(); list.querySelectorAll(".over").forEach(function (x) { x.classList.remove("over") }); r.classList.add("over") });
    list.addEventListener("drop", function (e) { var r = e.target.closest(".ts-col"); e.preventDefault(); if (drag >= 0 && r) move(drag, +r.getAttribute("data-i")); drag = -1 }); list.addEventListener("dragend", function () { drag = -1; list.querySelectorAll(".over").forEach(function (x) { x.classList.remove("over") }) });
    function quick() { var q = b.querySelector("[data-q]"), c = guessCols(q.value); if (!c.length) { q.focus(); return } if (dirty && JSON.stringify(st.cols) !== base && !confirm("Replace the columns below with these " + c.length + "?")) return; st.cols = c; st.total = c.some(function (x) { return x.agg }); b.querySelector('[data-k="total"]').checked = st.total; dirty = true; draw() }
    b.querySelector('[data-a="quick"]').onclick = quick; b.querySelector("[data-q]").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); quick() } });
    b.querySelector('[data-a="add"]').onclick = function () { if (st.cols.length >= 60) { toast("60 columns is the most a designed table can have."); return } var n = st.cols.length + 1; while (st.cols.some(function (c) { return c.h === "Column " + n })) n++; st.cols.push({ h: "Column " + n, t: "t", agg: "" }); dirty = true; draw(); var r = list.lastElementChild; r.scrollIntoView({ block: "nearest" }); r.querySelector('[data-c="h"]').select() };
    b.addEventListener("input", function (e) { var k = e.target.getAttribute("data-k"); if (!k) return; if (k === "title") st.title = e.target.value; else if (k === "rows") rows = Math.max(2, Math.min(5000, Math.round(+e.target.value) || 20)); else if (k === "cur") { var o = T.opts(); o.currency = e.target.value; T.setOpts(o); syncOpts() } else if (k === "theme") st.theme = e.target.value; else st[k] = e.target.checked; if (k === "total") draw(); later() });
    b.addEventListener("change", function (e) { if (e.target.name === "tsPlace") place = e.target.value });
    function result() { var t = T.make(compile(st), (st.title || "").trim() || "My table"); if (!st.id) delete T.design.my_preview; return t }
    var make = btn("Create table", "primary", function () { check(); if (make.disabled) return; var t = result(), o = { rows: rows, mode: T.opts().mode === "heads" ? "ready" : T.opts().mode }; if (place === "here") { var p = S.Engine.parseRef(S.selected); o.at = { c: p.c, r: p.r } } T.design[t.id] = compile(st); var nm = load(t, o); delete T.design.my_preview; if (!nm) return; closeAll(); S.appendChatMessage("amiyo", "Made your table <strong>" + esc(t.title) + "</strong> with " + st.cols.length + " columns. Type in the white cells; the coloured ones work themselves out.") });
    var save = btn("Save as my template", "", function () { check(); if (save.disabled) return; var all = mine(), title = (st.title || "").trim() || "My table", old = all.filter(function (x) { return x.id === st.id })[0]; st.title = title; if (!old) { st.id = "my_" + Date.now().toString(36); all.push(st) } else all[all.indexOf(old)] = st; if (keep(JSON.parse(JSON.stringify(all)))) { register(); dirty = false; refresh(); toast('Saved. Find "' + title + '" in Templates, under "My templates".', "success") } });
    var sampleBox = el('<label class="chk ts-sm"><input type="checkbox"> Fill with example data</label>'); sampleBox.firstChild.checked = T.opts().mode === "sample"; sampleBox.firstChild.onchange = function () { var o = T.opts(); o.mode = this.checked ? "sample" : "ready"; T.setOpts(o); syncOpts() };
    m = win(from && from.title ? "Change columns: " + from.title : "Build your own table", b, [sampleBox, save, make], "ts-wide"); m.ask = function () { if (!dirty || confirm("Close without creating the table? Your changes here will be lost.")) m.close() };
    b.querySelector('[data-k="title"]').value = st.title; b.querySelector('[data-k="theme"]').value = st.theme || "green"; b.querySelector('[data-k="cur"]').value = T.opts().currency; b.querySelector('[data-k="rows"]').value = rows; b.querySelector('[data-k="total"]').checked = !!st.total; b.querySelector('[data-k="band"]').checked = !!st.band; draw(); b.querySelector("[data-q]").focus(); return { state: st, el: m, draw: draw };
  }
  T.builder = builder; T.details = details;

  /* ---------- buttons ---------- */
  var tb = $("btnAmiyoTablesModal"); if (tb) { var nb = el('<button type="button" class="tb-btn wide" id="btnBuildTable" title="Design a table with your own columns, formulas and totals">+ Build your own table</button>'); nb.onclick = function () { builder() }; tb.parentNode.insertBefore(nb, tb.nextSibling) }
  register(); syncOpts();
})();
