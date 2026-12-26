/* Matrix decompositions, FFT, polynomials, QUERY, fuzzy lookup and other functions that sheet-engine.js does not have. */
(function (root) {
  "use strict";
  var E = root.AmiyoSheetEngine, F = E.FUNCTIONS, Err = E.FormulaError, EPS = 2.220446049250313e-16;
  function bad(t, m) { throw new Err(t || "VALUE", m) }
  function reg(names, fn) { [].concat(names).forEach(function (n) { if (!F[n]) F[n] = { fn: fn, isLazy: false } }) }

  /* ---- arguments ---- */
  function grid(a, ctx) {
    if (a === undefined || a === null) bad("VALUE");
    if (a && a.__arr) return a.m;
    if (Array.isArray(a)) return a.map(function (r) { return Array.isArray(r) ? r : [r] });
    if (!a.range) { if (a.error) bad(a.error); return [[a]] }
    var rows = [], last = null, row;
    a.range.forEach(function (ref) {
      var p = E.parseRef(ref.id), k = p ? p.r : 0;
      if (k !== last) { row = []; rows.push(row); last = k }
      var blank = ctx.isBlank && ctx.isBlank(ref.sheet, ref.id), v = blank ? null : ctx.getValue(ref.sheet, ref.id);
      if (v && typeof v === "object" && v.error) bad(v.error);
      row.push(v === "" ? null : v);
    });
    return rows;
  }
  function trimRows(g) { var n = g.length; while (n > 1 && g[n - 1].every(function (v) { return v === null })) n--; return n < g.length ? g.slice(0, n) : g }
  function num(v, d) { if (v === undefined || v === null || v === "") { if (d === undefined) bad("VALUE"); return d } var n = typeof v === "number" ? v : Number(v); if (n !== n) bad("VALUE"); return n }
  function one(a, ctx, d) { if (a && (a.range || a.__arr || Array.isArray(a))) a = grid(a, ctx)[0][0]; if (a && a.error) bad(a.error); return a === undefined || a === null ? d : a }
  function mat(a, ctx, square) {
    var g = grid(a, ctx).map(function (r) { return r.map(function (v) { if (typeof v !== "number") bad("VALUE", "The matrix must hold only numbers"); return v }) });
    if (square && g.length !== g[0].length) bad("VALUE", "The matrix must be square");
    if (g.length * g[0].length > 40000) bad("NUM", "The matrix is too large");
    return g;
  }
  function vec(a, ctx) { var o = []; grid(a, ctx).forEach(function (r) { r.forEach(function (v) { if (typeof v === "number") o.push(v) }) }); return o }

  /* ---- linear algebra ---- */
  var zero = function (r, c) { return Array.from({ length: r }, function () { return new Array(c).fill(0) }) };
  var eye = function (n) { return zero(n, n).map(function (r, i) { r[i] = 1; return r }) };
  var T = function (m) { return m[0].map(function (_, j) { return m.map(function (r) { return r[j] }) }) };
  var clean = function (m) { var s = 0; m.forEach(function (r) { r.forEach(function (v) { s = Math.max(s, Math.abs(v)) }) }); return m.map(function (r) { return r.map(function (v) { return Math.abs(v) < s * 1e-14 ? 0 : v }) }) };
  function mul(a, b) { return a.map(function (r) { return b[0].map(function (_, j) { var s = 0; for (var k = 0; k < r.length; k++) s += r[k] * b[k][j]; return s }) }) }
  function lu(A) {
    var n = A.length, u = A.map(function (r) { return r.slice() }), l = eye(n), p = eye(n);
    for (var k = 0; k < n; k++) {
      var m = k; for (var i = k + 1; i < n; i++) if (Math.abs(u[i][k]) > Math.abs(u[m][k])) m = i;
      if (m !== k) { [u, p].forEach(function (x) { var t = x[k]; x[k] = x[m]; x[m] = t }); for (var j = 0; j < k; j++) { var t = l[k][j]; l[k][j] = l[m][j]; l[m][j] = t } }
      if (u[k][k] === 0) continue;
      for (i = k + 1; i < n; i++) { var f = l[i][k] = u[i][k] / u[k][k]; for (j = k; j < n; j++) u[i][j] -= f * u[k][j]; u[i][k] = 0 }
    }
    return { l: l, u: u, p: p };
  }
  /* solves A·x = b, or null when A is singular */
  function solve(A, b) {
    var n = A.length, m = A.map(function (r, i) { return r.concat([b[i]]) }), big = 0; A.forEach(function (r) { r.forEach(function (v) { big = Math.max(big, Math.abs(v)) }) });
    for (var k = 0; k < n; k++) {
      var p = k; for (var i = k + 1; i < n; i++) if (Math.abs(m[i][k]) > Math.abs(m[p][k])) p = i;
      if (Math.abs(m[p][k]) <= big * n * EPS) return null; var t = m[k]; m[k] = m[p]; m[p] = t;
      for (i = k + 1; i < n; i++) { var f = m[i][k] / m[k][k]; if (f) for (var j = k; j <= n; j++) m[i][j] -= f * m[k][j] }
    }
    var x = new Array(n); for (k = n - 1; k >= 0; k--) { var s = m[k][n]; for (j = k + 1; j < n; j++) s -= m[k][j] * x[j]; x[k] = s / m[k][k] } return x;
  }
  /* Householder QR, R with a positive diagonal */
  function qr(A) {
    var m = A.length, n = A[0].length, r = A.map(function (x) { return x.slice() }), q = eye(m), i, j;
    for (var k = 0; k < Math.min(m - 1, n); k++) {
      var s = 0; for (i = k; i < m; i++) s += r[i][k] * r[i][k]; s = Math.sqrt(s); if (!s) continue;
      var v = []; for (i = k; i < m; i++) v.push(r[i][k]); v[0] += v[0] < 0 ? -s : s; var h = 0; v.forEach(function (x) { h += x * x });
      for (j = 0; j < n; j++) { s = 0; for (i = k; i < m; i++) s += v[i - k] * r[i][j]; s *= 2 / h; for (i = k; i < m; i++) r[i][j] -= s * v[i - k] }
      for (j = 0; j < m; j++) { s = 0; for (i = k; i < m; i++) s += v[i - k] * q[j][i]; s *= 2 / h; for (i = k; i < m; i++) q[j][i] -= s * v[i - k] }
    }
    var z = Math.min(m, n);
    for (k = 0; k < z; k++) if (r[k][k] < 0) { for (j = 0; j < n; j++) r[k][j] = -r[k][j]; for (i = 0; i < m; i++) q[i][k] = -q[i][k] }
    return { q: q.map(function (x) { return x.slice(0, z) }), r: r.slice(0, z) };
  }
  function symmetric(A) { return A.length === A[0].length && A.every(function (r, i) { return r.every(function (v, j) { return Math.abs(v - A[j][i]) <= 1e-12 * Math.max(1, Math.abs(v)) }) }) }
  function jacobi(A) {
    var n = A.length, a = A.map(function (r) { return r.slice() }), v = eye(n), i;
    for (var sweep = 0; sweep < 100; sweep++) {
      var off = 0, all = 0; for (i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = a[i][j] * a[i][j]; all += x; if (i !== j) off += x }
      if (off <= all * 1e-30) break;
      for (var p = 0; p < n; p++) for (var q = p + 1; q < n; q++) {
        if (!a[p][q]) continue;
        var th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (i = 0; i < n; i++) { var x1 = a[i][p], y = a[i][q]; a[i][p] = c * x1 - s * y; a[i][q] = s * x1 + c * y }
        for (i = 0; i < n; i++) { x1 = a[p][i]; y = a[q][i]; a[p][i] = c * x1 - s * y; a[q][i] = s * x1 + c * y; x1 = v[i][p]; y = v[i][q]; v[i][p] = c * x1 - s * y; v[i][q] = s * x1 + c * y }
      }
    }
    var ix = a.map(function (_, k) { return k }).sort(function (x, y) { return a[y][y] - a[x][x] });
    return { d: ix.map(function (k) { return a[k][k] }), v: v.map(function (r) { return ix.map(function (k) { return r[k] }) }) };
  }
  /* eigenvalues of any real matrix: Hessenberg form, then shifted QR. Returns [re, im] pairs. */
  function eig(M) {
    var n = M.length, a = M.map(function (r) { return r.slice() }), i, j, k, m, out = [];
    for (m = 1; m < n - 1; m++) {
      var x = 0; i = m; for (j = m; j < n; j++) if (Math.abs(a[j][m - 1]) > Math.abs(x)) { x = a[j][m - 1]; i = j }
      if (i !== m) { for (j = m - 1; j < n; j++) { var t = a[i][j]; a[i][j] = a[m][j]; a[m][j] = t } for (j = 0; j < n; j++) { t = a[j][i]; a[j][i] = a[j][m]; a[j][m] = t } }
      if (x) for (i = m + 1; i < n; i++) { var y = a[i][m - 1]; if (y) { y /= x; a[i][m - 1] = 0; for (j = m; j < n; j++) a[i][j] -= y * a[m][j]; for (j = 0; j < n; j++) a[j][m] += y * a[j][i] } }
    }
    var norm = 0; for (i = 0; i < n; i++) for (j = Math.max(i - 1, 0); j < n; j++) norm += Math.abs(a[i][j]);
    var nn = n - 1, sh = 0, its = 0, l, p, q, r, s, w, z, u, v;
    while (nn >= 0) {
      for (l = nn; l >= 1; l--) { s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]); if (!s) s = norm; if (Math.abs(a[l][l - 1]) <= EPS * s) { a[l][l - 1] = 0; break } }
      if (l < 0) l = 0;
      x = a[nn][nn];
      if (l === nn) { out.push([x + sh, 0]); nn--; its = 0; continue }
      y = a[nn - 1][nn - 1]; w = a[nn][nn - 1] * a[nn - 1][nn];
      if (l === nn - 1) {
        p = .5 * (y - x); q = p * p + w; z = Math.sqrt(Math.abs(q)); x += sh;
        if (q >= 0) { z = p + (p < 0 ? -z : z); out.push([x + z, 0], [z ? x - w / z : x, 0]) } else out.push([x + p, z], [x + p, -z]);
        nn -= 2; its = 0; continue;
      }
      if (its === 100) bad("NUM", "The eigenvalues did not converge");
      if (its && its % 10 === 0) { sh += x; for (i = 0; i <= nn; i++) a[i][i] -= x; s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]); y = x = .75 * s; w = -.4375 * s * s }
      its++;
      for (m = nn - 2; m >= l; m--) {
        z = a[m][m]; r = x - z; s = y - z; p = (r * s - w) / a[m + 1][m] + a[m][m + 1]; q = a[m + 1][m + 1] - z - r - s; r = a[m + 2][m + 1];
        s = Math.abs(p) + Math.abs(q) + Math.abs(r); p /= s; q /= s; r /= s; if (m === l) break;
        u = Math.abs(a[m][m - 1]) * (Math.abs(q) + Math.abs(r)); v = Math.abs(p) * (Math.abs(a[m - 1][m - 1]) + Math.abs(z) + Math.abs(a[m + 1][m + 1])); if (u <= EPS * v) break;
      }
      for (i = m + 2; i <= nn; i++) { a[i][i - 2] = 0; if (i !== m + 2) a[i][i - 3] = 0 }
      for (k = m; k <= nn - 1; k++) {
        if (k !== m) { p = a[k][k - 1]; q = a[k + 1][k - 1]; r = k !== nn - 1 ? a[k + 2][k - 1] : 0; if ((x = Math.abs(p) + Math.abs(q) + Math.abs(r))) { p /= x; q /= x; r /= x } }
        s = Math.sqrt(p * p + q * q + r * r); if (p < 0) s = -s; if (!s) continue;
        if (k === m) { if (l !== m) a[k][k - 1] = -a[k][k - 1] } else a[k][k - 1] = -s * x;
        p += s; x = p / s; y = q / s; z = r / s; q /= p; r /= p;
        for (j = k; j <= nn; j++) { p = a[k][j] + q * a[k + 1][j]; if (k !== nn - 1) { p += r * a[k + 2][j]; a[k + 2][j] -= p * z } a[k + 1][j] -= p * y; a[k][j] -= p * x }
        var top = nn < k + 3 ? nn : k + 3;
        for (i = l; i <= top; i++) { p = x * a[i][k] + y * a[i][k + 1]; if (k !== nn - 1) { p += z * a[i][k + 2]; a[i][k + 2] -= p * r } a[i][k + 1] -= p * q; a[i][k] -= p }
      }
    }
    return out.sort(function (a, b) { return b[0] - a[0] || b[1] - a[1] });
  }
  /* one-sided Jacobi */
  function svd(A) {
    var flip = A.length < A[0].length, a = flip ? T(A) : A.map(function (r) { return r.slice() }), m = a.length, n = a[0].length, v = eye(n), i;
    for (var sweep = 0; sweep < 60; sweep++) {
      var done = true;
      for (var p = 0; p < n; p++) for (var q = p + 1; q < n; q++) {
        var al = 0, be = 0, g = 0; for (i = 0; i < m; i++) { al += a[i][p] * a[i][p]; be += a[i][q] * a[i][q]; g += a[i][p] * a[i][q] }
        if (Math.abs(g) <= 1e-15 * Math.sqrt(al * be) || !g) continue; done = false;
        var z = (be - al) / (2 * g), t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t, x;
        for (i = 0; i < m; i++) { x = a[i][p]; a[i][p] = c * x - s * a[i][q]; a[i][q] = s * x + c * a[i][q] }
        for (i = 0; i < n; i++) { x = v[i][p]; v[i][p] = c * x - s * v[i][q]; v[i][q] = s * x + c * v[i][q] }
      }
      if (done) break;
    }
    var d = []; for (p = 0; p < n; p++) { var h = 0; for (i = 0; i < m; i++) h += a[i][p] * a[i][p]; d.push(Math.sqrt(h)) }
    var ix = d.map(function (_, k) { return k }).sort(function (x, y) { return d[y] - d[x] }), pick = function (M) { return M.map(function (r) { return ix.map(function (k) { return r[k] }) }) };
    var tol = Math.max.apply(null, d) * Math.max(m, n) * EPS; d = d.map(function (x) { return x <= tol ? 0 : x });
    var u = pick(a.map(function (r) { return r.map(function (x, k) { return d[k] ? x / d[k] : 0 }) })), w = pick(v);
    return { u: flip ? w : u, v: flip ? u : w, s: ix.map(function (k) { return d[k] }) };
  }
  function part(a, ctx, map, dflt) { var k = one(a, ctx, dflt); if (typeof k === "string") k = k.toUpperCase(); if (!map[k]) bad("VALUE", "The second argument can be " + Object.keys(map).join(", ")); return clean(map[k]()) }
  var side = function (a, b) { return a.map(function (r, i) { return r.concat(b[i] || new Array(b[0].length).fill("")) }) };

  reg("LU", function (a, c) { var x = lu(mat(a[0], c, true)); return part(a[1], c, { L: function () { return x.l }, U: function () { return x.u }, P: function () { return x.p }, ALL: function () { return side(x.l, x.u) } }, "ALL") });
  reg("QR", function (a, c) { var A = mat(a[0], c), x = qr(A); return part(a[1], c, { Q: function () { return x.q }, R: function () { return x.r }, ALL: function () { return x.q.length === x.r.length ? side(x.q, x.r) : x.q } }, "ALL") });
  reg("GRAMSCHMIDT", function (a, c) { return clean(qr(mat(a[0], c)).q) });
  reg("CHOLESKY", function (a, c) {
    var A = mat(a[0], c, true), n = A.length, l = zero(n, n); if (!symmetric(A)) bad("NUM", "The matrix must be symmetric");
    for (var i = 0; i < n; i++) for (var j = 0; j <= i; j++) { var s = A[i][j]; for (var k = 0; k < j; k++) s -= l[i][k] * l[j][k]; if (i === j) { if (s <= 0) bad("NUM", "The matrix is not positive definite"); l[i][i] = Math.sqrt(s) } else l[i][j] = s / l[j][j] }
    return l;
  });
  var cx = function (z) { return Math.abs(z[1]) < 1e-12 * Math.max(1, Math.abs(z[0])) ? z[0] : F.COMPLEX.fn([+z[0].toPrecision(14), +z[1].toPrecision(14)], { getValue: function () { return "" } }) };
  reg("EIGENVALUES", function (a, c) { var A = mat(a[0], c, true); return symmetric(A) ? clean(jacobi(A).d.map(function (v) { return [v] })) : eig(A).map(function (z) { return [cx(z)] }) });
  reg("EIGENVECTORS", function (a, c) {
    var A = mat(a[0], c, true), v;
    if (symmetric(A)) v = jacobi(A).v;
    else {
      var cols = eig(A).map(function (z) {
        if (Math.abs(z[1]) > 1e-9) bad("NUM", "This matrix has complex eigenvectors");
        var sh = z[0] + Math.max(1, Math.abs(z[0])) * 1e-9, B = A.map(function (r, i) { return r.map(function (x, j) { return i === j ? x - sh : x }) }), x = A.map(function (_, i) { return 1 + i / 7 });
        for (var k = 0; k < 4; k++) { x = solve(B, x); if (!x) bad("NUM"); var h = Math.hypot.apply(null, x); x = x.map(function (y) { return y / h }) } return x;
      }); v = T(cols);
    }
    return clean(T(T(v).map(function (col) { var b = col.reduce(function (m, x) { return Math.abs(x) > Math.abs(m) + 1e-12 ? x : m }, 0); return b < 0 ? col.map(function (x) { return -x }) : col })));
  });
  reg("SVD", function (a, c) { var x = svd(mat(a[0], c)); return part(a[1], c, { S: function () { return x.s.map(function (v) { return [v] }) }, U: function () { return x.u }, V: function () { return x.v } }, "S") });
  reg("MCOND", function (a, c) { var s = svd(mat(a[0], c)).s, z = s[s.length - 1]; if (!z) bad("DIV0", "The matrix is singular"); return s[0] / z });
  reg("MRANK", function (a, c) { return svd(mat(a[0], c)).s.filter(Boolean).length });
  reg("PINV", function (a, c) { var x = svd(mat(a[0], c)); return clean(mul(x.v.map(function (r) { return r.map(function (v, k) { return x.s[k] ? v / x.s[k] : 0 }) }), T(x.u))) });
  reg("TRIU", function (a, c) { var k = num(one(a[1], c, 0)); return mat(a[0], c).map(function (r, i) { return r.map(function (v, j) { return j - i >= k ? v : 0 }) }) });
  reg("TRIL", function (a, c) { var k = num(one(a[1], c, 0)); return mat(a[0], c).map(function (r, i) { return r.map(function (v, j) { return j - i <= k ? v : 0 }) }) });
  reg("ISSYMMETRIC", function (a, c) { return symmetric(mat(a[0], c)) });
  reg("KRON", function (a, c) { var A = mat(a[0], c), B = mat(a[1], c), o = []; if (A.length * B.length * A[0].length * B[0].length > 250000) bad("NUM", "The result is too large"); A.forEach(function (r) { B.forEach(function (s) { var x = []; r.forEach(function (v) { s.forEach(function (w) { x.push(v * w) }) }); o.push(x) }) }); return o });
  function corr(x, y) { var n = 0, a = 0, b = 0, i, p = 0, q = 0, r = 0; for (i = 0; i < x.length; i++) if (typeof x[i] === "number" && typeof y[i] === "number") { n++; a += x[i]; b += y[i] } if (n < 2) return null; a /= n; b /= n; for (i = 0; i < x.length; i++) if (typeof x[i] === "number" && typeof y[i] === "number") { p += (x[i] - a) * (x[i] - a); q += (y[i] - b) * (y[i] - b); r += (x[i] - a) * (y[i] - b) } return p && q ? r / Math.sqrt(p * q) : null }
  reg("CORRELMATRIX", function (a, c) { var g = T(trimRows(grid(a[0], c))), hd = g.every(function (x) { return typeof x[0] === "string" }), n = g.map(function (x, i) { return hd ? x[0] : i + 1 }); if (hd) g = g.map(function (x) { return x.slice(1) }); var m = g.map(function (x) { return g.map(function (y) { var v = corr(x, y); return v === null ? "" : v }) }); return hd ? [[""].concat(n)].concat(m.map(function (r, i) { return [n[i]].concat(r) })) : m });

  /* ---- FFT (radix 2, Bluestein for other lengths) ---- */
  function fft2(re, im, inv) {
    var n = re.length, i, j = 0; for (i = 1; i < n; i++) { var b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
    for (var len = 2; len <= n; len <<= 1) { var h = len >> 1, an = (inv ? 2 : -2) * Math.PI / len; for (var k = 0; k < h; k++) { var c = Math.cos(an * k), s = Math.sin(an * k); for (i = k; i < n; i += len) { var x = re[i + h] * c - im[i + h] * s, y = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - x; im[i + h] = im[i] - y; re[i] += x; im[i] += y } } }
  }
  function dft(re, im, inv) {
    var n = re.length; if ((n & (n - 1)) === 0) fft2(re, im, inv);
    else {
      var m = 1; while (m < 2 * n) m <<= 1; var ar = new Float64Array(m), ai = new Float64Array(m), br = new Float64Array(m), bi = new Float64Array(m), sg = inv ? 1 : -1, c = [], s = [], i;
      for (i = 0; i < n; i++) { var a = sg * Math.PI * ((i * i) % (2 * n)) / n; c[i] = Math.cos(a); s[i] = Math.sin(a); ar[i] = re[i] * c[i] - im[i] * s[i]; ai[i] = re[i] * s[i] + im[i] * c[i]; br[i] = c[i]; bi[i] = -s[i]; if (i) { br[m - i] = c[i]; bi[m - i] = -s[i] } }
      fft2(ar, ai); fft2(br, bi); for (i = 0; i < m; i++) { var x = ar[i] * br[i] - ai[i] * bi[i]; ai[i] = ar[i] * bi[i] + ai[i] * br[i]; ar[i] = x } fft2(ar, ai, true);
      for (i = 0; i < n; i++) { x = ar[i] / m; var y = ai[i] / m; re[i] = x * c[i] - y * s[i]; im[i] = x * s[i] + y * c[i] }
    }
    if (inv) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n }
  }
  function doFft(inv) { return function (a, c) { var g = trimRows(grid(a[0], c)); if (g.length === 1 && g[0].length > 2) g = T(g); if (g.length > 262144) bad("NUM", "Up to 262,144 values"); var re = g.map(function (r) { return num(r[0], 0) }), im = g.map(function (r) { return num(r[1], 0) }); dft(re, im, inv); return clean(re.map(function (v, i) { return [v, im[i]] })) } }
  reg("FFT", doFft(false)); reg("IFFT", doFft(true));

  /* ---- polynomials, highest power first ---- */
  reg("POLYFIT", function (a, c) {
    var x = vec(a[0], c), y = vec(a[1], c), d = Math.round(num(one(a[2], c, 1))); if (x.length !== y.length) bad("NA", "X and Y need the same number of values"); if (d < 0 || d > 12 || x.length <= d) bad("NUM");
    var m = x.reduce(function (p, q) { return p + q }, 0) / x.length, s = Math.sqrt(x.reduce(function (p, q) { return p + (q - m) * (q - m) }, 0) / x.length) || 1;
    var A = x.map(function (v) { v = (v - m) / s; var r = [1]; for (var i = 1; i <= d; i++) r.push(r[i - 1] * v); return r }), f = qr(A), b = T(f.q).map(function (r) { return r.reduce(function (p, v, i) { return p + v * y[i] }, 0) }), k = solve(f.r, b); if (!k) bad("NUM", "There are too few different X values");
    /* back from the scaled variable: Horner on polynomials */
    var o = [0]; for (var i = d; i >= 0; i--) { var n = new Array(o.length + 1).fill(0); o.forEach(function (v, j) { n[j + 1] += v / s; n[j] -= v * m / s }); n[0] += k[i]; o = n } o = o.slice(0, d + 1);
    return clean([o.reverse()]);
  });
  reg("POLYROOTS", function (a, c) { var p = vec(a[0], c); while (p.length && !p[0]) p.shift(); var zeros = 0; while (p.length && !p[p.length - 1]) { p.pop(); zeros++ } var n = p.length - 1, o = []; if (n + zeros < 1) bad("NUM"); if (n > 0) { var C = zero(n, n); for (var i = 0; i < n; i++) { C[0][i] = -p[i + 1] / p[0]; if (i) C[i][i - 1] = 1 } o = eig(C) } while (zeros--) o.push([0, 0]); return o.sort(function (x, y) { return y[0] - x[0] || y[1] - x[1] }).map(function (z) { return [cx(z)] }) });
  reg("POLYVAL", function (a, c) { var p = vec(a[0], c); return grid(a[1], c).map(function (r) { return r.map(function (x) { return typeof x === "number" ? p.reduce(function (s, k) { return s * x + k }, 0) : "" }) }) });
  reg("SOLVE", function (a, c) { var x = solve(mat(a[0], c, true), vec(a[1], c)); if (!x || x.some(function (v) { return v !== v })) bad("NUM", "No single solution"); return x.map(function (v) { return [v] }) });

  /* ---- tables and text ---- */
  reg("QUERY", function (a, c) {
    var S = root.__AmiyoCtx, g = trimRows(grid(a[0], c)), q = String(one(a[1], c, "select *")).trim(), h = a[2] === undefined ? 1 : num(one(a[2], c, 1)), first = a[0] && a[0].range && a[0].range[0], p = first && String(first.sheet).indexOf("__arr") ? E.parseRef(first.id) : null;
    if (!S || !S.sql) bad("NAME"); if (!/^select\b/i.test(q)) q = "select * " + q;
    var cols = h > 0 ? g[0].map(function (v, i) { return v === null ? E.colName((p ? p.c : 0) + i) : String(v) }) : g[0].map(function (_, i) { return E.colName((p ? p.c : 0) + i) }), r;
    try { r = S.sql.exec(q, function () { return null }, { cols: cols, rows: g.slice(h > 0 ? h : 0), c0: p ? p.c : 0 }) } catch (e) { bad("VALUE", e.message) }
    var o = r.rows.map(function (x) { return x.map(function (v) { return v === null ? "" : v }) }); if (h > 0) o.unshift(r.cols); if (!o.length) bad("NA", "No rows"); return o;
  });
  reg("FLATTEN", function (a, c) { var o = []; a.forEach(function (x) { grid(x, c).forEach(function (r) { r.forEach(function (v) { o.push([v === null ? "" : v]) }) }) }); return o });
  reg("SORTN", function (a, c) { var g = trimRows(grid(a[0], c)), n = Math.max(1, num(one(a[1], c, 1))), k = num(one(a[3], c, 1)) - 1, asc = one(a[4], c, true) !== false && one(a[4], c, true) !== 0, cmp = root.__AmiyoCtx.sql.cmp; if (k < 0 || k >= g[0].length) bad("VALUE"); return g.map(function (r, i) { return [r, i] }).sort(function (x, y) { return cmp(x[0][k], y[0][k]) * (asc ? 1 : -1) || x[1] - y[1] }).slice(0, n).map(function (x) { return x[0].map(function (v) { return v === null ? "" : v }) }) });
  reg("ISEMAIL", function (a, c) { return /^[^\s@"(),:;<>\[\]\\]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i.test(String(one(a[0], c, ""))) });
  reg("ISURL", function (a, c) { return /^(?:(?:https?|ftp):\/\/|mailto:|www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?::\d+)?(?:[\/?#]\S*)?$/i.test(String(one(a[0], c, "")).trim()) });
  var iso = function (ms) { var d = new Date(ms); return F.DATE.fn([d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()], { getValue: function () { return "" } }) };
  reg("EPOCHTODATE", function (a, c) { var v = num(one(a[0], c)), u = num(one(a[1], c, 1)), k = { 1: 1000, 2: 1, 3: .001 }[u]; if (!k) bad("NUM"); return iso(v * k) });
  reg("TO_DATE", function (a, c) { var v = one(a[0], c); if (v === undefined) bad("VALUE"); return typeof v === "number" ? iso(Math.round((v - 25569) * 864e5)) : v });
  reg("ISDATE", function (a, c) { var v = one(a[0], c, ""); if (typeof v !== "string") return false; var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v); if (m) { var d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCMonth() === m[2] - 1 } try { F.DATEVALUE.fn([v], c); return /\d/.test(v) } catch (e) { return false } });
  var EUR = { EUR: 1, ATS: 13.7603, BEF: 40.3399, DEM: 1.95583, ESP: 166.386, FIM: 5.94573, FRF: 6.55957, GRD: 340.75, IEP: .787564, ITL: 1936.27, LUF: 40.3399, NLG: 2.20371, PTE: 200.482, SIT: 239.64, MTL: .4293, CYP: .585274, SKK: 30.126, EEK: 15.6466, LVL: .702804, LTL: 3.4528, HRK: 7.5345 };
  reg("EUROCONVERT", function (a, c) { var v = num(one(a[0], c)), f = EUR[String(one(a[1], c)).toUpperCase()], t = String(one(a[2], c)).toUpperCase(); if (!f || !EUR[t]) bad("VALUE"); var r = v / f * EUR[t]; if (one(a[3], c, false)) return r; var d = /^(BEF|ESP|ITL|LUF|GRD|PTE)$/.test(t) ? 0 : 2; return Math.round(r * Math.pow(10, d)) / Math.pow(10, d) });

  function bigrams(s) { var m = new Map; s = " " + s + " "; for (var i = 0; i < s.length - 1; i++) { var k = s.substr(i, 2); m.set(k, (m.get(k) || 0) + 1) } return m }
  var norm = function (s) { return String(s).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim() };
  function score(a, b) { if (a.s === b.s) return 1; var x = 0; a.g.forEach(function (n, k) { x += Math.min(n, b.g.get(k) || 0) }); return 2 * x / (a.s.length + b.s.length + 2) }
  function prep(v) { var s = norm(v); return { v: v, s: s, g: bigrams(s) } }
  /* best match for each key; an index on letter pairs keeps large lists fast */
  function matcher(list) {
    var it = list.map(prep), ix = new Map; it.forEach(function (o, i) { o.g.forEach(function (_, k) { var l = ix.get(k); if (l) l.push(i); else ix.set(k, [i]) }) });
    return function (v) { var q = prep(v), seen = new Map, best = -1, bs = 0; if (!q.s) return null; q.g.forEach(function (n, k) { var l = ix.get(k); if (l) for (var i = 0; i < l.length; i++) seen.set(l[i], (seen.get(l[i]) || 0) + 1) }); seen.forEach(function (_, i) { var s = score(q, it[i]); if (s > bs) { bs = s; best = i } }); return best < 0 ? null : { index: best, score: bs } };
  }
  reg("FUZZYMATCH", function (a, c) { var l = []; grid(a[1], c).forEach(function (r) { r.forEach(function (v) { if (v !== null) l.push(v) }) }); var min = num(one(a[2], c, .5)), m = matcher(l), g = grid(a[0], c).map(function (r) { return r.map(function (v) { var h = v === null ? null : m(v); return h && h.score >= min ? l[h.index] : "#N/A" }) }); if (g.length === 1 && g[0].length === 1) { if (g[0][0] === "#N/A") bad("NA"); return g[0][0] } return g });
  function runs(f) { return function (a, c) { var g = trimRows(grid(a[0], c)), wide = g.length === 1 && g[0].length > 1, v = wide ? g[0] : g.map(function (r) { return r[0] }), o = f(v, a, c); return wide ? [o] : o.map(function (x) { return [x] }) } }
  reg("RUNNINGTOTAL", runs(function (v) { var s = 0; return v.map(function (x) { if (typeof x === "number") s += x; return s }) }));
  reg("MOVINGAVERAGE", runs(function (v, a, c) { var n = Math.round(num(one(a[1], c))), s = 0, k = 0; if (n < 1) bad("NUM"); return v.map(function (x, i) { if (typeof x === "number") { s += x; k++ } if (i >= n && typeof v[i - n] === "number") { s -= v[i - n]; k-- } return i >= n - 1 && k ? s / k : "" }) }));
  reg("AVERAGE.WEIGHTED", function (a, c) { var x = grid(a[0], c), w = grid(a[1], c), s = 0, t = 0; x.forEach(function (r, i) { r.forEach(function (v, j) { var k = w[i] && w[i][j]; if (typeof v === "number" && typeof k === "number") { s += v * k; t += k } }) }); if (!t) bad("DIV0"); return s / t });

  E.linalg = { solve: solve, qr: qr, svd: svd, eig: eig, mul: mul, transpose: T, corr: corr, matcher: matcher };
})(window);
