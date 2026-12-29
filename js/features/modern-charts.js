/* Modern chart finish. Every in-sheet chart passes through chModern (also used for PNG, SVG and previews);
   chLive then adds hover, dark mode and the entrance animation to the copy shown on the sheet. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var K = S.chKit, sv = K.sv, fmt = K.fmt, trim = K.trim;
  var FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", Arial, sans-serif';
  var INK = "#1f2328", MUTED = "#667077", GRID = "#e9ebee", AXIS = "#c3c9cf";
  var TEXT = { "#6B7A74": MUTED, "#44524C": "#3d454c", "#14201C": INK, "#3b4a43": "#3d454c" };
  var LINES = { "#E3E0D6": GRID, "#e3e6df": GRID, "#d6d9d2": GRID, "#8A9791": AXIS };
  var DARK = { "#257DE0": "#338CED", "#F47230": "#E76624", "#00B894": "#00A888", "#F2A600": "#D28E05", "#EE7FAC": "#E24D8B", "#008A17": "#0AAC23", "#6A4CE2": "#9887EF", "#EC4647": "#EB6263" };
  var uid = 0;

  function barPath(x, y, w, h, r, side) {
    r = Math.max(0, Math.min(r, side === "l" || side === "r" ? Math.min(w, h / 2) : Math.min(h, w / 2)));
    var X = x + w, Y = y + h;
    if (side === "t") return "M" + x + " " + Y + "V" + (y + r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "H" + (X - r) + "Q" + X + " " + y + " " + X + " " + (y + r) + "V" + Y + "Z";
    if (side === "b") return "M" + x + " " + y + "V" + (Y - r) + "Q" + x + " " + Y + " " + (x + r) + " " + Y + "H" + (X - r) + "Q" + X + " " + Y + " " + X + " " + (Y - r) + "V" + y + "Z";
    if (side === "r") return "M" + x + " " + y + "H" + (X - r) + "Q" + X + " " + y + " " + X + " " + (y + r) + "V" + (Y - r) + "Q" + X + " " + Y + " " + (X - r) + " " + Y + "H" + x + "Z";
    return "M" + X + " " + y + "H" + (x + r) + "Q" + x + " " + y + " " + x + " " + (y + r) + "V" + (Y - r) + "Q" + x + " " + Y + " " + (x + r) + " " + Y + "H" + X + "Z";
  }

  S.chModern = function (svg, s, d, W, H) {
    svg.setAttribute("font-family", FONT);
    svg.querySelectorAll("text").forEach(function (t) { var f = t.getAttribute("fill"); if (TEXT[f]) t.setAttribute("fill", TEXT[f]) });
    var base = null;
    svg.querySelectorAll("line,polygon").forEach(function (l) {
      var c = l.getAttribute("stroke");
      if (c === "#8A9791") base = l;
      if (LINES[c]) l.setAttribute("stroke", LINES[c]);
    });
    var horiz = s.type === "bar", stacked = !!(s.stacked || s.opt && s.opt.pct);
    var b0 = base ? +base.getAttribute(horiz ? "x1" : "y1") : null;
    svg.querySelectorAll("rect.ch-bar").forEach(function (r) {
      var x = +r.getAttribute("x"), y = +r.getAttribute("y"), w = +r.getAttribute("width"), h = +r.getAttribute("height");
      var thick = horiz ? h : w, gap = thick > 6 ? 1 : 0, cap = Math.min(thick - 2 * gap, 56), pad = (thick - cap) / 2;
      if (horiz) { y += pad; h = cap } else { x += pad; w = cap }
      var side = horiz ? (Math.abs(x - b0) < .6 ? "r" : "l") : (Math.abs(y + h - b0) < .6 ? "t" : "b"), rad = 4;
      if (stacked) { rad = 0; if (horiz) w = Math.max(.5, w - 1.5); else { if (h > 3) { y += 1.5; h -= 1.5 } } }
      var p = sv("path", { d: barPath(x, y, w, h, rad, side), fill: r.getAttribute("fill"), "class": "ch-bar" });
      while (r.firstChild) p.appendChild(r.firstChild);
      r.replaceWith(p);
    });
    var defs = null;
    svg.querySelectorAll(".ch-area").forEach(function (a) {
      if (stacked) { a.setAttribute("fill-opacity", .55); return }
      if (!defs) { defs = sv("defs"); svg.insertBefore(defs, svg.firstChild) }
      var id = "chg" + (++uid), c = a.getAttribute("fill"), g = sv("linearGradient", { id: id, x1: 0, y1: 0, x2: 0, y2: 1 });
      g.appendChild(sv("stop", { offset: 0, "stop-color": c, "stop-opacity": .3 }));
      g.appendChild(sv("stop", { offset: 1, "stop-color": c, "stop-opacity": .03 }));
      defs.appendChild(g);
      a.setAttribute("fill", "url(#" + id + ")"); a.setAttribute("fill-opacity", 1);
    });
    svg.querySelectorAll(".ch-line").forEach(function (l) { l.setAttribute("stroke-linecap", "round"); l.setAttribute("stroke-linejoin", "round"); l.setAttribute("stroke-width", 2.25) });
    var many = d && d.cats && d.cats.length > 24 && s.type !== "scatter";
    svg.querySelectorAll(".ch-pt").forEach(function (c) {
      if (many) { c.remove(); return }
      c.setAttribute("r", 4); c.setAttribute("stroke", "#ffffff"); c.setAttribute("stroke-width", 1.5);
    });
    svg.querySelectorAll(".ch-slice").forEach(function (p) { p.setAttribute("stroke-width", 2); p.setAttribute("stroke-linejoin", "round") });
    if (s.type === "doughnut" && d && d.series[0]) {
      var tot = d.series[0].vals.reduce(function (a, v) { return a + (v > 0 ? v : 0) }, 0), box = svg.querySelector(".ch-slice");
      if (tot && box) {
        var m = /A ([\d.]+) /.exec(box.getAttribute("d")), R = m ? +m[1] : 0, nm = s.legend !== false ? 0 : 0;
        var cy = NaN, q = svg.querySelectorAll(".ch-slice")[0].getAttribute("d").match(/^M ([\d.]+) ([\d.]+)/);
        if (q) cy = +q[2] + R;
        if (R > 55 && isFinite(cy)) {
          svg.appendChild(sv("text", { x: W / 2, y: cy + 3 + nm, "text-anchor": "middle", "font-size": Math.round(R / 5), "font-weight": 650, fill: INK }, fmt(tot)));
          svg.appendChild(sv("text", { x: W / 2, y: cy + 19, "text-anchor": "middle", "font-size": 10.5, fill: MUTED }, "Total"));
        }
      }
    }
    return svg;
  };

  /* ---------- extra chart types ---------- */
  function frame(s, W, H) {
    var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": (s.title || "Chart") + " (" + s.type + " chart)", "font-family": FONT });
    svg.appendChild(sv("rect", { x: 0, y: 0, width: W, height: H, fill: "#ffffff" }));
    var top = 12;
    if (s.title && !s._hideTitle) { svg.appendChild(sv("text", { x: W / 2, y: 20, "text-anchor": "middle", "font-size": 14, "font-weight": 600, fill: INK }, trim(s.title, 60))); top = 34 }
    return { svg: svg, top: top, text: function (x, y, t, a, sz, f, w) { var e = sv("text", { x: x, y: y, "text-anchor": a || "middle", "font-size": sz || 10.5, fill: f || MUTED }, t); if (w) e.setAttribute("font-weight", w); svg.appendChild(e); return e }, add: function (tag, at, tip) { var e = sv(tag, at); if (tip) e.appendChild(sv("title", null, tip)); svg.appendChild(e); return e } };
  }
  function nums(d) { var a = []; d.series.forEach(function (x) { x.vals.forEach(function (v) { if (v !== null && isFinite(v)) a.push(v) }) }); return a }
  function range(d) { var lo = Infinity, hi = -Infinity; nums(d).forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v }); return [lo, hi] }
  function note(f, W, H, m) { f.text(W / 2, H / 2, m, "middle", 12); return f.svg }
  var mix = function (a, b, t) { return "#" + [1, 3, 5].map(function (i) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); return ("0" + Math.round(x + (y - x) * t).toString(16)).slice(-2) }).join("") };

  S.CH_EXTRA = {
    /* sequential: one hue, light to dark */
    heatmap: function (s, d, W, H) {
      var f = frame(s, W, H), nR = Math.min(d.cats.length, 60), nC = d.series.length, r = range(d);
      if (!isFinite(r[0])) return note(f, W, H, "No numbers to plot");
      var L = Math.min(110, SOmax(null, d.cats.slice(0, nR).map(function (c) { return trim(c, 14).length })) * 6 + 14), T = f.top + 18, w = (W - L - 14) / nC, h = (H - T - 34) / nR;
      d.series.forEach(function (se, c) {
        f.text(L + w * (c + .5), T - 7, trim(se.name, Math.max(3, Math.floor(w / 6.2))));
        for (var i = 0; i < nR; i++) {
          var v = se.vals[i]; if (v === null) continue;
          var t = r[1] > r[0] ? (v - r[0]) / (r[1] - r[0]) : .5, col = t < .5 ? mix("#E6F0FC", "#6BA9EE", t * 2) : mix("#6BA9EE", "#0B4A94", t * 2 - 1);
          f.add("rect", { x: L + w * c + 1, y: T + h * i + 1, width: Math.max(.5, w - 2), height: Math.max(.5, h - 2), rx: Math.min(3, h / 4), fill: col, "class": "ch-cell" }, se.name + " · " + d.cats[i] + ": " + fmt(v));
          if (w > 38 && h > 15) f.text(L + w * (c + .5), T + h * (i + .5) + 3.5, fmt(v), "middle", 10, t > .55 ? "#ffffff" : "#1f2328").setAttribute("pointer-events", "none");
        }
      });
      var step = Math.max(1, Math.ceil(12 / h));
      for (var i = 0; i < nR; i += step) f.text(L - 7, T + h * (i + .5) + 3.5, trim(d.cats[i], 14), "end");
      for (var k = 0; k < 40; k++) f.add("rect", { x: W / 2 - 80 + k * 4, y: H - 18, width: 4.4, height: 7, fill: k < 20 ? mix("#E6F0FC", "#6BA9EE", k / 20) : mix("#6BA9EE", "#0B4A94", (k - 20) / 20) });
      f.text(W / 2 - 86, H - 11, fmt(r[0]), "end"); f.text(W / 2 + 86, H - 11, fmt(r[1]), "start");
      return f.svg;
    },
    lollipop: function (s, d, W, H, o, pal) {
      var f = frame(s, W, H), n = Math.min(d.cats.length, 40), se = d.series[0], r = range({ series: [se] });
      if (!isFinite(r[0])) return note(f, W, H, "No numbers to plot");
      var tk = K.ticks(Math.min(0, r[0]), Math.max(0, r[1])), lo = tk[0], hi = tk[tk.length - 1], L = Math.min(120, SOmax(null, d.cats.slice(0, n).map(function (c) { return trim(c, 15).length })) * 6 + 14), pw = W - L - 46, ph = H - f.top - 26, h = ph / n, X = function (v) { return L + (v - lo) / (hi - lo) * pw };
      tk.forEach(function (t) { f.add("line", { x1: X(t), y1: f.top, x2: X(t), y2: f.top + ph, stroke: t === 0 ? AXIS : GRID }); f.text(X(t), f.top + ph + 16, (S.chTf ? S.chTf(tk) : fmt)(t)) });
      for (var i = 0; i < n; i++) {
        var v = se.vals[i], y = f.top + h * (i + .5); if (h > 11 || i % Math.ceil(12 / h) === 0) f.text(L - 7, y + 3.5, trim(d.cats[i], 15), "end");
        if (v === null) continue;
        f.add("line", { x1: X(0), y1: y, x2: X(v), y2: y, stroke: pal[0], "stroke-width": 2, "stroke-linecap": "round" });
        f.add("circle", { cx: X(v), cy: y, r: Math.min(6, Math.max(3, h / 3)), fill: pal[0], "class": "ch-dot" }, se.name + " · " + d.cats[i] + ": " + fmt(v));
        if (h > 12) f.text(X(v) + (v >= 0 ? 11 : -11), y + 3.5, fmt(v), v >= 0 ? "start" : "end", 10.5, INK);
      }
      return f.svg;
    },
    slope: function (s, d, W, H, o, pal) {
      var f = frame(s, W, H), n = d.cats.length, r = range(d);
      if (!isFinite(r[0]) || n < 2) return note(f, W, H, "A slope chart needs at least two rows");
      var x1 = W * .3, x2 = W * .7, T = f.top + 20, ph = H - T - 18, Y = function (v) { return T + (r[1] - v) / (r[1] - r[0] || 1) * ph }, used = [[], []];
      f.text(x1, T - 10, trim(d.cats[0], 18), "middle", 11.5, INK, 600); f.text(x2, T - 10, trim(d.cats[n - 1], 18), "middle", 11.5, INK, 600);
      [x1, x2].forEach(function (x) { f.add("line", { x1: x, y1: T, x2: x, y2: T + ph, stroke: AXIS }) });
      d.series.slice(0, 8).forEach(function (se, k) {
        var a = se.vals[0], b = se.vals[n - 1]; if (a === null || b === null) return;
        var pct = a ? Math.round((b - a) / Math.abs(a) * 1e3) / 10 : null, tip = se.name + ": " + fmt(a) + " → " + fmt(b) + (pct === null ? "" : " (" + (pct > 0 ? "+" : "") + pct + "%)");
        f.add("line", { x1: x1, y1: Y(a), x2: x2, y2: Y(b), stroke: pal[k % pal.length], "stroke-width": 2.5, "stroke-linecap": "round" }, tip);
        [[x1, a, 0, "end", -10, se.name + "  " + fmt(a)], [x2, b, 1, "start", 10, fmt(b) + (pct === null ? "" : "  " + (pct > 0 ? "+" : "") + pct + "%")]].forEach(function (q) {
          f.add("circle", { cx: q[0], cy: Y(q[1]), r: 5, fill: pal[k % pal.length], stroke: "#ffffff", "stroke-width": 2 }, tip);
          if (!used[q[2]].some(function (y) { return Math.abs(y - Y(q[1])) < 13 })) { used[q[2]].push(Y(q[1])); f.text(q[0] + q[4], Y(q[1]) + 4, trim(q[5], 28), q[3], 11, "#3d454c") }
        });
      });
      return f.svg;
    },
    /* last value of the first series; scale end = second series' last value, or a round number above the data */
    gauge: function (s, d, W, H, o, pal) {
      var f = frame(s, W, H), vals = d.series[0].vals.filter(function (v) { return v !== null }), v = vals[vals.length - 1];
      if (v === undefined) return note(f, W, H, "No numbers to plot");
      var goal = d.series[1] ? d.series[1].vals.filter(function (x) { return x !== null }).pop() : null, max = goal > 0 ? Math.max(goal, v) : K.ticks(0, SOmax(null, vals.concat([1]))).pop();
      var R = Math.max(30, Math.min(W / 2 - 30, H - f.top - 56, 190)), cx = W / 2, cy = f.top + R + 8 + Math.max(0, (H - f.top - R - 64) / 2), th = Math.max(10, R * .13), t = Math.max(0, Math.min(1, v / max));
      var arc = function (a, b) { var p = function (q) { var g = Math.PI * (1 + q); return (cx + (R - th / 2) * Math.cos(g)).toFixed(2) + " " + (cy + (R - th / 2) * Math.sin(g)).toFixed(2) }; return "M" + p(a) + " A" + (R - th / 2) + " " + (R - th / 2) + " 0 0 1 " + p(b) };
      f.add("path", { d: arc(0, 1), fill: "none", stroke: GRID, "stroke-width": th, "stroke-linecap": "round" });
      if (t > 0) f.add("path", { d: arc(0, t), fill: "none", stroke: pal[0], "stroke-width": th, "stroke-linecap": "round" }, d.series[0].name + ": " + fmt(v) + " of " + fmt(max));
      f.text(cx, cy - R * .16, fmt(v), "middle", Math.round(R / 3), INK, 650);
      f.text(cx, cy + 6, trim(d.series[0].name, 26) + (goal > 0 ? " · " + Math.round(v / goal * 100) + "% of " + trim(d.series[1].name, 24) : ""), "middle", 11.5);
      f.text(cx - R + th / 2, cy + th / 2 + 16, "0", "middle"); f.text(cx + R - th / 2, cy + th / 2 + 16, fmt(max), "middle");
      return f.svg;
    },
    multiples: function (s, d, W, H, o, pal) {
      var f = frame(s, W, H), S0 = d.series.slice(0, 12), n = d.cats.length, r = range({ series: S0 });
      if (!isFinite(r[0])) return note(f, W, H, "No numbers to plot");
      var cols = Math.ceil(Math.sqrt(S0.length * W / H / 1.4)) || 1; cols = Math.min(cols, S0.length); var rows = Math.ceil(S0.length / cols), w = (W - 20) / cols, h = (H - f.top - 8) / rows, lo = Math.min(0, r[0]), hi = r[1] || 1;
      S0.forEach(function (se, k) {
        var x = 10 + (k % cols) * w + 6, y = f.top + Math.floor(k / cols) * h, pw = w - 16, ph = h - 40, Y = function (v) { return y + 20 + (hi - v) / (hi - lo || 1) * ph }, X = function (i) { return x + (n > 1 ? i / (n - 1) : .5) * pw }, p = [], last = null;
        se.vals.forEach(function (v, i) { if (v !== null) { p.push([X(i), Y(v)]); last = v } });
        f.text(x, y + 12, trim(se.name, Math.max(4, Math.floor(pw / 9))), "start", 11.5, INK, 600);
        if (last !== null) f.text(x + pw, y + 12, fmt(last), "end", 11);
        f.add("line", { x1: x, y1: Y(lo), x2: x + pw, y2: Y(lo), stroke: AXIS });
        if (p.length) {
          var L = p.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1) }).join(" L");
          f.add("path", { d: "M" + p[0][0] + " " + Y(lo) + " L" + L + " L" + p[p.length - 1][0] + " " + Y(lo) + "Z", fill: pal[0], "fill-opacity": .12 });
          f.add("path", { d: "M" + L, fill: "none", stroke: pal[0], "stroke-width": 2, "stroke-linejoin": "round" }, se.name + ": last " + fmt(last));
        }
        f.text(x, Y(lo) + 13, trim(d.cats[0], 10), "start", 9.5); if (n > 1) f.text(x + pw, Y(lo) + 13, trim(d.cats[n - 1], 10), "end", 9.5);
      });
      return f.svg;
    }
  };

  /* ---------- on the sheet: dark mode, hover, entrance ---------- */
  S.chDark = function () { return /^(obsidian|cyber|dark)$/.test(document.documentElement.getAttribute("data-theme") || "") ? 1 : 0 };
  function darken(svg) {
    var surf = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#191919";
    var m = { "#FFFFFF": surf, "#FFF": surf, "#1F2328": "#EFEFEF", "#3D454C": "#C9CED3", "#667077": "#9AA3AB", "#E9EBEE": "#2C3440", "#C3C9CF": "#4A5563" };
    svg.style.background = surf;
    svg.querySelectorAll("*").forEach(function (e) {
      ["fill", "stroke", "stop-color"].forEach(function (a) {
        var v = e.getAttribute(a); if (!v || v.charAt(0) !== "#") return;
        v = v.toUpperCase();
        if (e.tagName === "text" && /^#F+$/.test(v)) return;
        if (DARK[v]) e.setAttribute(a, DARK[v]); else if (m[v]) e.setAttribute(a, m[v]);
      });
    });
  }
  var tip = null;
  function tipEl() { if (!tip) { tip = document.createElement("div"); tip.id = "chTip"; tip.setAttribute("role", "status"); document.body.appendChild(tip) } return tip }
  /* the label goes with its chart, also when the chart is redrawn under a still mouse */
  var gone = 0;
  function hide() { clearInterval(gone); if (tip) tip.style.display = "none" }
  function showTip(e, title, rows) {
    var of = e.target.closest && e.target.closest("svg"); clearInterval(gone); if (of) gone = setInterval(function () { if (!of.isConnected || !of.getClientRects().length) hide() }, 60);
    var t = tipEl(); t.textContent = "";
    if (title) { var h = document.createElement("b"); h.textContent = title; t.appendChild(h) }
    rows.forEach(function (r) {
      var l = document.createElement("div"); if (r[0]) { var k = document.createElement("i"); k.style.background = r[0]; l.appendChild(k) }
      var n = document.createElement("span"); n.textContent = r[1]; l.appendChild(n);
      if (r[2] !== undefined) { var v = document.createElement("strong"); v.textContent = r[2]; l.appendChild(v) }
      t.appendChild(l);
    });
    t.style.display = "block";
    var x = e.clientX + 14, y = e.clientY + 14;
    if (x + t.offsetWidth > innerWidth - 8) x = e.clientX - t.offsetWidth - 14;
    if (y + t.offsetHeight > innerHeight - 8) y = e.clientY - t.offsetHeight - 14;
    t.style.left = Math.max(4, x) + "px"; t.style.top = Math.max(4, y) + "px";
  }
  S.chLive = function (o, svg, s, d) {
    if (S.chDark()) darken(svg);
    svg.querySelectorAll("title").forEach(function (t) { t.parentNode.setAttribute("data-tip", t.textContent); t.remove() });
    var P = svg.__plot, cross = null, full = function (v) { return v === null || v === undefined ? "–" : (+v).toLocaleString(undefined, { maximumFractionDigits: 4 }) };
    svg.addEventListener("pointermove", function (e) {
      if (e.buttons) return hide();
      var r = svg.getBoundingClientRect(), W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height, x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      if (P && !P.scat && x >= P.px && x <= P.px + P.pw && y >= P.py && y <= P.py + P.ph) {
        var i = Math.min(P.n - 1, Math.max(0, Math.floor((P.horiz ? (y - P.py) / P.ph : (x - P.px) / P.pw) * P.n))), dk = S.chDark();
        if (!cross) { cross = sv("rect", { fill: dk ? "#ffffff" : "#1f2328", "fill-opacity": .06, "pointer-events": "none" }); svg.insertBefore(cross, svg.querySelector("line")) }
        var b = (P.horiz ? P.ph : P.pw) / P.n, a = P.horiz ? { x: P.px, y: P.py + b * i, width: P.pw, height: b } : { x: P.px + b * i - (b < 2 ? 1 : 0), y: P.py, width: Math.max(2, b), height: P.ph };
        for (var k in a) cross.setAttribute(k, a[k]); cross.style.display = "";
        return showTip(e, d.cats[i], d.series.slice(0, 12).map(function (se, q) { var c = P.col(q); return [dk && DARK[c.toUpperCase()] || c, se.name, full(se.vals[i])] }));
      }
      if (cross) cross.style.display = "none";
      var el = e.target.closest && e.target.closest("[data-tip]");
      if (!el) return hide();
      var c2 = el.getAttribute("fill"); if (!c2 || c2 === "none") c2 = el.getAttribute("stroke");
      showTip(e, "", [[c2, el.getAttribute("data-tip")]]);
    });
    svg.addEventListener("pointerleave", function () { hide(); if (cross) cross.style.display = "none" });
    if (!o.shown) { o.shown = true; svg.classList.add("ch-enter"); setTimeout(function () { svg.classList.remove("ch-enter") }, 700) }
  };
  addEventListener("wheel", hide, { passive: true });
  new MutationObserver(function () { S.runHooks(S._renderHooks) }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  setTimeout(function () { S.runHooks(S._renderHooks) }, 0);
})(window.__AmiyoCtx);
