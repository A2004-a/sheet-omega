/* === COSMOS Brain Steps 01-12 (Memoized) === */

/* script[245] #cosmos-brain-step01 (orig L9162) */
/* Step 1: everyday wording. "show me everybody who lives in Delhi", "everyone except Sales", "who doesn't live in Pune" */
(function(){var B=window.CB,A=window.AmiyoApp;if(!B||!A)return;
var F=B.F={};
F.one=function(w){return w.length>3?w.replace(/ies$/,"y").replace(/(ss|sh|ch|x)es$/,"$1").replace(/([^su])s$/,"$1"):w};
F.words=function(s){return String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/n't\b/g," not").replace(/\b(who|what|where|that|it|there)'s\b/g,"$1 is").replace(/'s\b/g,"").replace(/%/g," percent ").replace(/>=|≥/g," atleast ").replace(/<=|≤/g," atmost ").replace(/>/g," above ").replace(/</g," below ").replace(/(\d),(?=\d{3}\b)/g,"$1").replace(/(\d)\s*k\b/g,function(m,a){return a+"000"}).split(/[^a-z0-9.ऀ-৿]+/).map(function(w){return w.replace(/^\.+|\.+$/g,"")}).filter(Boolean)};
var _nfUS=typeof Intl!=="undefined"?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}):null;F.fmt=function(n){var x=Math.round(n*100)/100;return _nfUS?_nfUS.format(x):x.toLocaleString("en-US")};
var FILL="a an the of in on at to for from with by and or is are was were am be been do does did can could would will you u me my our us i we please pls plz kindly hey hi ok okay so cosmos show list give get find display tell see want need know all any every each everyone everybody anyone anybody someone people person persons student students employee employees staff member members kid kids child children record records row rows entry entries item items one ones who whom whose which what that those these them they there here their his her have has had having got live lives living stay stays staying based belong belongs work works working just only also now currently data sheet table us this sir bro yaar than everything value values detail details name names many much out".split(" ");
F.FILL={};FILL.forEach(function(w){F.FILL[w]=1});
var SYN={salary:"salaries pay paid earn earns earning earnings income wage wages ctc",marks:"mark score scores scored scoring",score:"marks mark scores scored",city:"cities town location place",department:"departments dept depts team teams",gender:"sex",joined:"join joins joining hired hire started",price:"prices rate cost costs priced",qty:"quantity quantities",quantity:"qty"};
/* the table: remembers the data sheet so questions still work after a chart or report sheet is opened */
var _readCache={};
F.read=function(name){var wb=A.workbook,s=wb.sheets[name];if(!s)return null;var active=wb.active,dv=window.__amiyoDataVer||0,ckLen=Object.keys(s.cells).length;var ce=_readCache[name];if(ce&&ce.cells===s.cells&&ce.ver===dv&&ce.ckLen===ckLen&&ce.active===active)return ce.res;
 var cells=s.cells,rows={},maxR=0,maxC=0;
 Object.keys(cells).forEach(function(id){var m=/^([A-Z]+)(\d+)$/.exec(id);if(!m||cells[id].raw===""||cells[id].raw==null)return;var c=0;for(var i=0;i<m[1].length;i++)c=c*26+m[1].charCodeAt(i)-64;var r=+m[2];(rows[r]=rows[r]||{})[c]={id:id,raw:String(cells[id].raw)};if(r>maxR)maxR=r;if(c>maxC)maxC=c});
 var hr=0,r;for(r=1;r<=Math.min(maxR,15);r++){var k=Object.keys(rows[r]||{});if(k.length>=2&&k.every(function(c){return isNaN(Number(rows[r][c].raw))&&rows[r][c].raw.charAt(0)!=="="})&&rows[r+1]){hr=r;break}}
 if(!hr)return null;
 var cols=Object.keys(rows[hr]).map(Number).sort(function(a,b){return a-b}).map(function(c){var n=rows[hr][c].raw.trim();return{c:c,L:rows[hr][c].id.replace(/\d+/,""),name:n,key:F.words(n).map(F.one).join(" ")}});
 var data=[];for(r=hr+1;r<=maxR;r++){var v={},any=false,first=rows[r]&&rows[r][cols[0].c];
  if(first&&/^\s*(grand\s*|sub\s*)?(total|average)s?\s*:?\s*$/i.test(first.raw))break;
  cols.forEach(function(x){var cell=rows[r]&&rows[r][x.c],t="";if(cell){t=cell.raw.charAt(0)==="="&&name===active?String(A.text(cell.id)):cell.raw}t=t.trim();if(t)any=true;
   var num=t.replace(/^[$₹€£]\s*/,"").replace(/,/g,""),n=/^-?\d*\.?\d+$/.test(num)?+num:null,d=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(t);
   v[x.c]={t:t,n:n,d:d?Date.UTC(+d[1],d[2]-1,+d[3]):null}});
  if(any)data.push({r:r,v:v})}
 if(!data.length)return null;
 cols.forEach(function(x){var n=0,d=0,t=0;data.forEach(function(w){var y=w.v[x.c];if(!y.t)return;t++;if(y.n!==null)n++;if(y.d!==null)d++});x.type=!t?"empty":d/t>.7?"date":n/t>.7?"num":"text"});
 var label=cols.filter(function(x){return /\bname\b|student|employee|item|product|title/.test(x.key)&&x.type==="text"})[0]||cols.filter(function(x){return x.type==="text"})[0]||cols[0];
 var res={sheet:name,hr:hr,cols:cols,rows:data,label:label};_readCache[name]={cells:s.cells,ver:dv,ckLen:ckLen,active:active,res:res};return res};
F.model=function(){var wb=A.workbook,cur=F.read(wb.active);
 var generated=/^(chart data|cosmos report|dashboard)/i.test(wb.active);
 if(cur&&!generated){B.ctx.dataSheet=wb.active;return cur}
 var d=B.ctx.dataSheet&&F.read(B.ctx.dataSheet);return d||cur};
F.goData=function(M){if(A.workbook.active===M.sheet)return true;var t=[].slice.call(document.querySelectorAll(".sheet-tab")).filter(function(x){var s=x.querySelector("span");return(s?s.textContent:x.textContent).trim()===M.sheet})[0];if(t)t.click();return A.workbook.active===M.sheet};
F.col=function(M,re){return M.cols.filter(function(x){return re.test(x.key)})[0]};
F.say=function(M,row){return row.v[M.label.c].t||("row "+row.r)};
/* break a question into columns, values and leftover words */
F.parse=function(M,q){var w=F.words(q),P={w:w,used:w.map(function(){return false}),cols:[],vals:[],conds:[]};
 P.text=" "+w.join(" ")+" ";
 P.take=function(re){var hit=null;for(var i=0;i<w.length;i++)if(!P.used[i]&&re.test(w[i])){P.used[i]=true;if(!hit)hit=w[i]}return hit};
 P.phrase=function(str){var p=str.split(" ");for(var i=0;i+p.length<=w.length;i++){var ok=p.every(function(x,j){return!P.used[i+j]&&(w[i+j]===x||F.one(w[i+j])===F.one(x))});if(ok){for(var j=0;j<p.length;j++)P.used[i+j]=true;return i}}return -1};
 /* "it" is the IT department only when it is written that way, otherwise it is just the word "it" */
 var isIT=/\bIT\b/.test(q)||/\b(in|of|for|and|or|vs|compare|from|except|not)\s+it\b/i.test(q)||/\bit\s+(department|dept|team|salar|and|or|vs|employees|people|staff)/i.test(q);if(!isIT)w.forEach(function(x,i){if(x==="it")P.used[i]=true});
 /* values written in the question, longest first (cached per M) */
 var qSet={};for(var qi=0;qi<w.length;qi++){qSet[w[qi]]=1;qSet[F.one(w[qi])]=1}
 if(!M._allIdx){
  var base=[];M.cols.forEach(function(c){if(c.type!=="text")return;var seen={};M.rows.forEach(function(r){var t=r.v[c.c].t;if(!t||seen[t.toLowerCase()])return;seen[t.toLowerCase()]=1;var ws=F.words(t),k=ws.join(" ");if(k&&!(k.length<2)&&!F.FILL[k]){var w1=ws.map(F.one);base.push({col:c,k:k,v:t,ws:w1,isIt:(k==="it")})}})});
  var G=F.col(M,/gender|sex/);if(G)[["m","male","boys boy males male men man gents"],["f","female","girls girl females female women woman ladies lady"]].forEach(function(g){var real="";for(var ri=0;ri<M.rows.length;ri++){var t=M.rows[ri].v[G.c].t,x=t.toLowerCase();if(x===g[0]||x===g[1]){real=t;break}}if(real)g[2].split(" ").forEach(function(k){base.push({col:G,k:k,v:real,ws:[F.one(k)],isIt:false})})});
  base.sort(function(a,b){return b.k.length-a.k.length});M._allIdx=base;
 }
 var all=M._allIdx;
 all.forEach(function(a){if(a.isIt&&!isIT)return;var hit=true;for(var ai=0;ai<a.ws.length;ai++){if(!qSet[a.ws[ai]]){hit=false;break}}if(!hit)return;var i=P.phrase(a.k);if(i<0)return;
  var neg=false;for(var j=i-1;j>=0&&j>=i-5;j--){if(/^(not|except|excluding|besides|without|but|other|outside|non)$/.test(w[j])){neg=true;P.used[j]=true;break}if(!/^(in|from|than|for|of|the|live|lives|living|stay|stays|based|work|works|is|are|do|does)$/.test(w[j]))break}
  if(!P.vals.some(function(v){return v.col===a.col&&v.v.toLowerCase()===a.v.toLowerCase()}))P.vals.push({col:a.col,v:a.v,neg:neg,at:i})});
 P.vals.sort(function(a,b){return a.at-b.at});
 /* "not from Delhi or Pune": the "not" covers the whole list */
 for(var k=1;k<P.vals.length;k++){var x=P.vals[k-1],y=P.vals[k];if(x.neg&&!y.neg&&x.col===y.col&&w.slice(x.at+1,y.at).every(function(t,j){return t==="or"||t==="and"||t==="nor"||P.used[x.at+1+j]}))y.neg=true}
 /* column names and their everyday words */
 M.cols.forEach(function(c){var i=P.phrase(c.key);var alt=(SYN[c.key]||"").split(" ");c.key.split(" ").forEach(function(k){if(SYN[k]&&k!==c.key)alt=alt.concat(SYN[k].split(" "))});
  var hit=i>=0;alt.forEach(function(a){if(a&&P.phrase(a)>=0)hit=true});if(hit)P.cols.push(c)});
 P.left=function(extra){return w.filter(function(x,i){return!P.used[i]&&!F.FILL[x]&&!(extra&&extra.test(x))})};
 return P};
/* values in one column are alternatives; different columns narrow each other; "not"/"except" removes */
F.filter=function(M,P,rows){var by={},no=[];P.vals.forEach(function(v){if(v.neg)no.push(v);else(by[v.col.c]=by[v.col.c]||[]).push(v)});
 var same=function(r,v){return r.v[v.col.c].t.toLowerCase()===v.v.toLowerCase()};
 return(rows||M.rows).filter(function(r){return Object.keys(by).every(function(k){return by[k].some(function(v){return same(r,v)})})&&!no.some(function(v){return same(r,v)})&&P.conds.every(function(c){return c.f(r)})})};
F.why=function(P){var out=[],by={};P.vals.forEach(function(v){var k=v.col.name+(v.neg?" is not ":" is ");(by[k]=by[k]||[]).push(v.v)});for(var k in by)out.push(k+by[k].join(/not/.test(k)?" or ":" or "));P.conds.forEach(function(c){out.push(c.say)});return out.join(" and ")};
F.list=function(M,rows,cols){var L=rows.slice(0,25).map(function(r){var extra=(cols||[]).filter(function(c){return c!==M.label}).map(function(c){var y=r.v[c.c];return c.name+" "+(y.n!==null?F.fmt(y.n):y.t||"—")});return"• "+F.say(M,r)+(extra.length?" — "+extra.join(", "):"")}).join("\n");return L+(rows.length>25?"\n… and "+(rows.length-25)+" more":"")};
B.run=function(q){for(var i=0;i<B.pre.length;i++)q=B.pre[i](q)||q;var M=F.model();if(!M)return;
 if(/^(chart data|cosmos report)/i.test(A.workbook.active))F.goData(M); /* carry on working on your data, not on the chart or report sheet */
 var hs=B.h.slice().sort(function(a,b){return a.p-b.p});for(var n=0;n<hs.length;n++){var r=hs[n].f(M,F.parse(M,q),q);if(r)return r}};
B.add=function(p,f){B.h.push({p:p,f:f})};
F.EDIT=/^(add|delete|remove|drop|set|change|update|rename|sort|order|arrange|highlight|colour|color|paint|make|create|build|insert|move|clear|replace|fill|freeze|hide|filter|increase|decrease|reduce|raise|cut|bonus|hike|chart|graph|plot|export|print|merge|copy|undo|redo|bold)$/;
F.editing=function(P){return P.w.slice(0,4).some(function(x){return F.EDIT.test(x)})};
/* plain "show / count these rows" */
B.add(80,function(M,P){if(F.editing(P)||/^ (can you |please )?(show|display) (me )?only /.test(P.text)||/ only$/.test(P.text.trimEnd()))return;var count=/ (how many|number of|count) /.test(P.text),ask=count||/^ (can |could |please |pls |hey |ok |cosmos )*(you )?(please )?(show|list|give|find|get|display|who|which|names?|tell|is there|are there|what (is|are) (the )?names?)\b/.test(P.text)||/ (everyone|everybody) /.test(P.text);
 if(!ask||!(P.vals.length||P.conds.length))return;P.take(/^(count|number|how)$/);
 var wanted=P.cols.filter(function(c){return!P.vals.some(function(v){return v.col===c})});
 if(P.left(/^(not|except|excluding|besides|without|other|outside|non|but)$/).length)return;
 var rows=F.filter(M,P),why=F.why(P);
 if(count)return rows.length+" of "+M.rows.length+" rows where "+why+".";
 if(!rows.length)return"Nobody found where "+why+".";
 return rows.length+(rows.length>1?" rows":" row")+" where "+why+":\n"+F.list(M,rows,wanted)});
/* "list all cities", "what departments are there" */
B.add(70,function(M,P){if(F.editing(P)||P.vals.length||P.cols.length!==1)return;var c=P.cols[0];if(c.type!=="text"||c===M.label)return;
 var many=P.take(/^(different|unique|distinct)$/);
 if(!(/^ (list|show|give|which|what|how many|tell|name)\b/.test(P.text))||P.left(/^(how|different|unique|distinct|available|listed|total|name)$/).length)return;
 if(!many&&!/ (all|are there|list|how many) /.test(P.text))return;
 var n={},o=[];M.rows.forEach(function(r){var t=r.v[c.c].t;if(!t)return;if(!n[t]){n[t]=0;o.push(t)}n[t]++});
 return o.length+" different "+c.name+" values:\n"+o.map(function(t){return"• "+t+" ("+n[t]+")"}).join("\n")});
})();

/* script[246] #cosmos-brain-step02 (orig L9247) */
/* Step 2: dates. "who joined first", "newest employee", "who joined in 2023 / before March 2024", "how long has Vikram been here", "which month did most join" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var MON="january february march april may june july august september october november december".split(" ");
var day=function(t){var d=new Date(t);return d.getUTCDate()+" "+MON[d.getUTCMonth()].slice(0,3).replace(/^./,function(c){return c.toUpperCase()})+" "+d.getUTCFullYear()};
var cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
function span(a,b){var x=new Date(a),y=new Date(b),m=(y.getUTCFullYear()-x.getUTCFullYear())*12+y.getUTCMonth()-x.getUTCMonth()-(y.getUTCDate()<x.getUTCDate()?1:0),Y=Math.floor(m/12),r=m%12;return(Y?Y+" year"+(Y>1?"s":""):"")+(Y&&r?" ":"")+(r||!Y?r+" month"+(r===1?"":"s"):"")}
F.dateCol=function(M,P){var d=M.cols.filter(function(c){return c.type==="date"});return P.cols.filter(function(c){return c.type==="date"})[0]||d[0]};
/* date limits become filters so every later question type can use them */
F.dates=function(M,P){var dc=F.dateCol(M,P);if(!dc)return;var w=P.w;
 for(var i=0;i<w.length;i++){if(P.used[i])continue;var mo=-1;MON.forEach(function(m,k){if(w[i]===m||(w[i]===m.slice(0,3)&&m!=="may")||(m==="september"&&w[i]==="sept"))mo=k});
  var yi=mo>=0?i+1:i,yr=/^(19|20)\d\d$/.test(w[yi]||"")&&!P.used[yi]?+w[yi]:null;if(mo<0&&yr===null)continue;
  var rel="in",j=i-1;while(j>=0&&/^(the|month|year|of)$/.test(w[j]))j--;
  if(j>=0&&/^(before|after|since|in|during|until|till)$/.test(w[j])){rel=w[j];P.used[j]=true}else if(mo>=0&&yr===null&&!(j>=0&&/^join/.test(w[j])))continue;
  if(j>=0&&/^(above|below|over|under|than|atleast|atmost)$/.test(w[j]))continue;
  if(!/^(before|after|since|in|during|until|till)$/.test(rel))continue;
  if(mo<0&&!(/^(before|after|since|in|during|until|till)$/.test(w[i-1]||"")))continue;
  P.used[i]=true;if(yr!==null)P.used[yi]=true;
  (function(mo,yr,rel){var say=cap(rel)+" "+(mo>=0?cap(MON[mo])+(yr?" ":""):"")+(yr||"");
   var lo=yr!==null?Date.UTC(yr,mo>=0?mo:0,1):null,hi=yr!==null?Date.UTC(mo>=0?yr:yr+1,mo>=0?mo+1:0,1):null;
   P.conds.push({col:dc,date:true,say:dc.name+" "+say.charAt(0).toLowerCase()+say.slice(1),f:function(r){var t=r.v[dc.c].d;if(t===null)return false;
    if(yr===null)return rel==="in"||rel==="during"?new Date(t).getUTCMonth()===mo:rel==="before"?new Date(t).getUTCMonth()<mo:new Date(t).getUTCMonth()>mo;
    return rel==="before"?t<lo:rel==="after"?t>=hi:rel==="since"?t>=lo:rel==="until"||rel==="till"?t<hi:t>=lo&&t<hi}})})(mo,yr,rel);
  i=yi}};
var base=F.parse;F.parse=function(M,q){var P=base(M,q);F.dates(M,P);return P};
B.add(30,function(M,P){if(F.editing(P))return;var t=P.text,dc=F.dateCol(M,P);if(!dc)return;
 var rows=M.rows.filter(function(r){return r.v[dc.c].d!==null});if(!rows.length)return;
 var T=Date.now();
 /* how long has X been here */
 var named=P.vals.filter(function(v){return v.col===M.label});
 if(named.length&&(/ (how long|experience|tenure|how many years|years of service|since when) /.test(t)||/ when (did|was) .*(join|hired|start)/.test(t))){
  return named.map(function(v){var r=M.rows.filter(function(r){return r.v[M.label.c].t===v.v})[0],d=r.v[dc.c].d;return d===null?v.v+" has no "+dc.name+" date.":v.v+" joined on "+day(d)+" — "+(d<=T?span(d,T)+" ago.":"that date is in the future.")}).join("\n")}
 var about=/ (join|joined|joining|joiner|joiners|hired|hire|newest|latest|recent|recently|oldest|earliest|longest|senior|seniormost|junior|juniormost|newcomer) /.test(t)||P.cols.indexOf(dc)>=0;
 if(!about)return;
 var ignore=/^(join|joined|joining|joiner|joiners|\d{1,2}|hired|hire|date|company|office|here|who|most|recently|first|last|newest|latest|recent|oldest|earliest|longest|senior|seniormost|junior|juniormost|newcomer|new|old|serving|been|when|did|month|year)$/;
 /* which month / year had the most joiners */
 var per=t.match(/ (month|year) /);
 if(per&&/ (most|maximum|max|highest|busiest) /.test(t)){if(P.left(/^(join|joined|joining|hired|date|most|maximum|max|highest|busiest|month|year|did|when)$/).length)return;
  var n={},o=[];F.filter(M,P,rows).forEach(function(r){var d=new Date(r.v[dc.c].d),k=per[1]==="year"?String(d.getUTCFullYear()):cap(MON[d.getUTCMonth()]);if(!n[k]){n[k]=0;o.push(k)}n[k]++});if(!o.length)return;
  o.sort(function(a,b){return n[b]-n[a]});var top=o.filter(function(k){return n[k]===n[o[0]]});
  return(top.length===o.length&&o.length>1?"No single "+per[1]+" stands out: each has "+n[o[0]]+".":top.join(" and ")+" had the most joiners: "+n[o[0]]+".")+"\n"+o.slice(0,12).map(function(k){return"• "+k+": "+n[k]}).join("\n")}
 var early=/ (first|oldest|earliest|longest|senior|seniormost) /.test(t),late=/ (last|newest|latest|recent|recently|junior|juniormost|newcomer) /.test(t)||/ most recent/.test(t);
 if(early!==late){if(P.left(ignore).length)return;
  var set=F.filter(M,P,rows).sort(function(a,b){return early?a.v[dc.c].d-b.v[dc.c].d:b.v[dc.c].d-a.v[dc.c].d});if(!set.length)return"No one matches "+F.why(P)+".";
  var k=1;t.replace(/ (\d{1,2}) /,function(m,x){k=Math.min(+x,set.length)});
  var why=F.why(P);
  if(k===1){var r=set[0],d=r.v[dc.c].d;return F.say(M,r)+(early?" joined first":" joined most recently")+(why?" (among rows where "+why+")":"")+": "+day(d)+" ("+span(d,T)+" ago)."}
  return(early?"First ":"Latest ")+k+" to join"+(why?" where "+why:"")+":\n"+set.slice(0,k).map(function(r,i){return(i+1)+". "+F.say(M,r)+" — "+day(r.v[dc.c].d)}).join("\n")}
 /* who joined in 2023, how many joined before March 2024 */
 if(P.conds.some(function(c){return c.date})){var count=/ (how many|number of|count) /.test(t);P.take(/^(count|number|how)$/);
  if(P.left(ignore).length)return;var s=F.filter(M,P,rows),w=F.why(P);
  if(count)return s.length+" of "+M.rows.length+" where "+w+(s.length?":\n"+F.list(M,s,[dc]):".");
  return s.length?s.length+" where "+w+":\n"+F.list(M,s,[dc]):"No one where "+w+"."}
});
})();

/* script[247] #cosmos-brain-step03 (orig L9303) */
/* Step 3: comparisons and lookups. "compare Asha and Rahul", "compare IT and Sales salary", "salary of Asha and Neha", "where does Priya live", "how far is Asha from the top marks" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var nums=function(M){return M.cols.filter(function(c){return c.type==="num"&&!/\b(id|no|roll|phone|year)\b/.test(c.key)})};
var vals=function(rows,c){return rows.map(function(r){return r.v[c.c].n}).filter(function(n){return n!==null})};
var sum=function(a){return a.reduce(function(s,x){return s+x},0)};
var cell=function(r,c){var y=r.v[c.c];return y.n!==null&&c.type==="num"?F.fmt(y.n):y.t||"—"};
var rowOf=function(M,name){return M.rows.filter(function(r){return r.v[M.label.c].t===name})};
F.nums=nums;F.vals=vals;F.sum=sum;F.cell=cell;
B.add(20,function(M,P){var t=P.text;if(F.editing(P)||/ (chart|graph|plot) /.test(t))return;
 var names=P.vals.filter(function(v){return v.col===M.label&&!v.neg}),others=P.vals.filter(function(v){return v.col!==M.label&&!v.neg});
 var cmp=/ (compare|comparison|vs|versus|difference|differ|better|between) /.test(t)||/ who (is|has|earns|scored|got)? ?.*(more|higher|better|less|lower) .* or /.test(t)||/ who .* or /.test(t)&&names.length===2;
 var want=P.cols.filter(function(c){return c!==M.label});
 var ign=/^(compare|comparison|vs|versus|difference|differ|better|between|who|more|higher|less|lower|much|is|average|total|older|company|than)$/;
 /* two or more people side by side */
 if(cmp&&names.length>=2&&!others.length){if(P.left(ign).length)return;
  var rows=names.map(function(v){return rowOf(M,v.v)[0]}),cs=want.length?want:M.cols.filter(function(c){return c!==M.label&&c.type!=="empty"});
  return names.map(function(v){return v.v}).join(" vs ")+":\n"+cs.map(function(c){var line="• "+c.name+": "+rows.map(function(r){return cell(r,c)}).join(" vs ");
   if(c.type==="num"&&rows.length===2){var a=rows[0].v[c.c].n,b=rows[1].v[c.c].n;if(a!==null&&b!==null)line+=a===b?" (same)":" ("+names[a>b?0:1].v+" is higher by "+F.fmt(Math.abs(a-b))+")"}return line}).join("\n")}
 /* two groups on their numbers: IT and Sales salary */
 if(cmp&&others.length>=2&&!names.length&&others.every(function(v){return v.col===others[0].col})){
  if(P.left(ign).length)return;var ns=want.filter(function(c){return c.type==="num"});if(!ns.length)ns=nums(M);
  var groups=others.map(function(v){return{v:v.v,rows:M.rows.filter(function(r){return r.v[v.col.c].t.toLowerCase()===v.v.toLowerCase()})}});
  var out=[others.map(function(v){return v.v}).join(" vs ")+" ("+groups.map(function(g){return g.rows.length+" rows"}).join(" vs ")+"):"];
  ns.forEach(function(c){var av=groups.map(function(g){var x=vals(g.rows,c);return x.length?sum(x)/x.length:0}),tot=groups.map(function(g){return sum(vals(g.rows,c))}),best=av.indexOf(Math.max.apply(0,av));
   out.push("• Average "+c.name+": "+av.map(F.fmt).join(" vs ")+" → "+groups[best].v+" is higher\n• Total "+c.name+": "+tot.map(F.fmt).join(" vs "))});
  return out.join("\n")}
 /* gap from the top / bottom / average */
 if(names.length===1&&/ (how far|behind|gap|short of|difference from|away from|below the top) /.test(t)){
  var c=want.filter(function(c){return c.type==="num"})[0]||nums(M)[0];if(!c)return;
  if(P.left(/^(how|far|behind|gap|short|difference|away|top|highest|best|topper|average|below|lowest)$/).length)return;
  var me=rowOf(M,names[0].v)[0].v[c.c].n,all=vals(M.rows,c);if(me===null||!all.length)return;
  var avg=/ average /.test(t),target=avg?sum(all)/all.length:/ (lowest|bottom) /.test(t)?Math.min.apply(0,all):Math.max.apply(0,all),label=avg?"average":/ (lowest|bottom) /.test(t)?"lowest":"top";
  var rank=all.filter(function(x){return x>me}).length+1;
  return names[0].v+"'s "+c.name+" is "+F.fmt(me)+", "+(me===target?"exactly the "+label:F.fmt(Math.abs(target-me))+(me<target?" below":" above")+" the "+label)+" ("+F.fmt(target)+"). Rank "+rank+" of "+all.length+"."}
 /* plain lookup of one or more people */
 if(names.length&&!others.length&&!cmp){
  var where=/ where (is|does|do) /.test(t),cols=want.slice();
  if(where&&!cols.length){var loc=F.col(M,/city|town|location|address|place/);if(loc)cols=[loc]}
  if(!cols.length)return;if(P.left(/^(where|what|is|s|tell|info)$/).length)return;
  return names.map(function(v){return rowOf(M,v.v).map(function(r){return v.v+" — "+cols.map(function(c){return c.name+" "+cell(r,c)}).join(", ")}).join("\n")}).join("\n")}
});
})();

/* script[248] #cosmos-brain-step04 (orig L9347) */
/* Step 4: totals and figures in plain words. "how much do we spend on salaries", "total salary of IT and HR together", "average marks of people from Pune who joined after 2022" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
/* number limits: "salary above 40000", "marks between 50 and 80", "earning more than 40k", "who failed", "above average" */
F.limits=function(M,P){var w=P.w,N=F.nums(M);if(!N.length)return;
 var money=F.col(M,/salary|pay|income|wage/),marks=F.col(M,/mark|score/);
 var colFor=function(i){for(var j=i;j>=Math.max(0,i-5);j--){if(/^(earn|earns|earning|earners|paid|salary|salaries|pay)$/.test(w[j])&&money)return money;if(/^(score|scored|scores|marks|mark)$/.test(w[j])&&marks)return marks;var h=N.filter(function(c){return c.key===F.one(w[j])})[0];if(h)return h}var m=P.cols.filter(function(c){return c.type==="num"});return m[0]||(N.length===1?N[0]:null)};
 var add=function(c,op,a,b){var say={gt:" above ",lt:" below ",ge:" at least ",le:" at most ",bt:" between ",eq:" is "}[op];
  P.conds.push({col:c,num:true,say:c.name+say+F.fmt(a)+(op==="bt"?" and "+F.fmt(b):""),f:function(r){var n=r.v[c.c].n;if(n===null)return false;return op==="gt"?n>a:op==="lt"?n<a:op==="ge"?n>=a:op==="le"?n<=a:op==="eq"?n===a:n>=Math.min(a,b)&&n<=Math.max(a,b)}});};
 var free=function(i){return i>=0&&i<w.length&&!P.used[i]},isN=function(i){return free(i)&&/^\d+(\.\d+)?$/.test(w[i])};
 for(var i=0;i<w.length;i++){if(!free(i))continue;var x=w[i],nx=w[i+1],op=null,len=1,c;
  if(x==="between"&&isN(i+1)&&w[i+2]==="and"&&isN(i+3)){c=colFor(i);if(c){add(c,"bt",+w[i+1],+w[i+3]);P.used[i]=P.used[i+1]=P.used[i+2]=P.used[i+3]=true}continue}
  if(/^(above|over)$/.test(x))op="gt";else if(/^(below|under)$/.test(x))op="lt";else if(x==="atleast")op="ge";else if(x==="atmost")op="le";
  else if(/^(more|greater|higher|bigger)$/.test(x)&&nx==="than"){op="gt";len=2}else if(/^(less|lower|fewer|smaller)$/.test(x)&&nx==="than"){op="lt";len=2}
  else if(x==="at"&&nx==="least"){op="ge";len=2}else if(x==="at"&&nx==="most"){op="le";len=2}
  if(op&&/^(average|avg|mean)$/.test(w[i+len]==="the"?w[i+len+1]:w[i+len])){c=colFor(i);if(c){var v=F.vals(M.rows,c),av=F.sum(v)/v.length;add(c,op,av);P.conds[P.conds.length-1].say=c.name+(op==="lt"||op==="le"?" below":" above")+" average ("+F.fmt(av)+")";var end=w[i+len]==="the"?i+len+1:i+len;for(var k=i;k<=end;k++)P.used[k]=true}continue}
  if(op&&isN(i+len)){c=colFor(i);if(c){add(c,op,+w[i+len]);for(var j=i;j<=i+len;j++)P.used[j]=true}continue}
  if(marks&&/^(failed|fail|fails|failing)$/.test(x)){add(marks,"lt",40);P.used[i]=true}
  else if(marks&&/^(passed|pass|passing)$/.test(x)&&!/^(mark|marks|percentage)$/.test(nx||"")){add(marks,"ge",40);P.used[i]=true}}};
var base=F.parse;F.parse=function(M,q){var P=base(M,q);F.limits(M,P);return P};
var OPS=[["sum",/^(total|sum|spend|spending|spent|expense|expenses|cost|bill|payroll|altogether|together|combined|overall)$/],["avg",/^(average|avg|mean|typical)$/],["median",/^(median)$/],["max",/^(highest|maximum|max|biggest|largest|greatest)$/],["min",/^(lowest|minimum|min|smallest|least)$/]];
var NAME={sum:"Total",avg:"Average",median:"Median",max:"Highest",min:"Lowest"};
F.calc=function(op,a){if(!a.length)return null;if(op==="sum")return F.sum(a);if(op==="avg")return F.sum(a)/a.length;if(op==="max")return Math.max.apply(0,a);if(op==="min")return Math.min.apply(0,a);var s=a.slice().sort(function(x,y){return x-y}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
F.ops=OPS;
B.add(40,function(M,P){var t=P.text;if(F.editing(P)||/ (chart|graph|plot|top|bottom|second|third|rank|who|which|names?) /.test(t))return;
 var ops=OPS.filter(function(o){return P.w.some(function(x,i){return!P.used[i]&&o[1].test(x)})}).map(function(o){return o[0]});
 var howMuch=/ how much /.test(t);if(howMuch&&!ops.length)ops=["sum"];
 var cols=P.cols.filter(function(c){return c.type==="num"});
 if(cols.length>1){var free=cols.filter(function(c){return!P.conds.some(function(k){return k.col===c})});if(free.length)cols=free}
 if(!cols.length&&/ (payroll|wage bill|salary bill) /.test(t)){var m=F.col(M,/salary|pay|wage/);if(m)cols=[m]}
 if(ops.indexOf("sum")>=0&&ops.length>1)ops=ops.filter(function(o){return o!=="sum"});
 if(!ops.length||!cols.length)return;
 var per=t.match(/ (?:each|per|every|by) (\w+)/)||t.match(/ (\w+) wise /),group=null;
 if(per){group=M.cols.filter(function(c){return c.type==="text"&&(c.key===F.one(per[1])||(c.key==="department"&&/^dept|^team/.test(per[1]))||(c.key==="city"&&/^town/.test(per[1])))})[0];if(!group)return}
 OPS.forEach(function(o){P.take(o[1])});
 if(P.left(/^(how|is|whats|wise|per|amount|figure|number|monthly|yearly|company|office|dept|team|town)$/).length)return;
 var rows=F.filter(M,P),why=F.why(P);if(!rows.length)return"No rows match "+why+".";
 var lines=[];
 ops.forEach(function(op){cols.forEach(function(c){var head=NAME[op]+" "+c.name+(why?" where "+why:"");
  if(group){var o=[],g={};rows.forEach(function(r){var k=r.v[group.c].t||"(blank)";if(!g[k]){g[k]=[];o.push(k)}var n=r.v[c.c].n;if(n!==null)g[k].push(n)});
   o.sort(function(a,b){return(F.calc(op,g[b])||0)-(F.calc(op,g[a])||0)});lines.push(head+" by "+group.name+":\n"+o.map(function(k){var v=F.calc(op,g[k]);return"• "+k+": "+(v===null?"—":F.fmt(v))}).join("\n"));return}
  var a=F.vals(rows,c),v=F.calc(op,a);if(v===null){lines.push(c.name+" has no numbers.");return}
  var who=(op==="max"||op==="min")?" ("+rows.filter(function(r){return r.v[c.c].n===v}).slice(0,3).map(function(r){return F.say(M,r)}).join(", ")+")":"";
  lines.push(head+": "+F.fmt(v)+who+" — from "+a.length+" row"+(a.length>1?"s":"")+".")})});
 return lines.join("\n")});
})();

/* script[249] #cosmos-brain-step05 (orig L9394) */
/* Step 5: open questions. "tell me something interesting", "is there a relation between marks and salary", "anything unusual", "pick 2 random names" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
function pearson(a,b){var n=a.length,ma=F.sum(a)/n,mb=F.sum(b)/n,x=0,y=0,z=0;for(var i=0;i<n;i++){x+=(a[i]-ma)*(b[i]-mb);y+=Math.pow(a[i]-ma,2);z+=Math.pow(b[i]-mb,2)}return y&&z?x/Math.sqrt(y*z):null}
function pairs(M,p,q){var a=[],b=[];M.rows.forEach(function(r){var x=r.v[p.c].n,y=r.v[q.c].n;if(x!==null&&y!==null){a.push(x);b.push(y)}});return[a,b]}
function strength(r){var s=Math.abs(r);return s>=.7?"a strong":s>=.4?"a moderate":s>=.2?"a weak":"almost no"}
function relation(M,p,q){var d=pairs(M,p,q);if(d[0].length<3)return"I need at least 3 rows with both "+p.name+" and "+q.name+".";var r=pearson(d[0],d[1]);if(r===null)return"One of those columns never changes, so there is nothing to compare.";
 return"There is "+strength(r)+" link between "+p.name+" and "+q.name+" (r = "+r.toFixed(2)+", "+d[0].length+" rows)."+(Math.abs(r)>=.2?" Higher "+p.name+" tends to go with "+(r>0?"higher ":"lower ")+q.name+".":"")+"\nThis shows they move together, not that one causes the other."}
function outliers(M){var out=[];F.nums(M).forEach(function(c){var a=F.vals(M.rows,c);if(a.length<5)return;var s=a.slice().sort(function(x,y){return x-y}),at=function(p){var i=(s.length-1)*p,l=Math.floor(i);return s[l]+(s[Math.ceil(i)]-s[l])*(i-l)},q1=at(.25),q3=at(.75),g=(q3-q1)*1.5;
 M.rows.forEach(function(r){var n=r.v[c.c].n;if(n!==null&&(n<q1-g||n>q3+g))out.push("• "+F.say(M,r)+": "+c.name+" "+F.fmt(n)+(n>q3?" is unusually high":" is unusually low"))})});return out}
function insights(M){var out=[];var N=F.nums(M);
 N.slice(0,3).forEach(function(c){var a=F.vals(M.rows,c);if(!a.length)return;var hi=Math.max.apply(0,a),lo=Math.min.apply(0,a),who=function(v){return F.say(M,M.rows.filter(function(r){return r.v[c.c].n===v})[0])};
  out.push("• "+c.name+" averages "+F.fmt(F.sum(a)/a.length)+", from "+F.fmt(lo)+" ("+who(lo)+") to "+F.fmt(hi)+" ("+who(hi)+").")});
 var groups=M.cols.filter(function(c){if(c.type!=="text"||c===M.label)return false;var n={};M.rows.forEach(function(r){n[r.v[c.c].t]=1});var k=Object.keys(n).length;return k>1&&k<=Math.max(2,M.rows.length*.7)});
 var main=F.col(M,/salary|sales|amount|revenue|total|price/)||N[0];
 groups.slice(0,3).forEach(function(g){var m={},o=[];M.rows.forEach(function(r){var k=r.v[g.c].t;if(!k)return;if(!m[k]){m[k]=[];o.push(k)}if(main&&r.v[main.c].n!==null)m[k].push(r.v[main.c].n);m[k].count=(m[k].count||0)+1});
  if(main){var av=o.filter(function(k){return m[k].length}).sort(function(a,b){return F.sum(m[b])/m[b].length-F.sum(m[a])/m[a].length});if(av.length>1)out.push("• By "+g.name+", "+av[0]+" has the highest average "+main.name+" ("+F.fmt(F.sum(m[av[0]])/m[av[0]].length)+") and "+av[av.length-1]+" the lowest ("+F.fmt(F.sum(m[av[av.length-1]])/m[av[av.length-1]].length)+").")}});
 if(N.length>1){var best=null;for(var i=0;i<N.length;i++)for(var j=i+1;j<N.length;j++){var d=pairs(M,N[i],N[j]),r=d[0].length>2?pearson(d[0],d[1]):null;if(r!==null&&(!best||Math.abs(r)>Math.abs(best.r)))best={r:r,a:N[i],b:N[j]}}
  if(best&&Math.abs(best.r)>=.4)out.push("• "+best.a.name+" and "+best.b.name+" move "+(best.r>0?"together":"in opposite directions")+" (r = "+best.r.toFixed(2)+").")}
 var blank=0;M.rows.forEach(function(r){M.cols.forEach(function(c){if(!r.v[c.c].t)blank++})});if(blank)out.push("• "+blank+" cell"+(blank>1?"s are":" is")+" empty.");
 return out.concat(outliers(M).slice(0,3))}
F.insights=insights;F.outliers=outliers;
B.add(10,function(M,P){var t=P.text;if(F.editing(P))return;var n=P.cols.filter(function(c){return c.type==="num"});
 if(n.length===2&&/ (relation|relationship|correlation|correlate|correlated|related|link|linked|connection|depend|depends|affect|affects|impact) /.test(t)){
  if(P.left(/^(there|relation|relationship|correlation|correlate|correlated|related|link|linked|connection|between|depend|depends|affect|affects|impact|how|if|any|higher|more)$/).length)return;return relation(M,n[0],n[1])}
 if(/ (interesting|insight|insights|observation|observations|notice|stands out|stand out|overview|analyse|analyze|analysis) /.test(t)||/ what (can|do) you (say|see|think) /.test(t)){
  if(P.vals.length||P.cols.length||P.left(/^(something|anything|interesting|insight|insights|observation|observations|notice|stand|stands|out|overview|analyse|analyze|analysis|about|some|quick|say|see|think|what|how|looks?|key|main|points?|facts?)$/).length)return;
  var o=insights(M);return"What stands out in "+M.rows.length+" rows:\n"+o.join("\n")}
 if(/ (unusual|outlier|outliers|abnormal|strange|weird|odd|suspicious|anomaly|anomalies) /.test(t)){
  if(P.left(/^(there|unusual|outlier|outliers|abnormal|strange|weird|odd|suspicious|anomaly|anomalies|anything|something|any|check)$/).length)return;
  var x=outliers(M);return x.length?"These values are far from the rest:\n"+x.join("\n"):"Nothing looks unusual: no number is far outside the usual spread of its column."}
 if(/ (random|randomly|lucky draw|any one|pick) /.test(t)){
  var k=1,m=t.match(/ (\d{1,2}) /);if(m)k=+m[1];
  if(P.left(/^(random|randomly|lucky|draw|pick|choose|select|some|\d{1,2}|name|winner)$/).length||!/ (random|randomly|lucky) /.test(t))return;
  var pool=F.filter(M,P).slice(),got=[];while(got.length<k&&pool.length)got.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return"Random pick"+(got.length>1?"s":"")+":\n"+got.map(function(r){return"• "+F.say(M,r)}).join("\n")}
});
})();

/* script[250] #cosmos-brain-step06 (orig L9433) */
/* Step 6: edits said naturally. "give Neha a raise of 5000", "bonus of 5% for everyone with marks above 80", "cut HR salaries by 5%", "add a column Tax which is 10% of salary" */
(function(){var B=window.CB,F=B&&B.F,A=window.AmiyoApp;if(!F)return;
function write(M,list){if(!F.goData(M))return false;A.pushUndo();var sh=A.workbook.sheets[M.sheet];list.forEach(function(x){var c=sh.cells[x[0]];if(c)c.raw=x[1];else sh.cells[x[0]]={raw:x[1],fmt:{},numfmt:"general"}});A.renderAll();A.scheduleSave();try{A.refreshUndoButtons()}catch(e){}return true}
F.write=write;
var letter=function(n){var s="";while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=(n-1-m)/26}return s};F.letter=letter;
/* raise / cut */
B.add(15,function(M,P){var t=P.text;
 var up=/ (raise|hike|bonus|increment|appraisal|increase) /.test(t),down=/ (cut|deduct|deduction|penalty|reduce|decrease|lower) /.test(t);
 if(up===down||!/^ (can you |please |pls )*(give|raise|hike|bonus|increment|increase|cut|deduct|reduce|decrease|lower|apply|a |\d)/.test(t))return;
 var am=t.match(/ (\d+(?:\.\d+)?) ?(percent )?/);if(!am)return;var n=+am[1],pct=!!am[2];
 var i=P.w.indexOf(am[1]);if(i<0||P.used[i])return;P.used[i]=true;if(pct)P.used[i+1]=true;
 var num=P.cols.filter(function(c){return c.type==="num"&&!P.conds.some(function(k){return k.col===c})});
 var col=num[0]||F.col(M,/salary|pay|wage|income|price/);if(!col)return;
 if(P.left(/^(raise|hike|bonus|increment|appraisal|increase|cut|deduct|deduction|penalty|reduce|decrease|lower|give|apply|by|extra|more|flat|amount|rs|rupees?)$/).length)return;
 var rows=F.filter(M,P),why=F.why(P),list=[],lines=[],skip=0;
 rows.forEach(function(r){var y=r.v[col.c],id=col.L+r.r,raw=String(A.workbook.sheets[M.sheet].cells[id]?A.workbook.sheets[M.sheet].cells[id].raw:"");if(y.n===null||raw.charAt(0)==="="){skip++;return}
  var v=Math.round((pct?y.n*(1+(up?n:-n)/100):y.n+(up?n:-n))*100)/100;list.push([id,String(v)]);lines.push("• "+F.say(M,r)+": "+F.fmt(y.n)+" → "+F.fmt(v))});
 if(!list.length)return"No "+col.name+" values to change"+(why?" where "+why:"")+".";
 if(!write(M,list))return;
 return(up?"Added ":"Took off ")+F.fmt(n)+(pct?"%":"")+(up?" to ":" from ")+col.name+" for "+(why?"rows where "+why:"everyone")+" ("+list.length+" changed"+(skip?", "+skip+" skipped: empty or formula":"")+"):\n"+lines.slice(0,12).join("\n")+(lines.length>12?"\n… and "+(lines.length-12)+" more":"")+"\nSay “undo” to reverse it."});
/* new worked-out column */
B.add(14,function(M,P,q){var s=String(q).trim().replace(/[.?!]+$/,"");
 var m=/^(?:please |pls |can you )*(?:add|create|make|insert)\s+(?:a |an )?(?:new )?column\s+(?:called |named )?["']?([A-Za-z][\w ]{0,30}?)["']?\s*(?:=|:|which is|that is|showing|with|as|for)\s+(.+)$/i.exec(s);if(!m)return;
 var name=m[1].trim(),e=m[2].toLowerCase().trim();
 var col=function(w){var k=F.words(w.replace(/\bthe\b/gi,"")).map(F.one).join(" ");return M.cols.filter(function(c){return c.key===k})[0]};
 var x,f=null,say="";
 if(x=/^(\d+(?:\.\d+)?)\s*(?:%|percent)\s+(?:of\s+)?(.+)$/.exec(e)){var c=col(x[2]);if(c&&c.type==="num"){f=function(r){return"="+c.L+r+"*"+(+x[1]/100)};say=x[1]+"% of "+c.name}}
 else if(x=/^(.+?)\s+(plus|minus|times|multiplied by|divided by|after deducting)\s+(.+)$/.exec(e)){var a=col(x[1]),op={plus:"+",minus:"-",times:"*","multiplied by":"*","divided by":"/","after deducting":"-"}[x[2]],p=/^(\d+(?:\.\d+)?)\s*(?:%|percent)$/.exec(x[3]),b=col(x[3]);
  if(a&&b){f=function(r){return"="+a.L+r+op+b.L+r};say=a.name+" "+op+" "+b.name}else if(a&&p){var k=+p[1]/100;f=function(r){return"="+a.L+r+(op==="-"?"*"+(1-k):op==="+"?"*"+(1+k):op+k)};say=a.name+" "+x[2]+" "+p[1]+"%"}else if(a&&/^\d+(\.\d+)?$/.test(x[3])){f=function(r){return"="+a.L+r+op+x[3]};say=a.name+" "+op+" "+x[3]}}
 if(!f)return;
 if(M.cols.some(function(c){return c.name.toLowerCase()===name.toLowerCase()}))return"There is already a column called “"+name+"”. Pick another name.";
 var L=letter(M.cols[M.cols.length-1].c+1),list=[[L+M.hr,name]];M.rows.forEach(function(r){list.push([L+r.r,f(r.r)])});
 var sh=A.workbook.sheets[M.sheet];if(list.some(function(z){return sh.cells[z[0]]&&String(sh.cells[z[0]].raw)!==""}))return"Column "+L+" already has something in it, so I changed nothing.";
 if(!write(M,list))return;
 return"Added column “"+name+"” ("+L+") = "+say+", filled with formulas in "+M.rows.length+" rows, so it updates when the figures change. Say “undo” to remove it."});
})();

/* script[251] #cosmos-brain-step07 (orig L9471) */
/* Step 7: follow-ups. "and for Sales?", "what about girls", "same for marks", "only those from Delhi", "what did I just ask" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var run=B.run;
var strip=function(q){return q.trim().replace(/[?.!]+$/,"")};
var swap=function(text,from,to){return text.replace(new RegExp("\\b"+from.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(s|es)?\\b","i"),to)};
function follow(q){var prev=B.ctx.prev;var M=F.model();if(!prev||!M)return;
 var m=/^(?:ok(?:ay)?[, ]+)?(?:and |then )?(?:what about|how about|same (?:for|with)|and for|and in|and of|and from|also for|now for|and)\s+(?:the |for )?(.+)$/i.exec(strip(q)),
     n=/^(?:and |now )?(?:only|just|among (?:them|those)|of (?:them|those)|from (?:them|those))\s+(?:those |the ones |ones )?(?:who (?:are |is )?)?(.+)$/i.exec(strip(q));
 if(!m&&!n)return;
 var part=(m||n)[1].replace(/^(?:for|from|in|of)\s+/i,""),P=F.parse(M,part),O=F.parse(M,prev);
 if(!P.vals.length&&!P.cols.length&&!P.conds.length)return;
 if(P.left(/^(ones?|instead|too)$/).length)return;
 if(n){return prev+" "+(/^(with|whose|above|below|over|under|joined|between|who|failed|passed)/i.test(part)?part:"from "+part)}
 var out=prev,done=false;
 P.vals.forEach(function(v){var old=O.vals.filter(function(x){return x.col===v.col});if(old.length){var tries=[old[0].v];if(/gender|sex/.test(v.col.key))tries=/^f/i.test(old[0].v)?["girls","girl","females","female","women"]:["boys","boy","males","male","men"];
   tries.some(function(t){var x=swap(out,t,/gender|sex/.test(v.col.key)?(/^f/i.test(v.v)?"girls":"boys"):v.v);if(x!==out){out=x;done=true;return true}return false})}
  else{out+=" "+(/gender|sex/.test(v.col.key)?"for "+(/^f/i.test(v.v)?"girls":"boys"):"from "+v.v);done=true}});
 if(!P.vals.length&&P.cols.length===1){var to=P.cols[0];O.cols.some(function(c){if(c===to||c.type!==to.type)return false;var x=swap(out,c.name,to.name.toLowerCase());if(x!==out){out=x;done=true;return true}return false})}
 return done?out:undefined}
B.run=function(q){var s=strip(q);
 if(/^(?:what (?:did|have) i (?:just )?(?:ask|asked|say|said|type)|what was (?:my )?(?:last|previous) question)(?: before)?$/i.test(s)){var l=B.log.slice(-1)[0];return l?"Your last question was: “"+l+"”":"You haven’t asked anything yet."}
 if(/^(?:show (?:all|everything)(?: rows)? again|show (?:all|everything) rows|bring (?:everything|all) back|remove (?:the )?filters?)$/i.test(s)){B.pass="show all";return}
 if(/^(?:no |oh |oops )?(?:undo (?:that|it|this)|take (?:that|it) back|revert (?:that|it)|cancel that change)$/i.test(s)){B.pass="undo";return}
 if(/^(?:again|repeat|do (?:that|it) again|same again)$/i.test(s)&&B.ctx.prev)return run(B.ctx.prev);
 var f=follow(q);if(f){var r=run(f);if(r){B.ctx.prev=f;return r}}
 var r2=run(q);
 /* remember real questions so the next short one can build on them */
 var M=F.model();if(M&&!f){var P=F.parse(M,q);if((P.cols.length||P.vals.length||P.conds.length)&&!F.editing(P))B.ctx.prev=s;else if(F.editing(P))B.ctx.prev=null}
 return r2};
})();

/* script[252] #cosmos-brain-step08 (orig L9503) */
/* Step 8: several tasks in one message. "sort by marks high to low, then highlight marks below 50 and show top 3" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var run=B.run,V="sort|show|list|highlight|colou?r|delete|remove|add|make|create|draw|chart|freeze|unfreeze|tell|give|compare|count|find|filter|rename|undo|increase|decrease|raise|cut|apply|change|set|who|what|which|how|where|is|are|total|average|top|summar\\w*|analy[sz]e";
var SPLIT=new RegExp("\\s*(?:;|\\?\\s+(?=\\S)|\\.\\s+(?=(?:then|also|and|"+V+")\\b)|,?\\s+(?:and then|after that|and after that|and also|then|also)\\s+|,\\s*(?:and\\s+)?(?=(?:"+V+")\\b)|\\s+and\\s+(?=(?:"+V+")\\b))\\s*","i");
F.split=function(q){if(/["“=]/.test(q))return[q];var p=q.split(SPLIT).map(function(x){return(x||"").replace(/^(?:and|then|also|finally|first)[, ]+/i,"").trim()}).filter(Boolean);
 var ok=new RegExp("^(?:please |pls |can you |could you |finally |first )*(?:"+V+")\\b","i");return p.length>1&&p.every(function(x){return ok.test(x)})?p:[q]};
var STOP=/reply yes|not going to guess|not sure i followed|changed nothing|which one should|couldn.t find|couldn.t read|did you mean|there is no column/i;
var busy=false;
function send(text){var i=document.getElementById("aiPromptInput");i.value=text;i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))}
function replies(n){return[].slice.call(document.querySelectorAll("#chatMessages > *"),n).filter(function(e){return!e.classList.contains("user")})}
function chain(parts,k){if(k>=parts.length){busy=false;return}
 var n=document.querySelectorAll("#chatMessages > *").length,t=0,last="",same=0;send(parts[k]);
 var iv=setInterval(function(){t++;var txt=replies(n).map(function(e){return e.textContent}).join(" ");
  if(txt&&txt===last)same++;else{same=0;last=txt}
  if(same>=4||t>80){clearInterval(iv);var left=parts.slice(k+1);
   if(left.length&&(STOP.test(txt)||!txt)){busy=false;CX.say("COSMOS","I stopped there so nothing is done on a wrong guess. Still to do: "+left.map(function(x){return"“"+x+"”"}).join(", ")+".");return}
   chain(parts,k+1)}},150)}
B.run=function(q){if(!busy){var p=F.split(q);if(p.length>1){busy=true;setTimeout(function(){chain(p,0)},50);return p.length+" tasks, one at a time:\n"+p.map(function(x,i){return(i+1)+". "+x}).join("\n")}}return run(q)};
})();

/* script[253] #cosmos-brain-step09 (orig L9524) */
/* Step 9: Hinglish / Banglish and spelling slips. "sabse zyada salary kiska hai", "Delhi me kitne log hai", "koto jon meye ache", "avrage salry of girls" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var run=B.run;
var MARK=/\b(sabse|sobcheye|sabcheye|kiska|kiski|kisko|kaun|kon|kar|karo|koro|kitne|kitni|kitna|koto|koyta|dikhao|dekhao|dikha|batao|bolo|zyada|jyada|beshi|kom|wale|wala|theke|ausat|badhao|barao|ghatao|komao|hatao|chele|chhele|meye|ladke|ladki|ladkiyan)\b/i;
var PH=[[/\b(sabse|sobcheye|sabcheye|sob cheye|sob theke)\s+(zyada|jyada|jada|beshi|bedi|bada|boro|accha|bhalo)\b/gi," highest "],[/\b(sabse|sobcheye|sabcheye|sob cheye|sob theke)\s+(kam|kom|chota|choto)\b/gi," lowest "],[/\bkoto\s*jon\b/gi," howmany "],[/\bki\s*ki\b/gi," "]];
var MAP={kiska:"who",kiski:"who",kisko:"who",kisne:"who",kaun:"who",kon:"who",kar:"",kitne:"howmany",kitni:"howmany",koyta:"howmany",koiti:"howmany",kitna:"howmuch",koto:"howmuch",dikhao:"show",dekhao:"show",dikha:"show",dikhado:"show",batao:"show",bolo:"show",bataiye:"show",sab:"all",sob:"all",sabhi:"all",ladke:"boys",ladka:"boys",chele:"boys",chhele:"boys",ladki:"girls",ladkiyan:"girls",ladkiya:"girls",meye:"girls",ausat:"average",gor:"average",jod:"total",mot:"total",badhao:"increase",barao:"increase",badhado:"increase",ghatao:"reduce",komao:"reduce"};
var DROP=/^(hai|hain|he|ho|hoon|ka|ki|ke|kay|er|r|me|mein|te|theke|se|wale|wala|wali|ache|achhe|ase|asen|karo|koro|kore|do|dao|den|diye|dijiye|ji|na|to|tho|toh|log|jon|lok|bacche|chatro|peyeche|paise|pay|pai|mila|milta|kamata|kamati|amar|mujhe|amake|aur|ebong|hisab|anusar|onujayi)$/;
F.hinglish=function(q){if(!MARK.test(q))return null;var s=" "+q.replace(/[?!.]+$/,"")+" ";PH.forEach(function(p){s=s.replace(p[0],p[1])});
 var pay=/\b(kamata|kamati|paise)\b/i.test(s),flag={},rest=[];
 s.trim().split(/\s+/).forEach(function(w){var l=w.toLowerCase(),m=l==="and"?"and":MAP.hasOwnProperty(l)?MAP[l]:null;
  if(m==="who"||m==="howmany"||m==="howmuch"||m==="show"||m==="increase"||m==="reduce"){flag[m]=1;return}if(m!==null){if(m)rest.push(m);return}if(!DROP.test(l))rest.push(w)});
 var r=rest.join(" ");if(pay&&!/salary|pay/i.test(r))r+=" salary";
 var am=r.match(/(\d+(?:\.\d+)?)\s*(%|percent)?/);
 if((flag.increase||flag.reduce)&&am)return(flag.increase?"increase ":"reduce ")+r.replace(am[0],"").replace(/\s+/g," ").trim()+" by "+am[0].trim();
 if(/\bsort\b/i.test(r))return"sort by "+r.replace(/\b(sort|by)\b/gi,"").trim();
 var hl=/\b(highest|lowest)\b/i.test(r);
 if(flag.who)return hl?"who has the "+r.replace(/^(.*?)\b(highest|lowest)\b\s*/i,"$2 $1 ").trim():"who "+r;
 if(flag.howmany)return"how many "+(r||"rows");
 if(flag.howmuch&&!/\b(total|average|highest|lowest)\b/i.test(r))return r;
 if(flag.show&&!/\b(total|average|highest|lowest)\b/i.test(r))return"show "+r;
 return r||null};
/* one or two wrong letters */
function dist(a,b){if(Math.abs(a.length-b.length)>2)return 9;var d=[],i,j;for(i=0;i<=a.length;i++){d[i]=[i]}for(j=0;j<=b.length;j++)d[0][j]=j;
 for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
var KEY="highest lowest average total salary marks score compare between joined first last newest oldest latest random interesting insight unusual relation correlation department city gender name names count many much show list find give girls boys female male above below more less than from who which what where how spend median maximum minimum students employees people everyone except".split(" ");
F.spell=function(q,M){var v={};KEY.forEach(function(k){v[k]=k});M.cols.forEach(function(c){c.name.split(/\s+/).forEach(function(w){v[w.toLowerCase()]=w});if(c.type==="text")M.rows.forEach(function(r){var t=r.v[c.c].t;if(t&&!/\s/.test(t))v[t.toLowerCase()]=t})});
 var changed=false,out=q.replace(/[A-Za-z]{4,}/g,function(w){var l=w.toLowerCase();if(v[l]||v[F.one(l)]||F.FILL[l])return w;
  var best=9,hit=[];Object.keys(v).forEach(function(k){if(k.length<3)return;var d=dist(l,k);if(d<best){best=d;hit=[k]}else if(d===best)hit.push(k)});
  if(best<=(l.length>=7?2:1)&&hit.length===1){changed=true;return v[hit[0]]}return w});
 return changed?out:null};
B.run=function(q){var h=F.hinglish(q);
 if(h){var r=run(h);if(r)return"(read as: "+h+")\n"+r;B.pass=h;return}
 var r1=run(q);if(r1||B.pass)return r1;
 var M=F.model();if(!M)return;var s=F.spell(q,M);if(!s)return;
 var P=F.parse(M,s);if(F.editing(P))return; /* never change data on a guessed spelling */
 var r2=run(s);return r2?"(read as: "+s+")\n"+r2:undefined};
})();

/* script[254] #cosmos-brain-step10 (orig L9563) */
/* Step 10: a bigger task (summary sheet) and help written from your own headings */
(function(){var B=window.CB,F=B&&B.F,A=window.AmiyoApp;if(!F)return;
var click=function(n){var t=[].slice.call(document.querySelectorAll(".sheet-tab")).filter(function(x){var s=x.querySelector("span");return(s?s.textContent:x.textContent).trim()===n})[0];if(t)t.click()};
B.add(5,function(M,P,q){var m=/^\s*(?:please |pls |can you |could you )?(?:make|create|prepare|generate|build|give)\s+(?:me )?(?:a |an )?(?:short |quick |simple |new )?(?:summary(?:\s+(?:sheet|report|table))?|report)(?:\s+(?:by|for each|per|of each)\s+([A-Za-z ]+?))?\s*[.?!]*$/i.exec(q);if(!m)return;
 var groups=M.cols.filter(function(c){if(c.type!=="text"||c===M.label)return false;var n={};M.rows.forEach(function(r){n[r.v[c.c].t]=1});var k=Object.keys(n).length;return k>1&&k<=Math.max(2,M.rows.length*.7)});
 if(m[1]){var want=F.words(m[1]).map(F.one).join(" ");want={dept:"department",team:"department",town:"city"}[want]||want;groups=M.cols.filter(function(c){return c.key===want});if(!groups.length)return"There is no column called “"+m[1].trim()+"”. Columns here: "+M.cols.map(function(c){return c.name}).join(", ")+"."}
 var N=F.nums(M),out=[["Summary of "+M.sheet],["Rows",M.rows.length]];
 N.forEach(function(c){var a=F.vals(M.rows,c);if(a.length)out.push([],[c.name,"Total","Average","Highest","Lowest"],["All rows",F.calc("sum",a),Math.round(F.calc("avg",a)*100)/100,F.calc("max",a),F.calc("min",a)])});
 groups.slice(0,4).forEach(function(g){var keys=[],map={};M.rows.forEach(function(r){var k=r.v[g.c].t||"(blank)";if(!map[k]){map[k]=[];keys.push(k)}map[k].push(r)});
  var head=[g.name,"Rows"];N.slice(0,3).forEach(function(c){head.push("Total "+c.name,"Average "+c.name)});out.push([],head);
  keys.forEach(function(k){var row=[k,map[k].length];N.slice(0,3).forEach(function(c){var a=F.vals(map[k],c);row.push(a.length?F.calc("sum",a):"",a.length?Math.round(F.calc("avg",a)*100)/100:"")});out.push(row)})});
 var add=document.getElementById("btnSidebarAddSheet");if(!add)return;
 var before=A.workbook.order.slice();add.click();var made=A.workbook.order.filter(function(n){return before.indexOf(n)<0})[0];if(!made)return;
 var name="COSMOS report",k=1;while(A.workbook.sheets[name])name="COSMOS report "+(++k);
 var wb=A.workbook,sh=wb.sheets[made];wb.sheets[name]=sh;delete wb.sheets[made];wb.order[wb.order.indexOf(made)]=name;if(wb.active===made)wb.active=name;
 out.forEach(function(row,i){row.forEach(function(v,j){if(v!=="")sh.cells[F.letter(j+1)+(i+1)]={raw:String(v),fmt:(i===0||(out[i-1]&&!out[i-1].length))?{bold:true}:{},numfmt:"general"}})});
 sh.colWidths=sh.colWidths||{};
 click(M.sheet);click(name);try{for(var w=0;w<8;w++)A.autofit(w)}catch(e){}A.renderAll();A.scheduleSave();
 return"Made a new sheet “"+name+"” with totals, averages, highest and lowest"+(groups.length?", broken down by "+groups.slice(0,4).map(function(c){return c.name}).join(", "):"")+". Your data is untouched; keep asking about it here and I’ll still read “"+M.sheet+"”."});
B.add(6,function(M,P){var t=P.text.trim();if(!/^(help|what can (you|u) do( for me)?|what (can|should) i ask( you)?|examples?|show examples|how (do|to) (i )?use (you|this|cosmos))$/.test(t))return;
 var name=F.say(M,M.rows[0]),name2=M.rows[1]?F.say(M,M.rows[1]):name,num=(F.col(M,/salary|price|amount|sales|marks|score/)||F.nums(M)[0]),n=num?num.name.toLowerCase():"amount",
  g=F.col(M,/city|department|category|region|type|class/)||M.cols.filter(function(c){return c.type==="text"&&c!==M.label&&!/gender|sex/.test(c.key)})[0],v=g?M.rows[0].v[g.c].t:"Delhi",d=F.col(M,/join|date|dob/);
 return"Ask me in your own words. Examples from this sheet:\n• Find: show everyone from "+v+" · everyone except "+v+"\n• Figures: total "+n+" · average "+n+" of "+v+"\n• Compare: compare "+name+" and "+name2+"\n"+(d?"• Dates: who joined first · who joined in 2023\n":"")+"• Insight: tell me something interesting · anything unusual\n• Change: give "+name+" a raise of 500 · sort by "+n+" · highlight "+n+" below 50\n• Report: make a summary sheet · make a chart of "+n+(g?" by "+g.name.toLowerCase():"")+"\n• Follow on: and for …? · same for …\n• Many at once: sort by "+n+", then show top 3\n• Hinglish / Banglish: sabse zyada "+n+" kiska hai\nSay “undo” to reverse a change."});
})();
/* "sum of C": a column can also be named by its letter */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
B.add(4,function(M,P,q){var m=/^\s*(?:what(?:'s| is)\s+)?(?:the\s+)?(sum|total|average|avg|max|min)\s+(?:of\s+)?(?:column\s+)?([a-z]{1,2})\s*\??$/i.exec(q);if(!m)return;
 var c=M.cols.filter(function(x){return x.L===m[2].toUpperCase()})[0];if(!c||M.cols.some(function(x){return x.name.toLowerCase()===m[2].toLowerCase()}))return;
 var a=F.vals(M.rows,c);if(!a.length)return"Column "+c.L+" ("+c.name+") has no numbers.";var k=m[1].toLowerCase(),op=k==="total"?"sum":k==="average"?"avg":k;
 return k.charAt(0).toUpperCase()+k.slice(1)+" of column "+c.L+" ("+c.name+"): "+F.fmt(F.calc(op,a))+" — from "+a.length+" rows."});
})();
/* "who has the lowest marks in IT", "top 2 salary in Delhi", "is anyone from Chennai", "mode of city" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
B.add(3,function(M,P){var t=P.text;if(F.editing(P))return;
 var hi=/ (highest|most|top|best|max|maximum) /.test(t),lo=/ (lowest|least|bottom|worst|min|minimum) /.test(t);
 if(hi===lo||!P.vals.some(function(v){return v.col!==M.label})||!(/ (who|which|top|bottom) /.test(t)))return;
 var num=P.cols.filter(function(c){return c.type==="num"});var c=num[0];if(!c&&/ (earn|earns|paid) /.test(t))c=F.col(M,/salary|pay|wage|income/);if(!c)return;
 var k=1,m=t.match(/ (?:top|bottom) (\d{1,2}) /);if(m){k=+m[1];P.take(/^\d{1,2}$/)}
 if(P.left(/^(highest|most|top|best|max|maximum|lowest|least|bottom|worst|min|minimum|earn|earns|paid|by|among|is)$/).length)return;
 var rows=F.filter(M,P).filter(function(r){return r.v[c.c].n!==null}).sort(function(a,b){return hi?b.v[c.c].n-a.v[c.c].n:a.v[c.c].n-b.v[c.c].n});if(!rows.length)return"No rows match "+F.why(P)+".";
 var tied=k===1?rows.filter(function(r){return r.v[c.c].n===rows[0].v[c.c].n}):rows.slice(0,k);
 if(k===1)return tied.map(function(r){return F.say(M,r)}).join(" and ")+(tied.length>1?" have":" has")+" the "+(hi?"highest ":"lowest ")+c.name+" where "+F.why(P)+": "+F.fmt(rows[0].v[c.c].n)+".";
 return(hi?"Top ":"Bottom ")+tied.length+" by "+c.name+" where "+F.why(P)+":\n"+tied.map(function(r,i){return(i+1)+". "+F.say(M,r)+" — "+F.fmt(r.v[c.c].n)}).join("\n")});
B.add(90,function(M,P,q){var m=/^\s*(?:is|are)\s+(?:there\s+)?(?:anyone|anybody|someone|somebody|any\s+(?:one|students?|people|employees?|items?))\s+(?:from|in|named|called)\s+([A-Za-z][A-Za-z .'-]{1,30}?)\s*\??$/i.exec(q);if(!m)return;
 if(P.vals.length){var s=F.filter(M,P);return s.length?"Yes — "+s.length+" where "+F.why(P)+": "+s.slice(0,15).map(function(r){return F.say(M,r)}).join(", ")+".":"No one where "+F.why(P)+"."}
 var x=m[1].trim().toLowerCase();if(M.rows.some(function(r){return M.cols.some(function(c){return r.v[c.c].t.toLowerCase().indexOf(x)>=0})}))return;
 return"No — “"+m[1].trim()+"” doesn’t appear anywhere in your "+M.rows.length+" rows."});
B.add(4,function(M,P,q){var m=/^\s*(?:what(?:'s| is)\s+)?(?:the\s+)?mode\s+of\s+(?:the\s+)?(.+?)\s*\??$/i.exec(q);if(!m)return;var key=F.words(m[1]).map(F.one).join(" "),c=M.cols.filter(function(x){return x.key===key})[0];if(!c)return;
 var n={},best=0;M.rows.forEach(function(r){var t=r.v[c.c].t;if(t){n[t]=(n[t]||0)+1;best=Math.max(best,n[t])}});var top=Object.keys(n).filter(function(k){return n[k]===best});
 if(best<2)return"No value in "+c.name+" repeats, so there is no mode.";return"Most common "+c.name+": "+top.join(" and ")+" ("+best+" times)."});
})();

/* script[255] #cosmos-brain-step11 (orig L9616) */
/* Round 2: yes/no questions, "how many more", "names and cities", "tell me about IT" */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var rowsFor=function(M,v){return M.rows.filter(function(r){return r.v[v.col.c].t.toLowerCase()===v.v.toLowerCase()})};
B.add(2,function(M,P,q){var t=P.text;if(F.editing(P))return;
 var named=P.vals.filter(function(v){return v.col===M.label&&!v.neg}),others=P.vals.filter(function(v){return v.col!==M.label});
 /* is Asha from Delhi / does Rahul earn more than 50000 */
 if(/^ (is|are|does|do|did|has) /.test(t)&&named.length===1&&(others.length||P.conds.length)){
  if(P.left(/^(not|earn|earns|earning|score|scored|get|gets|make|makes|join|joined|department|team|city)$/).length)return;
  var r=rowsFor(M,named[0])[0],ok=F.filter(M,P,[r]).length>0;
  var seen=others.map(function(v){return v.col}).concat(P.conds.map(function(c){return c.col})).filter(function(c,i,a){return c&&a.indexOf(c)===i});
  return(ok?"Yes":"No")+" — "+named[0].v+": "+seen.map(function(c){var y=r.v[c.c];return c.name+" "+(y.n!==null&&c.type==="num"?F.fmt(y.n):y.t||"—")}).join(", ")+"."}
 /* how many more girls than boys */
 if(/ how (many|much) (more|fewer|less) /.test(t)&&others.length===2&&others[0].col===others[1].col){
  if(P.left(/^(how|more|fewer|less|there|compared)$/).length)return;
  var a=others[0],b=others[1],x=rowsFor(M,a).length,y=rowsFor(M,b).length,name=function(v){return/gender|sex/.test(v.col.key)?(/^f/i.test(v.v)?"girls":"boys"):v.v};
  return(x===y?"They are equal":x>y?(x-y)+" more "+name(a)+" than "+name(b):(y-x)+" fewer "+name(a)+" than "+name(b))+" ("+name(a)+" "+x+", "+name(b)+" "+y+")."}
 /* show names and cities */
 var cols=P.cols.filter(function(c){return c!==M.label});
 if(/^ (can you |please )?(show|list|give|display) /.test(t)&&cols.length&&P.cols.indexOf(M.label)>=0&&!/ (top|bottom|highest|lowest|by|each|per|chart) /.test(t)){
  if(P.left().length)return;var rows=F.filter(M,P);if(!rows.length)return"No rows match "+F.why(P)+".";
  return M.label.name+" with "+cols.map(function(c){return c.name}).join(", ")+":\n"+F.list(M,rows,cols)}
 /* tell me about IT / about Delhi */
 if(/ (about|details of|info on|summary of) /.test(t)&&others.length===1&&!named.length&&!others[0].neg){
  if(P.left(/^(about|info|summary|department|city|team|town)$/).length||P.cols.some(function(c){return c!==others[0].col}))return;
  var v=others[0],rs=rowsFor(M,v),out=[v.col.name+" "+v.v+": "+rs.length+" of "+M.rows.length+" rows.","• "+rs.slice(0,15).map(function(r){return F.say(M,r)}).join(", ")+(rs.length>15?" …":"")];
  F.nums(M).slice(0,3).forEach(function(c){var n=F.vals(rs,c);if(n.length)out.push("• "+c.name+": average "+F.fmt(F.sum(n)/n.length)+", total "+F.fmt(F.sum(n))+", from "+F.fmt(Math.min.apply(0,n))+" to "+F.fmt(Math.max.apply(0,n)))});
  return out.join("\n")}
});
})();

/* script[256] #cosmos-brain-step12 (orig L9647) */
/* Round 2: look of the top bar, easier taps on a phone, and quick questions in the COSMOS panel. Nothing is removed. */
(function(){var B=window.CB,F=B&&B.F;if(!F)return;
var css=document.createElement("style");css.id="cosmos-look";css.textContent=
"#mainMenubar{gap:4px;align-items:center}"+
"#mainMenubar>.menu-btn{border-radius:999px;padding:5px 13px;border:1px solid transparent;white-space:nowrap;transition:background .15s,border-color .15s}"+
"#mainMenubar>.menu-btn:hover,#mainMenubar>.menu-btn:focus-visible{background:rgba(125,90,255,.12);border-color:rgba(125,90,255,.35)}"+
"#mainMenubar>#mAmiyo.is-on{background:linear-gradient(135deg,#7c5cff,#b06cff)!important;color:#fff!important;box-shadow:0 2px 8px rgba(124,92,255,.35)}"+
"@media (pointer:coarse),(max-width:760px){#mainMenubar>.menu-btn{min-height:40px;padding:8px 15px;border-color:rgba(127,127,127,.28)}}"+
"#cosmosQuick{display:flex;gap:6px;overflow-x:auto;padding:0 0 8px;scrollbar-width:none;flex:none}"+
"#cosmosQuick::-webkit-scrollbar{display:none}"+
"#cosmosQuick button{flex:none;white-space:nowrap;border:1px solid var(--line);background:var(--paper);color:var(--text);border-radius:999px;padding:6px 12px;font:12.5px Inter,system-ui,sans-serif;cursor:pointer}"+
"#cosmosQuick button:hover{border-color:#7c5cff}"+
"@media (pointer:coarse){#cosmosQuick button{padding:9px 14px}}"+
/* the floating menu button was sitting on top of the chat box */
"body.cosmos-chat-open .amiyo-focus-btn{display:none!important}";
document.head.appendChild(css);
var input=document.getElementById("aiPromptInput"),panel=document.getElementById("amiyoChatPanel");if(!input||!panel)return;
var wrap=input.parentElement;var bar=document.createElement("div");bar.id="cosmosQuick";bar.setAttribute("aria-label","Quick questions");wrap.parentElement.insertBefore(bar,wrap);
function ideas(){var M=F.model();if(!M)return["Help"];
 var num=F.col(M,/salary|price|amount|sales|marks|score/)||F.nums(M)[0],g=F.col(M,/city|department|category|region|type|class/),d=F.col(M,/join|date|dob/),o=["Summarise"];
 if(num){var n=num.name.toLowerCase();o=["Total "+n,"Average "+n,"Top 3 by "+n];if(g)o.push("Average "+n+" by "+g.name.toLowerCase())}
 if(g)o.push("Show everyone from "+M.rows[0].v[g.c].t);if(d)o.push("Who joined first");
 o.push("Tell me something interesting","Make a summary sheet","Help");return o}
var last="";
function paint(){var open=panel.offsetWidth>0&&panel.offsetHeight>0&&getComputedStyle(panel).visibility!=="hidden";if(open){var rc=panel.getBoundingClientRect();open=rc.right>0&&rc.left<innerWidth}
 document.body.classList.toggle("cosmos-chat-open",open);if(!open)return;
 var list;try{list=ideas()}catch(e){return}var key=list.join("|");if(key===last)return;last=key;bar.textContent="";
 list.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.addEventListener("click",function(){
  var text=x==="Summarise"?"summarise this sheet":x.toLowerCase()==="help"?"help":x;input.value=text;input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))});bar.appendChild(b)})}
paint();
new MutationObserver(function(){setTimeout(paint,20)}).observe(panel,{attributes:true,attributeFilter:["class","style"]});
window.addEventListener("resize",paint);
var _qTimer=0,_qVer=-1;if(window.__AmiyoGridHooks)window.__AmiyoGridHooks.push(function(){var dv=window.__amiyoDataVer||0;if(dv===_qVer)return;_qVer=dv;clearTimeout(_qTimer);_qTimer=setTimeout(paint,150)});
})();
