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
PL.expandHf=function(tpl,pg,tot,shName){if(!tpl)return"";var d=new Date(),p2=function(n){return(n<10?"0":"")+n};var dt=d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),tm=p2(d.getHours())+":"+p2(d.getMinutes());var fn=(A.workbook&&A.workbook.title)||"SheetOmega.xlsx";return String(tpl).replace(/&\[Page\]/gi,String(pg)).replace(/&\[Pages\]/gi,String(tot)).replace(/&\[Date\]/gi,dt).replace(/&\[Time\]/gi,tm).replace(/&\[File\]/gi,fn).replace(/&\[(Sheet|Tab)\]/gi,String(shName||A.workbook.active||"Sheet1"))};
PL.hfToXl=function(obj){if(!obj||(!obj.l&&!obj.c&&!obj.r))return"";var cv=function(s){return String(s||"").replace(/&(?!\[)/g,"&&").replace(/&\[Page\]/gi,"&P").replace(/&\[Pages\]/gi,"&N").replace(/&\[Date\]/gi,"&D").replace(/&\[Time\]/gi,"&T").replace(/&\[File\]/gi,"&F").replace(/&\[(Sheet|Tab)\]/gi,"&A")};return(obj.l?"&L"+cv(obj.l):"")+(obj.c?"&C"+cv(obj.c):"")+(obj.r?"&R"+cv(obj.r):"")};
P.xlsxExtra=function(o){var x="";[["rowBreaks",o.breaks,16383],["colBreaks",o.cbreaks,1048575]].forEach(function(e){var l=(e[1]||[]).slice().sort(function(a,b){return a-b});if(l.length)x+="<"+e[0]+' count="'+l.length+'" manualBreakCount="'+l.length+'">'+l.map(function(i){return'<brk id="'+i+'" max="'+e[2]+'" man="1"/>'}).join("")+"</"+e[0]+">"});var hl=PL.hfToXl(o.header),fl=PL.hfToXl(o.footer);/* Excel wants the header before the breaks */if(hl||fl)x="<headerFooter>"+(hl?"<oddHeader>"+esc(hl)+"</oddHeader>":"")+(fl?"<oddFooter>"+esc(fl)+"</oddFooter>":"")+"</headerFooter>"+x;return x};
P.setHeaderFooter=function(cfg){cfg=cfg||{};PL.change(function(o){o.header={l:cfg.hl||"",c:cfg.hc||"",r:cfg.hr||""};o.footer={l:cfg.fl||"",c:cfg.fc||"",r:cfg.fr||""}});return P.get().header};
P.setWatermark=function(txt){PL.change(function(o){o.watermark=String(txt||"").trim()});return P.get().watermark};
P.setPrintMode=function(m){m=m||{};PL.change(function(o){if(m.bw!==void 0)o.bw=!!m.bw;if(m.draft!==void 0)o.draft=!!m.draft});return{bw:!!P.get().bw,draft:!!P.get().draft}};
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
var extra=P.xlsxExtra;P.xlsxExtra=function(o,sh){return extra?extra(o,sh):""};
var st=document.createElement("style");st.textContent="#plPreview{position:fixed;inset:0;z-index:100040;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:13px system-ui,sans-serif}#plPreview[hidden]{display:none}#plPreview .pv{background:var(--paper,#fff);color:var(--text,#182622);width:min(1000px,96vw);height:92vh;border-radius:12px;display:flex;flex-direction:column;overflow:hidden}#plPreview .pv-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line,#ccc)}#plPreview .pv-set{padding:8px 14px}#plPreview h2{font-size:15px;margin:0;flex:1 1 200px}#plPreview h2 small{display:block;font-weight:400;opacity:.75;font-size:12px}#plPreview select,#plPreview button{height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit;cursor:pointer}#plPreview option{color:#111}#plPreview .pv-main{background:#2b7a6f;color:#fff;border-color:#2b7a6f;font-weight:600}#plPreview :focus-visible{outline:3px solid #2b7a6f;outline-offset:1px}#plPreview .pv-note{padding:6px 14px;background:rgba(217,119,6,.15)}#plPreview .pv-note:empty{display:none}#plPreview iframe{flex:1;border:0;width:100%;background:#6f7774}@media (max-width:600px){#plPreview .pv{width:100vw;height:100%;border-radius:0}}";document.head.appendChild(st);
var b=PL.$("btnPrintPreviewQuick");b.onclick=function(){P.preview()};
var q=P.label;P.label=function(){q();b.title="Print preview (Ctrl+P)";b.setAttribute("aria-label",b.textContent.trim()+". "+b.title);PL.queue()};P.label()})();

/* script[146] #amiyo-plv3-s1-js (orig L5661) */
(function(){var sh=document.getElementById("shelfPageLayout");if(!sh)return;
sh.setAttribute("role","toolbar");sh.setAttribute("aria-label","Page Layout");
sh.querySelectorAll(".ribbon-group").forEach(function(g){var l=g.querySelector(".ribbon-group-label");g.setAttribute("role","group");if(l)g.setAttribute("aria-label",l.textContent.trim().replace(/\s*·.*$/,""))});
})();

/* script[148] #amiyo-plv3-s2-js (orig L5743) */
(function(){var A=window.AmiyoApp,P=window.PS,PL=window.PL,b=document.getElementById("btnPageOrientation");if(!A||!P||!PL||!b)return;
function pages(land){var o=P.get(),old=o.land;try{o.land=land;return PL.count()}catch(e){return 0}finally{o.land=old}}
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
function pages(i){var o=P.get(),old=o.margin;try{o.margin=i;return PL.count()}catch(e){return 0}finally{o.margin=old}}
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
function pages(i){var o=P.get(),old=o.paper;try{o.paper=i;return PL.count()}catch(e){return 0}finally{o.paper=old}}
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
b.onclick=function(){var n=+P.get().titles||0,r=SOmax(null,A.range.filter(Boolean).map(function(x){return +/\d+/.exec(x)[0]}));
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
