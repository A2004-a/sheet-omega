/* Math.min/max.apply without the argument limit (Chrome throws above ~120k values) */
window.SOmin=function(_,a){for(var m=Infinity,i=0,n=a?a.length:0;i<n;i++)m=Math.min(m,a[i]);return m};
window.SOmax=function(_,a){for(var m=-Infinity,i=0,n=a?a.length:0;i<n;i++)m=Math.max(m,a[i]);return m};
window.__AmiyoGridHooks=window.__AmiyoGridHooks||[];window.__AmiyoDataVer=window.__AmiyoDataVer||1;window.__amiyoBumpDataVer=function(){window.__amiyoDataVer=(window.__amiyoDataVer||1)+1};
/* === Early Boot Hooks & Guards === */

/* script[000] #cosmos-brain-head (orig L4) */
/* COSMOS brain: sees the question before the older rules; anything it does not fully understand goes on to them unchanged */
(function(){var B=window.CB={h:[],pre:[],ctx:{},log:[]};
function on(e){var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim()||!window.CX||!B.run)return;
 if(e.type==="click"){if(!(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")))return}
 else if(!(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target===i))return;
 var q=i.value.trim(),r;B.pass=null;try{r=B.run(q)}catch(x){console.warn("cosmos brain",x)}B.log.push(q);if(!r){if(B.pass)i.value=B.pass;return}
 window.amiyoPendingValueClarification=null;window.amiyoPendingIdClarification=null;
 e.preventDefault();e.stopImmediatePropagation();CX.last.push(q);i.value="";CX.say("You",q);CX.say("COSMOS",r)}
window.addEventListener("keydown",on,true);window.addEventListener("click",on,true)})();

/* script[001] #amiyo-perf-timers (orig L16) */
(function(){var si=window.setInterval;window.setInterval=function(f,t){if(typeof f!=="function")return si.apply(this,arguments);var a=[].slice.call(arguments,2);return si.call(window,function(){if(document.hidden)return;return f.apply(this,a)},t)}})();

/* script[002] #cosmos-fix-step02e-early (orig L17) */
(function(){
/* runs before every other COSMOS handler: tidies loose wording in the typed question (see cosmos-count-step02e) */
function inp(){return document.getElementById("aiPromptInput")}
function go(e){
  var i=inp();if(!i||!i.value.trim())return;
  if(e.type==="click"){if(!(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")))return}
  else if(!(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target===i))return;
  var q=i.value.trim(),r=q;
  try{if(window.__cxFix)r=window.__cxFix(q)||q}catch(x){}
  if(r!==q){window.__cx2pend={orig:q,text:r,t:Date.now()};i.value=r}else window.__cx2pend=null}
window.addEventListener("keydown",go,true);window.addEventListener("click",go,true);
})();

/* script[003] #cosmos-raw-step02 (orig L29) */
(function(){window.__cxFirst=[];function k(e){var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return;if(e.type==="click"){if(!(e.target.closest&&e.target.closest("#btnAiExecute")))return}else if(!(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target===i))return;if(!window.CX)return;var q=i.value.trim(),r;for(var n=0;n<window.__cxFirst.length&&!r;n++){try{r=window.__cxFirst[n](q)}catch(x){console.warn(x)}}if(!r)return;window.amiyoPendingValueClarification=null;window.amiyoPendingIdClarification=null;e.preventDefault();e.stopImmediatePropagation();CX.last.push(q);i.value="";CX.say("You",q);CX.say("COSMOS",r)}window.addEventListener("keydown",k,true);window.addEventListener("click",k,true)})();

/* script[018] (orig L2992) */
(function(){var errs=[];window.addEventListener("error",function(e){errs.push((e.message||"error")+(e.filename?" @"+String(e.filename).split("/").pop()+":"+e.lineno:""))});window.addEventListener("unhandledrejection",function(e){errs.push("promise: "+(e.reason&&e.reason.message||e.reason))});setTimeout(function(){var b=document.body;if(b&&(b.innerText||"").trim().length>40)return;var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#1a1d20;color:#f3f3f3;font:15px/1.5 system-ui,sans-serif;padding:24px;overflow:auto";d.innerHTML="<h2 style='margin:0 0 8px'>Sheet Omega could not start</h2><p>Open this file in Chrome (not a file preview). If it still fails, send a screenshot of this screen.</p><pre style='white-space:pre-wrap;background:#0006;padding:10px;border-radius:8px'>"+(errs.length?errs.join("\n").replace(/</g,"&lt;"):"No script error was reported (the viewer may be blocking JavaScript).")+"</pre>";(document.body||document.documentElement).appendChild(d)},4e3)})();

/* script[019] (orig L2994) */
(function(){function mk(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}["localStorage","sessionStorage"].forEach(function(n){var ok=true;try{window[n].getItem("__amiyo_probe")}catch(e){ok=false}if(!ok){try{Object.defineProperty(window,n,{value:mk(),configurable:true})}catch(e){}window.__amiyoMemoryStorage=true}})})();

/* script[020] (orig L2998) */
try{if(window.opener){window.opener=null}}catch(e){}window.addEventListener("submit",function(e){e.preventDefault();e.stopPropagation();return false},true);window.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest("a"):null;if(a){var h=a.getAttribute("href");if(!h||h==="#"||h.trim()===""||h.startsWith("javascript:")){e.preventDefault();e.stopPropagation();return false}}},true);
