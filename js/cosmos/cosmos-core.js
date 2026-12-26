/* COSMOS core: one parser and one memory for questions about the table on the sheet.
   It answers only when every meaningful word was understood; anything else goes on to the older rules. */
(function () {
  "use strict";
  var S = window.__AmiyoCtx, A = window.AmiyoApp, CX = window.CX, CB = window.CB;
  if (!S || !A || !CX || !CB || !CB.F || !window.__cxFirst) return;
  var E = S.Engine, F = CB.F;

  var set = {};
  try { set = JSON.parse(localStorage.getItem("cosmos_settings") || "{}") || {} } catch (e) { set = {} }
  var cfg = { execMode: set.execMode || "confirm", responseStyle: set.responseStyle || "balanced", showFormulas: set.showFormulas !== false, showPlans: set.showPlans !== false, autoSelectRef: set.autoSelectRef !== false };

  var last = null, turn = 0;            /* the last question this file answered, and when */
  var fmt = function (n) { return typeof n !== "number" || !isFinite(n) ? String(n) : (Math.round(n * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) };

  /* ---------- words ---------- */
  var NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, first: 1, second: 2, third: 3, fourth: 4, fifth: 5 };
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  var SYN = [
    [/mark|score|grade point/, ["mark", "score", "scored", "scoring", "point"]],
    [/salary|pay|wage|income/, ["salary", "pay", "wage", "income", "earn", "earning", "earns", "paid"]],
    [/price|cost|rate/, ["price", "cost", "rate"]],
    [/qty|quantity/, ["qty", "quantity", "unit"]],
    [/fee/, ["fee"]],
    [/city|town|location/, ["city", "town", "location"]],
    [/gender|sex/, ["gender", "sex"]],
    [/department|dept/, ["department", "dept"]],
    [/class|grade|section/, ["class", "grade", "std"]],
    [/item|product/, ["item", "product"]],
    [/amount|sales|revenue|turnover/, ["amount", "sales", "sale", "revenue", "turnover"]],
    [/admission|join|date/, ["admission", "admitted", "joined", "join", "joining", "date"]]
  ];
  var NOISE = {}; ("a an the of in on at for to from is are was were am be been being do does did have has had having with whose what whats which who whom where there here and or but also then than as it its this that these those them they their my our your me us we i you all any some anyone anybody someone somebody everyone everybody tell show give list find get display see know want need please pls can could would will shall should " +
    "student people person employee staff member child kid worker guy folk pupil row record entry data table sheet name got get gets getting live living lives stay staying come coming belong study studying studie work working out overall altogether combined column value number amount figure only just now how about much so same different unique distinct distint exact currently obtained secured made make bring many kya hai hain ka ke ki ko me mein se kaun sa si aur wala wale wali detail info about his her him he she tak").split(" ").forEach(function (w) { NOISE[w] = 1 });
  function one(w) { if (/^(sales|class|pass|status|address|less|boss|bus)$/.test(w)) return w; if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + "y"; if (/(ss|us|is)$/.test(w)) return w; if (/(x|ch|sh|ss)es$/.test(w)) return w.slice(0, -2); return /s$/.test(w) && w.length > 3 ? w.slice(0, -1) : w }
  function norm(q) {
    return " " + String(q).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”"]/g, " ").replace(/'s\b/g, "").replace(/s'(?=\s)/g, "s").replace(/[₹$€£]/g, "")
      .replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/(\d+(?:\.\d+)?)\s*k\b/g, function (_, n) { return n * 1000 }).replace(/(\d+(?:\.\d+)?)\s*(?:lakhs?|lacs?)\b/g, function (_, n) { return n * 100000 })
      .replace(/[?!]+/g, " ").replace(/\.(?=\s|$)/g, " ") + " ";
  }
  /* turn wording into marks (#gt, #avg …) that the reader below can work with */
  var SHAPE = [
    [/\bof the (?:whole )?class\b/g, " "], [/\bin (?:the |this )?(?:whole )?(?:class|sheet|table|data|list)\b(?!\s*\w*\d)/g, " "],
    [/\b(\w+)[- ]wise\b/g, " #_by $1 "],
    [/>=/g, " #_ge "], [/<=/g, " #_le "], [/<>|!=/g, " #_ne "], [/>/g, " #_gt "], [/</g, " #_lt "], [/=/g, " #_eq "], [/%/g, " percent "],
    [/\bbetween\s+(-?\d[\d.]*)\s+(?:and|to|&)\s+(-?\d[\d.]*)/g, " #_bt $1 $2 "], [/\bfrom\s+(-?\d[\d.]*)\s+to\s+(-?\d[\d.]*)/g, " #_bt $1 $2 "],
    [/(-?\d[\d.]*)\s*(?:or|and)\s+(?:more|above|over|higher|up)\b|(-?\d[\d.]*)\s*\+(?=\s)/g, function (_, a, b) { return " #_ge " + (a || b) + " " }],
    [/(-?\d[\d.]*)\s*(?:or|and)\s+(?:less|below|under|lower|fewer)\b/g, " #_le $1 "],
    [/(-?\d[\d.]*)\s+se\s+(?:zyada|jyada|upar|adhik)\b/g, " #_gt $1 "], [/(-?\d[\d.]*)\s+se\s+(?:kam|neeche|niche)\b/g, " #_lt $1 "],
    [/\b(?:no|not) more than\b|\bat most\b|\bup to\b|\bmaximum of\b/g, " #_le "], [/\b(?:no|not) less than\b|\bat least\b|\bminimum of\b/g, " #_ge "],
    [/\bnot equal to\b/g, " #_ne "], [/\b(?:more|greater|higher|bigger|larger) than\b|\babove\b|\bover\b|\bexceeding\b/g, " #_gt "], [/\b(?:less|lower|fewer|smaller) than\b|\bbelow\b|\bunder\b/g, " #_lt "],
    [/\bexactly\b|\bequals?(?: to)?\b/g, " #_eq "],
    [/\bhow many (?:different|unique|distinct)\b|\bnumber of (?:different|unique|distinct)\b/g, " #_uniq "], [/\bhow many\b|\b(?:total )?number of\b|\bcount(?: of)?\b|\bkitn[ei]\b|\bheadcount\b/g, " #_count "],
    [/\bgroup(?:ed)? by\b|\bsplit by\b|\bbroken down by\b|\baccording to\b|\b(?:for|in|of|from) (?:each|every)\b|\b(?:each|every|per)\b/g, " #_by "], [/\bby\b/g, " #_by "],
    [/\b(?:sorted|ordered|arranged) #_by\b|\bin order of\b|\bsorted\b/g, " #_sort "], [/\bdescending\b|\bhigh(?:est)? to low(?:est)?\b/g, " #_desc "], [/\bascending\b|\blow(?:est)? to high(?:est)?\b/g, " #_asc "],
    [/\bstandard deviation\b|\bstd dev\b|\bstdev\b/g, " #_std "], [/\bvariance\b/g, " #_var "], [/\bmedian\b/g, " #_med "], [/\baverages?\b|\bavg\b|\bmean\b|\bausat\b/g, " #_avg "], [/\btotals?\b|\bsum\b|\bkul\b/g, " #_sum "],
    [/\b(\d+)(?:st|nd|rd|th)\s+(highest|lowest|largest|smallest|top)\b/g, " $2 #_nth $1 "], [/\b(second|third|fourth|fifth)\s+(?:most\s+)?(highest|lowest|largest|smallest|top|best|expensive|cheapest|costliest)\b/g, function (_, n, w) { return " " + w + " #_nth " + NUMW[n] + " " }],
    [/\bmost expensive\b|\bcostliest\b|\bexpensive\b/g, " #_max price "], [/\bcheapest\b|\bleast expensive\b/g, " #_min price "],
    [/\b(top|bottom|highest|lowest|best|worst)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/g, function (_, d, n) { return (/top|highest|best/.test(d) ? " #_top " : " #_bot ") + (NUMW[n] || n) + " " }],
    [/\btoppers?\b|\brank 1\b/g, " #_topper "], [/\bhighest\b|\bmaximum\b|\bmax\b|\blargest\b|\bbiggest\b|\bbest\b|\btop\b|\bmost\b|\bsabse (?:zyada|jyada)\b/g, " #_max "], [/\blowest\b|\bminimum\b|\bmin\b|\bsmallest\b|\bworst\b|\bleast\b|\bsabse kam\b/g, " #_min "],
    [/\bpercent(?:age)?(?: of)?\b|\bshare of\b|\bproportion of\b|\bfraction of\b|\b(?:portion|share|proportion|fraction)\b/g, " #_pct "],
    [/\bexcept(?: for)?\b|\bexcluding\b|\bbesides\b|\bwithout\b|\bother than\b|\bapart from\b|\bnot\b/g, " #_not "]
  ];
  function tokens(q) {
    var s = norm(q); SHAPE.forEach(function (r) { s = s.replace(r[0], r[1]) });
    return s.replace(/,/g, " and ").replace(/#_/g, "#").replace(/[^a-z0-9#.\-\u0900-\u09ff ]+/g, " ").trim().split(/\s+/).filter(Boolean).map(function (t) { return { t: t, k: t[0] === "#" ? t : one(t.replace(/-/g, " ").trim()), used: false } });
  }

  /* ---------- the table ---------- */
  function model() { try { return F.model() } catch (e) { return null } }
  function column(M, w) { return M.cols.filter(function (c) { return c.name.toLowerCase().trim() === String(w).toLowerCase().trim() })[0] || M.cols.filter(function (c) { return c.key === String(w).toLowerCase().split(/\s+/).map(one).join(" ") })[0] }
  function colLike(M, re, type) { return M.cols.filter(function (c) { return re.test(c.key) && (!type || c.type === type) })[0] }
  function defaultMeasure(M) { var nums = M.cols.filter(function (c) { return c.type === "num" && !/^(id|no|sl|si|s no|roll|serial|phone|mobile|pin|year|rank)\b|\bid$/.test(c.key) }); return nums.length === 1 ? nums[0] : null }
  function scoreCol(M) { return colLike(M, /mark|score|percent/, "num") || colLike(M, /salary|sales|revenue|amount/, "num") || defaultMeasure(M) }
  /* sales = its own column, or Qty × Price when the table has both */
  function salesCol(M) {
    var c = colLike(M, /sales|revenue|turnover/, "num") || colLike(M, /^(total )?amount$/, "num"); if (c) return c;
    var q = colLike(M, /qty|quantity|unit/, "num"), p = colLike(M, /price|rate|cost/, "num");
    return q && p ? { c: "calc", name: q.name + " × " + p.name, key: "sales", type: "num", calc: [q, p] } : null;
  }
  function num(r, c) { if (c.calc) { var a = r.v[c.calc[0].c], b = r.v[c.calc[1].c]; return a && b && a.n !== null && b.n !== null ? a.n * b.n : null } return r.v[c.c] ? r.v[c.c].n : null }
  function txt(r, c) { if (c.calc) return fmt(num(r, c)); var x = r.v[c.c]; return !x || x.t === "" ? "—" : x.n !== null && c.type === "num" ? fmt(x.n) : x.t }
  function who(M, r) { return F.say(M, r) }

  /* ---------- reading a question ---------- */
  function read(q, M, loose) {
    var T = tokens(q), P = { filters: [], conds: [], by: [], cols: [], aggs: [], flags: {}, T: T }, i, j;
    if (!T.length || T.length > 34) return null;
    var free = function (a, n) { for (var z = a; z < a + n; z++) if (!T[z] || T[z].used) return false; return true };
    /* column names, longest first */
    var names = [];
    M.cols.forEach(function (c) { names.push({ c: c, w: c.key.split(" ") }); SYN.forEach(function (s) { if (s[0].test(c.key)) s[1].forEach(function (w) { names.push({ c: c, w: [w], syn: 1 }) }) }) });
    names.sort(function (a, b) { return b.w.length - a.w.length || (a.syn || 0) - (b.syn || 0) });
    var hits = [];
    names.forEach(function (n) { for (i = 0; i <= T.length - n.w.length; i++) { if (!free(i, n.w.length)) continue; var ok = n.w.every(function (w, z) { return T[i + z].k === w }); if (!ok) continue; if (n.c === M.label && /^(name|student|employee)$/.test(n.w[0]) && !loose) continue; if (n.syn && hits.some(function (h) { return h.c !== n.c && h.at === i })) continue; for (j = 0; j < n.w.length; j++) T[i + j].used = "col"; hits.push({ c: n.c, at: i, end: i + n.w.length - 1 }) } });
    var sc; for (i = 0; i < T.length; i++) if (!T[i].used && /^(sales|sale|revenue|turnover)$/.test(T[i].k) && (sc = salesCol(M))) { T[i].used = "col"; hits.push({ c: sc, at: i, end: i }) }
    /* values */
    var vals = [];
    M.cols.forEach(function (c) {
      if (c.type !== "text") return; var seen = {};
      M.rows.forEach(function (r) { var t = r.v[c.c].t, k = t.toLowerCase(); if (!t || seen[k]) return; seen[k] = 1; var w = k.replace(/[^a-z0-9.\-\u0900-\u09ff ]+/g, " ").trim().split(/\s+/); if (w[0] && !(w.length === 1 && w[0].length < 2)) { vals.push({ c: c, v: [t], w: w.map(function (x) { return one(x) }), say: t }) ; if (c === M.label && w.length > 1 && w[0].length > 2) vals.push({ c: c, v: [t], w: [one(w[0])], say: t, part: 1 }) } });
      if (/gender|sex/.test(c.key)) [["male", "m", "boy boys male males men man ladke ladka"], ["female", "f", "girl girls female females women woman lady ladies ladkiyan ladki ladkiya"]].forEach(function (g) { var real = Object.keys(seen).filter(function (k) { return k === g[0] || k === g[1] || k === g[2].split(" ")[0] })[0]; if (!real) return; var t = ""; M.rows.some(function (r) { if (r.v[c.c].t.toLowerCase() === real) { t = r.v[c.c].t; return true } }); g[2].split(" ").forEach(function (w) { vals.push({ c: c, v: [t], w: [one(w)], say: one(g[2].split(" ")[0]) + "s" }) }) });
    });
    /* "class 10" or "10th" means 10A, 10B … when no class is called just 10 */
    var G = M.cols.filter(function (c) { return /class|grade|section|std/.test(c.key) })[0];
    if (G) for (i = 0; i < T.length; i++) {
      var m = /^(\d{1,2})(st|nd|rd|th)?$/.exec(T[i].t); if (!m || T[i].used) continue;
      var near = [T[i - 1], T[i + 1]].some(function (x) { return x && /^(class|grade|std|standard)$/.test(x.k) }); if (!near && !m[2]) continue;
      var set2 = {}; M.rows.forEach(function (r) { var t = r.v[G.c].t; if (t === m[1] || new RegExp("^" + m[1] + "\\D").test(t)) set2[t] = 1 }); var L = Object.keys(set2);
      if (L.length) { T[i].used = "val"; P.filters.push({ c: G, v: L, say: L.length > 1 || L[0] !== m[1] ? m[1] + " (" + L.join(", ") + ")" : L[0], at: i }); [T[i - 1], T[i + 1]].forEach(function (x) { if (x && /^(class|grade|std|standard)$/.test(x.k)) x.used = "val" }) }
      else if (near) { P.none = { c: G, v: m[1] }; T[i].used = "val" }
    }
    vals.sort(function (a, b) { return b.w.length - a.w.length || (a.part || 0) - (b.part || 0) });
    vals.forEach(function (v) { for (i = 0; i <= T.length - v.w.length; i++) { if (!free(i, v.w.length)) continue; if (v.w.every(function (w, z) { return T[i + z].k === w })) { if (v.w.length === 1 && (NOISE[v.w[0]] || /^\d+$/.test(v.w[0])) && v.c === M.label) continue; for (j = 0; j < v.w.length; j++) T[i + j].used = "val"; if (v.part && P.filters.some(function (f) { return f.c === v.c && f.at === i })) continue; P.filters.push({ c: v.c, v: [v.v[0]], say: v.say, at: i }) } } });
    /* a column named right beside its own value only introduces that value: "city Delhi", "class 10A" */
    hits = hits.filter(function (h) { return !P.filters.some(function (f) { return f.c === h.c && f.at >= h.at - 1 && f.at <= h.end + 2 }) });
    hits.sort(function (a, b) { return a.at - b.at });
    /* not / except covers the values after it */
    for (i = 0; i < T.length; i++) if (T[i].t === "#not") { T[i].used = 1; var any = false; P.filters.forEach(function (f) { if (f.at > i && f.at <= i + 6) { f.neg = true; any = true } }); if (!any) return null }
    /* comparisons */
    var numHits = hits.filter(function (h) { return h.c.type === "num" });
    function condCol(at) { var b = numHits.filter(function (h) { return h.at < at && at - h.end <= 4 }).pop(), a = numHits.filter(function (h) { return h.at > at && h.at - at <= 3 })[0], c = b || a; if (c) { c.cond = 1; return c.c } return scoreCol(M) }
    for (i = 0; i < T.length; i++) {
      var op = /^#(gt|lt|ge|le|eq|ne|bt)$/.exec(T[i].t); if (!op) continue;
      var n1 = T[i + 1] && /^-?\d+(\.\d+)?$/.test(T[i + 1].t) ? +T[i + 1].t : null;
      if (n1 === null) { if (op[1] === "eq") { T[i].used = 1; continue } return null }
      if (n1 >= 1900 && n1 <= 2100 && !numHits.length) return null;
      var c = condCol(i); if (!c) return null; T[i].used = T[i + 1].used = 1; var cd = { c: c, op: op[1], a: n1 };
      if (op[1] === "bt") { if (!T[i + 2]) return null; cd.b = +T[i + 2].t; T[i + 2].used = 1; if (cd.b < cd.a) { var sw = cd.a; cd.a = cd.b; cd.b = sw } } P.conds.push(cd);
    }
    /* years and months of the date column */
    var D = M.cols.filter(function (c) { return c.type === "date" })[0];
    if (D) for (i = 0; i < T.length; i++) { if (T[i].used) continue; var y = /^(19|20)\d\d$/.test(T[i].t) ? +T[i].t : 0, mo = MONTHS.indexOf(T[i].t); if (mo < 0 && T[i].t.length === 3) mo = MONTHS.map(function (x) { return x.slice(0, 3) }).indexOf(T[i].t); if (!y && (mo < 0 || (T[i].t === "may" && !/^(in|of)$/.test((T[i - 1] || {}).t)))) continue; if (T[i - 1] && /^(after|before|since|until|till)$/.test(T[i - 1].t)) return null; T[i].used = 1; hits.forEach(function (h) { if (h.c === D) h.cond = 1 }); P.conds.push(y ? { c: D, op: "year", a: y } : { c: D, op: "month", a: mo }) }
    /* what to work out */
    for (i = 0; i < T.length; i++) {
      var t = T[i].t, nx = T[i + 1];
      if (/^#(sum|avg|max|min|med|std|var)$/.test(t)) { P.aggs.push({ k: t.slice(1), at: i }); T[i].used = 1 }
      else if (t === "#count" || t === "#uniq") { P.count = t.slice(1); T[i].used = 1; P.countAt = i }
      else if (t === "#pct") { P.pct = 1; T[i].used = 1 }
      else if (t === "#topper") { P.topper = 1; T[i].used = 1 }
      else if (t === "#top" || t === "#bot") { var tp = { n: +nx.t, dir: t === "#top" ? -1 : 1 }; if (P.top) P.top2 = tp; else P.top = tp; T[i].used = nx.used = 1 }
      else if (t === "#nth") { P.nth = +nx.t; T[i].used = nx.used = 1 }
      else if (t === "#desc" || t === "#asc") { P.dir = t === "#desc" ? -1 : 1; T[i].used = 1 }
      else if (t === "#sort") { P.sort = 1; P.sortAt = i; T[i].used = 1 }
      else if (t === "#by") { T[i].used = 1; P.byAt = P.byAt === undefined ? i : P.byAt; P.byN = 1 }
    }
    /* a bare number after "got / scored / is" */
    for (i = 0; i < T.length; i++) if (!T[i].used && /^-?\d+(\.\d+)?$/.test(T[i].t)) {
      var c2 = null, b2 = numHits.filter(function (h) { return Math.abs(h.at - i) <= 2 })[0]; if (b2) { b2.cond = 1; c2 = b2.c } else if (T.slice(0, i).some(function (x) { return /^(got|get|scored|score|has|have|with)$/.test(x.t) })) c2 = scoreCol(M);
      if (!c2) return null; T[i].used = 1; P.conds.push({ c: c2, op: "eq", a: +T[i].t });
    }
    /* grouping: every category column straight after "by" */
    if (P.byN) hits.forEach(function (h) { if (h.at > P.byAt && h.at <= P.byAt + 6 && !h.cond) { if (h.c.type === "num" || h.c.calc) { if (!P.top && !P.sort) h.meas = 1; else P.rankCol = h.c } else if (h.c !== M.label) { h.group = 1; if (P.by.indexOf(h.c) < 0) P.by.push(h.c) } else h.lab = 1 } });
    P.hits = hits; P.cols = hits.filter(function (h) { return !h.group && !h.cond && !h.lab }).map(function (h) { return h.c });
    P.condHits = hits.filter(function (h) { return h.cond }).map(function (h) { return h.c });
    P.left = T.filter(function (x) { return !x.used && !NOISE[x.k] && !NOISE[x.t] }).map(function (x) { return x.t });
    P.words = " " + T.map(function (x) { return x.t }).join(" ") + " "; P.or = /\bor\b/.test(P.words);
    return P;
  }

  /* ---------- rows ---------- */
  var OPS = { gt: ">", lt: "<", ge: ">=", le: "<=", eq: "=", ne: "<>" };
  function test(r, c) {
    if (c.op === "year" || c.op === "month") { var d = r.v[c.c.c].d; if (d === null) return false; d = new Date(d); return c.op === "year" ? d.getUTCFullYear() === c.a : d.getUTCMonth() === c.a }
    var n = num(r, c.c); if (n === null) return false;
    return c.op === "gt" ? n > c.a : c.op === "lt" ? n < c.a : c.op === "ge" ? n >= c.a : c.op === "le" ? n <= c.a : c.op === "eq" ? n === c.a : c.op === "ne" ? n !== c.a : n >= c.a && n <= c.b;
  }
  function pick(M, Q, skipCol) {
    var by = {}, no = []; Q.filters.forEach(function (f) { if (f.c === skipCol) return; if (f.neg) no.push(f); else (by[f.c.c] = by[f.c.c] || []).push(f) });
    var is = function (r, f) { var t = r.v[f.c.c].t.toLowerCase(); return f.v.some(function (v) { return v.toLowerCase() === t }) };
    return M.rows.filter(function (r) { return Object.keys(by).every(function (k) { return by[k].some(function (f) { return is(r, f) }) }) && !no.some(function (f) { return is(r, f) }) && Q.conds.every(function (c) { return test(r, c) }) });
  }
  function why(Q, skipCol) {
    var by = {}, out = []; Q.filters.forEach(function (f) { if (f.c === skipCol) return; var k = f.c.name + (f.neg ? " is not " : " is "); (by[k] = by[k] || []).push(f.say) });
    for (var k in by) out.push(k + by[k].filter(function (x, i, a) { return a.indexOf(x) === i }).join(" or "));
    Q.conds.forEach(function (c) { out.push(c.op === "bt" ? c.c.name + " between " + fmt(c.a) + " and " + fmt(c.b) : c.op === "year" ? c.c.name + " in " + c.a : c.op === "month" ? c.c.name + " in " + MONTHS[c.a][0].toUpperCase() + MONTHS[c.a].slice(1) : c.c.name + " " + OPS[c.op].replace("<>", "is not") + " " + fmt(c.a)) });
    return out.join(", ");
  }
  function agg(k, rows, c) {
    if (k === "count") return rows.length; var v = rows.map(function (r) { return num(r, c) }).filter(function (x) { return x !== null }); if (!v.length) return null;
    var s = v.reduce(function (a, b) { return a + b }, 0), m = s / v.length;
    if (k === "sum") return s; if (k === "avg") return m; if (k === "max") return v.reduce(function (a, b) { return a > b ? a : b }); if (k === "min") return v.reduce(function (a, b) { return a < b ? a : b });
    if (k === "med") { v.sort(function (a, b) { return a - b }); var h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2 }
    if (v.length < 2) return null; var q = v.reduce(function (a, b) { return a + (b - m) * (b - m) }, 0) / (v.length - 1); return k === "var" ? q : Math.sqrt(q);
  }
  var SAY = { sum: "Total", avg: "Average", max: "Highest", min: "Lowest", med: "Median", std: "Standard deviation of", "var": "Variance of", count: "Count" };
  var FN = { sum: "SUMIFS", avg: "AVERAGEIFS", max: "MAXIFS", min: "MINIFS", count: "COUNTIFS" };
  function rng(M, c) { return c.L + M.rows[0].r + ":" + c.L + M.rows[M.rows.length - 1].r }
  /* the sheet formula that gives the same number, when one plain formula can */
  function formula(M, Q, k, c) {
    if (c && c.calc || Q.conds.some(function (x) { return x.c.calc || /year|month/.test(x.op) })) return "";
    var seen = {}, dup = false, parts = []; Q.filters.forEach(function (f) { if (seen[f.c.c] || f.v.length > 1) dup = true; seen[f.c.c] = 1; parts.push(rng(M, f.c), '"' + (f.neg ? "<>" : "") + f.v[0] + '"') }); if (dup) return "";
    Q.conds.forEach(function (x) { if (x.op === "bt") parts.push(rng(M, x.c), '">=' + x.a + '"', rng(M, x.c), '"<=' + x.b + '"'); else parts.push(rng(M, x.c), x.op === "eq" ? String(x.a) : '"' + OPS[x.op] + x.a + '"') });
    if (!parts.length) { var pl = { sum: "SUM", avg: "AVERAGE", max: "MAX", min: "MIN", med: "MEDIAN", std: "STDEV.S", "var": "VAR.S" }[k]; return k === "count" ? "=COUNTA(" + rng(M, M.label) + ")" : "=" + pl + "(" + rng(M, c) + ")" }
    return FN[k] ? "=" + FN[k] + "(" + (k === "count" ? "" : rng(M, c) + ", ") + parts.join(", ") + ")" : "";
  }
  function table(items) { return items.slice(0, 25).map(function (x) { return "• " + x }).join("\n") + (items.length > 25 ? "\n… and " + (items.length - 25) + " more" : "") }
  function rowsOf(n) { return n + (n === 1 ? " row" : " rows") }

  function groups(M, rows, by) { var o = [], m = {}; rows.forEach(function (r) { var k = by.map(function (c) { return r.v[c.c].t || "(blank)" }).join(" · "); if (!m[k]) { m[k] = { k: k, rows: [] }; o.push(m[k]) } m[k].rows.push(r) }); return o }
  function showCols(M, Q) { var a = Q.cols.concat(Q.condHits || []).filter(function (c, i, l) { return c !== M.label && l.indexOf(c) === i }); return a }
  function line(M, r, cols) { var x = cols.map(function (c) { return c.name + " " + txt(r, c) }); return who(M, r) + (x.length ? " — " + x.join(", ") : "") }

  /* ---------- answers ---------- */
  function solve(M, Q) {
    var rows = pick(M, Q), w = why(Q), inW = w ? " (" + w + ")" : "", out = { text: "", rows: rows, more: "", fx: "" };
    if (Q.none) { var have = {}; M.rows.forEach(function (r) { have[r.v[Q.none.c.c].t] = 1 }); out.text = "There is no " + Q.none.c.name + " " + Q.none.v + " in this sheet. It has " + Object.keys(have).join(", ") + "."; out.rows = []; return out }
    var meas = Q.meas, k = Q.agg;
    if (Q.kind === "group") {
      var kk = k || "count"; if (kk !== "count" && !meas) return null;
      var g = groups(M, rows, Q.by).map(function (x) { return { k: x.k, rows: x.rows, n: agg(kk, x.rows, meas) } }).filter(function (x) { return x.n !== null }); if (!g.length) { out.text = "No rows match" + inW + "."; return out }
      var tot = g.reduce(function (a, x) { return a + x.n }, 0), pct = function (x) { return Q.pct && tot ? " (" + fmt(Math.round(x.n / tot * 1000) / 10) + "%)" : "" };
      var title = kk === "count" ? "Count" : SAY[kk] + " " + meas.name, byName = Q.by.map(function (c) { return c.name }).join(" and ");
      if (Q.top || Q.gdir) { g.sort(function (a, b) { return (Q.top ? Q.top.dir : Q.gdir) * (a.n - b.n) }) } else if (kk !== "count" || Q.dir) g.sort(function (a, b) { return Q.dir ? Q.dir * (a.n - b.n) : a.k.localeCompare(b.k, undefined, { numeric: true }) });
      if (Q.single) { var best = g[0].n, ties = g.filter(function (x) { return x.n === best }); out.text = ties.map(function (x) { return x.k }).join(" and ") + (ties.length > 1 ? " are tied for the " : " has the ") + (Q.gdir < 0 ? "highest " : "lowest ") + (kk === "count" ? "count" : (kk === "avg" ? "average " : kk === "sum" ? "total " : "") + meas.name) + inW + ": " + fmt(best) + "."; out.rows = [].concat.apply([], ties.map(function (x) { return x.rows })); out.more = g.length > 1 ? table(g.map(function (x) { return x.k + ": " + fmt(x.n) })) : ""; return out }
      if (Q.top) g = g.slice(0, Q.top.n);
      out.text = title + " by " + byName + inW + ":\n" + table(g.map(function (x) { return x.k + ": " + fmt(x.n) + pct(x) })) + (/^(count|sum)$/.test(kk) && !Q.top && g.length > 1 ? "\nAll together: " + fmt(tot) : ""); return out;
    }
    if (Q.kind === "topby") {
      out.text = (Q.top.dir < 0 ? "Top " : "Bottom ") + Q.top.n + " by " + meas.name + " in each " + Q.by[0].name + inW + ":\n" + table(groups(M, rows, Q.by).map(function (x) { return x.k + ": " + x.rows.filter(function (r) { return num(r, meas) !== null }).sort(function (a, b) { return Q.top.dir * (num(a, meas) - num(b, meas)) }).slice(0, Q.top.n).map(function (r) { return who(M, r) + " " + fmt(num(r, meas)) }).join(", ") })); return out;
    }
    if (Q.kind === "split") {
      var fs = Q.filters.filter(function (f) { return f.c === Q.split }), sum = 0;
      var L = fs.map(function (f) { var q2 = { filters: Q.filters.filter(function (x) { return x.c !== Q.split }).concat([f]), conds: Q.conds }, rr = pick(M, q2), n = agg(k, rr, meas); if (n !== null) sum += n; return f.say.charAt(0).toUpperCase() + f.say.slice(1) + ": " + (n === null ? "no numbers" : fmt(n)) });
      var o = why({ filters: Q.filters, conds: Q.conds }, Q.split); out.text = (k === "count" ? "Count" : SAY[k] + " " + meas.name) + (o ? " (" + o + ")" : "") + ":\n" + table(L) + (/^(count|sum)$/.test(k) ? "\nTogether: " + fmt(sum) : ""); return out;
    }
    if (Q.kind === "pairs") { var pr = Q.pairs.map(function (p) { return { p: p, r: pick(M, { filters: p, conds: [] }) } }); out.rows = pr[0].r.concat(pr[1].r); out.text = table(pr.map(function (x) { return x.p[0].say + " with " + x.p[1].c.name + " " + x.p[1].say + ": " + x.r.length + (Q.agg || !x.r.length ? "" : " — " + x.r.map(function (r) { return who(M, r) }).join(", ")) })); return out }
    if (Q.kind === "intop") { var al2 = M.rows.filter(function (r) { return num(r, meas) !== null }), mv = num(rows[0], meas), rk = 1 + al2.filter(function (r) { return Q.top.dir < 0 ? num(r, meas) > mv : num(r, meas) < mv }).length; out.text = (rk <= Q.top.n ? "Yes. " : "No. ") + who(M, rows[0]) + " is number " + rk + " of " + al2.length + (Q.top.dir < 0 ? "" : " from the bottom") + " by " + meas.name + " (" + fmt(mv) + ")."; return out }
    if (Q.kind === "uniq") { var u = {}; rows.forEach(function (r) { var t = r.v[Q.ucol.c].t; if (t) u[t] = 1 }); u = Object.keys(u); out.text = u.length + " different " + Q.ucol.name + (u.length === 1 ? " value" : " values") + inW + ": " + u.slice(0, 20).join(", ") + (u.length > 20 ? " …" : "") + "."; return out }
    if (!rows.length) { out.text = Q.kind === "count" ? "0 rows match" + inW + "." : (Q.kind === "any" ? "No, nobody matches" : "No rows match") + inW + "."; if (Q.kind === "count") out.fx = formula(M, Q, "count"); return out }
    if (Q.kind === "any") { out.text = "Yes, " + rowsOf(rows.length).replace("rows", "do").replace("row", "does") + inW + ": " + rows.slice(0, 12).map(function (r) { return who(M, r) }).join(", ") + (rows.length > 12 ? " …" : "") + "."; return out }
    if (Q.kind === "isbest") {
      var all = M.rows.filter(function (r) { return num(r, meas) !== null }), d = Q.gdir, top = all.slice().sort(function (a, b) { return d * (num(a, meas) - num(b, meas)) }), b0 = num(top[0], meas), me = rows[0], mine = num(me, meas), rank = 1 + all.filter(function (r) { return d < 0 ? num(r, meas) > mine : num(r, meas) < mine }).length, wn = top.filter(function (r) { return num(r, meas) === b0 });
      out.text = (mine === b0 ? "Yes, " + who(M, me) + " has the " + (d < 0 ? "highest " : "lowest ") + meas.name + " (" + fmt(mine) + ")" + (wn.length > 1 ? ", tied with " + wn.filter(function (r) { return r !== me }).map(function (r) { return who(M, r) }).join(", ") : "") : "No. " + who(M, me) + " has " + meas.name + " " + fmt(mine) + ", " + (d < 0 ? "" : "counting from the lowest, ") + "number " + rank + " of " + all.length + ". " + wn.map(function (r) { return who(M, r) }).join(" and ") + (wn.length > 1 ? " have" : " has") + " the " + (d < 0 ? "highest" : "lowest") + ", " + fmt(b0)) + "."; return out;
    }
    if (Q.kind === "count") {
      if (Q.pct) { var base = M.rows.length; out.text = fmt(Math.round(rows.length / base * 1000) / 10) + "%" + inW + ": " + rows.length + " of " + base + "."; return out }
      out.text = rowsOf(rows.length) + (w ? " match" + (rows.length === 1 ? "es" : "") + inW : " of data") + "."; out.fx = formula(M, Q, "count"); if (w) out.more = rows.length <= 12 ? rows.map(function (r) { return who(M, r) }).join(", ") : ""; return out;
    }
    if (Q.kind === "best") {
      var s = rows.filter(function (r) { return num(r, meas) !== null }).sort(function (a, b) { return Q.gdir * (num(a, meas) - num(b, meas)) }); if (!s.length) return null;
      var us = []; s.forEach(function (r) { var n = num(r, meas); if (us.indexOf(n) < 0) us.push(n) }); var want = us[(Q.nth || 1) - 1]; if (want === undefined) { out.text = "There are only " + us.length + " different " + meas.name + " values" + inW + "."; return out }
      var win = s.filter(function (r) { return num(r, meas) === want }), ex = showCols(M, Q).filter(function (c) { return c !== meas });
      out.rows = win; out.text = (Q.nth > 1 ? ["", "", "Second ", "Third ", "Fourth ", "Fifth "][Q.nth] || "#" + Q.nth + " " : "") + (Q.gdir < 0 ? (Q.nth > 1 ? "highest " : "Highest ") : (Q.nth > 1 ? "lowest " : "Lowest ")) + meas.name + inW + ": " + fmt(want) + " — " + (ex.length === 1 && ex[0].type === "text" ? win.map(function (r) { return txt(r, ex[0]) }).filter(function (x, i, a) { return a.indexOf(x) === i }).join(", ") + " (" + win.map(function (r) { return who(M, r) }).join(", ") + ")" : win.map(function (r) { return line(M, r, ex) }).join("; ")) + "."; out.fx = Q.nth > 1 || w ? (w && !(Q.nth > 1) ? formula(M, Q, Q.gdir < 0 ? "max" : "min", meas) : "") : formula(M, Q, Q.gdir < 0 ? "max" : "min", meas); return out;
    }
    if (Q.kind === "top") {
      var one1 = function (tp) { var l = rows.filter(function (r) { return num(r, meas) !== null }).sort(function (a, b) { return tp.dir * (num(a, meas) - num(b, meas)) }).slice(0, tp.n); return { l: l, t: (tp.dir < 0 ? "Top " : "Bottom ") + l.length + " by " + meas.name + inW + ":\n" + table(l.map(function (r) { return line(M, r, [meas].concat(showCols(M, Q).filter(function (c) { return c !== meas }))) })) } };
      var a1 = one1(Q.top), b1 = Q.top2 && one1(Q.top2); out.rows = b1 ? a1.l.concat(b1.l) : a1.l; out.text = a1.t + (b1 ? "\n" + b1.t : ""); return out;
    }
    if (Q.kind === "row") {
      out.text = rows.slice(0, 8).map(function (r) { return Q.cols.length ? Q.cols.length === 1 ? who(M, r) + "’s " + Q.cols[0].name + ": " + txt(r, Q.cols[0]) : line(M, r, Q.cols) : who(M, r) + "\n" + table(M.cols.filter(function (c) { return c !== M.label }).map(function (c) { return c.name + ": " + txt(r, c) })) }).join("\n") + (rows.length > 8 ? "\n… and " + (rows.length - 8) + " more" : ""); return out;
    }
    if (Q.kind === "list") {
      var ls = rows.slice(), sc = Q.sortCol; if (sc) ls.sort(function (a, b) { var x = num(a, sc), y = num(b, sc); return (Q.dir || -1) * (x !== null && y !== null ? x - y : txt(a, sc).localeCompare(txt(b, sc), undefined, { numeric: true })) });
      out.rows = ls; out.text = rowsOf(ls.length) + inW + (sc ? ", sorted by " + sc.name + ((Q.dir || -1) < 0 ? " (high to low)" : " (low to high)") : "") + ":\n" + table(ls.map(function (r) { return line(M, r, showCols(M, Q)) })); return out;
    }
    /* one number */
    if (!meas) return null; var n = agg(k, rows, meas); if (n === null) { out.text = meas.name + " has no numbers" + inW + "."; return out }
    if (Q.pct && k === "sum") { var al = agg("sum", M.rows, meas); out.text = fmt(Math.round(n / al * 1000) / 10) + "% of all " + meas.name + inW + ": " + fmt(n) + " of " + fmt(al) + "."; return out }
    out.text = SAY[k] + " " + meas.name + inW + ": " + fmt(n) + "."; out.fx = formula(M, Q, k, meas); out.more = "Worked out from " + rowsOf(rows.length) + "."; return out;
  }

  /* decide what kind of question it is; null = not sure, so leave it to the older rules */
  function plan(M, P, q) {
    if (P.left.length) return null;
    var Q = { filters: P.filters, conds: P.conds, by: P.by.slice(), cols: P.cols.slice(), condHits: P.condHits, pct: P.pct, top: P.top, top2: P.top2, nth: P.nth, dir: P.dir, none: P.none };
    var lab = P.filters.filter(function (f) { return f.c === M.label && !f.neg }), nums = P.cols.filter(function (c) { return c.type === "num" }), cats = P.cols.filter(function (c) { return c.type !== "num" && c !== M.label });
    var ext = P.aggs.filter(function (a) { return a.k === "max" || a.k === "min" }), inner = P.aggs.filter(function (a) { return a.k !== "max" && a.k !== "min" }), l = " " + norm(q).trim() + " ";
    if (nums.length > 1 && (P.aggs.length || P.top)) { var u = nums.filter(function (c, i) { return nums.indexOf(c) === i }); if (u.length > 1) return null; nums = u }
    if (P.aggs.length > 2 || inner.length > 1) return null;
    var meas = nums[0] || P.rankCol || null; Q.meas = meas;
    if (P.none) { Q.kind = "count"; return Q }
    if (P.pct && Object.keys(P.filters.reduce(function (o, f) { o[f.c.c] = 1; return o }, {})).length > 1) return null;
    /* is Sita in the top 3? */
    if (/^ (?:is|was|are) /.test(l) && lab.length === 1 && P.top && !P.top2) { Q.meas = meas || scoreCol(M); if (!Q.meas) return null; Q.kind = "intop"; return Q }
    /* "boys from Delhi and girls from Pune": two separate pairs, not every mix */
    var fo = P.filters.slice().sort(function (a, b) { return a.at - b.at }); if (fo.length === 4 && fo[0].c === fo[2].c && fo[1].c === fo[3].c && fo[0].c !== fo[1].c && !P.or) { if (P.conds.length || P.aggs.length || P.by.length || P.cols.length) return null; Q.kind = "pairs"; Q.pairs = [[fo[0], fo[1]], [fo[2], fo[3]]]; Q.agg = P.count ? "count" : ""; return Q }
    /* is Ram the topper? */
    if (/^ (?:is|was|are|does|did|has) /.test(l) && lab.length === 1 && (P.topper || ext.length === 1) && !inner.length) { Q.meas = meas || scoreCol(M); if (!Q.meas) return null; Q.kind = "isbest"; Q.gdir = P.topper || ext[0].k === "max" ? -1 : 1; return Q }
    if (/^ (?:is|are) there (?:any|anyone|anybody|someone|a|an)\b|^ (?:does|do|did|has) (?:any|anyone|anybody)\b/.test(l) && (P.filters.length || P.conds.length) && !P.aggs.length) { Q.kind = "any"; return Q }
    if (P.topper) { if (cats.length || P.aggs.length) return null; Q.meas = meas || scoreCol(M); if (!Q.meas) return null; if (P.by.length) { Q.kind = "topby"; Q.top = { n: 1, dir: -1 }; return Q } Q.kind = "best"; Q.gdir = -1; return Q }
    if (P.top) {
      if (inner.length > 1) return null;
      if (cats.length === 1 && (meas || inner.length === 0 && P.count)) { Q.by = [cats[0]]; Q.kind = "group"; Q.agg = inner[0] ? inner[0].k : meas ? "sum" : "count"; return Q }
      if (cats.length || inner.length) return null; Q.meas = meas || scoreCol(M); if (!Q.meas) return null; if (P.by.length === 1) { Q.kind = "topby"; return Q } if (P.by.length) return null; Q.kind = "top"; return Q;
    }
    if (P.count === "uniq" || (P.count === "count" && cats.length === 1 && !P.filters.length && !P.conds.length && !P.by.length && !P.aggs.length && P.hits[0] && P.hits[0].at <= P.countAt + 1)) { if (cats.length !== 1) return null; Q.kind = "uniq"; Q.ucol = cats[0]; return Q }
    /* which city has the highest total fees / most students */
    if (cats.length === 1 && ext.length === 1 && !P.by.length && /^ (?:which|what|name)\b|^ \S+ with /.test(l) && !lab.length) {
      Q.by = [cats[0]]; Q.kind = "group"; Q.single = 1; Q.gdir = ext[0].k === "max" ? -1 : 1; if (inner.length) { if (!meas) return null; Q.agg = inner[0].k } else if (meas) { Q.kind = "best"; Q.by = []; Q.single = 0; return Q } else Q.agg = "count"; return Q;
    }
    if (P.aggs.length > 1) return null;
    var k = P.aggs[0] && P.aggs[0].k;
    if (P.by.length) {
      if (cats.length || P.by.length > 3) return null; if (P.count && (k || meas)) return null; if (!P.count && !k && !meas && !P.pct) return null;
      Q.kind = "group"; Q.agg = P.count ? "count" : k || (meas ? "sum" : "count"); if (k === "sum" && !meas) { Q.agg = "count"; if (!/student|people|employee|staff/.test(l)) return null } if (k && k !== "sum" && !meas) return null; return Q;
    }
    if (P.count || k === "sum" && !meas && (P.filters.length || P.conds.length) || P.pct && !k && !meas) {
      if (k && k !== "sum" || cats.length || nums.length && !P.conds.length) return null; if (P.count && !P.filters.length && !P.conds.length) { if (nums.length || cats.length) return null }
      if (P.pct && !P.filters.length && !P.conds.length) return null;
      Q.agg = "count"; Q.kind = "count"; return splitUp(P, Q);
    }
    if (k === "max" || k === "min") { if (!meas) return null; Q.agg = k; if (P.filters.length > 1 && splitUp(P, Q).kind === "split") return Q; Q.kind = "best"; Q.gdir = k === "max" ? -1 : 1; return Q }
    if (k) { if (!meas || cats.length) return null; Q.agg = k; Q.kind = "value"; return splitUp(P, Q) }
    if (P.nth) return null;
    if (P.sort || P.dir) { if (/^ (?:sort|arrange|order)\b/.test(l) || !(P.filters.length || P.conds.length)) return null; Q.kind = "list"; Q.sortCol = P.rankCol || meas || cats[0]; return Q.sortCol ? Q : null }
    if (lab.length && lab.length === P.filters.length && !P.conds.length && /^ (?:what|who|show|tell|give|find|look|get|details?|how much|how many|where|which|when)\b|^ \S+(?: \S+){0,4} $/.test(l)) { if (!P.cols.length && !/\bdetails?\b|\babout\b|\bfind\b|\blook\b|\bshow\b|\binfo\b|\brecord\b|\bwho is\b|\btell\b/.test(l)) return null; Q.kind = "row"; return Q }
    if ((P.filters.length || P.conds.length) && /^ (?:who|which|list|name|names|give|find|tell|what|whose|show|display|students?|people|employees?|girls?|boys?|marks?|names)\b|\b(?:students?|people|employees?|staff) $/.test(l) && !/\bonly\b/.test(l)) { if (!P.conds.length && /^ (?:show|display|find) \S+ $/.test(l)) return null; Q.kind = "list"; return Q }
    return null;
  }
  /* "boys and girls" asks for both, one by one; "or" asks for them together */
  function splitUp(P, Q) {
    if (P.or || Q.pct) return Q; var by = {}; P.filters.forEach(function (f) { if (!f.neg) (by[f.c.c] = by[f.c.c] || []).push(f) });
    var many = Object.keys(by).filter(function (k) { return by[k].length > 1 }); if (many.length !== 1) return Q; Q.kind = "split"; Q.split = by[many[0]][0].c; return Q;
  }

  /* ---------- follow-ups ---------- */
  var LEAD = /^(?:and|also|then|now|ok|okay|what about|how about|only|just|same for|same but|but|instead|aur|sirf|for|of|in|from|by|above|below|over|under|excluding|except|not|without)\b/i;
  var PRON = /\b(?:his|her|hers|him|their|theirs|them|they|those|these|he|she)\b/i;
  function follow(M, q) {
    if (!last || last.turn !== turn - 1 || last.sheet !== M.sheet) return null;
    var s = norm(q).trim(), rows = last.rows || [];
    if (/^(?:reverse|flip)(?: it| that| the order| this)?$|^(?:in )?(?:the )?(?:opposite|other) (?:order|way round)$/.test(s)) { var R = clone(last.Q); if (!R.top && !R.single && R.kind !== "best" && R.kind !== "list" && R.kind !== "group") return "That answer has no order to reverse."; if (R.kind === "group" && !R.top && !R.single) { R.dir = -(R.dir || 1); return done(M, R, q) } if (R.top) R.top.dir = -R.top.dir; else if (R.kind === "best" || R.single) R.gdir = -R.gdir; else R.dir = -(R.dir || (R.sortCol ? -1 : 1)); return done(M, R, q) }
    if (/^(?:who|which|whose) (?:is|are|was|were) (?:that|it|this|those|they|these|he|she)$|^(?:list|show|name) (?:them|those|these)(?: (?:all|names?))?$|^(?:show|list) (?:the )?(?:names?|rows?)$/.test(s)) { if (!rows.length || last.Q.kind === "group" && !last.Q.single) return null; return keep(M, clone(last.Q), rowsOf(rows.length) + ":\n" + table(rows.map(function (r) { return line(M, r, showCols(M, last.Q).concat(last.Q.meas ? [last.Q.meas] : []).filter(function (c, i, a) { return a.indexOf(c) === i })) })), rows) }
    if (F.EDIT.test(s.split(" ")[0])) return null;
    if (/^(?:only|just) (?:those|them|the ones)\b/.test(s)) s = s.replace(/\b(?:those|them|the ones)\s*/, "");
    var lead = LEAD.test(s) || last.Q.kind === "group" && /^(?:top|bottom) \w+$/.test(s), pron = PRON.test(s), inst = /\binstead\b/.test(s); if (/^(?:what|how) about\b/.test(s)) lead = true;
    if (!lead && !pron && !inst) return null;
    var body = s.replace(/^(?:and|also|then|now|ok|okay|but|aur)\s+/, "").replace(/^(?:what about|how about|same for|same but|only|just|sirf)\s+/, "").replace(/\binstead\b/, " ").replace(/^(?:the|for|of)\s+/, "").replace(/^(?:those|them|the ones|people|students) (?=from|in|with|who|above|below|over|under)/, ""), P = read(body, M, true); if (!P || P.left.length) return null;
    var nums = P.cols.filter(function (c) { return c.type === "num" }), cats = P.cols.filter(function (c) { return c.type !== "num" && c !== M.label }), Q = clone(last.Q);
    if (pron) {
      if (!rows.length) return null; var solo = /\b(?:his|her|hers|him|he|she)\b/.test(s), rs = solo ? rows.slice(0, 1) : rows;
      if (solo && rows.length > 1) return "Do you mean " + rows.slice(0, 5).map(function (r) { return who(M, r) }).join(", ") + (rows.length > 5 ? " or another" : "") + "? Tell me the name.";
      var k = P.aggs[0] && P.aggs[0].k;
      if (k && nums[0]) return keep(M, { filters: Q.filters, conds: Q.conds, by: [], cols: [], kind: "value", agg: k, meas: nums[0] }, SAY[k] + " " + nums[0].name + " of " + (rs.length === 1 ? who(M, rs[0]) : "those " + rs.length) + ": " + fmt(agg(k, rs, nums[0])) + ".", rs);
      if (k && Q.meas) return keep(M, Q, SAY[k] + " " + Q.meas.name + " of those " + rs.length + ": " + fmt(agg(k, rs, Q.meas)) + ".", rs);
      if (P.count) return keep(M, Q, "There are " + rs.length + ".", rs);
      if (P.cols.length && !P.filters.length && !P.conds.length) { var one1 = rs.length === 1; return keep(M, { filters: [{ c: M.label, v: rs.map(function (r) { return who(M, r) }), say: rs.map(function (r) { return who(M, r) }).join(", ") }], conds: [], by: [], cols: P.cols, kind: "row" }, one1 && P.cols.length === 1 ? who(M, rs[0]) + "’s " + P.cols[0].name + ": " + txt(rs[0], P.cols[0]) : table(rs.map(function (r) { return line(M, r, P.cols) })), rs) }
      return null;
    }
    var had = 0;
    if (P.filters.length) { had = 1; P.filters.forEach(function (f) { Q.filters = Q.filters.filter(function (x) { return x.c !== f.c || P.filters.indexOf(x) >= 0 }); Q.filters.push(f) }); if (Q.kind === "split" && Q.split && !P.filters.some(function (f) { return f.c !== Q.split })) Q.kind = Q.agg === "count" ? "count" : "value"; if (Q.kind === "group" && P.filters.some(function (f) { return Q.by.indexOf(f.c) >= 0 })) { Q.by = Q.by.filter(function (c) { return !P.filters.some(function (f) { return f.c === c }) }); if (!Q.by.length) Q.kind = Q.agg === "count" ? "count" : "value" } }
    if (P.none) { Q.none = P.none; had = 1 }
    if (P.conds.length) { had = 1; if (Q.meas && !P.condHits.length) P.conds.forEach(function (c) { if (!/year|month/.test(c.op)) c.c = Q.meas }); P.conds.forEach(function (c) { Q.conds = Q.conds.filter(function (x) { return x.c !== c.c || P.conds.indexOf(x) >= 0 }); Q.conds.push(c) }) }
    var grp = P.by.length ? P.by : cats.length && /^(?:by|per|each)/.test(body) ? cats : null;
    if (grp) { had = 1; Q.by = grp; if (!Q.meas && !Q.agg) Q.agg = "count"; if (!Q.agg || Q.agg === "max" && Q.kind === "best") Q.agg = Q.kind === "best" ? (Q.gdir < 0 ? "max" : "min") : Q.agg || "sum"; Q.kind = Q.kind === "top" || Q.kind === "topby" ? "topby" : "group"; Q.single = 0 }
    else if (cats.length) { if (Q.kind !== "row") return null; Q.cols = P.cols; had = 1 }
    if (nums.length === 1) { had = 1; if (Q.kind === "row" || Q.kind === "list") { Q.cols = nums; if (Q.sortCol) Q.sortCol = nums[0] } else { Q.meas = nums[0]; if (Q.agg === "count") { Q.agg = "sum"; if (Q.kind === "count") Q.kind = "value" } } } else if (nums.length > 1) return null;
    if (P.aggs.length === 1 || P.count) {
      had = 1; var nk = P.count ? "count" : P.aggs[0].k; if (nk !== "count" && !Q.meas) { Q.meas = (Q.cols || []).filter(function (c) { return c.type === "num" })[0] || scoreCol(M); if (!Q.meas) return null }
      Q.agg = nk; if (Q.kind !== "group" && Q.kind !== "split") Q.kind = nk === "count" ? "count" : nk === "max" || nk === "min" ? "best" : "value"; if (Q.kind === "best") { Q.gdir = nk === "max" ? -1 : 1; Q.nth = 0 } Q.single = 0;
    } else if (P.aggs.length) return null;
    if (P.top) { had = 1; Q.top = P.top; Q.meas = Q.meas || scoreCol(M); Q.kind = Q.kind === "group" ? "group" : "top" }
    if (!had) return null;
    if (Q.kind === "row" && P.filters.length && !P.filters.some(function (f) { return f.c === M.label })) { Q.filters = P.filters; Q.kind = "list" }
    if ((P.filters.length > 1) && (Q.kind === "value" || Q.kind === "count")) splitUp({ filters: Q.filters, or: P.or }, Q);
    return done(M, Q, q);
  }
  function clone(Q) { var o = {}; for (var k in Q) o[k] = Array.isArray(Q[k]) ? Q[k].slice() : k === "top" || k === "top2" ? Q[k] && { n: Q[k].n, dir: Q[k].dir } : Q[k]; return o }
  function keep(M, Q, text, rows) { last = { Q: Q, rows: rows || [], turn: turn, sheet: M.sheet }; forgetOld(); return text }
  function done(M, Q, q) {
    var o = solve(M, Q); if (!o || !o.text) return null;
    var st = cfg.responseStyle, t = o.text; if (st !== "concise" && o.more) t += "\n" + o.more; if (cfg.showFormulas && o.fx && st !== "concise") t += "\nFormula: " + o.fx;
    if (st === "detailed" && Q.meas && o.rows.length > 1 && !/^(top|best|topby)$/.test(Q.kind)) t += "\nRange " + fmt(agg("min", o.rows, Q.meas)) + " to " + fmt(agg("max", o.rows, Q.meas)) + ", median " + fmt(agg("med", o.rows, Q.meas)) + ".";
    if (cfg.autoSelectRef && A.workbook.active === M.sheet) try { if (o.rows.length === 1) { var c = (Q.meas && !Q.meas.calc ? Q.meas : (Q.cols || []).filter(function (x) { return !x.calc })[0] || M.label); S.selectRangeOrCell(c.L + o.rows[0].r) } else if (Q.meas && !Q.meas.calc && !Q.filters.length && !Q.conds.length) S.selectRangeOrCell(rng(M, Q.meas)) } catch (e) { }
    return keep(M, Q, t, o.rows);
  }
  /* the older rules keep their own memories; clear them so an old subject cannot come back */
  function forgetOld() { try { CB.ctx.prev = null; if (window.CosmosFollow && CosmosFollow.reset) CosmosFollow.reset(); CX.last.length = 0 } catch (e) { } }

  function ask(q) {
    var M = model(), r = null; if (!M) return null; q = String(q).trim(); if (!q || /^[\/=]/.test(q)) return null;
    q = q.replace(/^(?:hey |hi |ok )?(?:cosmos|amiyo)[ ,:]+/i, "").replace(/^(?:please|pls|can you|could you|would you)\s+/i, "").replace(/[\s,]+(?:please|pls|thanks|thank you)[.!?]*$/i, "");
    if (r = follow(M, q)) return r;
    if (/^(?:hide|filter|sort)$/.test(q.toLowerCase().split(/\s+/)[0]) || F.EDIT.test(q.toLowerCase().split(/\s+/)[0]) || q.length > 220) return null;
    var P = read(q, M), Q = P && plan(M, P, q); if (Q) return done(M, Q, q);
    /* a bare leftover such as "and fees?" must never turn into an edit */
    if (last && last.turn === turn - 1 && /^(?:and|what about|how about)\b/i.test(q) && q.split(/\s+/).length <= 5 && P && !P.left.some(function (w) { return F.EDIT.test(w) })) return "I’m not sure what to do with “" + q + "”. Please ask it as a full question, for example “total " + ((M.cols.filter(function (c) { return c.type === "num" })[0] || M.label).name) + " by " + ((M.cols.filter(function (c) { return c.type === "text" && c !== M.label })[0] || M.label).name) + "”.";
    return null;
  }

  /* the examples in "I didn't follow" must make sense for this sheet */
  window.CXunk = function () {
    var M = model(); if (!M) return "I didn’t follow that, and I changed nothing. This sheet has no table yet. Put column names in the first row and data below, or attach a file with 📎.";
    var n = scoreCol(M) || M.cols.filter(function (c) { return c.type === "num" })[0], t = M.cols.filter(function (c) { return c.type === "text" && c !== M.label })[0], v = t && M.rows[0].v[t.c].t, ex = [n && t && "total " + n.name + " by " + t.name, n && "top 3 by " + n.name, n && "sort by " + n.name, v && "show only " + v, "create a report from this sheet"].filter(Boolean);
    return "I didn’t follow that, and I changed nothing. Try one of these:\n" + ex.map(function (x) { return "• " + x }).join("\n");
  };

  window.CosmosCore = {
    ask: ask, read: read, model: model, column: column, colLike: colLike, num: num, txt: txt, who: who, agg: agg, fmt: fmt, table: table, groups: groups, rng: rng, scoreCol: scoreCol, salesCol: salesCol, one: one, tokens: tokens, pick: pick, why: why, cfg: cfg,
    get last() { return last && last.turn >= turn - 1 ? last : null }, reset: function () { last = null; forgetOld() },
    plan: plan, saveCfg: function () { try { localStorage.setItem("cosmos_settings", JSON.stringify(cfg)) } catch (e) { } }
  };
  /* the front door: runs before every older rule, on the person's own words */
  var steps = [], oldRun = CB.run;
  CB.run = function (q) {
    var many = false; try { many = F.split(q).length > 1 } catch (e) { }
    if (!many || window.CosmosActions && CosmosActions.waiting) {
      turn++;
      for (var i = 0; i < steps.length; i++) { var r = null; try { r = steps[i](q) } catch (e) { console.warn("COSMOS", e) } if (r) { CX.plain = true; return r } }
    }
    var q2 = q; try { if (window.CosmosActions) q2 = CosmosActions.reword(q) } catch (e) { }
    if (q2 !== q) for (i = 0; i < steps.length; i++) { r = null; try { r = steps[i](q2) } catch (e) { console.warn("COSMOS", e) } if (r) { CX.plain = true; return r } }
    r = oldRun.call(CB, q2); if (!r && q2 !== q && !CB.pass) CB.pass = q2; return r;
  };
  steps.push(ask); window.CosmosCore.steps = steps; window.CosmosCore.tick = function () { turn++ };
})();
