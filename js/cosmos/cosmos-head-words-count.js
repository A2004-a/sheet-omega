/* === COSMOS Head Modules: Words, Count, Assist, Multi, Arrange, Sheet-Aware === */

/* script[004] #cosmos-words-step01 (orig L30) */
/* COSMOS chat step 1: everyday words. "pay", "paid", "score", "town", "collected" and similar words are matched to the real column headings,
   and the question is rewritten into the plain form the other COSMOS rules already answer. The user's own words stay in the chat bubble. */
(function(){
"use strict";
if(window.CosmosWords)return;
var SUP_HI="most|highest|maximum|max|largest|biggest|greatest|top|best|more",SUP_LO="least|lowest|minimum|min|smallest|fewest|worst|bottom|less";
var CONCEPTS=[
 {id:"fees",h:/fee|tuition|payment|paid|\bpay\b/i,w:"fee fees pay pays paid paying payment payments collected collection dues due"},
 {id:"salary",h:/salary|wage|ctc|income|earning|stipend|\bpay\b/i,w:"salary salaries wage wages earn earns earned earning earnings income incomes stipend pay paid"},
 {id:"amount",h:/amount|balance|expense|bill/i,w:"amount amounts money bill bills balance expense expenses spend spends spent spending"},
 {id:"price",h:/price|cost|rate|mrp/i,w:"price prices cost costs costing rate rates mrp"},
 {id:"marks",h:/mark|score|point|percent|grade|result|gpa/i,w:"mark marks score scores scored scoring point points gpa cgpa"},
 {id:"qty",h:/qty|quantity|units?\b|pieces?|pcs|stock/i,w:"qty quantity quantities unit units piece pieces pcs stock"},
 {id:"city",h:/city|town|place|location|area|village|district|region|state/i,w:"city cities town towns place places location locations area areas village villages district region"},
 {id:"item",h:/item|product|goods|article|material/i,w:"item items product products goods article articles"},
 {id:"age",h:/^age$|\bage\b/i,w:"age ages"},
 {id:"height",h:/height/i,w:"height heights"},
 {id:"weight",h:/weight/i,w:"weight weights"},
 {id:"att",h:/attend|present/i,w:"attendance attended"}
];
/* verb -> concepts to try, in order */
var VERBC={pay:["fees","amount","price","salary"],pays:["fees","amount","price","salary"],paid:["fees","amount","price","salary"],owe:["fees","amount"],owes:["fees","amount"],
 earn:["salary"],earns:["salary"],earned:["salary"],make:["salary"],makes:["salary"],made:["salary"],
 score:["marks"],scores:["marks"],scored:["marks"],get:["marks"],gets:["marks"],got:["marks"],obtain:["marks"],obtained:["marks"],secure:["marks"],secured:["marks"],
 spend:["amount","price"],spends:["amount","price"],spent:["amount","price"],buy:["qty"],buys:["qty"],bought:["qty"],purchased:["qty"],sell:["qty"],sold:["qty"]};
var ADJ={oldest:["age","hi"],elder:["age","hi"],eldest:["age","hi"],youngest:["age","lo"],tallest:["height","hi"],shortest:["height","lo"],heaviest:["weight","hi"],lightest:["weight","lo"],
 richest:["salary","hi"],poorest:["salary","lo"],costliest:["price","hi"],cheapest:["price","lo"]};
var ROWN="students?|pupils?|people|persons?|employees?|customers?|members?|patients?|workers?|staff|kids|children|candidates?|users?|clients?|records?|entries";
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function sing(w){w=String(w).toLowerCase();return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function words(s){return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)}
function sheetInfo(){
  var heads=[],vals={};
  try{var H=window.CosmosSheet.model().H;heads=H.map(function(h){return String(h.name)})}catch(e){}
  try{var T=window.CosmosAsk.table(),n=0;T.cols.forEach(function(c){c.cells.forEach(function(x){if(n++>30000)return;if(x.n===null&&x.v!==""&&x.v!=null)words(x.v).forEach(function(w){vals[w]=1;vals[sing(w)]=1})})})}catch(e){}
  return {heads:heads,vals:vals};
}
var MEMO=null;
function colFor(cid,info){
  var c=CONCEPTS.filter(function(k){return k.id===cid})[0];if(!c)return null;
  var hit=info.heads.filter(function(h){return c.h.test(h)});
  if(hit.length===1)return hit[0];
  if(hit.length>1){var ex=hit.filter(function(h){return c.w.split(" ").indexOf(sing(h.trim()))>=0||c.w.split(" ").indexOf(h.trim().toLowerCase())>=0});if(ex.length===1)return ex[0]}
  return null;
}
function colForVerb(v,info){var l=VERBC[v.toLowerCase()];if(!l)return null;for(var i=0;i<l.length;i++){var h=colFor(l[i],info);if(h)return h}return null}
function colForWord(w,info){
  var lw=w.toLowerCase(),sw=sing(lw);
  if(info.vals[lw]||info.vals[sw])return null;                       /* the word is a value in the sheet: leave it */
  var hw={};info.heads.forEach(function(h){words(h).forEach(function(x){hw[x]=1;hw[sing(x)]=1})});
  if(hw[lw]||hw[sw])return null;                                      /* the word is already in a heading */
  for(var i=0;i<CONCEPTS.length;i++){var c=CONCEPTS[i];
    if(c.w.split(" ").indexOf(lw)<0)continue;
    var h=colFor(c.id,info);if(h)return h}
  return null;
}
function reword(q){
  var raw=String(q||"").trim();
  if(!raw||raw[0]==="/"||raw[0]==="="||/["“”]/.test(raw))return raw;
  if(/^(?:please\s+)?(?:rename|relabel|call|name|title|label|replace|find|search|translate|type|write|enter)\b/i.test(raw)||/\b(?:called|named|titled|renamed?)\b/i.test(raw))return raw;
  var info=sheetInfo();if(!info.heads.length)return raw;
  var s=raw.replace(/[‘’]/g,"'").replace(/\s+/g," "),was=s,m;
  var SUP="("+SUP_HI+"|"+SUP_LO+")",hi=new RegExp("^(?:"+SUP_HI+")$","i");
  var dir=function(w){return hi.test(w)?"highest":"lowest"};
  /* A. how much did Neha pay / how many marks did Neha get / what did Neha score */
  var verbs=Object.keys(VERBC).join("|");
  if(m=s.match(new RegExp("^(?:how much|how many (?:marks|points|units|pieces)|what)\\s+(?:did|does|do|has|have|will|would)\\s+(.+?)\\s+("+verbs+")(?:\\s+(?:in total|altogether|so far|in all))?\\s*\\??$","i"))){
    var h=colForVerb(m[2],info);if(h&&!/^(?:all|everyone|everybody|they|we|you)$/i.test(m[1]))return "what is "+m[1].replace(/'s$/,"")+"'s "+h}
  /* B1. who paid the least / which student scored the most */
  if(m=s.match(new RegExp("^(who|which\\s+\\w+|what\\s+\\w+)\\s+(?:has\\s+|have\\s+)?("+verbs+")\\s+(?:the\\s+)?"+SUP+"\\b(?:\\s+\\w+)?\\s*\\??$","i"))){
    var h1=colForVerb(m[2],info);if(h1)return m[1]+" has the "+dir(m[3])+" "+h1}
  /* B2. highest paid, top scorer, topper, lowest scorer */
  if(m=s.match(new RegExp("^(?:who|which\\s+\\w+)\\s+(?:is|are|was)\\s+(?:the\\s+)?"+SUP+"\\s+(paid|scorer|scoring|earner|earning|spender)\\s*\\??$","i"))||s.match(new RegExp("^(?:who is\\s+)?(?:the\\s+)?"+SUP+"\\s+(paid|scorer|earner|spender)\\s*\\??$","i"))){
    var vb={paid:"paid",scorer:"scored",scoring:"scored",earner:"earned",earning:"earned",spender:"spent"}[m[2].toLowerCase()];var h2=colForVerb(vb,info);if(h2)return "who has the "+dir(m[1])+" "+h2}
  if(m=s.match(/^(?:who is\s+)?(?:the\s+)?(topper|class topper|top student|best student)\s*\??$/i)){var h3=colFor("marks",info);if(h3)return "who has the highest "+h3}
  /* B3. who is the oldest / tallest / heaviest */
  if(m=s.match(/^(?:who|which\s+\w+)\s+(?:is|are|was)\s+(?:the\s+)?(oldest|elder|eldest|youngest|tallest|shortest|heaviest|lightest|richest|poorest|costliest|cheapest)\s*\??$/i)){
    var a=ADJ[m[1].toLowerCase()],h4=colFor(a[0],info);if(h4)return "who has the "+(a[1]==="hi"?"highest":"lowest")+" "+h4}
  /* C. how old is Ravi / how tall is Ravi / how much does Ravi weigh */
  if(m=s.match(/^how\s+(old|tall)\s+(?:is|are|was)\s+(.+?)\s*\??$/i)){var h5=colFor(m[1].toLowerCase()==="old"?"age":"height",info);if(h5)return "what is "+m[2]+"'s "+h5}
  if(m=s.match(/^how much\s+(?:does|do|did)\s+(.+?)\s+weigh\s*\??$/i)){var h6=colFor("weight",info);if(h6)return "what is "+m[1]+"'s "+h6}
  /* step 2: counts and shares */
  var hwS={};info.heads.forEach(function(h){words(h).forEach(function(x){hwS[x]=1;hwS[sing(x)]=1})});
  var isVal=function(t){var w=words(t);return w.length>0&&w.every(function(x){return info.vals[x]||info.vals[sing(x)]})};
  var isHead=function(t){var w=words(t);return w.length>0&&w.every(function(x){return hwS[x]||hwS[sing(x)]})};
  var PCT="(?:percent|percentage|share|proportion|fraction|ratio)";
  /* what percent / share of items are Pen -> percentage of Pen */
  if(m=s.match(new RegExp("^(?:what|how much)\\s+(?:is\\s+the\\s+)?"+PCT+"\\s+of\\s+(?:the\\s+|all\\s+)?(.+?)\\s+(?:are|is)\\s+(?:from\\s+|in\\s+)?(.+?)\\s*\\??$","i"))){
    if(isHead(m[1])&&isVal(m[2]))return "percentage of "+m[2]}
  /* share / proportion / fraction of X -> percentage of X */
  if(new RegExp("\\b(?:share|proportion|fraction)\\s+of\\b","i").test(s)){s=s.replace(/\b(?:share|proportion|fraction)\s+of\b/ig,"percentage of")}
  /* how many items are Pen / count of Pen items -> how many Pen */
  if(m=s.match(/^(?:how many|number of|count(?: of)?)\s+(.+?)\s+(?:are|is|do we have|have we got)\s+(.+?)\s*\??$/i)){
    if(isHead(m[1])&&isVal(m[2])&&!isVal(m[1]))return "how many "+m[2]}
  if(m=s.match(/^(?:how many|number of|count(?: of)?)\s+(?:the\s+)?(.+?)\s+(?:items?|rows?|records?|entries|students?|people|persons?|products?)\s*\??$/i)){
    if(isVal(m[1])&&!isHead(m[1]))return "how many "+m[1]}
  /* how many boys and girls -> rows per Gender */
  if(/^how many\s+(?:boys?|men|males?|girls?|women|females?)\s+(?:and|or|&)\s+(?:boys?|men|males?|girls?|women|females?)\s*\??$/i.test(s)){
    var gh=info.heads.filter(function(h){return /gender|sex/i.test(h)});if(gh.length===1)return "number of students per "+gh[0]}
  /* D. single words: pay -> Fees, score -> Marks, town -> City */
  s=s.replace(/[A-Za-z]+/g,function(w){var h=colForWord(w,info);return h||w});
  /* E. "Fees collected" -> "Fees", "collected Fees" -> "Fees" */
  info.heads.forEach(function(h){
    var e=esc(h);
    s=s.replace(new RegExp("\\b("+e+")\\s+(?:collected|received|paid|earned|spent|obtained|pending|outstanding|scored|total)\\b(?!\\s+(?:by|per))","i"),"$1");
    s=s.replace(new RegExp("\\b(?:collected|received|paid|earned|spent|obtained|scored)\\s+("+e+")\\b","i"),"$1");
  });
  /* F. "fees of all students from Delhi" -> "fees from Delhi" (students are the rows, not a value in the sheet) */
  var rn=new RegExp("\\s+(?:of|for|among)\\s+(?:all\\s+(?:the\\s+)?|the\\s+|every\\s+|each\\s+)?("+ROWN+")\\b(?=\\s+(?:from|in|at|with|where|whose|having|living|staying|belonging|residing)\\b|\\s*[?.!]*$)","i");
  if(!/\b(?:percent|percentage|%|share|proportion|ratio|rate|how many|count|number)\b/i.test(s)&&(m=s.match(rn))){var ww=m[1].toLowerCase();if(!info.vals[ww]&&!info.vals[sing(ww)]&&info.heads.map(function(h){return sing(h.toLowerCase())}).indexOf(sing(ww))<0)s=s.replace(rn,"")}
  s=s.replace(/\s{2,}/g," ").trim();
  return s===was?raw:s;
}
/* ---- wiring: runs before every other COSMOS keyboard handler ---- */
var pend=null;
function input(){return document.getElementById("aiPromptInput")}
function go(e){
  var i=input();if(!i||!i.value)return;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return;
  if(e.type==="click"){if(!(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")))return}
  else if(!(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target===i))return;
  var q=i.value.trim(),r;
  try{r=reword(q)}catch(err){r=q}try{if(window.CosmosCount){var r2=window.CosmosCount.rewrite(r,sheetInfo());if(r2&&r2!==r)r=r2}}catch(err2){}
  if(r&&r!==q){pend={orig:q,text:r,t:Date.now()};i.value=r}else pend=null;
}
window.addEventListener("keydown",go,true);
window.addEventListener("click",go,true);
/* the chat bubble keeps what the person typed, with a small note of how it was read */
function watch(){
  var box=document.getElementById("chatMessages");if(!box||box.__cw)return;box.__cw=1;
  new MutationObserver(function(list){
    if(!pend)return;
    list.forEach(function(m){m.addedNodes.forEach(function(n){
      if(!n.classList||!n.classList.contains("chat-bubble")||!n.classList.contains("user"))return;
      if(!pend||Date.now()-pend.t>4000)return;
      var meta=n.querySelector(".chat-bubble-meta"),t=null;
      Array.prototype.forEach.call(n.children,function(c){if(c!==meta&&!t&&c.textContent.trim()===pend.text)t=c});
      if(!t)return;
      t.textContent=pend.orig;
      var note=document.createElement("div");note.style.cssText="font-size:11px;opacity:.7;margin-top:3px";note.textContent="read as: "+pend.text;n.appendChild(note);
      pend=null;
    })});
  }).observe(box,{childList:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch);else watch();
var _cwIv=setInterval(function(){if(document.getElementById("chatMessages")&&document.getElementById("chatMessages").__cw){clearInterval(_cwIv);return}watch()},2000);
window.CosmosWords={reword:reword,sheetInfo:sheetInfo,version:1};
})();

/* script[005] #cosmos-count-step02 (orig L181) */
/* COSMOS chat step 2: count and share questions.
   (a) rewrite loose wording into the plain form COSMOS already answers ("most common item", "how many Pen items did we sell", "what portion of the class is from Delhi")
   (b) answer comparisons directly: "girls vs boys", "are there more boys than girls", "is Pen more than Book", "difference between Delhi and Pune". */
(function(){
"use strict";
if(window.CosmosCount)return;
function low(s){return String(s).toLowerCase().replace(/\s+/g," ").trim()}
function sing(w){w=low(w);return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function words(s){return low(s).split(/[^a-z0-9]+/).filter(Boolean)}
var GEN={boy:"m",boys:"m",man:"m",men:"m",male:"m",males:"m",gent:"m",gents:"m",girl:"f",girls:"f",woman:"f",women:"f",lady:"f",ladies:"f",female:"f",females:"f"};
var GENERIC=/^(?:class|students?|people|persons?|everyone|everybody|data|sheet|total|group|batch|items?|rows?|records?|entries|products?|customers?|members?|employees?|staff|list|whole|all|us|we)$/i;
var NOUNS="items?|rows?|records?|entries|students?|people|persons?|products?|pieces|units|customers?|members?|employees?";
function pct(n,t){return t?(Math.round(n/t*1000)/10)+"%":"0%"}
/* ---------- (a) rewrites ---------- */
function findHead(txt,info){
  var w=words(txt).filter(function(x){return!/^(?:the|a|an|of|our|this|that|which|what)$/.test(x)});if(!w.length)return null;
  var last=sing(w[w.length-1]),hit=null;
  info.heads.forEach(function(h){if(hit)return;var hw=words(h);if(hw.map(sing).indexOf(last)>=0&&(w.length===1||low(h)===low(w.join(" "))||w.every(function(x){return hw.map(sing).indexOf(sing(x))>=0})))hit=h});
  return hit;
}
function rewrite(s,info){
  if(!s||s[0]==="/"||s[0]==="="||!info||!info.heads.length)return s;
  var t=String(s).replace(/[‘’]/g,"'").replace(/\s+/g," ").trim(),m,hw={};
  info.heads.forEach(function(h){words(h).forEach(function(x){hw[x]=1;hw[sing(x)]=1})});
  var isVal=function(x){var w=words(x);return w.length>0&&w.every(function(y){return info.vals[y]||info.vals[sing(y)]})};
  var isHead=function(x){var w=words(x);return w.length>0&&w.every(function(y){return hw[y]||hw[sing(y)]})};
  /* most / least common X */
  var who=null,dirw=null;
  if(m=t.match(/^(?:which|what)\s+(.+?)\s+(?:is|are|appears?|occurs?|repeats?|comes?(?:\s+up)?|shows?\s+up)\s+(?:the\s+)?(most|least)(?:\s+(?:common(?:ly)?|popular|frequent(?:ly)?|often|used|repeated|times?))?\s*\??$/i)){who=m[1];dirw=m[2]}
  else if(m=t.match(/^(?:(?:what|which)(?:\s+is|\s+are)?\s+)?(?:the\s+)?(most|least)\s+(?:common|popular|frequent|repeated|used)\s+(.+?)\s*\??$/i)){who=m[2];dirw=m[1]}
  if(who){var hd=findHead(who,info);if(hd)return "which "+hd+" has the "+(low(dirw)==="most"?"most":"fewest")+" rows"}
  /* how many Pen items did we sell / do we have */
  if((m=t.match(/^(?:how many|number of|count(?:\s+of)?)\s+(.+?)\s+(?:did|do|have|has|were|are|was)\s+(?:we|you|i|they|there|the\s+\w+)\b.*$/i))){
    var core=m[1].replace(new RegExp("\\s+(?:"+NOUNS+")$","i"),"").replace(/^(?:the|all)\s+/i,"");
    if(core&&isVal(core)&&!isHead(core))return "how many "+core;
  }
  /* what portion / part / share of the class is from Delhi / are girls */
  if((m=t.match(/^(?:what|how much|which)\s+(?:is\s+the\s+)?(?:portion|part|proportion|fraction|share|bit|slice|percentage|percent|%)\s+of\s+(?:the\s+|all\s+|our\s+)?(.+?)\s+(?:is|are|come|comes|belongs?|belong|lives?|live|stays?)\s+(?:from\s+|in\s+|to\s+|of\s+)?(.+?)\s*\??$/i))){
    if(GENERIC.test(m[1].trim())||isHead(m[1])){var v=m[2].replace(/^(?:the\s+)?/,"");if(isVal(v)||GEN[low(v)])return "percentage of "+v}
  }
  if((m=t.match(/^how much of (?:the\s+|our\s+)?(.+?)\s+(?:is|are)\s+(?:from\s+|in\s+)?(.+?)\s*\??$/i))){
    if(GENERIC.test(m[1].trim())){var v2=m[2];if(isVal(v2)||GEN[low(v2)])return "percentage of "+v2}
  }
  return s;
}
/* ---------- (b) comparisons ---------- */
function table(){try{return window.CosmosAsk.table()}catch(e){return null}}
function resolve(term,T){
  var x=low(term).replace(/^(?:the\s+)?(?:(?:number|count|share|percentage|percent|total)\s+of\s+)?(?:the\s+|all\s+)?/,"").replace(new RegExp("\\s+(?:"+NOUNS+"|count|number)$"),"").trim();
  if(!x)return null;
  var found=[],g=GEN[x];
  T.cols.forEach(function(c){
    if(c.type&&c.type!=="text")return;
    var seen={};c.cells.forEach(function(k){if(k.v===""||k.v==null||k.n!==null&&k.n!==undefined)return;var v=String(k.v).trim(),lv=low(v);if(seen[lv])return;seen[lv]=1;
      var ok=lv===x||sing(lv)===sing(x);
      if(!ok&&g){ok=g==="m"?/^(?:m|male|man|boy|gent)$/.test(lv):/^(?:f|female|woman|girl|lady)$/.test(lv)}
      if(ok)found.push({col:c,val:v,lv:lv})})});
  if(found.length!==1)return null;
  var f=found[0];f.shown=g&&low(term).replace(/^(?:the\s+)?/,"")!==f.lv?cap(x)+(f.val.length<=2?" ("+f.val+")":"/"+f.val):f.val;return f;
}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function count(f){var n=0;f.col.cells.forEach(function(k){if(low(k.v)===f.lv)n++});return n}
function total(f){var n=0;f.col.cells.forEach(function(k){if(k.v!==""&&k.v!=null)n++});return n}
function num(n){return String(n)}
function compare(q){
  var t=String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:please|pls|can you|could you|tell me|show me)\s+/i,"").replace(/^(?:hey|hi|cosmos)[, ]+/i,"");
  if(!t||t[0]==="/"||t[0]==="=")return;
  var m,A,B,kind="vs",sense="more";
  if(m=t.match(/^(?:are there|do we have|is there|have we got|do i have|were there)\s+(more|fewer|less)\s+(.+?)\s+than\s+(.+)$/i)){kind="yn";sense=m[1];A=m[2];B=m[3]}
  else if(m=t.match(/^(?:is|are|was|were)\s+(?:the\s+)?(.+?)\s+(more|fewer|less|greater|higher|lower|bigger|larger|smaller)\s+than\s+(.+)$/i)){kind="yn";sense=/fewer|less|lower|smaller/i.test(m[2])?"fewer":"more";A=m[1];B=m[3]}
  else if(m=t.match(/^(?:which|who|what)\s+(?:is|are)\s+(more|less|fewer|higher|lower|bigger|larger|smaller)\s*[,:]?\s*(.+?)\s+or\s+(.+)$/i)){sense=/fewer|less|lower|smaller/i.test(m[1])?"fewer":"more";A=m[2];B=m[3]}
  else if(m=t.match(/^(.+?)\s+or\s+(.+?)[,]?\s+(?:which|who)\s+(?:is|are)\s+(more|less|fewer|higher|lower|bigger|larger|smaller)$/i)){sense=/fewer|less|lower|smaller/i.test(m[3])?"fewer":"more";A=m[1];B=m[2]}
  else if(m=t.match(/^(?:what(?:'s| is)\s+the\s+)?(?:difference|gap)\s+between\s+(.+?)\s+and\s+(.+)$/i)){kind="diff";A=m[1];B=m[2]}
  else if(m=t.match(/^(?:compare\s+)?(.+?)\s+(?:vs\.?|versus|v\/s|against|compared\s+(?:to|with))\s+(.+)$/i)){A=m[1];B=m[2]}
  else if(m=t.match(/^compare\s+(.+?)\s+(?:and|with|to)\s+(.+)$/i)){A=m[1];B=m[2]}
  else return;
  var T=table();if(!T||!T.cols||!T.cols.length)return;
  var a=resolve(A,T),b=resolve(B,T);if(!a||!b||a.col!==b.col||a.lv===b.lv)return;
  var ca=count(a),cb=count(b),tot=total(a),col=a.col.name;
  var lines=[];
  if(kind==="yn"){
    var yes=sense==="more"?ca>cb:ca<cb,eq=ca===cb;
    var d=Math.abs(ca-cb);
    lines.push(eq?"No — they are equal: "+a.shown+" "+ca+", "+b.shown+" "+cb+".":(yes?"Yes":"No")+" — "+a.shown+": "+ca+" and "+b.shown+": "+cb+" ("+a.shown+" is "+(ca>cb?"higher":"lower")+" by "+d+").");
  }else{
    lines.push(a.shown+": "+ca+" ("+pct(ca,tot)+")");lines.push(b.shown+": "+cb+" ("+pct(cb,tot)+")");
    if(ca===cb)lines.push("Both are equal.");
    else{var hi=ca>cb?a:b,lo=ca>cb?b:a,d=Math.abs(ca-cb);
      if(sense==="fewer")lines.push(lo.shown+" has fewer — by "+d+".");
      else lines.push(hi.shown+" has more — by "+d+(kind==="diff"?"":"."))}
  }
  lines.push("Out of "+tot+" rows ("+col+").");
  return lines.join("\n");
}
(window.__cxFirst=window.__cxFirst||[]).push(function(q){try{return compare(q)}catch(e){console.warn(e)}});
window.CosmosCount={rewrite:rewrite,compare:compare,version:2};
})();

/* script[006] #cosmos-assist (orig L280) */
/* COSMOS step 9: clarifying questions with tappable answers, previews, "did you mean", undo by chat.
   It only steps in when a request is incomplete, misspelled, impossible or risky; everything else passes straight through. */
(function(){
"use strict";
if(window.CosmosAssist)return;
var pending=null,bypass=false,mark=null;
function A(){return window.AmiyoApp}
function M(){return window.CosmosSheet.model()}
function low(s){return String(s).toLowerCase().replace(/\s+/g," ").trim()}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
function dist(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function cellText(m,r,h){var x=m.rows[r]&&m.rows[r][h.c];return x?x.text.trim():""}
function isNum(t){var s=t.replace(/[,$₹%\s]/g,"");return s!==""&&isFinite(Number(s))}
function type(m,h){var f=0,n=0,d=0;m.data.forEach(function(r){var t=cellText(m,r,h);if(!t)return;f++;if(/^\d{4}-\d\d?-\d\d?$|^\d\d?[\/-]\d\d?[\/-]\d{4}$/.test(t))d++;else if(isNum(t))n++});return d&&d>=f*.7?"date":n&&n>=f*.7?"num":"text"}
function names(m,kind){return m.H.filter(function(h){return h.name&&(!kind||type(m,h)===kind)}).map(function(h){return h.name})}
function known(m,x){var n=low(x).replace(/^(?:the )/,"").replace(/ column$/,"");if(/^[a-z]$/.test(n))return true;
  return m.H.some(function(h){var k=low(h.name);return k===n||k===n+"s"||k+"s"===n||(" "+k+" ").indexOf(" "+n+" ")>=0})}
function nearest(list,x){var n=low(x);return list.slice().sort(function(a,b){return dist(low(a),n)-dist(low(b),n)})}

function say(text,options){
  window.CosmosSheet.bubble("COSMOS",text);
  if(!options||!options.length)return;
  var box=document.getElementById("chatMessages"),row=document.createElement("div");row.className="cx-chips";row.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px";
  options.forEach(function(o){var b=document.createElement("button");b.type="button";b.textContent=o;
    b.style.cssText="min-height:36px;padding:6px 12px;border-radius:18px;border:1px solid #a855f7;background:transparent;color:inherit;font:inherit;cursor:pointer";
    b.addEventListener("click",function(e){e.stopPropagation();if(!row.isConnected||row.dataset.done)return;var i=document.getElementById("aiPromptInput");i.value=o;document.getElementById("btnAiExecute").click()});row.appendChild(b)});
  box.lastElementChild.appendChild(row);box.scrollTop=box.scrollHeight}
function close(){[].forEach.call(document.querySelectorAll(".cx-chips"),function(r){r.dataset.done="1";r.style.opacity=".45";[].forEach.call(r.children,function(b){b.disabled=true})})}

/* send a finished command through the normal handlers */
function dispatch(cmd,then){
  var box=document.getElementById("chatMessages");
  setTimeout(function(){
    var i=document.getElementById("aiPromptInput"),n=box.querySelectorAll(".chat-bubble").length;bypass=true;i.value=cmd;
    try{document.getElementById("btnAiExecute").click()}finally{bypass=false}
    [].slice.call(box.querySelectorAll(".chat-bubble"),n).forEach(function(b){if(b.classList.contains("user"))b.remove()});
    if(then)setTimeout(function(){var all=box.querySelectorAll(".chat-bubble");then(all.length?all[all.length-1].innerText:"")},900)},0)}

/* ---------- what needs a question first ---------- */
function ask(text,options,make){return{text:text,options:options,make:make}}
function pick(options){return function(a){var same=options.filter(function(o){return low(o)===low(a)});if(same.length)return same[0];var n=low(a).replace(/^(?:by|column) /,"").replace(/ column$/,"");
  if(/^\d+$/.test(n)&&options[+n-1]!==undefined&&options.indexOf(n)<0)return options[+n-1];
  var hit=options.filter(function(o){return low(o)===n});if(hit.length)return hit[0];
  hit=options.filter(function(o){return n.length>=4&&dist(low(o),n)===1});return hit.length===1?hit[0]:null}}
function choose(text,options,toCommand){var p=pick(options);return ask(text,options,function(a){var o=p(a);return o===null?null:toCommand(o)})}

function values(m){var cols=m.H.filter(function(h){return h.name&&type(m,h)==="text"}),best=null;
  cols.forEach(function(h){var u={};m.data.forEach(function(r){var t=cellText(m,r,h);if(t)u[t]=1});var k=Object.keys(u);if(k.length>1&&k.length<m.data.length&&k.length<=8&&(!best||k.length>best.length))best=k});return best||[]}

var SKIP=" show only filter hide highlight hilight shade sirf shudhu rows row with where above below over under than more less between green yellow blue pink purple orange dikhao dekhao karo koro wale wala column sheet data table total average from this that them those what have value values name names list please top bottom highest lowest students records entries blank empty ".split(" ");
function typo(m,q){
  var s=low(q).replace(/[?!.]+$/,""),cmd=/^(?:show only|only show|filter|hide|highlight|hilight|sirf|shudhu)\b/.test(s),who=/^(?:what is |show |details of )?[a-z]+(?:'s| ka| er)\b/.test(s),inn=/\b(?:in|from) [a-z]+/.test(s);
  if(!cmd&&!who&&!inn)return null;
  var vocab={},vals={};m.H.forEach(function(h){low(h.name).split(" ").forEach(function(w){vocab[w]=1;vocab[w+"s"]=1;vocab[w.replace(/s$/,"")]=1})});
  m.data.forEach(function(r){m.H.forEach(function(h){var t=cellText(m,r,h);if(isNum(t))return;t.split(/\s+/).forEach(function(w){var k=low(w);if(/^[a-z]{3,}$/.test(k))vals[k]=w})})});
  var words=s.split(" ");
  for(var i=0;i<words.length;i++){var w=words[i].replace(/'s$/,"");
    if(!/^[a-z]{3,}$/.test(w)||vals[w]||vocab[w]||SKIP.indexOf(w)>=0)continue;
    if(!cmd&&!(who&&i<=2)&&!/^(?:in|from)$/.test(words[i-1]||""))continue;
    var c=Object.keys(vals).filter(function(v){var d=dist(v,w);return d===1&&w.length>=3||d===2&&w.length>=6});
    if(c.length===1){var fixed=q.replace(new RegExp("\\b"+w+"\\b","i"),vals[c[0]]);
      return ask("I couldn’t find “"+w+"” in this sheet. Did you mean "+vals[c[0]]+"?",["Yes","No"],function(a){return/^(?:yes|y|haan|han|ha|ok|okay|hya)$/i.test(a)?fixed:null})}}
  return null}

function replacePlan(m,q){
  var x=/^(?:find and )?replace\s+(.+?)\s+with\s+(.+?)(?:\s+(?:in|on|within|inside|from)\s+(?:the\s+)?(?:column\s+)?(.+?))?[.]?$/i.exec(q);if(!x)return null;
  var strip=function(t){return t.trim().replace(/^["'“‘](.*)["'”’]$/,"$1")},f=strip(x[1]),t=strip(x[2]),cols=m.H;
  if(x[3]){cols=m.H.filter(function(h){return low(h.name)===low(x[3])});if(!cols.length)return null}
  var hits=[],safe=f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),C=A().workbook.sheets[A().workbook.active].cells;
  m.data.forEach(function(r){cols.forEach(function(h){var c=C[h.L+r];if(c&&typeof c.raw==="string"&&c.raw.charAt(0)!=="="&&new RegExp(safe,"i").test(c.raw))hits.push({id:h.L+r,a:c.raw,b:c.raw.replace(new RegExp(safe,"gi"),function(){return t})})})});
  if(!hits.length)return null;
  return{n:hits.length,text:"Preview: "+pl(hits.length,"cell")+" would change.\n"+hits.slice(0,6).map(function(h){return"• "+h.id+": "+h.a+" → "+h.b}).join("\n")+(hits.length>6?"\n… and "+(hits.length-6)+" more":"")}}
function yesTo(cmd){return function(a){return/^(?:yes|y|yeah|haan|han|ha|ok|okay|hya|do it|confirm)$/i.test(a)?cmd:null}}

function check(q){
  var s=q.replace(/[?!.।]+$/,"").trim(),l=low(s),m=M(),x,o;
  if(!m.H.length||!m.data.length){
    if(/^(?:sort|filter|highlight|show only|delete|rename|total|average)\b/i.test(s))return{reply:"This sheet has no table yet. Put headings in row 1 and data below, or open a file, then ask again."};
    return null}
  var cols=names(m),nums=names(m,"num");
  /* "sum of D" means the column under letter D */
  if((x=/^(?:what is )?(?:the )?(total|sum|average|median|highest|lowest)(?: of)? (?:column )?([a-z])$/i.exec(s))){o=m.H.filter(function(h){return h.L===x[2].toUpperCase()&&h.name})[0];if(o)return{run:x[1]+" of "+o.name}}
  if((x=/^preview (.+)$/i.exec(s))){var cmd=x[1],rp=replacePlan(m,cmd),p=rp?rp.text:window.CosmosArrange&&window.CosmosArrange.preview(cmd);
    if(!p)return{reply:"I can preview sort, filter, highlight and replace, for example “preview sort by "+(nums[0]||cols[0])+"”. Before deleting several rows I already show them and ask."};
    var a=ask(p+"\nNothing has changed yet. Do it?",["Yes","No"],yesTo(cmd));return a}
  if(/^(?:delete|remove|hatao)$/i.test(s))return choose("What should I delete?",["Empty rows","Duplicate rows","A column","A row"],function(o){return{"Empty rows":"delete empty rows","Duplicate rows":"remove duplicate rows"}[o]||{next:check(o==="A column"?"delete column":"delete row")}});
  if(/^(?:delete|remove) (?:a |the )?column$/i.test(s))return choose("Which column should I delete?",cols,function(c){return"delete column "+c});
  if(/^(?:delete|remove) (?:a |the )?row$/i.test(s)){var last=m.data[m.data.length-1];return ask("Which row number? Your data is in rows "+m.data[0]+" to "+last+".",[],function(a){var n=/^(?:row )?(\d+)$/i.exec(a);return n?"delete row "+n[1]:null})}
  var rename=function(c){return ask("What should the new name of “"+c+"” be?",[],function(a){return/^(?:sort|delete|remove|show|total|average|highlight|filter|add|undo|what|how)\b/i.test(a)?null:"rename column "+c+" to "+a})};
  if(/^rename(?: a| the)?(?: column| heading)?$/i.test(s))return choose("Which column should I rename?",cols,function(c){return{next:rename(c)}});
  if((x=/^rename (?:the )?column (.+?) (?:to|as) (.+)$/i.exec(s))&&!known(m,x[1]))return choose("There is no column called “"+x[1]+"”. Which one should become “"+x[2]+"”?",nearest(cols,x[1]),function(c){return"rename column "+c+" to "+x[2]});
  if((x=/^rename (?:the )?column (.+)$/i.exec(s))&&!/ (?:to|as) /i.test(x[1])&&known(m,x[1]))return rename(x[1]);
  if((x=/^(?:delete|remove) (?:the )?column (.+)$/i.exec(s))&&!/,| and /.test(x[1])&&!known(m,x[1]))return choose("There is no column called “"+x[1]+"”. Which column did you mean?",nearest(cols,x[1]),function(c){return"delete column "+c});
  if(/^(?:highlight|hilight|filter|show only)(?: rows?)?$/i.test(s)){var verb=/^h/i.test(s)?"highlight":"show only",opts=values(m).concat(nums[0]?["top 3 "+nums[0]]:[]);
    if(verb==="show only")opts=values(m);
    if(opts.length)return choose("Which rows should I "+(verb==="highlight"?"highlight":"show")+"? Tap one, or type a condition like “"+(nums[0]||cols[0])+" above 40”.",opts,function(v){return verb+" "+v})}
  if(window.CosmosArrange){var prev=window.CosmosArrange.preview(s);
    if(prev&&/^Sort by which column\?/.test(prev)){var dir=/high|newest|latest|largest|biggest|desc/i.test(s)?" high to low":"";return choose("Which column should I sort by?",nums.length&&dir?nums:cols,function(c){return"sort by "+c+dir})}
    if(prev&&(x=/^I couldn’t find a column called “(.+?)”, so I didn’t sort/.exec(prev))){var d2=/high to low|desc/i.test(s)?" high to low":"";return choose("There is no column called “"+x[1]+"”. Which one should I sort by?",nearest(cols,x[1]),function(c){return"sort by "+c+d2})}}
  if((x=/^(?:what is |show )?(?:the )?(total|sum|average|median|highest|lowest)(?: of)? (?:the )?(.+)$/i.exec(s))){
    o=m.H.filter(function(h){return low(h.name)===low(x[2])})[0];
    if(o&&type(m,o)==="text"&&nums.length)return choose(o.name+" holds text, so it has no "+x[1].toLowerCase()+". Did you mean one of these?",["count by "+o.name].concat(nums.map(function(c){return x[1].toLowerCase()+" "+c})),function(v){return v})}
  var r=replacePlan(m,s);if(r&&r.n>1)return ask(r.text+"\nShall I replace them?",["Yes","No"],yesTo(s));
  return typo(m,s)}

/* ---------- undo and redo ---------- */
function history(q){
  var x=/^(?:(undo)(?: (?:it|that|karo|koro|kar do))?|wapas karo|wapas kar do|ager moto koro|(redo)(?: (?:it|that))?)(?: (\d+)(?: (?:times|steps|changes))?)?[.!]?$/i.exec(q),all=/^undo (?:all(?: of (?:that|it|them))?|everything|(?:the )?last message|sab)[.!]?$/i.test(q);
  if(!x&&!all)return null;
  var redo=!!(x&&x[2]),depth=function(){return redo?A().redoDepth:A().undoDepth},want=all?99:Math.min(+x[3]||1,50),done=0;
  if(all&&(mark===null||A().undoDepth<=mark))return"Your last message did not change anything, so there is nothing to undo.";
  while(done<want&&depth()>0){if(all&&A().undoDepth<=mark)break;var d=depth();redo?A().redo():A().undo();if(depth()>=d)break;done++}
  if(!done)return redo?"There is nothing to redo.":"There is nothing to undo.";
  return(redo?"Redid ":"Undid ")+pl(done,"change")+(all?" from your last message":"")+". Say “"+(redo?"undo":"redo")+"” to reverse that."}

function show(a){pending=a;say(a.text,a.options)}
function handle(){
  if(bypass||!window.CosmosSheet)return false;
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return false;
  var q=i.value.trim(),Mu=window.CosmosMulti,inside=Mu&&Mu.busy();
  function mine(){window.CosmosSheet.bubble("You",q);i.value="";return true}
  if(pending){
    var p=pending;pending=null;close();
    if(/^(?:no|n|nope|cancel|stop|nahi|nahin|na|rehne do|thak|leave it)[.!]?$/i.test(q)){mine();var dropped=Mu&&Mu.take();say("Okay, nothing changed."+(dropped?" I also dropped the remaining tasks.":""));return true}
    var cmd=p.make(q);
    if(cmd){mine();if(cmd.next){show(cmd.next);return true}
      var w=Mu&&Mu.take();
      dispatch(cmd,function(reply){if(!w)return;if(pending||/\byes\b/i.test(reply))Mu.hold(w);else Mu.resume(w)});return true}}
  var h=history(q);if(h){mine();say(h);return true}
  if(!inside){mark=A().undoDepth;if(Mu){Mu.take();if(Mu.split(q).length>1)return false}}
  if(q.length>300||/^[\/=]/.test(q))return false;
  var r;try{r=check(q)}catch(e){console.error("CosmosAssist",e);return false}
  if(!r)return false;
  mine();if(r.run)dispatch(r.run);else if(r.reply)say(r.reply);else show(r);return true}
function onClick(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}}
addEventListener("click",onClick,true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosAssist={pending:function(){return!!pending},version:9};
})();

/* script[007] #cosmos-multi (orig L422) */
/* COSMOS step 8: several tasks in one message, run one after another through the normal handlers.
   "sort by marks and highlight Delhi", "Delhi highlight karo aur marks se sort karo", "how many scored above 40, then highlight them".
   A message is only split where the next part clearly starts a new task, so "Delhi and Mumbai" or "between 40 and 60" stay whole.
   If a task fails or asks a question, the ones after it are not run. A task that needs "yes" pauses the list. */
(function(){
"use strict";
if(window.CosmosMulti)return;
var running=false,queue=null;
var VERB="(?:(?:please|pls|also|now|finally) )?(?:sort|arrange|reorder|highlight|hilight|shade|filter|hide|unhide|show|list|delete|remove|add|insert|rename|clear|make|set|fill|replace|color|colour|bold|italic|underline|format|duplicate|how many|what|who|which|top \\d|bottom \\d|sirf|shudhu|kitne|koto)\\b";
var STAT="(?:(?:their|its|the) )?(?:total|average|highest|lowest|maximum|minimum|median|count|sum)\\b";
var DONE=/\b(?:karo|koro|kar do|kardo|kore dao|kore do|dikhao|dekhao|batao|hatao)$/i;
var SEP=/\s*(?:;|\n+|[.?!](?=\s)|,?\s*\b(?:and then|and also|after that|then|and|also|plus|aur phir|aur|ar|ebong|phir|tarpor)\b|,)\s*/gi;
function split(q){
  var quoted=[],s=String(q).trim().replace(/"[^"]*"|“[^”]*”/g,function(m){quoted.push(m);return"\u0002"+(quoted.length-1)+"\u0002"});
  var parts=[],start=0,m;SEP.lastIndex=0;
  while((m=SEP.exec(s))){
    var left=s.slice(start,m.index).trim(),right=s.slice(m.index+m[0].length);if(!left||!right)continue;
    var verb=new RegExp("^"+VERB,"i").test(right),stat=new RegExp("^"+STAT+" \\S","i").test(right);
    /* "top 3 and bottom 3 by marks" and "what is total and average" are one question */
    if(/\b(?:total|average|highest|lowest|maximum|minimum|median|count|sum|(?:top|bottom)(?: \d+)?)$/i.test(left))continue;
    var ok=verb||stat&&left.split(/\s+/).length>1||DONE.test(left)&&right.split(/\s+/).length>1;
    if(!ok)continue;
    parts.push(left);start=m.index+m[0].length}
  parts.push(s.slice(start).trim());
  return parts.filter(Boolean).map(function(p){return p.replace(/\u0002(\d+)\u0002/g,function(x,n){return quoted[n]}).replace(/[.?!]+$/,"")})}
/* "... and highlight them" means the rows of the task before; "their average" continues it */
function link(parts){
  for(var i=1;i<parts.length;i++){
    var p=parts[i],m=/^(highlight|hilight|shade|hide)\s+(?:them|those|these|those rows|these rows|unko|oder|egulo)(\s+.*)?$/i.exec(p)||/^(?:unko|oder|egulo)(?: ko)?()\s+(.*highlight.*)$/i.exec(p);
    if(m){var prev=parts[i-1].replace(/^(?:(?:please|show only|only show|show me|show|list|filter|highlight|how many|who|which|sirf|shudhu)\s+)+/i,"").replace(/^(?:students?|rows?|people)\s+(?:who\s+|where\s+|with\s+)?/i,"").replace(/^(?:who|where|with)\s+/i,"").replace(/\s+(?:dikhao|dekhao|batao)$/i,"").replace(/\s+(?:in )?(?:red|green|blue|yellow|orange|purple|pink)$/i,"");
      parts[i]=(m[1]||"highlight")+" "+prev+(m[1]?m[2]||"":"")}
    else if(/^(?:their|its)\s+/i.test(p))parts[i]="and "+p.replace(/^(?:their|its)\s+/i,"")}
  /* row numbers move after a delete, so delete the lowest rows on the sheet first */
  var at=[],dels=[];parts.forEach(function(p,i){var m=/^(?:delete|remove) row (\d+)$/i.exec(p);if(m){at.push(i);dels.push({p:p,n:+m[1]})}});
  if(dels.length>1&&at[at.length-1]-at[0]===at.length-1){dels.sort(function(a,b){return b.n-a.n});at.forEach(function(i,k){parts[i]=dels[k].p})}
  return parts}

function box(){return document.getElementById("chatMessages")}
var FAIL=/couldn.t|could not|i can.t|not sure|didn.t|did not|nothing was|changed nothing|so i |which (?:rows|column)|by which column|but not “|say which|is locked|are locked|protected|merged cells|no rows match|not available|no table|tell me which/i;
var ASK=/(?:\b(?:reply|say|type)\s+[“"']?yes\b)|\byes\b[^.\n]{0,40}\bno\b/i;
function label(b,text){var d=document.createElement("div");d.textContent=text;d.style.cssText="font-size:11px;opacity:.7;margin-bottom:2px";d.className="cx-task";b.insertBefore(d,b.children[1]||null)}
function note(t){window.CosmosSheet.bubble("COSMOS",t)}
function rest(list){return list.map(function(p){return"• "+p}).join("\n")}
function run(parts,i,total){
  var inp=document.getElementById("aiPromptInput"),btn=document.getElementById("btnAiExecute"),before=box().querySelectorAll(".chat-bubble").length,tries=0;
  running=true;inp.value=parts[i];
  try{btn.click()}finally{running=false}
  (function wait(){
    var fresh=[].slice.call(box().querySelectorAll(".chat-bubble"),before),reply=fresh.filter(function(b){return!b.classList.contains("user")&&b.innerText.replace(/COSMOS|AMIYO|Copy|\d\d:\d\d(?: [AP]M)?|⧉/g,"").trim()}).pop();
    if(!reply&&tries++<30)return setTimeout(wait,100);
    /* let a word-by-word reply finish before reading it */
    var seen=reply?reply.innerText:"";
    setTimeout(function again(){
      if(reply&&reply.innerText!==seen){seen=reply.innerText;return setTimeout(again,250)}
      fresh=[].slice.call(box().querySelectorAll(".chat-bubble"),before);
      fresh.forEach(function(b){if(b.classList.contains("user"))b.remove()});
      var n=total-parts.length+i+1;if(reply&&total>1)label(reply,"Task "+n+" of "+total+": "+parts[i]);
      var left=parts.slice(i+1),text=reply?reply.innerText:"";
      var asking=window.CosmosAssist&&window.CosmosAssist.pending();
      if(asking||ASK.test(text)){queue=left.length?{parts:left,total:total}:null;if(queue)note("Waiting for your answer. Then I’ll continue with:\n"+rest(left));return}
      if(!reply||FAIL.test(text)||window.amiyoPendingValueClarification||window.amiyoPendingIdClarification){if(left.length)note("I stopped at task "+n+", so these were not run:\n"+rest(left));return}
      if(left.length)run(parts,i+1,total)
    },250)})()}

function handle(){
  if(running||!window.CosmosSheet)return false;
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  var q=i.value.trim();
  if(queue&&!(window.CosmosAssist&&window.CosmosAssist.pending())){
    if(/^(?:yes|y|yeah|yep|ok|okay|haan|han|ha|hya|confirm)\b[.!]?$/i.test(q)){var w=queue;queue=null;setTimeout(function(){run(w.parts,0,w.total)},600);return false}
    queue=null}
  if(q.length>400||q.charAt(0)==="/"||q.charAt(0)==="="||window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return false;
  var parts=split(q);if(parts.length<2)return false;
  window.CosmosSheet.bubble("You",q);i.value="";
  if(parts.length>6){note("That is "+parts.length+" tasks. Please send up to 6 at a time; I haven’t changed anything.");return true}
  parts=link(parts);setTimeout(function(){run(parts,0,parts.length)},0);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosMulti={split:split,link:link,version:8,busy:function(){return running},
  take:function(){var w=queue;queue=null;return w},hold:function(w){queue=w},resume:function(w){run(w.parts,0,w.total)}};
})();

/* script[008] #cosmos-arrange (orig L505) */
/* COSMOS step 7: sort, filter and highlight in plain English, Hinglish and Banglish.
   "sort karo marks se", "city then marks high to low", "sirf girls dikhao", "hide Mumbai", "highlight Delhi rows in green",
   "marks 40 se kam wale ko red karo", "highlight top 3 marks", "show all", "remove highlighting".
   Conditions are read by the step 2 reader, so anything it cannot understand is reported, never guessed. */
(function(){
"use strict";
if(window.CosmosArrange)return;
function A(){return window.AmiyoApp}
function S(){var w=A().workbook;return w.sheets[w.active]}
function colL(c){var s="";for(c++;c>0;c=Math.floor((c-1)/26))s=String.fromCharCode(65+(c-1)%26)+s;return s}
function norm(s){return String(s).toLowerCase().replace(/[^a-z0-9ऀ-৿]+/g," ").trim()}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
var UNDO=" Press Ctrl+Z to undo.";
var FIX={sord:"sort",srot:"sort",sotr:"sort",hilight:"highlight",highlite:"highlight",higlight:"highlight",hightlight:"highlight",highligt:"highlight",fliter:"filter",filer:"filter",flter:"filter",colur:"colour",dikao:"dikhao",dikha:"dikhao",dekao:"dekhao"};
var HEX={red:"#f87171",green:"#4ade80",blue:"#60a5fa",yellow:"#fde047",orange:"#fb923c",purple:"#c084fc",pink:"#f9a8d4",grey:"#d1d5db",gray:"#d1d5db",lal:"#f87171",hara:"#4ade80",sobuj:"#4ade80",neela:"#60a5fa",nila:"#60a5fa",peela:"#fde047",pila:"#fde047",holud:"#fde047"};
var COLOR=Object.keys(HEX).join("|");
var DO="(?:\\s+(?:karo|kar do|kardo|kar den|kijiye|koro|kore do|kore dao|koro na|do|dao|de|den|please|pls|plz))*";

function model(){return window.CosmosSheet.model()}
function txt(M,r,h){var x=M.rows[r]&&M.rows[r][h.c];return x?x.text.trim():""}
function num(M,r,h){var x=M.rows[r]&&M.rows[r][h.c];if(!x)return null;var v=A().value(x.id);if(typeof v==="number"&&isFinite(v))return v;var s=String(x.raw).replace(/[,$₹€£%\s]/g,"");return s!==""&&isFinite(Number(s))?Number(s):null}
function date(M,r,h){var x=M.rows[r]&&M.rows[r][h.c];if(!x)return null;var s=String(x.raw).trim();if(!/^\d{4}-\d\d?-\d\d?$|^\d\d?[\/-]\d\d?[\/-]\d{4}$|^\d\d?[ -][a-z]{3,9}[ -]\d{4}$/i.test(s))return null;
  var m=/^(\d\d?)[\/-](\d\d?)[\/-](\d{4})$/.exec(s),t=m?Date.UTC(+m[3],m[2]-1,+m[1]):Date.parse(s);return isNaN(t)?null:t}
/* the unbroken block of rows under the headings; a total row stays where it is */
function block(M){var out=[],r=M.hr+1;for(;M.rows[r];r++){var first=M.H.length?txt(M,r,M.H[0]):"";if(/^(?:grand\s+)?(?:total|totals|sub ?total|average|avg)\b/i.test(first))break;out.push(r)}return out}
function kind(M,rows,h){var n=0,d=0,f=0;rows.forEach(function(r){if(!txt(M,r,h))return;f++;if(date(M,r,h)!==null)d++;else if(num(M,r,h)!==null)n++});return d&&d>=f*.7?"date":n&&n>=f*.7?"num":"text"}
function heads(M){return M.H.map(function(h){return h.name}).join(", ")}

var SYN=[[/^(?:marks?|score|scores|number|numbers|result)$/,/mark|score|result/],[/^(?:fee|fees)$/,/fee/],[/^(?:names?|naam|nam)$/,/name/],[/^(?:date|dates|tarikh)$/,/date/],[/^(?:city|cities|place|town|sheher|shohor)$/,/city|town|place|location/],
  [/^(?:salary|salaries|pay|income)$/,/salary|pay|income/],[/^(?:sales?|revenue)$/,/sale|revenue/],[/^(?:price|cost|rate)$/,/price|cost|rate|mrp/],[/^(?:qty|quantity|stock|units?)$/,/qty|quantit|stock|unit/],[/^(?:age|umar|boyos)$/,/\bage\b/]];
function column(M,p){var n=norm(p).replace(/^(?:the )/,"").replace(/ (?:column|col|wise)$/,"").replace(/^(?:column|col) /,"");if(!n)return null;
  var hit=/^[a-z]$/.test(n)?M.H.filter(function(h){return h.L===n.toUpperCase()}):[];if(hit.length===1)return hit[0];
  hit=M.H.filter(function(h){var k=norm(h.name);return k===n||k===n+"s"||k+"s"===n});if(hit.length===1)return hit[0];
  hit=M.H.filter(function(h){return(" "+norm(h.name)+" ").indexOf(" "+n+" ")>=0});if(hit.length===1)return hit[0];
  for(var i=0;i<SYN.length;i++)if(SYN[i][0].test(n)){hit=M.H.filter(function(h){return SYN[i][1].test(norm(h.name))});if(hit.length===1)return hit[0]}
  var lev=window.CosmosGroup&&window.CosmosGroup.lev;if(lev&&n.length>=4){hit=M.H.filter(function(h){return lev(norm(h.name),n)===1});if(hit.length===1){readAs=" (I read “"+n+"” as "+hit[0].name+".)";return hit[0]}}
  return null}

function protectedIds(ids){var p=A().protect;return!!(p&&p.state&&p.state()&&ids.some(function(i){return p.isLocked(i)}))}

/* ---------- filter: rows are only hidden, data is never touched ---------- */
var hidden={},painted=[],DRY=false,readAs="";
function sig(r){var C=S().cells,o="",c;for(c=0;c<12;c++){var x=C[colL(c)+r];o+=(x?x.raw:"")+"\u0001"}return o}
/* hidden rows are remembered by what is in them, so adding or deleting rows does not shift the filter */
function paint(){var tb=document.querySelector("#sheet tbody");if(!tb)return;var H=hidden[A().workbook.active]||{},any=Object.keys(H).length;
  painted=painted.filter(function(tr){if(tr.__cxRow&&H[sig(tr.__cxRow)]&&tb.rows[tr.__cxRow-1]===tr)return true;tr.style.display="";return false});
  if(any)for(var i=1;i<tb.rows.length;i++){var tr=tb.rows[i];if(tr.style.display!=="none"&&H[sig(i+1)]){tr.style.display="none";tr.__cxRow=i+1;painted.push(tr)}}}
var _cxPaintIv=0;function ensurePaintIv(){var any=Object.keys(hidden).some(function(k){return hidden[k]&&Object.keys(hidden[k]).length>0});if(any&&!_cxPaintIv)_cxPaintIv=setInterval(paint,400);else if(!any&&_cxPaintIv){clearInterval(_cxPaintIv);_cxPaintIv=0}}
var _paint0=paint;paint=function(){var any=Object.keys(hidden).some(function(k){return hidden[k]&&Object.keys(hidden[k]).length>0});if(!any&&!painted.length){ensurePaintIv();return}_paint0();ensurePaintIv()};
if(window.__AmiyoGridHooks)window.__AmiyoGridHooks.push(function(){if(active()||painted.length)paint()});
window.__amiyoArrHidden=function(sh){var H=hidden[sh];if(!H||!Object.keys(H).length)return null;var tb=document.querySelector("#sheet tbody"),out={},n=tb?tb.rows.length:S().numRows||100;for(var i=1;i<n;i++){if(tb&&tb.rows[i]&&tb.rows[i].style.display==="none")out[i]=1}return out};
function active(){return Object.keys(hidden[A().workbook.active]||{}).length}
function unfilter(){var n=active();hidden[A().workbook.active]={};paint();return n}

/* ---------- which rows / cells are meant ---------- */
function readRows(M,t){
  var C=window.CosmosCond;if(!C)return{err:"I could not read that condition."};
  var r=C.answer("who "+t,true);C.reset();
  if(r&&typeof r==="object")return r;
  return{err:typeof r==="string"?r:"I couldn’t find “"+t+"” in this sheet, so I changed nothing. Headings: "+heads(M)+". Try “Delhi”, “marks below 40” or “top 3 marks”."}}
var HI="(?:highest|largest|biggest|maximum|max|top|best|sabse zyada|sabse jyada)",LO="(?:lowest|smallest|minimum|min|bottom|worst|sabse kam)";
function ranked(M,t){
  var m=new RegExp("^(?:(?:the|all) )?("+HI+"|"+LO+")(?: (\\d+))?(?: (.+?))?$","i").exec(t);if(!m)return null;
  var rows=block(M),nums=M.H.filter(function(h){return kind(M,rows,h)==="num"}),col=null,rest=(m[3]||"").replace(/\b(?:by|in|of|students?|rows?|scorers?|records?|values?)\b/gi," ").replace(/\s+/g," ").trim();
  if(rest){col=column(M,rest);if(!col)return{err:"I couldn’t find a column called “"+rest+"”. Headings: "+heads(M)+"."}}else if(nums.length===1)col=nums[0];
  if(!col)return{err:"Top or bottom by which column: "+nums.map(function(h){return h.name}).join(" or ")+"?"};
  var list=rows.filter(function(r){return num(M,r,col)!==null}),hi=new RegExp("^"+HI+"$","i").test(m[1]),k=+(m[2]||1);
  if(!list.length||k<1)return{err:col.name+" has no numbers to rank."};
  list.sort(function(a,b){return hi?num(M,b,col)-num(M,a,col):num(M,a,col)-num(M,b,col)});
  var edge=num(M,list[Math.min(k,list.length)-1],col);
  return{rows:list.filter(function(r){var v=num(M,r,col);return hi?v>=edge:v<=edge}),label:(hi?"top ":"bottom ")+k+" by "+col.name,col:col}}

function target(M,t){
  var clean=t.replace(/\b(?:the|all|every|those|these|rows?|records?|entries|students?|people|wale|walon|wali|wala|gula|gulo|der)\b/gi," ").replace(/\b(?:ko|ke)\s*$/i,"").replace(/\s+/g," ").trim();
  if(!clean)return{err:"Which rows? For example: “Delhi”, “marks below 40” or “top 3 marks”."};
  var r=ranked(M,clean);if(r)return r;
  var col=column(M,clean);if(col)return{column:col,rows:block(M),label:col.name+" column"};
  return readRows(M,clean)}

/* ---------- sort ---------- */
var DESC=/\b(?:desc(?:ending)?|z (?:to )?a|high(?:est)? to low(?:est)?|(?:largest|biggest|highest|newest|latest|most) first|decreasing|reverse|(?:zyada|jyada|bada|beshi|boro) se (?:kam|chota|chhota)|(?:beshi|boro) theke (?:kom|choto))\b/i,
    ASC=/\b(?:asc(?:ending)?|a (?:to )?z|low(?:est)? to high(?:est)?|(?:smallest|lowest|oldest|earliest|least) first|increasing|alphabetical(?:ly)?|(?:kam|chota|chhota) se (?:zyada|jyada|bada)|(?:kom|choto) theke (?:beshi|boro))\b/i;
var SORTWORD=/\b(?:sort|arrange|reorder|saja|sajao|sajiye|shajao)\b/i;
function sortCmd(q){
  var s=q.replace(/[-–>]+/g," ").replace(/\s+/g," "),dirOnly=new RegExp("^(?:show |put )?(?:the )?(?:(?:newest|latest|oldest|earliest|highest|lowest|biggest|smallest|largest) .{0,20}first|(?:newest|latest|oldest|earliest) first)$","i");
  var isSort=/^(?:(?:please|pls|plz|can you|could you)\s+)*(?:sort|arrange|reorder|order (?:by|the|this))\b/i.test(s)||SORTWORD.test(s)&&!/^(?:what|which|how|who|why)\b/i.test(s)||dirOnly.test(s)||
    new RegExp("^.{1,40}?(?:"+DESC.source+"|"+ASC.source+")"+DO+"$","i").test(s)&&!/^(?:what|which|how|who|why|show|list|top|bottom|total|filter|highlight)\b/i.test(s);
  if(!isSort)return null;
  var M=model(),rows=block(M);if(!M.H.length||!rows.length)return"There is no table to sort yet.";
  var body=s.replace(new RegExp("\\b(?:please|pls|plz|can you|could you|sort(?:ed|ing)?|arrange|reorder|order|saja|sajao|sajiye|shajao|karo|kar do|kardo|koro|kore do|kore dao|dao|do|de|den|show|put|me)\\b","gi")," ")
    .replace(/\b(?:sheet|data|table|rows?|list|records?|entries|everything|students?|in|of|the|this|by|on|according to|using|based on|ke hisab se|ke hisaab se|onujayi|anusar|wise|se|theke|er)\b/gi,function(w){return w}) .replace(/\s+/g," ").trim();
  var parts=body.split(/\s*(?:,|\band then\b|\bthen\b|\band\b|\bphir\b|\btarpor\b)\s*/i).filter(function(x){return x.trim()});if(!parts.length)parts=[""];
  var keys=[];
  for(var i=0;i<parts.length;i++){
    var p=parts[i],d=DESC.test(p),a=ASC.test(p),g=new RegExp(DESC.source+"|"+ASC.source,"gi");
    var recent=/\b(?:newest|latest|oldest|earliest)\b/i.test(p),alpha=/\balphabetical/i.test(p);
    var name=p.replace(g," ").replace(/\b(?:ke hisab se|ke hisaab se|hisab|hisaab|onujayi|anusar|according to|based on|using|sheet|data|table|rows?|list|records?|entries|everything|students?|values?|column|order|wise|by|in|of|from|on|the|this|them|it|a|se|ke|theke|er)\b/gi," ").replace(/\s+/g," ").trim();
    var col=null;
    if(name){col=column(M,name);if(!col)return"I couldn’t find a column called “"+name+"”, so I didn’t sort anything. Headings: "+heads(M)+"."}
    else{var want=recent?"date":alpha?"name":null,c=M.H.filter(function(h){return want==="date"?kind(M,rows,h)==="date":want==="name"?/name/i.test(h.name):kind(M,rows,h)==="num"});
      if(c.length===1)col=c[0];else return"Sort by which column? "+(c.length?c:M.H).map(function(h){return h.name}).join(", ")+". For example: sort by "+(c[0]||M.H[0]).name+(d?" high to low":"")+"."}
    keys.push({h:col,asc:!d||a,k:kind(M,rows,col)})}
  if(rows.length<2)return"I need at least two rows to sort.";
  var sh=S(),C=sh.cells,cs=M.H.map(function(h){return h.c}),c1=Math.min.apply(null,cs),c2=Math.max.apply(null,cs),ids=[];
  rows.forEach(function(r){for(var c=c1;c<=c2;c++)ids.push(colL(c)+r)});
  if(protectedIds(ids))return"Some of those cells are locked. Unprotect the sheet in Review, then ask again.";
  if((sh.merges||[]).some(function(m){return m.r2>=rows[0]-1&&m.r1<=rows[rows.length-1]-1}))return"The table has merged cells. Unmerge them first, then ask me to sort.";
  var list=rows.map(function(r){return{r:r,cells:ids.filter(function(id){return+/\d+$/.exec(id)[0]===r}).map(function(id){return C[id]?JSON.parse(JSON.stringify(C[id])):null}),
    v:keys.map(function(k){var t=txt(M,r,k.h);return!t?null:k.k==="date"?date(M,r,k.h):k.k==="num"?num(M,r,k.h):t})}});
  list.sort(function(x,y){for(var i=0;i<keys.length;i++){var a=x.v[i],b=y.v[i];if(a===b)continue;if(a===null)return 1;if(b===null)return-1;
    var d=typeof a==="number"&&typeof b==="number"?a-b:String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:"base"});if(d)return keys[i].asc?d:-d}return x.r-y.r});
  var how=keys.map(function(k){return k.h.name+" ("+(k.k==="num"?(k.asc?"smallest first":"largest first"):k.k==="date"?(k.asc?"oldest first":"newest first"):(k.asc?"A→Z":"Z→A"))+")"}).join(", then ");
  if(list.every(function(o,i){return o.r===rows[i]}))return"Already sorted by "+how+".";
  var order="Preview: sorted by "+how+", the rows would be:\n"+list.slice(0,8).map(function(o,i){return"• "+txt(M,o.r,M.H[0])+" — "+keys.map(function(k){return txt(M,o.r,k.h)}).join(", ")}).join("\n")+(list.length>8?"\n… and "+(list.length-8)+" more":"");
  if(DRY)return order;
  var W=hidden[A().workbook.active]||{},was={},before;rows.forEach(function(r){if(W[sig(r)])was[r]=1});before=A().snapshot();C=S().cells;
  list.forEach(function(o,i){var to=rows[i];o.cells.forEach(function(x,j){var id=colL(c1+j)+to;if(!x)return delete C[id];if(String(x.raw).charAt(0)==="=")x.raw=A().shiftFormula(x.raw,0,to-o.r);C[id]=x})});
  A().fullRecalc&&A().fullRecalc();window.DX.undo(before);
  /* a filter stays on the same rows after they move */
  var H={};list.forEach(function(o,i){if(was[o.r])H[sig(rows[i])]=1});hidden[A().workbook.active]=H;paint();
  return"Sorted "+pl(rows.length,"row")+" by "+how+"."+(Object.keys(H).length?" Your filter is still on.":"")+UNDO}

/* ---------- filter ---------- */
function filterCmd(q){
  if(/^(?:(?:clear|remove|reset|cancel|turn off|stop)(?: the| all)? filters?|filters? (?:hatao|hata do|sorao|remove|clear)(?: karo| koro)?|unfilter|unhide(?: all| rows| everything)?|(?:show|display|bring back)(?: me)? (?:all|everything|every row|all rows|all data)(?: again)?|(?:sab|sob|saare|sare|shob)(?: kuch| kichu| data| rows)? (?:dikhao|dikha do|dekhao|dekha(?:o| dao)))$/i.test(q))
    return unfilter()?"Filter cleared. All rows are visible again.":"Nothing is filtered right now; all rows are showing.";
  var m,hide=false,t=null;
  if((m=new RegExp("^(?:filter(?: (?:the )?(?:sheet|data|table|rows))?(?: (?:by|to|for|on|where))?|(?:show|display|list|keep)(?: me)? only|only (?:show|display|keep)(?: me)?) (.+?)"+DO+"$","i").exec(q)))t=m[1];
  else if((m=/^(?:sirf|sif|shudhu|sudhu|keval|bas) (.+?)(?: (?:dikhao|dikha do|batao|dekhao|dekha dao|rakho|rakhun))?(?: please)?$/i.exec(q))&&/(?:dikha|dekha|rakh|batao)/i.test(q))t=m[1];
  else if((m=/^(.+?) (?:ko )?(?:filter|filtar)(?: (?:karo|koro|kar do|kore dao))?$/i.exec(q)))t=m[1];
  else if((m=/^hide (.+)$/i.exec(q))){t=m[1];hide=true}
  else if((m=/^(.+?) (?:ko )?(?:chupao|chhupao|chupa do|lukao|lukiye (?:dao|rakho))$/i.exec(q))){t=m[1];hide=true}
  if(t===null||/\b(?:column|columns|sheet tab|gridlines?|formula bar|toolbar|ribbon|panel|sidebar|headings?|chart)\b/i.test(t))return null;
  t=t.replace(/^(?:the )?rows? (?:where|with|having) /i,"").replace(/^(?:where|with) /i,"").replace(/ (?:only|sirf|shudhu)$/i,"");
  var M=model(),all=block(M);if(!all.length)return"There is no table to filter yet.";
  var sel,rm=/^rows? (\d+)(?: ?(?:to|-) ?(\d+))?$/i.exec(t);
  if(rm){var a=+rm[1],b=+(rm[2]||a);sel={rows:all.filter(function(r){return r>=a&&r<=b}),label:"row "+a+(b!==a?" to "+b:"")}}
  else sel=target(M,t);
  if(sel.err)return sel.err;if(sel.column)return"Say which values to "+(hide?"hide":"keep")+", for example: "+(hide?"hide":"show only")+" "+(txt(M,all[0],sel.column)||"Delhi")+".";
  var keep=all.filter(function(r){return(sel.rows.indexOf(r)>=0)!==hide});
  if(!keep.length)return hide?"That would hide every row, so I left the sheet as it is.":"No rows match "+sel.label+", so I left the sheet as it is.";
  if(keep.length===all.length)return hide?"No rows match "+sel.label+", so nothing was hidden.":"Every row matches "+sel.label+", so there is nothing to hide.";
  if(DRY)return"Preview: "+keep.length+" of "+pl(all.length,"row")+" would stay visible ("+sel.label+"):\n"+keep.slice(0,10).map(function(r){return"• "+txt(M,r,M.H[0])}).join("\n");
  var H={};all.forEach(function(r){if(keep.indexOf(r)<0)H[sig(r)]=1});hidden[A().workbook.active]=H;paint();
  return"Showing "+keep.length+" of "+pl(all.length,"row")+" ("+(hide?"hidden: ":"")+sel.label+"). Your data is unchanged. Say “show all” to see everything again."}

/* ---------- highlight ---------- */
function change(ids,fn){
  if(protectedIds(ids))return-1;
  var C=S().cells,need=ids.filter(function(id){return fn(C[id]&&C[id].fmt||{},true)});if(!need.length)return 0;
  var before=A().snapshot();C=S().cells;need.forEach(function(id){var c=C[id]||(C[id]={raw:"",fmt:{},numfmt:"general"});c.fmt=c.fmt||{};fn(c.fmt,false)});window.DX.undo(before);return need.length}
function highlightCmd(q){
  var s=q.toLowerCase(),M;
  if(/^(?:(?:remove|clear|delete|reset)(?: all| the)? (?:highlight(?:s|ing)?|colou?rs?|fill)|(?:highlight(?:ing)?|colou?r|rang) (?:hatao|hata do|sorao|shorao|remove|muche (?:dao|do))(?: karo| koro)?|un ?highlight(?: all| everything| rows)?)$/.test(s)){
    M=model();var ids=[];block(M).forEach(function(r){M.H.forEach(function(h){ids.push(colL(h.c)+r)})});
    var n=change(ids,function(f,test){if(test)return!!f.bg;delete f.bg;return true});
    return n<0?"Those cells are locked. Unprotect the sheet first.":n?"Removed the highlighting from "+pl(n,"cell")+"."+UNDO:"There is no highlighting in the table."}
  var word=/\b(?:highlight|shade)\b/.test(s),colour=new RegExp("\\b("+COLOR+")\\b").exec(s);
  var t=null,m;
  if((m=new RegExp("^(?:(?:please|can you) )?(?:highlight|shade) (.+?)"+DO+"$").exec(s)))t=m[1];
  else if((m=new RegExp("^(.+?) (?:ko )?(?:(?:"+COLOR+") )?(?:highlight|shade)(?: (?:in )?(?:"+COLOR+"))?"+DO+"$").exec(s)))t=m[1];
  else if(colour&&(m=new RegExp("^(.+?) ko (?:"+COLOR+")(?: (?:colou?r|rang))? (?:karo|kar do|kardo|koro|kore dao|kore do)$").exec(s)))t=m[1];
  else if(colour&&(m=new RegExp("^(?:make|mark|colou?r|paint) (.+?)(?: (?:in|as|with))? (?:"+COLOR+")$").exec(s))&&/\b(?:where|with|who|above|below|under|over|top|bottom|highest|lowest|rows?)\b/.test(m[1]))t=m[1];
  if(t===null)return null;
  t=t.replace(new RegExp("\\b(?:(?:in|with|as) )?(?:light |dark )?(?:"+COLOR+")(?: (?:colou?r|rang))?(?: (?:me|mein|te))?(?![a-z])","g")," ").replace(/\b(?:ko|colou?r|rang)\s*$/,"").replace(/\s+/g," ").trim();
  if(/^(?:[a-z]{1,3}\d+(?::[a-z]{1,3}\d+)?|this(?: cell| row| range)?|(?:the )?select(?:ion|ed.*)|(?:the )?(?:header|heading|first|last)(?: row)?|row \d+.*)$/.test(t))return null;
  M=model();if(!block(M).length)return"There is no table to highlight yet.";
  t=t.replace(/^(?:the )?rows? (?:where|with|having) /,"").replace(/^(?:where|with) /,"").replace(/ (?:in|with)$/,"");
  var cellOnly=/\bcells?\b/.test(t),sel=target(M,t.replace(/\bcells?\b/g," ").trim());
  if(sel.err)return sel.err;if(!sel.rows.length)return"No rows match "+sel.label+", so I highlighted nothing.";
  var name=colour?colour[1]:"yellow";
  if(DRY)return"Preview: "+pl(sel.rows.length,"row")+" would be highlighted in "+name+" ("+sel.label+"):\n"+sel.rows.slice(0,10).map(function(r){return"• "+txt(M,r,M.H[0])}).join("\n");
  var hex=HEX[name],cols=sel.column?[sel.column]:cellOnly&&sel.col?[sel.col]:M.H,ids2=[];
  sel.rows.forEach(function(r){cols.forEach(function(h){ids2.push(colL(h.c)+r)})});
  var k=change(ids2,function(f,test){if(test)return f.bg!==hex;f.bg=hex;return true});
  if(k<0)return"Those cells are locked. Unprotect the sheet first.";
  if(!k)return"That is already highlighted.";
  return"Highlighted "+(sel.column?"the "+sel.label:pl(sel.rows.length,"row")+" ("+sel.label+")")+" in "+name+"."+UNDO}

function answer(q){
  if(!window.CosmosSheet||!window.DX||!q||q.length>200||/^[\/=]/.test(q)||/\n/.test(q))return null;
  var s=String(q).trim().replace(/[?!.।]+$/,"").replace(/\s+/g," ").replace(/[A-Za-z]+/g,function(w){var k=w.toLowerCase();return FIX.hasOwnProperty(k)?FIX[k]:w});
  s=s.replace(/^(?:(?:ok(?:ay)?|now|acha|accha|hey|cosmos)[, ]+)+/i,"");
  if(DRY&&/^(?:clear|remove|reset|cancel|unfilter|unhide|un ?highlight|show all|turn off|stop|delete)\b|hatao|sorao|(?:sab|sob) /i.test(s))return null;
  readAs="";var out=highlightCmd(s)||filterCmd(s)||sortCmd(s);return out&&out+readAs}
function preview(q){DRY=true;try{return answer(q)}finally{DRY=false}}

function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim()||window.amiyoPendingValueClarification)return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosArrange",e);return false}
  if(!r)return false;
  window.amiyoPendingIdClarification=null;
  window.CosmosSheet.bubble("You",q);i.value="";window.CosmosSheet.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosArrange={answer:answer,preview:preview,clearFilter:unfilter,version:7};
})();

/* script[009] #cosmos-sheet-aware (orig L702) */
/* COSMOS sheet-aware layer: reads the real headings and rows before acting on an edit request.
   Runs before every other chat handler. Anything it cannot clearly identify is left to them. */
(function(){
"use strict";
if(window.CosmosSheet)return;
function A(){return window.AmiyoApp}
function sheet(){var w=A().workbook;return w.sheets[w.active]}
function colL(c){var s="";for(c++;c>0;c=Math.floor((c-1)/26))s=String.fromCharCode(65+(c-1)%26)+s;return s}
function colN(L){var n=0;L=L.toUpperCase();for(var i=0;i<L.length;i++)n=n*26+L.charCodeAt(i)-64;return n-1}
function norm(s){return String(s).toLowerCase().replace(/['’]s\b/g,"").replace(/[^a-z0-9ऀ-৿]+/g," ").trim()}
function filled(x){return!!x&&x.raw!==""&&x.raw!=null}

/* ---------- the sheet as it really is ---------- */
var _csCache={};
function model(){
  var w=A().workbook,sh=w.active,C=w.sheets[sh].cells,dv=window.__amiyoDataVer||0,keys=Object.keys(C);
  var ce=_csCache[sh];if(ce&&ce.C===C&&ce.ver===dv&&ce.len===keys.length)return ce.res;
  var rows={},i,m;
  for(i=0;i<keys.length;i++){if(!filled(C[keys[i]]))continue;m=/^([A-Z]+)(\d+)$/.exec(keys[i]);if(!m)continue;
    var c=colN(m[1]),r=+m[2];(rows[r]=rows[r]||{})[c]={id:keys[i],raw:String(C[keys[i]].raw),text:String(A().text(keys[i]))}}
  var nums=Object.keys(rows).map(Number).sort(function(a,b){return a-b}),hr=0;
  for(i=0;i<nums.length&&nums[i]<=15;i++){var v=Object.keys(rows[nums[i]]).map(function(k){return rows[nums[i]][k].text});
    if(v.length>=2&&v.filter(function(t){return isNaN(Number(t.replace(/[,$₹%\s]/g,"")))}).length/v.length>=.6){hr=nums[i];break}}
  if(!hr)hr=nums[0]||1;
  var H=Object.keys(rows[hr]||{}).map(Number).sort(function(a,b){return a-b}).map(function(c){return{c:c,L:colL(c),name:rows[hr][c].text.trim(),n:norm(rows[hr][c].text)}});
  var data=nums.filter(function(r){return r>hr});
  var res={rows:rows,hr:hr,H:H,data:data};_csCache[sh]={C:C,ver:dv,len:keys.length,res:res};return res}

var GROUP=[[/\b(price|cost|rate|mrp|amount)\b/,/price|cost|rate|mrp/],[/\b(qty|quantity|units?|pcs|pieces|stock)\b/,/qty|quantit|units|stock|pcs|pieces/],
  [/\b(dept|department)\b/,/dept|department/],[/\b(desc|description)\b/,/desc/],[/\b(sub ?total)\b/,/sub ?total/]];
/* one column for a phrase, or null when it is not clearly one */
function column(M,p){
  var n=norm(p).replace(/^(?:the )/,"").replace(/ (?:column|heading|header|field)$/,"").replace(/^(?:column|heading|header|field) /,"");
  if(!n)return null;
  var hit=M.H.filter(function(h){return h.n===n||h.n===n+"s"||h.n+"s"===n});if(hit.length===1)return hit[0];
  if(/^[a-z]$/.test(n)&&/\b(column|col)\b/i.test(p)){var c=colN(n);return M.H.filter(function(h){return h.c===c})[0]||{c:c,L:colL(c),name:"",n:""}}
  var w=n.split(" ");
  hit=M.H.filter(function(h){var hw=h.n.split(" ");return w.every(function(x){return hw.indexOf(x)>=0})});if(hit.length===1)return hit[0];
  for(var i=0;i<GROUP.length;i++){if(!GROUP[i][0].test(n)||w.length>2)continue;
    hit=M.H.filter(function(h){return GROUP[i][1].test(h.n)});
    if(i===1)hit=hit.filter(function(h){return!/price|cost|rate/.test(h.n)});
    if(hit.length===1)return hit[0]}
  return null}
/* rows whose cells match a value: exact first, then whole words inside a longer text */
function findRows(M,v){
  var n=norm(v),ex=[],part=[];if(!n)return[];
  M.data.forEach(function(r){var e=false,p=false;Object.keys(M.rows[r]).forEach(function(c){var t=norm(M.rows[r][c].text);
    if(t===n||M.rows[r][c].raw.toLowerCase()===String(v).toLowerCase())e=true;else if((" "+t+" ").indexOf(" "+n+" ")>=0&&isNaN(Number(n)))p=true});
    if(e)ex.push(r);else if(p)part.push(r)});
  return ex.length?ex:part}
function labelCol(M){var p=[/desc/,/name/,/product/,/^item$/];for(var i=0;i<p.length;i++){var h=M.H.filter(function(h){return p[i].test(h.n)})[0];if(h)return h}
  return M.H.filter(function(h){return M.data.some(function(r){var x=M.rows[r][h.c];return x&&isNaN(Number(x.text))})})[0]||M.H[0]}
function rowName(M,r){var l=labelCol(M),x=l&&M.rows[r]&&M.rows[r][l.c];return x?x.text:"row "+r}

/* ---------- writing: one undo step per request, locked cells respected ---------- */
function locked(ids){var p=A().protect;return!!(p&&p.state&&p.state()&&ids.some(function(id){return p.isLocked(id)}))}
function write(list){
  if(!list.length)return true;
  if(locked(list.map(function(x){return x[0]})))return false;
  A().pushUndo();var C=sheet().cells,maxR=0;
  list.forEach(function(x){var c=C[x[0]]||(C[x[0]]={raw:"",fmt:{},numfmt:"general"});c.raw=String(x[1]);var r=+/\d+$/.exec(x[0])[0];if(r>maxR)maxR=r});
  if(maxR>A().numRows)A().grow(maxR+5,A().numCols);
  if(A().fullRecalc)A().fullRecalc();A().renderAll();A().scheduleSave();return true}
var LOCK="That cell is locked on a protected sheet, so I changed nothing. Unprotect the sheet in Review and ask again.";
var UNDO="\nPress Ctrl+Z to undo.";

/* ---------- understanding the wording ---------- */
var TYPO={chnage:"change",chagne:"change",chane:"change",cahnge:"change",chang:"change",renmae:"rename",rname:"rename",renam:"rename",replce:"replace",repalce:"replace",replac:"replace",
  delet:"delete",dlete:"delete",delte:"delete",remvoe:"remove",remov:"remove",calcualte:"calculate",calulate:"calculate",calclate:"calculate",calc:"calculate",filll:"fill",fil:"fill",
  serail:"serial",seriel:"serial",nubmer:"number",numbr:"number",colum:"column",collumn:"column",colunm:"column",haeding:"heading",hedding:"heading",uper:"upper",captial:"capital"};
var T="(?:karo|kar ?do|kar ?de|kar ?dijiye|karna|koro|kor|kore ?(?:dao|daw|din|de)|badlo|badal ?(?:do|dijiye)|bodle ?(?:dao|daw|din)|bodlao|likho|likh ?do|likhe ?(?:dao|daw)|lekho|rakho)(?: na)?";
function clean(q,M){
  var mine={};M.H.forEach(function(h){h.n.split(" ").forEach(function(w){mine[w]=1})});
  M.data.forEach(function(r){Object.keys(M.rows[r]).forEach(function(c){norm(M.rows[r][c].text).split(" ").forEach(function(w){mine[w]=1})})});
  var s=String(q).replace(/\s+/g," ").trim().replace(/[.!?।]+$/,"");
  s=s.replace(/^(?:(?:hey|hi|hello|ok|okay|so|cosmos|amiyo|bro|please|pls|plz|kindly|ekhon|abhi)[\s,:]+)+/i,"").replace(/^(?:can|could|would|will) (?:you|u) (?:please |pls |plz )?/i,"").replace(/^i (?:want|need) (?:you )?to /i,"").replace(/^(?:please|pls|plz) /i,"");
  s=s.replace(/[\s,]+(?:please|pls|plz|thanks|thank you|for me|bro|na)$/i,"");
  return s.replace(/[A-Za-z]+/g,function(w){var l=w.toLowerCase();return !mine[l]&&TYPO.hasOwnProperty(l)?TYPO[l]:w})}

var FORMAT=/^(?:bold|italic|underlined?|currency|percent(?:age)?|number(?: format)?|date|text|red|blue|green|yellow|orange|purple|pink|black|white|gr[ae]y|cent(?:er|re)d?|left|right|wrap(?:ped)?)(?: colou?r| text)?$/i;
var ACTION=/^(?:total|sum|average|count|sort|delete|remove|hide|highlight|filter|calculate|check|clean|analy[sz]e)$/i;
var OTHER=/\b(chart|sheet|workbook|theme|font|size|colou?r|format|width|height|align\w*|style|border|background|mode|tab|zoom|rows?|columns?|cells?|all|selected|selection|this|it|that|empty|blank)\b/i;
function unq(s){return String(s).trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g,"").trim()}
function nice(v,M){
  if(v!==v.toLowerCase()||!M.H.some(function(h){return/^[A-Z]/.test(h.name)}))return v;
  var m=/^(si|sl|sr|s)\.? ?no\.?$/.exec(v);if(m)return(m[1]==="si"?"SI":m[1].charAt(0).toUpperCase()+m[1].slice(1))+" No";
  return v.replace(/\bid\b/g,"ID").replace(/\b[a-z]/g,function(c){return c.toUpperCase()})}

/* ---------- 1. one cell picked by row + column ("mouse qty", "cost of laptop") ---------- */
function cellOf(M,p){
  p=p.replace(/^the /i,"").replace(/['’]s\b/g,"");
  var m,tries=[];
  if((m=/^(.+?) (?:of|for) (?:the )?(.+)$/i.exec(p)))tries.push([m[2],m[1]]);
  var w=p.split(" ");
  for(var i=1;i<w.length;i++){var a=w.slice(0,i).join(" "),b=w.slice(i).join(" ");tries.push([a.replace(/ (?:ka|ki|ke|er|r)$/i,""),b.replace(/^(?:ka|ki|ke|er|r) /i,"")]);tries.push([b,a])}
  for(var j=0;j<tries.length;j++){var col=column(M,tries[j][1]);if(!col)continue;var rs=findRows(M,tries[j][0]);if(rs.length)return{col:col,rows:rs,row:tries[j][0]}}
  return null}
function setCell(M,t,v){
  if(t.rows.length>1)return"“"+t.row+"” matches "+t.rows.length+" rows:\n"+t.rows.slice(0,8).map(function(r){return"• row "+r+": "+rowName(M,r)}).join("\n")+"\nNothing changed. Say which cell, for example: change "+t.col.L+t.rows[0]+" to "+v;
  var id=t.col.L+t.rows[0],old=String(A().text(id));
  if(!write([[id,v]]))return LOCK;try{A().select(id)}catch(e){}
  return"Done! "+t.col.name+" of "+rowName(M,t.rows[0])+" ("+id+"): "+(old===""?"(empty)":old)+" → "+v+"."+UNDO}

/* ---------- 2. rename / change / replace ---------- */
function change(M,from,to,plain){
  from=unq(from);to=unq(to);if(!from||!to)return null;
  if(FORMAT.test(to)||/^(?:upper|lower|title|proper) ?case$|^capitals?$/i.test(to))return null;
  var ref=/^(?:cell )?([A-Z]{1,3}\d{1,6})$/i.exec(from);if(ref)return null;
  var asHead=/\b(?:column|heading|header|title)\b/i.test(from),x=from.replace(/^(?:the )?(?:name of (?:the )?)?/i,"").replace(/^(?:column|heading|header|title)(?: name)?(?: of)? /i,function(m){return/^column/i.test(m)?"column ":""}).replace(/ (?:column|heading|header|title)(?: name)?$/i,"");
  var col=column(M,x);
  /* a heading is renamed only when it is named exactly (or asked for as a column) */
  if(col&&(asHead||norm(col.name)===norm(x))){
    var v=nice(to,M),id=col.L+M.hr;
    if(M.H.some(function(h){return h.c!==col.c&&h.n===norm(v)}))return"There is already a “"+v+"” column, so I changed nothing.";
    if(!write([[id,v]]))return LOCK;try{A().select(id)}catch(e){}
    return"Done! Renamed the heading "+(col.name?"“"+col.name+"”":"of column "+col.L)+" to “"+v+"” ("+id+")."+UNDO}
  var t=cellOf(M,x);if(t)return setCell(M,t,to);
  var y=x.replace(/^(?:all|every) (?:the )?/i,""),ids=[];
  Object.keys(M.rows).forEach(function(r){Object.keys(M.rows[r]).forEach(function(c){var k=M.rows[r][c];if(k.text.trim().toLowerCase()===y.toLowerCase())ids.push(k.id)})});
  if(ids.length){if(!write(ids.map(function(i){return[i,to]})))return LOCK;try{A().select(ids[0])}catch(e){}
    return"Done! Changed “"+y+"” to “"+to+"” in "+ids.length+" cell"+(ids.length>1?"s":"")+" ("+ids.slice(0,6).join(", ")+(ids.length>6?", …":"")+")."+UNDO}
  var inside=Object.keys(M.rows).some(function(r){return Object.keys(M.rows[r]).some(function(c){return M.rows[r][c].text.toLowerCase().indexOf(y.toLowerCase())>=0})});
  if(plain&&!inside&&!OTHER.test(x)&&x.split(" ").length<=3&&M.H.length)
    return"I couldn't find “"+x+"” in this sheet, so I changed nothing.\nYour headings: "+M.H.map(function(h){return h.name+" ("+h.L+")"}).join(", ")+".";
  return null}

/* ---------- 3. serial numbers ---------- */
var SER=/^(?:si no|sl no|sr no|s no|sino|slno|sno|serial|serial no|serial number|si number|sl number)s?$/;
function serial(M,a,b){
  var col=M.H.filter(function(h){return SER.test(h.n)})[0];
  if(!col)return"There is no SI No heading yet. Rename a heading first, for example: change "+(M.H[0]?M.H[0].name:"column A")+" to SI No.";
  var rows,start=1;
  if(a!=null){start=+a;var n=+b-start+1;if(!(n>0&&n<=5000))return"Give me a range like 1 to 50.";rows=[];for(var i=0;i<n;i++)rows.push(M.hr+1+i)}
  else rows=M.data.filter(function(r){return Object.keys(M.rows[r]).some(function(c){return+c!==col.c})});
  if(!rows.length)return"Your sheet has headings but no item rows yet, so there is nothing to number. Add your items, or say: fill SI No 1 to 10.";
  var bad=rows.filter(function(r){var x=M.rows[r]&&M.rows[r][col.c];return x&&isNaN(Number(x.raw))});
  if(bad.length)return col.L+bad[0]+" already holds text (“"+M.rows[bad[0]][col.c].text+"”), so I didn't overwrite column "+col.L+".";
  if(!write(rows.map(function(r,i){return[col.L+r,start+i]})))return LOCK;
  return"Done! Numbered "+rows.length+" row"+(rows.length>1?"s":"")+" in "+col.name+": "+start+" to "+(start+rows.length-1)+" ("+col.L+rows[0]+":"+col.L+rows[rows.length-1]+")."+UNDO}

/* ---------- 4. calculated column ---------- */
var OP={"*":"*","x":"*","×":"*",times:"*",into:"*","multiplied by":"*","+":"+",plus:"+","-":"-",minus:"-","/":"/","divided by":"/"};
function calc(M,target,expr){
  var t=column(M,target),a,b,op="*";if(!t)return null;
  if(expr){var m=/^(.+?)\s*(\*|×|\+|-| x | times | into | multiplied by | plus | minus | divided by | \/ )\s*(.+)$/i.exec(expr);if(!m)return null;
    a=column(M,m[1]);b=column(M,m[3]);op=OP[m[2].trim().toLowerCase()];
    if(!a||!b)return"I couldn't match “"+(a?m[3]:m[1])+"” to a heading. Headings: "+M.H.map(function(h){return h.name}).join(", ")+"."}
  else{if(!/sub ?total|total|amount|value/.test(t.n))return null;
    var P=M.H.filter(function(h){return h.c!==t.c&&/price|cost|rate|mrp/.test(h.n)&&!/total/.test(h.n)}),Q=M.H.filter(function(h){return h.c!==t.c&&/qty|quantit|units|pcs|pieces/.test(h.n)&&!/price|cost|rate/.test(h.n)});
    if(P.length!==1||Q.length!==1)return"Tell me the formula for "+t.name+", for example: "+t.name+" = price * qty. Headings: "+M.H.map(function(h){return h.name}).join(", ")+".";a=P[0];b=Q[0]}
  if(a.c===t.c||b.c===t.c)return null;
  var rows=M.data.filter(function(r){return M.rows[r][a.c]&&M.rows[r][b.c]});
  if(!rows.length)return"There are no rows with both "+a.name+" and "+b.name+" yet, so there is nothing to calculate. Add your items and ask again.";
  var go=rows.filter(function(r){var x=M.rows[r][t.c];return!x||x.raw.charAt(0)==="="}),skip=rows.length-go.length;
  if(!go.length)return t.name+" already has typed values in every row, so I didn't overwrite them. Clear that column and ask again.";
  if(!write(go.map(function(r){return[t.L+r,"="+a.L+r+op+b.L+r]})))return LOCK;
  return"Done! "+t.name+" = "+a.name+" "+(op==="*"?"×":op)+" "+b.name+" in "+go.length+" row"+(go.length>1?"s":"")+" ("+t.L+go[0]+":"+t.L+go[go.length-1]+")."+(skip?" I kept "+skip+" typed value"+(skip>1?"s":"")+".":"")+UNDO}

/* ---------- 5. dearest / cheapest item ---------- */
function extreme(M,s,dear){
  var P=M.H.filter(function(h){return/price|cost|rate|mrp/.test(h.n)&&!/total/.test(h.n)})[0];if(!P)return null;
  var rows=M.data.filter(function(r){var x=M.rows[r][P.c];return x&&!isNaN(Number(x.raw.replace(/[,$₹\s]/g,"")))});
  if(!rows.length)return"There are no prices in "+P.name+" yet. Add your items first.";
  var q=" "+norm(s)+" ",only="";
  M.H.forEach(function(h){if(!/dept|department|categor|type|group/.test(h.n))return;M.data.forEach(function(r){var x=M.rows[r][h.c];if(x&&q.indexOf(" "+norm(x.text)+" ")>=0){only=x.text;rows=rows.filter(function(k){var y=M.rows[k][h.c];return y&&y.text===x.text})}})});
  if(!rows.length)return null;
  var val=function(r){return Number(M.rows[r][P.c].raw.replace(/[,$₹\s]/g,""))},best=rows.reduce(function(m,r){return(dear?val(r)>val(m):val(r)<val(m))?r:m},rows[0]);
  var tie=rows.filter(function(r){return val(r)===val(best)});try{A().select(P.L+best)}catch(e){}
  return tie.map(function(r){return rowName(M,r)}).join(", ")+(tie.length>1?" are":" is")+" the "+(dear?"most expensive":"cheapest")+(only?" in "+only:"")+": "+P.name+" "+M.rows[best][P.c].text+" (row "+tie.join(", ")+")."}

/* ---------- 6. delete the row that holds a value ---------- */
function removeRow(M,v){
  v=unq(v.replace(/^the /i,""));if(/^(?:\d+|empty|blank|last|first|this|that|selected|current|duplicate|entire|whole|a|one)$/i.test(v))return null;
  var rs=findRows(M,v);
  if(!rs.length)return"I couldn't find a row with “"+v+"”, so I deleted nothing.";
  if(rs.length>1)return"“"+v+"” is in "+rs.length+" rows:\n"+rs.slice(0,8).map(function(r){return"• row "+r+": "+rowName(M,r)}).join("\n")+"\nNothing deleted. Say: delete row "+rs[0]+".";
  var p=A().protect,st=p&&p.state&&p.state();if(st&&!st.del)return"This sheet is protected, so rows can't be deleted.";
  var name=rowName(M,rs[0]);A().structure.deleteRow(rs[0]-1);
  return"Done! Deleted row "+rs[0]+" ("+name+")."+UNDO}

/* ---------- 7. upper / lower / title case ---------- */
function recase(M,what,how){
  var col=column(M,what);if(!col)return null;
  var up=/upper|capital/i.test(how),low=/lower/i.test(how),list=[];
  M.data.forEach(function(r){var x=M.rows[r][col.c];if(!x||x.raw.charAt(0)==="=")return;
    var v=up?x.raw.toUpperCase():low?x.raw.toLowerCase():x.raw.toLowerCase().replace(/(^|[\s\-\/(])([a-z])/g,function(m,p,c){return p+c.toUpperCase()});if(v!==x.raw)list.push([x.id,v])});
  if(!list.length)return M.data.length?col.name+" already looks like that, so nothing changed.":col.name+" has no data rows yet.";
  if(!write(list))return LOCK;
  return"Done! Changed the case of "+list.length+" cell"+(list.length>1?"s":"")+" in "+col.name+"."+UNDO}

function stat(M,low){
  var avg=/\b(?:average|avg|ausat|gor)\b/.test(low);
  var rest=low.replace(/\b(?:total|sum|kul|mot|average|avg|ausat|gor|ka|ke|ki|er|kitna|kitne|kitni|koto|batao|bolo|dikhao|dekhao|hai|he|hain|hobe|ache|do|dao|daw|mujhe|amake|sab|the|what|is)\b/g," ").replace(/\s+/g," ").trim();
  var col=rest&&column(M,rest);if(!col)return null;
  var n=[],rs=[];M.data.forEach(function(r){var x=M.rows[r][col.c];if(!x)return;var v=A().value(x.id);if(typeof v!=="number")v=Number(String(v).replace(/[,$₹\s]/g,""));if(isFinite(v)){n.push(v);rs.push(r)}});
  if(!n.length)return null;
  var t=n.reduce(function(a,b){return a+b},0),v=+((avg?t/n.length:t).toPrecision(12));
  return(avg?"Average ":"Total ")+col.name+": "+v+"\nFrom "+n.length+" rows ("+col.L+rs[0]+":"+col.L+rs[rs.length-1]+"). Formula: ="+(avg?"AVERAGE":"SUM")+"("+col.L+rs[0]+":"+col.L+rs[rs.length-1]+")"}

/* ---------- router ---------- */
function answer(q){
  if(!A()||!q||q.charAt(0)==="/"||q.length>200||/\n/.test(q))return null;
  var M=model(),s=clean(q,M),m,r;if(!s)return null;
  var low=s.toLowerCase();

  /* "qty ka total batao", "unit cost er average koto": give the number, not the formula lesson */
  if(M.data.length&&/\b(?:ka|ke|ki|er|kitna|kitne|kitni|koto|batao|bolo|dikhao|dekhao)\b/i.test(low)&&/\b(?:total|sum|kul|mot|average|avg|ausat|gor)\b/i.test(low)){
    r=stat(M,low);if(r)return r}

  /* serial numbers */
  m=/^(?:(?:add|fill|generate|put|insert|give|make|create|write|auto) )?(?:(?:the|a) )?(?:si\.? ?no\.?|sl\.? ?no\.?|sr\.? ?no\.?|s\. ?no\.?|serial(?: ?(?:no\.?|numbers?))?)s?(?: (?:from )?(\d+) ?(?:to|-|se|theke) ?(\d+)(?: tak| porjonto)?)?(?: (?:dal ?do|daal ?do|dalo|bhar ?do|bharo|boshao|bosiye ?dao|dao|daw|likho|lagao|add ?(?:karo|koro|kore ?dao)|fill ?(?:karo|koro|kore ?dao)))?$/i.exec(low);
  if(m)return serial(M,m[1],m[2]);
  if(/^number (?:the|all|my) rows$/i.test(low))return serial(M);

  /* calculated column */
  m=/^(?:(?:set|make|calculate|fill|put) )?(?:the )?(.+?) ?(?:=|\bequals\b|\bis equal to\b| as ) ?(.+)$/i.exec(s);
  if(m&&column(M,m[1])){r=calc(M,m[1],m[2]);if(r)return r}
  m=/^(?:calculate|compute|fill(?: in)?|work out) (?:the )?(.+?)(?: column)?$/i.exec(s)||/^(.+?)(?: column)? (?:calculate (?:karo|koro|kar ?do|kore ?dao)|nikalo|nikal ?do|ber ?(?:koro|kore ?dao)|hisab ?(?:karo|koro)|bhar ?do|fill ?(?:karo|koro|kore ?dao))$/i.exec(s);
  if(m){r=calc(M,m[1]);if(r)return r}

  /* dearest / cheapest */
  if(/\b(most expensive|costliest|cheapest|least expensive|me(?:h)?e?nga|mahe?nga|mehnga|da+mi|sasta|so?sta)\b/i.test(low)&&!/\b(sort|highlight|filter|delete|formula|chart)\b/i.test(low)){
    r=extreme(M,s,/expensive|costliest|nga|da+mi/i.test(low)&&!/least expensive/i.test(low));if(r)return r}

  /* delete a row by what is in it */
  m=/^(?:delete|remove|erase) (?:the )?row (?:with|of|for|having|containing) (.+)$/i.exec(s)||/^(?:delete|remove|erase) (.+?) row$/i.exec(s)||
    /^(.+?) (?:wali |wala |er |ka |ki )?row (?:ko |ta )?(?:delete (?:karo|koro|kar ?do|kore ?dao)|hata(?:o| ?do| ?dao)|muche? ?dao|muchhe ?dao|soriye ?dao|kete ?dao)$/i.exec(s);
  if(m)return removeRow(M,m[1]);

  /* case */
  m=/^(?:(?:change|make|convert|write|set|put) )?(?:the )?(.+?)(?: column)? (?:(?:to|in|into|ko) )?(upper ?case|capital(?:s| letters?)?|lower ?case|title ?case|proper ?case)(?: (?:karo|koro|kar ?do|kore ?dao|me(?:in)? likho))?$/i.exec(s);
  if(m){r=recase(M,m[1],m[2]);if(r)return r}

  /* Hinglish / Banglish edits */
  var h=s.replace(/^(?:change|rename|replace) (?=.+ (?:ko|ke|er|ki jagah|theke) )/i,"");
  m=new RegExp("^(.+?) (?:ka|ki|er) (.+?) (\\S+) "+T+"$","i").exec(h);
  if(m&&!/^(?:naa?m|jagah|jaygay|jaygai|jagay)$/i.test(m[2])){var t=cellOf(M,m[1]+" "+m[2]);if(t)return setCell(M,t,m[3])}
  if(h!==s&&/^(?:change|rename|replace) /i.test(s)&&(m=/^(.+?) (?:ko|ke) (.+)$/i.exec(h))&&!new RegExp(" "+T+"$","i").test(h)){r=change(M,m[1],m[2],true);if(r)return r}
  m=new RegExp("^(.+?) (?:ko|ke|ka naa?m|er naa?m|er ja(?:y|i)?ga(?:y|i|e)?|er jagay|ki jagah|ke jagah|ki jagha|ki jaga|theke|ta) (?:(?:badal ?(?:ke|kar)|bodle|change ?(?:kar ?ke|kore)) )?(.+?)(?: (?:me|mein))? "+T+"$","i").exec(h);
  if(m&&!ACTION.test(m[2])){r=change(M,m[1],m[2],true);if(r)return r}

  /* English edits */
  m=/^(?:change|rename|replace|update|edit|modify|correct|set|make)(?: the)? (.+?) ?(?:\bto\b|\bwith\b|\binto\b|\bas\b|->|→|=) ?(.+)$/i.exec(s);
  if(m){r=change(M,m[1],m[2],/^(?:change|rename|replace)\b/i.test(s));if(r)return r}
  m=/^call (?:the )?(.+? (?:column|heading|header)) (.+)$/i.exec(s);if(m){r=change(M,m[1],m[2],false);if(r)return r}

  /* headings only: say so instead of guessing */
  if(M.H.length>1&&!M.data.length&&/^(?:(?:what is|what's|find|show|calculate) )?(?:the )?(?:total|sum|average|avg|highest|lowest|max|min)\b(?!.*formula)|\bhow many\b(?!.*(?:column|heading|formula))|\b(?:kitna|kitne|kitni|koto)\b/i.test(low))
    return"Your sheet has "+M.H.length+" headings ("+M.H.map(function(h){return h.name}).join(", ")+") but no data rows yet, so there is nothing to count or add up. Add your items and ask again.";
  return null}

function bubble(who,text){
  var box=document.getElementById("chatMessages");if(!box)return;
  var w=document.getElementById("chatWelcomeBubble");if(w)w.style.display="none";
  var b=document.createElement("div");b.className="chat-bubble "+(who==="You"?"user":"amiyo");
  var m=document.createElement("div");m.className="chat-bubble-meta";
  [who,new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})].forEach(function(t){var e=document.createElement("span");e.textContent=t;m.appendChild(e)});
  var d=document.createElement("div");d.style.whiteSpace="pre-wrap";d.textContent=text;b.appendChild(m);b.appendChild(d);box.appendChild(b);
  if(!box._sr){box._sr=requestAnimationFrame(function(){box._sr=0;box.scrollTop=box.scrollHeight;if(box.parentElement)box.parentElement.scrollTop=box.parentElement.scrollHeight})}}
function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosSheet",e);return false}
  if(!r)return false;
  if(window.CosmosCond)window.CosmosCond.reset();  window.amiyoPendingIdClarification=window.amiyoPendingValueClarification=null;
  bubble("You",q);i.value="";bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
function isTotal(M,r){var x=M.rows[r];if(!x)return false;var k=Object.keys(x).map(Number).sort(function(a,b){return a-b});
  return/^\s*(?:(?:grand|sub)\s*)?(?:totals?|average|avg)\s*:?\s*$/i.test(x[k[0]].text)||k.some(function(c){return/^=\s*(?:SUM|AVERAGE)\(\s*([A-Z]+)\d+\s*:\s*\1\d+\s*\)\s*$/i.test(x[c].raw)})&&!k.some(function(c){return c<M.H[0].c+1&&x[c].text&&!/total|sum|average/i.test(x[c].text)&&isNaN(Number(x[c].text))})}
function dataOnly(){var M=model();M.data=M.data.filter(function(r){return!isTotal(M,r)});return M}
window.CosmosSheet={answer:answer,model:dataOnly,rawModel:model,bubble:bubble};
})();
