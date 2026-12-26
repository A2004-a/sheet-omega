/* COSMOS panel: makes the chat panel's own controls work - settings, modes, history, attach, audit, tabs. */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, A = window.AmiyoApp, K = window.CosmosCore, X = window.CosmosActions, CX = window.CX; if (!S || !A || !K || !X || !CX) return;
  var $ = function (i) { return document.getElementById(i) }, box = $("chatMessages"), cfg = K.cfg; if (!box) return;
  function say(t) { CX.say("COSMOS", t) }

  /* ---------- settings: saved, and used by every answer ---------- */
  function showCfg() { $("settingExecMode").value = cfg.execMode; $("settingResponseStyle").value = cfg.responseStyle; $("settingShowFormulas").checked = cfg.showFormulas; $("settingAutoSelectRef").checked = cfg.autoSelectRef }
  function useCfg() { if (S.chatSettings) S.chatSettings.execMode = cfg.execMode === "suggest" ? "confirm" : cfg.execMode }
  $("btnSaveChatSettings").onclick = function () { cfg.execMode = $("settingExecMode").value; cfg.responseStyle = $("settingResponseStyle").value; cfg.showFormulas = $("settingShowFormulas").checked; cfg.autoSelectRef = $("settingAutoSelectRef").checked; K.saveCfg(); useCfg(); $("chatSettingsModal").style.display = "none"; S.showAmiyoToast("COSMOS settings saved", "success", 2500) };
  var openSet = $("btnChatSettingsModal"); if (openSet) openSet.onclick = function () { showCfg(); $("chatSettingsModal").style.display = "flex" };
  showCfg(); useCfg();

  /* ---------- modes ---------- */
  var mode = $("chatModeSelect"), CHANGE = /^(?:add|delete|remove|drop|set|change|update|rename|sort|arrange|highlight|colou?r|paint|insert|move|clear|replace|fill|increase|decrease|reduce|raise|merge|bold|round|clean|format|split|transpose|bucket|freeze|protect|undo|redo|make|create|build|convert)\b/i;
  var HINT = { ask: "Ask a question. Nothing will be changed…", edit: "Ask about your sheet, or tell me what to change…", formula: "Describe a formula, e.g. average marks of Delhi…", chart: "What should I chart? e.g. marks by city…" };
  function hint() { $("aiPromptInput").placeholder = HINT[mode.value] || HINT.edit }
  if (mode) { mode.addEventListener("change", hint); hint() }
  K.steps.unshift(function (q) {
    var m = mode && mode.value; if (!m || m === "edit" || X.waiting) return null; var t = q.trim();
    if (m === "ask" && (CHANGE.test(t) || /^[a-z]{1,2}\d+\s*=/i.test(t))) return "You are in Ask mode, so I did not change anything. Switch the menu at the top to “Edit Sheet” and send it again.";
    if (m === "formula" && !/^[=\/]/.test(t) && !CHANGE.test(t)) return X.act("formula for " + t.replace(/^(?:write |give me |show )?(?:a |the )?formula (?:for|to) /i, "")) || null;
    if (m === "chart" && !/chart|graph|plot|histogram|^[=\/]/i.test(t) && !CHANGE.test(t)) { setTimeout(function () { mode.value = "edit"; X.send("make a chart of " + t); mode.value = "chart" }, 80); return "Making a chart of " + t + "…" }
    return null;
  });

  /* ---------- history: every message, typed or answered, is kept ---------- */
  var KEY = "amiyo_sheet_conversations", all = [], cur = null, timer = 0, loading = false;
  try { all = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(all)) all = [] } catch (e) { all = [] }
  function start() { cur = { id: "conv_" + Date.now(), title: "New chat", date: new Date().toLocaleDateString(), messages: [] } } start();
  function plain(h) { var d = document.createElement("div"); d.innerHTML = S.sanitizeHtml(String(h || "")); return d.textContent.replace(/\s+/g, " ").trim() }
  function take() {
    if (loading) return; var out = [], bs = box.querySelectorAll(".chat-bubble");
    Array.prototype.forEach.call(bs, function (b) { if (b.id === "chatWelcomeBubble" || b.hasAttribute("data-note")) return; var c = b.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll(".chat-bubble-meta,.cx-copy,button,script,style"), function (n) { n.remove() }); var d = c.innerHTML; if (!c.textContent.trim() || c.textContent.trim() === "…") return; out.push({ role: b.classList.contains("user") ? "user" : "amiyo", html: d.length > 20000 ? S.escHtml(c.textContent.slice(0, 4000)) : d }) });
    if (!out.some(function (m) { return m.role === "user" })) return; cur.messages = out.slice(-200); var u = out.filter(function (m) { return m.role === "user" })[0]; cur.title = plain(u.html).slice(0, 60) || "Chat"; cur.date = new Date().toLocaleDateString();
    all = [cur].concat(all.filter(function (c) { return c.id !== cur.id })).slice(0, 30); store();
  }
  function store() { while (true) { try { localStorage.setItem(KEY, JSON.stringify(all)); return } catch (e) { if (all.length < 2) return; all.pop() } } }
  function draw() {
    var list = $("chatConvList"), f = ($("chatConvSearch").value || "").toLowerCase().trim(); list.textContent = "";
    var hit = all.filter(function (c) { return !f || (plain(c.title) + " " + (c.messages || []).map(function (m) { return plain(m.html) }).join(" ")).toLowerCase().indexOf(f) >= 0 });
    if (!hit.length) { var e = document.createElement("div"); e.style.cssText = "color:var(--text-muted);font-size:12px"; e.textContent = f ? "No chats contain “" + f + "”." : "No past chats yet."; list.appendChild(e); return }
    hit.forEach(function (c) {
      var d = document.createElement("div"), t = document.createElement("button"), x = document.createElement("button"); d.className = "side-item-row"; t.type = x.type = "button"; t.style.cssText = "all:unset;flex:1;cursor:pointer"; var b = document.createElement("strong"), s = document.createElement("div"); b.textContent = plain(c.title) || "Chat"; s.style.cssText = "font-size:11px;color:var(--text-muted)"; s.textContent = (c.messages || []).length + " messages · " + c.date; t.append(b, s); x.className = "tb-btn"; x.textContent = "×"; x.setAttribute("aria-label", "Delete this chat"); x.title = "Delete this chat";
      t.onclick = function () { restore(c) }; x.onclick = function () { all = all.filter(function (y) { return y.id !== c.id }); store(); if (cur.id === c.id) start(); draw() }; d.append(t, x); list.appendChild(d);
    });
  }
  function bubble(role, html) { var b = document.createElement("div"), m = document.createElement("div"), t = document.createElement("div"); b.className = "chat-bubble " + (role === "user" ? "user" : "amiyo"); m.className = "chat-bubble-meta"; m.textContent = role === "user" ? "You" : "COSMOS"; t.style.whiteSpace = "pre-wrap"; t.innerHTML = S.sanitizeHtml(String(html)); b.append(m, t); return b }
  function restore(c) { loading = true; forget(); box.textContent = ""; (c.messages || []).forEach(function (m) { box.appendChild(bubble(m.role, m.html)) }); cur = c; $("chatHistoryModal").style.display = "none"; box.scrollTop = box.scrollHeight; setTimeout(function () { loading = false }, 50) }
  function forget() { K.reset(); X.reset(); if (CX.reset) CX.reset(); window.CB && (CB.ctx = CB.ctx || {}) && (CB.ctx.prev = null); window.amiyoPendingValueClarification = null; window.amiyoPendingIdClarification = null }
  var welcome = $("chatWelcomeBubble"); welcome = welcome && welcome.cloneNode(true);
  function chips(root) { Array.prototype.forEach.call(root.querySelectorAll(".sug-chip"), function (c) { c.setAttribute("role", "button"); c.tabIndex = 0; c.onclick = function (e) { e.stopPropagation(); X.send(c.getAttribute("data-cmd")) }; c.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); X.send(c.getAttribute("data-cmd")) } } }) }
  $("btnNewChat").onclick = function () { take(); loading = true; start(); forget(); box.textContent = ""; if (welcome) { var w = welcome.cloneNode(true); box.appendChild(w); chips(w) } setTimeout(function () { loading = false }, 50); $("aiPromptInput").focus() };
  $("btnChatHistoryList").onclick = function () { take(); $("chatConvSearch").value = ""; draw(); $("chatHistoryModal").style.display = "flex" };
  $("chatConvSearch").oninput = draw;
  if ($("chatWelcomeBubble")) chips($("chatWelcomeBubble"));

  /* ---------- audit: note every message that changed the workbook ---------- */
  var stamp = null;
  function mark() { var u = S.undoStack || []; return u.length + "|" + S.workbook.order.join("¦") }
  new MutationObserver(function (l) {
    l.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.classList && n.classList.contains("user")) { var t = n.lastElementChild ? n.lastElementChild.textContent : ""; stamp = { q: t.slice(0, 160), n: (S.auditLog || []).length, at: Date.now() } } }) });
    clearTimeout(timer); timer = setTimeout(function () { take(); audit() }, 700);
  }).observe(box, { childList: true, subtree: true, characterData: true });
  var before = mark(); window.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target && e.target.id === "aiPromptInput") before = mark() }, true); window.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest("#btnAiExecute")) before = mark() }, true);
  function audit() { if (!stamp) return; var s = stamp; stamp = null; if (mark() !== before && (S.auditLog || []).length === s.n) S.logAiOperation({ prompt: s.q, intent: "COSMOS", target: S.workbook.active, status: "Applied" }); before = mark() }

  /* ---------- attach a file: the same importers as File > Open ---------- */
  var file = $("chatFileInput");
  function matrix(v) { if (Array.isArray(v) && v.length && Array.isArray(v[0])) return v; if (v && !Array.isArray(v) && typeof v === "object") { var k = Object.keys(v).filter(function (x) { return Array.isArray(v[x]) && v[x].length })[0]; if (k) return matrix(v[k]); v = [v] } if (!Array.isArray(v) || !v.length) return null; if (typeof v[0] !== "object") return [["Value"]].concat(v.map(function (x) { return [x] })); var h = []; v.forEach(function (r) { Object.keys(r || {}).forEach(function (x) { if (h.indexOf(x) < 0) h.push(x) }) }); return [h].concat(v.map(function (r) { return h.map(function (x) { var y = r ? r[x] : ""; return y === null || y === undefined ? "" : typeof y === "object" ? JSON.stringify(y) : y }) })) }
  function put(name, m) { S.pushUndo(); var r = S.loadMatrixAsSheet(name, m, true); S.switchSheet(r.name); S.renderAll(); S.renderTabs(); S.scheduleSave(); return r.name }
  if (file) file.onchange = async function () {
    var f = file.files[0]; file.value = ""; if (!f) return; var base = f.name.replace(/\.[^.]+$/, "").slice(0, 28), ext = (/\.([^.]+)$/.exec(f.name) || [])[1] || ""; ext = ext.toLowerCase();
    try {
      if (/^(xlsx|xlsm|xls|ods)$/.test(ext)) { var had = S.workbook.order.slice(); await S.importFiles([f]); for (var i = 0; i < 100 && S.workbook.order.join() === had.join(); i++) await new Promise(function (r) { setTimeout(r, 60) }); var nw = S.workbook.order.filter(function (x) { return had.indexOf(x) < 0 }); if (nw.length) say("Opened " + f.name + ": " + nw.join(", ") + ". Ask me anything about it."); return }
      var t = await f.text(), m = ext === "json" ? matrix(JSON.parse(t)) : A.parseDelimited(t); if (!m || !m.length) { say(f.name + " has no rows I can read."); return }
      var n = put(base, m); say("Opened " + f.name + " on a new sheet, “" + n + "”: " + (m.length - 1) + " rows, " + m[0].length + " columns (" + m[0].slice(0, 8).join(", ") + "). Ask me anything about it.");
    } catch (e) { say("I could not read " + f.name + ": " + (ext === "json" ? "it is not valid JSON." : e.message || e)) }
  };

  /* no speech engine here (the Mac app, Firefox): do not show a button that can only fail */
  if (!window.SpeechRecognition && !window.webkitSpeechRecognition && $("btnVoiceInput")) $("btnVoiceInput").style.display = "none";

  /* ---------- tabs ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-intel-tab]"), function (b) {
    var old = b.onclick, t = b.getAttribute("data-intel-tab"); b.onclick = function (e) { if (t === "agent") X.send("create a report from this sheet"); else if (old) old.call(b, e); if (t !== "chat") { b.classList.remove("active"); $("itabChat").classList.add("active") } };
  });
  S.promptOrExecuteAgentReport = function () { X.send("create a report from this sheet") };
  window.CosmosPanel = { take: take, list: function () { return all }, matrix: matrix };
})();
