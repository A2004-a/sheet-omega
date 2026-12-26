/* === COSMOS Head Modules: Edit, Follow, Group/Rank, Lookup, Conditions === */

/* script[010] #cosmos-edit (orig L973) */
/* COSMOS step 6: edits by chat. Add, insert, delete, duplicate or clear rows and columns, and rename headings, in plain words.
   "add a row for Ravi, Delhi, 45", "add 3 blank rows", "insert row above row 5", "delete rows 3 to 6", "delete rows where marks below 35",
   "delete empty rows", "remove duplicate rows", "add column Grade after Marks", "add column Total = Marks * Fees", "delete column City",
   "row 5 hata do", "naya column Grade banao", "Marks column ka naam Score karo".
   Every change is one Ctrl+Z. Deleting several rows, or a column that holds data, is shown first and needs a "yes". Anything it is not sure about is left to the other layers. */
(function(){
"use strict";
if(window.CosmosEdit||!window.CosmosSheet)return;
var S=window.CosmosSheet,pending=null,UNDO="\nPress Ctrl+Z to undo.";
function A(){return window.AmiyoApp}
function sheet(){var w=A().workbook;return w.sheets[w.active]}
function colL(c){var s="";for(c++;c>0;c=Math.floor((c-1)/26))s=String.fromCharCode(65+(c-1)%26)+s;return s}
function colN(L){var n=0;L=L.toUpperCase();for(var i=0;i<L.length;i++)n=n*26+L.charCodeAt(i)-64;return n-1}
function norm(s){return String(s).toLowerCase().replace(/['\u2019]s\b/g,"").replace(/[^a-z0-9\u0900-\u09ff]+/g," ").trim()}
function unq(s){return String(s).trim().replace(/^["'\u201c\u201d\u2018\u2019]+|["'\u201c\u201d\u2018\u2019]+$/g,"").trim()}
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function num(t){var n=Number(String(t).replace(/[,$\u20b9%\s]/g,""));return String(t).trim()===""||!isFinite(n)?null:n}
function R(x){return+x.toPrecision(12)}

/* ---------- safety ---------- */
var PROT="This sheet is protected, so I can't change its rows or columns. Unprotect it in Review and ask again.";
var LOCK="That cell is locked on a protected sheet, so I changed nothing. Unprotect the sheet in Review and ask again.";
function prot(){var p=A().protect;return p&&p.state&&p.state()||null}
function blocked(k){var st=prot();return!!st&&!st[k]}
function locked(ids){var p=A().protect;return!!(p&&p.state&&p.state()&&ids.some(function(id){return p.isLocked(id)}))}
function write(list){
  if(!list.length)return true;
  if(locked(list.map(function(x){return x[0]})))return false;
  A().pushUndo&&A().pushUndo();var C=sheet().cells,maxR=0;
  list.forEach(function(x){var c=C[x[0]]||(C[x[0]]={raw:"",fmt:{},numfmt:"general"});c.raw=String(x[1]);var r=+/\d+$/.exec(x[0])[0];if(r>maxR)maxR=r});
  if(maxR>A().numRows)A().grow(maxR+5,A().numCols);
  if(A().fullRecalc)A().fullRecalc();A().renderAll();A().scheduleSave();return true}
/* several structure calls, one undo step */
function one(fn){var a=A(),b=a.stacks().u.length,r=fn(),s=a.stacks(),added=s.u.length-b;
  if(added>1&&s.u.length===b+added){s.u.splice(b+1);a.setStacks(s)}return r}

/* ---------- the sheet ---------- */
function filled(x){return!!x&&x.raw!==""&&x.raw!=null}
function model(){return S.rawModel()}
function labelCol(M){var p=[/desc/,/name/,/product/,/^item$/];for(var i=0;i<p.length;i++){var h=M.H.filter(function(h){return p[i].test(h.n)})[0];if(h)return h}
  return M.H.filter(function(h){return M.data.some(function(r){var x=M.rows[r][h.c];return x&&num(x.text)===null})})[0]||M.H[0]}
function rowName(M,r){var l=labelCol(M),x=l&&M.rows[r]&&M.rows[r][l.c];return x&&x.text?x.text:"row "+r}
function rowLine(M,r,max){var l=labelCol(M),out=[];M.H.forEach(function(h){if(l&&h.c===l.c)return;var x=M.rows[r]&&M.rows[r][h.c];if(x&&x.text!==""&&out.length<(max||2))out.push(h.name+" "+x.text)});
  return"row "+r+": "+rowName(M,r)+(out.length?" ("+out.join(", ")+")":"")}
function heads(M){return M.H.map(function(h){return h.name+" ("+h.L+")"}).join(", ")}
function findRows(M,v){var n=norm(v),ex=[],part=[];if(!n)return[];
  M.data.forEach(function(r){var e=false,p=false;Object.keys(M.rows[r]).forEach(function(c){var t=norm(M.rows[r][c].text);
    if(t===n)e=true;else if((" "+t+" ").indexOf(" "+n+" ")>=0&&num(n)===null)p=true});
    if(e)ex.push(r);else if(p)part.push(r)});
  return ex.length?ex:part}
function lastRow(M){return M.data.length?M.data[M.data.length-1]:M.hr}
function isTotalRow(M,r){if(!M.rows[r])return false;var ks=Object.keys(M.rows[r]).map(Number).sort(function(a,b){return a-b});if(!ks.length)return false;
  var first=M.rows[r][ks[0]].text;if(/^(?:grand\s+)?(?:total|totals|sub ?total|sum|average|avg)\b/i.test(first.trim()))return true;
  var f=ks.filter(function(k){return/^=\s*(?:SUM|AVERAGE)\(/i.test(M.rows[r][k].raw)}).length;return f>=2&&num(first)===null}
function sig(M,r){return Object.keys(M.rows[r]||{}).sort().map(function(c){return c+"="+M.rows[r][c].raw}).join("|")}

/* ---------- finding a column from words ---------- */
var SYN=[[/^(?:marks?|score|scores|points?|result|percent(?:age)?|grade)$/,/mark|score|point|result|percent/],[/^(?:name|names|student|person|who)$/,/name|student|person/],
  [/^(?:price|cost|rate|mrp|amount)$/,/price|cost|rate|mrp|amount/],[/^(?:qty|quantity|units?|pcs|pieces|stock)$/,/qty|quantit|unit|stock|pcs|pieces/],
  [/^(?:salary|income|pay|wage|earning)s?$/,/salar|income|pay|wage|ctc/],[/^(?:city|town|place|location)$/,/city|town|place|location/],[/^(?:dept|department)$/,/dept|department/]];
function findCol(M,p){
  var o=String(p),n=norm(o).replace(/^(?:the |a |an |my |our )+/,"").replace(/ (?:columns?|cols?|headings?|headers?|fields?)$/,"").replace(/^(?:columns?|cols?|headings?|headers?|fields?) /,"").trim();
  if(!n)return null;
  var m;
  if(/\b(?:last)\b/.test(n)&&/\bcolumn\b/i.test(o))return M.H[M.H.length-1]||null;
  if(/^(?:first|1st)$/.test(n)&&/\bcolumn\b/i.test(o))return M.H[0]||null;
  if((m=/^(\d{1,3})$/.exec(n))&&/\b(?:column|col)\b/i.test(o)){var c=+m[1]-1;return M.H.filter(function(h){return h.c===c})[0]||{c:c,L:colL(c),name:"",n:""}}
  if((m=/^([a-z]{1,2})$/.exec(n))&&/\b(?:column|col)\b/i.test(o)){var c2=colN(m[1]);return M.H.filter(function(h){return h.c===c2})[0]||{c:c2,L:colL(c2),name:"",n:""}}
  var hit=M.H.filter(function(h){return h.n&&(h.n===n||h.n===n+"s"||h.n+"s"===n||h.n.replace(/y$/,"ies")===n)});if(hit.length===1)return hit[0];
  var w=n.split(" ");
  hit=M.H.filter(function(h){var hw=h.n.split(" ");return w.every(function(x){return hw.indexOf(x)>=0||hw.indexOf(x+"s")>=0})});if(hit.length===1)return hit[0];
  for(var i=0;i<SYN.length;i++){if(!SYN[i][0].test(n))continue;hit=M.H.filter(function(h){return SYN[i][1].test(h.n)});if(hit.length===1)return hit[0]}
  if(n.length>=4){hit=M.H.filter(function(h){return h.n&&Math.abs(h.n.length-n.length)<=2&&lev(h.n,n)<=(n.length>=7?2:1)});if(hit.length===1)return hit[0]}
  return null}
function nice(v,M){if(v!==v.toLowerCase()||!M.H.some(function(h){return/^[A-Z]/.test(h.name)}))return v;return v.replace(/\bid\b/g,"ID").replace(/\b[a-z]/g,function(c){return c.toUpperCase()})}

/* ---------- reading the wording ---------- */
var TY={ad:"add",aad:"add",delet:"delete",dlete:"delete",delte:"delete",deleet:"delete",delette:"delete",remvoe:"remove",remov:"remove",romve:"remove",insrt:"insert",inser:"insert",inseret:"insert",
  renmae:"rename",rname:"rename",renam:"rename",duplcate:"duplicate",dupliate:"duplicate",duplicat:"duplicate",duplicte:"duplicate",duplcates:"duplicates",duplicats:"duplicates",
  colum:"column",collumn:"column",colunm:"column",coloum:"column",colmn:"column",culumn:"column",clumn:"column",cols:"columns",rwo:"row",rrow:"row",roow:"row",rwos:"rows",roows:"rows",
  claer:"clear",cler:"clear",apend:"append",appnd:"append",blnk:"blank",emtpy:"empty",epmty:"empty",wher:"where",whre:"where",belw:"below",abve:"above",abov:"above",hedding:"heading",haeding:"heading"};
var TAIL="(?: ?(?:na|please|plz|pls))?";
var ADDV="(?:jodo|jod ?do|jod ?dijiye|joro|jor ?do|jore ?dao|dalo|daalo|dal ?do|daal ?do|lagao|laga ?do|add ?(?:karo|koro|kar ?do|kore ?dao|kijiye)|insert ?(?:karo|koro|kar ?do|kore ?dao)|banao|bana ?do|ban ?do|toiri ?(?:koro|kore ?dao)|create ?(?:karo|koro)|badhao|barhao|bariye ?dao)";
var DELV="(?:hata ?do|hatao|hata ?dijiye|hata ?de|hatiye ?dao|soriye ?dao|muche ?dao|muchhe ?dao|mochho|mucho|kat ?do|kato|kete ?dao|delete ?(?:karo|koro|kar ?do|kore ?dao|kijiye)|remove ?(?:karo|koro|kar ?do|kore ?dao|kijiye)|nikal ?do|nikalo|nikaal ?do)";
var CLRV="(?:khali ?(?:karo|kar ?do|koro|kore ?dao)|saaf ?(?:karo|kar ?do)|clear ?(?:karo|koro|kar ?do|kore ?dao)|faka ?(?:koro|kore ?dao)|mita ?do)";
var RENN="^(.+?) (?:ka|ki|er) (?:naa?m|name|heading|title) (.+?)(?: (?:rakho|rakh ?do|karo|kar ?do|badlo|badal ?do|koro|kore ?dao|dao|daw|likho))$";
function mine(M){var m={};M.H.forEach(function(h){h.n.split(" ").forEach(function(w){m[w]=1})});M.data.forEach(function(r){Object.keys(M.rows[r]).forEach(function(c){norm(M.rows[r][c].text).split(" ").forEach(function(w){m[w]=1})})});return m}
var WORDN={a:1,an:1,one:1,ek:1,two:2,dui:2,do:2,three:3,teen:3,tin:3,four:4,char:4,chaar:4,five:5,panch:5,paanch:5,six:6,seven:7,eight:8,nine:9,ten:10,das:10};
function prep(q,M){
  var known=mine(M),s=String(q).replace(/\s+/g," ").trim().replace(/[.!?\u0964]+$/,"");
  s=s.replace(/^(?:(?:hey|hi|hello|ok|okay|so|cosmos|amiyo|bro|please|pls|plz|kindly|abhi|ekhon)[\s,:]+)+/i,"").replace(/^(?:can|could|would|will) (?:you|u) (?:please |pls |plz )?/i,"").replace(/^i (?:want|need|would like) (?:you )?to /i,"").replace(/^(?:please|pls|plz) /i,"");
  s=s.replace(/[\s,]+(?:please|pls|plz|thanks|thank you|for me|bro)$/i,"");
  s=s.replace(/[A-Za-z]+/g,function(w){var l=w.toLowerCase();return!known[l]&&TY.hasOwnProperty(l)?TY[l]:w});
  var m;
  if((m=new RegExp(RENN,"i").exec(s)))s="rename "+m[1]+" to "+m[2];
  else if((m=new RegExp("^(.+?) "+DELV+TAIL+"$","i").exec(s)))s="delete "+m[1];
  else if((m=new RegExp("^(.+?) "+CLRV+TAIL+"$","i").exec(s)))s="clear "+m[1];
  else if((m=new RegExp("^(.+?) "+ADDV+TAIL+"$","i").exec(s)))s="add "+m[1];
  s=s.replace(/\b(naya|nayi|naye|nai|notun|natun)\b/gi,"new").replace(/\b(pehli|pehla|prothom)\b/gi,"first").replace(/\b(akhri|akhiri|antim|shesh|sesh)\b/gi,"last");
  s=s.replace(/\b(ek|dui|teen|tin|chaar|char|paanch|panch|das)\s+(?=(?:new\s+|blank\s+|empty\s+|extra\s+)*(?:rows?|columns?)\b)/gi,function(x,w){return WORDN[w.toLowerCase()]+" "});
  if(/^(?:delete|remove|erase|drop|clear|duplicate|copy|clone|discard)\b/i.test(s))s=s.replace(/\b(\d+)\s*(?:st|nd|rd|th|wi|wa|ra|er)?\s+(?:number\s+|no\.?\s+)?(row|column)\b/gi,"$2 $1");
  s=s.replace(/\b(row|column)\s+(?:no\.?|number|num|#)\s*(\d+)/gi,"$1 $2");
  s=s.replace(/(\d+)\s*(?:se|theke)?\s*(?:kam|kom|niche|nichhe|choto)\b/gi,"below $1").replace(/(\d+)\s*(?:se|theke)?\s*(?:zyada|jyada|jada|beshi|besi|upar|upore)\b/gi,"above $1");
  return s.replace(/\b(?:the|all the)\s+(?=(?:last|first)\b)/i,"")}

/* ---------- conditions for "delete rows where ..." ---------- */
var OPS=[["ge",/(?:>=|\u2265|at least|not less than|no less than|minimum of|greater than or equal to|more than or equal to)/],["le",/(?:<=|\u2264|at most|not more than|no more than|maximum of|up to|less than or equal to)/],
  ["ne",/(?:!=|\u2260|not equal to|other than|is not|isn't|not)/],["gt",/(?:>|more than|greater than|higher than|bigger than|above|over|exceeding|exceeds)/],
  ["lt",/(?:<|less than|lower than|smaller than|fewer than|below|under)/],["eq",/(?:==|=|equal to|equals?|is exactly|is)/]];
var NUMRE="(-?\\d[\\d,]*(?:\\.\\d+)?)";
function markCol(M){var nc=M.H.filter(function(h){return M.data.some(function(r){var x=M.rows[r][h.c];return x&&num(x.text)!==null})&&M.data.filter(function(r){var x=M.rows[r][h.c];return x&&num(x.text)!==null}).length>=M.data.length/2});
  var mk=nc.filter(function(h){return/mark|score|point|percent|result/.test(h.n)});return mk.length===1?mk[0]:nc.length===1?nc[0]:null}
function numCols(M){return M.H.filter(function(h){var k=M.data.filter(function(r){var x=M.rows[r][h.c];return x&&num(x.text)!==null}).length;return k&&k>=M.data.length/2})}
function valueCol(M,v){var n=norm(v),hit=[];if(!n)return null;M.H.forEach(function(h){if(M.data.some(function(r){var x=M.rows[r][h.c];return x&&norm(x.text)===n}))hit.push(h)});return hit.length===1?hit[0]:null}
function cellNum(M,r,c){var x=M.rows[r]&&M.rows[r][c];return x?num(x.text):null}
function cellTxt(M,r,c){var x=M.rows[r]&&M.rows[r][c];return x?norm(x.text):""}
function clause(M,t){
  t=t.trim().replace(/^(?:the |their |whose |who |that |which |if |when )+/i,"").replace(/^(?:have|has|having|got|get|scored|score|scoring|obtained|secured)\s+/i,function(x){return/scor|got|obt|secur/i.test(x)?"marks ":""}).trim();
  var m,col,hs=M.H.map(function(h){return h.name}).join(", ");
  if((m=/^(.+?)\s+(?:is |are )?(?:empty|blank|missing|null|khali|faka)$/i.exec(t))||(m=/^(?:no|empty|blank|missing)\s+(.+)$/i.exec(t))){col=findCol(M,m[1]);if(!col)return{err:"I couldn't find a column called \u201c"+unq(m[1])+"\u201d. Headings: "+hs+"."};
    return{f:function(r){return cellTxt(M,r,col.c)===""},label:col.name+" is empty"}}
  if((m=/^(failed|fail|failing|passed|pass|passing)$/i.exec(t))){var mc=markCol(M);if(!mc)return{err:"Which column holds the marks? Headings: "+hs+"."};
    var pm=typeof window.amiyoPassPct==="number"?window.amiyoPassPct:40,lim=window.dashOutOf>0&&window.dashOutOf!==100?pm*window.dashOutOf/100:pm,ps=/^pass/i.test(m[1]);
    return{f:function(r){var x=cellNum(M,r,mc.c);return x!==null&&(ps?x>=lim:x<lim)},label:mc.name+(ps?" >= ":" < ")+R(lim)}}
  if((m=new RegExp("^(.*?)\\s*(?:between|from)\\s+"+NUMRE+"\\s*(?:and|to|-|&)\\s*"+NUMRE+"$","i").exec(t))){col=m[1].trim()?findCol(M,m[1].replace(/\b(?:is|are|of)\b/g," ")):markCol(M);
    if(!col)return{err:m[1].trim()?"I couldn't find a column called \u201c"+unq(m[1])+"\u201d. Headings: "+hs+".":"Which column should I compare? Headings: "+hs+"."};
    var lo=Math.min(parseFloat(m[2].replace(/,/g,"")),parseFloat(m[3].replace(/,/g,""))),hi=Math.max(parseFloat(m[2].replace(/,/g,"")),parseFloat(m[3].replace(/,/g,"")));
    return{f:function(r){var x=cellNum(M,r,col.c);return x!==null&&x>=lo&&x<=hi},label:col.name+" between "+lo+" and "+hi}}
  for(var i=0;i<OPS.length;i++){var re=new RegExp("^(.*?)\\s*(?:\\b)?("+OPS[i][1].source+")\\s*"+NUMRE+"$","i");
    if((m=re.exec(t))){var key=OPS[i][0],pre=m[1].replace(/\b(?:is|are|was|were|of|the|marks of|has|have|a|an)\s*$/i,"").trim();
      col=pre?findCol(M,pre):markCol(M);
      if(!col&&pre&&/^(?:students?|rows?|people|everyone|all|they)$/i.test(pre))col=markCol(M);
      if(!col)return{err:pre?"I couldn't find a column called \u201c"+unq(pre)+"\u201d. Headings: "+hs+".":"Which column should I compare with "+m[3]+"? Headings: "+hs+"."};
      var a=parseFloat(m[3].replace(/,/g,""));
      if(key==="eq"&&cellNumColCount(M,col)===0)break;
      return{f:function(r){var x=cellNum(M,r,col.c);if(x===null)return false;return key==="gt"?x>a:key==="ge"?x>=a:key==="lt"?x<a:key==="le"?x<=a:key==="ne"?x!==a:x===a},
        label:col.name+" "+({gt:">",ge:">=",lt:"<",le:"<=",ne:"!=",eq:"="}[key])+" "+R(a)}}}
  if((m=/^(.+?)\s+(?:is not|isn't|!=|not|ne)\s+(.+)$/i.exec(t))||(m=/^(.+?)\s*(?:=|==|:|\bis\b|\bare\b|\bequals?\b|\bof\b)\s*(.+)$/i.exec(t))){
    var neg=/\b(?:is not|isn't|!=|not|ne)\b/i.test(t.slice(m[1].length,m[1].length+10));
    col=findCol(M,m[1]);var val=unq(m[2]);if(!col){col=valueCol(M,m[1]);if(col)val=unq(m[1])}
    if(col){var vn=norm(val);return{f:function(r){var eq=cellTxt(M,r,col.c)===vn;return neg?!eq:eq},label:col.name+(neg?" is not ":" is ")+val}}}
  if((m=/^(?:from|in|at|of|named|called)?\s*(.+)$/i.exec(t))){col=valueCol(M,m[1]);if(col){var v2=norm(m[1]);return{f:function(r){return cellTxt(M,r,col.c)===v2},label:col.name+" is "+unq(m[1])}}}
  return{err:"I couldn't read \u201c"+t+"\u201d as a condition. Try: Marks < 35, or City is Delhi."}}
function cellNumColCount(M,col){return M.data.filter(function(r){return cellNum(M,r,col.c)!==null}).length}
function cond(M,text){
  var t=text.replace(/\s+/g," ").trim();if(!t)return{err:"Tell me which rows, for example: delete rows where Marks < 35."};
  var groups=t.split(/\s+(?:or|ya|ba)\s+/i).map(function(g){return g.split(/\s+(?:and|&|aur|ebong|\bo\b)\s+(?=\S)/i)});
  var parts=[],lab=[];
  for(var i=0;i<groups.length;i++){var cs=[];for(var j=0;j<groups[i].length;j++){var c=clause(M,groups[i][j]);if(c.err)return c;cs.push(c.f);lab.push(c.label)}parts.push(cs)}
  return{f:function(r){return parts.some(function(cs){return cs.every(function(f){return f(r)})})},label:lab.join(groups.length>1&&groups[0].length===1?" or ":" and ")}}

/* ---------- confirmation ---------- */
function ask(text,run,rowsToCheck,M){pending={run:run,rows:(rowsToCheck||[]).map(function(r){return[r,sig(M,r)]}),at:Date.now()};return text+"\nDelete them? Reply yes or no."}
var YES=/^(?:y|yes|yep|yeah|yup|ok|okay|sure|confirm(?:ed)?|do it|go ahead|proceed|haan|han|ha|haa|ji|ji haan|theek hai|thik hai|kar do|koro|kore dao|hyan|hya|ha koro)[\s!.]*$/i;
var NO=/^(?:n|no|nope|nah|cancel|stop|don'?t|do not|nahi|nahin|na|mat karo|thak|thaak|not now|abort|leave it)[\s!.]*$/i;
function confirmStep(q){
  if(!pending)return null;var p=pending;
  if(Date.now()-p.at>10*60*1000){pending=null;return null}
  if(YES.test(q)){pending=null;var M=model();
    for(var i=0;i<p.rows.length;i++){if(sig(M,p.rows[i][0])!==p.rows[i][1])return"The sheet changed since I asked, so I cancelled to be safe. Please ask again."}
    return p.run()}
  if(NO.test(q)){pending=null;return"Okay, I changed nothing."}
  pending=null;return null}

/* ---------- deleting rows ---------- */
function delRows(M,list,why){
  list=list.filter(function(r,i,a){return a.indexOf(r)===i}).sort(function(a,b){return a-b});
  if(!list.length)return"No rows to delete.";
  if(blocked("del"))return PROT;
  var run=function(){if(blocked("del"))return PROT;one(function(){for(var i=list.length-1;i>=0;i--)A().structure.deleteRow(list[i]-1)});
    return"Done! Deleted "+pl(list.length,"row")+" ("+(list.length===1?"row ":"rows ")+(list.length<=8?list.join(", "):list.slice(0,8).join(", ")+", \u2026")+")"+(why?" where "+why:"")+"."+UNDO};
  if(list.length<=1||(!why&&list.length<=2))return run();
  var show=list.slice(0,6).map(function(r){return"\u2022 "+rowLine(M,r)}).join("\n")+(list.length>6?"\n\u2022 \u2026 and "+(list.length-6)+" more":"");
  return ask((why?"These "+pl(list.length,"row")+" match \u201c"+why+"\u201d:\n":"These "+pl(list.length,"row")+" will go:\n")+show,run,list,M)}
function numList(t){var out=[],m;t=t.replace(/\band\b|&|aur|ebong/gi,",");
  var re=/(\d+)\s*(?:to|-|through|thru|till|se|theke)\s*(\d+)/g;t=t.replace(re,function(x,a,b){a=+a;b=+b;if(a>b){var z=a;a=b;b=z}for(var i=a;i<=b&&i<a+5000;i++)out.push(i);return" "});
  while((m=/\d+/.exec(t))){out.push(+m[0]);t=t.replace(m[0]," ")}return out}
function selectedRows(){try{var r=A().range;var a=/(\d+)$/.exec(String(r[0])),b=/(\d+)$/.exec(String(r[1]));if(!a||!b)return[];var x=+a[1],y=+b[1],o=[];for(var i=Math.min(x,y);i<=Math.max(x,y);i++)o.push(i);return o}catch(e){return[]}}
function deleteRowsCmd(M,t){
  var m;
  if(/^(?:all\s+)?(?:the\s+)?(?:empty|blank)\s+rows?(?:\s+in (?:the )?(?:sheet|data|table))?$/i.test(t)||/^rows?\s+(?:which|that)\s+(?:are\s+)?(?:empty|blank)$/i.test(t)){
    var list=[];for(var r=M.hr+1;r<lastRow(M);r++)if(!M.rows[r])list.push(r);
    if(!list.length)return"There are no empty rows inside your data, so I changed nothing.";return delRows(M,list)}
  if(/^(?:all\s+)?(?:the\s+)?duplicates?(?:\s+rows?)?$|^(?:all\s+)?(?:the\s+)?duplicate(?:d)?\s+(?:rows?|entries|records)$|^(?:repeated|repeating)\s+rows?$/i.test(t)){
    var seen={},dup=[];M.data.forEach(function(r){var k=Object.keys(M.rows[r]).map(Number).sort(function(a,b){return a-b}).map(function(c){return c+"="+norm(M.rows[r][c].text)}).join("|");if(seen[k])dup.push(r);else seen[k]=1});
    if(!dup.length)return"I found no duplicate rows (rows where every cell matches an earlier row), so I changed nothing.";
    return delRows(M,dup,"it repeats an earlier row")}
  if((m=/^(last|first)\s*(\d+)?\s*(?:data\s+)?rows?$/i.exec(t))){var n=m[2]?+m[2]:1;if(!M.data.length)return"There are no data rows yet.";
    var pick=/last/i.test(m[1])?M.data.slice(-n):M.data.slice(0,n);return delRows(M,pick)}
  if(/^(?:this|current|selected|the selected)\s+rows?$|^rows?\s+(?:selected|that is selected)$/i.test(t)){var sr=selectedRows();if(!sr.length)return"Click a cell in the row first, or say the number, for example: delete row 5.";
    if(sr.indexOf(M.hr)>=0)return"Your selection includes the heading row (row "+M.hr+"), which I won't delete. Pick data rows only.";return delRows(M,sr)}
  if((m=/^(?:entire |whole )?rows?\s+(?:no\.?\s*)?(\d[\d\s,&to\-through thru till se theke and aur ebong]*)$/i.exec(t))){var L=numList(m[1]);
    if(!L.length)return null;if(L.length>2000)return"That is too many rows to delete in one go. Try a smaller range.";
    if(L.indexOf(M.hr)>=0)return"Row "+M.hr+" holds your headings, so I didn't delete it. Delete the other rows, or tell me the data rows only.";
    var have=L.filter(function(r){return!!M.rows[r]}),gone=L.filter(function(r){return!M.rows[r]});
    if(!have.length&&L.every(function(r){return r>lastRow(M)}))return"Row"+(L.length>1?"s ":" ")+L.join(", ")+" "+(L.length>1?"are":"is")+" empty (your data ends at row "+lastRow(M)+"), so I deleted nothing.";
    var within=L.filter(function(r){return r>=1&&r<=lastRow(M)}),beyond=L.length-within.length;
    var out=delRows(M,within);return beyond>0&&within.length&&/^Done/.test(out)?out.replace(UNDO,"\nRows after "+lastRow(M)+" are empty, so I skipped them."+UNDO):out}
  var cx=t.replace(/^(?:all\s+|the\s+|every\s+)*(?:rows?|students?|records?|entries|people|persons?|items?|products?|customers?|employees?|orders?|data|everyone|anyone|those)\s*/i,"").replace(/^(?:where|with|having|whose|who|that|which|jisme|jinka|jahan|jo|jara)\s+/i,"").trim();
  if(cx&&cx!==t||/\b(?:where|whose|who|having|with)\b|[<>=]|\b(?:below|above|under|over|less than|more than|between|failed|passed|empty|blank)\b/i.test(t)){
    if(!M.data.length)return"There are no data rows yet, so there is nothing to delete.";
    var cd=cond(M,cx||t);if(cd.err)return cd.err+"\nNothing deleted.";
    var rows=M.data.filter(cd.f);if(!rows.length)return"No rows match \u201c"+cd.label+"\u201d, so I deleted nothing.";
    return delRows(M,rows,cd.label)}
  return null}

/* ---------- deleting / clearing columns ---------- */
function colTargets(M,t){
  var parts=t.replace(/\bcolumns?\b/gi," ").split(/\s*(?:,|&|\band\b|\baur\b|\bebong\b)\s*/i).map(function(x){return x.trim()}).filter(Boolean),cols=[],bad=[];
  if(/^(?:columns?\s+)?([a-z]{1,2})\s*(?:to|-|through|thru)\s*([a-z]{1,2})$/i.test(t.replace(/\bcolumns?\b/gi,"").trim())){var mm=/([a-z]{1,2})\s*(?:to|-|through|thru)\s*([a-z]{1,2})/i.exec(t.replace(/\bcolumns?\b/gi,""));
    var a=colN(mm[1]),b=colN(mm[2]);for(var c=Math.min(a,b);c<=Math.max(a,b)&&c<Math.min(a,b)+200;c++)cols.push(M.H.filter(function(h){return h.c===c})[0]||{c:c,L:colL(c),name:"",n:""});return{cols:cols,bad:bad}}
  parts.forEach(function(p){var x=findCol(M,/^[a-z]{1,2}$/i.test(p)||/^\d+$/.test(p)?"column "+p:p);if(x&&!cols.some(function(y){return y.c===x.c}))cols.push(x);else if(!x)bad.push(p)});
  return{cols:cols,bad:bad}}
function colCount(M,col){var n=0;M.data.forEach(function(r){if(M.rows[r][col.c])n++});return n}
function formulasUsing(M,cols){var ls=cols.map(function(c){return c.L}),n={};
  M.data.concat([M.hr]).forEach(function(r){Object.keys(M.rows[r]||{}).forEach(function(c){if(cols.some(function(x){return x.c===+c}))return;var raw=M.rows[r][c].raw;if(raw.charAt(0)!=="=")return;
    ls.forEach(function(L){if(new RegExp("(^|[^A-Za-z])\\$?"+L+"\\$?\\d+","i").test(raw))n[M.rows[r][c].id]=1})})});return Object.keys(n)}
function delCols(M,cols,clearOnly){
  cols=cols.slice().sort(function(a,b){return a.c-b.c});
  if(!clearOnly&&blocked("del"))return PROT;
  var data=cols.reduce(function(n,c){return n+colCount(M,c)},0),names=cols.map(function(c){return c.name?"\u201c"+c.name+"\u201d":"column "+c.L}).join(", ");
  var run=function(){
    if(clearOnly){var ids=[];cols.forEach(function(c){M.data.forEach(function(r){if(M.rows[r][c.c])ids.push([M.rows[r][c.c].id,""])})});if(!write(ids))return LOCK;return"Done! Cleared "+pl(ids.length,"value")+" in "+names+" (the heading stays)."+UNDO}
    if(blocked("del"))return PROT;one(function(){for(var i=cols.length-1;i>=0;i--)A().structure.deleteCol(cols[i].c)});
    return"Done! Deleted "+(cols.length>1?"columns ":"column ")+names+"."+UNDO};
  if(!data&&!clearOnly)return run();
  if(!data&&clearOnly)return names+" has no values below the heading, so nothing changed.";
  if(data<=2&&cols.length===1&&clearOnly)return run();
  var fx=clearOnly?[]:formulasUsing(M,cols);
  return(function(){pending={run:run,rows:[],at:Date.now()};
    return(clearOnly?"Column ":cols.length>1?"Columns ":"Column ")+names+" holds "+pl(data,"value")+"."+(fx.length?"\nFormulas in "+fx.slice(0,5).join(", ")+(fx.length>5?" and "+(fx.length-5)+" more":"")+" use it and would show #REF!.":"")+"\n"+(clearOnly?"Clear them? Reply yes or no.":"Delete it? Reply yes or no.")})()}
function deleteColsCmd(M,t){
  var x=colTargets(M,t);if(x.bad.length)return"I couldn't find a column called \u201c"+x.bad[0]+"\u201d, so I changed nothing.\nHeadings: "+heads(M)+".";
  if(!x.cols.length)return null;
  if(x.cols.length>=M.H.length&&M.H.length>0&&x.cols.every(function(c){return M.H.some(function(h){return h.c===c.c})}))return"That would remove every column, so I changed nothing.";
  return delCols(M,x.cols,false)}

/* ---------- adding columns ---------- */
function toExpr(M,txt){
  var e=" "+String(txt).toLowerCase().replace(/\u00d7/g,"*").replace(/\u00f7/g,"/").replace(/\b(?:multiplied by|multiply by|times|into)\b/g,"*").replace(/\b(?:divided by|divide by)\b/g,"/").replace(/\bplus\b/g,"+").replace(/\bminus\b/g,"-").replace(/\bx\b/g,"*")+" ";
  var hs=M.H.filter(function(h){return h.n}).sort(function(a,b){return b.n.length-a.n.length}),used=0;
  hs.forEach(function(h){var re=new RegExp("(^|[^a-z0-9\u0001\u0002])"+esc(h.n)+"s?(?![a-z0-9])","g");e=e.replace(re,function(m,p){used++;return p+"\u0001"+h.n+"\u0002"})});
  if(!used)return null;
  var rest=e.replace(/\u0001[^\u0002]*\u0002/g,"1");
  if(!/^[\s\d.+\-*\/()%]*$/.test(rest))return null;
  return e.trim()}
function resolveExpr(M2,tpl,row){var bad=false;var out=tpl.replace(/\u0001([^\u0002]*)\u0002/g,function(m,n){var h=M2.H.filter(function(x){return x.n===n})[0];if(!h){bad=true;return"0"}return h.L+row});return bad?null:"="+out}
function posOf(M,rest){
  var m;rest=rest.trim();
  if((m=/(?:^|\s)(?:after|to the right of|right of|next to|baad|pore|porer)\s+(?:the\s+)?(.+?)(?:\s+column)?$/i.exec(rest))){var c=findCol(M,m[1]);if(!c)return{err:"I couldn't find a column called \u201c"+unq(m[1])+"\u201d. Headings: "+heads(M)+"."};return{type:"after",col:c,rest:rest.slice(0,m.index).trim()}}
  if((m=/(?:^|\s)(?:before|to the left of|left of|ahead of|pehle|age)\s+(?:the\s+)?(.+?)(?:\s+column)?$/i.exec(rest))){var c2=findCol(M,m[1]);if(!c2)return{err:"I couldn't find a column called \u201c"+unq(m[1])+"\u201d. Headings: "+heads(M)+"."};return{type:"before",col:c2,rest:rest.slice(0,m.index).trim()}}
  if((m=/(?:^|\s)(?:at|in|on|to)\s+(?:the\s+)?(?:end|last|right|back)(?:\s+of (?:the )?(?:sheet|table|data))?$/i.exec(rest)))return{type:"end",rest:rest.slice(0,m.index).trim()};
  if((m=/(?:^|\s)(?:at|in|on|to)\s+(?:the\s+)?(?:start|first|beginning|left|front)(?:\s+of (?:the )?(?:sheet|table|data))?$/i.exec(rest)))return{type:"start",rest:rest.slice(0,m.index).trim()};
  return{type:"end",rest:rest}}
function addColsCmd(M,n,rest){
  var fx=null,m,full=rest,nmd=null;
  if((m=/\s*(?:=|\bas\b|\bequals?\b|\bwhich is\b|\bcalculated as\b|\bwith formula\b|\busing\b|\bformula\b|\bis\b)\s*(.+)$/i.exec(rest))&&/[\d()+\-*\/\u00d7\u00f7]|\b(?:times|into|plus|minus|divided|multiplied)\b/i.test(m[1])){fx=m[1];rest=rest.slice(0,m.index)}

  if((m=/\b(?:named|called|titled)\s+(.+?)(?=\s+(?:after|before|at the|to the)\b|$)/i.exec(rest))){nmd=m[1];rest=(rest.slice(0,m.index)+" "+rest.slice(m.index+m[0].length)).trim()}
  var pos=posOf(M,rest);if(pos.err)return pos.err;
  var namePart=nmd!==null?nmd:pos.rest.replace(/^(?:of|for|called|named|titled|with (?:the )?(?:name|heading|header|title)|heading|header|name|:|-|=)\s*/i,"").replace(/^(?:called|named|titled)\s+/i,"").replace(/\s+(?:column|heading)$/i,"").trim();
  if(fx&&pos.type!=="end"&&!pos.rest&&!namePart){}
  if(/\b(?:that|which|showing|shows|calculat\w*|containing|contains|for each|of each|using|formula)\b/i.test(namePart))return null;
  var names=namePart?namePart.split(/\s*(?:,|&|\band\b|\baur\b|\bebong\b)\s*/i).map(unq).filter(Boolean):[];
  if(names.some(function(x){return x.split(" ").length>5}))return null;
  if(!names.length){
    if(fx)return"What should the new column be called? For example: add column Total = "+fx;
    if(n>1&&!namePart)names=null;else return"What should the new column be called? For example: add column Grade after "+(M.H[1]?M.H[1].name:"Marks")+".\nNothing added."}
  if(names===null){names=[];for(var i=0;i<n;i++)names.push("")}
  else if(n>1&&names.length===1)return"Give me "+n+" names separated by commas, or ask for one column. Nothing added.";
  if(names.length>20)return"That is a lot of columns at once. Try up to 20.";
  if(fx&&names.length>1)return"A formula can go into one column at a time. Nothing added.";
  var tpl=null;if(fx){tpl=toExpr(M,fx);if(!tpl)return"I couldn't read the formula \u201c"+fx.trim()+"\u201d. Use column names and + - * /, for example: add column Total = Price * Qty.\nHeadings: "+heads(M)+".\nNothing added."}
  for(var k=0;k<names.length;k++){var nn=norm(names[k]);if(nn&&M.H.some(function(h){return h.n===nn}))return"There is already a \u201c"+names[k]+"\u201d column, so I changed nothing."}
  if(blocked("ins"))return PROT;
  var maxC=-1;Object.keys(sheet().cells).forEach(function(k2){var mm=/^([A-Z]+)\d+$/.exec(k2);if(mm&&filled(sheet().cells[k2])){var cn=colN(mm[1]);if(cn>maxC)maxC=cn}});
  var at;if(pos.type==="after")at=pos.col.c+1;else if(pos.type==="before")at=pos.col.c;else if(pos.type==="start")at=0;else at=M.H.length?Math.max(M.H[M.H.length-1].c,maxC)+1:0;
  var made=[],res;
  res=one(function(){
    for(var j=0;j<names.length;j++){
      var col=at+j,right=false;Object.keys(sheet().cells).forEach(function(k3){var mm2=/^([A-Z]+)\d+$/.exec(k3);if(mm2&&filled(sheet().cells[k3])&&colN(mm2[1])>=col)right=true});
      if(right)A().structure.insertCol(col);
      var nm=names[j]?nice(names[j],M):"";
      if(nm){if(!write([[colL(col)+M.hr,nm]]))return LOCK}
      var nb=sheet().cells[colL(col>0?col-1:col+1)+M.hr];if(nb&&nb.fmt&&nm){var cell=sheet().cells[colL(col)+M.hr];if(cell){try{cell.fmt=JSON.parse(JSON.stringify(nb.fmt))}catch(e){}}}
      made.push({L:colL(col),name:nm})}
    var filledN=0;
    if(tpl){var M2=model();var tgt=made[0];var list=[];M2.data.forEach(function(r){if(M2.rows[r][colN(tgt.L)])return;var f=resolveExpr(M2,tpl,r);if(f)list.push([tgt.L+r,f])});
      if(list.length){if(!write(list))return LOCK;filledN=list.length}}
    return{filled:filledN}});
  if(typeof res==="string")return res;
  try{A().select(made[0].L+M.hr)}catch(e){}
  var where=pos.type==="after"?" after "+pos.col.name:pos.type==="before"?" before "+pos.col.name:pos.type==="start"?" at the start":"";
  if(made.length>1||!made[0].name)return"Done! Added "+pl(made.length,"column")+(made[0].name?" ("+made.map(function(x){return x.name+" "+x.L}).join(", ")+")":" (blank)")+where+"."+UNDO;
  return"Done! Added column \u201c"+made[0].name+"\u201d"+where+" (column "+made[0].L+")."+(tpl?(res.filled?" Filled "+pl(res.filled,"row")+" with =\u2026 formulas so it updates by itself.":" There are no data rows to fill yet."):" It is empty, so you can type or ask me to fill it.")+UNDO}

/* ---------- adding rows ---------- */
var SER=/^(?:si no|sl no|sr no|s no|sino|slno|sno|serial|serial no|serial number|si number|sl number|sr number)s?$/;
function splitVals(t){return t.split(/\s*(?:,|;|\||\band\b|\baur\b|\bebong\b)\s*/i).map(function(x){return x.trim()}).filter(Boolean)}
function cityCol(M){var h=M.H.filter(function(h){return/city|town|place|location|district|village|state|address/.test(h.n)});return h.length===1?h[0]:null}
function rowValues(M,txt){
  txt=txt.trim();var fmtd=true;
  while(fmtd){fmtd=false;var t2=txt.replace(/^(?:for|of|named|called|with|having|as|new|:|-|=|student|record|entry|item|person|employee|customer|product|order|data|details?|values?)\s+/i,"");if(t2!==txt){txt=t2;fmtd=true}}
  txt=txt.replace(/^[:\-=]\s*/,"").trim();if(!txt)return{vals:{},none:true};
  txt=txt.replace(/\s+(?:from|with|having|who scored|who got|scored|got|aged|obtained|secured)\s+/gi,function(x){return", "+x.trim()+" "});
  M.H.filter(function(h){return h.n}).sort(function(a,b){return b.n.length-a.n.length}).forEach(function(h){txt=txt.replace(new RegExp("\\s+("+esc(h.n).replace(/ /g,"\\s+")+")\\s*(?==|:)","gi"),function(x,k){return", "+k})});
  var parts=splitVals(txt),keyed={},pos=[],hs=M.H.filter(function(h){return h.n}).sort(function(a,b){return b.n.length-a.n.length}),mc=markCol(M),cc=cityCol(M);
  parts.forEach(function(p){
    p=p.replace(/^(?:with|having|has|have|and|also)\s+/i,"").trim();if(!p)return;
    var m,done=false;
    if((m=/^(?:scored|got|obtained|secured|score|marks?)\s*(?:of|is|=|:)?\s*(-?\d[\d.]*)(?:\s*marks?)?$/i.exec(p))&&mc&&!keyed[mc.c]){keyed[mc.c]=m[1];return}
    if((m=/^(?:from|lives in|living in|in|at)\s+(.+)$/i.exec(p))&&cc&&!keyed[cc.c]){keyed[cc.c]=unq(m[1]);return}
    if((m=/^(?:aged|age)\s*(?:is|=|:)?\s*(\d+)(?:\s*years?(?: old)?)?$/i.exec(p))){var ac=M.H.filter(function(h){return/^age$/.test(h.n)})[0];if(ac&&!keyed[ac.c]){keyed[ac.c]=m[1];return}}
    for(var i=0;i<hs.length&&!done;i++){var h=hs[i],re=new RegExp("^"+esc(h.n).replace(/ /g,"\\s+")+"s?\\s*(?:=|:|is|of|-)?\\s+(.+)$|^"+esc(h.n).replace(/ /g,"\\s+")+"s?\\s*(?:=|:)\\s*(.+)$","i");
      if((m=re.exec(p))){if(keyed[h.c]===undefined)keyed[h.c]=unq(m[1]||m[2]);done=true;break}
      var re2=new RegExp("^(-?\\d[\\d.,]*)\\s+"+esc(h.n).replace(/ /g,"\\s+")+"s?$","i");
      if((m=re2.exec(p))){if(keyed[h.c]===undefined)keyed[h.c]=m[1];done=true}}
    if(!done)pos.push(unq(p))});
  return{vals:keyed,pos:pos}}
function rowWhere(M,rest){
  var m;rest=rest.trim();
  if((m=/^(?:at|in|on|to)?\s*(?:the\s+)?(?:top|start|beginning|first)(?:\s+of (?:the )?(?:sheet|table|data))?(?:\s+row)?(?:\s+|$)(.*)$/i.exec(rest)))return{at:M.hr+1,rest:m[1]};
  if((m=/^(?:at|in|on|to)?\s*(?:the\s+)?(?:bottom|end|last)(?:\s+of (?:the )?(?:sheet|table|data))?(?:\s+row)?(?:\s+|$)(.*)$/i.exec(rest)))return{at:null,rest:m[1]};
  if((m=/^(above|before|over|upar)\s+(?:the\s+)?row\s+(\d+)\b\s*(.*)$/i.exec(rest)))return{at:+m[2],rest:m[3]};
  if((m=/^(below|after|under|beneath|neeche|niche)\s+(?:the\s+)?row\s+(\d+)\b\s*(.*)$/i.exec(rest)))return{at:+m[2]+1,rest:m[3]};
  if((m=/^(?:at|in|on)\s+row\s+(\d+)\b\s*(.*)$/i.exec(rest)))return{at:+m[1],rest:m[2]};
  if((m=/^(above|before|below|after|under|beneath)\s+(?:the\s+)?([^,:=]+?)(?=\s+(?:with|for|having)\s|\s*[:=,]|$)[\s,]*(.*)$/i.exec(rest))){
    var rs=findRows(M,m[2].replace(/^(?:row of|row with|row for|the row of|the row with)\s+/i,""));
    if(!rs.length)return{err:"I couldn't find a row with \u201c"+unq(m[2])+"\u201d, so I added nothing."};
    if(rs.length>1)return{err:"\u201c"+unq(m[2])+"\u201d is in "+rs.length+" rows:\n"+rs.slice(0,6).map(function(r){return"\u2022 "+rowLine(M,r)}).join("\n")+"\nNothing added. Say: add row below row "+rs[0]+"."};
    return{at:/^(?:above|before)/i.test(m[1])?rs[0]:rs[0]+1,rest:m[3]}}
  return{at:null,rest:rest,plain:true}}
function addRowsCmd(M,n,rest,what){
  var w=rowWhere(M,rest);if(w.err)return w.err;
  var rv=rowValues(M,w.rest),hasVals=!rv.none&&(Object.keys(rv.vals).length||rv.pos.length);
  if(what&&!hasVals&&!/\S/.test(w.rest))hasVals=false;
  if(n>1&&hasVals)return"I can add several blank rows, or one row with values. Which one do you want? Nothing added.";
  if(n>200)return"That is a lot of rows at once. Try up to 200.";
  var ld=lastRow(M),tot=M.data.length&&isTotalRow(M,ld),at=w.at,appendEnd=false;
  if(at===null){if(tot)at=ld;else{at=ld+1;appendEnd=true}}
  if(at<=M.hr&&at!==null&&w.at!==null)return"Row "+M.hr+" holds your headings. Insert below it (row "+(M.hr+1)+" or later) instead.";
  if(at<1)at=1;
  if(!appendEnd&&blocked("ins"))return PROT;
  /* work out the cells */
  var cols=M.H.slice(),fcols={},vals={},prev=null;
  var prevRow=at>M.hr+1?Math.min(at-1,ld):(M.data[0]||null);if(prevRow&&!M.rows[prevRow])prevRow=M.data.filter(function(r){return r<at}).pop()||M.data[0]||null;
  if(prevRow&&isTotalRow(M,prevRow))prevRow=M.data.filter(function(r){return r<prevRow&&!isTotalRow(M,r)}).pop()||null;
  var ser=cols.filter(function(h){return SER.test(h.n)})[0];
  cols.forEach(function(h){var x=prevRow&&M.rows[prevRow][h.c];if(x&&x.raw.charAt(0)==="=")fcols[h.c]=x.raw});
  Object.keys(rv.vals).forEach(function(c){if(fcols[c]!==undefined){vals.bad=1}});
  if(vals.bad)return"That column is a formula, so I fill it myself. Give me the other values. Nothing added.";
  var assign={};Object.keys(rv.vals).forEach(function(c){assign[c]=rv.vals[c]});
  var free=cols.filter(function(h){return assign[h.c]===undefined&&fcols[h.c]===undefined&&!(ser&&h.c===ser.c&&rv.pos&&rv.pos.length<=cols.filter(function(k){return assign[k.c]===undefined&&fcols[k.c]===undefined}).length-1)});
  if(rv.pos&&rv.pos.length){
    if(rv.pos.length>free.length)return"You gave "+rv.pos.length+" values but I can only fill "+free.length+" column"+(free.length===1?"":"s")+" ("+free.map(function(h){return h.name}).join(", ")+"). Nothing added.";
    rv.pos.forEach(function(v,i){assign[free[i].c]=v})}
  var list=[],text=[];
  var ids=[];
  var run=function(){
    var res=one(function(){
      var rowsAt=[];
      if(n>=1&&!appendEnd){for(var i=0;i<n;i++)A().structure.insertRow(at-1);for(var j=0;j<n;j++)rowsAt.push(at+j)}
      else for(var k=0;k<n;k++)rowsAt.push(at+k);
      var out=[];
      rowsAt.forEach(function(r,idx){
        cols.forEach(function(h){
          var L=h.L,id=L+r;
          if(assign[h.c]!==undefined){out.push([id,assign[h.c]])}
          else if(fcols[h.c]!==undefined&&prevRow){var pr=prevRow;var shift=!appendEnd&&at<=pr?pr+n:pr;out.push([id,fcols[h.c].replace(/(\$?[A-Z]{1,3})(\$?)(\d+)/g,function(m0,l,d,rr){return+rr===shift?l+d+r:m0})])}
          else if(ser&&h.c===ser.c&&appendEnd&&prevRow&&!hasVals0()){var pv=cellNum(M,prevRow,ser.c);if(pv!==null)out.push([id,pv+1+idx])}
          else if(ser&&h.c===ser.c&&appendEnd&&prevRow&&hasVals0()){var pv2=cellNum(M,prevRow,ser.c);if(pv2!==null)out.push([id,pv2+1])}});
      });
      if(!out.length&&appendEnd&&!hasVals0())return{none:1};
      if(out.length&&!write(out))return LOCK;
      if(!appendEnd&&tot&&at===ld){/* keep the Total row's SUM covering the new row */
        var tr=at+n,fix=[];Object.keys(sheet().cells).forEach(function(k5){var mm=/^([A-Z]+)(\d+)$/.exec(k5);if(!mm||+mm[2]!==tr)return;var raw=String(sheet().cells[k5].raw||"");
          var f=/^(=\s*[A-Z]+\()\s*(\$?[A-Z]+\$?\d+)\s*:\s*(\$?[A-Z]+\$?)(\d+)\s*\)$/i.exec(raw);if(f&&+f[4]===at-1)fix.push([k5,f[1]+f[2]+":"+f[3]+(at+n-1)+")"])});
        if(fix.length)write(fix)}
      return{rows:rowsAt,filled:out.length}});
    if(typeof res==="string")return res;
    if(res.none)return"Your data ends at row "+ld+", so row "+(ld+1)+" is already empty and ready. Tell me what goes in it, for example: add row "+M.H.slice(0,3).map(function(h){var x=M.rows[ld]&&M.rows[ld][h.c];return x?x.text:h.name}).join(", ")+"\nTo leave a gap in the middle instead, say: insert row above row 3.";
    try{A().select(colL(M.H.length?M.H[0].c:0)+res.rows[0])}catch(e){}
    var show=Object.keys(assign).sort(function(a,b){return a-b}).map(function(c){var h=cols.filter(function(k){return k.c===+c})[0];return(h?h.name+" ":"")+assign[c]}).join(", ");
    return"Done! Added "+(n>1?pl(n,"blank row")+" (rows "+res.rows[0]+"\u2013"+res.rows[res.rows.length-1]+")":(show?"row "+res.rows[0]+": "+show:"a blank row (row "+res.rows[0]+")"))+(!appendEnd&&at!==null?(tot&&at===ld?", above your Total row":""):"")+"."+(Object.keys(fcols).length&&n===1?" Formulas were copied from the row above.":"")+UNDO};
  function hasVals0(){return Object.keys(assign).length>0}
  return run()}

/* ---------- other row / column edits ---------- */
function duplicateRow(M,t){
  var m=/^(?:row\s+)?(\d+)(?:\s+(?:below|after|under|just below|neeche))?$/i.exec(t.replace(/^row\s+/i,"row ").replace(/^row (\d+)/i,"$1"));var r;
  if(m)r=+m[1];else{var rs=findRows(M,t.replace(/^(?:the\s+)?row\s+(?:of|with|for)\s+/i,"").replace(/\s+row$/i,""));if(rs.length>1)return"\u201c"+t+"\u201d is in "+rs.length+" rows. Say which, for example: duplicate row "+rs[0]+".";if(!rs.length)return null;r=rs[0]}
  if(!M.rows[r])return"Row "+r+" is empty, so there is nothing to copy.";
  if(r===M.hr)return"Row "+r+" holds your headings, so I didn't copy it.";
  if(blocked("ins"))return PROT;
  var res=one(function(){A().structure.insertRow(r);var M2=model(),src=r>=r+1?r:r,list=[];
    Object.keys(M.rows[r]).forEach(function(c){var x=M.rows[r][c],raw=x.raw;if(raw.charAt(0)==="=")raw=raw.replace(/(\$?[A-Z]{1,3})(\$?)(\d+)/g,function(m0,l,d,rr){return+rr===r?l+d+(r+1):m0});list.push([colL(+c)+(r+1),raw])});
    if(!write(list))return LOCK;return 1});
  if(typeof res==="string")return res;
  return"Done! Copied row "+r+" ("+rowName(M,r)+") into the new row "+(r+1)+"."+UNDO}
function renameCol(M,a,b){
  a=unq(a);b=unq(b);if(!a||!b)return null;
  var col=findCol(M,/^[a-z]{1,2}$/i.test(a)||/^\d+$/.test(a)?"column "+a:a);if(!col)return null;
  var nn=norm(b);if(!nn)return null;
  if(M.H.some(function(h){return h.c!==col.c&&h.n===nn}))return"There is already a \u201c"+b+"\u201d column, so I changed nothing.";
  var v=nice(b,M),id=col.L+M.hr;
  if(!write([[id,v]]))return LOCK;try{A().select(id)}catch(e){}
  return"Done! Renamed the heading "+(col.name?"\u201c"+col.name+"\u201d":"of column "+col.L)+" to \u201c"+v+"\u201d ("+id+")."+UNDO}

/* ---------- router ---------- */
function answer(q){
  if(!A()||!q||q.charAt(0)==="/"||q.length>240||/\n/.test(q))return null;
  var c=confirmStep(q.trim());if(c)return c;
  var M=model(),s=prep(q,M),m,low=s.toLowerCase();if(!s)return null;
  var ROWCOL=/\b(?:rows?|columns?)\b/i;
  /* add / insert */
  var m2=new RegExp("^(?:add|insert|append|create|make|put)\\s+(?:(\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\\s+)?(?:(?:new|blank|empty|extra|more|another|additional)\\s+)*(rows?|columns?)\\b[\\s:,\\-]*(.*)$","i").exec(low);
  m=m2?[m2[0],m2[1],m2[2],m2[3]]:null;
  if(m){
    var cnt=m[1]?(WORDN[m[1].toLowerCase()]||+m[1]||1):1,isRow=/^row/i.test(m[2]),rest=m[3]||"";
    /* keep the original case of what follows the keyword */
    var idx=s.toLowerCase().indexOf(m[2].toLowerCase(),0),orig=idx>=0?s.slice(idx+m[2].length).replace(/^[\s:,\-]+/,""):rest;
    if(isRow)return addRowsCmd(M,cnt,orig);
    return addColsCmd(M,cnt,orig)}
  m=/^(?:add|insert|append|create|new)\s+(?:a\s+|an\s+|one\s+)?(?:new\s+)?(student|record|entry|person|employee|customer|product|item|order)\b[\s:,\-]*(.*)$/i.exec(s);
  if(m&&M.H.length&&m[2].trim())return addRowsCmd(M,1,m[2],m[1]);
  /* delete / remove */
  m=/^(?:delete|remove|erase|drop|discard|get rid of)\s+(.+)$/i.exec(s);
  if(m){var t=m[1].trim();
    if(/\bcolumns?\b/i.test(t)&&!/\brows?\b/i.test(t))return deleteColsCmd(M,t.replace(/^(?:the\s+)/i,""));
    if(/^(?:the\s+)?(?:[a-z]+(?:\s+[a-z]+)?)\s+column$/i.test(t)||/^(?:the\s+)?column\b/i.test(t))return deleteColsCmd(M,t.replace(/^(?:the\s+)/i,""));
    if(/\brows?\b|\bduplicates?\b|^(?:all\s+)?(?:the\s+)?(?:students?|records?|entries|people|persons?|everyone|anyone|those|items?|products?|customers?|employees?|orders?)\b/i.test(t)){var r=deleteRowsCmd(M,t.replace(/^(?:the\s+)/i,""));if(r)return r}
    if(M.H.length&&/^(?:all\s+)?(?:empty|blank)$/i.test(t))return deleteRowsCmd(M,"empty rows");
    return null}
  /* clear */
  m=/^(?:clear|empty|wipe|blank out)\s+(.+)$/i.exec(s);
  if(m&&ROWCOL.test(m[1])){var ct=m[1].trim().replace(/^(?:the\s+)/i,"");
    if(/\bcolumns?\b/i.test(ct)&&!/\brows?\b/i.test(ct)){var x=colTargets(M,ct.replace(/\s+(?:contents?|data|values?)$/i,""));if(x.bad.length)return"I couldn't find a column called \u201c"+x.bad[0]+"\u201d, so I changed nothing.\nHeadings: "+heads(M)+".";if(x.cols.length)return delCols(M,x.cols,true)}
    var mr=/^rows?\s+(\d[\d\s,&to\-]*)$/i.exec(ct);
    if(mr){var L=numList(mr[1]);if(L.indexOf(M.hr)>=0)return"Row "+M.hr+" holds your headings, so I didn't clear it.";var ids=[];L.forEach(function(rw){if(M.rows[rw])Object.keys(M.rows[rw]).forEach(function(cc){ids.push([M.rows[rw][cc].id,""])})});
      if(!ids.length)return"That row is already empty.";if(ids.length>30){pending={run:function(){return write(ids)?"Done! Cleared "+pl(ids.length,"cell")+"."+UNDO:LOCK},rows:[],at:Date.now()};return"That clears "+pl(ids.length,"cell")+". Clear them? Reply yes or no."}
      return write(ids)?"Done! Cleared "+pl(ids.length,"cell")+" in row"+(L.length>1?"s ":" ")+L.join(", ")+"."+UNDO:LOCK}}
  /* duplicate */
  m=/^(?:duplicate|copy|clone|repeat)\s+(?:the\s+)?(row\b.*|.+\brow)$/i.exec(s);
  if(m){var dr=duplicateRow(M,m[1]);if(dr)return dr}
  /* rename */
  m=/^(?:rename|call|change|edit|update)\s+(?:the\s+)?(.+?)\s+(?:to|as|into|->|\u2192)\s+(.+)$/i.exec(s);
  if(m&&(/\b(?:columns?|headings?|headers?)\b/i.test(m[1])||findCol(M,m[1]))&&!/\b(?:upper|lower|title|proper)\s?case\b/i.test(m[2])){var rn=renameCol(M,m[1],m[2]);if(rn)return rn}
  return null}

function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosEdit",e);return false}
  if(!r)return false;
  if(window.CosmosCond&&window.CosmosCond.reset)window.CosmosCond.reset();window.amiyoPendingIdClarification=window.amiyoPendingValueClarification=null;
  S.bubble("You",q);i.value="";S.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosEdit={answer:answer,prep:prep,version:6};
})();

/* script[011] #cosmos-follow (orig L1436) */
/* COSMOS step 5: follow-ups. "and the average?", "what about marks?", "by gender instead", "only girls", "and bottom 3?", "and Sita?".
   It remembers the last question that was answered, changes the part you mention (calculation, column, group, condition, number, name)
   and asks again as one full question. If it cannot tell what you want to change, it leaves the message to the other layers. */
(function(){
"use strict";
if(window.CosmosFollow||!window.CosmosSheet)return;
var last=null;
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
var LEAD=/^\s*(?:(?:ok(?:ay)?|so|now|well|acha|accha)[, ]+)?(?:and|aur|ar|also|then|what about|how about|what if|same for|same but|same with|now for|now do|ebar|ebong)\b[\s,]*/i;
var AGG=/(?<=\s)(?:how many|number of|count|total|sum|average|mean|avg|median|highest|lowest|maximum|minimum|max|min)(?=\s)/g;
var DIR=[["top","bottom"],["highest","lowest"],["most","least"],["best","worst"],["maximum","minimum"],["max","min"]];
var RANKB=/(?<=\s)(?:top|bottom|rank|ranking|best|worst)(?=\s)/;
function canon(w){w=w.replace(/\s+/g," ");return /^(?:total|sum)$/.test(w)?"total":/^(?:average|mean|avg)$/.test(w)?"average":/^(?:count|how many|number of)$/.test(w)?"count":w}
function remember(q){if(q&&!/^\s*(?:and|aur|ar)\b/i.test(q)||q)last={q:String(q),t:Date.now()}}
function ask(nq){
  var G=window.CosmosGroup,fns=[window.CosmosLookup&&window.CosmosLookup.answer,G&&G.answer,window.CosmosCond&&window.CosmosCond.answer];
  for(var i=0;i<fns.length;i++){if(!fns[i])continue;var r;try{r=fns[i](nq)}catch(e){r=null}
    if(typeof r==="string"&&r&&!/^(?:I understood|Tell me|Which column|I couldn.t find|Nothing in this sheet|I'm not sure)/.test(r)){try{window.CosmosCond&&window.CosmosCond.reset()}catch(e){}return r}}
  try{window.CosmosCond&&window.CosmosCond.reset()}catch(e){}return null}
function compose(raw){
  var G=window.CosmosGroup;if(!G||!last||Date.now()-last.t>20*60*1000)return null;
  var lead=LEAD.test(raw),rawF=raw.replace(LEAD,"").replace(/\s+(?:instead|only|too|as well|also)\s*[?.!]*$/i,function(m){return" "+m.trim().replace(/[?.!]/g,"")}).trim();
  var M=window.CosmosSheet.model();if(!M.data.length)return null;
  var C=G.analyse(M),known={};
  C.forEach(function(c){c.n.split(" ").forEach(function(w){known[w]=1});Object.keys(c.vals).forEach(function(k){k.split(" ").forEach(function(w){if(w)known[w]=1})})});
  var f=G.prep(rawF,known),base=G.prep(last.q,known);
  var marker=/(?<=\s)(?:instead|only|just|too|also|same)(?=\s)/.test(f)||/^\s*(?:in|for|by|per|only|just|ke liye|er)\b/.test(f);
  var aggOnly=/^\s*(?:the\s+)?(?:total|sum|average|mean|avg|median|count|highest|lowest|max|min|maximum|minimum|top|bottom|least|most|how many)\s*$/.test(f);
  var topN=/^\s*(?:(?:show|give|make it|make)\s+)?(?:(?:top|bottom)\s+\d+|\d+\s+(?:top|bottom|instead)|(?:make it|just|only)\s+\d+)\s*(?:instead|only)?\s*$/.test(f);
  if(!(lead||marker||aggOnly||topN))return null;
  if(/(?<=\s)(?:formula|chart|graph|sort|filter|highlight|delete|remove|add|insert)(?=\s)/.test(f))return null;
  var cur=base,changed=false,fcols=G.findCols(f,C,known).filter(function(x){return !x.part||true});
  var restF=f;
  function cut(a,b){restF=restF.slice(0,a)+new Array(b-a+1).join(" ")+restF.slice(b)}
  function rebuild(str,edits){edits.sort(function(a,b){return b.at-a.at});edits.forEach(function(e){str=str.slice(0,e.at)+e.txt+str.slice(e.end)});return str}
  /* 1. group: "by gender", "per class", "gender wise" */
  var gm=/(?<=\s)(?:by|per|each|every|across)\s+(?:the\s+)?([a-z0-9 ]+?)(?=\s(?:instead|only|too|also)\s|\s*$)/.exec(f.replace(/\s+$/," ")+" ");
  var gcol=null;
  if(gm){var gc=G.findCols(" "+gm[1]+" ",C,known)[0];if(gc){gcol=gc;var gs=f.indexOf(gm[0]);if(gs>=0)cut(gs,gs+gm[0].length)}}
  if(gcol){
    var bm=G.findCols(cur,C,known),cm=/(?<=\s)(?:by|per|each|every|across)\s+(?:the\s+)?/g,m,done=false;
    while((m=cm.exec(cur))){var after=m.index+m[0].length,h=bm.filter(function(x){return x.at===after&&x.c.type!=="num"})[0];
      if(h){cur=cur.slice(0,m.index)+" by "+gcol.c.n+" "+cur.slice(h.end);done=true;break}}
    if(!done)cur=cur.replace(/\s+$/,"")+" by "+gcol.c.n+" ";
    changed=true}
  /* 2. numbers: "top 5", "bottom 3", "make it 10" */
  var nm=/(?<=\s)(top|bottom)\s+(\d+)(?=\s)/.exec(restF)||/(?<=\s)(?:make it|show|give|just|only)\s+(\d+)(?=\s)/.exec(restF)||/(?<=\s)(\d+)\s+(?:instead|only)(?=\s)/.exec(restF);
  if(nm){var nn=nm[2]||nm[1],dd=nm[2]?nm[1]:null;
    if(/(?<=\s)(?:top|bottom|best|worst|highest|lowest)\s+\d+(?=\s)/.test(cur)){cur=cur.replace(/(?<=\s)(top|bottom|best|worst|highest|lowest)\s+\d+(?=\s)/,function(x,w){return(dd||w)+" "+nn});changed=true}
    else if(dd&&!/(?<=\s)(?:total|average|count|how many)(?=\s)/.test(cur)){cur=" "+dd+" "+nn+cur;changed=true}
    if(changed)cut(nm.index,nm.index+nm[0].length)}
  /* 3. top <-> bottom, most <-> least ... (also "and the least?") */
  if(!nm){DIR.forEach(function(p){[[0,1],[1,0]].forEach(function(ix){var nw=p[ix[1]],ow=p[ix[0]];
    if(new RegExp("(?<=\\s)"+nw+"(?=\\s)").test(restF)&&new RegExp("(?<=\\s)"+ow+"(?=\\s)").test(cur)&&!new RegExp("(?<=\\s)"+nw+"(?=\\s)").test(cur)){
      cur=cur.replace(new RegExp("(?<=\\s)"+ow+"(?=\\s)","g"),nw);restF=restF.replace(new RegExp("(?<=\\s)"+nw+"(?=\\s)"),"  ");changed=true}})})}
  /* 3b. "and the lowest?" after a top question */
  if(!nm&&!changed){var HIGH="top|highest|most|best|maximum|max|largest|biggest",LOW="bottom|lowest|least|worst|minimum|min|smallest",fl=new RegExp("(?<=\\s)("+LOW+")(?=\\s)").exec(restF),fh=new RegExp("(?<=\\s)("+HIGH+")(?=\\s)").exec(restF);
    if(fl&&new RegExp("(?<=\\s)(?:"+HIGH+")(?=\\s)").test(cur)&&!new RegExp("(?<=\\s)(?:"+LOW+")(?=\\s)").test(cur)){cur=cur.replace(new RegExp("(?<=\\s)(?:"+HIGH+")(?=\\s)"),fl[1]);cut(fl.index,fl.index+fl[0].length);changed=true}
    else if(fh&&new RegExp("(?<=\\s)(?:"+LOW+")(?=\\s)").test(cur)&&!new RegExp("(?<=\\s)(?:"+HIGH+")(?=\\s)").test(cur)){cur=cur.replace(new RegExp("(?<=\\s)(?:"+LOW+")(?=\\s)"),fh[1]);cut(fh.index,fh.index+fh[0].length);changed=true}}
  /* 4. calculation: total / average / count ... */
  var am=null,ar=new RegExp(AGG.source,"g"),mm;while((mm=ar.exec(restF)))am=am||mm;
  if(am&&!changed||am&&!nm&&!/(?<=\s)(?:top|bottom)\s/.test(f)){
    var w=canon(am[0]),curAgg=null,cr=new RegExp(AGG.source,"g");
    while((mm=cr.exec(cur)))curAgg=curAgg||mm;
    if(RANKB.test(cur)&&!curAgg)return null;
    if(curAgg){cur=cur.slice(0,curAgg.index)+" "+(w==="count"&&/(?<=\s)(?:scored|above|below|where|in)(?=\s)/.test(cur)?"how many":w)+" "+cur.slice(curAgg.index+curAgg[0].length);changed=true}
    else if(!/(?<=\s)(?:what is|who|which|where)(?=\s)/.test(cur)){cur=" "+w+cur;changed=true}
    if(changed)cut(am.index,am.index+am[0].length);
    if(w==="count"&&changed){/* a count has no column to add up */cur=cur.replace(/(?<=\s)(?:marks?|fees?|sales?|amount|qty|salary|price)(?=\s)/g," ")}}
  /* 5. a column to look at: "what about marks?", "and fees?" */
  var named=G.findCols(restF,C,known).filter(function(x){return x.at<restF.length}),stillCols=named.filter(function(x){return restF.slice(x.at,x.end).trim()!==""&&!(gcol&&x.c===gcol.c)});
  var lookupish=!/(?<=\s)(?:by|per|each|every|total|average|count|how many|top|bottom|rank)(?=\s)/.test(cur);
  var condCol=stillCols.filter(function(x){return /^\s*(?:is\s+|=\s*)?\d/.test(restF.slice(x.end))})[0];
  if(condCol){var cm2=/^\s*(?:is\s+|=\s*)?(\d+(?:\.\d+)?)/.exec(restF.slice(condCol.end));cur=cur.replace(/\s+$/," ")+condCol.c.n+" equal to "+cm2[1]+" ";cut(condCol.at,condCol.end+cm2[0].length);changed=true;stillCols=[]}
  if(stillCols.length&&!(am&&changed)){
    var nc=stillCols[0].c,bc=G.findCols(cur,C,known).filter(function(x){return !x.part&&(lookupish?true:x.c.type==="num")});
    var tgt=bc.filter(function(x){return lookupish?x.c!==nc&&x.c.type!=="text"||x.c.type!==nc.type:true})[0]||bc[0];
    if(tgt&&tgt.c!==nc){cur=cur.slice(0,tgt.at)+nc.n+cur.slice(tgt.end);changed=true;cut(stillCols[0].at,stillCols[0].end)}
    else if(!tgt&&!lookupish){cur=cur.replace(/(?<=\s)(?:count|how many)(?=\s)/," total ").replace(/\s+$/," "+nc.n+" ");changed=true;cut(stillCols[0].at,stillCols[0].end)}
    else if(tgt&&tgt.c===nc){cut(stillCols[0].at,stillCols[0].end);changed=changed||false}}
  /* 6. a name in a lookup: "and Sita?" */
  var ents=[];C.forEach(function(c){if((c.type==="text"||c.isId)&&c.filled>=2&&c.distinct>=c.filled*.7)Object.keys(c.vals).forEach(function(k){if(k.length>=2)ents.push(k)})});
  ents.sort(function(a,b){return b.length-a.length});
  var fe=null,be=null;
  ents.forEach(function(k){var re=new RegExp("(?<=\\s)"+esc(k)+"(?=\\s)");if(!fe&&re.test(restF))fe=k;if(!be&&re.test(cur))be=k});
  if(fe&&be&&fe!==be){cur=cur.replace(new RegExp("(?<=\\s)"+esc(be)+"(?=\\s)"),fe);restF=restF.replace(new RegExp("(?<=\\s)"+esc(fe)+"(?=\\s)")," ");changed=true}
  else if(fe&&!be&&lookupish&&!am){cur=cur.replace(/(?<=\s)(?:what is|whats)(?=\s)/," ")+" "+fe+" ";restF=restF.replace(new RegExp("(?<=\\s)"+esc(fe)+"(?=\\s)")," ");changed=true}
  /* 7. a value or a number condition: "only girls", "in Delhi", "above 50" */
  var nc2=/(?<=\s)(?:not\s+)?(?:above|below|over|under|more than|less than|at least|at most|between|exactly)\s+\d+(?:\s+and\s+\d+)?(?=\s)/.exec(restF);
  if(nc2){cur=cur.replace(/(?<=\s)(?:not\s+)?(?:above|below|over|under|more than|less than|at least|at most|between|exactly)\s+\d+(?:\s+and\s+\d+)?(?=\s)/," ");cur=cur.replace(/\s+$/," ")+nc2[0]+" ";restF=restF.slice(0,nc2.index)+new Array(nc2[0].length+1).join(" ")+restF.slice(nc2.index+nc2[0].length);changed=true}
  var left=restF.replace(/(?<=\s)(?:the|a|an|of|for|in|on|at|from|to|is|are|me|my|show|give|tell|only|just|too|also|same|instead|what|which|who|how|about|do|does|and|or|please|ke|ka|ki|liye|er|ta|hai|kya)(?=\s)/g," ").replace(/[?.!]/g," ").replace(/\s+/g," ").trim();
  if(left&&!fe&&!(gcol&&!left)){
    var valCols=C.filter(function(c){return c.type==="text"&&c.distinct<=60&&Object.keys(c.vals).some(function(k){return(" "+left+" ").indexOf(" "+k+" ")>=0})})[0];
    if(valCols){var vk=Object.keys(valCols.vals).filter(function(k){return(" "+left+" ").indexOf(" "+k+" ")>=0}).sort(function(a,b){return b.length-a.length})[0],old=Object.keys(valCols.vals).filter(function(k){return k!==vk&&new RegExp("(?<=\\s)"+esc(k)+"(?=\\s)").test(cur)})[0];
      if(old)cur=cur.replace(new RegExp("(?<=\\s)"+esc(old)+"(?=\\s)"),vk);else cur=cur.replace(/\s+$/," ")+" for "+vk+" ";changed=true}
    else if(/^(?:girls?|boys?|males?|females?|men|women|ladkiyan|ladke)$/.test(left)){cur=cur.replace(/\s+$/," ")+" for "+left+" ";changed=true}
    else if(!changed)return null}
  if(!changed||cur.replace(/\s+/g," ").trim()===base.replace(/\s+/g," ").trim())return null;
  return cur.replace(/\s+/g," ").trim()}
function answer(raw){
  raw=String(raw||"").trim();if(!raw||raw.length>120||/\n/.test(raw)||/^[\/=]/.test(raw))return null;
  var nq=compose(raw);if(!nq)return null;
  var r=ask(nq);if(!r)return null;
  var prev=last.q;remember(nq);
  return"Following up on \u201c"+prev.replace(/\s+/g," ").trim()+"\u201d:\n"+r}
function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification)return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosFollow",e);return false}
  if(!r)return false;
  window.amiyoPendingIdClarification=null;
  window.CosmosSheet.bubble("You",q);i.value="";window.CosmosSheet.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosFollow={answer:answer,compose:compose,remember:remember,reset:function(){last=null},version:5};
})();

/* script[012] #cosmos-group-rank (orig L1554) */
/* COSMOS step 3: grouping and ranking in plain words.
   "total by city", "average marks per gender", "top 5", "top 3 cities by sales", "which city has the most students",
   "rank students by marks", "share of sales by city", "how many different cities", "sales by month", "city wise summary".
   It reads the real headings and rows, builds the groups itself and answers. Anything it is not sure about is left to the other layers. */
(function(){
"use strict";
if(window.CosmosGroup||!window.CosmosSheet)return;
function COND(){return window.CosmosCond||{answer:function(){return null},reset:function(){}}}
function A(){return window.AmiyoApp}
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function R(x){return +x.toPrecision(12)}
var _nfCG=typeof Intl!=="undefined"?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}):null;function fmt(x){if(x===null||x===undefined||!isFinite(x))return "\u2013";var y=Math.round(x*100)/100;return _nfCG?_nfCG.format(y):y.toLocaleString("en-US",{maximumFractionDigits:2})}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function key(s){return String(s).toLowerCase().replace(/\s+/g," ").trim()}

/* ---------- dates ---------- */
var MON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"],MONFULL=["January","February","March","April","May","June","July","August","September","October","November","December"],DOW=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
var MONTH="(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
function day(y,m,d){return Date.UTC(y,m,d)/864e5}
function cellDate(s){var m;s=String(s).trim();
  if((m=/^(\d{4})-(\d\d?)-(\d\d?)/.exec(s)))return day(+m[1],m[2]-1,+m[3]);
  if((m=/^(\d\d?)[\/.-](\d\d?)[\/.-](\d{4})$/.exec(s)))return day(+m[3],m[2]-1,+m[1]);
  if((m=new RegExp("^(\\d\\d?)[ -](" +MONTH+ ")[ ,-]+(\\d{4})$","i").exec(s)))return day(+m[3],MON.indexOf(m[2].slice(0,3).toLowerCase()),+m[1]);
  if((m=new RegExp("^(" +MONTH+ ") (\\d\\d?),? (\\d{4})$","i").exec(s)))return day(+m[3],MON.indexOf(m[1].slice(0,3).toLowerCase()),+m[2]);
  return null}
function cellNum(x){var v=A().value(x.id);if(typeof v==="number")return isFinite(v)?v:null;var s=String(x.raw).replace(/[,$\u20b9\u20ac\u00a3\s%]/g,"");return s!==""&&isFinite(Number(s))?Number(s):null}

/* ---------- the columns, as they really are ---------- */
var ID=/\bid\b|code|phone|mobile|\bpin\b|zip|roll|^s ?i? ?no$|^sr ?no$|^sl ?no$|^s ?no$|serial|account|^no$/;
var AVGCOL=/mark|score|percent|grade|\bage\b|rating|price|rate|mrp|salary|height|weight|cgpa|gpa|temp|discount|attendance/;
function analyse(M){
  if(M._cga)return M._cga;
  var C=M.H.map(function(h){
    var c={c:h.c,L:h.L,name:h.name||("Column "+h.L),n:h.n||("column "+h.L.toLowerCase()),filled:0,nums:0,dates:0,vals:{},distinct:0};
    M.data.forEach(function(r){var x=M.rows[r][h.c];if(!x||String(x.text).trim()==="")return;c.filled++;
      if(cellDate(x.raw)!==null||cellDate(x.text)!==null)c.dates++;else if(cellNum(x)!==null)c.nums++;
      var k=key(x.text);if(!c.vals.hasOwnProperty(k)){c.vals[k]=String(x.text).trim();c.distinct++}});
    var f=c.filled||1;c.isId=ID.test(c.n);
    c.type=c.dates&&c.dates>=f*.7?"date":(c.nums&&c.nums>=f*.7&&!c.isId)?"num":"text";
    c.unique=c.filled>=2&&c.distinct===c.filled;c.low=c.distinct>=1&&c.distinct<=12&&c.distinct<c.filled;
    return c});
  return(M._cga=C)}
function pick(list,re){var a=list.filter(function(c){return re.test(c.n)});return a.length===1?a[0]:(a[0]||null)}
function mainMeasure(C){var nc=C.filter(function(c){return c.type==="num"});
  return pick(nc,/mark|score|percent|result|grade/)||pick(nc,/sale|revenue|salary|income|amount|total|profit/)||(nc.length===1?nc[0]:null)}
var PERSON=/name|student|employee|customer|person|salesperson|sales ?rep|\brep\b|agent|owner|teacher|staff|player|member|seller|client|worker|candidate/;
function labelCol(C,who){var tx=C.filter(function(c){return c.type==="text"&&!c.isId});
  if(who){var pp=tx.filter(function(c){return PERSON.test(c.n)})[0];if(pp)return pp}
  return pick(tx.filter(function(c){return c.unique}),/name|student|employee|customer|person|product|item/)||tx.filter(function(c){return c.unique})[0]||C.filter(function(c){return c.isId&&c.unique})[0]||tx[0]||C[0]}

/* ---------- words ---------- */
var AGGW={total:1,sum:1,average:1,mean:1,avg:1,count:1,number:1,max:1,min:1,median:1,highest:1,lowest:1,top:1,bottom:1,rank:1,most:1,least:1,best:1,worst:1};
var GENERIC=/^(?:students?|people|persons?|employees?|customers?|orders?|rows?|records?|entries|entry|items?|products?|transactions?|members?|candidates?|players?|staff|workers?|names?|ones?|boys?|girls?|males?|females?|men|women|scorers?|sellers?|salespeople|salesmen|clients?|users?|teachers?|kids|children)$/;
var SH={pr:"per",pre:"per",bi:"by",wize:"wise",wis:"wise",wse:"wise",wsie:"wise",tpo:"top",tp:"top",bottm:"bottom",botom:"bottom",bttom:"bottom",botttom:"bottom",rnak:"rank",rnk:"rank",rannk:"rank",ranc:"rank",rankin:"ranking",hghest:"highest",higest:"highest",highes:"highest",hiest:"highest",highst:"highest",lowes:"lowest",lowst:"lowest",loest:"lowest",mny:"many",mnay:"many",manny:"many",totl:"total",tota:"total",totel:"total",tottal:"total",toatl:"total",summ:"sum",avrg:"average",avg:"average",avrge:"average",averge:"average",avrage:"average",averag:"average",avaerage:"average",cnt:"count",grp:"group",gruop:"group",grup:"group",eash:"each",evry:"every",evrey:"every",evey:"every",wich:"which",whch:"which",whihc:"which",wat:"what",wht:"what",mst:"most",leat:"least",shw:"show",bst:"best",wrst:"worst",perc:"percent",percnt:"percent",pct:"percent",stdnts:"students",studnts:"students",stuents:"students",stdents:"students",lst:"list"};
var KW="average highest lowest bottom ranking minimum maximum students number unique different distinct percent percentage summary median leaderboard across together overall".split(" ");
function prep(q,known){
  var s=" "+String(q).toLowerCase().replace(/[\u2019\u2018`]/g,"'").replace(/\bwhat's\b/g,"what is").replace(/'s\b/g,"").replace(/&/g," and ").replace(/(\w)-wise\b/g,"$1 wise").replace(/[?!\u0964,;:()"\u201c\u201d]/g," ").replace(/(\d),(\d{3})\b/g,"$1$2").replace(/\s+/g," ")+" ";
  for(var g=0;g<4;g++){var t=s.replace(/^ (?:(?:hey|hi|hello|ok|okay|so|um+|hmm+|well|cosmos|amiyo|bro|buddy|dude|sir|please|pls|plz|kindly|can you|could you|would you|will you|can u|tell me|show me|give me|let me know|i want to know|i want to see|i want|i need)\b\s*)/,"  ");if(t===s)break;s=t}
  s=s.replace(/ (?:please|pls|plz|for me|yaar|bhai|da|re|na)(?= )/g," ");
  s=s.replace(/(?<=\s)(top|bottom|best|worst|highest|lowest)\s+(one|two|three|four|five|six|seven|eight|nine|ten)(?=\s)/g,function(m,a,n){return a+" "+({one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10})[n]});
  s=s.replace(/\b[a-z]{2,}\b/g,function(w){if(known[w])return w;if(SH.hasOwnProperty(w))return SH[w];if(w.length>=6){for(var i=0;i<KW.length;i++)if(KW[i][0]===w[0]&&Math.abs(KW[i].length-w.length)<=1&&lev(w,KW[i])<=1)return KW[i]}return w});
  /* Hinglish / Banglish */
  s=s.replace(/\b(?:sabse|sab se|sobcheye|sobche|sob theke)\s+(?:zyada|jyada|jada|zyaada|bada|badi|beshi|besi|boro|upar|ooper|accha|achha|acha|acche|achhe)\b/g," highest ")
     .replace(/\b(?:sabse|sab se|sobcheye|sobche|sob theke)\s+(?:kam|kom|chhota|chota|choto|neeche|niche|kharab|kharap)\b/g," lowest ")
     .replace(/\b(?:kitne|kitni|kitna|koto ?jon|kotojon|koto ?gulo|koto|koyta|kyta)\b/g," how many ")
     .replace(/\b(?:kul|mot)\b/g," total ").replace(/\b(?:ausat|aushat|ausath|gor|gado)\b/g," average ")
     .replace(/\b(?:har ek|har|prati|pratyek|prottek|protyek|proti|ek ek)\b/g," each ")
     .replace(/\b([a-z0-9]+) (?:ke hisab se|ke hisaab se|ke hisab|ke anusar|ke anusaar|ke mutabik|ke according|ke basis par|ke base par|onujayi|onujai|anujayi|onushare|bhittik)\b/g," by $1 ")
     .replace(/\b(?:kaun sa|kaun si|kon sa|kon si|konsa|konsi|konta|kon ta|kaun|kon|kis|kara|kon kon)\b/g," which ")
     .replace(/\b(?:toppers?)\b/g,function(w){return w==="toppers"?" top 3 ":" top 1 "})
     .replace(/\b(?:wala|wali|wale|sabka|sabhi|sab)\b/g," ")
     .replace(/\b(?:ka|ki|ke|ko|ne|mein|hai|hain|he|ho|batao|bolo|dikhao|dekhao|bataiye|dekhaye|dao|den|do|koro|korun|hobe|holo|ache|achhe|aache|kya|er|ta|ti|gulo)\b/g," ");
  return s.replace(/\s+/g," ")}

/* ---------- a column named in the text ---------- */
var SYN=[[/\b(?:marks?|scores?|points?|grades?|percent(?:age)?|results?|cgpa|gpa|scored|scoring)\b/g,/mark|score|point|grade|percent|result|cgpa|gpa/],
  [/\b(?:sales?|revenue|turnover|sold|selling|sell|sells)\b/g,/sale|revenue|turnover|sold|amount|total/],
  [/\b(?:qty|quantity|quantities|units?|pieces|pcs|stock|volume)\b/g,/qty|quantit|unit|piece|pcs|stock|volume/],
  [/\b(?:salary|salaries|income|pay|wages?|earnings?|ctc|earn|earns|earned|earning)\b/g,/salary|income|pay|wage|earn|ctc/],
  [/\b(?:price|prices|cost|costs|rate|rates|mrp|priced)\b/g,/price|cost|rate|mrp/],
  [/\b(?:spent|spend|spending|expenses?)\b/g,/spent|spend|expense|cost|amount/],
  [/\b(?:profit|profits|margin)\b/g,/profit|margin/],[/\b(?:age|ages|aged)\b/g,/\bage\b/],[/\b(?:amount|amounts)\b/g,/amount|total|value/]];
var DATEPART={month:"month",months:"month",monthly:"month",year:"year",years:"year",yearly:"year",annual:"year",annually:"year",quarter:"quarter",quarters:"quarter",quarterly:"quarter",weekday:"weekday",weekdays:"weekday",dow:"weekday"};
function findCols(s,C,known){
  var cand=[],owner={},prevTok=function(at){return s.slice(0,at).trim().split(" ").pop()};
  C.forEach(function(c){c.n.split(" ").forEach(function(w){if(w.length>=3)(owner[w]=owner[w]||[]).push(c)})});
  function forms(w){return uniq([w,w+"s",w.replace(/s$/,""),w.replace(/y$/,"ies"),w+"es"])}
  C.forEach(function(c){
    forms(c.n).forEach(function(f){var re=new RegExp("(?<=\\s)("+esc(f)+")(?=\\s)","g"),m;while((m=re.exec(s))){
      if(AGGW[c.n]&&!/^(?:by|on|per|using|of|in|with|against)$/.test(prevTok(m.index)))continue;
      cand.push({c:c,at:m.index,end:m.index+f.length,sc:100+f.length})}});
    if(c.n.indexOf(" ")>=0)c.n.split(" ").forEach(function(w){if(w.length<3||AGGW[w]||owner[w].length>1)return;
      forms(w).forEach(function(f){var re=new RegExp("(?<=\\s)("+esc(f)+")(?=\\s)","g"),m;while((m=re.exec(s)))cand.push({c:c,at:m.index,end:m.index+f.length,sc:10+f.length})})})});
  /* a mistyped heading word (Sals -> Sales) */
  var re2=/(?<=\s)[a-z]{5,}(?=\s)/g,m2;
  while((m2=re2.exec(s))){var t=m2[0];if(known[t]||AGGW[t]||KW.indexOf(t)>=0)continue;var best=null;
    C.forEach(function(c){c.n.split(" ").forEach(function(w){if(w.length>=5&&w[0]===t[0]&&lev(w,t)<=(w.length>=8?2:1)&&!best)best=c})});
    if(best)cand.push({c:best,at:m2.index,end:m2.index+t.length,sc:8})}
  /* words that mean a numeric column (marks, sold, earns ...) */
  var nums=C.filter(function(c){return c.type==="num"});
  SYN.forEach(function(sy){var re=new RegExp(sy[0].source,"g"),m;while((m=re.exec(s))){var c=nums.filter(function(x){return sy[1].test(x.n)})[0];if(c)cand.push({c:c,at:m.index,end:m.index+m[0].length,sc:5,syn:1})}});
  /* month / year / quarter / weekday from a date column */
  var dc=C.filter(function(c){return c.type==="date"})[0];
  if(dc){var re3=/(?<=\s)(month|months|monthly|year|years|yearly|annual|annually|quarter|quarters|quarterly|weekday|weekdays|dow)(?=\s)/g,m3;while((m3=re3.exec(s))){
    if(C.some(function(c){return c.n===m3[1]||c.n+"s"===m3[1]}))continue;cand.push({c:dc,part:DATEPART[m3[1]],at:m3.index,end:m3.index+m3[1].length,sc:50})}}
  var realNum=cand.some(function(x){return !x.syn&&x.c.type==="num"&&!x.part});
  if(realNum)cand=cand.filter(function(x){return !x.syn});
  cand.sort(function(a,b){return b.sc-a.sc||a.at-b.at});
  var out=[];cand.forEach(function(x){if(!out.some(function(o){return x.at<o.end&&x.end>o.at}))out.push(x)});
  return out.sort(function(a,b){return a.at-b.at})}

/* ---------- parsing ---------- */
var GUARD=/\b(?:formulas?|functions?|excel|vlookup|xlookup|pivot|charts?|graphs?|dashboards?|plot|macros?|kaise|kese|kemon|how (?:do|to|can|should) (?:i|we|you))\b/i;
var EDIT=/^\s*(?:(?:please|pls|plz|can you|could you)\s+)*(?:sort|highlight|hilight|delete|remove|filter|hide|colou?r|add|insert|rename|change|set|fill|clear|bold|format|copy|move|merge|freeze|replace|update|create|make|generate|draw|write|apply|put|select|paste|cut|keep|group these|ungroup)\b/i;
var FOLLOW=/^\s*(?:and|aur|ar|then|what about|how about|also)\b/i;
var FILL=/\b(?:the|a|an|of|in|on|at|for|from|is|are|was|were|be|do|does|did|has|have|had|having|me|my|us|i|you|we|tell|show|give|list|display|find|get|what|which|who|whom|whose|how|all|overall|together|combined|only|just|also|then|and|or|with|there|here|that|this|these|those|it|its|performing|performed|performs|perform|doing|done|selling|sold|sells|earning|earned|earns|brings|brought|bring|contributed|contributes|contributing|generated|generates|made|makes|making|achieved|achieves|got|gets|getting|obtained|recorded|registered|came|come|comes|data|sheet|table|value|values|result|results|wise|by|per|each|every|across|against|group|grouped|summary|summarise|summarize|breakdown|split|name|names)\b/g;
var CMPAFTER=/^\s*(?:is\s+|are\s+)?(?:not\s+)?(?:above|over|below|under|more|less|greater|higher|lower|fewer|at least|at most|between|exactly|equal|>|<|=|\d)/;

function parse(q){
  var M=window.CosmosSheet.model();if(!M.data.length||M.H.length<2)return null;
  var C=analyse(M),known={};
  C.forEach(function(c){c.n.split(" ").forEach(function(w){known[w]=1});Object.keys(c.vals).forEach(function(k){k.split(" ").forEach(function(w){if(w)known[w]=1})})});
  var s=prep(q,known);
  /* "city wise" -> "by city" when it names a column */
  s=s.replace(/ ([a-z0-9]+) wise /g,function(m,w){return findCols(" "+w+" ",C,known).length||DATEPART[w]?" by "+w+" ":m});
  if(/\b(?:ke|se)\s+(?:zyada|upar|niche)\b/.test(s))return null;
  var mentions=findCols(s,C,known),rest=s;
  function mask(a,b){rest=rest.slice(0,a)+new Array(b-a+1).join(" ")+rest.slice(b)}
  var sp={n:null,pct:null,dir:null,rank:false,agg:null,wh:false,distinct:false,share:false,summary:false,count:false,groups:[],measures:[],nouns:[],cond:[]};
  var m;
  /* what is a condition rather than a column to use */
  var valRe=[];C.forEach(function(c){if(c.type==="text"&&c.distinct<c.filled)Object.keys(c.vals).forEach(function(k){if(k.length>=2)valRe.push({c:c,k:k})})});
  /* "admission month", "month of admission": one date grouping */
  mentions.forEach(function(x){if(x.part||x.c.type!=="date"||x.dead)return;mentions.forEach(function(y){if(!y.part||y.dead||y===x)return;
    if(y.at>=x.end&&y.at-x.end<=1){x.part=y.part;x.end=y.end;y.dead=1}
    else if(x.at>=y.end&&/^\s*(?:of|in|from|for|on)?\s*$/.test(s.slice(y.end,x.at))){x.part=y.part;x.at=y.at;y.dead=1}})});
  mentions=mentions.filter(function(x){return !x.dead});
  mentions=mentions.filter(function(x){
    var after=s.slice(x.end);
    if(x.c.type==="num"&&!x.part&&CMPAFTER.test(after)){sp.cond.push(x);return false}
    if(!x.part&&x.c.type==="text"&&valRe.some(function(v){return v.c===x.c&&new RegExp("^\\s*(?:is\\s+|=\\s*)?"+esc(v.k)+"(?=\\s)").test(after)})){sp.cond.push(x);return false}
    return true});
  if((m=/(?<=\s)(ascending|asc|lowest first|smallest first|low to high|least first|a to z|alphabetical(?:ly)?|descending|desc|highest first|biggest first|high to low|z to a)(?=\s)/.exec(rest))){sp.order=/^(?:a to z|alphabetical)/.test(m[1])?"az":m[1]==="z to a"?"za":/^(?:asc|lowest|smallest|low|least)/.test(m[1])?"asc":"desc";mask(m.index,m.index+m[0].length)}
  /* top / bottom N, percent */
  var TOPW="top|bottom|best|worst|highest|lowest|largest|smallest|biggest|cheapest|costliest|poorest|greatest";
  if((m=new RegExp("(?<=\\s)(" +TOPW+ ")\\s+(\\d{1,4})\\s*(%|percent|pc)?(?=\\s)").exec(rest))||(m=new RegExp("(?<=\\s)(\\d{1,4})\\s*(%|percent|pc)?\\s+(" +TOPW+ ")(?=\\s)").exec(rest))){
    var isFirst=/^\d/.test(m[1]);sp.dir=/top|best|highest|largest|biggest|costliest|greatest/.test(isFirst?m[3]:m[1])?"top":"bottom";
    sp.n=+(isFirst?m[1]:m[2]);if(isFirst?m[2]:m[3])sp.pct=sp.n;mask(m.index,m.index+m[0].length)}
  if((m=/(?<=\s)(?:rank|number|no)\s*(?:1|one)(?=\s)|(?<=\s)(?:first|1st)\s+rank(?=\s)/.exec(rest))){sp.dir="top";sp.n=1;mask(m.index,m.index+m[0].length)}
  if((m=/(?<=\s)(?:rank|ranking|rankings|ranks|ranked|leaderboard|merit list|merit|position list|standings?)(?=\s)/.exec(rest))){sp.rank=true;mask(m.index,m.index+m[0].length)}
  if(!sp.dir&&(m=/(?<=\s)(top|bottom|best|worst|highest|lowest|largest|smallest|biggest|cheapest|costliest|poorest|greatest|most|least|fewest|maximum|minimum|max|min)(?=\s)/.exec(rest))){
    sp.dir=/^(?:top|best|highest|largest|biggest|costliest|greatest|most|maximum|max)$/.test(m[1])?"top":"bottom";sp.dirWord=m[1];mask(m.index,m.index+m[0].length)}
  /* share, distinct, summary */
  if((m=/(?<=\s)(?:percentage|percent|share|contribution|proportion|%)(?:\s+of)?(?:\s+total)?(?=\s)/.exec(rest))){sp.share=true;mask(m.index,m.index+m[0].length)}
  if((m=/(?<=\s)(?:unique|different|distinct|diff)(?=\s)/.exec(rest))){sp.distinct=true;mask(m.index,m.index+m[0].length)}
  if((m=/(?<=\s)(?:summary|summarise|summarize|breakdown|split|overview)(?=\s)/.exec(rest))){sp.summary=true;mask(m.index,m.index+m[0].length)}
  /* what to calculate */
  var AG=[["count",/(?<=\s)(?:how many|count|counts|number of|no of|no\.? of|frequency)(?=\s)/],["average",/(?<=\s)(?:average|averages|mean|avg)(?=\s)/],["sum",/(?<=\s)(?:total|totals|sum|summed|grand total|add up)(?=\s)/],["median",/(?<=\s)median(?=\s)/]];
  AG.forEach(function(a){var mm=a[1].exec(rest);if(mm&&!sp.agg){sp.agg=a[0];mask(mm.index,mm.index+mm[0].length)}});
  if(sp.agg==="count")sp.count=true;
  if((m=/(?<=\s)(?:which|whose|who|whom)(?=\s)/.exec(rest)))sp.wh=true;
  /* connectors and the columns after them */
  var CONN=/(?<=\s)(by|per|each|every|across|against)\s+(?:the\s+)?/g,used={};
  while((m=CONN.exec(s))){var after=m.index+m[0].length;
    var hit=mentions.filter(function(x){return x.at===after})[0];
    if(!hit&&(m[1]==="each"||m[1]==="every")){hit=mentions.filter(function(x){return x.at>after&&x.at-after<=12&&!/\d/.test(s.slice(after,x.at))})[0]}
    if(!hit)continue;
    var c=hit.c,byRank=m[1]==="by"&&c.type==="num"&&!(c.low&&/class|year|grade|std|standard|section|sem|batch|level/.test(c.n));
    if(byRank||(hit.c.type==="num"&&m[1]!=="by"&&!hit.part&&!c.low))continue;
    if(used[hit.at])continue;used[hit.at]=1;sp.groups.push(hit);mask(m.index,hit.end);
    /* "by city and gender" */
    var tail=s.slice(hit.end),more;
    while((more=/^\s*(?:,|and|plus|then|&)?\s*(?:by\s+|per\s+|each\s+)?/.exec(tail))&&more[0].length&&sp.groups.length<2){
      var at2=hit.end+more[0].length,h2=mentions.filter(function(x){return x.at===at2&&(x.c.type!=="num"||x.c.low)&&x!==hit})[0];if(!h2)break;
      sp.groups.push(h2);used[h2.at]=1;mask(hit.end,h2.end);hit=h2;tail=s.slice(hit.end)}}
  mentions.forEach(function(x){if(used[x.at])return;
    if(x.c.type==="num"&&!x.part)sp.measures.push(x);else sp.nouns.push(x)});
  sp.measures=sp.measures.filter(function(x,i,a){return a.findIndex(function(y){return y.c===x.c})===i});
  sp.measures.concat(sp.nouns).forEach(function(x){mask(x.at,x.end)});
  /* generic nouns (students, people, orders ...) */
  var gen=null;rest.replace(/(?<=\s)([a-z]+)(?=\s)/g,function(w,t,at){if(!gen&&GENERIC.test(t))gen={w:t,at:at}});
  sp.generic=gen;
  sp.who=/(?<=\s)(?:who|whom)(?=\s)/.test(s);
  var n0=sp.nouns[0];
  sp.listy=!!(n0&&!n0.part&&n0.c.type==="text"&&!n0.c.unique&&!sp.measures.length&&!sp.n&&!sp.dir&&!sp.rank&&(!sp.agg||sp.agg==="count")&&!sp.groups.length&&!sp.share&&!sp.summary&&(sp.count||/(?<=\s)(?:list|all|show|display|what|which)(?=\s)/.test(s))&&(s.slice(n0.at,n0.end)!==n0.c.n||/(?<=\s)all\s*$/.test(s.slice(0,n0.at))));
  return {M:M,C:C,s:s,rest:rest,sp:sp,mentions:mentions,mask:mask}}

/* ---------- computing ---------- */
function agg(kind,v){if(!v.length)return null;var s=v.reduce(function(a,b){return a+b},0);
  if(kind==="sum")return s;if(kind==="average")return s/v.length;if(kind==="max")return SOmax(0,v);if(kind==="min")return SOmin(0,v);
  v=v.slice().sort(function(a,b){return a-b});var h=v.length>>1;return v.length%2?v[h]:(v[h-1]+v[h])/2}
var AGNAME={sum:"Total",average:"Average",count:"Count",median:"Median",max:"Highest",min:"Lowest"};
function groupKey(M,r,g){var x=M.rows[r][g.c.c],t=x?String(x.text).trim():"";
  if(g.part){var d=x?(cellDate(x.raw)!==null?cellDate(x.raw):cellDate(x.text)):null;if(d===null)return{k:"\u0001none",name:"(no date)",ord:1e12};
    var dt=new Date(d*864e5),y=dt.getUTCFullYear(),mo=dt.getUTCMonth();
    if(g.part==="year")return{k:"y"+y,name:String(y),ord:y};
    if(g.part==="quarter"){var q=Math.floor(mo/3)+1;return{k:"q"+y+q,name:"Q"+q+" "+y,ord:y*10+q}}
    if(g.part==="weekday"){var w=(dt.getUTCDay()+6)%7;return{k:"w"+w,name:DOW[w],ord:w}}
    return{k:"m"+y+"-"+mo,name:MONFULL[mo].slice(0,3)+" "+y,ord:y*12+mo,full:MONFULL[mo],mo:mo}}
  return{k:t===""?"\u0001blank":key(t),name:t===""?"(blank)":t,ord:null}}
function groups(M,rows,gs,meas,kind){
  var G={},order=[];
  rows.forEach(function(r){var ks=gs.map(function(g){return groupKey(M,r,g)}),k=ks.map(function(x){return x.k}).join("\u0002");
    if(!G[k]){G[k]={name:ks.map(function(x){return x.name}).join(" / "),ord:ks[0].ord,ks:ks,rows:[],v:meas.map(function(){return[]})};order.push(k)}
    var g=G[k];g.rows.push(r);meas.forEach(function(mc,i){var x=M.rows[r][mc.c],n=x?cellNum(x):null;if(n!==null)g.v[i].push(n)})});
  var list=order.map(function(k){var g=G[k];g.vals=meas.map(function(mc,i){var kd=kind[i];return kd==="count"?g.rows.length:agg(kd,g.v[i])});return g});
  /* a year only in the name when the data covers several years */
  var multi=uniq(list.map(function(g){return String(g.name).slice(-4)})).length>1;
  gs.forEach(function(g){if(g.part==="month"&&!multi)list.forEach(function(x){x.name=x.name.replace(/ \d{4}$/,"")})});
  return list}
function bar(v,mx){if(!(mx>0)||v===null||v<0)return"";var n=Math.max(1,Math.round(v/mx*10));return" "+new Array(n+1).join("\u2588")}
function plural(n,w){return n+" "+w+(n===1?"":"s")}
function pl(w){w=String(w);return /[^aeiou]y$/i.test(w)?w.replace(/y$/i,"ies"):/(?:s|x|ch|sh)$/i.test(w)?w+"es":w+"s"}
function cnt(n,w){return n+" "+(n===1?w:pl(w))}

/* ---------- answering ---------- */
var busy=0;
function colsMsg(C){return C.map(function(c){return c.name}).join(", ")}
function answer(q){
  if(busy)return null;busy=1;
  try{return run(q)}finally{busy=0}}
function run(q){
  q=String(q||"").trim();
  if(!q||q.length>220||/^[\/=]/.test(q)||/\n/.test(q)||GUARD.test(q)||EDIT.test(q)||FOLLOW.test(q))return null;
  var P=parse(q);if(!P)return null;
  var dpm=/(?<=\s)(?:by|per|each|every|across)\s+(month|year|quarter|weekday)s?(?=\s)/.exec(P.s);
  if(dpm&&!P.C.some(function(c){return c.type==="date"})&&!P.C.some(function(c){return c.n===dpm[1]}))return"I can't group by "+dpm[1]+" because no column here looks like a date. Columns: "+colsMsg(P.C)+".";
  var M=P.M,C=P.C,sp=P.sp,T=M.data.length,s=P.s;
  var um=/(?<=\s)(?:by|per|each|every)\s+(?:the\s+)?([a-z][a-z0-9]{2,})(?=\s)/.exec(P.s);
  if(um&&!sp.groups.length&&(sp.agg||sp.measures.length||sp.n||sp.dir||sp.rank)&&!/^(?:way|default|hand|myself|itself|name|chance|far|now|time|row|rows|number|the|all|any|column|columns)$/.test(um[1])&&!P.mentions.some(function(x){return x.at>=um.index&&x.at<=um.index+um[0].length})&&!DATEPART[um[1]]&&!C.some(function(c){return Object.keys(c.vals).some(function(k){return k===um[1]})})&&!P.sp.cond.some(function(x){return x.at>=um.index&&x.at<=um.index+um[0].length})){
    var near=null;C.forEach(function(c){c.n.split(" ").forEach(function(w){if(!near&&w.length>=3&&lev(w,um[1])<=2)near=c})});
    return"I couldn't find a column called \u201c"+um[1]+"\u201d."+(near?" Did you mean \u201c"+near.name+"\u201d?":"")+"\nHeadings: "+colsMsg(C)+"."}
  var cues=sp.n||sp.dir||sp.rank||sp.groups.length||sp.distinct||sp.summary||sp.share||sp.listy;
  if(!cues)return null;
  var nm=function(c){return c.name};
  var label=labelCol(C,sp.who),main=mainMeasure(C),numC=C.filter(function(c){return c.type==="num"});
  /* ---- the rows that are meant (conditions) ---- */
  var rows=M.data,condLabel="";
  var probe=P.rest.replace(FILL," ").replace(/(?<=\s)(?:[a-z]+(?:ly|ing))(?=\s)/g,function(w){return /^(?:only|early|daily|monthly|yearly|weekly|quarterly|annually)$/.test(w)?" ":w}).replace(/\s+/g," ").trim();
  P.sp.cond.forEach(function(x){var seg=s.slice(x.at,x.end);if(probe.indexOf(seg)<0)probe=(seg+" "+probe).trim()});
  if(probe){
    var cr=COND().answer(probe,true);
    if(typeof cr==="string"){COND().reset();return cr}
    if(cr&&cr.rows){rows=cr.rows;condLabel=cr.label}
    COND().reset()}
  if(!rows.length)return"No rows match \u201c"+condLabel+"\u201d, so there is nothing to "+(sp.n||sp.rank?"rank":"group")+".";
  var T2=rows.length,note=condLabel?" where "+condLabel:"";
  function nums(c,rs){return rs.filter(function(r){var x=M.rows[r][c.c];return x&&cellNum(x)!==null})}
  /* ---- distinct values ---- */
  if(sp.distinct||sp.listy){
    var dc=(sp.nouns[0]||sp.groups[0]||{}).c;
    if(!dc)return"Which column should I look at? Columns: "+colsMsg(C)+".";
    var seen={},ord=[];rows.forEach(function(r){var x=M.rows[r][dc.c],t=x?String(x.text).trim():"";if(t==="")return;var k=key(t);if(!seen[k]){seen[k]={n:0,name:t};ord.push(k)}seen[k].n++});
    if(!ord.length)return dc.name+" has no values"+note+".";
    ord.sort(function(a,b){return seen[b].n-seen[a].n});
    var asked=sp.count||/(?<=\s)how many(?=\s)/.test(s);
    return(asked?(note?plural(T2,"row")+note+" \u2014 "+cnt(ord.length,"different "+dc.name.toLowerCase()):cnt(ord.length,"different "+dc.name.toLowerCase())+(T2!==ord.length?" (across "+plural(T2,"row")+")":"")):dc.name+" values ("+ord.length+" different)"+note)+":\n"+ord.slice(0,30).map(function(k){return"\u2022 "+seen[k].name+" \u2014 "+plural(seen[k].n,"row")}).join("\n")+(ord.length>30?"\n\u2026 and "+(ord.length-30)+" more":"")+"\n\u21b3 understood as: distinct values of "+dc.name}
  /* ---- which kind of answer ---- */
  var gcols=sp.groups.slice(),which=false,rowLevel=false;
  var gn=sp.nouns.filter(function(x){return x.part||(!x.c.unique&&(x.c.type==="text"||x.c.type==="date"||x.c.low))})[0];
  var rn=sp.nouns.filter(function(x){return !x.part&&x.c.unique&&x.c.type==="text"})[0];
  if(!gcols.length&&gn&&(sp.n||sp.dir||sp.rank||sp.wh||sp.share||sp.agg)){gcols=[gn];which=!!(sp.dir&&!sp.n&&!sp.rank)}
  else if(!gcols.length&&gn&&sp.pct)gcols=[gn];
  if(!gcols.length&&sp.who&&sp.dir&&!sp.n&&!sp.rank&&!rn){var pc=C.filter(function(c){return c.type==="text"&&PERSON.test(c.n)&&!c.unique&&c.distinct>1})[0];if(pc){gcols=[{c:pc}];which=true}}
  if(!gcols.length){
    if(!(sp.n||sp.rank||(sp.dir&&(sp.wh||rn||sp.generic))))return null;
    rowLevel=true}
  var heads=gcols.map(function(g){return g.part?g.part.charAt(0).toUpperCase()+g.part.slice(1):g.c.name});
  var gname=heads.join(" and ");
  /* every group is one row: say so */
  if(gcols.length&&!rowLevel&&gcols.every(function(g){return !g.part&&g.c.unique})&&!sp.n&&!sp.dir&&!sp.rank&&!which)
    return"Every "+gcols[0].c.name+" in this sheet is different, so each group would be just one row."+(gcols[0].c.type==="date"?" Try: by month, by year or by quarter.":" Try a heading with repeats, like: "+(C.filter(function(c){return c.type==="text"&&c.distinct<c.filled&&c.distinct>1}).map(nm).join(", ")||"City")+".");
  /* ---- the number to work on ---- */
  var meas=sp.measures.map(function(x){return x.c}),assumed="";
  var countNoun=!rowLevel&&!sp.n&&!sp.rank&&!meas.length&&(sp.count||sp.generic||/(?<=\s)(?:rows?|records?|entries|orders?|students?|people|customers?)(?=\s)/.test(s));
  if(sp.count&&!meas.length)countNoun=true;
  var kinds=[];
  var dirAgg=null;
  if(gcols.length&&!rowLevel&&sp.dir&&!sp.n&&!which&&!sp.agg&&sp.dirWord&&/^(?:highest|lowest|maximum|minimum|max|min|largest|smallest|biggest)$/.test(sp.dirWord))dirAgg=sp.dir==="top"?"max":"min";
  if(!meas.length){
    if(sp.agg==="count"||countNoun||(sp.share&&!main&&!sp.agg)){meas=[null];kinds=["count"]}
    else if(rowLevel||sp.n||sp.rank||which||sp.share||sp.agg||dirAgg||sp.dir){
      if((sp.agg||dirAgg)&&!rowLevel&&gcols.length){meas=numC.slice(0,4)}
      else if(main){meas=[main];assumed=main.name}
      else if(sp.agg||sp.summary||dirAgg){meas=numC.slice(0,4)}
      else return"Which column should I "+(rowLevel?"rank by":"use")+"? Numbers here: "+numC.map(nm).join(", ")+".\nTry: "+(sp.n?"top "+sp.n:rowLevel?"rank":"which "+(gname||"city")+" has the highest")+" by "+(numC[0]?numC[0].name:"Sales")}
    else if(sp.summary){meas=numC.slice(0,3)}
    else meas=numC.slice(0,4)}
  if(!meas.length)return"There is no numeric column in this sheet to "+(sp.agg||"work out")+". Columns: "+colsMsg(C)+".";
  if(!kinds.length)kinds=meas.map(function(c){return c===null?"count":(dirAgg||sp.agg&&sp.agg!=="count"&&sp.agg||(AVGCOL.test(c.n)?"average":"sum"))});
  var defaulted=!sp.agg&&!dirAgg&&meas[0]&&meas[0]!==null&&AVGCOL.test(meas[0].n)&&gcols.length&&!sp.share;
  var mhead=function(i){return meas[i]===null?"Rows":meas[i].name};
  var understood=function(){var k=kinds[0];return"\n\u21b3 understood as: "+(k==="count"?"count of rows":({sum:"total of ",average:"average of ",median:"median of ",max:"highest ",min:"lowest "}[k])+(meas.length>1?meas.map(function(c){return c.name}).join(", "):mhead(0)))+(gcols.length?" for each "+gname:"")+note+(defaulted?" (marks-type columns are averaged; say \u201ctotal\u201d to add them up)":"")+(assumed&&rowLevel?" (I used "+assumed+"; say \u201cby <column>\u201d for another)":"")};
  var asc=false;
  /* ---- row level: top N, bottom N, rank ---- */
  if(rowLevel){
    var mc=meas[0];if(mc===null)return"Which column should I rank by? Numbers here: "+numC.map(nm).join(", ")+".";
    var lc=rn?rn.c:label,low=sp.dir==="bottom"||/(?<=\s)(?:cheapest|lowest|smallest|worst|least)(?=\s)/.test(s)&&!sp.dir;
    var rs=nums(mc,rows).map(function(r){return{r:r,v:cellNum(M.rows[r][mc.c]),name:(function(){var x=M.rows[r][lc.c],t=x?String(x.text).trim():"";return t===""?"Row "+r:lc.isId?lc.name.replace(/\s*\bid$/i,"")+" "+t:t})()}});
    var skipped=rows.length-rs.length;
    if(!rs.length)return mc.name+" has no numbers"+note+".";
    rs.sort(function(a,b){return low?a.v-b.v:b.v-a.v||a.r-b.r});
    var pos=[],i;for(i=0;i<rs.length;i++)pos[i]=i&&rs[i].v===rs[i-1].v?pos[i-1]:i+1;
    var n=sp.rank&&!sp.n?rs.length:sp.n||1;if(sp.pct)n=Math.max(1,Math.ceil(rs.length*sp.pct/100));n=Math.min(n,200);
    var shown=rs.slice(0,n),extra=0;while(!sp.rank&&shown.length<rs.length&&shown.length<n+10&&rs[shown.length].v===shown[shown.length-1].v){shown.push(rs[shown.length]);extra++}
    var cap=sp.rank?25:30,head=sp.rank?"Ranking by "+mc.name+" ("+(low?"low \u2192 high":"high \u2192 low")+"), "+(sp.generic?cnt(rs.length,sp.generic.w.replace(/s$/,"")):plural(rs.length,"row"))+note+":":(low?"Bottom ":"Top ")+(sp.pct?sp.pct+"%":shown.length)+" by "+mc.name+note+(sp.pct?" ("+cnt(shown.length,"row")+")":"")+":";
    if(n>rs.length&&!sp.rank)head=(low?"Bottom ":"Top ")+rs.length+" by "+mc.name+note+" (only "+plural(rs.length,"row")+" "+(rs.length===1?"has":"have")+" a number):";
    var body=shown.slice(0,cap).map(function(x,j){var tie=(j>0&&pos[j]===pos[j-1])||(j<pos.length-1&&pos[j+1]===pos[j]);return pos[j]+". "+x.name+" \u2014 "+fmt(x.v)+(tie?" (tied)":"")+" (row "+x.r+")"}).join("\n");
    try{A().select(mc.L+shown[0].r)}catch(e){}
    var und="\n\u21b3 understood as: "+(sp.rank?"rank rows":(low?"lowest ":"highest ")+(shown.length===1?"row":shown.length+" rows"))+" by "+mc.name+note+(assumed&&!sp.measures.length?" (I used "+assumed+"; say \u201cby <column>\u201d for another)":"");
    if(!sp.rank&&!sp.pct&&(sp.n||1)===1){var tp=shown.filter(function(x){return x.v===shown[0].v});
      return tp.map(function(x){return x.name}).join(" and ")+(tp.length>1?" share ":" has ")+"the "+(low?"lowest ":"highest ")+mc.name+": "+fmt(shown[0].v)+note+(tp.length===1?" (row "+tp[0].r+")":" (rows "+tp.map(function(x){return x.r}).join(", ")+")")+"."+(skipped>0?"\n"+plural(skipped,"row")+" without a number "+(skipped===1?"was":"were")+" skipped.":"")+und}
    return head+"\n"+body+(shown.length>cap?"\n\u2026 and "+(shown.length-cap)+" more":"")+(extra&&!sp.rank?"\n"+extra+" more "+(extra===1?"row is":"rows are")+" tied with the last one, so I included "+(extra===1?"it":"them")+".":"")+(skipped>0?"\n"+plural(skipped,"row")+" without a number "+(skipped===1?"was":"were")+" skipped.":"")+und}
  /* ---- group level ---- */
  var list=groups(M,rows,gcols,meas.map(function(c){return c||{c:-1}}),kinds);
  var dated=gcols.some(function(g){return g.part});
  var ordV=function(g){return g.vals[0]===null?-1e300:g.vals[0]};
  var n2s=!!(sp.n||sp.rank||which);
  var lowGroup=(sp.dir==="bottom"&&!dirAgg)||(sp.dir==="bottom"&&which);
  if(dated&&!sp.n&&!sp.dir&&!which&&!sp.rank)list.sort(function(a,b){for(var i=0;i<a.ks.length;i++){var x=a.ks[i],y=b.ks[i],d=gcols[i].part?(x.ord-y.ord):String(x.name).localeCompare(String(y.name));if(d)return d}return 0});
  else list.sort(function(a,b){return(lowGroup?ordV(a)-ordV(b):ordV(b)-ordV(a))||String(a.name).localeCompare(String(b.name))});
  if(sp.order&&!n2s){list.sort(function(a,b){return sp.order==="az"?String(a.name).localeCompare(String(b.name),undefined,{numeric:true}):sp.order==="za"?String(b.name).localeCompare(String(a.name),undefined,{numeric:true}):sp.order==="asc"?ordV(a)-ordV(b):ordV(b)-ordV(a)})}
  var tot=meas.map(function(c,i){if(c===null)return rows.length;var v=[];rows.forEach(function(r){var x=M.rows[r][c.c],z=x?cellNum(x):null;if(z!==null)v.push(z)});return agg(kinds[i],v)});
  var KN={sum:"total",average:"average",median:"median",max:"highest",min:"lowest",count:"count"};
  function line(g,i,withBar,mx){var parts=meas.map(function(c,j){var v=g.vals[j];var t=meas.length>1?(c===null?"Rows ":c.name+" ")+fmt(v):fmt(v);
      if(kinds[j]==="max"||kinds[j]==="min"){var who=null;if(c&&v!==null){var w=g.rows.filter(function(r){var x=M.rows[r][c.c];return x&&cellNum(x)===v})[0];if(w){var lx=M.rows[w][label.c];who=lx&&label.c!==gcols[0].c.c?String(lx.text).trim():null}}if(who)t+=" ("+who+")"}return t});
    var share=sp.share&&tot[0]?" \u00b7 "+(Math.round(g.vals[0]/tot[0]*1000)/10)+"%":"";
    return(i!==null?(i+1)+". ":"\u2022 ")+g.name+" \u2014 "+parts.join(" \u00b7 ")+share+(kinds[0]==="count"?"":" ("+plural(g.rows.length,"row")+")")+(withBar&&meas.length===1?bar(g.vals[0],mx):"")}
  var mx=SOmax(0,list.map(function(g){return g.vals[0]===null?0:g.vals[0]}));
  var titleOf=function(){return(meas.length>1?meas.map(function(c,i){return(AGNAME[kinds[i]]||"")+" "+mhead(i)}).join(", "):kinds[0]==="count"?"Rows":(AGNAME[kinds[0]]||"")+" "+mhead(0))};
  /* which city has the most / least */
  if(which){var best=list[0].vals[0],tied=list.filter(function(g){return g.vals[0]===best});
    var what=kinds[0]==="count"?(sp.generic?sp.generic.w:"rows"):KN[kinds[0]]+" "+mhead(0);
    var more=list.filter(function(g){return tied.indexOf(g)<0}).slice(0,4).map(function(g){return g.name+" "+fmt(g.vals[0])}).join(" \u00b7 ");
    return tied.map(function(g){return g.name}).join(" and ")+(tied.length>1?" are tied for ":" has ")+"the "+(lowGroup?(kinds[0]==="count"?"fewest":"lowest"):(kinds[0]==="count"?"most":"highest"))+" "+what+": "+fmt(best)+(tied.length===1?(kinds[0]==="count"?"":" ("+plural(tied[0].rows.length,"row")+")"):" each")+note+"."+(more?"\nNext: "+more+(list.length>tied.length+4?" \u2026":""):"")+understood()}
  /* top N groups */
  var n2=sp.n||(sp.rank?list.length:null);if(sp.pct)n2=Math.max(1,Math.ceil(list.length*sp.pct/100));
  var cut=list,cutNote="";
  if(n2){cut=list.slice(0,n2);var ex=0;while(cut.length<list.length&&cut.length<n2+10&&list[cut.length].vals[0]===cut[cut.length-1].vals[0]){cut.push(list[cut.length]);ex++}if(ex)cutNote="\n"+ex+" more "+(ex===1?"is":"are")+" tied with the last one, so I included "+(ex===1?"it":"them")+"."}
  var lim=20,shownL=cut.slice(0,lim);
  var head=(n2?(lowGroup?"Bottom ":"Top ")+cut.length+" "+(cut.length===1?gname.toLowerCase():gcols.length>1?"groups":pl(gname.toLowerCase()))+" by "+titleOf().replace(/^(\w)/,function(c){return c.toLowerCase()}).replace(/^rows$/,"number of rows"):titleOf()+" by "+gname)+note+(n2?"":" ("+(gcols.length>1?plural(list.length,"group"):cnt(list.length,gname.toLowerCase()))+")");
  if(sp.share)head="Share of "+(kinds[0]==="count"?"rows":mhead(0))+" by "+gname+note;
  if(n2&&n2>list.length&&!sp.rank)head=head.replace(/^(Top|Bottom) \d+/,"$1 "+list.length)+" (only "+plural(list.length,"group")+")";
  var out=shownL.map(function(g,i){return line(g,dated&&!n2?null:i,list.length>=3&&!sp.share,mx)}).join("\n");
  var allT=meas.length===1?(sp.share?"":({sum:"All together: ",average:"Overall average: ",median:"Overall median: ",max:"Highest overall: ",min:"Lowest overall: ",count:"Total rows: "}[kinds[0]])+fmt(tot[0])):"";
  if(sp.summary&&!sp.agg&&meas.length>1){/* a summary: count, total and average of each number column */
    var sum=groups(M,rows,gcols,meas,meas.map(function(){return"sum"})),av=groups(M,rows,gcols,meas,meas.map(function(){return"average"}));
    var byName={};av.forEach(function(g){byName[g.name]=g});
    sum.sort(function(a,b){return b.rows.length-a.rows.length});
    return"Summary by "+gname+note+" ("+plural(sum.length,"group")+"):\n"+sum.slice(0,20).map(function(g){return"\u2022 "+g.name+" \u2014 "+plural(g.rows.length,"row")+" \u00b7 "+meas.map(function(c,j){return c.name+" total "+fmt(g.vals[j])+", avg "+fmt(byName[g.name].vals[j])}).join(" \u00b7 ")}).join("\n")+(sum.length>20?"\n\u2026 and "+(sum.length-20)+" more":"")+"\n\u21b3 understood as: rows, total and average of each number column for each "+gname}
  if(sp.summary&&!sp.agg&&meas.length===1&&kinds[0]!=="count"){kinds=["sum"]}
  return head+":\n"+out+(cut.length>shownL.length?"\n\u2026 and "+(cut.length-shownL.length)+" more":"")+cutNote+(allT&&!n2?"\n"+allT:"")+understood()}

function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification)return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosGroup",e);try{COND().reset()}catch(x){}return false}
  if(!r)return false;
  window.amiyoPendingIdClarification=null;
  try{window.CosmosFollow&&window.CosmosFollow.remember(q)}catch(e){}
  window.CosmosSheet.bubble("You",q);i.value="";window.CosmosSheet.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosGroup={answer:answer,parse:parse,findCols:findCols,analyse:analyse,prep:prep,GENERIC:GENERIC,labelCol:labelCol,lev:lev,version:3};
})();

/* script[013] #cosmos-lookup (orig L1921) */
/* COSMOS step 4: lookups. "what is Ravi's marks", "Neha ka city", "Sita fees", "show details of Ravi", "Ravi vs Sita marks".
   Finds the row by a name or ID in the sheet, reads the column asked for, and says plainly when a name is not there
   (instead of asking whether to auto-generate a column). Anything it is not sure about is left to the other layers. */
(function(){
"use strict";
if(window.CosmosLookup||!window.CosmosSheet||!window.CosmosGroup)return;
var G=window.CosmosGroup;
function A(){return window.AmiyoApp}
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function key(s){return String(s).toLowerCase().replace(/\s+/g," ").trim()}
function fmt(x){return(Math.round(x*100)/100).toLocaleString("en-US",{maximumFractionDigits:2})}
var CUES=/(?<=\s)(?:total|sum|average|mean|median|avg|count|how many|number of|top|bottom|rank|ranking|by|per|each|every|above|below|over|under|between|more than|less than|at least|at most|highest|lowest|maximum|minimum|most|least|best|worst|unique|different|distinct|percent|percentage|share|formula|chart|graph|sort|filter|highlight|delete|remove|add|insert|rename|change|set|fill|clear|replace)(?=\s)/;
var DETAIL=/(?<=\s)(?:details?|info|information|profile|record|records|everything|full|complete|all about|about|data)(?=\s)/;
var STOP=/^(?:the|a|an|of|in|on|at|for|from|to|is|are|was|were|be|do|does|did|has|have|had|me|my|us|i|you|we|tell|show|give|list|display|find|get|what|whats|which|who|whom|whose|how|all|and|or|with|there|here|that|this|it|its|please|name|names|value|values|row|rows|about|vs|versus|compare|comparison|between|against|then|also|only|just|score|scored|got|obtained|study|studies|belongs|live|lives|living|stay|stays|paid|pays|pay)$/;
function cellNum(x){var v=A().value(x.id);if(typeof v==="number")return isFinite(v)?v:null;var s=String(x.raw).replace(/[,$\u20b9\u20ac\u00a3\s%]/g,"");return s!==""&&isFinite(Number(s))?Number(s):null}
var busy=0;
function answer(q){if(busy)return null;busy=1;try{return run(q)}finally{busy=0}}
function run(q){
  q=String(q||"").trim();
  if(!q||q.length>160||/^[\/=]/.test(q)||/\n/.test(q)||/\b(?:formulas?|functions?|vlookup|xlookup|how (?:do|to|can) (?:i|we|you)|kaise)\b/i.test(q))return null;
  if(/^\s*(?:(?:please|pls|can you|could you)\s+)*(?:sort|highlight|delete|remove|filter|hide|add|insert|rename|change|set|fill|clear|replace|update|create|make|copy|move|select|write|put)\b/i.test(q)||/^\s*(?:and|aur|ar|then|what about|how about)\b/i.test(q))return null;
  var M=window.CosmosSheet.model();if(M.data.length<1||M.H.length<2)return null;
  var C=G.analyse(M),known={};
  C.forEach(function(c){c.n.split(" ").forEach(function(w){known[w]=1});Object.keys(c.vals).forEach(function(k){k.split(" ").forEach(function(w){if(w)known[w]=1})})});
  var s=G.prep(q,known);
  if(/\b(?:kitn[eia]|koto|koyta)\b/i.test(q))s=s.replace(/(?<=\s)how many(?=\s)/g," ");
  if(CUES.test(s))return null;
  /* rows can be found by: names (text, mostly unique) and IDs */
  var ents=[],byTok={};
  C.forEach(function(c){var keyCol=(c.type==="text"||c.isId)&&c.filled>=2&&c.distinct>=c.filled*.7;if(!keyCol)return;
    Object.keys(c.vals).forEach(function(k){if(k.length<2)return;ents.push({c:c,k:k,disp:c.vals[k]});
      if(c.type==="text")k.split(" ").forEach(function(t){if(t.length>=3)(byTok[c.c+"|"+t]=byTok[c.c+"|"+t]||[]).push(k)})})});
  ents.sort(function(a,b){return b.k.length-a.k.length});
  var rest=s,found=[];
  function mask(a,b){rest=rest.slice(0,a)+new Array(b-a+1).join(" ")+rest.slice(b)}
  ents.forEach(function(e){var re=new RegExp("(?<=\\s)"+esc(e.k)+"(?=\\s)"),m=re.exec(rest);if(!m)return;if(found.some(function(f){return f.e.k===e.k&&f.e.c===e.c}))return;found.push({e:e,at:m.index,end:m.index+e.k.length});mask(m.index,m.index+e.k.length)});
  /* a first name alone ("ravi") when only one full name has it */
  Object.keys(byTok).forEach(function(kk){var L=byTok[kk];if(L.length!==1)return;var t=kk.split("|")[1],re=new RegExp("(?<=\\s)"+esc(t)+"(?=\\s)"),m=re.exec(rest);if(!m||found.some(function(f){return f.e.k===L[0]}))return;
    var e=ents.filter(function(x){return x.k===L[0]&&x.c.c===+kk.split("|")[0]})[0];if(e){found.push({e:e,at:m.index,end:m.index+t.length});mask(m.index,m.index+t.length)}});
  /* one mistyped word of a single-word name */
  var note="";
  if(!found.length){var toks=[];rest.replace(/(?<=\s)[a-z]{4,}(?=\s)/g,function(w,at){toks.push({w:w,at:at})});
    toks.forEach(function(t){if(found.length||known[t.w]||t.w in G.GENERIC)return;var hit=ents.filter(function(e){return e.c.type==="text"&&e.k.indexOf(" ")<0&&e.k.length>=4&&e.k[0]===t.w[0]&&G.lev(t.w,e.k)<=1});
      if(hit.length===1){found.push({e:hit[0],at:t.at,end:t.at+t.w.length});mask(t.at,t.at+t.w.length);note=" \u2014 read \u201c"+t.w+"\u201d as "+hit[0].disp}})}
  var ment=G.findCols(s,C,known).filter(function(x){return !x.part&&!found.some(function(f){return x.at<f.end&&x.end>f.at})});
  var detail=DETAIL.test(s);
  if(!found.length){
    /* a name that is not in the sheet: say so */
    if(!ment.length&&!detail)return null;
    if(!/(?:^|\s)(?:what|whats|show|tell|find|get|give|of|for|from|ka|ki|ke|kitne|kya|batao|bolo|dikhao)(?:\s|$)|'s\b/i.test(" "+q.toLowerCase()+" "))return null;
    var left=[];rest.replace(/(?<=\s)[a-z][a-z0-9]{1,}(?=\s)/g,function(w,at){if(!STOP.test(w)&&!known[w]&&!(w in G.GENERIC)&&!ment.some(function(x){return at>=x.at&&at<x.end}))left.push(w)});
    if(left.length<1||left.length>2||!ment.length)return null;
    var lc=G.labelCol(C,true),name=left.join(" "),near=[];
    Object.keys(lc.vals).forEach(function(k){var kk=k.split(" ")[0];if(G.lev(kk,left[0])<=Math.min(2,Math.floor(left[0].length/3)))near.push(lc.vals[k])});
    return"I couldn't find \u201c"+name+"\u201d in "+lc.name+"."+(near.length?" Did you mean "+near.slice(0,3).join(" or ")+"?":" Some names here: "+Object.keys(lc.vals).slice(0,5).map(function(k){return lc.vals[k]}).join(", ")+".")}
  /* the row(s) each name points to */
  function rowsOf(f){return M.data.filter(function(r){var x=M.rows[r][f.e.c.c];return x&&key(x.text)===f.e.k})}
  var ecols=found.map(function(f){return f.e.c.c});
  var cols=ment.filter(function(x,i,a){return ecols.indexOf(x.c.c)<0&&a.findIndex(function(y){return y.c===x.c})===i}).map(function(x){return x.c});
  var onlyName=rest.replace(/\s+/g," ").trim()===""&&q.trim().split(/\s+/).length<=3;
  if(!cols.length&&!detail&&!(found.length===1&&onlyName)&&found.length<2)return null;
  if(found.length>2)return null;
  var lbl=function(f){return f.e.disp};
  /* two names side by side */
  if(found.length===2){
    var ra=rowsOf(found[0])[0],rb=rowsOf(found[1])[0];if(!ra||!rb)return null;
    var use=cols.length?cols:C.filter(function(c){return c.type==="num"&&ecols.indexOf(c.c)<0}).slice(0,4);
    if(!use.length)return null;
    var out=lbl(found[0])+" vs "+lbl(found[1])+":\n"+use.map(function(c){var x=M.rows[ra][c.c],y=M.rows[rb][c.c],a=x?cellNum(x):null,b=y?cellNum(y):null,t=c.name+": "+(x?x.text:"\u2013")+" vs "+(y?y.text:"\u2013");
      if(a!==null&&b!==null&&a!==b)t+=" ("+(a>b?lbl(found[0]):lbl(found[1]))+" is higher by "+fmt(Math.abs(a-b))+")";else if(a!==null&&a===b)t+=" (same)";return"\u2022 "+t}).join("\n");
    try{A().select(use[0].L+ra)}catch(e){}return out}
  var f=found[0],rs=rowsOf(f);if(!rs.length)return null;
  var who=lbl(f),tail=note;
  if(rs.length>1&&!cols.length&&!detail)return null;
  function one(r){var use=detail||!cols.length?M.H.filter(function(h){return h.c!==f.e.c.c}):cols.map(function(c){return{c:c.c,name:c.name,L:c.L}});
    var cell=function(h){var x=M.rows[r][h.c];return x&&String(x.text).trim()!==""?x.text:"(blank)"};
    if(use.length===1&&!detail)return{line:who+"'s "+use[0].name+": "+cell(use[0])+" (row "+r+")"+tail,sel:use[0].L+r};
    if(detail||!cols.length)return{line:who+" (row "+r+"):\n"+use.map(function(h){return"\u2022 "+h.name+": "+cell(h)}).join("\n"),sel:f.e.c.L+r};
    return{line:who+" \u2014 "+use.map(function(h){return h.name+" "+cell(h)}).join(" \u00b7 ")+" (row "+r+")",sel:use[0].L+r}}
  var outs=rs.slice(0,6).map(one);
  try{A().select(outs[0].sel)}catch(e){}
  return(rs.length>1?plural(rs.length,f.e.c.name+" \u201c"+lbl(f)+"\u201d")+":\n":"")+outs.map(function(o){return o.line}).join("\n")+(rs.length>6?"\n\u2026 and "+(rs.length-6)+" more":"")}
function plural(n,w){return n+" row"+(n===1?"":"s")+" with "+w}
function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification)return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosLookup",e);return false}
  if(!r)return false;
  window.amiyoPendingIdClarification=null;
  try{window.CosmosCond&&window.CosmosCond.reset()}catch(e){}
  try{window.CosmosFollow&&window.CosmosFollow.remember(q)}catch(e){}
  window.CosmosSheet.bubble("You",q);i.value="";window.CosmosSheet.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosLookup={answer:answer,version:4};
})();

/* script[014] #cosmos-conditions (orig L2019) */
/* COSMOS step 2: questions with conditions, read against the real rows.
   Every word of the condition must be understood; otherwise it says which part it could not read. */
(function(){
"use strict";
if(window.CosmosCond||!window.CosmosSheet)return;
function A(){return window.AmiyoApp}
function norm(s){return String(s).toLowerCase().replace(/[^a-z0-9.ऀ-৿]+/g," ").replace(/\.(?!\d)/g," ").replace(/\s+/g," ").trim()}
function reEsc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function R(x){return +x.toPrecision(12)}
var MON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
var MONTH="(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
function day(y,m,d){return Date.UTC(y,m,d)/864e5}
function cellDate(s){var m;s=String(s).trim();
  if((m=/^(\d{4})-(\d\d?)-(\d\d?)/.exec(s)))return day(+m[1],m[2]-1,+m[3]);
  if((m=/^(\d\d?)[\/.-](\d\d?)[\/.-](\d{4})$/.exec(s)))return day(+m[3],m[2]-1,+m[1]);
  if((m=new RegExp("^(\\d\\d?)[ -]("+MONTH+")[ ,-]+(\\d{4})$","i").exec(s)))return day(+m[3],MON.indexOf(m[2].slice(0,3).toLowerCase()),+m[1]);
  if((m=new RegExp("^("+MONTH+") (\\d\\d?),? (\\d{4})$","i").exec(s)))return day(+m[3],MON.indexOf(m[1].slice(0,3).toLowerCase()),+m[2]);
  return null}
function cellNum(x){var v=A().value(x.id);if(typeof v==="number")return isFinite(v)?v:null;var s=String(x.raw).replace(/[,$₹€£\s]/g,"");return s!==""&&isFinite(Number(s))?Number(s):null}

function columns(M){if(M._ccCols)return M._ccCols;var res=M.H.map(function(h){
  var c={c:h.c,L:h.L,name:h.name,n:h.n,vals:{},nums:0,dates:0,txt:0,filled:0};
  M.data.forEach(function(r){var x=M.rows[r][h.c];if(!x||x.text.trim()==="")return;c.filled++;
    if(cellDate(x.raw)!==null||cellDate(x.text)!==null)c.dates++;else if(cellNum(x)!==null)c.nums++;else{c.txt++;var k=norm(x.text);if(k)c.vals[k]=x.text.trim()}});
  c.type=c.dates&&c.dates>=c.filled*.7?"date":c.nums&&c.nums>=c.filled*.7&&!/\bid\b|code|phone|pin|roll|^si no$|^sl no$/.test(c.n)?"num":"text";
  if(c.type!=="text")c.vals={};
  return c});return(M._ccCols=res)}

/* ---------- wording ---------- */
var TYPO={hw:"how",hwo:"how",mny:"many",mnay:"many",scord:"scored",scroed:"scored",abve:"above",abov:"above",blw:"below",belw:"below",betwen:"between",btwn:"between",totl:"total",tot:"total",avg:"average",avrg:"average",avrage:"average",averge:"average",
  stdnt:"student",studnts:"students",stuents:"students",marsk:"marks",mrks:"marks",thn:"than",mor:"more",morethan:"more than",lessthan:"less than",wht:"what",whts:"what is",hghest:"highest",hieghest:"highest",lowst:"lowest",nmber:"number",lst:"list",shw:"show"};
var UP="(?:zyada|jyada|jada|zyaada|upar|upore|upor|ooper|beshi|besi|bashi|adhik|bada|boro)",DN="(?:kam|kom|niche|nichhe|neeche|choto|chhota)",NUM="(\\d[\\d,]*(?:\\.\\d+)?)";
function words(q,mine){
  var s=String(q).toLowerCase().replace(/[’‘]/g,"'").replace(/\bwhat's\b/g,"what is").replace(/\bwho's\b/g,"who is").replace(/'s\b/g,"").replace(/[?!।]+/g," ").replace(/\.(?=\s|$)/g," ").replace(/\s+/g," ").trim();
  s=s.replace(/[a-z]+/g,function(w){return !mine[w]&&TYPO.hasOwnProperty(w)?TYPO[w]:w});
  s=s.replace(/(\d),(\d{3})\b/g,"$1$2").replace(/\b(\d+(?:\.\d+)?)\s*k\b/g,function(x,n){return R(n*1000)}).replace(/\b(\d+(?:\.\d+)?)\s*(?:lakhs?|lacs?)\b/g,function(x,n){return R(n*1e5)});
  s=s.replace(new RegExp(NUM+" (?:ya|ba|or) "+UP+"\\b","g"),"at least $1").replace(new RegExp(NUM+" (?:ya|ba|or) "+DN+"\\b","g"),"at most $1");
  s=s.replace(new RegExp(NUM+"(?: (?:se|theke|er|ke|cheye))? "+UP+"\\b","g")," above $1 ").replace(new RegExp(NUM+"(?: (?:se|theke|er|ke|cheye))? "+DN+"\\b","g")," below $1 ");
  s=s.replace(/\b(?:sabse|sobcheye|sobche) (?:zyada|jyada|bada|beshi|boro)\b/g,"highest").replace(/\b(?:sabse|sobcheye|sobche) (?:kam|chota|chhota|kom|choto)\b/g,"lowest");
  s=s.replace(/\b(?:kul|mot)\b/g,"total").replace(/\b(?:ausat|gor)\b/g,"average");
  if(!mine.ke)s=s.replace(/\bke ke\b|\b(?:kaun|kon|kara|kon kon|kis kis)\b/g,"who");
  if(/\b(?:kitne|kitni|kitna|koto(?: ?jon| ?ta| ?gulo)?)\b/.test(s))s=s.replace(/\b(?:kitne|kitni|kitna|koto ?jon|koto ?ta|koto ?gulo|koto)\b/,/\b(?:total|average|highest|lowest)\b/.test(s)?" ":" how many ").replace(/\b(?:kitne|kitni|kitna|koto)\b/g," ");
  return " "+s.replace(/\s+/g," ").trim()+" "}

var STOP=("a an the of in on at for from to with and is are was were be been being do does did has have had having got get gets who whom what which how many much count number total sum average mean median highest lowest maximum minimum max min top most least percentage percent list show give display tell find me us my our we i you they their them there here all every each any "+
  "among amongst whose where that those these this it its than only also just please pls now value values data sheet table row rows record records entry entries people person persons student students employee employees customer customers order orders item items product products transaction transactions sale sales "+
  "name names scored score scoring scores earn earns earned earning sold sell sells selling spend spent cost costs made make makes bought buy come comes came coming live lives living belong belongs placed dated joined join admitted admission date passed pass failed fail marks mark age aged old amount came s by as be "+
  "se er ka ki ke ko me mein te e hai hain he ho tha the thi ache achhe aache peyeche peche paya paye mila mile wale wala wali walo jon ta ti gulo batao bolo dikhao dekhao sab konta koun hobe holo koreche hua hue mujhe amake").split(" ");
var stop={};STOP.forEach(function(w){stop[w]=1});

var last=null,FU=/^\s*(?:and|what about|how about|aur|ar|then)\b/i;
function answer(q,ext){
  var follow=last&&FU.test(q)?last:null,raw=q;
  if(follow){q=q.replace(FU,"").replace(/^\s*(?:(?:what about|how about|the|also|for|in|then)\b\s*)+/i,"").replace(/[?.!\s]+$/,"");if(!q)return null}
  if(!q||q.length>200||q.charAt(0)==="/"||q.charAt(0)==="="||/\n/.test(q))return null;
  var M=window.CosmosSheet.model();if(!M.data.length||M.H.length<2)return null;
  if(/\b(?:formula|chart|graph|dashboard|pivot|column [a-z]{1,2}|[a-z]{1,2}\d{1,5}:)\b/i.test(q))return null;
  if(/^\s*(?:(?:please|pls|plz|can you|could you)\s+)*(?:sort|highlight|hilight|delete|remove|filter|hide|colou?r|make|create|add|change|set|update|replace|rename|fill|insert|clear|bold|generate|draw|plot|format|copy|move|freeze|merge|calculate .*=)\b/i.test(q))return null;
  if(/\b(?:sort|highlight|delete|rang|hatao|mitao|muche)\b/i.test(q))return null;
  var C=columns(M),mine=M._ccMine;if(!mine){mine={};C.forEach(function(c){c.n.split(" ").forEach(function(w){mine[w]=1});Object.keys(c.vals).forEach(function(k){k.split(" ").forEach(function(w){mine[w]=1})})});M._ccMine=mine}
  var s=words(q,mine),conds=[],problems=[];
  function eat(re,fn){s=s.replace(re,function(){var r=fn.apply(null,arguments);return r===false?arguments[0]:" "+(typeof r==="string"?r:"")+" "})}
  function cell(r,c){return M.rows[r][c.c]}
  function txt(r,c){var x=cell(r,c);return x?x.text.trim():""}
  function num(r,c){var x=cell(r,c);return x?cellNum(x):null}
  function add(col,label,f){conds.push({col:col,label:label,f:f})}
  var numCols=C.filter(function(c){return c.type==="num"}),dateCols=C.filter(function(c){return c.type==="date"}),textCols=C.filter(function(c){return c.type==="text"});
  function only(list,re){var a=list.filter(function(c){return re.test(c.n)});return a.length===1?a[0]:null}
  var labelC=only(textCols,/name/)||only(textCols,/product|^item$|description/)||textCols[0]||C[0];
  var mainC=only(numCols,/mark|score|percent|result/)||only(numCols,/sale|revenue|salary|income/)||only(numCols,/amount|total/)||(numCols.length===1?numCols[0]:only(numCols,/price|cost/));
  /* a column named in a bit of text */
  function named(t,list){t=" "+norm(t)+" ";var best=null,at=-1;
    list.forEach(function(c){if(!c.n)return;[c.n,c.n+"s",c.n.replace(/s$/,"")].forEach(function(v){var i=t.lastIndexOf(" "+v+" ");if(i>at){at=i;best=c}})});
    if(best)return best;
    var SY=[[/ (?:scor\w*|marks?|points?) /,/mark|score|point|result/],[/ (?:sales?|sold|sell|selling|revenue) /,/sale|revenue|sold|turnover|amount/],[/ (?:qty|quantity|units?|pieces|stock) /,/qty|quantit|units|stock/],[/ (?:earn\w*|salary|salaries|paid|income|wages?) /,/salary|income|pay|wage/],
      [/ (?:age|aged|years?|old|older|young|younger) /,/\bage\b/],[/ (?:price|priced|cost|costs|rate|cheap\w*|expensive) /,/price|cost|rate|mrp/],[/ (?:spent|spend|expense\w*) /,/spent|expense|cost|amount/],[/ (?:percent\w*) /,/percent/]];
    for(var i=0;i<SY.length;i++)if(SY[i][0].test(t)){var h=list.filter(function(c){return SY[i][1].test(c.n)});if(h.length)return h[0]}
    return null}

  /* ---- dates ---- */
  var dc=dateCols.length?(named(s,dateCols)||dateCols[0]):null;
  if(dc){
    var years={};M.data.forEach(function(r){var x=cell(r,dc);var d=x&&(cellDate(x.raw)||cellDate(x.text));if(d){var y=new Date(d*864e5).getUTCFullYear();years[y]=(years[y]||0)+1}});
    var defY=+Object.keys(years).sort(function(a,b){return years[b]-years[a]})[0]||new Date().getFullYear();
    var D="(\\d{4}-\\d\\d?-\\d\\d?|\\d\\d?[\\/.-]\\d\\d?[\\/.-]\\d{4}|\\d\\d?(?:st|nd|rd|th)?(?: of)? "+MONTH+"\\b(?:,? \\d{4})?|"+MONTH+" \\d\\d?(?:st|nd|rd|th)?\\b(?!\\d)(?:,? \\d{4})?|"+MONTH+"\\b(?:,? \\d{4})?|20\\d\\d)";
    var span=function(t){var m,y,mo;t=t.replace(/(\d)(?:st|nd|rd|th)\b/,"$1").replace(/ of /," ").replace(/,/g,"");
      var d=cellDate(t);if(d!==null)return[d,d,t];
      if((m=/^(\d\d?) ([a-z]+)(?: (\d{4}))?$/.exec(t))){d=day(+(m[3]||defY),MON.indexOf(m[2].slice(0,3)),+m[1]);return[d,d,m[1]+" "+m[2]+" "+(m[3]||defY)]}
      if((m=/^([a-z]+) (\d\d?)(?: (\d{4}))?$/.exec(t))&&+m[2]<=31){d=day(+(m[3]||defY),MON.indexOf(m[1].slice(0,3)),+m[2]);return[d,d,m[2]+" "+m[1]+" "+(m[3]||defY)]}
      if((m=/^([a-z]+)(?: (\d{4}))?$/.exec(t))){mo=MON.indexOf(m[1].slice(0,3));y=+(m[2]||defY);return[day(y,mo,1),day(y,mo+1,1)-1,m[1]+" "+y]}
      return[day(+t,0,1),day(+t,11,31),t]};
    var dv=function(r){var x=cell(r,dc);return x?(cellDate(x.raw)!==null?cellDate(x.raw):cellDate(x.text)):null};
    var dadd=function(label,lo,hi){add(dc,dc.name+" "+label,function(r){var d=dv(r);return d!==null&&d>=lo&&d<=hi})};
    eat(/ (?:(?:in|during|of|for) )?q([1-4])(?: (20\d\d))?(?= )/g,function(m,n,y){if(mine["q"+n])return false;y=+(y||defY);dadd("in Q"+n+" "+y,day(y,(n-1)*3,1),day(y,n*3,1)-1)});
    eat(new RegExp(" (?:between|from) "+D+" (?:and|to|till|until|-) "+D+"(?= )","g"),function(m,a,b){var x=span(a),y=span(b);dadd("from "+x[2]+" to "+y[2],x[0],y[1])});
    eat(new RegExp(" (after|before|since|until|till|upto|up to|on or after|on or before) "+D+"(?= )","g"),function(m,w,a){var x=span(a);
      if(w==="after")dadd("after "+x[2],x[1]+1,1e9);else if(w==="before")dadd("before "+x[2],-1e9,x[0]-1);else if(w==="since"||w==="on or after")dadd("since "+x[2],x[0],1e9);else dadd("up to "+x[2],-1e9,x[1])});
    eat(new RegExp(" (?:(?:in|during|on|of) (?:the month of )?)?"+D+"(?: (?:me|mein|te|e))?(?= )","g"),function(m,a){
      if(/^\d{4}$/.test(a)&&!/ (?:in|during|on|of) /.test(m))return false;if(a==="may"&&!/ (?:in|during|of) /.test(m))return false;var x=span(a);dadd("in "+x[2],x[0],x[1])})}

  /* ---- text starts / ends / contains ---- */
  eat(/ (?:(?:whose )?([a-z ]+?) )??(start(?:s|ing)?|begin(?:s|ning)?|end(?:s|ing)?|contain(?:s|ing)?) (?:with |by |in )?(?:the )?(?:letters? )?["']?([a-z0-9]+)["']?(?= )/,function(m,before,op,v){
    var col=named(before||"",textCols)||labelC,k=op.charAt(0);
    add(col,col.name+(k==="e"?" ends with ":k==="c"?" contains ":" starts with ")+"“"+v+"”",function(r){var t=txt(r,col).toLowerCase();return k==="e"?t.slice(-v.length)===v:k==="c"?t.indexOf(v)>=0:t.indexOf(v)===0});
    return before&&!named(before,textCols)?before:""});

  /* ---- blank cells ---- */
  C.forEach(function(c){if(!c.n)return;var n="(?:"+reEsc(c.n)+"s?|"+reEsc(c.n.replace(/s$/,""))+")";
    eat(new RegExp(" (?:(?:with|have|has|having) )?(?:no|without|missing|blank|empty) "+n+"(?= )| "+n+" (?:is |are )?(?:blank|empty|missing|not (?:filled|given|entered))(?= )","g"),function(){add(c,c.name+" is blank",function(r){return txt(r,c)===""})})});

  /* ---- average comparison ---- */
  eat(/ (above|over|more than|greater than|higher than|below|under|less than|lower than) (?:the )?(?:class |overall )?average(?: (?=[a-z])|(?= ))/g,function(m,op){
    var col=named(s,numCols)||mainC;if(!col){problems.push("which column's average");return}
    var v=M.data.map(function(r){return num(r,col)}).filter(function(x){return x!==null}),av=v.reduce(function(a,b){return a+b},0)/v.length,hi=/above|over|more|greater|higher/.test(op);
    add(col,col.name+(hi?" above":" below")+" average ("+R(+av.toFixed(2))+")",function(r){var x=num(r,col);return x!==null&&(hi?x>av:x<av)})});

  /* ---- numbers ---- */
  var OPS={">":/^(?:above|over|more than|greater than|higher than|exceeding|exceeds?|older than|>)$/,"<":/^(?:below|under|less than|lower than|fewer than|younger than|cheaper than|<)$/,">=":/^(?:at least|minimum|min|not less than|>=|greater than or equal to|more than or equal to)$/,"<=":/^(?:at most|maximum|max|up to|upto|not more than|within|<=|less than or equal to)$/,"=":/^(?:exactly|equal to|equals|=|of exactly|aged)$/,"!=":/^(?:not equal to|!=)$/};
  var OPW="greater than or equal to|more than or equal to|less than or equal to|not equal to|not less than|not more than|at least|at most|more than|greater than|higher than|less than|lower than|fewer than|older than|younger than|cheaper than|equal to|equals|exactly|aged|above|over|below|under|exceeding|exceeds|exceed|within|upto|up to|>=|<=|!=|>|<|=";
  function numCond(op,a,b,hint,at){
    var before=s.slice(0,at).split(/ (?:and|or|but|who|whose|that|with|where|having|in|from) /).pop();
    var col=/older|younger|aged/.test(hint)?only(numCols,/\bage\b/):null;
    col=col||named(before,numCols)||named(s.slice(at),numCols)||mainC||named(s,numCols);
    if(!col){problems.push("which column to compare ("+numCols.map(function(c){return c.name}).join(", ")+")");return}
    add(col,col.name+(op==="bt"?" between "+a+" and "+b:" "+op+" "+a),function(r){var x=num(r,col);if(x===null)return false;
      return op==="bt"?x>=Math.min(a,b)&&x<=Math.max(a,b):op===">"?x>a:op==="<"?x<a:op===">="?x>=a:op==="<="?x<=a:op==="!="?x!==a:x===a})}
  eat(new RegExp(" (?:between|from) "+NUM+" (?:and|to|-) "+NUM+"(?= )","g"),function(m,a,b){numCond("bt",+a,+b,m,arguments[arguments.length-2])});
  eat(new RegExp(" (?:is |are )?"+NUM+" (?:or|and) (more|above|over|higher|greater|less|below|under|lower|fewer)(?= )","g"),function(m,a,w){numCond(/more|above|over|higher|greater/.test(w)?">=":"<=",+a,0,m,arguments[arguments.length-2])});
  eat(new RegExp(" (not )?("+OPW+") ?"+NUM+"(?: (?:years?(?: old)?|rupees|rs))?(?= )","g"),function(m,not,w,a){var op;Object.keys(OPS).forEach(function(k){if(OPS[k].test(w))op=k});if(!op)return false;
    if(not)op={">":"<=","<":">=",">=":"<","<=":">","=":"!=","!=":"="}[op];numCond(op,+a,0,w,arguments[arguments.length-2])});

  /* ---- pass / fail ---- */
  eat(/ (passed|pass|failed|fail)(?= )/,function(m,w){
    var pass=w.charAt(0)==="p",st=textCols.filter(function(c){return Object.keys(c.vals).some(function(k){return/^(?:pass|fail)(?:ed)?$/.test(k)})})[0];
    if(st){add(st,st.name+(pass?" is Pass":" is Fail"),function(r){return new RegExp(pass?"^pass":"^fail","i").test(txt(r,st))});return}
    var col=only(numCols,/mark|score|percent|result/);if(!col)return false;var p=typeof window.amiyoPassPct==="number"?window.amiyoPassPct:40;
    add(col,col.name+(pass?" ≥ ":" < ")+p+" (pass mark)",function(r){var x=num(r,col);return x!==null&&(pass?x>=p:x<p)})});

  /* ---- values that are in the sheet ---- */
  var found=[],ents=M._ccEnts;
  if(!ents){
    ents=[];
    textCols.forEach(function(c){Object.keys(c.vals).forEach(function(k){ents.push({c:c,k:k,v:c.vals[k],forms:[k,k+"s",k+"es"],cn:reEsc(c.n)})});
      var g=/gender|sex/.test(c.n);if(g)Object.keys(c.vals).forEach(function(k){var f=/^(?:f|female|girl|woman)$/.test(k)?["girls","girl","females","female","women","woman","ladies","ladki","ladkiyan","meye","meyera"]:/^(?:m|male|boy|man)$/.test(k)?["boys","boy","males","male","men","man","ladke","ladka","chele","chhele"]:null;
        if(f)ents.push({c:c,k:k,v:c.vals[k],forms:f,cn:reEsc(c.n)})})});
    ents.sort(function(a,b){return b.k.length-a.k.length});
    ents=ents.filter(function(e){return !C.some(function(c){return c.n===e.k})});
    M._ccEnts=ents;
  }
  ents.forEach(function(e){
    e.forms.forEach(function(form){
      if(s.indexOf(form)<0)return;
      var cn=e.cn,needName=form.length<2||/^(?:a|i|in|on|of|is|to|no|me|all|or|and|the)$/.test(form);
      var re=new RegExp(" (?:(not|except|excluding|other than|without|besides) (?:(?:in|from|a|an|the|of) )*)?(?:(?:the )?"+cn+" (?:is |of )?)"+(needName?"":"?")+"(?:(not) )?"+reEsc(form)+"(?: "+cn+")?(?= )","g");
      eat(re,function(m,n1,n2){var gm=/gender|sex/.test(e.c.n)?(/^(?:f|female|girl|woman)$/.test(e.k)?/^(?:f|female|girl|woman)$/:/^(?:m|male|boy|man)$/.test(e.k)?/^(?:m|male|boy|man)$/:null):null;if(gm)Object.keys(e.c.vals).forEach(function(k2){if(k2!==e.k&&gm.test(k2))found.push({c:e.c,k:k2,v:e.c.vals[k2],neg:!!(n1||n2)})});found.push({c:e.c,k:e.k,v:e.v,neg:!!(n1||n2)});return"\u00a7"+(found.length-1)+"\u00a7"})})});
  /* "not from Delhi or Mumbai": the "not" covers both */
  for(var again=true;again;){again=false;s.replace(/\u00a7(\d+)\u00a7\s+(?:or|nor|and)\s+(?:(?:from|in)\s+)?(?=\u00a7(\d+)\u00a7)/g,function(m,a,b){if(found[a].neg&&!found[b].neg){found[b].neg=true;again=true}return m})}
  s=s.replace(/\u00a7\d+\u00a7/g," ");
  /* "not in Delhi or Mumbai" */
  var byCol={};found.forEach(function(f){var k=f.c.c+(f.neg?"n":"y");(byCol[k]=byCol[k]||[]).push(f)});
  Object.keys(byCol).forEach(function(k){var L=byCol[k],c=L[0].c,neg=L[0].neg,keys=L.map(function(f){return f.k}),vs=L.map(function(f){return f.v}).filter(function(v,i,a){return a.indexOf(v)===i});
    add(c,c.name+(neg?" is not ":" is ")+vs.join(" or "),function(r){var h=keys.indexOf(norm(txt(r,c)))>=0;return neg?!h:h})});

  /* ---- what is being asked ---- */
  var all=words(q,mine),said=/ (?:average|mean|median|highest|maximum|max|lowest|minimum|min|total|sum|how many|count|who|which|list|show) /.test(all),nowCol=null;
  if(follow){
    nowCol=named(s,numCols);
    if(!conds.length&&!said&&!nowCol)return null;
    var mineCols=conds.map(function(c){return c.col.c});
    conds=follow.conds.filter(function(c){return mineCols.indexOf(c.col.c)<0}).concat(conds);
    if(!said)all=" "+follow.kind+" ";
    nowCol=nowCol||follow.col}
  var stat=/ (?:average|mean) /.test(all)&&!/(?:above|below|over|under|than) (?:the )?average/.test(all)?"average":/ median /.test(all)?"median":/ (?:highest|maximum|max|top|most|greatest|best) /.test(all)?"max":/ (?:lowest|minimum|min|least|smallest|worst) /.test(all)?"min":/ (?:total|sum) | how much /.test(all)?"sum":null;
  if(/ (?:at least|at most|minimum \d|maximum \d)/.test(all)&&/^(?:max|min)$/.test(stat||"")&&!/ (?:highest|lowest) /.test(all))stat=null;
  var pct=/ (?:percentage|percent|what %) (?:of )?/.test(all)&&!only(numCols,/percent/),count=/ how many | count | number of /.test(all),who=/ (?:who|whom|which|list|show|names?) /.test(all);
  if(!conds.length&&!problems.length&&!follow){
    /* a place or value that is not in the sheet must not silently become "everything" */
    var odd=/ how many (?:[a-z]+ )?(?:are|is) ([a-z]{3,}) $/.exec(s);
    if(odd&&!stop[odd[1]]&&!mine[odd[1]]&&!named(odd[1],C)&&!/^(?:blank|empty|unique|different|duplicated?|missing|filled|left|total|numbers?|text)$/.test(odd[1]))return"Nothing in this sheet is called “"+odd[1]+"”, so I can't count that. Headings: "+C.map(function(c){return c.name}).join(", ")+".";
    var u=/ (?:in|from) (?:the )?([a-z][a-z0-9]+)(?= )/.exec(s);
    if(u&&(stat||count||who)&&!stop[u[1]]&&!mine[u[1]]&&!named(u[1],C)&&!/^(?:column|row|rows|sheet|data|table|list|total|order|ascending|descending|detail|short|words|hindi|bengali|english)$/.test(u[1])){
      var t=textCols.filter(function(c){return c!==labelC&&Object.keys(c.vals).length<=12});
      return"I couldn't find “"+u[1]+"” anywhere in this sheet, so there are no matching rows."+(t.length?"\n"+t.map(function(c){return c.name+": "+Object.keys(c.vals).map(function(k){return c.vals[k]}).join(", ")}).join("\n"):"")}
    return null}
  var left=norm(s).split(" ").filter(function(w){return w&&!stop[w]&&!mine[w]&&!/^(?:or|not|no|whose|between|than|percentage)$/.test(w)&&!named(w,C)});
  if(problems.length)return"Tell me "+problems[0]+". For example: how many have "+(numCols[0]?numCols[0].name:"Marks")+" above 40.";
  if(left.length)return"I understood “"+conds.map(function(c){return c.label}).join(" and ")+"” but not “"+left.join(" ")+"”, so I'm not going to guess.\nTry saying that part with a column name or a value from your sheet.";

  function keep(col){last={conds:conds,col:col||nowCol,kind:pct?"percentage":count?"how many":stat==="max"?"highest":stat==="min"?"lowest":stat==="sum"?"total":stat||"list"}}
  keep(null);
  var rows=M.data.filter(function(r){return conds.every(function(c){return c.f(r)})}),label=conds.map(function(c){return c.label}).join(" and "),N=M.data.length;
  if(ext)return{rows:rows,label:label,N:N};
  /* which column the answer is about */
  var plain=" "+norm(q)+" ",asked=textCols.filter(function(c){return new RegExp("(?:which|what|list|show|names? of)(?: all)?(?: the)? "+reEsc(c.n)+"s? ").test(plain)})[0];
  var out=asked||labelC,uniq={};M.data.forEach(function(r){uniq[txt(r,out)]=1});
  function who1(r){var t=txt(r,out)||"Row "+r;return!asked&&Object.keys(uniq).length<N&&out.c!==C[0].c&&C[0].type==="text"?txt(r,C[0])+" "+t:t}
  function names(list){var n=list.map(who1);return n.length?"\n• "+n.slice(0,12).join(", ")+(n.length>12?" … and "+(n.length-12)+" more":""):""}
  if(pct)return R(+(rows.length/N*100).toFixed(1))+"% of rows ("+rows.length+" of "+N+") have "+label+"."+names(rows);
  if(count)return rows.length+" row"+(rows.length===1?"":"s")+" where "+label+" (out of "+N+")."+names(rows);
  if(!rows.length)return"No rows match: "+label+".";
  var rest=norm(all);conds.forEach(function(c){rest=rest.replace(new RegExp("\\b"+reEsc(c.col.n)+"\\b(?= (?:above|below|over|under|more|less|greater|at))","g")," ")});
  var after=/ (?:total|sum|average|mean|median|highest|lowest|maximum|minimum)(?: of)?(?: the)? ([a-z0-9]+(?: [a-z0-9]+)?)/.exec(all),sc=after?named(after[1].split(" ")[0],numCols)||named(after[1],numCols):null;
  if(!sc){var r2=rest;conds.forEach(function(c){r2=r2.replace(new RegExp("\\b"+reEsc(c.col.n)+"\\b (?:is |are )?(?=above|below|over|under|more|less|greater|at )","g")," ")});sc=named(r2,numCols)}
  if(follow&&!sc)sc=nowCol;
  if(!stat&&sc&&!who&&!follow)stat="sum";
  if(!stat&&/ (?:sell|sold) /.test(all)&&!who)stat="sum";
  if(stat){
    sc=sc||nowCol||mainC;keep(sc);if(!sc)return"Which column should I use: "+numCols.map(function(c){return c.name}).join(", ")+"?";
    var v=rows.map(function(r){return num(r,sc)}).filter(function(x){return x!==null});
    if(!v.length)return sc.name+" has no numbers where "+label+".";
    var sum=v.reduce(function(a,b){return a+b},0),sorted=v.slice().sort(function(a,b){return a-b}),h=v.length>>1;
    var val=stat==="sum"?sum:stat==="average"?sum/v.length:stat==="max"?sorted[v.length-1]:stat==="min"?sorted[0]:v.length%2?sorted[h]:(sorted[h-1]+sorted[h])/2;
    val=R(+val.toFixed(4));
    if(stat==="max"||stat==="min"){var w=rows.filter(function(r){return num(r,sc)===val});try{A().select(sc.L+w[0])}catch(e){}
      return(stat==="max"?"Highest ":"Lowest ")+sc.name+" where "+label+": "+val+" — "+w.map(who1).join(", ")+" (row "+w.join(", ")+")."}
    return{sum:"Total ",average:"Average ",median:"Median "}[stat]+sc.name+" where "+label+": "+val+"\nFrom "+v.length+" of "+N+" rows."}
  var shown=conds.map(function(c){return c.col}).filter(function(c,i,a){return c.c!==out.c&&a.indexOf(c)===i});
  try{A().select(out.L+rows[0])}catch(e){}
  return rows.length+" row"+(rows.length===1?"":"s")+" where "+label+":\n"+rows.slice(0,15).map(function(r){var d=shown.map(function(c){return c.name+" "+(txt(r,c)||"(blank)")}).join(", ");return"• "+who1(r)+(d?" — "+d:"")+" (row "+r+")"}).join("\n")+(rows.length>15?"\n… and "+(rows.length-15)+" more":"")}

function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification)return false;
  var q=i.value.trim(),r;try{r=answer(q)}catch(e){console.error("CosmosCond",e);return false}
  if(!r){if(!FU.test(q))last=null;return false}
  window.amiyoPendingIdClarification=null;
  try{window.CosmosFollow&&window.CosmosFollow.remember(q)}catch(e){}
  window.CosmosSheet.bubble("You",q);i.value="";window.CosmosSheet.bubble("COSMOS",r);return true}
addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosCond={answer:answer,reset:function(){last=null}};
})();
