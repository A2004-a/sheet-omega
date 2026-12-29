/* Insert tab: pictures, shapes and text boxes on the sheet, the slicer window, symbols, a list of notes, and "Add to sheet" for charts. */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, A = window.AmiyoApp; if (!S || !A || !A.ui) return;
  var el = S.cfEl, B = window.AmiyoInsertBar = window.AmiyoInsertBar || {}, NS = "http://www.w3.org/2000/svg", LEFT = 46, TOP = 26;
  function $(id) { return document.getElementById(id) }
  function say(m, k) { if (window.showAmiyoToast) window.showAmiyoToast(m, k || "info") }
  function sheet() { return S.workbook.sheets[S.workbook.active] }
  function locked() { if (S.prState && S.prState()) { say("This sheet is protected. Remove the protection first.", "error"); return true } return false }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }

  /* ---------- pictures, shapes and text boxes ---------- */
  var SHAPES = [["rect", "Rectangle", "rect"], ["round", "Rounded box", "roundRect"], ["ellipse", "Circle", "ellipse"], ["triangle", "Triangle", "triangle"], ["diamond", "Diamond", "diamond"], ["hexagon", "Hexagon", "hexagon"], ["right", "Arrow right", "rightArrow"], ["left", "Arrow left", "leftArrow"], ["up", "Arrow up", "upArrow"], ["down", "Arrow down", "downArrow"], ["star", "Star", "star5"], ["callout", "Speech bubble", "wedgeRectCallout"], ["line", "Line", "line"]];
  var PIC = /^data:image\/(png|jpeg|gif);base64,[A-Za-z0-9+\/=]+$/, HEX = /^#[0-9a-f]{6}$/i, layer = null, nodes = {}, sel = null, bar = null;
  function hex(c, d) { return HEX.test(c || "") ? c : d }
  function list() { var s = sheet(); return s && Array.isArray(s.objects) ? s.objects : [] }
  function get(id) { return list().filter(function (o) { return o.id === id })[0] }
  function num(v, d, lo, hi) { v = +v; return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d }
  function outline(k, w, h) {
    var p = function (a) { return "M" + a.map(function (q) { return q[0] * w + " " + q[1] * h }).join("L") + "Z" }, m = Math.min(w, h);
    if (k === "ellipse") return "M0 " + h / 2 + "A" + w / 2 + " " + h / 2 + " 0 1 1 " + w + " " + h / 2 + "A" + w / 2 + " " + h / 2 + " 0 1 1 0 " + h / 2 + "Z";
    if (k === "round") { var r = m * .17; return "M" + r + " 0H" + (w - r) + "Q" + w + " 0 " + w + " " + r + "V" + (h - r) + "Q" + w + " " + h + " " + (w - r) + " " + h + "H" + r + "Q0 " + h + " 0 " + (h - r) + "V" + r + "Q0 0 " + r + " 0Z" }
    if (k === "star") { var a = [], i; for (i = 0; i < 10; i++) { var t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .2 : .5; a.push([.5 + q * Math.cos(t), .5 + q * Math.sin(t)]) } return p(a) }
    var R = [[0, .25], [.62, .25], [.62, 0], [1, .5], [.62, 1], [.62, .75], [0, .75]];
    return p({ triangle: [[.5, 0], [1, 1], [0, 1]], diamond: [[.5, 0], [1, .5], [.5, 1], [0, .5]], hexagon: [[.22, 0], [.78, 0], [1, .5], [.78, 1], [.22, 1], [0, .5]], right: R, left: R.map(function (q) { return [1 - q[0], q[1]] }), down: R.map(function (q) { return [q[1], q[0]] }), up: R.map(function (q) { return [q[1], 1 - q[0]] }), callout: [[0, 0], [1, 0], [1, .78], [.42, .78], [.2, 1], [.22, .78], [0, .78]] }[k] || [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  function mark(tag, at) { var n = document.createElementNS(NS, tag); Object.keys(at).forEach(function (k) { n.setAttribute(k, at[k]) }); return n }
  function paint(n, o) {
    var w = num(o.w, 200, 10, 4000), h = num(o.h, 120, 10, 4000), sig = JSON.stringify([o.kind, w, h, o.shape, o.fill, o.line, o.color, o.size, o.bold, o.align, o.text, o.src && o.src.length, o.alt]);
    n.style.cssText = "left:" + num(o.x, 60, 0, 1e6) + "px;top:" + num(o.y, 40, 0, 1e6) + "px;width:" + w + "px;height:" + h + "px"; if (n._sig === sig) return; n._sig = sig;
    var b = n._body; b.textContent = "";
    if (o.kind === "image") { if (PIC.test(o.src || "")) { var im = el("img", { alt: o.alt || "Picture", draggable: "false" }); im.src = o.src; b.appendChild(im) } else b.appendChild(el("div", { class: "am-note", text: "This picture could not be shown." })); }
    else {
      var fill = o.fill === "none" ? "none" : hex(o.fill, "#2a6f62"), line = o.line === "none" ? "none" : hex(o.line, "#1b4c43"), g = mark("svg", { width: w, height: h, viewBox: "-1 -1 " + (w + 2) + " " + (h + 2), "aria-hidden": "true" });
      if (o.shape === "line") g.appendChild(mark("line", { x1: 2, y1: h / 2, x2: w - 2, y2: h / 2, stroke: line === "none" ? fill : line, "stroke-width": 3, "stroke-linecap": "round" })); else g.appendChild(mark("path", { d: outline(o.shape, w, h), fill: fill, stroke: line, "stroke-width": 1.5, "stroke-linejoin": "round" }));
      b.appendChild(g); var t = el("div", { class: "ob-text", text: o.text || "" }); t.style.cssText = "color:" + hex(o.color, "#ffffff") + ";font-size:" + num(o.size, 14, 8, 96) + "px;font-weight:" + (o.bold ? 700 : 400) + ";text-align:" + (/^(left|right)$/.test(o.align) ? o.align : "center"); b.appendChild(t);
    }
    var nm = o.kind === "image" ? "Picture" : o.kind === "text" ? "Text box" : (SHAPES.filter(function (x) { return x[0] === o.shape })[0] || ["", "Shape"])[1];
    n.setAttribute("aria-label", nm + (o.text ? ": " + o.text.slice(0, 60) : o.alt ? ": " + o.alt : "") + ". Arrows move, Shift plus arrows resize, Enter edits, Delete removes.");
  }
  /* the same drawing for paper: the outline as SVG, the words apart so that a PDF keeps them as text */
  S.objectView = function (o) {
    if (o.kind === "image") return PIC.test(o.src || "") ? { src: o.src, html: '<img alt="" style="width:100%;height:100%" src="' + o.src + '">' } : null;
    var n = el("div"); n._body = el("div"); paint(n, o); var g = n._body.querySelector("svg"), t = n._body.querySelector(".ob-text"), al = /^(left|right)$/.test(o.align) ? o.align : "center"; if (!g) return null;
    return { svg: g, text: o.text || "", z: { size: num(o.size, 14, 8, 96), bold: !!o.bold, al: al, va: "middle", wrap: true, pl: 8, pr: 8, ink: hex(o.color, "#ffffff"), deco: "" }, html: g.outerHTML + (o.text ? '<div style="position:absolute;inset:0;display:flex;align-items:center;padding:0 8px;justify-content:' + (al === "left" ? "flex-start" : al === "right" ? "flex-end" : "center") + ';white-space:pre-wrap;overflow-wrap:anywhere;' + t.style.cssText + '"><span>' + esc(o.text) + "</span></div>" : "") };
  };
  function change(id, fn) { var o = get(id); if (!o || locked()) return; S.pushUndo(); fn(o); sync(); S.scheduleSave() }
  function removeObj(id) { var s = sheet(); if (!get(id) || locked()) return false; S.pushUndo(); s.objects = s.objects.filter(function (o) { return o.id !== id }); if (!s.objects.length) delete s.objects; sel = null; S.renderAll(); S.scheduleSave(); return true }
  function copyObj(id) { var o = get(id); if (!o) return; var c = JSON.parse(JSON.stringify(o)); delete c.id; c.x += 24; c.y += 24; add(c) }
  function order(id, up) { change(id, function (o) { var s = sheet(); s.objects = s.objects.filter(function (x) { return x !== o }); if (up) s.objects.push(o); else s.objects.unshift(o); Object.keys(nodes).forEach(function (k) { nodes[k].remove(); delete nodes[k] }) }) }
  function make(id) {
    var body = el("div", { class: "ob-body" }), n = el("div", { class: "ob", tabindex: "0", role: "group", "data-oid": id }, [body, el("i", { class: "ob-grip", "data-g": "se", title: "Drag to resize" }), el("i", { class: "ob-grip", "data-g": "e" }), el("i", { class: "ob-grip", "data-g": "s" })]); n._body = body;
    n.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || n.classList.contains("typing")) return; var o = get(id); if (!o) return; e.preventDefault(); e.stopPropagation(); pick(id); n.focus({ preventScroll: true });
      var g = e.target.getAttribute && e.target.getAttribute("data-g"), X = e.clientX, Y = e.clientY, a = { x: o.x, y: o.y, w: o.w, h: o.h }, moved = false; if (S.prState && S.prState()) return;
      function mv(ev) { var q = get(id), dx = ev.clientX - X, dy = ev.clientY - Y; if (!q) return; if (!moved) { if (Math.abs(dx) + Math.abs(dy) < 3) return; moved = true; S.pushUndo(); q = get(id) } if (!g) { q.x = Math.max(LEFT, Math.round(a.x + dx)); q.y = Math.max(TOP, Math.round(a.y + dy)) } else { if (g !== "s") q.w = Math.max(20, Math.round(a.w + dx)); if (g !== "e") q.h = Math.max(16, Math.round(a.h + dy)); if (g === "se" && (q.kind === "image") !== ev.shiftKey) q.h = Math.max(16, Math.round(q.w * a.h / a.w)) } sync() }
      function up() { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); if (moved) S.scheduleSave() }
      document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up);
    });
    ["mousedown", "click"].forEach(function (k) { n.addEventListener(k, function (e) { e.stopPropagation() }) });
    n.addEventListener("dblclick", function (e) { e.stopPropagation(); type(id) }); n.addEventListener("focus", function () { pick(id) });
    n.addEventListener("keydown", function (e) {
      if (n.classList.contains("typing") || e.target !== n) return; var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], m = e.ctrlKey || e.metaKey;
      if (d && !m) change(id, function (o) { if (e.shiftKey) { o.w = Math.max(20, o.w + d[0] * 10); o.h = Math.max(16, o.h + d[1] * 10) } else { o.x = Math.max(LEFT, o.x + d[0] * 10); o.y = Math.max(TOP, o.y + d[1] * 10) } });
      else if (e.key === "Delete" || e.key === "Backspace") removeObj(id); else if (e.key === "Enter") type(id); else if (e.key === "Escape") { pick(null); n.blur() } else if (m && /^d$/i.test(e.key)) copyObj(id); else return;
      e.preventDefault(); e.stopPropagation();
    });
    return n;
  }
  function type(id) {
    var o = get(id), n = nodes[id]; if (!o || !n || locked()) return;
    if (o.kind === "image") { var v = window.prompt("Describe this picture for people who can't see it", o.alt || ""); if (v !== null) change(id, function (q) { q.alt = v.slice(0, 300) }); return }
    var t = n.querySelector(".ob-text"); if (!t) return; n.classList.add("typing"); t.contentEditable = "plaintext-only"; if (t.contentEditable !== "plaintext-only") t.contentEditable = "true"; t.focus(); var r = document.createRange(); r.selectNodeContents(t); var g = getSelection(); g.removeAllRanges(); g.addRange(r);
    t.onkeydown = function (e) { e.stopPropagation(); if (e.key === "Escape" || e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); t.blur(); n.focus({ preventScroll: true }) } };
    t.onblur = function () { t.onblur = null; n.classList.remove("typing"); t.contentEditable = "false"; var v = t.innerText.replace(/\n$/, "").slice(0, 4000), q = get(id); n._sig = ""; if (q && v !== (q.text || "")) change(id, function (x) { x.text = v }); else sync() };
  }
  function pick(id) { if (sel === id && bar && bar.isConnected) return; sel = id; Object.keys(nodes).forEach(function (k) { nodes[k].classList.toggle("on", k === id) }); if (bar) { bar.remove(); bar = null } var o = id && get(id); if (o) tools(o) }
  function tools(o) {
    var id = o.id; function btn(t, tip, fn) { var b = el("button", { type: "button", title: tip, "aria-label": tip, text: t }); b.onclick = function (e) { e.stopPropagation(); fn() }; return b }
    function colour(k, tip, d) { var i = el("input", { type: "color", title: tip, "aria-label": tip }); i.value = hex(o[k], d); i.onchange = function () { change(id, function (q) { q[k] = i.value }) }; return i }
    var kids = o.kind === "image" ? [btn("Describe", "Describe this picture", function () { type(id) })] : [o.shape === "line" ? null : btn("Text", "Edit the text (double-click)", function () { type(id) }), o.shape === "line" ? null : colour("fill", "Fill colour", "#2a6f62"), colour("line", "Line colour", "#1b4c43"), o.shape === "line" ? null : colour("color", "Text colour", "#ffffff"), o.shape === "line" ? null : btn("A+", "Bigger text", function () { change(id, function (q) { q.size = Math.min(96, (q.size || 14) + 2) }) }), o.shape === "line" ? null : btn("A−", "Smaller text", function () { change(id, function (q) { q.size = Math.max(8, (q.size || 14) - 2) }) }), o.shape === "line" ? null : btn("B", "Bold", function () { change(id, function (q) { q.bold = !q.bold }) })];
    bar = el("div", { class: "ob-bar", role: "toolbar", "aria-label": "Picture and shape tools" }, kids.concat([btn("Front", "Bring to front", function () { order(id, true); pick(null); pick(id) }), btn("Back", "Send to back", function () { order(id, false); pick(null); pick(id) }), btn("Copy", "Duplicate (Ctrl+D)", function () { copyObj(id) }), btn("Delete", "Delete", function () { removeObj(id) })]));
    ["pointerdown", "mousedown", "dblclick", "keydown"].forEach(function (k) { bar.addEventListener(k, function (e) { if (e.key !== "Escape") e.stopPropagation() }) }); layer.appendChild(bar); place();
  }
  function place() { var o = sel && get(sel); if (!bar || !o) return; var y = o.y - 40; if (y < S.scroller.scrollTop + TOP + 2) y = o.y + o.h + 8; bar.style.top = y + "px"; bar.style.left = Math.max(S.scroller.scrollLeft + LEFT + 4, Math.min(o.x, S.scroller.scrollLeft + S.scroller.clientWidth - bar.offsetWidth - 8)) + "px" }
  function sync() {
    if (!layer || !layer.isConnected) { if (!S.scroller || !list().length) return; layer = el("div", { id: "obLayer" }); S.scroller.appendChild(layer); nodes = {}; bar = null }
    var l = list(); Object.keys(nodes).forEach(function (k) { if (!l.some(function (o) { return o.id === k })) { nodes[k].remove(); delete nodes[k] } });
    l.forEach(function (o) { var n = nodes[o.id] || (nodes[o.id] = make(o.id)); if (n.parentNode !== layer) layer.insertBefore(n, bar && bar.parentNode === layer ? bar : null); if (!n.classList.contains("typing")) paint(n, o) });
    if (sel && !get(sel)) pick(null); else if (sel) { nodes[sel].classList.add("on"); place() }
  }
  function spot(w, h) { /* beside the selected cell, inside the part you can see */
    var s = S.scroller, p = S.Engine.parseRef(S.selected), td = s.querySelector('td[data-id="' + S.selected + '"]'), r = s.getBoundingClientRect(), x = s.scrollLeft + LEFT + 60, y = s.scrollTop + TOP + 50; if (td && p) { var t = td.getBoundingClientRect(); x = t.left - r.left + s.scrollLeft; y = t.top - r.top + s.scrollTop }
    x = Math.max(LEFT, Math.min(x, s.scrollLeft + s.clientWidth - w - 24)); y = Math.max(TOP, Math.min(y, s.scrollTop + s.clientHeight - h - 24)); while (list().some(function (o) { return Math.abs(o.x - x) < 8 && Math.abs(o.y - y) < 8 })) { x += 22; y += 22 } return { x: Math.round(x), y: Math.round(y) };
  }
  /* one rule for charts, slicers and pictures: beside their own data, never on filled cells and never on each other */
  function full(c, r) { var x = S.cells[S.Engine.cellId(c, r)]; return !!x && x.raw !== "" && x.raw != null }
  function wide(c) { return +(sheet().colWidths || {})[c] || 75 }
  function high(r) { return +(sheet().rowHeights || {})[r] || 26 }
  function dataBox() { var q = null, id, p; for (id in S.cells) { var x = S.cells[id]; if (x && x.raw !== "" && x.raw != null && (p = S.Engine.parseRef(id))) { if (!q) q = { c1: p.c, r1: p.r, c2: p.c, r2: p.r }; else { q.c1 = Math.min(q.c1, p.c); q.r1 = Math.min(q.r1, p.r); q.c2 = Math.max(q.c2, p.c); q.r2 = Math.max(q.r2, p.r) } } } return q }
  function edgeOf(q) { var o = { x: LEFT, y: TOP, top: TOP }, i; for (i = 0; i <= q.c2; i++) o.x += wide(i); for (i = 0; i <= q.r2; i++) { if (i === q.r1) o.top = o.y; o.y += high(i) } return o }
  function freeAt(x0, y0, w, h, right) {
    var s = sheet(), l = (s.charts || []).concat(s.slicers || [], s.objects || []), x = x0, y = y0, low = 0;
    var over = function () { var o = l.filter(function (o) { var ow = o.w || 195, oh = o.h || 150; return o.x < x + w && o.x + ow > x && o.y < y + h && o.y + oh > y })[0]; if (o) return { r: o.x + (o.w || 195), b: o.y + (o.h || 150) }; var c, r, cx = LEFT, ry; for (c = 0; cx < x + w && c < S.numCols; c++) { var cw = wide(c); if (cx + cw > x) for (r = 0, ry = TOP; ry < y + h && r < S.numRows; r++) { var rh = high(r); if (ry + rh > y && full(c, r)) return { r: cx + cw, b: ry + rh }; ry += rh } cx += cw } return null }, hit;
    for (var i = 0; i < 300 && (hit = over()); i++) { low = low ? Math.min(low, hit.b) : hit.b; x = hit.r + 10; if (x + w > right) { x = x0; y = low + 10; low = 0 } } return { x: Math.round(x), y: Math.round(y) };
  }
  S.freeSpot = function (w, h, q) { q = q || dataBox(); if (!q) return null; var d = edgeOf(q); return freeAt(d.x + 16, Math.max(TOP + 10, d.top + (q.r1 ? 0 : 10)), w, h, d.x + 16 + w) };
  function spotFree(w, h) { var p = S.freeSpot(w, h); return p ? { x: p.x, y: p.y, show: true } : spot(w, h) }
  function add(o) { if (locked()) return null; if (S.currentView !== "grid" && S.switchView) S.switchView("grid"); o = Object.assign({}, o); o.id = "ob" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (o.x === undefined) { var at0 = spot(o.w, o.h), sh0 = sheet(), lies = (sh0.charts || []).concat(sh0.slicers || []).some(function (c) { return c.x < at0.x + o.w && c.x + (c.w || 195) > at0.x && c.y < at0.y + o.h && c.y + (c.h || 150) > at0.y }), pc = S.Engine.parseRef(S.selected); if (!lies && pc && !full(pc.c, pc.r)) { /* started from an empty cell: keep off the data beside it */ var cy = TOP; for (var rr = 0; cy < at0.y + o.h && rr < S.numRows; rr++) { var hh = high(rr), cx = LEFT; if (cy + hh > at0.y) for (var cc = 0; cx < at0.x + o.w && cc < S.numCols; cc++) { var ww = wide(cc); if (cx + ww > at0.x && full(cc, rr)) lies = true; cx += ww } cy += hh } } var fr = lies && S.freeSpot(o.w, o.h); if (fr) { at0 = { x: fr.x, y: fr.y }; var sc = S.scroller; if (fr.x + o.w > sc.scrollLeft + sc.clientWidth) sc.scrollLeft = fr.x + o.w - sc.clientWidth + 24; if (fr.y < sc.scrollTop + TOP || fr.y + o.h > sc.scrollTop + sc.clientHeight) sc.scrollTop = Math.max(0, fr.y - TOP - 10) } Object.assign(o, at0) } S.pushUndo(); var s = sheet(); (s.objects = s.objects || []).push(o); sync(); S.scheduleSave(); pick(o.id); if (nodes[o.id]) nodes[o.id].focus({ preventScroll: true }); return o.id }
  function addShape(k, text) { return add({ kind: "shape", shape: k, w: k === "line" ? 180 : 150, h: k === "line" ? 20 : /^(up|down|ellipse|star)$/.test(k) ? 130 : 90, fill: "#2a6f62", line: "#1b4c43", color: "#ffffff", size: 14, text: text || "" }) }
  function addText(text) { var id = add({ kind: "text", shape: "rect", w: 200, h: 70, fill: "#ffffff", line: "#9aa8a4", color: "#182622", size: 14, align: "left", text: text || "Type here" }); if (id && !text) type(id); return id }
  function shrink(src, name) { /* a sensible size keeps the workbook quick to save and undo */
    return new Promise(function (ok, no) { var im = new Image; im.onerror = function () { no(new Error("“" + (name || "This file") + "” is not a picture this browser can open.")) }; im.onload = function () {
      var w = im.naturalWidth || 300, h = im.naturalHeight || 200, k = Math.min(1, 1400 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); var g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height); var out; try { out = c.toDataURL("image/png") } catch (e) { return no(new Error("This picture can't be read.")) }
      if (out.length > 5e5) { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height); for (var q = .88; q > .4; q -= .12) { out = c.toDataURL("image/jpeg", q); if (out.length < 5e5) break } }
      var s = Math.min(1, 360 / Math.max(w, h)); ok({ src: out, w: Math.max(24, Math.round(w * s)), h: Math.max(24, Math.round(h * s)) }) }; im.src = src });
  }
  function addPicture(src, name, beside) { return shrink(src, name).then(function (p) { var at = beside ? spotFree(p.w, p.h) : {}, show = at.show; delete at.show; var id = add(Object.assign({ kind: "image", src: p.src, w: p.w, h: p.h, alt: String(name || "").replace(/\.[a-z0-9]+$/i, "").slice(0, 100) }, at)); if (id && show) { var s = S.scroller; s.scrollLeft = Math.max(0, Math.min(s.scrollLeft, at.x - LEFT) < at.x + p.w - s.clientWidth + 24 ? at.x + p.w - s.clientWidth + 24 : s.scrollLeft); s.scrollTop = Math.max(0, at.y - TOP - 10) } return id }) }
  function fromFile(f) { if (!f || !/^image\//.test(f.type)) return Promise.reject(new Error("Choose a picture file, such as PNG or JPG.")); if (f.size > 4e7) return Promise.reject(new Error("That picture is larger than 40 MB.")); return new Promise(function (ok, no) { var r = new FileReader; r.onload = function () { addPicture(r.result, f.name).then(ok, no) }; r.onerror = function () { no(new Error("The file could not be read.")) }; r.readAsDataURL(f) }) }
  function files(l) { return Array.prototype.slice.call(l).filter(function (f) { return /^image\//.test(f.type) }).slice(0, 20).reduce(function (p, f) { return p.then(function () { return fromFile(f) }) }, Promise.resolve()).catch(function (e) { say(e.message, "error") }) }
  var input = el("input", { type: "file", accept: "image/*", id: "obFile", "aria-label": "Choose a picture", style: "display:none" }); input.multiple = true; document.body.appendChild(input); input.onchange = function () { var f = Array.prototype.slice.call(input.files); input.value = ""; files(f) };
  document.addEventListener("paste", function (e) { var t = e.target, d = e.clipboardData; if (!d || !d.files || !d.files.length || (d.getData("text/plain") || "").trim() || S.currentView !== "grid" || t && (/^(INPUT|TEXTAREA)$/.test(t.tagName) && t.offsetWidth > 4 || t.isContentEditable)) return; var f = Array.prototype.slice.call(d.files).filter(function (x) { return /^image\//.test(x.type) }); if (!f.length) return; e.preventDefault(); e.stopImmediatePropagation(); files(f) }, true);
  ["dragover", "drop"].forEach(function (k) { document.addEventListener(k, function (e) { var d = e.dataTransfer; if (!d || S.currentView !== "grid" || !S.scroller || !S.scroller.contains(e.target)) return; var pic = k === "drop" ? d.files.length && Array.prototype.every.call(d.files, function (f) { return /^image\//.test(f.type) }) : d.items && d.items.length && Array.prototype.every.call(d.items, function (i) { return i.kind === "file" && /^image\//.test(i.type) }); if (!pic) return; e.preventDefault(); e.stopImmediatePropagation(); if (k === "drop") files(d.files) }, true) });
  document.addEventListener("pointerdown", function (e) { if (sel && !(e.target.closest && e.target.closest(".ob,.ob-bar"))) pick(null) }, true);
  S._renderHooks.push(sync); S._restoreHooks.push(sync);
  S._structHooks.push(function (kind, at, delta) { var s = sheet(); if (!s || !s.objects) return; var z = kind === "row" ? s.rowHeights : s.colWidths, d = kind === "row" ? 26 : 100, k = kind === "row" ? "y" : "x", e = kind === "row" ? TOP : LEFT; for (var i = 0; i < at; i++) e += +(z && z[i]) || d; s.objects.forEach(function (o) { if (o[k] >= e - 1) o[k] = Math.max(kind === "row" ? TOP : LEFT, o[k] + delta * d) }) });

  /* Excel files */
  var R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  S.objectsOut = function (s, anchors, rels, parts, anchor) {
    (s.objects || []).forEach(function (o, i) {
      var id = 1000 + i, pre = '<xdr:twoCellAnchor editAs="oneCell">' + anchor(s, o), end = "<xdr:clientData/></xdr:twoCellAnchor>", xf = '<a:xfrm><a:off x="0" y="0"/><a:ext cx="' + Math.round(o.w * 9525) + '" cy="' + Math.round(o.h * 9525) + '"/></a:xfrm>';
      if (o.kind === "image") { var m = PIC.test(o.src || "") && /^data:image\/(\w+);base64,(.*)$/.exec(o.src); if (!m) return; var b = atob(m[2]), u = new Uint8Array(b.length), n = Object.keys(parts).filter(function (p) { return p.indexOf("xl/media/") === 0 }).length + 1, rid = "rId" + (rels.length + 1); for (var j = 0; j < b.length; j++) u[j] = b.charCodeAt(j); parts["xl/media/image" + n + "." + m[1]] = u; rels.push('<Relationship Id="' + rid + '" Type="' + R + '/image" Target="../media/image' + n + "." + m[1] + '"/>');
        anchors.push(pre + '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + id + '" name="Picture ' + (i + 1) + '" descr="' + esc(o.alt || "") + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="' + R + '" r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr>' + xf + '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>' + end); return }
      var paintOf = function (c, d) { return c === "none" ? "<a:noFill/>" : '<a:solidFill><a:srgbClr val="' + hex(c, d).slice(1).toUpperCase() + '"/></a:solidFill>' }, geo = (SHAPES.filter(function (x) { return x[0] === o.shape })[0] || SHAPES[0])[2], al = { left: "l", right: "r" }[o.align] || "ctr", rp = '<a:rPr lang="en-US" sz="' + Math.round(num(o.size, 14, 8, 96) * 75) + '"' + (o.bold ? ' b="1"' : "") + ">" + paintOf(o.color, "#ffffff") + "</a:rPr>";
      anchors.push(pre + '<xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="' + id + '" name="' + (o.kind === "text" ? "Text box " : "Shape ") + (i + 1) + '"/><xdr:cNvSpPr' + (o.kind === "text" ? ' txBox="1"' : "") + '/></xdr:nvSpPr><xdr:spPr>' + xf + '<a:prstGeom prst="' + geo + '"><a:avLst/></a:prstGeom>' + (o.shape === "line" ? "<a:noFill/>" : paintOf(o.fill, "#2a6f62")) + '<a:ln w="' + (o.shape === "line" ? 28575 : 14288) + '">' + paintOf(o.line, "#1b4c43") + '</a:ln></xdr:spPr><xdr:txBody><a:bodyPr wrap="square" anchor="ctr"/><a:lstStyle/>' + String(o.text || "").split("\n").map(function (t) { return '<a:p><a:pPr algn="' + al + '"/>' + (t ? "<a:r>" + rp + "<a:t>" + esc(t) + "</a:t></a:r>" : "") + "</a:p>" }).join("") + "</xdr:txBody></xdr:sp>" + end);
    });
  };
  S.objectIn = function (an, rels, wb, sh, q) {
    var pic = q.all(an, "pic")[0], sp = q.all(an, "sp")[0]; if (!pic && !sp || (sh.objects || []).length > 300) return; var f = q.kid(an, "from"), t = q.kid(an, "to"), ext = q.kid(an, "ext"), ab = q.kid(an, "pos"), x = f ? q.pos(sh.colWidths, 75, q.num(f, "col"), q.num(f, "colOff")) : ab ? +ab.getAttribute("x") / q.EMU : 0, y = f ? q.pos(sh.rowHeights, 26, q.num(f, "row"), q.num(f, "rowOff")) : ab ? +ab.getAttribute("y") / q.EMU : 0;
    var w = t ? q.pos(sh.colWidths, 75, q.num(t, "col"), q.num(t, "colOff")) - x : ext ? +ext.getAttribute("cx") / q.EMU : 200, h = t ? q.pos(sh.rowHeights, 26, q.num(t, "row"), q.num(t, "rowOff")) - y : ext ? +ext.getAttribute("cy") / q.EMU : 120, o = { id: "ob" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), x: Math.round(x) + q.LEFT, y: Math.round(y) + q.TOP, w: Math.max(10, Math.round(w)), h: Math.max(10, Math.round(h)) }, nv = q.all(an, "cNvPr")[0];
    if (pic) { var bl = q.all(pic, "blip")[0], id = bl && (bl.getAttribute("r:embed") || bl.getAttributeNS(R, "embed")), r = rels.filter(function (z) { return z.id === id })[0], fl = r && wb.files && wb.files[r.part], k = r && (/\.(png|jpe?g|gif)$/i.exec(r.part) || [])[1]; if (!fl || !k) return; var c = fl.content || fl, u = typeof c === "string" ? null : new Uint8Array(c), s = ""; if (u) for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); else s = c; try { o.src = "data:image/" + (/^jpe?g$/i.test(k) ? "jpeg" : k.toLowerCase()) + ";base64," + btoa(s) } catch (e) { return } o.kind = "image"; o.alt = nv && nv.getAttribute("descr") || "" }
    else { var pr = q.kid(sp, "spPr"), col = function (p, d) { var sf = p && q.kid(p, "solidFill"), v = sf && q.all(sf, "srgbClr")[0]; return v ? "#" + v.getAttribute("val").toLowerCase() : p && q.kid(p, "noFill") ? "none" : d }, geo = (q.all(pr, "prstGeom")[0] || { getAttribute: function () { return "rect" } }).getAttribute("prst"), box = q.all(sp, "cNvSpPr")[0], rp = q.all(sp, "rPr")[0], pp = q.all(sp, "pPr")[0]; o.kind = box && box.getAttribute("txBox") === "1" ? "text" : "shape"; o.shape = (SHAPES.filter(function (z) { return z[2] === geo })[0] || SHAPES[0])[0]; o.fill = col(pr, o.kind === "text" ? "#ffffff" : "#2a6f62"); o.line = col(q.kid(pr, "ln"), o.kind === "text" ? "#9aa8a4" : "#1b4c43"); o.color = col(rp, o.kind === "text" ? "#182622" : "#ffffff"); o.size = Math.round((rp && +rp.getAttribute("sz") || 1100) / 75); o.bold = !!rp && rp.getAttribute("b") === "1"; o.align = { l: "left", r: "right", ctr: "center" }[pp && pp.getAttribute("algn")] || "left"; o.text = q.all(q.kid(sp, "txBody"), "p").map(function (p) { return q.all(p, "t").map(function (z) { return z.textContent }).join("") }).join("\n") }
    (sh.objects = sh.objects || []).push(o);
  };
  A.objects = { change: function (id, p) { if (!get(id) || locked()) return false; change(id, function (o) { Object.assign(o, p) }); return true }, add: add, picture: addPicture, shape: addShape, text: addText, remove: removeObj, list: function () { return JSON.parse(JSON.stringify(list())) }, shapes: SHAPES.map(function (s) { return s[0] }) };

  /* ---------- new tiles in More tools ---------- */
  function shapeScreen() { var T = B.toolScreen; T.screen([el("div", { class: "am-note", text: "Pick a shape. Double-click it later to write in it.", style: "margin-bottom:8px" }), el("div", { class: "it-grid" }, SHAPES.map(function (s) { var b = el("button", { type: "button", class: "it-tile", "data-shape": s[0] }), g = mark("svg", { width: 38, height: 26, viewBox: "-1 -1 40 28", "aria-hidden": "true" }); g.appendChild(s[0] === "line" ? mark("line", { x1: 2, y1: 13, x2: 36, y2: 13, stroke: "currentColor", "stroke-width": 3 }) : mark("path", { d: outline(s[0], 38, 26), fill: "var(--teal)", "fill-opacity": .85 })); b.appendChild(g); b.appendChild(el("span", { text: s[1] })); b.onclick = function () { T.close(); addShape(s[0]) }; return b }))]); T.foot() }
  var SYM = { Popular: "✓ ✗ ★ ☆ • → ← ↑ ↓ ° ± × ÷ ≈ ≠ ≤ ≥ ₹ € £ ¥ $ © ® ™ § ¶ … – — « » ✉ ☎ ⚠ ♥", Maths: "+ − ± × ÷ = ≠ ≈ ≡ < > ≤ ≥ √ ∛ ∞ ∑ ∏ ∫ ∂ ∇ ∆ π ∝ ∠ ⊥ ∥ ∈ ∉ ∩ ∪ ⊂ ⊃ ⊆ ⊇ ∅ ∀ ∃ ∴ ∵ ¬ ∧ ∨ ¼ ½ ¾ ⅓ ⅔ % ‰ ° ′ ″", Greek: "α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Φ Ψ Ω ħ ℓ", Arrows: "← → ↑ ↓ ↔ ↕ ↖ ↗ ↘ ↙ ⇐ ⇒ ⇑ ⇓ ⇔ ↺ ↻ ↩ ↪ ➜ ➤ ▲ ▼ ◀ ▶", Money: "₹ $ € £ ¥ ¢ ₩ ₽ ₺ ₫ ₦ ₱ ฿ ₿ ৳ ₪ ₴ ₸", "Small numbers": "⁰ ¹ ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁿ ₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩", Marks: "☐ ☑ ☒ ✓ ✔ ✗ ✘ ★ ☆ ● ○ ■ □ ◆ ◇ ♠ ♣ ♥ ♦ ♪ ☀ ☁ ☂ ☎ ✉ ✂ ✏ ⚠ ⚡ ⚙ ⚑ ⌂ ♀ ♂ ☺ ☹" };
  B.symbols = function () {
    var T = B.toolScreen, tab = "Popular", note = el("div", { class: "am-note", style: "margin-bottom:8px" }), tabs = el("div", { class: "it-tabs", role: "tablist" }), row = el("div", { class: "it-row" }), code = el("input", { type: "text", id: "itCode", placeholder: "Any character, or a code such as 20B9", "aria-label": "Character or code" });
    function where() { note.textContent = "Each click adds the symbol to the end of " + A.selected + "." }
    function put(ch) { var id = A.selected, v = String(A.raw(id) == null ? "" : A.raw(id)); if (v.charAt(0) === "=") return T.say("This cell holds a formula. Pick another cell.", "warn"); if (T.write([id], function () { return v + ch })) note.textContent = A.selected + " is now: " + (v + ch).slice(-40) }
    function draw() { tabs.textContent = ""; Object.keys(SYM).forEach(function (k) { var b = el("button", { type: "button", role: "tab", "aria-selected": k === tab ? "true" : "false", text: k }); b.onclick = function () { tab = k; draw(); var n = tabs.querySelector('[aria-selected="true"]'); if (n) n.focus() }; tabs.appendChild(b) }); row.textContent = ""; SYM[tab].split(" ").forEach(function (ch) { var b = el("button", { type: "button", class: "it-sym", text: ch, "aria-label": "Insert " + ch }); b.onclick = function () { put(ch) }; row.appendChild(b) }) }
    where(); draw(); T.screen([note, tabs, row, code]); T.foot("Add this character", function () { var v = code.value.trim(), m = /^(?:u\+|&#x|0x)?([0-9a-f]{4,6});?$/i.exec(v), n = m && parseInt(m[1], 16); if (!v) { code.focus(); return T.say("Type a character or its code first.", "warn") } put(n && n >= 32 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : v.slice(0, 20)) });
  };
  if (window.AmiyoInsertTools) window.AmiyoInsertTools.unshift(["picture", "🖼", "Picture", function () { B.toolScreen.close(); input.click() }], ["shape", "◆", "Shape", shapeScreen], ["textbox", "𝐓", "Text box", function () { B.toolScreen.close(); addText() }]);

  /* ---------- slicer window ---------- */
  var sd = A.ui.modal("slicerDlg", "Add a slicer", 460), box = null;
  S.slicerPick = function () {
    if (locked()) return; var P = A.pivot, p = S.Engine.parseRef(S.selected), tb = (sheet().tables || []).filter(function (t) { return p.c >= t.c1 && p.c <= t.c2 && p.r >= t.r1 && p.r <= t.r2 })[0], pv = !tb && P.list()[0], id = function (c, r) { return S.Engine.cellId(c, r) };
    if (!tb && !pv) tb = (sheet().tables || [])[0]; var b, from = sheet(), name = S.workbook.active;
    if (tb) b = tb; else if (pv) { name = pv.srcSheet; from = S.workbook.sheets[name]; b = range(pv.src) } else b = around(p);
    if (!b || b.r2 <= b.r1 || !from) return say("Click inside your data first: a heading row with rows under it.", "warn");
    var cols = [], last = tb && tb.total ? b.r2 - 1 : b.r2; for (var c = b.c1; c <= b.c2; c++) { var h = S.getValue(name, id(c, b.r1)), v = {}, n = 0; if (h === "" || h == null || typeof h === "object") continue; for (var r = b.r1 + 1; r <= last && r - b.r1 < 5000; r++) { var x = from.cells[id(c, r)]; if (!x || x.raw === "" || x.raw == null) continue; n++; var y = S.getValue(name, id(c, r)); v[y && typeof y === "object" ? "" : String(y).toLowerCase()] = 1 } cols.push({ h: String(h), i: c - b.c1, d: Object.keys(v).length, n: n }) }
    if (!cols.length) return say("The first row of the data has no headings.", "warn");
    var good = cols.filter(function (q) { return q.d > 1 && q.d <= 20 && q.d < q.n }).sort(function (a, z) { return a.d - z.d })[0] || cols[0];
    sd.body.textContent = ""; sd.foot.textContent = ""; sd.body.appendChild(el("div", { class: "am-note", style: "margin-bottom:10px", text: tb ? "Buttons that show only the rows you choose in " + tb.name + "." : pv ? "Buttons that show only the values you choose in the pivot table." : "Buttons that show only the rows you choose. Your data becomes a table so its rows can be filtered. Undo puts it back." }));
    var boxes = cols.map(function (q) { var i = el("input", { type: "checkbox", value: String(q.i) }); i.checked = q === good; i._q = q; sd.body.appendChild(el("label", { class: "sl-pick" }, [i, el("span", { text: q.h }), el("small", { text: q.d + (q.d === 1 ? " value" : " values") })])); return i });
    var no = el("button", { type: "button", class: "tb-btn", text: "Cancel" }), ok = el("button", { type: "button", class: "tb-btn primary", id: "slicerOk", text: "Add slicer" }); no.onclick = sd.close; sd.foot.appendChild(no); sd.foot.appendChild(ok);
    ok.onclick = function () {
      var on = boxes.filter(function (i) { return i.checked }); if (!on.length) return say("Tick at least one column.", "warn"); sd.close(); S.pushUndo(); var keep = S.pushUndo, err = "", made = 0; S.pushUndo = function () { };
      try {
        var t = tb && tb.name; if (!tb && !pv) { var mk = A.tables.create("green", { c1: b.c1, r1: b.r1, c2: b.c2, r2: b.r2 }); if (mk.error) err = mk.error; else t = mk.name }
        if (!err) { var s = S.scroller, right = s.scrollLeft + s.clientWidth, d = edgeOf(pv ? pv.box : b), x0 = d.x + 16, y0 = Math.max(s.scrollTop + TOP + 14, d.top), far = false; if (x0 + 205 > right) { if (d.y + 170 < s.scrollTop + s.clientHeight) { x0 = s.scrollLeft + LEFT + 10; y0 = d.y + 16 } else { far = true; right = x0 + 420 } } on.forEach(function (i) { var q = i._q, h = Math.max(120, Math.min(245, 48 + q.d * 33)), at = freeAt(x0, y0, 195, h, right), o = { field: q.i, h: h, x: at.x, y: at.y }; if (t) o.tableName = t; else o.pivotId = pv.id; if (q.d > 12 && /date|day|month/i.test(q.h)) o.dateGroup = "month"; var r = P.addSlicer(o); if (r.error) err = r.error; else made++ }); if (far && made) s.scrollLeft = Math.max(s.scrollLeft, x0 + Math.min(2, made) * 205 - s.clientWidth + 24) }
      } finally { S.pushUndo = keep } S.renderAll(); S.scheduleSave(); if (err) say(err, "error"); else say(made + " slicer" + (made === 1 ? "" : "s") + " added. Click a value to filter; click more to add them.", "success");
    };
    sd.open(); setTimeout(function () { boxes[cols.indexOf(good)].focus() }, 40);
  };
  function range(t) { var m = /^\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/i.exec(t || ""); if (!m) return null; var a = S.Engine.parseRef((m[1] + m[2]).toUpperCase()), b = S.Engine.parseRef((m[3] + m[4]).toUpperCase()); return { c1: a.c, r1: a.r, c2: b.c, r2: b.r } }
  function around(p) {
    var a = S.Engine.parseRef(S.rangeAnchor || S.selected), z = S.Engine.parseRef(S.rangeEnd || S.selected); if (a.r !== z.r) return { c1: Math.min(a.c, z.c), r1: Math.min(a.r, z.r), c2: Math.max(a.c, z.c), r2: Math.max(a.r, z.r) };
    var f = {}, cs = sheet().cells, r0 = 1e9, c0 = 1e9; Object.keys(cs).forEach(function (k) { var x = cs[k]; if (x && x.raw !== "" && x.raw != null) { f[k] = 1; var q = S.Engine.parseRef(k); if (q.r < r0 || q.r === r0 && q.c < c0) { r0 = q.r; c0 = q.c } } }); if (r0 === 1e9) return null; if (!f[S.selected]) p = { c: c0, r: r0 };
    var b = { c1: p.c, c2: p.c, r1: p.r, r2: p.r }, has = function (c1, r1, c2, r2) { for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) if (f[S.Engine.cellId(c, r)]) return true; return false }, go = true;
    while (go) { go = false; if (b.r1 && has(b.c1, b.r1 - 1, b.c2, b.r1 - 1)) { b.r1--; go = true } if (has(b.c1, b.r2 + 1, b.c2, b.r2 + 1)) { b.r2++; go = true } if (b.c1 && has(b.c1 - 1, b.r1, b.c1 - 1, b.r2)) { b.c1--; go = true } if (has(b.c2 + 1, b.r1, b.c2 + 1, b.r2)) { b.c2++; go = true } } return b;
  }

  /* ---------- all notes in one list ---------- */
  var nd = A.ui.modal("notesDlg", "All notes", 560);
  function notes() {
    var l = []; S.workbook.order.forEach(function (n) { var cs = S.workbook.sheets[n].cells; Object.keys(cs).forEach(function (k) { var c = cs[k]; if (c && c.comment && c.comment.text) { var p = S.Engine.parseRef(k); l.push({ sheet: n, id: k, r: p.r, c: p.c, t: c.comment.text, d: c.comment.date || "" }) } }) }); var o = S.workbook.order; return l.sort(function (a, b) { return o.indexOf(a.sheet) - o.indexOf(b.sheet) || a.r - b.r || a.c - b.c });
  }
  function showNotes() {
    var l = notes(), q = el("input", { type: "search", placeholder: "Search notes", "aria-label": "Search notes", id: "notesFind" }), out = el("div", { class: "nt-list" }); nd.body.textContent = ""; nd.foot.textContent = ""; if (l.length) nd.body.appendChild(q); nd.body.appendChild(out);
    function draw() { var w = q.value.trim().toLowerCase(), v = l.filter(function (n) { return !w || (n.t + " " + n.sheet + " " + n.id).toLowerCase().indexOf(w) >= 0 }); out.textContent = ""; if (!v.length) out.appendChild(el("div", { class: "am-note", text: l.length ? "No note matches your search." : "There are no notes yet. Select a cell and choose Add Note, or press Shift+F2." })); v.slice(0, 300).forEach(function (n) { var go = el("button", { type: "button", class: "nt-go", title: "Go to this cell" }, [el("b", { text: (S.workbook.order.length > 1 ? n.sheet + " · " : "") + n.id }), el("span", { text: n.t }), el("small", { text: n.d })]), rm = el("button", { type: "button", class: "tb-btn", text: "Delete", "aria-label": "Delete the note on " + n.id }); go.onclick = function () { nd.close(); if (S.currentView !== "grid") S.switchView("grid"); if (S.workbook.active !== n.sheet) S.switchSheet(n.sheet); S.select(n.id); if (S.scrollToCell) S.scrollToCell(n.id) }; rm.onclick = function () { if (S.prState && S.workbook.active === n.sheet && locked()) return; S.pushUndo(); delete S.workbook.sheets[n.sheet].cells[n.id].comment; l = notes(); S.renderAll(); S.scheduleSave(); draw() }; out.appendChild(el("div", { class: "nt" }, [go, rm])) }) }
    q.oninput = draw; draw(); nd.open(); if (l.length) setTimeout(function () { q.focus() }, 40);
  }
  B.notes = showNotes;

  /* ---------- "Add to sheet" on the charts ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-viz-add]"); if (!b) return; var card = b.closest(".amiyo-viz-card"), g = card && card.querySelector("svg"); if (!g) return say("There is no chart to add here.", "warn"); if (locked()) return;
    var c = g.cloneNode(true), t = card.querySelector(".amiyo-viz-card-title").textContent.replace(/^\s*\d+\s*/, "").trim(), ink = "#182622"; c.setAttribute("xmlns", NS); c.setAttribute("width", 960); c.setAttribute("height", 720); c.setAttribute("viewBox", "0 -30 320 240"); c.removeAttribute("style"); c.style.color = ink; c.insertBefore(mark("rect", { x: 0, y: -30, width: 320, height: 240, fill: "#ffffff" }), c.firstChild); var h = mark("text", { x: 12, y: -12, "font-size": 12, "font-weight": 700, fill: ink }); h.textContent = t; c.appendChild(h); c.setAttribute("font-family", "system-ui, sans-serif");
    addPicture("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c)), t, true).then(function (id) { if (!id) return; $("amiyoVisualizationsModal").style.display = "none"; say("Added as a picture. It does not change when the data does; use Chart for one that does.", "success") }, function (x) { say(x.message, "error") });
  });

  /* ---------- ribbon ---------- */
  (function () {
    var sh = $("shelfInsert"), more = $("grpTools"), note = $("btnAddCommentRibbon"); if (!sh) return;
    function b(id, t, tip, fn) { var x = el("button", { type: "button", class: "tb-btn wide", id: id, title: tip, "aria-label": tip, text: t }); x.onclick = fn; return x }
    sh.insertBefore(el("div", { class: "ribbon-group", role: "group", "aria-label": "Pictures and shapes", id: "grpObjects" }, [b("btnInsPicture", "Picture", "Put a picture on the sheet. You can also paste or drop one", function () { if (!locked()) input.click() }), b("btnInsShape", "Shape", "Arrows, boxes, circles, stars and lines", function () { $("btnMoreTools").click(); shapeScreen() }), b("btnInsText", "Text box", "A box of text you can place anywhere", function () { addText() }), el("span", { class: "ribbon-group-label", text: "Pictures" })]), more || null);
    if (note) note.parentNode.insertBefore(b("btnNotesList", "All notes", "See, search and delete every note in this workbook", showNotes), note.nextSibling); if ($("btnMoreTools")) $("btnMoreTools").title = "Checkbox, drop-down, sparkline, date, time, link, symbol";
  })();
  sync();
})();
