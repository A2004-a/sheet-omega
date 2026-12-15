/* === COSMOS NL2 Steps 01-06 & Range Step 01 === */

/* script[257] #cosmos-nl2-step01 (orig L9680) */
/* COSMOS language step 1: everyday wording.
   (a) number words: "five lowest", "salary above fifty thousand", "a lakh", "2 crore", "1.5k"
   (b) chatty openers and endings are dropped: "hey cosmos, could you please tell me ... for me?"
   (c) search verbs: "search Delhi", "look up Neha", "pull up the top 3"
   (d) "does anyone ...", "is there anybody ...", "any employees in HR" answer yes or no, with the names
   (e) "exactly 45000", "equal to 45000", "= 45000"
   (f) "whose name has an a", "names with sh in them"
   (g) a few plain-talk answers: time, date, how are you, good morning, bye
   Nothing here edits data. A question this step does not fully understand is passed on unchanged. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosNL2)return;
var N2=window.CosmosNL2={version:1};

/* ---------- (a) number words ---------- */
var ONES={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19};
var TENS={twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
var SCALE={hundred:100,thousand:1000,lakh:1e5,lakhs:1e5,lac:1e5,lacs:1e5,million:1e6,millions:1e6,crore:1e7,crores:1e7,billion:1e9,billions:1e9};
var ONE_AFTER={top:1,bottom:1,first:1,last:1,highest:1,lowest:1,best:1,worst:1,biggest:1,smallest:1,largest:1,exactly:1,than:1,above:1,below:1,over:1,under:1,least:1,most:1,next:1,previous:1,only:1};
function isNW(w){return Object.prototype.hasOwnProperty.call(ONES,w)||Object.prototype.hasOwnProperty.call(TENS,w)||Object.prototype.hasOwnProperty.call(SCALE,w)}
function core(t){return t.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,"")}
var _vocM=null,_vocV=null;function vocab(){var v={},M;try{M=F.model()}catch(e){}if(!M)return v;if(_vocM===M)return _vocV;
  M.cols.forEach(function(c){F.words(c.name).forEach(function(w){v[w]=1})});
  var n=Math.min(M.rows.length,3000);
  for(var i=0;i<n;i++)M.cols.forEach(function(c){if(c.type!=="text")return;var t=M.rows[i].v[c.c].t;if(t)F.words(t).forEach(function(w){v[w]=1})});
  _vocM=M;_vocV=v;return v}
function valueOf(ws){var total=0,cur=0;
  ws.forEach(function(w){
    if(w==="and")return;
    if(Object.prototype.hasOwnProperty.call(ONES,w))cur+=ONES[w];
    else if(Object.prototype.hasOwnProperty.call(TENS,w))cur+=TENS[w];
    else if(w==="hundred")cur=(cur||1)*100;
    else{total+=(cur||1)*SCALE[w];cur=0}});
  return total+cur}
function numberWords(s){
  if(!/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fourty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|lakhs?|lacs?|millions?|crores?|billions?)\b/i.test(s))return s;
  s=s.replace(/\b(twenty|thirty|forty|fourty|fifty|sixty|seventy|eighty|ninety)-(one|two|three|four|five|six|seven|eight|nine)\b/gi,"$1 $2");
  var voc=vocab(),toks=s.split(/(\s+)/),out=[],i=0;
  while(i<toks.length){
    var t=toks[i];
    if(!t||/^\s+$/.test(t)){out.push(t);i++;continue}
    var w=core(t),start=i,words=[],j=i,ok=false;
    if(isNW(w)||((w==="a"||w==="an")&&toks[i+2]&&Object.prototype.hasOwnProperty.call(SCALE,core(toks[i+2])))){
      j=i;
      if(w==="a"||w==="an")j=i+2;
      while(j<toks.length){
        var cw=core(toks[j]);
        if(isNW(cw)){words.push(cw);ok=true}
        else if(cw==="and"&&words.length&&/^(?:hundred|thousand|lakhs?|lacs?)$/.test(words[words.length-1])&&toks[j+2]&&isNW(core(toks[j+2]))&&!SCALE[core(toks[j+2])]){words.push("and")}
        else break;
        var endTok=j;
        if(/[,.?!;:]$/.test(toks[j]))break;
        if(toks[j+1]&&/^\s+$/.test(toks[j+1])&&toks[j+2]!==undefined)j+=2;else{j=toks.length;break}
        if(j<toks.length&&!isNW(core(toks[j]))&&!(core(toks[j])==="and"))break;
      }
    }
    if(ok){
      var last=words.filter(function(x){return x!=="and"});
      var skip=last.some(function(x){return voc[x]});
      if(last.length===1&&last[0]==="one"){var prev=null;for(var p=out.length-1;p>=0;p--){if(out[p]&&!/^\s+$/.test(out[p])){prev=core(out[p]);break}}if(!(prev&&ONE_AFTER[prev]))skip=true}
      if(last.length===1&&last[0]==="zero")skip=true;
      if(last.length===1&&SCALE[last[0]]&&!/^(?:a|an)$/.test(w))skip=true;
      if(!skip){
        var lastTok=toks[endTok],tail=(/[^A-Za-z0-9]+$/.exec(lastTok)||[""])[0];
        out.push(String(valueOf(words))+tail);i=endTok+1;continue}
    }
    out.push(t);i++;
  }
  return out.join("")}
/* 50k, 2.5 lakh, 3 crore, 1.5 million */
function digitScale(s){return s.replace(/(^|[^A-Za-z0-9.])(\d+(?:\.\d+)?)\s*(k|thousand|lakhs?|lacs?|crores?|cr|million|mn|billion|bn)\b/gi,function(m,pre,n,u){
  var f={k:1e3,thousand:1e3,lakh:1e5,lakhs:1e5,lac:1e5,lacs:1e5,crore:1e7,crores:1e7,cr:1e7,million:1e6,mn:1e6,billion:1e9,bn:1e9}[u.toLowerCase()];
  return pre+String(Math.round(parseFloat(n)*f*1000)/1000)})}

/* ---------- (b)(c)(e)(f) wording ---------- */
var EDITV=/^(?:add|delete|remove|drop|set|change|update|rename|sort|order|arrange|highlight|colou?r|paint|insert|move|clear|replace|fill|freeze|hide|increase|decrease|reduce|raise|cut|chart|graph|plot|export|print|merge|copy|undo|redo|bold)\b/i;
var CHAT=/^(?:hi|hello|hey|hii+|thanks|thank you|thx|ok|okay|bye|cosmos|help|hi cosmos|hello cosmos|hey cosmos)\W*$/i;
function wording(s){
  var t=s.replace(/\s+/g," ").trim(),was;
  if(!t||CHAT.test(t))return s;
  t=t.replace(/(\s)=\s*(?=\d)/g,"$1equals ").replace(/\bequal(?:s)?\s+to\b/gi,"equals").replace(/\b(?:is|are)\s+exactly\b/gi,"exactly").replace(/\bexactly\s+equals\b/gi,"equals");
  var core0=t;
  for(var guard=0;guard<4;guard++){was=t;
    t=t.replace(/^(?:(?:hey|hi|hello|hii+|ok|okay|so|um+|uh+|hmm+|well|alright|cosmos|please|pls|plz|kindly)\b[\s,.!:-]*)+(?=\S+\s+\S)/i,"");
    t=t.replace(/^(?:(?:can|could|would|will|may|might)\s+(?:you|u|i|we)|do you think (?:you )?can you|is it possible (?:for you )?to|i(?:'d| would) like (?:you )?to|i (?:want|need|wanna|would like) (?:you )?to|i wanna|i want you to|let me|help me)\s+(?:please\s+|pls\s+|just\s+|quickly\s+|kindly\s+|also\s+)*(?=\S+\s+\S|\S{4,})/i,"");
    t=t.replace(/^(?:tell me|let me know|i want to know|i'd like to know|i would like to know|i need to know|i wonder|i am curious|i'm curious|i was wondering|do you know|find out|figure out|check)\s+(?:if\s+|whether\s+)?(?=(?:what|who|whom|whose|which|how|where|when|why|is|are|was|were|does|do|did|has|have|can|will|the (?:total|sum|average|number|count|highest|lowest|top|bottom|max|min))\b)/i,"");
    t=t.replace(/^(?:show|give|get|tell)\s+me\s+(?:if\s+|whether\s+)?(?=(?:what|who|whom|whose|which|how|where|when|why|is|are|was|were|does|do|did|has|have)\b)/i,"");
    if(t===was)break}
  t=t.replace(/(?:[,\s]+(?:please|pls|plz|for me|if you can|if possible|quickly|right now|thanks|thank you|thx))+(?=[.!?]*$)/ig,"");
  if(!EDITV.test(t)){
    t=t.replace(/^(?:search(?: for)?|look(?: for| up)|lookup|locate)\s+(?=\S)/i,"find ");
    t=t.replace(/^(?:pull up|bring up|pull out|dig out|fetch|get me|bring me|let me see|i want to see|i'd like to see|i would like to see|put up|display for me|view)\s+(?=\S)/i,"show ");
    t=t.replace(/^see\s+(?=(?:all|the|every|everyone|everybody|only|me|girls|boys|[a-z]+\s+(?:from|in|with|who)))/i,"show ")}
  t=t.replace(/^(?:tally up|add up|sum up)\s+(?=\S)/i,"total ");
  /* names with a letter or letters: "whose name has an a", "names with sh in them" */
  var M;try{M=F.model()}catch(e){M=null}
  var lab=M&&M.label?M.label.name:"Name";
  t=t.replace(/(?:\b(?:employees?|students?|people|persons?|staff|members?|customers?|workers?|rows?|records?|kids?|children|candidates?|users?|clients?)\s+)?(?:\b(?:whose|with|having|that have|who have|where|which have|with a|with an)\s+)?\b(?:the\s+)?(?:names?)\s+(?:has|have|having|contains?|containing|includes?|including|with)\s+(?:the\s+)?(?:letters?\s+|an?\s+)?"?([a-z]{1,10})"?(?:\s+in\s+(?:it|them|the\s+name|their\s+names?))?(?=[\s?.!]*$)/i,function(m,x){return lab.toLowerCase()+" contains "+x});
  t=t.replace(/^(?:show|list|find|display|give)\s+(?:me\s+)?(?=\S+(?:\s+\S+)?\s+contains\s+\S+$)/i,"");
  if(t===core0&&t===s.replace(/\s+/g," ").trim())return s;
  return t||s}

N2.norm=function(q){
  var s=String(q==null?"":q);
  if(!s.trim()||s.trim()[0]==="/"||s.trim()[0]==="="||/["“”]/.test(s)||s.length>300)return q;
  var r;try{r=wording(numberWords(digitScale(s)))}catch(e){console.warn("COSMOS nl2",e);return q}
  return r||q};
B.pre.push(N2.norm);
(function(){var prev=window.__cxFix;
  window.__cxFix=function(q){
    if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return prev?prev(q):q;
    var s=N2.norm(q);return prev?prev(s):s}})();

/* ---------- (e) exact values ---------- */
var baseParse=F.parse;
F.parse=function(M,q){var P=baseParse(M,q),w=P.w;
  var N=M.cols.filter(function(c){return c.type==="num"});if(!N.length)return P;
  var money=F.col(M,/salary|pay|income|wage|fee/),marks=F.col(M,/mark|score/);
  for(var i=0;i<w.length;i++){
    if(P.used[i]||!/^(?:exactly|equals|equal)$/.test(w[i]))continue;
    var j=i+1;while(j<w.length&&/^(?:to|is|of|as)$/.test(w[j]))j++;
    if(j>=w.length||P.used[j]||!/^-?\d+(?:\.\d+)?$/.test(w[j]))continue;
    var c=null;
    for(var k=i-1;k>=Math.max(0,i-6)&&!c;k--){
      if(/^(?:earn|earns|earning|earned|earners|paid|pays|pay|salary|salaries|wage|wages|income)$/.test(w[k]))c=money;
      else if(/^(?:score|scored|scores|scoring|marks|mark)$/.test(w[k]))c=marks;
      else c=N.filter(function(x){return x.key===F.one(w[k])})[0]||null}
    if(!c){var m=P.cols.filter(function(x){return x.type==="num"});c=m[0]||(N.length===1?N[0]:null)}
    if(!c)continue;
    (function(c,a){P.conds.push({col:c,num:true,say:c.name+" is exactly "+F.fmt(a),f:function(r){return r.v[c.c].n===a}})})(c,+w[j]);
    for(var u=i;u<=j;u++)P.used[u]=true;
    /* the column word that pointed at it is spoken for */
    for(var k2=i-1;k2>=Math.max(0,i-6);k2--){if(/^(?:earn|earns|earning|earned|score|scored|scores|scoring|salary|marks|mark)$/.test(w[k2])||c.key===F.one(w[k2]))P.used[k2]=true}
  }
  return P};

/* ---------- (d) does anyone ... ---------- */
var EXIST=[
  /^(?:is|are) there (?:at least one |any\s*one |any\s*body |some\s*one |some\s*body |any |an? )?(.*)$/i,
  /^(?:does|do|did|has|have|can|will|would|could) (?:at least one |any\s*one |any\s*body |some\s*one |some\s*body |any |one of (?:them|us) |an? )(.*)$/i,
  /^(?:is|are|was|were) (?:any\s*one |any\s*body |some\s*one |some\s*body |any |at least one )(.*)$/i,
  /^(?:any\s*one|any\s*body|some\s*one|some\s*body|any)\s+(.+)$/i];
var NOTEXIST=/\b(?:duplicates?|duplicated|missing|blank|empty|trends?|outliers?|unusual|errors?|mistakes?|problems?|issues?|typos?|repeats?|formula|formulas)\b/i;
B.add(1,function(M,P,q){
  var s=String(q).replace(/[?!.]+$/,"").replace(/\s+/g," ").trim(),rest=null,i;
  if(F.editing(P))return;
  for(i=0;i<EXIST.length;i++){var m=EXIST[i].exec(s);if(m){rest=m[m.length-1];break}}
  if(rest==null||!rest.trim()||NOTEXIST.test(s))return;
  var P2=F.parse(M,rest);
  if(!P2.vals.length&&!P2.conds.length)return;
  if(P2.left(/^(?:have|has|had|having|with|who|whom|that|whose|which|get|gets|got|getting|score|scores|scored|scoring|earn|earns|earned|earning|live|lives|living|from|in|work|works|working|belong|belongs|belonging|come|comes|coming|exactly|equal|equals|to|is|are|was|were|than|also|there|any|at|least|one|marks?|points?|named|called|name|a|an|of|on|by|for|joined|join|joins)$/).length)return;
  var rows=F.filter(M,P2),why=F.why(P2);
  if(!rows.length)return "No — nobody matches "+why+" (I checked "+M.rows.length+" rows).";
  var shown=P2.cols.filter(function(c){return c!==M.label}).concat(P2.conds.map(function(c){return c.col})).filter(function(c,k,a){return c&&a.indexOf(c)===k});
  return "Yes — "+rows.length+(rows.length>1?" rows":" row")+" where "+why+":\n"+F.list(M,rows,shown)});

/* a condition said on its own: "salary equals 45000", "marks above 90 in IT" */
B.add(85,function(M,P,q){
  if(F.editing(P)||!P.conds.length)return;
  if(P.w.some(function(x,i){return!P.used[i]&&F.ops.some(function(o){return o[1].test(x)})}))return;
  if(P.left(/^(?:rows?|records?|entries|is|are|with|who|whose|that|only|having|have|has|where|earn|earns|earning|score|scored|scores|scoring|marks?|salary|exactly|equals?|to|of)$/).length)return;
  var rows=F.filter(M,P),why=F.why(P);if(!rows.length)return "No rows match "+why+".";
  var shown=P.conds.map(function(c){return c.col}).concat(P.cols).filter(function(c,k,a){return c&&c!==M.label&&a.indexOf(c)===k});
  return rows.length+(rows.length>1?" rows":" row")+" where "+why+":\n"+F.list(M,rows,shown)});

/* ---------- (g) plain talk ---------- */
var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function pad(n){return n<10?"0"+n:""+n}
function talk1(q){
  var s=String(q).toLowerCase().replace(/[’‘]/g,"'").replace(/[?!.,]+/g," ").replace(/\s+/g," ").trim(),d=new Date();
  if(/^(?:what(?:'s| is)? ?(?:the )?time(?: is it)?(?: now| right now)?|what time is it(?: now| right now)?|current time|time now|tell me the time|time please)$/.test(s)){
    var h=d.getHours(),ap=h>=12?"PM":"AM";return "It's "+((h%12)||12)+":"+pad(d.getMinutes())+" "+ap+" on "+DAYS[d.getDay()]+", "+d.getDate()+" "+MONTHS[d.getMonth()]+" "+d.getFullYear()+"."}
  if(/^(?:what(?:'s| is)? ?(?:the |today's |todays )?(?:date|day)(?: is it| today)?|today'?s date|todays date|what day is it(?: today)?|which day is it|today date|what is today)$/.test(s))
    return "Today is "+DAYS[d.getDay()]+", "+d.getDate()+" "+MONTHS[d.getMonth()]+" "+d.getFullYear()+"."}
function talk2(q){
  var s=String(q).toLowerCase().replace(/[’‘]/g,"'").replace(/[?!.,]+/g," ").replace(/\s+/g," ").trim();
  if(/^(?:how are you(?: doing| today)?|how r u|how's it going|hows it going|how do you do|what's up|whats up|sup)$/.test(s))return "Doing well, thanks — ready whenever you are. What would you like to know about your sheet?";
  var g=/^good (morning|afternoon|evening)(?: cosmos)?$/.exec(s);if(g)return "Good "+g[1]+"! What shall we look at in your sheet?";
  if(/^(?:bye|goodbye|good night|see you|see ya|cya|take care)(?: cosmos)?$/.test(s))return "Bye! I'll be here when you need your sheet again."}
B.add(0,function(M,P,q){return talk1(q)||talk2(q)});
try{if(window.CX&&CX.answers)CX.answers.unshift(function(q){return talk1(q)||talk2(q)||undefined})}catch(e){}

var prevRun=B.run;B.run=function(q){return prevRun.call(B,N2.norm(q))};
})();

/* script[258] #cosmos-nl2-step02 (orig L9867) */
/* COSMOS language step 2: pick the right column from everyday words (earners, cost, best, cheapest, oldest ...). Read only. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosHints)return;window.CosmosHints={version:1};
var ROLE={pay:[/salary|salaries|wage|income|ctc/,/\bpay\b/],price:[/price|mrp/,/\brate\b/,/cost|amount|fee/],cost:[/cost|expense|spend/,/price|mrp/,/amount|fee/,/salary|wage|ctc/],
 score:[/mark|score/,/rating|performance|point|percent|gpa/],age:[/\bage\b/],stock:[/stock/,/qty|quantity/],sold:[/sold|sales|revenue/]};
var HINTS=[[/^(earner|earners|earn|earns|earning|paid|richest)$/,"pay"],[/^(costliest|expensive|priciest|pricey|cheapest|cheap)$/,"price"],[/^(cost|costs|costing|spend|spends|spending|spent)$/,"cost"],
 [/^(oldest|eldest|youngest)$/,"age"],[/^(stock)$/,"stock"],[/^(seller|sellers|selling|sold|sells)$/,"sold"],
 [/^(best|worst|topper|toppers|performer|performers|performing|strongest|weakest|brightest)$/,"score"]];
var LOW=/^(lowest|least|less|worst|bottom|cheapest|cheap|youngest|weakest|poorest|fewest|smallest|minimum|min)$/;
var HIGH=/^(highest|most|more|best|top|richest|costliest|expensive|priciest|pricey|oldest|eldest|strongest|brightest|biggest|largest|maximum|max|topper|toppers)$/;
var OK=/^(who|which|what|whats|is|are|was|were|the|a|an|our|we|us|me|my|do|does|did|of|on|in|for|from|to|by|at|there|has|have|having|show|list|tell|give|find|name|names|person|people|employee|employees|student|students|staff|member|members|item|items|product|products|one|ones|guy|worker|workers|much|how|money|total|all|company|team|department|dept|city|live|lives|living|work|works|working|amongst|among|and|or|so|far|overall|i|it)$/;
function column(M,role){var n=M.cols.filter(function(c){return c.type==="num"}),out=[];ROLE[role].forEach(function(re){n.forEach(function(c){if(re.test(c.key)&&out.indexOf(c)<0)out.push(c)})});return out}
B.add(0.5,function(M,P,q){
  if(F.editing(P)||P.conds.length)return;
  var w=P.w,role=null,hint=null;
  HINTS.some(function(h){return w.some(function(x){if(h[0].test(x)){role=h[1];hint=x;return true}return false})});
  if(!role)return;
  var num=M.cols.filter(function(c){return c.type==="num"});if(!num.length)return;
  /* a column named outright always wins */
  var named=num.filter(function(c){return(" "+w.map(F.one).join(" ")+" ").indexOf(" "+c.key+" ")>=0});
  var spend=/^(spend|spends|spending|spent)$/.test(hint)||(role==="cost"&&w.indexOf("total")>=0);
  var low=w.some(function(x){return LOW.test(x)}),high=w.some(function(x){return HIGH.test(x)});
  if(!low&&!high&&!spend&&!/^(earner|earners|performer|performers|seller|sellers)$/.test(hint))return;
  var n=null,i;for(i=0;i<w.length;i++)if(/^\d+$/.test(w[i])&&!P.used[i]){if(n!==null||+w[i]<1)return;n=+w[i];P.used[i]=true}
  /* anything not understood: leave the question to the older rules */
  var strange=w.filter(function(x,k){return!P.used[k]&&!OK.test(x)&&!LOW.test(x)&&!HIGH.test(x)&&!HINTS.some(function(h){return h[0].test(x)})&&!named.some(function(c){return c.key.split(" ").indexOf(F.one(x))>=0})});
  if(strange.length)return;
  var found=named.length?named:column(M,role);
  if(!spend&&w.some(function(x){return /^(total|sum|combined)$/.test(x)}))return;
  if(!found.length){if(role!=="score"&&role!=="sold")return;
    return "I'm not sure which column shows that. Number columns here: "+num.map(function(c){return c.name}).join(", ")+". Try \""+(low?"lowest ":"highest ")+num[0].name+"\"."}
  var c=found[0],rows=F.filter(M,P).filter(function(r){return r.v[c.c].n!==null}),why=F.why(P),where=why?" where "+why:"";
  if(!rows.length)return "I found no "+c.name+" numbers"+where+".";
  if(spend&&!low&&!high){var sum=rows.reduce(function(a,r){return a+r.v[c.c].n},0);return "Total "+c.name+where+": "+F.fmt(sum)+" ("+rows.length+(rows.length>1?" rows":" row")+")."}
  var sorted=rows.slice().sort(function(a,b){return(low?1:-1)*(a.v[c.c].n-b.v[c.c].n)});
  var many=n!==null?n:/^(earners|performers|sellers|toppers)$/.test(hint)?3:1;
  var pick=many===1?sorted.filter(function(r){return r.v[c.c].n===sorted[0].v[c.c].n}):sorted.slice(0,many);
  var head=(low?"Lowest":"Highest")+" "+c.name+where;
  var note=!named.length&&found.length>1?"\n(You could also ask by "+found[1].name+".)":"";
  if(pick.length===1)return head+": "+F.say(M,pick[0])+" ("+F.fmt(pick[0].v[c.c].n)+")."+note;
  return head+(many===1?" (tie)":" — "+pick.length+" rows")+":\n"+F.list(M,pick,[c])+note});
})();

/* script[259] #cosmos-nl2-step03 (orig L9912) */
/* COSMOS language step 3: top-N averages and totals, rank inside a group, percentiles. Read only. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosTopN)return;window.CosmosTopN={version:1};
var LOW=/^(lowest|least|bottom|worst|cheapest|youngest|weakest|smallest|minimum)$/,HIGH=/^(highest|top|best|richest|oldest|costliest|priciest|strongest|biggest|largest|maximum)$/;
var HINT=[[/^(earner|earners|earn|earns|earning|paid|richest)$/,/salary|wage|income|ctc|\bpay\b/],[/^(cheapest|costliest|priciest|expensive)$/,/price|mrp|\brate\b|cost/],[/^(oldest|youngest)$/,/\bage\b/],[/^(performer|performers|topper|toppers)$/,/mark|score|rating|performance/]];
var OK=/^(who|which|what|whats|is|are|was|the|a|an|our|my|me|do|does|of|on|in|for|from|to|by|at|among|amongst|show|list|tell|give|find|get|name|names|person|people|employee|employees|student|students|staff|item|items|product|products|one|ones|and|their|his|her|where|stand|stands|i|it|department|dept|city|team)$/;
function ord(n){var t=n%100;return n+(t>10&&t<14?"th":["th","st","nd","rd"][n%10]||"th")}
B.add(0.4,function(M,P,q){
  if(F.editing(P)||P.conds.length)return;
  var w=P.w,has=function(re){return w.some(function(x){return re.test(x)})};
  var avg=has(/^(average|avg|mean)$/),sum=has(/^(total|sum|combined)$/),rank=has(/^(rank|ranked|ranking|stand|stands)$/),ptile=has(/^percentile$/),pct=has(/^percent$/),end=has(LOW)||has(HIGH);
  if(!(ptile||rank||(end&&(avg||sum||pct))))return;
  var num=M.cols.filter(function(c){return c.type==="num"});if(!num.length)return;
  var text=" "+w.map(F.one).join(" ")+" ",named=num.filter(function(c){return text.indexOf(" "+c.key+" ")>=0}),col=named[0];
  if(!col)HINT.some(function(h){if(!has(h[0]))return false;col=num.filter(function(c){return h[1].test(c.key)})[0];return true});
  if(!col&&num.length===1)col=num[0];
  var people=P.vals.filter(function(v){return v.col===M.label}),group={vals:P.vals.filter(function(v){return v.col!==M.label}),conds:[]};
  /* numbers: "top 3", "top 25 percent", "90th percentile", "ranked 2nd" */
  var nums=[],nth=null;w.forEach(function(x,i){if(P.used[i])return;var m=/^(\d+(?:\.\d+)?)(st|nd|rd|th)?$/.exec(x);if(m){P.used[i]=true;if(m[2])nth=+m[1];else nums.push(+m[1])}});
  var known=/^(average|avg|mean|total|sum|combined|rank|ranked|ranking|percentile|percent|everyone|all|overall)$/;
  if(w.some(function(x,i){return!P.used[i]&&!OK.test(x)&&!known.test(x)&&!LOW.test(x)&&!HIGH.test(x)&&!HINT.some(function(h){return h[0].test(x)})&&!named.some(function(c){return c.key.split(" ").indexOf(F.one(x))>=0})}))return;
  if(!col&&rank&&!group.vals.length)return;
  if(!col)return "By which column? Number columns here: "+num.map(function(c){return c.name}).join(", ")+".";
  var val=function(r){return r.v[col.c].n},low=has(LOW),why=F.why(group),where=why?" where "+why:"";
  var rows=F.filter(M,group).filter(function(r){return val(r)!==null});
  if(!rows.length)return "I found no "+col.name+" numbers"+where+".";
  var sorted=rows.slice().sort(function(a,b){return(low?1:-1)*(val(a)-val(b))});
  if(ptile&&!people.length){
    var p=nth!==null?nth:nums[0];if(p==null||p<0||p>100||nums.length>1)return;
    var a=rows.map(val).sort(function(x,y){return x-y}),h=(a.length-1)*p/100,k=Math.floor(h);
    return ord(p)+" percentile of "+col.name+where+": "+F.fmt(a[k]+(h-k)*((a[k+1]!==undefined?a[k+1]:a[k])-a[k]))+" (from "+a.length+" rows)."}
  if(rank||ptile){
    if(people.length===1){
      var name=people[0].v.toLowerCase(),me=sorted.filter(function(r){return r.v[M.label.c].t.toLowerCase()===name});
      if(!me.length)return people[0].v+" is not in the rows"+where+".";
      if(me.length>1)return me.length+" rows are named "+people[0].v+", so I can't tell which one you mean.";
      var x=val(me[0]),better=rows.filter(function(r){return low?val(r)<x:val(r)>x}).length,ties=rows.filter(function(r){return val(r)===x}).length-1;
      if(ptile){var under=rows.filter(function(r){return val(r)<x}).length,others=rows.length-1;
        return F.say(M,me[0])+" ("+col.name+" "+F.fmt(x)+")"+where+" is ahead of "+under+" of the other "+others+(others?" — "+Math.round(under/others*100)+"%":"")+"."}
      return F.say(M,me[0])+" is "+ord(better+1)+" of "+rows.length+" by "+col.name+where+" ("+F.fmt(x)+")"+(ties?", tied with "+ties+" more":"")+"."}
    if(people.length||nth===null)return;
    var hit=sorted.filter(function(r){return rows.filter(function(o){return low?val(o)<val(r):val(o)>val(r)}).length+1===nth});
    if(!hit.length)return "Nobody is exactly "+ord(nth)+" by "+col.name+where+" ("+rows.length+" rows, ties share a place).";
    return ord(nth)+(low?" lowest":"")+" by "+col.name+where+": "+hit.map(function(r){return F.say(M,r)+" ("+F.fmt(val(r))+")"}).join(", ")+"."}
  if(people.length||nums.length>1||nth!==null)return;
  var n=nums.length?nums[0]:null;
  if(n===null){if(has(/^(earners|performers|toppers)$/)||/(salarie|price|mark|score|rating|age)s\b/i.test(q))n=3;else return}
  if(pct){if(!(n>0&&n<=100))return;var cut=Math.max(1,Math.ceil(rows.length*n/100-1e-9)),edge=val(sorted[cut-1]);sorted=sorted.filter(function(r){return low?val(r)<=edge:val(r)>=edge})}
  else{if(!(n>=1&&n%1===0))return;sorted=sorted.slice(0,n)}
  var head=(low?"bottom ":"top ")+(pct?n+"% ("+sorted.length+(sorted.length>1?" rows)":" row)"):sorted.length)+" by "+col.name+where;
  var list=":\n"+F.list(M,sorted,[col]);
  if(!avg&&!sum)return head.charAt(0).toUpperCase()+head.slice(1)+list;
  var t=sorted.reduce(function(s,r){return s+val(r)},0);
  return (avg?"Average ":"Total ")+col.name+" of the "+head+": "+F.fmt(avg?t/sorted.length:t)+list});
})();

/* script[260] #cosmos-nl2-step04 (orig L9970) */
/* COSMOS language step 4: dates - tenure, age from birth date, first / latest, month, year and weekday questions. Read only. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosDates)return;window.CosmosDates={version:1};
var MON=["January","February","March","April","May","June","July","August","September","October","November","December"],DAY=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],DMY=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/;
function mk(y,m,d){var t=new Date(Date.UTC(y,m,d));return t.getUTCFullYear()===y&&t.getUTCMonth()===m&&t.getUTCDate()===d?t:null}
function idx(s){var m=String(s).slice(0,3).toLowerCase();for(var i=0;i<12;i++)if(MON[i].slice(0,3).toLowerCase()===m)return i;return -1}
function parse(t,us){var m;
  if(m=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(t))return mk(+m[1],m[2]-1,+m[3]);
  if(m=DMY.exec(t))return us?mk(+m[3],m[1]-1,+m[2]):mk(+m[3],m[2]-1,+m[1]);
  if((m=/^(\d{1,2})[ -]([A-Za-z]{3,9})[ ,-]+(\d{4})$/.exec(t))&&idx(m[2])>=0)return mk(+m[3],idx(m[2]),+m[1]);
  if((m=/^([A-Za-z]{3,9}) (\d{1,2}),? (\d{4})$/.exec(t))&&idx(m[1])>=0)return mk(+m[3],idx(m[1]),+m[2]);
  return null}
function dateCols(M){return M.cols.map(function(c){var all=M.rows.map(function(r){return r.v[c.c].t}).filter(Boolean),us=false,dm=false,sure=false;
    all.forEach(function(t){var m=DMY.exec(t);if(!m)return;dm=true;if(+m[2]>12){us=true;sure=true}if(+m[1]>12)sure=true});
    var ok=all.filter(function(t){return parse(t,us)}).length;
    return all.length&&ok/all.length>.7?{col:c,us:us,guess:dm&&!sure,get:function(r){return parse(r.v[c.c].t,us)}}:null}).filter(Boolean)}
function show(d){return d.getUTCDate()+" "+MON[d.getUTCMonth()]+" "+d.getUTCFullYear()}
function span(a,b){var m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()-(b.getUTCDate()<a.getUTCDate()?1:0);return m}
function words(m){var y=Math.floor(m/12),r=m%12,o=[];if(y)o.push(y+(y>1?" years":" year"));if(r)o.push(r+(r>1?" months":" month"));return o.join(" ")||"less than a month"}
var OK=/^(who|whom|which|what|whats|when|how|many|much|long|is|are|was|were|did|does|do|has|have|had|the|a|an|our|we|us|me|of|on|in|for|from|to|by|at|there|show|list|tell|give|find|count|number|name|names|person|people|employee|employees|student|students|staff|member|members|one|most|got|get|been|being|with|company|here|his|her|their|i|it|department|dept|city|team|during|day|week|weekday|month|year|years|date|dates|average|avg|old|age|since|and|all|everyone|more|than|over|less|under|above|below|at least)$/;
var TOPIC=/^(join|joins|joined|joining|joinee|joiner|joiners|hired|hire|hires|started|start|tenure|experience|experienced|service|serving|served|worked|working|born|birth|birthday|birthdays|dob|ordered|order|orders|sale|sales|sold|admitted|admission|month|weekday|year)$/;
var EXTRA=/^(first|last|latest|newest|recent|recently|earliest|longest|shortest|senior|junior|newcomer|oldest|youngest|busiest|busy|quietest|this|previous|past|sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|january|february|march|april|may|june|july|august|september|october|november|december)$/;
B.add(0.3,function(M,P,q){
  if(F.editing(P))return;
  var D=dateCols(M);if(!D.length)return;
  var w=P.w,text=" "+w.join(" ")+" ",has=function(re){return re.test(text)};
  var topic=has(/ (join\w*|hired?|hires|started|tenure|experience\w*|service|serving|born|birth\w*|dob|busiest|quietest|weekdays?|newest|newcomer|senior|junior) /)||has(/ (worked|working) /)&&has(/ (long|longest|years?) /)||has(/ (date|day|month) /)&&has(/ (join|order|sale|birth|busiest|most) /);
  var birth=has(/ (born|birth\w*|dob) /)||has(/ (old|age|oldest|youngest) /);
  var B1=D.filter(function(d){return /birth|dob|born/.test(d.col.key)}),B0=D.filter(function(d){return B1.indexOf(d)<0});
  if(has(/ (old|oldest|youngest) /)&&B1.length&&!M.cols.some(function(c){return /\bage\b/.test(c.key)}))topic=true;else if(has(/ (oldest|youngest) /))return;
  var mon=-1,wd=-1,year=null,i;
  w.forEach(function(x,k){var m=MON.map(function(n){return n.toLowerCase()}).indexOf(x);if(m>=0&&(x!=="may"||/^(in|during|of)$/.test(w[k-1]||"")))mon=m;
    var d=DAY.map(function(n){return n.toLowerCase()}).indexOf(x.replace(/s$/,""));if(d>=0)wd=d;if(/^(19|20)\d\d$/.test(x))year=+x});
  var rel=/ (this|last|previous|past) (year|month) /.exec(text);
  if((mon>=0||wd>=0||year!==null)&&has(/ (join\w*|hired|born|started|ordered|sold|admitted) /))topic=true;
  if(rel&&has(/ (join\w*|hired|born|started|ordered|sold) /))topic=true;
  if(!topic)return;
  var dur=/ (more than|over|above|at least|less than|under|below) (\d+) (years?|months?) /.exec(text);
  if(P.conds.length&&!dur)return;
  var pool=birth&&B1.length?B1:(B0.length?B0:D);
  var named=D.filter(function(d){return text.indexOf(" "+d.col.name.toLowerCase()+" ")>=0});
  if(named.length)pool=named;else if(pool.length>1){var pref=pool.filter(function(d){return has(/ (order\w*) /)?/order/.test(d.col.key):/join|hire|start|admi/.test(d.col.key)});if(pref.length)pool=pref}
  if(birth&&!B1.length&&!named.length)return;
  /* every word has to be understood */
  var colw={};D.forEach(function(d){d.col.key.split(" ").forEach(function(k){colw[k]=1})});
  if(w.some(function(x,k){return!P.used[k]&&!OK.test(x)&&!TOPIC.test(x)&&!EXTRA.test(x)&&!colw[F.one(x)]&&!/^\d+$/.test(x)}))return;
  if(pool.length>1)return "Which date do you mean: "+pool.map(function(d){return d.col.name}).join(" or ")+"? Put that column name in your question.";
  var d=pool[0],people=P.vals.filter(function(v){return v.col===M.label}),group={vals:P.vals.filter(function(v){return v.col!==M.label&&v.col!==d.col&&!v.neg||v.neg&&v.col!==d.col}),conds:[]},why=F.why(group),where=why?" where "+why:"";
  var now=new Date(),today=mk(now.getFullYear(),now.getMonth(),now.getDate()),name=d.col.name;
  var all=F.filter(M,group),rows=all.map(function(r){return{r:r,d:d.get(r)}}).filter(function(x){return x.d});
  if(!rows.length)return "I found no readable dates in "+name+where+".";
  var skipped=all.length-rows.length,note=(d.guess?"\n(I read "+name+" as day/month/year.)":"")+(skipped?"\n("+skipped+" rows have no readable "+name+" and are left out.)":"");
  var list=function(a){return a.slice(0,25).map(function(x){return"• "+F.say(M,x.r)+" — "+show(x.d)}).join("\n")+(a.length>25?"\n… and "+(a.length-25)+" more":"")};
  var isBirth=B1.indexOf(d)>=0;
  if(people.length){
    if(people.length>1||mon>=0||year!==null||rel)return;
    var me=rows.filter(function(x){return x.r.v[M.label.c].t.toLowerCase()===people[0].v.toLowerCase()});
    if(me.length!==1)return me.length?me.length+" rows are named "+people[0].v+", so I can't tell which one you mean.":people[0].v+" has no readable "+name+".";
    var x=me[0],head=people[0].v+" — "+name+": "+DAY[x.d.getUTCDay()]+", "+show(x.d);
    if(x.d>today)return head+" (in the future)."+note;
    return head+". "+(isBirth?"Age: "+Math.floor(span(x.d,today)/12)+".":words(span(x.d,today))+" up to today.")+note}
  var keep=rows,said=[];
  if(mon>=0){keep=keep.filter(function(x){return x.d.getUTCMonth()===mon});said.push("in "+MON[mon])}
  if(year!==null){var since=has(/ (since|after) /),before=has(/ before /);keep=keep.filter(function(x){var y=x.d.getUTCFullYear();return since?y>=year:before?y<year:y===year});said.push((since?"since ":before?"before ":"in ")+year)}
  if(wd>=0){keep=keep.filter(function(x){return x.d.getUTCDay()===wd});said.push("on a "+DAY[wd])}
  if(rel){var py=today.getUTCFullYear(),pm=today.getUTCMonth(),back=rel[1]==="this"?0:1;
    if(rel[2]==="year")py-=back;else{pm-=back;if(pm<0){pm=11;py--}}
    keep=keep.filter(function(x){return x.d.getUTCFullYear()===py&&(rel[2]==="year"||x.d.getUTCMonth()===pm)});said.push(rel[2]==="year"?"in "+py:"in "+MON[pm]+" "+py)}
  if(dur){var months=+dur[2]*(dur[3][0]==="y"?12:1),lt=/less|under|below/.test(dur[1]),inc=dur[1]==="at least";
    keep=keep.filter(function(x){var s=span(x.d,today);return lt?s<months:inc?s>=months:s>months||s===months&&x.d.getUTCDate()!==today.getUTCDate()});said.push("with "+dur[1]+" "+dur[2]+" "+dur[3]+(isBirth?" of age":" since "+name))}
  var tag=(said.length?" "+said.join(" "):"")+where;
  if(has(/ (busiest|quietest) /)||has(/ (which|what) (month|weekday|day|year) /)&&has(/ (most|least|fewest) /)){
    var unit=has(/ (weekday|day) /)?"weekday":has(/ year /)&&!has(/ month /)?"year":"month",low=has(/ (quietest|least|fewest) /),n={};
    keep.forEach(function(x){var k=unit==="weekday"?DAY[x.d.getUTCDay()]:unit==="year"?x.d.getUTCFullYear():MON[x.d.getUTCMonth()];n[k]=(n[k]||0)+1});
    var keys=Object.keys(n);if(!keys.length)return "No rows"+tag+".";
    var best=Math[low?"min":"max"].apply(Math,keys.map(function(k){return n[k]}));
    return (low?"Quietest ":"Busiest ")+unit+" by "+name+tag+": "+keys.filter(function(k){return n[k]===best}).join(", ")+" ("+best+(best>1?" rows":" row")+(unit==="month"?", all years together":"")+")."+(low?" Only "+unit+"s with at least one row are counted.":"")+note}
  if(has(/ (average|avg) /)){if(!has(/ (tenure|experience|service|age) /))return;var avg=keep.reduce(function(s,x){return s+span(x.d,today)},0)/(keep.length||1);
    return keep.length?"Average "+(isBirth?"age":"time since "+name)+tag+": "+words(Math.round(avg))+" ("+keep.length+" rows)."+note:"No rows"+tag+"."}
  var early=has(/ (first|earliest|longest|senior) /)||isBirth&&has(/ oldest /)||has(/ most experienced /),late=has(/ (latest|newest|recent|recently|shortest|junior|newcomer) /)||isBirth&&has(/ youngest /)||has(/ joined last /)&&!rel;
  if(early||late){if(!keep.length)return "No rows"+tag+".";
    var s=keep.slice().sort(function(a,b){return early?a.d-b.d:b.d-a.d}),top=s.filter(function(x){return+x.d===+s[0].d});
    return (early?"Earliest ":"Latest ")+name+tag+":\n"+list(top)+note}
  if(said.length){if(has(/ (how many|count|number of) /))return keep.length+" of "+rows.length+" rows"+tag+"."+note;
    return keep.length?keep.length+(keep.length>1?" rows ":" row ")+tag.trim()+":\n"+list(keep)+note:"Nobody"+tag+"."+note}
  if(has(/ (tenure|experience|service) /))return "Time since "+name+where+":\n"+keep.slice().sort(function(a,b){return a.d-b.d}).slice(0,25).map(function(x){return"• "+F.say(M,x.r)+" — "+words(span(x.d,today))}).join("\n")+note});
})();

/* script[261] #cosmos-nl2-step05 (orig L10060) */
/* COSMOS language step 5: "same as", "closest to" and duplicates. Read only. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosSame)return;window.CosmosSame={version:1};
function val(r,c){var y=r.v[c.c];return y.n!==null?F.fmt(y.n):y.t}
function low(r,c){var y=r.v[c.c];return y.n!==null?"#"+y.n:y.t.toLowerCase()}
function groups(rows,c){var g={},o=[];rows.forEach(function(r){if(!r.v[c.c].t)return;var k="="+low(r,c);if(!g[k]){g[k]=[];o.push(k)}g[k].push(r)});return o.map(function(k){return g[k]}).filter(function(a){return a.length>1})}
B.add(0.3,function(M,P,q){
  if(F.editing(P))return;
  var t=" "+P.w.join(" ")+" ",dup=/ (duplicates?|duplicated|repeated|repeats?|twice|more than once) /.test(t),
    same=/ (same|similar|share|shares|sharing|matching) /.test(t),close=/ (closest|nearest|similar|close) /.test(t);
  if(!dup&&!same&&!close)return;
  var L=M.label,who=P.vals.filter(function(v){return v.col===L&&!v.neg})[0];
  var me=who&&M.rows.filter(function(r){return r.v[L.c].t.toLowerCase()===who.v.toLowerCase()})[0];
  var cols=P.cols.filter(function(c){return c!==L}),others={vals:P.vals.filter(function(v){return v.col!==L}),conds:[]},rows=F.filter(M,others);
  var num=M.cols.filter(function(c){return c.type==="num"});
  if(close){
    var col=cols.filter(function(c){return c.type==="num"})[0]||(num.length===1?num[0]:null);
    var nums=P.w.filter(function(x){return /^\d+(\.\d+)?$/.test(x)});
    var target=me&&col?me.v[col.c].n:(nums.length?+nums[0]:null);
    if(!col&&(me||nums.length)&&num.length)return "Closest by which column: "+num.map(function(c){return c.name}).join(", ")+"?";
    if(col&&target!==null){
      var near=rows.filter(function(r){return r!==me&&r.v[col.c].n!==null}).sort(function(a,b){return Math.abs(a.v[col.c].n-target)-Math.abs(b.v[col.c].n-target)});
      if(!near.length)return "No other rows to compare.";
      return "Closest "+col.name+" to "+(me?F.say(M,me)+" ("+F.fmt(target)+")":F.fmt(target))+":\n"+F.list(M,near.slice(0,3),[col]);
    }
  }
  if(me&&same){
    if(!cols.length)return "Same what as "+F.say(M,me)+"? Try: "+M.cols.filter(function(c){return c!==L}).map(function(c){return "same "+c.name}).join(", ")+".";
    var c=cols[0],hit=rows.filter(function(r){return r!==me&&low(r,c)===low(me,c)});
    return hit.length?hit.length+" with the same "+c.name+" as "+F.say(M,me)+" ("+val(me,c)+"):\n"+F.list(M,hit,[c]):"No one else has the same "+c.name+" as "+F.say(M,me)+" ("+val(me,c)+").";
  }
  if(!dup&&!same)return;
  var list=cols.length?cols:[L];
  if(!cols.length&&/ rows? | records? | entr(y|ies) /.test(t)){
    var seen={},n=[];rows.forEach(function(r){var k="="+M.cols.map(function(c){return low(r,c)}).join("|");if(seen[k])n.push("row "+r.r+" repeats row "+seen[k]);else seen[k]=r.r});
    return n.length?n.length+" duplicate row(s):\n• "+n.join("\n• "):"No fully duplicate rows.";
  }
  var c2=list[0],g=groups(rows,c2);
  if(!g.length)return "No repeated "+c2.name+" values.";
  return "Repeated "+c2.name+":\n"+g.slice(0,20).map(function(a){return "• "+val(a[0],c2)+" ("+a.length+"): "+(c2===L?"rows "+a.map(function(r){return r.r}).join(", "):a.map(function(r){return F.say(M,r)}).join(", "))}).join("\n");
});
})();

/* script[262] #cosmos-nl2-step06 (orig L10105) */
/* COSMOS language step 6: charts in plain words. Builds a "Chart data" sheet and a chart; one Ctrl+Z removes the data sheet. */
(function(){
"use strict";
var B=window.CB,F=B&&B.F;if(!F||window.CosmosCharts)return;window.CosmosCharts={version:1};
var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ID=/\b(s ?no|serial|roll|id|phone)\b/;
B.add(0.2,function(M,P,q){
  var t=" "+P.w.join(" ")+" ";
  if(!/ (chart|graph|plot|pie|donut|doughnut|visuali[sz]e|visually|diagram|trend|bars) /.test(t)||/ (delete|remove|clear|change|resize|move|colou?r|rename|formula) /.test(t))return;
  var A=window.AmiyoApp,L=M.label;
  var num=M.cols.filter(function(c){return c.type==="num"&&!ID.test(c.key)}),named=P.cols.filter(function(c){return num.indexOf(c)>=0});
  if(named.length>1)return; /* several value columns: the older chart rules handle that */
  var type=/ (pie|share|breakdown|proportion|distribution|split) /.test(t)?"pie":/ (donut|doughnut) /.test(t)?"doughnut":/ area /.test(t)?"area":/ (line|trend|over time|monthly|month wise) /.test(t)?"line":/ bar /.test(t)?"bar":"column";
  var agg=/ (average|avg|mean) /.test(t)?"Average":/ (how many|count|number of|headcount) /.test(t)?"Count":"Total";
  var by=P.cols.filter(function(c){return c.type==="text"&&c!==L})[0],date=M.cols.filter(function(c){return c.type==="date"})[0];
  var month=date&&/ (month|monthly|trend|over time) /.test(t),year=date&&/ (year|yearly) /.test(t);
  var v=named[0];
  if(agg!=="Count"&&!v){
    if(/ (earn\w*|paid|pay) /.test(t))v=num.filter(function(c){return /salary|wage|income|pay/.test(c.key)})[0];
    if(!v&&(by||month||year)&&/ (people|employees|students|staff|rows) /.test(t))agg="Count";
    else if(!v&&num.length===1)v=num[0];
    if(!v&&agg!=="Count")return num.length?"Which column should I chart: "+num.map(function(c){return c.name}).join(", ")+"?":"There are no number columns to chart. Try “count by "+(by?by.name:L.name)+" chart”.";
  }
  if(agg==="Count"&&!by&&!month&&!year)return;
  var key=(month||year)?date:(by||L),g={},order=[];
  F.filter(M,P).forEach(function(r){var y=r.v[key.c],k,s,lab;
    if(month||year){if(y.d===null)return;var d=new Date(y.d);s=d.getUTCFullYear()*12+(year?0:d.getUTCMonth());lab=year?String(d.getUTCFullYear()):MON[d.getUTCMonth()]+" "+d.getUTCFullYear();k="="+s}
    else{if(!y.t)return;k="="+y.t.toLowerCase();lab=y.t}
    var x=agg==="Count"?1:r.v[v.c].n;if(x===null)return;
    if(!g[k]){g[k]={lab:lab,s:s,sum:0,n:0};order.push(g[k])}g[k].sum+=x;g[k].n++});
  if(!order.length)return "No rows to chart.";
  order.forEach(function(o){o.val=+(agg==="Average"?o.sum/o.n:o.sum).toFixed(2)});
  var top=/ (top|bottom) (\d+) /.exec(t);
  if(month||year)order.sort(function(a,b){return a.s-b.s});
  else if(top||/ (sorted|highest|descending|biggest) /.test(t))order.sort(function(a,b){return top&&top[1]==="bottom"?a.val-b.val:b.val-a.val});
  if(top)order=order.slice(0,+top[2]);
  var yname=agg==="Count"?"Count":(by||month||year||agg==="Average"?agg+" ":"")+v.name;
  var keyName=month?"Month":year?"Year":key.name,title=yname+" by "+keyName;
  var name="Chart data",i=1;while(A.workbook.sheets[name])name="Chart data "+(++i);
  var stacks=A.stacks(),before=A.snapshot(),snap=JSON.parse(before),wb=snap.sheets?snap:snap.workbook,sh=JSON.parse(JSON.stringify(wb.sheets[M.sheet])),cells={};
  [[keyName,yname]].concat(order.map(function(o){return[o.lab,o.val]})).forEach(function(row,r){row.forEach(function(x,c){cells["AB"[c]+(r+1)]={raw:String(x),fmt:{},numfmt:"general"}})});
  sh.cells=cells;sh.colWidths={};sh.rowHeights={};if(sh.name)sh.name=name;wb.sheets[name]=sh;wb.order.push(name);wb.active=name;
  A.restore(JSON.stringify(snap));A.setStacks(stacks);if(window.DX)window.DX.undo(before);A.scheduleSave();
  var res=A.chart.create({type:type,range:"A1:B"+(order.length+1),title:title});
  if(res&&res.error)return "I could not make the chart: "+res.error;
  return "Made a "+type+" chart of "+title+" on a new “"+name+"” sheet.\n"+order.slice(0,10).map(function(o){return "• "+o.lab+": "+F.fmt(o.val)}).join("\n");
});
})();

/* script[263] #cosmos-range-step01 (orig L10154) */
(function(){
"use strict";
/* number ranges in one column: "change si no 1 to 20 to 1 to 10", "make serial no 1 to 50", "renumber sl no from 101 to 120" */
if(!window.__cxFirst||window.CosmosRange)return;
var SERIAL=/^(?:s|si|sl|sr|serial) ?(?:no|number)?s?$/,D="\\s*(?:to|till|until|-|–)\\s*";
var TWO=new RegExp("^(.+?)\\s+(?:from\\s+)?(\\d+)"+D+"(\\d+)\\s+(?:to|into|as|with)\\s+(?:only\\s+)?(\\d+)"+D+"(\\d+)$","i");
var ONE=new RegExp("^(.+?)\\s+(?:(to|as|from|with)\\s+)?(?:only\\s+)?(\\d+)"+D+"(\\d+)$","i");
function nrm(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function raw(c){return c&&c.raw!=null?String(c.raw).trim():""}
function same(a,b){return a===b||(SERIAL.test(a)&&SERIAL.test(b))}
var SN="((?:s|si|sl|sr|serial)[ .]*(?:no|number)?s?\\.?)",R="(\\d+"+D+"\\d+(?:\\s+(?:to|into|as|with)\\s+\\d+"+D+"\\d+)?)";
function reword(q){
  var s=String(q||"").trim().replace(/[.!?]+$/,"").replace(/^(?:please|can you|could you|kindly)\s+/i,"").replace(/\s+(?:only|please)$/i,""),m;
  if(m=new RegExp("^(change|make|set|update|renumber|fill)\\s+"+R+"\\s+(?:in|of|for)\\s+(?:the\\s+)?(.+)$","i").exec(s))return m[1]+" "+m[3]+" "+m[2];
  if(m=new RegExp("^"+SN+"\\s+(?:from\\s+)?"+R+"$","i").exec(s))return"make "+m[1]+" "+m[2];
  if(m=new RegExp("^(?:keep|show only)\\s+(?:only\\s+)?"+SN+"\\s+(?:from\\s+)?"+R+"$","i").exec(s))return"make "+m[1]+" "+m[2];
  if(m=new RegExp("^(?:make|set|change|keep|fill|limit|reduce|add)\\s+(?:the\\s+)?(?:only\\s+)?"+SN+"\\s+(?:only\\s+)?(?:up ?to|till|until)\\s+(\\d+)$","i").exec(s))return"make "+m[1]+" 1 to "+m[2];
  if(m=new RegExp("^(?:keep|make|add|give me)\\s+(?:only\\s+)?(\\d+)\\s+"+SN+"$","i").exec(s))return"make "+m[2]+" 1 to "+m[1];
  if(m=new RegExp("^number\\s+(?:the\\s+)?rows\\s+(?:from\\s+)?"+R+"$","i").exec(s))return"make si no "+m[1];
  return s}
function answer(q){
  q=reword(q);
  var v=/^(?:please\s+|can you\s+|could you\s+)?(change|make|set|update|renumber|number|reset|fill|edit)\s+(?:the\s+)?(.+?)[.!?]*$/i.exec(String(q||"").trim());
  if(!v)return null;
  var m=TWO.exec(v[2]),old=null,name,x,y;
  if(m){name=m[1];old=[+m[2],+m[3]];x=+m[4];y=+m[5]}
  else{m=ONE.exec(v[2]);if(!m||(!m[2]&&/^(change|set|update|edit)$/i.test(v[1])))return null;name=m[1];x=+m[3];y=+m[4]}
  name=nrm(name).replace(/ (?:column|col|numbering)$/,"");
  var A=window.AmiyoApp,C=window.DX.sheet().cells,head=null,bot=0;
  Object.keys(C).forEach(function(id){if(!raw(C[id]))return;var p=window.DX.parse(id);if(!p)return;bot=Math.max(bot,p.r);
    if(same(name,nrm(raw(C[id])))&&(!head||p.r<head.r))head={r:p.r,c:p.c,text:raw(C[id])}});
  if(!head)return null;
  var len=Math.abs(y-x)+1,step=y>=x?1:-1;
  if(len>5000)return"That is "+len+" numbers. I can write up to 5000 at a time, so I changed nothing.";
  function id(r){return window.DX.ref(head.c,0).slice(0,-1)+(r+1)}
  var stale=[],r;
  for(r=head.r+1;r<=bot;r++){var t=raw(C[id(r)]);if(/^-?\d+$/.test(t)&&(!old||(+t>=Math.min(old[0],old[1])&&+t<=Math.max(old[0],old[1]))))stale.push(r)}
  var seq=[];
  for(r=head.r+1;r<=bot;r++){var u=raw(C[id(r)]);if(u)seq.push(u)}
  if(!SERIAL.test(name)&&!/^(?:roll(?: (?:no|number))?|id)s?$/.test(name)&&seq.length)return null;
  if(old&&!stale.length)return"I found no numbers from "+old[0]+" to "+old[1]+" under “"+head.text+"”, so I changed nothing.";
  var start=old?stale[0]:head.r+1,end=start+len-1,next={};
  stale.forEach(function(row){next[row]=""});
  for(r=start;r<=end;r++){if(raw(C[id(r)])&&next[r]===undefined)return"Cell "+id(r)+" already holds something else, so I changed nothing.";next[r]=String(x+step*(r-start))}
  var rows=Object.keys(next).map(Number).filter(function(row){return raw(C[id(row)])!==next[row]});
  if(!rows.length)return head.text+" already runs from "+x+" to "+y+".";
  var P=A.protect;
  if(P&&P.state&&P.state()&&rows.some(function(row){return P.isLocked(id(row))}))return"Some of those cells are locked, so I changed nothing.";
  var stacks=A.stacks(),before=A.snapshot();
  A.grow(Math.max(end,bot)+1,head.c+1);C=window.DX.sheet().cells;
  rows.forEach(function(row){var k=id(row);if(!C[k])C[k]={raw:"",fmt:{},numfmt:"general"};C[k].raw=next[row]});
  A.setStacks(stacks);window.DX.undo(before);
  var cleared=rows.filter(function(row){return next[row]===""}).length;
  return"Done! "+head.text+" now runs from "+x+" to "+y+" ("+id(start)+" to "+id(end)+")."+(cleared?" I cleared "+cleared+" extra number(s) in that column only; no rows or other columns were deleted.":"")+"\nPress Ctrl+Z to undo.";
}
window.__cxFirst.unshift(function(q){try{return answer(q)}catch(e){console.warn("COSMOS range",e);return null}});
window.CosmosRange={answer:answer};
})();

;try{if(window.AmiyoApp&&window.AmiyoApp.renderAll)window.AmiyoApp.renderAll()}catch(e){}window.__deferDone=performance.now();
