/* Large-workbook storage. localStorage stops at about 5 MB, so big workbooks go to IndexedDB instead.
   Cells are written in slices of a few milliseconds, so saving never blocks typing or scrolling. */
window.__AmiyoCtx = window.__AmiyoCtx || {};
(function (S) {
  "use strict";
  var DB = "sheet-omega", STORE = "workbook", MARK = "amiyo-sheet-big", SLICE = 6, CHUNK = 4000;
  var running = null, again = false, waiters = [];

  function open() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE) };
      r.onsuccess = function () { ok(r.result) };
      r.onerror = function () { no(r.error) };
    });
  }
  async function put(rec) {
    var db = await open();
    try {
      await new Promise(function (ok, no) {
        var t = db.transaction(STORE, "readwrite");
        t.objectStore(STORE).put(rec, "current");
        t.oncomplete = ok;
        t.onerror = t.onabort = function () { no(t.error || new Error("write failed")) };
      });
    } finally { db.close() }
  }
  async function get() {
    var db = await open();
    try {
      return await new Promise(function (ok, no) {
        var q = db.transaction(STORE).objectStore(STORE).get("current");
        q.onsuccess = function () { ok(q.result) };
        q.onerror = function () { no(q.error) };
      });
    } finally { db.close() }
  }
  var pause = function () { return new Promise(function (r) { var c = new MessageChannel(); c.port1.onmessage = function () { c.port1.close(); r() }; c.port2.postMessage(0) }) };

  /* Returns null when an edit arrived half way: the copy would mix two versions, so the caller starts again. */
  async function pack(rush) {
    S.syncActiveMeta();
    var ver = S.saveVersion(), wb = S.workbook, meta = {}, k, sheets = {}, total = 0, t = performance.now();
    for (k in wb) if (k !== "sheets") meta[k] = wb[k];
    for (var name in wb.sheets) {
      var sh = wb.sheets[name], info = {}, parts = [], buf = [];
      for (k in sh) if (k !== "cells" && k !== "spillValues") info[k] = sh[k];
      for (var id in sh.cells) {
        var c = sh.cells[id];
        if (!c || S.isStubCell(c)) continue;
        buf.push(JSON.stringify(id) + ":" + JSON.stringify(c)); total++;
        if (buf.length >= CHUNK) { parts.push("{" + buf.join() + "}"); buf = [] }
        if (!rush && (total & 255) === 0 && performance.now() - t > SLICE) {
          await pause();
          if (S.saveVersion() !== ver || S.workbook !== wb) return null;
          t = performance.now();
        }
      }
      if (buf.length) parts.push("{" + buf.join() + "}");
      sheets[name] = { info: JSON.stringify(info), parts: parts };
    }
    return { v: 1, ts: Date.now(), meta: JSON.stringify(meta), sheets: sheets, cells: total, ver: ver };
  }
  async function save(done, rush) {
    try {
      var rec;
      for (var n = 0; n < 5 && !rec; n++) rec = await pack(rush || n === 4);
      await put(rec);
      if (rec.cells < 3e4) S._bigHint = false;
      if (S._smallVer >= rec.ver) return done(null, S._smallVer);   /* a newer small save finished first: keep that one */
      try {
        localStorage.setItem(MARK, String(rec.ts));
        S.dropSmallSave();
      } catch (e) { }
      done(null, rec.ver);
    } catch (e) { done(e) }
  }
  /* One save at a time; edits made meanwhile are picked up by one more run. */
  S.bigSave = function (done) {
    if (running) { again = true; return running }
    running = save(done).then(function () {
      running = null;
      if (again) { again = false; return S.bigSave(done) }
      waiters.splice(0).forEach(function (f) { f() });
    });
    return running;
  };
  S.flushSave = async function () {
    if (S._restoring) return true;
    if (S._dirty || running) { S.saveNowAny(); while (running) await running }
    return !S._dirty;
  };
  S.dropBigSave = function () {
    try { if (!localStorage.getItem(MARK)) return; localStorage.removeItem(MARK) } catch (e) { return }
    open().then(function (db) { if (running || localStorage.getItem(MARK)) return db.close(); var t = db.transaction(STORE, "readwrite"); t.objectStore(STORE).delete("current"); t.oncomplete = function () { db.close() } }).catch(function () { });
  };
  S.bigLoad = async function () {
    var mark = null;
    try { mark = localStorage.getItem(MARK) } catch (e) { }
    if (!mark) return false;
    S._restoring = true;
    try {
      var rec = await get();
      if (!rec) throw new Error("the saved copy is missing");
      var wb = JSON.parse(rec.meta); wb.sheets = {};
      for (var name in rec.sheets) {
        var sh = JSON.parse(rec.sheets[name].info), cells = sh.cells = {}, parts = rec.sheets[name].parts;
        for (var i = 0; i < parts.length; i++) { Object.assign(cells, JSON.parse(parts[i])); if (i % 8 === 7) await pause() }
        wb.sheets[name] = sh;
      }
      if (!wb.sheets[wb.active]) wb.active = wb.order.filter(function (n) { return wb.sheets[n] })[0];
      S._bigHint = true;
      S.workbook = wb;
      S.activateSheet(wb.active); S.buildTable(); S.bindCellEvents(); S.renderTabs(); S.select("A1"); S.renderAll(); S.runHooks(S._restoreHooks);
      S._restoring = false;
      return true;
    } catch (e) {
      console.error(e);
      S.showAmiyoToast("Your large workbook could not be opened: " + (e && e.message || e) + ". The saved copy was not changed; reload to try again.", "error", 12000);
      return false;   /* stay in _restoring so an empty sheet never overwrites the saved copy */
    }
  };
  S.whenRestored = S.bigLoad();
  window.addEventListener("beforeunload", function (e) {
    if (running && !window.__soNative) { e.preventDefault(); e.returnValue = "" }
  });
  /* closing or hiding the page must not lose the edits still waiting for the save timer */
  function last() { if (S._dirty && !S._restoring) S.saveNowAny() }
  window.addEventListener("pagehide", last);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") last() });
  window.AmiyoApp.flushSave = S.flushSave;
})(window.__AmiyoCtx);
