/* === COSMOS Command Pack: Count, Rank, Maths, Lists, Bulk, Columns, Sheet, Safety === */

/* script[214] #cosmos-count-step02 (orig L6875) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib)return;var LB=CX.lib;
/* COSMOS step 2: count and share questions */
var FILL="how many much count number total of the a an are is was were there in on do does did we i you have has what whats which me tell show give find get and or vs versus to with from as by each every per wise breakdown distribution percent percentage share ratio proportion fraction please sheet data list table all kitne kitni koto hai hain them these those they mein ar tader".split(" ");
var NOUN="item row record entry student people person employee staff child children kid member log logo lok".split(" ");
var GM=/^(m|male|boy|man|men)$/,GF=/^(f|female|girl|woman|women)$/;
function isG(c){var k=Object.keys(c.vals);return !c.num&&k.length>0&&k.every(function(x){return GM.test(x)||GF.test(x)})}
var SEX=[[/^(boy|male|men|man|m)$/,/^(m|male|boy|man)$/i,"Boys"],[/^(girl|female|women|woman|f)$/,/^(f|female|girl|woman)$/i,"Girls"]];
function one(w){return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function clean(s){return String(s).toLowerCase().replace(/[’']s\b/g,"").replace(/%/g," percent ").replace(/[^a-z0-9\u0900-\u09ff]+/g," ").trim().split(" ").map(one).join(" ")}
function pct(n,d){return d?(Math.round(n/d*1000)/10)+"%":"0%"}
function gcd(a,b){return b?gcd(b,a%b):a}
FILL=FILL.map(one);NOUN=NOUN.map(one);
function answer(q){
  var s=clean(q);
  var share=/\b(percent|percentage|share|ratio|proportion|fraction)\b/.test(s);
  var count=/\b(how many|count|number of|kitne|kitni|koto)\b/.test(s)||/\b(vs|versus)\b/.test(s);
  if(!share&&!count&&!/\b(breakdown|distribution|wise)\b/.test(s))return;
  var M=LB.model();if(!M||!M.rows.length)return;
  var rest=" "+s+" ",total=M.rows.length,hits=[],cats=[],nums=[];
  var cols=M.H.map(function(h){var vals={},n=0,t=0;M.rows.forEach(function(r){var x=r.v[h.c];if(!x||x.t==="")return;if(x.n!==null)n++;else{t++;var k=clean(x.t);if(k)(vals[k]=vals[k]||{label:x.t,n:0}).n++}});return{c:h.c,name:h.name,key:clean(h.name),vals:vals,num:n>t}});
  function take(word){var p=" "+word+" ",i=rest.indexOf(p);if(i<0)return false;rest=rest.slice(0,i)+" "+rest.slice(i+p.length);return true}
  /* values written in the question, longest first */
  var all=[];cols.forEach(function(c){if(!c.num)Object.keys(c.vals).forEach(function(k){if(k.length>1&&FILL.indexOf(k)<0&&!(isG(c)&&/^(male|female|boy|girl|man|woman)$/.test(k)))all.push({col:c,key:k,label:c.vals[k].label,keys:[k]})})});
  all.sort(function(a,b){return b.key.length-a.key.length});
  all.forEach(function(v){if(take(v.key))hits.push(v)});
  /* boys / girls matched against M, F, Male, Female, Boy, Girl */
  SEX.forEach(function(g){rest.trim().split(" ").some(function(w){if(!g[0].test(w))return false;
    return cols.some(function(c){var keys=Object.keys(c.vals).filter(function(k){return g[1].test(k)});if(!keys.length||!(isG(c)||/gender|sex|type|categor|m ?f/.test(c.key)))return false;take(w);var src=keys.map(function(k){return c.vals[k].label});var lb=/^(male|m)$/.test(w)?"Male":/^(female|f)$/.test(w)?"Female":g[2];hits.push({col:c,key:w,label:lb+(src.length>1?" ("+src.join(" + ")+")":""),keys:keys});return true})})});
  cols.forEach(function(c){if(c.key&&take(c.key))(c.num?nums:cats).push(c)});
  var left=rest.trim().split(/\s+/).filter(function(w){return w&&FILL.indexOf(w)<0&&NOUN.indexOf(w)<0});
  if(left.length)return; /* not fully understood: leave it to the other rules */
  function match(r,v){var x=r.v[v.col.c];return!!x&&v.keys.indexOf(clean(x.t))>=0}
  function rows(v){return M.rows.filter(function(r){return match(r,v)})}
  if(nums.length){
    if(!share||!hits.length)return;
    var nc=nums[0],sum=function(list){return list.reduce(function(a,r){return a+(r.v[nc.c].n||0)},0)},T=sum(M.rows);
    return hits.map(function(v){var x=sum(rows(v));return v.label+": "+(+x.toPrecision(12))+" of "+(+T.toPrecision(12))+" "+nc.name+" = "+pct(x,T)}).join("\n");
  }
  if(hits.length){
    var groups={},order=[];hits.sort(function(a,b){return s.indexOf(a.key)-s.indexOf(b.key)}).forEach(function(v){if(!groups[v.col.c]){groups[v.col.c]=[];order.push(v.col.c)}groups[v.col.c].push(v)});
    if(order.length>1){ /* different columns narrow each other: girls in Delhi */
      var f=M.rows.filter(function(r){return order.every(function(k){return groups[k].some(function(v){return match(r,v)})})});
      var label=order.map(function(k){return groups[k].map(function(v){return v.label}).join(" or ")}).join(" + ");
      return label+": "+f.length+" of "+total+(share?" ("+pct(f.length,total)+")":"")+".";
    }
    var g=groups[order[0]],ns=g.map(function(v){return rows(v).length}),sm=ns.reduce(function(a,b){return a+b},0);
    if(/\bratio\b/.test(s)&&g.length===2){var d=gcd(ns[0],ns[1])||1;return g[0].label+" : "+g[1].label+" = "+ns[0]/d+" : "+ns[1]/d+" ("+ns[0]+" and "+ns[1]+")"}
    var out=g.map(function(v,i){return v.label+": "+ns[i]+(share?" ("+pct(ns[i],total)+")":"")});
    if(g.length>1)out.push("Together: "+sm+(share?" ("+pct(sm,total)+")":""));
    return out.join("\n")+"\nOut of "+total+" rows ("+g[0].col.name+").";
  }
  if(cats.length===1&&(share||/\b(each|every|per|wise|breakdown|distribution|by)\b/.test(s))){
    var c=cats[0],ks=Object.keys(c.vals);if(!ks.length)return;
    var out2;if(isG(c)){var mg={};ks.forEach(function(k){var g2=GM.test(k)?"Male":"Female";(mg[g2]=mg[g2]||{n:0,src:[]}).n+=c.vals[k].n;mg[g2].src.push(c.vals[k].label)});out2=Object.keys(mg).map(function(g2){var o=mg[g2];return{label:g2+(o.src.length>1?" ("+o.src.join(" + ")+")":""),n:o.n}})}else out2=ks.map(function(k){return{label:c.vals[k].label,n:c.vals[k].n}});
    out2.sort(function(a,b){return b.n-a.n});
    return c.name+" ("+total+" rows):\n"+out2.slice(0,20).map(function(o){return"• "+o.label+": "+o.n+" ("+pct(o.n,total)+")"}).join("\n")+(out2.length>20?"\n… and "+(out2.length-20)+" more":"");
  }
}
window.__cxFirst.push(answer);
})();

/* script[215] #cosmos-rank-step03 (orig L6937) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib)return;var LB=CX.lib;
/* COSMOS step 3: rank and position */
var ORD={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,topper:1,topped:1};
var FILL="who whos what which is are was were the a an of in on by for to and at has have had got get gets came come comes stand stands rank ranked ranking position place highest top best lowest bottom least smallest largest biggest last from score scored scorer mark student person employee item one tell show give me please among amongst out class overall kaun ka ki ke hai".split(" ");
function one(w){return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function clean(s){return String(s).toLowerCase().replace(/[’']s\b/g,"").replace(/[^a-z0-9\u0900-\u09ff]+/g," ").trim().split(" ").map(one).join(" ")}
function suf(n){var h=n%100;return n+(h>10&&h<14?"th":["th","st","nd","rd"][n%10]||"th")}
FILL=FILL.map(one);
function answer(q){
  var s=clean(q),om=s.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|topper|topped|\d+(?:st|nd|rd|th))\b/),last=/\blast\b/.test(s);
  var rankQ=/\b(rank|ranked|ranking|position|stand|place)\b/.test(s);
  if(!rankQ&&!((om||last)&&/\b(who|whos|kaun|highest|lowest|topper|topped|scorer)\b/.test(s)))return;
  var M=LB.model();if(!M||!M.rows.length)return;
  var rest=" "+s+" ";
  function take(w){var p=" "+w+" ",i=rest.indexOf(p);if(i<0)return false;rest=rest.slice(0,i)+" "+rest.slice(i+p.length);return true}
  var cols=M.H.map(function(h){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[h.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return{c:h.c,name:h.name,key:clean(h.name),num:n>t}});
  var texts=cols.filter(function(c){return !c.num}),lab=texts.filter(function(c){return /name|student|employee|item|product/.test(c.key)})[0]||texts[0];
  if(!lab)return;
  function txt(r,c){var x=r.v[c.c];return x?x.t:""}
  var asked=null;cols.forEach(function(c){if(c.num&&c.key&&take(c.key)&&!asked)asked=c});
  if(om)take(om[1]);
  /* a person or item named in the question */
  var named=M.rows.filter(function(r){var k=clean(txt(r,lab));return k.length>1&&rest.indexOf(" "+k+" ")>=0});
  if(named.length)named.map(function(r){return clean(txt(r,lab))}).forEach(take);
  else{named=M.rows.filter(function(r){var f=clean(txt(r,lab)).split(" ")[0];return f.length>1&&FILL.indexOf(f)<0&&rest.indexOf(" "+f+" ")>=0});
    named.map(function(r){return clean(txt(r,lab)).split(" ")[0]}).forEach(take)}
  /* filters such as "among girls" or "in Delhi" */
  var filters=[];texts.forEach(function(c){if(c===lab)return;var seen={};M.rows.forEach(function(r){var k=clean(txt(r,c));if(k.length>1&&!seen[k]&&FILL.indexOf(k)<0){seen[k]=1;if(take(k))filters.push({c:c,keys:[k],label:txt(r,c)})}})});
  [[/^(boy|male|men|man)$/,/^(m|male|boy|man)$/,"boys"],[/^(girl|female|women|woman)$/,/^(f|female|girl|woman)$/,"girls"]].forEach(function(g){
    var w=rest.trim().split(" ").filter(function(x){return g[0].test(x)})[0];if(!w)return;
    texts.some(function(c){var keys=M.rows.map(function(r){return clean(txt(r,c))}).filter(function(k){return g[1].test(k)});if(!keys.length||!/gender|sex|type|categor/.test(c.key))return false;take(w);filters.push({c:c,keys:keys,label:g[2]});return true})});
  cols.forEach(function(c){if(c.key)take(c.key)});
  if(rest.trim().split(/\s+/).some(function(w){return w&&FILL.indexOf(w)<0}))return;
  if(rankQ&&!om&&!last&&!named.length)return;
  var nums=cols.filter(function(c){return c.num&&!/\b(id|roll|no|sl|sn|serial|phone|mobile|pin|year|age|rank|code)\b/.test(c.key)});
  var col=asked||nums.filter(function(c){return /total|percent|grand|overall|aggregate/.test(c.key)})[0]||nums.filter(function(c){return /mark|score|grade point|gpa|cgpa/.test(c.key)})[0]||(nums.length===1?nums[0]:null);
  if(!col)return nums.length?"Rank by which column? Try “rank by "+nums[0].name+"”, e.g. “who is second in "+nums[0].name+"”.\nNumber columns: "+nums.map(function(c){return c.name}).join(", "):undefined;
  var list=M.rows.filter(function(r){return r.v[col.c]&&r.v[col.c].n!==null&&filters.every(function(f){return f.keys.indexOf(clean(txt(r,f.c)))>=0})});
  var note=filters.length?" among "+filters.map(function(f){return f.label}).join(", "):"";
  if(!list.length)return"No rows with a number in "+col.name+note+".";
  var low=last||/\b(lowest|bottom|least|smallest)\b/.test(s);
  list.sort(function(a,b){return low?a.v[col.c].n-b.v[col.c].n:b.v[col.c].n-a.v[col.c].n});
  function pos(v){return 1+list.filter(function(r){return low?r.v[col.c].n<v:r.v[col.c].n>v}).length}
  if(named.length)return named.map(function(r){var n=txt(r,lab);if(list.indexOf(r)<0)return n+" has no "+col.name+" value"+(note?" or is not"+note:"")+".";var v=r.v[col.c].n,p=pos(v),tie=list.filter(function(x){return x.v[col.c].n===v}).length-1;
    return n+" is "+suf(p)+(low?" from the bottom":"")+" of "+list.length+" by "+col.name+" ("+v+")"+note+(tie?", tied with "+tie+" other"+(tie>1?"s":""):"")+"."}).join("\n");
  var k=om&&om[1]?(ORD[om[1]]||parseInt(om[1],10)):1;
  /* "second highest" means the second different value */
  var vals=[];list.forEach(function(r){var v=r.v[col.c].n;if(vals.indexOf(v)<0)vals.push(v)});
  if(k<1||k>vals.length)return"There are only "+vals.length+" different "+col.name+" values"+note+".";
  var who=list.filter(function(r){return r.v[col.c].n===vals[k-1]});
  return suf(k)+(low?" from the bottom":"")+" by "+col.name+note+": "+who.map(function(r){return txt(r,lab)}).join(", ")+" ("+vals[k-1]+")"+(who.length>1?" — tied":"")+".";
}
window.__cxFirst.unshift(answer);
})();

/* script[216] #cosmos-maths-step04 (orig L6993) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 4: several answers and maths */
function one(w){return w.length>3&&!/^(plus|minus|times)$/.test(w)?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function clean(s){return String(s).toLowerCase().replace(/[’']s\b/g,"").replace(/(\d),(?=\d{2,3}\b)/g,"$1").replace(/%/g," percent ").replace(/\+/g," plus ").replace(/[,&]/g," and ").replace(/[^a-z0-9.\u0900-\u09ff]+/g," ").replace(/\.(?!\d)/g," ").replace(/\s+/g," ").trim().split(" ").map(one).join(" ")}
var FILL="what whats is are the a an of for in on by and me show give tell find get please calculate compute work out value number all both with also its their student person among column how much".split(" ").map(one);
var STAT={total:"total",sum:"total",average:"average",avg:"average",mean:"average",min:"min",minimum:"min",lowest:"min",smallest:"min",max:"max",maximum:"max",highest:"max",largest:"max",median:"median",count:"count",range:"range"};
var NAME={total:"Total",average:"Average",min:"Lowest",max:"Highest",median:"Median",count:"Count",range:"Range (highest − lowest)"};
function R(x){return+(Math.round(x*100)/100)}
function calc(k,n){var s=n.reduce(function(a,b){return a+b},0),o=n.slice().sort(function(a,b){return a-b}),h=o.length>>1;
  return k==="total"?s:k==="average"?s/n.length:k==="min"?o[0]:k==="max"?o[o.length-1]:k==="count"?n.length:k==="range"?o[o.length-1]-o[0]:o.length%2?o[h]:(o[h-1]+o[h])/2}
function sheet(){
  var M=LB.model();if(!M||!M.rows.length)return null;
  var cols=M.H.map(function(h){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[h.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return{c:h.c,name:h.name,key:clean(h.name),num:n>t}});
  return{M:M,cols:cols}}
/* reads one phrase into {stats, columns, filters}; null if any word is not understood */
function read(S,phrase){
  var rest=" "+phrase+" ";
  function take(w){var p=" "+w+" ",i=rest.indexOf(p);if(i<0)return -1;rest=rest.slice(0,i)+" "+new Array(w.length+1).join("_")+" "+rest.slice(i+p.length);return i}
  var cols=[],stats=[],filters=[];
  S.cols.filter(function(c){return c.num&&c.key}).sort(function(a,b){return b.key.length-a.key.length}).forEach(function(c){var i=take(c.key);if(i>=0)cols.push({col:c,at:i})});
  S.cols.filter(function(c){return !c.num}).forEach(function(c){var seen={};S.M.rows.forEach(function(r){var x=r.v[c.c],k=x?clean(x.t):"";if(k.length>1&&!seen[k]&&FILL.indexOf(k)<0&&!STAT[k]){seen[k]=1;var i=take(k);if(i>=0)filters.push({c:c,keys:[k],label:x.t,at:i})}})});
  [[/^(boy|male|men|man)$/,/^(m|male|boy|man)$/,"Boys"],[/^(girl|female|women|woman)$/,/^(f|female|girl|woman)$/,"Girls"]].forEach(function(g){
    var w=rest.trim().split(/\s+/).filter(function(x){return g[0].test(x)})[0];if(!w)return;
    S.cols.some(function(c){if(c.num||!/gender|sex|type|categor/.test(c.key))return false;var keys=S.M.rows.map(function(r){return r.v[c.c]?clean(r.v[c.c].t):""}).filter(function(k){return g[1].test(k)});if(!keys.length)return false;filters.push({c:c,keys:keys,label:g[2],at:take(w)});return true})});
  var words=rest.trim().split(/\s+/),left=[];
  words.forEach(function(w){if(STAT[w]){if(stats.indexOf(STAT[w])<0)stats.push(STAT[w])}else if(w&&!/^_+$/.test(w)&&FILL.indexOf(w)<0)left.push(w)});
  if(left.length)return null;
  cols.sort(function(a,b){return a.at-b.at});filters.sort(function(a,b){return a.at-b.at});
  return{stats:stats,cols:cols.map(function(x){return x.col}),filters:filters}}
/* row sets: two values of one column are answered separately, different columns narrow together */
function groups(S,filters){
  var by={},order=[];filters.forEach(function(f){if(!by[f.c.c]){by[f.c.c]=[];order.push(f.c.c)}by[f.c.c].push(f)});
  var sets=[{label:"",rows:S.M.rows}];
  order.forEach(function(k){var next=[];sets.forEach(function(s){by[k].forEach(function(f){next.push({label:(s.label?s.label+", ":"")+f.label,rows:s.rows.filter(function(r){return r.v[f.c.c]&&f.keys.indexOf(clean(r.v[f.c.c].t))>=0})})})});sets=next});
  return sets}
function nums(rows,col){var n=[];rows.forEach(function(r){if(r.v[col.c]&&r.v[col.c].n!==null)n.push(r.v[col.c].n)});return n}
/* one value such as "total fees" or "highest marks of girls" */
function term(S,phrase,fallback){
  var p=read(S,phrase);if(!p||p.stats.length>1||p.cols.length>1)return null;
  var col=p.cols[0]||(fallback&&fallback.col);if(!col)return null;
  var k=p.stats[0]||(fallback&&fallback.stat)||"total",g=groups(S,p.filters);if(g.length!==1)return null;
  var n=nums(g[0].rows,col);if(!n.length)return null;
  return{v:calc(k,n),col:col,stat:k,label:NAME[k].toLowerCase()+" "+col.name+(g[0].label?" ("+g[0].label+")":"")}}
function answer(q){
  var s=clean(q),m,S;
  if(!/\b(percent|total|sum|average|avg|mean|min|max|minimum|maximum|highest|lowest|largest|smallest|median|range|count|difference|half|double)\b/.test(s))return;
  S=sheet();if(!S)return;
  var lead="(?:(?:what|whats|calculate|find|show|give|tell|compute|get)(?: is)?(?: me)?(?: the)? )?";
  /* 15 percent of total fees */
  if(m=s.match(new RegExp("^"+lead+"([\\d.]+) percent (?:of )?(.+)$"))){var a=term(S,m[2]);if(a)return m[1]+"% of "+a.label+" ("+R(a.v)+") = "+R(a.v*m[1]/100);return}
  if(m=s.match(new RegExp("^"+lead+"(half|double) (?:of )?(.+)$"))){var h=term(S,m[2]);if(h)return(m[1]==="half"?"Half":"Double")+" of "+h.label+" ("+R(h.v)+") = "+R(m[1]==="half"?h.v/2:h.v*2);return}
  /* total fees plus 18 percent, average marks minus 5 */
  if(m=s.match(/^(.+?) (plus|add|minus|less|times|multiplied by|divided by) ([\d.]+)( percent)?(?: (?:gst|tax))?$/)){var b=term(S,m[1]);if(!b)return;var x=+m[3],op=m[2],y=m[4]?b.v*x/100:x;
    var out=/plus|add/.test(op)?b.v+y:/minus|less/.test(op)?b.v-y:/times|multiplied/.test(op)?b.v*x:x?b.v/x:null;if(out===null)return"I cannot divide by zero.";
    return b.label+" = "+R(b.v)+"\n"+op+" "+x+(m[4]?"% ("+R(y)+")":"")+" = "+R(out)}
  /* difference between highest and lowest marks */
  if(m=s.match(new RegExp("^"+lead+"difference (?:between|of|in) (.+?) and (.+)$"))){
    var p2=read(S,m[2]),p1=read(S,m[1]);if(!p1||!p2)return;
    var shared={col:p2.cols[0]||p1.cols[0],stat:p2.stats[0]||p1.stats[0]};
    var t1=term(S,m[1],shared),t2=term(S,m[2],{col:p1.cols[0]||shared.col,stat:shared.stat});if(!t1||!t2)return;
    return t1.label+": "+R(t1.v)+"\n"+t2.label+": "+R(t2.v)+"\nDifference: "+R(Math.abs(t1.v-t2.v))}
  /* several statistics, columns or groups at once */
  var p=read(S,s);if(!p||!p.stats.length||!p.cols.length)return;
  var g=groups(S,p.filters);
  if(p.stats.length<2&&p.cols.length<2&&g.length<2&&p.stats[0]!=="range")return;
  var lines=[];
  g.forEach(function(set){p.cols.forEach(function(c){var n=nums(set.rows,c);lines.push(c.name+(set.label?" ("+set.label+")":"")+":");
    if(!n.length){lines.push("• no numbers");return}p.stats.forEach(function(k){lines.push("• "+NAME[k]+": "+R(calc(k,n)))})})});
  return lines.join("\n")}
window.__cxFirst.push(function(q){
  var a=answer(q);if(a)return a;
  /* everyday words such as "pay" or "score" */
  var w=window.CosmosWords&&window.CosmosWords.reword(q);return w&&w!==q?answer(w):undefined});
})();

/* script[217] #cosmos-lists-step05 (orig L7070) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 5: lists, column names, duplicates, summaries (read only) */
function one(w){return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function clean(s){return String(s).toLowerCase().replace(/[’']s\b/g,"").replace(/[^a-z0-9\u0900-\u09ff]+/g," ").trim().split(" ").map(one).join(" ")}
var FILL="list show display give get tell me what which who are is there all the a an of in on from for with and please can you do we i have any every whole this that my our data sheet table entry record row value".split(" ").map(one);
var PEOPLE="student person people employee member staff child children".split(" ").map(one);
function R(x){return+(Math.round(x*100)/100)}
function cap(a,n){return a.slice(0,n).join("\n")+(a.length>n?"\n… and "+(a.length-n)+" more":"")}
function answer(q){
  var s=clean(q),M=LB.model();if(!M||!M.rows.length||!s)return;
  var cols=M.H.map(function(h){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[h.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return{c:h.c,name:h.name,key:clean(h.name),num:n>t}});
  var texts=cols.filter(function(c){return !c.num}),lab=texts.filter(function(c){return /name|student|employee|item|product/.test(c.key)})[0]||texts[0]||cols[0];
  function txt(r,c){var x=r.v[c.c];return x?x.t:""}
  var rest=" "+s+" ";
  function take(w){var p=" "+w+" ",i=rest.indexOf(p);if(i<0)return false;rest=rest.slice(0,i)+" "+rest.slice(i+p.length);return true}
  function left(){return rest.trim().split(/\s+/).filter(function(w){return w&&FILL.indexOf(w)<0})}
  /* column names */
  if(/\b(column|heading|header|field)\b/.test(s)){["column","heading","header","field","name","title","how many"].forEach(function(w){take(one(w))});take("how");take("many");
    if(left().length)return;return cols.length+" columns:\n"+cols.map(function(c){return"• "+c.name+(c.num?" (numbers)":" (text)")}).join("\n")}
  var asked=[];cols.slice().sort(function(a,b){return b.key.length-a.key.length}).forEach(function(c){if(c.key&&take(c.key))asked.push(c)});
  /* duplicates */
  if(/\b(duplicate|duplicated|repeated|repeat|repeating|same)\b/.test(s)){
    ["duplicate","duplicated","repeated","repeat","repeating","same","find","check","twice","than","once","more","name"].forEach(take);
    if(left().length)return;
    var keys=asked.length?asked:null,seen={},order=[];
    M.rows.forEach(function(r){var use=keys||cols,v=use.map(function(c){return clean(txt(r,c))}),k=v.join("|");if(!v.join(""))return;if(!seen[k]){seen[k]={label:use.map(function(c){return txt(r,c)}).join(" | "),rows:[]};order.push(k)}seen[k].rows.push(r.r+1)});
    var d=order.filter(function(k){return seen[k].rows.length>1}),what=keys?keys.map(function(c){return c.name}).join(" + "):"whole rows";
    if(!d.length)return"No duplicates found in "+what+" ("+M.rows.length+" rows checked).";
    return"Duplicates in "+what+":\n"+cap(d.map(function(k){return"• "+seen[k].label+": "+seen[k].rows.length+" times (rows "+seen[k].rows.join(", ")+")"}),20)+"\nNothing was changed."}
  /* summary */
  if(/\b(summary|summarise|summarize|overview)\b/.test(s)){
    ["summary","summarise","summarize","overview","quick","short"].forEach(take);if(left().length)return;
    var list=asked.length?asked:cols;
    return M.rows.length+" rows, "+cols.length+" columns.\n"+list.map(function(c){var v=M.rows.map(function(r){return txt(r,c)}).filter(Boolean),blank=M.rows.length-v.length,tail=blank?", "+blank+" blank":"";
      if(c.num){var n=[];M.rows.forEach(function(r){var x=r.v[c.c];if(x&&x.n!==null)n.push(x.n)});if(/\b(id|roll|phone|mobile|serial)\b/.test(c.key))return"• "+c.name+": "+n.length+" numbers"+tail;var t=n.reduce(function(a,b){return a+b},0);return"• "+c.name+": total "+R(t)+", average "+R(t/n.length)+", lowest "+SOmin(0,n)+", highest "+SOmax(0,n)+tail}
      var u={};v.forEach(function(x){u[clean(x)]=1});return"• "+c.name+": "+v.length+" entries, "+Object.keys(u).length+" different"+tail}).join("\n")}
  /* lists */
  var uniq=/\b(unique|different|distinct)\b/.test(s);["unique","different","distinct"].forEach(take);
  var filters=[];texts.forEach(function(c){var seen={};M.rows.forEach(function(r){var k=clean(txt(r,c));if(k.length>1&&!seen[k]&&FILL.indexOf(k)<0){seen[k]=1;if(take(k))filters.push({c:c,keys:[k],label:txt(r,c)})}})});
  [[/^(boy|male|men|man)$/,/^(m|male|boy|man)$/,"Boys"],[/^(girl|female|women|woman)$/,/^(f|female|girl|woman)$/,"Girls"]].forEach(function(g){
    var w=rest.trim().split(/\s+/).filter(function(x){return g[0].test(x)})[0];if(!w)return;
    texts.some(function(c){if(!/gender|sex|type|categor/.test(c.key))return false;var keys=M.rows.map(function(r){return clean(txt(r,c))}).filter(function(k){return g[1].test(k)});if(!keys.length)return false;take(w);filters.push({c:c,keys:keys,label:g[2]});return true})});
  var people=false;PEOPLE.forEach(function(w){if(take(w))people=true});
  var named=take("name");
  if(left().length)return;
  var target=asked[0]||(named||people||filters.length?lab:null);
  if(!target||asked.length>1)return;
  if(!/^(list|show|display|give|get|tell|what|which|who|all|name)\b/.test(s)&&!uniq&&!asked.length)return;
  var by={};filters.forEach(function(f){(by[f.c.c]=by[f.c.c]||[]).push(f)});
  var rows=M.rows.filter(function(r){return Object.keys(by).every(function(k){return by[k].some(function(f){return f.keys.indexOf(clean(txt(r,f.c)))>=0})})});
  var note=filters.length?" ("+filters.map(function(f){return f.label}).join(", ")+")":"";
  if(!rows.length)return"No rows match"+note+".";
  var count={},order=[];rows.forEach(function(r){var t=txt(r,target);if(!t)return;var k=clean(t);if(!count[k]){count[k]={t:t,n:0};order.push(k)}count[k].n++});
  if(!order.length)return target.name+" is empty.";
  if(target!==lab&&!target.num&&(uniq||!filters.length))return order.length+" different "+target.name+" values"+note+":\n"+cap(order.map(function(k){return"• "+count[k].t+(count[k].n>1?" ("+count[k].n+")":"")}),50);
  if(uniq)return order.length+" different "+target.name+" values"+note+":\n"+cap(order.map(function(k){return"• "+count[k].t}),50);
  var lines=rows.filter(function(r){return txt(r,target)}).map(function(r){return"• "+(target!==lab?txt(r,lab)+": ":"")+txt(r,target)});
  return target.name+note+" — "+lines.length+":\n"+cap(lines,50)}
window.__cxFirst.push(answer);
})();

/* script[218] #cosmos-bulk-step06 (orig L7133) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 6: bulk edits. Only data rows are changed, never the heading row. */
var N="(-?\\d+(?:\\.\\d+)?)\\s*(%|percent)?",ALL="(?:(?:all|every|each)(?:\\s+of)?\\s+)?(?:the\\s+)?";
function rx(s){return new RegExp("^"+s+"$","i")}
function cols(M,p){var out=[],parts=p.trim().split(/\s*(?:,|&|\band\b)\s*/i);
  for(var i=0;i<parts.length;i++){var w=parts[i].replace(rx(ALL+"(.*)"),"$1").replace(/(?:'s|’s)?\s+(?:column|col|values?|cells?)$/i,"").trim(),lt=w.match(/^(?:column|col)\s+([a-z]{1,2})$/i);
    var hit=M.H.filter(function(h){return lt?DX.ref(h.c,0).slice(0,-1)===lt[1].toUpperCase():LB.norm(h.name)===LB.norm(w)})[0];if(!hit)return null;out.push(hit)}
  return out}
function filter(M,kind,text){
  if(!text)return{rows:M.rows,note:""};
  var t=text.trim().replace(rx(ALL+"(.*)"),"$1");
  if(/^(where|if|when|whose)$/i.test(kind)){var c=LB.cond(M,t);return c.err?c:{rows:M.rows.filter(c.f),note:" where "+t}}
  var g=/^(boys?|males?|men)$/i.test(t)?/^(m|male|boy|man)$/i:/^(girls?|females?|women)$/i.test(t)?/^(f|female|girl|woman)$/i:null;
  var rows=M.rows.filter(function(r){return M.H.some(function(h){var v=r.v[h.c].t;return g?/gender|sex|type|categor/i.test(h.name)&&g.test(v):v.toLowerCase()===t.toLowerCase()})});
  return rows.length?{rows:rows,note:" for "+t}:{err:"I found no rows for “"+t+"”, so I changed nothing."}}
function parse(q){
  var tail=q.match(/^(.*?)(?:\s+(where|if|when|whose|for|in)\s+(.+))?$/i),body=tail[1],m,o=null;
  if(m=body.match(rx("(?:add|plus)\\s+"+N+"(?:\\s+(?:more|extra|bonus))?(?:\\s+[a-z]+)??\\s+(?:to|in|into)\\s+(.+)")))o={op:"+",n:+m[1],pc:m[2],col:m[3]};
  else if(m=body.match(rx("(?:subtract|deduct|remove|reduce|minus|cut)\\s+"+N+"(?:\\s+[a-z]+)??\\s+from\\s+(.+)")))o={op:"-",n:+m[1],pc:m[2],col:m[3]};
  else if(m=body.match(rx("(increase|raise|decrease|reduce|lower)\\s+(.+?)\\s+by\\s+"+N)))o={op:/^(inc|rai)/i.test(m[1])?"+":"-",col:m[2],n:+m[3],pc:m[4]};
  else if(m=body.match(rx("(multiply|divide)\\s+(.+?)\\s+(?:by|with)\\s+"+N)))o={op:/^m/i.test(m[1])?"*":"/",col:m[2],n:+m[3]};
  else if(m=body.match(rx("(double|halve)\\s+(.+)")))o={op:/^d/i.test(m[1])?"*":"/",n:2,col:m[2]};
  else if(m=q.match(rx("give\\s+"+N+"\\s+(?:extra|bonus|more|grace)\\s+(.+?)\\s+to\\s+(.+)")))return{op:"+",n:+m[1],pc:m[2],col:m[3],kind:"for",text:/^(all|everyone|everybody)$/i.test(m[4])?"":m[4]};
  else if(m=body.match(rx("(?:set|change|make|update|put|fill)\\s+(.+?)\\s+(?:to|as|=|with|equal to)\\s+(.+)")))o={op:"=",col:m[1],val:m[2].replace(/^["'“](.*)["'”]$/,"$1")};
  else if(m=body.match(rx("(?:clear|empty|erase|blank out)\\s+(.+)")))o={op:"=",col:m[1],val:""};
  if(o){o.kind=tail[2];o.text=tail[3]}
  return o}
function answer(q){
  q=LB.cl(q);var o=parse(q);if(!o)return;
  var M=LB.model();if(!M||!M.rows.length)return;
  var cs=cols(M,o.col);if(!cs)return;
  if(o.op==="="&&/^=/.test(o.val))return; /* formulas go to the formula rules */
  if(o.op==="/"&&!o.n)return"I cannot divide by zero, so I changed nothing.";
  var f=filter(M,o.kind,o.text);if(f.err)return f.err;if(!f.rows.length)return"No rows match, so I changed nothing.";
  var A=AmiyoApp,before=A.snapshot(),C=DX.sheet().cells,done=0,skip=0;
  f.rows.forEach(function(r){cs.forEach(function(h){
    var id=DX.ref(h.c,0).slice(0,-1)+(r.r+1),cell=C[id],raw=cell&&cell.raw!=null?String(cell.raw):"";
    if(A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)){skip++;return}
    var next=o.val;
    if(o.op!=="="){var x=r.v[h.c].n;if(x===null||raw.charAt(0)==="="){skip++;return}var d=o.pc&&(o.op==="+"||o.op==="-")?x*o.n/100:o.n;
      next=String(+((o.op==="+"?x+d:o.op==="-"?x-d:o.op==="*"?x*d:x/d)).toFixed(4)*1)}
    if(raw===next)return;if(!cell)cell=C[id]={raw:"",fmt:{},numfmt:"general"};cell.raw=next;done++})});
  var names=cs.map(function(h){return h.name}).join(" and ");
  if(!done)return"Nothing to change in "+names+f.note+(skip?" ("+skip+" cell(s) are not plain numbers or are locked).":".");
  DX.undo(before);
  var what=o.op==="="?(o.val===""?"Cleared "+names:"Set "+names+" to "+o.val):o.op==="+"?"Added "+o.n+(o.pc?"%":"")+" to "+names:o.op==="-"?"Subtracted "+o.n+(o.pc?"%":"")+" from "+names:(o.op==="*"?"Multiplied ":"Divided ")+names+" by "+o.n;
  return what+f.note+": "+done+" cell(s) changed. The heading row is untouched."+(skip?"\nSkipped "+skip+" cell(s) that are blank, text, formulas or locked.":"")+"\nPress Ctrl+Z to undo."}
window.__cxFirst.unshift(answer);
})();

/* script[219] #cosmos-cols-step07 (orig L7185) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 7: column tasks */
var hidden={},style=null;
function L(c){return DX.ref(c,0).slice(0,-1)}
function filled(x){return!!x&&x.raw!==""&&x.raw!=null}
function grid(){var C=DX.sheet().cells,top=1e9,bot=-1,max=-1;Object.keys(C).forEach(function(id){if(!filled(C[id]))return;var p=DX.parse(id);if(!p)return;top=Math.min(top,p.r);bot=Math.max(bot,p.r);max=Math.max(max,p.c)});return{C:C,top:top,bot:bot,max:max,formula:Object.keys(C).some(function(id){return String(C[id].raw||"").charAt(0)==="="})}}
function txt(c,r){var id=L(c)+(r+1);return filled(DX.sheet().cells[id])?String(AmiyoApp.text(id)):""}
function put(c,r,v){var C=DX.sheet().cells,id=L(c)+(r+1);if(!C[id])C[id]={raw:"",fmt:{},numfmt:"general"};C[id].raw=String(v)}
function find(M,w){w=w.trim().replace(/^(?:the\s+)?(?:column\s+)?/i,"").replace(/\s+columns?$/i,"");var lt=/^column\s+/i.test(w);return M.H.filter(function(h){return LB.norm(h.name)===LB.norm(w)})[0]||null}
function change(fn){var A=AmiyoApp,k=A.stacks(),before=A.snapshot();fn();A.setStacks(k);DX.undo(before)}
function paint(){
  var sheet=AmiyoApp.workbook.active,list=hidden[sheet]||[],th=document.querySelector("th.colhead");if(!th)return;
  var tb=th.closest("table");if(!tb.id)tb.id="cxGrid";var css="";
  if(list.length){var g=grid();for(var c=0;c<=g.max;c++)if(list.indexOf(txt(c,g.top))>=0){var n=c+2,s="#"+tb.id;css+=s+" col:nth-child("+n+"){width:0!important}"+s+" tr>*:nth-child("+n+"){font-size:0!important;padding:0!important;border:0!important;overflow:hidden!important;max-width:0!important}"+s+" th:nth-child("+n+") *{display:none!important}"}}
  if(!style){style=document.createElement("style");document.head.appendChild(style)}if(style.textContent!==css)style.textContent=css;
  if(!!window.__amNoColCull!==!!css){window.__amNoColCull=!!css;if(AmiyoApp.numCols>100)setTimeout(function(){window.__AmiyoCtx.buildTable();AmiyoApp.renderAll()},0)}}
/* painted via command handlers & sheet switch without 700ms polling */
if(window.__AmiyoGridHooks)window.__AmiyoGridHooks.push(function(){if(Object.keys(hidden).length)paint()});
function answer(q){
  q=LB.cl(q);var m,M=LB.model();if(!M||!M.rows.length)return;
  var g=grid(),sheet=AmiyoApp.workbook.active,A=AmiyoApp;
  /* hide and unhide */
  if(/^(?:unhide|show)\s+(?:all\s+|the\s+)?(?:hidden\s+)?columns?$|^unhide(?:\s+all)?$/i.test(q)){if(!(hidden[sheet]||[]).length)return;delete hidden[sheet];paint();return"All columns are visible again."}
  if(m=q.match(/^(hide|unhide|show)\s+(?:the\s+)?(?:column\s+)?(.+?)(?:\s+column)?$/i)){var parts=m[2].split(/\s*(?:,|\band\b)\s*/i).map(function(x){return find(M,x)});if(parts.some(function(x){return!x}))return;
    var names=parts.map(function(h){return h.name}),cur=hidden[sheet]||[];
    if(/^hide$/i.test(m[1])){hidden[sheet]=cur.concat(names.filter(function(n){return cur.indexOf(n)<0}));paint();return"Hid "+names.join(", ")+". The data is still there. Say “unhide columns” to bring it back (a reload also does)."}
    if(!names.some(function(n){return cur.indexOf(n)>=0}))return;hidden[sheet]=cur.filter(function(n){return names.indexOf(n)<0});paint();return"Showing "+names.join(", ")+" again."}
  /* serial numbers */
  if(/^(?:add|fill|put|give|make|insert|generate|create)\b.*\b(?:serial\s*(?:numbers?|no)|s\.?\s?no|sl\.?\s?no|sr\.?\s?no)\b|^number\s+(?:the\s+|all\s+)?rows$/i.test(q)){
    var has=M.H.filter(function(h){return/^(s ?no|sl ?no|sr ?no|serial( (no|number))?)$/.test(h.name.toLowerCase().replace(/[^a-z]+/g," ").trim())})[0];
    change(function(){var c=has?has.c:0;if(!has){A.structure.insertCol(0);put(0,g.top,"S.No")}M.rows.forEach(function(r,i){put(c,r.r,i+1)})});paint();
    return(has?"Filled "+has.name:"Added an S.No column at the start")+" with 1 to "+M.rows.length+". Ctrl+Z undoes it."}
  /* grade from marks */
  if(m=q.match(/^(?:fill|give|add|assign|calculate|make|create|generate|put)\b.*?\bgrades?\b(?:\s+column)?(?:\s+(?:from|based on|using|by|for|according to)\s+(.+))?$/i)){
    var src=m[1]?find(M,m[1].replace(/^(?:the\s+)?/,"")):M.H.filter(function(h){return/total|percent/i.test(h.name)})[0]||M.H.filter(function(h){return/mark|score/i.test(h.name)})[0];
    if(!src)return"Which column has the marks? Say “fill grade from <column name>”.";
    var vals=M.rows.map(function(r){return r.v[src.c].n});if(vals.every(function(v){return v===null}))return src.name+" has no numbers, so I changed nothing.";
    if(vals.some(function(v){return v!==null&&(v>100||v<0)}))return src.name+" has values outside 0–100, so I can’t grade it safely. Use a percentage column.";
    var gc=M.H.filter(function(h){return/^grade$/i.test(h.name.trim())})[0],at=gc?gc.c:g.max+1;
    change(function(){A.grow(g.bot+1,at+1);if(!gc)put(at,g.top,"Grade");M.rows.forEach(function(r,i){var v=vals[i];if(v!==null)put(at,r.r,v>=90?"A+":v>=80?"A":v>=70?"B":v>=60?"C":v>=40?"D":"F")})});
    return"Filled Grade (column "+L(at)+") from "+src.name+".\nScale: A+ 90+, A 80+, B 70+, C 60+, D 40+, F below 40. Ctrl+Z undoes it."}
  /* merge two columns into a new one */
  if(m=q.match(/^(?:merge|combine|join)\s+(?:columns?\s+)?(.+?)\s+(?:and|with|&|,)\s+(.+?)(?:\s+(?:into|as|to)\s+(.+))?$/i)){
    var a=find(M,m[1]),b=find(M,m[2]);if(!a||!b)return;var nm=m[3]?m[3].replace(/\s+column$/i,""):a.name+" "+b.name,end=g.max+1;
    change(function(){A.grow(g.bot+1,end+1);put(end,g.top,nm);M.rows.forEach(function(r){put(end,r.r,[r.v[a.c].t,r.v[b.c].t].filter(Boolean).join(" "))})});
    return"Merged "+a.name+" and "+b.name+" into “"+nm+"” (column "+L(end)+"). The original columns are kept. Ctrl+Z undoes it."}
  /* split one column */
  if(m=q.match(/^split\s+(?:the\s+)?(?:column\s+)?(.+?)(?:\s+column)?(?:\s+into\s+(.+?))?(?:\s+(?:by|on|at)\s+(space|comma|dash|hyphen|slash|[,\/|-]))?$/i)){
    var h=find(M,m[1]);if(!h)return;var key=(m[3]||"space").toLowerCase(),sep={space:/\s+/,comma:/\s*,\s*/,dash:/\s*-\s*/,hyphen:/\s*-\s*/,slash:/\s*\/\s*/}[key]||new RegExp("\\s*\\"+key+"\\s*");
    var pieces=M.rows.map(function(r){return r.v[h.c].t.trim().split(sep)}),n=Math.min(6,SOmax(0,pieces.map(function(p){return p.length})));
    var heads=m[2]?m[2].split(/\s*(?:,|\band\b)\s*/i):[];if(heads.length)n=Math.max(2,heads.length);
    if(!pieces.some(function(p){return p.length>1}))return"No "+h.name+" value contains a "+key+", so there is nothing to split.";
    change(function(){for(var j=0;j<n;j++){var c=h.c+1+j;A.structure.insertCol(c);put(c,g.top,heads[j]||h.name+" "+(j+1))}M.rows.forEach(function(r,i){for(var j=0;j<n;j++){var p=pieces[i];put(h.c+1+j,r.r,(j===n-1?p.slice(j).join(" "):p[j])||"")}})});paint();
    return"Split "+h.name+" into "+n+" columns next to it. The original is kept. Ctrl+Z undoes it."}
  /* move a column */
  if(m=q.match(/^(?:move|shift|put)\s+(?:the\s+)?(?:column\s+)?(.+?)(?:\s+column)?\s+(?:(before|after)\s+(.+)|(?:to|at)\s+(?:the\s+)?(start|beginning|front|first|end|last))$/i)){
    var s=find(M,m[1]);if(!s)return;var to;
    if(m[2]){var t=find(M,m[3]);if(!t)return;to=/after/i.test(m[2])?t.c+1:t.c}else to=/end|last/i.test(m[4])?g.max+1:M.H[0].c;
    if(to===s.c||to===s.c+1)return s.name+" is already there.";
    if(g.formula)return"This sheet has formulas, and moving a column could break them, so I changed nothing. Drag or cut and paste it yourself and check the formulas.";
    change(function(){var from=s.c>=to?s.c+1:s.c;A.structure.insertCol(to);var C=DX.sheet().cells;for(var r=0;r<=g.bot;r++){var old=C[L(from)+(r+1)];if(old)C[L(to)+(r+1)]=JSON.parse(JSON.stringify(old))}A.structure.deleteCol(from)});paint();
    return"Moved "+s.name+". Ctrl+Z undoes it."}
}
window.__cxFirst.unshift(answer);
})();

/* script[220] #cosmos-sheet-step08 (orig L7251) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 8: sheet tasks (undo and redo already work) */
function $(i){return document.getElementById(i)}
function clickIt(i){var b=$(i);if(!b)return false;b.click();return true}
function L(c){return DX.ref(c,0).slice(0,-1)}
function freeze(cls,btn,what){var t=(document.querySelector("th.colhead")||{}).closest?document.querySelector("th.colhead").closest("table"):null;if(!t)return;if(t.classList.contains(cls))return what+" is already frozen.";if(!clickIt(btn))return;return"Froze "+what.toLowerCase()+". Say “unfreeze” to release it."}
function newSheet(name){
  var A=AmiyoApp,w=A.workbook,had=Object.keys(w.sheets);
  var add=document.querySelector(".tab-add")||$("btnSidebarAddSheet");if(!add)return null;add.click();
  var made=Object.keys(w.sheets).filter(function(k){return had.indexOf(k)<0})[0];if(!made)return null;
  name=(name||"").replace(/[\[\]:*?\/\\]/g,"-").slice(0,31).trim();
  if(name&&name!==made){var base=name,n=1;while(w.sheets[name])name=base+" ("+(++n)+")";
    var k=A.stacks(),snap=JSON.parse(A.snapshot()),wb=snap.sheets?snap:snap.workbook;
    if(wb&&wb.sheets&&wb.sheets[made]){wb.sheets[name]=wb.sheets[made];delete wb.sheets[made];if(wb.sheets[name].name)wb.sheets[name].name=name;wb.order=wb.order.map(function(x){return x===made?name:x});wb.active=name;A.restore(JSON.stringify(snap));A.setStacks(k);A.scheduleSave();made=name}}
  return made}
function chart(M,type,valueText,byText){
  var A=AmiyoApp;
  function col(w){w=String(w).replace(/^(?:the\s+|all\s+)+/i,"").replace(/\s+column$/i,"").trim();return M.H.filter(function(h){return LB.norm(h.name)===LB.norm(w)})[0]}
  var isNum=function(h){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[h.c];if(x.t==="")return;x.n!==null?n++:t++});return n>t};
  var v=valueText?col(valueText):M.H.filter(function(h){return isNum(h)&&!/\b(s ?no|serial|roll|id|phone|age)\b/i.test(h.name)})[0];
  if(!v)return valueText?"There is no “"+valueText+"” column on this sheet. Columns: "+M.H.map(function(h){return h.name}).join(", ")+".":"Which number column should I chart? Say “chart of <column>”.";
  if(!isNum(v))return v.name+" has no numbers to chart.";
  var lab=byText?col(byText):M.H.filter(function(h){return !isNum(h)&&/name|item|student|product/i.test(h.name)})[0]||M.H.filter(function(h){return !isNum(h)})[0];
  if(!lab)return byText?"I could not find a column called “"+byText+"”.":"I need a text column for the labels.";
  var order=[],sum={},label={};M.rows.forEach(function(r){var t=r.v[lab.c].t,key=t.toLowerCase(),x=r.v[v.c].n;if(!t||x===null)return;if(!(key in sum)){sum[key]=0;label[key]=t;order.push(key)}sum[key]+=x});
  if(!order.length)return"There is nothing to chart.";
  var repeated=order.length<M.rows.length,range,title=v.name+" by "+lab.name,where="";
  if(!repeated&&v.c===lab.c+1){var r1=M.rows[0].r,r2=M.rows[M.rows.length-1].r;range=L(lab.c)+r1+":"+L(v.c)+(r2+1)}
  else{var made=newSheet("Chart data");if(!made)return"I could not add a sheet for the chart data.";
    A.setCell("A1",lab.name);A.setCell("B1",v.name);order.forEach(function(k,i){A.setCell("A"+(i+2),label[k]);A.setCell("B"+(i+2),String(+sum[k].toFixed(4)))});A.renderAll();range="A1:B"+(order.length+1);where=" on a new “"+made+"” sheet"+(repeated?" (totals per "+lab.name+")":"")}
  var res=A.chart.create({type:type,range:range,title:title});
  if(res&&res.error)return"I could not make the chart: "+res.error;
  return"Made a "+type+" chart of "+title+where+"."}
function answer(q){
  q=LB.cl(q);var m,s=q.toLowerCase();
  if(/^unfreeze(?:\s+(?:all|panes?|the\s+(?:top\s+)?row|the\s+(?:first\s+)?column))?$/.test(s))return clickIt("btnUnfreezePanes")?"Unfroze the panes.":undefined;
  if(/^freeze(?:\s+the)?\s+(?:(?:top|first|header|heading)\s+row|headers?|headings?)$/.test(s))return freeze("freeze-top-row","btnFreezeTopRow","The top row");
  if(/^freeze(?:\s+the)?\s+(?:first|left)\s+column$/.test(s)||s==="freeze column a")return freeze("freeze-first-col","btnFreezeFirstCol","The first column");
  if(m=q.match(/^(?:(?:add|create|make|open|insert)\s+(?:a\s+|an\s+)?)?(?:new|blank|another)\s+(?:blank\s+)?(?:sheet|tab)(?:\s+(?:called|named)\s+(.+))?$/i)||q.match(/^(?:add|create|make|insert)\s+(?:a\s+)?(?:sheet|tab)(?:\s+(?:called|named)\s+(.+))?$/i)){
    var made=newSheet(m[1]&&m[1].replace(/^["'“]|["'”]$/g,""));return made?"Added the sheet “"+made+"”. You are on it now.":undefined}
  if(m=q.match(/^(?:go|switch|move|back)\s+(?:back\s+)?to\s+(?:the\s+)?(?:sheet\s+|tab\s+)?(.+?)(?:\s+(?:sheet|tab))?$/i)){
    var A=AmiyoApp,want=m[1].toLowerCase(),hit=Object.keys(A.workbook.sheets).filter(function(k){return k.toLowerCase()===want||k.toLowerCase()==="sheet "+want})[0];if(!hit)return;
    var st=A.stacks(),snap=JSON.parse(A.snapshot()),wb=snap.sheets?snap:snap.workbook;wb.active=hit;A.restore(JSON.stringify(snap));A.setStacks(st);return"You are on “"+hit+"” now."}
  if(m=q.match(/^(?:download|export|save)(?:\s+(?:the\s+|this\s+)?(?:sheet|file|workbook|data))?(?:\s+(?:as|to|in)?\s*(?:an?\s+)?(csv|excel|xlsx|pdf|json))?(?:\s+file)?$/i)){
    var f=(m[1]||"xlsx").toLowerCase();if(f==="excel")f="xlsx";var id={csv:"optExportCsv",xlsx:"optExportXlsx",pdf:"optExportPdf",json:"optExportJson"}[f];
    return clickIt(id)?(f==="pdf"?"Opening the PDF export.":"Downloading the "+f.toUpperCase()+" file."):undefined}
  if(m=q.match(/^(?:(?:make|create|draw|add|insert|show|plot|build|give)\s+(?:me\s+)?(?:an?\s+)?)?(?:(bar|column|line|pie|area|doughnut|donut)\s+)?(chart|graph|plot)(?:\s+(?:of|for)\s+(.+?))?(?:\s+(?:by|per|against|vs)\s+(.+))?$/i)){
    var M=LB.model();if(!M||!M.rows.length)return"The sheet is empty, so there is nothing to chart.";
    var type=(m[1]||"column").toLowerCase().replace("donut","doughnut");return chart(M,type,m[3],m[4])}
}
window.__cxFirst.unshift(answer);
})();

/* script[221] #cosmos-count-step02b (orig L7306) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst)return;var LB=CX.lib;
/* COSMOS step 2b: count and share questions, second pass.
   (1) several values at once across two columns: "how many boys and girls are from Delhi", "how many girls from Pune and Delhi"
   (2) counts spread over a column: "how many boys in each city", "boys and girls per city", "Pen by Item"
   (3) yes/no checks: "is there anyone named Sita", "are there any students from Chennai", "do we have Pen"
   (4) "not" on a column named in the question: "how many items are not Pen" counts rows, not kinds
   (5) share in both directions: "percent of boys from Delhi", "what percent of Delhi students are girls"
   (6) Hindi / Bengali words: "kitne ladke aur ladkiyan hain" */
function low(s){return String(s).toLowerCase()}
function one(w){return w.length>3?w.replace(/ies$/,"y").replace(/([^s])s$/,"$1"):w}
function words(s){return low(s).replace(/[’']s\b/g,"").split(/[^a-z0-9\u0900-\u09ff]+/).filter(Boolean)}
function pct(n,d){return d?(Math.round(n/d*1000)/10)+"%":"0%"}
var NOUN="students?|people|persons?|items?|rows?|records?|entries|members?|employees?|customers?|products?|kids?|children|staff|pieces|units|ones";
var MALE=/^(?:m|male|males|boy|boys|man|men|gent|gents)$/,FEMALE=/^(?:f|female|females|girl|girls|woman|women|lady|ladies)$/;
var MK=/^(?:m|male|man|boy|gent)$/,FK=/^(?:f|female|woman|girl|lady)$/;
function model(){try{var M=LB.model();return M&&M.rows&&M.rows.length?M:null}catch(e){return null}}
function cols(M){return M.H.map(function(h){var map={},order=[],n=0,t=0;
  M.rows.forEach(function(r){var x=r.v[h.c];if(!x||x.t==="")return;if(x.n!==null){n++;return}t++;var k=low(x.t).trim();if(!map[k]){map[k]={label:String(x.t).trim(),n:0};order.push(k)}map[k].n++});
  return{c:h.c,name:h.name,map:map,order:order,num:n>t,key:words(h.name).map(one).join(" ")}})}
function stripNoun(t){return t.replace(new RegExp("\\s+(?:"+NOUN+")$"),"").replace(new RegExp("^(?:"+NOUN+")\\s+"),"")}
function term(raw,C){
  var t=stripNoun(low(raw).replace(/[?!.]+$/,"").trim().replace(/^(?:the|all|of|any|only)\s+/,"")).trim();if(!t)return null;
  var g=MALE.test(t)?"m":FEMALE.test(t)?"f":null,hits=[];
  C.forEach(function(c){if(c.num)return;
    if(g){var re=g==="m"?MK:FK,ks=c.order.filter(function(k){return re.test(k)});
      var gcol=/gender|sex|m ?f|type|categor|group/.test(c.key)||c.order.every(function(k){return MK.test(k)||FK.test(k)});
      if(ks.length&&gcol)hits.push({col:c,keys:ks,label:/^(?:male|female|m|f)s?$/.test(t)?c.map[ks[0]].label:(g==="m"?"Boys/Male":"Girls/Female")})}
    else{var ks2=c.order.filter(function(k){return k===t||one(k)===one(t)});if(ks2.length)hits.push({col:c,keys:ks2,label:c.map[ks2[0]].label})}});
  return hits.length===1?hits[0]:null}
function list(raw,C){var parts=String(raw).split(/\s*(?:,|&|\band\b|\bor\b|\bplus\b)\s*/i).filter(function(x){return x.trim()});
  if(!parts.length)return null;var out=[];for(var i=0;i<parts.length;i++){var r=term(parts[i],C);if(!r)return null;out.push(r)}
  return out.every(function(r){return r.col===out[0].col})?out:null}
function rowsOf(M,v){return M.rows.filter(function(r){var x=r.v[v.col.c];return!!x&&v.keys.indexOf(low(x.t).trim())>=0})}
function inRows(rs,v){return rs.filter(function(r){var x=r.v[v.col.c];return!!x&&v.keys.indexOf(low(x.t).trim())>=0})}
function headMatch(raw,C){var t=words(raw).map(one).join(" ");if(!t)return null;
  var hit=C.filter(function(c){return c.key===t});if(hit.length===1)return hit[0];
  hit=C.filter(function(c){return c.key.split(" ").indexOf(t)>=0||t.split(" ").indexOf(c.key)>=0});return hit.length===1?hit[0]:null}
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|show me|i want to know|i wanna know)[, ]+)+/i,"")}
/* ---- (6) Hindi / Bengali words turned into English ---- */
var HI=/\b(?:kitne|kitni|kitna|koyta|koto|ladke|ladka|larke|larka|ladkiyan|ladkiyaan|ladki|larki|larkiyan|chhele|chele|meye|aur|ebong)\b/i;
function translate(q){if(!HI.test(q))return q;
  var t=q.replace(/\b(?:ladke|ladka|larke|larka|chhele|chele)\b/gi,"boys").replace(/\b(?:ladkiyan|ladkiyaan|ladkiya|ladki|larkiyan|larki|meye)\b/gi,"girls")
    .replace(/\b(?:kitne|kitni|kitna|koyta|koto)\b/gi,"how many").replace(/\b(?:aur|ebong)\b/gi,"and").replace(/\b(?:hain|hai|hein|ache|achhe|ase|hoon|ho|he)\b/gi,"").replace(/\s+/g," ").trim();
  var m=/^(.+?)\s+(?:ke|ki|ka|er|mein|me)\s+how many\s+(.+)$/i.exec(t);if(m)t="how many "+m[2]+" from "+m[1]; /* "Delhi ke kitne students" */
  var n=/^(.*?)(how many)\s*(.*)$/i.exec(t);if(n&&n[1].trim()&&!m)t="how many "+n[3]+" "+n[1];
  return t.replace(/\s+/g," ").trim()}
/* ---- answer builders ---- */
function combos(M,A,B){var lines=[],sum=0;
  A.forEach(function(a){B.forEach(function(b){var n=rowsOf(M,{col:b.col,keys:b.keys}).filter(function(r){var x=r.v[a.col.c];return!!x&&a.keys.indexOf(low(x.t).trim())>=0}).length;sum+=n;lines.push(a.label+" + "+b.label+": "+n)})});
  if(lines.length>1)lines.push("Together: "+sum);lines.push("Out of "+M.rows.length+" rows.");return lines.join("\n")}
function spread(M,A,col){var keys=col.order.slice(),tot={};
  keys.forEach(function(k){tot[k]=M.rows.filter(function(r){var x=r.v[col.c];return!!x&&low(x.t).trim()===k}).length});
  keys.sort(function(a,b){return tot[b]-tot[a]});
  var cnt=function(k,a){return M.rows.filter(function(r){var x=r.v[col.c],y=r.v[a.col.c];return!!x&&!!y&&low(x.t).trim()===k&&a.keys.indexOf(low(y.t).trim())>=0}).length};
  var head=A.map(function(a){return a.label}).join(" and ")+" in each "+col.name+":";
  var body=keys.slice(0,25).map(function(k){
    if(A.length===1)return"• "+col.map[k].label+": "+cnt(k,A[0]);
    var parts=A.map(function(a){return a.label+" "+cnt(k,a)}),s=A.reduce(function(m,a){return m+cnt(k,a)},0);
    return"• "+col.map[k].label+": "+parts.join(" · ")+" (total "+s+")"});
  return head+"\n"+body.join("\n")+(keys.length>25?"\n… and "+(keys.length-25)+" more":"")}
function levenshtein(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;
  for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function disp(raw){var x=String(raw).trim().replace(/[?!.]+$/,"").replace(/^["'“”]+|["'“”]+$/g,"");
  for(var i=0;i<4;i++)x=x.replace(/^(?:the|a|an|any|anyone|anybody|someone|somebody|one|student|person|item|name|row|entry|record|named|called|from|in|with|having|of)\s+/i,"");return x.trim()}
function exists(M,C,raw){
  var t=low(raw).replace(/[?!.]+$/,"").trim().replace(/^(?:the|a|an|any|anyone|anybody|someone|somebody|one|student|person|item|name|row|entry|record)\s+/,"").replace(/^(?:named|called|name|from|in|with|having|of)\s+/,"").replace(/^["'“”]+|["'“”]+$/g,"").trim();
  if(!t||t.length>40)return;
  var hc=headMatch(t.replace(/\s+column$/,""),C);
  if(/\bcolumn$/.test(t)||(hc&&hc.key===words(t).map(one).join(" ")&&/\bcolumn\b/.test(low(raw)))){if(hc)return"Yes — there is a column called "+hc.name+" (column "+String.fromCharCode(65+hc.c)+")."}
  var found=[],num=/^-?\d+(?:\.\d+)?$/.test(t)?Number(t):null;
  C.forEach(function(c){var rows=[];M.rows.forEach(function(r){var x=r.v[c.c];if(!x||x.t==="")return;
    if(num!==null?x.n===num:(x.n===null&&(low(x.t).trim()===t||one(low(x.t).trim())===one(t))))rows.push(r.r+1)});
    if(rows.length)found.push({c:c,rows:rows})});
  if(found.length){
    var parts=found.map(function(f){return f.rows.length+" time"+(f.rows.length===1?"":"s")+" in "+f.c.name+(f.rows.length<=6?" (row"+(f.rows.length===1?"":"s")+" "+f.rows.join(", ")+")":"")});
    var shown=found[0].c.map[t]?found[0].c.map[t].label:(M.rows.map(function(r){return r.v[found[0].c.c]}).filter(function(x){return x&&low(x.t).trim()===t})[0]||{t:raw}).t;
    return"Yes — “"+shown+"” appears "+parts.join(" and ")+"."}
  var best=null,bd=3;C.forEach(function(c){if(c.num)return;c.order.forEach(function(k){if(Math.abs(k.length-t.length)>2)return;var d=levenshtein(k,t);if(d<bd){bd=d;best=c.map[k].label}})});
  return"No — I can’t find “"+disp(raw)+"” in "+(C.length===1?C[0].name:"any column ("+C.map(function(c){return c.name}).join(", ")+")")+"."+(best?" Closest match: “"+best+"”.":"")}
function notCount(M,C,nounRaw,rawTerms){
  var nk=words(nounRaw).map(one).join(" ");var ts=String(rawTerms).split(/\s*(?:,|&|\band\b|\bor\b)\s*/i).map(function(x){return x.replace(/^(?:not|from|in|equal to|equal)\s+/i,"")}).filter(Boolean);
  var A=[];for(var i=0;i<ts.length;i++){var r=term(ts[i],C);if(!r)return;A.push(r)}
  if(!A.every(function(r){return r.col===A[0].col}))return;var col=A[0].col;
  if(nk&&col.key!==nk)return; /* only when the noun is the column itself: "items" for Item */
  var keys=[].concat.apply([],A.map(function(a){return a.keys}));
  var rs=M.rows.filter(function(r){var x=r.v[col.c];return!x||x.t===""||keys.indexOf(low(x.t).trim())<0});
  var rest=col.order.filter(function(k){return keys.indexOf(k)<0});
  var tail=rest.length&&rest.length<=8?"\n"+rest.map(function(k){return col.map[k].label+" "+col.map[k].n}).join(" · "):"";
  return rs.length+" row"+(rs.length===1?"":"s")+" where "+col.name+" is not "+A.map(function(a){return a.label}).join(" or ")+" (out of "+M.rows.length+")."+tail}
function share(M,a,b){var inA=rowsOf(M,a),inB=rowsOf(M,b),both=inA.filter(function(r){var x=r.v[b.col.c];return!!x&&b.keys.indexOf(low(x.t).trim())>=0}).length,T=M.rows.length;
  return a.label+" + "+b.label+": "+both+" row"+(both===1?"":"s")+" of "+T+".\n"+
   "• "+pct(both,inA.length)+" of "+a.label+" ("+both+" of "+inA.length+") are "+b.label+"\n"+
   "• "+pct(both,inB.length)+" of "+b.label+" ("+both+" of "+inB.length+") are "+a.label+"\n"+
   "• "+pct(both,T)+" of all rows ("+both+" of "+T+")"}
/* ---- the handler ---- */
var busy=false;
function answer(q0){
  if(busy)return;var q=clean(q0);if(!q||q[0]==="/"||q[0]==="="||q.length>200)return;
  var tq=translate(q);
  if(tq!==q){ /* Hindi/Bengali: answer from the English wording, trying our rules first and then every other rule */
    var own=core(tq);if(own)return own;
    busy=true;try{for(var n=0;n<window.__cxFirst.length;n++){var f=window.__cxFirst[n];if(f===answer)continue;var r;try{r=f(tq)}catch(e){r=null}if(r)return r}}finally{busy=false}
    return}
  return core(q)}
function core(q){
  var M=model();if(!M)return;var C=cols(M),m,A,B;
  var cmp=/\b(?:more|fewer|less|greater|higher|lower|bigger|larger|smaller|than|above|below|over|under|between|least|most|blank|empty|duplicate|error|missing|average|total|sum|highest|lowest|max|min)\b/i;
  /* (5) share in both directions */
  if((m=/^(?:what(?:'s| is)?\s+(?:the\s+)?|how much\s+)?(?:percent(?:age)?|share|proportion|%)\s+of\s+(.+?)\s+(?:who\s+|that\s+|which\s+)?(?:are|is|were|live in|lives in|living in|stay in|stays in|come from|comes from|from|in|at)\s+(.+)$/i.exec(q))
   ||(m=/^(?:what(?:'s| is)?\s+(?:the\s+)?|how much\s+)?(?:percent(?:age)?|share|proportion)\s+(?:of\s+)?(.+?)\s+(?:in|from|among|at)\s+(.+)$/i.exec(q))){
    var a1=list(m[1],C),b1=list(m[2],C);
    if(a1&&b1&&a1.length===1&&b1.length===1&&a1[0].col!==b1[0].col)return share(M,a1[0],b1[0])}
  if((m=/^(.+?)\s+(?:percent(?:age)?|share|proportion)\s+(?:in|from|among|at|for)\s+(.+)$/i.exec(q))){
    var a2=list(m[1],C),b2=list(m[2],C);if(a2&&b2&&a2.length===1&&b2.length===1&&a2[0].col!==b2[0].col)return share(M,a2[0],b2[0])}
  if((m=/^how many percent(?:age)?\s+of\s+(.+?)\s+(?:are|is|from|in|live in)\s+(.+)$/i.exec(q))){
    var a3=list(m[1],C),b3=list(m[2],C);if(a3&&b3&&a3.length===1&&b3.length===1&&a3[0].col!==b3[0].col)return share(M,a3[0],b3[0])}
  /* (4) not, when the noun is the column */
  if((m=/^how many\s+(?:(?:different|distinct|unique)\s+)?(\w+)\s+(?:are|is|were|was|have|has|do we have|did we sell)?\s*(?:not|other than|except|apart from|excluding|besides)\s+(.+)$/i.exec(q))&&!/\b(different|distinct|unique)\b/i.test(q)){
    var r4=notCount(M,C,m[1],m[2]);if(r4)return r4}
  /* (3) yes/no checks */
  if(!cmp.test(q)){
    if((m=/^(?:is|are)\s+there\s+(?:any(?:one|body)?|a|an|some(?:one)?)?\s*(?:(?:students?|people|persons?|items?|rows?|records?|entries|members?|employees?|customers?|products?)\s+)?(.+)$/i.exec(q))
     ||(m=/^(?:do|does)\s+(?:we|i|you|the sheet|this sheet|it)\s+have\s+(?:any\s+|a\s+|an\s+)?(?:(?:students?|people|persons?|items?|rows?|records?|entries|members?)\s+)?(.+)$/i.exec(q))
     ||(m=/^(?:is|are)\s+(.+?)\s+(?:there|present|in (?:the )?(?:sheet|data|list|table)|listed|available|included|here|found)$/i.exec(q))
     ||(m=/^does\s+(.+?)\s+(?:exist|appear|occur|show up)(?:\s+in\s+(?:the\s+)?(?:sheet|data|list|table))?$/i.exec(q))){
      var ex=exists(M,C,m[1]);if(ex)return ex}}
  /* (1) and (2): how many <values> ... */
  if(!cmp.test(q)&&(m=/^(?:how many|number of|count(?: of)?)\s+(.+)$/i.exec(q))){
    var body=m[1].replace(/\s+(?:are there|do we have|have we got|did we sell|there are|are present|in total|in all|altogether|together)$/i,"").replace(/\s+(?:are|is|were)$/i,"");
    var m2;
    /* (2) spread over a column */
    if((m2=/^(.+?)\s+(?:(?:in|for|across|from|at)\s+)?(?:each|every|per|by)\s+(.+)$/i.exec(body))||(m2=/^(.+?)\s+(\w+)[\s-]?wise$/i.exec(body))){
      var col=headMatch(m2[2],C),AL=list(m2[1],C);if(col&&AL&&AL[0].col!==col)return spread(M,AL,col)}
    /* (1) two columns, more than one combination */
    if((m2=/^(.+?)\s+(?:(?:who\s+|that\s+|which\s+)?(?:are|is|were|live|lives|living|stay|stays|staying|come|comes|belong|belongs)\s+)?(?:from|in|at|of|living in|studying in|belonging to|are|is|were)\s+(.+)$/i.exec(body))){
      var L1=list(m2[1],C),L2=list(m2[2],C);
      if(L1&&L2&&L1[0].col!==L2[0].col&&L1.length*L2.length>1)return combos(M,L1,L2)}
  }
  /* (2b) "<values> by <column>" / "<values> per city" without "how many" */
  if(!cmp.test(q)&&(m=/^(.+?)\s+(?:in each|for each|per|by|across each|city wise)\s+(.+)$/i.exec(q))&&!/^(?:total|sum|average|avg|top|bottom)\b/i.test(q)){
    var col2=headMatch(m[2],C),AL2=list(m[1].replace(/^(?:count|number|breakdown)(?: of)?\s+/i,""),C);if(col2&&AL2&&AL2[0].col!==col2)return spread(M,AL2,col2)}
}
window.__cxFirst.unshift(answer);
window.CosmosCount2={answer:answer,translate:translate,version:"2b",h:{model:model,cols:cols,term:term,list:list,headMatch:headMatch,levenshtein:levenshtein,words:words,low:low,one:one,rowsOf:rowsOf}};
})();

/* script[222] #cosmos-count-step02c (orig L7454) */
(function(){
"use strict";
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!CX.lib||!window.__cxFirst||!C2||!C2.h||window.CosmosCount3)return;
var h=C2.h,low=h.low,one=h.one,words=h.words;
/* COSMOS step 2c: count and share questions, third pass.
   (1) numbers used as values: "how many in class 10", "students with fees 5000", "who got 91", "10th class", "grade 8"
   (2) a number together with a word value: "boys in class 9", "boys and girls in class 10"
   (3) two clauses in one question: "boys from Delhi and girls from Pune" (each counted on its own)
   (4) blanks: "how many blank cities", "students with no marks", "missing marks"
   (5) small spelling slips: "girsl", "studnts", "pecentage"  (shown as "read as: ...") */
function pct(n,d){return d?(Math.round(n/d*1000)/10)+"%":"0%"}
function nf(v){return String(+(+v).toPrecision(12))}
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|show me|i want to know|i wanna know)[, ]+)+/i,"")}
function model(){try{var M=h.model();return M&&M.rows&&M.rows.length?M:null}catch(e){return null}}
var SYN=[["class","grade","standard","std","section","year","form","sem","semester"],["mark","score","point","percent","result","gpa"],["fee","tuition","payment","due"],["qty","quantity","stock","unit","piece","pcs"],["price","cost","rate","mrp","amount"],["age"],["salary","wage","income","ctc","pay"],["roll","id"]];
var CMP=/\b(?:more|fewer|less|greater|higher|lower|bigger|larger|smaller|than|above|below|over|under|between|least|most|atleast|duplicate|error|average|avg|sum|highest|lowest|max|min|top|bottom|first|last|not|except|other than)\b|[<>]=?|!=/i;
var LEAD=/^(?:how many|number of|count(?: of)?|total number of|what(?:'s| is)(?: the)? (?:count|number) of|how much percent(?:age)? of|what percent(?:age)? of|what(?:'s| is)(?: the)? (?:percent(?:age)?|share|proportion|ratio) of|percent(?:age)? of|share of|proportion of)\s*/i;
var SHARE=/\b(?:percent|percentage|share|proportion|ratio)\b/i;
/* ---- column lookup by word, with school/shop synonyms ---- */
function colFor(w,C){w=one(low(w));
  var ex=C.filter(function(c){return c.key.split(" ").indexOf(w)>=0});
  if(ex.length===1)return ex[0];if(ex.length>1)return null;
  var hit=[];SYN.forEach(function(g){if(g.indexOf(w)<0)return;C.forEach(function(c){var ks=c.key.split(" ");if(g.some(function(x){return ks.indexOf(x)>=0})&&hit.indexOf(c)<0)hit.push(c)})});
  return hit.length===1?hit[0]:null}
function colByWords(phrase,C){var t=words(phrase).map(one).join(" ");if(!t)return null;
  var c=h.headMatch(t,C);if(c)return c;var ws=t.split(" ");return ws.length===1?colFor(ws[0],C):null}
function cellEq(x,v){return!!x&&((x.n!==null&&x.n===v)||(x.n===null&&low(x.t).trim()===nf(v)))}
/* ---- numbers used as values ---- */
var N="(\\d+(?:\\.\\d+)?)(?:st|nd|rd|th)?";
function numList(str){var o=[],re=/\d+(?:\.\d+)?/g,m;while((m=re.exec(str)))o.push(+m[0]);return o}
function extract(s,C){
  var out={s:" "+s+" ",f:[],err:null},all={},hw;
  C.forEach(function(c){c.key.split(" ").forEach(function(w){if(w)all[w]=1})});SYN.forEach(function(g){g.forEach(function(w){all[w]=1})});
  hw=Object.keys(all).sort(function(a,b){return b.length-a.length}).map(esc).join("|");
  function add(col,vals,span){if(!col)return false;var f=out.f.filter(function(x){return x.col===col})[0];
    if(f)vals.forEach(function(v){if(f.nums.indexOf(v)<0)f.nums.push(v)});else out.f.push({col:col,nums:vals.slice()});
    out.s=out.s.replace(span," ");return true}
  var re,m,spanRe;
  /* A: class 10 / fees = 5000 / marks of 91 / class 9 and 10 */
  re=new RegExp("\\b("+hw+")(?:e?s)?\\b\\s*(?:no\\.?|number)?\\s*(?:is|are|was|=|==|equals?|equal to|of|:|-|#)?\\s*"+N+"(?:\\s*(?:,|and|or|&)\\s*"+N+"(?!\\s*(?:st|nd|rd|th)?\\s*(?:"+hw+")))*(?![\\w.])","i");
  while((m=re.exec(out.s))){var col=colFor(m[1],C);if(!col){out.err="I'm not sure which column “"+m[1]+"” means here.";break}
    var span=m[0],vals=numList(span.slice(m[1].length));if(!add(col,vals,span))break}
  /* B: 10th class / 91 marks / 5000 fees */
  re=new RegExp("\\b"+N+"\\s+("+hw+")(?:e?s)?\\b","i");
  while(!out.err&&(m=re.exec(out.s))){var col2=colFor(m[2],C);if(!col2)break;add(col2,[+m[1]],m[0])}
  /* C: verbs: got 91, scored 91, paid 5000, 12 years old */
  re=new RegExp("\\b(?:got|gets?|scored|scoring|obtained|secured|scores?\\s+of)\\s+"+N+"(?:\\s+marks?)?\\b","i");
  while(!out.err&&(m=re.exec(out.s))){var cm=colFor("mark",C);if(!cm){out.err="No marks-like column found for “"+m[0].trim()+"”.";break}add(cm,[+m[1]],m[0])}
  re=new RegExp("\\b(?:paid|pays?|paying)\\s+"+N+"\\b","i");
  while(!out.err&&(m=re.exec(out.s))){var cp=colFor("fee",C)||colFor("salary",C)||colFor("price",C);if(!cp){out.err="No fees-like column found for “"+m[0].trim()+"”.";break}add(cp,[+m[1]],m[0])}
  re=new RegExp("\\b"+N+"\\s*(?:years?|yrs?)(?:\\s+old)?\\b","i");
  while(!out.err&&(m=re.exec(out.s))){var ca=colFor("age",C);if(!ca)break;add(ca,[+m[1]],m[0])}
  /* D: a bare number after with / having / is / = : only when one numeric column holds it */
  re=new RegExp("\\b(?:with|having|has|have|of|is|are|=|equal to|equals)\\s+"+N+"(?![\\w.])","i");
  while(!out.err&&(m=re.exec(out.s))){var v=+m[1],cands=C.filter(function(c){return c.num&&M0.rows.some(function(r){return cellEq(r.v[c.c],v)})});
    if(cands.length===1)add(cands[0],[v],m[0]);
    else{out.err=cands.length?"The number "+nf(v)+" is in more than one column ("+cands.map(function(c){return c.name}).join(", ")+"). Say which, for example “"+cands[0].name.toLowerCase()+" "+nf(v)+"”.":"No column has the number "+nf(v)+" in it.";break}}
  out.s=out.s.trim();return out}
var M0=null;
/* ---- words left over: boys, Delhi, girls and boys ... ---- */
var FILLER=/\b(?:how many|number of|count of|count|total number of|total|students?|pupils?|people|persons?|items?|rows?|records?|entries|members?|employees?|customers?|products?|kids?|children|staff|pieces|are there|there are|there|are|is|were|was|do we have|have we got|we have|have|has|had|who|that|which|whose|all|the|a|an|any|only|please|in total|altogether|together|exist|present|available|got|scored|with|having|data|sheet|list|table|percent(?:age)?|share|proportion|ratio|of|what|whats|tell|me|show|get|gets|studying|enrolled|belonging|living|staying|residing|live|lives|stay|stays)\b/gi;
function chunks(s){var t=" "+s.replace(FILLER," ")+" ";
  t=t.replace(/\s+(?:in|from|at|to|for)\s+/gi," | ").replace(/\s+(?:in|from|at|to|for)\s+/gi," | ");
  return t.split("|").map(function(x){return x.replace(/^\s*(?:and|or|plus|&|,)\s+|\s+(?:and|or|plus|&|,)\s*$/gi," ").replace(/^[\s,]+|[\s,]+$/g,"").trim()}).filter(Boolean)}
/* ---- one clause -> filters ---- */
function parse(text,C){
  var P={f:[],cats:[],err:null,numeric:false},E=extract(text,C);
  if(E.err){P.err=E.err;P.numeric=true;return P}
  P.numeric=E.f.length>0;P.f=E.f.map(function(x){return{col:x.col,nums:x.nums,keys:null}});
  var cs=chunks(E.s);
  for(var i=0;i<cs.length;i++){var L=h.list(cs[i],C);
    if(!L){P.err="I understood "+(describe(P)||"the rest")+" but not “"+cs[i]+"”, so I'm not going to guess.";return P}
    if(L.length>1)P.cats.push(L);
    L.forEach(function(v){var f=P.f.filter(function(x){return x.col===v.col})[0];
      if(f){f.keys=(f.keys||[]).concat(v.keys);(f.labels=f.labels||[]).push(v.label)}else P.f.push({col:v.col,nums:null,keys:v.keys.slice(),labels:[v.label]})})}
  return P}
function label1(f){var p=[];if(f.nums)p.push(f.col.name+" = "+f.nums.map(nf).join(" or "));if(f.keys)p.push((f.labels||[]).join(" or "));return p.join(" or ")}
function describe(P){var a=P.f.filter(function(f){return f.keys}),b=P.f.filter(function(f){return!f.keys});return a.concat(b).map(label1).join(" + ")}
function rowOk(r,f){var x=r.v[f.col.c];if(!x)return false;
  if(f.nums&&f.nums.some(function(v){return cellEq(x,v)}))return true;
  return!!f.keys&&f.keys.indexOf(low(x.t).trim())>=0}
function rowsFor(M,fs){return M.rows.filter(function(r){return fs.every(function(f){return rowOk(r,f)})})}
function nameCol(M,fs){var used=fs.map(function(f){return f.col.c});
  for(var i=0;i<M.H.length;i++){var c=M.H[i].c;if(used.indexOf(c)>=0)continue;var seen={},ok=0,n=0;
    M.rows.forEach(function(r){var x=r.v[c];if(!x||x.t==="")return;n++;if(x.n===null&&!seen[x.t]){seen[x.t]=1;ok++}});
    if(n&&ok===n)return c}return null}
function names(M,rs,fs){var c=nameCol(M,fs);if(c===null||!rs.length||rs.length>8)return"";
  return"\n• "+rs.map(function(r){return String(r.v[c].t)}).join(", ")}
function one1(M,fs,share,lab){var rs=rowsFor(M,fs),T=M.rows.length;
  return lab+": "+rs.length+" of "+T+(share?" = "+pct(rs.length,T):"")+(rs.length?names(M,rs,fs):"")}
/* ---- build the answer for one parsed clause ---- */
function render(M,P,share){
  if(P.cats.length===1){ /* several values of one column: boys and girls */
    var L=P.cats[0],col=L[0].col,rest=P.f.filter(function(f){return f.col!==col}),lines=[],sum=0,T=M.rows.length;
    L.forEach(function(v){var fs=rest.concat([{col:col,nums:null,keys:v.keys}]),n=rowsFor(M,fs).length;sum+=n;
      lines.push(v.label+(rest.length?" + "+rest.map(label1).join(" + "):"")+": "+n+(share?" ("+pct(n,T)+")":""))});
    lines.push("Together: "+sum+(share?" ("+pct(sum,T)+")":""));lines.push("Out of "+T+" rows.");return lines.join("\n")}
  return one1(M,P.f,share,describe(P))}
/* ---- blanks ---- */
var BL="blank|empty|missing|vacant|unfilled|not filled";
function blanks(s,M,C){var m,ph,all=false;
  if((m=new RegExp("^(?:how many|number of|count(?: of)?)\\s+(?:the\\s+)?(?:"+BL+")\\s+(.+)$","i").exec(s)))ph=m[1];
  else if((m=new RegExp("^how many\\s+(.+?)\\s+(?:are|is|were)\\s+(?:"+BL+")$","i").exec(s)))ph=m[1];
  else if((m=/^(?:how many|number of)\s+(?:students?|pupils?|rows?|people|persons?|items?|records?|entries|members?|employees?|customers?)?\s*(?:have no|has no|with no|without|lack|lacking|do not have|don't have|dont have|did not give|didn't give)\s+(?:a\s+|an\s+|any\s+)?(.+)$/i.exec(s)))ph=m[1];
  else return;
  ph=ph.replace(/^(?:cells?|values?|entries)\s+(?:in|of|for|under)\s+(?:the\s+)?/i,"").replace(/\s+(?:column|cells?|values?|entries|data|info|information)$/i,"").replace(/^(?:column\s+)/i,"").replace(/^(?:the\s+)/i,"").trim();
  var cols;
  if(!ph||/^(?:cells?|values?|entries|data|rows?)$/i.test(ph)){cols=C}
  else{var c=colByWords(ph,C);if(!c)return;cols=[c]}
  var T=M.rows.length,res=cols.map(function(c){var rr=[];M.rows.forEach(function(r){var x=r.v[c.c];if(!x||String(x.t).trim()==="")rr.push(r.r+1)});return{c:c,rows:rr}});
  if(cols.length===1){var z=res[0];
    return z.rows.length?z.rows.length+" blank cell"+(z.rows.length===1?"":"s")+" in "+z.c.name+" (out of "+T+" rows)"+(z.rows.length<=10?": row"+(z.rows.length===1?" ":"s ")+z.rows.join(", ")+".":"."):"No blanks in "+z.c.name+" — all "+T+" rows are filled."}
  var bad=res.filter(function(z){return z.rows.length});
  if(!bad.length)return"No blank cells — every column is filled for all "+T+" rows.";
  return bad.reduce(function(a,z){return a+z.rows.length},0)+" blank cells in "+bad.length+" column"+(bad.length===1?"":"s")+":\n"+bad.map(function(z){return"• "+z.c.name+": "+z.rows.length+(z.rows.length<=6?" (row"+(z.rows.length===1?" ":"s ")+z.rows.join(", ")+")":"")}).join("\n")}
/* ---- two clauses: boys from Delhi and girls from Pune ---- */
function pairs(body,M,C,share){
  var m=/^(.+?\b(?:from|in|at)\b.+?)\s+(?:and|plus|&)\s+(.+?\b(?:from|in|at)\b.+)$/i.exec(body);if(!m)return;
  var a=parse(m[1],C),b=parse(m[2],C);if(a.err||b.err||!a.f.length||!b.f.length)return;
  var ra=rowsFor(M,a.f),rb=rowsFor(M,b.f),T=M.rows.length,seen={},u=0;
  ra.concat(rb).forEach(function(r){if(!seen[r.r]){seen[r.r]=1;u++}});
  function inl(rs,fs){var n=names(M,rs,fs);return n?" ("+n.replace(/^\n• /,"")+")":""}
  return describe(a)+": "+ra.length+(share?" ("+pct(ra.length,T)+")":"")+inl(ra,a.f)+"\n"+describe(b)+": "+rb.length+(share?" ("+pct(rb.length,T)+")":"")+inl(rb,b.f)+"\nTogether: "+u+(share?" ("+pct(u,T)+")":"")+"\nOut of "+T+" rows."}
/* ---- spelling slips ---- */
var FIXED="boys girls boy girl male female males females men women students student people person persons items item rows records entries members employees customers percent percentage share ratio proportion count number total each every blank empty missing city class marks fees many".split(" ");
var STOP={};"how many much are were was the and for from with that this than then there their them they what when where which while whose have has had does did done you your tell show give list find get got gets scored score above below over under between more less most least equal each every per into only also same like just rows cell cells total about please sheet data table column columns value values live lives name names kind kinds type types".split(" ").forEach(function(w){STOP[w]=1});
function repair(q,C){var vocab={},list=[];
  function add(w){w=low(w);if(w.length<4)return;var k=one(w);if(!vocab[k]){vocab[k]=w;list.push(k)}}
  FIXED.forEach(add);C.forEach(function(c){words(c.name).forEach(add);if(!c.num)c.order.slice(0,300).forEach(function(k){words(k).forEach(add)})});
  var changed=false;
  var out=q.replace(/[A-Za-z]{4,}/g,function(t){var lw=low(t),k=one(lw);if(vocab[k]||vocab[lw]||STOP[lw]||STOP[k])return t;
    var best=null,bd=9,tie=false,lim=lw.length<=5?1:2;
    list.forEach(function(v){if(Math.abs(v.length-k.length)>lim)return;var d=h.levenshtein(v,k);if(d<bd){bd=d;best=v;tie=false}else if(d===bd&&v!==best)tie=true});
    if(best&&bd<=lim&&!tie){changed=true;return vocab[best]}return t});
  return changed?out:q}
/* ---- the handler ---- */
var busy=false;
function viaChain(q2){busy=true;try{for(var n=0;n<window.__cxFirst.length;n++){var f=window.__cxFirst[n];if(f===answer)continue;var r;try{r=f(q2)}catch(e){r=null}if(r)return r}}finally{busy=false}}
function core(q){
  var M=model();if(!M)return;M0=M;var C=h.cols(M),s=clean(q),m;
  try{var tr=C2.translate(s);if(tr!==s)s=tr.replace(/\b(?:mein|mai|main|me)\b/gi,"in").replace(/\s+/g," ").trim()}catch(e){}
  if(!s||s[0]==="/"||s[0]==="="||s.length>200)return;
  var b=blanks(s,M,C);if(b)return b;
  if(!LEAD.test(s)||CMP.test(s))return;
  var share=SHARE.test(s),body=s.replace(LEAD,"").replace(/\s+(?:are there|do we have|have we got|did we sell|there are|are present|in total|in all|altogether|together)$/i,"");
  var pr=pairs(body,M,C,share);if(pr)return pr;
  var P=parse(body,C);if(!P.numeric)return;
  if(P.err)return P.err;
  if(!P.f.length)return;
  return render(M,P,share)}
function answer(q0){
  if(busy)return;
  try{
    var M=model();if(!M)return;
    var C=h.cols(M),q=clean(q0),fx=q;
    if(q&&q[0]!=="/"&&q[0]!=="="&&/^(?:how|what|count|number|percent|share|kitn|koto|tell|show|total|any)/i.test(q))fx=repair(q,C);
    if(fx===q)return core(q0);
    var rw=fx;try{if(window.CosmosWords)rw=window.CosmosWords.reword(fx)||fx}catch(e){}
    var a=core(rw)||viaChain(rw);
    if(a)return a+"\n↳ read as: "+fx;
  }catch(e){console.warn("COSMOS 2c",e)}}
window.__cxFirst.unshift(answer);
window.CosmosCount3={answer:answer,repair:repair,version:"2c"};
})();

/* script[223] #cosmos-rank-step03b (orig L7621) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||!window.CosmosCount2)return;var H=window.CosmosCount2.h;
/* COSMOS step 3b: rank and position, second pass.
   "where does Ravi stand", "rank of Sita" (each Sita shown with her row), "rank of Zoya" (not found),
   "who is above Ravi", "who is just below Neha", "who beat Amit", "how many scored more than Ravi",
   "who is top / at the bottom / the lowest scorer", "who is the best girl", "who is ranked 3" */
var low=H.low;
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|show me)[, ]+)+/i,"")}
function metricCol(C,raw){
  if(raw){var h=H.headMatch(raw,C);if(h&&h.num)return h}
  var num=C.filter(function(c){return c.num});if(!num.length)return null;
  var pref=num.filter(function(c){return/mark|score|point|grade|percent|rating|rank|sales|revenue|salary|amount|profit|income/.test(c.key)});
  return(pref[0]||num[0])}
function labelCol(M,C){
  var tx=C.filter(function(c){return!c.num});if(!tx.length)return null;
  var best=tx.filter(function(c){return c.order.length>=M.rows.length*0.6})[0];return best||tx[0]}
function setup(M,C,metricRaw,filt){
  var mc=metricCol(C,metricRaw),lc=labelCol(M,C);if(!mc||!lc)return null;
  var rows=M.rows.filter(function(r){var x=r.v[mc.c];return x&&x.n!==null}),all=rows;
  var fl=null;if(filt){fl=H.list(filt,C);if(!fl||fl[0].col===mc)return{err:1};
    rows=rows.filter(function(r){var x=r.v[fl[0].col.c];return!!x&&fl.some(function(f){return f.keys.indexOf(low(x.t).trim())>=0})})}
  return{mc:mc,lc:lc,rows:rows,all:all,fl:fl,fname:fl?fl.map(function(f){return f.label}).join(" or "):""}}
function val(r,c){var x=r.v[c.c];return x?x.t:""}
function num(r,c){return r.v[c.c].n}
function rankOf(S,r){var v=num(r,S.mc),b=0,eq=0;S.rows.forEach(function(o){var w=num(o,S.mc);if(w>v)b++;else if(w===v)eq++});return{rank:b+1,tied:eq-1}}
function find(S,raw){var t=low(raw).replace(/^(?:the|student|person|item|name)\s+/,"").replace(/'s$/,"").trim();if(!t)return null;
  var hits=S.rows.filter(function(r){var x=low(val(r,S.lc)).trim();return x===t||H.one(x)===H.one(t)});return hits}
function notFound(S,raw){var t=low(raw).trim(),best=null,bd=3;S.lc.order.forEach(function(k){if(Math.abs(k.length-t.length)>2)return;var d=H.levenshtein(k,t);if(d<bd){bd=d;best=S.lc.map[k].label}});
  return"I can’t find “"+raw.trim()+"” in "+S.lc.name+"."+(best?" Closest match: “"+best+"”.":"")}
function inTxt(S){return S.fl?" among "+S.fname:""}
function standing(S,raw){var hits=find(S,raw);if(hits===null)return;
  if(!hits.length&&S.fl){var wide=find({rows:S.all,lc:S.lc},raw);if(wide&&wide.length)return val(wide[0],S.lc)+" isn’t among "+S.fname+" — "+S.fl[0].col.name+" is "+val(wide[0],S.fl[0].col)+"."}
  if(!hits.length)return notFound(S,raw);
  var T=S.rows.length,dup=hits.length>1;
  return hits.map(function(r){var k=rankOf(S,r);
    return val(r,S.lc)+(dup?" (row "+(r.r+1)+")":"")+" is "+ord(k.rank)+" of "+T+" by "+S.mc.name+" ("+val(r,S.mc)+")"+inTxt(S)+(k.tied?", tied with "+k.tied+" other"+(k.tied===1?"":"s"):"")+"."}).join("\n")}
function names(S,list,max){var n=list.map(function(r){return val(r,S.lc)+" ("+val(r,S.mc)+")"});return n.slice(0,max).join(", ")+(n.length>max?" … and "+(n.length-max)+" more":"")}
function relative(S,raw,dir,near,count){
  var hits=find(S,raw);if(hits===null)return;if(!hits.length)return notFound(S,raw);
  return hits.map(function(r){var v=num(r,S.mc),who=val(r,S.lc)+(hits.length>1?", row "+(r.r+1):"")+" ("+val(r,S.mc)+" "+S.mc.name+")";
    var pool=S.rows.filter(function(o){return dir>0?num(o,S.mc)>v:num(o,S.mc)<v});
    pool.sort(function(a,b){return dir>0?num(b,S.mc)-num(a,S.mc):num(a,S.mc)-num(b,S.mc)}); /* dir>0: highest first; dir<0: lowest first */
    if(dir<0)pool.sort(function(a,b){return num(b,S.mc)-num(a,S.mc)});
    if(!pool.length)return"Nobody is "+(dir>0?"above":"below")+" "+who+" — "+(dir>0?"that is the top":"that is the bottom")+inTxt(S)+".";
    if(near){var edge=dir>0?pool.reduce(function(m,o){return Math.min(m,num(o,S.mc))},Infinity):pool.reduce(function(m,o){return Math.max(m,num(o,S.mc))},-Infinity);
      var one=pool.filter(function(o){return num(o,S.mc)===edge});return"Just "+(dir>0?"above ":"below ")+who+inTxt(S)+": "+names(S,one,6)+"."}
    if(count)return pool.length+" scored "+(dir>0?"more":"less")+" than "+who+inTxt(S)+": "+names(S,pool,10)+".";
    return pool.length+" "+(dir>0?"above ":"below ")+who+inTxt(S)+": "+names(S,pool,10)+"."}).join("\n")}
function extreme(S,top,label){
  if(!S.rows.length)return"There are no numbers in "+S.mc.name+(S.fl?" for "+S.fname:"")+".";
  var v=S.rows.reduce(function(m,r){var w=num(r,S.mc);return top?Math.max(m,w):Math.min(m,w)},top?-Infinity:Infinity);
  var rs=S.rows.filter(function(r){return num(r,S.mc)===v});
  return(top?"Top":"Last")+" by "+S.mc.name+inTxt(S)+": "+rs.map(function(r){return val(r,S.lc)+(rs.length>1||S.rows.some(function(o){return o!==r&&val(o,S.lc)===val(r,S.lc)})?" (row "+(r.r+1)+")":"")}).join(", ")+" ("+val(rs[0],S.mc)+")"+(rs.length>1?" — tied":"")+"."}
function nth(S,n){
  var T=S.rows.length;if(n<1||n>T)return"There are only "+T+" rows with a number in "+S.mc.name+inTxt(S)+".";
  var rs=S.rows.filter(function(r){return rankOf(S,r).rank===n});
  if(rs.length)return ord(n)+" by "+S.mc.name+inTxt(S)+": "+rs.map(function(r){return val(r,S.lc)+(S.rows.some(function(o){return o!==r&&val(o,S.lc)===val(r,S.lc)})?" (row "+(r.r+1)+")":"")}).join(", ")+" ("+val(rs[0],S.mc)+")"+(rs.length>1?" — tied":"")+".";
  var before=S.rows.filter(function(r){return rankOf(S,r).rank<n}),top=before.reduce(function(m,r){return Math.max(m,rankOf(S,r).rank)},0),tied=S.rows.filter(function(r){return rankOf(S,r).rank===top});
  var nxt=S.rows.filter(function(r){return rankOf(S,r).rank>n}).reduce(function(m,r){return Math.min(m,rankOf(S,r).rank)},Infinity);
  return"Nobody is ranked "+ord(n)+" by "+S.mc.name+inTxt(S)+" — "+tied.length+" are tied at "+ord(top)+" ("+tied.map(function(r){return val(r,S.lc)}).join(", ")+"), so the next rank is "+ord(nxt)+".";}
var TOPW="top|topper|toppers|first|best|highest scorer|highest|strongest|number (?:1|one)|no\\.? ?1|leader|winner|on top|at the top|ahead";
var BOTW="bottom|last|lowest scorer|lowest|worst|weakest|at the bottom|at last|stands last|came last|comes last|lagging|behind";
function split(q){var m=/^(.*?)(?:\s+(?:in|by|on|for)\s+(\w[\w ]*?))?(?:\s+(?:among|of|in|from)\s+(.+))?$/i.exec(q);return m}
function answer(q0){
  var q=clean(q0);if(!q||q[0]==="/"||q[0]==="="||q.length>160)return;
  var M=H.model();if(!M)return;var C=H.cols(M),m,S;
  function mk(metric,filt){var s=setup(M,C,metric,filt);return s&&!s.err&&s.rows.length?s:null}
  /* where does X stand / rank of X / X's rank */
  if((m=/^where\s+(?:does|do|did|is)\s+(.+?)\s+(?:stand|rank|come|place|lie|figure)(?:\s+(?:in|by|on|among)\s+(.+))?$/i.exec(q))
   ||(m=/^(?:what(?:'s| is)\s+)?(?:the\s+)?(?:rank|position|place|standing|ranking)\s+of\s+(.+?)(?:\s+(?:in|by|on)\s+(.+))?$/i.exec(q))
   ||(m=/^(?:what\s+)?(?:rank|position|place)\s+(?:is|does|did)\s+(.+?)(?:\s+(?:in|by|on)\s+(.+?))?(?:\s+(?:get|have|hold|stand|got))?$/i.exec(q))
   ||(m=/^(.+?)(?:'s|s)?\s+(?:rank|position|standing|place|ranking)(?:\s+(?:in|by|on)\s+(.+))?$/i.exec(q))){
    var who=m[1].replace(/^(?:what(?:'s| is)|whats|how is|where is|tell me)\s+/i,""),extra=m[2],metric=null,filt=null;
    var am=/^(.+?)\s+(?:among|within)\s+(.+)$/i.exec(who);if(am){who=am[1];filt=am[2]}
    if(extra){if(H.headMatch(extra,C))metric=extra;else filt=extra}
    S=mk(metric,filt);if(S){var r=standing(S,who);if(r)return r}}
  if((m=/^how\s+is\s+(.+?)\s+ranked$/i.exec(q))){S=mk();if(S){var r2=standing(S,m[1]);if(r2)return r2}}
  /* who is above / below / just above / beat ... X */
  if((m=/^who(?:'s| is| are| was)?\s+(just |directly |right |immediately |exactly )?(above|below|ahead of|behind|before|after|next to|under|over|higher than|lower than|better than|worse than)\s+(.+?)(?:\s+(?:in|by|on)\s+(.+))?$/i.exec(q))){
    var w=m[2].toLowerCase(),up=/above|ahead|before|over|higher|better/.test(w);S=mk(m[4]&&H.headMatch(m[4],C)?m[4]:null);
    if(S){var r3=relative(S,m[3],up?1:-1,!!m[1]||w==="next to",false);if(r3)return r3}}
  if((m=/^who\s+(?:beat|beats|beaten|outscored|outranked|crossed|scored (?:more|higher) than|got (?:more|higher) than)\s+(.+?)(?:\s+in\s+(.+))?$/i.exec(q))){S=mk(m[2]);if(S){var r4=relative(S,m[1],1,false,false);if(r4)return r4}}
  if((m=/^who\s+(?:did|does)\s+(.+?)\s+beat$/i.exec(q))){S=mk();if(S){var r5=relative(S,m[1],-1,false,false);if(r5)return r5}}
  if((m=/^how many(?:\s+(?:students?|people|persons?|items?|rows?|members?|employees?))?\s+(?:scored|got|have|has|earned|are|is|were|did)?\s*(more|less|fewer|higher|lower|greater|better|worse)(?:\s+(?:marks|score|scores|points?))?\s+than\s+(.+?)(?:\s+(?:in|by|on)\s+(.+))?$/i.exec(q))){
    var up2=/more|higher|greater|better/.test(m[1].toLowerCase());S=mk(m[3]);if(S&&!/^-?\d+(?:\.\d+)?$/.test(m[2].trim())&&!/^(?:one|two|three|four|five|six|seven|eight|nine|ten|zero|a|an|half|double|any|each|every|average|the average|mean|median)\b/i.test(m[2].trim())){var fx=find(S,m[2]);if(fx&&!fx.length&&!H.headMatch(m[2],C)&&!H.term(m[2],C))return notFound(S,m[2]);if(fx&&fx.length){var r6=relative(S,m[2],up2?1:-1,false,true);if(r6)return r6}}}
  /* who is ranked 3 / number 3 / at position 3 */
  if((m=/^who(?:'s| is| has| got| holds| stands| came|)\s*(?:the\s+)?(?:ranked|rank|number|no\.?|position|#|at position|at rank|in position|in place)\s*#?(\d+)(?:st|nd|rd|th)?(?:\s+(?:in|by|on)\s+(.+))?$/i.exec(q))){
    S=mk(m[2]&&H.headMatch(m[2],C)?m[2]:null,m[2]&&!H.headMatch(m[2],C)?m[2]:null);if(S)return nth(S,+m[1])}
  /* who is top / bottom / the topper / the lowest scorer / the best girl / worst boy */
  var re=new RegExp("^who(?:'s| is| are| was)?\\s+(?:the\\s+)?(?:(?:the\\s+)?(?:(?:best|top|worst|weakest|strongest|lowest|highest)\\s+(?:scorer|performer|student|person|one|girl|boy|man|woman|guy|lady|male|female))|"+TOPW+"|"+BOTW+")(?:\\s+(?:in|by|on|among|of|from)\\s+(.+))?$","i");
  if((m=re.exec(q))){
    var s0=q.toLowerCase(),isTop=!/\b(?:bottom|last|worst|weakest|lowest|lagging|behind)\b/.test(s0);
    var gen=/\b(girl|female|woman|lady)\b/.exec(s0),boy=/\b(boy|male|man|guy)\b/.exec(s0),filt2=gen?"girls":boy?"boys":null,metric2=null,tail=m[1];
    if(tail){if(H.headMatch(tail,C))metric2=tail;else filt2=filt2||tail}
    S=mk(metric2,filt2);if(S)return extreme(S,isTop)}
  if((m=/^(?:the\s+)?(topper|toppers|top scorer|lowest scorer|bottom scorer)$/i.exec(q))){S=mk();if(S)return extreme(S,!/lowest|bottom/i.test(m[1]))}
}
window.__cxFirst.unshift(answer);
window.CosmosRank2={answer:answer,version:"3b"};
})();

/* script[224] #cosmos-maths-step04b (orig L7724) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||!window.CosmosCount2)return;var H=window.CosmosCount2.h;
/* COSMOS step 4b: several answers and maths, second pass.
   "average, min and max" (every number column), "stats of fees", "standard deviation of marks", "summary of marks",
   "difference between highest and lowest marks", "how much more is max fees than min fees", "fees after 5% discount",
   "total fees with 18% GST", "15% of 12000 plus 100", "fees per student", "round average marks", "marks of Sita plus marks of Amit" */
var low=H.low;
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|show me|give me|what is|what's|whats|calculate|compute|find)[, ]+)+/i,"")}
function R(x,d){var p=Math.pow(10,d==null?2:d);return +(Math.round(x*p)/p)}
function fmt(x,d){var v=R(x,d==null?2:d);return Math.abs(v)>=1000?v.toLocaleString("en-US",{maximumFractionDigits:d==null?2:d}):String(v)}
var STAT=[["total",/\b(?:total|totals|sum|sums)\b/],["average",/\b(?:average|averages|avg|mean)\b/],["median",/\bmedian\b/],["min",/\b(?:min|minimum|lowest|smallest|least)\b/],["max",/\b(?:max|maximum|highest|largest|biggest)\b/],["count",/\b(?:count|number)\b/],["range",/\brange\b/],["std",/\b(?:std|stdev|sd|standard deviation|std dev)\b/],["var",/\bvariance\b/]];
var NAME={total:"Total",average:"Average",median:"Median",min:"Lowest",max:"Highest",count:"Count",range:"Range (highest − lowest)",std:"Std deviation (sample)",var:"Variance (sample)"};
var ALLW=/\b(?:summary|summarize|summarise|stats|statistics|statistic|everything|overview|describe|profile|full report|all stats)\b/;
function calc(k,n){var s=n.reduce(function(a,b){return a+b},0),o=n.slice().sort(function(a,b){return a-b}),h=o.length>>1,mean=s/n.length;
  if(k==="total")return s;if(k==="average")return mean;if(k==="median")return o.length%2?o[h]:(o[h-1]+o[h])/2;if(k==="min")return o[0];if(k==="max")return o[o.length-1];if(k==="count")return n.length;if(k==="range")return o[o.length-1]-o[0];
  var v=n.length>1?n.reduce(function(a,b){return a+(b-mean)*(b-mean)},0)/(n.length-1):0;return k==="var"?v:Math.sqrt(v)}
function qwords(q){return H.words(q).map(H.one)}
function colsIn(C,q){var w=qwords(q);return C.filter(function(c){return c.num&&c.key&&c.key.split(" ").every(function(x){return w.indexOf(x)>=0})})}
function nums(M,c,rows){return(rows||M.rows).map(function(r){return r.v[c.c]}).filter(function(x){return x&&x.n!==null}).map(function(x){return x.n})}
function filterGroups(M,C,q,cols){
  var rest=q;cols.forEach(function(c){c.key.split(" ").forEach(function(w){rest=rest.replace(new RegExp("\\b"+w+"s?\\b","i"),"")})});
  var m=/\b(?:of|for|in|among|from|where|only)\s+(.+)$/i.exec(rest);if(!m)return[{label:"",rows:M.rows}];
  var tail=m[1].replace(/\b(?:the|all|students?|people|rows?|records?|entries|is|are)\b/gi," ").replace(/\s+/g," ").trim();if(!tail)return[{label:"",rows:M.rows}];
  var L=H.list(tail,C);if(!L)return null;
  return L.map(function(l){return{label:l.label,rows:H.rowsOf(M,l)}})}
function statLine(M,c,keys,rows){var n=nums(M,c,rows);if(!n.length)return null;return keys.map(function(k){return"• "+NAME[k]+": "+fmt(calc(k,n))}).join("\n")}
function stats(q,M,C){
  var s=low(q).replace(/\b(?:total\s+)?number of\b/g," "),keys=[];STAT.forEach(function(p){var i=s.search(p[1]);if(i>=0)keys.push([i,p[0]])});keys.sort(function(a,b){return a[0]-b[0]});keys=keys.map(function(x){return x[1]});
  var all=ALLW.test(s);
  if(/\b(?:per|each|every|by|where|above|below|greater|less|more|than|rank|top|bottom|who|which|between|difference|gap)\b/.test(s)&&!/^(?:difference|gap)/.test(s))return;
  var cols=colsIn(C,s);
  if(all&&!cols.length)return; /* "summary of the sheet" is left to the older rule */
  if(!(keys.length>=2&&!cols.length)&&!all&&!keys.some(function(k){return k==="std"||k==="var"}))return;
  if(keys.length<2&&!all&&!cols.length&&keys[0]!=="std"&&keys[0]!=="var")return;
  if(all)keys=["count","total","average","median","min","max","std"];
  var use=cols.length?cols:C.filter(function(c){return c.num});if(!use.length)return;
  var groups=filterGroups(M,C,s,use);if(!groups)return;
  var out=[];groups.forEach(function(g){use.forEach(function(c){var b=statLine(M,c,keys,g.rows);if(b)out.push(c.name+(g.label?" ("+g.label+")":"")+":\n"+b)})});
  return out.length?out.join("\n"):undefined}
function extremeGap(q,M,C){
  var s=low(q),m=/\b(?:difference|gap|spread)\s+(?:between|of)\s+(?:the\s+)?(?:highest|max|maximum|largest|biggest)\s+(?:and|&|to|-)\s+(?:the\s+)?(?:lowest|min|minimum|smallest)\b/.test(s)||/\b(?:difference|gap|spread)\s+(?:between|of)\s+(?:the\s+)?(?:lowest|min|minimum|smallest)\s+(?:and|&)\s+(?:the\s+)?(?:highest|max|maximum|largest)\b/.test(s)||/\bhow much\s+(?:more|higher|bigger|larger|greater)\s+is\s+(?:the\s+)?(?:max|maximum|highest|largest)\b.*\bthan\s+(?:the\s+)?(?:min|minimum|lowest|smallest)\b/.test(s);
  if(!m)return;var cols=colsIn(C,s);if(cols.length!==1)return;var c=cols[0];
  var rows=M.rows.filter(function(r){var x=r.v[c.c];return x&&x.n!==null});if(!rows.length)return;
  var hi=rows.reduce(function(a,r){return r.v[c.c].n>a.v[c.c].n?r:a}),lo=rows.reduce(function(a,r){return r.v[c.c].n<a.v[c.c].n?r:a});
  var lc=C.filter(function(x){return!x.num&&x.order.length>=M.rows.length*0.6})[0],nm=function(r){return lc?" ("+r.v[lc.c].t+")":""};
  return"Highest "+c.name+" "+fmt(hi.v[c.c].n)+nm(hi)+" − lowest "+fmt(lo.v[c.c].n)+nm(lo)+" = "+fmt(hi.v[c.c].n-lo.v[c.c].n)+"."}
function adjust(q,M,C){
  var s=low(q),m=/^(?:the\s+)?(?:(total|sum)\s+(?:of\s+)?)?(.+?)\s+(after|with|plus|including|less|minus|excluding|without|before)\s+(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(discount|off|tax|gst|vat|commission|fee|fees|interest|hike|increase|decrease|cut|markup|margin|charge|charges|surcharge|bonus|deduction)?$/.exec(s);
  if(!m)return;var cols=colsIn(C,m[2]);if(cols.length!==1)return;var c=cols[0],pc=+m[4],w=m[3],noun=m[5]||"";
  var minus=/discount|off|commission|decrease|cut|deduction/.test(noun)||(!noun&&/less|minus|excluding|without/.test(w));
  if(w==="before"){return}
  var n=nums(M,c);if(!n.length)return;var T=calc("total",n),d=T*pc/100;
  return"Total "+c.name+" "+fmt(T)+(minus?" − ":" + ")+pc+"% "+(noun||"")+(noun?" ":"")+"("+fmt(d)+") = "+fmt(minus?T-d:T+d)}
function perNoun(q,M,C){
  var m=/^(?:the\s+)?(?:average\s+)?(.+?)\s+(?:per|for each|a|an|each)\s+(student|person|people|row|record|entry|head|member|employee|item|customer|child|kid|one)s?$/i.exec(low(q));
  if(!m)return;var cols=colsIn(C,m[1]);if(cols.length!==1)return;var n=nums(M,cols[0]);if(!n.length)return;var T=calc("total",n);
  return"Average "+cols[0].name+" per "+m[2].toLowerCase()+": "+fmt(T/n.length)+" ("+fmt(T)+" over "+n.length+" rows)."}
function rounding(q,M,C){
  var s=low(q),m=/\b(?:round|rounds|rounded|rounding|round off|nearest whole|nearest integer|whole number|integer)\b/.test(s);if(!m)return;
  var dec=0,dm=/(?:to|upto|up to)\s+(\d+|one|two|three|no)\s+(?:decimal|decimals|place|places|dp)/.exec(s);if(dm)dec={one:1,two:2,three:3,no:0}[dm[1]]!=null?{one:1,two:2,three:3,no:0}[dm[1]]:+dm[1];
  var key=null;STAT.forEach(function(p){if(!key&&p[1].test(s))key=p[0]});if(!key)return;var cols=colsIn(C,s);if(cols.length!==1)return;
  var n=nums(M,cols[0]);if(!n.length)return;var v=calc(key,n);
  return NAME[key]+" "+cols[0].name+(dec===0&&!dm?", rounded to a whole number":", rounded to "+dec+" decimal"+(dec===1?"":"s"))+": "+R(v,dec)}
/* arithmetic with %, of, plus, minus, times, divided by */
function arith(q){
  var s=low(q).replace(/,(?=\d{3}\b)/g,"").replace(/\bpercent\b/g,"%").replace(/\bmultiplied by\b|\btimes\b|\bx\b/g,"*").replace(/\bdivided by\b|\bover\b/g,"/").replace(/\bplus\b|\band\b(?=\s*\d)/g,"+").replace(/\bminus\b|\bless\b/g,"-").replace(/[=]\s*$/,"").trim();
  if(!/\d/.test(s)||!/^[\d\s.%+\-*\/()]*(?:of[\d\s.%+\-*\/()]*)*$/.test(s)||!/(?:%|of|[+\-*\/])/.test(s)||/^\d+(?:\.\d+)?$/.test(s))return;
  if(/^[A-Z]+\d/i.test(s))return;
  var t=s.replace(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/g,"(($1/100)*$2)").replace(/(\d+(?:\.\d+)?)\s*%/g,"($1/100)");
  if(/[^\d\s.+\-*\/()]/.test(t))return;
  var v;try{v=Function('"use strict";return('+t+')')()}catch(e){return}if(typeof v!=="number"||!isFinite(v))return;
  return String(q).replace(/[?!.=\s]+$/,"").replace(/^(?:what is|what's|whats|calculate|compute|find)\s+/i,"").trim()+" = "+fmt(v,4)}
function people(q,M,C){
  var m=/^(?:(\w[\w ]*?)\s+of\s+)?(.+?)\s+(plus|minus|\+|-)\s+(?:(?:\1)\s+of\s+)?(.+?)(?:\s+(\w+))?$/i.exec(low(q));if(!m)return;
  var lc=C.filter(function(c){return!c.num&&c.order.length>=M.rows.length*0.6})[0];if(!lc)return;
  var colRaw=m[1]||m[5]||"",cols=colsIn(C,colRaw);
  if(!cols.length){var mm=/(?:^|\s)(\w+)\s+of\s+/.exec(low(q));if(mm)cols=colsIn(C,mm[1])}
  if(cols.length!==1)return;var c=cols[0];
  function sum(name){var t=low(name).replace(new RegExp("\\b(?:"+c.key.split(" ").join("|")+")s?\\b(?:\\s+of)?","g"),"").replace(/\bof\b/g,"").trim();var rs=M.rows.filter(function(r){var x=r.v[lc.c];return x&&H.one(low(x.t).trim())===H.one(t)});
    if(!rs.length)return null;var n=rs.map(function(r){return r.v[c.c].n}).filter(function(x){return x!=null});return{label:rs[0].v[lc.c].t,n:n,total:n.reduce(function(a,b){return a+b},0)}}
  var a=sum(m[2]),b=sum(m[4]);if(!a||!b)return;var minus=/minus|^-$/.test(m[3]);
  var show=function(x){return x.label+(x.n.length>1?" ("+x.n.join(" + ")+" = "+fmt(x.total)+")":" ("+fmt(x.total)+")")};
  return c.name+": "+show(a)+(minus?" minus ":" plus ")+show(b)+" = "+fmt(minus?a.total-b.total:a.total+b.total)+(a.n.length>1||b.n.length>1?"\nA name that appears more than once is added up across its rows.":"")}
var busy=false;
function symbols(q){var m=/^(.*?\b(?:total|sum|average|avg|mean|median|min|max|minimum|maximum|count|lowest|highest)\b.*?)\s*([+\-*\/x×÷])\s*(\d+(?:\.\d+)?\s*%?)$/i.exec(q);
  if(!m||/\d\s*$/.test(m[1])&&/^[+\-]$/.test(m[2])&&/\bcolumn\b/i.test(m[1]))return;
  var w={"+":"plus","-":"minus","*":"times","x":"times","×":"times","/":"divided by","÷":"divided by"}[m[2]];return m[1].trim()+" "+w+" "+m[3].replace(/\s+/g,"")}
function answer(q0){
  var q=clean(q0);if(!q||q[0]==="/"||q[0]==="="||q.length>160)return;
  var r=arith(q);if(r)return r;
  if(!busy){var sq=symbols(q);if(sq){busy=true;try{for(var n=0;n<window.__cxFirst.length;n++){var f=window.__cxFirst[n];if(f===answer)continue;var a;try{a=f(sq)}catch(e){a=null}if(a)return a}}finally{busy=false}}}
  var M=H.model();if(!M)return;var C=H.cols(M);
  return extremeGap(q,M,C)||adjust(q,M,C)||perNoun(q,M,C)||rounding(q,M,C)||stats(q,M,C)||people(q,M,C)}
window.__cxFirst.unshift(answer);
window.CosmosMaths2={answer:answer,arith:arith,version:"4b"};
})();

/* script[225] #cosmos-count-step02d (orig L7821) */
(function(){
"use strict";
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||window.CosmosCount4)return;window.CosmosCount4=1;
var h=C2.h;
/* COSMOS step 2d: (1) "how many boys and girls in class 10A" counts each group inside the filter.
   (2) "how many times does Pen appear" is read as "how many Pen". */
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"")}
function others(q){for(var i=0;i<CX.answers.length;i++){var f=CX.answers[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
function lab(c,k){var m=c.map&&c.map[k];return m&&m.label||k}
function me(q){
  var s=clean(q),m;
  m=s.match(/^(?:how many times|how often)\s+(?:does|do|did|is|are|was)?\s*(?:the\s+)?(.+?)\s+(?:appears?|occurs?|comes? up|shows? up|repeats?|exists?|is repeated|are repeated|is there|are there)(?:\s+in\s+.+)?$/i);
  if(m){var r=others("how many "+m[1]);return r?r.replace(/\n\u21b3 understood as:.*$/,"")+"\n\u21b3 understood as: how many "+m[1]:null}
  m=s.match(/^(?:how many|number of|count(?: of)?|total number of)\s+(.+?)\s+(?:in|of|from|at|for|with|within)\s+(.+)$/i);
  if(m){m[1]=m[1].replace(/\s+(?:are|is|were|was)(?:\s+(?:there|present|available|here|in total|altogether|total))?$/i,"").replace(/\s+(?:there|present|here)$/i,"").replace(/^(?:(?:of them|of these|of those)\s+)?(?:are|is)\s+(?:the\s+)?/i,"")}
  if(!m||!/\s(?:and|or|&)\s|,/.test(m[1]))return;
  var M;try{M=h.model();if(!M||!M.rows||!M.rows.length)return}catch(e){return}
  var C=h.cols(M),parts=m[1].split(/\s*(?:,|\band\b|\bor\b|&)\s*/i).filter(Boolean),ft=h.term(m[2].replace(/^(?:class|grade|section|std)\s+/i,""),C)||h.term(m[2],C);
  if(parts.length<2||!ft)return;
  var ts=parts.map(function(p){return h.term(p,C)});
  if(ts.some(function(t){return!t}))return;
  var col=ts[0].col;
  if(ts.some(function(t){return t.col!==col})||ft.col===col)return;
  var rows=M.rows.filter(function(r){var x=r.v[ft.col.c];return!!x&&ft.keys.indexOf(h.low(x.t).trim())>=0});
  var tot=0,lines=ts.map(function(t){var n=rows.filter(function(r){var x=r.v[col.c];return!!x&&t.keys.indexOf(h.low(x.t).trim())>=0}).length;tot+=n;return (t.label||lab(col,t.keys[0]))+": "+n});
  return lines.join("\n")+"\nTogether: "+tot+"\nOut of "+rows.length+" rows where "+ft.col.name+" is "+lab(ft.col,ft.keys[0])+"."}
CX.answers.unshift(me);
if(window.__cxFirst)window.__cxFirst.unshift(me);
})();

/* script[226] #cosmos-rank-step03c (orig L7851) */
(function(){
"use strict";
var CX=window.CX;if(!CX||window.CosmosRank3c)return;window.CosmosRank3c=1;
/* COSMOS step 3c: more ways to ask for a rank or position.
   "who got first rank", "which rank did John get", "where does Sita stand", "what position is Raj in" */
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"")}
function others(q){var L=(window.__cxFirst||[]).concat(CX.answers);for(var i=0;i<L.length;i++){var f=L[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
var ORD="first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|\\d+(?:st|nd|rd|th)";
function me(q){
  var s=clean(q),m,Q=null;
  m=s.match(new RegExp("^who\\s+(?:got|gets|secured|obtained|has|have|holds?|stood|came|comes|is|was|took|takes|ranked|ranks)\\s+(?:the\\s+)?("+ORD+")\\s+(?:rank|position|place)(?:\\s+(?:in|by|for)\\s+(.+))?$","i"));
  if(m)Q="who is "+m[1]+(m[2]?" in "+m[2]:"");
  if(!Q){m=s.match(/^(?:which|what)\s+(?:rank|position|place)\s+(?:did|does|do|has|have|is|was)\s+(.+?)\s+(?:get|got|secure|secured|obtain|obtained|have|hold|stand|stood|come|came|take|took|in|at|on)(?:\s+(?:in|by|for)\s+(.+))?$/i);
    if(m&&!/\b(?:rank|position)\b/i.test(m[1]))Q="rank of "+m[1]+(m[2]?" in "+m[2]:"")}
  if(!Q){m=s.match(/^where\s+(?:does|do|did|is|was)\s+(.+?)\s+(?:stand|rank|come|place|figure)(?:\s+(?:in|by|for)\s+(.+))?$/i);
    if(m)Q="rank of "+m[1]+(m[2]?" in "+m[2]:"")}
  if(!Q){m=s.match(/^(?:what(?:'s| is)\s+)?(.+?)'s\s+(?:rank|position|place|standing)(?:\s+(?:in|by|for)\s+(.+))?$/i);
    if(m)Q="rank of "+m[1]+(m[2]?" in "+m[2]:"")}
  if(!Q)return;
  var r=others(Q);
  return r?r.replace(/\n\u21b3 understood as:.*$/,"")+"\n\u21b3 understood as: "+Q:null}
CX.answers.unshift(me);
if(window.__cxFirst)window.__cxFirst.unshift(me);
})();

/* script[227] #cosmos-rank-step03d (orig L7875) */
(function(){
"use strict";
var CX=window.CX;if(!CX||!window.__cxFirst||window.CosmosRank4)return;window.CosmosRank4=1;
/* COSMOS step 3d: (1) "is Sita in top 3"  (2) "4th rank", "who got the 2nd rank"  (3) "second most expensive item"
   (4) "how far is Sita from the top"  (5) Hindi / Bengali: "Sita ka rank kya hai", "kon second hai" */
var ORDW="first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|pehla|pehle|pahla|dusra|doosra|dusre|teesra|tisra|chautha|paanchva";
var ORD={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,pehla:1,pehle:1,pahla:1,dusra:2,doosra:2,dusre:2,teesra:3,tisra:3,chautha:4,paanchva:5};
var OR="("+ORDW+"|\\d+(?:st|nd|rd|th))";
function suf(n){var t=n%100;if(t>=11&&t<=13)return n+"th";return n+(["th","st","nd","rd"][n%10]||"th")}
function num(w){w=String(w).toLowerCase();if(ORD[w])return ORD[w];var m=/^(\d+)(?:st|nd|rd|th)?$/.exec(w);return m?+m[1]:0}
function nth(n){return n===1?"first":suf(n)}
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"")}
var busy=false;
function others(q){if(busy)return null;busy=true;try{var L=(window.__cxFirst||[]).concat(CX.answers||[]);for(var i=0;i<L.length;i++){var f=L[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}finally{busy=false}return null}
function note(r,q2){return /understood as/.test(r)?r:r+"\n\u21b3 understood as: "+q2}
function priceCol(){try{var M=window.CosmosCount2.h.model();if(!M)return null;var h=M.H.filter(function(x){return/price|cost|rate|amount|fee|mrp|salary|marks|score/i.test(x.name)})[0];return h?h.name:null}catch(e){return null}}
function me(q){
  var s=clean(q),m,r,q2;
  /* (1) is X in top N / bottom N */
  m=/^(?:is|was|does|did|will)\s+(.+?)\s+(?:come\s+)?(?:in|among|within|inside|part of|under)\s+(?:the\s+)?(top|bottom|first|last)\s+(\d+)(?:\s+(?:by|in|on)\s+(.+))?$/i.exec(s);
  if(m){r=others("rank of "+m[1]+(m[4]?" by "+m[4]:""));if(!r)return;
    var x=/^(.+?) is (\d+)(?:st|nd|rd|th) of (\d+) by (.+?) \(([^)]*)\)/.exec(r.split("\n")[0]);if(!x)return;
    var rank=+x[2],tot=+x[3],N=+m[3],bot=/bottom|last/i.test(m[2]),pos=bot?tot-rank+1:rank,ok=pos<=N;
    return (ok?"Yes":"No")+" \u2014 "+x[1]+" is "+suf(rank)+" of "+tot+" by "+x[4]+" ("+x[5]+"), "+(ok?"inside":"outside")+" the "+(bot?"bottom ":"top ")+N+"."}
  /* (2) "4th rank", "who got the 2nd rank", "rank number 3" */
  m=new RegExp("^(?:who\\s+(?:is|was|got|gets|has|have|came|comes|secured|stood|holds?|is having|has got)\\s+)?(?:the\\s+)?"+OR+"\\s+(?:rank|position|place|number)(?:\\s+(?:by|in|on)\\s+(.+))?$","i").exec(s)
    ||/^(?:who\s+(?:is|was|got|has|holds?)\s+)?(?:the\s+)?(?:rank|position|place)\s*(?:number\s+|no\.?\s*|#)(\d+)(?:\s+(?:by|in|on)\s+(.+))?$/i.exec(s);
  if(m&&num(m[1])){q2="who is "+nth(num(m[1]))+(m[2]?" by "+m[2]:"");r=others(q2);return r?note(r,q2):void 0}
  m=new RegExp("^who\\s+(?:got|gets|has|have|secured|holds?|stood|came|comes)\\s+(?:the\\s+)?"+OR+"$","i").exec(s);
  if(m&&num(m[1])){q2="who is "+nth(num(m[1]));r=others(q2);return r?note(r,q2):void 0}
  /* (3) second most expensive / third cheapest */
  m=new RegExp("^(?:what is |what's |who is |which is |which item is |which one is |tell me )?(?:the\\s+)?"+OR+"\\s+(most expensive|costliest|priciest|highest priced|cheapest|least expensive|lowest priced)(?:\\s+(?:item|product|one|thing))?$","i").exec(s);
  if(m&&num(m[1])>1){var hi=!/cheap|least|lowest/i.test(m[2]),pc=priceCol()||"price";q2="who is "+suf(num(m[1]))+(hi?" highest ":" lowest ")+pc;r=others(q2);return r?note(r,q2):void 0}
  /* (4) how far is X from the top / last */
  m=/^how\s+(?:far|much behind|much below|many (?:marks|points|places) behind|many (?:marks|points) short)\s+(?:is|are|was)\s+(.+?)\s+(?:from|behind|below|of|to)\s+(?:the\s+)?(top|topper|first|first rank|best|highest|toppers?|last|bottom|lowest)(?:\s+(?:by|in|on)\s+(.+))?$/i.exec(s);
  if(m){var low=/last|bottom|lowest/i.test(m[2]),by=m[3]?" by "+m[3]:"";
    var a=others("rank of "+m[1]+by),b=others(low?"who is last"+by:"who is first"+by);if(!a||!b)return;
    var xa=/^(.+?) is (\d+)(?:st|nd|rd|th) of (\d+) by (.+?) \(([-\d.,]+)\)/.exec(a.split("\n")[0]);
    var xb=/^(?:Top|Last|Bottom|1st|Lowest)[^:]*:\s*(.+?)\s*\(([-\d.,]+)\)/.exec(b.split("\n")[0]);if(!xa||!xb)return;
    var va=parseFloat(xa[5].replace(/,/g,"")),vb=parseFloat(xb[2].replace(/,/g,"")),gap=Math.abs(vb-va),places=low?(+xa[3])-(+xa[2]):(+xa[2])-1;
    if(isNaN(gap))return;gap=+gap.toPrecision(12);
    if(!places)return xa[1]+" is already "+(low?"last":"first")+" by "+xa[4]+" ("+xa[5]+").";
    return xa[1]+" ("+xa[5]+") is "+gap+" "+xa[4]+(low?" ahead of the last, ":" behind the topper, ")+xb[1]+" ("+xb[2]+"), and "+places+" place"+(places===1?"":"s")+(low?" above the bottom.":" below the top.")}
  /* (5) Hindi / Bengali */
  m=/^(.+?)\s+(?:ka|ki|ke|er|r)\s+(?:rank|position|number)(?:\s+(?:kya|koto|what|kitna|kitni)(?:\s+(?:hai|he|is))?|\s+(?:hai|he))?$/i.exec(s);
  if(m&&!/^(?:what|who|which|the)$/i.test(m[1])){q2="rank of "+m[1];r=others(q2);return r?note(r,q2):void 0}
  m=new RegExp("^(?:kon|kaun|koun|ke)\\s+(?:sa\\s+)?(?:student\\s+)?"+OR+"(?:\\s+(?:hai|he|aya|aaya|hain|ase|ache))?$|^"+OR+"\\s+(?:kon|kaun|koun)(?:\\s+(?:hai|he|aya|aaya|ase))?$","i").exec(s);
  if(m){var w=m[1]||m[2];if(num(w)){q2="who is "+nth(num(w));r=others(q2);return r?note(r,q2):void 0}}
  m=/^(?:kon|kaun|koun)\s+(?:hai\s+)?(?:topper|top|last|aakhri)(?:\s+(?:hai|he))?$/i.exec(s);
  if(m){q2="who is "+(/last|aakhri/i.test(s)?"last":"first");r=others(q2);return r?note(r,q2):void 0}
}
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[228] #cosmos-maths-step04c (orig L7928) */
(function(){
"use strict";
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||!window.__cxFirst||window.CosmosMaths3)return;window.CosmosMaths3=1;
var h=C2.h;
/* COSMOS step 4c: several answers and maths.
   (1) several asks in one line: "max Marks in Delhi and min Marks in Pune", "highest and lowest Qty with names"
   (2) totals per group: "total Qty per Item"      (3) boys / girls merged (M + Male): "average marks of girls"
   (4) products: "total of Qty times Price"          (5) comparing two answers: "how much more is max than average Marks" */
var AG={sum:/^(?:sum|total|add up|sum total|total of)$/,avg:/^(?:average|avg|mean)$/,max:/^(?:max|maximum|highest|largest|biggest|greatest|top)$/,min:/^(?:min|minimum|lowest|smallest|least|bottom)$/,count:/^(?:count|number)$/};
var AGW="sum|total|add up|average|avg|mean|maximum|max|highest|largest|biggest|greatest|minimum|min|lowest|smallest|count";
var NAME={sum:"Total",avg:"Average",max:"Highest",min:"Lowest",count:"Count"};
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|show me|give me|find|calculate|what is|what's|whats|what are)[, ]+)+/i,"")}
function aggOf(w){w=w.toLowerCase();for(var k in AG)if(AG[k].test(w))return k;return null}
function r2(v){return +(Math.round(v*100)/100).toPrecision(12)}
function L(c){var s="";c++;while(c>0){var m=(c-1)%26;s=String.fromCharCode(65+m)+s;c=Math.floor((c-1)/26)}return s}
function ctx(){var M=h.model();if(!M||!M.rows||!M.rows.length)return null;return{M:M,C:h.cols(M)}}
function colByText(t,x){t=String(t||"").toLowerCase().replace(/^(?:the|all|of|every)\s+/,"").trim();if(!t)return null;
  var hit=h.headMatch(t,x.C);if(hit)return hit;
  var w=t.split(/[^a-z0-9]+/).filter(Boolean).map(h.one).join(" ");
  hit=x.C.filter(function(c){return c.key===w});return hit.length===1?hit[0]:null}
function labelCol(x){var p=[/name|student|person|employee/,/item|product|desc/];for(var i=0;i<p.length;i++){var c=x.C.filter(function(c){return!c.num&&p[i].test(c.key)})[0];if(c)return c}return x.C.filter(function(c){return!c.num})[0]||null}
/* filter text such as "Delhi", "girls in Delhi", "Delhi or Pune", "where City is Delhi" -> {rows, label} or null */
function filt(txt,x){
  if(!txt)return{rows:x.M.rows,label:""};
  var parts=txt.replace(/^where\s+/i,"").split(/\s+(?:in|from|of|among|at|with|for|where|who are|who live in|living in|whose)\s+/i).filter(Boolean),groups=[],labels=[];
  for(var i=0;i<parts.length;i++){var p=parts[i].replace(/^(?:the\s+)?/i,"").replace(/^.+?\s+(?:is|are|=)\s+/i,"").trim();
    var t=h.list(p,x.C)||(function(){var r=h.term(p,x.C);return r?[r]:null})();if(!t)return null;groups.push(t);labels.push(t.map(function(v){return v.label}).join(" or "))}
  var cols={};groups.forEach(function(g){var k=g[0].col.c;cols[k]=(cols[k]||[]).concat(g)});
  var rows=x.M.rows.filter(function(r){return Object.keys(cols).every(function(k){return cols[k].some(function(v){var c=r.v[v.col.c];return!!c&&v.keys.indexOf(h.low(c.t).trim())>=0})})});
  return{rows:rows,label:labels.join(", ")}}
function calc(ag,col,rows,x){
  var vals=[];rows.forEach(function(r){var c=r.v[col.c];if(c&&c.n!==null&&c.t!=="")vals.push({v:c.n,r:r})});
  if(!vals.length)return{n:0};
  var s=vals.reduce(function(a,b){return a+b.v},0),res={n:vals.length};
  if(ag==="sum")res.v=s;else if(ag==="avg")res.v=s/vals.length;else if(ag==="count")res.v=vals.length;
  else{var best=vals.reduce(function(a,b){return ag==="max"?Math.max(a,b.v):Math.min(a,b.v)},vals[0].v);res.v=best;var lc=labelCol(x);
    res.who=vals.filter(function(o){return o.v===best}).map(function(o){var c=lc&&o.r.v[lc.c];return c&&c.t!==""?c.t:"row "+(o.r.r+1)})}
  return res}
function line(ag,col,res,fl){
  if(!res.n)return NAME[ag]+" "+col.name+(fl?" ("+fl+")":"")+": no numbers found.";
  return NAME[ag]+" "+col.name+(fl?" ("+fl+")":"")+": "+r2(res.v)+(res.who?" \u2014 "+res.who.join(", "):" ("+res.n+" row"+(res.n===1?"":"s")+")")}
/* one "AGG COL [filter]" clause */
function clause(s,x){
  var m=new RegExp("^(?:the\\s+)?("+AGW+")\\s+(?:of\\s+)?(?:the\\s+)?(.+)$","i").exec(s);if(!m)return null;var ag=aggOf(m[1]);if(!ag)return null;
  var rest=m[2].replace(/\s+with\s+names?$/i,"").trim();
  var pm=/^(.+?)\s+(in|of|for|among|from|where|at)\s+(.+)$/i.exec(rest),ct=pm?pm[1]:rest,ft=pm?pm[3]:"";
  var col=colByText(ct,x);if(!col||!col.num)return null;
  var f=filt(ft,x);if(!f)return null;
  return{ag:ag,col:col,f:f,res:calc(ag,col,f.rows,x)}}
function asText(o){return line(o.ag,o.col,o.res,o.f.label)}
function me(q){
  var s=clean(q),X;try{X=ctx()}catch(e){return}if(!X)return;var m,out=[];
  /* (5) compare two answers */
  m=/^how much (?:more|less|higher|lower|bigger|smaller|greater) is (.+?) than (.+)$/i.exec(s)||/^(?:difference|gap) between (.+?) and (.+)$/i.exec(s);
  if(m){var a=clause(m[1],X),b=clause(m[2],X);if(!a&&b)a=clause(m[1]+" "+b.col.name,X);if(!b&&a)b=clause(m[2]+" "+a.col.name,X);if(!a||!b||!a.res.n||!b.res.n)return;var d=a.res.v-b.res.v;
    return NAME[a.ag].toLowerCase()+" "+a.col.name+(a.f.label?" ("+a.f.label+")":"")+" "+r2(a.res.v)+(a.res.who?" ("+a.res.who.join(", ")+")":"")+" \u2212 "+NAME[b.ag].toLowerCase()+" "+b.col.name+(b.f.label?" ("+b.f.label+")":"")+" "+r2(b.res.v)+(b.res.who?" ("+b.res.who.join(", ")+")":"")+" = "+r2(d)}
  /* (4) products */
  m=/^(?:(?:the\s+)?(?:total|sum)(?:\s+of)?\s+|add up\s+)?(?:the\s+)?(?:total\s+)?(?:\w+\s+)?(.+?)\s*(?:\*|\u00d7|\bx\b|\btimes\b|\bmultiplied by\b|\binto\b)\s*(.+?)(?:\s+(?:total|sum|altogether|in total))?$/i.exec(s);
  if(m){var c1=colByText(m[1].replace(/^(?:revenue|sales|total|sum|of)\s+/i,""),X),c2=colByText(m[2],X);
    if(c1&&c2&&c1.num&&c2.num&&c1!==c2){var tot=0,n=0;X.M.rows.forEach(function(r){var p=r.v[c1.c],q2=r.v[c2.c];if(p&&q2&&p.n!==null&&q2.n!==null&&p.t!==""&&q2.t!==""){tot+=p.n*q2.n;n++}});
      var f=X.M.rows[0].r+1,l=X.M.rows[X.M.rows.length-1].r+1;
      return"Total of "+c1.name+" \u00d7 "+c2.name+": "+r2(tot)+" ("+n+" rows)\nFormula: =SUMPRODUCT("+L(c1.c)+f+":"+L(c1.c)+l+","+L(c2.c)+f+":"+L(c2.c)+l+")"}}
  /* (2) per group */
  m=new RegExp("^(?:the\\s+)?("+AGW+")\\s+(?:of\\s+)?(.+?)\\s+(?:per|by|for each|for every|of each|in each|each|wise)\\s+(.+)$","i").exec(s);
  if(m){var ag=aggOf(m[1]),col=colByText(m[2],X),g=colByText(m[3].replace(/^(?:each|every)\s+/,""),X);
    if(ag&&col&&g&&col.num&&!g.num){var G={},isg=Object.keys(g.map).length&&Object.keys(g.map).every(function(k){return/^(m|male|boy|man|f|female|girl|woman)$/.test(k)});
      X.M.rows.forEach(function(r){var gc=r.v[g.c];if(!gc||gc.t==="")return;var k=h.low(gc.t).trim(),lb=gc.t;if(isg){var ml=/^(m|male|boy|man)$/.test(k);k=ml?"male":"female";lb=ml?"Male":"Female"}(G[k]=G[k]||{label:lb,rows:[]}).rows.push(r)});
      var arr=Object.keys(G).map(function(k){return{label:G[k].label,res:calc(ag,col,G[k].rows,X),n:G[k].rows.length}}).filter(function(o){return o.res.n});
      if(!arr.length)return;arr.sort(function(a,b){return b.res.v-a.res.v});
      var all=calc(ag,col,X.M.rows,X);
      return NAME[ag]+" "+col.name+" by "+g.name+" ("+arr.length+" group"+(arr.length===1?"":"s")+"):\n"+arr.slice(0,25).map(function(o,i){var mx=SOmax(0,arr.map(function(z){return Math.abs(z.res.v)}))||1,bar=" "+new Array(Math.max(1,Math.round(Math.abs(o.res.v)/mx*10))+1).join("\u2588");return(i+1)+". "+o.label+" \u2014 "+r2(o.res.v)+(o.res.who?" ("+o.res.who.join(", ")+")":" ("+o.n+(o.n===1?" row)":" rows)"))+bar}).join("\n")+"\n"+(ag==="avg"?"Overall average: ":ag==="sum"?"Grand total: ":"All rows: ")+r2(all.v)}}
  /* (1)+(3) one or several clauses */
  var names=/\bwith names?\b|\bwho\b/i.test(s);
  var mm=new RegExp("^("+AGW+")\\s*(?:,|&|\\band\\b|\\bplus\\b)\\s*("+AGW+")(?:\\s*(?:,|&|\\band\\b)\\s*("+AGW+"))?\\s+(?:of\\s+)?(.+)$","i").exec(s);
  if(mm&&(names||/\s(?:in|of|for|among|from|where)\s/i.test(mm[4]))){var ags=[mm[1],mm[2],mm[3]].filter(Boolean);
    var lines=[];for(var i=0;i<ags.length;i++){var o=clause(ags[i]+" "+mm[4],X);if(!o)return;if(names&&(o.ag==="max"||o.ag==="min")||true)lines.push(asText(o))}
    return lines.join("\n")}
  var parts=s.split(new RegExp("\\s*(?:,|&|\\band\\b)\\s+(?=(?:the\\s+)?(?:"+AGW+")\\s)","i"));
  if(parts.length>1){for(var j=0;j<parts.length;j++){var oc=clause(parts[j],X);if(!oc)return;out.push(asText(oc))}return out.join("\n")}
  m=clause(s,X);
  if(m&&(m.f.label&&/boy|girl|male|female|man|woman/i.test(m.f.label)||names))return asText(m)+(m.f.rows.length!==X.M.rows.length?"\nFrom "+m.f.rows.length+" of "+X.M.rows.length+" rows.":"");
}
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[229] #cosmos-lists-step05c (orig L8013) */
(function(){
"use strict";
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||!window.__cxFirst||window.CosmosLists3)return;window.CosmosLists3=1;
var h=C2.h;
/* COSMOS step 5c: lists and summaries.
   rows and columns size, "are there any duplicates", first / last N rows, blank cells, "list names alphabetically",
   two columns side by side ("names and marks"), "list of Pen buyers", boys + girls merged in "distinct genders" */
function clean(q){return String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.]+$/,"").replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|i want to|i need to)[, ]+)+/i,"")}
function L(c){var s="";c++;while(c>0){var m=(c-1)%26;s=String.fromCharCode(65+m)+s;c=Math.floor((c-1)/26)}return s}
function ctx(){var M=h.model();if(!M||!M.rows||!M.rows.length)return null;return{M:M,C:h.cols(M)}}
function colByText(t,x){t=String(t||"").toLowerCase().replace(/^(?:the|all|of|every|their)\s+/,"").trim();if(!t)return null;var hit=h.headMatch(t,x.C);if(hit)return hit;
  var w=t.split(/[^a-z0-9]+/).filter(Boolean).map(h.one).join(" ");hit=x.C.filter(function(c){return c.key===w});return hit.length===1?hit[0]:null}
function labelCol(x){var p=[/name|student|person|employee/,/item|product|desc/];for(var i=0;i<p.length;i++){var c=x.C.filter(function(c){return!c.num&&p[i].test(c.key)})[0];if(c)return c}return x.C.filter(function(c){return!c.num})[0]||null}
function txt(r,c){var x=r.v[c.c];return x&&x.t!==""?String(x.t):""}
function isG(c){var k=Object.keys(c.map);return!c.num&&k.length>0&&k.every(function(z){return/^(m|male|boy|man|f|female|girl|woman)$/.test(z)})}
function bullets(rows,fn,max){max=max||40;var o=rows.slice(0,max).map(function(r){return"\u2022 "+fn(r)});if(rows.length>max)o.push("\u2026 and "+(rows.length-max)+" more");return o.join("\n")}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
function me(q){
  var s=clean(q).replace(/\s+and\s+(?:then\s+)?(?:list|show|display|print)(?:\s+(?:them|it|me|names?))?$/i,""),X;try{X=ctx()}catch(e){return}if(!X)return;var m,M=X.M,C=X.C,n=M.rows.length,first=L(M.H[0].c),last=L(M.H[M.H.length-1].c),hr=M.rows[0].r,lr=M.rows[n-1].r+1;
  /* size */
  if(/^(?:how many (?:rows and columns|columns and rows)|(?:rows and columns|rows and cols)|size of (?:the )?(?:sheet|data|table)|how big is (?:the )?(?:sheet|data|table)|dimensions)$/i.test(s))
    return pl(n,"row")+" of data \u00d7 "+pl(M.H.length,"column")+"\nHeadings in row "+hr+", data in rows "+(hr+1)+" to "+lr+" ("+first+"\u2013"+last+").";
  /* duplicates overview */
  if(/^(?:are there any|is there any|any|check(?: for)?|check the sheet for|do we have(?: any)?|have we got any|show|find) ?(?:the )?(?:duplicates?|repeats?|repeated (?:rows|values)|doubles)(?: here| in (?:the )?(?:sheet|data|table))?$/i.test(s)){
    var seen={},dup=0;M.rows.forEach(function(r){var k=M.H.map(function(hh){return txt(r,{c:hh.c})}).join("\u0001");if(seen[k])dup++;else seen[k]=1});
    var rep=[],uniq=[];C.forEach(function(c){var rp=0;Object.keys(c.map).forEach(function(k){if(c.map[k].n>1)rp++});var numsRep=false;if(c.num){var cnt={};M.rows.forEach(function(r){var x=r.v[c.c];if(x&&x.n!==null){var kk=String(x.n);cnt[kk]=(cnt[kk]||0)+1}});Object.keys(cnt).forEach(function(k){if(cnt[k]>1)numsRep=true})}
      (rp||numsRep?rep:uniq).push(c.name)});
    return(dup?pl(dup,"duplicate row")+" (every cell matches an earlier row) out of "+n+" rows.":"No duplicate rows ("+n+" checked).")+"\nValues repeat in: "+(rep.join(", ")||"none")+"."+(uniq.length?"\nAll different: "+uniq.join(", ")+".":"")+"\nAsk \u201cduplicates in "+(rep[0]||C[0].name)+"\u201d to see them. Nothing was changed."}
  /* blank cells */
  m=/^(?:are there |is there )?(?:any |some )?(?:the )?(?:blank|empty|missing|unfilled)(?: cells?| values?| data| entries| spaces?| fields?)?(?: (?:in|on|of|from|under) (?:the )?(?:column )?(.+))?$/i.exec(s)||/^(?:show|list|find|count|how many) (?:the |all )?(?:blank|empty|missing)(?: cells?| values?| data| entries)?(?: (?:in|on|of|from) (?:the )?(?:column )?(.+))?$/i.exec(s);
  if(m){var cs=C,only=m[1]?colByText(m[1],X):null;if(m[1]&&!only)return;if(only)cs=[only];
    var out=[],tot=0;cs.forEach(function(c){var rs=M.rows.filter(function(r){return txt(r,c)===""}).map(function(r){return r.r+1});if(rs.length){tot+=rs.length;out.push("\u2022 "+c.name+": "+rs.length+" (row"+(rs.length===1?" ":"s ")+rs.slice(0,8).join(", ")+(rs.length>8?", \u2026":"")+")")}});
    return tot?pl(tot,"blank cell")+" in "+pl(out.length,"column")+":\n"+out.join("\n"):"No blank cells \u2014 all "+n+" rows are filled"+(only?" in "+only.name:" in every column")+"."}
  /* first / last N rows */
  m=/^(?:show|list|give|display|print|see)?\s*(?:me\s+)?(?:the\s+)?(first|last)\s+(\d+)\s+(rows?|records?|entries|lines?)$/i.exec(s);
  if(m){var k=Math.min(+m[2],n),isF=/first/i.test(m[1]),rs=isF?M.rows.slice(0,k):M.rows.slice(n-k);
    return(isF?"First ":"Last ")+pl(k,"row")+":\nColumns: "+M.H.map(function(hh){return hh.name}).join(" | ")+"\n"+bullets(rs,function(r){return M.H.map(function(hh){return txt(r,{c:hh.c})||"\u2013"}).join(" | ")+" (row "+(r.r+1)+")"},30)}
  m=/^(?:show|list|give|display)?\s*(?:me\s+)?(?:the\s+)?(first|last)\s+(\d+)\s+(.+)$/i.exec(s);
  if(m){var cc=colByText(m[3],X);if(cc){var k2=Math.min(+m[2],n),isF2=/first/i.test(m[1]),rs2=isF2?M.rows.slice(0,k2):M.rows.slice(n-k2);return cc.name+" \u2014 "+(isF2?"first ":"last ")+k2+":\n"+bullets(rs2,function(r){return txt(r,cc)||"(blank)"})}}
  if(/^(?:boys?|males?|men|girls?|females?|women)(?:\s*(?:,|&|and|vs|versus)\s*(?:boys?|males?|men|girls?|females?|women))+$/i.test(s)){var L2=(window.__cxFirst||[]).concat(CX.answers);for(var i2=0;i2<L2.length;i2++){var f2=L2[i2];if(f2===me)continue;var r2;try{r2=f2("how many "+s)}catch(e){r2=null}if(r2)return r2}}
  /* list of Pen buyers */
  m=/^(?:list(?: of)?|show|give|names? of|who are(?: the)?|all)\s+(?:the\s+)?(.+?)\s+(buyers?|customers?|students?|people|persons?|members?|users?|owners?|purchasers?|employees?)$/i.exec(s);
  if(m){var t=h.term(m[1],C);var lc=labelCol(X);if(t&&lc&&t.col!==lc){var rs3=M.rows.filter(function(r){var c=r.v[t.col.c];return!!c&&t.keys.indexOf(h.low(c.t).trim())>=0});return lc.name+" ("+t.label+") \u2014 "+rs3.length+":\n"+bullets(rs3,function(r){return txt(r,lc)})}}
  /* distinct values with boys + girls merged */
  m=/^(?:list|show|give|what are|which are|tell)?\s*(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:(?:unique|distinct|different|all)\s+)(.+?)$/i.exec(s)||/^(?:list|show) (?:all )?(?:the )?values (?:in|of) (?:the )?(?:column )?(.+)$/i.exec(s)||/^what values (?:are|do we have) (?:there )?(?:in|of) (?:the )?(?:column )?(.+)$/i.exec(s);
  if(m){var gc=colByText(m[1],X);if(gc&&isG(gc)){var mg={};Object.keys(gc.map).forEach(function(k3){var ml=/^(m|male|boy|man)$/.test(k3),key=ml?"Male":"Female";(mg[key]=mg[key]||{n:0,src:[]}).n+=gc.map[k3].n;mg[key].src.push(gc.map[k3].label)});
    var ks=Object.keys(mg);return ks.length+" different "+gc.name+" values:\n"+ks.map(function(k4){return"\u2022 "+k4+(mg[k4].src.length>1?" ("+mg[k4].src.join(" + ")+")":"")+" \u2014 "+pl(mg[k4].n,"row")}).join("\n")}}
  /* sorted list */
  m=/^(?:list|show|give|display|print)?\s*(?:me\s+)?(?:all\s+)?(?:the\s+)?(.+?)\s+(?:alphabetically|in alphabetical order|alphabetical|a to z|a-z|z to a|z-a|in order|sorted|in sorted order|in ascending order|in descending order|ascending|descending|from a to z|from z to a|low to high|high to low|smallest to largest|largest to smallest)$/i.exec(s);
  if(m){var sc=colByText(m[1],X);if(sc){var desc=/z to a|z-a|descending|high to low|largest to smallest/i.test(s),vals=M.rows.map(function(r){return{t:txt(r,sc),n:r.v[sc.c]&&r.v[sc.c].n,r:r}}).filter(function(o){return o.t!==""});
    vals.sort(function(a,b){var d=sc.num&&a.n!==null&&b.n!==null?a.n-b.n:String(a.t).localeCompare(String(b.t),undefined,{sensitivity:"base"});return desc?-d:d});
    return sc.name+" ("+(sc.num?(desc?"high \u2192 low":"low \u2192 high"):(desc?"Z \u2192 A":"A \u2192 Z"))+") \u2014 "+vals.length+":\n"+bullets(vals,function(o){return o.t},50)+"\nNothing was changed. Say \u201csort by "+sc.name+"\u201d to sort the sheet itself."}}
  /* two or more columns side by side */
  m=/^(?:list|show|give|display|print)?\s*(?:me\s+)?(?:all\s+)?(?:the\s+)?(.+?)$/i.exec(s);
  if(m&&/\s(?:and|with their|with|along with|plus|&)\s/i.test(m[1])){var ps=m[1].split(/\s+(?:with their|along with|with|and their|and|plus|&)\s+|\s*,\s*/i).map(function(p){var w=p.toLowerCase().replace(/^(?:the|all|their)\s+/,"").split(/[^a-z0-9]+/).filter(Boolean).map(h.one).join(" ");var hit=C.filter(function(c){return c.key===w});return hit.length===1?hit[0]:null});
    if(ps.length>=2&&ps.length<=5&&ps.every(function(c){return!!c})){var seenC={},ok=true;ps.forEach(function(c){if(seenC[c.c])ok=false;seenC[c.c]=1});
      if(ok)return ps.map(function(c){return c.name}).join(" \u2014 ")+" ("+pl(n,"row")+"):\n"+bullets(M.rows,function(r){return ps.map(function(c){return txt(r,c)||"\u2013"}).join(" \u2014 ")},40)}}
}
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[230] #cosmos-count-step02e (orig L8080) */
(function(){
"use strict";
/* COSMOS chat step 2 (final pass): count and share questions.
   (1) loose wording is tidied before any other rule sees it: "hw mny boys", "no. of girls", "how many boys and girls are there in the class",
       "how many Pen sold, Book sold", "how many times does Pen appear", "pen kitni baar aaya", "total girls", "guys"
   (2) "are there more boys than girls", "who has more boys or girls", "Pen or Book which has more", "difference between boys and girls"
       are answered with boys / girls merged (M + Male, F + Female)
   (3) two questions in one: "how many boys from Delhi and how many girls" each get their own answer */
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||!window.__cxFirst||window.CosmosCount5)return;window.CosmosCount5=1;
var h=C2.h,depth=0;
function others(q){
  if(depth>2)return null;depth++;
  try{var L=(window.__cxFirst||[]).concat(CX.answers||[]);
    for(var i=0;i<L.length;i++){var f=L[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
  finally{depth--}
  return null}
var PEOPLE="boys?|girls?|males?|females?|men|women";
function fix(q){
  var s=String(q||"").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim(),lead="";
  s=s.replace(/^((?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|tell me|can you tell me|could you tell me|can you|could you)[, ]+)+)/i,function(x){lead=x;return""});
  s=s.replace(/\b(?:hw|hou|hoe)\b(?=\s+m)/gi,"how").replace(/\bhow\s+(?:mny|manny|mamy|mani|mnay|mnny|manyy|mnyy)\b/gi,"how many").replace(/\bhowmany\b/gi,"how many");
  s=s.replace(/\b(?:no|nos|num|nbr)\.?\s+of\b/gi,"number of");
  s=s.replace(/\bguys\b/gi,"boys").replace(/\bguy\b/gi,"boy").replace(/\bgals\b/gi,"girls").replace(/\bgal\b/gi,"girl").replace(/\blads\b/gi,"boys").replace(/\blasses\b/gi,"girls");
  s=s.replace(new RegExp("^(?:what(?:'s| is) the )?(?:total|overall)\\s+("+PEOPLE+")\\s*$","i"),"how many $1");
  var m;
  if(/^(?:how many|number of|count|what (?:is|are) the (?:number|count)|what (?:percent|percentage|share|fraction|portion|ratio)|percent|percentage|share)/i.test(s)){
    s=s.replace(/\s+(?:in total|in all|altogether|all together|overall|on the whole|in the whole|out of (?:the )?(?:total|all|everyone|everything|them)|total)(?=\s*(?:\?|$|,|\band\b))/gi,"");
    s=s.replace(/\s+(?:are\s+|is\s+|were\s+)?(?:there\s+)?(?:in|inside|within|across|on|from|of|among)\s+(?:the|this|our|my|that|these|those)\s+(?:whole\s+|entire\s+|full\s+|complete\s+)?(?:class|classroom|sheet|list|table|data|dataset|school|batch|group|section|team|company|store|shop|file|workbook|register|database|records?|spreadsheet|college|office)(?![\s-]*\d)(?!\s+[a-z]\b)/gi,"");
  }
  if(/^(?:how many|number of|count)\b/i.test(s)){
    var t=s.replace(/\s+(?:sold|bought|purchased|ordered|taken|present|available|listed|registered|enrolled|admitted|joined)(?=\s*(?:,|\band\b|\bor\b|&|$))/gi,"");
    if(!/^(?:how many|number of|count)\s*$/i.test(t))s=t}
  if(/^(?:how many|number of|count)\b/i.test(s))s=s.replace(/\s+(?:named|called)\s+(?=\S)/gi," ");
  if((m=/^how many times\s+(?:is|are|was|were|does|do|did|has|have|will)\s+(?:the\s+)?(.+?)\s+(?:been\s+)?(?:repeated|repeat|repeating|appears?|appearing|appeared|occurs?|occurring|occurred|comes?(?:\s+up)?|came|shows?(?:\s+up)?|found|present|used|listed|there|sold|bought|taken|ordered|mentioned|written|entered)(?:\s+(?:in|on)\s+(?:the\s+|this\s+|our\s+)?(?:sheet|list|table|data|column|file))?$/i.exec(s)))s="how many "+m[1];
  else if((m=/^(.+?)\s+kitn[ie]\s+(?:baar|bar|times)\b.*$/i.exec(s)))s="how many "+m[1];
  if(new RegExp("^(?:"+PEOPLE+")\\s+(?:from|in|at|of)\\s+.+?\\s+and\\s+(?:"+PEOPLE+")\\s+(?:from|in|at|of)\\s+.+$","i").test(s))s="how many "+s;
  return (lead+s).replace(/\s+/g," ").trim()}
function lab(v){return v.keys.length>1?v.label+" ("+v.keys.map(function(k){return v.col.map[k].label}).join(" + ")+")":v.label}
function lessy(w){return/less|least|fewer|fewest|lower|smaller/i.test(w)}
function compareQ(s,M){
  var t=s.replace(/[?!.]+$/,"").replace(/^(?:can you |could you )?(?:please |pls )?(?:check |find out )?/i,""),a,b,sense="more",yn=false,diff=false,x;
  if((x=/^(?:are there|is there|do we have|have we got|do i have|were there|are there any|do they have)\s+(more|fewer|less)\s+(.+?)\s+than\s+(.+)$/i.exec(t))){yn=true;sense=x[1];a=x[2];b=x[3]}
  else if((x=/^(?:is|are|was|were)\s+(?:the\s+)?(?:number of\s+|count of\s+)?(.+?)\s+(more|fewer|less|greater|higher|lower|bigger|larger|smaller)\s+than\s+(?:the\s+)?(?:number of\s+|count of\s+)?(.+)$/i.exec(t))){yn=true;sense=lessy(x[2])?"fewer":"more";a=x[1];b=x[3]}
  else if((x=/^(?:which|who|what)\s+(?:has|have|is|are|gets?|got)\s+(?:the\s+)?(more|most|less|least|fewer|fewest|higher|lower|bigger|larger|smaller)\s*[,:]?\s*(?:number of\s+|count of\s+)?(.+?)\s+(?:or|vs\.?|versus|and)\s+(.+)$/i.exec(t))){sense=lessy(x[1])?"fewer":"more";a=x[2];b=x[3]}
  else if((x=/^(.+?)\s+(?:or|vs\.?|versus)\s+(.+?)[,]?\s+(?:which|who|what)\s+(?:one\s+)?(?:has|have|is|are|gets?)\s+(?:the\s+)?(more|most|less|least|fewer|fewest|higher|lower|bigger|larger|smaller)$/i.exec(t))){sense=lessy(x[3])?"fewer":"more";a=x[1];b=x[2]}
  else if((x=/^(more|most|less|least|fewer|fewest)\s*[,:]?\s*(.+?)\s+or\s+(.+)$/i.exec(t))){sense=lessy(x[1])?"fewer":"more";a=x[2];b=x[3]}
  else if((x=/^(?:what(?:'s| is) the\s+)?(?:difference|gap)\s+between\s+(?:the\s+)?(?:number of\s+|count of\s+)?(.+?)\s+and\s+(?:the\s+)?(?:number of\s+|count of\s+)?(.+)$/i.exec(t))){diff=true;a=x[1];b=x[2]}
  else return null;
  a=a.replace(/^.*\b(?:from|in|at)\s+/i,"");b=b.replace(/^(?:from|in|at)\s+/i,"");
  var C=h.cols(M),va=h.term(a,C),vb=h.term(b,C);
  if(!va||!vb||va.col!==vb.col||va.keys.join("|")===vb.keys.join("|"))return null;
  var na=h.rowsOf(M,va).length,nb=h.rowsOf(M,vb).length,tot=0,la=lab(va),lb=lab(vb),d=Math.abs(na-nb),out;
  M.rows.forEach(function(r){var c=r.v[va.col.c];if(c&&c.t!=="")tot++});
  if(diff)out=na===nb?"No difference — "+la+": "+na+" and "+lb+": "+nb+".":"The difference is "+d+" — "+la+": "+na+" and "+lb+": "+nb+" ("+(na>nb?la:lb)+" is higher).";
  else if(na===nb)out=(yn?"No — they are equal: ":"They are equal — ")+la+": "+na+" and "+lb+": "+nb+".";
  else if(yn){var yes=sense==="more"?na>nb:na<nb;out=(yes?"Yes":"No")+" — "+la+": "+na+" and "+lb+": "+nb+" ("+la+" is "+(na>nb?"higher":"lower")+" by "+d+")."}
  else{var pickA=sense==="more"?na>nb:na<nb;out=(pickA?la:lb)+" "+(sense==="more"?"has more":"has fewer")+" — "+(pickA?na:nb)+" against "+(pickA?nb:na)+" (by "+d+").\n"+la+": "+na+" · "+lb+": "+nb}
  return out+"\nOut of "+tot+" rows ("+va.col.name+")."}
/* same wording changes the chat makes before it answers (everyday words + loose count wording) */
function pipe(p){var r=p;
  try{if(window.CosmosWords&&window.CosmosWords.reword)r=window.CosmosWords.reword(r)||r}catch(e){}
  try{if(window.CosmosCount&&window.CosmosCount.rewrite&&window.CosmosWords&&window.CosmosWords.sheetInfo){var r2=window.CosmosCount.rewrite(r,window.CosmosWords.sheetInfo());if(r2&&r2!==r)r=r2}}catch(e){}
  return r}
function multi(s){
  var mm=/^(how many .+?)(?:\s*,\s*(?:and\s+)?|\s+and\s+(?:also\s+)?)(how many .+)$/i.exec(s);if(!mm)return null;
  var F=/\b(?:from|in|at|where|above|below|over|under|more than|less than|greater|scored|with|having|who)\b/i;
  if(!F.test(mm[1])&&!F.test(mm[2]))return null;
  var out=[];
  for(var i=1;i<=2;i++){var p=fix(mm[i]),r=others(pipe(p));if(!r)return null;out.push("▸ "+p+"?\n"+r)}
  return out.join("\n\n")}
function me(q){
  if(depth>0)return null;
  var s0=String(q||"").trim();if(!s0||s0[0]==="/"||s0[0]==="=")return null;
  if(!/\b(?:how many|more|fewer|less|least|most|vs|versus|or|difference|gap)\b/i.test(s0))return null;
  var M;try{M=h.model()}catch(e){M=null}if(!M)return null;
  var s=fix(s0),r=null;
  try{r=compareQ(s,M)||multi(s)}catch(e){console.warn("COSMOS 2e",e)}
  return r||null}
/* the typed question is tidied before every other COSMOS rule sees it; the chat bubble keeps the person's own words */
window.__cxFix=function(q){
  var s=String(q||"").trim();if(!s||s[0]==="/"||s[0]==="="||s.length>300)return q;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return q;
  var f;try{f=fix(s)}catch(e){return q}
  return f||q};
function watch2(){var box=document.getElementById("chatMessages");if(!box||box.__cx2)return;box.__cx2=1;
  new MutationObserver(function(list){var p=window.__cx2pend;if(!p)return;
    list.forEach(function(m){m.addedNodes.forEach(function(n){
      if(!n.classList||!n.classList.contains("chat-bubble")||!n.classList.contains("user")||Date.now()-p.t>4000)return;
      setTimeout(function(){var meta=n.querySelector(".chat-bubble-meta"),t=null;
        Array.prototype.forEach.call(n.children,function(c){if(c!==meta&&!t&&c.textContent.trim()===p.text)t=c});
        if(!t)return;t.textContent=p.orig;
        if(!/read as:/.test(n.textContent)){var note=document.createElement("div");note.style.cssText="font-size:11px;opacity:.7;margin-top:3px";note.textContent="read as: "+p.text;n.appendChild(note)}
        if(window.__cx2pend===p)window.__cx2pend=null},0)})})}).observe(box,{childList:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch2);else watch2();
var _cx2Iv=setInterval(function(){if(document.getElementById("chatMessages")&&document.getElementById("chatMessages").__cx2){clearInterval(_cx2Iv);return}watch2()},2000);
window.__cxFirst.unshift(me);CX.answers.unshift(me);
window.CosmosCount5={answer:me,fix:fix,version:"2e"};
})();

/* script[231] #cosmos-count-step02f (orig L8180) */
(function(){
"use strict";
/* COSMOS chat step 2 (wording pass): "how many kids bought pen or book", "number of people who ordered Pen", "how many of the students took Book"
   People words (kids, people, students...) and buying verbs (bought, ordered, took...) are dropped when the sheet itself has no such column or value,
   so the question reads "how many pen or book" and the existing count rules answer it. */
var C2=window.CosmosCount2,prev=window.__cxFix;
if(!C2||!C2.h||typeof prev!=="function"||window.CosmosCount6)return;window.CosmosCount6=1;
var NOUN="kids?|children|child|people|persons?|students?|pupils?|learners?|folks|members?|individuals?|candidates?|guys?|boys?|girls?|males?|females?|men|women";
var VERB="bought|purchased|ordered|took|taken|picked|chose|chosen|selected|opted for|opted|buy|buys|buying|take|takes|taking|use|uses|using|prefer|prefers|like|likes|play|plays|own|owns";
var RX=new RegExp("^(how many|number of|count of|count|what is the number of|no\\.? of)\\s+(?:of\\s+the\\s+|of\\s+)?("+NOUN+")\\s+(?:who\\s+|that\\s+|which\\s+|have\\s+|has\\s+|had\\s+|did\\s+|do\\s+|does\\s+|are\\s+|were\\s+)?(?:"+VERB+")\\s+(?:a\\s+|an\\s+|the\\s+|any\\s+)?(.+)$","i");
function sheetWords(){var set={};try{var M=C2.h.model();if(!M)return set;
  M.H.forEach(function(h){String(h.name).toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(w)set[w]=1})});
  M.rows.slice(0,400).forEach(function(r){M.H.forEach(function(h){var x=r.v[h.c];if(x&&x.n===null&&x.t!==""&&String(x.t).length<24)String(x.t).toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(w)set[w]=1})})})}catch(e){}return set}
function sing(w){return w.replace(/ies$/,"y").replace(/([^s])s$/,"$1")}
function fix2(q){
  var s=String(q||"").trim().replace(/[?!.]+$/,""),m=RX.exec(s);if(!m)return q;
  var sw=sheetWords(),n=m[2].toLowerCase();
  if(sw[n]||sw[sing(n)])return q;            /* the sheet really has a "Students" column or a "boy" value: leave it */
  var rest=m[3].trim();if(!rest)return q;
  return m[1]+" "+rest}
window.__cxFix=function(q){var r=prev(q);if(r===q)r=q;
  var s=String(r||"").trim();if(!s||s[0]==="/"||s[0]==="="||s.length>300)return r;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return r;
  var f;try{f=fix2(s)}catch(e){return r}
  return f||r};
window.CosmosCount6={fix:fix2,version:"2f"};
})();

/* script[232] #cosmos-rank-step03e (orig L8208) */
(function(){
"use strict";
/* COSMOS chat step 3 (wording pass): rank and position
   "who is in 5th place" · "who holds the 3rd rank" · "Sita is at which position" · "which rank is Sita in" · "Sita ka rank kaun sa hai"
   "is Sita first" · "is Ram the topper" · "is Tom last in Delhi" (Yes/No + who it really is)
   "the one with second lowest marks" · "who has the 3rd highest fees" (the ordinal is no longer dropped) */
var CX=window.CX,prev=window.__cxFix;
if(!CX||typeof prev!=="function"||!window.__cxFirst||window.CosmosRank5)return;window.CosmosRank5=1;
var W={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10};
var ORD="(?:\\d+(?:st|nd|rd|th)|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)";
function num(w){w=String(w).toLowerCase();if(W[w])return W[w];var m=/^(\d+)/.exec(w);return m?+m[1]:0}
function nth(n){var t=n%100,s=["th","st","nd","rd"];return n+(s[(t-20)%10]||s[t]||s[0])}
var LOW="lowest|least|smallest|fewest|minimum|min|lower|weakest|worst",HIGH="highest|most|largest|biggest|maximum|max|higher|best|greatest";
function fix3(q){
  var s=String(q||"").trim().replace(/[?!.]+$/,""),m,ex="";
  if((m=new RegExp("^(?:who|which student|which one|whom|which person)\\s+(?:is|are|stands?|comes?|came|holds?|got|gets?|has|have|takes?|took|secured|bagged|is placed|is ranked|ranks?)\\s+(?:in |at |on |the )*(?:the )?(?:number |no\\.? ?|#)?("+ORD+"|\\d+)(?:\\s+(?:place|position|rank|spot|number|slot))?(\\s.*|)$","i").exec(s))&&num(m[1]))
    return "who is "+nth(num(m[1]))+(m[2]||"").replace(/^\s*(?:with|has|have)\b/i,"");
  if((m=new RegExp("^(?:who|which student|which one|whom|the one|the student|the person|the boy|the girl)\\s+(?:is |was |are )?(?:with|has|have|having|got|gets|scored|scores|secured|who has|who got|who scored)\\s+(?:the )?("+ORD+")\\s+("+LOW+"|"+HIGH+")\\s+(.+)$","i").exec(s))&&num(m[1])>1){
    var n=nth(num(m[1])),low=new RegExp("^("+LOW+")$","i").test(m[2]),rest=m[3],tail="",sp=/^(.+?)(\s+(?:in|among|from|of|where|at)\s+.+)$/i.exec(rest);
    if(sp){rest=sp[1];tail=sp[2]}
    rest=rest.replace(/^(?:marks?|score|scores)$/i,"marks");
    return "who is "+n+(low?" from the bottom by ":" in ")+rest+tail}
  if((m=/^(.+?)\s+(?:is|are|stands?|comes?|came|ranks?)\s+(?:at|in|on)\s+(?:which|what)\s+(?:position|rank|place|spot|number|slot)(\b.*)$/i.exec(s))||
     (m=/^(?:which|what)\s+(?:position|rank|place|spot|number|slot)\s+(?:is|does|did|has|have)\s+(.+?)\s+(?:in|at|on|get|got|gets|hold|holds|have|has|stand|stands|take|takes|come|comes)\b(.*)$/i.exec(s))||
     (m=/^(.+?)\s+(?:ka|ki|ke)\s+(?:rank|position|number|sthan)\s+(?:kaun sa|kaunsa|kya|kitna|kitne)\b.*$/i.exec(s)))
    return "rank of "+m[1].replace(/^(?:the\s+)?/,"").trim()+(m[2]&&!/^\s*(?:hold|holds|have|has)?\s*$/i.test(m[2])?m[2]:"");
  if((m=/^who\s+(?:is|comes|came|stands|stand|ranks?)\s+(after|before|next to|next after)\s+(.+)$/i.exec(s)))
    return /^before$/i.test(m[1])?"who is ahead of "+m[2]:/^next/i.test(m[1])?"who is just below "+m[2]:"who is behind "+m[2];
  return q}
var TOP="top|topper|first|1st|best|highest|number one|no\\.? ?1|rank 1|rank one|winner|leader|ahead",BOT="last|bottom|lowest|weakest|worst|least";
function ex3(q){
  var s=String(q||"").trim().replace(/[?!.]+$/,"").replace(/\s+/g," "),m;
  m=new RegExp("^(?:is|was|does|did)\\s+(.+?)\\s+(?:the\\s+|in\\s+the\\s+|at\\s+the\\s+|at\\s+|on\\s+)?(?:(?:rank|position|place)\\s+)?("+TOP+"|"+BOT+"|"+ORD+")(?:\\s+(?:rank|position|place|student|one))?((?:\\s+(?:in|among|by|from|of|for)\\s+.+)?)$","i").exec(s);
  if(!m)return null;
  var who=m[1].replace(/^(?:the\s+)?/i,"").trim(),k=m[2].toLowerCase(),tail=m[3]||"",ask;
  if(!who||/^(?:it|that|this|there)$/i.test(who))return null;
  if(new RegExp("^(?:"+TOP+")$","i").test(k))ask="who is first";
  else if(new RegExp("^(?:"+BOT+")$","i").test(k))ask="who is last";
  else ask="who is "+nth(num(k));
  return{who:who,ask:ask+tail,label:k}}
var depth=0;
function others(q){if(depth>2)return null;depth++;
  try{var L=(window.__cxFirst||[]).concat(CX.answers||[]);
    for(var i=0;i<L.length;i++){var f=L[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
  finally{depth--}return null}
function me(q){
  if(depth>0)return null;
  var e=ex3(q);if(!e)return null;
  var r;try{r=others(fix3(e.ask))}catch(x){r=null}
  if(!r||typeof r!=="string")return null;
  var head=r.split("\n")[0],body=head.replace(/^.*?:\s*/,""),who=e.who.toLowerCase().replace(/[^a-z0-9 ]/g,"").trim();
  if(!who||body.toLowerCase().replace(/[^a-z0-9 ]/g," ").indexOf(who)<0&&head.toLowerCase().replace(/[^a-z0-9 ]/g," ").indexOf(who)<0)
    return "No — "+head.replace(/\.$/,"")+".";
  return "Yes — "+head.replace(/\.$/,"")+"."}
window.__cxFix=function(q){var r=prev(q);
  var s=String(r||"").trim();if(!s||s[0]==="/"||s[0]==="="||s.length>300)return r;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return r;
  var f;try{f=fix3(s)}catch(e){return r}return f||r};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
window.CosmosRank5={fix:fix3,answer:me,version:"3e"};
})();

/* script[233] #cosmos-maths-step04d (orig L8270) */
(function(){
"use strict";
/* COSMOS chat step 4 (final pass): several answers and maths
   (1) groups side by side:  "total fees of boys and girls" · "average marks Delhi vs Pune" · "sum of fees for Pen and Book" · "max marks of boys and girls"
       each group gets its own line, plus an overall line
   (2) tax / discount:       "18% gst on total fees" · "total fees with 18% gst" · "fees after 5% discount" · "total marks plus 10%" · "10% commission on Sita's fees"
   (3) percentage of one row: "percentage of Sita's marks out of 100" · "Sita marks in percent" · "what percent of total marks is Sita's marks" */
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||!window.__cxFirst||window.CosmosMaths5)return;window.CosmosMaths5=1;
var h=C2.h;
function r2(x){return +(+x).toFixed(2)}
function lab(v){return v.keys.length>1?v.label+" ("+v.keys.map(function(k){return v.col.map[k].label}).join(" + ")+")":v.label}
function numCols(M){return M.H.filter(function(c){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[c.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return n>t&&n>0})}
function colIn(s,NC){var best=null;NC.forEach(function(c){var nm=String(c.name).toLowerCase().trim(),b=nm.replace(/s$/,"");
  [nm,b].some(function(k){if(k.length<2)return false;var m=new RegExp("(^|[^a-z0-9])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"s?(?![a-z0-9])","i").exec(s);
    if(m&&(!best||k.length>best.k.length))best={c:c,k:k};return !!m})});return best}
function strip(s,col){return (" "+s+" ").replace(new RegExp("(^|[^a-z0-9])"+col.k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"s?(?![a-z0-9])","ig")," ").replace(/['’]s\b/g," ")
  .replace(/\b(?:total|sum|of|for|in|from|the|all|overall|amount|value|values|among|between|only|a|an)\b/g," ").replace(/\s+/g," ").trim()}
function clean(q){return String(q||"").toLowerCase().replace(/[‘’]/g,"'").trim().replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|and)[, ]+)+/,"").replace(/[?!.]+$/,"").replace(/\s+/g," ")}
function sumRows(rows,c){return rows.reduce(function(a,r){var x=r.v[c.c];return a+(x&&x.n!==null?x.n:0)},0)}
function nums(rows,c){var o=[];rows.forEach(function(r){var x=r.v[c.c];if(x&&x.n!==null)o.push(x.n)});return o}
function agg(k,a){if(!a.length)return null;
  if(/^(?:total|sum)$/.test(k))return a.reduce(function(x,y){return x+y},0);
  if(/^(?:average|avg|mean)$/.test(k))return a.reduce(function(x,y){return x+y},0)/a.length;
  if(/^(?:minimum|min)$/.test(k))return SOmin(null,a);
  if(/^(?:maximum|max)$/.test(k))return SOmax(null,a);
  var b=a.slice().sort(function(x,y){return x-y}),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2}
var NAMEK={total:"Total",sum:"Total",average:"Average",avg:"Average",mean:"Average",minimum:"Lowest",min:"Lowest",maximum:"Highest",max:"Highest",median:"Median"};
function groups(s,M,C,NC){
  var m=/^(?:what(?:'s| is)(?: the)?|how much is(?: the)?|give me(?: the)?|show me(?: the)?|find(?: the)?|calculate(?: the)?)?\s*(total|sum|average|avg|mean|minimum|min|maximum|max|median)\s+(.+)$/.exec(s);if(!m)return null;
  var col=colIn(m[2],NC);if(!col||/\bby\b|\beach\b|\bper\b/.test(m[2]))return null;
  var rest=strip(m[2],col);if(!rest)return null;
  var terms=rest.split(/\s*(?:,|\band\b|&|\bor\b|\bvs\.?\b|\bversus\b)\s*/).filter(Boolean);if(terms.length<2)return null;
  var vs=[];for(var i=0;i<terms.length;i++){var v=h.term(terms[i],C);if(!v)return null;vs.push(v)}
  if(vs.some(function(v){return v.col!==vs[0].col}))return null;
  var all=[],seen=[],lines=vs.map(function(v){var rows=h.rowsOf(M,v);rows.forEach(function(r){if(seen.indexOf(r)<0){seen.push(r);all.push(r)}});var a=nums(rows,col.c),x=agg(m[1],a);return"• "+lab(v)+": "+(x===null?"no numbers":r2(x))+(a.length?" ("+a.length+" rows)":"")});
  var tot=agg(m[1],nums(all,col.c)),kind=NAMEK[m[1]];
  lines.push("• "+(/^(?:total|sum)$/.test(m[1])?"Together":"Overall ("+kind.toLowerCase()+" of all rows in these groups)")+": "+(tot===null?"no numbers":r2(tot)));
  return kind+" "+col.c.name+" by "+vs[0].col.name+":\n"+lines.join("\n")}
function baseOf(t,M,C,NC){
  var col=colIn(t,NC);if(!col)return null;var rest=strip(t,col),rows=M.rows,label="total "+col.c.name;
  if(rest){var v=h.term(rest,C);if(!v)return null;rows=h.rowsOf(M,v);label=col.c.name+" of "+lab(v)}
  return{val:sumRows(rows,col.c),label:label,col:col.c}}
var ADD="gst|tax|vat|cess|commission|interest|tip|service charge|charges?|markup|surcharge|bonus|hike|increase",SUB="discount|rebate|cashback|deduction|tds|off",WORD="(?:"+ADD+"|"+SUB+")";
function sign(w){return w&&new RegExp("^(?:"+SUB+")$").test(w)?-1:1}
function taxQ(s,M,C,NC){var m,base,p,w,mode;
  if((m=new RegExp("^(?:how much is|what is|what's|calculate|find|give me|show me|compute)?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:%|percent)\\s*("+WORD+")\\s+(?:on|of)\\s+(.+)$").exec(s))){p=+m[1];w=m[2];base=baseOf(m[3],M,C,NC);mode="of"}
  else if((m=new RegExp("^(.+?)\\s+(after|with|including|incl|plus|minus|less|excluding|add|subtract)\\s+(\\d+(?:\\.\\d+)?)\\s*(?:%|percent)\\s*("+WORD+")?$").exec(s))){base=baseOf(m[1],M,C,NC);p=+m[3];w=m[4];mode=m[2]}
  if(!base)return null;
  var amt=base.val*p/100,sg=w?sign(w):(/^(?:minus|less|excluding|subtract)$/.test(mode)?-1:1);
  if(w&&/^(?:after|less|minus|excluding|subtract)$/.test(mode)&&!new RegExp("^(?:"+SUB+")$").test(w))sg=/^(?:after|with|including|incl|plus|add)$/.test(mode)?1:-1;
  var fin=base.val+sg*amt,wd=w||(sg<0?"deduction":"addition");
  return p+"% "+wd+" on "+base.label+" ("+r2(base.val)+") = "+r2(amt)+"\n→ "+(sg<0?"after "+wd+": ":"with "+wd+": ")+r2(fin)}
function pctQ(s,M,C,NC){var m,out="";
  m=/^(?:what(?:'s| is)? |find |calculate |give me |show me )?(?:the )?(?:percentage|percent|%)\s+(?:of\s+)?(.+?)\s+(?:out of|from|over|of)\s+(\d+(?:\.\d+)?)$/.exec(s)||
    /^(?:what(?:'s| is)? |find |calculate |give me |show me )?(.+?)\s+(?:in|as)\s+(?:a\s+)?(?:percentage|percent|%)(?:\s+(?:out of|of|from)\s+(\d+(?:\.\d+)?))?$/.exec(s);
  var tot=null,who,col,v;
  if(m){who=m[1];tot=m[2]?+m[2]:null}
  else{var a=/^(?:what(?:'s| is)? |find |calculate )?(?:the )?(?:percentage|percent|share|%)\s+(?:of\s+)?(?:the\s+)?(?:total|all|everyone|overall)\s+(.+?)\s+(?:is|are|does|do)\s+(.+)$/.exec(s),
        b=!a&&/^(?:what(?:'s| is)? |find |calculate )?(?:the )?(?:percentage|percent|share|%)\s+(?:of\s+)?(.+?)\s+(?:of|out of|from|in)\s+(?:the\s+)?(?:total|all|overall)(?:\s+(.+))?$/.exec(s);
    if(!a&&!b)return null;who=a?a[2]+" "+a[1]:b[1]+(b[2]?" "+b[2]:"");tot="sum"}
  col=colIn(who,NC);if(!col)return null;var rest=strip(who,col);if(!rest)return null;
  v=h.term(rest,C);if(!v)return null;var rows=h.rowsOf(M,v);if(!rows.length)return null;
  var x=sumRows(rows,col.c),name=lab(v),den=tot==="sum"?sumRows(M.rows,col.c):tot;
  if(tot===null){var mx=0;M.rows.forEach(function(r){var y=r.v[col.c];if(y&&y.n!==null)mx=Math.max(mx,Math.abs(y.n))});if(mx>100)return null;den=100}
  if(!den)return null;
  return name+"'s "+col.c.name+": "+r2(x)+" "+(tot==="sum"?"of total "+r2(den):"out of "+r2(den))+" = "+r2(x/den*100)+"%"+(rows.length>1?" ("+rows.length+" rows added)":"")}
function me(q){
  var s=clean(q);if(!s||s[0]==="/"||s[0]==="="||s.length>200)return null;
  if(!/\b(?:total|sum|average|avg|mean|min|max|minimum|maximum|median|percent|percentage|%|gst|tax|vat|discount|plus|minus|with|after|including|in percent)\b|%/.test(s))return null;
  var M,C,NC;try{M=h.model();if(!M||!M.rows.length)return null;C=h.cols(M);NC=numCols(M);if(!NC.length)return null}catch(e){return null}
  var r=null;try{r=groups(s,M,C,NC)||taxQ(s,M,C,NC)||pctQ(s,M,C,NC)}catch(e){console.warn("COSMOS 4d",e)}
  return r||null}
window.__cxFirst.unshift(me);CX.answers.unshift(me);
window.CosmosMaths5={answer:me,version:"4d"};
})();

/* script[234] #cosmos-lists-step05d (orig L8347) */
(function(){
"use strict";
/* COSMOS chat step 5 (final pass): lists and summaries
   boys/girls lists merge M + Male + boy and F + Female + girl: "list all boys", "who are the girls", "names of boys from Delhi", "list girls from Pune"
   blank cells:      "which rows are blank", "which students have missing values", "how many blanks in fees"
   duplicates:       "how many duplicate rows", "count duplicates", "number of duplicates in Name"
   rows by number:   "show rows 3 to 5", "rows 4-8"
   headers:          "what are the headers", "list the column titles"
   ordered list:     "list all sorted by marks", "show students in order of fees low to high" (a list in the chat; the sheet is not changed) */
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!C2||!C2.h||!window.__cxFirst||window.CosmosLists5)return;window.CosmosLists5=1;
var h=C2.h,depth=0;
function others(q){if(depth>2)return null;depth++;
  try{var L=(window.__cxFirst||[]).concat(CX.answers||[]);
    for(var i=0;i<L.length;i++){var f=L[i];if(f===me)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
  finally{depth--}return null}
function clean(q){return String(q||"").toLowerCase().replace(/[‘’]/g,"'").trim().replace(/^(?:(?:hey|hi|ok|okay|so|cosmos|please|pls|plz|can you|could you|tell me|and)[, ]+)+/,"").replace(/[?!.]+$/,"").replace(/\s+/g," ")}
function lab(v){return v.keys.length>1?v.label+" ("+v.keys.map(function(k){return v.col.map[k].label}).join(" + ")+")":v.label}
function txt(r,c){var x=r.v[c];return x&&x.t!==""&&x.t!=null?String(x.t):""}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function colIn(s,M){var best=null;M.H.forEach(function(c){var nm=String(c.name).toLowerCase().trim(),b=nm.replace(/s$/,"");[nm,b].forEach(function(k){if(k.length<2)return;
  if(new RegExp("(^|[^a-z0-9])"+esc(k)+"s?(?![a-z0-9])").test(s)&&(!best||k.length>best.k.length))best={c:c,k:k}})});return best}
function nameCol(M,C,avoid){var nc=C.filter(function(c){return !c.num&&c!==avoid});var f=nc[0];return f?M.H.filter(function(x){return x.c===f.c})[0]:M.H[0]}
var PEOPLE="boys?|girls?|males?|females?|men|women";
function people(s,M,C){
  var m=new RegExp("^(?:list|show|display|give me|get|find|who (?:are|is)|name|names of|tell me|what are)(?: me)?(?: out)?(?: all)?(?: the)?(?: names? of)?(?: all)?(?: the)?\\s*("+PEOPLE+")(?:\\s+names?)?(?:\\s+(?:from|in|at|of|who bought|who took|who have|who has|with|bought|having)\\s+(.+))?$").exec(s);
  if(!m)return null;
  var v=h.term(m[1],C);if(!v)return null;
  var rows=h.rowsOf(M,v),head=lab(v),w=null;
  if(m[2]){w=h.term(m[2].replace(/^(?:the|a|an)\s+/,""),C);if(!w||w.col===v.col)return null;var ids={};h.rowsOf(M,w).forEach(function(r){ids[r.r]=1});rows=rows.filter(function(r){return ids[r.r]});head+=" with "+w.col.name+" "+lab(w)}
  var nc=nameCol(M,C,v.col);
  if(!rows.length)return "No rows match "+head+".";
  var shown=rows.slice(0,40).map(function(r){return"• "+(txt(r,nc.c)||"(no "+nc.name+")")});
  return nc.name+" — "+head+" — "+rows.length+":\n"+shown.join("\n")+(rows.length>40?"\n… and "+(rows.length-40)+" more":"")}
function blanks(s,M,C){
  var cnt=/^(?:how many|count|number of|no of)\b/.test(s),m;
  if(!(m=/\b(?:blanks?|empty|empties|missing|incomplete|nulls?|unfilled|not filled|without data|no data|gaps?)\b/.exec(s)))return null;
  if(!/\b(?:rows?|students?|records?|entries|people|persons?|cells?|values?|data|fields?|blanks?|gaps?)\b|^(?:which|what|show|list|find)\b/.test(s)&&!cnt)return null;
  var col=colIn(s.replace(/\b(?:blanks?|empty|empties|missing)\b/g," "),M),cols=col?[col.c]:M.H,out=[],per={},tot=0;
  var used=M.rows.filter(function(r){return M.H.some(function(c){return txt(r,c.c)!==""})});
  used.forEach(function(r){var b=[];cols.forEach(function(c){if(txt(r,c.c)===""){b.push(c.name);per[c.name]=(per[c.name]||0)+1;tot++}});if(b.length)out.push({r:r,b:b})});
  if(!tot)return col?"No blank cells in "+col.c.name+" — all "+used.length+" rows are filled.":"No blank cells — every row is fully filled ("+used.length+" rows).";
  if(cnt)return tot+" blank cell"+(tot>1?"s":"")+(col?" in "+col.c.name:" in "+Object.keys(per).length+" column"+(Object.keys(per).length>1?"s":""))+" ("+(used.length-out.length)+" of "+used.length+" rows fully filled):\n"+(col?"":Object.keys(per).map(function(k){return"• "+k+": "+per[k]}).join("\n")+"\n")+"Rows: "+out.slice(0,15).map(function(o){return o.r.r+1}).join(", ")+(out.length>15?" …":"");
  var nc=nameCol(M,C,null);
  return out.length+" row"+(out.length>1?"s":"")+" with blank cells:\n"+out.slice(0,25).map(function(o){var nm=txt(o.r,nc.c);return"• Row "+(o.r.r+1)+(nm&&o.b.indexOf(nc.name)<0?" ("+nm+")":"")+": "+o.b.join(", ")+" blank"}).join("\n")+(out.length>25?"\n… and "+(out.length-25)+" more":"")+"\nNothing was changed."}
function dups(s){
  var m=/^(?:how many|count|number of|no of|total)\s+(?:of\s+)?(?:the\s+)?(?:duplicates?|duplicated|repeated|repeats?|double|doubles)(?:\s+rows?|\s+entries|\s+records)?(?:\s+(?:are\s+)?(?:there|present|exist|found))?(?:\s+(?:in|for|by)\s+(?:the\s+)?(.+))?$/.exec(s)||
    /^(?:how many|count)\s+(?:rows?|entries|records)\s+(?:are\s+)?(?:duplicated?|repeated)$/.exec(s)||/^count\s+(?:the\s+)?duplicates?(?:\s+in\s+(.+))?$/.exec(s);
  if(!m)return null;
  return others(m[1]?"duplicates in "+m[1]:"are there any duplicates")}
function rowsRange(s,M,C){
  var m=/^(?:show|list|display|give me|see|get|print)?\s*(?:me\s+)?(?:only\s+)?rows?\s+(?:no\.?\s*|number\s+)?(\d+)\s*(?:to|-|–|till|until|through|and)\s*(\d+)$/.exec(s);if(!m)return null;
  var a=+m[1],b=+m[2];if(a>b){var t=a;a=b;b=t}
  var rows=M.rows.filter(function(r){return r.r+1>=a&&r.r+1<=b});
  if(!rows.length)return"No data in rows "+a+" to "+b+" (data is in rows 2 to "+(M.rows.length?M.rows[M.rows.length-1].r+1:1)+").";
  return"Rows "+a+" to "+b+":\nColumns: "+M.H.map(function(c){return c.name}).join(" | ")+"\n"+rows.slice(0,30).map(function(r){return"• "+M.H.map(function(c){return txt(r,c.c)||"–"}).join(" | ")+" (row "+(r.r+1)+")"}).join("\n")}
function headers(s){
  if(/^(?:what are|show|list|give me|tell me|display|get)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:headers?|headings?|column (?:heads|titles|headings|headers)|fields|titles|heads)$/.test(s)||/^(?:what|which)\s+(?:headers?|headings?|fields)\s+(?:are there|do i have|do we have|are in (?:this|the) sheet)$/.test(s))return others("column names");
  return null}
function ordered(s,M,C){
  var m=/^(?:list|show|display|give me|print|arrange)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:names?\s+|students?\s+|rows?\s+|everyone\s+|everything\s+|people\s+|records?\s+)?(?:of\s+all\s+)?(?:in\s+)?(?:sorted|ordered|arranged|ranked|order)\s*(?:by|of|according to|based on)\s+(.+)$/.exec(s)||
    /^(?:list|show|display|give me|print)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:names?|students?|rows?|everyone|everything|people|records?|items?)?\s*(?:sorted|ordered|arranged|ranked)\s+(?:by\s+)?(.+)$/.exec(s)||
    /^(?:list|show|display|give me|print)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:names?|students?|rows?|everyone|everything|people|records?|items?)?\s*(?:in\s+(?:the\s+)?order\s+of|by)\s+(.+?)\s+(?:high to low|low to high|ascending|descending|asc|desc)$/.exec(s);
  if(!m)return null;
  var tail=m[1],col=colIn(tail,M);if(!col)return null;
  var asc=/\b(?:low to high|ascending|asc|a to z|smallest first|lowest first|least first|increasing)\b/.test(tail),desc=/\b(?:high to low|descending|desc|z to a|biggest first|highest first|largest first|decreasing)\b/.test(tail);
  var isNum=C.filter(function(c){return c.c===col.c.c})[0];isNum=isNum&&isNum.num;
  if(!asc&&!desc)asc=!isNum;
  var nc=nameCol(M,C,C.filter(function(c){return c.c===col.c.c})[0]),rows=M.rows.filter(function(r){return txt(r,col.c.c)!==""});
  rows.sort(function(a,b){var x=a.v[col.c.c],y=b.v[col.c.c],d=isNum?(x.n-y.n):String(x.t).localeCompare(String(y.t));return asc?d:-d});
  return nc.name+" ordered by "+col.c.name+" ("+(asc?"low → high":"high → low")+", "+rows.length+" rows):\n"+rows.slice(0,40).map(function(r,i){return(i+1)+". "+(txt(r,nc.c)||"row "+(r.r+1))+" — "+txt(r,col.c.c)}).join("\n")+(rows.length>40?"\n… and "+(rows.length-40)+" more":"")+"\nThe sheet itself was not re-sorted."}
function me(q){
  if(depth>0)return null;
  var s=clean(q);if(!s||s[0]==="/"||s[0]==="="||s.length>160)return null;
  var M,C;try{M=h.model();if(!M||!M.rows.length)return null;C=h.cols(M)}catch(e){return null}
  var r=null;try{r=headers(s)||dups(s)||rowsRange(s,M,C)||blanks(s,M,C)||ordered(s,M,C)||people(s,M,C)}catch(e){console.warn("COSMOS 5d",e)}
  return r||null}
window.__cxFirst.unshift(me);CX.answers.unshift(me);
window.CosmosLists6={answer:me,version:"5d"};
})();

/* script[235] #cosmos-bulk-step06d (orig L8428) */
(function(){
"use strict";
/* COSMOS chat step 6 (final pass): bulk edits. The heading row is never overwritten; every change can be undone with Ctrl+Z.
   rename heading:   "change Marks to Score" · "rename Gender to Sex"         (used to fill the whole column with the new word)
   edit a group:     "add 5 marks to girls" · "add 5 to marks above 80" · "add 100 to fees of boys" · "increase marks of Sita by 5"
                     "reduce fees of Delhi students by 10%" · "set marks of Pune students to 40"
   all numbers:      "add 5 to all numeric columns"; plain "add 5 to everything" asks which column
   text:             "make all names lowercase" · "capitalize names" · "trim spaces in names"
   rounding:         "round fees to nearest 100" · "round marks to 1 decimal"
   replace:          whole words only ("Pen" no longer changes "Pencil", "F" no longer changes "Female")
   delete by name:   "delete Tom" · "remove all Delhi rows" · "remove girls"
   wording:          "set everyone's marks to 60" · "Sita's city to Mumbai" */
var CX=window.CX,C2=window.CosmosCount2,prev=window.__cxFix;
if(!CX||!CX.lib||!C2||!C2.h||!window.__cxFirst||typeof prev!=="function"||window.CosmosBulk6)return;window.CosmosBulk6=1;
var LB=CX.lib,h=C2.h;
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function nrm(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function sing(w){return w.replace(/ies$/,"y").replace(/([^s])s$/,"$1")}
function colIn(s,M){var best=null,t=" "+nrm(s)+" ";M.H.forEach(function(c){var nm=nrm(c.name);if(nm.length<2)return;[nm,sing(nm)].forEach(function(k){
  if((t.indexOf(" "+k+" ")>=0||t.indexOf(" "+k+"s ")>=0)&&(!best||k.length>best.k.length))best={c:c,k:k}})});return best}
function dropCol(s,col){return(" "+s+" ").replace(new RegExp("(^|[^A-Za-z0-9])"+esc(col.k)+"s?(?![A-Za-z0-9])","ig")," ").replace(/\s+/g," ").trim()}
function hid(c){return DX.ref(c,0)}
function cid(c,r){return DX.ref(c,0).slice(0,-1)+(r+1)}
function lab(v){return v.keys.length>1?v.label+" ("+v.keys.map(function(k){return v.col.map[k].label}).join(" + ")+")":v.label}
function isNum(M,c){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[c.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return n>t}
function locked(id){var A=AmiyoApp;return A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)}
function money(x){return String(+(+x).toFixed(4)*1)}
/* run changes: fn(set) -> set(id,newRaw) ; returns number of cells changed */
function apply(fn){var A=AmiyoApp,before=A.snapshot(),C=DX.sheet().cells,done=0,skip=0;
  fn(function(id,next){var cell=C[id],raw=cell&&cell.raw!=null?String(cell.raw):"";if(locked(id)){skip++;return}if(raw===String(next))return;if(!cell)cell=C[id]={raw:"",fmt:{},numfmt:"general"};cell.raw=String(next);done++});
  if(done)DX.undo(before);return{done:done,skip:skip}}
var FILL=/^(?:the|all|only|those|students?|people|persons?|everyone|everybody|from|in|at|of|for|who are|who is|living in|belonging to|with|whose)\s+/i;
var CMP=/\b(?:above|below|over|under|more than|less than|greater than|lower than|higher than|at least|at most|between|equals?|not equal)\b|[<>=]/i;
/* who is affected: a condition ("marks above 80") or names/values ("girls", "Pune students", "Sita") */
function subset(sub,col,M,C){
  sub=sub.trim();
  if(CMP.test(sub)){var txt=colIn(sub,M)?sub:col.c.name+" "+sub,c=LB.cond(M,txt);if(c.err)return{err:c.err};return{rows:M.rows.filter(c.f),note:" where "+txt}}
  var parts=sub.split(/\s*(?:,|&|\band\b|\bor\b)\s*/).map(function(p){var q=p.trim(),o;do{o=q;q=q.replace(FILL,"")}while(q!==o);return q.replace(/\s+(?:students?|people|persons?|rows?|entries|records|only)$/i,"").trim()}).filter(Boolean);
  if(!parts.length)return null;
  var groups={},order=[],names=[];
  for(var i=0;i<parts.length;i++){var v=h.term(parts[i],C);if(!v)return{err:"I couldn't find “"+parts[i]+"” in your sheet, so I changed nothing."};
    (groups[v.col.c]=groups[v.col.c]||[]).push(v);if(order.indexOf(v.col.c)<0)order.push(v.col.c);names.push(lab(v))}
  var rows=M.rows.filter(function(r){return order.every(function(k){return groups[k].some(function(v){return h.rowsOf(M,v).indexOf(r)>=0})})});
  return{rows:rows,note:" for "+names.join(" + ")}}
var NUM="(-?\\d+(?:\\.\\d+)?)\\s*(%|percent)?";
function parseOp(q){var m;
  if((m=new RegExp("^(?:add|plus|give|put|award)\\s+"+NUM+"\\s*(?:(?:more|extra|bonus|grace)\\s+)?(?:([a-z]+)\\s+)?(?:to|in|into|for|on)\\s+(.+)$","i").exec(q)))return{op:"+",n:+m[1],pc:m[2],hint:m[3],rest:m[4]};
  if((m=new RegExp("^(increase|raise|hike|decrease|reduce|lower|cut|drop)\\s+(.+?)\\s+by\\s+"+NUM+"$","i").exec(q)))return{op:/^(inc|rai|hik)/i.test(m[1])?"+":"-",n:+m[3],pc:m[4],rest:m[2]};
  if((m=new RegExp("^(?:subtract|deduct|minus|take off)\\s+"+NUM+"\\s*(?:marks?|points?)?\\s*from\\s+(.+)$","i").exec(q)))return{op:"-",n:+m[1],pc:m[2],rest:m[3]};
  if((m=new RegExp("^(multiply|divide)\\s+(.+?)\\s+by\\s+"+NUM+"$","i").exec(q)))return{op:/^m/i.test(m[1])?"*":"/",n:+m[3],rest:m[2]};
  if((m=/^(?:set|make|change|update|put)\s+(.+?)\s+(?:to|as|=)\s+(.+)$/i.exec(q))&&/\b(?:of|for|in|where|whose)\b|['’]s\b/i.test(m[1]))return{op:"=",val:m[2].replace(/^["'“](.*)["'”]$/,"$1"),rest:m[1]};
  return null}
function groupEdit(q,M,C){
  var o=parseOp(q);if(!o)return null;
  var rest=o.rest.replace(/['’]s\b/g," "),col=null,sub;
  if(/^(?:everything|all numbers?|every number|all values|all numeric columns?|all number columns?|all the numbers)$/i.test(rest.trim())||/^(?:everything|all numbers?)$/i.test((o.hint||"")+"")){
    return allNum(o,M)}
  var sp=/^(.*?)\s*\b(?:of|for|in|from|with|where|whose|who|having|if|when)\b\s+(.+)$/i.exec(rest);
  if(o.hint&&colIn(o.hint,M)){col=colIn(o.hint,M);sub=rest}
  else if(sp&&colIn(sp[1],M)){col=colIn(sp[1],M);sub=sp[2]}
  else if((col=colIn(rest,M))){sub=dropCol(rest,col);if(CMP.test(rest))sub=rest}
  else return null;
  if(!isNum(M,col.c)&&o.op!=="=")return"“"+col.c.name+"” has text, not numbers, so I changed nothing.";
  if(!sub||!sub.replace(FILL,"").trim()||/^(?:all|every|each|everyone|everybody)(?: of)?(?: the)?(?: students?| people| rows?)?$/i.test(sub.trim()))return null; /* whole column: the existing rule does it */
  var f=subset(sub,col,M,C);if(!f)return null;if(f.err)return f.err;
  if(!f.rows.length)return"No rows match"+(f.note||"")+", so I changed nothing.";
  if(o.op==="/"&&!o.n)return"I cannot divide by zero, so I changed nothing.";
  var skipT=0,r=apply(function(set){f.rows.forEach(function(row){var id=cid(col.c.c,row.r),cell=DX.sheet().cells[id],raw=cell&&cell.raw!=null?String(cell.raw):"";
    if(o.op==="="){set(id,o.val);return}
    var x=row.v[col.c.c].n;if(x===null||raw.charAt(0)==="="){skipT++;return}
    var d=o.pc&&(o.op==="+"||o.op==="-")?x*o.n/100:o.n,nx=o.op==="+"?x+d:o.op==="-"?x-d:o.op==="*"?x*d:x/d;set(id,money(nx))})});
  if(!r.done)return"Nothing to change in "+col.c.name+f.note+(skipT?" ("+skipT+" cell(s) are blank, text or formulas).":".");
  var what=o.op==="="?"Set "+col.c.name+" to "+o.val:o.op==="+"?"Added "+o.n+(o.pc?"%":"")+" to "+col.c.name:o.op==="-"?"Subtracted "+o.n+(o.pc?"%":"")+" from "+col.c.name:(o.op==="*"?"Multiplied ":"Divided ")+col.c.name+" by "+o.n;
  return what+f.note+": "+r.done+" cell(s) changed (of "+f.rows.length+" matching rows). The heading row and other rows are untouched."+(skipT?"\nSkipped "+skipT+" cell(s) that are blank, text or formulas.":"")+"\nPress Ctrl+Z to undo."}
function allNum(o,M){
  var cs=M.H.filter(function(c){return isNum(M,c)});if(!cs.length)return"There are no number columns, so I changed nothing.";
  if(!/\bcolumns?\b/i.test(o.rest)||!/\ball\b|\bevery\b/i.test(o.rest))
    return"“everything” would change every number column ("+cs.map(function(c){return c.name}).join(", ")+"). Tell me which one, e.g. “"+(o.op==="+"?"add "+o.n+" to ":o.op==="*"?"multiply ":"")+cs[0].name+"”, or say “all numeric columns” to change them all.";
  var r=apply(function(set){M.rows.forEach(function(row){cs.forEach(function(c){var x=row.v[c.c].n,cell=DX.sheet().cells[cid(c.c,row.r)];if(x===null||(cell&&String(cell.raw).charAt(0)==="="))return;
    var d=o.pc&&(o.op==="+"||o.op==="-")?x*o.n/100:o.n;set(cid(c.c,row.r),money(o.op==="+"?x+d:o.op==="-"?x-d:o.op==="*"?x*d:x/d))})})});
  return r.done?"Changed "+r.done+" number cell(s) in "+cs.map(function(c){return c.name}).join(", ")+". The heading row is untouched.\nPress Ctrl+Z to undo.":"Nothing to change."}
function renameHead(q,M){
  var m=/^(?:change|rename|retitle|call|name)\s+(?:the\s+)?(?:(header|heading|column|title)\s+)?(?:of\s+)?(.+?)\s+(?:to|as|into)\s+(.+)$/i.exec(q);if(!m)return null;
  if(/^(?:all|every|each)\b/i.test(m[2]))return null;
  var nw=m[3].replace(/^["'“](.*)["'”]$/,"$1").trim(),hit=M.H.filter(function(c){return nrm(c.name)===nrm(m[2])})[0];
  if(!hit||!nw||/^[-+]?\d/.test(nw)||/^=/.test(nw))return null;
  var asHead=!!m[1]||/^rename|^retitle/i.test(q);
  var isVal=M.rows.some(function(r){return nrm(r.v[hit.c].t)===nrm(nw)});
  if(isVal&&!asHead)return null; /* "change Gender to Female" fills the column: existing rule */
  if(M.rows.some(function(r){return nrm(r.v[hit.c].t)===nrm(m[2])})&&!asHead)return null; /* "Name" is also a value in the column */
  var r=apply(function(set){set(hid(hit.c),nw)});
  return r.done?"Done! Renamed the heading “"+hit.name+"” to “"+nw+"” ("+hid(hit.c)+"). The data below it is untouched.\nPress Ctrl+Z to undo."+(!asHead?"\nIf you meant to fill every "+hit.name+" cell with “"+nw+"”, say “set all "+hit.name+" to "+nw+"”.":""):"The heading already says “"+nw+"”."}
function title(s){return s.toLowerCase().replace(/(^|[\s\-\/(])([a-z\u00c0-\u024f])/g,function(a,b,c){return b+c.toUpperCase()})}
function textTf(q,M){
  var m=/^(?:make|convert|change|turn|set|put|write)?\s*(?:all\s+)?(?:the\s+)?(.+?)\s*(?:to|into|in|as)?\s*(upper ?case|lower ?case|capital letters|small letters|capitals|title case|proper case|sentence case|capitali[sz]ed)$/i.exec(q),k;
  if(m)k=m[2];else if((m=/^(capitali[sz]e|upper ?case|lower ?case|title case|proper case)\s+(?:all\s+)?(?:the\s+)?(.+)$/i.exec(q))){k=m[1];m=[0,m[2],m[1]]}
  if(!m)return null;k=k.toLowerCase().replace(/\s+/g,"");
  var col=colIn(m[1],M);if(!col||isNum(M,col.c))return null;
  var fn=/^(uppercase|capitalletters|capitals)$/.test(k)?function(s){return s.toUpperCase()}:/^(lowercase|smallletters)$/.test(k)?function(s){return s.toLowerCase()}:/^sentencecase$/.test(k)?function(s){return s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()}:title;
  var r=apply(function(set){M.rows.forEach(function(row){var x=row.v[col.c.c];if(x&&x.t!==""&&x.n===null)set(cid(col.c.c,row.r),fn(String(x.t)))})});
  return r.done?"Done! Changed the case of "+r.done+" cell(s) in "+col.c.name+". The heading row is untouched.\nPress Ctrl+Z to undo.":col.c.name+" is already in that case, so nothing changed."}
function trimQ(q,M){
  var m=/^(?:trim|clean(?: up)?|remove extra|strip|fix|remove)\s*(?:the\s+)?(?:extra\s+|leading\s+|trailing\s+)?(?:spaces?|whitespace|blanks)(?:\s+(?:in|from|of|on)\s+(?:the\s+)?(.+))?$/i.exec(q);if(!m)return null;
  var cs=M.H;if(m[1]&&!/^(?:all|everything|sheet|the sheet|whole sheet|all cells|my data|data)$/i.test(m[1].trim())){var c=colIn(m[1],M);if(!c)return null;cs=[c.c]}
  var r=apply(function(set){M.rows.forEach(function(row){cs.forEach(function(c){var x=row.v[c.c];if(!x||x.n!==null||x.t==="")return;var raw=String(DX.sheet().cells[cid(c.c,row.r)].raw),t=raw.replace(/\s+/g," ").trim();if(t!==raw&&raw.charAt(0)!=="=")set(cid(c.c,row.r),t)})})});
  return r.done?"Done! Tidied the spaces in "+r.done+" cell(s)"+(cs.length===1?" of "+cs[0].name:"")+". Numbers and formulas are untouched.\nPress Ctrl+Z to undo.":"Found no extra spaces"+(cs.length===1?" in "+cs[0].name:"")+", so nothing changed."}
function roundQ(q,M){
  var m=/^round(?:\s+(up|down|off))?\s+(.+?)(?:\s+to\s+(?:the\s+)?(?:nearest\s+)?(\d+)\s*(decimals?|decimal places?|places?|dp)?)?$/i.exec(q);if(!m)return null;
  var col=colIn(m[2],M);if(!col||!isNum(M,col.c))return null;
  var n=m[3]?+m[3]:1,dec=!!m[4],up=(m[1]||"").toLowerCase();
  var f=function(x){if(dec){var p=Math.pow(10,n);return(up==="up"?Math.ceil(x*p):up==="down"?Math.floor(x*p):Math.round(x*p))/p}
    return(up==="up"?Math.ceil(x/n):up==="down"?Math.floor(x/n):Math.round(x/n))*n};
  var r=apply(function(set){M.rows.forEach(function(row){var x=row.v[col.c.c].n,cell=DX.sheet().cells[cid(col.c.c,row.r)];if(x===null||(cell&&String(cell.raw).charAt(0)==="="))return;set(cid(col.c.c,row.r),money(f(x)))})});
  return r.done?"Done! Rounded "+col.c.name+" "+(dec?"to "+n+" decimal"+(n>1?"s":""):"to the nearest "+n)+(up&&up!=="off"?" ("+up+")":"")+": "+r.done+" cell(s) changed. The heading row is untouched.\nPress Ctrl+Z to undo.":col.c.name+" is already rounded that way, so nothing changed."}
function replaceQ(q,M){
  var m=/^(?:replace|swap|substitute|change)\s+(?:all\s+)?(?:the\s+)?(?:word\s+)?["'“]?(.+?)["'”]?\s+(?:with|by|to|into)\s+["'“]?(.+?)["'”]?(?:\s+(?:in|within|inside|from|under|of)\s+(?:the\s+)?(?:column\s+)?(.+?))?$/i.exec(q);if(!m)return null;
  var oldv=m[1].trim(),nw=m[2].trim(),scope=null;
  if(/^(?:all|every|each|everyone|everybody)\b/i.test(oldv)||/^=/.test(nw))return null;
  if(m[3]){scope=colIn(m[3],M);if(!scope){/* "to Geeta in names" typed without a column match: leave to others */return null}}
  var hit=M.H.filter(function(c){return nrm(c.name)===nrm(oldv)})[0];
  if(hit&&!/^change\b/i.test(q)&&!M.rows.some(function(r){return nrm(r.v[hit.c].t)===nrm(nw)})&&!M.rows.some(function(r){return nrm(r.v[hit.c].t)===nrm(oldv)})){
    if(/^[-+]?\d/.test(nw))return null;var rr=apply(function(set){set(hid(hit.c),nw)});
    return rr.done?"Done! Renamed the heading “"+hit.name+"” to “"+nw+"” ("+hid(hit.c)+"). The data below it is untouched.\nPress Ctrl+Z to undo.":null}
  var re=new RegExp("(^|[^A-Za-z0-9\u00c0-\u024f])"+esc(oldv)+"(?![A-Za-z0-9\u00c0-\u024f])","gi"),cells=[];
  var r=apply(function(set){M.rows.forEach(function(row){M.H.forEach(function(c){if(scope&&c.c!==scope.c.c)return;var x=row.v[c.c];if(!x||x.t==="")return;
    var id=cid(c.c,row.r),cell=DX.sheet().cells[id],raw=cell&&cell.raw!=null?String(cell.raw):"";if(raw.charAt(0)==="=")return;
    var t=raw.replace(re,function(a,b){return b+nw});if(t!==raw){set(id,t);cells.push(id)}})})});
  if(!r.done&&hit)return null;
  if(!r.done)return"I found no cell with the whole word “"+oldv+"”"+(scope?" in "+scope.c.name:"")+", so I changed nothing. (Whole words only: “Pen” will not change “Pencil”.)";
  return"Done! Replaced “"+oldv+"” with “"+nw+"” in "+r.done+" cell"+(r.done>1?"s":"")+" ("+cells.slice(0,8).join(", ")+(cells.length>8?" …":"")+"). Whole words only, heading row untouched.\nPress Ctrl+Z to undo."}
function fillQ(q,M){
  var m=/^(?:fill|replace|put|set|fill up|fill in)\s+(?:all\s+)?(?:the\s+)?(?:empty|blank|missing)\s+(.*?)\s*(?:with|by|to|as|=|using)\s+(.+)$/i.exec(q);if(!m)return null;
  var mid=m[1].replace(/\b(?:cells?|values?|ones|spaces?|gaps?|in|of|for|the|all|column|col)\b/gi," ").replace(/\s+/g," ").trim(),cs=M.H;
  if(mid&&!/^(?:everything|sheet|whole sheet|data|columns)$/i.test(mid)){var c=colIn(mid,M);if(!c)return"I couldn't find a column called “"+mid+"”, so I changed nothing.";cs=[c.c]}
  var val=m[2].replace(/^["'“](.*)["'”]$/,"$1").trim();if(/^=/.test(val))return null;
  var r=apply(function(set){M.rows.forEach(function(row){var any=M.H.some(function(c){return row.v[c.c]&&row.v[c.c].t!==""});if(!any)return;cs.forEach(function(c){var x=row.v[c.c];if(!x||x.t==="")set(cid(c.c,row.r),val)})})});
  return r.done?"Done! Filled "+r.done+" blank cell"+(r.done>1?"s":"")+(cs.length===1?" in "+cs[0].name:"")+" with “"+val+"”. Cells that already had something are untouched.\nPress Ctrl+Z to undo.":"There are no blank cells"+(cs.length===1?" in "+cs[0].name:"")+", so nothing changed."}
function me(q){
  var s=LB.cl(String(q||"")).replace(/\s+/g," ");if(!s||s[0]==="/"||s[0]==="="||s.length>200)return null;
  if(!/^(?:add|plus|give|put|award|increase|raise|hike|decrease|reduce|lower|cut|drop|subtract|deduct|minus|take off|multiply|divide|set|make|change|update|rename|retitle|call|name|replace|swap|substitute|round|trim|clean|strip|fix|remove|capitali[sz]e|upper ?case|lower ?case|title case|proper case|convert|turn|write|fill|put)\b/i.test(s))return null;
  var M;try{M=LB.model();if(!M||!M.rows.length)return null}catch(e){return null}
  var C;try{C=h.cols(M)}catch(e){return null}
  var r=null;try{r=fillQ(s,M)||renameHead(s,M)||groupEdit(s,M,C)||textTf(s,M)||trimQ(s,M)||roundQ(s,M)||replaceQ(s,M)}catch(e){console.warn("COSMOS 6d",e);return null}
  return r||null}
/* wording: "everyone's marks" -> "all marks"; "Sita's city to Mumbai" -> "set Sita's city to Mumbai"; "delete Tom" / "remove all Delhi rows" -> "delete rows where ..." */
function fix6(q){
  var s=String(q||"").trim().replace(/[‘’]/g,"'");if(!s)return q;var M,C,m;
  try{M=LB.model();if(!M||!M.rows.length)return q;C=h.cols(M)}catch(e){return q}
  s=s.replace(/\b(?:everyone|everybody|each student|every student|all students|all the students|each person)'s?\s+/gi,"all ");
  if((m=/^([A-Za-z][A-Za-z0-9 ]*?)'s\s+([A-Za-z][A-Za-z0-9 ]*?)\s+(?:to|as|=)\s+(.+)$/i.exec(s))&&!/^(?:set|change|make|update|put|show|what|who|how|add|give)\b/i.test(m[1])&&colIn(m[2],M)&&h.term(m[1],C))s="set "+m[1]+"'s "+m[2]+" to "+m[3];
  if((m=/^(?:delete|remove|erase|drop)\s+(?:all\s+)?(?:the\s+)?(?:rows?\s+(?:of|for|with|having|containing|from)\s+)?(.+?)(?:\s+(?:rows?|students?|entries|records|people))?$/i.exec(s))&&!/\b(?:where|if|when|column|col|row\s*\d|rows?\s+\d|blank|empty|duplicate|duplicates|above|below|over|under|more than|less than|between|spaces?|extra|filter|formatting|all rows|everything|data|sheet|selection|selected|comments?|notes?|links?|image|chart|sheet)\b/i.test(m[1])&&!colIn(m[1],M)){
    var parts=m[1].split(/\s*(?:,|&|\band\b|\bor\b)\s*/).filter(Boolean),vs=[];
    for(var i=0;i<parts.length;i++){var v=h.term(parts[i].replace(/^(?:the|all)\s+/i,""),C);if(!v)return s===String(q||"").trim()?q:s;vs.push(v)}
    if(vs.length&&vs.every(function(v){return v.col===vs[0].col})){var keys=[];vs.forEach(function(v){v.keys.forEach(function(k){keys.push(v.col.map[k].label)})});
      return"delete rows where "+vs[0].col.name+" is "+keys.join(" or ")}}
  return s}
window.__cxFix=function(q){var r=prev(q);var s=String(r||"").trim();if(!s||s[0]==="/"||s[0]==="="||s.length>300)return r;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return r;
  var f;try{f=fix6(s)}catch(e){return r}return f||r};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
window.CosmosBulk6={answer:me,fix:fix6,version:"6d"};
})();

/* script[236] #cosmos-cols-step07e (orig L8590) */
(function(){
"use strict";
/* COSMOS chat step 7 (final pass): column tasks
   serial / roll numbers, grade, pass-fail result, total / average / percentage / rank columns,
   swap, move left / right / next to, duplicate a column, auto fit. Every change can be undone with Ctrl+Z. */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosCols2)return;window.CosmosCols2=1;var LB=CX.lib;
var SKIP=/^(s ?no|sl ?no|sr ?no|serial.*|id|.* id|roll.*|age|class|grade|result|rank|total.*|average|avg|percent.*|year|phone.*|mobile.*|pin.*|qty|quantity|price|fees?|salary|amount)$/;
function n(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function L(c){return DX.ref(c,0).slice(0,-1)}
function cells(){return DX.sheet().cells}
function filled(x){return!!x&&x.raw!==""&&x.raw!=null}
function info(){var C=cells(),top=1e9,bot=-1,max=-1,f=false;Object.keys(C).forEach(function(id){if(!filled(C[id]))return;var p=DX.parse(id);if(!p)return;top=Math.min(top,p.r);bot=Math.max(bot,p.r);max=Math.max(max,p.c);if(String(C[id].raw).charAt(0)==="=")f=true});return{top:top,bot:bot,max:max,formula:f}}
function put(c,r,v){var C=cells(),id=L(c)+(r+1);if(!C[id])C[id]={raw:"",fmt:{},numfmt:"general"};C[id].raw=String(v)}
function change(fn){var A=AmiyoApp,k=A.stacks(),before=A.snapshot();fn();A.setStacks(k);DX.undo(before)}
function col(M,w){w=n(w).replace(/^(?:the )?(?:column )?/,"").replace(/ (?:column|col|values?)$/,"");
  var hit=M.H.filter(function(h){return n(h.name)===w})[0];if(hit)return hit;
  var s=w.replace(/s$/,"");return M.H.filter(function(h){return n(h.name).replace(/s$/,"")===s})[0]||null}
function list(M,t){var a=t.split(/\s*(?:,|&|\+|\band\b|\bplus\b)\s*/i).filter(Boolean).map(function(x){return col(M,x)});return a.length&&a.every(Boolean)?a:null}
function nums(M,h){return M.rows.map(function(r){return r.v[h.c].n}).filter(function(v){return v!==null})}
function subjects(M){return M.H.filter(function(h){var v=nums(M,h);return!SKIP.test(n(h.name))&&v.length&&v.every(function(x){return x>=0&&x<=100})})}
function names(a){return a.map(function(h){return h.name}).join(" + ")}
function r2(x){return Math.round(x*100)/100}
/* writes one value per data row into the column called `title` (reused if it exists, else added at the end) */
function write(M,title,fn){var g=info(),old=col(M,title),at=old&&n(old.name)===n(title)?old.c:g.max+1,done=0;
  change(function(){AmiyoApp.grow(g.bot+1,at+1);put(at,g.top,old&&old.c===at?old.name:title);M.rows.forEach(function(r){var v=fn(r);put(at,r.r,v===null?"":v);if(v!==null)done++})});
  return{at:L(at),done:done,reused:!!(old&&old.c===at)}}
function said(w,title,how){return(w.reused?"Updated ":"Added ")+title+" (column "+w.at+") "+how+" for "+w.done+" rows. These are fixed values, so ask again after you edit the data. Ctrl+Z undoes it."}
function need(M,what){var a=M.H.filter(function(h){return nums(M,h).length}).map(function(h){return h.name});return"Which column should I use for "+what+"? "+(a.length?"Number columns here: "+a.join(", ")+".":"I don’t see a number column.")}
function source(M,text,what){
  if(text){var a=list(M,text);if(!a)return{err:"I couldn’t find “"+text+"”. Columns here: "+M.H.map(function(h){return h.name}).join(", ")+"."};
    var bad=a.filter(function(h){return!nums(M,h).length})[0];return bad?{err:bad.name+" has no numbers, so I changed nothing."}:{cols:a}}
  var s=subjects(M);return s.length?{cols:s}:{err:need(M,what)}}
/* sum of the chosen cells in a row; null when any of them is blank, so a missing mark is never treated as 0 */
function sum(r,a){var t=0;for(var i=0;i<a.length;i++){var v=r.v[a[i].c].n;if(v===null)return null;t+=v}return t}
var BASE="(?:\\s+(?:of|from|for|using|based on|by|on|according to|in)\\s+(.+?))?";
var VERB="^(?:add|create|make|insert|generate|calculate|fill|give|put|assign)\\s+(?:me\\s+)?(?:an?\\s+|the\\s+)?(?:new\\s+)?";
function m_(q,s){return q.match(new RegExp(s,"i"))}
function swapCells(a,b){var g=info(),C=cells();for(var r=0;r<=g.bot;r++){var x=L(a)+(r+1),y=L(b)+(r+1),t=C[x],u=C[y];if(u)C[x]=u;else delete C[x];if(t)C[y]=t;else delete C[y]}}
var FORM="This sheet has formulas, and moving columns could break them, so I changed nothing.";

function answer(q){
  q=LB.cl(q).replace(/\s+/g," ");var m,M=LB.model();if(!M||!M.rows.length)return;
  /* serial / roll numbers */
  if(m=m_(q,"^(?:number (?:the |all |every |each )?(?:rows?|students?|names?|entries|list|them)|(?:add|fill|put|give|insert|generate|create|make)\\b.*?\\b(roll|serial|s\\.? ?no|sl\\.? ?no|sr\\.? ?no|id)\\.?(?: ?(?:numbers?|nos?\\.?))?(?: column)?(?: to (?:all |the )?\\w+)?)(?: (?:starting |start )?(?:from|at|with) (\\d+))?$")){
    var kind=(m[1]||"serial").toLowerCase(),title=kind==="roll"?"Roll No":kind==="id"?"ID":"S.No",start=m[2]?+m[2]:1;
    var has=M.H.filter(function(h){var k=n(h.name);return kind==="roll"?/^roll( (no|number))?$/.test(k):kind==="id"?k==="id":/^(s ?no|sl ?no|sr ?no|serial( (no|number))?)$/.test(k)})[0];
    if(has&&nums(M,has).length&&!m[2])return has.name+" already has values, so I left it alone. Say “add serial numbers from 1” to renumber it.";
    var g=info(),c=has?has.c:0;
    change(function(){if(!has){AmiyoApp.structure.insertCol(0);put(0,g.top,title)}M.rows.forEach(function(r,i){put(c,r.r,start+i)})});
    return(has?"Filled "+has.name:"Added "+(title==="Roll No"?"a ":"an ")+title+" column at the start")+" with "+start+" to "+(start+M.rows.length-1)+". Ctrl+Z undoes it."}
  /* pass / fail */
  if(/\b(?:pass(?:ed)?\b.*\bfail|result column)/i.test(q)&&m_(q,"^(?:add|create|make|insert|generate|fill|give|put|mark|assign)\\b")){
    var pm=q.match(/(?:pass(?:ing)? ?marks?(?: is| of|:)?|cut ?off(?: of)?|below|under)\s*(\d+)/i),pass=pm?+pm[1]:40;
    var fm=q.match(/\b(?:from|based on|using|according to|by|of|in)\s+(.+?)(?:\s+(?:with )?(?:pass(?:ing)?|cut ?off|below|under)\b.*)?$/i);
    var s=source(M,fm&&!/^(?:pass|fail)/i.test(fm[1])?fm[1]:"","the result");if(s.err)return s.err;
    if(s.cols.some(function(h){return nums(M,h).some(function(v){return v<0||v>100})}))return"Pass / fail needs marks out of 100, and "+names(s.cols)+" goes outside that. I changed nothing.";
    var w=write(M,"Result",function(r){var v=s.cols.map(function(h){return r.v[h.c].n});return v.some(function(x){return x===null})?null:v.every(function(x){return x>=pass})?"Pass":"Fail"});
    return said(w,"Result","from "+names(s.cols)+" (pass mark "+pass+" in each)")}
  /* grade: wider wording, several subjects are averaged */
  if(m=m_(q,"^(?:(?:"+VERB.slice(1)+")?grades?(?: column)?(?: (?:for|to) (?:the |all |each |every )?students?)?|grade (?:the |all |each |every )?(?:students?|everyone|them|rows))"+BASE+"$")){
    var s2=source(M,m[1],"grades");if(s2.err)return s2.err;
    if(s2.cols.some(function(h){return nums(M,h).some(function(v){return v<0||v>100})}))return names(s2.cols)+" goes outside 0–100, so I can’t grade it safely.";
    var w2=write(M,"Grade",function(r){var t=sum(r,s2.cols);if(t===null)return null;var v=t/s2.cols.length;return v>=90?"A+":v>=80?"A":v>=70?"B":v>=60?"C":v>=40?"D":"F"});
    return said(w2,"Grade","from "+(s2.cols.length>1?"the average of ":"")+names(s2.cols))+"\nScale: A+ 90+, A 80+, B 70+, C 60+, D 40+, F below 40."}
  /* total / average / percentage / rank columns (only when a column is asked for) */
  m=m_(q,VERB+"(total|sum|average|avg|mean|percentage|percent|rank)s? column"+BASE+"$")
    ||m_(q,VERB+"column (?:for |of |with )?(?:the )?(total|sum|average|avg|mean|percentage|percent|rank)s?"+BASE+"$")
    ||m_(q,"^(?:add|create|make|insert) (?:a |the )?(total|average|percentage|rank) (?:of|from|for|based on) (.+?) (?:as (?:a )?|in (?:a )?(?:new )?)column$")
    ||m_(q,"^(rank) (?:the )?(?:students?|rows|everyone|them)"+BASE+"$");
  if(m){var k=m[1].toLowerCase(),K=/total|sum/.test(k)?"Total":/aver|avg|mean/.test(k)?"Average":/perc/.test(k)?"Percentage":"Rank";
    var s3=source(M,m[2],"the "+K.toLowerCase());if(s3.err)return s3.err;var a=s3.cols;
    if(K==="Percentage"&&a.some(function(h){return nums(M,h).some(function(v){return v<0||v>100})}))return"Percentage assumes marks out of 100, and "+names(a)+" goes outside that. I changed nothing.";
    var fn;if(K==="Rank"){var all=M.rows.map(function(r){return sum(r,a)});fn=function(r){var t=sum(r,a);return t===null?null:1+all.filter(function(x){return x!==null&&x>t}).length}}
    else fn=function(r){var t=sum(r,a);return t===null?null:r2(K==="Total"?t:t/a.length)};
    var w3=write(M,K,fn);return said(w3,K,(K==="Rank"?"by ":"from ")+names(a)+(K==="Percentage"?" (each out of 100)":""))}
  /* swap */
  if(m=m_(q,"^(?:swap|switch|exchange|interchange) (?:the )?(?:columns? )?(.+?) (?:and|with|&) (.+?)(?: columns?)?$")){
    var x=col(M,m[1]),y=col(M,m[2]);if(!x||!y)return;if(x.c===y.c)return"That is the same column twice.";if(info().formula)return FORM;
    change(function(){swapCells(x.c,y.c)});return"Swapped "+x.name+" and "+y.name+". Ctrl+Z undoes it."}
  /* move left / right / next to */
  if(m=m_(q,"^(?:move|shift) (?:the )?(?:column )?(.+?)(?: column)?(?: one (?:step|column|place))?(?: to)?(?: the)? (left|right)$")){
    var h=col(M,m[1]);if(!h)return;var i=M.H.map(function(z){return z.c}).indexOf(h.c),o=M.H[i+(/left/i.test(m[2])?-1:1)];
    if(!o)return h.name+" is already at the "+m[2].toLowerCase()+" edge.";if(info().formula)return FORM;
    change(function(){swapCells(h.c,o.c)});return"Moved "+h.name+" one column "+m[2].toLowerCase()+". Ctrl+Z undoes it."}
  if(m=m_(q,"^(?:move|shift|put) (?:the )?(?:column )?(.+?)(?: column)? (?:next to|beside) (.+)$")){
    if(!col(M,m[1])||!col(M,m[2]))return;return answer2("move "+col(M,m[1]).name+" after "+col(M,m[2]).name)}
  /* duplicate a column */
  if(m=m_(q,"^(?:duplicate|copy|clone) (?:the )?(?:column )?(.+?)(?: column)?$")){
    var d=col(M,m[1]);if(!d)return;var g2=info(),at=g2.max+1;
    change(function(){AmiyoApp.grow(g2.bot+1,at+1);var C=cells();for(var r=g2.top;r<=g2.bot;r++){var v=C[L(d.c)+(r+1)];if(!filled(v))continue;put(at,r,r===g2.top?d.name+" copy":AmiyoApp.text(L(d.c)+(r+1)))}});
    return"Copied "+d.name+" into column "+L(at)+" as “"+d.name+" copy”. Ctrl+Z undoes it."}
  /* auto fit */
  if(/^(?:auto ?fit|autofit|auto ?size|fit)(?: (?:all|the))*(?: columns?(?: width)?| widths?)?$|^(?:make|adjust|resize) (?:all )?(?:the )?columns?(?: widths?)?(?: to)?(?: fit)(?: .*)?$/i.test(q)){
    var g3=info();for(var c2=0;c2<=g3.max;c2++)AmiyoApp.autofit(c2);return"Fitted the width of "+(g3.max+1)+" columns to their contents."}
}
function answer2(q){for(var i=0;i<window.__cxFirst.length;i++){var f=window.__cxFirst[i];if(f===answer)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}}
window.__cxFirst.unshift(answer);
})();

/* script[237] #cosmos-sheet-step08e (orig L8690) */
(function(){
"use strict";
/* COSMOS chat step 8 (final pass): sheet tasks, plus two fixes (part names in rank questions, "add 5 to every mark") */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosSheet8e)return;window.CosmosSheet8e=1;var LB=CX.lib;
var A;
function k(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,"")}
function names(){return A.workbook.order.slice()}
function find(w){w=String(w).replace(/^["'“]|["'”]$/g,"").trim();var c=k(w);return names().filter(function(n){return k(n)===c})[0]||names().filter(function(n){return k(n)==="sheet"+c})[0]}
function missing(w){return"There is no sheet called “"+w+"”. Sheets here: "+names().join(", ")+"."}
function tidy(n){return String(n).replace(/^["'“]|["'”]$/g,"").replace(/[\[\]:*?\/\\]/g,"-").trim().slice(0,31)}
/* change the workbook as one undo step */
function edit(fn,noUndo){var st=A.stacks(),before=A.snapshot(),s=JSON.parse(before);fn(s);A.restore(JSON.stringify(s));A.setStacks(st);if(noUndo)A.scheduleSave();else{DX.undo(before);A.scheduleSave()}}
function go(n){edit(function(s){s.active=n},true)}
function subjects(M){return M.H.filter(function(h){var v=M.rows.map(function(r){return r.v[h.c].n}).filter(function(x){return x!==null});
  return v.length&&!/\b(s ?no|serial|roll|id|phone|age|class|year|qty|quantity|price|fees?|salary|amount|total|average|percentage|rank)\b/i.test(h.name)&&v.every(function(x){return x>=0&&x<=100})})}
function col(M,w){var c=k(w);return M.H.filter(function(h){return k(h.name)===c})[0]||M.H.filter(function(h){return k(h.name).replace(/s$/,"")===c.replace(/s$/,"")})[0]}
function L(c){return DX.ref(c,0).slice(0,-1)}
function multiChart(M,type,cols){
  var lab=M.H.filter(function(h){return/name|item|student|product/i.test(h.name)})[0]||M.H[0];
  var base="Chart data",n=base,i=1;while(A.workbook.sheets[n])n=base+" "+(++i);
  edit(function(s){var cells={},put=function(c,r,v){cells[L(c)+(r+1)]={raw:String(v),fmt:{},numfmt:"general"}};
    [lab].concat(cols).forEach(function(h,c){put(c,0,h.name);M.rows.forEach(function(r,j){put(c,j+1,r.v[h.c].t)})});
    var sh=JSON.parse(JSON.stringify(s.sheets[s.active]));sh.cells=cells;sh.colWidths={};sh.rowHeights={};s.sheets[n]=sh;s.order.push(n);s.active=n});
  var title=cols.map(function(h){return h.name}).join(" and ")+" by "+lab.name,res=A.chart.create({type:type,range:"A1:"+L(cols.length)+(M.rows.length+1),title:title});
  return res&&res.error?"I could not make the chart: "+res.error:"Made a "+type+" chart of "+title+" on a new “"+n+"” sheet."}
function delegate(q){for(var i=0;i<window.__cxFirst.length;i++){var f=window.__cxFirst[i];if(f===answer)continue;var r;try{r=f(q)}catch(e){r=null}if(r)return r}
  for(var j=0;j<CX.answers.length;j++){try{r=CX.answers[j](q)}catch(e){r=null}if(r)return r}}

function answer(q){
  A=AmiyoApp;q=LB.cl(q).replace(/\s+/g," ");var m,M,s=q.toLowerCase();
  /* undo / redo */
  if(m=s.match(/^(undo|redo)(?: (?:that|this|it|the last (?:change|step|action|edit)|last (?:change|step|action|edit)))+$/)){
    var d=m[1]==="undo"?A.stacks():null;var b=A.snapshot();A[m[1]]();return A.snapshot()===b?"There is nothing to "+m[1]+".":(m[1]==="undo"?"Undid the last change.":"Redid it.")}
  /* freeze both */
  if(/^freeze (?:the )?(?:(?:top|first|header|heading) row|headers?) (?:and|&) (?:the )?(?:first|left) column$|^freeze (?:the )?(?:first|left) column (?:and|&) (?:the )?(?:top |first |header )?(?:row|headers?)$/.test(s)){
    ["btnFreezeTopRow","btnFreezeFirstCol"].forEach(function(id){var b=document.getElementById(id),t=document.querySelector("th.colhead").closest("table");if(b&&!t.classList.contains(id==="btnFreezeTopRow"?"freeze-top-row":"freeze-first-col"))b.click()});
    return"Froze the top row and the first column. Say “unfreeze” to release them."}
  /* list */
  if(/^(?:list|show|what are)(?: me)?(?: all)?(?: the| my)? (?:sheets|tabs)(?: names?)?$|^how many (?:sheets|tabs)(?: are there| do i have)?$|^sheet names$/.test(s))
    return names().length+" sheet"+(names().length>1?"s":"")+": "+names().join(", ")+". You are on “"+A.workbook.active+"”.";
  /* rename */
  if(m=q.match(/^rename (?:(?:this|the current|current|the) (?:sheet|tab)|(?:sheet|tab) (.+?)|(?:sheet|tab)) (?:to|as) (.+)$/i)){
    var from=m[1]?find(m[1]):A.workbook.active,to=tidy(m[2]);if(!from)return missing(m[1]);if(!to)return;
    var clash=find(to);if(clash&&clash!==from&&k(clash)===k(to))return"A sheet called “"+clash+"” already exists, so I changed nothing.";
    edit(function(w){var sh={};w.order=w.order.map(function(n){var x=n===from?to:n;sh[x]=w.sheets[n];return x});w.sheets=sh;if(w.active===from)w.active=to});
    return"Renamed “"+from+"” to “"+to+"”. Formulas on other sheets that use the old name need updating. Ctrl+Z undoes it."}
  /* duplicate */
  if(m=q.match(/^(?:duplicate|copy|clone) (?:(?:this|the current|current|the) (?:sheet|tab)|(?:sheet|tab) (.+)|(?:sheet|tab))$/i)){
    var src=m[1]?find(m[1]):A.workbook.active;if(!src)return missing(m[1]);var nm=src+" copy",i=1;while(A.workbook.sheets[nm])nm=src+" copy "+(++i);
    edit(function(w){w.sheets[nm]=JSON.parse(JSON.stringify(w.sheets[src]));w.order.splice(w.order.indexOf(src)+1,0,nm);w.active=nm});
    return"Copied “"+src+"” to “"+nm+"”. You are on the copy. Ctrl+Z undoes it."}
  /* delete */
  if(m=q.match(/^(?:delete|remove) (?:(?:this|the current|current|the) (?:sheet|tab)|(?:sheet|tab) (.+)|(?:sheet|tab))$/i)){
    var t=m[1]?find(m[1]):A.workbook.active;if(!t)return missing(m[1]);if(names().length<2)return"This is the only sheet, so it can’t be deleted. Say “clear the sheet” to empty it.";
    edit(function(w){var at=w.order.indexOf(t);w.order.splice(at,1);delete w.sheets[t];if(w.active===t)w.active=w.order[Math.max(0,at-1)]});
    return"Deleted “"+t+"”. Ctrl+Z brings it back."}
  /* clear */
  if(/^(?:clear|empty|wipe) (?:the |this )?(?:whole |entire |current )?(?:sheet|tab)$|^(?:clear|delete|remove) (?:all (?:the )?(?:data|cells|contents?)|everything)$/.test(s)){
    edit(function(w){w.sheets[w.active].cells={}});return"Cleared all cells on “"+A.workbook.active+"”. Ctrl+Z brings them back."}
  /* switch */
  if(/^(?:go to |switch to |open |show )?(?:the )?(next|previous|prev|last|first) (?:sheet|tab)$/.test(s)){
    var w0=s.match(/(next|previous|prev|last|first) (?:sheet|tab)$/)[1],o=names(),x=o.indexOf(A.workbook.active),y=w0==="next"?x+1:/^prev/.test(w0)?x-1:w0==="first"?0:o.length-1;
    if(y<0||y>=o.length)return"There is no "+w0+" sheet.";go(o[y]);return"You are on “"+o[y]+"” now."}
  if(m=q.match(/^(?:(?:go|switch|move|jump|back)(?: back)? to|open) (?:the )?(?:(?:sheet|tab) (.+)|(.+?) (?:sheet|tab)|(sheet ?\d+))$/i)){
    var want=m[1]||m[2]||m[3],hit=find(want);if(!hit)return missing(want);go(hit);return"You are on “"+hit+"” now."}
  if(m=q.match(/^(?:go|switch|jump) to (.+)$/i)){var h2=find(m[1]);if(h2){go(h2);return"You are on “"+h2+"” now."}}
  /* new sheet with a plain name */
  if(m=q.match(/^(?:add|create|make|insert) (?:a )?(?:new )?(?:sheet|tab) (?!called |named )(.+)$/i)){
    var want2=tidy(m[1]),n2=want2,j=1;if(!n2)return;while(find(n2)&&k(find(n2))===k(n2))n2=want2+" ("+(++j)+")";
    edit(function(w){var sh=JSON.parse(JSON.stringify(w.sheets[w.active]));sh.cells={};sh.colWidths={};sh.rowHeights={};w.sheets[n2]=sh;w.order.push(n2);w.active=n2});
    return"Added the sheet “"+n2+"”. You are on it now."}
  /* print */
  if(/^print(?: (?:the |this )?(?:sheet|file|data|page|it))?$/.test(s)){var p=document.getElementById("optExportPrint");if(!p)return;p.click();return"Opening the print dialog."}
  M=LB.model();if(!M||!M.rows.length)return;
  /* chart of several columns, or of "marks" */
  if(m=q.match(/^(?:(?:make|create|draw|add|insert|show|plot|build|give)\s+(?:me\s+)?(?:an?\s+)?)?(?:(bar|column|line)\s+)?(?:chart|graph|plot) (?:of|for) (.+?)(?: by (?:name|student)s?)?$/i)){
    var w=m[2].replace(/^(?:the |all )+/i,""),list=/^(?:marks|scores|subjects|subject marks)$/i.test(w)&&!col(M,w)?subjects(M):w.split(/\s*(?:,|&|\band\b|\bvs\b)\s*/i).map(function(z){return col(M,z)});
    if(list.length>1&&list.every(Boolean))return multiChart(M,(m[1]||"column").toLowerCase(),list)}
  /* add / subtract from every mark */
  if(m=s.match(/^(?:(add|give) (\d+(?:\.\d+)?)(?: (?:grace|bonus|extra))?(?: marks?)? to (?:every|all|each)(?: of)?(?: the)? (?:marks?|scores?|subjects?)|(subtract|deduct|reduce) (\d+(?:\.\d+)?)(?: marks?)? from (?:every|all|each)(?: of)?(?: the)? (?:marks?|scores?|subjects?))$/)){
    if(col(M,"marks")||col(M,"score"))return;var S=subjects(M);if(!S.length)return"I don’t see a marks column (numbers from 0 to 100), so I changed nothing.";
    var v=m[1]?+m[2]:-+m[4],over=0,skip=0,count=0;
    edit(function(w){var C=w.sheets[w.active].cells;S.forEach(function(h){M.rows.forEach(function(r){var c=C[L(h.c)+(r.r+1)],n=r.v[h.c].n;if(n===null)return;if(!c||String(c.raw).charAt(0)==="="){skip++;return}var x=+(n+v).toFixed(4);if(x>100||x<0)over++;c.raw=String(x);count++})})});
    return(v>=0?"Added "+v+" to ":"Took "+(-v)+" from ")+count+" marks in "+S.map(function(h){return h.name}).join(", ")+"."+(over?" "+over+" now fall outside 0–100.":"")+(skip?" Formula cells were left as they are.":"")+" Ctrl+Z undoes it."}
  /* rank of a first or last name */
  if(m=q.match(/^((?:what(?: is|'s) (?:the )?)?(?:rank|position) of |where does )(.+?)((?: in .+| by .+| stand)?)$/i)){
    var nc=M.H.filter(function(h){return/name|student/i.test(h.name)})[0];if(!nc)return;var part=m[2].toLowerCase(),full=M.rows.map(function(r){return r.v[nc.c].t});
    if(full.some(function(f){return f.toLowerCase()===part}))return;
    var hits=full.filter(function(f,i){return(" "+f.toLowerCase()+" ").indexOf(" "+part+" ")>=0&&full.indexOf(f)===i});if(!hits.length)return;
    var out=hits.map(function(f){return delegate(m[1]+f+m[3])}).filter(Boolean);return out.length?out.join("\n"):undefined}
}
window.__cxFirst.unshift(answer);
})();

/* script[238] #cosmos-safe-step09 (orig L8785) */
(function(){
"use strict";
/* COSMOS chat step 9: safer handling.
   "did you mean" for misspelled edits, follow-ups ("what about Fees", "and Amit?", "reverse it"),
   clear messages for missing columns, and a lock so the ID filler never overwrites data. */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosSafe)return;var LB=CX.lib;
var asked="",last="",lastSheet="",offer=null;
function $(){return document.getElementById("aiPromptInput")}
function k(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,"")}
function send(q){setTimeout(function(){var i=$();i.value=q;i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))},350)}
function say(t){window.CosmosSheet.bubble("COSMOS",t)}
function dist(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=0;j<=b.length;j++)d[0][j]=j;
  for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
  return d[a.length][b.length]}
function near(w,list){var low=w.toLowerCase(),max=low.length>=7?2:1;var hit=list.filter(function(x){return dist(low,x.toLowerCase())<=max});return hit.length===1?hit[0]:null}
function column(M,w){var c=k(w);return M.H.filter(function(h){return k(h.name)===c||k(h.name).replace(/s$/,"")===c.replace(/s$/,"")})[0]}
function valueCol(M,w){var c=String(w).toLowerCase();for(var i=0;i<M.H.length;i++){var h=M.H[i];if(M.rows.some(function(r){var t=r.v[h.c].t.toLowerCase();return t===c||(" "+t+" ").indexOf(" "+c+" ")>=0}))return h}return null}
function cols(M){return M.H.map(function(h){return h.name}).join(", ")}
var VERBS="swap move delete remove hide unhide rename duplicate sort clear freeze highlight filter add".split(" ");
var STOP=" and with from based into after before left right next pass fail mark marks all the column columns sheet same some name names more than then them this that rank grade total ".split(" ");

function typo(M,q){
  var w=q.split(" "),first=w[0].toLowerCase(),verb=VERBS.indexOf(first)>=0?first:(first.length>=4&&!column(M,first)&&!valueCol(M,first)?near(first,VERBS):null);
  if(!verb)return null;var changed=verb!==first;if(changed)w[0]=verb;
  var names=[];M.H.forEach(function(h){if(h.name.indexOf(" ")<0)names.push(h.name)});
  for(var i=1;i<w.length;i++){if(/^(?:called|named|to|as|into)$/i.test(w[i]))break;
    var t=w[i].replace(/[,;]+$/,"");if(t.length<4||STOP.indexOf(t.toLowerCase())>=0||column(M,t)||valueCol(M,t)||/\d/.test(t))continue;
    var h=near(t,names);if(h){w[i]=h+w[i].slice(t.length);changed=true}}
  return changed?w.join(" "):null}

/* "what about Fees", "and Amit?", "same for Science": repeat the last question with the new thing in it */
function follow(M,q){
  var m=q.match(/^(?:and |now )?(?:what about|how about|same (?:for|with)|do (?:the )?same (?:for|with)|also for|and for|and|now for)\s+(.+)$/i);
  if(!m||!last)return null;var term=m[1].replace(/\?+$/,"").trim(),isCol=column(M,term),vc=isCol?null:valueCol(M,term);
  var g=/^(?:the )?(boys?|girls?)$/i.exec(term);
  if(g&&/\b(boys?|girls?)\b/i.test(last))return last.replace(/\b(boys?|girls?)\b/i,g[1]);
  if(!isCol&&!vc)return null;
  var words=[];if(isCol)M.H.forEach(function(h){words.push(h.name)});
  else M.rows.forEach(function(r){var t=r.v[vc.c].t;if(t){words.push(t);t.split(" ").forEach(function(p){if(p.length>2)words.push(p)})}});
  words.sort(function(a,b){return b.length-a.length});
  for(var i=0;i<words.length;i++){var re=new RegExp("(^|\\W)"+words[i].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=\\W|$)","i");
    if(re.test(last)&&words[i].toLowerCase()!==term.toLowerCase())return last.replace(re,function(_,a){return a+(isCol?isCol.name:term)})}
  return null}

function answer(raw){
  var i=$();if(!i||raw!==i.value.trim())return;
  var q=LB.cl(raw).replace(/\s+/g," "),M=LB.model(),m;asked=q;
  var sheet=AmiyoApp.workbook.active,was=offer;offer=null;
  if(was&&/^(?:yes|y|yeah|yep|haan|ha|ok|okay|sure|do it)$/i.test(q)){if(was.sheet!==sheet)return"You changed sheets, so I did not run it.";send(was.text);return"Running “"+was.text+"”."}
  if(was&&/^(?:no|n|nope|cancel|nahi|na)$/i.test(q))return"Okay, I changed nothing.";
  if(!M||!M.rows.length)return;
  var prev=last&&lastSheet===sheet?last:"";
  if(/^unhide (?:it|them|that|again)$/i.test(q)){send("unhide columns");return"Showing the hidden columns."}
  if(/^(?:delete|remove) (?:it|that)$/i.test(q)&&/^(?:add|create|make|insert)\b/i.test(prev)){AmiyoApp.undo();last="";return"Removed it by undoing “"+prev+"”."}
  if(/^(?:reverse(?: it| that| the order)?|the other way(?: round| around)?|opposite order)$/i.test(q)&&/^(?:sort|order|arrange)\b/i.test(prev)){
    var d=/\b(?:desc\w*|high(?:est)? to low(?:est)?|largest first|z to a)\b/i.test(prev),base=prev.replace(/\s*(?:in )?\b(?:desc\w*|asc\w*|high(?:est)? to low(?:est)?|low(?:est)? to high(?:est)?|largest first|smallest first|z to a|a to z)(?: order)?\b/ig,"");
    send(base+(d?" smallest first":" largest first"));return"Reversing the order."}
  /* "sort Maths descending" must sort the sheet, not only list it in the chat */
  if(m=q.match(/^sort (?:the )?(?:(?:sheet|data|rows) )?(?:by )?(.+?) (?:in )?(desc\w*|high(?:est)? to low(?:est)?|asc\w*|low(?:est)? to high(?:est)?)(?: order)?$/i)){
    var sc=column(M,m[1]);if(sc){var sq="sort by "+sc.name+(/^(?:desc|high)/i.test(m[2])?" largest first":" smallest first");last=sq;send(sq);return"Sorting."}}
  /* "add student ids" means an ID column, not a new row */
  if(/^(?:add|generate|create|make|give|insert) (?:(?:student|employee|staff) )?(?:ids|id numbers?)(?: column)?$/i.test(q)){send("add id column");return"Adding an ID column."}
  if(prev){var f=follow(M,q);if(f){send(f);return"Reading that as “"+f+"”."}}
  if(!/^(?:and |now |what about|how about|same )/i.test(q)){last=q;lastSheet=sheet}
  /* misspelled edit: ask before touching the sheet */
  var fix=typo(M,q);if(fix){offer={text:fix,sheet:sheet};return"Did you mean “"+fix+"”? Reply yes to run it. I haven’t changed anything."}
  /* a column that is not there */
  if(m=q.match(/^(?:swap|exchange) (.+?) (?:and|with) (.+)$/i)||q.match(/^move (.+?) (?:before|after|next to|beside) (.+)$/i)||q.match(/^(?:hide|move|duplicate) (?:the )?(.+?) columns?()$/i)){
    var bad=[m[1],m[2]].filter(function(x){return x&&!column(M,x.replace(/ columns?$/i,"").replace(/^(?:the )?(?:column )?/i,""))});
    if(bad.length&&!bad.some(function(x){return/\b(?:sheet|tab|row)\b|,| and /i.test(x)}))return"There is no column called “"+bad.join("” or “")+"”. Columns here: "+cols(M)+"."}
  /* half a request: ask for the missing part */
  if(m=q.match(/^(?:change|update|edit|modify|fix) (.+)$/i)){var t=m[1].replace(/^(?:the )?/i,""),c=column(M,t),v=!c&&valueCol(M,t);
    if(c)return"What should change in "+c.name+"? For example: “set "+c.name+" of "+M.rows[0].v[M.H[0].c].t+" to …” or “rename "+c.name+" to …”.";
    if(v)return"What should change for "+t+"? For example: “set "+M.H[M.H.length-1].name+" of "+t+" to …”."}
  if(m=q.match(/^(?:fill|enter|type|put|add)(?: (?:values?|data))?(?: (?:in|into|to))? (.+?)(?: column)?$/i)){var c2=column(M,m[1]);
    if(c2)return"What should I put in "+c2.name+"? For example: “set "+c2.name+" of "+M.rows[0].v[M.H[0].c].t+" to …”. I haven’t changed anything."}
  var only=column(M,q);if(only&&!/name/i.test(only.name)){var num=M.rows.some(function(r){return r.v[only.c].n!==null});
    return"What would you like with "+only.name+"? Try “"+(num?"total "+only.name+"”, “average "+only.name+"” or “sort by "+only.name:"list all "+only.name+"”, “how many in each "+only.name+"” or “sort by "+only.name)+"”."}
  if(/^marks?$|^scores?$/i.test(q))return"What would you like with the marks? Try “average, min and max”, “rank column based on <subject>” or “add a total column”."}

window.CosmosSafe={
  /* true = do not show the ID prompt */
  guard:function(){if(/\b(?:ids?|roll ?(?:no|numbers?)?|codes?|auto ?-?generate)\b/i.test(asked))return false;
    say("I’m not sure what to fill there, so I changed nothing. Tell me the value, for example “set Fees of Sita to 5500”, or say “generate IDs” if you want IDs.");return true},
  /* true = the column already holds data, so do not write over it */
  taken:function(col,start,count){var C=DX.sheet().cells;for(var r=start;r<start+count;r++){var c=C[col+r];if(c&&c.raw!==""&&c.raw!=null){say("Column "+col+" already has data, so I did not overwrite it. Add an empty column first, then ask again.");return true}}return false}};
window.__cxFirst.unshift(answer);
})();

/* script[239] #cosmos-final-step10 (orig L8875) */
(function(){
"use strict";
/* COSMOS chat step 10: gaps found in the final full test.
   first names in rank questions ("who is above Amit"), and "marks" meaning every subject column */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosFinal10)return;window.CosmosFinal10=1;var LB=CX.lib;
function subjects(M){return M.H.filter(function(h){var v=M.rows.map(function(r){return r.v[h.c].n}).filter(function(x){return x!==null});
  return v.length&&!/\b(s ?no|serial|roll|id|phone|age|class|year|qty|quantity|price|fees?|salary|amount|total|average|percentage|rank)\b/i.test(h.name)&&v.every(function(x){return x>=0&&x<=100})})}
function delegate(q){var L=(window.__cxFirst||[]).concat(CX.answers);for(var i=0;i<L.length;i++){if(L[i]===answer)continue;var r;try{r=L[i](q)}catch(e){r=null}if(r)return r}}
function answer(raw){
  var q=LB.cl(raw).replace(/\s+/g," "),M=LB.model(),m;if(!M||!M.rows.length)return;
  var hasMarks=M.H.some(function(h){return/^(marks?|scores?)$/i.test(h.name.trim())}),S=hasMarks?[]:subjects(M),names=M.H.filter(function(h){return/name|student/i.test(h.name)})[0];
  /* who has the highest / lowest marks (also "sabse zyada marks kiske hain") */
  m=q.match(/^(?:who (?:has|got|scored|secured) (?:the )?(highest|most|maximum|max|best|lowest|least|minimum|min) (?:marks?|scores?)|sabse (zyada|jyada|kam) (?:marks?|number) (?:kiske|kiska|kis ke) (?:hai|hain))$/i);
  if(m&&S.length&&names){var lo=/lowest|least|min|kam/i.test(m[1]||m[2]);
    return(lo?"Lowest":"Highest")+" marks in each subject:\n"+S.map(function(h){var v=M.rows.filter(function(r){return r.v[h.c].n!==null}),best=(lo?Math.min:Math.max).apply(0,v.map(function(r){return r.v[h.c].n}));
      return"• "+h.name+": "+v.filter(function(r){return r.v[h.c].n===best}).map(function(r){return r.v[names.c].t}).join(", ")+" ("+best+")"}).join("\n")}
  /* students with marks above / below N */
  m=q.match(/^(?:(?:list|show|which|who) (?:me |all )?(?:the )?)?(?:students?|who|people)? ?(?:with|have|has|got|scored)? ?(?:marks?|scores?) (above|over|more than|greater than|below|under|less than) (\d+(?:\.\d+)?)$/i);
  if(m&&S.length&&names){var less=/below|under|less/i.test(m[1]),n=+m[2];
    return"Marks "+(less?"below ":"above ")+n+", subject by subject:\n"+S.map(function(h){var hit=M.rows.filter(function(r){var x=r.v[h.c].n;return x!==null&&(less?x<n:x>n)});
      return"• "+h.name+" ("+hit.length+"): "+(hit.length?hit.slice(0,15).map(function(r){return r.v[names.c].t+" "+r.v[h.c].n}).join(", ")+(hit.length>15?" …":""):"nobody")}).join("\n")}
  /* a first or last name in a rank question */
  if(names&&/^(?:who|how|is|rank|what|where|which)\b/i.test(q)&&/\b(?:rank|position|stand|above|below|beat|ahead|behind|than)\b/i.test(q)){
    var full=M.rows.map(function(r){return r.v[names.c].t}),words=q.split(" ");
    for(var i=0;i<words.length;i++){var w=words[i].toLowerCase().replace(/[?'’]s?$/,"");if(w.length<3)continue;
      if(full.some(function(f){return q.toLowerCase().indexOf(f.toLowerCase())>=0}))return;
      var hits=full.filter(function(f,j){return f.toLowerCase().split(" ").indexOf(w)>=0&&full.indexOf(f)===j});
      if(hits.length===1){words[i]=hits[0];return delegate(words.join(" "))}}}
}
window.__cxFirst.splice(1,0,answer);
})();

/* script[240] #cosmos-bulk-step06e (orig L8909) */
(function(){
"use strict";
/* COSMOS step 6e: more everyday wording for bulk edits. Only data rows change; Ctrl+Z undoes.
   "give everyone 5 more marks" · "bump up marks by 5" · "remove 5 marks from boys" · "add rs 100 to all fees"
   "add 5 to marks and fees" · "add 5 to every mark except Ram" · "sabka marks 5 badhao" · "make Ram's marks 95" */
var CX=window.CX,C2=window.CosmosCount2;
if(!CX||!CX.lib||!C2||!C2.h||!window.__cxFirst||window.CosmosBulk6e)return;window.CosmosBulk6e=1;
var LB=CX.lib,h=C2.h;
var PLUS=/\b(?:add|plus|give|gives|get|gets|award|increase|raise|hike|bump(?: up)?|badhao|badha do|barhao|jodo)\b/i,
    MINUS=/\b(?:subtract|deduct|minus|remove|cut|reduce|decrease|lower|drop|take off|take away|take|ghatao|ghata do|kam karo|kam)\b/i,
    NOT=/\b(?:top|bottom|first|last|highest|lowest|rank|show|list|who|what|how|which|rows?|duplicates?|sheet|chart|serial|round|decimals?|width|colou?r|highlight|bold|sort|filter|above|below|over|under|more than|less than|greater|at least|at most|between|where|if|when|max|min|total|average|new column)\b|[<>=]/i,
    FILL=/\b(?:to|from|in|into|on|of|for|the|all|every|each|by|with|up|off|away|more|extra|bonus|grace|gst|tax|discount|rs|inr|rupees?|please|pls|also|now|column|col|values?|numbers?|everyone|everybody|students?|people|persons?|karo|kar|do|de|me|mein|ko|ka|ke|ki|sabka|sabke|sab|and)\b|₹|['’]s\b/gi;
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function L(c){return DX.ref(c,0).slice(0,-1)}
function numeric(M,c){var n=0,t=0;M.rows.forEach(function(r){var x=r.v[c.c];if(!x||x.t==="")return;if(x.n!==null)n++;else t++});return n>t}
function nameRx(name){var n=name.trim(),one=n.replace(/s$/i,"");return new RegExp("(^|[^A-Za-z0-9])(?:"+esc(n)+"|"+esc(one)+"s?)(?![A-Za-z0-9])","ig")}
function commit(fn){var A=AmiyoApp,before=A.snapshot(),C=DX.sheet().cells,done=0,skip=0;
  fn(function(id,next){var cell=C[id],raw=cell&&cell.raw!=null?String(cell.raw):"";
    if(A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)){skip++;return}
    if(raw===String(next))return;if(!cell)cell=C[id]={raw:"",fmt:{},numfmt:"general"};cell.raw=String(next);done++});
  if(done)DX.undo(before);return{done:done,skip:skip}}
function who(text,C){
  var parts=text.split(/\s*(?:,|&|\band\b)\s*/i).map(function(x){return x.replace(FILL," ").replace(/\s+/g," ").trim()}).filter(Boolean),list=[];
  for(var i=0;i<parts.length;i++){var v=h.term(parts[i],C);if(!v)return{bad:parts[i]};list.push(v)}
  return{list:list}}
function has(M,list,r){var by={};list.forEach(function(v){(by[v.col.c]=by[v.col.c]||[]).push(v)});
  return Object.keys(by).every(function(k){return by[k].some(function(v){return h.rowsOf(M,v).indexOf(r)>=0})})}
function math(q,M,C){
  var s=" "+q.replace(/[’]/g,"'")+" ",cols=[],m;
  s=s.replace(/\bcolumn\s+([a-z])\b/ig,function(a,l){var c=M.H.filter(function(x){return L(x.c)===l.toUpperCase()})[0];if(!c)return a;cols.push(c);return" "});
  M.H.slice().sort(function(a,b){return b.name.length-a.name.length}).forEach(function(c){var re=nameRx(c.name);if(c.name.trim().length>1&&numeric(M,c)&&re.test(s)){if(cols.indexOf(c)<0)cols.push(c);s=s.replace(nameRx(c.name),"$1 ")}});
  if(!cols.length||cols.some(function(c){return!numeric(M,c)}))return null;
  var plus=PLUS.test(s),minus=MINUS.test(s);if(plus===minus||NOT.test(s))return null;
  var nums=s.match(/\d+(?:\.\d+)?\s*(?:%|percent\b)?/ig);if(!nums||nums.length!==1)return null;
  var n=parseFloat(nums[0]),pc=/%|percent/i.test(nums[0]),except="";
  s=s.replace(nums[0]," ").replace(plus?new RegExp(PLUS.source,"ig"):new RegExp(MINUS.source,"ig")," ");
  if(m=s.match(/\b(?:except|excluding|other than|leaving|but not|without)\b(.*)$/i)){except=m[1];s=s.slice(0,m.index)}
  var inc=who(s,C);if(inc.bad)return"I couldn't find “"+inc.bad+"” in your sheet, so I changed nothing.";
  var exc=except?who(except,C):{list:[]};if(exc.bad||except&&!exc.list.length)return"I couldn't tell whom to leave out, so I changed nothing.";
  var rows=M.rows.filter(function(r){return(!inc.list.length||has(M,inc.list,r))&&!exc.list.some(function(v){return h.rowsOf(M,v).indexOf(r)>=0})});
  if(!rows.length)return"No rows match, so I changed nothing.";
  var r=commit(function(set){rows.forEach(function(row){cols.forEach(function(c){var id=L(c.c)+(row.r+1),cell=DX.sheet().cells[id],x=row.v[c.c].n;
    if(x===null||cell&&String(cell.raw).charAt(0)==="=")return;var d=pc?x*n/100:n,v=plus?x+d:x-d;set(id,+v.toFixed(pc?2:4))})})});
  var names=cols.map(function(c){return c.name}).join(" and ");
  if(!r.done)return"Nothing to change in "+names+".";
  var lab=function(l){return l.map(function(v){return v.label}).join(", ")};
  return(plus?"Added "+n+(pc?"%":"")+" to ":"Subtracted "+n+(pc?"%":"")+" from ")+names+(inc.list.length?" for "+lab(inc.list):"")+(exc.list.length?" except "+lab(exc.list):"")+": "+r.done+" cell(s) changed. The heading row is untouched."+(r.skip?"\n"+r.skip+" locked cell(s) skipped.":"")+"\nPress Ctrl+Z to undo."}
function heading(q,M){
  var m=/^(?:change|rename|set)\s+(?:the\s+)?(?:column\s+([a-z])(?:'s)?\s+(?:heading|header|title|name)|(?:heading|header|title|name)\s+of\s+column\s+([a-z]))\s+(?:to|as)\s+(.+)$/i.exec(q);if(!m)return null;
  var l=(m[1]||m[2]).toUpperCase(),c=M.H.filter(function(x){return L(x.c)===l})[0],nw=m[3].replace(/^["'“](.*)["'”]$/,"$1").trim();
  if(!c||!nw||nw.charAt(0)==="=")return null;
  var r=commit(function(set){set(DX.ref(c.c,0),nw)});
  if(c.name===nw)return"That heading already says “"+nw+"”.";
  return r.done?"Renamed the heading “"+c.name+"” to “"+nw+"”. The data below it is untouched.\nPress Ctrl+Z to undo.":null}
function me(q){
  var s=String(q||"").trim().replace(/[.!]+$/,"");if(!s||s.charAt(0)==="/"||s.charAt(0)==="="||s.length>200)return null;
  try{var M=LB.model();if(!M||!M.rows.length)return null;return heading(s,M)||math(s,M,h.cols(M))}catch(e){console.warn("COSMOS 6e",e);return null}}
/* "make Ram's marks 95" -> "set Ram's marks to 95" */
var prev=window.__cxFix;
window.__cxFix=function(q){var s=String(q||"").trim();
  try{var M=LB.model(),m=/^(?:make|set|change|update)\s+(.+?)\s+(-?\d+(?:\.\d+)?)$/i.exec(s);
    if(m&&!/\b(?:to|as|by)$|=/i.test(m[1])&&M.H.some(function(c){return numeric(M,c)&&nameRx(c.name).test(m[1])&&/['’]s\b|\bof\b/i.test(m[1])}))s="set "+m[1]+" to "+m[2]}catch(e){}
  return prev?prev(s):s};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[241] #cosmos-cols-step07f (orig L8974) */
(function(){
"use strict";
/* COSMOS step 7f: column wording gaps. merge / combine, add a named column before or after another,
   percentage "out of N", shift/put/bring, show a hidden column again, Hinglish move and hide. Ctrl+Z undoes. */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosCols7f)return;window.CosmosCols7f=1;var LB=CX.lib;
function n(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function col(M,w){w=n(w).replace(/^(?:the )?(?:column )?/,"").replace(/ (?:column|col)s?$/,"");var one=function(x){return x.replace(/s$/,"")};
  return M.H.filter(function(h){return n(h.name)===w})[0]||M.H.filter(function(h){return one(n(h.name))===one(w)})[0]||null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function info(){var C=DX.sheet().cells,top=1e9,bot=-1,max=-1;Object.keys(C).forEach(function(id){var x=C[id];if(!x||x.raw===""||x.raw==null)return;var p=DX.parse(id);if(!p)return;top=Math.min(top,p.r);bot=Math.max(bot,p.r);max=Math.max(max,p.c)});return{top:top,bot:bot,max:max}}
function put(c,r,v){var C=DX.sheet().cells,id=L(c)+(r+1);if(!C[id])C[id]={raw:"",fmt:{},numfmt:"general"};C[id].raw=String(v)}
function change(fn){var A=AmiyoApp,k=A.stacks(),before=A.snapshot();fn();A.setStacks(k);DX.undo(before)}
function list(M,t){var a=t.split(/\s*(?:,|&|\+|\band\b|\baur\b)\s*/i).filter(Boolean).map(function(x){return col(M,x)});return a.length&&a.every(Boolean)?a:null}
function me(q){
  var s=String(q||"").trim().replace(/[.!]+$/,"").replace(/\s+/g," "),m,M;
  try{M=LB.model();if(!M||!M.rows.length)return null}catch(e){return null}
  if((m=/^(?:show|unhide)\s+(?:the\s+)?(.+?)\s+column(?:\s+again|\s+back)?$/i.exec(s))&&col(M,m[1])&&!hiddenNow())return col(M,m[1]).name+" isn’t hidden, so it is already showing.";
  if(m=/^(?:merge|combine|join|concatenate)\s+(?:the\s+)?(?:columns?\s+)?(.+?)(?:\s+columns?)?(?:\s+(?:into|as|to)\s+(?:(?:a\s+)?(?:new\s+)?column\s+(?:called\s+|named\s+)?)?(.+?)(?:\s+column)?)?$/i.exec(s)){
    var a=list(M,m[1]);if(!a||a.length<2)return null;var g=info(),at=g.max+1,title=m[2]||a.map(function(h){return h.name}).join(" ");
    if(col(M,title))return"A column called “"+title+"” already exists, so I changed nothing. Give the new column another name.";
    change(function(){AmiyoApp.grow(g.bot+1,at+1);put(at,g.top,title);M.rows.forEach(function(r){put(at,r.r,a.map(function(h){return r.v[h.c].t}).filter(Boolean).join(" "))})});
    return"Merged "+a.map(function(h){return h.name}).join(" and ")+" into “"+title+"” (column "+L(at)+"). The original columns are kept. Ctrl+Z undoes it."}
  if(m=/^(?:add|insert|create|make)\s+(?:a\s+)?(?:new\s+)?column\s+(?:called\s+|named\s+)?(.+?)\s+(after|before)\s+(?:the\s+)?(.+)$/i.exec(s)){
    var ref=col(M,m[3]),name=m[1].replace(/^["'“](.*)["'”]$/,"$1");if(!ref||!name||name.charAt(0)==="=")return null;
    if(col(M,name)&&n(col(M,name).name)===n(name))return"A column called “"+name+"” already exists, so I changed nothing.";
    var p=/after/i.test(m[2])?ref.c+1:ref.c,top=info().top;change(function(){AmiyoApp.structure.insertCol(p);put(p,top,name)});
    return"Added an empty column “"+name+"” "+m[2].toLowerCase()+" "+ref.name+". Ctrl+Z undoes it."}
  if(m=/^(?:add|create|make|calculate|fill|insert|give|find)\s+(?:an?\s+|the\s+)?(?:new\s+)?(?:percentage|percent)(?:\s+column)?(?:\s+(?:from|of|for|using|based on)\s+(.+?))?\s+(?:out of|max(?:imum)?(?: marks?)?(?: is| of)?)\s*(\d+(?:\.\d+)?)$/i.exec(s)){
    var src=m[1]?list(M,m[1]):M.H.filter(function(h){return/mark|score|total/i.test(h.name)}).slice(0,1),max=+m[2];
    if(!src||!src.length)return"Which column should I use? For example: “percentage from Marks out of "+m[2]+"”.";
    var vals=M.rows.map(function(r){var t=0;for(var i=0;i<src.length;i++){var v=r.v[src[i].c].n;if(v===null)return null;t+=v}return t});
    if(!max||vals.some(function(v){return v!==null&&v>max}))return"Some values are above "+m[2]+", so I changed nothing. Check the maximum marks.";
    var old=col(M,"Percentage"),g2=info(),c=old?old.c:g2.max+1,done=0;
    change(function(){AmiyoApp.grow(g2.bot+1,c+1);put(c,g2.top,old?old.name:"Percentage");M.rows.forEach(function(r,i){var v=vals[i];put(c,r.r,v===null?"":Math.round(v/max*10000)/100);if(v!==null)done++})});
    return(old?"Updated":"Added")+" Percentage (column "+L(c)+") out of "+m[2]+" for "+done+" rows. Ctrl+Z undoes it."}
  return null}
function hiddenNow(){return[].some.call(document.querySelectorAll("style"),function(x){return x.textContent.indexOf("width:0!important}")>=0&&x.textContent.indexOf("col:nth-child(")>=0})}
var prev=window.__cxFix;
window.__cxFix=function(q){var s=String(q||"").trim().replace(/[.!]+$/,""),m;
  try{var M=LB.model();
    if((m=/^(.+?)\s+(?:column\s+)?(?:ko\s+)?(?:sabse\s+)?(first|pehle|shuru|start|last|end|aakhir)\s+(?:me|mein|par|pe)\s+(?:lao|le jao|rakho|karo)$/i.exec(s))&&col(M,m[1]))s="move "+col(M,m[1]).name+" to "+(/first|pehle|shuru|start/i.test(m[2])?"start":"end");
    else if((m=/^(.+?)\s+(?:ko\s+)?(?:chupao|chhupao|chupa do|hide karo|hide kar do)$/i.exec(s))&&col(M,m[1]))s="hide "+col(M,m[1]).name;
    else if((m=/^(?:shift|put|bring|take)\s+(?:the\s+)?(.+?)\s+(before|after|to the start|to the end|to start|to end)\b(.*)$/i.exec(s))&&col(M,m[1]))s="move "+m[1]+" "+m[2]+m[3];
    else if((m=/^(?:show|unhide|bring back)\s+(?:me\s+)?(?:the\s+)?(.+?)(?:\s+column)?(?:\s+again|\s+back)?$/i.exec(s))&&col(M,m[1])&&hiddenNow())s="unhide "+col(M,m[1]).name;
    else if(/^(?:unhide|show)(?:\s+all)?(?:\s+again)?$/i.test(s)&&hiddenNow())s="unhide columns";
    else if(/^rank column\b/i.test(s))s="add "+s}catch(e){}
  return prev?prev(s):s};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[242] #cosmos-sheet-step08f (orig L9023) */
(function(){
"use strict";
/* COSMOS step 8f: sheet task wording. unfreeze, undo/redo counts, new sheet, sheet moves, charts, download, rename.
   English and Hinglish. */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosSheet8f)return;window.CosmosSheet8f=1;var LB=CX.lib;
var NUM={once:1,twice:2,thrice:3,one:1,two:2,three:3,four:4,five:5};
function k(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,"")}
function clean(q){return String(q||"").trim().replace(/[.!?]+$/,"").replace(/\s+/g," ")}
function isCol(w){try{var c=k(w).replace(/s$/,"");return LB.model().H.some(function(h){return k(h.name).replace(/s$/,"")===c})}catch(e){return false}}
function table(){var th=document.querySelector("th.colhead");return th&&th.closest("table")}
var PARTS=[["btnFreezeTopRow","freeze-top-row","top row"],["btnFreezeFirstCol","freeze-first-col","first column"]];
function frozen(p){var t=table();return!!t&&t.classList.contains(p[1])}
function toggle(p,on){var b=document.getElementById(p[0]);if(!b||frozen(p)===on)return false;b.click();return true}
function me(q){
  var s=clean(q).toLowerCase(),m;
  /* unfreeze */
  if(/^(?:unfreeze|un freeze)(?: (?:the |all )?(?:panes?|rows?|columns?|top row|first row|first column|header(?: row)?|heading(?: row)?|sheet|everything|it))?$|^(?:remove|clear|cancel|turn off|stop) (?:the |all )?freez(?:e|ing)(?: panes?)?$|^freeze (?:hatao|hata do|remove karo|band karo)$/.test(s)){
    var onlyRow=/row|header|heading/.test(s),onlyCol=/column/.test(s),done=[];
    PARTS.forEach(function(p,i){if(onlyRow&&!onlyCol&&i===1||onlyCol&&!onlyRow&&i===0)return;if(toggle(p,false))done.push(p[2])});
    return done.length?"Unfroze the "+done.join(" and the ")+".":"Nothing is frozen, so there is nothing to release."}
  /* freeze wording */
  if(m=s.match(/^(?:lock (?:the )?(header|heading|top row|first row|first column)(?: row)?(?: (?:in place|at (?:the )?top))?|(header|heading|top row|first row|first column) (?:ko )?freeze (?:karo|kar do))$/)){
    var i=/column/.test(m[1]||m[2])?1:0;toggle(PARTS[i],true);return"Froze the "+PARTS[i][2]+". Say “unfreeze” to release it."}
  return null}
var prev=window.__cxFix;
window.__cxFix=function(q){var s=clean(q),l=s.toLowerCase(),m;
  try{
    if(m=l.match(/^(undo|redo) (once|twice|thrice|one|two|three|four|five)(?: times?| steps?)?$/))s=m[1]+" "+NUM[m[2]]+" times";
    else if(/^(?:step back|take (?:that|it) back)$/.test(l)||l==="go back"&&AmiyoApp.workbook.order.length===1)s="undo";
    else if(/^(?:bring (?:it|that) back|put (?:it|that) back)$/.test(l))s="redo";
    else if(/^(?:(?:naya|nayi|ek naya) (?:sheet|tab) (?:banao|banado|bana do|add karo)|(?:open|add|make|create|insert) (?:a |an )?(?:blank|empty|new) (?:sheet|tab))$/.test(l))s="new sheet";
    else if(m=l.match(/^(?:go back|take me|back) to (?:the )?(first|last|previous|next) (?:sheet|tab)$/))s="go to "+m[1]+" sheet";
    else if(m=s.match(/^take me to (.+)$/i)){if(/^(?:the )?(?:sheet|tab)\b|(?:sheet|tab)$/i.test(m[1]))s="go to "+m[1]}
    else if(m=s.match(/^rename (?:this|the current|current) (?:sheet|tab) (?!to |as )(.+)$/i))s="rename sheet to "+m[1];
    else if((m=l.match(/^(?:chart|graph|plot) (?:banao|banado|bana do) (.+?) (?:ka|ki|ke)$/)||l.match(/^(?:chart|graph|plot) (?:the )?(.+)$/)||l.match(/^(.+?) (?:ka|ki|ke) (?:chart|graph|plot) (?:banao|banado|bana do|dikhao)$/)||l.match(/^(?:show|display|visuali[sz]e) (?:me )?(?:the )?(.+?) (?:in|as|on) (?:a |an )?(?:chart|graph|plot)$/))&&isCol(m[1]))s="chart of "+m[1];
    else if(/^(?:download (?:this|it|my data|my file|my sheet)|(?:give|send) me (?:a )?(?:copy of )?(?:this|the) (?:file|sheet)|(?:file|sheet) download (?:karo|kar do))$/.test(l))s="download";
    else if(/^(?:excel|xlsx)(?: file)? (?:download|save) (?:karo|kar do)$/.test(l))s="download as excel";
    else if(/^csv(?: file)? (?:download|save) (?:karo|kar do)$/.test(l))s="save as csv"}catch(e){}
  return prev?prev(s):s};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[243] #cosmos-safe-step09b (orig L9064) */
(function(){
"use strict";
/* COSMOS step 9b: safer handling.
   short typos ("sot by marks") ask first · misspelled columns in questions are corrected and shown ·
   a column or name that is not there is reported, nothing is changed · "his fees", "her city", "who is that" */
var CX=window.CX,C2=window.CosmosCount2;if(!CX||!CX.lib||!C2||!C2.h||!window.__cxFirst||window.CosmosSafe9b)return;window.CosmosSafe9b=1;
var LB=CX.lib,h=C2.h,offer=null,person=null,lastCount="";
var TYPO={sot:"sort",srot:"sort",sotr:"sort",sortt:"sort",ad:"add",aad:"add",adn:"add",ste:"set",sett:"set",hde:"hide",hidee:"hide"};
var GENERIC=/^(?:all|everything|everyone|everybody|students?|rows?|people|persons?|records?|entries|data|sheets?|tabs?|numbers?|columns?|names?|duplicates?|blanks?|boys?|girls?|males?|females?|classes|count|it|that|this|them|filters?|charts?|highlights?|formatting|colou?rs?|selection|spaces?)$/i;
function k(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,"")}
function one(s){return k(s).replace(/s$/,"")}
function clean(q){return String(q||"").trim().replace(/[.!?]+$/,"").replace(/\s+/g," ")}
function model(){try{var M=LB.model();return M&&M.rows.length?M:null}catch(e){return null}}
function col(M,w){return M.H.filter(function(c){return one(c.name)===one(w)})[0]||null}
function value(M,w){try{return!!h.term(w,h.cols(M))}catch(e){return false}}
function cols(M){return M.H.map(function(c){return c.name}).join(", ")}
function dist(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;
  for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function near(M,w){if(w.length<4)return null;var hit=M.H.filter(function(c){return dist(w.toLowerCase(),c.name.toLowerCase())<=1});return hit.length===1?hit[0]:null}
function nameCol(M){return M.H.filter(function(c){return/name|student/i.test(c.name)})[0]||null}
function no(M,w){var n=near(M,w);return"There is no column called “"+w+"”, so I changed nothing."+(n?" Did you mean “"+n.name+"”?":"")+" Columns here: "+cols(M)+"."}
/* remember who the talk is about */
function remember(M,s){var nc=nameCol(M);if(!nc)return;
  var m=s.match(/^(?:who (?:has |got )?(?:the )?)?(highest|top|max|maximum|lowest|min|minimum|least) (.+?)$/i);
  if(m){var c=col(M,m[2]);if(c){var low=/low|min|least/i.test(m[1]),vals=M.rows.filter(function(r){return r.v[c.c].n!==null});
      var best=Math[low?"min":"max"].apply(Math,vals.map(function(r){return r.v[c.c].n})),top=vals.filter(function(r){return r.v[c.c].n===best});person=top.length===1?top[0].v[nc.c].t:null;return}}
  var sLow=s.toLowerCase(),found=[];for(var ri=0;ri<M.rows.length;ri++){var nm=M.rows[ri].v[nc.c].t;if(!nm)continue;if(sLow.indexOf(nm.toLowerCase())<0)continue;if(new RegExp("(^|\\W)"+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=\\W|$)","i").test(s))found.push(nm)}
  if(found.length===1)person=found[0];else if(found.length>1)person=null}
function me(q){
  var s=clean(q),M,m,was=offer;offer=null;
  if(was){if(/^(?:yes|y|yeah|yep|haan|ha|ok|okay|sure|do it)$/i.test(s)){
      if(was.sheet!==AmiyoApp.workbook.active)return"You changed sheets, so I did not run it.";
      setTimeout(function(){var i=document.getElementById("aiPromptInput");i.value=was.text;i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))},300);return"Running “"+was.text+"”."}
    if(/^(?:no|n|nope|cancel|nahi|na)$/i.test(s))return"Okay, I changed nothing."}
  M=model();if(!M)return null;
  function ask(text){offer={text:text,sheet:AmiyoApp.workbook.active};return"Did you mean “"+text+"”? Reply yes to run it. I haven’t changed anything."}
  /* short command typos */
  var w=s.split(" "),fixed=TYPO[w[0].toLowerCase()];
  if(fixed&&!col(M,w[0])&&M.H.some(function(c){return(" "+s.toLowerCase()+" ").indexOf(" "+c.name.toLowerCase())>=0}))return ask([fixed].concat(w.slice(1)).join(" "));
  /* edits through "his / her" are confirmed first */
  if((m=s.match(/^(set|change|add|increase|reduce|decrease|delete|remove|clear)\b.*\b(?:his|her|their)\b/i))&&person)return ask(s.replace(/\b(?:his|her|their)\b/i,person+"'s"));
  if(/^(?:who is (?:that|this|he|she)|who was that)$/i.test(s))return person?"That is "+person+".":"I’m not sure who you mean. Ask about a name first.";
  if(/^(?:change|edit|update|modify|fix) (?:it|that|this|him|her)$/i.test(s))return person?"What should change for "+person+"? For example: “set "+M.H[M.H.length-1].name+" of "+person+" to …”.":"What should I change? Tell me the column, the name and the new value.";
  /* things that are not in the sheet */
  var miss=function(x){x=x.trim();return x&&!col(M,x)&&!value(M,x)&&!GENERIC.test(x)&&!/\d/.test(x)&&x.split(" ").length<3};
  if((m=s.match(/^(?:set|change|update) (?:the )?([A-Za-z][\w ]*?) (?:of|for) (.+?) (?:to|as|=) .+$/i))&&miss(m[1])&&!/^(?:heading|header|title|colou?r|format|width|height)$/i.test(m[1]))return no(M,m[1]);
  if((m=s.match(/^(?:what is |show |find )?(?:the )?(?:total|sum|average|avg|mean|max|maximum|min|minimum|highest|lowest)(?: of| for)? (?:the )?([A-Za-z]\w*)$/i))&&miss(m[1])&&!/^(?:marks?|scores?|value|amount)$/i.test(m[1]))return no(M,m[1]);
  if((m=s.match(/^(?:highest|lowest|max|min|average|total|top) (?:marks?|scores?) (?:in|of|for) ([A-Za-z]\w*)$/i))&&miss(m[1]))return no(M,m[1]);
  if((m=s.match(/^(?:add|plus|subtract|deduct) \d+(?:\.\d+)?%? (?:marks? )?(?:to|from|in) (?:the )?(?:all )?([A-Za-z]\w*)$/i))&&miss(m[1])&&!/^(?:marks?|scores?)$/i.test(m[1]))return no(M,m[1]);
  if((m=s.match(/^(?:list|show)(?: me)? all (?:the )?([A-Za-z]\w*)$/i))&&miss(m[1]))return no(M,m[1]);
  if((m=s.match(/^(?:delete|remove) ([A-Z][a-z]+)$/))&&miss(m[1])&&!/^(?:Sheet|Row|Column)/.test(m[1]))return"I couldn't find “"+m[1]+"” in this sheet, so I deleted nothing.";
  return null}
var prev=window.__cxFix;
window.__cxFix=function(q){var s=clean(q),M=model(),m;
  if(M)try{
    /* misspelled column in a question */
    if(/^(?:(?:what is|show|find) )?(?:the )?(?:total|sum|average|avg|mean|max|min|highest|lowest|top)\b/i.test(s))
      s=s.split(" ").map(function(w){var c=!col(M,w)&&!value(M,w)&&!GENERIC.test(w)&&!/^(?:total|average|highest|lowest)$/i.test(w)&&near(M,w);return c?c.name:w}).join(" ");
    /* pronouns in questions */
    if(person&&!/^(?:set|change|add|increase|reduce|decrease|delete|remove|clear)\b/i.test(s)){
      if(m=s.match(/^(?:(?:and|what about|how about|what is|show) )?(?:his|her|their) (.+)$/i)){if(col(M,m[1]))s=col(M,m[1]).name+" of "+person}}
    /* "how many boys" then "what about Delhi" */
    if(lastCount&&(m=s.match(/^(?:and |what about |how about )(?:in |from )?(.+)$/i))&&value(M,m[1])&&!/^(?:the )?(?:boys?|girls?|males?|females?)$/i.test(m[1])&&!col(M,m[1])){
      var t=h.term(m[1],h.cols(M)),nc=nameCol(M);if(t&&!(nc&&t.col.c===nc.c))s=lastCount.replace(/ (?:in|from) .+$/i,"")+" in "+m[1]}
    if(/^how many\b/i.test(s))lastCount=s;else if(!/^(?:and|what about|how about)\b/i.test(s))lastCount="";
    remember(M,s)}catch(e){console.warn("COSMOS 9b",e)}
  return prev?prev(s):s};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();

/* script[244] #cosmos-final-step10b (orig L9133) */
(function(){
"use strict";
/* COSMOS step 10b: last gaps from the final test ("duplicates", "total students", "is Sita passing")
   and less repeated sheet reading while the question is being tidied (safe: nothing is changed in that phase). */
var CX=window.CX;if(!CX||!CX.lib||!window.__cxFirst||window.CosmosFinal10b)return;window.CosmosFinal10b=1;var LB=CX.lib;
function clean(q){return String(q||"").trim().replace(/[.!?]+$/,"").replace(/\s+/g," ")}
function me(q){
  var t=clean(q),a;
  if((a=/^add (\d+(?:\.\d+)?) to (?:every|each|all) (?:students?|rows?|persons?)$/i.exec(t))){var M0;try{M0=LB.model()}catch(e){return null}if(!M0||!M0.rows.length)return null;
    var num=M0.H.filter(function(h){return M0.rows.some(function(r){return r.v[h.c].n!==null})}).map(function(h){return h.name});
    return num.length?"Which column should I add "+a[1]+" to? Number columns here: "+num.join(", ")+". For example: “add "+a[1]+" to "+num[0]+"”. I haven’t changed anything.":null}
  if(/^(?:increase|widen|make) (?:the )?columns?(?: width| wider| bigger)?$/i.test(t))return"I can fit the column widths to their contents: say “autofit columns”. To set a width by hand, drag the edge of a column heading.";
  var m=/^(?:is|has|did) (.+?) (?:pass|passed|passing|fail|failed|failing)(?: (?:in )?(?:the )?(?:exam|test))?$/i.exec(clean(q));if(!m)return null;
  var M;try{M=LB.model()}catch(e){return null}if(!M||!M.rows.length)return null;
  var nc=M.H.filter(function(h){return/name|student/i.test(h.name)})[0],mc=M.H.filter(function(h){return/mark|score|percent/i.test(h.name)})[0];if(!nc||!mc)return null;
  var who=m[1].toLowerCase(),r=M.rows.filter(function(x){return x.v[nc.c].t.toLowerCase()===who});
  if(!r.length)return"I couldn't find “"+m[1]+"” in "+nc.name+".";
  if(r.length>1)return"There is more than one “"+m[1]+"”, so tell me which row you mean.";
  var v=r[0].v[mc.c].n,n=r[0].v[nc.c].t;if(v===null)return n+" has no value in "+mc.name+", so I can't say.";
  if(v<0||v>100)return n+" has "+v+" in "+mc.name+", which isn't out of 100, so I can't judge pass or fail.";
  return n+(v>=40?" passed":" did not pass")+": "+v+" in "+mc.name+". I used a pass mark of 40."}
var prev=window.__cxFix;
window.__cxFix=function(q){var s=clean(q),orig=LB.model,cache;
  if(/^(?:show |find )?(?:the )?(?:duplicates?|duplicate (?:rows|entries))$/i.test(s))s="list duplicates";
  else s=s.replace(/^(?:total|number of|no\.? of) (students|boys|girls|people)$/i,"how many $1");
  LB.model=function(){return cache||(cache=orig.apply(this,arguments))};
  try{return prev?prev(s):s}finally{LB.model=orig}};
window.__cxFirst.unshift(me);CX.answers.unshift(me);
})();
