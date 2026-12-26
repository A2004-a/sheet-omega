/* === Compatibility Shims & Lazy External Loaders === */
/* Panel auto-collapse early check (runs synchronously with defer DOM ready or inline) */
(function(){try{var kept=false;try{kept=localStorage.getItem("amiyoSheet.keepPanels")==="1"}catch(e){}var w=window.innerWidth;if(w<=1100||w<1500&&!kept){["navSidebar","amiyoChatPanel"].forEach(function(id){var p=document.getElementById(id);if(p)p.classList.add("collapsed")})}}catch(e){}})();

/* Compatibility shims: catalogs and SheetJS XLSX are loaded via deferred external JS files */
(function(){
  if (!window.__amiyoLoadCatalog) window.__amiyoLoadCatalog = function(){};
  if (!window.__loadXLSX) window.__loadXLSX = function(){};
  /* Offline-safe lazy jsPDF loader: avoids spurious network requests/timeouts offline */
  var _pdfPromise = null;
  function loadExt(src, cb) {
    var t = document.createElement("script");
    t.src = src;
    t.async = true;
    t.onload = function(){ if (cb) cb(true); };
    t.onerror = function(){ if (cb) cb(false); };
    document.head.appendChild(t);
  }
  window.__amiyoEnsureJsPDF = function() {
    if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable) {
      return Promise.resolve(true);
    }
    if (_pdfPromise) return _pdfPromise;
    _pdfPromise = new Promise(function(resolve) {
      if (window.__soNative || typeof navigator !== "undefined" && navigator.onLine === false) { resolve(false); return; }   /* the Mac app prints to PDF itself */
      loadExt("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", function(ok) {
        if (!ok) { resolve(false); return; }
        loadExt("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.25/jspdf.plugin.autotable.min.js", function(ok2) {
          resolve(ok2);
        });
      });
    });
    return _pdfPromise;
  };
  /* Pre-warm jsPDF only if user hovers/clicks Export menu or Print/PDF actions */
  document.addEventListener("pointerdown", function(e) {
    var t = e.target && e.target.closest ? e.target.closest("#mFile, #optExportPdf, #btnPrint, #btnExport") : null;
    if (t && typeof navigator !== "undefined" && navigator.onLine !== false) window.__amiyoEnsureJsPDF();
  }, { passive: true, capture: true });
})();
