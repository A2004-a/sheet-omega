/* === Page Layout, Formulas/Data Shelves, View Toggles & Boot Completion === */

/* script[135] #amiyo-pl-step1 (orig L5434) */
(function(){var A=window.AmiyoApp,P=window.PS;var b=document.getElementById("btnPageOrientation");if(!A||!P||!b)return;
var DIM={A4:[210,297],Letter:[216,279],Legal:[216,356],A3:[297,420],A5:[148,210],Tabloid:[279,432]};
var st=document.createElement("style");st.textContent="#plPageChip{display:block;font-size:10px;opacity:.75;text-align:center;white-space:nowrap}#btnPageOrientation.active{box-shadow:inset 0 0 0 2px #2b7a6f}";document.head.appendChild(st);
var grp=b.closest(".ribbon-group"),chip=document.createElement("span");chip.id="plPageChip";chip.setAttribute("aria-live","polite");if(grp)grp.appendChild(chip);
function paint(){var o=P.get(),n=P.S[o.paper],d=DIM[n]||DIM.A4,w=o.land?d[1]:d[0],h=o.land?d[0]:d[1];
b.setAttribute("aria-pressed",o.land?"true":"false");b.classList.toggle("active",!!o.land);
b.title="Page is "+(o.land?"Landscape":"Portrait")+". Click to switch to "+(o.land?"Portrait":"Landscape");
b.setAttribute("aria-label",b.textContent.trim()+". Click to switch.");
chip.textContent=n+" \u00b7 "+(o.land?"Landscape":"Portrait")+" \u00b7 "+w+"\u00d7"+h+" mm"}
var click0=b.onclick;b.onclick=function(e){P.get().landSet=true;var r=click0&&click0.call(this,e);paint();return r};["btnPageMargins","btnPagePaperSize"].forEach(function(id){var x=document.getElementById(id);if(!x)return;var c0=x.onclick;x.onclick=function(e){var r=c0&&c0.call(this,e);paint();return r}});
var q=P.label;P.label=function(){q();paint()};paint();
window.PS.orientation=function(v){var o=P.get();o.land=(v==="landscape"||v===true);o.landSet=true;P.save();P.label();return o.land?"landscape":"portrait"}})();

/* script[136] #amiyo-pl-step2 (orig L5447) */
(function(){var A=window.AmiyoApp,P=window.PS,b=document.getElementById("btnPageMargins");if(!A||!P||!b)return;
var DIM={A4:[210,297],Letter:[216,279],Legal:[216,356],A3:[297,420],A5:[148,210],Tabloid:[279,432]};
if(P.M.length<4)P.M.push(["Custom",19]);
P.mm=function(o){o=o||P.get();if(o.margin===3&&o.mm)return{t:o.mm.t,b:o.mm.b,l:o.mm.l,r:o.mm.r};var v=P.M[o.margin]?P.M[o.margin][1]:19;return{t:v,b:v,l:v,r:v}};
P.marginCss=function(o){var m=P.mm(o);return(m.t===m.b&&m.b===m.l&&m.l===m.r)?m.t+"mm":m.t+"mm "+m.r+"mm "+m.b+"mm "+m.l+"mm"};
P.pdfMargins=function(){var o=P.get();if(!o.marginSet)return{l:40,r:40,ty:35,gy:50,sy:65,at:40,ab:40,fb:20};var m=P.mm(o),k=72/25.4,b2=Math.max(m.b*k,24);return{l:m.l*k,r:m.r*k,ty:m.t*k+14,gy:m.t*k+28,sy:m.t*k+42,at:m.t*k,ab:b2,fb:Math.max(8,b2/2)}};
var st=document.createElement("style");st.textContent="#plMarginMenu{position:fixed;z-index:100050;background:var(--paper,#fff);color:var(--text,#182622);border:1.5px solid var(--line,#ccc);border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.28);padding:10px;width:280px;font:13px system-ui,sans-serif}#plMarginMenu[hidden]{display:none}#plMarginMenu .pm-opt{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:36px;padding:6px 10px;margin:0 0 4px;border:1px solid var(--line,#ccc);border-radius:6px;background:transparent;color:inherit;cursor:pointer;text-align:left;font:inherit}#plMarginMenu .pm-opt[aria-checked=true]{background:#2b7a6f;color:#fff;border-color:#2b7a6f}#plMarginMenu .pm-opt:focus-visible,#plMarginMenu input:focus-visible{outline:3px solid #2b7a6f}#plMarginMenu .pm-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin:8px 0}#plMarginMenu label{display:flex;flex-direction:column;font-size:11px;gap:2px}#plMarginMenu input{padding:6px;border:1px solid var(--line,#ccc);border-radius:6px;font:inherit;background:var(--paper,#fff);color:inherit;min-height:34px}#plMarginMenu .pm-row{display:flex;gap:10px;align-items:center}#plMarginMenu .pm-prev{flex:none;border:1px solid #888;background:#fff;position:relative}#plMarginMenu .pm-prev i{position:absolute;border:1px dashed #2b7a6f;background:rgba(43,122,111,.12)}#plMarginMenu .pm-err{color:#b91c1c;min-height:16px;font-size:12px;margin:4px 0}#plMarginMenu .pm-apply{min-height:38px;padding:6px 14px;border:0;border-radius:6px;background:#2b7a6f;color:#fff;font-weight:600;cursor:pointer}@media (max-width:600px){#plMarginMenu{left:8px!important;right:8px;width:auto;top:auto!important;bottom:8px}}";document.head.appendChild(st);
var menu=document.createElement("div");menu.id="plMarginMenu";menu.hidden=true;menu.setAttribute("role","dialog");menu.setAttribute("aria-label","Page margins");
menu.innerHTML='<div role="radiogroup" aria-label="Margin presets"></div><div class="pm-row"><div class="pm-grid" style="flex:1"><label>Top (mm)<input data-k="t" type="number" inputmode="decimal" min="0" max="100" step="0.5"></label><label>Bottom (mm)<input data-k="b" type="number" inputmode="decimal" min="0" max="100" step="0.5"></label><label>Left (mm)<input data-k="l" type="number" inputmode="decimal" min="0" max="100" step="0.5"></label><label>Right (mm)<input data-k="r" type="number" inputmode="decimal" min="0" max="100" step="0.5"></label></div><div class="pm-prev" aria-hidden="true"><i></i></div></div><div class="pm-err" role="alert"></div><button type="button" class="pm-apply">Apply custom margins</button>';
document.body.appendChild(menu);
var grp=menu.firstChild,err=menu.querySelector(".pm-err"),prev=menu.querySelector(".pm-prev"),box=prev.firstChild,inp={};menu.querySelectorAll("input").forEach(function(i){inp[i.dataset.k]=i});
["Normal","Narrow","Wide"].forEach(function(n,i){var x=document.createElement("button");x.type="button";x.className="pm-opt";x.setAttribute("role","radio");x.dataset.i=i;x.innerHTML="<span>"+n+"</span><span>"+P.M[i][1]+" mm</span>";grp.appendChild(x)});
function page(){var o=P.get(),d=DIM[P.S[o.paper]]||DIM.A4;return o.land?[d[1],d[0]]:d}
function fill(m){["t","b","l","r"].forEach(function(k){inp[k].value=m[k]})}
function drawPrev(m){var p=page(),h=84,w=Math.round(h*p[0]/p[1]);prev.style.width=w+"px";prev.style.height=h+"px";var sx=w/p[0],sy=h/p[1];box.style.left=m.l*sx+"px";box.style.top=m.t*sy+"px";box.style.right=m.r*sx+"px";box.style.bottom=m.b*sy+"px"}
function read(){var m={},bad=null;["t","b","l","r"].forEach(function(k){var v=parseFloat(inp[k].value);if(!isFinite(v)||inp[k].value.trim()==="")bad="Enter a number for every side.";else if(v<0||v>100)bad="Each margin must be between 0 and 100 mm.";m[k]=Math.round(v*10)/10});if(!bad){var p=page();if(m.l+m.r>p[0]-40||m.t+m.b>p[1]-40)bad="Margins leave less than 40 mm for the sheet."}return{m:m,err:bad}}
function mark(){var o=P.get();grp.querySelectorAll(".pm-opt").forEach(function(x){x.setAttribute("aria-checked",String(+x.dataset.i===o.margin))});var m=P.mm(o);fill(m);drawPrev(m);err.textContent=""}
function paint(){var o=P.get(),m=P.mm(o);b.title="Margins \u2013 top "+m.t+" \u00b7 bottom "+m.b+" \u00b7 left "+m.l+" \u00b7 right "+m.r+" mm. Click to change";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded",String(!menu.hidden));b.setAttribute("aria-label",b.textContent.trim()+". "+b.title)}
function place(){var r=b.getBoundingClientRect();menu.style.top=Math.min(r.bottom+6,innerHeight-menu.offsetHeight-8)+"px";menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-8))+"px"}
function open(){menu.dataset.dirty="";menu.hidden=false;mark();place();paint();var f=grp.querySelector('[aria-checked=true]')||grp.firstChild;f.focus()}
function close(back){if(menu.hidden)return;menu.hidden=true;paint();if(back)b.focus()}
b.onclick=function(e){e&&e.stopPropagation&&e.stopPropagation();menu.hidden?open():close(true)};
function setPreset(i){var o=P.get();A.pushUndo();o.margin=i;o.marginSet=true;P.save();P.label();paint();P.toast(b.textContent)}
grp.addEventListener("click",function(e){var x=e.target.closest(".pm-opt");if(!x)return;setPreset(+x.dataset.i);close(true)});
Object.keys(inp).forEach(function(k){inp[k].addEventListener("input",function(){menu.dataset.dirty="1";var r=read();if(!r.err){drawPrev(r.m);err.textContent=""}else err.textContent=r.err})});
menu.querySelector(".pm-apply").onclick=function(){var r=read();if(r.err){err.textContent=r.err;return}var o=P.get();A.pushUndo();o.margin=3;o.mm=r.m;o.marginSet=true;P.save();P.label();mark();paint();P.toast(b.textContent);close(true)};
menu.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();close(true)}else if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();menu.querySelector(".pm-apply").click()}});
document.addEventListener("pointerdown",function(e){if(!menu.hidden&&!menu.contains(e.target)&&e.target!==b)close(false)},true);
window.addEventListener("resize",function(){if(!menu.hidden)place()});
var q=P.label;P.label=function(){q();paint();if(!menu.hidden&&!menu.dataset.dirty)mark()};P.label();
P.margins=function(v){var o=P.get();if(typeof v==="number"){o.margin=v}else if(v&&typeof v==="object"){o.margin=3;o.mm={t:+v.t,b:+v.b,l:+v.l,r:+v.r}}o.marginSet=true;P.save();P.label();return P.marginCss()}})();

/* script[137] #amiyo-plv2-s1 (orig L5479) */
(function(){var A=window.AmiyoApp,P=window.PS;if(!A||!P)return;
var PL=window.PL={};
PL.$=function(i){return document.getElementById(i)};
PL.sheet=function(){return A.workbook.sheets[A.workbook.active]};
/* one undoable page-setup change: Ctrl+Z reverts it, then every button repaints */
PL.change=function(fn){var o=P.get();A.pushUndo();fn(o,PL.sheet());P.save();try{A.refreshUndoButtons()}catch(e){}P.label()};
var st=document.createElement("style");st.textContent="#plPageChip{display:none!important}";document.head.appendChild(st);
var b=PL.$("btnPageOrientation"),lab=b.closest(".ribbon-group").querySelector(".ribbon-group-label");
b.onclick=function(){PL.change(function(o){o.land=!o.land;o.landSet=true});P.toast("Orientation: "+(P.get().land?"Landscape":"Portrait")+". Print, PDF and Excel use it.")};
var q=P.label;P.label=function(){q();var o=P.get();lab.textContent="Page Setup · "+P.S[o.paper]+" "+(o.land?"Landscape":"Portrait")};P.label()})();

/* script[138] #amiyo-plv2-s2 (orig L5490) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!PL)return;
/* PDF uses exactly the margins shown on the button (Normal used to become 14 mm) */
P.pdfMargins=function(){var m=P.mm(),k=72/25.4,bt=Math.max(m.b*k,24);return{l:m.l*k,r:m.r*k,ty:m.t*k+14,gy:m.t*k+28,sy:m.t*k+42,at:m.t*k,ab:bt,fb:Math.max(8,bt/2)}};
/* centre on page */
var menu=PL.$("plMarginMenu"),lab=document.createElement("label");lab.style.cssText="flex-direction:row;align-items:center;gap:8px;font-size:13px;min-height:36px;margin:0 0 6px";
lab.innerHTML='<input type="checkbox" id="plCenter" style="width:18px;height:18px;min-height:0;padding:0"> Centre sheet on the page';
menu.insertBefore(lab,menu.querySelector(".pm-apply"));
var st=document.createElement("style");st.textContent="#plMarginMenu input[data-k]{width:100%;min-width:0;box-sizing:border-box}#plMarginMenu .pm-grid,#plMarginMenu .pm-grid label{min-width:0}#plMarginMenu .pm-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}";document.head.appendChild(st);
var ck=PL.$("plCenter");ck.onchange=function(){PL.change(function(o){o.center=ck.checked})};
var q=P.label;P.label=function(){q();ck.checked=!!P.get().center};P.label();
/* Excel (.xlsx) page setup */
var CODE={Letter:1,Tabloid:3,Legal:5,A3:8,A4:9,A5:11};
P.xlsx=function(sh){var o=sh&&sh.pageSetup;if(!o)return"";var m=P.mm(o),f=function(v){return(v/25.4).toFixed(4)},x="",po=(o.center?' horizontalCentered="1"':"")+(o.head?' headings="1"':"")+(o.grid?' gridLines="1"':"");
if(po)x+="<printOptions"+po+"/>";
x+='<pageMargins left="'+f(m.l)+'" right="'+f(m.r)+'" top="'+f(m.t)+'" bottom="'+f(m.b)+'" header="'+f(Math.min(m.t,8)/2)+'" footer="'+f(Math.min(m.b,8)/2)+'"/>';
x+='<pageSetup paperSize="'+(CODE[P.S[o.paper]]||9)+'" orientation="'+(o.land?"landscape":"portrait")+'"'+(o.bw?' blackAndWhite="1"':"")+(o.draft?' draft="1"':"")+'/>';
return x+(P.xlsxExtra?P.xlsxExtra(o,sh):"")}})();

/* script[139] #amiyo-plv2-s3 (orig L5508) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!PL)return;
P.S=["A4","Letter","Legal","A3","A5","Tabloid"];
var DIM=PL.DIM={A4:[210,297],Letter:[215.9,279.4],Legal:[215.9,355.6],A3:[297,420],A5:[148,210],Tabloid:[279.4,431.8]};
PL.page=function(o){o=o||P.get();var d=DIM[P.S[o.paper]]||DIM.A4;return o.land?[d[1],d[0]]:[d[0],d[1]]};
P.cssSize=function(o){var d=PL.page(o);return d[0]+"mm "+d[1]+"mm"};
P.pdfFormat=function(){var d=DIM[P.S[P.get().paper]]||DIM.A4;return[d[0]*72/25.4,d[1]*72/25.4]};
/* shared drop-down menu used by the Page Layout buttons */
var st=document.createElement("style");st.textContent="#plMenu{position:fixed;z-index:100050;background:var(--paper,#fff);color:var(--text,#182622);border:1.5px solid var(--line,#ccc);border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.28);padding:6px;min-width:230px;max-height:70vh;overflow:auto;font:13px system-ui,sans-serif}#plMenu[hidden]{display:none}#plMenu button{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;min-height:40px;padding:6px 10px;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer;text-align:left;font:inherit}#plMenu button:hover,#plMenu button:focus-visible{background:rgba(43,122,111,.15);outline:none}#plMenu button:focus-visible{outline:2px solid #2b7a6f}#plMenu button[aria-checked=true]{background:#2b7a6f;color:#fff}#plMenu button:disabled{opacity:.45;cursor:default}#plMenu small{opacity:.75;white-space:nowrap}@media (max-width:600px){#plMenu{left:8px!important;right:8px;top:auto!important;bottom:8px}}";document.head.appendChild(st);
var m=document.createElement("div");m.id="plMenu";m.hidden=true;m.setAttribute("role","menu");document.body.appendChild(m);var owner=null;
function close(back){if(m.hidden)return;m.hidden=true;owner.setAttribute("aria-expanded","false");if(back)owner.focus()}
PL.menu=function(btn,label,items){if(!m.hidden&&owner===btn){close(true);return}close(false);owner=btn;m.textContent="";m.setAttribute("aria-label",label);
items.forEach(function(it){var x=document.createElement("button");x.type="button";x.setAttribute("role",it.checked===undefined?"menuitem":"menuitemcheckbox");if(it.checked!==undefined)x.setAttribute("aria-checked",String(!!it.checked));x.disabled=!!it.disabled;var a=document.createElement("span");a.textContent=it.label;x.appendChild(a);if(it.sub){var z=document.createElement("small");z.textContent=it.sub;x.appendChild(z)}x.onclick=function(){close(true);it.fn()};m.appendChild(x)});
m.hidden=false;btn.setAttribute("aria-expanded","true");var r=btn.getBoundingClientRect();m.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-m.offsetHeight-8))+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+"px";
var f=m.querySelector('[aria-checked=true]')||m.querySelector("button:not(:disabled)");if(f)f.focus()};
m.addEventListener("keydown",function(e){var l=[].slice.call(m.querySelectorAll("button:not(:disabled)")),i=l.indexOf(document.activeElement),n=null;
if(e.key==="ArrowDown")n=(i+1)%l.length;else if(e.key==="ArrowUp")n=(i-1+l.length)%l.length;else if(e.key==="Home")n=0;else if(e.key==="End")n=l.length-1;else if(e.key==="Escape"||e.key==="Tab"){e.preventDefault();close(true)}
if(n!==null){e.preventDefault();l[n].focus()}e.stopPropagation()});
document.addEventListener("pointerdown",function(e){if(!m.hidden&&!m.contains(e.target)&&!owner.contains(e.target))close(false)},true);
window.addEventListener("resize",function(){close(false)});
var b=PL.$("btnPagePaperSize");b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");b.title="Choose paper size";
b.onclick=function(){PL.menu(b,"Paper size",P.S.map(function(n,i){var d=DIM[n];return{label:n,sub:d[0]+" × "+d[1]+" mm",checked:P.get().paper===i,fn:function(){if(P.get().paper===i)return;PL.change(function(o){o.paper=i});P.toast("Paper size: "+n)}}}))};
P.label()})();

/* script[140] #amiyo-plv2-s4 (orig L5531) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!PL)return;
var col=PL.col=function(c){var s="";for(c++;c>0;c=Math.floor((c-1)/26))s=String.fromCharCode(65+(c-1)%26)+s;return s};
PL.ref=function(id){var m=/^([A-Z]+)(\d+)$/.exec(id),c=0,i;for(i=0;i<m[1].length;i++)c=c*26+m[1].charCodeAt(i)-64;return{c:c-1,r:+m[2]-1}};
var nm=PL.areaName=function(a){var x=col(a.c1)+(a.r1+1),y=col(a.c2)+(a.r2+1);return x===y?x:x+":"+y};
P.shift=function(sh,kind,at,delta,box){if(!sh)return;if(sh.printArea){var b=box(sh.printArea,kind,at,delta);if(b)sh.printArea=b;else delete sh.printArea}
var o=sh.pageSetup;if(!o)return;var k=kind==="row"?"breaks":"cbreaks",l=o[k];if(!l)return;
o[k]=l.map(function(i){if(delta>0)return i>=at?i+delta:i;var end=at-delta-1;return i<at?i:i>end?i+delta:at}).filter(function(i,n,a){return i>0&&a.indexOf(i)===n})};
P.xlsxNames=function(wb,names,esc,q){return wb.order.map(function(n,i){var o=wb.sheets[n].pageSetup,t=o&&o.titles?'<definedName name="_xlnm.Print_Titles" localSheetId="'+i+'">'+esc(q(names[i])+"!$1:$"+(+o.titles))+"</definedName>":"",a=wb.sheets[n].printArea;if(!a)return t;return t+'<definedName name="_xlnm.Print_Area" localSheetId="'+i+'">'+esc(q(names[i])+"!$"+col(a.c1)+"$"+(a.r1+1)+":$"+col(a.c2)+"$"+(a.r2+1))+"</definedName>"}).join("")};
/* dashed outline of the print area on the grid */
var st=document.createElement("style");st.textContent="td.cell[data-pl]{--pt:transparent;--pb:transparent;--pl:transparent;--pr:transparent;background-image:linear-gradient(90deg,var(--pt) 60%,transparent 40%),linear-gradient(90deg,var(--pb) 60%,transparent 40%),linear-gradient(var(--pl) 60%,transparent 40%),linear-gradient(var(--pr) 60%,transparent 40%)!important;background-size:8px 2px,8px 2px,2px 8px,2px 8px!important;background-position:0 0,0 100%,0 0,100% 0!important;background-repeat:repeat-x,repeat-x,repeat-y,repeat-y!important}td.cell[data-pl~=at]{--pt:#0f766e}td.cell[data-pl~=ab]{--pb:#0f766e}td.cell[data-pl~=al]{--pl:#0f766e}td.cell[data-pl~=ar]{--pr:#0f766e}";document.head.appendChild(st);
PL.marks=[function(c,r){var a=PL.sheet().printArea;if(!a||c<a.c1||c>a.c2||r<a.r1||r>a.r2)return"";return(r===a.r1?"at ":"")+(r===a.r2?"ab ":"")+(c===a.c1?"al ":"")+(c===a.c2?"ar ":"")}];
var pend=false;PL.paintGrid=function(){clearTimeout(PL.__t);PL.__t=setTimeout(function(){PL.__t=0;PL.__paintGrid()},300)};PL.__paintGrid=function(){pend=false;if(PL.prepare)PL.prepare();var __pa=null,__ps=null;try{var __sh=PL.sheet();__pa=__sh.printArea;__ps=__sh.pageSetup}catch(e){}var __hasPg=!!(__ps&&(__ps.showPages||(__ps.breaks&&__ps.breaks.length)||(__ps.cbreaks&&__ps.cbreaks.length)));if(!__pa&&!__hasPg&&!PL.__had)return;PL.__had=!!(__pa||__hasPg);var f=PL.marks;document.querySelectorAll("td.cell[data-id]").forEach(function(td){var p=PL.ref(td.getAttribute("data-id")),v="";f.forEach(function(fn){v+=fn(p.c,p.r)});v=v.trim();if(v){if(td.getAttribute("data-pl")!==v)td.setAttribute("data-pl",v)}else if(td.hasAttribute("data-pl"))td.removeAttribute("data-pl")})};
PL.queue=function(){if(!pend){pend=true;requestAnimationFrame(PL.paintGrid)}};
window.__AmiyoGridHooks=window.__AmiyoGridHooks||[];window.__AmiyoGridHooks.push(function(){var sh=PL.sheet&&PL.sheet();if(PL.__had||(sh&&(sh.printArea||(sh.pageSetup&&(sh.pageSetup.showPages||(sh.pageSetup.breaks&&sh.pageSetup.breaks.length)||(sh.pageSetup.cbreaks&&sh.pageSetup.cbreaks.length))))))PL.queue()});
var b=PL.$("btnSetPrintArea");
b.onclick=function(){var g=A.range,x=PL.ref(g[0]),y=PL.ref(g[1]||g[0]),a={c1:Math.min(x.c,y.c),r1:Math.min(x.r,y.r),c2:Math.max(x.c,y.c),r2:Math.max(x.r,y.r)};
PL.change(function(o,sh){sh.printArea=a});P.toast("Print area: "+nm(a)+(a.c1===a.c2&&a.r1===a.r2?" (one cell). Drag over more cells and press again to widen it.":". Print, PDF and Excel use it."))};
var q=P.label;P.label=function(){q();var a=PL.sheet().printArea;b.textContent="🖨️ "+(a?"Print Area: "+nm(a):"Set Print Area");b.classList.toggle("active",!!a);b.title=a?"Print area is "+nm(a)+". Select other cells and click to change it.":"Set the selected cells as the print area";b.setAttribute("aria-label",b.title);PL.queue()};
/* the area can also change without a page-setup change (insert/delete rows, sheet switch) */
var seen,_wt=0;function watch(){var sh=PL.sheet(),k=A.workbook.active+JSON.stringify(sh.printArea||0);if(k!==seen){seen=k;P.label()}else if(sh.pageSetup&&(sh.pageSetup.showPages||(sh.pageSetup.breaks||[]).length||(sh.pageSetup.cbreaks||[]).length))PL.queue()}["click","keyup","touchend","change"].forEach(function(ev){document.addEventListener(ev,function(e){if(e&&e.target&&e.target.closest&&e.target.closest("#gridWrap tbody,#formulaBar"))return;clearTimeout(_wt);_wt=setTimeout(watch,90)},true)});PL.watch=watch;P.label()})();

/* script[141] #amiyo-plv2-s5 (orig L5552) */
(function(){var P=window.PS,PL=window.PL;if(!PL)return;var b=PL.$("btnClearPrintArea");
var st=document.createElement("style");st.textContent="#btnClearPrintArea[aria-disabled=true]{opacity:.45}";document.head.appendChild(st);
b.onclick=function(){var a=PL.sheet().printArea;if(!a){P.toast("No print area is set, so the whole sheet prints.");return}
PL.change(function(o,sh){delete sh.printArea});P.toast("Print area "+PL.areaName(a)+" cleared. Press Ctrl+Z to bring it back.")};
var q=P.label;P.label=function(){q();var a=PL.sheet().printArea;b.setAttribute("aria-disabled",String(!a));b.title=a?"Clear the print area "+PL.areaName(a):"No print area is set";b.setAttribute("aria-label","Clear Area. "+b.title)};P.label()})();

/* script[142] #amiyo-plv2-s6 (orig L5558) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!PL)return;var col=PL.col,HW=42,HH=22,MM=96/25.4;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return"&#"+c.charCodeAt(0)+";"})}
P.pdfTable=function(d,o,rowNos){var set=P.get(),br=set.breaks||[],cuts=[0],i,head=set.head!==false,top=0;while(top<(+set.titles||0)&&rowNos[top]===top+1)top++;var strip=function(r){return head?r:r.slice(1)};var hd=head?o.head.slice():[];if(top){o.body.slice(0,top).forEach(function(x){hd.push(strip(x))});o.body=o.body.slice(top);rowNos=rowNos.slice(top)}o.head=hd;o.body=o.body.map(strip);o.showHead=hd.length?"everyPage":false;for(i=1;i<rowNos.length;i++){var a=rowNos[i-1]-1,z=rowNos[i]-1;if(br.some(function(x){return x>a&&x<=z}))cuts.push(i)}cuts.push(rowNos.length);
for(i=0;i<cuts.length-1;i++){var part={};for(var k in o)part[k]=o[k];part.body=o.body.slice(cuts[i],cuts[i+1]);if(i){d.addPage();part.startY=o.margin.top}d.autoTable(part)}};
/* what is on the sheet */
PL.area=function(){var s=PL.sheet();if(s.printArea)return s.printArea;var c2=-1,r2=-1;Object.keys(s.cells).forEach(function(k){var v=s.cells[k],f=v&&v.fmt;if(!v||((v.raw===""||v.raw==null)&&!(f&&(f.bg||f.bd||f.border))))return;var p=PL.ref(k);c2=Math.max(c2,p.c);r2=Math.max(r2,p.r)});(s.merges||[]).forEach(function(m){if(m.c1<=c2&&m.r1<=r2){c2=Math.max(c2,m.c2);r2=Math.max(r2,m.r2)}});return r2<0?null:{c1:0,r1:0,c2:c2,r2:r2}};
function hidden(){var rows={},cols={};(window.__tbHid||[]).forEach(function(r){rows[r]=1});document.querySelectorAll("th.rowhead").forEach(function(th){if(th.parentNode.style.display==="none")rows[th.getAttribute("data-row")]=1});document.querySelectorAll("th.colhead").forEach(function(th){if(th.style.display==="none")cols[th.getAttribute("data-col")]=1});return{rows:rows,cols:cols}}
PL.width=function(c){return+(PL.sheet().colWidths||{})[c]||75};
PL.height=function(r){return+(PL.sheet().rowHeights||{})[r]||26};
function groups(from,to,hid,size,room,breaks){var out=[],cur=[],used=0;for(var i=from;i<=to;i++){if(hid[i])continue;var z=size(i),man=breaks.some(function(b){return b===i});if(!man&&cur.length)man=breaks.some(function(b){return b>cur[cur.length-1]&&b<=i});if(cur.length&&(man||used+z>room+.5)){out.push({list:cur,manual:man});cur=[];used=0}cur.push(i);used+=z}if(cur.length)out.push({list:cur});for(var n=out.length-1;n>0;n--)out[n].manual=!!out[n-1].manual;if(out.length)out[0].manual=false;return out}
/* opts.scale < 1 shrinks the sheet so more fits on a page */
PL.paginate=function(opts){opts=opts||{};var o=P.get(),a=PL.area();if(!a)return null;var pg=PL.page(o),m=P.mm(o),W=(pg[0]-m.l-m.r)*MM,H=(pg[1]-m.t-m.b)*MM-2,k=opts.scale||(PL.scale?PL.scale():1),h=hidden();
var cols=groups(a.c1,a.c2,h.cols,PL.width,W/k-(o.head?HW:0)-2,o.fit?[]:o.cbreaks||[]),rows=groups(a.r1,a.r2,h.rows,PL.height,H/k-(o.head?HH:0)-(o.fit==="page"?PL.th(o,a.r1):PL.th(o,1e9)),o.fit==="page"?[]:o.breaks||[]);
return{area:a,cols:cols,rows:rows,W:W,H:H,pageMm:pg,margins:m,scale:k}};
/* cell appearance: what is on screen when the cell is drawn, else the stored format */
function cellStyle(id,borderDefault){var c=PL.sheet().cells[id],f=c&&c.fmt||{},td=document.querySelector('td.cell[data-id="'+id+'"]'),i=td&&td.querySelector(".inner"),y=i&&i.style,st=[];
var bg=(td&&td.style.background)||f.bg||"",ink=(y&&y.color)||f.color||(f.bg&&window.__autoInk?window.__autoInk(f.bg):"");
if(bg)st.push("background:"+bg);if(ink)st.push("color:"+ink);if((y&&+y.fontWeight>=600)||f.bold)st.push("font-weight:700");if((y&&y.fontStyle==="italic")||f.italic)st.push("font-style:italic");
var dec=[f.underline?"underline":"",f.strike?"line-through":""].join(" ").trim()||(y&&y.textDecoration)||"";if(dec&&dec!=="none")st.push("text-decoration:"+dec);
if(f.font)st.push("font-family:"+f.font);if(+f.size>0)st.push("font-size:"+f.size+"pt");
var b=f.bd||{};[["t","top"],["r","right"],["b","bottom"],["l","left"]].forEach(function(e){var v=b[e[0]];if(!v&&e[0]==="b"&&f.borderBottom)v="thin|#000000";if(!v&&f.border)v="thin|#000000";if(!v)return;var p=String(v).split("|"),ln={thin:"1px solid",medium:"2px solid",thick:"3px solid",dashed:"1px dashed",dotted:"1px dotted",double:"3px double"}[p[0]]||"1px solid";st.push("border-"+e[1]+":"+ln+" "+(p[1]||"#000"))});
return st.join(";").replace(/"/g,"'").replace(/[<>]/g,"")}
function inner(id,h){var c=PL.sheet().cells[id],f=c&&c.fmt||{},td=document.querySelector('td.cell[data-id="'+id+'"]'),svg=td&&td.querySelector(".inner svg"),html=svg?td.querySelector(".inner").innerHTML:esc(A.text(id));
var al=f.align==="center"?"center":f.align==="right"?"flex-end":"flex-start",v=f.valign==="top"?"flex-start":f.valign==="bottom"?"flex-end":"center",wrap=f.wrap||f.wrapText;
return'<div style="height:'+(h-1)+"px;justify-content:"+al+";align-items:"+v+(wrap?";white-space:pre-wrap;word-break:break-word":"")+(+f.indent?";padding-left:"+(5+f.indent*9)+"px":"")+'"><span>'+html+"</span></div>"}
function table(o,rg,cg,merges){var cs=cg.list,rs=PL.tr(o,rg.list[0]).concat(rg.list),w=(o.head?HW:0),t="<colgroup>"+(o.head?'<col style="width:'+HW+'px">':"");cs.forEach(function(c){w+=PL.width(c);t+='<col style="width:'+PL.width(c)+'px">'});t+="</colgroup>";
if(o.head){t+='<tr style="height:'+HH+'px"><th></th>';cs.forEach(function(c){t+="<th>"+col(c)+"</th>"});t+="</tr>"}
rs.forEach(function(r){var h=PL.height(r);t+='<tr style="height:'+h+'px">';if(o.head)t+="<th>"+(r+1)+"</th>";
cs.forEach(function(c){var mg=null,i;for(i=0;i<merges.length;i++){var x=merges[i];if(c>=x.c1&&c<=x.c2&&r>=x.r1&&r<=x.r2){mg=x;break}}var id=col(c)+(r+1),span="",hh=h;
if(mg){var mc=cs.filter(function(k){return k>=mg.c1&&k<=mg.c2}),mr=rs.filter(function(k){return k>=mg.r1&&k<=mg.r2});if(mc[0]!==c||mr[0]!==r)return;id=col(mg.c1)+(mg.r1+1);if(mc.length>1)span+=' colspan="'+mc.length+'"';if(mr.length>1){span+=' rowspan="'+mr.length+'"';hh=mr.reduce(function(n,k){return n+PL.height(k)},0)}}
t+="<td"+span+' style="'+cellStyle(id)+'">'+inner(id,hh)+"</td>"});t+="</tr>"});
return'<table style="width:'+w+'px">'+t+"</table>"}
PL.expandHf=function(tpl,pg,tot,shName){if(!tpl)return"";var d=new Date(),p2=function(n){return(n<10?"0":"")+n};var dt=d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),tm=p2(d.getHours())+":"+p2(d.getMinutes());var fn=(A.workbook&&A.workbook.title)||"SheetOmega.xlsx";return String(tpl).replace(/&\[Page\]/gi,String(pg)).replace(/&\[Pages\]/gi,String(tot)).replace(/&\[Date\]/gi,dt).replace(/&\[Time\]/gi,tm).replace(/&\[File\]/gi,fn).replace(/&\[(Sheet|Tab)\]/gi,String(shName||A.workbook.active||"Sheet1"))};
PL.hfToXl=function(obj){if(!obj||(!obj.l&&!obj.c&&!obj.r))return"";var cv=function(s){return String(s||"").replace(/&\[Page\]/gi,"&P").replace(/&\[Pages\]/gi,"&N").replace(/&\[Date\]/gi,"&D").replace(/&\[Time\]/gi,"&T").replace(/&\[File\]/gi,"&F").replace(/&\[(Sheet|Tab)\]/gi,"&A")};return(obj.l?"&L"+cv(obj.l):"")+(obj.c?"&C"+cv(obj.c):"")+(obj.r?"&R"+cv(obj.r):"")};
PL.build=function(opts){var o=P.get(),p=PL.paginate(opts);if(!p)return null;var merges=PL.sheet().merges||[],rawPages=[];
p.cols.forEach(function(cg){p.rows.forEach(function(rg){var tb=table(o,rg,cg,merges);if(p.scale<1){var w=(o.head?HW:0)+1,h=(o.head?HH:0)+1;cg.list.forEach(function(c){w+=PL.width(c)});rg.list.forEach(function(r){h+=PL.height(r)});h+=PL.th(o,rg.list[0]);tb='<div class="z" style="position:relative;overflow:hidden;width:'+Math.ceil(w*p.scale)+"px;height:"+Math.ceil(h*p.scale)+"px"+(o.center?";margin:0 auto":"")+'"><div style="position:absolute;left:0;top:0;width:'+w+"px;transform-origin:0 0;transform:scale("+p.scale+')">'+tb+"</div></div>"}rawPages.push(tb)})});
var totP=rawPages.length,shN=A.workbook.active,pages=rawPages.map(function(tb,idx){var pgN=idx+1;var hd=o.header&&(o.header.l||o.header.c||o.header.r)?'<div class="pg-hf pg-head"><span>'+esc(PL.expandHf(o.header.l,pgN,totP,shN))+'</span><span>'+esc(PL.expandHf(o.header.c,pgN,totP,shN))+'</span><span>'+esc(PL.expandHf(o.header.r,pgN,totP,shN))+"</span></div>":"";var ft=o.footer&&(o.footer.l||o.footer.c||o.footer.r)?'<div class="pg-hf pg-foot"><span>'+esc(PL.expandHf(o.footer.l,pgN,totP,shN))+'</span><span>'+esc(PL.expandHf(o.footer.c,pgN,totP,shN))+'</span><span>'+esc(PL.expandHf(o.footer.r,pgN,totP,shN))+"</span></div>":"";var wm=o.watermark?'<div class="pg-wm">'+esc(o.watermark)+"</div>":"";return'<div class="pg'+(o.bw?" pg-bw":"")+(o.draft?" pg-draft":"")+'">'+wm+hd+tb+ft+"</div>"});
var line=o.grid?"1px solid #999":"0 solid transparent";
var css="@page{size:"+P.cssSize(o)+";margin:"+P.marginCss(o)+"}html,body{margin:0;padding:0}body{font:12.5px 'IBM Plex Mono',Consolas,Menlo,monospace;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg{position:relative}table{border-collapse:collapse;table-layout:fixed"+(o.center?";margin:0 auto":"")+"}td,th{padding:0;border:"+line+";overflow:hidden;box-sizing:border-box}th{background:#eee;font-weight:600;font-size:11px;border:1px solid "+(o.grid?"#999":"#ccc")+"}td div{display:flex;overflow:hidden;padding:0 5px;white-space:pre;box-sizing:border-box}td div span{min-width:0}.pg-hf{display:flex;justify-content:space-between;font-size:10px;color:#475569;padding:3px 2px}.pg-head{border-bottom:1px solid #e2e8f0;margin-bottom:6px}.pg-foot{border-top:1px solid #e2e8f0;margin-top:6px}.pg-wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:800;letter-spacing:6px;color:rgba(100,116,139,0.16);transform:rotate(-32deg);pointer-events:none;z-index:5;white-space:nowrap}.pg-bw{filter:grayscale(100%) contrast(1.12)}.pg-draft td,.pg-draft th{background:transparent!important;background-image:none!important}.pg-draft img{display:none!important}.pg+.pg{break-before:page}";
return{pages:pages,css:css,info:p,html:"<!DOCTYPE html><html><head><meta charset=utf-8><title>"+esc(A.workbook.active)+"</title><style>"+css+"</style></head><body>"+pages.join("")+"</body></html>"}};
P.html=function(opts){var x=PL.build(opts);return x?x.html:null};
P.xlsxExtra=function(o){var x="";[["rowBreaks",o.breaks,16383],["colBreaks",o.cbreaks,1048575]].forEach(function(e){var l=(e[1]||[]).slice().sort(function(a,b){return a-b});if(l.length)x+="<"+e[0]+' count="'+l.length+'" manualBreakCount="'+l.length+'">'+l.map(function(i){return'<brk id="'+i+'" max="'+e[2]+'" man="1"/>'}).join("")+"</"+e[0]+">"});var hl=PL.hfToXl(o.header),fl=PL.hfToXl(o.footer);if(hl||fl)x+="<headerFooter>"+(hl?"<oddHeader>"+esc(hl)+"</oddHeader>":"")+(fl?"<oddFooter>"+esc(fl)+"</oddFooter>":"")+"</headerFooter>";return x};
P.setHeaderFooter=function(cfg){cfg=cfg||{};PL.change(function(o){o.header={l:cfg.hl||"",c:cfg.hc||"",r:cfg.hr||""};o.footer={l:cfg.fl||"",c:cfg.fc||"",r:cfg.fr||""}});return P.get().header};
P.setWatermark=function(txt){PL.change(function(o){o.watermark=String(txt||"").trim()});return P.get().watermark};
P.setPrintMode=function(m){m=m||{};PL.change(function(o){if(m.bw!==void 0)o.bw=!!m.bw;if(m.draft!==void 0)o.draft=!!m.draft});return{bw:!!P.get().bw,draft:!!P.get().draft}};
P.openPageExtras=function(){var old=document.getElementById("plExtrasModal");if(old)old.remove();var o=P.get(),hd=o.header||{},ft=o.footer||{};var ov=document.createElement("div");ov.id="plExtrasModal";ov.className="modal-overlay";ov.style.display="flex";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Headers, Footers and Print Modes");ov.innerHTML='<div class="modal-dialog" style="max-width:540px;"><div class="modal-head"><span class="modal-title">🧾 Headers, Footers &amp; Print Modes</span><button type="button" class="modal-close" id="plExClose">×</button></div><div class="modal-body" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;"><div>Tokens: <code>&amp;[Page]</code> <code>&amp;[Pages]</code> <code>&amp;[Date]</code> <code>&amp;[Time]</code> <code>&amp;[File]</code> <code>&amp;[Sheet]</code></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;"><label>Header Left<input id="plHl" type="text" placeholder="e.g. &[Sheet]"></label><label>Header Center<input id="plHc" type="text" placeholder="e.g. Report"></label><label>Header Right<input id="plHr" type="text" placeholder="e.g. &[Date]"></label></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;"><label>Footer Left<input id="plFl" type="text" placeholder="e.g. &[File]"></label><label>Footer Center<input id="plFc" type="text" placeholder="Page &[Page] of &[Pages]"></label><label>Footer Right<input id="plFr" type="text" placeholder="e.g. &[Time]"></label></div><label>Diagonal Watermark<input id="plWm" type="text" placeholder="e.g. CONFIDENTIAL or DRAFT"></label><div style="display:flex;gap:16px;"><label style="display:flex;align-items:center;gap:6px;"><input id="plBw" type="checkbox"> Black &amp; White Print</label><label style="display:flex;align-items:center;gap:6px;"><input id="plDr" type="checkbox"> Draft Quality (No fills)</label></div></div><div class="modal-foot" style="display:flex;gap:8px;justify-content:flex-end;"><button type="button" class="tb-btn" id="plExCancel">Cancel</button><button type="button" class="tb-btn primary" id="plExSave">Save &amp; Apply</button></div></div>';document.body.appendChild(ov);var $=function(id){return ov.querySelector("#"+id)};$("plHl").value=hd.l||"";$("plHc").value=hd.c||"";$("plHr").value=hd.r||"";$("plFl").value=ft.l||"";$("plFc").value=ft.c||"";$("plFr").value=ft.r||"";$("plWm").value=o.watermark||"";$("plBw").checked=!!o.bw;$("plDr").checked=!!o.draft;var cl=function(){ov.remove()};$("plExClose").onclick=cl;$("plExCancel").onclick=cl;$("plExSave").onclick=function(){PL.change(function(o2){o2.header={l:$("plHl").value,c:$("plHc").value,r:$("plHr").value};o2.footer={l:$("plFl").value,c:$("plFc").value,r:$("plFr").value};o2.watermark=$("plWm").value.trim();o2.bw=$("plBw").checked;o2.draft=$("plDr").checked});P.toast("Updated print headers, watermark & modes.");cl()}};
var _btnHf=document.getElementById("btnPageHeaderFooter");if(_btnHf)_btnHf.onclick=P.openPageExtras;
/* lines on the grid: blue = your breaks, grey = automatic page edges */
var st=document.createElement("style");st.textContent="td.cell[data-pl~=mt]{--pt:#1d4ed8}td.cell[data-pl~=ml]{--pl:#1d4ed8}td.cell[data-pl~=gt]{--pt:#8b8b8b}td.cell[data-pl~=gl]{--pl:#8b8b8b}";document.head.appendChild(st);
var cache=null;PL.prepare=function(){cache=null;var s=PL.sheet(),o=s.pageSetup;if(!o)return;var br=o.breaks||[],cb=o.cbreaks||[];if(!o.showPages&&!br.length&&!cb.length)return;cache={mr:{},mc:{},ar:{},ac:{}};br.forEach(function(r){cache.mr[r]=1});cb.forEach(function(c){cache.mc[c]=1});if(!o.showPages)return;var p=PL.paginate({scale:PL.scale?PL.scale():1});if(!p)return;cache.a=p.area;p.rows.slice(1).forEach(function(g){cache.ar[g.list[0]]=1});p.cols.slice(1).forEach(function(g){cache.ac[g.list[0]]=1})};
PL.marks.push(function(c,r){if(!cache)return"";var a=cache.a,inA=a&&c>=a.c1&&c<=a.c2&&r>=a.r1&&r<=a.r2,v="";if(cache.mr[r])v+="mt ";else if(inA&&cache.ar[r])v+="gt ";if(cache.mc[c])v+="ml ";else if(inA&&cache.ac[c])v+="gl ";return v});
var _puT=0;document.addEventListener("pointerup",function(){var sh=PL.sheet&&PL.sheet();if(!PL.__had&&!(sh&&(sh.printArea||(sh.pageSetup&&(sh.pageSetup.showPages||(sh.pageSetup.breaks&&sh.pageSetup.breaks.length)||(sh.pageSetup.cbreaks&&sh.pageSetup.cbreaks.length))))))return;clearTimeout(_puT);_puT=setTimeout(PL.queue,120)},true);
var b=PL.$("btnPageBreaks");b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");
function toggle(key,i,what){var o=P.get(),has=(o[key]||[]).indexOf(i)>-1;PL.change(function(o2){var l=o2[key]||(o2[key]=[]),n=l.indexOf(i);if(n>-1)l.splice(n,1);else l.push(i)});P.toast(has?"Page break removed "+what:"New page starts "+what)}
b.onclick=function(){var o=P.get(),g=A.range,x=PL.ref(g[0]),y=PL.ref(g[1]||g[0]),r=Math.min(x.r,y.r),c=Math.min(x.c,y.c),n=(o.breaks||[]).length+(o.cbreaks||[]).length,p=PL.paginate({scale:PL.scale?PL.scale():1});
var hr=(o.breaks||[]).indexOf(r)>-1,hc=(o.cbreaks||[]).indexOf(c)>-1;
PL.menu(b,"Page breaks",[{label:hr?"Remove row break above row "+(r+1):"Insert row break above row "+(r+1),disabled:r===0,sub:r===0?"pick a lower cell":"",fn:function(){toggle("breaks",r,"above row "+(r+1))}},
{label:hc?"Remove column break left of "+col(c):"Insert column break left of "+col(c),disabled:c===0,sub:c===0?"pick a cell further right":"",fn:function(){toggle("cbreaks",c,"left of column "+col(c))}},
{label:"Remove all page breaks",sub:String(n),disabled:!n,fn:function(){PL.change(function(o2){o2.breaks=[];o2.cbreaks=[]});P.toast("All page breaks removed.")}},
{label:"Show page lines on screen",sub:p?p.rows.length*p.cols.length+" page"+(p.rows.length*p.cols.length>1?"s":""):"empty sheet",checked:!!o.showPages,fn:function(){PL.change(function(o2){o2.showPages=!o2.showPages})}}])};
var q=P.label;P.label=function(){q();var o=P.get(),n=(o.breaks||[]).length+(o.cbreaks||[]).length;b.textContent="✂ Breaks"+(n?" ("+n+")":"");b.classList.toggle("active",!!(n||o.showPages));b.title="Page breaks: insert, remove or show page lines";b.setAttribute("aria-label",b.textContent+". "+b.title);PL.queue()};P.label()})();

/* script[143] #amiyo-plv2-s7 (orig L5612) */
(function(){var P=window.PS,PL=window.PL;if(!PL)return;var b=PL.$("btnPrintGridlinesToggle");
b.onclick=function(){PL.change(function(o){o.grid=!o.grid});P.toast(P.get().grid?"Gridlines will print.":"Gridlines will not print. Cell borders and fills still do.")};
var q=P.label;P.label=function(){q();b.title=(P.get().grid?"Gridlines are printed":"Gridlines are not printed")+" (Print, PDF and Excel). Click to switch.";b.setAttribute("aria-label",b.textContent+". "+b.title)};P.label()})();

/* script[144] #amiyo-plv2-s8 (orig L5616) */
(function(){var P=window.PS,PL=window.PL;if(!PL)return;var b=PL.$("btnPrintHeadingsToggle");
b.onclick=function(){PL.change(function(o){o.head=!o.head});P.toast(P.get().head?"Column letters and row numbers will print.":"Column letters and row numbers will not print.")};
var t=document.createElement("button");t.type="button";t.className="tb-btn";t.id="btnPrintTitles";b.parentNode.insertBefore(t,b.nextSibling);
t.onclick=function(){PL.change(function(o){o.titles=!o.titles});P.toast(P.get().titles?"Row 1 will repeat at the top of every page.":"Row 1 prints only once.")};
var q=P.label;P.label=function(){q();var o=P.get();t.textContent="📌 Repeat Row 1: "+(o.titles?"On":"Off");t.classList.toggle("active",!!o.titles);t.setAttribute("aria-pressed",String(!!o.titles));t.title="Print row 1 (your header row) at the top of every page";t.setAttribute("aria-label",t.textContent+". "+t.title);
b.title="Print the column letters and row numbers";b.setAttribute("aria-label",b.textContent+". "+b.title)};P.label()})();

/* script[145] #amiyo-plv2-s9 (orig L5623) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!PL)return;var MM=96/25.4;
PL.scale=function(){var o=P.get();if(!o.fit)return 1;var a=PL.area();if(!a)return 1;var pg=PL.page(o),m=P.mm(o),W=(pg[0]-m.l-m.r)*MM,H=(pg[1]-m.t-m.b)*MM-2,w=o.head?42:0,h=(o.head?22:0),i;for(i=a.c1;i<=a.c2;i++)w+=PL.width(i);var k=Math.min(1,W/(w+3));if(o.fit==="page"){for(i=a.r1;i<=a.r2;i++)h+=PL.height(i);h+=PL.th(o,a.r1);k=Math.min(k,H/(h+3))}return k<1?Math.max(.1,Math.floor(k*995)/1000):1};
var extra=P.xlsxExtra;P.xlsxExtra=function(o,sh){return extra?extra(o,sh):""};
/* Excel gets the same shrink factor */
var xl=P.xlsx;P.xlsx=function(sh){var x=xl(sh),o=sh&&sh.pageSetup;if(o&&o.fit){var was=A.workbook.active,name=A.workbook.order.filter(function(n){return A.workbook.sheets[n]===sh})[0];if(name){A.workbook.active=name;var k=PL.scale();A.workbook.active=was;x=x.replace('<pageSetup ','<pageSetup scale="'+Math.max(10,Math.round(k*100))+'" ')}}return x};
var st=document.createElement("style");st.textContent="#plPreview{position:fixed;inset:0;z-index:100040;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:13px system-ui,sans-serif}#plPreview[hidden]{display:none}#plPreview .pv{background:var(--paper,#fff);color:var(--text,#182622);width:min(1000px,96vw);height:92vh;border-radius:12px;display:flex;flex-direction:column;overflow:hidden}#plPreview .pv-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line,#ccc)}#plPreview h2{font-size:15px;margin:0;flex:1 1 200px}#plPreview h2 small{display:block;font-weight:400;opacity:.75;font-size:12px}#plPreview select,#plPreview button{min-height:40px;padding:0 12px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit;cursor:pointer}#plPreview option{color:#111}#plPreview .pv-main{background:#2b7a6f;color:#fff;border-color:#2b7a6f;font-weight:700}#plPreview :focus-visible{outline:3px solid #2b7a6f;outline-offset:1px}#plPreview .pv-note{padding:6px 12px;background:rgba(217,119,6,.15)}#plPreview .pv-note:empty{display:none}#plPreview iframe{flex:1;border:0;width:100%;background:#777}@media (max-width:600px){#plPreview .pv{width:100vw;height:100%;border-radius:0}}";document.head.appendChild(st);
var d=document.createElement("div");d.id="plPreview";d.hidden=true;d.innerHTML='<div class="pv" role="dialog" aria-modal="true" aria-labelledby="pvTitle"><div class="pv-bar"><h2 id="pvTitle">Print preview<small id="pvInfo" aria-live="polite"></small></h2><select id="pvFit" aria-label="Scaling"><option value="">Actual size</option><option value="width">Fit all columns on one page</option><option value="page">Fit sheet on one page</option></select><button type="button" id="pvPrint" class="pv-main">🖨️ Print</button><button type="button" id="pvSave">Save HTML</button><button type="button" id="pvClose">Close</button></div><div class="pv-note" id="pvNote"></div><iframe id="pvFrame" title="Pages"></iframe></div>';
document.body.appendChild(d);var frame=PL.$("pvFrame"),sel=PL.$("pvFit"),back=null,cur=null;
function draw(){var b=PL.build();if(!b)return false;cur=b;var o=P.get(),pg=b.info.pageMm,m=b.info.margins,n=b.pages.length,wpx=pg[0]*MM+32,z=Math.min(1,(frame.clientWidth||900)/wpx);
var screen="@media screen{html{background:#777;zoom:"+z.toFixed(3)+"}body{padding:8px 0}.pg{box-sizing:border-box;width:"+pg[0]+"mm;height:"+pg[1]+"mm;overflow:hidden;background:#fff;margin:12px auto;padding:"+m.t+"mm "+m.r+"mm "+m.b+"mm "+m.l+"mm;box-shadow:0 4px 14px rgba(0,0,0,.4)}}";
frame.srcdoc=b.html.replace("</style>",screen+"</style>");
PL.$("pvInfo").textContent=n+" page"+(n>1?"s":"")+" · "+P.S[o.paper]+" "+(o.land?"Landscape":"Portrait")+" · "+Math.round(b.info.scale*100)+"%"+(+o.titles?" · repeats "+(+o.titles)+" row(s)":"")+(PL.sheet().printArea?" · print area":"");sel.value=o.fit||"";return true}
P.preview=function(note){P.get();if(!PL.area()){P.toast("Nothing to print yet. Type something first.");return false}if(d.hidden)back=document.activeElement;d.hidden=false;PL.$("pvNote").textContent=typeof note==="string"?note:"";draw();PL.$("pvPrint").focus();return true};
function close(){if(d.hidden)return;d.hidden=true;frame.srcdoc="";if(back&&back.focus)back.focus()}
sel.onchange=function(){var v=sel.value;PL.change(function(o){o.fit=v});draw()};
PL.$("pvClose").onclick=close;
PL.$("pvPrint").onclick=function(){try{frame.contentWindow.focus();frame.contentWindow.print()}catch(e){P.toast("Printing is blocked here. Press Save HTML, open that file and print it.")}};
PL.$("pvSave").onclick=function(){if(!cur)return;var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([cur.html],{type:"text/html;charset=utf-8"}));a.download=A.workbook.active.replace(/[^\w\u0080-￿-]+/g,"_")+"_print.html";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)};
d.addEventListener("keydown",function(e){if(e.key==="Escape")close();else if(e.key==="Tab"){var l=[].slice.call(d.querySelectorAll("select,button")),i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?l.length-1:1))%l.length].focus()}e.stopPropagation()});
d.addEventListener("pointerdown",function(e){if(e.target===d)close()});
var b=PL.$("btnPrintPreviewQuick");b.onclick=function(){P.preview()};
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==="p"||e.key==="P")){e.preventDefault();e.stopImmediatePropagation();if(d.hidden)P.preview()}},true);
var q=P.label;P.label=function(){q();b.title="Print preview (Ctrl+P)";b.setAttribute("aria-label",b.textContent.trim()+". "+b.title);PL.queue()};P.label()})();

/* script[146] #amiyo-plv3-s1-js (orig L5661) */
(function(){var sh=document.getElementById("shelfPageLayout");if(!sh)return;
sh.setAttribute("role","toolbar");sh.setAttribute("aria-label","Page Layout");
sh.querySelectorAll(".ribbon-group").forEach(function(g){var l=g.querySelector(".ribbon-group-label");g.setAttribute("role","group");if(l)g.setAttribute("aria-label",l.textContent.trim().replace(/\s*·.*$/,""))});
})();

/* script[147] #amiyo-mcp-js (orig L5676) */
(function(){
var A=window.AmiyoApp,P=window.PS;if(!A)return;
var cfg={url:"http://127.0.0.1:8765",token:"",script:false,ro:false};
try{Object.assign(cfg,JSON.parse(localStorage.getItem("omMcpCfg")||"{}"))}catch(e){}
function save(){try{localStorage.setItem("omMcpCfg",JSON.stringify(cfg))}catch(e){}}
var on=false,ac=null,statusEl,btn,panel;
function setStatus(t,ok){if(statusEl)statusEl.textContent=t;if(btn){btn.classList.toggle("on",!!ok);btn.textContent="🔌 MCP"+(ok?" ●":"")}}
function colN(s){var n=0;for(var i=0;i<s.length;i++)n=n*26+s.charCodeAt(i)-64;return n}
function colL(n){var s="";while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=(n-m-1)/26}return s}
function rng(r){var m=/^([A-Za-z]+)(\d+)(?::([A-Za-z]+)(\d+))?$/.exec(String(r||"").trim());if(!m)throw new Error("Bad range: "+r);var c1=colN(m[1].toUpperCase()),r1=+m[2],c2=m[3]?colN(m[3].toUpperCase()):c1,r2=m[4]?+m[4]:r1;return{c1:Math.min(c1,c2),c2:Math.max(c1,c2),r1:Math.min(r1,r2),r2:Math.max(r1,r2)}}
function sh(){return A.workbook.sheets[A.workbook.active]}
function pl(){var o=P.get(),s=sh();return{orientation:o.land?"landscape":"portrait",margin:P.M[o.margin]?P.M[o.margin][0]:o.margin,paper:P.S[o.paper],gridlines:!!o.grid,headings:!!o.head,breaks:o.breaks||[],printArea:s.printArea?colL(s.printArea.c1+1)+(s.printArea.r1+1)+":"+colL(s.printArea.c2+1)+(s.printArea.r2+1):null}}
function click(id){var e=document.getElementById(id);if(!e)throw new Error("No element with id "+id);e.click()}
function paint(){try{A.paintAll&&A.paintAll()}catch(e){}try{A.scheduleSave&&A.scheduleSave()}catch(e){}}
var WRITE={sheet_write_cells:1,sheet_switch:0,page_layout_set:1,print_area_set:1,print_area_clear:1,ui_click:1,app_eval:1};
var T={
sheet_get_state:function(){var s=sh();return{sheets:Object.keys(A.workbook.sheets),active:A.workbook.active,selection:A.range,rows:A.numRows,cols:A.numCols,pageLayout:pl()}},
sheet_read_range:function(a){var q=rng(a.range);if((q.c2-q.c1+1)*(q.r2-q.r1+1)>5000)throw new Error("Range too large (max 5000 cells)");var v=[];for(var r=q.r1;r<=q.r2;r++){var row=[];for(var c=q.c1;c<=q.c2;c++){var id=colL(c)+r;row.push({id:id,text:A.text(id),raw:A.raw(id)})}v.push(row)}return v},
sheet_write_cells:function(a){var n=0;if(a.cells)Object.keys(a.cells).forEach(function(k){A.setCell(k.toUpperCase(),String(a.cells[k]));n++});if(a.range&&a.values){var q=rng(a.range);a.values.forEach(function(row,i){row.forEach(function(v,j){A.setCell(colL(q.c1+j)+(q.r1+i),String(v));n++})})}paint();return{written:n}},
sheet_select:function(a){var q=rng(a.range),x=colL(q.c1)+q.r1,y=colL(q.c2)+q.r2;if(x===y)A.select(x);else A.selectRange(x,y);return{selection:A.range}},
sheet_switch:function(a){if(!A.workbook.sheets[a.name])throw new Error("No sheet "+a.name);var tabs=[].slice.call(document.querySelectorAll("[data-sheet],.sheet-tab"));var t=tabs.filter(function(e){return (e.getAttribute("data-sheet")||e.textContent.trim())===a.name})[0];if(!t)throw new Error("Sheet tab not found in the UI");t.click();return{active:A.workbook.active}},
page_layout_get:function(){return pl()},
page_layout_set:function(a){var o=P.get();
if(a.orientation){var l=/^l/i.test(a.orientation);o.land=l;o.landSet=true}
if(a.margin_mm){var q=a.margin_mm;P.margins({t:+q.top,b:+q.bottom,l:+q.left,r:+q.right})}
if(a.margin){var i=P.M.map(function(m){return m[0].toLowerCase()}).indexOf(String(a.margin).toLowerCase());if(i<0)throw new Error("margin must be one of "+P.M.map(function(m){return m[0]}).join(", "));o.margin=i}
if(a.paper){var j=P.S.map(function(m){return String(m).toLowerCase()}).indexOf(String(a.paper).toLowerCase());if(j<0)throw new Error("paper must be one of "+P.S.join(", "));o.paper=j}
if(typeof a.gridlines==="boolean")o.grid=a.gridlines;if(typeof a.headings==="boolean")o.head=a.headings;if(a.clear_breaks)o.breaks=[];
try{P.save&&P.save()}catch(e){}try{P.label&&P.label()}catch(e){}paint();return pl()},
print_area_set:function(a){T.sheet_select(a);click("btnSetPrintArea");return pl()},
print_area_clear:function(){click("btnClearPrintArea");return pl()},
print_info:function(){var x=window.PL&&PL.build();return x?{pages:x.pages&&x.pages.length||x.pages,css:x.css}:{pages:0,note:"Nothing to print"}},
ui_list_controls:function(a){var f=(a&&a.filter||"").toLowerCase();return [].slice.call(document.querySelectorAll("button[id],[role=tab][id],input[id],select[id]")).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(!f||(e.id+" "+e.textContent).toLowerCase().indexOf(f)>-1)}).slice(0,300).map(function(e){return{id:e.id,label:(e.textContent||e.value||"").trim().replace(/\s+/g," ").slice(0,40)}})},
ui_click:function(a){click(a.id);return{clicked:a.id}},
app_eval:function(a){if(!cfg.script)throw new Error("app_eval is disabled. Tick Allow scripts in the MCP panel.");return (0,eval)(a.code)}
};
function run(cmd){var res;try{if(cfg.ro&&WRITE[cmd.tool])throw new Error("Read-only mode is on in the app MCP panel.");var f=T[cmd.tool];if(!f)throw new Error("Unknown tool "+cmd.tool);var v=f(cmd.args||{});res={id:cmd.id,ok:true,result:v===undefined?null:v}}catch(e){res={id:cmd.id,ok:false,error:String(e&&e.message||e)}}
var body;try{body=JSON.stringify(res)}catch(e){body=JSON.stringify({id:cmd.id,ok:false,error:"Result not serializable"})}
fetch(cfg.url+"/page/result?t="+encodeURIComponent(cfg.token),{method:"POST",headers:{"content-type":"application/json"},body:body}).catch(function(){})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function loop(){while(on){try{ac=new AbortController();var r=await fetch(cfg.url+"/page/poll?t="+encodeURIComponent(cfg.token),{signal:ac.signal});if(r.status===401){on=false;setStatus("Wrong token");return}if(r.status===200){run(await r.json())}setStatus("Connected",true)}catch(e){if(!on)return;setStatus("Bridge not reachable, retrying…");await sleep(2000)}}}
function connect(){if(on)return;on=true;cfg.autoconnect=true;save();setStatus("Connecting…");loop()}
function disconnect(){on=false;cfg.autoconnect=false;save();if(ac)ac.abort();setStatus("Disconnected")}
window.OmegaMCP={connect:connect,disconnect:disconnect,config:cfg};
function build(){
btn=document.createElement("button");btn.id="omMcpBtn";btn.type="button";btn.textContent="🔌 MCP";document.body.appendChild(btn);
panel=document.createElement("div");panel.id="omMcpPanel";
var S="/path/to/sheet-omega-mcp-bridge.mjs";
panel.innerHTML='<b>MCP control (Claude Code, Codex, OpenCode)</b><div id="omMcpStatus" style="margin:4px 0 8px">Disconnected</div>'+
'<label>Bridge URL<input type="text" id="omMcpUrl"></label><label>Token (run: node sheet-omega-mcp-bridge.mjs token)<input type="password" id="omMcpTok"></label>'+
'<label><input type="checkbox" id="omMcpRo"> Read-only (block all writes and clicks)</label><label><input type="checkbox" id="omMcpScr"> Allow scripts (app_eval tool)</label>'+
'<div style="display:flex;gap:8px;margin:8px 0"><button type="button" id="omMcpGo">Connect</button><button type="button" class="alt" id="omMcpOff">Disconnect</button></div>'+
'<details><summary>Setup commands</summary><div>1. Keep the bridge file somewhere and note its path.</div>'+
'<div>Claude Code:</div><pre>claude mcp add sheet-omega -- node '+S+' mcp</pre>'+
'<div>Codex (~/.codex/config.toml):</div><pre>[mcp_servers.sheet-omega]\ncommand = "node"\nargs = ["'+S+'", "mcp"]</pre>'+
'<div>OpenCode (opencode.json):</div><pre>{"mcp":{"sheet-omega":{"type":"local","command":["node","'+S+'","mcp"],"enabled":true}}}</pre>'+
'<div>Then open this app, paste the token and press Connect.</div></details>';
document.body.appendChild(panel);statusEl=panel.querySelector("#omMcpStatus");
var u=panel.querySelector("#omMcpUrl"),t=panel.querySelector("#omMcpTok"),ro=panel.querySelector("#omMcpRo"),sc=panel.querySelector("#omMcpScr");
u.value=cfg.url;t.value=cfg.token;ro.checked=cfg.ro;sc.checked=cfg.script;
u.onchange=function(){cfg.url=u.value.replace(/\/+$/,"");save()};t.onchange=function(){cfg.token=t.value.trim();save()};ro.onchange=function(){cfg.ro=ro.checked;save()};sc.onchange=function(){cfg.script=sc.checked;save()};
panel.querySelector("#omMcpGo").onclick=function(){cfg.url=u.value.replace(/\/+$/,"");cfg.token=t.value.trim();save();disconnect();setTimeout(connect,50)};
panel.querySelector("#omMcpOff").onclick=disconnect;
btn.onclick=function(){panel.classList.toggle("open")};
if(cfg.token&&cfg.autoconnect)connect()}
if(document.body)build();else document.addEventListener("DOMContentLoaded",build);
})();

/* script[148] #amiyo-plv3-s2-js (orig L5743) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL,b=document.getElementById("btnPageOrientation");if(!A||!P||!PL||!b)return;
function pages(land){var o=P.get(),old=o.land;try{o.land=land;var x=PL.build();return x&&x.pages?x.pages.length:0}catch(e){return 0}finally{o.land=old}}
function fix(){b.setAttribute("aria-haspopup","menu");b.title="Choose page orientation (portrait or landscape)"}
fix();var lab=P.label;P.label=function(){lab.apply(this,arguments);fix()};
b.onclick=function(){var cur=!!P.get().land,pp=pages(false),pl=pages(true),rec=null;
if(pp&&pl&&pp!==pl)rec=pl<pp?"land":"port";
function sub(n,key){if(!n)return"";return n+(n===1?" page":" pages")+(rec===key?" · fewer pages, recommended":"")}
PL.menu(b,"Page orientation",[
{label:"▯ Portrait",sub:sub(pp,"port"),checked:!cur,fn:function(){set(false)}},
{label:"▭ Landscape",sub:sub(pl,"land"),checked:cur,fn:function(){set(true)}}])};
function set(l){if(!!P.get().land===l&&P.get().landSet)return;PL.change(function(o){o.land=l;o.landSet=true});P.toast("Orientation: "+(l?"Landscape":"Portrait")+". Print, PDF and Excel use it.")}
P.label()})();

/* script[149] #amiyo-plv3-s3-js (orig L5755) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL,b=document.getElementById("btnPageMargins");if(!A||!P||!PL||!b)return;
/* 1. margins always fit the paper (min 40 mm printable each way) */
var mm0=P.mm;
P.mm=function(o){o=o||P.get();var m=mm0(o),d=(PL.DIM&&PL.DIM[P.S[o.paper]])||[210,297],w=o.land?d[1]:d[0],h=o.land?d[0]:d[1];
function fit(a,c,lim){var s=a+c;if(s<=lim||s<=0)return[a,c,false];var k=lim/s;return[Math.round(a*k*10)/10,Math.round(c*k*10)/10,true]}
var x=fit(m.l,m.r,w-40),y=fit(m.t,m.b,h-40);return{t:y[0],b:y[1],l:x[0],r:x[1],clamped:x[2]||y[2]}};
var warned="",lab0=P.label;
P.label=function(){lab0.apply(this,arguments);try{var o=P.get(),m=P.mm(o);if(m.clamped){var k=A.workbook.active+o.paper+o.land+JSON.stringify(o.mm);if(k!==warned){warned=k;P.toast("Margins reduced so this paper keeps at least 40 mm to print on.")}}else warned=""}catch(e){}};
/* 2. page counts on the margin presets */
function pages(i){var o=P.get(),old=o.margin;try{o.margin=i;var x=PL.build();return x&&x.pages?x.pages.length:0}catch(e){return 0}finally{o.margin=old}}
var prev=b.onclick;
b.onclick=function(e){var r=prev&&prev.call(this,e);try{var menu=document.getElementById("plMarginMenu");if(menu&&!menu.hidden)menu.querySelectorAll(".pm-opt").forEach(function(x){var n=pages(+x.dataset.i),s=x.children[1];if(s&&n)s.textContent=P.M[+x.dataset.i][1]+" mm · "+n+(n===1?" page":" pages")})}catch(er){}return r};
P.label()})();

/* script[150] #amiyo-plv3-s4-js (orig L5768) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL,b=document.getElementById("btnPagePaperSize");if(!A||!P||!PL||!b)return;
/* 1. exact PDF page sizes in points (standard sizes, no rounding drift) */
var PT={A4:[595.28,841.89],Letter:[612,792],Legal:[612,1008],A3:[841.89,1190.55],A5:[419.53,595.28],Tabloid:[792,1224]};
P.pdfFormat=function(){return(PT[P.S[P.get().paper]]||PT.A4).slice()};
/* 2. paper menu: millimetres, inches and page count */
function n1(v){return String(Math.round(v*10)/10)}
function pages(i){var o=P.get(),old=o.paper;try{o.paper=i;var x=PL.build();return x&&x.pages?x.pages.length:0}catch(e){return 0}finally{o.paper=old}}
b.title="Choose paper size";
b.onclick=function(){PL.menu(b,"Paper size",P.S.map(function(nm,i){var d=PL.DIM[nm],n=pages(i);
return{label:nm,sub:n1(d[0])+" × "+n1(d[1])+" mm · "+n1(d[0]/25.4)+" × "+n1(d[1]/25.4)+" in"+(n?" · "+n+(n===1?" page":" pages"):""),checked:P.get().paper===i,
fn:function(){if(P.get().paper===i)return;PL.change(function(o){o.paper=i});P.toast("Paper size: "+nm)}}}))};
P.label()})();

/* script[151] #amiyo-plv3-s5-js (orig L5785) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!A||!P||!PL)return;
var b=PL.$("btnSetPrintArea"),prev=b.onclick;b.onclick=function(e){var g=A.range;if(!g[1]||g[0]===g[1]){P.toast("Select two or more cells first, then press Set Print Area.");return}return prev.call(this,e)};
})();

/* script[152] #amiyo-plv3-s6-js (orig L5788) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!A||!P||!PL)return;
var b=PL.$("btnPageBreaks"),prev=b.onclick,menu=PL.menu;
b.onclick=function(e){PL.menu=function(t,title,items){items.splice(items.length-1,0,{label:"Break every 25 rows",sub:"replaces row breaks",fn:function(){var a=PL.area();if(!a){P.toast("Nothing to print yet.");return}PL.change(function(o){o.breaks=[];for(var r=a.r1+25;r<=a.r2;r+=25)o.breaks.push(r)});P.toast("Row breaks added every 25 rows.")}});return menu.call(PL,t,title,items)};try{return prev.call(this,e)}finally{PL.menu=menu}};
})();

/* script[153] #amiyo-plv3-s8-js (orig L5792) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!A||!P||!PL)return;
PL.tr=function(o,first){var a=[],n=Math.min(+o.titles||0,first);for(var i=0;i<n;i++)a.push(i);return a};
PL.th=function(o,first){return PL.tr(o,first).reduce(function(h,i){return h+PL.height(i)},0)};
var b=PL.$("btnPrintTitles");
function set(n){PL.change(function(o){o.titles=n});P.toast(n?"Top "+n+" row(s) repeat on every page.":"Repeat rows off.")}
b.onclick=function(){var n=+P.get().titles||0,r=Math.max.apply(null,A.range.filter(Boolean).map(function(x){return +/\d+/.exec(x)[0]}));
var opts=[0,1,2,3];if(r>3&&r<=10)opts.push(r);PL.menu(b,"Repeat rows on every page",opts.map(function(i){return{label:i===0?"Off":i===1?"Row 1":"Rows 1 to "+i,checked:n===i,fn:function(){set(i)}}}))};
var q=P.label;P.label=function(){q.apply(this,arguments);var n=+P.get().titles||0;b.textContent="📌 Repeat Rows: "+(n?n===1?"1":"1–"+n:"Off");b.title="Choose header rows to print on every page";b.setAttribute("aria-label",b.textContent)};P.label();
})();

/* script[154] #amiyo-plv3-s10-js (orig L5801) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL;if(!A||!P||!PL)return;
var at=PL.$("btnPrintPreviewQuick");var b=document.createElement("button");b.type="button";b.id="btnPageScale";b.className="tb-btn";b.setAttribute("aria-haspopup","menu");at.parentNode.insertBefore(b,at);
var M=[["","Actual size"],["width","Fit all columns on one page"],["page","Fit sheet on one page"]];
b.onclick=function(){var cur=P.get().fit||"";PL.menu(b,"Scale to fit",M.map(function(m){return{label:m[1],checked:cur===m[0],fn:function(){PL.change(function(o){o.fit=m[0]});P.toast(m[1])}}}))};
var q=P.label;P.label=function(){q.apply(this,arguments);var f=P.get().fit;b.textContent="🔍 Scale: "+(f==="page"?"Fit page":f?"Fit columns":"100%")};P.label();
})();

/* script[155] #amiyo-fx-s1 (orig L5807) */
(function(){var A=window.AmiyoApp,PL=window.PL,P=window.PS;if(!A||!PL)return;
var C={Financial:["PMT(5%/12,60,-10000)","FV(5%/12,12,-100)","PV(5%/12,12,-100)","NPV(10%,100,200)","RATE(12,-100,1000)","SLN(1000,100,5)"],
Logical:["IF(1>0,\"Yes\",\"No\")","IFERROR(1/0,0)","AND(TRUE,FALSE)","OR(TRUE,FALSE)","NOT(TRUE)","IFS(1>0,\"A\")"],
Text:["LEFT(\"Sheet\",2)","RIGHT(\"Sheet\",2)","MID(\"Sheet\",2,3)","LEN(\"Sheet\")","UPPER(\"a\")","TRIM(\" a \")","CONCAT(\"a\",\"b\")"],
Date:["TODAY()","NOW()","DATE(2026,12,13)","YEAR(TODAY())","MONTH(TODAY())","DAY(TODAY())","WEEKDAY(TODAY())"],
Math:["ROUND(3.456,2)","ABS(-5)","SQRT(16)","POWER(2,3)","MOD(10,3)","INT(5.7)","SUMIF(A1:A10,\">0\")"]};
window.FXCATS=C;
Object.keys(C).forEach(function(k){var b=document.getElementById("btnFx"+k);if(!b)return;b.setAttribute("aria-haspopup","menu");
b.onclick=function(e){e.stopImmediatePropagation();PL.menu(b,k+" functions",C[k].map(function(x){var n=x.split("(")[0];return{label:n,sub:"e.g. ="+x,fn:function(){
var cell=A.range[0],old=A.raw(cell);if(old!==""&&old!=null){P.toast(cell+" is not empty. Pick an empty cell first.");return}
A.setCell(cell,"="+x);try{A.paintAll&&A.paintAll();A.scheduleSave&&A.scheduleSave()}catch(er){}A.select(cell);P.toast("Example "+n+" added to "+cell+". Edit its values in the formula bar.")}}}))}});
})();

/* script[156] #amiyo-data-s1 (orig L5820) */
(function(){var b=document.getElementById("btnDataAutoFilter");if(!b)return;
function sync(){var e=document.querySelector(".col-filter-btn"),on=!!(e&&getComputedStyle(e).display!=="none"),t="⏷ AutoFilter: "+(on?"On":"Off");if(b.textContent!==t)b.textContent=t;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))}
var _afT=0;document.addEventListener("click",function(e){if(e&&e.target&&e.target.closest&&e.target.closest("#gridWrap tbody,#formulaBar"))return;clearTimeout(_afT);_afT=setTimeout(sync,250)},true);sync()})();

/* script[157] #amiyo-review-s1 (orig L5823) */
(function(){var A=window.AmiyoApp;if(!A)return;function $(i){return document.getElementById(i)}
function toast(m){if(window.showAmiyoToast)window.showAmiyoToast(m)}
var H={"#DIV/0!":"Something is divided by zero or by an empty cell.","#NAME?":"A function or name is misspelled.","#REF!":"A referenced cell no longer exists.","#VALUE!":"A value has the wrong type, such as text in a calculation.","#N/A":"A lookup found no match.","#NUM!":"A number is invalid for this function."};
var d=$("btnReviewDebug");if(d)d.addEventListener("click",function(e){e.stopImmediatePropagation();var c=A.range[0],raw=String(A.raw(c)),v=String(A.text(c)),m=$("debugModal"),body=$("debugModalBody");
var err=Object.keys(H).filter(function(k){return v.indexOf(k)===0})[0];
var lines=["Cell: "+c,raw.charAt(0)==="="?"Formula: "+raw:"This cell has no formula.","Result: "+(v||"(empty)")];if(raw.charAt(0)==="=")lines.push(err?"Problem: "+H[err]:v.charAt(0)==="#"?"Problem: the formula returned an error.":"No errors found.");
$("debugModalTitle").textContent="Formula check";body.textContent="";lines.forEach(function(t){var p=document.createElement("p");p.textContent=t;body.appendChild(p)});m.classList.add("active")});
var b=$("btnProtectSheetToggle");if(!b||!A.protect)return;
function on(){return!!A.protect.state()}
function sync(){var t=on()?"🔓 Unprotect Sheet":"🔒 Protect Sheet";if(b.textContent!==t)b.textContent=t;b.classList.toggle("active",on());b.setAttribute("aria-pressed",String(on()))}
b.addEventListener("click",function(e){e.stopImmediatePropagation();if(on()){A.protect.off();toast(on()?"Sheet is still protected. Use Protect ▾, then Unprotect sheet.":"Sheet unprotected.")}else{A.protect.on({});toast("Sheet protected. Locked cells can't be edited.")}sync()});
var _psT=0;document.addEventListener("click",function(e){if(e&&e.target&&e.target.closest&&e.target.closest("#gridWrap tbody,#formulaBar"))return;clearTimeout(_psT);_psT=setTimeout(sync,300)},true);sync()})();

/* script[158] #amiyo-ws-tabs (orig L5835) */
document.addEventListener("click",function(e){if(!e.target.closest(".ribbon-tab")||!document.body.classList.contains("amiyo-ws-hidden"))return;var w=document.querySelector("#amiyoOneLine .wordmark-wrap");if(w)w.click()},true);

/* script[159] #amiyo-ws-remember (orig L5836) */
(function(){function init(){var w=document.querySelector("#amiyoOneLine .wordmark-wrap");if(!w)return;var K="amiyoBarsHidden";
try{if(localStorage.getItem(K)==="1"&&!document.body.classList.contains("amiyo-ws-hidden"))w.click()}catch(e){}
new MutationObserver(function(){try{localStorage.setItem(K,document.body.classList.contains("amiyo-ws-hidden")?"1":"0")}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
w.title+=" (Ctrl+Shift+F1)";
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key==="F1"){e.preventDefault();w.click()}},true)}
if(document.readyState==="complete")init();else window.addEventListener("load",init)})();

/* script[160] #amiyo-view-s1 (orig L5843) */
(function(){function init(){var w=document.getElementById("gridWrap");if(!w)return;
[["btnToggleGridlines","am-nogrid","Gridlines","amiyoViewNoGrid"],["btnToggleHeadings","am-nohead","Headings","amiyoViewNoHead"]].forEach(function(t){var b=document.getElementById(t[0]);if(!b)return;
function set(off){w.classList.toggle(t[1],off);b.textContent=t[2]+": "+(off?"Off":"On");b.setAttribute("aria-pressed",String(!off));b.classList.toggle("active",!off);try{localStorage.setItem(t[3],off?"1":"0")}catch(e){}fix()}
b.addEventListener("click",function(){set(!w.classList.contains(t[1]))});var off=false;try{off=localStorage.getItem(t[3])==="1"}catch(e){}set(off)});
var _tbl=w.querySelector("table.sheet");if(_tbl)new MutationObserver(fix).observe(_tbl,{attributes:true,attributeFilter:["class"]});window.addEventListener("resize",fix);fix()}
function fix(){if(window.__AmiyoFreezeV2)return;var w=document.getElementById("gridWrap"),t=w&&w.querySelector("table.sheet");if(!t||!t.tHead||!t.tBodies[0])return;var rows=t.tBodies[0].rows,hr=t.tHead.rows[0];if(!rows.length||!hr)return;
var first=rows[0],h=w.classList.contains("am-nohead")?0:hr.offsetHeight,cells=first.cells;
var rowOn=cells[2]&&getComputedStyle(cells[2]).position==="sticky";
[].forEach.call(cells,function(c,i){if(rowOn){c.style.setProperty("top",h+"px","important");if(i===0)c.style.zIndex=17}else if(i===0){c.style.top="";c.style.zIndex=""}});
var other=rows[2]&&rows[2].cells[1],colOn=other&&getComputedStyle(other).position==="sticky",a=hr.cells[1];if(a){a.style.left=colOn?(w.classList.contains("am-nohead")?"0px":hr.cells[0].offsetWidth+"px"):"";a.style.zIndex=colOn?"17":""}}
if(document.readyState==="complete")init();else window.addEventListener("load",init)})();

/* script[161] (orig L5855) */
(function(){var h=document.getElementById("bootHide");if(h)h.remove();var b=document.getElementById("bootMsg");if(b)b.remove();window.__amiyoUiShown=Date.now()})();

/* script[167] #amiyo-formulas-step2 (orig L5861) */
(function(){"use strict";var A=window.AmiyoApp,E=window.AmiyoSheetEngine;if(!A||!E||!E.FUNCTIONS)return;
var modal=document.getElementById("fxModal"),list=document.getElementById("fxCardsList"),search=document.getElementById("fxSearchInput");if(!modal||!list||!search)return;
var CAT={"Math & Trig":"ABS ACOS ACOSH ACOT ACOTH ACSC ACSCH ARABIC ASEC ASECH ASIN ASINH ATAN ATAN2 ATANH BASE CBRT CEILING CEILING.MATH CEILING.PRECISE CLAMP COMBIN COMBINA COS COSH COT COTH CSC CSCH DECIMAL DEGREES EVEN EXP FACT FACTDOUBLE FLOOR FLOOR.MATH FLOOR.PRECISE GCD INT ISO.CEILING LCM LN LOG LOG10 MDETERM MINVERSE MMULT MOD MROUND MULTINOMIAL MUNIT ODD PI POWER PRODUCT QUOTIENT RADIANS RAND RANDARRAY RANDBETWEEN ROMAN ROUND ROUNDDOWN ROUNDUP SEC SECH SERIESSUM SIGN SIN SINH SQRT SQRTPI SUM SUMIF SUMIFS SUMPRODUCT SUMSQ SUMX2MY2 SUMX2PY2 SUMXMY2 TAN TANH TRUNC AGGREGATE PERCENTOF LERP SEQUENCE",
"Statistical":"AVEDEV AVERAGE AVERAGEA AVERAGEIF AVERAGEIFS BETA.DIST BETA.INV BETAINV BINOM.DIST BINOM.DIST.RANGE BINOM.INV CHIDIST CHIINV CHISQ.DIST CHISQ.DIST.RT CHISQ.INV CHISQ.INV.RT CHISQ.TEST CHITEST CONFIDENCE CONFIDENCE.NORM CONFIDENCE.T CORREL COUNT COUNTA COUNTBLANK COUNTIF COUNTIFS COUNTUNIQUE COVAR COVARIANCE COVARIANCE.P COVARIANCE.S CRITBINOM DEVSQ EXPON.DIST F.DIST F.DIST.RT F.INV F.INV.RT F.TEST FDIST FINV FISHER FISHERINV FORECAST FORECAST.LINEAR FREQUENCY FTEST GAMMA GAMMA.DIST GAMMA.INV GAMMADIST GAMMAINV GAMMALN GAMMALN.PRECISE GAUSS GEOMEAN GROWTH HARMEAN HYPGEOM.DIST INTERCEPT KURT LARGE LINEST LOGEST LOGNORM.DIST LOGNORM.INV LOGNORMDIST MAX MAXA MAXIFS MEDIAN MIN MINA MINIFS MODE MODE.MULT MODE.SNGL NEGBINOM.DIST NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV NORMDIST NORMINV NORMSDIST NORMSINV PEARSON PERCENTILE PERCENTILE.EXC PERCENTILE.INC PERCENTRANK PERCENTRANK.EXC PERCENTRANK.INC PERMUT PERMUTATIONA PHI POISSON.DIST PROB QUARTILE QUARTILE.EXC QUARTILE.INC RANK RANK.AVG RANK.EQ RSQ SKEW SKEW.P SLOPE SMALL STANDARDIZE STDEV STDEV.P STDEV.S STDEVA STDEVP STDEVPA STEYX T.DIST T.DIST.2T T.DIST.RT T.INV T.INV.2T T.TEST TDIST TINV TREND TRIMMEAN TTEST VAR VAR.P VAR.S VARA VARP VARPA WEIBULL WEIBULL.DIST Z.TEST",
"Financial":"ACCRINT ACCRINTM AMORDEGRC AMORLINC COUPDAYBS COUPDAYS COUPDAYSNC COUPNCD COUPNUM COUPPCD CUMIPMT CUMPRINC DB DDB DISC DOLLARDE DOLLARFR DURATION EFFECT FV FVSCHEDULE INTRATE IPMT IRR ISPMT MDURATION MIRR NOMINAL NPER NPV ODDFPRICE ODDLPRICE ODDLYIELD PDURATION PMT PPMT PRICE PRICEDISC PRICEMAT PV RATE RECEIVED RRI SLN SYD TBILLEQ TBILLPRICE TBILLYIELD VDB XIRR XNPV YIELD YIELDDISC YIELDMAT",
"Logical":"AND FALSE IF IFERROR IFNA IFS NOT OR SWITCH TRUE XOR",
"Text":"ASC BAHTTEXT CHAR CLEAN CODE CONCAT CONCATENATE DBCS DOLLAR ENCODEURL EXACT FIND FINDB FIXED JIS JOIN LEFT LEFTB LEN LENB LOWER MID MIDB NUMBERVALUE PHONETIC PROPER REGEXEXTRACT REGEXMATCH REGEXREPLACE REGEXTEST REPLACE REPLACEB REPT RIGHT RIGHTB SEARCH SEARCHB SPLIT SUBSTITUTE T TEXT TEXTAFTER TEXTBEFORE TEXTJOIN TEXTSPLIT TRIM UNICHAR UNICODE UPPER VALUE VALUETOTEXT ARRAYTOTEXT",
"Date & Time":"DATE DATEDIF DATEVALUE DAY DAYS DAYS360 EDATE EOMONTH HOUR ISOWEEKNUM MINUTE MONTH NETWORKDAYS NETWORKDAYS.INTL NOW SECOND TIME TIMEVALUE TODAY WEEKDAY WEEKNUM WORKDAY WORKDAY.INTL YEAR YEARFRAC",
"Lookup & Array":"ADDRESS AREAS CHOOSE CHOOSECOLS CHOOSEROWS COLUMN COLUMNS DROP EXPAND FILTER FORMULATEXT GETPIVOTDATA HLOOKUP HSTACK HYPERLINK INDEX INDIRECT LOOKUP MATCH ROW ROWS SORT SORTBY SPARKLINE TAKE TOCOL TOROW TRANSPOSE TRIMRANGE UNIQUE VLOOKUP VSTACK WRAPCOLS WRAPROWS XLOOKUP XMATCH",
"Info":"CELL ERROR.TYPE INFO ISBLANK ISERR ISERROR ISEVEN ISFORMULA ISLOGICAL ISNA ISNONTEXT ISNUMBER ISODD ISOMITTED ISREF ISTEXT N NA SHEET SHEETS TYPE TRACE",
"Engineering":"BESSELI BESSELJ BESSELK BESSELY BIN2DEC BIN2HEX BIN2OCT BITAND BITLSHIFT BITOR BITRSHIFT BITXOR COMPLEX CONVERT DEC2BIN DEC2HEX DEC2OCT DELTA ERF ERF.PRECISE ERFC GESTEP HEX2BIN HEX2DEC HEX2OCT IMABS IMAGINARY IMARGUMENT IMCONJUGATE IMCOS IMDIV IMEXP IMLN IMLOG10 IMLOG2 IMPOWER IMPRODUCT IMREAL IMSIN IMSQRT IMSUB IMSUM IMTAN OCT2BIN OCT2DEC OCT2HEX",
"Database":"DAVERAGE DCOUNT DCOUNTA DGET DMAX DMIN DPRODUCT DSTDEV DSUM DVAR"};
var DOC=("SUM|number1, [number2], …|Adds all the numbers in the arguments or range.;AVERAGE|number1, [number2], …|Average (arithmetic mean) of the numbers.;COUNT|value1, [value2], …|Counts the cells that contain numbers.;COUNTA|value1, [value2], …|Counts the cells that are not empty.;MAX|number1, [number2], …|Largest number in the arguments.;MIN|number1, [number2], …|Smallest number in the arguments.;IF|logical_test, value_if_true, [value_if_false]|Returns one value if a test is TRUE and another if it is FALSE.;IFS|test1, value1, [test2, value2], …|Checks several tests and returns the value of the first TRUE one.;IFERROR|value, value_if_error|Returns value_if_error when the formula gives an error.;AND|logical1, [logical2], …|TRUE when all arguments are TRUE.;OR|logical1, [logical2], …|TRUE when any argument is TRUE.;NOT|logical|Reverses TRUE and FALSE.;SWITCH|expression, value1, result1, [default]|Compares an expression with a list of values and returns the first match.;SUMIF|range, criteria, [sum_range]|Adds the cells that meet one condition.;SUMIFS|sum_range, criteria_range1, criteria1, …|Adds the cells that meet several conditions.;COUNTIF|range, criteria|Counts the cells that meet one condition.;COUNTIFS|criteria_range1, criteria1, …|Counts the cells that meet several conditions.;AVERAGEIF|range, criteria, [average_range]|Average of the cells that meet one condition.;VLOOKUP|lookup_value, table_array, col_index, [exact]|Looks in the first column of a table and returns a value from the same row.;HLOOKUP|lookup_value, table_array, row_index, [exact]|Looks in the top row of a table and returns a value from the same column.;XLOOKUP|lookup_value, lookup_array, return_array, [if_not_found]|Finds a value in one range and returns the match from another.;INDEX|array, row_num, [col_num]|Returns the value at a row and column of a range.;MATCH|lookup_value, lookup_array, [match_type]|Position of a value inside a range.;FILTER|array, include, [if_empty]|Returns only the rows that meet a condition.;SORT|array, [sort_index], [order]|Sorts a range.;UNIQUE|array|Removes duplicates and returns the unique values.;SEQUENCE|rows, [columns], [start], [step]|Makes a list of numbers.;ROUND|number, num_digits|Rounds a number to the given digits.;ROUNDUP|number, num_digits|Rounds a number up, away from zero.;ROUNDDOWN|number, num_digits|Rounds a number down, toward zero.;INT|number|Rounds down to the nearest whole number.;MOD|number, divisor|Remainder after division.;ABS|number|Absolute value of a number.;SQRT|number|Square root.;POWER|number, power|Number raised to a power.;RAND||Random number between 0 and 1.;RANDBETWEEN|bottom, top|Random whole number between two numbers.;SUMPRODUCT|array1, [array2], …|Multiplies matching items and adds the results.;MEDIAN|number1, [number2], …|Middle value of the numbers.;STDEV.S|number1, [number2], …|Standard deviation of a sample.;LARGE|array, k|The k-th largest value.;SMALL|array, k|The k-th smallest value.;RANK|number, ref, [order]|Rank of a number in a list.;PMT|rate, nper, pv, [fv], [type]|Payment of a loan with constant payments and rate.;FV|rate, nper, pmt, [pv], [type]|Future value of an investment.;PV|rate, nper, pmt, [fv], [type]|Present value of an investment.;NPV|rate, value1, [value2], …|Net present value of a list of cash flows.;IRR|values, [guess]|Internal rate of return of cash flows.;RATE|nper, pmt, pv, [fv], [type]|Interest rate per period.;NPER|rate, pmt, pv, [fv], [type]|Number of periods of an investment.;SLN|cost, salvage, life|Straight-line depreciation for one period.;LEFT|text, [num_chars]|First characters of a text.;RIGHT|text, [num_chars]|Last characters of a text.;MID|text, start_num, num_chars|Characters from the middle of a text.;LEN|text|Number of characters in a text.;TRIM|text|Removes extra spaces.;UPPER|text|Converts text to upper case.;LOWER|text|Converts text to lower case.;PROPER|text|Capitalises the first letter of each word.;CONCAT|text1, [text2], …|Joins texts together.;TEXTJOIN|delimiter, ignore_empty, text1, …|Joins texts with a separator.;TEXTSPLIT|text, col_delimiter, [row_delimiter]|Splits a text into cells.;SUBSTITUTE|text, old_text, new_text, [instance]|Replaces old text with new text.;FIND|find_text, within_text, [start]|Position of a text (case sensitive).;SEARCH|find_text, within_text, [start]|Position of a text (not case sensitive).;TEXT|value, format_text|Formats a number as text.;VALUE|text|Converts text to a number.;TODAY||Today's date.;NOW||Current date and time.;DATE|year, month, day|Makes a date from year, month and day.;YEAR|serial_number|Year of a date.;MONTH|serial_number|Month of a date.;DAY|serial_number|Day of a date.;DATEDIF|start_date, end_date, unit|Difference between two dates in days, months or years.;EDATE|start_date, months|Date a number of months before or after.;EOMONTH|start_date, months|Last day of the month, some months away.;WORKDAY|start_date, days, [holidays]|Date a number of working days away.;NETWORKDAYS|start_date, end_date, [holidays]|Number of working days between two dates.;WEEKDAY|serial_number, [return_type]|Day of the week as a number.;ISBLANK|value|TRUE when the cell is empty.;ISNUMBER|value|TRUE when the value is a number.;ISTEXT|value|TRUE when the value is text.;ISERROR|value|TRUE when the value is any error.;TRANSPOSE|array|Turns rows into columns.;CHOOSE|index_num, value1, [value2], …|Picks a value from a list by position.").split(";").reduce(function(o,x){var p=x.split("|");o[p[0]]={a:p[1],d:p[2]};return o},{});
var catOf={};Object.keys(CAT).forEach(function(c){CAT[c].split(" ").forEach(function(n){catOf[n]=c})});
var names=Object.keys(E.FUNCTIONS).sort(),cat="All",sel=0,view=[];
var recent=[];try{recent=JSON.parse(sessionStorage.getItem("fxRecent")||"[]")}catch(e){}
var box=list.parentElement,hdr=modal.querySelector(".modal-title,h2,h3,[class*=title]");
if(hdr&&/Functions Reference/.test(hdr.textContent))hdr.textContent="Insert Function ("+names.length+" built-in)";
var chips=document.createElement("div");chips.id="fxCats";chips.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px";search.parentNode.insertBefore(chips,search.nextSibling);
var info=document.createElement("div");info.id="fxInfo";info.style.cssText="font-size:12px;color:var(--text-muted,#667);margin:0 0 8px;min-height:16px";chips.parentNode.insertBefore(info,chips.nextSibling);
["All","Recent"].concat(Object.keys(CAT)).forEach(function(c){var b=document.createElement("button");b.type="button";b.textContent=c;b.dataset.cat=c;b.style.cssText="padding:3px 9px;border-radius:12px;border:1px solid var(--line);background:var(--cream);cursor:pointer;font-size:12px";b.onclick=function(){cat=c;sel=0;render();search.focus()};chips.appendChild(b)});
function render(){var q=search.value.trim().toUpperCase().replace(/^=/,"");view=names.filter(function(n){if(cat==="Recent"&&recent.indexOf(n)<0)return false;if(cat!=="All"&&cat!=="Recent"&&catOf[n]!==cat)return false;if(!q)return true;var d=DOC[n];return n.indexOf(q)>=0||(d&&d.d.toUpperCase().indexOf(q)>=0)});
view.sort(function(a,b){if(!q)return cat==="Recent"?recent.indexOf(a)-recent.indexOf(b):0;var sa=a===q?0:a.indexOf(q)===0?1:a.indexOf(q)>=0?2:3,sb=b===q?0:b.indexOf(q)===0?1:b.indexOf(q)>=0?2:3;return sa-sb});
if(sel>=view.length)sel=0;chips.querySelectorAll("button").forEach(function(b){var on=b.dataset.cat===cat;b.style.background=on?"var(--amber,#C98A3E)":"var(--cream)";b.style.color=on?"#fff":"inherit"});
list.innerHTML="";if(!view.length){var e=document.createElement("div");e.style.cssText="padding:14px;text-align:center;color:var(--text-muted,#667)";e.textContent=cat==="Recent"&&!q?"No recent functions yet.":"No function matches \""+search.value+"\".";list.appendChild(e);info.textContent="";return}
info.textContent=view.length+" function"+(view.length===1?"":"s")+" - Up / Down to move, Enter to insert";
view.slice(0,150).forEach(function(n,i){var d=DOC[n],card=document.createElement("div");card.dataset.fn=n;card.style.cssText="padding:8px 10px;border-radius:6px;border:1px solid "+(i===sel?"var(--amber,#C98A3E)":"var(--line)")+";background:"+(i===sel?"var(--amber-soft,#FDF3E5)":"var(--cream)")+";cursor:pointer;margin-bottom:6px";
var t=document.createElement("strong");t.textContent="="+n+"("+(d?d.a:"…")+")";card.appendChild(t);var s=document.createElement("div");s.style.cssText="font-size:12px;color:var(--text-muted,#667);margin-top:2px";s.textContent=(catOf[n]||"")+(d&&d.d?" - "+d.d:"");card.appendChild(s);card.onclick=function(){insert(n)};list.appendChild(card)});
if(view.length>150){var m=document.createElement("div");m.style.cssText="padding:6px;text-align:center;font-size:12px;color:var(--text-muted,#667)";m.textContent="Showing the first 150. Type to narrow the list.";list.appendChild(m)}
var cur=list.querySelector('[data-fn="'+view[sel]+'"]');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:"nearest"})}
function insert(n){recent=[n].concat(recent.filter(function(x){return x!==n})).slice(0,12);try{sessionStorage.setItem("fxRecent",JSON.stringify(recent))}catch(e){}
modal.style.display="none";var id=A.selected;if(!id)return;A.select(id);document.dispatchEvent(new KeyboardEvent("keydown",{key:"F2",code:"F2",bubbles:true,cancelable:true}));
var inp=document.getElementById("formulaInput");if(!inp)return;inp.focus();var v=inp.value||"",pos=typeof inp.selectionStart==="number"?inp.selectionStart:v.length;
if(v===""||v.charAt(0)!=="="){v="="+n+"(";pos=v.length}else{v=v.slice(0,pos)+n+"("+v.slice(pos);pos+=n.length+1}
inp.value=v;try{inp.setSelectionRange(pos,pos)}catch(e){}inp.dispatchEvent(new Event("input",{bubbles:true}))}
function open(c){search.value="";cat=typeof c==="string"&&CAT[c]?c:"All";sel=0;render();modal.style.display="flex";setTimeout(function(){search.focus()},30)}
["btnFxPanel"].forEach(function(i){var b=document.getElementById(i);if(b)b.onclick=open});
search.oninput=function(){sel=0;render()};
search.addEventListener("keydown",function(e){if(e.key==="ArrowDown"){sel=Math.min(sel+1,Math.min(view.length,150)-1);render();e.preventDefault()}else if(e.key==="ArrowUp"){sel=Math.max(sel-1,0);render();e.preventDefault()}else if(e.key==="Enter"&&view.length){insert(view[sel]);e.preventDefault()}else if(e.key==="Escape"){modal.style.display="none";e.stopPropagation()}});
modal.addEventListener("click",function(e){if(e.target===modal)modal.style.display="none"});
window.FX=window.FX||{};window.FX.openPanel=open;
})();

/* script[168] #amiyo-formulas-step3 (orig L5904) */
(function(){var A=window.AmiyoApp,PL=window.PL,P=window.PS,C=window.FXCATS;if(!A||!PL||!C)return;
C.Financial=["PMT(5%/12,60,-10000)","IPMT(5%/12,1,60,-10000)","PPMT(5%/12,1,60,-10000)","FV(5%/12,12,-100)","PV(5%/12,12,-100)","NPV(10%,100,200)","IRR({-1000,300,400,500})","RATE(12,-100,1000)","NPER(5%/12,-200,10000)","EFFECT(5%,12)","NOMINAL(5.12%,12)","CUMIPMT(5%/12,60,10000,1,12,0)","CUMPRINC(5%/12,60,10000,1,12,0)","SLN(1000,100,5)","DB(10000,1000,5,1)","DDB(10000,1000,5,1)","SYD(10000,1000,5,1)"];
var MAP={Financial:"Financial",Logical:"Logical",Text:"Text",Date:"Date & Time",Math:"Math & Trig"};
var HELP=window.FXHELP={PMT:"loan payment",IPMT:"interest part of a payment",PPMT:"principal part of a payment",FV:"future value",PV:"present value",NPV:"net present value",IRR:"internal rate of return",RATE:"rate per period",NPER:"number of periods",EFFECT:"effective annual rate",NOMINAL:"nominal annual rate",CUMIPMT:"interest paid over a period",CUMPRINC:"principal paid over a period",SLN:"straight-line depreciation",DB:"declining-balance depreciation",DDB:"double-declining depreciation",SYD:"sum-of-years depreciation"};
function target(){var id=A.range[0]||A.selected,m=/^([A-Z]+)(\d+)$/.exec(id);if(!m)return id;var r=+m[2];for(var i=0;i<200&&A.raw(m[1]+r)!==""&&A.raw(m[1]+r)!=null;i++)r++;return r<=A.numRows?m[1]+r:null}
Object.keys(C).forEach(function(k){var b=document.getElementById("btnFx"+k);if(!b)return;
b.onclick=function(e){e.stopImmediatePropagation();var items=C[k].map(function(x){var n=x.split("(")[0];return{label:n,sub:(HELP[n]?HELP[n]+" - ":"")+"e.g. ="+x,fn:function(){var cell=target(),old=A.range[0]||A.selected;if(!cell){P.toast("No empty cell found below. Pick another column.");return}
A.setCell(cell,"="+x);try{A.scheduleSave&&A.scheduleSave()}catch(er){}A.select(cell);P.toast("Example "+n+" added to "+cell+(cell!==old?" ("+old+" was not empty)":"")+". Edit its values in the formula bar.")}}});
items.push({label:"More functions…",sub:"open the full function list",fn:function(){if(window.FX&&FX.openPanel)FX.openPanel(MAP[k])}});PL.menu(b,k+" functions",items)}});
var t=document.getElementById("btnFxFinancial");if(t)t.title="Insert Financial Formula (PMT, IPMT, PPMT, FV, PV, NPV, IRR, RATE, NPER, depreciation…)";
})();

/* script[169] #amiyo-formulas-step4 (orig L5916) */
(function(){var C=window.FXCATS,H=window.FXHELP;if(!C||!H)return;
C.Logical=["IF(1>0,\"Yes\",\"No\")","IFS(5>10,\"High\",5>1,\"Low\")","IFERROR(1/0,0)","IFNA(NA(),\"not found\")","AND(1>0,2>1)","OR(1>2,2>1)","NOT(TRUE)","XOR(TRUE,FALSE)","SWITCH(2,1,\"one\",2,\"two\",\"other\")","IF(AND(5>=1,5<=10),\"in range\",\"out\")"];
Object.assign(H,{IF:"one value if TRUE, another if FALSE",IFS:"first TRUE test wins",IFERROR:"value when a formula gives an error",IFNA:"value when the result is #N/A",AND:"TRUE if all are TRUE",OR:"TRUE if any is TRUE",NOT:"reverses TRUE / FALSE",XOR:"TRUE if an odd number are TRUE",SWITCH:"match a value against a list"});
var t=document.getElementById("btnFxLogical");if(t)t.title="Insert Logical Formula (IF, IFS, IFERROR, IFNA, AND, OR, NOT, XOR, SWITCH)";
})();

/* script[170] #amiyo-formulas-step5 (orig L5921) */
(function(){var C=window.FXCATS,H=window.FXHELP;if(!C||!H)return;
C.Text=["LEFT(\"Sheet\",2)","RIGHT(\"Sheet\",2)","MID(\"Sheet\",2,3)","LEN(\"Sheet\")","UPPER(\"abc\")","LOWER(\"ABC\")","PROPER(\"hello world\")","TRIM(\"  a   b  \")","CONCAT(\"a\",\"b\")","TEXTJOIN(\", \",TRUE,\"a\",\"b\",\"c\")","TEXTSPLIT(\"a,b,c\",\",\")","SUBSTITUTE(\"a-b-c\",\"-\",\"+\")","FIND(\"b\",\"abc\")","SEARCH(\"B\",\"abc\")","REPT(\"ab\",3)","TEXT(1234.5,\"#,##0.00\")","VALUE(\"12.5\")","TEXTBEFORE(\"a-b-c\",\"-\")","TEXTAFTER(\"a-b-c\",\"-\")"];
Object.assign(H,{LEFT:"first characters",RIGHT:"last characters",MID:"characters from the middle",LEN:"length of a text",UPPER:"to capitals",LOWER:"to small letters",PROPER:"capital first letters",TRIM:"remove extra spaces",CONCAT:"join texts",TEXTJOIN:"join with a separator",TEXTSPLIT:"split into cells",SUBSTITUTE:"replace text",FIND:"position, case sensitive",SEARCH:"position, any case",REPT:"repeat a text",TEXT:"number as formatted text",VALUE:"text to number",TEXTBEFORE:"text before a delimiter",TEXTAFTER:"text after a delimiter"});
var t=document.getElementById("btnFxText");if(t)t.title="Insert Text Formula (LEFT, MID, CONCAT, TEXTJOIN, TEXTSPLIT, SUBSTITUTE, TRIM, TEXT, …)";
})();

/* script[171] #amiyo-formulas-step6 (orig L5926) */
(function(){var C=window.FXCATS,H=window.FXHELP;if(!C||!H)return;
C.Date=["TODAY()","NOW()","DATE(2026,12,13)","YEAR(TODAY())","MONTH(TODAY())","DAY(TODAY())","WEEKDAY(TODAY())","WEEKNUM(TODAY())","DATEDIF(DATE(2020,1,1),TODAY(),\"Y\")","EDATE(TODAY(),1)","EOMONTH(TODAY(),0)","WORKDAY(TODAY(),10)","NETWORKDAYS(TODAY(),TODAY()+30)","DAYS(DATE(2026,12,31),TODAY())","TIME(14,30,0)","HOUR(NOW())","MINUTE(NOW())"];
Object.assign(H,{TODAY:"today's date",NOW:"date and time now",DATE:"make a date",YEAR:"year of a date",MONTH:"month of a date",DAY:"day of a date",WEEKDAY:"day of the week (1 = Sunday)",WEEKNUM:"week number",DATEDIF:"years between two dates",EDATE:"same day, months later",EOMONTH:"last day of a month",WORKDAY:"date after working days",NETWORKDAYS:"working days between dates",DAYS:"days between two dates",TIME:"make a time",HOUR:"hour of a time",MINUTE:"minute of a time"});
var t=document.getElementById("btnFxDate");if(t)t.title="Insert Date & Time Formula (TODAY, DATE, DATEDIF, EDATE, EOMONTH, WORKDAY, NETWORKDAYS, TIME, …)";
})();

/* script[172] #amiyo-formulas-step7 (orig L5931) */
(function(){var C=window.FXCATS,H=window.FXHELP;if(!C||!H)return;
C.Math=["ROUND(3.456,2)","ROUNDUP(3.141,2)","ROUNDDOWN(3.199,2)","INT(5.7)","ABS(-5)","SQRT(16)","POWER(2,10)","MOD(10,3)","CEILING(4.2,0.5)","FLOOR(4.7,0.5)","MROUND(17,5)","SUMIF({1,2,3},\">1\")","SUMIFS({10,20,30},{1,2,3},\">1\")","SUMPRODUCT({1,2,3},{4,5,6})","PRODUCT({1,2,3,4})","FACT(5)","GCD(12,18)","LCM(4,6)","PI()","SIN(PI()/6)","LOG(100,10)","RANDBETWEEN(1,10)","MMULT({1,2;3,4},{1;1})"];
Object.assign(H,{ROUND:"round to digits",ROUNDUP:"round away from zero",ROUNDDOWN:"round toward zero",INT:"round down to whole number",ABS:"absolute value",SQRT:"square root",POWER:"number to a power",MOD:"remainder",CEILING:"round up to a multiple",FLOOR:"round down to a multiple",MROUND:"round to nearest multiple",SUMIF:"sum with one condition",SUMIFS:"sum with several conditions",SUMPRODUCT:"multiply and add lists",PRODUCT:"multiply numbers",FACT:"factorial",GCD:"greatest common divisor",LCM:"least common multiple",PI:"pi",SIN:"sine (radians)",LOG:"logarithm",RANDBETWEEN:"random whole number",MMULT:"matrix product"});
var t=document.getElementById("btnFxMath");if(t)t.title="Insert Math & Trig Formula (ROUND, MOD, CEILING, SUMIF, SUMPRODUCT, MMULT, trig, …)";
})();

/* script[173] #amiyo-formulas-step8 (orig L5936) */
(function(){var A=window.AmiyoApp,F=window.FX;if(!A||!F||!F.refs||!F.p||!F.col)return;
function say(m){if(window.showAmiyoToast)window.showAmiyoToast(m,"info",5200)}
var css=document.createElement("style");css.textContent='td.fx-trace[data-fxl="2"],td.fx-trace[data-fxl="3"],td.fx-trace[data-fxl="4"]{outline-style:dashed!important}#btnRemoveArrows[disabled]{opacity:.45}';document.head.appendChild(css);
var st=null;
function idOf(r,c){return F.col(c)+(r+1)}
function sheetName(){return A.workbook.active}
function precOf(raw,cap){var out=[];F.refs(raw).forEach(function(q){for(var r=q[0];r<=Math.min(q[1],A.numRows-1)&&out.length<cap;r++)for(var c=q[2];c<=q[3]&&out.length<cap;c++)out.push(idOf(r,c))});return out}
function otherSheets(raw){var s=String(raw);if(s.charAt(0)!=="=")return[];s=s.replace(/"[^"]*"/g,"");var re=/('[^']*'|\w+)!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?/g,m,o=[];while(m=re.exec(s))o.push(m[0].replace(/\$/g,""));return o}
function paint(){document.querySelectorAll("td.fx-trace").forEach(function(t){t.classList.remove("fx-trace");t.removeAttribute("data-fxl")});var rb=document.getElementById("btnRemoveArrows");if(rb)rb.disabled=!st;if(!st)return;Object.keys(st.lv).forEach(function(id){var t=document.querySelector('td.cell[data-id="'+id+'"]');if(t){t.style.setProperty("--fx",st.color);t.setAttribute("data-fxl",st.lv[id]);t.classList.add("fx-trace")}});var b=document.getElementById("btnRemoveArrows");if(b)b.disabled=!st}
function clear(){st=null;paint()}
function trace(kind){var me=A.selected;if(!me)return;var cells=A.workbook.sheets[sheetName()].cells;
if(!st||st.kind!==kind||st.origin!==me||st.sheet!==sheetName())st={kind:kind,origin:me,sheet:sheetName(),color:kind==="p"?"#1d6fd8":"#c2571a",lv:{},front:[me],level:0,seen:{}};
if(st.level>=10){say("Already at the deepest level (10).");paint();return}
var next=[],cap=3000,seen=st.seen;seen[me]=1;
if(kind==="p"){st.front.forEach(function(id){precOf(A.raw(id),cap).forEach(function(x){if(!seen[x]){seen[x]=1;next.push(x)}})})}
else{var fs={};st.front.forEach(function(x){fs[x]=1});var keys=Object.keys(cells);keys.forEach(function(k){var c=cells[k];if(!c||String(c.raw).charAt(0)!=="="||seen[k])return;var hit=F.refs(c.raw).some(function(q){for(var r=q[0];r<=q[1];r++)for(var cc=q[2];cc<=q[3];cc++)if(fs[idOf(r,cc)])return true;return false});if(hit){seen[k]=1;next.push(k)}})}
if(!next.length){var first=st.level===0;var other=[];if(first&&kind==="p")otherSheets(A.raw(me)).forEach(function(x){other.push(x)});
if(first&&kind==="d"){var me2=sheetName();Object.keys(A.workbook.sheets).forEach(function(sn){if(sn===me2)return;var cs=A.workbook.sheets[sn].cells;Object.keys(cs).forEach(function(k){if(String(cs[k].raw).charAt(0)==="="&&otherSheets(cs[k].raw).some(function(x){return x.split("!")[0].replace(/'/g,"")===me2&&new RegExp("(^|!)"+me+"(:|$)").test(x)}))other.push(sn+"!"+k)})})}
if(other.length){say(kind==="p"?me+" uses cells on other sheets: "+other.slice(0,5).join(", ")+".":"Used on other sheets by: "+other.slice(0,5).join(", ")+".");clear();return}
say(first?(kind==="p"?"Select a formula cell that uses other cells.":"No formulas use "+me+"."):"No more levels. Tap Remove Arrows to clear.");if(first)clear();else paint();return}
st.level++;next.forEach(function(x){st.lv[x]=st.level});st.front=next;paint();
var n=Object.keys(st.lv).length,extra=st.level===1&&kind==="p"?otherSheets(A.raw(me)):[];
say((kind==="p"?me+" uses ":"Used by ")+next.length+" cell(s) at level "+st.level+(st.level>1?" ("+n+" in total)":"")+". "+(kind==="p"?"Outlined in blue":"Outlined in orange")+". Tap again for the next level."+(extra.length?" Also uses other sheets: "+extra.slice(0,3).join(", ")+".":""))}
var bp=document.getElementById("btnTracePrecRibbon"),bd=document.getElementById("btnTraceDepRibbon");
if(bp)bp.onclick=function(){trace("p")};if(bd){bd.onclick=function(){trace("d")};
var br=document.createElement("button");br.type="button";br.className="tb-btn wide";br.id="btnRemoveArrows";br.title="Remove the trace outlines (Esc)";br.textContent="Remove Arrows";br.disabled=true;br.onclick=function(){clear();say("Trace outlines removed.")};bd.parentNode.insertBefore(br,bd.nextSibling)}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&st&&!A.editing)clear()});
window.__AmiyoGridHooks=window.__AmiyoGridHooks||[];window.__AmiyoGridHooks.push(function(){if(st)paint()});
})();

/* script[174] #data-step1 (orig L5966) */
(function(){var A=AmiyoApp,D=window.DX={};
D.t=function(m,k){window.showAmiyoToast&&showAmiyoToast(m,k||"info")};
D.parse=function(s){var m=/^\$?([A-Z]+)\$?(\d+)$/.exec(String(s).toUpperCase());if(!m)return null;var c=0;for(var i=0;i<m[1].length;i++)c=c*26+m[1].charCodeAt(i)-64;return{c:c-1,r:m[2]-1}};
D.ref=function(c,r){var s="";for(c++;c>0;c=Math.floor((c-1)/26))s=String.fromCharCode(65+(c-1)%26)+s;return s+(r+1)};
D.sheet=function(){return A.workbook.sheets[A.workbook.active]};
D.has=function(c,r){var x=D.sheet().cells[D.ref(c,r)];return!!x&&x.raw!==""&&x.raw!=null};
D.region=function(){var a=D.parse(A.range[0]),b=D.parse(A.range[1]);var g={r1:Math.min(a.r,b.r),r2:Math.max(a.r,b.r),c1:Math.min(a.c,b.c),c2:Math.max(a.c,b.c),key:a.c};
if(g.r1!==g.r2||g.c1!==g.c2)return g;var more=true;function any(r1,r2,c1,c2){for(var r=r1;r<=r2;r++)for(var c=c1;c<=c2;c++)if(r>=0&&c>=0&&D.has(c,r))return true;return false}
while(more){more=false;var lo=g.r1-1,hi=g.r2+1,l=g.c1-1,rt=g.c2+1;if(lo>=0&&any(lo,lo,l,rt)){g.r1--;more=true}if(any(hi,hi,l,rt)){g.r2++;more=true}if(l>=0&&any(g.r1,g.r2,l,l)){g.c1--;more=true}if(any(g.r1,g.r2,rt,rt)){g.c2++;more=true}}return g};
D.on=function(ids,fn,stop){addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(ids);if(!b)return;if(stop){e.preventDefault();e.stopImmediatePropagation()}fn(e,b)},true)};
D.sort=function(asc){var g=D.region(),S=D.sheet(),C=S.cells,r,c,head=g.r2>g.r1;
for(c=g.c1;c<=g.c2;c++){var h=String(A.text(D.ref(c,g.r1))).trim();if(h&&!isNaN(Number(h)))head=false}if(g.r2-g.r1===1&&isNaN(Number(A.text(D.ref(g.key,g.r2))||"x")))head=false;var top=g.r1+(head?1:0);
if(g.r2<=top)return D.t("Click a cell inside a table with at least two data rows.");
if((S.merges||[]).some(function(m){return m.r2>=top&&m.r1<=g.r2&&m.c2>=g.c1&&m.c1<=g.c2}))return D.t("Unmerge cells in the range first.","error");
var rows=[];for(r=top;r<=g.r2;r++){var cells=[];for(c=g.c1;c<=g.c2;c++){var id=D.ref(c,r);if(A.protect&&A.protect.state()&&A.protect.isLocked(id))return D.t("The range has locked cells.","error");cells.push(C[id]?JSON.parse(JSON.stringify(C[id])):null)}var t=String(A.text(D.ref(g.key,r))).trim(),v=A.value(D.ref(g.key,r)),n=t!==""&&v!==""&&v!=null&&!isNaN(Number(v))?Number(v):null;rows.push({from:r,cells:cells,t:t,n:n})}
rows.sort(function(x,y){if(!x.t||!y.t)return(!x.t)-(!y.t);var d=x.n!==null&&y.n!==null?x.n-y.n:x.n!==null?-1:y.n!==null?1:x.t.localeCompare(y.t,undefined,{numeric:true,sensitivity:"base"});return asc?d:-d});
var before=A.snapshot();C=D.sheet().cells;rows.forEach(function(o,i){o.cells.forEach(function(x,j){var id=D.ref(g.c1+j,top+i);if(!x)return delete C[id];if(String(x.raw).charAt(0)==="=")x.raw=A.shiftFormula(x.raw,0,top+i-o.from);C[id]=x})});
D.undo(before);D.t("Sorted "+rows.length+" rows by column "+D.ref(g.key,0).replace("1","")+(asc?" A→Z":" Z→A")+". Ctrl+Z undoes it.","success")};
D.undo=function(before){var k=A.stacks();k.u.push(before);k.r=[];k.ub+=before.length;A.setStacks(k);A.scheduleSave();A.renderAll()};D.on("#btnDataSortAsc,#btnSortAsc",function(){D.sort(true)},true);})();

/* script[175] #data-step2 (orig L5985) */
(function(){DX.on("#btnDataSortDesc,#btnSortDesc",function(){DX.sort(false)},true);})();

/* script[176] #data-step3 (orig L5986) */
(function(){var b=document.getElementById("btnDataAutoFilter"),st=document.createElement("style");st.textContent='#btnDataAutoFilter[aria-pressed="true"]{background:#d1fae5!important;color:#065f46!important;border-color:#047857!important}';document.head.appendChild(st);
function sync(){b.setAttribute("aria-pressed",!!document.querySelector("#gridWrap .col-filter-btn"))}sync();DX.on("#btnDataAutoFilter,#btnFilter,#rtabData",function(){setTimeout(sync,120)});
DX.on("#btnFilterApply",function(){setTimeout(function(){var g=DX.region(),tr=document.querySelectorAll("#gridWrap tbody tr"),all=0,on=0;for(var r=1;r<tr.length;r++){var any=false;for(var c=0;c<26;c++)any=any||DX.has(c,r);if(any){all++;if(tr[r].style.display!=="none")on++}}DX.t("Showing "+on+" of "+all+" rows.")},150)});})();

/* script[177] #data-step4 (orig L5989) */
(function(){DX.on("#btnDataClearFilters",function(){var n=[].filter.call(document.querySelectorAll("#gridWrap tbody tr"),function(t){return t.style.display==="none"}).length;setTimeout(function(){DX.t(n?"Filters cleared. "+n+" hidden row(s) restored.":"No rows were filtered out.")},120)});})();

/* script[178] #data-step5 (orig L5990) */
(function(){DX.on("#btnFlashFill",function(){setTimeout(function(){var el=document.getElementById("amiyoGlobalToast"),m=el?el.innerText:"";if(!/filled [1-9]/i.test(m))DX.t("Flash Fill needs an example: beside your data, type the result for one or two rows, stay in that column, then press Flash Fill (Ctrl+E).");else DX.t(m.replace(/^\W+/,"")+" Ctrl+Z undoes it.","success")},60)});})();

/* script[179] #data-step6 (orig L5991) */
(function(){function dlg(){return document.querySelector('[role=dialog][aria-label="Data validation"]')}
function btn(n){return[].find.call(dlg().querySelectorAll("button"),function(b){return b.textContent.trim()===n})}
addEventListener("keydown",function(e){if(!dlg()||(e.key!=="Escape"&&e.key!=="Enter")||e.target.tagName==="BUTTON"||e.target.tagName==="TEXTAREA")return;e.preventDefault();e.stopImmediatePropagation();btn(e.key==="Escape"?"Cancel":"Apply").click()},true);
DX.on('[role=dialog][aria-label="Data validation"] button',function(e,b){if(b.textContent.trim()!=="Apply")return;setTimeout(function(){if(dlg())return;var g=DX.region(),a=DX.parse(AmiyoApp.range[0]),z=DX.parse(AmiyoApp.range[1]),bad=[];for(var r=Math.min(a.r,z.r);r<=Math.max(a.r,z.r);r++)for(var c=Math.min(a.c,z.c);c<=Math.max(a.c,z.c);c++){var id=DX.ref(c,r),x=DX.sheet().cells[id];if(x&&x.dv&&x.raw!==""&&AmiyoApp.dvCheck(x.dv,x.raw))bad.push(id)}DX.t(bad.length?bad.length+" existing value(s) break the rule: "+bad.slice(0,8).join(", "):"Rule applied. Existing values are valid.",bad.length?"error":"success")},100)});})();

/* script[180] #data-step7 (orig L5995) */
(function(){DX.on("#btnRemoveDuplicates",function(){var A=AmiyoApp;if(A.range[0]!==A.range[1])return;var g=DX.region();if(g.r2-g.r1<1)return;var head=g.r2-g.r1>1;for(var c=g.c1;c<=g.c2;c++){var h=String(A.text(DX.ref(c,g.r1))).trim();if(h&&!isNaN(Number(h)))head=false}A.selectRange(DX.ref(g.c1,g.r1+(head?1:0)),DX.ref(g.c2,g.r2))});})();

/* script[181] #data-step8 (orig L5996) */
(function(){document.getElementById("btnGoalSeek").addEventListener("click",function(){setTimeout(function(){var d=document.getElementById("amiyoSeek");if(!d||d.dataset.dx)return;d.dataset.dx=1;var q=function(i){return d.querySelector("#"+i)},A=AmiyoApp,f=String(A.raw(q("gsF").value));
if(f.charAt(0)==="="){var v=(f.toUpperCase().match(/\$?[A-Z]+\$?\d+/g)||[]).map(function(s){return s.replace(/\$/g,"")}).find(function(s){return String(A.raw(s)).charAt(0)!=="="});if(v)q("gsV").value=v}q("gsT").focus();
d.addEventListener("keydown",function(e){if(e.key==="Escape")d.remove();else if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();q("gsGo").click()}e.stopPropagation()});
var old;q("gsGo").addEventListener("click",function(){old=A.raw(q("gsV").value.trim().toUpperCase())},true);q("gsGo").addEventListener("click",function(){setTimeout(function(){var m=q("gsMsg");if(/^Done/.test(m.textContent))m.textContent+=" (was "+(old===""?"empty":old)+")"},0)})},30)});})();

/* script[182] #data-step9 (orig L6000) */
(function(){document.getElementById("excelFileInput").addEventListener("change",function(e){var f=e.target.files[0];if(!f||!/\.(csv|tsv|txt)$/i.test(f.name))return;setTimeout(function(){var C=DX.sheet().cells,n=0;Object.keys(C).forEach(function(k){if(/^0\d+$/.test(C[k].raw)){C[k].raw="'"+C[k].raw;n++}});if(n){AmiyoApp.renderAll();AmiyoApp.scheduleSave();DX.t("Imported. Kept leading zeros in "+n+" cell(s).","success")}},900)},true);})();

/* script[183] #data-step10 (orig L6001) */
(function(){DX.on("#optExportPrint,#optExportPdf",function(){document.getElementById("exportOptionsModal").style.display="none"});
DX.on("#optExportCsv",function(e){var C=DX.sheet().cells,hasAny=Object.keys(C).some(function(k){return C[k]&&C[k].raw!==""&&C[k].raw!=null});if(!hasAny){e.preventDefault();e.stopImmediatePropagation();document.getElementById("exportOptionsModal").style.display="none";return DX.t("The sheet is empty.")}});})();
