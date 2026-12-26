/* Excel files keep their dropdowns, input rules, live colour rules and frozen panes:
   written on export, read back on import. */
(function () {
  var S = window.__AmiyoCtx; if (!S) return; var E = S.Engine;
  var esc = function (s) { return String(s === void 0 || s === null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") };
  var hex = function (c) { c = String(c || "").trim(); var m = /^#([0-9a-f]{3})$/i.exec(c); if (m) c = "#" + m[1].replace(/./g, "$&$&"); m = /^#([0-9a-f]{6})/i.exec(c); return m ? "FF" + m[1].toUpperCase() : "" };
  var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"' };
  var DVO = { between: "between", notbetween: "notBetween", eq: "equal", ne: "notEqual", gt: "greaterThan", gte: "greaterThanOrEqual", lt: "lessThan", lte: "lessThanOrEqual" };
  var CFO = { between: "between", notbetween: "notBetween", eq: "equal", ne: "notEqual", gt: "greaterThan", ge: "greaterThanOrEqual", lt: "lessThan", le: "lessThanOrEqual" };
  var DTO = { today: "today", yesterday: "yesterday", tomorrow: "tomorrow", last7: "last7Days", thismonth: "thisMonth" };
  var inv = function (o) { var r = {}; Object.keys(o).forEach(function (k) { r[o[k]] = k }); return r };
  var serial = function (d) { var t = Date.parse(d); return isNaN(t) ? null : Math.round(t / 864e5) + 25569 };
  var iso = function (n) { return new Date(Math.round((n - 25569) * 864e5)).toISOString().slice(0, 10) };

  /* ----- export ----- */
  function boxes(ids) { /* join single cells into column blocks */
    var by = {}; ids.forEach(function (id) { var p = E.parseRef(id); (by[p.c] = by[p.c] || []).push(p.r) });
    var out = []; Object.keys(by).map(Number).sort(function (a, b) { return a - b }).forEach(function (c) {
      var r = by[c].sort(function (a, b) { return a - b }), s = r[0], e = r[0];
      for (var i = 1; i <= r.length; i++) { if (r[i] === e + 1) { e = r[i]; continue } out.push(s === e ? E.cellId(c, s) : E.cellId(c, s) + ":" + E.cellId(c, e)); s = e = r[i] }
    }); return out;
  }
  function dvXml(s) {
    var g = {};
    Object.keys(s.cells).forEach(function (id) {
      var c = s.cells[id], r = c && c.dv; if (!r || !r.type) { if (!(c && c.widget && c.widget.type === "checkbox")) return; r = { type: "list", list: ["TRUE", "FALSE"] } }
      (g[JSON.stringify(r)] = g[JSON.stringify(r)] || []).push(id);
    });
    var xs = [];
    Object.keys(g).forEach(function (k) {
      var r = JSON.parse(k), ids = g[k], first = ids.map(E.parseRef).sort(function (a, b) { return a.c - b.c || a.r - b.r })[0], t = r.type, f1 = "", f2 = "";
      if (t === "list") {
        if (r.src) { f1 = String(r.src).replace(/^=/, ""); if (r.at) { var a = E.parseRef(r.at), lo = { c: Math.min.apply(0, ids.map(function (i) { return E.parseRef(i).c })), r: Math.min.apply(0, ids.map(function (i) { return E.parseRef(i).r })) }; f1 = E.shiftFormula("=" + f1, lo.c - a.c, lo.r - a.r).slice(1) }  f1 = listSource(f1, s, first); if (!f1) return }
        else { f1 = q((r.list || []).join(",")); if (f1.length > 257 || (r.list || []).some(function (x) { return String(x).indexOf(",") >= 0 })) return }
      } else if (t === "date") { f1 = serial(r.a); f2 = serial(r.b); if (f1 === null) return; if (f2 === null) f2 = "" }
      else if (/^(whole|decimal|length)$/.test(t)) { f1 = r.a; f2 = r.b; if (f1 === "" || f1 === void 0) return } else return;
      var two = /between/.test(r.op || "") && t !== "list";
      if (two && (f2 === "" || f2 === void 0)) return;
      xs.push('<dataValidation type="' + (t === "length" ? "textLength" : t) + '"' + (r.mode === "warn" ? ' errorStyle="warning"' : "") + (t !== "list" ? ' operator="' + (DVO[r.op] || "between") + '"' : "") + ' allowBlank="1" showInputMessage="1" showErrorMessage="1"' + (r.msg ? ' error="' + esc(String(r.msg).slice(0, 225)) + '"' : "") + ' sqref="' + boxes(ids).join(" ") + '"><formula1>' + esc(f1) + "</formula1>" + (two ? "<formula2>" + esc(f2) + "</formula2>" : "") + "</dataValidation>");
    });
    return xs.length ? '<dataValidations count="' + xs.length + '">' + xs.join("") + "</dataValidations>" : "";
  }
  /* Excel takes a range (or OFFSET, INDIRECT, INDEX), not FILTER, as a dropdown source */
  function listSource(f, s, at) {
    var m = /^FILTER\((.+?)\$([A-Z]+)\$(\d+):\$([A-Z]+)\$(\d+),(.+?)\$([A-Z]+)\$(\d+):\$([A-Z]+)\$(\d+)=(\$[A-Z]+\d+),""\)$/.exec(f.replace(/^FILTER\(\$/, "FILTER(\u0001$").replace(/,\$(?=[A-Z]+\$\d+:)/, ",\u0001$"));
    if (!m) return /^[^()]+$/.test(f) || /^(OFFSET|INDIRECT|INDEX)\(/i.test(f) ? f : "";
    var sh = m[1].replace("\u0001", ""), nm = sh.replace(/!$/, "").replace(/^'|'$/g, "").replace(/''/g, "'"), cells = (nm ? S.workbook.sheets[nm] : s || {}).cells || {}, seen = {}, last = null;
    for (var r = +m[8]; r <= +m[10]; r++) { var v = cells[m[7] + r] && cells[m[7] + r].raw; if (v === "" || v === void 0 || v === null) { last = null; continue } v = String(v).toLowerCase(); if (v !== last && seen[v]) return ""; seen[v] = 1; last = v }
    var g = sh + "$" + m[7] + "$" + m[8] + ":$" + m[9] + "$" + m[10];
    return "OFFSET(" + sh + "$" + m[2] + "$" + m[3] + ",MATCH(" + m[11] + "," + g + ",0)-1,0,COUNTIF(" + g + "," + m[11] + "),1)";
  }
  function dxf(f, X) {
    var o = "", fnt = (f.bold ? "<b/>" : "") + (f.italic ? "<i/>" : "") + (f.strike ? "<strike/>" : "") + (f.underline ? "<u/>" : "") + (hex(f.color) ? '<color rgb="' + hex(f.color) + '"/>' : "");
    if (fnt) o += "<font>" + fnt + "</font>"; if (hex(f.bg)) o += '<fill><patternFill patternType="solid"><fgColor rgb="' + hex(f.bg) + '"/><bgColor rgb="' + hex(f.bg) + '"/></patternFill></fill>';
    o = "<dxf>" + o + "</dxf>"; var i = X.indexOf(o); if (i < 0) { X.push(o); i = X.length - 1 } return i;
  }
  function can(r) {
    if (r.on === false) return false;
    switch (r.type) {
      case "cell": return !!CFO[r.op]; case "text": return !!r.v1; case "blank": case "expr": return true; case "rank": return true;
      case "dup": return r.op !== "duprow"; case "avg": return true; case "date": return !!DTO[r.op];
      case "scale": return !!(r.scale && hex(r.scale.min) && hex(r.scale.max)) && Object.keys(r.scale).every(function (k) { return /^(min|mid|max)$/.test(k) });
      case "bar": return !!(r.bar && hex(r.bar.color));
    } return false;
  }
  function cfXml(s, X) {
    var n = 0;
    return (s.cf || []).filter(can).map(function (r) {
      var rg = String(r.range).replace(/\$/g, "").replace(/([A-Z]+):([A-Z]+)(?=,|$)/g, function (m, a, b) { return a + "1:" + b + "1048576" }).split(/\s*,\s*/).join(" "), A = rg.split(/[ :]/)[0];
      var f = function (v) { v = String(v === void 0 || v === null ? "" : v).trim(); return "<formula>" + esc(v.charAt(0) === "=" ? v.slice(1) : v !== "" && !isNaN(+v) ? v : q(v.replace(/^"(.*)"$/, "$1"))) + "</formula>" };
      var h = 'priority="' + ++n + '"' + (r.stop ? ' stopIfTrue="1"' : ""), d = /^(scale|bar)$/.test(r.type) ? "" : ' dxfId="' + dxf(r.fmt || {}, X) + '"', x = "", T = q(r.v1), raw = function (z) { return "<formula>" + esc(z) + "</formula>" };
      switch (r.type) {
        case "cell": x = '<cfRule type="cellIs"' + d + " " + h + ' operator="' + CFO[r.op] + '">' + f(r.v1) + (/between/.test(r.op) ? f(r.v2) : ""); break;
        case "text": x = { contains: ["containsText", "containsText", "NOT(ISERROR(SEARCH(" + T + "," + A + ")))"], notcontains: ["notContainsText", "notContains", "ISERROR(SEARCH(" + T + "," + A + "))"], begins: ["beginsWith", "beginsWith", "LEFT(" + A + "," + String(r.v1).length + ")=" + T], ends: ["endsWith", "endsWith", "RIGHT(" + A + "," + String(r.v1).length + ")=" + T] }[r.op]; if (!x) return ""; x = '<cfRule type="' + x[0] + '"' + d + " " + h + ' operator="' + x[1] + '" text="' + esc(r.v1) + '">' + raw(x[2]); break;
        case "blank": x = { blank: ["containsBlanks", "LEN(TRIM(" + A + "))=0"], notblank: ["notContainsBlanks", "LEN(TRIM(" + A + "))>0"], error: ["containsErrors", "ISERROR(" + A + ")"], noterror: ["notContainsErrors", "NOT(ISERROR(" + A + "))"] }[r.op]; if (!x) return ""; x = '<cfRule type="' + x[0] + '"' + d + " " + h + ">" + raw(x[1]); break;
        case "dup": x = '<cfRule type="' + (r.op === "dup" ? "duplicateValues" : "uniqueValues") + '"' + d + " " + h + ">"; break;
        case "rank": x = '<cfRule type="top10"' + d + " " + h + (r.pct ? ' percent="1"' : "") + (r.op === "bottom" ? ' bottom="1"' : "") + ' rank="' + Math.max(1, Math.floor(+r.n || 1)) + '">'; break;
        case "avg": x = '<cfRule type="aboveAverage"' + d + " " + h + (/^below/.test(r.op) ? ' aboveAverage="0"' : "") + (/eq$/.test(r.op) ? ' equalAverage="1"' : "") + (/1sd$/.test(r.op) ? ' stdDev="1"' : "") + ">"; break;
        case "date": x = '<cfRule type="timePeriod"' + d + " " + h + ' timePeriod="' + DTO[r.op] + '">' + raw({ today: "FLOOR(" + A + ",1)=TODAY()", yesterday: "FLOOR(" + A + ",1)=TODAY()-1", tomorrow: "FLOOR(" + A + ",1)=TODAY()+1", last7: "AND(TODAY()-FLOOR(" + A + ",1)<=6,FLOOR(" + A + ",1)<=TODAY())", thismonth: "AND(MONTH(" + A + ")=MONTH(TODAY()),YEAR(" + A + ")=YEAR(TODAY()))" }[r.op]); break;
        case "expr": x = '<cfRule type="expression"' + d + " " + h + ">" + raw(String(r.v1 || "").replace(/^\s*=/, "")); break;
        case "scale": var c = function (k) { return '<color rgb="' + hex(r.scale[k]) + '"/>' }, mid = hex(r.scale.mid); x = '<cfRule type="colorScale" ' + h + '><colorScale><cfvo type="min"/>' + (mid ? '<cfvo type="percentile" val="50"/>' : "") + '<cfvo type="max"/>' + c("min") + (mid ? c("mid") : "") + c("max") + "</colorScale>"; break;
        case "bar": x = '<cfRule type="dataBar" ' + h + '><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="' + hex(r.bar.color) + '"/></dataBar>'; break;
      }
      return '<conditionalFormatting sqref="' + rg + '">' + x + "</cfRule></conditionalFormatting>";
    }).join("");
  }
  function filterXml(s, ref) {
    var f = s.flt; if (!f) return '<autoFilter ref="' + ref + '"/>';
    return '<autoFilter ref="' + ref + '">' + Object.keys(f.v || {}).map(Number).sort(function (a, b) { return a - b }).map(function (c) { var v = f.v[c]; return '<filterColumn colId="' + c + '"><filters' + (v.indexOf("") >= 0 ? ' blank="1"' : "") + ">" + v.filter(Boolean).map(function (x) { return '<filter val="' + esc(x) + '"/>' }).join("") + "</filters></filterColumn>" }).join("") + "</autoFilter>";
  }

  /* ----- import ----- */
  function read(sx, st, sh) {
    var all = function (n, p) { return Array.prototype.slice.call((p || sx).getElementsByTagNameNS("*", n)) }, txt = function (p, n) { var e = all(n, p)[0]; return e ? e.textContent : "" }, on = function (e, a) { return /^(1|true)$/.test(e.getAttribute(a) || "") };
    var iv = inv(DVO), ic = inv(CFO), idt = inv(DTO), left = 0;
    all("dataValidation").forEach(function (v) {
      var t = v.getAttribute("type"), f1 = txt(v, "formula1"), f2 = txt(v, "formula2"), sq = (v.getAttribute("sqref") || "").replace(/\$/g, "").split(/\s+/).filter(Boolean), r = { type: t === "textLength" ? "length" : t, op: iv[v.getAttribute("operator")] || "between", a: f1, b: f2, msg: v.getAttribute("error") || "", mode: /^(warning|information)$/.test(v.getAttribute("errorStyle") || "") || v.getAttribute("showErrorMessage") !== "1" && !on(v, "showErrorMessage") ? "warn" : "stop" };
      if (!sq.length || !/^(list|whole|decimal|date|length)$/.test(r.type)) { if (t && t !== "none") left++; return }
      if (r.type === "list") { r.a = r.b = ""; r.list = []; var m = /^"([\s\S]*)"$/.exec(f1); if (m) r.list = m[1].replace(/""/g, '"').split(",").map(function (x) { return x.trim() }); else { r.src = "=" + f1; if (!/^=\s*\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?$/i.test(r.src) || !/\$[A-Z]+\$/i.test(r.src)) { var tl = sq.map(function (x) { return E.parseRef(x.split(":")[0]) }); r.at = E.cellId(Math.min.apply(0, tl.map(function (p) { return p.c })), Math.min.apply(0, tl.map(function (p) { return p.r }))) } } }
      else { if (isNaN(+f1) || f2 && isNaN(+f2)) { left++; return } if (r.type === "date") { r.a = iso(+f1); r.b = f2 ? iso(+f2) : "" } }
      var n = 0; sq.forEach(function (x) {
        var a = E.parseRef(x.split(":")[0]), b = E.parseRef(x.split(":")[1] || x.split(":")[0]); if (!a || !b) return; b.r = Math.min(b.r, Math.max(a.r, sh.numRows - 1)); b.c = Math.min(b.c, sh.numCols - 1);
        for (var i = a.r; i <= b.r; i++) for (var j = a.c; j <= b.c && n < 1e5; j++) { n++; var id = E.cellId(j, i), c = sh.cells[id] || (sh.cells[id] = { raw: "", fmt: {}, numfmt: "general" }); c.dv = Object.assign({}, r); if (r.type === "list" && r.list.join().toUpperCase() === "TRUE,FALSE" && /^(TRUE|FALSE)$/i.test(c.raw)) { c.widget = { type: "checkbox" }; delete c.dv } }
      });
    });
    var col = function (e) { var c = e && e.getAttribute("rgb"); return c ? "#" + c.slice(-6).toLowerCase() : "" };
    var dx = st ? all("dxf", st).map(function (d) { var o = {}, f = all("font", d)[0], b = all("fill", d)[0], flag = function (n) { var e = f && all(n, f)[0]; return !!e && !/^(0|false|none)$/.test(e.getAttribute("val") || "") }; if (f) { ["b:bold", "i:italic", "strike:strike", "u:underline"].forEach(function (k) { k = k.split(":"); if (flag(k[0])) o[k[1]] = true }); var c = col(all("color", f)[0]); if (c) o.color = c } if (b) { var g = col(all("bgColor", b)[0]) || col(all("fgColor", b)[0]); if (g) o.bg = g } return o }) : [];
    var rules = [];
    all("conditionalFormatting").forEach(function (cf) {
      var range = (cf.getAttribute("sqref") || "").replace(/\s+/g, ",");
      all("cfRule", cf).forEach(function (x) {
        var t = x.getAttribute("type"), F = all("formula", x).map(function (e) { return e.textContent }), val = function (f) { return f === void 0 ? "" : /^"[\s\S]*"$/.test(f) ? f.slice(1, -1).replace(/""/g, '"') : isNaN(+f) ? "=" + f : f }, r = { range: range, on: true, fmt: Object.assign({}, dx[+x.getAttribute("dxfId")] || {}), stop: on(x, "stopIfTrue"), v1: "", v2: "" };
        var B = { containsBlanks: "blank", notContainsBlanks: "notblank", containsErrors: "error", notContainsErrors: "noterror" }, TX = { containsText: "contains", notContainsText: "notcontains", beginsWith: "begins", endsWith: "ends" };
        if (t === "cellIs") { r.type = "cell"; r.op = ic[x.getAttribute("operator")]; r.v1 = val(F[0]); r.v2 = val(F[1]) }
        else if (TX[t] && x.getAttribute("text")) { r.type = "text"; r.op = TX[t]; r.v1 = x.getAttribute("text") }
        else if (B[t]) { r.type = "blank"; r.op = B[t] }
        else if (t === "duplicateValues" || t === "uniqueValues") { r.type = "dup"; r.op = t === "duplicateValues" ? "dup" : "unique" }
        else if (t === "top10") { r.type = "rank"; r.op = on(x, "bottom") ? "bottom" : "top"; r.n = +x.getAttribute("rank") || 10; r.pct = on(x, "percent") }
        else if (t === "aboveAverage") { var ab = x.getAttribute("aboveAverage"), up = !/^(0|false)$/.test(ab || ""); r.type = "avg"; r.op = (up ? "above" : "below") + (x.getAttribute("stdDev") === "1" ? "1sd" : on(x, "equalAverage") ? "eq" : "") }
        else if (t === "timePeriod" && idt[x.getAttribute("timePeriod")]) { r.type = "date"; r.op = idt[x.getAttribute("timePeriod")] }
        else if (t === "expression" && F[0]) { r.type = "expr"; r.v1 = "=" + F[0] }
        else if (t === "colorScale") { var cs = all("color", x).map(col); if (cs.length < 2 || cs.some(function (c) { return !c })) { left++; return } r.type = "scale"; r.scale = cs.length > 2 ? { min: cs[0], mid: cs[1], max: cs[2] } : { min: cs[0], max: cs[1] } }
        else if (t === "dataBar") { r.type = "bar"; r.bar = { color: col(all("color", x)[0]) || "#38bdf8" } }
        else { left++; return }
        if (!r.op && !/^(expr|scale|bar)$/.test(r.type)) { left++; return }
        r.id = "x" + Math.random().toString(36).slice(2, 10); rules.push([+x.getAttribute("priority") || 999, r]);
      });
    });
    if (rules.length) sh.cf = rules.sort(function (a, b) { return a[0] - b[0] }).map(function (x) { return x[1] });
    var p = all("pane")[0]; if (p && /^frozen/.test(p.getAttribute("state") || "")) { var X = Math.floor(+p.getAttribute("xSplit") || 0), Y = Math.floor(+p.getAttribute("ySplit") || 0); if (X || Y) sh.freeze = { rows: Y, cols: X } }
    return left;
  }
  /* ----- formulas: names Excel stores differently, and functions Excel does not have ----- */
  var set = function (s) { var o = {}; s.split(" ").forEach(function (x) { o[x] = 1 }); return o };
  var WS = set("FILTER SORT");
  var NEW = set("CONCAT TEXTJOIN IFS SWITCH MAXIFS MINIFS XLOOKUP XMATCH SEQUENCE UNIQUE SORTBY RANDARRAY LET LAMBDA MAP REDUCE SCAN BYROW BYCOL MAKEARRAY ISOMITTED TEXTBEFORE TEXTAFTER TEXTSPLIT VSTACK HSTACK TOROW TOCOL WRAPROWS WRAPCOLS TAKE DROP CHOOSEROWS CHOOSECOLS EXPAND ARRAYTOTEXT VALUETOTEXT GROUPBY PIVOTBY PERCENTOF TRIMRANGE REGEXTEST REGEXEXTRACT REGEXREPLACE IMAGE TRANSLATE DETECTLANGUAGE STOCKHISTORY ACOT ACOTH ARABIC BASE BINOM.DIST.RANGE BITAND BITLSHIFT BITOR BITRSHIFT BITXOR CEILING.MATH COMBINA COT COTH CSC CSCH DAYS DECIMAL ENCODEURL FILTERXML FLOOR.MATH FORMULATEXT GAMMA GAUSS IFNA IMCOSH IMCOT IMCSC IMCSCH IMSEC IMSECH IMSINH IMTAN ISFORMULA ISOWEEKNUM MUNIT NUMBERVALUE PDURATION PERMUTATIONA PHI RRI SEC SECH SHEET SHEETS SKEW.P UNICHAR UNICODE WEBSERVICE XOR AGGREGATE BETA.DIST BETA.INV BINOM.DIST BINOM.INV CEILING.PRECISE CHISQ.DIST CHISQ.DIST.RT CHISQ.INV CHISQ.INV.RT CHISQ.TEST CONFIDENCE.NORM CONFIDENCE.T COVARIANCE.P COVARIANCE.S ERF.PRECISE ERFC.PRECISE EXPON.DIST F.DIST F.DIST.RT F.INV F.INV.RT F.TEST FLOOR.PRECISE GAMMA.DIST GAMMA.INV GAMMALN.PRECISE HYPGEOM.DIST LOGNORM.DIST LOGNORM.INV MODE.MULT MODE.SNGL NEGBINOM.DIST NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV PERCENTILE.EXC PERCENTILE.INC PERCENTRANK.EXC PERCENTRANK.INC POISSON.DIST QUARTILE.EXC QUARTILE.INC RANK.AVG RANK.EQ STDEV.P STDEV.S T.DIST T.DIST.2T T.DIST.RT T.INV T.INV.2T T.TEST VAR.P VAR.S WEIBULL.DIST Z.TEST FORECAST.LINEAR FORECAST.ETS FORECAST.ETS.SEASONALITY FORECAST.ETS.CONFINT FORECAST.ETS.STAT");
  var OWN = set("TRACE HYPOT CBRT CLAMP LERP REGEXMATCH COUNTUNIQUE SPLIT JOIN COALESCE REVERSETEXT LEVENSHTEIN SIMILARITY JSON_GET IMPORTRANGE GOOGLEFINANCE SPARKLINE LU QR GRAMSCHMIDT CHOLESKY EIGENVALUES EIGENVECTORS SVD MCOND MRANK PINV TRIU TRIL ISSYMMETRIC KRON CORRELMATRIX FFT IFFT POLYFIT POLYROOTS POLYVAL SOLVE QUERY FLATTEN SORTN ISEMAIL ISURL EPOCHTODATE TO_DATE ISDATE FUZZYMATCH RUNNINGTOTAL MOVINGAVERAGE AVERAGE.WEIGHTED ARRAYFORMULA IMPORTTEXT IMPORTCSV COPILOT TODATE");
  function split(f) { /* text in quotes and sheet names in quotes stay as they are */ return f.split(/("(?:[^"]|"")*"|'(?:[^']|'')*'!)/) }
  function locals(f) {
    var out = {}, s = f.replace(/"(?:[^"]|"")*"/g, function (m) { return "_".repeat(m.length) }), re = /\b(LET|LAMBDA)\s*\(/gi, m;
    while ((m = re.exec(s))) {
      var d = 0, a = [""], i = re.lastIndex; for (; i < s.length; i++) { var ch = s[i]; if (/[({]/.test(ch)) d++; else if (/[)}]/.test(ch)) { if (!d) break; d-- } if (ch === "," && !d) a.push(""); else a[a.length - 1] += ch }
      a.slice(0, -1).forEach(function (x, k) { x = x.trim(); if ((m[1].toUpperCase() === "LAMBDA" || k % 2 === 0) && /^[A-Za-z_][\w.]*$/.test(x)) out[x.toLowerCase()] = 1 });
    } return out;
  }
  function toExcel(f, val, force) {
    var up = f.replace(/"(?:[^"]|"")*"/g, "").toUpperCase(), used = up.match(/[A-Z_][A-Z0-9_.]*(?=\s*\()/g) || [], own = used.some(function (n) { return OWN[n] || !(E.FUNCTIONS || {})[n] && !NEW[n] && !WS[n] && n === "ARRAYFORMULA" });
    if (own || force) { var v = typeof val === "number" && isFinite(val) ? String(val) : typeof val === "boolean" ? (val ? "TRUE" : "FALSE") : val && typeof val === "object" ? "NA()" : q(val === void 0 || val === null ? "" : val); return { f: "IFERROR(__xludf.DUMMYFUNCTION(" + q(f) + ")," + v + ")", own: true } }
    var L = locals(f), any = Object.keys(L).length;
    return { f: split(f).map(function (p, i) {
      if (i % 2) return p;
      if (any) p = p.replace(/(^|[^\w.$!])([A-Za-z_][\w.]*)/g, function (m, a, n) { return L[n.toLowerCase()] ? a + "_xlpm." + n : m });
      p = p.replace(/((?:'[^']*'!|\b[A-Za-z_]\w*!)?\$?[A-Z]{1,3}\$?\d+)#/g, "_xlfn.ANCHORARRAY($1)");
      return p.replace(/(^|[^\w.])([A-Za-z_][\w.]*)(?=\s*\()/g, function (m, a, n) { var u = n.toUpperCase(); return WS[u] ? a + "_xlfn._xlws." + u : NEW[u] ? a + "_xlfn." + u : m });
    }).join("") };
  }
  function fromExcel(f) {
    var m = /^IFERROR\(__xludf\.DUMMYFUNCTION\("((?:[^"]|"")*)"\),[\s\S]*\)$/.exec(f);
    if (m) { var o = m[1].replace(/""/g, '"').replace(/^=/, ""); return /^"?COMPUTED_VALUE"?$/.test(o) ? null : o }
    return split(f).map(function (p, i) { return i % 2 ? p : p.replace(/_xlfn\.|_xlws\.|_xlpm\./g, "") }).join("").replace(/\b(?:ANCHORARRAY)\(([^()]+)\)/g, "$1#");
  }
  window.XlRules = { toExcel: toExcel, fromExcel: fromExcel, dv: dvXml, cf: cfXml, can: can, filter: filterXml, read: read };
})();
