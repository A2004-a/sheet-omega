/* === Compatibility Shims & Lazy External Loaders === */
/* Panel auto-collapse early check (runs synchronously with defer DOM ready or inline) */
(function(){try{var kept=false;try{kept=localStorage.getItem("amiyoSheet.keepPanels")==="1"}catch(e){}var w=window.innerWidth;if(w<=1100||w<1500&&!kept){["navSidebar","amiyoChatPanel"].forEach(function(id){var p=document.getElementById(id);if(p)p.classList.add("collapsed")})}}catch(e){}})();

/* Compatibility shims: catalogs and SheetJS XLSX are loaded via deferred external JS files */
(function(){
  if (!window.__amiyoLoadCatalog) window.__amiyoLoadCatalog = function(){};
  if (!window.__loadXLSX) window.__loadXLSX = function(){};
})();
