/* === COSMOS Head Modules: Formula Help, NL, Ask === */

/* script[015] #cosmos-formula-help (orig L2248) */
(function(){
"use strict";
/* COSMOS formula help: answers "which formula" questions. Needs no sheet data. */
var G={
avg:["Average",[
["Simple average","=AVERAGE(B2:B10)"],["Average with one condition","=AVERAGEIF(A2:A10,\"Pen\",B2:B10)"],
["Average with many conditions","=AVERAGEIFS(B2:B10,A2:A10,\"Pen\",C2:C10,\">5\")"],
["Weighted average (values B, weights C)","=SUMPRODUCT(B2:B10,C2:C10)/SUM(C2:C10)"],
["Weighted average without SUMPRODUCT (3 rows)","=(B2*C2+B3*C3+B4*C4)/SUM(C2:C4)"],
["Average, blanks counted as 0","=SUM(B2:B10)/ROWS(B2:B10)"],["Average ignoring zeros","=AVERAGEIF(B2:B10,\"<>0\")"],
["Average including text as 0","=AVERAGEA(B2:B10)"],["Median (middle value)","=MEDIAN(B2:B10)"],["Mode (most frequent)","=MODE(B2:B10)"],
["Geometric mean","=GEOMEAN(B2:B10)"],["Harmonic mean","=HARMEAN(B2:B10)"],["Trimmed mean (drops extremes)","=TRIMMEAN(B2:B10,0.2)"],
["Average of top 3","=AVERAGE(LARGE(B2:B10,1),LARGE(B2:B10,2),LARGE(B2:B10,3))"],
["Moving average (3 rows, copy down)","=AVERAGE(B2:B4)"],["Running average (copy down)","=AVERAGE($B$2:B2)"]]],
sum:["Sum",[["Total","=SUM(B2:B10)"],["Sum with one condition","=SUMIF(A2:A10,\"Pen\",B2:B10)"],["Sum with many conditions","=SUMIFS(B2:B10,A2:A10,\"Pen\",C2:C10,\">5\")"],["Sum of products","=SUMPRODUCT(B2:B10,C2:C10)"],["Sum of squares","=SUMSQ(B2:B10)"],["Running total (copy down)","=SUM($B$2:B2)"]]],
count:["Count",[["Count numbers","=COUNT(B2:B10)"],["Count filled cells","=COUNTA(A2:A10)"],["Count blanks","=COUNTBLANK(A2:A10)"],["Count with one condition","=COUNTIF(B2:B10,\">5\")"],["Count with many conditions","=COUNTIFS(A2:A10,\"Pen\",B2:B10,\">5\")"]]],
minmax:["Highest / lowest",[["Highest","=MAX(B2:B10)"],["Lowest","=MIN(B2:B10)"],["2nd highest","=LARGE(B2:B10,2)"],["2nd lowest","=SMALL(B2:B10,2)"],["Highest with condition","=MAXIFS(B2:B10,A2:A10,\"Pen\")"],["Lowest with condition","=MINIFS(B2:B10,A2:A10,\"Pen\")"],["Rank of B2","=RANK(B2,$B$2:$B$10)"]]],
pct:["Percentage",[["Share of total","=B2/SUM($B$2:$B$10)*100"],["Percent change (B2 to C2)","=(C2-B2)/B2*100"],["18% of a value","=B2*18%"],["Add 18%","=B2*(1+18%)"],["Percentile","=PERCENTILE(B2:B10,0.9)"]]],
lookup:["Lookup",[["VLOOKUP","=VLOOKUP(\"Pen\",A2:C10,2,FALSE)"],["XLOOKUP","=XLOOKUP(\"Pen\",A2:A10,B2:B10,\"Not found\")"],["INDEX + MATCH","=INDEX(B2:B10,MATCH(\"Pen\",A2:A10,0))"],["HLOOKUP","=HLOOKUP(\"Qty\",A1:C10,2,FALSE)"]]],
logic:["IF and logic",[["IF","=IF(B2>=40,\"Pass\",\"Fail\")"],["IF with AND","=IF(AND(B2>=40,C2>=40),\"Pass\",\"Fail\")"],["IF with OR","=IF(OR(B2>=40,C2>=40),\"Yes\",\"No\")"],["Many grades","=IFS(B2>=80,\"A\",B2>=60,\"B\",TRUE,\"C\")"],["Hide errors","=IFERROR(B2/C2,0)"]]],
text:["Text",[["Join with space","=A2&\" \"&B2"],["Join a range","=TEXTJOIN(\", \",TRUE,A2:A10)"],["First 3 letters","=LEFT(A2,3)"],["Last 3 letters","=RIGHT(A2,3)"],["Middle part","=MID(A2,2,3)"],["Length","=LEN(A2)"],["Remove extra spaces","=TRIM(A2)"],["CAPITALS","=UPPER(A2)"],["Proper Case","=PROPER(A2)"]]],
round:["Rounding and math",[["Round to 2 places","=ROUND(B2,2)"],["Round up","=ROUNDUP(B2,0)"],["Round down","=ROUNDDOWN(B2,0)"],["Absolute value","=ABS(B2)"],["Square root","=SQRT(B2)"],["Power","=POWER(B2,2)"],["Remainder","=MOD(B2,3)"]]],
stats:["Statistics",[["Sample standard deviation","=STDEV(B2:B10)"],["Population standard deviation","=STDEVP(B2:B10)"],["Sample variance","=VAR(B2:B10)"],["Correlation","=CORREL(B2:B10,C2:C10)"],["Slope (y = C, x = B)","=SLOPE(C2:C10,B2:B10)"],["Intercept","=INTERCEPT(C2:C10,B2:B10)"],["R squared","=RSQ(C2:C10,B2:B10)"]]],
date:["Date and time",[["Today","=TODAY()"],["Date and time now","=NOW()"],["Build a date","=DATE(2026,12,14)"],["Year of a date","=YEAR(A2)"],["Month of a date","=MONTH(A2)"],["Day of a date","=DAY(A2)"],["Days between two dates","=B2-A2"]]],
fin:["Finance",[["Loan EMI (rate, months, amount)","=PMT(10%/12,24,-100000)"],["Future value","=FV(8%/12,12,-1000)"],["Present value","=PV(8%/12,12,-1000)"],["Simple interest (P, R%, years)","=A2*B2*C2/100"],["Compound amount","=A2*(1+B2/100)^C2"]]]
};

G.biz=["Business",[["Line total (qty × price)","=B2*C2"],["Profit (sale C, cost B)","=C2-B2"],["Profit % on cost","=(C2-B2)/B2*100"],["Margin % on sale","=(C2-B2)/C2*100"],["Price after discount % in C","=B2*(1-C2/100)"],["GST 18% amount","=B2*18%"],["Price including 18% GST","=B2*1.18"],["Price before 18% GST","=B2/1.18"],["Commission % in C","=B2*C2/100"],["Break-even units (fixed, price, unit cost)","=ROUNDUP(A2/(B2-C2),0)"]]];
G.geo=["Area and geometry",[["Circle area (radius B2)","=PI()*B2^2"],["Circumference","=2*PI()*B2"],["Rectangle area","=B2*C2"],["Triangle area (base, height)","=B2*C2/2"],["Sphere volume","=4/3*PI()*B2^3"],["Cylinder volume (radius, height)","=PI()*B2^2*C2"],["Hypotenuse","=SQRT(B2^2+C2^2)"]]];
G.conv=["Unit conversion",[["km to miles","=CONVERT(B2,\"km\",\"mi\")"],["m to feet","=CONVERT(B2,\"m\",\"ft\")"],["kg to pounds","=CONVERT(B2,\"kg\",\"lbm\")"],["Celsius to Fahrenheit","=B2*9/5+32"],["Fahrenheit to Celsius","=(B2-32)*5/9"],["Degrees to radians","=RADIANS(B2)"]]];
G.arr=["Sort, filter and unique",[["Unique values","=UNIQUE(A2:A10)"],["Sorted list","=SORT(B2:B10)"],["Filter rows","=FILTER(A2:A10,B2:B10>5)"],["Count unique","=COUNTA(UNIQUE(A2:A10))"]]];
var ERR={"#div/0":"Something is divided by zero or by an empty cell. Use =IFERROR(B2/C2,0).","#name":"A function name is misspelled, or text is missing its quotes.","#ref":"The formula points to a cell or range that does not exist.","#value":"The wrong kind of value was used, such as text in a calculation.","#n/a":"A lookup found no match. Use =IFERROR(your_formula,\"Not found\").","#num":"The number is impossible here, such as the square root of a negative."};
var D={SUM:["Adds numbers","=SUM(B2:B10)"],AVERAGE:["Mean of numbers","=AVERAGE(B2:B10)"],SUMIF:["Adds cells that match a condition","=SUMIF(A2:A10,\"Pen\",B2:B10)"],COUNTIF:["Counts cells that match a condition","=COUNTIF(B2:B10,\">5\")"],IF:["Returns one of two results","=IF(B2>=40,\"Pass\",\"Fail\")"],VLOOKUP:["Finds a value in the first column and returns another column","=VLOOKUP(\"Pen\",A2:C10,2,FALSE)"],XLOOKUP:["Searches one range and returns from another","=XLOOKUP(\"Pen\",A2:A10,B2:B10,\"Not found\")"],INDEX:["Returns the item at a position","=INDEX(B2:B10,3)"],MATCH:["Gives the position of a value","=MATCH(\"Pen\",A2:A10,0)"],SUMPRODUCT:["Multiplies pairs, then adds","=SUMPRODUCT(B2:B10,C2:C10)"],CONCATENATE:["Joins text","=CONCATENATE(A2,\" \",B2)"],LEFT:["Characters from the start","=LEFT(A2,3)"],RIGHT:["Characters from the end","=RIGHT(A2,3)"],MID:["Characters from the middle","=MID(A2,2,3)"],LEN:["Number of characters","=LEN(A2)"],TRIM:["Removes extra spaces","=TRIM(A2)"],ROUND:["Rounds a number","=ROUND(B2,2)"],MEDIAN:["Middle value","=MEDIAN(B2:B10)"],MODE:["Most frequent value","=MODE(B2:B10)"],PMT:["Loan instalment","=PMT(10%/12,24,-100000)"],IFERROR:["Replaces an error","=IFERROR(B2/C2,0)"],UNIQUE:["Removes duplicates","=UNIQUE(A2:A10)"],SUBSTITUTE:["Replaces text","=SUBSTITUTE(A2,\"a\",\"b\")"],COUNTA:["Counts filled cells","=COUNTA(A2:A10)"],MAX:["Highest number","=MAX(B2:B10)"],MIN:["Lowest number","=MIN(B2:B10)"],COUNT:["Counts numbers","=COUNT(B2:B10)"]};
function table(title,head,rows){
  var td=" style='border:1px solid rgba(160,140,255,.35);padding:4px 6px;vertical-align:top;text-align:left;word-break:break-word'";
  return"<b>"+title+"</b><table style='border-collapse:collapse;width:100%;font-size:.92em;margin-top:4px'><tr>"+head.map(function(h){return"<th"+td+">"+h+"</th>"}).join("")+"</tr>"+rows.map(function(r){return"<tr><td"+td+">"+esc(r[0])+"</td><td"+td+"><code style='white-space:normal'>"+esc(r[1])+"</code>"+(r[1].charAt(0)==="="?" <button type='button' data-fx=\""+esc(r[1])+"\" style='font-size:.85em;cursor:pointer'>Copy</button>":"")+"</td></tr>"}).join("")+"</table>";
}
var T=[
["biz",/\b(profit|loss|margin|discount|gst|tax|commission|break ?even|line total|bill|invoice)\b/],
["geo",/\b(area|volume|circle|circumference|rectangle|triangle|sphere|cylinder|hypotenuse|geometry)\b/],
["conv",/\b(convert|conversion|celsius|fahrenheit|km|miles|kg|pounds|radians)\b/],
["arr",/\b(unique|duplicate\w*|sort\w*|filter\w*)\b/],
["pct",/\b(percent\w*|percentile|growth)\b|%/],
["lookup",/\b([vhx]?look ?up|index|match|search a value)\b/],
["stats",/\b(standard deviation|std ?dev|stdev\w*|variance|correl\w*|regression|slope|intercept|statistic\w*)\b/],
["fin",/\b(emi|loan|interest|finance|financial|pmt|future value|present value)\b/],
["avg",/\b(average\w*|avg\w*|mean|median|mode|geomean|harmean|trimmean)\b/],
["count",/\b(count\w*|how many)\b/],
["minmax",/\b(max\w*|min\w*|highest|lowest|largest|smallest|rank)\b/],
["sum",/\b(sum\w*|total\w*|add(ition)?)\b/],
["logic",/\b(if|ifs|iferror|and or|logic\w*|condition\w*|pass fail|grade)\b/],
["text",/\b(text|join|concat\w*|left|right|mid|trim|upper|lower|proper)\b/],
["round",/\b(round\w*|roundup|rounddown|abs|absolute|square root|sqrt|power|mod|remainder|math)\b/],
["date",/\b(date|dates|today|time|year|month|day)\b/]];
var FORM=/\b(formula\w*|formul|formual|formla|fomula|forumla|foumula|formale|functions?|syntax)\b/;
var HOWTO=/^(how (to|do i|can i)|which|what) .*\b(use|write|calculate|find|get)\b/;
var ACTION=/^(please |pls |can you |could you )?(put|insert|apply|fill|write|enter|add|paste|place|make|create|build|delete|remove|sort|filter|highlight|format|copy|move|clear|fix|check|audit|trace|replace|change)\b/;
var CELLREF=/\b(this|selected|current|cell [a-z]{1,2}\d+|in [a-z]{1,2}\d+|error|wrong|broken|not working)\b/;
var last="";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function block(k){return table(G[k][0]+" formulas",["Use","Formula"],G[k][1])}
function core(q){
  var s=String(q||"").toLowerCase().replace(/[?!.,]+/g," ").replace(/\s+/g," ").trim();
  if(!s||s[0]==="/")return null;
  var keys=T.filter(function(t){return t[1].test(s)}).map(function(t){return t[0]});
  var f=FORM.test(s)||/\b(formul\w+|farmula|formulla|fromula|sutra)\b/.test(s);
  /* error codes */
  var ec=Object.keys(ERR).filter(function(c){return s.indexOf(c)>-1});
  if(ec.length&&!/\b[a-z]{1,2}\d+\b/.test(s))return ec.map(function(c){return"<b>"+c.toUpperCase()+"</b>: "+esc(ERR[c])}).join("<br>");
  if(/\b(absolute|relative|mixed) (cell )?reference|\bdollar sign\b|\$ sign/.test(s))return table("Cell references",["Type","Example"],[["Relative: moves when copied","=B2"],["Absolute: stays fixed","=$B$2"],["Fixed column","=$B2"],["Fixed row","=B$2"]]);
  /* "what is SUMIF", "explain vlookup" */
  var fn=/^(?:please )?(?:what is|what's|whats|explain|how to use|use of|meaning of|tell me about)(?: the)? ([a-z]+)(?: function| formula)?(?: in (?:excel|sheet))?$/.exec(s)||/^([a-z]+) (?:function|formula)$/.exec(s);
  if(fn){var N=fn[1].toUpperCase();if(D.hasOwnProperty(N)&&(!/^(SUM|AVERAGE|COUNT|MAX|MIN|IF)$/.test(N)||/function|formula|use/.test(s))){last="";return table(N,["What it does","Example"],[D[N]])}}
  if(ACTION.test(s)||CELLREF.test(s))return null;
  var wantAll=/\b(all|every|full|complete)\b/.test(s)&&f&&!keys.length||/\bformul\w* (table|chart|sheet|list)\b|\btable of (all )?formul\w*/.test(s)&&!keys.length;
  if(wantAll){last="all";return Object.keys(G).map(block).join("<br>")}
  if(last&&/^(in |as )?(a )?table( form(at)?)?( please)?$/.test(s))return block(last==="all"?"avg":last);
  /* short follow-up such as "and for sum?" or "more" */
  if(last&&/^(give |show |tell )?(me )?(some )?more( examples| formulas)?$/.test(s)){var all=Object.keys(G),n=all[(all.indexOf(last)+1)%all.length];last=n;return block(n)}
  var follow=last&&keys.length&&/^(and|also|what about|how about)\b/.test(s)&&s.split(" ").length<=5;
  var how=keys.length&&(HOWTO.test(s)&&!/\b(of|in) (the |my )?[a-z]+$/.test(s)||/\btable\b/.test(s)&&/\b(formul|show|give|list)/.test(s)||/^(how to |how do i )(calculate|find|get|convert) /.test(s)&&/\b(profit|margin|discount|gst|commission|circle|sphere|cylinder|triangle|percentage|average|emi|interest|standard deviation)\b/.test(s));
  if(!f&&!follow&&!how)return null;
  if(!keys.length){
    var generic=/\b(formul\w*|functions?)\b/.test(s)&&/^(please |pls )?((tell|show|give|list|send)( me)? )?((all|the|every|some|more|other|important|basic|main|useful|excel|sheet|spreadsheet|of) )*(formul\w*|functions?)( (list|table))?( please| pls)?$/.test(s)||/^(what|which) (formul\w*|functions?) (are|can|do)\b/.test(s);
    if(!generic)return null;
    last="all";return Object.keys(G).map(block).join("<br>");
  }
  if(keys.indexOf("pct")>-1)keys=["pct"];
  else if(keys.indexOf("avg")>-1&&/\bweighted\b/.test(s))keys=["avg"];
  last=keys[0];
  if(keys.indexOf("biz")>-1&&keys.indexOf("pct")<0)keys=["biz"];
  return keys.slice(0,3).map(block).join("<br>")+"<br><br><span style='opacity:.75'>Change B2:B10 to your own cells.</span>";
}
var CAT={},ALL=[];"ABS|B2|Removes the minus sign\nACCRINT|\"2026-01-01\",\"2026-07-01\",\"2026-04-01\",0.08,1000,2|Accrued interest of a security\nACCRINTM|\"2026-01-01\",\"2026-07-01\",0.08,1000|Accrued interest paid at maturity\nACOS|0.5|Inverse cosine\nACOSH|2|Inverse hyperbolic cosine\nACOT|1|Inverse cotangent\nACOTH|2|Inverse hyperbolic cotangent\nACSC|2|Inverse cosecant\nACSCH|2|Inverse hyperbolic cosecant\nADDRESS|2,3|Makes a cell address from row and column\nAGGREGATE|9,6,B2:B10|Sum, average and more while skipping errors\nAMORDEGRC|10000,\"2026-01-01\",\"2026-12-31\",1000,0,0.15|French declining depreciation\nAMORLINC|10000,\"2026-01-01\",\"2026-12-31\",1000,0,0.15|French straight-line depreciation\nAND|B2>0,C2>0|TRUE when every test is true\nARABIC|\"XIV\"|Roman numeral to number\nAREAS|B2:B10|Number of ranges in a reference\nARRAYTOTEXT|A2:A4|Array as text\nASC|\"ABC\"|Full-width to half-width letters\nASEC|2|Inverse secant\nASECH|0.5|Inverse hyperbolic secant\nASIN|0.5|Inverse sine\nASINH|1|Inverse hyperbolic sine\nATAN|1|Inverse tangent\nATAN2|1,1|Angle of the point (x, y)\nATANH|0.5|Inverse hyperbolic tangent\nAVEDEV|B2:B10|Average distance from the mean\nAVERAGE|B2:B10|Mean of numbers\nAVERAGEA|B2:B10|Mean, counting text as 0\nAVERAGEIF|A2:A10,\"Pen\",B2:B10|Mean of cells meeting a condition\nAVERAGEIFS|B2:B10,A2:A10,\"Pen\",C2:C10,\">0\"|Mean with several conditions\nBAHTTEXT|125|Number in Thai baht words\nBASE|255,16|Number in another base\nBESSELI|1.5,1|Modified Bessel function I\nBESSELJ|1.5,1|Bessel function J\nBESSELK|1.5,1|Modified Bessel function K\nBESSELY|1.5,1|Bessel function Y\nBETA.DIST|0.5,2,3,TRUE|Beta distribution\nBETA.INV|0.5,2,3|Inverse beta distribution\nBETAINV|0.5,2,3|Inverse beta distribution (older name)\nBIN2DEC|\"1010\"|Binary to decimal\nBIN2HEX|\"1010\"|Binary to hexadecimal\nBIN2OCT|\"1010\"|Binary to octal\nBINOM.DIST|3,10,0.5,FALSE|Binomial probability\nBINOM.DIST.RANGE|10,0.5,3,5|Probability of a range of successes\nBINOM.INV|10,0.5,0.9|Smallest successes reaching a probability\nBITAND|12,10|Bitwise AND\nBITLSHIFT|3,2|Shift bits left\nBITOR|12,10|Bitwise OR\nBITRSHIFT|12,2|Shift bits right\nBITXOR|12,10|Bitwise XOR\nCBRT|27|Cube root\nCEILING|B2,5|Rounds up to a multiple\nCEILING.MATH|B2,5|Rounds up to a multiple\nCEILING.PRECISE|B2,5|Rounds up to a multiple, ignoring sign\nCELL|\"address\",B2|Information about a cell\nCHAR|65|Character from its code\nCHIDIST|3,2|Right-tail chi-square probability\nCHIINV|0.05,2|Inverse right-tail chi-square\nCHISQ.DIST|3,2,TRUE|Chi-square distribution\nCHISQ.DIST.RT|3,2|Right-tail chi-square probability\nCHISQ.INV|0.95,2|Inverse chi-square\nCHISQ.INV.RT|0.05,2|Inverse right-tail chi-square\nCHISQ.TEST|B2:B5,C2:C5|Chi-square test (actual, expected)\nCHITEST|B2:B5,C2:C5|Chi-square test (older name)\nCHOOSE|2,\"a\",\"b\",\"c\"|Picks the nth value\nCHOOSECOLS|A2:C10,1,2|Keeps chosen columns\nCHOOSEROWS|A2:C10,1,2|Keeps chosen rows\nCLAMP|B2,0,100|Limits a number between two values\nCLEAN|A2|Removes non-printing characters\nCODE|\"A\"|Code of the first character\nCOLUMN|B2|Column number\nCOLUMNS|A2:C10|Number of columns\nCOMBIN|10,3|Combinations without repetition\nCOMBINA|10,3|Combinations with repetition\nCOMPLEX|3,4|Makes a complex number\nCONCAT|A2,B2|Joins text\nCONCATENATE|A2,\" \",B2|Joins text\nCONFIDENCE|0.05,2,50|Confidence interval half-width\nCONFIDENCE.NORM|0.05,2,50|Confidence half-width, normal\nCONFIDENCE.T|0.05,2,50|Confidence half-width, Student t\nCONVERT|B2,\"km\",\"mi\"|Changes units\nCORREL|B2:B10,C2:C10|Correlation of two lists\nCOS|PI()/3|Cosine (radians)\nCOSH|1|Hyperbolic cosine\nCOT|1|Cotangent\nCOTH|1|Hyperbolic cotangent\nCOUNT|B2:B10|Counts numbers\nCOUNTA|A2:A10|Counts filled cells\nCOUNTBLANK|A2:A10|Counts blank cells\nCOUNTIF|B2:B10,\">5\"|Counts cells meeting a condition\nCOUNTIFS|A2:A10,\"Pen\",B2:B10,\">0\"|Counts with several conditions\nCOUNTUNIQUE|A2:A10|Counts different values\nCOUPDAYBS|\"2026-03-01\",\"2030-01-01\",2|Days from coupon start to settlement\nCOUPDAYS|\"2026-03-01\",\"2030-01-01\",2|Days in the coupon period\nCOUPDAYSNC|\"2026-03-01\",\"2030-01-01\",2|Days to the next coupon\nCOUPNCD|\"2026-03-01\",\"2030-01-01\",2|Next coupon date\nCOUPNUM|\"2026-03-01\",\"2030-01-01\",2|Number of coupons left\nCOUPPCD|\"2026-03-01\",\"2030-01-01\",2|Previous coupon date\nCOVAR|B2:B10,C2:C10|Covariance\nCOVARIANCE|B2:B10,C2:C10|Covariance\nCOVARIANCE.P|B2:B10,C2:C10|Population covariance\nCOVARIANCE.S|B2:B10,C2:C10|Sample covariance\nCRITBINOM|10,0.5,0.9|Binomial critical value\nCSC|1|Cosecant\nCSCH|1|Hyperbolic cosecant\nCUMIPMT|0.01,24,10000,1,12,0|Total interest between periods\nCUMPRINC|0.01,24,10000,1,12,0|Total principal between periods\nDATE|2026,12,14|Builds a date\nDATEDIF|\"2000-01-01\",TODAY(),\"Y\"|Years, months or days between dates\nDATEVALUE|\"2026-12-14\"|Text to date\nDAVERAGE|A1:C10,\"Qty\",E1:E2|Mean of matching database rows\nDAY|\"2026-12-14\"|Day of the month\nDAYS|\"2026-12-31\",\"2026-01-01\"|Days between dates\nDAYS360|\"2026-01-01\",\"2026-12-31\"|Days on a 360-day year\nDB|10000,1000,5,1|Declining balance depreciation\nDBCS|\"ABC\"|Half-width to full-width letters\nDCOUNT|A1:C10,\"Qty\",E1:E2|Counts matching numbers in a database\nDCOUNTA|A1:C10,\"Qty\",E1:E2|Counts matching filled database cells\nDDB|10000,1000,5,1|Double declining depreciation\nDEC2BIN|10|Decimal to binary\nDEC2HEX|255|Decimal to hexadecimal\nDEC2OCT|64|Decimal to octal\nDECIMAL|\"FF\",16|Another base to decimal\nDEGREES|PI()|Radians to degrees\nDELTA|5,5|1 if two numbers are equal\nDEVSQ|B2:B10|Sum of squared deviations\nDGET|A1:C10,\"Qty\",E1:E2|The single matching database value\nDISC|\"2026-01-01\",\"2026-07-01\",97,100,0|Discount rate of a security\nDMAX|A1:C10,\"Qty\",E1:E2|Largest matching database value\nDMIN|A1:C10,\"Qty\",E1:E2|Smallest matching database value\nDOLLAR|B2,2|Number as currency text\nDOLLARDE|1.02,16|Fractional dollar to decimal\nDOLLARFR|1.125,16|Decimal dollar to fractional\nDPRODUCT|A1:C10,\"Qty\",E1:E2|Product of matching database values\nDROP|A2:C10,1|Removes rows from an array\nDSTDEV|A1:C10,\"Qty\",E1:E2|Sample deviation of matching rows\nDSUM|A1:C10,\"Qty\",E1:E2|Total of matching database rows\nDURATION|\"2026-01-01\",\"2031-01-01\",0.08,0.09,2|Bond duration in years\nDVAR|A1:C10,\"Qty\",E1:E2|Sample variance of matching rows\nEDATE|\"2026-01-15\",3|Date some months later\nEFFECT|0.1,12|Effective annual interest\nENCODEURL|A2|Makes text safe for a web address\nEOMONTH|\"2026-01-15\",0|Last day of a month\nERF|1|Error function\nERF.PRECISE|1|Error function\nERFC|1|Complementary error function\nERROR.TYPE|1/0|Number of an error type\nEVEN|B2|Rounds up to an even number\nEXACT|A2,A3|Case-sensitive text comparison\nEXP|1|e raised to a power\nEXPAND|A2:B3,3,3|Grows an array\nEXPON.DIST|2,0.5,TRUE|Exponential distribution\nF.DIST|2,5,10,TRUE|F distribution\nF.DIST.RT|2,5,10|Right-tail F probability\nF.INV|0.95,5,10|Inverse F distribution\nF.INV.RT|0.05,5,10|Inverse right-tail F\nF.TEST|B2:B10,C2:C10|F test of two variances\nFACT|5|Factorial\nFACTDOUBLE|7|Double factorial\nFALSE||The logical value FALSE\nFDIST|2,5,10|Right-tail F probability\nFILTER|A2:A10,B2:B10>5|Rows meeting a condition\nFIND|\"e\",A2|Position of text, case-sensitive\nFINDB|\"e\",A2|Byte position of text\nFINV|0.05,5,10|Inverse right-tail F\nFISHER|0.5|Fisher transformation\nFISHERINV|0.5|Inverse Fisher transformation\nFIXED|B2,2|Number as text with fixed decimals\nFLOOR|B2,5|Rounds down to a multiple\nFLOOR.MATH|B2,5|Rounds down to a multiple\nFLOOR.PRECISE|B2,5|Rounds down, ignoring sign\nFORECAST|11,C2:C10,B2:B10|Predicts y from a straight-line fit\nFORECAST.LINEAR|11,C2:C10,B2:B10|Linear forecast\nFORMULATEXT|I2|Shows a cell's formula as text\nFREQUENCY|B2:B10,C2:C4|Counts values in bins\nFTEST|B2:B10,C2:C10|F test (older name)\nFV|0.01,12,-1000|Future value\nFVSCHEDULE|1000,C2:C4/1000|Value after changing rates\nGAMMA|5|Gamma function\nGAMMA.DIST|2,3,2,TRUE|Gamma distribution\nGAMMA.INV|0.5,3,2|Inverse gamma distribution\nGAMMADIST|2,3,2,TRUE|Gamma distribution (older name)\nGAMMAINV|0.5,3,2|Inverse gamma (older name)\nGAMMALN|5|Log of the gamma function\nGAMMALN.PRECISE|5|Log of the gamma function\nGAUSS|1|Normal probability from the mean to z\nGCD|24,36|Greatest common divisor\nGEOMEAN|B2:B10|Geometric mean\nGESTEP|5,3|1 if a number reaches a threshold\nGETPIVOTDATA|\"Qty\",A1|Value from a pivot table\nGROWTH|C2:C10,B2:B10,11|Exponential forecast\nHARMEAN|B2:B10|Harmonic mean\nHEX2BIN|\"F\"|Hexadecimal to binary\nHEX2DEC|\"FF\"|Hexadecimal to decimal\nHEX2OCT|\"F\"|Hexadecimal to octal\nHLOOKUP|\"Qty\",A1:C10,2,FALSE|Looks across the top row\nHOUR|\"14:30:45\"|Hour of a time\nHSTACK|A2:A10,B2:B10|Places arrays side by side\nHYPERLINK|\"https://example.com\",\"Open\"|Makes a link\nHYPGEOM.DIST|1,4,8,20,FALSE|Hypergeometric probability\nHYPOT|3,4|Length of the hypotenuse\nIF|B2>5,\"High\",\"Low\"|One of two results\nIFERROR|B2/C2,0|Replaces any error\nIFNA|MATCH(\"x\",A2:A10,0),\"Not found\"|Replaces #N/A\nIFS|B2>8,\"A\",TRUE,\"B\"|First true condition wins\nIMABS|\"3+4i\"|Size of a complex number\nIMAGINARY|\"3+4i\"|Imaginary part\nIMARGUMENT|\"3+4i\"|Angle of a complex number\nIMCONJUGATE|\"3+4i\"|Complex conjugate\nIMCOS|\"1+i\"|Complex cosine\nIMDIV|\"3+4i\",\"1+i\"|Divides complex numbers\nIMEXP|\"1+i\"|Complex exponential\nIMLN|\"3+4i\"|Complex natural log\nIMLOG10|\"3+4i\"|Complex base-10 log\nIMLOG2|\"3+4i\"|Complex base-2 log\nIMPOWER|\"3+4i\",2|Complex number to a power\nIMPRODUCT|\"3+4i\",\"1+i\"|Multiplies complex numbers\nIMREAL|\"3+4i\"|Real part\nIMSIN|\"1+i\"|Complex sine\nIMSQRT|\"3+4i\"|Complex square root\nIMSUB|\"3+4i\",\"1+i\"|Subtracts complex numbers\nIMSUM|\"3+4i\",\"1+i\"|Adds complex numbers\nIMTAN|\"1+i\"|Complex tangent\nINDEX|B2:B10,3|Item at a position\nINDIRECT|\"B2\"|Reference written as text\nINFO|\"system\"|Information about the app\nINT|B2|Rounds down to a whole number\nINTERCEPT|C2:C10,B2:B10|Line's y-intercept\nINTRATE|\"2026-01-01\",\"2026-07-01\",1000,1050|Interest rate of an investment\nIPMT|0.01,1,24,10000|Interest part of a payment\nIRR|{-100,30,40,60}|Internal rate of return\nISBLANK|A2|TRUE if empty\nISERR|1/0|TRUE for errors except #N/A\nISERROR|1/0|TRUE for any error\nISEVEN|B2|TRUE if even\nISFORMULA|B2|TRUE if the cell has a formula\nISLOGICAL|TRUE|TRUE for TRUE or FALSE\nISNA|NA()|TRUE for #N/A\nISNONTEXT|B2|TRUE if not text\nISNUMBER|B2|TRUE if a number\nISO.CEILING|B2,5|Rounds up to a multiple\nISODD|B2|TRUE if odd\nISOMITTED|B2|Checks for a missing LAMBDA argument\nISOWEEKNUM|\"2026-12-14\"|ISO week number\nISPMT|0.01,1,24,10000|Interest for even principal repayment\nISREF|B2|TRUE if a reference\nISTEXT|A2|TRUE if text\nJIS|\"ABC\"|Half-width to full-width letters\nJOIN|\", \",A2:A10|Joins a list with a separator\nKURT|B2:B10|Peakedness of data\nLARGE|B2:B10,2|Nth largest\nLCM|4,6|Least common multiple\nLEFT|A2,2|Characters from the start\nLEFTB|A2,2|Bytes from the start\nLEN|A2|Number of characters\nLENB|A2|Number of bytes\nLERP|0,100,0.25|Point between two values\nLINEST|C2:C10,B2:B10|Straight-line fit values\nLN|B2|Natural logarithm\nLOG|100,10|Logarithm to a base\nLOG10|1000|Base-10 logarithm\nLOGEST|C2:C10,B2:B10|Exponential fit values\nLOGNORM.DIST|2,0,1,TRUE|Lognormal distribution\nLOGNORM.INV|0.5,0,1|Inverse lognormal\nLOGNORMDIST|2,0,1|Lognormal (older name)\nLOOKUP|5,B2:B10,A2:A10|Approximate lookup\nLOWER|A2|Lower case\nMATCH|\"Pen\",A2:A10,0|Position of a value\nMAX|B2:B10|Largest number\nMAXA|B2:B10|Largest, counting logicals and text\nMAXIFS|B2:B10,A2:A10,\"Pen\"|Largest meeting a condition\nMDETERM|B2:C3|Matrix determinant\nMDURATION|\"2026-01-01\",\"2031-01-01\",0.08,0.09,2|Modified bond duration\nMEDIAN|B2:B10|Middle value\nMID|A2,2,2|Characters from the middle\nMIDB|A2,2,2|Bytes from the middle\nMIN|B2:B10|Smallest number\nMINA|B2:B10|Smallest, counting logicals and text\nMINIFS|B2:B10,A2:A10,\"Pen\"|Smallest meeting a condition\nMINUTE|\"14:30:45\"|Minute of a time\nMINVERSE|B2:C3|Matrix inverse\nMIRR|{-100,30,40,60},0.1,0.12|Modified rate of return\nMMULT|B2:C3,B4:C5|Matrix multiplication\nMOD|B2,3|Remainder\nMODE|B2:B10|Most frequent value\nMODE.MULT|B2:B10|All most frequent values\nMODE.SNGL|B2:B10|Most frequent value\nMONTH|\"2026-12-14\"|Month number\nMROUND|B2,5|Rounds to the nearest multiple\nMULTINOMIAL|2,3,4|Multinomial coefficient\nMUNIT|3|Identity matrix\nN|B2|Value as a number\nNA||The #N/A value\nNEGBINOM.DIST|3,5,0.5,FALSE|Negative binomial probability\nNETWORKDAYS|\"2026-12-01\",\"2026-12-31\"|Working days between dates\nNETWORKDAYS.INTL|\"2026-12-01\",\"2026-12-31\",1|Working days, custom weekend\nNOMINAL|0.1047,12|Nominal annual interest\nNORM.DIST|1,0,1,TRUE|Normal distribution\nNORM.INV|0.95,0,1|Inverse normal\nNORM.S.DIST|1,TRUE|Standard normal distribution\nNORM.S.INV|0.95|Inverse standard normal\nNORMDIST|1,0,1,TRUE|Normal (older name)\nNORMINV|0.95,0,1|Inverse normal (older name)\nNORMSDIST|1|Standard normal (older name)\nNORMSINV|0.95|Inverse standard normal (older name)\nNOT|B2>5|Reverses TRUE and FALSE\nNOW||Current date and time\nNPER|0.01,-500,10000|Number of payments\nNPV|0.1,B2:B10|Net present value\nNUMBERVALUE|\"1234.5\"|Text to number\nOCT2BIN|\"7\"|Octal to binary\nOCT2DEC|\"17\"|Octal to decimal\nOCT2HEX|\"17\"|Octal to hexadecimal\nODD|B2|Rounds up to an odd number\nODDFPRICE|\"2026-02-01\",\"2031-01-01\",\"2026-01-01\",\"2026-07-01\",0.08,0.09,100,2|Price with an odd first period\nODDLPRICE|\"2026-02-01\",\"2026-06-15\",\"2026-01-01\",0.08,0.09,100,2|Price with an odd last period\nODDLYIELD|\"2026-02-01\",\"2026-06-15\",\"2026-01-01\",0.08,99,100,2|Yield with an odd last period\nOR|B2>5,C2>5|TRUE when any test is true\nPDURATION|0.05,1000,2000|Periods to reach a value\nPEARSON|B2:B10,C2:C10|Pearson correlation\nPERCENTILE|B2:B10,0.9|Value at a percentile\nPERCENTILE.EXC|B2:B10,0.5|Percentile, ends excluded\nPERCENTILE.INC|B2:B10,0.9|Percentile, ends included\nPERCENTOF|B2:B3,B2:B10|Share of a total\nLU|A1:C3,\"U\"|LU factors of a matrix (L, U or P)\nQR|A1:C3,\"R\"|QR factors of a matrix (Q or R)\nCHOLESKY|A1:C3|Cholesky factor of a symmetric matrix\nGRAMSCHMIDT|A1:C3|Orthonormal columns from a matrix\nEIGENVALUES|A1:C3|Eigenvalues of a square matrix\nEIGENVECTORS|A1:C3|Eigenvectors, one per column\nSVD|A1:C3,\"S\"|Singular values, or the U or V matrix\nMCOND|A1:C3|Condition number of a matrix\nMRANK|A1:C3|Rank of a matrix\nPINV|A1:C3|Pseudo-inverse of a matrix\nSOLVE|A1:C3,E1:E3|Solves a set of linear equations\nTRIU|A1:C3|Upper triangle of a matrix\nTRIL|A1:C3|Lower triangle of a matrix\nKRON|A1:B2,D1:E2|Kronecker product of two matrices\nISSYMMETRIC|A1:C3|TRUE when a matrix is symmetric\nCORRELMATRIX|A1:D50|Correlation of every pair of columns\nFFT|A1:A64|Fourier transform: real and imaginary columns\nIFFT|A1:B64|Inverse Fourier transform\nPOLYFIT|A2:A20,B2:B20,2|Best-fit polynomial, highest power first\nPOLYROOTS|A1:D1|Roots of a polynomial\nPOLYVAL|A1:C1,E1|Value of a polynomial\nQUERY|A1:D50,\"select A, sum(C) group by A\"|SQL-style query on a range\nFLATTEN|A1:C5|All values in one column\nSORTN|A2:C50,5,0,3,FALSE|First n rows after sorting\nFUZZYMATCH|A2,D2:D50,0.6|Closest text in a list\nRUNNINGTOTAL|B2:B20|Running total of a column\nMOVINGAVERAGE|B2:B20,3|Average of the last n values\nAVERAGE.WEIGHTED|B2:B10,C2:C10|Weighted average\nISEMAIL|A2|TRUE for a valid email address\nISURL|A2|TRUE for a valid web address\nISDATE|A2|TRUE for a date\nTO_DATE|45000|Turns a number into a date\nEPOCHTODATE|1700000000|Turns a Unix time into a date\nEUROCONVERT|100,\"DEM\",\"EUR\"|Converts old euro-area currencies\nPERCENTRANK|B2:B10,B2|Rank as a fraction\nPERCENTRANK.EXC|B2:B10,B2|Fraction rank, ends excluded\nPERCENTRANK.INC|B2:B10,B2|Fraction rank, ends included\nPERMUT|10,3|Permutations\nPERMUTATIONA|10,3|Permutations with repetition\nPHI|1|Standard normal density\nPHONETIC|A2|Phonetic text of a cell\nPI||The number pi\nPMT|0.01,24,10000|Loan instalment\nPOISSON.DIST|3,2,FALSE|Poisson probability\nPOWER|B2,2|Number to a power\nPPMT|0.01,1,24,10000|Principal part of a payment\nPRICE|\"2026-01-01\",\"2031-01-01\",0.08,0.09,100,2|Bond price\nPRICEDISC|\"2026-01-01\",\"2026-07-01\",0.05,100|Price of a discounted security\nPRICEMAT|\"2026-02-01\",\"2027-01-01\",\"2026-01-01\",0.08,0.09|Price of a security paying at maturity\nPROB|{1,2,3},{0.2,0.5,0.3},2|Probability of a value\nPRODUCT|B2:B10|Multiplies numbers\nPROPER|A2|Capitalises each word\nPV|0.01,12,-1000|Present value\nQUARTILE|B2:B10,1|Quartile\nQUARTILE.EXC|B2:B10,1|Quartile, ends excluded\nQUARTILE.INC|B2:B10,1|Quartile, ends included\nQUOTIENT|B2,3|Whole part of a division\nRADIANS|180|Degrees to radians\nRAND||Random number from 0 to 1\nRANDARRAY|3,2|Array of random numbers\nRANDBETWEEN|1,100|Random whole number\nRANK|B2,B2:B10|Rank in a list\nRANK.AVG|B2,B2:B10|Rank, ties averaged\nRANK.EQ|B2,B2:B10|Rank, ties equal\nRATE|24,-500,10000|Interest rate per period\nRECEIVED|\"2026-01-01\",\"2026-07-01\",1000,0.05|Amount received at maturity\nREGEXEXTRACT|A2,\"[A-Za-z]+\"|Text matching a pattern\nREGEXMATCH|A2,\"Pe\"|TRUE if a pattern matches\nREGEXREPLACE|A2,\"e\",\"a\"|Replaces by pattern\nREGEXTEST|A2,\"Pe\"|Tests a pattern\nREPLACE|A2,1,1,\"X\"|Replaces by position\nREPLACEB|A2,1,1,\"X\"|Replaces by byte position\nREPT|\"*\",3|Repeats text\nRIGHT|A2,2|Characters from the end\nRIGHTB|A2,2|Bytes from the end\nROMAN|14|Number to Roman numeral\nROUND|B2,2|Rounds\nROUNDDOWN|B2,0|Rounds down\nROUNDUP|B2,0|Rounds up\nROW|B2|Row number\nROWS|B2:B10|Number of rows\nRRI|12,1000,2000|Equivalent growth rate\nRSQ|C2:C10,B2:B10|R squared\nSEARCH|\"e\",A2|Position of text, any case\nSEARCHB|\"e\",A2|Byte position, any case\nSEC|1|Secant\nSECH|1|Hyperbolic secant\nSECOND|\"14:30:45\"|Second of a time\nSEQUENCE|5|List of consecutive numbers\nSERIESSUM|2,0,1,{1,1,1}|Sum of a power series\nSHEET||Sheet number\nSHEETS||Number of sheets\nSIGN|B2|-1, 0 or 1\nSIN|PI()/6|Sine (radians)\nSINH|1|Hyperbolic sine\nSKEW|B2:B10|Lopsidedness of data\nSKEW.P|B2:B10|Population skew\nSLN|10000,1000,5|Straight-line depreciation\nSLOPE|C2:C10,B2:B10|Slope of the fitted line\nSMALL|B2:B10,2|Nth smallest\nSORT|B2:B10|Sorted copy\nSORTBY|A2:A10,B2:B10|Sorts by another list\nSPARKLINE|B2:B10|Tiny chart in a cell\nSPLIT|\"a,b,c\",\",\"|Splits text\nSQRT|B2|Square root\nSQRTPI|2|Square root of number times pi\nSTANDARDIZE|B2,5,2|z-score\nSTDEV|B2:B10|Sample standard deviation\nSTDEV.P|B2:B10|Population standard deviation\nSTDEV.S|B2:B10|Sample standard deviation\nSTDEVA|B2:B10|Sample deviation, text as 0\nSTDEVP|B2:B10|Population standard deviation\nSTDEVPA|B2:B10|Population deviation, text as 0\nSTEYX|C2:C10,B2:B10|Standard error of the fit\nSUBSTITUTE|A2,\"e\",\"a\"|Replaces text\nSUM|B2:B10|Adds numbers\nSUMIF|A2:A10,\"Pen\",B2:B10|Total meeting a condition\nSUMIFS|B2:B10,A2:A10,\"Pen\",C2:C10,\">0\"|Total with several conditions\nSUMPRODUCT|B2:B10,C2:C10|Multiplies pairs, then adds\nSUMSQ|B2:B10|Sum of squares\nSUMX2MY2|B2:B10,C2:C10|Sum of x\u00b2 minus y\u00b2\nSUMX2PY2|B2:B10,C2:C10|Sum of x\u00b2 plus y\u00b2\nSUMXMY2|B2:B10,C2:C10|Sum of squared differences\nSWITCH|B2,10,\"ten\",\"other\"|Picks a result by value\nSYD|10000,1000,5,1|Sum-of-years depreciation\nT|A2|The value if it is text\nT.DIST|1.5,10,TRUE|Student t distribution\nT.DIST.2T|1.5,10|Two-tail t probability\nT.DIST.RT|1.5,10|Right-tail t probability\nT.INV|0.95,10|Inverse t\nT.INV.2T|0.05,10|Two-tail inverse t\nT.TEST|B2:B10,C2:C10,2,2|t test probability\nTAKE|A2:C10,2|Takes rows from an array\nTAN|PI()/4|Tangent (radians)\nTANH|1|Hyperbolic tangent\nTBILLEQ|\"2026-01-01\",\"2026-07-01\",0.05|Bond-equivalent T-bill yield\nTBILLPRICE|\"2026-01-01\",\"2026-07-01\",0.05|T-bill price\nTBILLYIELD|\"2026-01-01\",\"2026-07-01\",97|T-bill yield\nTDIST|1.5,10,2|t probability (older name)\nTEXT|B2,\"0.00\"|Formats a number as text\nTEXTAFTER|\"a-b\",\"-\"|Text after a mark\nTEXTBEFORE|\"a-b\",\"-\"|Text before a mark\nTEXTJOIN|\", \",TRUE,A2:A10|Joins text with a separator\nTEXTSPLIT|\"a,b,c\",\",\"|Splits text into cells\nTIME|14,30,0|Builds a time\nTIMEVALUE|\"14:30\"|Text to time\nTINV|0.05,10|Two-tail inverse t (older name)\nTOCOL|A2:B4|Array as one column\nTODAY||Today's date\nTOROW|A2:B4|Array as one row\nTRACE|B2:C3|Sum of a matrix diagonal\nTRANSPOSE|A2:C4|Swaps rows and columns\nTREND|C2:C10,B2:B10,11|Linear forecast values\nTRIM|A2|Removes extra spaces\nTRIMMEAN|B2:B10,0.2|Mean without extremes\nTRIMRANGE|A2:C20|Drops empty edges\nTRUE||The logical value TRUE\nTRUNC|B2,0|Cuts off decimals\nTTEST|B2:B10,C2:C10,2,2|t test (older name)\nTYPE|B2|Kind of value\nUNICHAR|8377|Unicode character from a code\nUNICODE|\"A\"|Unicode code of a character\nUNIQUE|A2:A10|Removes duplicates\nUPPER|A2|Upper case\nVALUE|\"123\"|Text to number\nVALUETOTEXT|B2|Value as text\nVAR|B2:B10|Sample variance\nVAR.P|B2:B10|Population variance\nVAR.S|B2:B10|Sample variance\nVARA|B2:B10|Sample variance, text as 0\nVARP|B2:B10|Population variance\nVARPA|B2:B10|Population variance, text as 0\nVDB|10000,1000,5,0,1|Variable declining depreciation\nVLOOKUP|\"Pen\",A2:C10,2,FALSE|Looks down the first column\nVSTACK|A2:A4,A5:A7|Stacks arrays\nWEEKDAY|\"2026-12-14\"|Day of the week number\nWEEKNUM|\"2026-12-14\"|Week of the year\nWEIBULL|2,3,2,TRUE|Weibull (older name)\nWEIBULL.DIST|2,3,2,TRUE|Weibull distribution\nWORKDAY|\"2026-12-14\",10|Date after working days\nWORKDAY.INTL|\"2026-12-14\",10,1|Working date, custom weekend\nWRAPCOLS|B2:B10,3|Wraps a list into columns\nWRAPROWS|B2:B10,3|Wraps a list into rows\nXIRR|{-1000,600,600},{46023,46388,46753}|Return for dated cash flows\nXLOOKUP|\"Pen\",A2:A10,B2:B10|Finds and returns a match\nXMATCH|\"Pen\",A2:A10|Position of a match\nXNPV|0.1,{-1000,600,600},{46023,46388,46753}|Present value of dated cash flows\nXOR|B2>5,C2>5|TRUE when an odd number of tests are true\nYEAR|\"2026-12-14\"|Year of a date\nYEARFRAC|\"2026-01-01\",\"2026-07-01\"|Fraction of a year\nYIELD|\"2026-01-01\",\"2031-01-01\",0.08,95,100,2|Bond yield\nYIELDDISC|\"2026-01-01\",\"2026-07-01\",97,100|Yield of a discounted security\nYIELDMAT|\"2026-02-01\",\"2027-01-01\",\"2026-01-01\",0.08,99|Yield of a security paying at maturity\nZ.TEST|B2:B10,5|z test probability".split("\n").forEach(function(l){var p=l.split("|");CAT[p[0]]=["="+p[0]+"("+p[1]+")",p[2]];ALL.push(p[0])});
/* step 6: more groups */
G.grade=["Marks and grades",[["Percentage of marks (obtained, maximum)","=B2/C2*100"],["Pass or fail","=IF(B2>=40,\"Pass\",\"Fail\")"],["Letter grade","=IFS(B2>=90,\"A+\",B2>=75,\"A\",B2>=60,\"B\",B2>=40,\"C\",TRUE,\"F\")"],["Class rank","=RANK(B2,$B$2:$B$10)"],["Topper's marks","=MAX(B2:B10)"],["Number who passed","=COUNTIF(B2:B10,\">=40\")"]]];
G.age=["Age and working time",[["Age in years (birth date in B2)","=INT((TODAY()-B2)/365.25)"],["Days since a date","=TODAY()-B2"],["Hours worked (start B, end C)","=(C2-B2)*24"],["Overtime above 8 hours","=MAX(0,B2-8)"]]];
/* step 2: spelling mistakes */
var VOCAB="formula formulas function average median percentage percent lookup vlookup xlookup hlookup profit margin discount count total sumif countif averageif weighted standard deviation variance correlation round date interest circle area volume convert unique filter table explain reference highest lowest maximum minimum marks grade".split(" ");
function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;var i=0;while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))}
function headers(){try{return window.CosmosAsk.table().cols.filter(function(c){return !/^Column [A-Z]+$/.test(c.name)})}catch(e){return[]}}
function spell(q){
  var hs=headers().map(function(c){return c.name.toLowerCase()});
  return q.replace(/[A-Za-z]{5,}/g,function(w){var l=w.toLowerCase();
    if(VOCAB.indexOf(l)>-1||hs.indexOf(l)>-1||/^(sorted|values?|state|store|found|price|prices|names?|range|sheet|dates|rounds|these|this)$/.test(l))return w;
    for(var i=0;i<VOCAB.length;i++)if(l[0]===VOCAB[i][0]&&near(l,VOCAB[i]))return VOCAB[i];return w})}
/* step 3: Hinglish and Banglish phrasing */
function local(q){
  if(!/\b(kaise|kese|nikale|nikalte|nikalna|batao|bataye|kivabe|kibhabe|bolo|ka|ke|er)\b/i.test(q)||!/\b(formula|average|sum|total|percentage|profit|count|vlookup|nikale|nikalte)\b/i.test(q))return q;
  return q.replace(/\b(kaise|kese|nikale|nikalte|nikalna|kare|karen|hai|hota|kivabe|kibhabe|ber|korbo|kora|batao|bataye|bolo|dikhao|ka|ke|ki|er)\b/gi," ").replace(/\s+/g," ").trim()+" formula"}
/* step 5: ask by purpose */
var P=[[/\b(remove|delete) (extra )?spaces\b/,"TRIM"],[/\b(join|combine|merge) (first and last )?(names?|text|cells)\b/,"CONCATENATE"],[/\b(remove|find) duplicates\b/,"UNIQUE"],[/\breplace (a )?(word|text|letter)/,"SUBSTITUTE"],[/\b(search|find) (a )?(value|price|name) (from|in) (another )?(table|list)\b/,"VLOOKUP"],[/\b(hide|avoid) errors?\b/,"IFERROR"],[/\bcount (the )?(letters|characters)\b/,"LEN"],[/\bmost (common|frequent|repeated)\b/,"MODE"]];
function one(n){return table(n,["What it does","Example"],[D[n]])}
function core2(q){
  var s=String(q).toLowerCase().replace(/[?!.,]+/g," ").replace(/\s+/g," ").trim();
  /* step 7: explain a typed formula */
  var m=/^\s*(?:explain|what does|meaning of|what is)\s+(=.+?)(?:\s+(?:do|mean))?\s*\??\s*$/i.exec(q);
  if(m){var seen=[],r=/([A-Za-z][A-Za-z0-9.]*)\s*\(/g,x;while((x=r.exec(m[1]))){var n=x[1].toUpperCase();if(seen.indexOf(n)<0)seen.push(n)}
    return"<b>"+esc(m[1])+"</b><br>"+(seen.length?seen.map(function(n){return"• <b>"+esc(n)+"</b>: "+(D.hasOwnProperty(n)?D[n][0].toLowerCase():ALL.indexOf(n)>-1?"a supported function":"not supported in this sheet")}).join("<br>")+"<br><span style='opacity:.75'>The inner functions run first.</span>":"Plain arithmetic: brackets first, then ^, then × and ÷, then + and −.")}
  /* step 4: every supported function */
  if(/\b(all|list)( of)?( the| supported)? functions?( list| names?)?$|\bfunctions? list$|\bsupported functions?\b/.test(s))return"<b>"+ALL.length+" supported functions</b><br>"+ALL.join(", ")+"<br><span style='opacity:.75'>Ask “SUMIF function” for an example.</span>";
  if(/^(how to |how do i |formula (to|for) )/.test(s))for(var i=0;i<P.length;i++)if(P[i][0].test(s))return one(P[i][1]);
  if(/\b(marks?|grade[sd]?|pass or fail|topper)\b/.test(s)&&/\b(formula|how to (calculate|find))\b/.test(s))return block("grade");
  if(/\b(age|overtime|hours worked|working hours)\b/.test(s)&&/\b(formula|how to (calculate|find))\b/.test(s))return block("age");
  var f=/^([a-z0-9.]+) (?:function|formula)$/.exec(s);
  if(f){var N=f[1].toUpperCase();if(ALL.indexOf(N)>-1&&!D.hasOwnProperty(N)&&!/^(TEXT|DATE|IF|LOG)$/.test(N))return"<b>"+N+"</b> is supported here. Type <code>="+N+"(</code> in a cell and give it its values."}
  return core(s===""?q:q);
}
/* step 1: use the real column when its heading is named */
function fit(q,html){
  var t;try{t=window.CosmosAsk.table()}catch(e){return html}
  if(!t||!t.hasHeader||!html)return html;
  var s=" "+q.toLowerCase().replace(/[^a-z0-9]+/g," ")+" ";
  var hit=t.cols.filter(function(c){return c.norm&&s.indexOf(" "+c.norm+" ")>-1});
  if(hit.length!==1||hit[0].type!=="number")return html;
  var c=hit[0],L=c.letter;
  function swap(f){
    if(/(^|[^A-Z])\$?[AC]\$?\d/.test(f))return f;
    return f.replace(/\$B\$2:\$B\$10/g,"$"+L+"$"+t.first+":$"+L+"$"+t.last).replace(/B2:B10/g,L+t.first+":"+L+t.last)}
  return html.replace(/(data-fx=")([^"]*)(")/g,function(_,a,f,b){return a+swap(f)+b}).replace(/(<code[^>]*>)([^<]*)(<\/code>)/g,function(_,a,f,b){return a+swap(f)+b})+"<br><span style='opacity:.75'>Single-column formulas use your <b>"+esc(c.name)+"</b> column.</span>";
}
/* step 9: did-you-mean instead of a wrong calculation */
function answerList(q){
  q=String(q||"");if(!q.trim()||q.trim()[0]==="/")return null;
  var c=spell(local(q)),r=core2(c);
  if(!r&&/\bformul\w*\b/i.test(c)&&!ACTION.test(c.toLowerCase())&&!CELLREF.test(c.toLowerCase()))r="I don't have that formula yet. Try one of these: <i>average formula</i>, <i>lookup formula</i>, <i>business formula</i>, <i>marks formula</i>, or <i>all formulas</i>.";
  return r?fit(c,r):null}
/* one formula, then "explain", then "apply" */
var cur=null;
var EQ={"Simple average":"Average = Sum of values ÷ Number of values","Total":"Sum = x₁ + x₂ + … + xₙ","Weighted average (values B, weights C)":"Weighted average = Σ(value × weight) ÷ Σ weight","Geometric mean":"GM = (x₁ × x₂ × … × xₙ)^(1/n)","Harmonic mean":"HM = n ÷ Σ(1/x)","Median (middle value)":"Median = middle value of the sorted list","Mode (most frequent)":"Mode = most frequent value","Share of total":"Percentage = Part ÷ Total × 100","Percent change (B2 to C2)":"Change % = (New − Old) ÷ Old × 100","Profit (sale C, cost B)":"Profit = Selling price − Cost price","Profit % on cost":"Profit % = Profit ÷ Cost × 100","Margin % on sale":"Margin % = Profit ÷ Selling price × 100","Circle area (radius B2)":"A = πr²","Circumference":"C = 2πr","Rectangle area":"A = length × width","Triangle area (base, height)":"A = ½ × base × height","Sphere volume":"V = 4πr³ ÷ 3","Cylinder volume (radius, height)":"V = πr²h","Hypotenuse":"c = √(a² + b²)","Celsius to Fahrenheit":"F = C × 9/5 + 32","Fahrenheit to Celsius":"C = (F − 32) × 5/9","Simple interest (P, R%, years)":"SI = P × R × T ÷ 100","Compound amount":"A = P(1 + R/100)ᵀ","Sample standard deviation":"s = √[Σ(x − x̄)² ÷ (n − 1)]","Population standard deviation":"σ = √[Σ(x − μ)² ÷ n]","Sample variance":"s² = Σ(x − x̄)² ÷ (n − 1)","Percentage of marks (obtained, maximum)":"Percentage = Obtained ÷ Maximum × 100"};
function words(x){return x.toLowerCase().replace(/\bavg\b/g,"average").replace(/\bcondition\w*/g,"condition").replace(/[^a-z0-9]+/g," ").trim().split(" ")}
function pick(c){
  var s=c.toLowerCase(),keys=T.filter(function(t){return t[1].test(s)}).map(function(t){return t[0]});
  if(/\b(marks?|grade|pass or fail)\b/.test(s))keys=["grade"];else if(/\b(age|overtime)\b/.test(s))keys=["age"];
  else if(keys.indexOf("pct")>-1)keys=["pct"];else if(keys.indexOf("biz")>-1)keys=["biz"];
  var fnm=/\b(vlookup|xlookup|hlookup|sumif|sumifs|countif|countifs|averageif|averageifs|sumproduct|iferror|median|mode|stdev|variance)\b/.exec(s);
  var w=words(c).filter(function(x){return x!=="sum"}),best=null,score=0;
  (keys.length?[keys[0]]:Object.keys(G)).forEach(function(k){G[k][1].forEach(function(r){
    var lw=words(r[0]),n=0;w.forEach(function(x){if(x.length>1&&!/^(formula|equation|the|of|for|to|me|give|tell|with|how)$/.test(x)&&lw.indexOf(x)>-1)n+=10});
    if(fnm&&r[1].toUpperCase().indexOf("="+fnm[1].toUpperCase()+"(")===0)n+=50;
    if(n>score){score=n;best=r}})});
  if(!best&&keys.length)best=G[keys[0]][1][0];
  if(!best){var m=w.filter(function(x){return D.hasOwnProperty(x.toUpperCase())})[0];if(m)best=[m.toUpperCase(),D[m.toUpperCase()][1]]}
  return best}
function named(c){var t;try{t=window.CosmosAsk.table()}catch(e){return null}if(!t||!t.hasHeader)return null;var s=" "+c.toLowerCase().replace(/[^a-z0-9]+/g," ")+" ";var h=t.cols.filter(function(x){return x.norm&&s.indexOf(" "+x.norm+" ")>-1&&x.type==="number"});return h.length===1?h[0].letter:null}
function one1(c,r){
  var f=fit(c,"<code>"+esc(r[1])+"</code>").split("<br>")[0];
  cur={name:r[0],f:r[1],col:named(c)};
  return(EQ[r[0]]?"<b>"+esc(EQ[r[0]])+"</b><br>":"<b>"+esc(r[0])+"</b><br>")+f+"<br><button type='button' data-fx=\""+f.replace(/<\/?code>/g,"")+"\">Copy</button>"}
function explain(){
  var f=cur.f,fns=[],re=/([A-Z][A-Z0-9.]*)\(/g,m;while((m=re.exec(f)))if(fns.indexOf(m[1])<0)fns.push(m[1]);
  var out="<b>"+esc(cur.name)+"</b><br><code>"+esc(f)+"</code>";
  if(EQ[cur.name])out+="<br>Meaning: "+esc(EQ[cur.name]);
  fns.forEach(function(n){out+="<br>• <b>"+n+"</b>: "+(D[n]?esc(D[n][0].toLowerCase()):"a built-in function")});
  (f.match(/\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+/g)||[]).forEach(function(g){var p=g.replace(/\$/g,"").split(":");out+="<br>• <b>"+esc(g)+"</b>: the cells from "+p[0]+" to "+p[1]});
  if(!fns.length)out+="<br>It calculates using the values in the cells named in it. "+"Brackets run first, then ^, then × and ÷, then + and −.";
  return out+"<br><span style='opacity:.75'>Say “apply this” or “apply this row”.</span>"}
function has(id){var v=window.AmiyoApp.raw(id);return v!=null&&v!==""}
function letter(n){var x="";while(n>0){var m=(n-1)%26;x=String.fromCharCode(65+m)+x;n=Math.floor((n-1)/26)}return x}
function colNo(L){var n=0;for(var i=0;i<L.length;i++)n=n*26+L.charCodeAt(i)-64;return n}
function write(list,replace){
  var A=window.AmiyoApp;
  for(var i=0;i<list.length;i++){var id=list[i][0];
    if(A.protect&&A.protect.state&&A.protect.state()&&A.protect.isLocked(id))return"Cell "+id+" is locked, so I did not change anything.";
    if(!replace&&has(id))return"Cell "+id+" already has data, so I did not change anything. Say <i>apply in D2</i> with an empty cell, or add the word <i>replace</i>."}
  var before=A.stacks().u.length;
  list.forEach(function(x){var m=/^([A-Z]+)(\d+)$/.exec(x[0]);if(+m[2]>A.numRows||colNo(m[1])>A.numCols)A.grow(+m[2],colNo(m[1]));A.setCell(x[0],x[1])});
  var st=A.stacks(),u=st.u.slice(0,before+1);A.setStacks({u:u,r:[],ub:u.reduce(function(a,b){return a+b.length},0)});A.refreshUndoButtons();A.scheduleSave();
  var v=String(A.text(list[0][0]));
  return"<b>Applied</b> to "+list[0][0]+(list.length>1?" through "+list[list.length-1][0]:"")+"<br><code>"+esc(list[0][1])+"</code><br>Result: <b>"+esc(v)+"</b><br><span style='opacity:.75'>Undo removes it.</span>"}
function apply(s){
  var A=window.AmiyoApp,t=null;try{t=window.CosmosAsk.table()}catch(e){}
  if(!t)return"Your sheet is empty, so there is nothing to apply it to yet.";
  /* rows that only hold totals are results, not data */
  var TOT=/^=\s*(SUM|AVERAGE|MEDIAN|MIN|MAX|COUNT|COUNTA|GEOMEAN|HARMEAN|MODE|STDEV|STDEVP|VAR)\(/i,last2=t.last;
  while(last2>t.first){var filled=t.cols.map(function(c){return c.letter+last2}).filter(has);
    if(filled.every(function(id){return TOT.test(String(A.raw(id)))}))last2--;else break}
  t={cols:t.cols,first:t.first,last:last2,maxC:t.maxC};
  var f=cur.f,replace=/\breplace\b/.test(s),sel=/^([A-Z]+)(\d+)$/.exec(A.selected||"");
  var cell=/\b([a-z]{1,2}\d+)\b/.exec(s),rowN=/\b(?:row|raw)\s*(?:no\.?\s*|number\s*)?(\d+)\b/.exec(s),colL=/\bcol(?:umn)?\s+([a-z]{1,2})\b/.exec(s);
  var allRows=/\b(all|each|every)\s+(the\s+)?(rows?|raws?)\b/.test(s),oneRow=!!rowN||/\b(row|raw)\b/.test(s)&&!allRows;
  var nums=t.cols.filter(function(c){return c.type==="number"});
  var ranges=f.match(/\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+/g)||[];
  var agg=ranges.length>0&&ranges.every(function(g){return /^\$?B\$?2:\$?B\$?(\d+)$/.test(g)})&&!/(^|[^A-Z])\$?[AC]\$?\d/.test(f);
  var rowWise=!ranges.length&&!/\$/.test(f);
  function swapRange(a){return f.replace(/\$?B\$?2:\$?B\$?\d+/g,a)}
  var refs=f.replace(/"[^"]*"/g,"").match(/\$?\b[A-Z]\$?\d+\b/g)||[];
  if(!agg&&(!rowWise||!refs.length)){
    var at=cell?cell[1].toUpperCase():null;
    if(!at){var k=t.maxC+1;while(has(letter(k)+t.first)&&A.raw(letter(k)+t.first)!==f)k++;at=letter(k)+t.first}
    if(A.raw(at)===f)return"That formula is already in "+at+". Result: <b>"+esc(A.text(at))+"</b>";
    var res=write([[at,f]],replace);
    return/^<b>Applied/.test(res)?res+(refs.length?"<br><span style='opacity:.75'>It uses sample inputs. Edit "+at+" to match your own cells and values.</span>":""):res}
  if(oneRow||allRows){
    var rows=[],r0=rowN?+rowN[1]:sel?+sel[2]:0;
    if(allRows){for(var r=t.first;r<=t.last;r++)rows.push(r)}else rows=[r0];
    if(!allRows&&(r0<t.first||r0>t.last))return"Which row? Say <i>apply to row "+t.first+"</i> (data is in rows "+t.first+" to "+t.last+").";
    if(!nums.length)return"I found no number columns to use.";
    var free=letter(t.maxC+1),need=/(^|[^A-Z])C\d/.test(f)?2:1;
    if(rowWise&&nums.length<need)return"This formula needs "+need+" number columns.";
    var note=agg?"Worked across "+nums[0].name+(nums.length>1?" to "+nums[nums.length-1].name:""):"Used "+nums[0].name+" as B"+(need>1?" and "+nums[1].name+" as C":"");
    var done=write(rows.map(function(r){
      var g;
      if(agg)g=swapRange(nums[0].letter+r+":"+nums[nums.length-1].letter+r);
      else if(refs.some(function(x){return x.charAt(0)==="A"}))g=A.shiftFormula(f,0,r-2);
      else g=f.replace(/\b([BC])2\b/g,function(_,k){return nums[k==="B"?0:1].letter+r});
      return[free+r,g]}),replace);
    return/^<b>Applied/.test(done)?done+"<br><span style='opacity:.75'>"+esc(note)+".</span>":done}
  if(rowWise){if(!sel||+sel[2]<t.first||+sel[2]>t.last)return"Say which row, e.g. <i>apply to row "+t.first+"</i> or <i>apply to all rows</i>.";return apply(s+" row "+sel[2])}
  var want=colL?colL[1].toUpperCase():cur.col||(sel&&nums.some(function(c){return c.letter===sel[1]})?sel[1]:nums.length===1?nums[0].letter:null);
  if(!want)return"Which column? Say <i>apply to column "+(nums[0]?nums[0].letter:"B")+"</i>"+(nums.length?" ("+nums.map(function(c){return esc(c.name)}).join(", ")+")":"")+".";
  var target=cell?cell[1].toUpperCase():want+(t.last+1),g=swapRange(want+t.first+":"+want+t.last);
  var p=/^([A-Z]+)(\d+)$/.exec(target);
  if(p[1]===want&&+p[2]>=t.first&&+p[2]<=t.last)return"That cell is inside the data being calculated. Pick an empty cell outside it.";
  if(!cell){var n=+p[2];while(has(want+n)&&A.raw(want+n)!==g&&TOT.test(String(A.raw(want+n))))n++;target=want+n}
  if(A.raw(target)===g)return"That formula is already in "+target+". Result: <b>"+esc(A.text(target))+"</b>";
  return write([[target,g]],replace)}
function answerBase(q){
  q=String(q||"");var raw=q.trim();if(!raw||raw[0]==="/")return null;
  var s=raw.toLowerCase().replace(/[?!,]+/g," ").replace(/\.+$/,"").replace(/\s+/g," ").trim();
  if(cur){
    if(/^(please |pls )?(tell |now |then |and )?(explain|samjhao|bujhao|describe)( (this|it|that))?( (formula|equation))?( please| pls)?$/.test(s))return explain();
    if(/^(please |pls )?(tell |now |then |and )?(apply|(put|use|insert) (this|it|that))\b/.test(s))return apply(s)}
  var c=spell(local(raw)),l=c.toLowerCase().replace(/[?!.,]+/g," ").trim();
  var single=/\b(formula|equation)\b/.test(l)&&!/\b(all|every|list|table|formulas|formulae|equations|functions?|explain|what is|what's)\b/.test(l)&&!ACTION.test(l)&&!CELLREF.test(l)&&!/=/.test(l);
  if(single){var r=pick(c);if(r){last="";return one1(c,r)}}
  var out=answerList(q);
  if(out){var p=pick(c);cur=p?{name:p[0],f:p[1],col:named(c)}:null}
  return out}
Object.keys(CAT).forEach(function(n){D[n]=[CAT[n][1],CAT[n][0]]});
var walk=-1;
function card(n,full){
  var f=CAT[n][0],label=n;
  Object.keys(G).forEach(function(k){G[k][1].forEach(function(r){if(r[1]===f&&EQ[r[0]])label=r[0]})});
  cur={name:label,f:f,col:null};
  var h="<b>"+n+"</b>"+(EQ[label]?"<br>"+esc(EQ[label]):"")+"<br><code>"+esc(f)+"</code>";
  if(full)h+="<br>"+esc(CAT[n][1])+".";
  return h+"<br><button type='button' data-fx=\""+esc(f)+"\">Copy</button>"}
function step(i){walk=(i+ALL.length)%ALL.length;return"<span style='opacity:.75'>"+(walk+1)+" of "+ALL.length+"</span><br>"+card(ALL[walk],true)+"<br><span style='opacity:.75'>Say “next”, “back”, “explain” or “apply this”.</span>"}
function answerName(q){
  var raw=String(q||"").trim();if(!raw||raw[0]==="/")return null;
  var s=raw.toLowerCase().replace(/[?!,]+/g," ").replace(/\.+$/,"").replace(/\s+/g," ").trim(),m;
  if(/\b(formulas?|functions?)\b.*\bone by one\b|\bone by one\b.*\b(formulas?|functions?)\b|^one by one$/.test(s))return step(0);
  if((m=/^(?:formula|function) (?:no\.? |number )?(\d+)$/.exec(s))&&+m[1]>=1&&+m[1]<=ALL.length)return step(+m[1]-1);
  if(walk>-1&&/^(next|next one|next formula|aage)$/.test(s))return step(walk+1);
  if(walk>-1&&/^(back|previous|prev)( one| formula)?$/.test(s))return step(walk-1);
  m=/^(?:please )?(?:(?:tell|show|give)(?: me)? )?(explain |what is |what's )?(?:the )?((?:formula|equation) (?:of|for) )?([a-z][a-z0-9.]*)((?: function| formula| equation)*)( explain)?$/.exec(s);
  if(m){
    var n=m[3].toUpperCase(),explainIt=!!(m[1]||m[5]),marked=!!(m[2]||m[4]),caps=n.length>2&&raw===n;
    var common=/^(SUM|AVERAGE|COUNT|MAX|MIN|DATE|TEXT|TODAY|NOW|TYPE|VALUE|ROW|SHEET|INFO|RANK|MODE|AND|OR|NOT|TRUE|FALSE|NA|PI|T|N)$/.test(n);
    var plain=/^(SUM|AVERAGE)$/.test(n)&&!explainIt;
    if(CAT.hasOwnProperty(n)&&!plain&&(marked||caps||explainIt&&!common)){
      last="";var h=card(n,explainIt);return h}}
  return answerBase(q)}
var NEEDMARK=/^(COLUMN|COLUMNS|ROWS|SORT|FILTER|TRIM|UNIQUE|TRANSPOSE|AND|OR|NOT|IF|T|N|TRUE|FALSE|NA|ROW|TYPE|SHEET|INFO|DATE|TEXT|VALUE|TODAY|NOW|CELL|TAKE|DROP|JOIN|SPLIT|CLEAN|EXACT|FIND|SEARCH|REPLACE|FIXED|CHOOSE|LOOKUP|TRACE|EXPAND|MOD|LEFT|RIGHT|MID|LEN|ODD|EVEN|SIGN|FACT|PROB|RATE|DAY|DAYS|MONTH|YEAR|HOUR)$/;
function namesIn(s,marked){
  var out=[];s.replace(/\bavg\b/g,"average").replace(/[a-z][a-z0-9.]*[a-z0-9]|[a-z]/g,function(w){var n=w.toUpperCase();if(CAT.hasOwnProperty(n)&&out.indexOf(n)<0&&(marked||n.length>2&&!NEEDMARK.test(n)))out.push(n)});return out}
function many(title,list){return table(title,["Use","Formula"],list.slice(0,12).map(function(n){return[n+": "+CAT[n][1],CAT[n][0]]}))}
var SKIP=/^(formula|formulas|function|functions|for|of|the|a|an|to|in|on|is|are|which|what|how|do|i|can|use|used|using|related|about|with|me|my|show|give|tell|list|all|some|more|calculate|find|get|any|there|and|excel|sheet|number|numbers|value|values|please|pls|need|want)$/;
function stem(w){return w.replace(/(ies)$/,"y").replace(/(ing|ed|es|s)$/,"")}
function search(s){
  var w=s.split(/[^a-z0-9]+/).filter(function(x){return x.length>2&&!SKIP.test(x)}).map(stem);
  if(!w.length)return null;
  var hits=ALL.map(function(n){var t=(n+" "+CAT[n][1]).toLowerCase().split(/[^a-z0-9]+/).map(stem);var k=w.filter(function(x){return t.indexOf(x)>-1}).length;return[n,k]}).filter(function(h){return h[1]>0});
  if(!hits.length)return null;
  var best=SOmax(null,hits.map(function(h){return h[1]}));
  return hits.filter(function(h){return h[1]===best}).map(function(h){return h[0]})}
function typo(s){
  var m=/^(?:what is |explain |how to use )?([a-z]{4,})(?: formula| function| equation)$/.exec(s)||/^(?:what is|explain|how to use) ([a-z]{4,})$/.exec(s);
  if(!m)return null;var w=m[1].toUpperCase();if(CAT[w]||VOCAB.indexOf(m[1])>-1)return null;
  var c=ALL.filter(function(n){return n.length>3&&n[0]===w[0]&&near(n,w)});return c.length?c:null}
function answer(q){
  var raw=String(q||"").trim();if(!raw||raw[0]==="/")return null;
  var s=raw.toLowerCase().replace(/[?!,&]+/g," ").replace(/\.+$/,"").replace(/\s+/g," ").trim(),m;
  var marked=/\b(formulas?|functions?|equations?|syntax)\b/.test(s);
  /* apply a named formula: "apply average to column B" */
  if(/^(please |pls )?(now |then )?(apply|use)\b/.test(s)){
    var rest=s.replace(/^(please |pls )?(now |then )?(apply|use)\b/,"").replace(/\b(to |in |on |for )?(the |this |all |each )?(column|col|row|raw|cell)s?( [a-z]{1,2}\b| \d+)?/g," ");
    if(!marked&&/\b(filter|sort|format|colou?r|bold|style|theme|border|freeze|validation)\b/.test(rest))return null;
    var a=namesIn(rest,marked);
    if(a.length===1){card(a[0]);cur.col=null;return apply(s)}
    if(a.length>1)return"Apply one at a time: <i>apply "+a.join("</i>, then <i>apply ")+"</i>."}
  /* compare, or several at once */
  var cmp=/\b(difference|differences|diff|compare|vs|versus)\b/.test(s),ns=namesIn(s,marked||cmp);
  if(cmp)ns=ns.filter(function(n){return!/^(AND|OR|T|N)$/.test(n)});else ns=ns.filter(function(n){return n!=="AND"&&n!=="OR"});
  if(ns.length>1&&!ACTION.test(s)&&!CELLREF.test(s)&&!/=/.test(s)&&(cmp||marked&&/\b(and)\b|,/.test(raw.toLowerCase()))){last="";card(ns[0]);return many(cmp?"Comparison":"Formulas",ns)}
  /* other ways of asking about one function */
  m=/^(?:what does (?:the )?(\S+?)(?: function| formula)? do|(?:how (?:to|do i|can i) use|use of|syntax (?:of|for)|example (?:of|for)|meaning of)(?: the)? (\S+?)(?: function| formula)?|(\S+?)(?: function| formula)? (?:syntax|example|ka use|kya hai|meaning|use|ki))$/.exec(s);
  if(m){var n=(m[1]||m[2]||m[3]).toUpperCase();if(n==="AVG")n="AVERAGE";if(CAT.hasOwnProperty(n)){last="";return card(n,true)}}
  /* by first letter */
  m=/\b(?:formulas?|functions?) (?:starting|start|begin|beginning) (?:with|from) ([a-z]{1,4})\b/.exec(s);
  if(m){var l=ALL.filter(function(n){return n.indexOf(m[1].toUpperCase())===0});return l.length?"<b>"+l.length+(l.length===1?" function starts":" functions start")+" with "+m[1].toUpperCase()+"</b><br>"+l.join(", "):"No function starts with "+m[1].toUpperCase()+"."}
  if(cur&&/^(give |show |tell )?(me )?(an |one )?(example|examples)( please)?$/.test(s))return explain();
  if(cur&&/^(similar|related)( formulas?| functions?| ones?)?$/.test(s)){var st=/=([A-Z0-9.]+)/.exec(cur.f);if(st&&CAT[st[1]]){var rel=(search(CAT[st[1]][1].toLowerCase())||[]).filter(function(n){return n!==st[1]});return rel.length?many("Related to "+st[1],rel):"I found no closely related functions."}}
  /* spelling of a function name */
  var t=typo(s);if(t){last="";return"<span style='opacity:.75'>Did you mean "+t.slice(0,3).join(" or ")+"?</span><br>"+card(t[0],true)}
  /* search by topic across all functions */
  var topic=/\b(formulas|functions)\b.*\b(related|about)\b|\b(related to|about)\b.*\b(formulas?|functions?)\b|^(which|what) (formula|function)s? (is |are )?(used )?(for|to)\b|^[a-z]+ (formulas|functions)$|^(formula|function)s? (for|of|to) [a-z]+ [a-z ]+$/.test(s);
  var out=topic&&/^(which|what)\b|related|about/.test(s)?null:answerName(q);
  if(out&&out.indexOf("I don't have that formula yet")<0)return out;
  if((topic||out)&&!ACTION.test(s)&&!CELLREF.test(s)){var h=search(s);if(h){last="";card(h[0]);return many(h.length>12?"Top 12 of "+h.length+" matches":h.length+" matching formulas",h)}}
  return out}
document.addEventListener("click",function(e){
  var b=e.target&&e.target.closest&&e.target.closest("button[data-fx]");if(!b)return;
  var v=b.getAttribute("data-fx");
  function done(ok){b.textContent=ok?"Copied":"Press and hold to copy"}
  function old(){var a=document.createElement("textarea");a.value=v;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(x){}a.remove();done(ok)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(function(){done(true)},old);else old()});
function bubble(role,html){
  var box=document.getElementById("chatMessages");if(!box)return;
  var w=document.getElementById("chatWelcomeBubble");if(w)w.style.display="none";
  var b=document.createElement("div");b.className="chat-bubble "+(role==="user"?"user":"amiyo");
  var m=document.createElement("div");m.className="chat-bubble-meta";
  m.innerHTML="<span>"+(role==="user"?"You":"COSMOS")+"</span><span>"+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+"</span>";
  var d=document.createElement("div");d.innerHTML=html;b.appendChild(m);b.appendChild(d);box.appendChild(b);
  box.scrollTop=box.scrollHeight;if(box.parentElement)box.parentElement.scrollTop=box.parentElement.scrollHeight}
function handle(){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value.trim())return false;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return false;
  var r;try{r=answer(i.value)}catch(e){console.error("CosmosFormulaHelp",e);return false}
  if(!r){last="";cur=null;return false}
  var q=i.value.trim();i.value="";bubble("user",esc(q));bubble("amiyo",r);return true}
window.addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target&&e.target.id==="aiPromptInput"&&handle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CosmosFormulaHelp={answer:answer,groups:G,docs:D,selfTest:function(){var keep=last,bad=["tell me all avg formula","formula table","profit formula","vlokup formula","sum kaise nikale","marks formula","all functions list"].filter(function(q){return !answer(q)});last=keep;return bad}};
})();

/* script[016] #cosmos-nl-js (orig L2598) */
(function(){
"use strict";
if(window.CosmosNL) return;
var VOCAB="total average highest lowest maximum minimum median count unique distinct blank empty missing columns headings summary summarize summarise describe overview number records entries students employees customers products".split(" ");
var KEEP=" count court mount counts summary number member amount totally tables least lease most must marks mark sales names price prices ";
var SHORT={hw:"how",hwo:"how",mny:"many",mnay:"many",wat:"what",wht:"what",whats:"what is",u:"you",plz:"please",pls:"please",tot:"total",totl:"total",avrg:"average",avrage:"average",averge:"average",avarage:"average",hghst:"highest",heighest:"highest",hieghest:"highest",lwst:"lowest",lowset:"lowest",summry:"summary",colums:"columns",coloumns:"columns",colmns:"columns",whos:"who is"};
var VERBS={sotr:"sort",srot:"sort",delet:"delete",dlete:"delete",delte:"delete",remvoe:"remove",remov:"remove",hilight:"highlight",highlite:"highlight",higlight:"highlight",creat:"create",craete:"create",mkae:"make",mak:"make",chnage:"change",chagne:"change",chang:"change",insrt:"insert",inset:"insert",fliter:"filter",fitler:"filter",udno:"undo"};
var NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20};
/* polite or chatty openings: "hey cosmos, can you please tell me ..." */
var LEAD=/^\s*(?:(?:hey|hi|hello|ok|okay|so|um+|hmm+|well|also|now)\b[\s,!.]*|(?:cosmos|amiyo|bro|buddy|dude|sir|madam|please|pls|plz|kindly)\b[\s,!.:]*|(?:can|could|would|will)\s+(?:you|u)\b\s*|(?:i\s+(?:want|need|would\s+like)|i'd\s+like|i\s+wanna)\s+(?:you\s+)?(?:to\s+)?(?:(?:know|see|find\s+out)\b\s*)?|(?:tell|show|give)\s+me\b\s*|(?:do\s+you\s+know|let\s+me\s+know|help\s+me(?:\s+to)?|find\s+out|just|quickly)\b\s*)/i;
var TAIL=/[\s,]+(?:please|pls|plz|cosmos|amiyo|bro|buddy|dude|sir|madam|thanks|thank\s+you|for\s+me|right\s+now)\s*[?.!]*\s*$/i;

function strip(s,re){var p;do{p=s;var n=s.replace(re,"");if(n.trim())s=n}while(s!==p);return s.trim()}
function sing(w){return w.length>3&&/s$/.test(w)&&!/ss$/.test(w)?w.replace(/ies$/,"y").replace(/s$/,""):w}
/* one typo: one letter wrong, missing, extra, or two neighbours swapped */
function near(a,b){
  if(a===b)return false;var la=a.length,lb=b.length;if(Math.abs(la-lb)>1||a[0]!==b[0])return false;
  var i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}

/* words that are in the user's own sheet must never be "corrected" */
function known(T){var k={},heads={};if(T)T.cols.forEach(function(c){
  String(c.name).toLowerCase().split(/[^a-z]+/).forEach(function(w){if(w){k[w]=1;heads[w]=1;heads[sing(w)]=1}});
  c.cells.forEach(function(x){if(x.n===null)String(x.v).toLowerCase().split(/[^a-z]+/).forEach(function(w){if(w)k[w]=1})})});
  return {words:k,heads:heads}}

var HINT=/\b(sabse|sobche|sobcheye|sobar|kitna|kitne|kitni|koto|batao|bolo|dikhao|dekhao|ausat|hai|hain|ache|achhe)\b/i;
function hinglish(s){
  if(!HINT.test(s))return s;
  s=s.replace(/\b(?:sabse|sobcheye|sobche)\s+(?:zyada|jyada|adhik|bada|beshi|bashi|boro)\b/gi,"highest")
     .replace(/\b(?:sabse|sobcheye|sobche)\s+(?:kam|chota|kom|choto)\b/gi,"lowest")
     .replace(/\b(?:ausat|gor)\b/gi,"average").replace(/\b(?:kul|mot)\b/gi,"total");
  var hasOp=/\b(highest|lowest|average|total)\b/i.test(s);
  if(/\b(?:kitne|koto\s*(?:jon|ta|gulo)|kitni)\b/i.test(s)&&!hasOp)s=s.replace(/\b(?:kitne|kitni|koto\s*(?:jon|ta|gulo))\b/i,"how many");
  else s=s.replace(/\b(?:kitna|kitne|kitni|koto)(?:\s*(?:jon|ta|gulo))?\b/i,hasOp?"":"total");
  if(/\b(?:kiska|kiske|kiski|kaun|kar)\b/i.test(s)&&/\b(?:highest|lowest)\b/i.test(s))
    s="who has the "+s.replace(/\b(?:kiska|kiske|kiski|kaun|kar)\b/gi," ").trim();
  s=s.replace(/\b(?:hai|hain|he|ka|ki|ke|er|batao|bolo|dikhao|dekhao|ache|achhe|aache|sab|mera|amar)\b/gi," ");
  return s}

function phrases(s,T,K){
  var marks=T&&T.cols.filter(function(c){return c.type==="number"&&/mark|score|point|percent|grade|result/i.test(c.name)})[0];
  var m=marks?" "+marks.name:"";
  s=s.replace(/^add\s+(?:up\s+)?(?:all\s+(?:of\s+)?)?(?:the\s+)?(.+?)\s+together\b/i,"total $1");
  s=s.replace(/\b(?:who\s+(?:is\s+(?:the\s+)?topper|did\s+(?:the\s+)?best|came\s+(?:in\s+)?first|is\s+(?:on\s+(?:the\s+)?)?top(?:\s+of\s+the\s+class)?)|(?:find|name)\s+(?:the\s+)?topper|(?:the\s+)?topper)\b(?!\s+\d)/i,"who has the highest"+m)
     .replace(/\bwho\s+(?:did\s+(?:the\s+)?worst|came\s+(?:in\s+)?last)\b/i,"who has the lowest"+m)
     .replace(/\b(?:scored|got|has|have)\s+(?:the\s+)?most\s+(?=marks|points|score)/i,"has the highest ")
     .replace(/\b(?:scored|got)\s+the\s+most\b(?!\s+\w)/i,"has the highest"+m)
     .replace(/\b(?:added\s+(?:all\s+)?together|put\s+together|all\s+combined|sum\s+it\s+(?:all\s+)?up)\b/i,"total")
     .replace(/\bhow\s+much\s+(?:is|are)\s+all\s+(?:of\s+)?(?:the\s+)?/i,"total ")
     .replace(/\bhow\s+much\s+(?:did\s+(?:we|i|they)|have\s+(?:we|i|they))\s+(sell|sold|make|made|earn|earned|spend|spent)\b/i,function(x,v){
        var want=/sell|sold/i.test(v)?/sale|revenue|sold|amount/i:/spen/i.test(v)?/spent|spend|expense|cost|amount/i:/income|earning|salary|profit|revenue|sale|amount/i;
        var c=T&&T.cols.filter(function(c){return c.type==="number"&&want.test(c.name)})[0];
        return c?"total "+c.name:x})
     .replace(/\b(?:what\s+(?:do\s+i\s+have(?:\s+here)?|is\s+(?:this|my)\s+(?:sheet|data|table)\s+about|is\s+going\s+on\s+(?:here|in\s+(?:my|the|this)\s+(?:sheet|data|table)))|give\s+(?:me\s+)?(?:a\s+)?(?:quick\s+)?(?:idea|picture)\s+of\s+(?:my\s+|the\s+)?(?:data|sheet))\b/i,"summarize my data")
     .replace(/\bwhat\s+are\s+(?:the|my)\s+(?:titles|column\s+titles)\b/i,"what columns")
     .replace(/\bhow\s+(?:long|large)\s+is\s+(?:my|the|this)\s+(?:list|table|data|sheet)\b/i,"how many rows");
  /* "how many cities are there" -> different values in the City column */
  s=s.replace(/\bhow\s+many\s+([a-z]+)\b(?=\s*(?:are\s+there|do\s+(?:we|i)\s+have|in\s+(?:the|my|this)\s+(?:data|sheet|table|list))?\s*[?.!]*\s*$)/i,function(x,w){
    var b=sing(w.toLowerCase()),c=T&&T.cols.filter(function(c){return c.type==="text"&&sing(c.name.toLowerCase())===b})[0];
    if(!c)return x;var seen={},n=0,f=0;c.cells.forEach(function(a){if(a.v==="")return;f++;var k=String(a.v).trim().toLowerCase();if(!seen[k]){seen[k]=1;n++}});
    return n<f?"how many unique "+c.name:x});
  return s}

/* used for read-only questions */
function question(q,T){
  var raw=String(q||"").trim();
  if(!raw||raw[0]==="/"||/["“”]/.test(raw))return {text:raw,note:""};
  var K=known(T),fixed=false;
  var s=raw.replace(/[‘’]/g,"'").replace(/\bwhat's\b/gi,"what is").replace(/\bwho's\b/gi,"who is").replace(/\s+/g," ");
  s=s.replace(/[A-Za-z]+/g,function(w){
    var l=w.toLowerCase();if(K.words[l])return w;
    if(SHORT.hasOwnProperty(l)){fixed=true;return SHORT[l]}
    if(l.length>=5&&VOCAB.indexOf(l)<0&&VOCAB.indexOf(sing(l))<0&&KEEP.indexOf(" "+l+" ")<0){
      for(var i=0;i<VOCAB.length;i++)if(near(l,VOCAB[i])){fixed=true;return VOCAB[i]}}
    return w});
  var h=hinglish(s);if(h!==s){fixed=true;s=h}
  s=strip(strip(s,TAIL),LEAD);
  s=s.replace(/\b(top|bottom|first|last)\s+(one|two|three|four|five|six|seven|eight|nine|ten|twenty)\b/gi,function(x,a,n){return a+" "+NUM[n.toLowerCase()]});
  var p=phrases(s,T,K);if(p!==s){fixed=true;s=p}
  s=s.replace(/\s+/g," ").trim();
  return {text:s||raw,note:fixed&&s?s:""}}

/* used for requests that change the sheet: only the opening words are touched,
   so values such as names and notes are never altered */
function command(q){
  var raw=String(q||"").trim();if(!raw||raw[0]==="/")return raw;
  var s=strip(raw,LEAD);
  if(s.split(/\s+/).length<2)return raw;
  return s.replace(/^[A-Za-z]+/,function(w){return VERBS.hasOwnProperty(w.toLowerCase())?VERBS[w.toLowerCase()]:w})}

/* fix a mistyped first verb before any other handler reads the box */
function fixBox(e){
  var i=document.getElementById("aiPromptInput");if(!i||!i.value)return;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return;
  if(e.type==="click"?!(e.target&&e.target.closest&&e.target.closest("#btnAiExecute")):!(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target===i))return;
  var s=strip(i.value.trim(),LEAD),w=(s.match(/^[A-Za-z]+/)||[""])[0].toLowerCase();
  if(VERBS.hasOwnProperty(w)&&s.split(/\s+/).length>1)i.value=command(i.value)}
window.addEventListener("click",fixBox,true);
window.addEventListener("keydown",fixBox,true);

window.CosmosNL={question:question,command:command,version:1};
})();

/* script[017] #cosmos-ask-js (orig L2704) */
(function(){
"use strict";
if(window.CosmosAsk) return;
var A={get workbook(){return window.AmiyoApp.workbook},get range(){return window.AmiyoApp.range},value:function(id){return window.AmiyoApp.value(id)},raw:function(id){return window.AmiyoApp.raw(id)},sanitizeHtml:function(h){var a=window.AmiyoApp;return a&&a.sanitizeHtml?a.sanitizeHtml(h):h}};

/* ---------- helpers ---------- */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function colLetter(n){var s="";while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
function colIndex(L){var n=0;L=L.toUpperCase();for(var i=0;i<L.length;i++)n=n*26+L.charCodeAt(i)-64;return n}
function parseRef(id){var m=/^([A-Z]+)(\d+)$/.exec(id);return m?{c:colIndex(m[1]),r:+m[2]}:null}
function norm(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function sing(w){return w.length>3&&/s$/.test(w)&&!/ss$/.test(w)?w.replace(/ies$/,"y").replace(/s$/,""):w}
function toNum(v){
  if(typeof v==="number")return isFinite(v)?v:null;
  if(v==null)return null;var s=String(v).trim();if(s==="")return null;
  s=s.replace(/^[\$₹€£]\s*/,"").replace(/,/g,"");
  var pct=/%$/.test(s);if(pct)s=s.slice(0,-1);
  if(!/^-?\d*\.?\d+(e[+-]?\d+)?$/i.test(s))return null;
  var n=parseFloat(s);return pct?n/100:n}
var _nfCA=typeof Intl!=="undefined"?new Intl.NumberFormat("en-US",{maximumFractionDigits:4}):null;
function fmt(n){
  if(typeof n!=="number"||!isFinite(n))return String(n);
  var r=Math.round(n*10000)/10000;
  return _nfCA?_nfCA.format(r):r.toLocaleString("en-US",{maximumFractionDigits:4})}
function isEmptyVal(v){return v===""||v==null}

/* ---------- read the sheet ---------- */
function sheet(){var wb=A.workbook;return wb.sheets[wb.active]}
function val(id){try{var r=A.raw(id);if(r==null||r==="")return "";var v=A.value(id);return v==null?"":v}catch(e){return ""}}

var _ftCache={};
function findTable(){
  var wb=A.workbook,an=wb.active,sh=wb.sheets[an],dv=window.__amiyoDataVer||0,ckLen=Object.keys(sh.cells).length;
  var ce=_ftCache[an];if(ce&&ce.cells===sh.cells&&ce.ver===dv&&ce.len===ckLen)return ce.res;
  var rows={},maxR=0,maxC=0,key;
  for(key in sh.cells){
    var p=parseRef(key);if(!p)continue;
    var v=val(key);if(isEmptyVal(v))continue;
    (rows[p.r]=rows[p.r]||{})[p.c]=v;if(p.r>maxR)maxR=p.r;if(p.c>maxC)maxC=p.c}
  if(!maxR)return null;
  var hdr=null,r;
  for(r=1;r<=Math.min(maxR,15);r++){
    var cs=Object.keys(rows[r]||{});if(cs.length<2)continue;
    var txt=cs.filter(function(c){return toNum(rows[r][c])===null}).length;
    if(txt/cs.length>=0.6&&rows[r+1]&&Object.keys(rows[r+1]).length){hdr=r;break}}
  var cols=[],first,last;
  if(hdr===null){
    /* no header row: use letters, whole used area */
    var cset={};Object.keys(rows).forEach(function(rr){Object.keys(rows[rr]).forEach(function(c){cset[c]=1})});
    cols=Object.keys(cset).map(Number).sort(function(a,b){return a-b}).map(function(c){return {idx:c,name:"Column "+colLetter(c)}});
    first=1;
  }else{
    cols=Object.keys(rows[hdr]).map(Number).sort(function(a,b){return a-b}).map(function(c){return {idx:c,name:String(rows[hdr][c]).trim()}});
    first=hdr+1}
  last=first;
  Object.keys(rows).forEach(function(rr){rr=+rr;if(rr<first)return;cols.forEach(function(c){if(rows[rr][c.idx]!=null&&rr>last)last=rr})});
  if(cols.length)for(var t=first+1;t<=last;t++){var lead=rows[t]&&rows[t][cols[0].idx];if(/^\s*(?:(?:grand|sub)\s*)?(?:totals?|average|avg)\s*:?\s*$/i.test(String(lead==null?"":lead))){last=t-1;break}}
  cols.forEach(function(c){
    c.letter=colLetter(c.idx);c.first=first;c.last=last;c.cells=[];
    var nums=0,txt=0,blanks=0;
    for(var rr=first;rr<=last;rr++){
      var v=rows[rr]&&rows[rr][c.idx];var id=c.letter+rr;
      if(isEmptyVal(v)){blanks++;c.cells.push({id:id,r:rr,v:"",n:null});continue}
      var n=toNum(v);if(n===null)txt++;else nums++;
      c.cells.push({id:id,r:rr,v:v,n:n})}
    c.nums=nums;c.txt=txt;c.blanks=blanks;
    c.type=nums+txt===0?"empty":(nums/(nums+txt)>=0.7?"number":"text");
    c.norm=norm(c.name);c.ref=c.letter+first+":"+c.letter+last});
  var res={header:hdr,first:first,last:last,cols:cols,rows:last-first+1,maxR:maxR,maxC:maxC,hasHeader:hdr!==null};_ftCache[an]={cells:sh.cells,ver:dv,len:ckLen,res:res};return res}

/* ---------- column resolving ---------- */
var SYN=[["price","cost","rate","mrp","amount","fee","charge","fare","expensive","cheap","cheapest","costly","pricey"],
 ["qty","quantity","quantities","units","unit","pieces","pcs","stock"],
 ["marks","mark","score","scores","points","grade","grades","percentage"],
 ["salary","pay","wage","wages","income","earnings","earning"],
 ["sales","revenue","turnover","sold"],["age","years"],["weight","kg","mass"],["height","length"],
 ["name","student","employee","person","customer","item","product"]];
function resolveColumns(q,T){
  var nq=" "+norm(q)+" ",scores=[];
  T.cols.forEach(function(c){
    var s=0,h=c.norm;if(!h){scores.push(0);return}
    var variants=[h,sing(h),h+"s",h+"es"];
    if(variants.some(function(v){return nq.indexOf(" "+v+" ")>-1}))s=100+h.length;
    else{
      var toks=h.split(" ").filter(function(t){return t.length>=3});
      toks.forEach(function(t){var st=sing(t);if(nq.indexOf(" "+t+" ")>-1||nq.indexOf(" "+st+" ")>-1||nq.indexOf(" "+st+"s ")>-1)s+=10*t.length});
      if(!s){SYN.forEach(function(g){
        var inQ=g.some(function(w){return nq.indexOf(" "+w+" ")>-1}),inH=g.some(function(w){return (" "+h+" ").indexOf(" "+w+" ")>-1||(" "+h+" ").indexOf(" "+sing(w)+" ")>-1});
        if(inQ&&inH)s=Math.max(s,5)})}}
    scores.push(s)});
  var best=SOmax(null,scores.concat([0]));
  if(best<=0)return [];
  return T.cols.filter(function(c,i){return scores[i]===best})}

function letterColumn(q,T){
  var m=/\bcol(?:umn)?s?\s+([A-Za-z]{1,3})\b/.exec(q)||/\b([A-Z]{1,3})\s+column\b/.exec(q);
  if(!m)return null;var L=m[1].toUpperCase();
  if(m[1]==="a"&&!/\bcol(?:umn)?\s+a\s*[?.!]*$/i.test(q))return null;
  for(var i=0;i<T.cols.length;i++)if(T.cols[i].letter===L)return T.cols[i];
  return null}

/* ---------- decide whether this is a plain read-only question we should answer ---------- */
var WRITE=/\b(put|write|enter|insert|fill|paste|store|place|save|apply|create|make|build|change|replace|delete|remove|sort|filter|format|highlight|colou?r|bold|rename|copy|move|clear|merge|freeze|chart|graph|plot|dashboard|pivot)\b/i;
var CONDITION=/\b(where|whose|per|each|every|group|grouped|by\s+[a-z]|above|below|over|under|greater|less|more\s+than|fewer|at\s+least|at\s+most|between|equal|equals|only|except|excluding|if|when|top\s+\d+|bottom\s+\d+|first\s+\d+|last\s+\d+|starting|starts|ends|ending|contains|containing|named|called|versus|vs|compared|compare|than|follow|and\s+the\s+average|and\s+the\s+total)\b/i;
var OPS=[
 ["median",/\bmedian\b|\bmiddle\s+value\b/i],
 ["max",/\b(highest|largest|biggest|maximum|max|greatest|top|peak|most\s+expensive|costliest|priciest|best)\b/i],
 ["min",/\b(lowest|smallest|minimum|min|least|fewest|bottom|cheapest|worst|least\s+expensive)\b/i],
 ["avg",/\b(average|avg|mean|on\s+average|typical)\b/i],
 ["sum",/\b(total|totals|sum|add\s+up|adds?\s+up|altogether|in\s+all|overall|combined|grand\s+total)\b/i]];

function detectOp(q){
  if(/\b(unique|distinct|different)\b/i.test(q))return "unique";
  if(/\b(blank|empty|missing|null)\b/i.test(q)&&/\b(how\s+many|count|number|any|find|are\s+there)\b/i.test(q))return "blank";
  if(/\b(how\s+many|number\s+of|count)\s+(?:of\s+)?(?:the\s+)?(columns?|fields?|headers?)\b|\bwhat\s+(columns?|fields?|headers?)\b|\bcolumn\s+names?\b|\blist\s+(?:the\s+)?(?:columns?|headings?|headers?)\b/i.test(q))return "columns";
  if(/\b(describe|summar(?:y|ise|ize)|overview|tell\s+me\s+about|what(?:'s|\s+is)\s+in|whats\s+in|explain)\b[^?]*\b(data|sheet|table|spreadsheet|book|workbook)\b|\bhow\s+big\b|\bsize\s+of\b/i.test(q))return "summary";
  if(/\b(how\s+many|number\s+of|count\s+of|count)\b[^?]*\b(rows?|records?|entries|lines|items?|data\s+points?|students?|people|persons?|employees?|customers?|products?|orders?)\b/i.test(q)||/^\s*(?:how\s+many|count)\s*[?.!]*\s*$/i.test(q))return "rows";
  for(var i=0;i<OPS.length;i++)if(OPS[i][1].test(q))return OPS[i][0];
  if(/\bhow\s+many\b|\bcount\b/i.test(q))return "count";
  return null}

/* ---------- compute ---------- */
function statOf(op,nums){
  if(!nums.length)return null;
  if(op==="sum")return nums.reduce(function(a,b){return a+b},0);
  if(op==="avg")return nums.reduce(function(a,b){return a+b},0)/nums.length;
  if(op==="max")return SOmax(null,nums);
  if(op==="min")return SOmin(null,nums);
  if(op==="median"){var s=nums.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}
  return null}
var OPNAME={sum:"Total",avg:"Average",max:"Highest",min:"Lowest",median:"Median"};
var OPFN={sum:"SUM",avg:"AVERAGE",max:"MAX",min:"MIN",median:"MEDIAN"};
var OPDESC={sum:"Sum of",avg:"Average of",max:"Highest value in",min:"Lowest value in",median:"Median of"};

function labelColumn(T,exclude){
  for(var i=0;i<T.cols.length;i++){var c=T.cols[i];if(c!==exclude&&c.type==="text")return c}return null}

function numericOf(col){return col.cells.filter(function(c){return c.n!==null})}

function answerColumn(op,col,T){
  var nc=numericOf(col),nums=nc.map(function(c){return c.n});
  if(!nums.length)return {html:"<b>"+esc(col.name)+"</b> has no numbers I can use ("+(col.txt?col.txt+" text cells":"it looks empty")+"). Try a number column: "+numCols(T)+".",ok:true,op:op,col:col};
  var res=statOf(op,nums),skipped=col.txt,h="";
  var rangeTxt=col.ref;
  if(op==="max"||op==="min"){
    var hits=nc.filter(function(c){return c.n===res}),lab=labelColumn(T,col),hit=hits[0];
    h="<b>"+OPNAME[op]+" "+esc(col.name)+": "+fmt(res)+"</b>";
    var who=lab?lab.cells.filter(function(c){return c.r===hit.r})[0]:null;
    if(who&&who.v!=="")h+="<br>"+esc(lab.name)+": <b>"+esc(who.v)+"</b> (cell "+hit.id+")";else h+="<br>Found in cell "+hit.id;
    if(hits.length>1)h+="<br>"+hits.length+" rows share this value ("+hits.slice(0,6).map(function(x){return x.id}).join(", ")+(hits.length>6?", …":"")+").";
  }else{
    h="<b>"+OPNAME[op]+" "+esc(col.name)+": "+fmt(res)+"</b><br>"+OPDESC[op]+" "+nums.length+" numbers in "+esc(col.name)+" ("+rangeTxt+").";
  }
  if(skipped)h+="<br><span style='opacity:.75'>Skipped "+skipped+" text cell"+(skipped>1?"s":"")+".</span>";
  h+="<br><span style='opacity:.75'>Formula: </span><code>="+OPFN[op]+"("+rangeTxt+")</code>";
  return {html:h,ok:true,op:op,col:col,range:rangeTxt,value:res}}

function numCols(T){var n=T.cols.filter(function(c){return c.type==="number"}).map(function(c){return esc(c.name)});return n.length?n.join(", "):"(none found)"}

function answerAllNumeric(op,T){
  var cs=T.cols.filter(function(c){return c.type==="number"});
  if(!cs.length)return {html:"I found no numbers to calculate. If you wanted the formula, ask <i>"+(OPNAME[op]||"total").toLowerCase()+" formula</i>.<br>Your columns are: "+T.cols.map(function(c){return "<b>"+esc(c.name)+"</b>"}).join(", ")+".",ok:true};
  if(cs.length===1)return answerColumn(op,cs[0],T);
  if(cs.length>8)return {html:"Which column? I found several number columns: "+numCols(T)+". For example: <i>"+(OPNAME[op]||"total").toLowerCase()+" of "+esc(cs[0].name)+"</i>.",ok:true};
  var h="<b>"+(op==="sum"?"Totals":op==="avg"?"Averages":op==="max"?"Highest values":op==="min"?"Lowest values":"Medians")+" for each number column</b>";
  cs.forEach(function(c){var r=statOf(op,numericOf(c).map(function(x){return x.n}));h+="<br>"+esc(c.name)+": <b>"+fmt(r)+"</b>"});
  h+="<br><span style='opacity:.75'>Name a column to get just one, e.g. “"+(OPNAME[op]||"Total").toLowerCase()+" "+esc(cs[0].name)+"”.</span>";
  return {html:h,ok:true,op:op}}

function answerSelection(op,T){
  var r=A.range;if(!r||!r[0])return null;
  var a=parseRef(r[0]),b=parseRef(r[1]||r[0]);if(!a||!b)return null;
  if(a.c===b.c&&a.r===b.r)return null;
  var c1=Math.min(a.c,b.c),c2=Math.max(a.c,b.c),r1=Math.min(a.r,b.r),r2=Math.max(a.r,b.r),nums=[],txt=0,cells=[];
  for(var c=c1;c<=c2;c++)for(var rr=r1;rr<=r2;rr++){var id=colLetter(c)+rr,v=val(id);if(isEmptyVal(v))continue;var n=toNum(v);if(n===null)txt++;else{nums.push(n);cells.push({id:id,n:n})}}
  var ref=colLetter(c1)+r1+":"+colLetter(c2)+r2;
  if(!nums.length)return {html:"The selected cells ("+ref+") don't contain numbers.",ok:true};
  var res=statOf(op,nums),h="<b>"+OPNAME[op]+" of selection: "+fmt(res)+"</b><br>"+OPDESC[op]+" "+nums.length+" numbers in "+ref+".";
  if(txt)h+="<br><span style='opacity:.75'>Skipped "+txt+" text cell"+(txt>1?"s":"")+".</span>";
  h+="<br><span style='opacity:.75'>Formula: </span><code>="+OPFN[op]+"("+ref+")</code>";
  return {html:h,ok:true,op:op,range:ref,value:res}}

function explicitRange(q,op){
  var m=/\b([A-Za-z]{1,3}\d+)\s*(?::|to|-)\s*([A-Za-z]{1,3}\d+)\b/.exec(q);if(!m)return null;
  var a=parseRef(m[1].toUpperCase()),b=parseRef(m[2].toUpperCase());if(!a||!b)return null;
  var c1=Math.min(a.c,b.c),c2=Math.max(a.c,b.c),r1=Math.min(a.r,b.r),r2=Math.max(a.r,b.r),nums=[],txt=0;
  for(var c=c1;c<=c2;c++)for(var rr=r1;rr<=r2;rr++){var v=val(colLetter(c)+rr);if(isEmptyVal(v))continue;var n=toNum(v);if(n===null)txt++;else nums.push(n)}
  var ref=colLetter(c1)+r1+":"+colLetter(c2)+r2;
  if(!nums.length)return {html:"There are no numbers in "+ref+".",ok:true};
  var res=statOf(op,nums),h="<b>"+OPNAME[op]+" of "+ref+": "+fmt(res)+"</b><br>"+OPDESC[op]+" "+nums.length+" numbers.";
  if(txt)h+="<br><span style='opacity:.75'>Skipped "+txt+" text cell"+(txt>1?"s":"")+".</span>";
  h+="<br><span style='opacity:.75'>Formula: </span><code>="+OPFN[op]+"("+ref+")</code>";
  return {html:h,ok:true,op:op,range:ref,value:res}}

function describeCols(T){
  return T.cols.map(function(c){return "<b>"+esc(c.name)+"</b> ("+c.letter+", "+(c.type==="number"?"numbers":c.type==="text"?"text":"empty")+")"}).join("<br>")}

function answer(q){
  q=String(q||"").trim();if(!q||q[0]==="/")return null;
  if(WRITE.test(q)||CONDITION.test(q))return null;
  var op=detectOp(q);if(!op)return null;
  var T=findTable();
  if(!T)return {html:"Your sheet is empty right now, so there is nothing to calculate yet. Add some data or ask me to build a table first.",ok:true};
  /* guard: question mentions a specific value from the data -> that is a conditional question, leave it alone */
  var nq=" "+norm(q)+" ",headerWords={};
  T.cols.forEach(function(c){c.norm.split(" ").forEach(function(w){headerWords[w]=1;headerWords[sing(w)]=1})});
  for(var i=0;i<T.cols.length;i++){var c=T.cols[i];if(c.type!=="text")continue;
    var seen={};for(var k=0;k<c.cells.length;k++){var tv=norm(c.cells[k].v);
      if(tv.length>=2&&!seen[tv]&&!headerWords[tv]&&nq.indexOf(" "+tv+" ")>-1)return null;seen[tv]=1}}
  if(op==="columns")return {html:"Your table has <b>"+T.cols.length+" columns</b>:<br>"+describeCols(T),ok:true,op:op};
  if(op==="summary"){
    return {html:"<b>Your data</b>: "+T.rows+" row"+(T.rows===1?"":"s")+" × "+T.cols.length+" columns<br>"+describeCols(T)+(T.hasHeader?"":"<br><span style='opacity:.75'>I couldn't find a heading row, so columns are named by letter.</span>"),ok:true,op:op}}
  if(op==="rows"){
    return {html:"<b>"+T.rows+" row"+(T.rows===1?"":"s")+"</b> of data"+(T.hasHeader?" (under the heading row "+T.header+")":"")+", rows "+T.first+" to "+T.last+".",ok:true,op:op}}
  var cols=resolveColumns(q,T),lc=letterColumn(q,T);
  if(lc)cols=[lc];
  var wantSel=/\b(selected|selection|highlighted|these|this\s+range|this\s+selection)\b/i.test(q);
  if(op==="blank"){
    if(cols.length===1){var cc=cols[0];return {html:"<b>"+cc.blanks+" blank cell"+(cc.blanks===1?"":"s")+"</b> in "+esc(cc.name)+" ("+cc.ref+")."+(cc.blanks?"<br>First blank: "+cc.cells.filter(function(x){return x.v===""})[0].id:""),ok:true,op:op,col:cc}}
    var tot=T.cols.reduce(function(a,c){return a+c.blanks},0),h="<b>"+tot+" blank cell"+(tot===1?"":"s")+"</b> in the table.";
    T.cols.forEach(function(c){if(c.blanks)h+="<br>"+esc(c.name)+": "+c.blanks});
    return {html:h,ok:true,op:op}}
  if(op==="unique"){
    if(cols.length!==1)return {html:"Which column should I check for unique values? Your columns: "+T.cols.map(function(c){return "<b>"+esc(c.name)+"</b>"}).join(", ")+".",ok:true,op:op};
    var cu=cols[0],seen2={},list=[];cu.cells.forEach(function(x){if(x.v==="")return;var k2=String(x.v).trim().toLowerCase();if(!seen2[k2]){seen2[k2]=1;list.push(String(x.v).trim())}});
    var hh="<b>"+list.length+" unique value"+(list.length===1?"":"s")+"</b> in "+esc(cu.name)+".";
    if(!/\bhow\s+many\b|\bcount\b|\bnumber\b/i.test(q)||list.length<=15)hh+="<br>"+list.slice(0,15).map(esc).join(", ")+(list.length>15?", …":"");
    return {html:hh,ok:true,op:op,col:cu}}
  if(op==="count"){
    if(cols.length===1){var cn=cols[0],filled=cn.cells.filter(function(x){return x.v!==""}).length;return {html:"<b>"+filled+" filled cell"+(filled===1?"":"s")+"</b> in "+esc(cn.name)+" ("+cn.ref+").",ok:true,op:op,col:cn}}
    return {html:"<b>"+T.rows+" row"+(T.rows===1?"":"s")+"</b> of data.",ok:true,op:op}}
  /* numeric ops */
  var ex=explicitRange(q,op);if(ex)return ex;
  if(wantSel&&!cols.length){var sel=answerSelection(op,T);if(sel)return sel}
  var numOnly=T.cols.filter(function(c){return c.type==="number"});
  if(!lc&&cols.length&&cols.every(function(c){return c.type!=="number"})&&numOnly.length){
    var T2={cols:numOnly},again=resolveColumns(q,T2);
    if(again.length===1)cols=again;
    else if(again.length>1)cols=again;
    else if(numOnly.length===1)cols=[numOnly[0]];
    else cols=[]}
  if(cols.length===1)return answerColumn(op,cols[0],T)
  if(cols.length>1){
    return {html:"Which one did you mean: "+cols.map(function(c){return "<b>"+esc(c.name)+"</b>"}).join(" or ")+"?<br><span style='opacity:.75'>Try “"+(OPNAME[op]||"Total").toLowerCase()+" "+esc(cols[0].name)+"”.</span>",ok:true,op:op}}
  var sel2=answerSelection(op,T);if(sel2&&/\b(this|these|selected|selection)\b/i.test(q))return sel2;
  var res=answerAllNumeric(op,T),um=unmatchedWords(q,T);
  if(um.length&&res&&res.html&&res.op&&!/Which column/.test(res.html))res.html="<span style='opacity:.8'>I couldn’t match “"+esc(um.join(" "))+"” to a column, so here are all your number columns.</span><br>"+res.html;
  return res}
var STOP=("what whats what's is are was the a an of in on for to my me our your you can could would please tell show give find get calculate compute work out how much many do does did have has had there here this that these those it its all any each every whole entire overall total totals sum add up altogether combined grand average avg mean typical highest largest biggest maximum max greatest top peak lowest smallest minimum min least fewest bottom cheapest best worst median middle value values number numbers amount data sheet table column columns row rows entries entry cells cell list i want need know see about with and or so just now then thing things one ones item items record records everything anything stuff everyone").split(" ");
function unmatchedWords(q,T){
  var hw={};T.cols.forEach(function(c){c.norm.split(" ").forEach(function(w){hw[w]=1;hw[sing(w)]=1})});
  return norm(q).split(" ").filter(function(w){return w.length>=3&&STOP.indexOf(w)<0&&STOP.indexOf(sing(w))<0&&!hw[w]&&!hw[sing(w)]&&!/^\d+$/.test(w)})}

/* ---------- chat plumbing ---------- */
function addBubble(role,html){
  var box=document.getElementById("chatMessages");if(!box)return;
  var w=document.getElementById("chatWelcomeBubble");if(w)w.style.display="none";
  var b=document.createElement("div");b.className="chat-bubble "+(role==="user"?"user":"amiyo");
  var m=document.createElement("div");m.className="chat-bubble-meta";
  m.innerHTML="<span>"+(role==="user"?"You":"COSMOS")+"</span><span>"+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+"</span>";
  var d=document.createElement("div");d.innerHTML=role==="user"?esc(html):A.sanitizeHtml?A.sanitizeHtml(html):html;
  b.appendChild(m);b.appendChild(d);box.appendChild(b);
  box.scrollTop=box.scrollHeight;if(box.parentElement)box.parentElement.scrollTop=box.parentElement.scrollHeight}

function tryHandle(){
  var inp=document.getElementById("aiPromptInput");if(!inp)return false;
  var q=inp.value;if(!q||!q.trim())return false;
  if(window.amiyoPendingValueClarification||window.amiyoPendingIdClarification)return false;
  var r,u={text:q,note:""};try{if(window.CosmosNL)u=window.CosmosNL.question(q,findTable());r=answer(u.text)}catch(e){console.error("CosmosAsk",e);return false}
  if(!r)return false;
  window.CosmosAsk.last=r;
  addBubble("user",q.trim());inp.value="";addBubble("amiyo",(u.note?"<span style='opacity:.7'>Understood as: “"+esc(u.note)+"”</span><br>":"")+r.html);return true}

window.addEventListener("click",function(e){
  var t=e.target&&e.target.closest&&e.target.closest("#btnAiExecute");if(!t)return;
  if(tryHandle()){e.stopImmediatePropagation();e.preventDefault()}},true);
window.addEventListener("keydown",function(e){
  if(e.key!=="Enter"||e.shiftKey||e.isComposing)return;
  if(!e.target||e.target.id!=="aiPromptInput")return;
  if(tryHandle()){e.stopImmediatePropagation();e.preventDefault()}},true);

function setPh(){var pi=document.getElementById("aiPromptInput");
if(pi&&/^Ask AMIYO about your spreadsheet/.test(pi.placeholder))pi.placeholder="Ask about your data, e.g. “total of Price”…"}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setPh);else setPh();

window.CosmosAsk={answer:answer,table:findTable,last:null,version:1};
})();
