/* === COSMOS Extra Commands, NLU, Voice, Streaming & Chat Enhancements === */

/* script[184] #cosmos-step1 (orig L6003) */
(function(){var A=AmiyoApp,i=document.getElementById("aiPromptInput"),box=document.getElementById("chatMessages");
var C=window.CX={i:i,box:box,last:[]};
C.say=function(who,text){var b=document.createElement("div");b.className=who==="You"?"chat-bubble user":"chat-bubble amiyo";var m=document.createElement("div");m.className="chat-bubble-meta";m.textContent=who;var t=document.createElement("div");t.style.whiteSpace="pre-wrap";t.textContent=text;b.append(m,t);box.appendChild(b);box.scrollTop=box.scrollHeight};
C.answers=[function(q){var m=q.match(/^\s*(?:what(?:'s| is)?\s+)?(?:the\s+)?(sum|total|average|avg|min|max|count)\s+(?:of\s+)?(?:column\s+)?([a-z]{1,2})\s*\??$/i);if(!m)return;var col=m[2].toUpperCase(),n=[],k=m[1].toLowerCase(),cells=A.workbook.sheets[A.workbook.active].cells;Object.keys(cells).forEach(function(id){if(id.replace(/\d+/,"")!==col||cells[id].raw==="")return;var v=A.value(id);if(v!==""&&v!=null&&!isNaN(Number(v)))n.push(Number(v))});if(!n.length)return"Column "+col+" has no numbers.";var s=n.reduce(function(a,b){return a+b},0),r=k==="sum"||k==="total"?s:k==="min"?Math.min.apply(0,n):k==="max"?Math.max.apply(0,n):k==="count"?n.length:s/n.length;return k+" of column "+col+" = "+(+r.toPrecision(12))+" ("+n.length+" numbers)"},
function(q){var m=q.match(/^\s*what(?:'s| is)(?: in)?\s+([a-z]{1,2}\d+)\s*\??$/i);if(!m)return;var id=m[1].toUpperCase(),raw=String(A.raw(id)||"");return raw===""?id+" is empty.":id+" = "+A.text(id)+(raw.charAt(0)==="="?"  (formula "+raw+")":"")}];
C.run=function(e){var q=i.value.trim();if(!q)return false;C.last.push(q);for(var n=0;n<C.answers.length;n++){var r=C.answers[n](q);if(r){e.preventDefault();e.stopImmediatePropagation();C.say("You",q);C.say("COSMOS",r);i.value="";return true}}return false};
addEventListener("keydown",function(e){if(e.target===i&&e.key==="Enter"&&!e.shiftKey)C.run(e)},true);
addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#btnAiExecute"))C.run(e)},true);})();

/* script[185] #cosmos-step2 (orig L6011) */
(function(){CX.answers.push(function(q){if(/^\/?help$/i.test(q))return"Try:\n• sum of B (also average, min, max, count)\n• what is in A2?\n• Up arrow: previous question\nOther text is treated as a sheet command."});})();

/* script[186] #cosmos-step3 (orig L6012) */
(function(){var at=null;CX.i.addEventListener("keydown",function(e){var L=CX.last;if((e.key!=="ArrowUp"&&e.key!=="ArrowDown")||!L.length||(CX.i.value&&CX.i.value!==L[at]))return;e.preventDefault();at=!CX.i.value?L.length-1:Math.max(0,Math.min(L.length-1,at+(e.key==="ArrowUp"?-1:1)));CX.i.value=L[at]});})();

/* script[187] #cosmos-step4 (orig L6013) */
(function(){var b=document.getElementById("btnAiExecute"),p=document.getElementById("amiyoChatPanel"),_lo="";function s(){var o=CX.i.value.trim()?"1":".45";if(o!==_lo){_lo=o;b.style.opacity=o}}CX.i.addEventListener("input",s);CX.i.addEventListener("keyup",s);document.addEventListener("click",function(e){if(p&&e.target&&!p.contains(e.target))return;setTimeout(s,0)});s();})();

/* script[188] #cosmos-step5 (orig L6014) */
(function(){var H={Chat:"Ask about your sheet, or type /help",Agent:"Describe a multi-step task for the agent…",Formula:"Describe the formula you need…",Analyze:"What should I analyze?",Build:"What should I build?"};Object.keys(H).forEach(function(k){document.getElementById("itab"+k).addEventListener("click",function(){CX.i.placeholder=H[k];var m=document.getElementById("chatModeSelect");if(k==="Agent"){m.value="agent";m.dispatchEvent(new Event("change"));CX.i.focus()}else if(k==="Chat"&&m.value==="agent"){m.value="edit";m.dispatchEvent(new Event("change"))}})});})();

/* script[189] #cosmos-step6 (orig L6015) */
(function(){document.getElementById("btnVoiceInput").addEventListener("click",function(){var ok=window.SpeechRecognition||window.webkitSpeechRecognition;window.showAmiyoToast&&showAmiyoToast(ok?"🎤 Voice input: allow the microphone, then speak.":"Voice input is not supported in this browser.",ok?"info":"error")});})();

/* script[190] #cosmos-step7 (orig L6016) */
(function(){function add(b){if(!b.classList||!b.classList.contains("chat-bubble")||b.classList.contains("user")||b.querySelector(".cx-copy"))return;var c=document.createElement("button");c.type="button";c.className="cx-copy";c.textContent="⧉ Copy";c.style.cssText="margin-top:6px;font-size:11px;background:none;border:1px solid currentColor;border-radius:6px;color:inherit;opacity:.6;cursor:pointer;padding:3px 8px";c.onclick=function(){var x=b.cloneNode(true);x.querySelectorAll("button,.chat-bubble-meta").forEach(function(n){n.remove()});navigator.clipboard.writeText(x.textContent.trim()).then(function(){c.textContent="✓ Copied"},function(){c.textContent="Copy blocked"})};b.appendChild(c)}
new MutationObserver(function(l){l.forEach(function(m){m.addedNodes.forEach(add)})}).observe(CX.box,{childList:true});})();

/* script[191] #cosmos-step8 (orig L6018) */
(function(){var T={btnChatDockLeft:"Dock left",btnChatDockRight:"Dock right",btnChatFloat:"Float panel",btnChatFullscreen:"Fullscreen (Esc to exit)",btnChatCollapse:"Close panel",btnNewChat:"Start a new chat",btnChatHistoryList:"Chat history",btnOpenAuditLog:"Audit log",btnChatSettingsModal:"Settings",btnAttachFile:"Attach a file",btnVoiceInput:"Voice input",btnAiExecute:"Send (Enter)"};Object.keys(T).forEach(function(k){var e=document.getElementById(k);e.title=T[k];e.setAttribute("aria-label",T[k])});})();

/* script[192] #cosmos-step9 (orig L6019) */
(function(){var s=document.createElement("style");s.textContent="#amiyoChatPanel *{scrollbar-width:thin;scrollbar-color:rgba(168,85,247,.55) transparent}";document.head.appendChild(s);})();

/* script[193] #cosmos-step10 (orig L6020) */
(function(){addEventListener("keydown",function(e){var p=document.getElementById("amiyoChatPanel");if(e.key==="Escape"&&p.classList.contains("fullscreen")){e.stopPropagation();document.getElementById("btnChatFullscreen").click()}},true);})();

/* script[194] #cosmos-note (orig L6021) */
(function(){var N='I am not AI. I am a rule-based algorithm that only does lightweight work. For better results, connect with Codex, Claude Code or OpenCode.';var w=document.getElementById("chatWelcomeBubble"),m=w&&w.querySelector(".chat-bubble-meta");if(m){var n=m.nextSibling,keep=w.querySelector('[class*="suggest"]');while(n&&!(n.nodeType===1&&/SMART SUGGESTIONS/i.test(n.textContent))){var x=n.nextSibling;n.remove();n=x}var p=document.createElement("div");p.textContent="Hello! "+N;m.after(p)}
var i=document.getElementById("aiPromptInput"),b=i.parentElement,f=document.createElement("div");f.textContent="Rule-based, not AI. For bigger tasks use Codex, Claude Code or OpenCode.";f.style.cssText="font-size:11px;line-height:1.35;opacity:.75;padding:4px 12px";b.before(f)})();

/* script[195] #more-step1 (orig L6023) */
(function(){var A=AmiyoApp;CX.answers.push(function(q){if(!/^analyze this sheet$/i.test(q))return;var C=DX.sheet().cells,col={},err=0,rows={},n=0;Object.keys(C).forEach(function(id){if(C[id].raw===""||C[id].raw==null)return;var p=DX.parse(id),t=String(A.text(id)),v=A.value(id);n++;rows[p.r]=1;if(t.charAt(0)==="#"){err++;return}if(v!==""&&v!=null&&!isNaN(Number(v)))(col[p.c]=col[p.c]||[]).push(Number(v))});if(!n)return"The sheet is empty.";var o=[n+" filled cells in "+Object.keys(rows).length+" rows. Formula errors: "+err+"."];Object.keys(col).forEach(function(c){var a=col[c],s=a.reduce(function(x,y){return x+y},0);o.push("Column "+DX.ref(+c,0).slice(0,-1)+": "+a.length+" numbers, sum "+(+s.toPrecision(12))+", avg "+(+(s/a.length).toPrecision(6))+", min "+Math.min.apply(0,a)+", max "+Math.max.apply(0,a))});return o.join("\n")});addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".sug-chip");if(!c)return;var q=c.getAttribute("data-cmd")||"";if(!/^(analyze this sheet|clean this dataset|create a dashboard from this workbook)$/i.test(q))return;e.preventDefault();e.stopImmediatePropagation();CX.i.value=q;CX.run({preventDefault:function(){},stopImmediatePropagation:function(){}})},true);})();

/* script[196] #more-step2 (orig L6024) */
(function(){CX.answers.push(function(q){if(!/^clean this dataset$/i.test(q))return;var A=AmiyoApp,before=A.snapshot(),C=DX.sheet().cells,n=0;Object.keys(C).forEach(function(id){var r=C[id].raw;if(typeof r!=="string"||r.charAt(0)==="=")return;var t=r.replace(/\s+/g," ").trim();if(t!==r&&!(A.protect&&A.protect.state()&&A.protect.isLocked(id))){C[id].raw=t;n++}});if(!n)return"No extra spaces found. To remove repeated rows, use Data › Remove Dups.";DX.undo(before);return"Removed extra spaces in "+n+" cell(s). Ctrl+Z undoes it. To remove repeated rows, use Data › Remove Dups."});})();

/* script[197] #more-step3 (orig L6025) */
(function(){CX.answers.push(function(q){if(!/^create a dashboard from this workbook$/i.test(q))return;setTimeout(function(){document.getElementById("mDataAnalysis").click()},50);return"Opened Data Analysis Studio with statistics and charts for this sheet."});})();

/* script[198] #more-step4 (orig L6026) */
(function(){var m=document.getElementById("debugModal");DX.on("#btnReviewDebug",function(){setTimeout(function(){m.style.display="flex"},30)});DX.on("#btnDebugClose,#debugModalClose",function(){m.style.display="none";m.classList.remove("active")});addEventListener("keydown",function(e){if(e.key==="Escape"){m.style.display="none";m.classList.remove("active")}},true);})();

/* script[199] #cosmos-unknown (orig L6027) */
(function(){
/* sum of Qty: turn a header name into its column letter */
var o=CX.answers[0];CX.answers[0]=function(q){var m=q.match(/^(.*?\b(?:sum|total|average|avg|min|max|count)\s+(?:of\s+)?)(.+?)\s*\??$/i);if(m){var C=DX.sheet().cells,k=Object.keys(C).find(function(id){return /^[A-Z]+1$/.test(id)&&String(C[id].raw).trim().toLowerCase()===m[2].toLowerCase()});if(k)q=m[1]+k.slice(0,-1)}return o(q)};
function fix(b){if(!b||!/AMBIGUOUS/.test(b.textContent))return;var meta=b.querySelector(".chat-bubble-meta"),p=document.createElement("div");p.style.whiteSpace="pre-wrap";p.textContent=window.CXunk?CXunk():"I did not understand that. Try /help";[].slice.call(b.childNodes).forEach(function(n){if(n!==meta)n.remove()});b.appendChild(p)}
new MutationObserver(function(l){l.forEach(function(m){var n=m.target.nodeType===1?m.target:m.target.parentElement;fix(n&&n.closest(".chat-bubble"));m.addedNodes.forEach(function(a){if(a.classList&&a.classList.contains("chat-bubble"))fix(a)})})}).observe(CX.box,{childList:true,subtree:true});
})();

/* script[200] #cosmos-more-answers (orig L6033) */
(function(){var A=AmiyoApp;
function cells(){return DX.sheet().cells}
function filled(k){var c=cells()[k];return c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function data(){var rows={},cols={};Object.keys(cells()).forEach(function(k){if(!filled(k))return;var p=DX.parse(k);rows[p.r]=1;cols[p.c]=1});return{rows:Object.keys(rows).map(Number).sort(function(a,b){return a-b}),cols:Object.keys(cols).map(Number).sort(function(a,b){return a-b})}}
function head(c){return filled(L(c)+"1")?String(A.text(L(c)+"1")):L(c)}
function colOf(n){n=n.trim().toLowerCase().replace(/^column\s+/,"");var h=data().cols.find(function(c){return head(c).toLowerCase()===n});if(h!==undefined)return h;var p=/^[a-z]{1,2}$/.test(n)&&DX.parse(n+"1");return p?p.c:undefined}
function body(c){return data().rows.filter(function(r){return r>0&&filled(L(c)+(r+1))}).map(function(r){return{r:r,t:String(A.text(L(c)+(r+1))),v:A.value(L(c)+(r+1))}})}
function nums(c){return body(c).filter(function(x){return x.v!==""&&x.v!=null&&!isNaN(Number(x.v))})}
var list=[
function(q){if(/^\/?help$/i.test(q))return"Ask me:\n• sum / average / median / min / max / count of Qty\n• highest Qty, lowest Qty\n• count Pen in Item\n• unique values in Item\n• find Pen\n• how many rows, list columns\n• what is in A2?\n• 25*4, 20% of 500\n• today's date"},

function(q){if(/^(what(?:'s| is)? )?(today'?s? )?(date|time)( today| now)?\??$/i.test(q))return new Date().toLocaleString()},
function(q){var m=q.match(/^(?:what(?:'s| is)\s+)?([\d.]+)\s*%\s*of\s*([\d.]+)\s*\??$/i);if(m)return m[1]+"% of "+m[2]+" = "+(+(m[1]*m[2]/100).toPrecision(12));var e=q.replace(/^(what(?:'s| is)|calculate)\s+/i,"").replace(/[=?\s]+$/,"");if(!/^[\d\s.+\-*\/()]+$/.test(e)||!/\d\s*[+\-*\/]/.test(e)||/\*\*|\/\//.test(e))return;try{var r=Function("return("+e+")")();return isFinite(r)?e+" = "+(+r.toPrecision(12)):"That cannot be divided by zero."}catch(x){}},
function(q){if(!/^how many (rows|columns)\b.*$/i.test(q))return;var d=data();return d.rows.length+" filled rows (including headings) and "+d.cols.length+" filled columns."},
function(q){if(!/^(list|show|what are)( the)? (columns|headers|headings)\??$/i.test(q))return;var d=data();return d.cols.length?d.cols.map(function(c){return L(c)+": "+head(c)}).join("\n"):"The sheet is empty."},
function(q){var m=q.match(/^(?:what is the |which is the )?(highest|largest|lowest|smallest|median)(?: of| in)?\s+(.+?)\s*\??$/i);if(!m)return;var c=colOf(m[2]);if(c===undefined)return;var n=nums(c).sort(function(a,b){return a.v-b.v});if(!n.length)return head(c)+" has no numbers.";if(/median/i.test(m[1])){var h=n.length>>1;return"median of "+head(c)+" = "+(n.length%2?+n[h].v:(+n[h-1].v+ +n[h].v)/2)}var x=/high|larg/i.test(m[1])?n[n.length-1]:n[0],name=c!==0&&filled("A"+(x.r+1))?" ("+A.text("A"+(x.r+1))+")":"";return m[1].toLowerCase()+" "+head(c)+" = "+x.t+" in "+L(c)+(x.r+1)+name},
function(q){var m=q.match(/^unique(?: values)?(?: in| of)?\s+(.+?)\s*\??$/i);if(!m)return;var c=colOf(m[1]);if(c===undefined)return;var s=Array.from(new Set(body(c).map(function(x){return x.t})));return s.length+" unique value(s): "+s.slice(0,30).join(", ")},
function(q){var m=q.match(/^(?:count|how many)\s+(.+?)\s+in\s+(.+?)\s*\??$/i);if(!m)return;var c=colOf(m[2]);if(c===undefined)return;var w=m[1].toLowerCase(),n=body(c).filter(function(x){return x.t.trim().toLowerCase()===w}).length;return'"'+m[1]+'" appears '+n+" time(s) in "+head(c)+"."},
function(q){var m=q.match(/^(?:find|search(?: for)?|where is)\s+(.+?)\s*\??$/i);if(!m||/formula error/i.test(m[1]))return;var w=m[1].toLowerCase(),hit=Object.keys(cells()).filter(function(k){return filled(k)&&String(A.text(k)).toLowerCase().indexOf(w)>=0});if(!hit.length)return'"'+m[1]+'" was not found on this sheet.';A.select(hit[0]);return"Found in "+hit.slice(0,15).join(", ")+". Selected "+hit[0]+"."}];
CX.answers.unshift.apply(CX.answers,list);
})();

/* script[201] #cosmos-nlu-step1 (orig L6055) */
(function(){var A=AmiyoApp;
/* COSMOS step 1: natural-language layer. Rewrites a loosely worded question into a form the existing rules know, then retries them. */
var ST="sum|total|average|avg|min|max|count|median|highest|largest|lowest|smallest";
var KW="sum total average median highest lowest largest smallest minimum maximum unique count find search columns column headers header rows calculate".split(" ");
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function norm(w){w=String(w).toLowerCase().replace(/[^a-z0-9]+/g," ").trim();return w.replace(/ies$/,"y").replace(/([^s])s$/,"$1")}
function heads(){var C=DX.sheet().cells,o=[];Object.keys(C).forEach(function(id){if(/^[A-Z]+1$/.test(id)&&C[id].raw!==""&&C[id].raw!=null){var t=String(A.text(id)).trim();if(t&&isNaN(Number(t)))o.push(t)}});return o.sort(function(a,b){return b.length-a.length})}
function typos(t){var hs=heads().map(norm),w=t.split(" ");for(var i=0;i<Math.min(w.length,4);i++){var x=w[i].toLowerCase().replace(/[^a-z]/g,"");if(x.length<4||KW.indexOf(x)>=0||hs.indexOf(norm(x))>=0)continue;var b=null;KW.forEach(function(k){if(k.length>=4&&lev(x,k)<=1)b=k});if(b)w[i]=b}return w.join(" ")}
/* swap header-like words for the exact header, parked as a placeholder so later rewrites cannot damage it */
function hdrs(t,park){var hs=heads(),w=t.split(" ");hs.forEach(function(h,k){var hn=norm(h),n=hn.split(" ").length,tol=hn.length>=6?2:hn.length>=4?1:0;for(var i=0;i+n<=w.length;i++){var seg=w.slice(i,i+n).join(" "),sn=norm(seg);if(!sn||/^zzhdr/.test(seg))continue;var ok=sn===hn||(tol&&KW.indexOf(sn)<0&&!new RegExp("^("+ST+")$").test(sn)&&Math.abs(sn.length-hn.length)<=tol&&lev(sn,hn)<=tol);if(ok){park.push(h);w.splice(i,n,"zzhdr"+(park.length-1)+"zz")}}});return w.join(" ")}
var FIL=[/^(?:hey|hi|hello|ok|okay|so|well|cosmos|amiyo)\b[,!:]?\s*/i,/^(?:please|kindly|pls|plz)\b,?\s*/i,/^(?:can|could|would|will|shall)\s+(?:you|u)(?:\s+(?:please|pls|kindly))?\s*/i,/^i(?:\s+(?:want|need|would like|wanna)|'d like)(?:\s+you)?(?:\s+to)?(?:\s+know)?\s*/i,/^(?:do you know|let me know|tell me|show me|give me|find out|figure out|work out|calculate|compute|get me|get|check|display|see)\s+(?:about\s+)?/i,/^(?:me|for me)\s+/i];
var SYN=[[/\bwhat'?s\b/gi,"what is"],[/\bhow much (?:is|are)\b/gi,"what is"],[/\bmean\b/gi,"average"],[/\bmaximum\b/gi,"max"],[/\bminimum\b/gi,"min"],[/\b(?:biggest|greatest|most expensive)\b/gi,"highest"],[/\b(?:cheapest|least expensive)\b/gi,"lowest"],[/\b(?:summation|sum total|grand total|overall total|total (?:amount|value)|totals)\b/gi,"total"],[/\b(?:add(?:s|ing)? up|sum up)\b/gi,"sum"],[/\b(?:number of|no\.? of|count of)\b/gi,"count"],[/\b(?:appears?|exists?|occurs?|shows? up|(?:are|is) (?:present|listed|available|there))\s+in\b/gi,"in"],[/\b(?:distinct|different)\b/gi,"unique"],[/\bpercent\b/gi,"%"]];
var SR=new RegExp("^(?:what is |what are )?(?:the )?("+ST+")\\s+(?:value |values |amount |number |numbers )?(?:of|for|in|across|from|on)?\\s*(?:all |the |every |each )*(.+?)\\s*(?:column|field|col|values?|numbers?|entries|figures|amounts?|data)?$","i");
function shape(t){var m,T=/(?:this|the|my)\s+(?:sheet|data|dataset|table|worksheet|workbook)/.source;
if(new RegExp("^(?:analy[sz]e|summari[sz]e|overview of|summary of|insights? (?:from|on|about))\\s+"+T+"$","i").test(t))return"analyze this sheet";
if(new RegExp("^(?:clean(?: up)?|tidy(?: up)?|trim|fix (?:the )?spaces in)\\s+"+T+"$","i").test(t))return"clean this dataset";
if(new RegExp("^(?:make|build|create|generate)\\s+(?:me\\s+)?(?:a\\s+)?dashboard(?:\\s+(?:from|of|for)\\s+"+T+")?$","i").test(t))return"create a dashboard from this workbook";
if(m=t.match(/^how many times (?:does |do |is |are )?(.+?) in (.+)$/i))return"count "+m[1]+" in "+m[2];
if(m=t.match(/^(?:how many|count)\s+(.+?)\s+(?:are|is|do|does)\s+(?:there\s+)?in\s+(.+)$/i))return"count "+m[1]+" in "+m[2];
if(/^(?:how many|count)\s+(?:of\s+)?(?:the\s+)?(?:rows|records|entries|lines)(?: are there| do i have| are in (?:this|the) sheet| in total)?$/i.test(t))return"how many rows";
if(/^(?:how many|count)\s+(?:of\s+)?(?:the\s+)?(?:columns|fields)(?: are there| do i have| are in (?:this|the) sheet| in total)?$/i.test(t))return"how many columns";
if(/^(?:what )?(?:time is it|is the (?:current )?time|(?:is )?(?:the )?(?:current |local )?time(?: now| right now)?)$/i.test(t))return"what is time now";
if(/^(?:what )?(?:day|date) is (?:it|today)$|^(?:what is )?(?:the )?(?:today'?s |current |todays )?date(?: today| now)?$/i.test(t))return"what is date today";
if(/^(?:what |which )?(?:are )?(?:the )?(?:columns?|headers?|headings?|fields)(?: do (?:i|we) have| are there| exist| are in (?:this|the) sheet| available)?$/i.test(t))return"list columns";
if(m=t.match(/^(?:what is |what are |list |show )?(?:all )?(?:the )?unique(?: values)?(?: of| in| from| for)?\s+(.+)$/i))return"unique values in "+m[1].replace(/\s*(?:column|field)$/i,"");
if(m=t.match(/^what is (?:in|inside) (?:cell )?([a-z]{1,2}\d+)$/i)||t.match(/^(?:what is )?(?:the )?(?:value|contents?|text|data)\s+(?:of|in|at)\s+(?:cell\s+)?([a-z]{1,2}\d+)$/i)||t.match(/^what does (?:cell )?([a-z]{1,2}\d+) (?:contain|say|have|hold|show|equal)$/i))return"what is in "+m[1];
if(m=t.match(/^where (?:can i find )?(.+?) (?:is|are)(?: located)?$/i))return"find "+m[1];
if(m=t.match(/^(?:where (?:is|are|can i find)|look(?:ing)? for|locate|search|seek|find me|is there (?:a |an |any )?|do i have (?:a |an |any )?|does (?:a |an |any )?)\s*(.+?)(?: exist| anywhere)?(?: (?:on|in) (?:this|the) (?:sheet|workbook|table))?$/i))return"find "+m[1];
var u=t.replace(/\bmultiplied by\b|\btimes\b|×/gi,"*").replace(/\bplus\b|\badded to\b/gi,"+").replace(/\bminus\b|\bsubtracted by\b/gi,"-").replace(/\bdivided by\b|\bover\b|÷/gi,"/").replace(/(\d)\s*x\s*(?=\d)/gi,"$1*").replace(/(\d),(?=\d{3}\b)/g,"$1");
if(u!==t&&/^(?:what is )?[\d\s.+\-*\/()]+$/i.test(u))return u;
if(m=t.match(SR)){var s=m[1].toLowerCase();if(!(s==="count"&&/ in /i.test(m[2])))return s+" of "+m[2]}
if((m=t.match(new RegExp("^(.+?)\\s+("+ST+")$","i")))&&!/^(?:what|how|count|find|list|show)\b/i.test(m[1]))return m[2].toLowerCase()+" of "+m[1].replace(/^(?:the|all)\s+/i,"");
return t}
function core(q){var t=q.trim().replace(/[?!.,;:]+$/,"").replace(/\s+/g," "),ch=1;if(!t)return"";
while(ch){ch=0;FIL.forEach(function(r){var u=t.replace(r,"");if(u!==t){t=u;ch=1}})}
t=t.replace(/\s*,?\s*(?:please|pls|thanks|thank you|for me)$/i,"");if(!t)return"";
var park=[];t=typos(t);t=hdrs(t,park);SYN.forEach(function(p){t=t.replace(p[0],p[1])});t=shape(t);
return t.replace(/zzhdr(\d+)zz/g,function(_,k){return park[+k]})}
CX.core=core;
var early=function(q){return/^how many times\b/i.test(q)&&retry(q)};
function retry(q){var c=core(q);if(!c||c===q)return;var L=CX.answers.filter(function(f){return f!==me&&f!==early});for(var n=0;n<L.length;n++){var r=L[n](c);if(r){var same=c.toLowerCase()===q.trim().replace(/[?!.\s]+$/,"").toLowerCase();return same?r:r+"\n\u21b3 understood as: "+c}}}
var me=retry;
CX.answers.push(me);CX.answers.unshift(early);
CX.answers.unshift(function(q){if(/^\/?help$/i.test(q))return"Ask me in your own words:\n\u2022 what is the total / average / median / highest / lowest of Qty\n\u2022 Qty total, mean of Price, biggest Price\n\u2022 how many Pen are in Item\n\u2022 list the different items\n\u2022 what columns do I have, how many records\n\u2022 where is Pen, is there any Pen\n\u2022 value of A2, what does A2 contain\n\u2022 12 times 4, 20 percent of 500\n\u2022 please clean this dataset, analyze this sheet\nPolite words and small spelling mistakes are fine."});
})();

/* script[202] #cosmos-live-step2 (orig L6101) */
(function(){var A=AmiyoApp,R="[A-Za-z]{1,3}\\d{1,6}",SEL="(?:this cell|the selected cell|selected cell|current cell|the current cell|here)";
var T="(?:"+SEL+"|(?:the )?(?:selection|selected (?:cells?|range)|this range)|"+R+"(?::"+R+")?)";
/* COSMOS step 2: sees the live sheet (name, used range, selection) and can change it, with one-step Undo */
function C(){return DX.sheet().cells}
function fil(id){var c=C()[id];return!!c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function used(){var r1=1e9,r2=-1,c1=1e9,c2=-1;Object.keys(C()).forEach(function(id){if(!fil(id))return;var p=DX.parse(id);if(!p)return;r1=Math.min(r1,p.r);r2=Math.max(r2,p.r);c1=Math.min(c1,p.c);c2=Math.max(c2,p.c)});return r2<0?null:{r1:r1,r2:r2,c1:c1,c2:c2}}
function num(id){var v=A.value(id);return v!==""&&v!=null&&String(v).trim()!==""&&!isNaN(Number(v))?Number(v):null}
function locked(id){return A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)}
function cl(q){return q.trim().replace(/^(?:hey |hi |ok |okay )?(?:cosmos|amiyo)?[, ]*/i,"").replace(/^(?:please|kindly|pls)\s+/i,"").replace(/^(?:can|could|would|will) you\s+(?:please\s+)?/i,"").replace(/\s+(?:please|pls|for me)$/i,"").replace(/[.!?]+$/,"").trim()}
function cellsOf(a){var m=/^(\w+):(\w+)$/.exec(a),p,q;if(!m){p=DX.parse(a);return p?[DX.ref(p.c,p.r)]:null}p=DX.parse(m[1]);q=DX.parse(m[2]);if(!p||!q)return null;var o=[];for(var r=Math.min(p.r,q.r);r<=Math.max(p.r,q.r);r++)for(var c=Math.min(p.c,q.c);c<=Math.max(p.c,q.c);c++)o.push(DX.ref(c,r));return o}
function target(a){a=a.trim();if(new RegExp("^"+SEL+"$","i").test(a))return[A.selected];if(/^(?:the )?(?:selection|selected (?:cells?|range)|this range)$/i.test(a)){var r=A.range;return cellsOf(r[0]+":"+r[1])}return cellsOf(a.toUpperCase())}
function pill(t){var e=document.getElementById("ctxLastAction");if(e)e.textContent=t}
/* write many cells as ONE undo step; returns an error string or {n, old} */
function apply(ids,val){if(!ids||!ids.length)return"I could not tell which cells you mean.";if(ids.length>5000)return"That is too many cells at once (limit 5000). Try a smaller range.";var mr=0,mc=0,lim=A.limits,k;
for(k=0;k<ids.length;k++){var p=DX.parse(ids[k]);mr=Math.max(mr,p.r);mc=Math.max(mc,p.c);if(locked(ids[k]))return ids[k]+" is locked by sheet protection. Unprotect it first."}
if(mr>=lim.maxRows||mc>=lim.maxCols)return"That is outside the sheet limit ("+lim.maxRows+" rows, "+lim.maxCols+" columns).";
var before=A.snapshot();if(mr>=A.numRows)A.grow(mr+1-A.numRows,0,true);if(mc>=A.numCols)A.grow(0,mc+1-A.numCols,true);if(mr>=A.numRows||mc>=A.numCols)return"The sheet cannot grow that far.";
var Cs=C(),n=0,old;ids.forEach(function(id,i){var v=val(id,i),c=Cs[id]||(Cs[id]={raw:"",fmt:{},numfmt:"general"});if(String(c.raw)===String(v))return;if(!n)old=c.raw;c.raw=v;n++});
if(!n)return"Nothing changed. Those cells already hold that.";DX.undo(before);pill("COSMOS edit");return{n:n,old:old}}
function shown(id){return String(A.text(id))}
function clean(v){v=v.trim().replace(/[.]+$/,function(m){return/\d\.$/.test(v)?"":m});v=v.replace(/^["'\u201c\u2018](.*)["'\u201d\u2019]$/,"$1");return/^(?:blank|empty|nothing)$/i.test(v)?"":v}
var FMT=/^(?:bold|italic|underlined?|red|blue|green|yellow|orange|black|white|currency|percent|percentage|date|text|number|centre|center|left|right|wrap|hidden|visible)$/i;
function rel(v,first,id){if(v.charAt(0)!=="="||id===first)return v;var a=DX.parse(first),b=DX.parse(id);return A.shiftFormula(v,b.c-a.c,b.r-a.r)}
function doSet(tg,v){var ids=target(tg);if(!ids)return;if(FMT.test(v))return;v=clean(v);var first=ids[0],r=apply(ids,function(id){return rel(v,first,id)});if(typeof r==="string")return r;
return ids.length===1?"Set "+ids[0]+" to "+(v===""?"blank":v)+(r.old!==""&&r.old!=null?" (was "+r.old+")":"")+". Ctrl+Z undoes it.":"Filled "+r.n+" cell(s) in "+ids[0]+":"+ids[ids.length-1]+" with "+(v===""?"blank":v)+". Ctrl+Z undoes it."}
var H=[];
H.push(function(q){q=cl(q);var m=q.match(new RegExp("^(?:set|change|update|make|write|put|enter|type|replace|edit|fill)\\s+(?:the\\s+)?(?:(?:value|contents?|text)\\s+(?:of|in)\\s+)?(?:cells?\\s+)?("+T+")\\s+(?:to|as|with|=|into|equal to)\\s+(.+)$","i"));if(m)return doSet(m[1],m[2])});
H.push(function(q){q=cl(q);var m=q.match(new RegExp("^(?:put|write|enter|type|insert|place)\\s+(.+?)\\s+(?:in|into|at|on|to|in cell)\\s+(?:cell\\s+)?("+T+")$","i"));if(m)return doSet(m[2],m[1])});
H.push(function(q){q=cl(q);var m=q.match(new RegExp("^(?:clear|delete|erase|empty|remove|wipe)\\s+(?:the\\s+)?(?:(?:contents?|values?|data|text)\\s+(?:of|in)\\s+)?(?:cells?\\s+)?("+T+")$","i"));if(!m)return;var ids=target(m[1]);if(!ids)return;var r=apply(ids,function(){return""});return typeof r==="string"?r:"Cleared "+r.n+" cell(s) in "+ids[0]+(ids.length>1?":"+ids[ids.length-1]:"")+". Ctrl+Z undoes it."});
H.push(function(q){q=cl(q);var m=q.match(/^(?:add|append|insert)\s+(?:a\s+)?(?:new\s+)?(?:row|record|entry)\s*(?:with|:|=|of)?\s*(.+)$/i);if(!m)return;var u=used();if(!u)return"The sheet is empty. Type headings first, then add rows.";var parts=m[1].split(/\s*[,;\t]\s*/).map(clean),hd={},ids=[],vals=[],kv=parts.every(function(p){return/^[^=:]+?\s*[=:]\s*.+$/.test(p)});
for(var c=u.c1;c<=u.c2;c++)if(fil(L(c)+(u.r1+1)))hd[String(A.text(L(c)+(u.r1+1))).trim().toLowerCase()]=c;
var row=u.r2+1;if(kv){for(var i=0;i<parts.length;i++){var k=/^([^=:]+?)\s*[=:]\s*(.+)$/.exec(parts[i]);if(hd[k[1].trim().toLowerCase()]===undefined)return"I could not find a column called \""+k[1].trim()+"\". Columns: "+Object.keys(hd).join(", ");ids.push(DX.ref(hd[k[1].trim().toLowerCase()],row));vals.push(k[2])}}
else parts.forEach(function(p,i){ids.push(DX.ref(u.c1+i,row));vals.push(p)});var r=apply(ids,function(id,i){return vals[i]});return typeof r==="string"?r:"Added a row at row "+(row+1)+" ("+vals.join(", ")+"). Ctrl+Z undoes it."});
H.push(function(q){q=cl(q);var m=q.match(/^(?:add|put|insert|write|create|make)\s+(?:a\s+|the\s+)?(total|sum|average|avg)s?(?:\s+row)?(?:\s+(?:of|for))?\s*(?:the\s+)?(.*?)(?:\s+(?:column|col))?(?:\s+(?:at\s+the\s+|at\s+|in\s+the\s+|to\s+the\s+)?(?:bottom|end|below))?$/i);if(!m)return;var u=used();if(!u)return"The sheet is empty.";var avg=/^a/i.test(m[1]),fn=avg?"AVERAGE":"SUM",want=m[2].trim().toLowerCase(),cols=[];
var hd=fil("A1")||true;for(var c=u.c1;c<=u.c2;c++){var h=String(A.text(L(c)+(u.r1+1))).trim(),isH=h!==""&&isNaN(Number(h)),st=u.r1+(isH?1:0),last=-1,cnt=0,bot=-1;for(var r=st;r<=u.r2;r++){var id=L(c)+(r+1);if(fil(id)){bot=r;if(/^=(?:SUM|AVERAGE)\(/i.test(String(C()[id].raw)))continue;last=r;if(num(id)!==null)cnt++}}if(cnt<2||cnt<(last-st+1)*.6)continue;if(want&&want!==h.toLowerCase()&&want!==L(c).toLowerCase())continue;cols.push({c:c,st:st,last:last,bot:bot})}
if(!cols.length)return want?"I could not find a numeric column called \""+m[2].trim()+"\".":"I could not find a column of numbers to "+(avg?"average":"total")+".";
var ids=[],vals={},msg=[];cols.forEach(function(x){var t=L(x.c)+(x.bot+2);if(fil(t))return;ids.push(t);vals[t]="="+fn+"("+L(x.c)+(x.st+1)+":"+L(x.c)+(x.last+1)+")"});if(!ids.length)return"The cells below those columns are not empty, so I did not overwrite them.";
var lab=L(u.c1)+(cols[0].bot+2);if(!fil(lab)&&!vals[lab]&&!cols.some(function(x){return x.c===u.c1})){ids.push(lab);vals[lab]=avg?"Average":"Total"}
var r=apply(ids,function(id){return vals[id]});if(typeof r==="string")return r;ids.forEach(function(id){if(vals[id].charAt(0)==="=")msg.push(id+" "+vals[id]+" = "+shown(id))});return"Added "+(avg?"average":"total")+": "+msg.join(", ")+". Ctrl+Z undoes it."});
/* live view */
function colKind(c,u){var n=0,t=0;for(var r=u.r1+1;r<=u.r2;r++){var id=L(c)+(r+1);if(!fil(id))continue;t++;if(num(id)!==null)n++}return t&&n>=t*.8?"numbers":"text"}
function describe(){var u=used(),W=A.workbook,names=Object.keys(W.sheets),o=['Sheet "'+W.active+'" ('+(names.indexOf(W.active)+1)+" of "+names.length+")."];
if(!u)o[0]+=" It is empty.";else{o[0]+=" Data "+L(u.c1)+(u.r1+1)+":"+L(u.c2)+(u.r2+1)+" ("+(u.r2-u.r1+1)+" rows x "+(u.c2-u.c1+1)+" columns).";var cs=[];for(var c=u.c1;c<=u.c2;c++){var h=String(A.text(L(c)+(u.r1+1))).trim();cs.push(L(c)+" "+(h&&isNaN(Number(h))?h:"(no heading)")+" ("+colKind(c,u)+")")}o.push("Columns: "+cs.join(", ")+".");var f=0,e=0;Object.keys(C()).forEach(function(id){if(!fil(id))return;if(String(C()[id].raw).charAt(0)==="=")f++;if(String(A.text(id)).charAt(0)==="#")e++});o.push("Formulas: "+f+". Errors: "+e+".")}
var g=A.range,ids=cellsOf(g[0]+":"+g[1]),nn=ids.map(num).filter(function(x){return x!==null});if(ids.length===1)o.splice(1,0,"Selected: "+A.selected+(fil(A.selected)?" = "+shown(A.selected):" (empty)")+".");else o.splice(1,0,"Selected: "+g[0]+":"+g[1]+" ("+ids.length+" cells"+(nn.length?", "+nn.length+" numbers, sum "+(+nn.reduce(function(a,b){return a+b},0).toPrecision(12)):"")+").");return o.join("\n")}
H.push(function(q){q=cl(q);if(/^(?:what (?:do )?(?:you|u) see|what am i (?:looking at|working on|doing)|(?:describe|summari[sz]e|explain|read|scan|look at) (?:this|the|my|current)?\s*(?:sheet|page|data|table)|what(?:'s| is) (?:on )?(?:this|the|my|current) (?:sheet|page|screen)|(?:sheet|page) (?:info|summary|overview)|where am i|what(?:'s| is) selected)$/i.test(q))return describe()});
H.push(function(q){q=cl(q);if(/^what(?:'s| is)(?: in| inside)? (?:this|the selected|the current|my selected) cell$/i.test(q)){var id=A.selected,raw=String(A.raw(id)==null?"":A.raw(id));return raw===""?id+" is empty.":id+" = "+shown(id)+(raw.charAt(0)==="="?"  (formula "+raw+")":"")}});
H.push(function(q){q=cl(q);var m=q.match(/^(?:what(?:'s| is) )?(?:the )?(sum|total|average|avg|min|max|count|median)\s+(?:of\s+)?(?:the\s+)?(?:selection|selected(?: cells| range)?|this range|what i(?:'ve)? selected|highlighted(?: cells)?)$/i);if(!m)return;var g=A.range,n=cellsOf(g[0]+":"+g[1]).map(num).filter(function(x){return x!==null});if(!n.length)return"The selection has no numbers.";var k=m[1].toLowerCase(),s=n.reduce(function(a,b){return a+b},0),r;if(k==="median"){n.sort(function(a,b){return a-b});var h=n.length>>1;r=n.length%2?n[h]:(n[h-1]+n[h])/2}else r=/^(?:sum|total)$/.test(k)?s:k==="min"?Math.min.apply(0,n):k==="max"?Math.max.apply(0,n):k==="count"?n.length:s/n.length;return k+" of "+g[0]+":"+g[1]+" = "+(+r.toPrecision(12))+" ("+n.length+" numbers)"});
H.push(function(q){if(/^\/?help$/i.test(q))return"Ask me in your own words:\n\u2022 what do you see / describe this sheet / what is selected\n\u2022 total / average / median / highest / lowest of Qty\n\u2022 total of the selection\n\u2022 how many Pen are in Item, list the different items\n\u2022 set B2 to 10, put Hello in A1, set this cell to 5\n\u2022 fill C2:C6 with 0, clear B2:B5\n\u2022 add row Pen, 5, 2.5 or add row Item=Pen, Qty=5\n\u2022 add a total of Qty at the bottom\n\u2022 where is Pen, value of A2, 12 times 4, 20 percent of 500\n\u2022 please clean this dataset, analyze this sheet\nEvery change is one Ctrl+Z."});
CX.answers.unshift.apply(CX.answers,H);
/* live "Data" pill in the I can see card */
(function(){var f=document.getElementById("ctxFormulasCount"),p=f&&f.parentElement;if(!p||document.getElementById("ctxDataRange"))return;var d=document.createElement("div");d.className=p.className;d.innerHTML='Data: <b id="ctxDataRange">-</b>';p.after(d);var b=d.querySelector("b");function _updCtxRange(){var cc=document.getElementById("chatContextCard");if(!cc||getComputedStyle(cc).display==="none")return;try{var u=used();var t=u?L(u.c1)+(u.r1+1)+":"+L(u.c2)+(u.r2+1):"empty";if(b.textContent!==t)b.textContent=t}catch(e){}}_updCtxRange()})();
})();

/* script[203] #cosmos-cond-step3 (orig L6155) */
(function(){var A=AmiyoApp;
/* COSMOS step 3: conditions ("where Qty > 3"), groups ("per Item") and top/bottom N */
function C(){return DX.sheet().cells}
function fil(id){var c=C()[id];return!!c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function num(id){var v=A.value(id);return v!==""&&v!=null&&String(v).trim()!==""&&!isNaN(Number(v))?Number(v):null}
function used(){var r1=1e9,r2=-1,c1=1e9,c2=-1;Object.keys(C()).forEach(function(id){if(!fil(id))return;var p=DX.parse(id);if(!p)return;r1=Math.min(r1,p.r);r2=Math.max(r2,p.r);c1=Math.min(c1,p.c);c2=Math.max(c2,p.c)});return r2<0?null:{r1:r1,r2:r2,c1:c1,c2:c2}}
function cl(q){return q.trim().replace(/^(?:hey |hi |ok |okay )?(?:cosmos|amiyo)?[, ]*/i,"").replace(/^(?:please|kindly|pls)\s+/i,"").replace(/^(?:can|could|would|will) you\s+(?:please\s+)?/i,"").replace(/\s+(?:please|pls|for me)$/i,"").replace(/[.!?]+$/,"").trim()}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function norm(w){w=String(w).toLowerCase().replace(/[^a-z0-9]+/g," ").trim();return w.replace(/ies$/,"y").replace(/([^s])s$/,"$1")}
var _zmCache={};function model(){var sh=A.workbook.active,cc=C(),dv=window.__amiyoDataVer||0,ckLen=Object.keys(cc).length,ce=_zmCache[sh];if(ce&&ce.cc===cc&&ce.ver===dv&&ce.len===ckLen)return ce.res;var u=used();if(!u){_zmCache[sh]={cc:cc,ver:dv,len:ckLen,res:null};return null}var H=[],c;for(c=u.c1;c<=u.c2;c++){var h=String(A.text(L(c)+(u.r1+1))).trim();H.push({c:c,name:h&&isNaN(Number(h))?h:"Column "+L(c)})}var rows=[];for(var r=u.r1+1;r<=u.r2;r++){var any=false,row={r:r,v:{}};H.forEach(function(x){var id=L(x.c)+(r+1),t=fil(id)?String(A.text(id)):"";if(t!=="")any=true;row.v[x.c]={t:t,n:t===""?null:num(id)}});if(any&&!(H.length&&row.v[H[0].c]&&/^\s*(?:(?:grand|sub)\s*)?(?:totals?|average|avg)\s*:?\s*$/i.test(row.v[H[0].c].t)))rows.push(row)}var res={u:u,H:H,rows:rows};_zmCache[sh]={cc:cc,ver:dv,len:ckLen,res:res};return res}
function res(M,p){p=String(p).trim().replace(/^(?:the|all|every|each)\s+/i,"").replace(/\s+(?:column|col|values?|field|amounts?)$/i,"").replace(/^(?:column|col)\s+/i,"");var n=norm(p);if(!n)return null;var lt=/^[a-z]{1,2}$/i.test(p),best=null,sc=0;M.H.forEach(function(h){var hn=norm(h.name),s=0;if(hn===n)s=4;else if(lt&&L(h.c)===p.toUpperCase())s=3;else if(n.length>2&&hn.split(" ").indexOf(n)>=0)s=2;else{var tol=hn.length>=6?2:hn.length>=4?1:0;if(tol&&lev(n,hn)<=tol)s=1}if(s>sc){sc=s;best=h}});return best}
function pn(s){s=String(s).replace(/[$\u20b9\u20ac\u00a3,\s]/g,"");return s!==""&&!isNaN(Number(s))?Number(s):null}
function cv(s){s=s.trim().replace(/[.,;]+$/,"");return s.replace(/^["'\u201c\u2018](.*)["'\u201d\u2019]$/,"$1")}
function findVal(M,v){v=v.toLowerCase();var hit=null;M.H.some(function(h){if(M.rows.some(function(r){return r.v[h.c].t.toLowerCase()===v})){hit=h;return true}});return hit}
var OPS=[["ne",/^(.+?)(?:\s+(?:is not|isn'?t|are not|aren'?t|not equal to|does not equal|doesn'?t equal)\s+|\s*(?:!=|<>)\s*)(.+)$/i],["bt",/^(.+?)\s+(?:is |are )?between\s+(\S+?)\.\.(\S+)$/i],
["ge",/^(.+?)(?:\s*(?:>=|\u2265)\s*|\s+(?:is |are )?(?:at least|no less than|not less than|greater than or equal to|more than or equal to)\s+)(.+)$/i],["le",/^(.+?)(?:\s*(?:<=|\u2264)\s*|\s+(?:is |are )?(?:at most|no more than|not more than|less than or equal to)\s+)(.+)$/i],
["gt",/^(.+?)(?:\s*>\s*|\s+(?:is |are )?(?:above|greater than|more than|over|exceeds|higher than|bigger than|larger than)\s+)(.+)$/i],["lt",/^(.+?)(?:\s*<\s*|\s+(?:is |are )?(?:below|less than|under|lower than|smaller than|fewer than)\s+)(.+)$/i],
["sw",/^(.+?)\s+(?:starts?|begins?) with\s+(.+)$/i],["ew",/^(.+?)\s+ends? with\s+(.+)$/i],["ct",/^(.+?)\s+(?:contains?|includes?|containing|has|have)\s+(.+)$/i],["eq",/^(.+?)(?:\s*(?:==|=|:)\s*|\s+(?:is|are|equals?|equal to|was|were)\s+)(.+)$/i]];
function test(M,s){s=s.trim();for(var k=0;k<OPS.length;k++){var m=s.match(OPS[k][1]);if(!m)continue;var col=res(M,m[1]);if(!col)return{err:'I could not find a column called "'+m[1].trim()+'". Columns: '+M.H.map(function(h){return h.name}).join(", ")};var op=OPS[k][0],a=cv(m[2]),b=m[3]?cv(m[3]):null,an=pn(a),bn=b==null?null:pn(b),al=a.toLowerCase();if(/^(?:bt|ge|le|gt|lt)$/.test(op)&&(an===null||op==="bt"&&bn===null))return{err:'"'+a+'" is not a number, so I cannot compare '+col.name+" with it."};
return{f:function(row){var x=row.v[col.c],t=x.t.toLowerCase();switch(op){case"eq":return an!==null&&x.n!==null?x.n===an:t===al;case"ne":return!(an!==null&&x.n!==null?x.n===an:t===al);case"gt":return x.n!==null&&x.n>an;case"ge":return x.n!==null&&x.n>=an;case"lt":return x.n!==null&&x.n<an;case"le":return x.n!==null&&x.n<=an;case"bt":return x.n!==null&&x.n>=an&&x.n<=bn;case"sw":return t.indexOf(al)===0;case"ew":return t.length>=al.length&&t.slice(-al.length)===al;case"ct":return t.indexOf(al)>=0}return false}}}
var v=cv(s),h=findVal(M,v);if(!h)return{err:'I could not read "'+s+'" as a condition. Try: Qty > 3, Item is Pen.'};var vl=v.toLowerCase();return{f:function(row){return row.v[h.c].t.toLowerCase()===vl}}}
function cond(M,str){str=str.replace(/\bbetween\s+(\S+)\s+and\s+(\S+)/gi,"between $1..$2");var og=str.split(/\s+or\s+/i).map(function(g){return g.split(/\s+(?:and|&)\s+/i)}),G=[];for(var i=0;i<og.length;i++){var A2=[];for(var j=0;j<og[i].length;j++){var t=test(M,og[i][j]);if(t.err)return t;A2.push(t.f)}G.push(A2)}return{f:function(row){return G.some(function(g){return g.every(function(f){return f(row)})})}}}
var K={sum:"sum",total:"sum",average:"average",avg:"average",mean:"average",median:"median",min:"min",minimum:"min",lowest:"min",smallest:"min",max:"max",maximum:"max",highest:"max",largest:"max"};
function agg(k,n){if(!n.length)return null;var s=n.reduce(function(a,b){return a+b},0);if(k==="sum")return s;if(k==="average")return s/n.length;if(k==="min")return Math.min.apply(0,n);if(k==="max")return Math.max.apply(0,n);n=n.slice().sort(function(a,b){return a-b});var h=n.length>>1;return n.length%2?n[h]:(n[h-1]+n[h])/2}
function R(x){return+x.toPrecision(12)}
var STAT="sum|total|average|avg|mean|median|min|max|minimum|maximum|highest|lowest|largest|smallest";
CX.lib={cl:cl,model:model,res:res,findVal:findVal,norm:norm,cond:cond};
var H=[];
H.push(function(q){q=cl(q);var m=q.match(/^(?:what(?:'s| is)\s+)?(?:the\s+)?(sum|total|average|avg|mean|median|min|max|count|how many)\s*(?:of\s+)?(.*?)\s*\b(?:per|by|for each|for every|grouped by|group by|each)\s+(.+)$/i);if(!m)return;var M=model();if(!M)return"The sheet is empty.";var kp=m[3].split(/\s+(?:where|with|when|if|for which)\s+/i),key=res(M,kp[0]);if(!key)return;var kind=/count|how many/i.test(m[1])?"count":K[m[1].toLowerCase()],vc=kind==="count"?null:res(M,m[2]);if(kind!=="count"&&!vc)return"Which column should I "+kind+"? Try: "+kind+" Qty per "+key.name;var f=null;if(kp[1]){var c=cond(M,kp[1]);if(c.err)return c.err;f=c.f}
var G={},ord=[];M.rows.forEach(function(r){if(f&&!f(r))return;var t=r.v[key.c].t,k=t.toLowerCase();if(!G[k]){G[k]={name:t===""?"(blank)":t,n:[],cnt:0};ord.push(k)}G[k].cnt++;if(vc&&r.v[vc.c].n!==null)G[k].n.push(r.v[vc.c].n)});if(!ord.length)return"No rows match.";
var out=ord.map(function(k){var g=G[k],v=kind==="count"?g.cnt:agg(kind,g.n);return{name:g.name,v:v===null?null:v}}).sort(function(a,b){return(b.v===null?-1e300:b.v)-(a.v===null?-1e300:a.v)});var lines=out.slice(0,20).map(function(o){return"\u2022 "+o.name+": "+(o.v===null?"no numbers":R(o.v))});if(out.length>20)lines.push("\u2026 and "+(out.length-20)+" more groups");return(kind==="count"?"count of rows":kind+" of "+vc.name)+" per "+key.name+(kp[1]?" where "+kp[1]:"")+":\n"+lines.join("\n")});
H.push(function(q){q=cl(q);var M,m=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+STAT+")\\s+(?:of\\s+)?(.+?)\\s+(?:where|when|if|whose|for which|in rows where|of rows where)\\s+(.+)$","i")),cs;if(!m){var m2=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+STAT+")\\s+(?:of\\s+)?(.+?)\\s+(?:for|of|in|with)\\s+(.+)$","i"));if(!m2)return;M=model();if(!M||!res(M,m2[2])||res(M,m2[3]))return;m=m2}
M=M||model();if(!M)return"The sheet is empty.";var kind=K[m[1].toLowerCase()],col=res(M,m[2]);if(!col)return;var c=cond(M,m[3]);if(c.err)return c.err;var rows=M.rows.filter(c.f);if(!rows.length)return"No rows match \u201c"+m[3]+"\u201d.";var n=[];rows.forEach(function(r){if(r.v[col.c].n!==null)n.push(r.v[col.c].n)});var v=agg(kind,n);if(v===null)return col.name+" has no numbers in the "+rows.length+" matching row(s).";return kind+" of "+col.name+" where "+m[3]+" = "+R(v)+" ("+n.length+" of "+rows.length+" matching rows)"});
H.push(function(q){q=cl(q);var m=q.match(/^(?:how many|count)(?:\s+of)?\s+(.*?)\s*(?:have|has|had|with|where|when|whose|having|that (?:have|has|are|is)|for which)\s+(.+)$/i);if(!m)return;var M=model();if(!M)return"The sheet is empty.";var c=cond(M,m[2]);if(c.err)return c.err;var n=M.rows.filter(c.f).length;return n+" row(s) where "+m[2]+" (out of "+M.rows.length+" data rows)."});
H.push(function(q){q=cl(q);var m=q.match(/^(?:list|show|display|give|get|which|what|filter|find|select)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(.*?)\s*\b(?:where|with|whose|having|that have|that has|have|has|when|if)\s+(.+)$/i);if(!m)return;var M=model();if(!M)return;var c=cond(M,m[2]);if(c.err)return/I could not find a column/.test(c.err)&&/^(?:what|find)\b/i.test(q)?void 0:c.err;var col=res(M,m[1]),rows=M.rows.filter(c.f);if(!rows.length)return"No rows match \u201c"+m[2]+"\u201d.";
var lines=rows.slice(0,12).map(function(r){return"Row "+(r.r+1)+": "+(col?r.v[col.c].t:M.H.map(function(h){return h.name+"="+r.v[h.c].t}).join(" | "))});A.select(L(col?col.c:M.H[0].c)+(rows[0].r+1));return rows.length+" match(es) where "+m[2]+":\n"+lines.join("\n")+(rows.length>12?"\n\u2026 and "+(rows.length-12)+" more":"")+"\nSelected "+L(col?col.c:M.H[0].c)+(rows[0].r+1)+"."});
H.push(function(q){q=cl(q);var m=q.match(/^(?:show |list |give me |what are |which are )?(?:the )?(top|bottom|highest|lowest|largest|smallest|biggest|cheapest)\s+(\d{1,3})\s*(.*)$/i);if(!m)return;var M=model();if(!M)return"The sheet is empty.";var rest=m[3].trim().replace(/^(?:by|of|in|on|for)\s+/i,""),parts=rest.split(/\s+(?:by|of|in|on|for)\s+/i),col=null;for(var i=parts.length-1;i>=0&&!col;i--)col=res(M,parts[i].replace(/^(?:rows|items|records|entries|values)\s*/i,""));if(!col)return"Which column? Try: "+m[1].toLowerCase()+" "+m[2]+" by "+(M.H[1]?M.H[1].name:"Qty");
var low=/bottom|lowest|smallest|cheapest/i.test(m[1]),n=Math.min(+m[2],50),lab=M.H.filter(function(h){return h.c!==col.c&&M.rows.some(function(r){return r.v[h.c].t!==""&&r.v[h.c].n===null})})[0],rs=M.rows.filter(function(r){return r.v[col.c].n!==null}).sort(function(a,b){return low?a.v[col.c].n-b.v[col.c].n:b.v[col.c].n-a.v[col.c].n}).slice(0,n);if(!rs.length)return col.name+" has no numbers.";return(low?"Bottom ":"Top ")+rs.length+" by "+col.name+":\n"+rs.map(function(r,i){return(i+1)+". "+(lab?r.v[lab.c].t+" \u2013 ":"")+r.v[col.c].t+" (row "+(r.r+1)+")"}).join("\n")});
H.push(function(q){if(/^\/?help$/i.test(q))return"Ask me in your own words:\n\u2022 what do you see / describe this sheet / what is selected\n\u2022 total / average / median / highest / lowest of Qty\n\u2022 sum of Qty where Item is Pen, total Qty for Pen\n\u2022 how many rows have Qty above 3\n\u2022 show rows where Price is between 2 and 10\n\u2022 total Qty per Item, count by Item\n\u2022 top 3 Qty, bottom 2 items by Price\n\u2022 grouping: total sales by city, average marks per gender, count by city, sales by month\n\u2022 ranking: top 5 students, bottom 3 by marks, rank by marks, which city has the most sales\n\u2022 set B2 to 10, fill C2:C6 with 0, clear B2:B5\n\u2022 add row Pen, 5, 2.5, add a total of Qty at the bottom\n\u2022 where is Pen, value of A2, 12 times 4, 20 percent of 500\n\u2022 clean this dataset, analyze this sheet\nEvery change is one Ctrl+Z."});
H.unshift(function(q){q=cl(q);var m=q.match(/^(?:how many|count)\s+(.+?)\s+(?:are|is|do|does)\s+(?:there\s+)?in\s+(.+)$/i);if(!m)return;var M=model();if(!M)return;var col=res(M,m[2]);if(!col)return;var v=cv(m[1]).toLowerCase(),n=M.rows.filter(function(r){return r.v[col.c].t.toLowerCase()===v||norm(r.v[col.c].t)===norm(v)}).length;return'"'+cv(m[1])+'" appears '+n+" time(s) in "+col.name+"."});
CX.answers.unshift.apply(CX.answers,H);
})();

/* script[204] #cosmos-follow-step4 (orig L6199) */
(function(){var Z=CX.lib,A=AmiyoApp;
/* COSMOS step 4: follow-up questions ("and the average?", "what about Book?", "only where Qty > 3") */
var ST="sum|total|average|avg|mean|median|min|max|minimum|maximum|highest|lowest|largest|smallest";
var CAN={sum:"total",total:"total",average:"average",avg:"average",mean:"average",median:"median",min:"min",minimum:"min",lowest:"min",smallest:"min",max:"max",maximum:"max",highest:"max",largest:"max",count:"count"};
var ctx=null,pend=null,fresh=false;
function parse(q){q=Z.cl(q);var m,M;
if(m=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+ST+"|count|how many)\\s*(?:of\\s+)?(.*?)\\s*\\b(?:per|by|for each|for every|grouped by|group by|each)\\s+(.+)$","i"))){var kp=m[3].split(/\s+(?:where|with|when|if|for which)\s+/i),cn=/count|how many/i.test(m[1]);return{kind:cn?"count":CAN[m[1].toLowerCase()],col:cn?null:m[2],grp:kp[0],cond:kp[1]}}
if(m=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+ST+")\\s+(?:of\\s+)?(.+?)\\s+(?:where|when|if|whose|for which)\\s+(.+)$","i")))return{kind:CAN[m[1].toLowerCase()],col:m[2],cond:m[3]};
if(m=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+ST+")\\s+(?:of\\s+)?(.+?)\\s+(?:for|of|in|with)\\s+(.+)$","i"))){M=Z.model();if(M&&Z.res(M,m[2])&&!Z.res(M,m[3]))return{kind:CAN[m[1].toLowerCase()],col:m[2],cond:m[3]}}
if(m=q.match(/^(?:how many|count)(?:\s+of)?\s+(.*?)\s*(?:have|has|had|with|where|when|whose|having|that (?:have|has|are|is)|for which)\s+(.+)$/i))return{kind:"count",cond:m[2]};
if(m=q.match(new RegExp("^(?:what(?:'s| is)\\s+)?(?:the\\s+)?("+ST+")\\s+(?:of\\s+)?(.+)$","i"))){M=Z.model();if(M&&Z.res(M,m[2]))return{kind:CAN[m[1].toLowerCase()],col:m[2]}}
if(m=q.match(/^(?:list|show|display|give|get|which|what|filter|find|select)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(.*?)\s*\b(?:where|with|whose|having|that have|that has|have|has|when|if)\s+(.+)$/i))return{kind:"list",col:m[1],cond:m[2]};
if(m=q.match(/^(?:show |list |give me |what are |which are )?(?:the )?(top|bottom|highest|lowest|largest|smallest|biggest|cheapest)\s+(\d{1,3})\s*(.*)$/i)){var p=m[3].trim().replace(/^(?:by|of|in|on|for)\s+/i,"").split(/\s+(?:by|of|in|on|for)\s+/i);return{kind:"top",dir:/bottom|lowest|smallest|cheapest/i.test(m[1])?"bottom":"top",n:m[2],col:p[p.length-1]}}
return null}
function compose(c){var w=c.cond?" where "+c.cond:"";if(c.kind==="count")return c.grp?"count by "+c.grp+w:"how many rows"+(c.cond?" have "+c.cond:"");if(c.kind==="list")return"show "+(c.col&&c.col!=="rows"?c.col:"rows")+" where "+c.cond;if(c.kind==="top")return c.dir+" "+c.n+" by "+c.col;return c.kind+" of "+c.col+(c.grp?" per "+c.grp:"")+w}
function run(c){var Q=compose(c),L=CX.answers.filter(function(f){return f!==fu}),r;for(var i=0;i<L.length&&!r;i++)r=L[i](Q);if(!r)return;c.t=Date.now();c.sheet=A.workbook.active;ctx=c;fresh=true;return r+"\n\u21b3 understood as: "+Q}
var LEAD=/^(?:(?:and|also|then|now|ok|okay|so|but)[, ]+)?(?:(?:what|how) about\s+|what if (?:it(?:'s| is)? )?|same (?:for|with|but for)\s+|do (?:it|the same) for\s+|and for\s+|try\s+|use\s+|for\s+|instead(?: of that)?(?: for)?\s+)?/i;
var fu=function(q){if(!ctx)return;if(Date.now()-ctx.t>9e5||ctx.sheet!==A.workbook.active){ctx=null;return}q=Z.cl(q);var m,c=Object.assign({},ctx),M;
if(/^(?:again|repeat(?: that)?|do it again|run it again|same again)$/i.test(q))return run(c);
if(/^(?:how|why|explain)(?: did you (?:get|calculate|work out) (?:that|this|it))?$/i.test(q))return"I ran: "+compose(ctx)+"\nOn sheet \""+ctx.sheet+"\", reading the live cells with row 1 as headings.";
if(/^(?:remove|clear|drop|ignore|forget|without|no)\s+(?:the |that |this |any |all )?(?:filter|condition|criteria|where(?: part)?|limit)s?$|^(?:for )?(?:all rows|everything|overall|in total)$/i.test(q)){if(!c.cond)return"There is no filter on the last question.";c.cond=void 0;return run(c)}
if(/^(?:show|list|display)\s+(?:me\s+)?(?:those(?: rows)?|them|these(?: rows)?|the rows|the matching rows|the matches|the matching ones)$/i.test(q)){if(!c.cond)return"The last question had no filter, so there is nothing to list. Try: show rows where Qty > 3";return run({kind:"list",col:"rows",cond:c.cond})}
if(m=q.match(new RegExp("^(?:(?:and|also|now|then|ok)[, ]+)?(?:(?:what|how) about\\s+)?(?:the\\s+)?("+ST+"|count)(?:\\s+of\\s+(?:it|that|them|those|this))?$","i"))){var k=CAN[m[1].toLowerCase()];if(k!=="count"&&!c.col)return"Which column should I "+k+"? Try: "+k+" of Qty";c.kind=k;if(k==="count")c.col=null;return run(c)}
if(m=q.match(/^(?:(?:and|also|now|then)[, ]+)?(?:break (?:it |that )?down |split (?:it |that )?|group (?:it |that )?|show (?:it |that )?)?(?:by|per|for each|for every)\s+(.+)$/i)){M=Z.model();var key=M&&Z.res(M,m[1]);if(!key)return;if(c.kind==="list"||c.kind==="top")return;c.grp=key.name;return run(c)}
if(m=q.match(/^(?:(?:and|also|now|then|but)[, ]+)?(?:only |just )?(?:where|when|if|with|having|whose|only|filter(?: by| on)?|restrict to|limit to)\s+(.+)$/i)){var nc=m[1];if(c.kind==="top")return;c.cond=c.cond?c.cond+" and "+nc:nc;return run(c)}
var ld=q.match(LEAD);if(!ld||!ld[0].trim())return;var ph=q.slice(ld[0].length).replace(/\?$/,"").trim();if(!ph)return;M=Z.model();if(!M)return;var col=Z.res(M,ph);
if(col){if(c.kind==="count"&&!c.col)return;c.col=col.name;return run(c)}
var v=Z.findVal(M,ph.replace(/^["']|["']$/g,""));if(!v)return;var e=c.cond&&c.cond.match(/^(.*?)(\s+(?:is|=)\s+)(.+)$/i);c.cond=e?e[1]+e[2]+ph:ph;return run(c)};
var oldSay=CX.say;CX.say=function(who,text){oldSay.apply(this,arguments);if(who==="You"){pend=text}else if(who==="COSMOS"&&pend!=null){if(fresh)fresh=false;else{var c=parse(pend)||parse(CX.core(pend));if(c){c.t=Date.now();c.sheet=A.workbook.active;ctx=c}}pend=null}};
CX.answers.unshift(fu);
CX.answers.unshift(function(q){if(/^\/?help$/i.test(q))return"Ask me in your own words:\n\u2022 what do you see / describe this sheet / what is selected\n\u2022 total / average / median / highest / lowest of Qty\n\u2022 sum of Qty where Item is Pen, total Qty for Pen\n\u2022 how many rows have Qty above 3, show rows where Price is between 2 and 10\n\u2022 total Qty per Item, top 3 Qty, bottom 2 items by Price\n\u2022 then follow up: and the average? / what about Book? / only where Qty > 3 / by Item / remove the filter / show those rows / again\n\u2022 set B2 to 10, fill C2:C6 with 0, clear B2:B5\n\u2022 add row Pen, 5, 2.5, add a total of Qty at the bottom\n\u2022 where is Pen, value of A2, 12 times 4, clean this dataset\nEvery change is one Ctrl+Z."});
})();

/* script[205] #cosmos-write-step5 (orig L6232) */
(function(){var A=AmiyoApp,Z=CX.lib;
/* COSMOS step 5: write actions through chat - sort, filter, format, fill blanks, replace. Every edit is one Ctrl+Z. */
function C(){return DX.sheet().cells}
function fil(id){var c=C()[id];return!!c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function locked(id){return A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)}
function pill(t){var e=document.getElementById("ctxLastAction");if(e)e.textContent=t}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function box(c1,r1,c2,r2){var o=[];for(var r=r1;r<=r2;r++)for(var c=c1;c<=c2;c++)o.push(DX.ref(c,r));return o}
function cellsOf(a){var m=/^(\w+):(\w+)$/.exec(a),p,q;if(!m){p=DX.parse(a);return p?[DX.ref(p.c,p.r)]:null}p=DX.parse(m[1]);q=DX.parse(m[2]);if(!p||!q)return null;return box(Math.min(p.c,q.c),Math.min(p.r,q.r),Math.max(p.c,q.c),Math.max(p.r,q.r))}
function span(ids){return ids.length===1?ids[0]:ids[0]+":"+ids[ids.length-1]}
function cv(s){return s.trim().replace(/[.]+$/,"").replace(/^["'\u201c\u2018](.*)["'\u201d\u2019]$/,"$1")}
function cols(M){return"Columns: "+M.H.map(function(h){return h.name}).join(", ")}
function nocol(M,t){return'I could not find a column called "'+t+'". '+cols(M)}
/* run fn on many cells as ONE undo step; returns a count or an error string */
function edit(ids,fn){if(!ids||!ids.length)return"I could not tell which cells you mean.";if(ids.length>5000)return"That is too many cells at once (limit 5000). Try a smaller range.";for(var i=0;i<ids.length;i++)if(locked(ids[i]))return ids[i]+" is locked by sheet protection. Unprotect it first.";
var before=A.snapshot(),Cs=C(),n=0;ids.forEach(function(id){var c=Cs[id]||(Cs[id]={raw:"",fmt:{},numfmt:"general"});c.fmt=c.fmt||{};if(fn(c,id))n++});if(!n)return"Nothing changed. Those cells already look like that.";DX.undo(before);pill("COSMOS edit");return n}
function cells(n){return n+" cell"+(n===1?"":"s")}
/* ---------- SORT ---------- */
var DESC=/\b(?:desc(?:ending)?|z\s*(?:to|-)\s*a|high(?:est)?\s*(?:to|-)\s*low(?:est)?|(?:largest|biggest|highest|newest|latest|most)\s+first|decreasing|reverse|backwards?)\b/i,ASC=/\b(?:asc(?:ending)?|a\s*(?:to|-)\s*z|low(?:est)?\s*(?:to|-)\s*high(?:est)?|(?:smallest|lowest|oldest|earliest|least)\s+first|increasing|alphabetical(?:ly)?)\b/i;
function sortCmd(q){var s=Z.cl(q),m=s.match(/^(?:sort|order|arrange|rank|reorder)(?:\s+(?:the\s+)?(?:sheet|data|table|rows|list|records|entries|everything))?(?:\s+(?:by|on|according to|using|based on))?\s*(.*)$/i);if(!m)return;var M=Z.model();if(!M)return"The sheet is empty.";
var parts=m[1].split(/\s*(?:,|\band then\b|\bthen\b|\band\b)\s*(?:by\s+)?/i).filter(function(x){return x.trim()}),keys=[];if(!parts.length)parts=[""];
for(var i=0;i<parts.length;i++){var p=parts[i],d=DESC.test(p),a=ASC.test(p),name=p.replace(new RegExp(DESC.source+"|"+ASC.source+"|\\b(?:order|in|from|the|column|values?|by)\\b","gi")," ").replace(/\s+/g," ").trim(),col=null;
if(name){col=Z.res(M,name);if(!col)return nocol(M,name)}else{if(!d&&!a)return"Sort by which column? Try: sort by Qty descending, or sort Item A to Z.";var sp=DX.parse(A.selected);col=M.H.filter(function(h){return h.c===sp.c})[0];if(!col)return"Select a cell in the column first, or name it: sort by Qty descending."}
keys.push({col:col,asc:!d||a,num:M.rows.filter(function(r){return r.v[col.c].n!==null}).length>=M.rows.length*.8})}
var sel=A.selected,d0=A.undoDepth;HIDS[A.workbook.active]=new Set();paint();
for(var k=keys.length-1;k>=0;k--){A.select(L(keys[k].col.c)+(M.u.r1+2));DX.sort(keys[k].asc)}
A.select(sel);if(A.undoDepth<=d0)return"I could not sort. You need at least two data rows, no merged cells in the range and no locked cells.";pill("COSMOS sort");
return"Sorted "+M.rows.length+" rows by "+keys.map(function(k){return k.col.name+" ("+(k.num?(k.asc?"smallest first":"largest first"):(k.asc?"A\u2192Z":"Z\u2192A"))+")"}).join(", then ")+". "+(keys.length>1?"Ctrl+Z twice undoes it.":"Ctrl+Z undoes it.")}
/* ---------- FILTER (view only: rows are hidden, data is untouched) ---------- */
var HIDS={},mine={};
window.__amiyoCosmosHidden=function(sh){return HIDS[sh]||null};
function hid(){return HIDS[A.workbook.active]||(HIDS[A.workbook.active]=new Set())}
var _w5Iv=0;function ensureW5(){var any=Object.keys(HIDS).some(function(k){return HIDS[k]&&HIDS[k].size>0})||Object.keys(mine).length>0;if(any&&!_w5Iv)_w5Iv=setInterval(paint,400);else if(!any&&_w5Iv){clearInterval(_w5Iv);_w5Iv=0}}
function paint(){var h=HIDS[A.workbook.active];if((!h||!h.size)&&!Object.keys(mine).length){ensureW5();return}var tb=document.querySelector("#sheet tbody");if(!tb)return;var hs=h||new Set();for(var i=0;i<tb.rows.length;i++){var tr=tb.rows[i];if(tr.classList&&tr.classList.contains("vg-spacer"))continue;var rIdx=tr.hasAttribute("data-row")?parseInt(tr.getAttribute("data-row"),10):i;if(hs.has(rIdx)){if(tr.style.display!=="none"){tr.style.display="none";mine[rIdx]=1}}else if(mine[rIdx]){tr.style.display="";delete mine[rIdx]}}ensureW5()}
if(window.__AmiyoGridHooks)window.__AmiyoGridHooks.push(function(){if((HIDS[A.workbook.active]&&HIDS[A.workbook.active].size)||Object.keys(mine).length)paint()});
function filterCmd(q){var s=Z.cl(q),m;
if(/^(?:clear|remove|reset|turn off|cancel|drop|stop)\s+(?:the\s+|all\s+|any\s+|my\s+)*(?:row\s+)?filters?\b.*$|^(?:show|unhide|display|reveal|bring back|restore)\s+(?:me\s+)?(?:all|every|everything|the hidden|hidden)(?:\s+the)?(?:\s+(?:rows|data|records|entries))?$|^unfilter\b.*$|^unhide(?:\s+(?:all|rows|everything))?$/i.test(s)){var n=hid().size;HIDS[A.workbook.active]=new Set();paint();if(n)try{A.renderAll&&A.renderAll()}catch(e){}return n?"Filter cleared. All rows are visible again.":"No filter is active."}
m=s.match(/^(?:(and|also|then)\s+)?(filter|only show|show only|show just|display only|keep only|narrow(?: down)?(?: to)?|limit(?: it)? to|hide|only)\b\s*(.*)$/i);if(!m)return;
if(/^only$/i.test(m[2])&&!m[1])return;var hide=/^hide/i.test(m[2]),narrow=!!m[1],raw=m[3].trim(),rest=raw.replace(/^(?:me\s+)?(?:(?:all|only|just)\s+)?(?:the\s+)?(?:(?:sheet|data|table|rows?|records?|entries|items?|everything)\s+(?=(?:by|to|for|on|where|when|with|whose|that|if|having|containing)\b))?(?:(?:by|to|for|on|where|when|with|whose|that\s+(?:have|has|are|is)|if|having|containing)\s+)?/i,"").trim();
if(!rest)return hide?"Hide what? Try: hide rows where Qty < 3":"Filter by what? Try: filter Qty > 3, or show only Pen.";
var M=Z.model();if(!M)return"The sheet is empty.";
if(hide&&(m=raw.match(/^(?:the\s+)?rows?\s+(\d+)(?:\s*(?:to|-|through)\s*(\d+))?$/i))){var a=+m[1],b=+(m[2]||m[1]),h=narrow?hid():(HIDS[A.workbook.active]=new Set());for(var r=a;r<=b;r++)h.add(r-1);paint();return"Hid row"+(a===b?" "+a:"s "+a+" to "+b)+". Say \u201cclear filter\u201d to show them again."}
if(hide&&/^(?:the\s+)?(?:column|col)\b/i.test(raw))return"Hiding columns is not available through chat yet. I can hide rows: hide rows where Qty < 3.";
var c=Z.cond(M,rest);if(c.err)return c.err;var toHide=[],n=0;M.rows.forEach(function(r){var match=c.f(r);if(match)n++;if(hide?match:!match)toHide.push(r.r)});if(!n&&!hide)return"No rows match \u201c"+rest+"\u201d, so I left the sheet as it is.";
var h2=narrow?hid():(HIDS[A.workbook.active]=new Set()),hit=toHide.length;for(var _hi=0;_hi<toHide.length;_hi++)h2.add(toHide[_hi]);paint();try{A.renderAll&&A.renderAll()}catch(e){}
return hide?"Hid "+hit+" row(s) where "+rest+". Say \u201cclear filter\u201d to show them again.":"Showing "+n+" of "+M.rows.length+" rows where "+rest+(narrow?" (added to the earlier filter)":"")+". The data is untouched. Say \u201cclear filter\u201d to see everything."}
/* ---------- FORMAT ---------- */
var COLN="red|green|blue|yellow|orange|purple|pink|gr[ae]y|black|white|teal|cyan|brown",HEX={red:"#ef4444",green:"#22c55e",blue:"#3b82f6",yellow:"#fde047",orange:"#fb923c",purple:"#a855f7",pink:"#f472b6",grey:"#9ca3af",gray:"#9ca3af",black:"#111111",white:"#ffffff",teal:"#14b8a6",cyan:"#22d3ee",brown:"#92400e"};
var NF={currency:"currency",dollar:"currency",rupee:"currency_inr",inr:"currency_inr",euro:"currency_eur",pound:"currency_gbp",percent:"percent",percentage:"percent",date:"date",number:"number",general:"general",plain:"general",normal:"general"};
function pick(M,t){var m=t.match(/^(highest|largest|max(?:imum)?|biggest|lowest|smallest|min(?:imum)?)\s+(.+)$/i);if(!m)return;var col=Z.res(M,m[2].replace(/^(?:column|col)\s+/i,""));if(!col)return;var hi=/^(?:high|larg|max|big)/i.test(m[1]),rs=M.rows.filter(function(r){return r.v[col.c].n!==null});if(!rs.length)return{err:col.name+" has no numbers."};var best=rs.reduce(function(x,r){var v=r.v[col.c].n;return x===null||(hi?v>x:v<x)?v:x},null);return{ids:rs.filter(function(r){return r.v[col.c].n===best}).map(function(r){return L(col.c)+(r.r+1)})}}
function tgt(t,M,nf){var u=M.u,m,col;t=t.trim();
if(!t||/^(?:this|these|here|selection|selected)(?: cell| cells| range)?$|^(?:the )?(?:selection|selected (?:cells?|range)|this range|current cell)$/i.test(t)){var g=A.range;return{ids:cellsOf(g[0]+":"+g[1])}}
if(/^(?:header|headers|heading|headings|title|titles|first|top)(?: row| rows)?$|^row 1$/i.test(t))return{ids:box(u.c1,u.r1,u.c2,u.r1)};
if(/^(?:last|bottom|total|totals)(?: row)?$/.test(t))return{ids:box(u.c1,u.r2,u.c2,u.r2)};
if(/^(?:all|everything|entire|whole|data|table|sheet|worksheet|all data|whole sheet|entire sheet|entire table)$/i.test(t))return{ids:box(u.c1,nf?u.r1+1:u.r1,u.c2,u.r2)};
if(m=t.match(/^rows? (\d+)(?:\s*-\s*(\d+))?$/i))return{ids:box(u.c1,+m[1]-1,u.c2,+(m[2]||m[1])-1)};
if(/^[a-z]{1,3}\d+(?::[a-z]{1,3}\d+)?$/i.test(t)){var ids=cellsOf(t.toUpperCase());if(ids)return{ids:ids}}
if(m=pick(M,t))return m.err?{err:m.err}:m;
col=Z.res(M,t.replace(/^(?:column|col)\s+/i,""));if(col)return{ids:box(col.c,nf?u.r1+1:u.r1,col.c,u.r2),col:col};
return{err:'I could not tell which cells you mean by "'+t+'". Try a cell or range (A1:C1), a column name, "header row", or "rows where Qty > 3".'}}
function fmtCmd(q){var s=Z.cl(q).toLowerCase();if(!/^(?:make|set|turn|change|apply|format|put|give|mark|colou?r|highlight|shade|paint|fill|bold|italici[sz]e|underline|strike|cent(?:er|re)|align|justify|wrap|un-?bold|remove|clear|reset|convert|show|display)\b/.test(s))return;
var M=Z.model();if(!M)return;var park=[];
M.H.map(function(h){return h.name}).sort(function(a,b){return b.length-a.length}).forEach(function(h){s=s.replace(new RegExp("(^|[^a-z0-9])"+esc(h.toLowerCase())+"(?![a-z0-9])","g"),function(_,p){park.push(h);return p+"\u0001"+(park.length-1)+"\u0001"})});
var R=function(x){return x.replace(/\u0001(\d+)\u0001/g,function(_,k){return park[+k]})},color=null,mode=null,cond=null,nf=null,extra="",m=s.match(new RegExp("\\s+(?:in|with|using|to|as|into)\\s+(?:an?\\s+)?(?:light\\s+|dark\\s+)?("+COLN+")(?:\\s+(text|font|colou?r|background|bg|fill|highlight))?$"));
if(m){color=m[1];mode=m[2]||null;s=s.slice(0,m.index)}
var ci=s.search(/\s+(?:where|when|whose|having|if)\s+/);if(ci>=0){cond=R(s.slice(ci).replace(/^\s+(?:where|when|whose|having|if)\s+/,""));s=s.slice(0,ci)}
if(!color&&(m=s.match(new RegExp("\\b(?:light\\s+|dark\\s+)?("+COLN+")\\b(?:\\s+(text|font|colou?r|background|bg|fill|highlight))?")))){color=m[1];mode=m[2]||null;s=s.replace(m[0]," ")}
m=s.match(/\b(?:as|to|in|into)\s+(?:an?\s+)?(currency|dollars?|rupees?|inr|euros?|pounds?|percent(?:age)?s?|dates?|numbers?|general|plain|normal)(?:\s+format(?:ting)?)?$/)||s.match(/\s(currency|percent(?:age)?)$/);
if(m){nf=NF[m[1]]||NF[m[1].replace(/s$/,"")];s=s.slice(0,m.index)}
var un=/^(?:remove|clear|reset)\b/.test(s)||/\b(?:un-?bold|un-?italic|un-?underline|not bold|no bold)\b/.test(s),wipe=/^(?:remove|clear|reset)\s+(?:all\s+|the\s+)?(?:formatting|format|styles?|styling)\b/.test(s),
bgm=/\b(?:highlight(?:ed)?|shade|shaded|paint|fill|background|bg)\b/.test(s)||/^(?:background|bg|fill|highlight)/.test(mode||"");
if(/\bhighlight/.test(s)&&!color&&!un){color="yellow";bgm=true}
var al=null;m=s.match(/\b(?:align(?:ed)?\s+(?:to\s+(?:the\s+)?)?(left|right|cent(?:er|re))|(left|right)[- ]align(?:ed)?|(cent(?:er|re))(?:d)?|justify\s+(left|right|center))\b/);if(m)al=(m[1]||m[2]||m[3]||m[4]).replace(/^cent.*/,"center");
var ops={},nm=[];function on(k,label){ops[k]=un?null:true;nm.push((un?"no ":"")+label)}
if(wipe){ops.clear=1;nm.push("formatting cleared")}else{if(/\bbold\b/.test(s))on("bold","bold");if(/\bitalic/.test(s))on("italic","italic");if(/\bunderline/.test(s))on("underline","underline");if(/\bstrike/.test(s))on("strike","strikethrough");
if(/\bwrap\b/.test(s)){ops.wrap=un?null:true;ops.wrapText=ops.wrap;nm.push((un?"no ":"")+"wrap text")}
if(al){ops.align=al;nm.push(al+" aligned")}
if(color){ops[bgm?"bg":"color"]=un?null:HEX[color];nm.push(un?"no "+(bgm?"background":"text colour"):color+(bgm?" background":" text"))}else if(un){if(/\b(?:highlight|background|bg|fill|shade)\b/.test(s)){ops.bg=null;nm.push("no highlight")}else if(/\bcolou?r\b/.test(s)){ops.color=null;nm.push("no text colour")}}}
if(!nm.length&&!nf)return;
var t=s.replace(/(\d+)\s+to\s+(\d+)/g,"$1-$2").replace(/\b(?:make|set|turn|change|apply|format|put|give|mark|please|bold|italici[sz]e|italics?|underlined?|underline|strike(?:\s?through)?|cent(?:er|re)(?:d)?|align(?:ed|ment)?|justify|left|right|wrap|text|font|colou?r|background|bg|highlight(?:ed)?|shade|shaded|paint|fill|in|with|using|to|as|into|be|and|an?|its|their|the|cells?|un-?bold|un-?italic|remove|clear|reset|from|on|of|them|it|formatting|format|style|styling)\b/g," ").replace(/[\s,]+/g," ").trim(),ids,col;t=R(t);var where=null;
if(wipe&&!t)t="";
if(cond||(t&&/(?:^|\s)(?:>=|<=|!=|>|<|=|greater|less|more|above|below|over|under|between|contains|starts|ends|equals|is)\b|[<>=]/i.test(t)&&!tgt(t,M,!!nf).ids)){var cs=cond,tp=t;if(!cs){var hh=M.H.filter(function(h){return t.toLowerCase().indexOf(h.name.toLowerCase())===0})[0];cs=t;tp=hh?hh.name:""}
var c=Z.cond(M,cs);if(c.err)return c.err;var rows=M.rows.filter(c.f);if(!rows.length)return"No rows match \u201c"+cs+"\u201d, so nothing changed.";
tp=tp.replace(/^(?:the\s+)?(?:entire\s+|whole\s+)?(?:rows?|cells?|records?|entries|items?|them|those)$/i,"");col=tp?Z.res(M,tp.replace(/^(?:column|col)\s+/i,"")):null;if(tp&&!col)return nocol(M,tp);
ids=[];rows.forEach(function(r){if(col)ids.push(L(col.c)+(r.r+1));else M.H.forEach(function(h){ids.push(L(h.c)+(r.r+1))})});where=rows.length+" matching row"+(rows.length===1?"":"s")}
else{var T=tgt(t,M,!!nf);if(T.err)return T.err;ids=T.ids;if(!t&&ids.length===1)extra=" Applied to the selected cell; name a range or column to change more."}
if(nf)nm.push(nf.replace("_"," ")+" format");
var res=edit(ids,function(c){var f=c.fmt,ch=0,k;if(ops.clear){if(Object.keys(f).length){c.fmt={};ch=1}if(c.numfmt!=="general"){c.numfmt="general";ch=1}return ch}
for(k in ops){if(ops[k]===null){if(k in f){delete f[k];ch=1}}else if(f[k]!==ops[k]){f[k]=ops[k];ch=1}}if(nf&&c.numfmt!==nf){c.numfmt=nf;ch=1}return ch});
return typeof res==="string"?res:"Done: "+nm.join(", ")+" on "+(where||span(ids))+" ("+cells(res)+" changed). Ctrl+Z undoes it."+extra}
/* ---------- FILL BLANKS and REPLACE ---------- */
function fillCmd(q){var s=Z.cl(q),m=s.match(/^fill\s+(?:in\s+)?(?:all\s+)?(?:the\s+)?(?:empty|blank)s?(?:\s+cells?)?\s*(?:(?:in|of|on|under|for)\s+(.+?))?\s+(?:with|using)\s+(.+)$/i);if(!m)return;var M=Z.model();if(!M)return"The sheet is empty.";var u=M.u,col=null;
if(m[1]){col=Z.res(M,m[1].replace(/^(?:the\s+)?(?:column|col)\s+/i,""));if(!col)return nocol(M,m[1])}
var v=cv(m[2]),ids=box(col?col.c:u.c1,u.r1+1,col?col.c:u.c2,u.r2).filter(function(id){return!fil(id)});if(!ids.length)return(col?col.name:"The data")+" has no empty cells.";
var r=edit(ids,function(c){c.raw=v;return true});return typeof r==="string"?r:"Filled "+cells(r)+(col?" in "+col.name:"")+" with "+v+". Ctrl+Z undoes it."}
function replCmd(q){var s=Z.cl(q),m=s.match(/^(?:find and )?replace\s+(.+?)\s+with\s+(.+?)(?:\s+(?:in|on|within|inside|from)\s+(?:the\s+)?(?:column\s+)?(.+))?$/i);if(!m)return;if(/^(?:[a-z]{1,3}\d+(?::[a-z]{1,3}\d+)?|this cell|the selection|selected cells?)$/i.test(m[1].trim()))return;
var M=Z.model();if(!M)return"The sheet is empty.";var f=cv(m[1]),t=cv(m[2]),u=M.u,col=null;if(m[3]){col=Z.res(M,m[3]);if(!col)return nocol(M,m[3])}
var re=new RegExp(esc(f),"i"),ids=box(col?col.c:u.c1,u.r1+1,col?col.c:u.c2,u.r2).filter(function(id){var r=C()[id]&&C()[id].raw;return typeof r==="string"&&r.charAt(0)!=="="&&re.test(r)});
if(!ids.length)return"\u201c"+f+"\u201d was not found"+(col?" in "+col.name:"")+".";var rg=new RegExp(esc(f),"gi"),r=edit(ids,function(c){c.raw=c.raw.replace(rg,function(){return t});return true});
return typeof r==="string"?r:"Replaced \u201c"+f+"\u201d with \u201c"+t+"\u201d in "+cells(r)+(col?" in "+col.name:"")+". Ctrl+Z undoes it."}
function help(q){if(/^\/?help$/i.test(q))return"Ask me in your own words:\n\u2022 what do you see / describe this sheet\n\u2022 total / average / median / highest of Qty\n\u2022 sum of Qty where Item is Pen, how many rows have Qty above 3\n\u2022 total Qty per Item, top 3 Qty\n\u2022 grouping: total sales by city, average marks per gender, count by city, sales by month\n\u2022 ranking: top 5 students, bottom 3 by marks, rank by marks, which city has the most sales\n\u2022 follow up: and the average? / what about Book? / only where Qty > 3\n\nChange the sheet (each is one Ctrl+Z):\n\u2022 sort by Qty descending, sort by Item then Price low to high\n\u2022 filter Qty > 3, show only Pen, hide rows where Qty < 2, clear filter\n\u2022 make the header row bold, highlight Qty above 4 in yellow, color Price red\n\u2022 format Price as currency, center column Item, clear formatting\n\u2022 fill blank cells in Qty with 0, replace Pen with Pencil in Item\n\u2022 set B2 to 10, fill C2:C6 with 0, clear B2:B5, add row Pen, 5, 2.5\n\u2022 add a total of Qty at the bottom, clean this dataset\n\nAlso:\n\u2022 Hinglish or Banglish: sort karo marks se, sirf girls dikhao\n\u2022 highlight top 3 marks, remove highlighting, show all\n\u2022 several tasks: sort by marks and highlight Delhi\n\u2022 preview sort by marks, undo, redo, undo all"}
CX.answers.unshift(help,sortCmd,filterCmd,fillCmd,replCmd,fmtCmd);
})();

/* script[206] #cosmos-voice (orig L6335) */
(function(){var n=0;
function pick(a){return a[n++%a.length]}
function heads(){try{return CX.lib.model().H.map(function(h){return h.name})}catch(e){return[]}}
function soft(t){return t.replace(/\bI could not\b/g,"I couldn\u2019t").replace(/\bI did not\b/g,"I didn\u2019t").replace(/\bcannot\b/g,"can\u2019t").replace(/\bdoes not\b/g,"doesn\u2019t").replace(/\bis not\b/g,"isn\u2019t").replace(/\bwas not\b/g,"wasn\u2019t")}
window.CXunk=function(){var h=heads(),a=h[0]||"Item",b=h[1]||"Qty";return"I\u2019m not sure I followed that one. I work best with questions and edits about your sheet, so here are a few things to try:\n\u2022 \u201ctotal "+b+" per "+a+"\u201d\n\u2022 \u201csort by "+b+" descending\u201d\n\u2022 \u201chighlight "+b+" above 4 in yellow\u201d\n\u2022 \u201cwhat do you see?\u201d\nOr tell me again in different words and I\u2019ll do my best."};
function voice(t){if(/^(?:Yes \u2014|No \u2014|Ask me in your own words|Hello|Hi\b|Try:|Here\u2019s a formula|I checked|Fixed \d|Cell )/.test(t)||t.indexOf("\u21b3 understood as")>=0&&t.length>400)return t;
var undo=/Ctrl\+Z (?:twice )?undoes it\.?/,twice=/Ctrl\+Z twice/.test(t),x=soft(t),lead="",tail="";
if(/^(?:Done:|Sorted|Filled|Replaced|Set |Added|Cleared|Showing|Hid |Filter cleared|Removed|Opened)/.test(t)){lead=pick(["Done! ","All set. ","Got it. ","Sure thing. "]);if(undo.test(x)){x=x.replace(undo,"").replace(/\s+\./g,".").trim();tail="\n\nChanged your mind? "+(twice?"Press Ctrl+Z twice":"Press Ctrl+Z")+" and it\u2019s back."}x=x.replace(/^Done: /,"");x=x.charAt(0).toUpperCase()+x.slice(1)}
else if(/^(?:I couldn\u2019t|I can\u2019t|I didn\u2019t|No rows|Nothing changed|Which column|Sort by which|Filter by what|Hide what|Select a cell|That is|That can|The sheet is empty|The sheet can|.* is locked|\S+ has no|.*(?:wasn\u2019t|was not) found)/.test(x)){lead=pick(["Hmm, ","Sorry, ","Almost there \u2014 "]);if(!/^I[ \u2019]/.test(x))x=x.charAt(0).toLowerCase()+x.slice(1);if(/^(?:the sheet is empty)/i.test(t))lead="Looks like "}
else if(/ = |\bper\b.*:\n|^Top \d|^Bottom \d|match\(es\)|appears \d+ time/.test(t)){lead=pick(["Here\u2019s what I found: ","Sure \u2014 ","Okay, "]);if(/^(?:Top|Bottom|Total|Average|Avg|Sum|Highest|Lowest|Median|Count|Range|Maximum|Minimum|Max|Min|The|There|It|Your|You|That|This|Each|Every|All)\b/.test(x))x=x.charAt(0).toLowerCase()+x.slice(1)}
return lead+x+tail}
var s0=CX.say;CX.say=function(who,text){if(who==="COSMOS"&&typeof text==="string")text=voice(text);return s0.call(this,who,text)};
})();

/* script[207] #cosmos-formula-step6 (orig L6349) */
(function(){var A=AmiyoApp,Z=CX.lib,last=null,fmode=false;
/* COSMOS step 6: formula writer. Describe it in words, get the formula, a plain explanation, a live preview, and one-click insert. */
function C(){return DX.sheet().cells}
function fil(id){var c=C()[id];return!!c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function locked(id){return A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)}
function pill(t){var e=document.getElementById("ctxLastAction");if(e)e.textContent=t}
function Q(v){return'"'+String(v).replace(/"/g,'""')+'"'}
function isN(v){return v!==""&&!isNaN(Number(v))}
function cv(s){return s.trim().replace(/[.,;]+$/,"").replace(/^["'\u201c\u2018](.*)["'\u201d\u2019]$/,"$1")}
var TK="\\u0001(\\d+)\\u0001";
function tokenize(M,d){var park=[];M.H.slice().sort(function(a,b){return b.name.length-a.name.length}).forEach(function(h){d=d.replace(new RegExp("(^|[^A-Za-z0-9\\u0001])"+esc(h.name)+"(?:s|es)?(?![A-Za-z0-9\\u0001])","gi"),function(_,p){park.push(h);return p+"\u0001"+(park.length-1)+"\u0001"})});
d=d.replace(/\bcol(?:umn)?\s+([a-z]{1,2})\b/gi,function(m,l){var h=M.H.filter(function(x){return L(x.c)===l.toUpperCase()})[0];if(!h)return m;park.push(h);return"\u0001"+(park.length-1)+"\u0001"});return{d:d,park:park}}
function ctx(M){var u=M.u,fr=u.r1+2,lr=u.r2+1,X={M:M,park:[],fr:fr,lr:lr};
X.rng=function(h){return L(h.c)+fr+":"+L(h.c)+lr};X.arng=function(h){return"$"+L(h.c)+"$"+fr+":$"+L(h.c)+"$"+lr};X.one=function(h){return L(h.c)+fr};
X.num=function(h){var n=M.rows.filter(function(r){return r.v[h.c].n!==null}).length;return n>=M.rows.length*.8&&n>0};
X.tok=function(s){var m=String(s).trim().match(new RegExp("^"+TK+"$"));return m?X.park[+m[1]]:null};
X.opnd=function(s){s=String(s).trim();var h=X.tok(s);if(h)return{ref:X.one(h),name:h.name,h:h};if(/^-?\d+(?:\.\d+)?$/.test(s))return{ref:s,name:s};return null};return X}
/* ---- conditions -> structured list ---- */
var OPS=[["ne",/^(.+?)(?:\s+(?:is not|isn'?t|are not|not equal to|does not equal)\s+|\s*(?:!=|<>)\s*)(.+)$/i],["ge",/^(.+?)(?:\s*(?:>=|\u2265)\s*|\s+(?:is |are )?(?:at least|no less than|greater than or equal to|more than or equal to)\s+)(.+)$/i],["le",/^(.+?)(?:\s*(?:<=|\u2264)\s*|\s+(?:is |are )?(?:at most|no more than|less than or equal to)\s+)(.+)$/i],["gt",/^(.+?)(?:\s*>\s*|\s+(?:is |are )?(?:above|greater than|more than|over|exceeds|higher than|bigger than)\s+)(.+)$/i],["lt",/^(.+?)(?:\s*<\s*|\s+(?:is |are )?(?:below|less than|under|lower than|smaller than|fewer than)\s+)(.+)$/i],["sw",/^(.+?)\s+(?:starts?|begins?) with\s+(.+)$/i],["ew",/^(.+?)\s+ends? with\s+(.+)$/i],["ct",/^(.+?)\s+(?:contains?|includes?|containing|has)\s+(.+)$/i],["eq",/^(.+?)(?:\s*(?:==|=)\s*|\s+(?:is|are|equals?|equal to|was)\s+)(.+)$/i]];
function cparse(X,str){str=str.replace(/\bbetween\s+(\S+)\s+and\s+(\S+)/gi,"between $1..$2");var join=/\s+or\s+/i.test(str)&&!/\s+and\s+/i.test(str)?"or":"and",pcs=str.split(/\s+(?:and|or|&)\s+/i),list=[];
for(var i=0;i<pcs.length;i++){var s=pcs[i].trim(),m=s.match(/^(.+?)\s+(?:is |are )?between\s+(\S+?)\.\.(\S+)$/i);if(m){var h=X.tok(m[1]);if(!h)return{err:"I couldn\u2019t tell which column \u201c"+m[1]+"\u201d is."};list.push({col:h,op:"ge",val:cv(m[2])},{col:h,op:"le",val:cv(m[3])});continue}
var ok=false;for(var k=0;k<OPS.length&&!ok;k++){m=s.match(OPS[k][1]);if(!m)continue;var hc=X.tok(m[1]);if(!hc)continue;var v=cv(m[2]);if(/^(?:gt|ge|lt|le)$/.test(OPS[k][0])&&!isN(v))return{err:"\u201c"+v+"\u201d isn\u2019t a number, so I can\u2019t compare "+hc.name+" with it."};list.push({col:hc,op:OPS[k][0],val:v});ok=true}
if(!ok){var vv=cv(s.replace(/^(?:is|are|=)\s+/i,"")),hit=Z.findVal(X.M,vv);if(!hit)return{err:"I couldn\u2019t read \u201c"+s+"\u201d as a condition. Try: Qty > 3 or Item is Pen."};list.push({col:hit,op:"eq",val:vv})}}
return{list:list,join:join}}
function crit(c){var v=c.val,n=isN(v);switch(c.op){case"eq":return n?v:Q(v);case"ne":return Q("<>"+v);case"gt":return Q(">"+v);case"ge":return Q(">="+v);case"lt":return Q("<"+v);case"le":return Q("<="+v);case"ct":return Q("*"+v+"*");case"sw":return Q(v+"*");case"ew":return Q("*"+v)}}
function cexp(c,ref){var v=c.val,n=isN(v),q=n?v:Q(v);switch(c.op){case"eq":return ref+"="+q;case"ne":return ref+"<>"+q;case"gt":return ref+">"+v;case"ge":return ref+">="+v;case"lt":return ref+"<"+v;case"le":return ref+"<="+v;case"ct":return"ISNUMBER(SEARCH("+Q(v)+","+ref+"))";case"sw":return"LEFT("+ref+","+v.length+")="+Q(v);case"ew":return"RIGHT("+ref+","+v.length+")="+Q(v)}}
function words(cl){return cl.list.map(function(c){var o={eq:"is",ne:"is not",gt:"is above",ge:"is at least",lt:"is below",le:"is at most",ct:"contains",sw:"starts with",ew:"ends with"}[c.op];return c.col.name+" "+o+" "+c.val}).join(cl.join==="or"?" or ":" and ")}
function val(X,s){s=String(s).trim().replace(/[.]+$/,"");var h=X.tok(s);if(h)return{f:X.one(h),w:h.name};var q=s.replace(/^["'\u201c\u2018](.*)["'\u201d\u2019]$/,"$1");return isN(q)?{f:q,w:q}:{f:Q(q),w:"\u201c"+q+"\u201d"}}
var FN={sum:"SUM",total:"SUM","add up":"SUM",average:"AVERAGE",avg:"AVERAGE",mean:"AVERAGE",median:"MEDIAN",max:"MAX",maximum:"MAX",highest:"MAX",largest:"MAX",biggest:"MAX",min:"MIN",minimum:"MIN",lowest:"MIN",smallest:"MIN",count:"COUNT","how many":"COUNT","number of":"COUNT"},
SAY={SUM:"adds up",AVERAGE:"averages",MEDIAN:"finds the middle value of",MAX:"finds the largest",MIN:"finds the smallest",COUNT:"counts"};
function agg(X,fn,vh,cl,cw){var nb=Q("<>"),pairs=cl?cl.list.map(function(c){return X.rng(c.col)+","+crit(c)}).join(","):"",one=cl&&cl.list.length===1,f,w;
if(cl&&cl.join==="or"&&cl.list.length>1){if(fn==="SUM"||fn==="COUNT"){var parts=cl.list.map(function(c){return agg(X,fn,vh,{list:[c],join:"and"}).f.slice(1)});return{f:"="+parts.join("+"),w:SAY[fn]+" "+(vh?vh.name:"rows")+" where "+words(cl)+" "+(cl.list.every(function(c){return c.col===cl.list[0].col&&c.op==="eq"})?"":" (each condition is counted separately, so a row matching both is counted twice)")}}return{err:"I can only write OR conditions for totals and counts. For this, run each condition on its own."}}
if(!cl){f=fn+"("+X.rng(vh)+")";if(fn==="COUNT"&&!X.num(vh))f="COUNTA("+X.rng(vh)+")";return{f:"="+f,w:SAY[fn]+" "+vh.name}}
w=SAY[fn]+" "+(vh?vh.name:"the rows")+" where "+words(cl);
if(fn==="COUNT")f=one?"COUNTIF("+pairs+")":"COUNTIFS("+pairs+")";
else if(fn==="SUM")f=one?"SUMIF("+pairs.split(",").slice(0,1).join()+","+crit(cl.list[0])+","+X.rng(vh)+")":"SUMIFS("+X.rng(vh)+","+pairs+")";
else if(fn==="AVERAGE")f="AVERAGEIFS("+X.rng(vh)+","+pairs+","+X.rng(vh)+","+nb+")";
else if(fn==="MAX")f="MAXIFS("+X.rng(vh)+","+pairs+")";
else if(fn==="MIN")f="MINIFS("+X.rng(vh)+","+pairs+","+X.rng(vh)+","+nb+")";
else f="MEDIAN(IF("+cl.list.map(function(c){return"("+cexp(c,X.rng(c.col))+")"}).join("*")+","+X.rng(vh)+"))";
return{f:"="+f,w:w}}
/* ---- the description -> formula engine ---- */
function gen(M,d0){var X=ctx(M),T=tokenize(M,d0),d=T.d.trim().replace(/[?.!]+$/,"");X.park=T.park;var m,a,b,C=TK;
/* IF */
if(m=d.match(/^(?:if|when|check if|check whether)\s+(.+?)\s*(?:,|\bthen\b)\s*(?:show|return|give|put|display|say|label|mark|write)?\s*(.+?)\s*(?:,|;|\belse\b|\botherwise\b)\s*(?:show|return|give|put|display|say|label|mark|write)?\s*(.+)$/i)){var cl=cparse(X,m[1]);if(cl.err)return cl;a=val(X,m[2]);b=val(X,m[3]);var ex=cl.list.map(function(c){return cexp(c,X.one(c.col))}),cd=ex.length===1?ex[0]:(cl.join==="or"?"OR(":"AND(")+ex.join(",")+")";return{f:"=IF("+cd+","+a.f+","+b.f+")",row:1,label:"Check",w:"checks whether "+words(cl)+" and gives "+a.w+" if so, otherwise "+b.w}}
/* running total, rank, round, unique */
if(m=d.match(new RegExp("running (?:total|sum)|cumulative (?:total|sum)|accumulat\\w*","i"))&&(m=d.match(new RegExp(TK)))){var h=X.park[+m[1]];return{f:"=SUM($"+L(h.c)+"$"+X.fr+":"+L(h.c)+X.fr+")",row:1,label:"Running total",w:"keeps a running total of "+h.name+" down the rows"}}
if(m=d.match(new RegExp("^rank\\s+(?:the\\s+)?"+C+"(?:.*?(lowest|smallest|ascending|asc|low to high))?","i"))){var h2=X.park[+m[1]];return{f:"=RANK("+X.one(h2)+","+X.arng(h2)+(m[3]?",1":"")+")",row:1,label:"Rank",w:"ranks each "+h2.name+" among all rows ("+(m[3]?"smallest":"largest")+" = 1)"}}
if(m=d.match(new RegExp("^round\\s+"+C+"(?:\\s+to)?(?:\\s+(\\d+)\\s*(?:decimal|dp|place))?","i"))){var h3=X.park[+m[1]],nd=m[2]||"0";return{f:"=ROUND("+X.one(h3)+","+nd+")",row:1,label:h3.name+" rounded",w:"rounds "+h3.name+" to "+nd+" decimal place"+(nd==="1"?"":"s")}}
if(m=d.match(new RegExp("(?:unique|distinct)\\s+(?:values\\s+)?(?:in|of)?\\s*"+C,"i"))){var h4=X.park[+m[1]];return{f:"=COUNTA(UNIQUE("+X.rng(h4)+"))",w:"counts the different values in "+h4.name}}
/* percent of total, percent change, tax, discount */
if(m=d.match(new RegExp("(?:percent(?:age)?|share|%)\\s+(?:of\\s+)?(?:the\\s+)?(?:total\\s+)?(?:for|of)?\\s*"+C,"i"))||d.match(new RegExp(C+"\\s+as\\s+(?:a\\s+)?(?:percent(?:age)?|%)\\s+of\\s+(?:the\\s+)?total","i"))){var h5=X.park[+m[1]];if(!/change|growth|increase|decrease/i.test(d))return{f:"="+X.one(h5)+"/SUM("+X.arng(h5)+")",row:1,nf:"percent",label:h5.name+" %",w:"shows each "+h5.name+" as a share of the total"}}
if(m=d.match(new RegExp("(?:percent(?:age)?\\s+)?(?:change|growth|increase|decrease)\\s+(?:from|between)\\s+"+C+"\\s+(?:to|and)\\s+"+C,"i"))){var p=X.park[+m[1]],q=X.park[+m[2]];return{f:"=("+X.one(q)+"-"+X.one(p)+")/"+X.one(p),row:1,nf:"percent",label:"% change",w:"works out the percent change from "+p.name+" to "+q.name}}
if(m=d.match(new RegExp("(\\d+(?:\\.\\d+)?)\\s*%\\s*(?:discount|off)\\s*(?:on|to|from|for)?\\s*"+C+"?","i"))||d.match(new RegExp("(?:discount|reduce|take)\\s+"+C+"?\\s*(?:by)?\\s*(\\d+(?:\\.\\d+)?)\\s*%","i"))){var pc=isN(m[1])?m[1]:m[2],tk=isN(m[1])?m[2]:m[1],hd=tk!==undefined?X.park[+tk]:null;if(hd)return{f:"="+X.one(hd)+"*(1-"+pc+"%)",row:1,label:hd.name+" after discount",w:"takes "+pc+"% off "+hd.name}}
if(m=d.match(new RegExp("(\\d+(?:\\.\\d+)?)\\s*%\\s*(?:tax|gst|vat|markup|fee|tip|commission|interest)?\\s*(?:to|on|for)?\\s*"+C+"?","i"))||d.match(new RegExp(C+"\\s+(?:with|plus|including|\\+)\\s*(\\d+(?:\\.\\d+)?)\\s*%","i"))){var pc2=isN(m[1])?m[1]:m[2],tk2=isN(m[1])?m[2]:m[1],hd2=tk2!==undefined?X.park[+tk2]:null;if(hd2&&/tax|gst|vat|markup|fee|tip|commission|interest|add|plus|with|including|\+/i.test(d))return{f:"="+X.one(hd2)+"*(1+"+pc2+"%)",row:1,label:hd2.name+" with "+pc2+"%",w:"adds "+pc2+"% to "+hd2.name}}
/* two-column arithmetic */
var AR=[[/^(?:multiply|product of)\s+(.+?)\s+(?:by|and|with)\s+(.+)$/i,"*","multiplies"],[/^(.+?)\s+(?:times|multiplied by|x|\*)\s+(.+)$/i,"*","multiplies"],[/^(?:subtract)\s+(.+?)\s+from\s+(.+)$/i,"-","subtracts",1],[/^difference between\s+(.+?)\s+and\s+(.+)$/i,"-","subtracts"],[/^(.+?)\s+(?:minus|less|-)\s+(.+)$/i,"-","subtracts"],[/^(?:divide)\s+(.+?)\s+by\s+(.+)$/i,"/","divides"],[/^(.+?)\s+(?:divided by|over|\/)\s+(.+)$/i,"/","divides"],[/^(?:add|sum of)\s+(.+?)\s+(?:and|to|\+|plus)\s+(.+)$/i,"+","adds"],[/^(.+?)\s+(?:plus|\+)\s+(.+)$/i,"+","adds"]];
for(var i=0;i<AR.length;i++){m=d.replace(/^(?:calculate|compute|work out|get|find)\s+(?:the\s+)?/i,"").match(AR[i][0]);if(!m)continue;a=X.opnd(AR[i][3]?m[2]:m[1]);b=X.opnd(AR[i][3]?m[1]:m[2]);if(!a||!b||(!a.h&&!b.h))continue;var par=AR[i][1]==="*"||AR[i][1]==="/"?"":"";return{f:"="+a.ref+AR[i][1]+b.ref,row:1,label:a.name+" "+AR[i][1].replace("*","\u00d7").replace("/","\u00f7")+" "+b.name,w:AR[i][2]+" "+a.name+" "+(AR[i][2]==="adds"?"and":AR[i][2]==="multiplies"?"by":AR[i][2]==="divides"?"by":"minus")+" "+b.name+" on each row"}}
/* text */
if(m=d.match(/^(?:join|combine|concatenate|concat|merge)\s+(.+?)\s+(?:and|with|\+)\s+(.+?)(?:\s+(?:with|using|separated by|by)\s+(?:a\s+)?(dash|hyphen|space|comma|slash|underscore|colon|pipe|"[^"]*"))?$/i)){a=X.opnd(m[1]);b=X.opnd(m[2]);if(a&&b){var sp={dash:"-",hyphen:"-",space:" ",comma:", ",slash:"/",underscore:"_",colon:": ",pipe:" | "}[(m[3]||"").toLowerCase()],sep=m[3]?(sp!==undefined?sp:m[3].replace(/"/g,"")):" ";return{f:"="+a.ref+"&"+Q(sep)+"&"+b.ref,row:1,label:a.name+" + "+b.name,w:"joins "+a.name+" and "+b.name+" with "+(sep===" "?"a space":"\u201c"+sep+"\u201d")}}}
if(m=d.match(new RegExp("^(?:make\\s+)?(upper ?case|lower ?case|capitali[sz]e|proper(?: case)?|trim|clean up)\\s+(?:the\\s+)?"+C,"i"))){var h6=X.park[+m[2]],k=m[1].toLowerCase().replace(/\s/g,""),fx=/^upper/.test(k)?"UPPER":/^lower/.test(k)?"LOWER":/^trim|^clean/.test(k)?"TRIM":"PROPER";return{f:"="+fx+"("+X.one(h6)+")",row:1,label:h6.name+" "+fx.toLowerCase(),w:{UPPER:"turns "+h6.name+" into CAPITALS",LOWER:"turns "+h6.name+" into lowercase",TRIM:"removes extra spaces from "+h6.name,PROPER:"capitalises each word of "+h6.name}[fx]}}
if(m=d.match(new RegExp("^(?:the\\s+)?(first|last|left|right)\\s+(\\d+)\\s+(?:letters|characters|chars)\\s+(?:of|from|in)\\s+"+C,"i"))){var h7=X.park[+m[3]],lf=/first|left/i.test(m[1]);return{f:"="+(lf?"LEFT":"RIGHT")+"("+X.one(h7)+","+m[2]+")",row:1,label:h7.name+" "+m[1].toLowerCase()+" "+m[2],w:"takes the "+(lf?"first ":"last ")+m[2]+" characters of "+h7.name}}
if(m=d.match(new RegExp("^(?:the\\s+)?(?:length|number of (?:characters|letters))\\s+of\\s+"+C,"i"))){var h8=X.park[+m[1]];return{f:"=LEN("+X.one(h8)+")",row:1,label:h8.name+" length",w:"counts the characters in "+h8.name}}
/* lookup */
if(m=d.match(new RegExp("^(?:look ?up|find|get|fetch|return|what is|what\u2019s)\\s+(?:the\\s+)?"+C+"\\s+(?:for|of|where\\s+"+C+"\\s+(?:is|=)|matching|by)\\s+(.+)$","i"))){var rh=X.park[+m[1]],sv=cv(m[m.length-1]).replace(/^\u0001\d+\u0001\s+(?:is|=)\s+/,""),sc=m[2]!==undefined?X.park[+m[2]]:Z.findVal(M,sv);if(sc&&sc!==rh)return{f:"=INDEX("+X.rng(rh)+",MATCH("+(isN(sv)?sv:Q(sv))+","+X.rng(sc)+",0))",w:"finds the row where "+sc.name+" is "+sv+" and returns its "+rh.name}}
/* aggregates */
if(m=d.match(/^(?:the\s+)?(sum|total|add up|average|avg|mean|median|maxim\w+|max|highest|largest|biggest|minim\w+|min|lowest|smallest|count|how many|number of)\s+(?:of\s+)?(?:the\s+)?(?:all\s+)?(.*)$/i)){var kw=m[1].toLowerCase().replace(/^maxim\w+/,"max").replace(/^minim\w+/,"min"),fn=FN[kw],rest=m[2],cs=null,sp2=rest.split(/\s+(?:where|when|if|for|with|whose|having|that)\s+/i),left=sp2[0].trim();if(sp2.length>1)cs=sp2.slice(1).join(" and ");
if(new RegExp("^"+C+"\\s+(?:per|by|for each|each|grouped by)\\s+"+C,"i").test(left)||/\s(?:per|for each)\s/i.test(left)){var g=left.match(new RegExp(C+".*?"+C));if(g){var vh=X.park[+g[1]],gh=X.park[+g[2]];return{f:"=SUMIF("+X.arng(gh)+","+X.one(gh)+","+X.arng(vh)+")",row:1,label:vh.name+" per "+gh.name,w:fn==="SUM"?"totals "+vh.name+" for whichever "+gh.name+" is on that row (put each unique "+gh.name+" in its own row and fill down)":""}}}
var cl2=cs?cparse(X,cs):null;if(cl2&&cl2.err)return cl2;
var cm=left.match(new RegExp("^(.+?)\\s+in\\s+"+C+"$","i"));if(fn==="COUNT"&&cm&&!X.tok(cm[1])){var ch=X.park[+cm[2]],cvv=cv(cm[1]);return{f:"=COUNTIF("+X.rng(ch)+","+(isN(cvv)?cvv:Q(cvv))+")",w:"counts how many times \u201c"+cvv+"\u201d appears in "+ch.name}}
var vh2=X.tok(left);if(!vh2&&fn==="COUNT"&&!/\u0001/.test(left)&&(!left||/^(?:rows?|records?|entries|items?|lines|cells|values?)$/i.test(left))){if(!cl2)return{f:"=COUNTA("+X.rng(M.H[0])+")",w:"counts the filled rows"};return agg(X,"COUNT",null,cl2)}
if(!vh2&&fn==="COUNT"&&cl2)return agg(X,"COUNT",null,cl2);
if(!vh2){var lh=left.match(new RegExp(TK));vh2=lh?X.park[+lh[1]]:null}
if(!vh2)return{err:"Which column should I "+kw+"? Try: "+kw+" "+(M.H[1]?M.H[1].name:"Qty")};
if(fn!=="COUNT"&&!X.num(vh2)&&fn!=="MAX"&&fn!=="MIN")return{err:vh2.name+" holds text, so "+kw+" doesn\u2019t make sense for it. Try \u201ccount "+vh2.name+"\u201d instead."};
return agg(X,fn,vh2,cl2)}
return null}
var pv=0;function preview(f,row){var id="ZZ"+(9000+(pv++%900)),Cs=C(),v;Cs[id]={raw:f,fmt:{},numfmt:"general"};try{v=A.value(id);if(v===""||v==null)v=A.text(id)}catch(e){v="?"}delete Cs[id];return v}
function explain(r,M){var u=M.u,v=preview(r.f,r.row);v=typeof v==="number"?+v.toPrecision(10):v;if(r.nf==="percent"&&typeof v==="number")v=+(v*100).toPrecision(6)+"%";var show=r.row?(M.rows[0]?"For row "+(u.r1+2)+" it gives "+v+".":""):"On your data it gives "+v+".";
var tipC=L(u.c2+1),tip=r.row?"Say \u201cput it in "+tipC+"\u201d and I\u2019ll fill it down every row (or \u201cadd a column called "+(r.label||"Result")+"\u201d).":"Say \u201cput it in "+L(u.c2+2)+"1\u201d (or any empty cell) and I\u2019ll type it in for you.";
return"Here\u2019s a formula for that:\n\n"+r.f+"\n\nIt "+r.w+". "+show+(r.row?"":" It covers rows "+(u.r1+2)+" to "+(u.r2+1)+", so widen the range if you add data below.")+"\n\n"+tip}
/* ---- writing into the sheet (one undo step) ---- */
function put(ids,fn,nf){if(!ids.length)return"There\u2019s nothing to write.";for(var i=0;i<ids.length;i++)if(locked(ids[i]))return ids[i]+" is locked by sheet protection. Unprotect it first.";var mr=0,mc=0;ids.forEach(function(id){var p=DX.parse(id);mr=Math.max(mr,p.r);mc=Math.max(mc,p.c)});var lim=A.limits;if(mr>=lim.maxRows||mc>=lim.maxCols)return"That is outside the sheet limit.";
var before=A.snapshot();if(mr>=A.numRows)A.grow(mr+1-A.numRows,0,true);if(mc>=A.numCols)A.grow(0,mc+1-A.numCols,true);var Cs=C();ids.forEach(function(id,i){var c=Cs[id]||(Cs[id]={raw:"",fmt:{},numfmt:"general"});c.raw=fn(id,i);if(nf&&String(c.raw).charAt(0)==="=")c.numfmt=nf});DX.undo(before);pill("COSMOS formula");return 0}
function insert(r,M,tgt,name){var u=M.u,ids,fn;
if(r.row){var colL=tgt?tgt.replace(/\d+/g,"").toUpperCase():L(u.c2+1),p=DX.parse(colL+"1");ids=[];for(var rr=u.r1+1;rr<=u.r2;rr++){if(fil(DX.ref(p.c,rr)))return"Column "+colL+" already has data in row "+(rr+1)+". Pick an empty column, for example "+L(u.c2+1)+"."; ids.push(DX.ref(p.c,rr))}
var hid=DX.ref(p.c,u.r1),wH=!fil(hid);if(wH)ids.unshift(hid);var lab=name||r.label||"Result",e=put(ids,function(id,i){if(wH&&i===0)return lab;var k=ids.indexOf(id)-(wH?1:0);return A.shiftFormula(r.f,0,k)},r.nf);return e||"Filled "+colL+(u.r1+2)+":"+colL+(u.r2+1)+" with "+r.f+(wH?" under the heading \u201c"+lab+"\u201d":"")+" ("+(u.r2-u.r1)+" rows). Ctrl+Z undoes it."}
var cell=(tgt||A.selected).toUpperCase();if(/^[A-Z]+$/.test(cell))cell+=(u.r2+2);if(!DX.parse(cell))return"I couldn\u2019t tell which cell you mean.";if(fil(cell)&&!tgt)return cell+" already has something in it. Say where to put it, for example \u201cput it in "+L(u.c2+2)+"1\u201d.";
if(fil(cell))return cell+" already has data. Pick an empty cell.";var e2=put([cell],function(){return r.f},r.nf);return e2||"Put "+r.f+" in "+cell+". It shows "+A.text(cell)+". Ctrl+Z undoes it."}
/* ---- handlers ---- */
function request(q){var s=Z.cl(q),d=null,m;
if(m=s.match(/^(?:(?:write|give|make|create|build|generate|show|get|need|want|find)(?:\s+me)?\s+)?(?:an?\s+|the\s+)?(?:excel\s+|sheet\s+)?formulas?\s*(?:to|for|that|which|that will|to help me|to get|to find|to calculate|so that|:)?\s*(.+)$/i))d=m[1];
else if(m=s.match(/^(?:how (?:do|can|would|could) (?:i|you|we)|how to|what(?:'s| is) the (?:best )?way to|what(?:'s| is) the formula (?:to|for))\s+(.+)$/i))d=m[1];
if(!d&&/\bformulas?\b/i.test(s)){d=s.replace(/\b(?:an?\s+|the\s+)?(?:excel\s+)?formulas?\b/ig," ").replace(/\s+/g," ").trim()}var forced=!!d;if(!d&&fmode&&!/^\/|^(?:put|write|insert|add|use|fill|apply)\s+(?:it|that|this)\b/i.test(s))d=s;if(!d)return;
var M=Z.model();if(!M)return"The sheet is empty, so there\u2019s nothing to build a formula from yet. Type your headings and a few rows first.";
d=d.replace(/^(?:calculate|compute|work out|get|find|figure out)\s+(?=(?:the\s+)?(?:sum|total|average|mean|median|max|min|count|number|percent|running|rank))/i,"");
var r=gen(M,d);if(!r){if(!forced&&!fmode)return;return"I couldn\u2019t turn that into a formula yet. Here\u2019s what I can write:\n\u2022 sum / average / count / max / min of Qty (add \u201cwhere Item is Pen\u201d)\n\u2022 Qty times Price, Qty minus Price, Qty divided by Price\n\u2022 if Qty > 3 then High else Low\n\u2022 percent of total for Qty, running total of Qty, rank Qty\n\u2022 add 18% tax to Price, 10% discount on Price\n\u2022 join Item and Qty with a dash, first 3 letters of Item\n\u2022 look up Price for Pen"}
if(r.err)return r.err;last={f:r.f,row:r.row,nf:r.nf,label:r.label};return explain(r,M)}
function putIt(q){var s=Z.cl(q),m=s.match(/^(?:(?:put|write|insert|type|enter|place|paste|use|apply|add|fill)\s+(?:it|that|this|the formula)(?:\s+down)?(?:\s+(?:in|into|at|to|on|under|as))?(?:\s+(?:cell|column|col))?\s*(here|[a-z]{1,3}\d*)?|(?:fill it down|insert it|use it|do it))$/i);if(!m)return;
if(!last)return"I don\u2019t have a formula ready yet. Ask for one first, for example: write a formula to sum Qty where Item is Pen.";var M=Z.model();if(!M)return"The sheet is empty.";var t=m[1]&&!/^here$/i.test(m[1])?m[1]:null;return insert(last,M,t)}
function addCol(q){var s=Z.cl(q),m=s.match(/^(?:add|create|insert|make)\s+(?:a\s+|an\s+)?(?:new\s+)?column\s+(?:called|named|titled|labell?ed|for)?\s*["\u201c']?(.+?)["\u201d']?\s+(?:with|that|which|=|as|using|to show|showing|containing|where it is|equal to|of)\s+(.+)$/i);if(!m)return;var M=Z.model();if(!M)return"The sheet is empty.";
var r=gen(M,m[2]);if(!r)return"I couldn\u2019t turn \u201c"+m[2]+"\u201d into a formula. Try something like: add a column called Total with Qty times Price.";if(r.err)return r.err;last={f:r.f,row:r.row,nf:r.nf,label:r.label};if(!r.row)return explain(r,M);return insert(r,M,null,m[1].trim())}
function help(q){if(!/^\/?help$/i.test(q))return;var o=CX.answers.filter(function(f){return f!==help})[0](q);return o&&o+"\n\nFormula writer:\n\u2022 write a formula to sum Qty where Item is Pen\n\u2022 formula for Qty times Price, then: put it in D\n\u2022 add a column called Total with Qty times Price\n\u2022 how do I find the average Price? (or use the Formula tab)"}
["Chat","Agent","Formula","Analyze","Build"].forEach(function(k){var e=document.getElementById("itab"+k);if(e)e.addEventListener("click",function(){fmode=k==="Formula"})});
CX.answers.unshift(help,addCol,putIt,request);
})();

/* script[208] #cosmos-errors-step7 (orig L6458) */
(function(){var A=AmiyoApp,Z=CX.lib,E=AmiyoSheetEngine,pending=false,lastScan=null;
/* COSMOS step 7: error finder and fixer. Finds visible errors (#DIV/0! #NAME? ...) and silent mistakes (short ranges, text in number columns,
   inconsistent formulas, circular chains, stray spaces), explains each in plain words, and fixes them with ONE Ctrl+Z. */
function C(){return DX.sheet().cells}
function fil(id){var c=C()[id];return!!c&&c.raw!==""&&c.raw!=null}
function L(c){return DX.ref(c,0).slice(0,-1)}
function R(id){var c=C()[id];return c&&c.raw!=null?String(c.raw):""}
function locked(id){return A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id)}
function pill(t){var e=document.getElementById("ctxLastAction");if(e)e.textContent=t}
function used(){var r1=1e9,r2=-1,c1=1e9,c2=-1;Object.keys(C()).forEach(function(id){if(!fil(id))return;var p=DX.parse(id);if(!p)return;r1=Math.min(r1,p.r);r2=Math.max(r2,p.r);c1=Math.min(c1,p.c);c2=Math.max(c2,p.c)});return r2<0?null:{r1:r1,r2:r2,c1:c1,c2:c2}}
function isF(s){return s.charAt(0)==="="&&s.length>1}
function code(id){var v=A.value(id);if(v&&typeof v==="object"&&v.error)return String(v.error);var t=String(A.text(id));return/^#[A-Z0-9\/!?]{2,}$/.test(t)?t.replace(/[#!?\/]/g,""):""}
function sym(c){return{DIV0:"#DIV/0!",NAME:"#NAME?",REF:"#REF!",VALUE:"#VALUE!",NA:"#N/A",NUM:"#NUM!",CIRCULAR:"#CIRCULAR!"}[c]||"#"+c}
function numv(id){var v=A.value(id);return typeof v==="number"?v:null}
function strv(id){var v=A.value(id);return typeof v==="string"?v:null}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
var pv=0;function preview(f){var id="ZZ"+(9000+(pv++%900)),Cs=C(),v,t;Cs[id]={raw:f,fmt:{},numfmt:"general"};try{v=A.value(id);t=String(A.text(id))}catch(e){v={error:"X"}}delete Cs[id];return{v:v,t:t,err:v&&typeof v==="object"&&v.error?String(v.error):""}}
function strip(f){return f.replace(/"(?:[^"]|"")*"/g,'""')}
var REFRE=/(?:^|[^A-Za-z0-9_.!'])(\$?[A-Z]{1,3}\$?\d{1,6})(?::(\$?[A-Z]{1,3}\$?\d{1,6}))?(?![A-Za-z0-9_(])/g;
function refsOf(f){var s=strip(f).toUpperCase(),o=[],m;REFRE.lastIndex=0;while(m=REFRE.exec(s)){var a=m[1].replace(/\$/g,""),b=m[2]?m[2].replace(/\$/g,""):null;o.push({a:a,b:b,text:m[2]?m[1]+":"+m[2]:m[1]})}return o}
function cellsIn(r){if(!r.b)return[r.a];var p=DX.parse(r.a),q=DX.parse(r.b),o=[];if(!p||!q)return o;for(var y=Math.min(p.r,q.r);y<=Math.max(p.r,q.r)&&o.length<400;y++)for(var x=Math.min(p.c,q.c);x<=Math.max(p.c,q.c);x++)o.push(DX.ref(x,y));return o}
function show(v){return v===""||v==null?"(empty)":String(v)}
/* ---------- scan ---------- */
function scan(){var u=used(),items={},cnt=0;if(!u)return{n:0,items:[],u:null};
var HDR=[],hasH=false,hd={};
(function(){var t=0,n=0;for(var c=u.c1;c<=u.c2;c++){var id=L(c)+(u.r1+1);if(!fil(id))continue;t++;if(strv(id)!==null&&!isF(R(id)))n++}hasH=t>1&&n>=t*.6})();
var rs=u.r1+(hasH?1:0);
for(var c=u.c1;c<=u.c2;c++){var hid=L(c)+(u.r1+1);hd[c]=hasH&&fil(hid)?String(A.text(hid)).trim():"column "+L(c)}
function name(c){return hd[c]||"column "+L(c)}
function put(id,it){it.id=id;var o=items[id];if(!o){items[id]=it;return}if(it.sev<o.sev){it.notes=(o.notes||[]).concat([o.msg]);items[id]=it}else{o.notes=(o.notes||[]).concat([it.msg])}}
var colNum={};for(var c=u.c1;c<=u.c2;c++){var nn=0,tt=0;for(var r=rs;r<=u.r2;r++){var id=L(c)+(r+1);if(!fil(id))continue;var f=isF(R(id));if(f&&code(id)){tt++;nn++;continue}tt++;if(numv(id)!==null)nn++}colNum[c]=tt>=3&&nn>=tt*.7&&nn>=2}
/* header lookup for NAME errors */
var heads=[];for(var c=u.c1;c<=u.c2;c++)if(hasH&&fil(L(c)+(u.r1+1))&&strv(L(c)+(u.r1+1))!==null)heads.push({n:hd[c],c:c});heads.sort(function(a,b){return b.n.length-a.n.length});
var keys=Object.keys(C()).filter(fil);
/* circular chain */
function chain(id){var seen={},path=[];function go(x,d){if(d>40)return false;var f=R(x);if(!isF(f))return false;var rr=refsOf(f);for(var i=0;i<rr.length;i++){var cs=cellsIn(rr[i]);for(var k=0;k<cs.length;k++){var y=cs[k];if(y===id){path.push(x);return true}if(seen[y])continue;seen[y]=1;if(go(y,d+1)){path.push(x);return true}}}return false}
return go(id,0)?path.reverse().concat([id]):null}
keys.forEach(function(id){cnt++;var p=DX.parse(id);if(!p)return;var raw=R(id);
if(isF(raw)){var cd=code(id);
if(cd){var body=raw.slice(1),rr=refsOf(raw),msg,fix=null,sev=0,wrapped=false;
if(cd==="DIV0"){var dv=[],m,re=/\/\s*(\$?[A-Za-z]{1,3}\$?\d{1,6})(?![\d:(A-Za-z])/g,sb=strip(raw);while(m=re.exec(sb))dv.push(m[1].replace(/\$/g,"").toUpperCase());
var bad=dv.filter(function(x){var n=numv(x);return n===0||!fil(x)});var cause=bad.length?bad[0]:null;
msg=id+" shows #DIV/0!: "+(cause?cause+(fil(cause)?" is 0":" is empty")+", and a formula can't divide by it.":"something is divided by zero or an empty cell.");
var cand=(cause&&(sb.match(/\//g)||[]).length===1)?'=IF('+cause+'=0,"",'+body+')':'=IFERROR('+body+',"")';
var pr=preview(cand);if(!pr.err)fix={raw:cand,safe:true,label:cand}}
else if(cd==="NAME"){var fns=[],m2,re2=/(^|[^A-Za-z0-9_.])([A-Za-z][A-Za-z0-9.]*)\s*\(/g,sb2=strip(raw);while(m2=re2.exec(sb2)){var fnm=m2[2].toUpperCase();if(!E.FUNCTIONS[fnm]&&fns.indexOf(fnm)<0)fns.push(fnm)}
var nf=raw,sug=[],miss=[];fns.forEach(function(f){var best=null,bd=9;Object.keys(E.FUNCTIONS).forEach(function(k){var d=lev(f,k);if(d<bd||(d===bd&&best&&k.length<best.length)){bd=d;best=k}});if(best&&bd<=Math.max(1,Math.floor(f.length/3))&&bd<=2){sug.push(f+" \u2192 "+best);nf=nf.replace(new RegExp("(^|[^A-Za-z0-9_.])"+f.replace(/\./g,"\\.")+"(\\s*\\()","gi"),"$1"+best+"$2")}else miss.push(f)});
var hn=[];if(!fns.length||miss.length||true){heads.forEach(function(h){var re3=new RegExp("(^|[^A-Za-z0-9_.!\"'])"+h.n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Za-z0-9_(])","gi");if(re3.test(strip(nf))){hn.push(h.n+" \u2192 "+L(h.c)+(p.r+1));nf=nf.replace(re3,function(_,a){return a+L(h.c)+(p.r+1)})}})}
if(fns.length&&!miss.length&&sug.length||hn.length){var pr2=preview(nf);if(!pr2.err)fix={raw:nf,safe:true,label:nf}}
var parts=[];if(sug.length)parts.push("looks like a typo ("+sug.join(", ")+")");if(miss.length)parts.push(miss.join(", ")+" is not a function I know.");if(hn.length)parts.push("it uses the heading name instead of a cell ("+hn.join(", ")+")");
msg=id+" shows #NAME?: "+(parts.length?parts.join("; "):"a function or name is misspelled.")+(parts.length&&!/\.$/.test(parts[parts.length-1])?".":"")+(fix?"":" Check the spelling.")}
else if(cd==="REF"){msg=id+" shows #REF!: it points at a cell that was deleted. Retype that part of the formula."}
else if(cd==="VALUE"){var txt=[];rr.forEach(function(r){cellsIn(r).forEach(function(x){if(fil(x)&&strv(x)!==null&&!isF(R(x))&&txt.length<3)txt.push(x+' holds the text "'+strv(x)+'"')})});
var up=[];rr.forEach(function(r){cellsIn(r).forEach(function(x){if(x!==id&&code(x)&&up.length<2)up.push(x)})});
if(!txt.length&&up.length){msg=id+" shows #VALUE! because it uses "+up.join(" and ")+", which "+(up.length>1?"have":"has")+" an error. Fix that first.";sev=1}
else{msg=id+" shows #VALUE!: "+(txt.length?txt.join(", ")+", so the maths fails.":"a value has the wrong type for this formula.");var cv='=IFERROR('+body+',"")';if(!preview(cv).err)fix={raw:cv,safe:false,label:cv+" (hides the error; the text is still there)"}}}
else if(cd==="NA"){msg=id+" shows #N/A: a lookup found no match. Check the value you are looking for exists in the list.";var cn='=IFERROR('+body+',"Not found")';fix={raw:cn,safe:false,label:cn}}
else if(cd==="NUM"){msg=id+" shows #NUM!: the result is not a valid number (for example a square root of a negative)."}
else if(cd==="CIRCULAR"){var ch=chain(id);msg=id+" shows #CIRCULAR!: it depends on itself"+(ch?" ("+ch.join(" \u2192 ")+")":"")+". Change one of those formulas to break the loop."}
else msg=id+" shows "+sym(cd)+".";
put(id,{type:"error",sev:sev,msg:msg,fix:fix,err:sym(cd)});return}
/* no error: silent problems in formulas */
var sb3=strip(raw),mm,reR=/(^|[^A-Za-z0-9_.!'])(\$?)([A-Z]{1,3})(\$?)(\d{1,6}):(\$?)([A-Z]{1,3})(\$?)(\d{1,6})(?![A-Za-z0-9_(])/gi,nraw=raw,short=null;
var ranges=[];while(mm=reR.exec(sb3)){ranges.push({txt:mm[2]+mm[3]+mm[4]+mm[5]+":"+mm[6]+mm[7]+mm[8]+mm[9],c1:mm[3].toUpperCase(),c2:mm[7].toUpperCase(),r1:+mm[5],r2:+mm[9],d1:mm[2]+mm[3]+mm[4]+mm[5],d2:mm[6]+mm[7]+mm[8]})}
for(var i=0;i<ranges.length&&!short;i++){var g=ranges[i];if(g.c1!==g.c2||g.r2<g.r1)continue;var cc=DX.parse(g.c1+"1").c,lastr=g.r2,nx=g.c1+(lastr+1);
if(nx===id)continue;var ext=0;while(fil(g.c1+(lastr+1))&&g.c1+(lastr+1)!==id&&!isF(R(g.c1+(lastr+1)))&&numv(g.c1+(lastr+1))!==null){lastr++;ext++}
if(ext){var nr=g.d1+":"+g.d2+lastr;nraw=raw.replace(g.txt,nr);short={g:g,last:lastr,ext:ext,nraw:nraw}}}
if(short){put(id,{type:"short",sev:1,msg:id+" adds "+short.g.txt+" but "+short.g.c1+" has numbers down to row "+short.last+" ("+short.ext+" row"+(short.ext>1?"s":"")+" left out).",fix:{raw:short.nraw,safe:(p.r+1)>short.last,label:short.nraw}});return}
for(var j=0;j<ranges.length;j++){var g2=ranges[j],cs=cellsIn({a:(g2.c1+g2.r1),b:(g2.c2+g2.r2)});if(cs.length&&cs.every(function(x){return!fil(x)})){var near=[];for(var cc2=u.c1;cc2<=u.c2;cc2++)if(colNum[cc2])near.push(L(cc2)+" ("+hd[cc2]+")");put(id,{type:"empty",sev:1,msg:id+" uses "+g2.txt+", which is completely empty"+(near.length?". Columns with numbers: "+near.join(", ")+".":"."),fix:null});return}}
}else{
/* typed values */
var sv=strv(id),colI=p.c;
if(raw.charAt(0)==="'"&&colNum[colI]&&/^[\s$\u20b9\u20ac\u00a3]*-?[\d,]*\.?\d+\s*%?\s*$/.test(raw.slice(1))&&p.r>=rs){var nv=raw.slice(1).replace(/[\s$\u20b9\u20ac\u00a3,]/g,"");put(id,{type:"textnum",sev:1,msg:id+" holds the number "+raw.slice(1).trim()+" as text, so sums skip it.",fix:{raw:nv,safe:true,label:nv}})}
else if(sv!==null&&colNum[colI]&&p.r>=rs&&!/^(?:n\/?a|na|-|\u2014|\u2013|none|nil|null|tbd|\?)$/i.test(sv.trim())){put(id,{type:"stray",sev:1,msg:id+' holds the text "'+sv+'" in '+name(colI)+", a column of numbers. Type a number or clear it.",fix:null})}
else if(sv!==null&&/^\s|\s$|\s{2,}/.test(raw)&&raw.charAt(0)!=="'"){var tr=raw.replace(/\s+/g," ").trim();put(id,{type:"spaces",sev:2,msg:id+' has extra spaces ("'+raw.replace(/ /g,"\u00b7")+'"), which breaks matching and lookups.',fix:{raw:tr,safe:true,label:tr}})}}
});
/* inconsistent formulas down a column */
function unwrap(f){for(var i=0;i<3;i++){var m=f.match(/^=\s*IFERROR\(([\s\S]*),\s*(?:""|0|"[^"]*")\s*\)\s*$/i)||f.match(/^=\s*IF\(\s*\$?[A-Z]{1,3}\$?\d+\s*=\s*0\s*,\s*""\s*,([\s\S]*)\)\s*$/i);if(!m)break;f="="+m[1].trim()}return f}
function norm(f,p){return strip(unwrap(f)).replace(/(^|[^A-Za-z0-9_.!'])(\$?)([A-Z]{1,3})(\$?)(\d{1,6})(?![A-Za-z0-9_(])/gi,function(_,a,d1,cl,d2,rw){var q=DX.parse(cl.toUpperCase()+"1");return a+(d1?"C"+q.c:"C["+(q.c-p.c)+"]")+(d2?"R"+rw:"R["+(rw-1-p.r)+"]")})}
var AGG=/^=\s*(?:SUM|AVERAGE|COUNT|COUNTA|MIN|MAX|MEDIAN|SUBTOTAL)\s*\(/i;
for(var c=u.c1;c<=u.c2;c++){var fs=[],pat={};for(var r=rs;r<=u.r2;r++){var id=L(c)+(r+1),rw=R(id);if(!isF(rw)||AGG.test(rw))continue;var pp=DX.parse(id),nk=norm(rw,pp);fs.push({id:id,r:r,k:nk,raw:rw});pat[nk]=(pat[nk]||[]).concat([id])}
if(fs.length<3)continue;var top=null;Object.keys(pat).forEach(function(k){if(!top||pat[k].length>pat[top].length)top=k});if(pat[top].length<fs.length*.6)continue;var sample=fs.filter(function(f){return f.k===top})[0],lo=fs[0].r,hi=fs[fs.length-1].r;
function want(id){var pp=DX.parse(id);return A.shiftFormula(sample.raw,pp.c-DX.parse(sample.id).c,pp.r-DX.parse(sample.id).r)}
fs.forEach(function(f){if(f.k===top)return;var w=want(f.id);put(f.id,{type:"incons",sev:1,msg:f.id+" has "+f.raw+" but the formulas around it follow "+w+".",fix:{raw:w,safe:false,label:w}})});
for(var r=lo;r<=hi;r++){var id=L(c)+(r+1);if(fil(id)&&!isF(R(id))&&!AGG.test(R(id))){var w2=want(id);put(id,{type:"hard",sev:1,msg:id+" is a typed value ("+show(R(id))+") in a column of formulas; the others use "+w2+".",fix:{raw:w2,safe:false,label:w2}})}}}
/* blanks in number columns */
for(var c=u.c1;c<=u.c2;c++){if(!colNum[c])continue;var bl=[];for(var r=rs;r<=u.r2;r++){var id=L(c)+(r+1);if(fil(id))continue;var rowF=0,rowT=0;for(var k=u.c1;k<=u.c2;k++){rowT++;if(fil(L(k)+(r+1)))rowF++}if(rowF>=Math.max(1,rowT*.5))bl.push(id)}
if(bl.length&&!items[bl[0]])put(bl[0],{type:"blank",sev:2,msg:bl.slice(0,5).join(", ")+(bl.length>5?" (+"+(bl.length-5)+" more)":"")+(bl.length>1?" are":" is")+" empty in "+name(c)+" while the rest of the row is filled.",fix:null})}
/* duplicate headings */
if(hasH){var sn={};for(var c=u.c1;c<=u.c2;c++){var id=L(c)+(u.r1+1);if(!fil(id)||strv(id)===null)continue;var k=String(A.text(id)).trim().toLowerCase();if(sn[k])put(id,{type:"duphead",sev:2,msg:id+' repeats the heading "'+hd[c]+'" from '+sn[k]+". Names that match confuse lookups and my questions.",fix:null});else sn[k]=id}}
/* same word spelled two ways in a text column */
for(var c=u.c1;c<=u.c2;c++){if(colNum[c])continue;var g={};for(var r=rs;r<=u.r2;r++){var id=L(c)+(r+1);if(!fil(id)||isF(R(id)))continue;var sv=strv(id);if(sv===null)continue;var k=sv.replace(/\s+/g," ").trim().toLowerCase();(g[k]=g[k]||{}),g[k][sv.trim()]=(g[k][sv.trim()]||[]).concat([id])}
Object.keys(g).forEach(function(k){var forms=Object.keys(g[k]);if(forms.length<2)return;var best=forms.sort(function(a,b){return g[k][b].length-g[k][a].length})[0];forms.forEach(function(f){if(f===best)return;g[k][f].forEach(function(id){if(!items[id]||items[id].sev>2)put(id,{type:"spell",sev:2,msg:id+' says "'+f+'" but the same word appears as "'+best+'" elsewhere in '+name(c)+".",fix:{raw:best,safe:false,label:best}})})})})}
var list=Object.keys(items).map(function(k){return items[k]});list.sort(function(a,b){if(a.sev!==b.sev)return a.sev-b.sev;var x=DX.parse(a.id),y=DX.parse(b.id);return x.c-y.c||x.r-y.r});
return{n:cnt,items:list,u:u}}
CX.errScan=scan;
/* ---------- reporting ---------- */
var SEC=["Errors","Likely mistakes","Worth a look"];
function line(it){return"\u2022 "+it.msg+(it.fix?"\n   \u21b3 fix: "+it.fix.label+(it.fix.safe?"":" (needs your OK)"):"")}
function report(sc){if(!sc.u)return"The sheet is empty, so there is nothing to check yet.";if(!sc.items.length)return"I checked "+sc.n+" filled cells and everything looks good. No errors, and the formulas, ranges, number columns and spelling all line up.";
var o=["I checked "+sc.n+" filled cells and found "+sc.items.length+" thing"+(sc.items.length>1?"s":"")+" worth a look."],safe=sc.items.filter(function(i){return i.fix&&i.fix.safe}),ask=sc.items.filter(function(i){return i.fix&&!i.fix.safe}),none=sc.items.filter(function(i){return!i.fix});
for(var s=0;s<3;s++){var g=sc.items.filter(function(i){return i.sev===s});if(!g.length)continue;o.push("");o.push(SEC[s]+" ("+g.length+"):");g.slice(0,8).forEach(function(i){o.push(line(i));if(i.notes&&i.notes.length)o.push("   also: "+i.notes[0].replace(/^[A-Z]+\d+\s/,""))});if(g.length>8)o.push("...and "+(g.length-8)+" more.")}
o.push("");if(safe.length)o.push("I can fix "+safe.length+" of these right away without touching your data (Ctrl+Z undoes it). Just say \u201cfix errors\u201d.");if(ask.length)o.push(ask.length+" need your OK first. Say \u201cfix "+ask[0].id+"\u201d for one cell, or \u201cfix everything\u201d for all.");if(none.length)o.push(none.length+" are your call, since I can\u2019t guess the right answer.");return o.join("\n")}
/* ---------- applying fixes ---------- */
function recalc(){try{A.fullRecalc&&A.fullRecalc()}catch(e){}}
function fixIds(ids,inc,single){var before=A.snapshot(),done=[],touched={},skipped=[];
for(var pass=0;pass<4;pass++){var sc=scan(),todo=sc.items.filter(function(i){return i.fix&&!touched[i.id]&&(ids?ids.indexOf(i.id)>=0:(inc||i.fix.safe))});if(!todo.length)break;
todo.forEach(function(i){touched[i.id]=1;if(locked(i.id)){skipped.push(i.id);return}var Cs=C(),c=Cs[i.id]||(Cs[i.id]={raw:"",fmt:{},numfmt:"general"});done.push({id:i.id,from:String(c.raw),to:i.fix.raw});c.raw=i.fix.raw});recalc();if(ids)break}
if(done.length){DX.undo(before);pill("COSMOS fix");try{A.renderAll()}catch(e){}}
return{done:done,skipped:skipped}}
function afterFix(r,what){if(!r.done.length)return r.skipped.length?"Cell"+(r.skipped.length>1?"s ":" ")+r.skipped.join(", ")+(r.skipped.length>1?" are":" is")+" locked by sheet protection. Unprotect the sheet first.":"There was nothing I could fix automatically.";
var o=["Fixed "+r.done.length+" cell"+(r.done.length>1?"s":"")+what+":"];r.done.slice(0,8).forEach(function(d){var t=String(A.text(d.id));o.push("\u2022 "+d.id+": "+(d.from||"(empty)")+" \u2192 "+d.to+"  (shows "+(t===""?"blank":t)+")")});if(r.done.length>8)o.push("...and "+(r.done.length-8)+" more.");
if(r.skipped.length)o.push("Skipped (locked): "+r.skipped.join(", ")+".");
var sc=scan(),left=sc.items.length;lastScan=sc;o.push("");o.push("Ctrl+Z undoes all of it. "+(left?left+" thing"+(left>1?"s":"")+" still need"+(left>1?"":"s")+" a look \u2014 say \u201ccheck for errors\u201d to see them.":"I re-checked the sheet and it looks clean."));pending=left>0;return o.join("\n")}
/* ---------- single cell ---------- */
function cellsFrom(s){var out=[],m,re=/\b([a-z]{1,3}\d{1,6})(?::([a-z]{1,3}\d{1,6}))?\b/gi;while(m=re.exec(s)){if(m[2]){var cs=cellsIn({a:m[1].toUpperCase(),b:m[2].toUpperCase()});out=out.concat(cs)}else out.push(m[1].toUpperCase())}return out}
function diagnose(id){var raw=R(id);var sc=scan(),it=sc.items.filter(function(i){return i.id===id})[0];
var head=[raw===""?"Cell "+id+" is empty.":"Cell "+id+": "+(isF(raw)?raw+"  \u2192  ":"")+String(A.text(id))];
if(!it)return head.concat([raw===""?"Nothing to check there.":"No problem found"+(isF(raw)?": the formula calculates without errors and follows its neighbours.":".")]).join("\n");
var o=head.concat([it.msg]);if(it.notes&&it.notes.length)o.push("Also: "+it.notes.join(" "));o.push(it.fix?"Suggested fix: "+it.fix.label+"\nSay \u201cfix "+id+"\u201d to apply it.":"I can't fix this one automatically. It needs you to decide.");try{A.select(id)}catch(e){}return o.join("\n")}
/* ---------- handlers ---------- */
function cl(q){return Z.cl(q).replace(/\s+/g," ")}
var FIXV="(?:fix|repair|correct|resolve|solve|rectify|sort out|clean up|tidy up|heal)",ERRW="(?:errors?|mistakes?|problems?|issues?|bugs?|faults?|wrong ones?|broken ones?)";
function handler(q){var s=cl(q),m;
if(/^(?:yes|yep|yeah|ok|okay|sure|go ahead|do it|please do|apply|apply (?:it|them|those|the fix(?:es)?)|fix (?:it|them|these|those)(?: all)?)$/i.test(s)){if(!pending)return;pending=false;if(!lastScan||!lastScan.items.some(function(i){return i.fix&&i.fix.safe})){var f1=lastScan&&lastScan.items.filter(function(i){return i.fix})[0];return"I checked: nothing here is safe to change on its own."+(f1?" Say \u201cfix "+f1.id+"\u201d to apply my suggestion for it, or \u201cfix everything\u201d for all suggestions.":" Each one needs you to decide.")}var r0=fixIds(null,false);return afterFix(r0," with safe fixes")}
var wasP=pending;pending=false;
if(/^(?:\/fix|\/errors? fix)$/i.test(s)||new RegExp("^"+FIXV+"\\s+(?:all\\s+|the\\s+|my\\s+|these\\s+|those\\s+|any\\s+|every\\s+)*(?:formula\\s+|sheet\\s+)?"+ERRW+"(?:\\s+(?:in|on)\\s+(?:this|the|my)\\s+(?:sheet|data|workbook|worksheet|spreadsheet))?$","i").test(s)||new RegExp("^"+FIXV+"\\s+(?:all\\s+|the\\s+|my\\s+)*(?:formulas?|sheet|spreadsheet|data)$","i").test(s)){var r=fixIds(null,false);return afterFix(r," with safe fixes")}
if(new RegExp("^"+FIXV+"\\s+(?:absolutely\\s+)?(?:everything|all of them|them all|all)(?:\\s+(?:including|even|with)\\s+.*)?$","i").test(s)||/^fix (?:all|every) (?:the )?(?:errors?|problems?|mistakes?|issues?) (?:including|even|with) .+$/i.test(s)){var r1=fixIds(null,true);return afterFix(r1," (including ones that needed your OK)")}
if((m=s.match(new RegExp("^"+FIXV+"\\s+(?:the\\s+)?(?:(?:cells?|formulas?|errors?)\\s+(?:in|at|of)\\s+|cells?\\s+|error in\\s+|errors? in\\s+)?(.+)$","i")))&&(/\b[a-z]{1,3}\d{1,6}\b/i.test(m[1])||/^(?:this|the selected|current|selected|my selected)\s*(?:cell|formula)?$/i.test(m[1]))){var ids=/\b[a-z]{1,3}\d{1,6}\b/i.test(m[1])?cellsFrom(m[1]):[A.selected];var sc=scan(),hit=sc.items.filter(function(i){return ids.indexOf(i.id)>=0});
if(!hit.length)return (ids.length>1?"Cells ":"Cell ")+ids.join(", ")+" "+(ids.length>1?"have":"has")+" no problem I can see, so I left "+(ids.length>1?"them":"it")+" alone.";var can=hit.filter(function(i){return i.fix});if(!can.length)return "Cell "+hit.map(function(i){return i.id}).join(", ")+": "+hit.map(function(i){return i.msg.replace(/^[A-Z]+\d+\s/,"")}).join(" ")+"\nI can't fix that automatically. It needs you to decide.";
var rr=fixIds(can.map(function(i){return i.id}),true,true);if(!rr.done.length)return afterFix(rr,"");var o=[];rr.done.forEach(function(d){var t=String(A.text(d.id));o.push("Cell "+d.id+": "+(d.from?(String(d.from).trim()===String(d.to)?String(d.from).replace(/^ | $/g,"\u00b7"):d.from):"(empty)")+" \u2192 "+d.to+(code(d.id)?"  \u2014 still shows "+t+", check it":"  (now shows "+(t===""?"blank":t)+")"))});o.push("Ctrl+Z undoes it.");var nofix=hit.filter(function(i){return!i.fix});if(nofix.length)o.push("Not fixable automatically: "+nofix.map(function(i){return i.id}).join(", ")+".");return o.join("\n")}
if((m=s.match(/^(?:why (?:is|does|are|did|do)|what(?:'s| is) wrong (?:with|in|on)|what(?:'s| is) the (?:problem|error|issue) (?:with|in|on)|what happened (?:to|in)|what(?:'s| is) happening (?:in|with|to)|explain|diagnose|debug|check|inspect|review|look at|test|verify|is there (?:an? )?(?:error|problem|mistake|issue) (?:in|on|with))\s+(?:the\s+)?(?:cell\s+|formula\s+(?:in\s+)?)?(.+?)(?:\s+(?:showing|show|giving|give|returning|have|has|display(?:ing)?|saying|wrong|not working|an? (?:error|hash)|(?:the )?(?:error|hash)|\S*#\S*).*)?$/i))&&(/^[a-z]{1,3}\d{1,6}$/i.test(m[1].trim())||/^(?:this|the selected|current|selected|my selected)(?: cell| formula)?$/i.test(m[1].trim())||/^[a-z]{1,3}\d{1,6}\s+(?:and|,)\s+/i.test(m[1]))){var one=/^[a-z]{1,3}\d{1,6}$/i.test(m[1].trim())?m[1].trim().toUpperCase():/^[a-z]{1,3}\d{1,6}/i.test(m[1].trim())?m[1].trim().match(/^[a-z]{1,3}\d{1,6}/i)[0].toUpperCase():A.selected;return diagnose(one)}
if(/^(?:why (?:is|does|are)|what(?:'s| is) wrong with) (?:this|the selected|my selected) (?:cell|formula)(?: .*)?$/i.test(s)||/^(?:why (?:is|does) (?:it|this) (?:show|showing|give|giving|say|display)\w*\s+(?:an? )?(?:error|#)\S*.*)$/i.test(s))return diagnose(A.selected);
var cellRef=/\b[a-z]{1,3}\d{1,6}\b/i.test(s)&&!/#/.test(s);
var scanQ=/^\/errors?$/i.test(s)||(!cellRef||/#/.test(s)&&!/\b[a-z]{1,3}\d{1,6}\b(?!\s*:)/i.test(s.replace(/#\S+/g,"")))&&(/^(?:find|check|scan|search|look|detect|spot|show|list|review|audit|test|debug|diagnose|inspect|verify|validate|run|are there|is there|do i have|have i got|any|what|which|where|how many|count|why|is everything|are all|is all|is my|are my|does my|did i|tell me|give me)\b/i.test(s)||s.split(" ").length<=4)&&/\b(?:errors?|mistakes?|wrong|problems?|issues?|bugs?|broken|incorrect|inaccurate|faults?|#div\/?0?!?|#name\??|#ref!?|#value!?|#n\/?a|#num!?|circular|typos?|all ok|ok|correct|fine|right)\b/i.test(s)&&!/^(?:fix|repair|correct|resolve)\b/i.test(s);
if(scanQ||/^(?:check|debug|audit|review|verify|validate|scan|inspect|test|proofread)\s+(?:all\s+|every\s+|the\s+|my\s+|this\s+)*(?:formulas?|sheet|data|workbook|worksheet|spreadsheet|table|work)(?:\s+(?:for\s+)?(?:errors?|mistakes?|problems?|issues?))?$/i.test(s)||/^(?:is|are) (?:everything|my (?:sheet|data|formulas?|work)|this sheet|the sheet|all (?:the )?formulas?) (?:ok(?:ay)?|fine|correct|right|good|wrong|accurate)\??$/i.test(s)||/^what(?:'s| is) wrong(?: with (?:this|the|my) (?:sheet|data|workbook|spreadsheet|table))?$/i.test(s)){var sc2=scan();lastScan=sc2;pending=sc2.items.length>0;if(sc2.items.length)try{A.select(sc2.items[0].id)}catch(e){}return report(sc2)}
}
CX.answers.unshift(handler);
/* help text */
var s0=CX.say;CX.say=function(who,text){if(who==="COSMOS"&&typeof text==="string"&&/Change the sheet \(each is one Ctrl\+Z\):/.test(text)&&!/Error finder:/.test(text))text+="\n\nError finder:\n\u2022 check for errors, any mistakes in my sheet?\n\u2022 why is D5 showing an error, explain D5\n\u2022 fix errors (safe ones), fix D5, fix everything";return s0.call(this,who,text)};
/* Check Formula button: add the suggested fix to the existing dialog */
var btn=document.getElementById("btnReviewDebug");if(btn)btn.addEventListener("click",function(){setTimeout(function(){try{var id=A.range[0],b=document.getElementById("debugModalBody");if(!b)return;var old=b.querySelector(".cx-fixrow");if(old)old.remove();var sc=scan(),it=sc.items.filter(function(i){return i.id===id})[0];if(!it)return;var d=document.createElement("div");d.className="cx-fixrow";d.style.cssText="margin-top:10px;padding-top:8px;border-top:1px solid rgba(128,128,128,.35)";var p=document.createElement("p");p.textContent=it.msg;d.appendChild(p);if(it.fix){var f=document.createElement("p");f.textContent="Suggested fix: "+it.fix.label;d.appendChild(f);var bt=document.createElement("button");bt.type="button";bt.textContent="Apply fix";bt.className="tb-btn";bt.onclick=function(){var r=fixIds([id],true,true);bt.textContent=r.done.length?"Fixed (Ctrl+Z undoes)":"Could not apply";bt.disabled=true};d.appendChild(bt)}b.appendChild(d)}catch(e){}},120)},true);
})();

/* script[209] #cosmos-nlu-step2 (orig L6602) */
(function(){
var CX=window.CX;if(!CX||!CX.lib||CX.nl2)return;
var LB=CX.lib,A=window.AmiyoApp;
/* COSMOS step 2 (plan B): conditions in plain words. "how many scored above 40", "total sales in Delhi",
   "average marks of girls", "who scored below 35", "how many passed", "40 se zyada marks kitne".
   It reads the sheet, builds the condition itself and answers; anything it is not sure about is left to the older rules. */
var busy=0;
function esc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function R(x){return+x.toPrecision(12)}
function colL(c){return DX.ref(c,0).slice(0,-1)}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
var MUL={k:1e3,thousand:1e3,hajar:1e3,hazar:1e3,hazaar:1e3,lakh:1e5,lakhs:1e5,lac:1e5,lacs:1e5,crore:1e7,crores:1e7,million:1e6};
var NUM="(\\d[\\d,]*(?:\\.\\d+)?)(?:\\s*(k|thousand|hajar|hazar|hazaar|lakhs?|lacs?|crores?|million)(?![a-z]))?";
function pn(a,m){var n=parseFloat(String(a).replace(/,/g,""));return m?n*MUL[m.toLowerCase()]:n}
/* ---- words ---- */
var KW="scored above below between average highest lowest students passed failed greater smaller exceeding minimum maximum number total aged earning earns salary price priced sales".split(" ");
var CAT=/city|town|state|region|area|zone|category|type|gender|sex|status|dept|department|class|section|grade|country|branch|group|product|item|team|shift|mode|channel|source|location|place|district|village|school|subject|course/i;
var VERB=[[[/^(?:mark|score|point|grade|percent|result|total)/i],/\b(?:scor\w*|got|obtain\w*|secur\w*|marks?|points?|percent\w*)\b/i],[[/(?:salary|income|pay|wage|earn|ctc)/i,/amount/i],/\b(?:earn\w*|salary|salaries|paid|pays?|income|wages?)\b/i],[[/qty|quantit|unit|piece/i,/sale|revenue|sold|turnover/i],/\b(?:sold|sell\w*)\b/i],[[/sale|revenue|turnover/i],/\b(?:sales|revenue)\b/i],[[/price|cost|rate|mrp|fee/i,/amount/i],/\b(?:cost\w*|priced?|pricey|charge\w*|fees?)\b/i],[[/^age|years/i],/\b(?:aged?|old|older|younger)\b/i],[[/weight|^kg/i],/\b(?:weigh\w*|weight)\b/i],[[/height/i],/\b(?:tall|height)\b/i],[[/spent|expens|cost|amount/i],/\b(?:spen[dt]\w*|expens\w*)\b/i],[[/qty|quantit|unit|stock|piece/i],/\b(?:qty|quantit\w*|units?|stock|pieces)\b/i]];
var GM=[["male",/^(?:m|male|boy|man|gent)$/],["female",/^(?:f|female|girl|woman|lady)$/]];
var GW={male:/\b(?:males?|boys?|men|man|gents|ladke|ladka|chele|chhele)\b/i,female:/\b(?:females?|girls?|women|woman|ladies|ladkiyan|ladki|meye|meyera)\b/i};
function analyse(M){
 if(M._n2a)return M._n2a;
 var cols=M.H.map(function(h){var n=0,t=0,vals={},d=0;M.rows.forEach(function(r){var x=r.v[h.c];if(x.t==="")return;if(x.n!==null)n++;else{t++;var k=x.t.toLowerCase();if(!vals[k]){vals[k]=x.t;d++}}});return{c:h.c,name:h.name,nums:n,txts:t,vals:vals,distinct:d,num:n>0&&n>=t}});
 var lab=null;cols.forEach(function(c){if(!lab&&!c.num&&c.txts>0)lab=c});
 return(M._n2a={cols:cols,lab:lab})}
function colByName(an,p){var col=LB.res({H:an.cols.map(function(c){return{c:c.c,name:c.name}})},p);if(!col)return null;for(var i=0;i<an.cols.length;i++)if(an.cols[i].c===col.c)return an.cols[i];return null}
/* header or synonym mentioned in a bit of text -> column (numbers only if wantNum) */
function colIn(an,txt,wantNum){txt=" "+LB.norm(txt)+" ";var best=null,bs=0;an.cols.forEach(function(c){if(wantNum&&!c.num)return;var hn=LB.norm(c.name),s=0;if(!hn)return;if(txt.indexOf(" "+hn+" ")>=0||txt.indexOf(" "+hn+"s ")>=0||txt.indexOf(" "+hn.replace(/y$/,"ie")+"s ")>=0)s=100+hn.length;else hn.split(" ").forEach(function(w){if(w.length>=3&&(txt.indexOf(" "+w+" ")>=0||txt.indexOf(" "+w+"s ")>=0))s=Math.max(s,10+w.length)});if(s>bs){bs=s;best=c}});
 if(best)return best;var rawT=String(txt);for(var i=0;i<VERB.length&&!best;i++)if(VERB[i][1].test(rawT)){VERB[i][0].forEach(function(re){if(!best)an.cols.forEach(function(c){if(!best&&(!wantNum||c.num)&&re.test(c.name))best=c})})}return best}
/* ---- phrase tables ---- */
var CMP=[["ge","(?:at\\s*least|not\\s+less\\s+than|no\\s+less\\s+than|minimum(?:\\s+of)?|min(?:\\s+of)?|>=|\\u2265|greater\\s+than\\s+or\\s+equal\\s+to|more\\s+than\\s+or\\s+equal\\s+to|equal\\s+to\\s+or\\s+(?:more|above|greater)\\s+than)"],["le","(?:at\\s*most|not\\s+more\\s+than|no\\s+more\\s+than|maximum(?:\\s+of)?|max(?:\\s+of)?|<=|\\u2264|up\\s*to|less\\s+than\\s+or\\s+equal\\s+to|within|equal\\s+to\\s+or\\s+(?:less|below)\\s+than)"],["gt","(?:above|over|more\\s+than|greater\\s+than|higher\\s+than|bigger\\s+than|larger\\s+than|exceeding|exceeds?|beyond|>|crossing|crossed|upwards\\s+of|surpass\\w*)"],["lt","(?:below|under|less\\s+than|lower\\s+than|smaller\\s+than|fewer\\s+than|beneath|lesser\\s+than|<)"],["eq","(?:exactly|equal\\s+to|equals?|=)"]];
var CMPRE=new RegExp("(?:\\b|^|(?=[<>=\\u2265\\u2264]))(not\\s+)?("+CMP.map(function(x){return"(?:"+x[1]+")"}).join("|")+")\\s*(?:of\\s+)?"+NUM,"gi");
function opOf(w){w=w.toLowerCase().replace(/\s+/g," ");for(var i=0;i<CMP.length;i++)if(new RegExp("^"+CMP[i][1]+"$","i").test(w))return CMP[i][0];return"eq"}
var INV={gt:"le",ge:"lt",lt:"ge",le:"gt",eq:"ne"};
/* ---- Hinglish / Banglish number phrases ---- */
function local(s){
 var up="(?:zyada|jyada|jada|zyaada|upar|upore|ooper|beshi|besi|bashi|adhik|bada|boro|aage)",dn="(?:kam|kom|niche|nichhe|neeche|choto|chhota|kam\\s+hai)";
 var SE="(?:\\s+(?:se|theke|er|ke|cheye|chaite))?";
 s=s.replace(new RegExp(NUM+"\\s+(?:ya|ba|or)\\s+"+up+"\\b","gi"),function(m,a,k){return"at least "+a+(k?" "+k:"")});
 s=s.replace(new RegExp(NUM+"\\s+(?:ya|ba|or)\\s+"+dn+"\\b","gi"),function(m,a,k){return"at most "+a+(k?" "+k:"")});
 s=s.replace(new RegExp(NUM+SE+"\\s+"+up+"\\b","gi"),function(m,a,k){return"more than "+a+(k?" "+k:"")});
 s=s.replace(new RegExp(NUM+SE+"\\s+"+dn+"\\b","gi"),function(m,a,k){return"less than "+a+(k?" "+k:"")});
 s=s.replace(new RegExp(NUM+"\\s+(?:tak|porjonto|obdhi)\\b","gi"),function(m,a,k){return"at most "+a+(k?" "+k:"")});
 s=s.replace(new RegExp(NUM+"\\s+(?:ke\\s+barabar|barabar|er\\s+soman|soman)\\b","gi"),function(m,a,k){return"equal to "+a+(k?" "+k:"")});
 s=s.replace(/\b(?:kitne|kitni|kitna|koto\s*jon|kotojon|koto|koyta|kyta)\b/gi,"how many").replace(/\b(?:kul|mot)\b/gi,"total").replace(/\b(?:ausat|gor|gado)\b/gi,"average");
 s=s.replace(/\b(?:sabse|sobcheye|sobche)\s+(?:zyada|jyada|bada|beshi|boro)\b/gi,"highest").replace(/\b(?:sabse|sobcheye|sobche)\s+(?:kam|chota|chhota|kom|choto)\b/gi,"lowest");
 s=s.replace(/\b(?:kaun|kon|kis|kara|ke|ki)\s+(?=(?:ne\s+)?(?:scor\w*|got|mark))/gi,"who ").replace(/\b(?:pass|paas)\s+(?:hue|hua|hui|hoyeche|hoyechhe|kiye|korechhe)\b/gi,"passed").replace(/\b(?:fail)\s+(?:hue|hua|hui|hoyeche|hoyechhe|kiye|korechhe)\b/gi,"failed");
 return s.replace(/\b(?:hai|hain|he|batao|bolo|dikhao|dekhao|hoyeche|ache|achhe|aache|kya|ki|ne|ko)\b/gi," ")}
/* ---- parse ---- */
function parse(q){
 var M=LB.model();if(!M||!M.rows.length)return null;
 var an=analyse(M),s=" "+LB.cl(q).replace(/[\u2018\u2019]/g,"'").replace(/\bwhat's\b/gi,"what is").replace(/\s+/g," ")+" ";
 if(/\bwhere\b|\/\s*\w|\bformula\b|\bfunction\b|\bhow (?:do|to|can) (?:i|we)\b|how many times|\bunique\b|\bdistinct\b|\b(?:per|by|each|wise|grouped?)\b|\b(?:top|bottom|first|last)\s+\d+\b/i.test(s))return null;
 s=s.replace(/^\s*(?:tell me|show me|give me|let me know|i want to know|i need to know|find out|do you know|please)\s+/i," ").replace(/\b(?:please|pls|plz|kindly)\b/gi," ");
 /* spelling: only the words this step needs, never words from the sheet */
 var known={};an.cols.forEach(function(c){known[LB.norm(c.name)]=1;LB.norm(c.name).split(" ").forEach(function(w){known[w]=1});Object.keys(c.vals).forEach(function(v){String(v).toLowerCase().split(/[^a-z]+/).forEach(function(w){if(w)known[w]=1})})});
 var SH={hw:"how",hwo:"how",mny:"many",mnay:"many",manny:"many",wat:"what",wht:"what",abve:"above",abov:"above",abofe:"above",belw:"below",blow:"below",belo:"below",ovr:"over",undr:"under",scord:"scored",scorrd:"scored",scred:"scored",stdnts:"students",studnts:"students",avrg:"average",avrage:"average",averge:"average",hghest:"highest",lowst:"lowest"};
 s=s.replace(/\b[a-z]{2,}\b/gi,function(w){var l=w.toLowerCase();if(SH.hasOwnProperty(l)&&!known[l])return SH[l];return w});
 s=s.replace(/\b[a-z]{5,}\b/gi,function(w){var l=w.toLowerCase();if(known[l]||KW.indexOf(l)>=0)return w;var b=null;KW.forEach(function(k){if(!b&&k.length>=5&&k[0]===l[0]&&Math.abs(k.length-l.length)<=1&&lev(l,k)<=1)b=k});return b||w});
 s=local(s);
 /* intent */
 var intent=null,low=s.toLowerCase();
 if(/\b(?:how many|count|number of|no\.? of)\b/.test(low))intent="count";
 else if(/\b(?:who|which|whom|list|name|names)\b/.test(low)||/^\s*(?:show|display)\b/.test(low))intent="list";
 var statSrc=low.replace(/\b(?:not\s+)?(?:above|over|more than|higher than|greater than|better than|below|under|less than|lower than|worse than)\s+(?:the\s+)?(?:class\s+|overall\s+)?average\b/gi," ");
 var st=statSrc.match(/\b(total|sum|average|avg|mean|median|highest|lowest|max|min|maximum|minimum|largest|smallest|biggest|top|best|worst|least)\b/);
 var K={total:"sum",sum:"sum",average:"average",avg:"average",mean:"average",median:"median",highest:"max",max:"max",maximum:"max",largest:"max",biggest:"max",top:"max",best:"max",lowest:"min",min:"min",minimum:"min",smallest:"min",worst:"min",least:"min"},stat=st?K[st[1]]:null;
 if(intent!=="count"&&stat)intent=intent==="list"&&/\b(?:highest|lowest|top|best|worst|max|min|maximum|minimum|largest|smallest|biggest)\b/.test(st[1])?"who":"stat";
 if(intent==="stat"&&/\b(?:who|which)\b/.test(low))intent="who";
 /* conditions */
 var cl=[],work=s,note=[];
 /* values from the sheet (longest first) */
 var ents=[];
 an.cols.forEach(function(c){if(c.num||c===an.lab&&c.distinct===c.txts)return;if(!(c.distinct<c.txts||CAT.test(c.name)))return;Object.keys(c.vals).forEach(function(k){if(k.length<2||!isNaN(Number(k)))return;if(known[k]&&LB.norm(c.name).split(" ").indexOf(k)>=0)return;ents.push({col:c,key:k,disp:c.vals[k],re:new RegExp("(^|[^a-z0-9])("+esc(k)+")(?![a-z0-9])","i")})})});
 /* a single mistyped word of a city name (Dehli -> Delhi) */
 var toks={};work.replace(/[a-z]{5,}/gi,function(w){toks[w.toLowerCase()]=1});
 Object.keys(toks).forEach(function(w){if(known[w]&&!ents.some(function(e){return e.key===w}))return;var hit=ents.filter(function(e){return e.key.indexOf(" ")<0&&e.key.length>=5&&e.key[0]===w[0]&&e.key!==w&&lev(w,e.key)<=1});if(hit.length===1&&!ents.some(function(e){return e.key===w})&&!known[w])work=work.replace(new RegExp("\\b"+esc(w)+"\\b","gi"),hit[0].key)});
 ents.sort(function(a,b){return b.key.length-a.key.length});
 var found=[];
 ents.forEach(function(e){var m=e.re.exec(work);if(!m)return;var at=m.index+m[1].length;found.push({e:e,at:at,end:at+m[2].length});work=work.slice(0,at)+new Array(m[2].length+1).join("\u0001")+work.slice(at+m[2].length)});
 /* boys / girls */
 var gc=an.cols.filter(function(c){return!c.num&&c.distinct>=1&&c.distinct<=4&&Object.keys(c.vals).every(function(k){return GM.some(function(g){return g[1].test(k)})||/^(?:o|other|others|na)$/.test(k)})})[0];
 if(gc&&!found.some(function(f){return f.e.col===gc}))GM.forEach(function(g){if(GW[g[0]].test(work)){var ks=Object.keys(gc.vals).filter(function(x){return g[1].test(x)});if(ks.length){var m=GW[g[0]].exec(work);ks.forEach(function(k,ix){found.push({e:{col:gc,key:k,disp:gc.vals[k]},at:m.index,end:m.index+m[0].length,sib:ix>0})});work=work.slice(0,m.index)+new Array(m[0].length+1).join("\u0001")+work.slice(m.index+m[0].length)}}});
 found.sort(function(a,b){return a.at-b.at});
 var NEG=/(?:\bnot|\bnon|\bexcept|\bexcluding|\bexclude|\bother than|\bapart from|\boutside|\bbesides|\bwithout|\bbut not|\baside from|\bnot in|\bnot from|\bnahi|\bnahin|\bnoy)\s*(?:[-\s](?:in|from|of|the|at))?\s*$/i,AFTER=/^\s*(?:ke\s+alawa|ko\s+chhod\w*|chhod\w*|chara|bade|baade|bad\s+diye)/i;
 var prevEnd=0,prevNeg=false;
 found.forEach(function(f,i){if(f.sib&&i>0){f.neg=found[i-1].neg;return}var gap=work.slice(prevEnd,f.at),after=work.slice(f.end,f.end+16);var neg=NEG.test(gap)||AFTER.test(after)||(i>0&&prevNeg&&/^\s*(?:,|and|or|&|ya|aur|ba|o|ar)\s*$/i.test(gap)&&NEG.test(work.slice(0,found[i-1].at)));f.neg=neg;prevEnd=f.end;prevNeg=neg});
 /* numbers: ranges first, then comparators */
 var nums=[];
 var BT=new RegExp("(?:between|from|in the range of|ranging from)\\s+"+NUM+"\\s*(?:and|to|&|-|se|theke)\\s*"+NUM,"gi");
 work=work.replace(BT,function(m,a,k1,b,k2,off){nums.push({op:"bt",a:pn(a,k1||k2),b:pn(b,k2),at:off,len:m.length});return new Array(m.length+1).join("\u0002")});
 work=work.replace(new RegExp("\\b"+NUM+"\\s+(?:to|-)\\s+"+NUM+"\\b","gi"),function(m,a,k1,b,k2,off){nums.push({op:"bt",a:pn(a,k1||k2),b:pn(b,k2),at:off,len:m.length});return new Array(m.length+1).join("\u0002")});
 work=work.replace(new RegExp(NUM+"\\s+(?:or|and)\\s+(?:more|above|over|higher|greater|up|upwards)\\b","gi"),function(m,a,k,off){nums.push({op:"ge",a:pn(a,k),at:off,len:m.length});return new Array(m.length+1).join("\u0002")});
 work=work.replace(new RegExp(NUM+"\\s+(?:or|and)\\s+(?:less|below|under|lower|fewer)\\b","gi"),function(m,a,k,off){nums.push({op:"le",a:pn(a,k),at:off,len:m.length});return new Array(m.length+1).join("\u0002")});
 /* above / below the average */
 var avgOf=function(c){var n=[];M.rows.forEach(function(r){if(r.v[c.c].n!==null)n.push(r.v[c.c].n)});return n.length?R(n.reduce(function(a,b){return a+b},0)/n.length):null};
 var AVR=/\b(not\s+)?(above|over|more than|higher than|greater than|better than|below|under|less than|lower than|worse than)\s+(?:the\s+)?(?:class\s+|overall\s+)?average\b/gi,avrs=[];
 work=work.replace(AVR,function(m,ng,w,off){avrs.push({op:/^(?:above|over|more|higher|greater|better)/i.test(w)?"gt":"lt",neg:!!ng,at:off,len:m.length});return new Array(m.length+1).join("\u0002")});
 if(avrs.length)stat=stat==="average"?null:stat;
 var m;CMPRE.lastIndex=0;var spans=[];
 while((m=CMPRE.exec(work))){var w=m[2];var op=opOf(w);if(m[1])op=INV[op];nums.push({op:op,a:pn(m[3],m[4]),at:m.index,len:m[0].length});spans.push([m.index,m.index+m[0].length])}
 spans.forEach(function(p){work=work.slice(0,p[0])+new Array(p[1]-p[0]+1).join("\u0002")+work.slice(p[1])});
 /* "aged 25", "marks 40": a bare number straight after a column word */
 var colRe=an.cols.filter(function(c){return c.num}).map(function(c){return esc(c.name.toLowerCase())}).concat(["scored","score","got","obtained","aged","age","earns","earned","earning","salary","price","priced","costs","cost","sold","weighs","weight","marks","mark","qty","quantity"]).sort(function(a,b){return b.length-a.length}).join("|");
 work=work.replace(new RegExp("\\b("+colRe+")\\s+(?:is\\s+|are\\s+|was\\s+|of\\s+)?(?:exactly\\s+)?"+NUM+"(?![\\d.])","gi"),function(m0,w0,a,k,off){nums.push({op:"eq",a:pn(a,k),at:off,len:m0.length,hint:w0});return w0+new Array(m0.length-w0.length+1).join("\u0002")});
 /* passed / failed */
 var pf=null;if(/\b(?:passed|passing|pass(?:es)?|cleared|qualified|failed|failing|fail(?:s)?)\b/i.test(work)&&!/\b(?:pass|fail)\s*(?:mark|percent|%|rate)/i.test(work)){pf=/\b(?:failed|failing|fail|fails)\b/i.test(work)?"fail":"pass"}
 if(!intent){if(nums.length||avrs.length||pf)intent="list";else return null}
 if(intent==="count"){var tail=low.match(/\b(?:are|is|do|does)\s+(?:there\s+)?in\s+(?:the\s+)?(.+?)\s*$/);if(tail&&found.length&&colIn(an,tail[1],false)&&LB.norm(tail[1]).split(" ").length<=3&&an.cols.some(function(c){return LB.norm(c.name)===LB.norm(tail[1])}))return null}
 return{M:M,an:an,low:low,intent:intent,stat:stat,found:found,nums:nums,avrs:avrs,pf:pf,work:work,avgOf:avgOf,orig:s}}
/* ---- build the filter ---- */
function build(P,q){
 var an=P.an,M=P.M,work=P.work,tests=[],why=[],err=null;
 function textBefore(at){var from=0;P.nums.concat(P.avrs).forEach(function(n){var e=n.at+n.len;if(e<=at&&e>from)from=e});P.found.forEach(function(f){if(f.end<=at&&f.end>from)from=f.end});return work.slice(Math.max(from,at-60),at).replace(/[\u0001\u0002]/g," ")}
 function textAfter(end){var to=Math.min(work.length,end+40),cut=to;P.nums.concat(P.avrs).forEach(function(n){if(n.at>=end&&n.at<cut)cut=n.at});P.found.forEach(function(f){if(f.at>=end&&f.at<cut)cut=f.at});return work.slice(end,cut).replace(/[\u0001\u0002]/g," ")}
 function numCol(n){var c=null;if(n.hint)c=colIn(an,n.hint,true);if(!c){var b=textBefore(n.at).split(/\s+(?:and|or|but|also|with|who|whose|that|having|in|of|from|for|the|a|an|are|is|was|were)\s+|[,;]/i).pop();c=colIn(an,b,true)}if(!c){var a=textAfter(n.at+n.len).split(/\s+(?:and|or|but|also|with|who|whose|that|having|in|from|for)\s+|[,;]/i)[0];c=colIn(an,a,true)}return c}
 var def=null;function dflt(){if(def!==null)return def||null;var nc=an.cols.filter(function(c){return c.num});var mk=nc.filter(function(c){return/mark|score|point|percent|result/i.test(c.name)});def=mk.length===1?mk[0]:nc.length===1?nc[0]:false;return def||null}
 function ask(){var nc=an.cols.filter(function(c){return c.num}).map(function(c){return c.name});var nn=P.nums[0]&&P.nums[0].a!==undefined?R(P.nums[0].a):40;return"Which column do you mean? Numbers I can compare: "+nc.join(", ")+".\nTry: "+(P.intent==="count"?"how many have ":"total of ")+(nc[0]||"Qty")+(P.intent==="count"?" above "+nn:" where "+(nc[0]||"Qty")+" > "+nn)}
 var byCol={},label=[];
 P.nums.forEach(function(n){var c=numCol(n)||(!/\b(?:marks?|score|age|salary|price)\b/.test(P.low)?dflt():dflt());if(!c){err=ask();return}
  var f;if(n.op==="bt"){var lo=Math.min(n.a,n.b),hi=Math.max(n.a,n.b);f=function(r){var x=r.v[c.c].n;return x!==null&&x>=lo&&x<=hi};label.push(c.name+" between "+R(lo)+" and "+R(hi))}
  else{var a=n.a,o=n.op;f=function(r){var x=r.v[c.c].n;if(x===null)return false;return o==="gt"?x>a:o==="ge"?x>=a:o==="lt"?x<a:o==="le"?x<=a:o==="ne"?x!==a:x===a};label.push(c.name+" "+({gt:">",ge:">=",lt:"<",le:"<=",eq:"=",ne:"!="}[o])+" "+R(a))}
  tests.push(f)});
 if(err)return{err:err};
 P.avrs.forEach(function(v){var c=colIn(an,textBefore(v.at)+" "+textAfter(v.at+v.len),true)||dflt();if(!c){err=ask();return}var av=P.avgOf(c);if(av===null)return;var op=v.op;if(v.neg)op=op==="gt"?"le":"ge";tests.push(function(r){var x=r.v[c.c].n;return x!==null&&(op==="gt"?x>av:op==="ge"?x>=av:op==="lt"?x<av:x<=av)});label.push(c.name+" "+(op==="gt"?">":op==="ge"?">=":op==="lt"?"<":"<=")+" average ("+av+")")});
 if(err)return{err:err};
 if(P.pf){var mc=an.cols.filter(function(c){return c.num&&/mark|score|point|percent|result/i.test(c.name)})[0]||dflt();if(mc){var pm=typeof window.amiyoPassPct==="number"?window.amiyoPassPct:40;var mx=0;M.rows.forEach(function(r){var x=r.v[mc.c].n;if(x!==null&&x>mx)mx=x});var lim=pm;if(window.dashOutOf>0&&window.dashOutOf!==100)lim=pm*window.dashOutOf/100;var pass=P.pf==="pass";tests.push(function(r){var x=r.v[mc.c].n;return x!==null&&(pass?x>=lim:x<lim)});label.push(mc.name+(pass?" >= ":" < ")+R(lim)+" ("+(pass?"passed":"failed")+")")}}
 /* values: same column -> OR, different columns -> AND, "not" -> excluded */
 var pos={},neg={};P.found.forEach(function(f){var k=f.e.col.c;(f.neg?neg:pos)[k]=(f.neg?neg:pos)[k]||[];(f.neg?neg:pos)[k].push(f.e)});
 Object.keys(pos).forEach(function(k){var L=pos[k],c=L[0].col,keys=L.map(function(e){return e.key});tests.push(function(r){return keys.indexOf(r.v[c.c].t.toLowerCase())>=0});label.push(c.name+" is "+L.map(function(e){return e.disp}).join(" or "))});
 Object.keys(neg).forEach(function(k){if(pos[k])return;var L=neg[k],c=L[0].col,keys=L.map(function(e){return e.key});tests.push(function(r){return keys.indexOf(r.v[c.c].t.toLowerCase())<0});label.push(c.name+" is not "+L.map(function(e){return e.disp}).join(" or "))});
 if(!tests.length)return null;
 return{f:function(r){return tests.every(function(t){return t(r)})},label:label.join(" and ")}}
/* ---- answer ---- */
function names(M,an,rows,max){var lab=an.lab;if(!lab)return"";var n=rows.map(function(r){return r.v[lab.c].t}).filter(Boolean);return n.length?"\n\u2022 "+n.slice(0,max).join(", ")+(n.length>max?", \u2026 and "+(n.length-max)+" more":""):""}
function answer(q){
 if(busy)return;busy=1;
 try{var P=parse(q);if(!P)return;var cond=build(P,q);if(!cond)return;if(cond.err)return cond.err;
  var M=P.M,an=P.an,rows=M.rows.filter(cond.f),T=M.rows.length,note="\n\u21b3 understood as: "+(P.intent==="list"?"list rows":P.intent)+" where "+cond.label;
  if(P.intent==="count"){return rows.length+" row(s) where "+cond.label+" (out of "+T+" data rows)."+(rows.length&&rows.length<T?names(M,an,rows,10):"")+note.replace(/understood as: count/,"understood as: how many rows")}
  /* which column for statistics / who */
  var sc=colIn(an,P.orig.replace(/\b(?:above|below|over|under|more than|less than|at least|at most|between)\b[^,]*$/i,""),true),cc=null;
  var wantsCol=P.stat||P.intent==="who"||P.intent==="stat";
  if(P.intent==="list"){if(!rows.length)return"No rows match \u201c"+cond.label+"\u201d."+note;var lab=an.lab;var lines=rows.slice(0,12).map(function(r){var base=lab?r.v[lab.c].t:"Row "+(r.r+1);var extra=M.H.filter(function(h){return!lab||h.c!==lab.c}).slice(0,3).map(function(h){return h.name+" "+r.v[h.c].t}).join(", ");return"Row "+(r.r+1)+": "+base+(extra?"  ("+extra+")":"")});try{A.select(colL(lab?lab.c:M.H[0].c)+(rows[0].r+1))}catch(e){}return rows.length+" match(es) where "+cond.label+":\n"+lines.join("\n")+(rows.length>12?"\n\u2026 and "+(rows.length-12)+" more":"")+"\nSelected "+colL(lab?lab.c:M.H[0].c)+(rows[0].r+1)+"."}
  if(!sc){var nc=an.cols.filter(function(c){return c.num});sc=nc.filter(function(c){return/mark|score|point|percent|result/i.test(c.name)})[0]||(nc.length===1?nc[0]:null)}
  if(!sc)return"Which column should I "+(P.stat||"use")+"? Columns: "+an.cols.filter(function(c){return c.num}).map(function(c){return c.name}).join(", ")+".";
  if(!rows.length)return"No rows match \u201c"+cond.label+"\u201d."+note;
  var n=[];rows.forEach(function(r){if(r.v[sc.c].n!==null)n.push(r.v[sc.c].n)});
  if(!n.length)return sc.name+" has no numbers in the "+rows.length+" matching row(s).";
  var kind=P.stat||"sum",v=kind==="sum"?n.reduce(function(a,b){return a+b},0):kind==="average"?n.reduce(function(a,b){return a+b},0)/n.length:kind==="max"?Math.max.apply(0,n):kind==="min"?Math.min.apply(0,n):(function(){var s2=n.slice().sort(function(a,b){return a-b}),h=s2.length>>1;return s2.length%2?s2[h]:(s2[h-1]+s2[h])/2})();
  if(P.intent==="who"&&(kind==="max"||kind==="min")){var who=rows.filter(function(r){return r.v[sc.c].n===v}),lab2=an.lab;var nm=who.map(function(r){return lab2?r.v[lab2.c].t:"Row "+(r.r+1)}).join(", ");try{A.select(colL(sc.c)+(who[0].r+1))}catch(e){}return nm+" "+(who.length>1?"have":"has")+" the "+(kind==="max"?"highest":"lowest")+" "+sc.name+" ("+R(v)+") where "+cond.label+"."+"\n\u21b3 understood as: who has the "+(kind==="max"?"highest ":"lowest ")+sc.name+" where "+cond.label}
  return kind+" of "+sc.name+" where "+cond.label+" = "+R(v)+" ("+n.length+" of "+rows.length+" matching rows)"+note.replace(/understood as: \w+/,"understood as: "+kind+" of "+sc.name)}
 finally{busy=0}}
CX.nl2={parse:parse,answer:answer};
var old=CX.answers.slice();
var inHelp=0;CX.answers.unshift(function(q){if(/^\/?help$/i.test(q)){if(inHelp)return;inHelp=1;try{for(var i=0;i<old.length;i++){var r=old[i](q);if(r)return r+"\n\nConditions (plain words):\n\u2022 how many scored above 40, how many are not in Delhi\n\u2022 total sales in Delhi, average marks of girls\n\u2022 who scored below 35, how many passed\n\u2022 40 se zyada marks kitne, marks above average"}}finally{inHelp=0}return}return answer(q)});
})();

/* script[210] #cosmos-human-stream (orig L6759) */
(function(){var s0=CX.say,jobs=[];
/* COSMOS replies appear word by word, like a person typing. A new message finishes the old one instantly. */
function flush(){while(jobs.length){var j=jobs.pop();clearTimeout(j.t);j.el.textContent=j.text;}}
CX.say=function(who,text){flush();var r=s0.apply(this,arguments);if(who!=="COSMOS"||typeof text!=="string")return r;
var b=CX.box.lastElementChild,el=b&&b.querySelector&&b.querySelectorAll("div")[1];if(!el)return r;
var full=el.textContent,parts=full.match(/\S+\s*|\s+/g)||[],step=parts.length>120?4:parts.length>50?2:1,i=0,job={el:el,text:full};el.textContent="\u2026";jobs.push(job);
function tick(){if(i===0)el.textContent="";var chunk=parts.slice(i,i+step).join("");el.textContent+=chunk;i+=step;CX.box.scrollTop=CX.box.scrollHeight;if(i<parts.length){var last=chunk.trim().slice(-1);job.t=setTimeout(tick,/[.!?:]/.test(last)?160:/[,;\u2014]/.test(last)?90:38)}else{var k=jobs.indexOf(job);if(k>=0)jobs.splice(k,1)}}
job.t=setTimeout(tick,350);return r};
document.addEventListener("keydown",function(e){if(e.target===CX.i&&e.key==="Enter")flush()},true);
})();

/* script[211] #cosmos-chat-extras-js (orig L6798) */
(function(){
"use strict";
function init(){
  var box=document.getElementById("chatMessages"),inp=document.getElementById("aiPromptInput");
  if(!box||!inp||box.dataset.extras)return;box.dataset.extras="1";
  /* 1. typing indicator: a reply that lands right after your message appears after a short "thinking" pause */
  var lastUser=0,hold=0;
  new MutationObserver(function(list){
    list.forEach(function(m){m.addedNodes.forEach(function(n){
      if(!n.classList||!n.classList.contains("chat-bubble"))return;
      if(n.classList.contains("user")){lastUser=Date.now();return}
      if(!n.classList.contains("amiyo")||n.id==="chatWelcomeBubble")return;
      if(Date.now()-lastUser>200)return;
      var d=document.createElement("div");d.className="cosmos-typing";d.setAttribute("aria-label","COSMOS is typing");d.innerHTML="<i></i><i></i><i></i>";
      var delay=Math.min(350+hold*250,1200);hold++;
      n.style.display="none";box.insertBefore(d,n);box.scrollTop=box.scrollHeight;
      setTimeout(function(){n.style.display="";if(d.parentNode)d.remove();hold=Math.max(0,hold-1);box.scrollTop=box.scrollHeight},delay);
    })})
  }).observe(box,{childList:true});
  /* 2. Up/Down arrows recall earlier messages */
  var hist=[],pos=0;
  try{hist=JSON.parse(localStorage.getItem("cosmos_input_history")||"[]").slice(-50)}catch(e){}
  pos=hist.length;
  function remember(){var v=inp.value.trim();if(v&&hist[hist.length-1]!==v){hist.push(v);hist=hist.slice(-50);try{localStorage.setItem("cosmos_input_history",JSON.stringify(hist))}catch(e){}}pos=hist.length}
  inp.addEventListener("keydown",function(e){
    if(e.key==="Enter"&&!e.shiftKey)remember();
    else if(e.key==="ArrowUp"&&(inp.value===""||inp.selectionStart===0)&&hist.length){e.preventDefault();pos=Math.max(0,pos-1);inp.value=hist[pos]}
    else if(e.key==="ArrowDown"&&pos<hist.length&&inp.selectionStart===inp.value.length){e.preventDefault();pos=Math.min(hist.length,pos+1);inp.value=hist[pos]||""}
    else if(e.key==="Escape"){inp.value="";pos=hist.length}
  },true);
  var go=document.getElementById("btnAiExecute");if(go)go.addEventListener("click",remember,true);
  /* 3. jump-to-latest button */
  var host=box.parentElement;if(host&&getComputedStyle(host).position==="static")host.style.position="relative";
  var tb=document.createElement("button");tb.id="cosmosToBottom";tb.type="button";tb.title="Jump to latest";tb.textContent="\u2193";(host||document.body).appendChild(tb);
  tb.onclick=function(){box.scrollTop=box.scrollHeight};
  box.addEventListener("scroll",function(){tb.style.display=box.scrollHeight-box.scrollTop-box.clientHeight>160?"block":"none"});
  /* 4. save the conversation as a text file */
  var bar=document.querySelector(".chat-mode-bar");
  if(bar){var sv=document.createElement("button");sv.type="button";sv.className="chat-btn-sub";sv.title="Save this chat as a text file";sv.textContent="\u2B07 Save chat";
    sv.onclick=function(){
      var out=[];box.querySelectorAll(".chat-bubble").forEach(function(b){var meta=b.querySelector(".chat-bubble-meta");var who=b.classList.contains("user")?"You":"COSMOS";var t=(b.innerText||"").replace(meta?meta.innerText:"","").replace(/\u29C9 Copy/g,"").trim();if(t)out.push(who+": "+t)});
      var blob=new Blob([out.join("\n\n")],{type:"text/plain"});var a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download="cosmos-chat-"+new Date().toISOString().slice(0,10)+".txt";document.body.appendChild(a);a.click();setTimeout(function(){if(a.parentNode)a.remove();URL.revokeObjectURL(u)},4000)};
    bar.appendChild(sv)}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* script[212] #cosmos-tap-examples-js (orig L6846) */
(function(){
function init(){var box=document.getElementById("chatMessages"),inp=document.getElementById("aiPromptInput");if(!box||!inp||box.dataset.tap)return;box.dataset.tap="1";
 function mark(n){n.querySelectorAll&&n.querySelectorAll("code").forEach(function(c){if(c.closest("pre,.chat-action-card,.range-actions"))return;var t=c.textContent.trim();if(t.length<3||t.length>80||c.classList.contains("cx-tap"))return;c.classList.add("cx-tap");c.title="Tap to put this in the message box"})}
 new MutationObserver(function(l){l.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)mark(n)})})}).observe(box,{childList:true,subtree:true});
 mark(box);
 box.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest("code.cx-tap");if(!c)return;inp.value=c.textContent.trim();inp.focus();try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(x){}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* script[213] #cosmos-welcome-js (orig L6868) */
(function(){function init(){var b=document.getElementById("chatWelcomeBubble");if(!b||b.dataset.w)return;b.dataset.w="1";
 var name="";try{name=(JSON.parse(localStorage.getItem("amiyo_user_profile_v1")||"{}").name||"").split(" ")[0]}catch(e){}
 var h=new Date().getHours(),g=h<5?"Hello":h<12?"Good morning":h<17?"Good afternoon":h<22?"Good evening":"Hello";
 var t=b.querySelector(":scope > div:nth-child(2)");if(t)t.innerHTML="<strong>"+g+(name?", "+name.replace(/[<>&]/g,"")+"":"")+"!</strong> I'm COSMOS. Ask me about your data, write formulas, clean or analyze a sheet, build charts and dashboards, or run a full report. Tap a suggestion or just type."}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();
