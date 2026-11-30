(function(){
"use strict";
/* ===== SAQR · Central Nassar AI host =====
   A Jordanian Bedouin sheikh (white thobe, black bisht, red shemagh) who greets guests, tours the page and chats.
   Live AI + natural male voice come from SAQR_API (Lovable Cloud). If it is unreachable, Saqr answers
   from the store's own menu data and speaks with the browser's voice. */
var OLH_API=(window.SAQR_API||"/api/public/").replace(/\/?$/,"/");
var K=window.__CN_JSON__["olh-knowledge"];
var IMG=window.__CN_JSON__["olh-img"];
var $=function(i){return document.getElementById(i)};
var root=$("olh-root"),log=$("olh-log"),inp=$("olh-in"),typing=$("olh-typing"),bubble=$("olh-bubble"),cv=$("olh-canvas");
var WA=K.whatsapp, reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var T={
 ar:{name:"صقر",sub:"مضيفك في نصّار المركزي · متصل الآن",ph:"اكتب سؤالك… مثلاً: قديش سدر المنسف لثمانية؟",in:"رسالتك",
  hi:"يا هلا ومسهلا، حيّاك الله! ☕ أنا صقر، مضيفك في نصّار المركزي. أساعدك تختار من المنسف والمشاوي والولائم، وأجاوبك عن الأسعار والطلب والتوصيل. تامر أمر؟",
  q:["شو بتنصحني؟","أسعار المنسف","عندي عزيمة لـ 10 أشخاص","كيف أطلب؟","التوصيل والرسوم"],
  ask:"اسألني 💬",thx:"مشكور يا صقر 🤍",hello:"يا هلا ومسهلا! أنا صقر، لابس ثوبي وبشتي وجاهز أضيّفك من خيرات نصّار.",
  view:"شوف الطبق",wa:"اطلب على واتساب",fb:"أنا بالخدمة بكل شي عن منيو نصّار.",
  err:"صار خلل بسيط بالاتصال، فجاوبتك من معلومات المطعم:",lang:"EN",voiceOn:"تشغيل الصوت",voiceOff:"كتم الصوت",clr:"محادثة جديدة",min:"تصغير",mic:"تكلّم مع صقر",send:"إرسال",hide:"إخفاء صقر",open:"تكلّم مع صقر",tap:"اضغط على صقر ليكلمك",hear:"اضغط لتسمع صوتي"},
 en:{name:"Saqr",sub:"Your host at Central Nassar · online",ph:"Ask me… e.g. how much is a mansaf tray for 8?",in:"Your message",
  hi:"Ahlan wa sahlan — welcome! ☕ I'm Saqr, your host at Central Nassar. I'll help you choose from our mansaf, grills and feasts, and answer anything about prices, ordering and delivery. How may I serve you?",
  q:["What do you recommend?","Mansaf prices","A gathering for 10","How do I order?","Delivery & fees"],
  ask:"Ask me 💬",thx:"Thank you, Saqr 🤍",hello:"Ahlan wa sahlan! I'm Saqr, in my thobe and bisht, ready to host you with the best of Nassar.",
  view:"View dish",wa:"Order on WhatsApp",fb:"I'm here for anything about the Nassar menu.",
  err:"There was a small connection issue, so I answered from the restaurant information:",lang:"ع",voiceOn:"Turn voice on",voiceOff:"Mute voice",clr:"New chat",min:"Minimize",mic:"Talk to Saqr",send:"Send",hide:"Hide Saqr",open:"Chat with Saqr",tap:"Tap Saqr to talk",hear:"Tap to hear me"}
};
var TOUR={door:[{g:"wave"},{g:"present"}],top:[{g:"open"},{g:"present"}],shop:[{g:"present"},{g:"count"},{g:"open"}],story:[{g:"joy"},{g:"open"}],reels:[{g:"present"}],visit:[{g:"present"},{g:"wave"}]};
var LINES={
 "t.door.0":{g:"wave",ar:"يا هلا ومسهلا، حيّاك الله! أنا صقر، وأهلاً بك على باب نصّار المركزي.",en:"Ahlan wa sahlan, welcome! I'm Saqr, and you are standing at the door of Central Nassar."},
 "t.door.1":{g:"present",ar:"انزل بالصفحة وافتح الباب بنفسك، الدار دارك والبيت بيتك.",en:"Scroll down and open the doors yourself. Our home is your home."},
 "t.top.0":{g:"open",ar:"هذا بيت المنسف الأردني: لحم بلدي طازة، وجميد كركي، وخبز شراك، وأرز بالزعفران.",en:"This is the house of Jordanian mansaf: fresh baladi lamb, Jameed Karaki, shrak bread and saffron rice."},
 "t.top.1":{g:"present",ar:"كمّل النزول، وشوف كيف ينسكب الجميد ويتزيّن السدر باللوز الذهبي.",en:"Keep scrolling, and watch the jameed pour and the tray crowned with golden almonds."},
 "t.shop.0":{g:"present",ar:"هنا سوق نصّار: مناسف وصواني، ومشاوي على الفحم، وولائم وذبائح، ولحم طازة من ملحمتنا.",en:"This is the Nassar Market: mansaf and oven trays, charcoal grills, feasts, and fresh meat from our own butchery."},
 "t.shop.1":{g:"count",ar:"عندك ضيوف؟ حدّد عددهم بمخطط العزايم، ونرتّب لك السدور والسلطات والمشروبات.",en:"Hosting guests? Set their number in the gathering planner, and the right trays, salads and drinks are ready."},
 "t.shop.2":{g:"open",ar:"والتوصيل مجاني للطلبات فوق أربعين دينار، ويوصلك خلال ساعة تقريباً داخل عمّان.",en:"Delivery is free over forty dinars, and it reaches you in about an hour across Amman."},
 "t.story.0":{g:"joy",ar:"حكايتنا من الملحمة إلى السدر: نختار اللحم ونقطّعه ونطبخه تحت سقف واحد.",en:"Our story runs from the butchery to your tray: chosen, cut and cooked under one roof."},
 "t.story.1":{g:"open",ar:"والمشاوي دايماً على الفحم الحقيقي، وهذا سرّ النكهة.",en:"And our grills are always cooked over real charcoal. That is the secret of the flavour."},
 "t.reels.0":{g:"present",ar:"شوف بعينك من مطبخنا، المنسف والزرب وهم ينطبخون.",en:"See it with your own eyes, straight from our kitchen."},
 "t.visit.0":{g:"present",ar:"حيّاك في مطعمنا بشارع علي نصوح الطاهر في عمّان، أو اطلب على الواتساب.",en:"Visit us on Ali Nsouh Al-Taher Street in Amman, or order on WhatsApp."},
 "t.visit.1":{g:"wave",ar:"وأي سؤال، أنا صقر بالخدمة. اضغط عليّ ونتسولف.",en:"Any question at all, I'm Saqr, at your service. Tap me and let's talk."},
 "x.back":{g:"wave",ar:"يا هلا بالغالي، نوّرت من جديد! أنا صقر بالخدمة.",en:"Welcome back, my friend! Saqr, at your service."},
 "x.thanks":{g:"wave",ar:"العفو، الله يحييك. في أمان الله، وبابنا مفتوح لك أي وقت.",en:"You are most welcome. Go in peace, our door is always open to you."},
 "x.add1":{g:"joy",ar:"اختيار موفّق! صحتين وعافية.",en:"An excellent choice! Sahtein."},
 "x.add2":{g:"joy",ar:"أبشر، انضاف للسلة. على هالخشم!",en:"Done, it's in your cart. With pleasure!"},
 "x.chat":{g:"open",ar:"تفضّل، اسألني اللي تبي عن المنيو والأسعار والتوصيل.",en:"Please, ask me anything about the menu, prices or delivery."}
};
var ORDER=["door","top","shop","story","reels","visit"];
function curLang(){return document.documentElement.classList.contains("cn-ar")?"ar":"en"}
var lang=curLang(), hist=[], busy=false, voiceOn=true, interacted=false, tourOff=false;
try{voiceOn=sessionStorage.getItem("saqr-voice")!=="0";tourOff=sessionStorage.getItem("saqr-tour")==="0";}catch(e){}

/* ---------- helpers ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function md(t){var links=[];var raw=String(t).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,function(m,l,u){links.push([u,l]);return "\u0001"+(links.length-1)+"\u0002"})
 .replace(/https?:\/\/[^\s<>()]+/g,function(u){links.push([u,u.replace(/^https?:\/\//,"")]);return "\u0001"+(links.length-1)+"\u0002"});
 var h=esc(raw).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/^#{1,4}\s*/gm,"").replace(/^\s*[-*]\s+/gm,"• ");
 return h.replace(/\u0001(\d+)\u0002/g,function(m,i){var x=links[+i];var ok=/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(x[0])||/^mailto:/.test(x[0]);
  return ok?'<a href="'+esc(x[0])+'" target="_blank" rel="noopener noreferrer">'+esc(x[1])+'</a>':esc(x[1])})}
function detect(s){var a=(s.match(/[\u0600-\u06FF]/g)||[]).length,l=(s.match(/[A-Za-z]/g)||[]).length;return a>l?"ar":(l>0?"en":lang)}
function money(n){return n.toFixed(2)+(lang==="ar"?" د.أ":" JOD")}
function tnorm(s){return String(s||"").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/[٠-٩]/g,function(d){return String("٠١٢٣٤٥٦٧٨٩".indexOf(d))}).replace(/[^\u0621-\u064Aa-z0-9\s]/g," ").replace(/\s+/g," ").trim()}
/* the catalogue comes straight from the shop (window.CN_PRODUCTS), so Saqr always quotes the shop's prices */
K.products=(window.CN_PRODUCTS||[]).map(function(p){var g=(p.opts||[]).filter(function(o){return o.type==="one"&&o.ch.some(function(c){return c.p!=null})})[0];
 var vs=g?g.ch.filter(function(c){return c.p!=null}).map(function(c){return {size:c.t,price:c.p}}):[{size:{ar:"السعر",en:"Price"},price:p.price}];
 return {id:p.id,cat:p.cat,keys:[tnorm(p.name.ar),tnorm(p.name.en)].filter(function(k){return k.indexOf(" ")>-1||k.length>=5}),name:p.name,desc:p.desc,variants:vs}});
function findProducts(text){var s=" "+tnorm(text)+" ",out=[];K.products.forEach(function(p){if(p.keys.some(function(k){return s.indexOf(k)>-1}))out.push(p)});return out}
function hasQuick(id){return !!(window.CNStore&&byId(id))}
function openProduct(id){if(!window.CNStore||!byId(id))return;if(window.matchMedia("(max-width:640px)").matches)setOpen(false);try{CNStore.open(id)}catch(e){}}

/* ---------- SAQR BRAIN · built-in answers from the live Nassar menu (used whenever the connection is down) ----------
   Reads the store's own catalogue (window.CN_PRODUCTS / CN_STORE_CONFIG), so prices always match the shop.
   Normalises Arabic (hamza, taa marbuta, diacritics, Arabic digits) and English, understands several topics at once. */
var CFG=window.CN_STORE_CONFIG||{whatsapp:"962790991111",freeDeliveryOver:40,minDeliveryOrder:10,openFrom:11,openTo:23,zones:[],promos:{}};
var NB=(function(){
 var W=function(s){return s.split("|").map(function(x){return tnorm(x)+(/\*$/.test(x)?"*":"")})};
 var TOP={
  greet:W("مرحبا|مرحبتين|اهلا|اهلين|هلا|هلو|سلام|السلام عليكم|صباح الخير|مسا الخير|مساء الخير|hi|hello|hey|salam|marhaba|ahlan|good morning|good evening"),
  thanks:W("شكرا|مشكور|مشكورين|يسلمو*|يعطيك العافيه|الله يعطيك العافيه|تسلم|thank*|thx|merci|shukran"),
  bye:W("باي|مع السلامه|في امان الله|bye|goodbye|good night|see you"),
  who:W("مين انت|شو اسمك|اسمك|روبوت|بوت|ذكاء اصطناعي|انت انسان|who are you|your name|bot|robot|are you human|are you real|saqr|صقر"),
  howru:W("كيفك|كيف حالك|كيف الحال|شلونك|شو اخبارك|علومك|how are you|whats up"),
  price:W("سعر*|اسعار*|بكم|بكام|بقديش|قديش|قداش|كم سعر|ثمن*|تكلف*|كلف*|دينار*|price*|cost*|how much|jd|jod"),
  order:W("اطلب*|بطلب|نطلب|طلب*|اوردر|اشتري|شراء|سله|السله|order*|buy|purchase|checkout|cart|how to order"),
  delivery:W("توصيل*|يوصل*|توصل*|بتوصلو*|دليفري|ديلفري|شحن|مندوب|deliver*|shipping|courier"),
  fee:W("رسوم|اجره|اجور|مجاني*|ببلاش|فري|fee*|free|charge*"),
  hours:W("دوام|الدوام|ساعات|ساعه كم|مفتوح*|مسكر*|فاتحين|بتفتحو|بتسكرو|اوقات|متى|امتى|hours|open*|close*|when"),
  where:W("وين|فين|عنوان*|موقع*|مكان*|محل*|فرع*|location|address|where|branch|directions|map"),
  contact:W("واتس*|وتساب|رقم*|نمره|تلفون|تليفون|هاتف|موبايل|جوال|اتصل*|تواصل*|whatsapp|phone|call|contact*|number"),
  pay:W("دفع|ادفع|بدفع|الدفع|كاش|نقد*|كليك|cliq|فيزا|بطاقه|visa|card|pay*|cash"),
  gather:W("عزيم*|وليم*|ولايم|عرس|اعراس|فرح|حفل*|مناسب*|ضيوف|ضيف|ناس|اشخاص|شخص|انفار|نفر|جمعه|عشا|غدا|party|wedding|guest*|people|persons|feast*|catering|gathering|event|family"),
  butcher:W("ملحم*|لحم*|لحمه|ذبيح*|خروف*|خواريف|قص|تقطيع|butcher*|meat|raw|cut*"),
  menu:W("منيو|المنيو|قائمه|شو عندكم|شو في|اكلات|اطباق|اصناف|menu|dishes|what do you have|food"),
  rec:W("بتنصح*|انصح*|نصيحه|اقترح*|شو احسن|شو الاطيب|افضل|اطيب|اشهر|recommend*|suggest*|best|popular|signature"),
  promo:W("كود|خصم*|عرض|عروض|كوبون|promo*|discount*|coupon*|offer*|code"),
  sweet:W("حلو|حلويات|تحليه|dessert*|sweet*"),
  drink:W("مشروب*|شرب|عصير|drink*|juice|beverage*"),
  yes:W("اه|اي|ايوه|نعم|اكيد|تمام|طيب|yes|yeah|sure|ok|okay"),
  no:W("لا|لا شكرا|مش هلا|no|nope|not now")
 };
 var ALIAS={"mansaf-kilo":"منسف|المنسف|منسف لحم|منسف بلدي|mansaf","mansaf-meal":"وجبه منسف|منسف فردي|mansaf meal","zarb-kilo":"زرب|zarb","zarb-meal":"وجبه زرب|zarb meal",
  "ouzi-pouch":"صره|صره اوزي|ouzi pouch","fteit":"فتيت|فته|fteit","chicken-freekeh":"فريكه|freekeh","chicken-rice":"دجاج محشي|جاج محشي|stuffed chicken",
  "lamb-grape-leaves":"ورق عنب|grape leaves","lamb-stuffed-rice":"خروف محشي|stuffed lamb","rice-dishes":"قدره|اوزي|مكبوس|بخاري|مقلوبه|مندي|qidreh|ouzi|makbous|bukhari|maqluba|mandi",
  "mixed-grill-chops":"مشاوي|مشكل|مشاوي مشكله|mixed grill|grill*","meat-kebab":"كباب|kebab","iraqi-kebab":"كباب عراقي|iraqi kebab","shish-tawook":"طاووق|شيش|tawook","lamb-chops":"ريش|chops","lamb-tenderloin":"فتايل|tenderloin","lamb-cubes":"شقف|cubes",
  "charcoal-chicken":"دجاج مشوي|جاج مشوي|فروج|دجاج على الفحم|charcoal chicken","baghdad-chicken":"دجاج بغداد|baghdad","chicken-kebab":"كباب دجاج|chicken kebab",
  "kebab-sandwich":"سندويش*|ساندويش*|sandwich*","mini-burger":"ميني برغر|mini burger","kofta-tahini":"كفته بالطحينه|طحينيه|tahini","kofta-tomato":"كفته بالبندوره|بندوره|tomato","ras-asfour":"راس عصفور|ras asfour",
  "hummus":"حمص|hummus","moutabbal":"متبل|moutabbal|mutabbal","arabic-salad":"سلطه عربي*|arabic salad|salad","tabbouleh":"تبوله|tabbouleh","fries":"بطاطا|fries","garlic-sauce":"متومه|ثوميه|garlic",
  "shanina":"شنينه|لبن|shanina|laban","lamb":"لحم خروف|خروف|lamb","minced-veal":"مفروم*|minced","veal-fillet":"فيليه|fillet","veal-steak":"ستيك|steak","naqaneq":"نقانق|sausage*",
  "whole-chicken":"دجاج كامل|whole chicken","chicken-breast":"صدر دجاج|chicken breast","chicken-wings":"اجنحه|wings","escalope":"اسكالوب|escalope"};
 Object.keys(ALIAS).forEach(function(k){ALIAS[k]=W(ALIAS[k])});
 function strip(t){return t.replace(/^(وال|بال|فال|كال|لل|ال|و|ب|ف|ل)(?=..)/,"")}
 function hit(n,toks,list){for(var i=0;i<list.length;i++){var w=list[i];if(!w)continue;var st=w.slice(-1)==="*";if(st)w=w.slice(0,-1);
   if(w.indexOf(" ")>-1){if((" "+n+" ").indexOf(" "+w+(st?"":" "))>-1)return w}
   else if(toks.some(function(t){var s=strip(t);return st?(t.indexOf(w)===0||s.indexOf(w)===0):(t===w||s===w)}))return w}return ""}
 function analyse(q){var n=tnorm(q),toks=n.split(" ").filter(Boolean),H={};Object.keys(TOP).forEach(function(k){if(hit(n,toks,TOP[k]))H[k]=1});
  var m=[];Object.keys(ALIAS).forEach(function(id){var w=hit(n,toks,ALIAS[id]);if(w&&byId(id))m.push({id:id,w:w})});
  m=m.filter(function(a){return !m.some(function(b){return b!==a&&b.w.length>a.w.length&&b.w.indexOf(a.w)>-1})});
  var nums=(n.match(/\d+/g)||[]).map(Number).filter(function(x){return x>0&&x<1000});
  return {n:n,toks:toks,hit:H,ids:m.map(function(x){return x.id}),nums:nums}}
 return {analyse:analyse}
})();
function byId(id){return (K.products||[]).filter(function(p){return p.id===id})[0]||null}
var CTX={p:[],miss:0,age:9};
function jd(v,L){return (Math.round(v*100)/100).toFixed(v%1?2:0).replace(/\.00$/,"")+(L==="ar"?" د.أ":" JD")}
function pLine(p,L){return "• <b>"+esc(p.name[L])+"</b> — "+p.variants.map(function(v){return esc(v.size[L])+": "+jd(v.price,L)}).join(" · ")}
function chips(list,L){return '<div class="olh-acts">'+list.map(function(x){return '<button type="button" class="olh-btn olh-btn--ol" data-olh-q="'+esc(x)+'">'+esc(x)+'</button>'}).join("")+'</div>'}
function waLink(L){return '<a href="'+esc(WA)+'" target="_blank" rel="noopener noreferrer">'+(L==="ar"?"واتساب نصّار":"Nassar on WhatsApp")+'</a> (‎+962 79 099 1111‎)'}
function catFrom(L){var C=window.CN_CATS||[];return C.map(function(c){var ps=(K.products||[]).filter(function(p){return p.cat===c.id});if(!ps.length)return "";
 var lo=Math.min.apply(null,ps.map(function(p){return Math.min.apply(null,p.variants.map(function(v){return v.price}))}));return "• "+esc(c.t[L])+" — "+(L==="ar"?"من ":"from ")+jd(lo,L)}).filter(Boolean).join("\n")}
function trayFor(n,L){var ar=L==="ar",R=byId("mansaf-kilo"),S=byId("lamb-stuffed-rice"),out=[];
 var kg=Math.max(1,Math.ceil(n/4)),base=R&&R.variants[0]?R.variants[0].price:23;
 out.push(ar?"منسف بالكيلو، حوالي "+kg+" كيلو بـ "+jd(base*kg,L):"Mansaf by the kilo, about "+kg+" kg at "+jd(base*kg,L));
 if(n>15&&S&&S.variants[0])out.push(ar?"أو خروف محشي رز على رز بـ "+jd(S.variants[0].price,L)+" للكيلو (يُطلب قبل يوم)":"or Lamb Stuffed with Rice at "+jd(S.variants[0].price,L)+" per kg (order a day ahead)");
 return out.join(ar?"، ":", ")}
function localReply(q,L){CTX.age++;var A=NB.analyse(q),H=A.hit,t=T[L],ar=L==="ar",S=[],ids=[];
 var has=function(k){return !!H[k]},prods=A.ids.slice();
 if(!prods.length&&has("sweet"))prods=[];
 if(!prods.length&&has("drink"))prods=(K.products||[]).filter(function(p){return p.cat==="drinks"}).map(function(p){return p.id});
 if(!prods.length&&!has("gather")&&CTX.age<=2&&CTX.p.length&&(has("price")||has("order")||A.nums.length||/^(و|طيب|and|what about)/.test(A.n)))prods=CTX.p.slice();
 if(!A.n)return {h:esc(ar?"أنا حاضر، اكتب سؤالك بأي طريقة وأفهم عليك.":"I'm here — type your question any way you like."),ids:[],a:null};
 var small=!prods.length&&!has("price")&&!has("order")&&!has("delivery")&&!has("gather")&&!has("menu")&&!has("rec")&&!has("butcher")&&!has("hours")&&!has("where")&&!has("contact")&&!has("pay")&&!has("promo");
 if(small){
  if(has("thanks")){CTX.miss=0;var tx=(LINES["x.thanks"]||{})[L];return {h:esc(ar?"العفو، الله يحييك. أنا بالخدمة أي وقت.":"You're most welcome — I'm at your service anytime."),ids:[],a:null}}
  if(has("bye"))return {h:esc(ar?"في أمان الله، نوّرتنا! بابنا مفتوح لك أي وقت.":"Go in peace — you honoured us. Our door is always open."),ids:[],a:null};
  if(has("who"))return {h:esc(ar?"أنا صقر، مضيفك الذكي في نصّار المركزي. لابس الثوب الأبيض والبشت، ومعي كل المنيو والأسعار والتوصيل. اسألني اللي تبي!":"I'm Saqr, your AI host at Central Nassar — in my white thobe and black bisht, with the whole menu, prices and delivery at hand. Ask me anything!")+chips(t.q.slice(0,3),L),ids:[],a:null};
  if(has("howru"))return {h:esc(ar?"الحمد لله بخير، وأحسن يوم شفتك. شلون أقدر أخدمك اليوم؟":"Very well, thank you — even better now you're here. How can I serve you today?")+chips(t.q.slice(0,3),L),ids:[],a:null};
  if(has("no"))return {h:esc(ar?"ولا يهمك، أنا هون إذا احتجت شي.":"No problem — I'm here whenever you need me."),ids:[],a:null};
  if(has("yes"))return {h:esc(ar?"أبشر! شو حاب نشوف؟":"Wonderful! What shall we look at?")+chips(t.q,L),ids:[],a:null};
  if(has("greet"))return {h:esc(t.hi),ids:[],a:null}}
 if(prods.length){CTX.p=prods;CTX.age=0;CTX.miss=0;
  var pl=prods.slice(0,4).map(function(id){return byId(id)}).filter(Boolean);
  S.push(pl.map(function(p){return pLine(p,L)+(pl.length===1&&!has("price")?"\n"+esc(p.desc[L]):"")}).join("\n"));ids=ids.concat(pl.map(function(p){return p.id}))}
 if(has("gather")||(A.nums.length&&!prods.length&&!has("price"))){var n=A.nums[0];
  if(n)S.push(esc(ar?"لـ "+n+(n>2&&n<11?" أشخاص":" شخصاً")+" أنصحك بـ ":"For "+n+" guests I'd suggest ")+esc(trayFor(n,L))+esc(ar?"، مع السلطات والشنينة. وبمخطط العزايم بالصفحة تحدد العدد وينحسب لك كل شي.":", with salads and shanina. The gathering planner on the page builds it all for your number."));
  else S.push(esc(ar?"أبشر بالعزيمة! كم عدد ضيوفك؟ عندنا منسف وزرب بالكيلو (1 و2 و3 كيلو)، وخروف محشي بالكيلو، وأطباق أرز تُطلب قبل يوم.":"A gathering, wonderful! How many guests? We have mansaf and zarb by the kilo (1, 2 or 3 kg), stuffed lamb per kg, and rice dishes ordered a day ahead."));
  if(!prods.length)ids=ids.concat(["mansaf-kilo","lamb-stuffed-rice"])}
 if(has("butcher")&&!prods.length){var bu=(K.products||[]).filter(function(p){return p.cat==="butchery"});S.push(esc(ar?"ملحمتنا جنب المطعم، واللحم البلدي طازة كل يوم:":"Our butchery is right beside the restaurant — fresh baladi meat every day:")+"\n"+bu.map(function(p){return pLine(p,L)}).join("\n"));ids=ids.concat(bu.map(function(p){return p.id}))}
 if(!prods.length&&(has("menu")||(has("price")&&!has("delivery")&&!has("fee")))&&!has("gather"))S.push(esc(ar?"هذا منيو نصّار، والأسعار تبدأ من:":"Here is the Nassar menu, with prices starting from:")+"\n"+catFrom(L));
 if(has("rec")&&!prods.length){S.push(esc(ar?"من يد الخبير: المنسف هو تاج الدار، والزرب والمشاوي المشكلة على الفحم ما تنعاف.":"From an old hand: mansaf is the crown of the house, and the zarb and charcoal mixed grill never disappoint."));ids=ids.concat(["mansaf-kilo","zarb-kilo","mixed-grill-chops"])}
 if(has("delivery")||has("fee")){var Z=(CFG.zones||[]).map(function(z){return "• "+esc(z[L])+": "+jd(z.fee,L)}).join("\n");
  S.push(esc(ar?"نوصّل لكل عمّان خلال 45–60 دقيقة تقريباً. التوصيل مجاني للطلبات فوق "+jd(CFG.freeDeliveryOver,L)+"، وأقل طلب للتوصيل "+jd(CFG.minDeliveryOrder,L)+".":"We deliver across Amman in about 45–60 minutes. Delivery is free over "+jd(CFG.freeDeliveryOver,L)+", minimum delivery order "+jd(CFG.minDeliveryOrder,L)+".")+(Z?"\n"+Z:""))}
 if(has("hours"))S.push(esc(ar?"نستقبل الطلبات يومياً من الساعة "+CFG.openFrom+" الظهر لـ "+(CFG.openTo-12)+" بالليل، وتقدر تجدول طلبك ليوم ووقت تختاره.":"We take orders daily from "+CFG.openFrom+":00 to "+CFG.openTo+":00, and you can schedule yours for any day and time."));
 if(has("where"))S.push(esc(ar?"حيّاك في مطعمنا: شارع علي نصوح الطاهر، عمّان، الأردن.":"Visit us on Ali Nsouh Al-Taher Street, Amman, Jordan."));
 if(has("pay"))S.push(esc(ar?"الدفع عند الاستلام نقداً، أو تحويل كليك CliQ، أو بالبطاقة على جهاز عند الباب. وبالاستلام من المطعم تدفع نقداً أو بالبطاقة.":"Cash on delivery, CliQ transfer, or card on a POS device at your door. For pickup, pay at the counter by cash or card."));
 if(has("promo")){var P=CFG.promos||{};S.push(Object.keys(P).map(function(k){return "• <b>"+esc(k)+"</b> — "+esc(P[k].label[L])}).join("\n")||esc(ar?"ما في عروض حالياً.":"No offers right now."))}
 if(has("order"))S.push(esc(ar?"الطلب سهل: اختر الطبق والحجم، اضغط «أضف»، وبعدين افتح السلة وأكّد الطلب للتوصيل أو الاستلام. أو أرسل طلبك على ":"Ordering is easy: pick a dish and size, tap “Add”, then open the cart and confirm for delivery or pickup. Or send your order on ")+waLink(L)+".");
 else if(has("contact"))S.push(esc(ar?"تواصل معنا:":"Reach us:")+"\n• "+waLink(L)+"\n• "+esc(ar?"الطلبات والولائم: 079 821 2222":"Orders & catering: 079 821 2222")+"\n• "+esc(ar?"خط التوصيل: 079 886 8855":"Delivery line: 079 886 8855"));
 if(S.length){CTX.miss=0;var pre=has("greet")?esc(ar?"يا هلا ومسهلا! ":"Ahlan wa sahlan! "):"";return {h:pre+S.join("\n\n"),ids:ids.filter(function(x,i){return ids.indexOf(x)===i}),a:null,l:L}}
 CTX.miss++;var h=esc(ar?"سامحني ما فهمت عليك تماماً. أقدر أساعدك بـ:":"Forgive me, I didn't quite catch that. I can help with:")+"\n"+esc(ar?"• المنسف والمشاوي والولائم وأسعارها\n• ترتيب عزيمة حسب عدد الضيوف\n• الطلب والتوصيل والدفع":"• Mansaf, grills, feasts and their prices\n• Planning a gathering for your guests\n• Ordering, delivery and payment");
 if(CTX.miss>=2)h+="\n"+esc(ar?"وإذا تحب تكلم الفريق مباشرة: ":"Or talk to the team directly: ")+waLink(L);
 return {h:h+chips(t.q.slice(0,4),L),ids:[],a:null,l:L}}

/* ---------- chat UI ---------- */
function actsHtml(ids,L){ids=ids.filter(function(id,i){return ids.indexOf(id)===i&&hasQuick(id)}).slice(0,3);
 if(!ids.length)return "";var byId={};K.products.forEach(function(p){byId[p.id]=p});
 return '<div class="olh-acts">'+ids.map(function(id){return '<button type="button" class="olh-btn olh-btn--ol" data-olh-p="'+esc(id)+'">'+esc(T[L].view+": "+byId[id].name[L])+'</button>'}).join("")+'</div>'}
function add(role,html,L,ids){var d=document.createElement("div");d.className="olh-m "+(role==="u"?"olh-u":"olh-b");d.dir=L==="ar"?"rtl":"ltr";d.lang=L;d.innerHTML=html+(ids?actsHtml(ids,L):"");log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
log.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-olh-p]");if(b)openProduct(b.getAttribute("data-olh-p"))});
log.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-olh-q]");if(b&&!busy)send(b.getAttribute("data-olh-q"))});
function render(){log.innerHTML="";add("b",esc(T[lang].hi),lang);hist.forEach(function(h){add(h.r,h.r==="u"?esc(h.t):(h.local?h.t:md(h.t)),h.l,h.ids)})}
function ui(){var t=T[lang],dr=lang==="ar"?"rtl":"ltr";root.dir="ltr";$("olh-panel").dir=dr;bubble.dir=dr;$("olh-name").textContent=t.name;$("olh-sub").textContent=t.sub;inp.placeholder=t.ph;inp.dir=dr;$("olh-inl").textContent=t.in;
 $("olh-lang").textContent=t.lang;$("olh-lang").setAttribute("aria-label",lang==="ar"?"English":"العربية");
 $("olh-voice").textContent=voiceOn?"🔊":"🔇";$("olh-voice").setAttribute("aria-pressed",voiceOn?"true":"false");$("olh-voice").setAttribute("aria-label",voiceOn?t.voiceOff:t.voiceOn);
 $("olh-clear").setAttribute("aria-label",t.clr);$("olh-min").setAttribute("aria-label",t.min);$("olh-mic").setAttribute("aria-label",t.mic);$("olh-send").setAttribute("aria-label",t.send);
 $("olh-launch").setAttribute("aria-label",t.open);cv.setAttribute("aria-label",t.open);
 $("olh-bask").textContent=t.ask;$("olh-bthx").textContent=t.thx;
 var qb=$("olh-quick");qb.innerHTML="";t.q.forEach(function(x){var b=document.createElement("button");b.type="button";b.className="olh-btn";b.textContent=x;b.onclick=function(){send(x)};qb.appendChild(b)})}
function setOpen(o){if(o)cancelBye();root.classList.toggle("is-open",o);if(o){root.classList.remove("is-hidden");chatOpened();setTimeout(function(){if(!matchMedia("(max-width:640px)").matches)inp.focus()},250)}else stopSpeak()}
function busyUi(b){busy=b;typing.classList.toggle("is-on",b);$("olh-send").disabled=b;HB.think=b}
function rename(t){return String(t).replace(/\bSh[a]ms\b/g,"Saqr").replace(/شمس/g,"صقر")}

var XG=0,XT=[];function xClear(){XG++;XT.forEach(clearTimeout);XT=[]}
window.OLH_quiet=function(){};
function send(text){text=String(text||"").trim().slice(0,1000);if(!text||busy)return;interacted=true;var L=detect(text);
 hist.push({r:"u",t:text,l:L});add("u",esc(text),L);inp.value="";grow();busyUi(true);
 var msgs=hist.slice(-16).map(function(h){return {role:h.r==="u"?"user":"assistant",content:h.r==="u"?h.t:(h.plain||h.t)}});
 var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},30000);
 fetch(OLH_API+"saqr-chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:msgs,lang:L}),signal:ctl?ctl.signal:undefined})
 .then(function(r){return r.ok?r.json():Promise.reject(r.status)})
 .then(function(d){if(!d||!d.reply)throw 0;d.reply=rename(d.reply);var ids=findProducts(d.reply).map(function(p){return p.id});
   hist.push({r:"b",t:d.reply,l:L,ids:ids});add("b",md(d.reply),L,ids);speakReply(d.reply,L,null)})
 .catch(function(){var a;try{a=localReply(text,L)}catch(err){a={h:esc(L==="ar"?"ممكن تعيد سؤالك بطريقة ثانية؟":"Could you ask that another way?"),ids:[],a:null}}var L2=a.l||L;var plain=a.h.replace(/<div class="olh-acts">[\s\S]*?<\/div>/g,"").replace(/<[^>]+>/g,"").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");hist.push({r:"b",t:a.h,plain:plain,l:L2,ids:a.ids,local:true});add("b",a.h,L2,a.ids);speakReply(plain,L2,a.a)})
 .then(function(){clearTimeout(tm);busyUi(false);hist=hist.slice(-30)})}
function grow(){inp.style.height="auto";inp.style.height=Math.min(inp.scrollHeight,110)+"px"}
$("olh-form").addEventListener("submit",function(e){e.preventDefault();send(inp.value)});
inp.addEventListener("input",function(){grow();HB.listen=1;HB.typeT=now()});
inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(inp.value)}});
$("olh-min").onclick=function(){setOpen(false)};
$("olh-clear").onclick=function(){stopSpeak();hist=[];render()};
$("olh-lang").onclick=function(){lang=lang==="ar"?"en":"ar";ui();render()};
$("olh-voice").onclick=function(){voiceOn=!voiceOn;if(!voiceOn)stopSpeak();try{sessionStorage.setItem("saqr-voice",voiceOn?"1":"0")}catch(e){}ui()};
$("olh-launch").onclick=function(){root.classList.remove("is-hidden");seen={};enter();setTimeout(function(){setOpen(true)},reduced?50:4000)};
/* "thank you": Saqr says her goodbye, holds it for a breath, then leaves on the desert wind.
   Opening the chat while she is still talking means the visitor changed her mind, so she stays. */
var BYE=null,BYE_HOLD=450;
function byeLeave(tok){if(BYE!==tok)return;clearTimeout(tok.safety);clearTimeout(tok.hold);clearInterval(tok.wait);BYE=null;
 leave(function(){root.classList.add("is-hidden");bubble.classList.remove("is-bye")})}
function cancelBye(){if(!BYE)return;clearTimeout(BYE.safety);clearTimeout(BYE.hold);clearInterval(BYE.wait);BYE=null;bubble.classList.remove("is-bye")}
function farewell(){if(BYE||LEAVING||mode==="out"||root.classList.contains("is-hidden"))return;
 tourOff=true;try{sessionStorage.setItem("saqr-tour","0")}catch(e){}
 interacted=true;unlockAudio();if(root.classList.contains("is-open"))setOpen(false);
 var tok={};BYE=tok;bubble.classList.add("is-bye");
 if(mode==="in"){tok.wait=setInterval(function(){if(BYE!==tok||mode!=="in"){clearInterval(tok.wait);sayBye(tok)}},60);return}
 sayBye(tok)}
function sayBye(tok){if(BYE!==tok)return;
 if(mode!=="on"||!LINES["x.thanks"]){byeLeave(tok);return}
 var d=4.5;tok.safety=setTimeout(function(){byeLeave(tok)},(d+6)*1000);
 narrate([{id:"x.thanks",g:LINES["x.thanks"].g||"wave"}],null,function(){tok.hold=setTimeout(function(){byeLeave(tok)},BYE_HOLD)})}
function toggleFromGuide(){if(LEAVING||mode==="out")return;interacted=true;setOpen(!root.classList.contains("is-open"))}
/* Saqr now stands over the banner from the first second, so a tap on the empty space around her
   reaches whatever is underneath (banner buttons, arrows, links) instead of being swallowed */
function passThrough(ev){var g=$("olh-guide"),pr=root.style.pointerEvents,pg=g.style.pointerEvents,pc=cv.style.pointerEvents;
 root.style.pointerEvents=g.style.pointerEvents=cv.style.pointerEvents="none";
 var t=document.elementFromPoint(ev.clientX,ev.clientY);
 root.style.pointerEvents=pr;g.style.pointerEvents=pg;cv.style.pointerEvents=pc;
 if(!t||root.contains(t))return;var a=t.closest("a,button,label,input,select,textarea,[role=button],[tabindex]")||t;
 if(a.focus&&a!==t)try{a.focus({preventScroll:true})}catch(_){}
 if(a.click)a.click()}
cv.addEventListener("click",function(ev){if(hitHala(ev))toggleFromGuide();else passThrough(ev)});
cv.addEventListener("pointermove",function(ev){if(ev.pointerType==="mouse")cv.style.cursor=hitHala(ev)?"pointer":"default"});
cv.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleFromGuide()}});
$("olh-bask").onclick=function(){interacted=true;setOpen(true)};
$("olh-bthx").onclick=function(e){e.stopPropagation();farewell()};
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&root.classList.contains("is-open"))setOpen(false)});

/* follow the store's language switch */
new MutationObserver(function(){var l=curLang();if(l!==lang){lang=l;ui();render();spkUi();if(NQ.active){var it=NQ.items,i=NQ.i,s=NQ.sec;stopNarration();NQ.items=it;NQ.i=i;NQ.sec=s;NQ.active=true;nextLine()}}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});

/* microphone (speech recognition) */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null;
if(!SR)$("olh-mic").style.display="none";
$("olh-mic").onclick=function(){if(!SR)return;interacted=true;if(rec){rec.stop();return}stopSpeak();
 rec=new SR();rec.lang=lang==="ar"?"ar-JO":"en-US";rec.interimResults=true;rec.maxAlternatives=1;var fin="";
 rec.onresult=function(e){var s="";for(var i=0;i<e.results.length;i++){s+=e.results[i][0].transcript;if(e.results[i].isFinal)fin=s}inp.value=s;grow()};
 rec.onend=function(){$("olh-mic").classList.remove("is-on");rec=null;if(fin.trim())send(fin)};
 rec.onerror=function(){$("olh-mic").classList.remove("is-on");rec=null};
 $("olh-mic").classList.add("is-on");HB.listen=1;try{rec.start()}catch(e){rec=null;$("olh-mic").classList.remove("is-on")}};

/* =====================================================================================
   SAQR LIVE · guided tour + voice + lip-sync engine
   - Every section has its own spoken explanation (recorded voice, Arabic & English).
   - Lips follow the real sound: each recording carries a per-frame mouth track
     (jaw opening + lip spreading/rounding) measured from the audio itself.
   - Gestures (wave, open arms, present, count, talk) are timed to the speech beats,
     the head nods on stressed syllables, eyebrows lift on questions, eyes blink.
   - Browsers only allow sound after the visitor's first tap: until then Saqr shows
     the words and gestures silently, then replays the current sentence aloud.
   ===================================================================================== */
var VOX=null;
function vox(){if(VOX===null){try{VOX=window.OLH_VOX||{};window.OLH_VOX=null}catch(e){VOX={}}}return VOX}
function hasClip(id,L){return !!vox()[id+"."+L]}
function clipDur(id,L){var v=vox()[id+"."+L];return v?v.d:0}
var B36="0123456789abcdefghijklmnopqrstuvwxyz",TRK={};
function trk(s){if(TRK[s])return TRK[s];var a=new Float32Array(s.length);for(var i=0;i<s.length;i++)a[i]=B36.indexOf(s.charAt(i))/35;TRK[s]=a;return a}
function now(){return performance.now()/1000}

/* ---------- audio ---------- */
var AC=null,master=null,analyser=null,abuf=null,fbuf=null,unlocked=false,BUF={},ttsFail=0;
function unlockAudio(){var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 if(!AC){try{AC=new C();master=AC.createGain();analyser=AC.createAnalyser();analyser.fftSize=1024;analyser.connect(master);master.connect(AC.destination)}catch(e){AC=null;return}}
 if(AC.state==="suspended"){try{AC.resume()}catch(e){}}
 if(!unlocked){unlocked=true;try{var b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0)}catch(e){}}}
function b64buf(b){var bin=atob(b),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}
function decode(ab){return new Promise(function(res,rej){try{var p=AC.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}})}
function getBuf(key){if(BUF[key])return BUF[key];var v=vox()[key];BUF[key]=decode(b64buf(v.a));BUF[key].catch(function(){delete BUF[key]});return BUF[key]}
function preload(id,L){if(AC&&hasClip(id,L))getBuf(id+"."+L)}

/* SPK = what Saqr is saying right now (drives lips, beats, head and gestures) */
var SPK=null,spkGen=0;
function audioLag(){return AC?((AC.outputLatency||0)+(AC.baseLatency||0)*.5):0}
function stopAudio(){spkGen++;if(SPK&&SPK.src){try{SPK.src.onended=null;SPK.src.stop()}catch(e){}}
 try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}SPK=null;root.classList.remove("is-talking");talkUi(false)}
/* play one recorded line; resolves true when finished, false if interrupted/failed */
function playClip(id,L){var key=id+"."+L,v=vox()[key];if(!v||!AC)return Promise.resolve(false);stopAudio();var g=spkGen;
 if(AC.state==="suspended"){try{AC.resume()}catch(e){}}
 return getBuf(key).then(function(buf){if(g!==spkGen)return false;
  return new Promise(function(res){var src=AC.createBufferSource();src.buffer=buf;src.connect(analyser);var t0=AC.currentTime+.06;
   SPK={kind:"clip",src:src,t0:t0,dur:buf.duration,O:trk(v.o),W:trk(v.w),B:v.b||[],bi:0,q:/[?؟]/.test((LINES[id]||{})[L]||"")};
   root.classList.add("is-talking");talkUi(true);
   src.onended=function(){if(g===spkGen){SPK=null;root.classList.remove("is-talking");talkUi(false)}res(g===spkGen)};
   try{src.start(t0)}catch(e){SPK=null;res(false)}})},function(){return false})}

/* ---------- mouth shape for the current moment: {o: jaw 0..1, w: 0 round … .5 … 1 wide} ---------- */
var VIS_AR={"ا":[.85,.5],"آ":[.9,.5],"ى":[.8,.5],"أ":[.7,.5],"إ":[.55,.65],"ع":[.7,.5],"ه":[.55,.5],"ح":[.6,.5],"ة":[.5,.55],"ء":[.4,.5],
 "و":[.45,.12],"ؤ":[.45,.15],"ي":[.35,.85],"ئ":[.35,.8],"م":[0,.45],"ب":[0,.45],"ف":[.12,.6],
 "س":[.22,.78],"ص":[.25,.72],"ش":[.25,.62],"ز":[.22,.78],"ث":[.2,.7],"ذ":[.2,.7],"ت":[.3,.7],"د":[.32,.62],"ط":[.35,.55],"ظ":[.3,.55],"ن":[.3,.6],"ل":[.38,.6],"ر":[.4,.55],
 "ك":[.45,.55],"ق":[.45,.5],"غ":[.5,.5],"خ":[.5,.5],"ج":[.35,.55]};
var VIS_EN={a:[.85,.55],e:[.55,.78],i:[.4,.85],o:[.62,.18],u:[.45,.12],y:[.4,.8],w:[.3,.1],m:[0,.45],b:[0,.45],p:[0,.45],f:[.12,.62],v:[.12,.62],
 s:[.22,.8],z:[.22,.8],t:[.3,.7],d:[.32,.65],n:[.3,.62],l:[.38,.6],r:[.4,.4],k:[.45,.55],g:[.45,.55],c:[.3,.7],j:[.35,.5],h:[.5,.5],q:[.4,.3],x:[.3,.7]};
function visOf(ch,L){if(!ch)return [0,.5];var v=(L==="ar"?VIS_AR[ch]:VIS_EN[ch.toLowerCase()])||(L==="ar"?VIS_EN[ch.toLowerCase()]:VIS_AR[ch]);return v||(/\s|[.,،!?؟:;]/.test(ch)?[0,.5]:[.3,.55])}
function mouthNow(){var S=SPK;if(!S)return null;
 if(S.kind==="clip"){var t=AC.currentTime-S.t0-audioLag()+.035;if(t<0)return {o:0,w:.5};var x=t*50,i=Math.floor(x),fr=x-i,O=S.O,W=S.W;
  if(i>=O.length-1)return {o:0,w:.5};
  while(S.bi<S.B.length&&S.B[S.bi]<=i){beat(.8+.2*(O[S.B[S.bi]]||0));S.bi++}
  return {o:O[i]+(O[i+1]-O[i])*fr,w:W[i]+(W[i+1]-W[i])*fr}}
 if(S.kind==="live"){if(!abuf)abuf=new Uint8Array(analyser.fftSize);if(!fbuf)fbuf=new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteTimeDomainData(abuf);var s=0;for(var k=0;k<abuf.length;k++){var v=(abuf[k]-128)/128;s+=v*v}var o=Math.min(1,Math.sqrt(s/abuf.length)*5.5);
  analyser.getByteFrequencyData(fbuf);var bw=AC.sampleRate/analyser.fftSize,num=0,den=0;for(var j=2;j<fbuf.length&&j*bw<6000;j++){num+=j*bw*fbuf[j];den+=fbuf[j]}
  var c=den?num/den:1500,w=.5+.45*cl((c-1500)/1800,0,1)-.4*cl((1100-c)/600,0,1);
  if(o-(S.po||0)>.22&&now()-(S.pb||0)>.28){beat(.8);S.pb=now()}S.po=o;return {o:o,w:o>.08?w:.5}}
 if(S.kind==="syn"){if(!S.on)return {o:0,w:.5};var tt=now(),dt=tt-(S.lt||tt);S.lt=tt;S.cp+=dt*S.cps;var ch=S.text.charAt(Math.floor(S.cp));
  var vv=visOf(ch,S.L),syl=.62+.38*Math.abs(Math.sin(S.cp*Math.PI*.9));return {o:vv[0]*syl,w:vv[1]}}
 return null}

/* browser voice (used for live chat answers that have no recording) */
function pickVoice(L){if(!window.speechSynthesis)return null;var vs=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(L)===0});
 return vs.filter(function(v){return /(^|[^e])male|\bman\b|maged|tarik|hamed|naayf|fahed|shakir|omar|daniel|george|david|james|guy/i.test(v.name)&&!/female/i.test(v.name)})[0]||vs[0]||null}
function browserSpeak(s,L,g){return new Promise(function(res){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return res(false);try{if(speechSynthesis.getVoices().length&&!pickVoice(L))return res(false)}catch(e){}
 var u=new SpeechSynthesisUtterance(s);u.lang=L==="ar"?"ar-SA":"en-GB";u.rate=L==="ar"?.92:.96;u.pitch=.82;var pv=pickVoice(L);if(pv)u.voice=pv;
 var S={kind:"syn",text:s,L:L,cp:0,cps:L==="ar"?12.5:14.5,on:false,q:/[?؟]/.test(s)};
 u.onstart=function(){if(g!==spkGen)return;S.on=true;S.lt=now();SPK=S;root.classList.add("is-talking");talkUi(true)};
 u.onboundary=function(e){if(g!==spkGen)return;if(typeof e.charIndex==="number"){S.cp=e.charIndex}beat(.75)};
 u.onend=u.onerror=function(){if(g===spkGen&&SPK===S){SPK=null;root.classList.remove("is-talking");talkUi(false)}res(g===spkGen)};
 try{speechSynthesis.speak(u)}catch(e){res(false)}})}
/* natural cloud voice (deep male, OLH_API) with live acoustic lip-sync; browser voice as fallback.
   Each line is fetched once and cached, and the next tour line is fetched while the current one plays. */
var TTSC={};
function ttsFetch(s,L){var k=L+"|"+s;if(TTSC[k])return TTSC[k];
 var p=fetch(OLH_API+"saqr-tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:s,lang:L})})
  .then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()});TTSC[k]=p;p.catch(function(){delete TTSC[k]});return p}
/* a recorded line for this exact text (or one covering nearly all of it) */
function clipFor(s,L){var V=vox(),best=null,bl=0;Object.keys(V).forEach(function(key){if(key.slice(-3)!=="."+L)return;var t=V[key].t;if(!t)return;
  if(t===s||(s.indexOf(t)===0&&t.length>=s.length*.85)){if(t.length>bl){bl=t.length;best=key.slice(0,-3)}}});return best}
function speakText(text,L){var s=speakable(text);if(!s||!voiceOn||!interacted)return Promise.resolve(false);unlockAudio();
 var cid=AC?clipFor(s,L):null;if(cid)return playClip(cid,L);
 stopAudio();var g=spkGen;
 if(AC&&ttsFail<3){
  return ttsFetch(s,L).then(function(ab){if(g!==spkGen)return null;return decode(ab.slice(0))})
  .then(function(buf){if(g!==spkGen||!buf)return false;ttsFail=0;return new Promise(function(res){var src=AC.createBufferSource();src.buffer=buf;src.connect(analyser);
    SPK={kind:"live",src:src,q:/[?؟]/.test(s)};root.classList.add("is-talking");talkUi(true);
    src.onended=function(){if(g===spkGen){SPK=null;root.classList.remove("is-talking");talkUi(false)}res(g===spkGen)};src.start()})})
  .catch(function(){ttsFail++;return g===spkGen?browserSpeak(s,L,g):false})}
 return browserSpeak(s,L,g)}
function speakable(t){return String(t).replace(/<[^>]+>/g," ").replace(/https?:\/\/\S+/g,"").replace(/[•*#_]/g," ").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").replace(/\s+/g," ").trim().slice(0,560)}
function canVoice(){return voiceOn&&interacted&&!!AC}

/* ---------- bubble ---------- */
var bT=0,dots=$("olh-dots"),spk=$("olh-bspk");
function hilite(t){return esc(t).replace(/(^|[^\u0621-\u064A\u0671-\u06D3])(صقر|Saqr)(?![\u0621-\u064A\u0671-\u06D3A-Za-z])/,"$1<b>$2</b>")}
function showBubble(text,ms,n,i){if(!guideReady){pendingB=[text,ms,n,i];return}var bt=$("olh-btext");bt.innerHTML=hilite(text);bt.dir=lang==="ar"?"rtl":"ltr";
 dots.innerHTML="";if(n>1){for(var k=0;k<n;k++){var d=document.createElement("i");if(k<i)d.className="is-done";if(k===i)d.className="is-on";dots.appendChild(d)}}
 bubble.classList.remove("is-pop");void bubble.offsetWidth;bubble.classList.add("is-on","is-pop");spkUi();clearTimeout(bT);if(ms)bT=setTimeout(hideBubble,ms)}
function hideBubble(){pendingB=null;clearTimeout(bT);bubble.classList.remove("is-on")}
function spkUi(){var t=T[lang];spk.classList.toggle("is-locked",!interacted);spk.classList.toggle("is-muted",interacted&&!voiceOn);
 spk.innerHTML=!interacted?'<span class="olh-ico">🔊</span><span>'+esc(t.hear)+'</span>':(voiceOn?'<span class="olh-ico">🔊</span><span class="olh-eq"><i></i><i></i><i></i><i></i><i></i></span>':'<span class="olh-ico">🔇</span>');
 spk.setAttribute("aria-label",!interacted?t.hear:(voiceOn?t.voiceOff:t.voiceOn))}
function talkUi(on){bubble.classList.toggle("is-talking",!!on)}
spk.onclick=function(e){e.stopPropagation();if(!interacted){interacted=true;unlockAudio();spkUi();restartLine();return}
 voiceOn=!voiceOn;try{sessionStorage.setItem("saqr-voice",voiceOn?"1":"0")}catch(err){}ui();spkUi();if(!voiceOn)stopAudio();else restartLine()};

/* ---------- narration queue (one section = a few sentences) ---------- */
var NQ={items:[],i:0,gen:0,timer:0,sec:null,active:false,silent:false};
function lineText(it){return it.text||((LINES[it.id]||{})[lang])||""}
function narrate(items,sec,done){stopNarration();NQ.items=items;NQ.i=0;NQ.sec=sec||null;NQ.done=done||null;NQ.active=true;nextLine()}
function stopNarration(){NQ.gen++;clearTimeout(NQ.timer);NQ.active=false;NQ.sec=null;stopAudio()}
function restartLine(){if(!NQ.active)return;NQ.gen++;clearTimeout(NQ.timer);nextLine()}
function nextLine(){var g=++NQ.gen;clearTimeout(NQ.timer);
 if(NQ.i>=NQ.items.length){var dn=NQ.done;NQ.done=null;NQ.active=false;NQ.sec=null;if(dn){dn();return}gesture("rest");bT=setTimeout(hideBubble,4200);return}
 var it=NQ.items[NQ.i],L=lang,txt=lineText(it),info=LINES[it.id]||{};
 showBubble(txt,0,NQ.items.length,NQ.i);gesture(info.g||it.g||"open",txt);
 if(Math.random()<.5)blinkNow();
 var nx=NQ.items[NQ.i+1];if(nx&&canVoice()&&ttsFail<3){var nt=speakable(lineText(nx));if(nt&&!clipFor(nt,L))ttsFetch(nt,L).catch(function(){})}
 var done=function(){if(g!==NQ.gen)return;NQ.i++;NQ.timer=setTimeout(nextLine,420)};
 if(canVoice()){NQ.silent=false;speakText(txt,L).then(function(ok){if(g!==NQ.gen)return;if(ok)done();else silentLine(g,it,L,txt)})}
 else silentLine(g,it,L,txt)}
function silentLine(g,it,L,txt){NQ.silent=true;var d=clipDur(it.id,L)||Math.max(2.4,txt.length/(L==="ar"?13:15));
 NQ.timer=setTimeout(function(){if(g!==NQ.gen)return;NQ.i++;nextLine()},(d+1.1)*1000)}
function say(id,g){if(!LINES[id])return;narrate([{id:id,g:g}],null)}

/* ---------- section tour ---------- */
var seen={},secRatio={},curSec=null,secT=0,visits=0;
try{visits=+localStorage.getItem("saqr-visits")||0;localStorage.setItem("saqr-visits",String(visits+1))}catch(e){}
function tourItems(id){var arr=(TOUR[id]||[]).map(function(x,i){return {id:"t."+id+"."+i,g:x.g}});
 if(id==="door"&&visits>0&&arr.length)arr[0]={id:"x.back",g:"wave"};return arr}
function guideFree(){return mode==="on"&&!root.classList.contains("olh-over3d")&&!tourOff&&!root.classList.contains("is-open")&&!root.classList.contains("is-hidden")}
function pickSection(){var best=null,bv=.18;ORDER.forEach(function(id){var r=secRatio[id]||0;if(r>bv){bv=r;best=id}});return best}
function onSectionChange(){var id=pickSection();if(!id||id===curSec)return;curSec=id;clearTimeout(secT);
 secT=setTimeout(function(){if(curSec!==id||seen[id]||!guideFree()||!TOUR[id])return;seen[id]=1;narrate(tourItems(id),id)},650)}
if(window.IntersectionObserver){var sio=new IntersectionObserver(function(es){es.forEach(function(e){
   var vh=window.innerHeight||800,r=e.intersectionRect.height/Math.min(vh,e.boundingClientRect.height||vh);secRatio[e.target.id]=e.isIntersecting?r:0});onSectionChange()},
  {threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
 ORDER.forEach(function(id){var el=document.getElementById(id);if(el)sio.observe(el)})}
function tourKick(){if(!guideFree())return;curSec=null;onSectionChange()}

/* interaction unlocks the voice; the sentence on screen is then replayed aloud */
function firstTouch(e){if(!interacted&&e&&e.target&&e.target.closest&&e.target.closest("#olh-bspk"))return;var was=interacted;interacted=true;unlockAudio();if(was)return;
 var f=function(){spkUi();if(!BYE&&NQ.active&&NQ.silent&&voiceOn)restartLine()};
 var inRow=e&&e.type!=="keydown"&&e.target&&e.target.closest&&e.target.closest("#olh-bubble .olh-row");
 if(!inRow){f();return}var ran=false,once=function(){if(ran)return;ran=true;window.removeEventListener("click",once);clearTimeout(tm);f()},tm=setTimeout(once,900);window.addEventListener("click",once)}
["pointerdown","keydown","touchend"].forEach(function(ev){window.addEventListener(ev,firstTouch,{passive:true})});

/* reactions: adding to the bag, opening a product */
var addN=0;
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-cadd],[data-quick],#pmAdd,#plAdd");if(!t||root.contains(t))return;
 if(mode!=="on"||root.classList.contains("is-hidden"))return;HB.joy=1;beat(1);
 if(!NQ.active&&!root.classList.contains("is-open")){var id=(addN++%2)?"x.add2":"x.add1";say(id,LINES[id].g)}},true);
/* glances: she follows the visitor's pointer for a moment */
var PTR={x:0,y:0,t:-9};
window.addEventListener("pointermove",function(e){PTR.x=e.clientX;PTR.y=e.clientY;PTR.t=now()},{passive:true});
window.addEventListener("scroll",function(){HB.scrollT=now()},{passive:true});

/* ---------- gestures ---------- */
var HB={look:0,lookV:0,nod:0,nodV:0,tilt:0,tiltV:0,think:false,listen:0,joy:0,brow:0,scrollT:-9,typeT:-9};
var BEAT={v:0,n:0};
function beat(s){var tn=now();BEAT.v=Math.max(BEAT.v,s*.85);BEAT.n++;if((SPK||HB.listen)&&tn-(BEAT.lt||0)>.26){BEAT.lt=tn;HB.nodV+=1.15*s}}
var GS={name:"rest",t0:0,q:false},RIG={w:0};
/* NEU = the "hands low" pose; Saqr only swaps between her rest photo and the rig while her hands are here */
var NEU={phi:.5,lift:-.62,ht:.12},LIFT_MIN=-.74,LIFT_MAX=.34;
function armState(){return {phi:NEU.phi,lift:NEU.lift,ht:NEU.ht,vp:0,vl:0,vh:0,o:0}}
var AR={L:armState(),R:armState()},TV={k:0,t:0};
function gesture(name,txt){GS.name=name;GS.t0=now();GS.q=/[?؟]/.test(txt||"");if(GS.q)HB.brow=1;PS.q=planFor(name);PS.until=0}
/* which hand points toward the page content: the one nearest the screen centre */
function contentSide(){var r=cv.getBoundingClientRect();return (r.left+r.width/2)>(window.innerWidth||1000)/2?"L":"R"}
function lookToContent(){return contentSide()==="L"?-1:1}
function P(l,phi,ht){return {lift:l,phi:phi,ht:ht,o:0}}
/* ---------- natural gestures ----------
   Saqr moves between real hand poses the way a person explains something: palms open, a hand on her heart,
   presenting toward the page, a raised finger, fingertips together, hands at rest. One pose is held for
   1.5-3 s, strong words in her voice move her on a little sooner, and she never repeats the last two poses. */
var PS={prev:"clasp",cur:"clasp",k:1,w:1,tk:1,D:{L:0,R:0},pk:{L:1,R:1},lo:.3,hi:.7,sp:1,rel:1,then:null,amp:.12,until:0,q:[],last:[],bob:0,wa:0,ws:"R",ts:0,idleT:0,C:null};
function OS(c){return c==="L"?"R":"L"}
function planFor(n){var C=contentSide(),O=OS(C);
 switch(n){
  case "wave":return [["wave"+C,2.2],["heart"+C,1.6]];
  case "present":return [["present"+C,2.4],["explain"+C,1.7]];
  case "count":return [["point"+C,1.8],["palmsup",1.5]];
  case "open":return [["palmsup",1.9],["explain"+O,1.6]];
  case "joy":return [["heart"+C,1.7],["palmsup",1.4]];
  case "talk":return [];
  default:return [["clasp",.6]]}}
var TALK=[["palmsup",3],["steeple",2],["explainL",2.4],["explainR",2.4],["heart*",1.1],["heart#",.7],["present*",1.6],["point*",.9],["down",.7]];
function pickTalk(){var C=contentSide(),O=OS(C),tot=0,c=[];
 /* nearby poses are preferred, so one gesture flows into the next instead of jumping across the body */
 TALK.forEach(function(p){var n=p[0].replace("*",C).replace("#",O);if(n===PS.cur||PS.last.indexOf(n)>-1||!poseOK(n))return;var w=p[1]*Math.exp(-poseDist(PS.cur,n)/1.7);c.push([n,w]);tot+=w});
 var r=Math.random()*tot;for(var i=0;i<c.length;i++){r-=c[i][1];if(r<=0)return c[i][0]}return c.length?c[0][0]:"palmsup"}
/* ===================== skeletal arm motion =====================
   Between two gestures the arms really move: the shoulder, elbow and wrist angles of the old and the new pose are
   interpolated (minimum-jerk timing, the forearm and hand follow a beat later), and both photos are bent onto that
   same moving skeleton on the GPU. Because both images sit on the same arm at every instant, the hand-over between
   them reads as one arm in motion, not as two pictures fading. While a pose is held the arms keep breathing,
   follow the stress of her voice, and the waving hand turns at the wrist. */
var TAU=Math.PI*2;
function nrm(a,lo){while(a<=lo)a+=TAU;while(a>lo+TAU)a-=TAU;return a}
function toPar(sk,s){var m=s==="L"?1:-1,S=sk[0],E=sk[1],W=sk[2],T=sk[3];
 var a1=Math.atan2(E[1]-S[1],(E[0]-S[0])*m),a2=Math.atan2(W[1]-E[1],(W[0]-E[0])*m),a3=Math.atan2(T[1]-W[1],(T[0]-W[0])*m);
 return {a1:nrm(a1,-1.05),r2:nrm(a2-a1,-4.19),r3:nrm(a3-a2,-Math.PI),l1:Math.hypot(E[0]-S[0],E[1]-S[1]),l2:Math.hypot(W[0]-E[0],W[1]-E[1]),l3:Math.hypot(T[0]-W[0],T[1]-W[1]),S:S}}
function fromPar(p,s){var m=s==="L"?1:-1,S=p.S,A=p.a1,B=A+p.r2,C=B+p.r3;
 var E=[S[0]+Math.cos(A)*p.l1*m,S[1]+Math.sin(A)*p.l1],W=[E[0]+Math.cos(B)*p.l2*m,E[1]+Math.sin(B)*p.l2],T=[W[0]+Math.cos(C)*p.l3*m,W[1]+Math.sin(C)*p.l3];return [S,E,W,T]}
var PAR={};function initPar(){Object.keys(PI).forEach(function(n){PAR[n]={L:toPar(PI[n].sk.L,"L"),R:toPar(PI[n].sk.R,"R")}})}
function mj(x){x=cl(x,0,1);return x*x*x*(10+x*(6*x-15))}
function mixPar(A,B,k){var k1=mj(k),k2=mj((k-.07)/.93),k3=mj((k-.15)/.85);
 return {a1:A.a1+(B.a1-A.a1)*k1,r2:A.r2+(B.r2-A.r2)*k2,r3:A.r3+(B.r3-A.r3)*k3,l1:A.l1+(B.l1-A.l1)*k1,l2:A.l2+(B.l2-A.l2)*k2,l3:A.l3+(B.l3-A.l3)*k3,S:B.S}}
/* how alive each pose is while held (joined hands stay together) */
var AMP={clasp:.12,steeple:.18,down:.45};
function livePar(base,s,t,n){var p={a1:base.a1,r2:base.r2,r3:base.r3,l1:base.l1,l2:base.l2,l3:base.l3,S:base.S};if(reduced)return p;
 var A=PS.amp,ph=s==="L"?0:2.1,act=.25+.75*sstep(.3,.7,Math.abs(base.r2)),sp=PS.spk||0;
 p.a1+=A*.011*Math.sin(t*1.13+ph);
 p.r2+=A*(.026*Math.sin(t*.87+ph*1.3)+.012*Math.sin(t*2.3+ph))-A*act*sp*.075*BS.x;
 p.r3+=A*(.05*Math.sin(t*1.41+ph*.7))+A*act*sp*.09*BS.x;
 if(PS.wa>.001&&PS.ws===s)p.r3+=PS.wa*.25*Math.sin(t*12.2);
 return p}
function isUp(n){return /^(wave|point)/.test(n)}
/* ===================== motion core v3 =====================
   The arms are a real physical system: every joint (shoulder, elbow, wrist and the bone lengths) follows its
   target with a critically damped spring fed by a lightly smoothed target. So a gesture starts the moment it is
   asked for, accelerates and settles like a living arm, never overshoots, and a new gesture can take over in the
   middle of a movement with no jump in position or speed. The photo hand-over is driven by how far the arm has
   actually travelled (not by a clock), so it always happens while both photos sit on the same moving arm. */
var JK=["a1","r2","r3","l1","l2","l3"],JW={a1:8.6,r2:7.6,r3:6.4,l1:8.6,l2:7.6,l3:6.4},SKS=null;
var JOIN={clasp:1,steeple:1};
var BS={x:0,v:0};
var BODYP=null;function bodyPar(){if(BODYP)return BODYP;var o={};["L","R"].forEach(function(s){var k=PI.clasp.sk[s],q=[k[0].slice(),[k[1][0],k[1][1]+10],[k[2][0],k[2][1]+46],[k[3][0],k[3][1]+46]];o[s]=toPar(q,s)});return BODYP=o}
function skFrom(par){var o={};["L","R"].forEach(function(s){var p=par[s],q={S:p.S,v:{},y:{}};JK.forEach(function(k){q[k]=p[k];q.v[k]=0;q.y[k]=p[k]});o[s]=q});return o}
function pDist(A,B){return Math.abs(B.a1-A.a1)+Math.abs(B.r2-A.r2)*.9+Math.abs(B.r3-A.r3)*.5+(Math.abs(B.l1-A.l1)+Math.abs(B.l2-A.l2))/120}
function poseDist(a,b){if(!PAR[a]||!PAR[b])return 3;return Math.max(pDist(PAR[a].L,PAR[b].L),pDist(PAR[a].R,PAR[b].R))}
function goPose(n,via){if(!poseOK(n)||!PAR[n]||n===PS.cur)return;if(!SKS)SKS=skFrom(PAR[PS.cur]||PAR[n]);if(!via)PS.then=null;
 /* hands only join at the very end of a movement: from far away she flows through open palms (without stopping)
    and the clasp / steeple closes from there, so joined fingers are never pulled apart on screen */
 if(!via&&JOIN[n]&&!JOIN[PS.cur]&&PS.cur!=="palmsup"&&PI.palmsup&&PS.prev!=="body"&&Math.max(pDist(SKS.L,PAR[n].L),pDist(SKS.R,PAR[n].R))>1.1){goPose("palmsup",1);PS.then=n;return}
 /* the photo swap has not begun yet: simply steer the moving arm toward the new pose */
 var steer=PS.prev!=="body"&&PS.w<.02&&PS.k<1;
 if(!steer){PS.prev=PS.cur;PS.w=0}
 PS.cur=n;PS.ts=now();
 var B=PAR[n],tot=0;PS.D={};["L","R"].forEach(function(s){PS.D[s]=pDist(SKS[s],B[s]);tot+=PS.D[s]});PS.pk={L:0,R:0};PS.k=tot<.03?1:0;
 if(PS.prev===n){PS.w=1}
 /* joined hands (clasped / fingertips together) let go first and join last, so they never tear apart */
 var lo=.34,hi=.66;PS.rel=1;if(JOIN[PS.prev]&&!JOIN[n]){lo=0;hi=.2;if(!steer)PS.rel=0}else if(JOIN[n]&&!JOIN[PS.prev]){lo=.8;hi=1}PS.lo=lo;PS.hi=hi;
 /* a long sweep takes a little longer than a small one, like a real arm */
 PS.sp=(reduced?.8:1)*(1-.2*cl(Math.max(PS.D.L,PS.D.R)/3.4,0,1));
 PS.last.unshift(n);if(PS.last.length>2)PS.last.length=2}
function stepSkel(dt){if(!SKS)SKS=skFrom(PAR[PS.cur]);var B=PAR[PS.cur],sub=4,h=dt/sub,tf=1-Math.exp(-dt/.05),tot=0,acc=0;
 /* letting go of joined hands: the fingers unlock in place for a few frames, then the arms move off */
 var hold=false;if(PS.rel<1){PS.rel=Math.min(1,PS.rel+dt/.11);hold=PS.rel<.55}if(PS.frz&&now()<PS.frz)hold=true;
 ["L","R"].forEach(function(s){var q=SKS[s],b=B[s];q.S=b.S;
  JK.forEach(function(k){if(!hold)q.y[k]+=(b[k]-q.y[k])*tf;var w=JW[k]*PS.sp;for(var i=0;i<sub;i++){var a=w*w*(q.y[k]-q[k])-2*w*q.v[k];q.v[k]+=a*h;q[k]+=q.v[k]*h}});
  var D=PS.D[s]||0;if(D>.03){PS.pk[s]=Math.max(PS.pk[s],cl(1-pDist(q,b)/D,0,1));tot+=D;acc+=D*PS.pk[s]}});
 if(PS.k<1){PS.k=tot>0?acc/tot:1;if(PS.k>.975)PS.k=1}
 if(PS.prev==="body"){PS.tk=Math.min(1,(PS.tk||0)+dt/.28);PS.w=mj(PS.tk)}
 else PS.w=Math.max(PS.w,PS.k>=1?1:sstep(PS.lo,PS.hi,PS.k),PS.rel<1?sstep(0,1,PS.rel):0)}
function stepPose(dt,t){var sp=!!SPK||NQ.active,tn=now();PS.spk=(PS.spk||0)+((sp?1:0)-(PS.spk||0))*Math.min(1,dt*4);
 stepSkel(dt);
 if(PS.then&&PS.w>=1&&PS.k>=.4){var fin=PS.then;PS.then=null;goPose(fin,1)}
 var ready=PS.w>=1&&PS.k>=.8,steer=PS.w<.02&&PS.rel>=1&&PS.k<1&&PS.prev!=="body"&&PS.until===0&&PS.q.length>0;
 var big=cl(Math.max(PS.D.L||0,PS.D.R||0)/2,0,1);PS.bob=PS.k<1?Math.sin(Math.PI*PS.k)*big:0;
 /* a strong word while talking moves her on a little early (never before the pose has been seen) */
 if(sp&&ready&&!PS.q.length&&BEAT.v>.72&&tn>PS.until-.9&&tn-PS.ts>2)PS.until=tn;
 if(LEAVING){if((PS.cur===LEAVE_P&&!PS.then&&PS.w>=1&&PS.k>=.92)||tn-LEAVING.t>1.8){var lc=LEAVING.cb;LEAVING=null;leaveNow(lc)}}
 else if((ready||steer)&&tn>=PS.until){var nx=null,h=1;
  if(PS.q.length){var it=PS.q.shift();nx=it[0];h=it[1]}
  else if(sp){nx=pickTalk();h=2+Math.random()*1.4}
  else if(HB.think){nx="steeple";h=1.4}
  else if(PS.cur!=="clasp"&&PS.cur!=="down"){nx="clasp";h=1;PS.idleT=tn+14+Math.random()*10}
  else if(tn>PS.idleT){if(PS.idleT)nx=PS.cur==="clasp"?"down":"clasp";PS.idleT=tn+(PS.cur==="down"?5:14+Math.random()*10);h=1}
  if(nx&&nx!==PS.cur)goPose(nx);PS.until=tn+h+(PS.k<1?.45:0)}
 /* how alive the held pose is: joined hands calm down at once, open poses wake up gently */
 var at=AMP[PS.cur]!=null?AMP[PS.cur]:1;PS.amp+=(at-PS.amp)*Math.min(1,dt*(at<PS.amp?7:1.6));
 /* waving: the hand turns at the wrist, easing in and out */
 var wv=/^wave/.test(PS.cur)&&PS.k>.85;if(wv)PS.ws=PS.cur.slice(4);
 PS.wa+=((wv?1:0)-PS.wa)*Math.min(1,dt*(wv?5:7))}
/* ---------- GPU arm warping (falls back to a plain cross-fade if WebGL is unavailable) ----------
   Only the band where the arms live (y GY0..GY0+GH) is rendered on the GPU, in one pass per frame:
   sleeves behind -> torso -> hands in front, and during a hand-over both poses are mixed on the GPU too. */
var GLR=null,GY0=40,GH=520;
function initGL(){try{var c=mk(HW,GH),gl=c.getContext("webgl",{premultipliedAlpha:true,preserveDrawingBuffer:true,alpha:true,antialias:false,depth:false,stencil:false});if(!gl)return null;
 /* hand-over: both poses keep their full body while they swap, so nothing ever turns see-through */
 var fm="precision mediump float;uniform sampler2D ta;uniform sampler2D tb;uniform float w;varying vec2 v;void main(){vec4 A=texture2D(ta,v),B=texture2D(tb,v);"+
  "float aa=A.a*min(1.0,3.0-3.0*w),ba=B.a*min(1.0,3.0*w),al=1.0-(1.0-aa)*(1.0-ba),wa=aa*(1.0-w),wb=ba*w,s=wa+wb;"+
  "vec3 ca=A.rgb/max(A.a,0.0001),cb=B.rgb/max(B.a,0.0001);vec3 col=s>0.0001?(ca*wa+cb*wb)/s:vec3(0.0);gl_FragColor=vec4(col*al,al);}";
 var vs="attribute vec2 p;attribute vec2 u;uniform vec2 r;uniform float oy;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/r.x*2.0-1.0,1.0-(p.y-oy)/r.y*2.0,0.0,1.0);}";
 var fs="precision mediump float;uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=texture2D(t,v)*a;}";
 function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error("sh");return o}
 function prog(f){var o=gl.createProgram();gl.attachShader(o,sh(gl.VERTEX_SHADER,vs));gl.attachShader(o,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(o,0,"p");gl.bindAttribLocation(o,1,"u");gl.linkProgram(o);if(!gl.getProgramParameter(o,gl.LINK_STATUS))throw new Error("ln");return o}
 var pr=prog(fs),pm=prog(fm);
 gl.useProgram(pm);gl.uniform2f(gl.getUniformLocation(pm,"r"),HW,GH);gl.uniform1f(gl.getUniformLocation(pm,"oy"),GY0);gl.uniform1i(gl.getUniformLocation(pm,"ta"),0);gl.uniform1i(gl.getUniformLocation(pm,"tb"),1);
 gl.useProgram(pr);
 var R={c:c,gl:gl,pr:pr,pm:pm,uw:gl.getUniformLocation(pm,"w"),pp:0,pu:1,ua:gl.getUniformLocation(pr,"a"),bp:gl.createBuffer(),bu:gl.createBuffer(),bi:gl.createBuffer(),qp:gl.createBuffer(),qu:gl.createBuffer(),qf:gl.createBuffer()};
 gl.uniform2f(gl.getUniformLocation(pr,"r"),HW,GH);gl.uniform1f(gl.getUniformLocation(pr,"oy"),GY0);gl.uniform1i(gl.getUniformLocation(pr,"t"),0);gl.uniform1f(R.ua,1);gl.viewport(0,0,HW,GH);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.enableVertexAttribArray(R.pp);gl.enableVertexAttribArray(R.pu);
 function tex(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
 R.tex=tex;
 /* two off-screen targets for the hand-over mix */
 R.fb=[0,1].map(function(){var t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,HW,GH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t:t,f:f}});
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error("fb");gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 /* the torso band as a texture */
 var tc=mk(HW,GH);tc.getContext("2d").drawImage(TORSO,0,GY0,HW,GH,0,0,HW,GH);R.tt=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);
 var q=new Float32Array([0,GY0,HW,GY0,0,GY0+GH,HW,GY0,HW,GY0+GH,0,GY0+GH]);gl.bindBuffer(gl.ARRAY_BUFFER,R.qp);gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,R.qu);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,0,1,1,0,1]),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,R.qf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,1,1,1,0,0,1,1,1,0,0,0]),gl.STATIC_DRAW);
 c.addEventListener("webglcontextlost",function(e){e.preventDefault();GLR=null},false);
 return R}catch(e){return null}}
function segD(px,py,A,B){var dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy||1,t=cl(((px-A[0])*dx+(py-A[1])*dy)/L,0,1),x=A[0]+t*dx-px,y=A[1]+t*dy-py;return Math.sqrt(x*x+y*y)}
function mkMesh(o,sk,w0k){w0k=w0k||1;var gl=GLR.gl,w=o.i.naturalWidth||o.i.width,h=o.i.naturalHeight||o.i.height,CS=11,nx=Math.max(2,Math.ceil(w/CS)+1),ny=Math.max(2,Math.ceil(h/CS)+1),n=nx*ny;
 var src=new Float32Array(n*2),uv=new Float32Array(n*2),wt=new Float32Array(n*3),idx=new Uint16Array((nx-1)*(ny-1)*6),q=0;
 for(var j=0;j<ny;j++)for(var i=0;i<nx;i++){var v=j*nx+i,px=o.x+w*i/(nx-1),py=o.y+h*j/(ny-1);src[v*2]=px;src[v*2+1]=py;uv[v*2]=i/(nx-1);uv[v*2+1]=j/(ny-1);
  var s=0,ww=[0,0,0];for(var b=0;b<3;b++){var d=segD(px,py,sk[b],sk[b+1]);ww[b]=(b?1:w0k)/Math.pow(d+8,4);s+=ww[b]}for(b=0;b<3;b++)wt[v*3+b]=ww[b]/s}
 for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var a=j*nx+i;idx[q++]=a;idx[q++]=a+1;idx[q++]=a+nx;idx[q++]=a+1;idx[q++]=a+nx+1;idx[q++]=a+nx}
 var tx=GLR.tex();
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o.i);
 var ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 return {tx:tx,n:n,src:src,uv:uv,ub:ub,ib:ib,wt:wt,idx:idx,dst:new Float32Array(n*2)}}
function prepArms(){initPar();GLR=initGL();if(!GLR)return;try{Object.keys(PI).forEach(function(n){var p=PI[n];["L","R"].forEach(function(s){["b","f"].forEach(function(l){var o=p[s+l];if(o&&o.i.width)o.m=mkMesh(o,p.sk[s],l==="f"&&Math.abs(PAR[n][s].r2)>2.3?.03:1)})})})}catch(e){GLR=null}}
/* bone transform: rest bone (P0->P1) onto moving bone (Q0->Q1): rotate, and stretch only along the bone */
function boneM(P0,P1,Q0,Q1){var px=P1[0]-P0[0],py=P1[1]-P0[1],qx=Q1[0]-Q0[0],qy=Q1[1]-Q0[1],lp=Math.hypot(px,py)||1,lq=Math.hypot(qx,qy);
 var s=lp>14?cl(lq/lp,.6,1.7):1,ux=px/lp,uy=py/lp,an=Math.atan2(qy,qx)-Math.atan2(py,px),c=Math.cos(an),sn=Math.sin(an);
 var s00=s*ux*ux+uy*uy,s01=(s-1)*ux*uy,s11=s*uy*uy+ux*ux;
 var a=c*s00-sn*s01,b=c*s01-sn*s11,d=sn*s00+c*s01,e=sn*s01+c*s11;
 return [a,b,Q0[0]-a*P0[0]-b*P0[1],d,e,Q0[1]-d*P0[0]-e*P0[1]]}
function glQuad(tx,uvb,al){var R=GLR,gl=R.gl;gl.uniform1f(R.ua,al);gl.bindBuffer(gl.ARRAY_BUFFER,R.qp);gl.vertexAttribPointer(R.pp,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,uvb);gl.vertexAttribPointer(R.pu,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.drawArrays(gl.TRIANGLES,0,6);gl.uniform1f(R.ua,1)}
function glLayers(n,C,kind){var R=GLR,gl=R.gl,p=PI[n];
 ["L","R"].forEach(function(s){var o=p[s+kind];if(!o||!o.m)return;var m=o.m,rest=p.sk[s],Q=fromPar(C[s],s),M=[boneM(rest[0],rest[1],Q[0],Q[1]),boneM(rest[1],rest[2],Q[1],Q[2]),boneM(rest[2],rest[3],Q[2],Q[3])];
  /* near a joint the skin turns around that joint (by exactly the joint's own rotation) instead of being averaged,
     so elbows and wrists keep their thickness through big bends */
  var P0=PAR[n][s],mm=s==="L"?1:-1,d01=mm*(C[s].r2-P0.r2),d12=mm*(C[s].r3-P0.r3),E=Q[1],Wj=Q[2],src=m.src,wt=m.wt,dst=m.dst;
  for(var v=0;v<m.n;v++){var x=src[v*2],y=src[v*2+1],w0=wt[v*3],w1=wt[v*3+1],w2=wt[v*3+2],T=M[0],ax=T[0]*x+T[1]*y+T[2],ay=T[3]*x+T[4]*y+T[5],bx,by;
   var t1=w0+w1>1e-6?w1/(w0+w1):1;
   if(t1>.002){T=M[1];bx=T[0]*x+T[1]*y+T[2];by=T[3]*x+T[4]*y+T[5];if(t1>.998){ax=bx;ay=by}else{arc(ax,ay,bx,by,t1,E,d01);ax=AX;ay=AY}}
   if(w2>.002){T=M[2];bx=T[0]*x+T[1]*y+T[2];by=T[3]*x+T[4]*y+T[5];if(w2>.998){ax=bx;ay=by}else{arc(ax,ay,bx,by,w2,Wj,d12);ax=AX;ay=AY}}
   dst[v*2]=ax;dst[v*2+1]=ay}
  gl.bindBuffer(gl.ARRAY_BUFFER,R.bp);gl.bufferData(gl.ARRAY_BUFFER,m.dst,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(R.pp,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.vertexAttribPointer(R.pu,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.tx);gl.drawElements(gl.TRIANGLES,m.idx.length,gl.UNSIGNED_SHORT,0)})}
var AX=0,AY=0;
function arc(ax,ay,bx,by,t,J,ref){var ux=ax-J[0],uy=ay-J[1],vx=bx-J[0],vy=by-J[1],ra=Math.sqrt(ux*ux+uy*uy),rb=Math.sqrt(vx*vx+vy*vy);
 if(ra<.6||rb<.6){AX=ax+(bx-ax)*t;AY=ay+(by-ay)*t;return}
 var a=Math.atan2(uy,ux),d=Math.atan2(vy,vx)-a;d+=TAU*Math.round((ref-d)/TAU);var an=a+d*t,r=ra+(rb-ra)*t;AX=J[0]+Math.cos(an)*r;AY=J[1]+Math.sin(an)*r}
/* one complete upper figure on the GPU: pose n bent onto skeleton C (sleeves behind, torso, hands in front) */
function glFigure(n,C){var gl=GLR.gl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);glLayers(n,C,"b");glQuad(GLR.tt,GLR.qu,1);glLayers(n,C,"f")}
/* ---- live video body: a real filmed Saqr (idle breathing + natural blinks, and a speaking take with
   natural hand gestures). Both takes start and end on the clasped pose, so they join seamlessly.
   Chrome/Edge/Firefox play a transparent WebM; Safari gets a colour+alpha stacked MP4 keyed here. ---- */
var VS=(function(){
 var ua=navigator.userAgent,safari=/^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua),tv=document.createElement("video");
 var webm=!safari&&!!tv.canPlayType('video/webm; codecs="vp9"'),failed=false,V={},ok={},cur="idle",prev=null,k=1,talking=false,fromBody=0;
 var KS=null,ks=null,KC=null,kc=null,kt={},KD=null;
 function mkv(n){var v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");
  v.preload="auto";v.loop=n==="idle";v.src="assets/video/saqr-"+n+(webm?".webm":"-stack.mp4")+"?v=2";
  v.addEventListener("loadeddata",function(){ok[n]=true});v.addEventListener("error",function(){if(n==="idle")failed=true});
  if(n==="talk")v.addEventListener("ended",function(){if(talking){v.currentTime=0;play(v)}else if(cur==="talk")sw("idle")});
  v.load();return v}
 function play(v){try{var p=v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
 function sw(n){if(n===cur)return;prev=cur;cur=n;k=0;var v=V[n];if(n==="talk"){try{v.currentTime=0}catch(e){}}play(v)}
 if(!reduced){V.idle=mkv("idle");V.talk=mkv("talk")}
 function frame(n){var v=V[n];if(webm)return v;
  if(!KS){KS=mk(HW,HH*2);ks=KS.getContext("2d",{willReadFrequently:true});KC={};}
  var c=KC[n]||(KC[n]=mk(HW,HH)),t=v.currentTime;if(kt[n]===t)return c;kt[n]=t;
  try{ks.drawImage(v,0,0,HW,HH*2);var a=ks.getImageData(0,0,HW,HH*2),d=a.data,o=ks.createImageData(HW,HH),q=o.data,N=HW*HH*4;
   for(var i=0;i<N;i+=4){var al=d[N+i+1],m=al?255/al:0;q[i]=Math.min(255,d[i]*m);q[i+1]=Math.min(255,d[i+1]*m);q[i+2]=Math.min(255,d[i+2]*m);q[i+3]=al}
   c.getContext("2d").putImageData(o,0,0)}catch(e){failed=true}return c}
 return {
  ready:function(){return !reduced&&!failed&&ok.idle&&V.idle.readyState>=2},
  start:function(){if(reduced)return;play(V.idle)},
  stop:function(){if(reduced)return;try{V.idle.pause();V.talk.pause()}catch(e){}cur="idle";prev=null;k=1;talking=false},
  enterOn:function(){fromBody=1;if(!reduced){try{V.idle.currentTime=0}catch(e){}play(V.idle)}},
  step:function(isTalking){var tn=performance.now()/1000,dt=Math.min(.25,Math.max(0,tn-(this.lt||tn)));this.lt=tn;talking=isTalking&&!!ok.talk;if(talking&&cur!=="talk")sw("talk");
   var v=V[cur];if(v.paused)play(v);if(prev&&k<1){k=Math.min(1,k+dt/.32);if(k>=1){var pv=V[prev];if(prev==="talk")try{pv.pause()}catch(e){};prev=null}}
   fromBody=Math.max(0,fromBody-dt/.45)},
  draw:function(x){var a=frame(cur);if(failed)return false;
   var under=prev&&k<1?frame(prev):(fromBody>0?IM.body:null),w=prev&&k<1?k:1-fromBody;
   if(under&&w<1){x.globalAlpha=1-w;x.drawImage(under,0,0,HW,HH);x.globalCompositeOperation="lighter";x.globalAlpha=w;x.drawImage(a,0,0,HW,HH);x.globalCompositeOperation="source-over";x.globalAlpha=1}
   else x.drawImage(a,0,0,HW,HH);return true}}})();
var VSON=false;
var ANYPOSE=false,EYEC=new Image();EYEC.src=IMG.eyesClosed||"";
function poseOK(n){var p=PI[n];return !!(p&&p.ok)}
function drawStatic(x,n){if(n==="body"||!poseOK(n)){x.drawImage(IM.body,0,0,HW,HH);return}var p=PI[n];
 ["Lb","Rb"].forEach(function(k){var o=p[k];if(o)x.drawImage(o.i,o.x,o.y)});x.drawImage(TORSO,0,0);["Lf","Rf"].forEach(function(k){var o=p[k];if(o)x.drawImage(o.i,o.x,o.y)})}
function glOK(){return GLR&&!GLR.gl.isContextLost()}
/* any full-figure picture -> the arm band as a texture (same orientation as the off-screen targets) */
function bandTex(key,src,keep){var R=GLR,gl=R.gl;if(keep&&R[key+"s"]===src)return R[key];
 var c=R.bc||(R.bc=mk(HW,GH)),x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation="source-over";x.clearRect(0,0,HW,GH);x.drawImage(src,0,-GY0,HW,HH);
 var t=R[key]||(R[key]=R.tex());gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 R[key+"s"]=keep?src:null;return t}
/* mix two band textures with the coverage-preserving shader straight onto the GL canvas */
function glMixTex(ta,tb,w){var R=GLR,gl=R.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.disable(gl.BLEND);gl.useProgram(R.pm);gl.uniform1f(R.uw,w);
 gl.bindBuffer(gl.ARRAY_BUFFER,R.qp);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,R.qf);gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tb);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.drawArrays(gl.TRIANGLES,0,6);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(R.pr);gl.enable(gl.BLEND)}
/* two whole pictures of her swap without ever turning see-through (the arm band is mixed on the GPU) */
function mixPhotos(f,A,B,w,keepA){f.globalAlpha=1;f.globalCompositeOperation="source-over";
 if(w<=0){f.drawImage(A,0,0,HW,HH);return}if(w>=1){f.drawImage(B,0,0,HW,HH);return}
 f.globalAlpha=1-w;f.drawImage(A,0,0,HW,HH);f.globalCompositeOperation="lighter";f.globalAlpha=w;f.drawImage(B,0,0,HW,HH);f.globalCompositeOperation="source-over";f.globalAlpha=1;
 if(glOK()){try{var ta=bandTex("ma",A,keepA),tb=bandTex("mb",B,false);glMixTex(ta,tb,w);f.clearRect(0,GY0,HW,GH);f.drawImage(GLR.c,0,GY0)}catch(e){}}}
/* the whole figure while she is on stage: a = previous pose, b = current pose, kk = hand-over (0..1) */
function drawFigOn(x,a,b,C,kk){
 if(!poseOK(b)){x.drawImage(IM.body,0,0,HW,HH);return}
 if(!glOK()||!PI[b]||(kk<1&&!poseOK(a)&&a!=="body")){if(kk>=1){drawStatic(x,b);return}
  [pa,pb].forEach(function(y){y.setTransform(1,0,0,1,0,0);y.globalAlpha=1;y.globalCompositeOperation="source-over";y.clearRect(0,0,HW,HH)});
  drawStatic(pa,a);drawStatic(pb,b);x.globalAlpha=1-kk;x.drawImage(PA,0,0);x.globalCompositeOperation="lighter";x.globalAlpha=kk;x.drawImage(PB,0,0);x.globalCompositeOperation="source-over";x.globalAlpha=1;return}
 var gl=GLR.gl;
 if(kk<1&&a==="body"){x.save();x.beginPath();x.rect(0,0,HW,GY0);x.rect(0,GY0+GH,HW,HH-GY0-GH);x.clip();
  x.globalAlpha=1-kk;x.drawImage(IM.body,0,0,HW,HH);x.globalCompositeOperation="lighter";x.globalAlpha=kk;x.drawImage(TORSO,0,0);x.restore()}
 else{x.drawImage(TORSO,0,0,HW,GY0,0,0,HW,GY0);x.drawImage(TORSO,0,GY0+GH,HW,HH-GY0-GH,0,GY0+GH,HW,HH-GY0-GH)}
 if(kk>=1){gl.bindFramebuffer(gl.FRAMEBUFFER,null);glFigure(b,C)}
 else if(a==="body"){gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.fb[1].f);glFigure(b,C);glMixTex(bandTex("bt",IM.body,true),GLR.fb[1].t,kk)}
 else{gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.fb[0].f);glFigure(a,C);gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.fb[1].f);glFigure(b,C);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  /* hand-over of the two poses, both already sitting on the same moving arm; coverage is kept solid */
  gl.disable(gl.BLEND);gl.useProgram(GLR.pm);gl.uniform1f(GLR.uw,kk);
  gl.bindBuffer(gl.ARRAY_BUFFER,GLR.qp);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,GLR.qf);gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,GLR.fb[1].t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GLR.fb[0].t);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(GLR.pr);gl.enable(gl.BLEND)}
 x.drawImage(GLR.c,0,GY0)}
function curSkel(t){if(!SKS)SKS=skFrom(PAR[PS.cur]);var C={};["L","R"].forEach(function(s){C[s]=livePar(SKS[s],s,t,PS.cur)});return C}
var PA,pa,PB,pb,SNAP,sn,SNAPON=0;

/* ---------- head, brows, blinks ---------- */
var blinkV=0,nextBlink=2;
function blinkNow(){if(blinkV<=0)blinkV=1}
function stepHead(dt,t){var H=HB,lt=0,tt=0,ny=0,sp=!!SPK||NQ.active;
 if(H.think){lt=.35*lookToContent()*-1;ny=-.9;tt=-.35}
 else if(H.listen>0){lt=panelSide()*.35;tt=.55;H.listen=Math.max(0,H.listen-dt*.25)}
 else if(sp){var n=GS.name,e=t-GS.t0;lt=(n==="present"&&e<3.4)?lookToContent()*.65:(n==="count"?lookToContent()*.25:0);lt+=Math.sin(t*.9)*.08;tt=Math.sin(t*.53)*.25+(GS.q?.35:0)}
 else if(t-PTR.t<1.8&&PTR.t>0){var r=cv.getBoundingClientRect();lt=cl((PTR.x-(r.left+r.width/2))/((window.innerWidth||1000)*.45),-1,1)*.75;ny=cl((PTR.y-(r.top+r.height*.2))/600,-1,1)*.4}
 else{if(t>idle.next){idle.next=t+5+Math.random()*6;idle.tg=(Math.random()<.5?-1:1)*(.45+Math.random()*.45);idle.until=t+1.3+Math.random()}
  if(t<idle.until)lt=idle.tg;if(t-H.scrollT<.8)ny=.35}
 H.lookV+=(38*(lt-H.look)-10*H.lookV)*dt;H.look+=H.lookV*dt;
 H.nodV+=(-90*H.nod-11*H.nodV)*dt;H.nod+=H.nodV*dt;H.nodBase=(H.nodBase||0)+(ny-(H.nodBase||0))*Math.min(1,dt*3);
 H.tiltV+=(30*(tt-H.tilt)-9*H.tiltV)*dt;H.tilt+=H.tiltV*dt;
 H.brow=Math.max(0,H.brow-dt*(SPK&&SPK.q?.25:.9));H.joy=Math.max(0,H.joy-dt*.8);BEAT.v=Math.max(0,BEAT.v-dt*3.2);
 if(t>nextBlink){blinkNow();nextBlink=t+2+Math.random()*3.6;if(Math.random()<.18)setTimeout(blinkNow,260)}
 var bdt=BLT?Math.min(.5,Math.max(0,t-BLT)):dt;BLT=t;blinkV=Math.max(0,blinkV-bdt*7.5)}
var BLT=0;
var idle={next:4,tg:0,until:0};
function panelSide(){var p=$("olh-panel").getBoundingClientRect(),r=cv.getBoundingClientRect();if(!p.width)return 0;return (p.left+p.width/2)<(r.left+r.width/2)?-1:1}

function stopSpeak(){stopNarration()}
/* chat answers: recorded voice when the answer is one of Saqr's own lines, otherwise live voice */
function speakReply(text,L,key){stopNarration();var g0=GS;
 if(key&&hasClip(key,L)&&canVoice()){gesture((LINES[key]||{}).g||"open",text);playClip(key,L).then(function(ok){if(ok)gesture("rest")});return}
 gesture(/\d/.test(text)?"count":"open",text);
 if(!canVoice()){setTimeout(function(){if(!SPK&&!NQ.active)gesture("rest")},3200);return}
 var arr=["present","talk","open","count","talk"],k=0,gi=setInterval(function(){if(SPK)gesture(arr[k++%arr.length],text)},3600);
 speakText(text,L).then(function(ok){clearInterval(gi);if(ok!==false||!SPK)gesture("rest")})}
function chatOpened(){stopNarration();hideBubble();HB.listen=1;
 if(mode==="on"&&canVoice()){gesture("open");speakText(LINES["x.chat"][lang],lang).then(function(ok){if(ok)gesture("rest")})}}

/* ---------- living guide: Saqr rises from the desert sand (canvas scene) ---------- */
var FACE=K.face,g=cv.getContext("2d"),vis=true,skinC="#D7BC8E",lidC="#5A3A30";
var CW=cv.width,CH=cv.height,HX=142,HY=52,HW=476,HH=900;
var IM={body:new Image(),push:new Image(),cape:new Image(),torso:new Image()},left=4;
/* ---- Saqr's gesture library: every pose has, per arm, the sleeve behind the shawl (b), the hand/forearm in front
   of it (f) and a skeleton (shoulder, elbow, wrist, fingertips). Her torso, shawl and face are never redrawn. ---- */
var PZ=window.__CN_JSON__["olh-poses"],PI={};
Object.keys(PZ).forEach(function(n){var r=PZ[n],o={sk:r.sk};["Lb","Lf","Rb","Rf"].forEach(function(k){if(!r[k])return;var i=new Image();left++;i.onload=onImg;i.onerror=onImg;i.src=r[k].d;o[k]={i:i,x:r[k].x,y:r[k].y}});PI[n]=o});
function onImg(){if(--left===0)start()}
IM.body.onload=IM.push.onload=IM.cape.onload=IM.torso.onload=onImg;IM.body.onerror=IM.push.onerror=IM.cape.onerror=IM.torso.onerror=onImg;IM.body.src=IMG.body;IM.push.src=IMG.push;IM.cape.src=IMG.cape;IM.torso.src=IMG.torso;
$("olh-fimg").src=IMG.face;$("olh-limg").src=IMG.face;
if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(cv);
function mk(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
function cl(x,a,b){return x<a?a:x>b?b:x}
function ease(x){x=cl(x,0,1);return 1-Math.pow(1-x,3)}
function inout(x){x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function sstep(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}
var FILTER=(function(){try{var c=mk(2,2).getContext("2d");c.filter="blur(2px)";return c.filter==="blur(2px)"}catch(e){return false}})();
var headC=null;
function makeHead(){headC=mk(130,160);var x=headC.getContext("2d");
 x.drawImage(IM.body,FACE.head[0],FACE.head[1],130,160,0,0,130,160);x.globalCompositeOperation="destination-in";
 var gr=x.createRadialGradient(65,70,30,65,70,78);gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(.72,"rgba(0,0,0,1)");gr.addColorStop(1,"rgba(0,0,0,0)");
 x.save();x.scale(1,1.12);x.fillStyle=gr;x.fillRect(0,0,130,160);x.restore();
 try{var c=mk(4,4);var y=c.getContext("2d");y.drawImage(IM.body,FACE.eyeL[0]-2,FACE.eyeL[1]-9,4,4,0,0,4,4);var p=y.getImageData(1,1,1,1).data;skinC="rgb("+p[0]+","+p[1]+","+p[2]+")"}catch(e){}}
/* ---- rig: Saqr's arms are cut from the "push" pose so they can swing from the shoulder ---- */
/* ---- rig v2: two bones per arm. Shoulder joint (rotation + light foreshortening) and a wrist joint, so the
   palm stays natural while the arm moves, waves come from the wrist and nothing is ever squashed into a stub. ---- */
var ARMDEF={L:{s:-1,pv:[141,182],hand:[-119,-7],wr:[30,222],hp:[[-6,116],[46,116],[46,206],[44,208],[16,234],[-6,236]],hx:[[-6,116],[48,116],[52,212],[24,248],[-6,248]],poly:[[0,96],[125,96],[148,146],[145,153],[144,160],[145,166],[140,172],[139,178],[138,184],[137,196],[137,214],[138,226],[140,232],[142,238],[144,244],[140,248],[128,262],[100,294],[70,312],[0,312]]},
            R:{s:1,pv:[343,184],hand:[111,-9],wr:[449,229],hp:[[430,116],[482,116],[482,248],[463,243],[434,213],[430,209]],hx:[[426,116],[482,116],[482,260],[458,260],[424,220]],poly:[[476,96],[356,96],[320,146],[328,154],[335,160],[338,166],[343,172],[347,178],[351,184],[354,190],[355,196],[351,202],[348,208],[346,214],[344,220],[342,226],[340,232],[337,238],[335,244],[333,248],[345,262],[396,298],[412,312],[476,312]]}};
var PHI0=2.14; /* ~123deg: hands together in front of her chest */
var TORSO,ARM={},ARMF={},HAND={},BR={},FIG=mk(HW,HH),f=FIG.getContext("2d"),RIGC=mk(HW,HH),rg=RIGC.getContext("2d");
PA=mk(HW,HH);pa=PA.getContext("2d");PB=mk(HW,HH);pb=PB.getContext("2d");SNAP=mk(HW,HH);sn=SNAP.getContext("2d");
function poly(x,pts){x.beginPath();pts.forEach(function(p,i){i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.closePath()}
function prepRig(){
 TORSO=mk(HW,HH);var t=TORSO.getContext("2d");t.drawImage(IM.push,0,0,HW,HH);t.globalCompositeOperation="destination-out";
 [[0,158,HW,HH],[0,0,120,158],[360,0,HW-360,158]].forEach(function(r){t.save();t.beginPath();t.rect(r[0],r[1],r[2],r[3]);t.clip();poly(t,ARMDEF.L.poly);t.fill();poly(t,ARMDEF.R.poly);t.fill();t.restore()});
 ["L","R"].forEach(function(k){var A=ARMDEF[k];
  var c=mk(HW,HH),x=c.getContext("2d");x.save();poly(x,A.poly);x.clip();x.drawImage(IM.push,0,0,HW,HH);x.restore();x.globalCompositeOperation="destination-out";var sg=x.createLinearGradient(0,132,0,170);sg.addColorStop(0,"rgba(0,0,0,1)");sg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=sg;x.fillRect(0,0,HW,170);x.fillStyle="#000000";poly(x,A.hp);x.fill();x.globalCompositeOperation="source-over";ARM[k]=c;
  var hc=mk(HW,HH),hx=hc.getContext("2d");hx.save();poly(hx,A.hx);hx.clip();hx.drawImage(IM.push,0,0,HW,HH);hx.restore();HAND[k]=hc;
  /* feathered copy for when the arm crosses in front of her chest */
  var c2=mk(HW,HH),y=c2.getContext("2d");y.drawImage(c,0,0);y.globalCompositeOperation="destination-out";
  var x0=A.s<0?140:338,x1=A.s<0?112:368,gr=y.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(1,"rgba(0,0,0,0)");
  y.fillStyle=gr;y.fillRect(Math.min(x0,x1)-30,0,Math.abs(x1-x0)+60,HH);ARMF[k]=c2});
  if(IM.torso&&IM.torso.width){TORSO=mk(HW,HH);TORSO.getContext("2d").drawImage(IM.torso,0,0,HW,HH)}
}
/* ===================================================================================
   BEDOUIN ARRIVAL ENGINE · «رمال وسدو» (sand & Sadu)
   Entrance: a desert wind carries sand across the stage, a tent pole appears and two hand-woven Sadu
   tent flaps (بيت الشعر) unroll and close in front of him. Firelight glows through the seam, the flaps
   draw apart while the sand spirals up into Saqr's silhouette and he materialises from the ground up;
   then the flaps roll back up to the pole and vanish.
   Exit: the wind lifts him away grain by grain, the tent flaps fall closed behind him and roll away.
   =================================================================================== */
var SADU=null,SADU_W=240,SADU_H=880,POLE_Y=34,GRAINS=[],DUST=[],SAMP=null,
    FX={pole:0,drop:0,open:0,glow:0,wind:0,form:0,rv:0,blow:-1,sway:0};
function makeSadu(){var w=SADU_W,h=SADU_H,c=mk(w,h),x=c.getContext("2d"),K0="#15100C",RD="#9B1B25",RD2="#7A1019",WH="#EFE4CF",OC="#C27C2C",GD="#D2A24E";
 x.fillStyle=K0;x.fillRect(0,0,w,h);
 function st(x0,ww,col){x.fillStyle=col;x.fillRect(x0,0,ww,h)}
 function teeth(x0,ww,a,b,step){for(var y=0;y<h;y+=step){x.fillStyle=((y/step)|0)%2?a:b;x.fillRect(x0,y,ww,step)}}
 /* outer selvedge stripes */
 st(0,10,K0);st(10,6,WH);st(16,6,RD);st(22,4,K0);teeth(26,8,WH,K0,8);st(34,3,K0);
 /* main red panel with "eye" diamonds (عين) and "teeth" triangles (ضروس) */
 var p0=37,pw=96;st(p0,pw,RD);
 for(var y=0;y<h;y+=58){var cx=p0+pw/2,cy=y+29;
  x.fillStyle=WH;x.beginPath();x.moveTo(cx,cy-24);x.lineTo(cx+22,cy);x.lineTo(cx,cy+24);x.lineTo(cx-22,cy);x.closePath();x.fill();
  x.fillStyle=K0;x.beginPath();x.moveTo(cx,cy-17);x.lineTo(cx+15,cy);x.lineTo(cx,cy+17);x.lineTo(cx-15,cy);x.closePath();x.fill();
  x.fillStyle=GD;x.beginPath();x.moveTo(cx,cy-7);x.lineTo(cx+6,cy);x.lineTo(cx,cy+7);x.lineTo(cx-6,cy);x.closePath();x.fill();
  x.fillStyle=WH;for(var k=0;k<2;k++){var yy=y+k*29;x.beginPath();x.moveTo(p0,yy);x.lineTo(p0+11,yy+7);x.lineTo(p0,yy+14);x.fill();x.beginPath();x.moveTo(p0+pw,yy+14);x.lineTo(p0+pw-11,yy+21);x.lineTo(p0+pw,yy+28);x.fill()}}
 st(p0+pw,4,K0);st(p0+pw+4,5,OC);st(p0+pw+9,4,K0);
 /* black panel with a white zig-zag (shajarah) and red dots */
 var q0=p0+pw+13,qw=62;st(q0,qw,K0);x.strokeStyle=WH;x.lineWidth=4;x.beginPath();for(var y2=0;y2<=h;y2+=22){var xx=q0+((y2/22)%2?qw-14:14);y2?x.lineTo(xx,y2):x.moveTo(xx,y2)}x.stroke();
 x.fillStyle=RD;for(var y3=11;y3<h;y3+=44){x.fillRect(q0+qw/2-4,y3-4,8,8)}
 st(q0+qw,4,WH);st(q0+qw+4,6,RD2);teeth(q0+qw+10,8,K0,WH,8);st(q0+qw+18,w-(q0+qw+18),K0);
 /* woven texture: weft lines and fibre noise */
 x.globalAlpha=.10;x.fillStyle="#000000";for(var y4=0;y4<h;y4+=3)x.fillRect(0,y4,w,1);
 x.globalAlpha=.06;x.fillStyle="#FFFFFF";for(var i=0;i<900;i++)x.fillRect(Math.random()*w,Math.random()*h,1,2+Math.random()*4);
 x.globalAlpha=1;SADU=c}
/* the full figure (cape + body) is the sand "mould" the grains fly into */
function sampleGrains(src,n){var out=[];try{var c=mk(HW,HH),x=c.getContext("2d");x.drawImage(src,0,0,HW,HH);var d=x.getImageData(0,0,HW,HH).data,tries=0;
 while(out.length<n&&tries<n*40){tries++;var px=(Math.random()*HW)|0,py=(Math.random()*HH)|0,i=(py*HW+px)*4;if(d[i+3]<200)continue;
  out.push({x:px,y:py,r:d[i],g:d[i+1],b:d[i+2]})}}catch(e){}return out}
function fullFigure(fig){var c=mk(HW,HH),x=c.getContext("2d");if(IM.cape&&IM.cape.width)x.drawImage(IM.cape,0,0,HW,HH);x.drawImage(fig,0,0,HW,HH);return c}
function seedEnter(){var pts=SAMP||(SAMP=sampleGrains(fullFigure(IM.body),reduced?0:(window.OLGA_GOV&&OLGA_GOV.mob?900:1500)));
 GRAINS=pts.map(function(p){var a=Math.random()*6.283,r=220+Math.random()*260;
  return {tx:HX+p.x,ty:HY+p.y,sx:CW/2+Math.cos(a)*r,sy:HY+HH-30+Math.sin(a)*r*.32,sp:(Math.random()<.5?-1:1)*(3+Math.random()*3),
   dl:(1-p.y/HH)*.5+Math.random()*.25,c:[p.r,p.g,p.b],s:1+Math.random()*1.3,k:0,free:0}})}
function seedLeave(src){var pts=sampleGrains(fullFigure(src),window.OLGA_GOV&&OLGA_GOV.mob?900:1500);
 GRAINS=pts.map(function(p){return {x:HX+p.x,y:HY+p.y,u:p.x/HW,j:Math.random(),vx:0,vy:0,c:[p.r,p.g,p.b],s:1+Math.random()*1.2,a:1,free:0,ph:Math.random()*6.283}})}
var SANDC=[[217,185,138],[201,163,107],[232,211,168],[184,140,84]];
function dustOne(front){var c=SANDC[(Math.random()*4)|0];DUST.push({x:CW+20+Math.random()*80,y:HY+120+Math.random()*(HH-100),vx:-(300+Math.random()*320),vy:-20+Math.random()*30,
 s:front?1.4+Math.random()*2.2:.8+Math.random()*1.4,a:front?.55+Math.random()*.35:.35+Math.random()*.3,c:c,ph:Math.random()*6.283,f:front?1:0,life:0})}
function stepFx(dt,t,e){var n=FX.wind*dt*(window.OLGA_GOV&&OLGA_GOV.mob?220:420);while(n>0){if(Math.random()<n)dustOne(Math.random()<.35);n-=1}
 DUST=DUST.filter(function(d){d.life+=dt;d.vy+=Math.sin(t*3+d.ph)*30*dt;d.x+=d.vx*dt;d.y+=d.vy*dt+Math.sin(t*5+d.ph)*.4;return d.x>-30&&d.life<4});
 if(mode==="in"){GRAINS.forEach(function(gr){gr.k=inout((e-1.05-gr.dl)/1.05)})}
 else if(mode==="out"&&FX.blow>=0){var thr=blowThr();GRAINS.forEach(function(gr){
  if(!gr.free&&gr.u+gr.j*.06>thr){gr.free=1;gr.vx=-(90+Math.random()*220);gr.vy=-(30+Math.random()*110)}
  if(gr.free){gr.vx-=160*dt;gr.vy+=(Math.sin(t*4+gr.ph)*60-12)*dt;gr.x+=gr.vx*dt;gr.y+=gr.vy*dt;gr.a=Math.max(0,gr.a-dt*.85)}})}}
function blowThr(){return 1.08-FX.blow*1.2}
function revealLine(){return HH-FX.rv*(HH+140)}
function drawDust(front){if(!DUST.length)return;DUST.forEach(function(d){if(d.f!==(front?1:0))return;g.globalAlpha=d.a*Math.min(1,d.life*4);g.fillStyle="rgb("+d.c[0]+","+d.c[1]+","+d.c[2]+")";g.fillRect(d.x,d.y,d.s*2.6,d.s*.7)});g.globalAlpha=1}
function drawGrains(){if(!GRAINS.length)return;var i,gr,L=GRAINS.length;
 if(mode==="in"){var lw=HY+revealLine();for(i=0;i<L;i++){gr=GRAINS[i];if(gr.k<=0)continue;var k=gr.k,u=1-k,ang=u*gr.sp,dx=(gr.sx-gr.tx)*u,dy=(gr.sy-gr.ty)*u,ca=Math.cos(ang),sa=Math.sin(ang);
   var x=gr.tx+dx*ca-dy*sa,y=gr.ty+dx*sa+dy*ca,a=.95*(gr.ty<lw+60?1:Math.max(0,1-(gr.ty-lw-60)/60));
   if(a<=.02)continue;var m=sstep(.86,1,k),sc=SANDC[i&3];g.globalAlpha=a;g.fillStyle="rgb("+((sc[0]+(gr.c[0]-sc[0])*m)|0)+","+((sc[1]+(gr.c[1]-sc[1])*m)|0)+","+((sc[2]+(gr.c[2]-sc[2])*m)|0)+")";g.fillRect(x,y,gr.s*2,gr.s*2)}}
 else if(mode==="out"){for(i=0;i<L;i++){gr=GRAINS[i];if(!gr.free||gr.a<=.02)continue;var mm=1-gr.a,sc2=SANDC[i&3];g.globalAlpha=gr.a;
   g.fillStyle="rgb("+((gr.c[0]+(sc2[0]-gr.c[0])*mm)|0)+","+((gr.c[1]+(sc2[1]-gr.c[1])*mm)|0)+","+((gr.c[2]+(sc2[2]-gr.c[2])*mm)|0)+")";g.fillRect(gr.x,gr.y,gr.s*1.7,gr.s*1.4)}}
 g.globalAlpha=1}
/* warm firelight from inside the tent */
function drawGlow(){if(FX.glow<=.01)return;var cx=CW/2,cy=HY+HH*.55,gr=g.createRadialGradient(cx,cy,10,cx,cy,CW*.55);
 gr.addColorStop(0,"rgba(255,176,84,"+(.55*FX.glow).toFixed(3)+")");gr.addColorStop(.45,"rgba(214,120,48,"+(.25*FX.glow).toFixed(3)+")");gr.addColorStop(1,"rgba(120,50,20,0)");g.fillStyle=gr;g.fillRect(0,0,CW,CH)}
/* tent pole + the two Sadu flaps: they unroll (drop), close, gather to the sides (open) and roll back up */
function drawTent(t){if(FX.pole<=.01||!SADU)return;var top=POLE_Y+10,full=CH-top-6,hgt=full*FX.drop,cx=CW/2,fw=CW*.5-30,N=24;
 g.save();g.globalAlpha=FX.pole;
 if(hgt>2){[-1,1].forEach(function(s){var gath=1-.84*FX.open,vis=fw*gath,sway=(Math.sin(t*1.7+(s>0?1.3:0))*.035+FX.sway*s*.06)*(1-FX.open*.6);
   g.save();g.translate(s<0?cx-fw:cx+fw,top);g.transform(1,0,sway,1,0,0);
   var sh=SADU_H*FX.drop,sy=SADU_H-sh;
   for(var i=0;i<N;i++){var u0=i/N,sx=u0*SADU_W,sw=SADU_W/N,dw=vis/N,dx=s<0?i*dw:-(i+1)*dw;
    if(s>0)sx=SADU_W-(i+1)*sw;
    g.drawImage(SADU,sx,sy,sw+.6,sh,dx,0,dw+.8,hgt);
    var pl=FX.open*(.18+.22*Math.abs(Math.sin(i*1.9)));if(pl>.02){g.fillStyle="rgba(0,0,0,"+pl.toFixed(3)+")";g.fillRect(dx,0,dw+.8,hgt)}}
   /* fringe / tassels */
   if(FX.drop>.98){g.strokeStyle="#EFE4CF";g.lineWidth=1.6;for(var j=0;j<14;j++){var fx=s<0?(j+.5)*vis/14:-(j+.5)*vis/14;g.strokeStyle=j%2?"#9B1B25":"#EFE4CF";g.beginPath();g.moveTo(fx,hgt);g.lineTo(fx+Math.sin(t*3+j)*2,hgt+10);g.stroke()}}
   /* the rolled-up bundle while it unrolls */
   if(FX.drop<.99){var rw=vis,rx=s<0?0:-rw,rg2=g.createLinearGradient(0,hgt-9,0,hgt+9);rg2.addColorStop(0,"#3A2216");rg2.addColorStop(.5,"#9B1B25");rg2.addColorStop(1,"#1A100A");g.fillStyle=rg2;g.fillRect(rx,hgt-9,rw,18)}
   g.restore()});
  /* light leaking through the seam while the flaps are closed */
  var seam=FX.glow*(1-FX.open);if(seam>.02){var sg=g.createLinearGradient(cx-22,0,cx+22,0);sg.addColorStop(0,"rgba(255,190,100,0)");sg.addColorStop(.5,"rgba(255,200,120,"+(.8*seam).toFixed(3)+")");sg.addColorStop(1,"rgba(255,190,100,0)");g.fillStyle=sg;g.fillRect(cx-22,top,44,hgt)}}
 /* pole: dark wood with rope bindings */
 var pg=g.createLinearGradient(0,POLE_Y,0,POLE_Y+12);pg.addColorStop(0,"#6B4526");pg.addColorStop(.5,"#3E2615");pg.addColorStop(1,"#22140A");g.fillStyle=pg;g.fillRect(24,POLE_Y,CW-48,12);
 g.fillStyle="#C9A15A";[60,CW/2-6,CW-72].forEach(function(px){g.fillRect(px,POLE_Y-2,12,16)});
 g.restore()}
/* ---- timeline state ---- */
var mode="off",mT=0,doneCb=null,guideReady=false,pendingB=null,revealedAt=0;
var t0=0,scripted={};
var ST={pose:0,phi:PHI0,lift:.16,d:0,pres:0,trem:0};
var ENTER_END=4.3,LEAVE_END=3.0;
function start(){Object.keys(PI).forEach(function(n){var p=PI[n],ks=["Lb","Lf","Rb","Rf"].filter(function(k){return p[k]});p.ok=ks.length>0&&ks.every(function(k){return p[k].i.naturalWidth>0});if(p.ok)ANYPOSE=true});makeHead();sampleSkin();prepRig();prepArms();makeSadu();requestAnimationFrame(loop);
 if(reduced){mode="on";ST.pose=0;ST.d=0;ST.pres=1;guideReady=true;setTimeout(tourKick,600);return}
 var waited=0;(function w(){if(document.documentElement.classList.contains("ready")||waited>9000)setTimeout(enter,900);else{waited+=150;setTimeout(w,150)}})()}
function enter(){LEAVING=null;root.classList.remove("is-leaving");if(reduced){mode="on";ST.pose=0;ST.d=0;ST.pres=1;flushBubble();setTimeout(tourKick,400);return}
 mode="in";mT=now();scripted={};HB.look=0;RIG.w=0;DUST=[];seedEnter();FX.blow=-1;
 ST.pose=0;ST.phi=PHI0;ST.lift=.16;ST.d=0;ST.pres=0;guideReady=false}
var LEAVING=null,LEAVE_P="heartR";
function leave(cb){if(mode==="out"||LEAVING)return;
 if(mode==="on"&&!reduced&&!VSON&&glOK()&&PAR[LEAVE_P]&&!(PS.cur===LEAVE_P&&!PS.then&&PS.w>=1&&PS.k>=.92)){
  LEAVING={cb:cb,t:now()};stopNarration();hideBubble();PS.q=[];PS.until=0;goPose(LEAVE_P);return}
 leaveNow(cb)}
function leaveNow(cb){if(mode==="out")return;LEAVING=null;SNAPON=0;if(mode==="on"&&SNAP){sn.setTransform(1,0,0,1,0,0);sn.globalAlpha=1;sn.globalCompositeOperation="source-over";sn.clearRect(0,0,HW,HH);if(!(VSON&&VS.draw(sn)))drawFigOn(sn,PS.cur,PS.cur,PS.C,1);SNAPON=1}doneCb=cb||null;stopNarration();hideBubble();root.classList.add("is-leaving");
 if(reduced){finishLeave();return}
 mode="out";mT=now();scripted={};guideReady=false;ST.pose=0;FX.blow=0;seedLeave(SNAPON?SNAP:IM.body);
 setTimeout(function(){if(mode==="out"&&now()-mT>LEAVE_END)finishLeave()},(LEAVE_END+.6)*1000)}
function finishLeave(){mode="off";VS.stop();ST.pres=0;GRAINS=[];FX.pole=0;FX.drop=0;FX.glow=0;FX.wind=0;root.classList.remove("is-leaving");var c=doneCb;doneCb=null;if(c)c()}
function flushBubble(){guideReady=true;if(pendingB){var p=pendingB;pendingB=null;showBubble(p[0],p[1],p[2],p[3])}}
window.__olhEnter=enter;window.__olhLeave=leave;
/* choreography of the entrance / exit */
function choreo(e){var S=ST;S.pose=0;S.d=0;S.trem=0;
 if(mode==="in"){
  FX.wind=sstep(0,.4,e)*(1-sstep(2.6,3.6,e));
  FX.pole=sstep(0,.3,e)*(1-sstep(3.7,4.2,e));
  FX.drop=e<3.05?inout((e-.05)/.6):1-inout((e-3.05)/.65);
  FX.glow=sstep(.55,1.0,e)*(1-sstep(2.0,2.9,e));
  FX.open=inout((e-1.0)/1.0);FX.sway=Math.sin(Math.min(1,Math.max(0,(e-1)/1))*Math.PI)*.8;
  FX.rv=inout((e-1.95)/.95);S.pres=FX.rv>0?1:0;
  if(e>2.95&&!guideReady){revealedAt=e;flushBubble()}
 }else if(mode==="out"){
  FX.wind=sstep(0,.3,e)*(1-sstep(2.2,2.9,e));
  FX.blow=inout((e-.1)/1.45);S.pres=FX.blow<1?1:0;
  FX.pole=sstep(.8,1.1,e)*(1-sstep(2.55,2.95,e));
  FX.drop=e<2.0?inout((e-.95)/.6):1-inout((e-2.0)/.6);
  FX.open=0;FX.sway=0;FX.glow=sstep(1.0,1.4,e)*(1-sstep(1.7,2.3,e))*.7;
 }else if(mode==="on"){S.pres=1;FX.pole=0;FX.drop=0;FX.glow=0;FX.wind=0}
 else{S.pres=0}}
function figToWorld(x,y,S){return [HX+x,HY+y]}
function armXf(k){var A=ARMDEF[k],a=AR[k],c0=Math.cos(a.phi),c=(c0<0?-1:1)*Math.max(.2,Math.abs(c0)),l=a.lift,rot=A.s<0?l:-l;var hx=A.hand[0]*c,hy=A.hand[1];
 /* wrist: counter-rotates the palm so it stays upright, plus the gesture's own tilt (and the wave) */
 var wr=(c>0?-rot*.8:0)+(mode==="on"?A.s*((a.ht||0)+(a.o||0)):0);
 return {c:c,rot:rot,wr:wr,hand:[A.pv[0]+Math.cos(rot)*hx-Math.sin(rot)*hy,A.pv[1]+Math.sin(rot)*hx+Math.cos(rot)*hy]}}

/* ===================================================================================
   FACE: lips (jaw drop + lip spread/round + teeth + tongue), eyelids, eyebrows, head motion.
   All of it works on the figure canvas in photo coordinates, so it follows every pose.
   =================================================================================== */
var MO={x:FACE.mouth[0],y:FACE.mouth[1]},MS=mk(64,48),ms=MS.getContext("2d"),HDC=mk(130,160),hd=HDC.getContext("2d"),HMASK=null,BRW=mk(64,14),bw=BRW.getContext("2d");
function makeHeadMask(){HMASK=mk(130,160);var x=HMASK.getContext("2d");x.save();x.translate(65,74);x.scale(1,1.18);
 var gr=x.createRadialGradient(0,0,40,0,0,62);gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(-65,-74,130,160);x.restore()}
function sampleSkin(){try{var c=mk(24,8),y=c.getContext("2d"),q=FACE.eyeL;y.drawImage(IM.body,q[0]-6,q[1]+6,12,4,0,0,12,4);q=FACE.eyeR;y.drawImage(IM.body,q[0]-6,q[1]+6,12,4,12,0,12,4);
 var p=y.getImageData(0,0,24,4).data,r=0,gg=0,bb=0,n=0;for(var i=0;i<p.length;i+=4){if(p[i+3]<200)continue;r+=p[i];gg+=p[i+1];bb+=p[i+2];n++}
 if(n){r/=n;gg/=n;bb/=n;skinC="rgb("+Math.round(r*.93)+","+Math.round(gg*.88)+","+Math.round(bb*.86)+")";lidC="rgba("+Math.round(r*.35)+","+Math.round(gg*.25)+","+Math.round(bb*.22)+",.9)"}}catch(e){}}
function lens(dx,hw){var u=dx/hw;return u*u>=1?0:Math.pow(1-u*u,.55)}
function drawMouth(o,w){if(o<.03&&Math.abs(w-.5)<.04)return;
 var X0=Math.round(MO.x)-32,Y0=Math.round(MO.y)-14,y0=MO.y-Y0;ms.clearRect(0,0,64,48);ms.drawImage(FIG,X0,Y0,64,48,0,0,64,48);
 var open=o*5.6,sx=1+(w-.5)*.3,hwL=15.5*sx,cx=MO.x-X0,dx,i;
 f.save();
 /* chin + jaw (drops a little less than the lower lip) */
 for(i=-26;i<=26;i++){var sC=open*.55*Math.pow(Math.cos(Math.PI/2*Math.min(1,Math.abs(i)/27)),2);if(sC<.05)continue;
  f.drawImage(MS,cx+i,y0+6,1,24,X0+cx+i,Y0+y0+6+sC,1,24)}
 /* mouth interior */
 if(open>.35){var hwI=hwL*.86;for(i=-Math.ceil(hwI);i<=Math.ceil(hwI);i++){var h=open*lens(i,hwI);if(h<.3)continue;var x=X0+cx+i,y=Y0+y0-.4;
   f.fillStyle="#2A0C0E";f.fillRect(x,y,1,h+.6);
   if(open>1.3&&Math.abs(i)<hwI*.72){f.fillStyle="rgba(245,238,227,.92)";f.fillRect(x,y,1,Math.min(1.7,h*.34))}
   if(open>3&&Math.abs(i)<hwI*.55){f.fillStyle="rgba(170,74,78,.75)";var th=h*.3;f.fillRect(x,y+h+.6-th,1,th)}}}
 /* lips: lower lip rides on the jaw, both lips stretch (wide) or pucker (round) */
 for(i=-21;i<=21;i++){var tap=1-sstep(13,21,Math.abs(i)),sxx=1+(sx-1)*tap,src=cx+i/sxx,sL=open*lens(i,hwL);
  f.drawImage(MS,src,y0,1,7,X0+cx+i,Y0+y0+sL,1,7);
  f.drawImage(MS,src,y0-7,1,7,X0+cx+i,Y0+y0-7,1,7)}
 f.restore()}
function drawLids(lid){if(lid<=.05)return;if(EYEC.naturalWidth){var ec=EYEM||(EYEM=mkEyeMask());var ex=ec.getContext("2d");ex.globalCompositeOperation="source-over";ex.clearRect(0,0,80,24);ex.drawImage(EYEC,0,0);ex.globalCompositeOperation="destination-in";ex.drawImage(EYEK,0,0);f.save();f.globalAlpha=Math.min(1,lid*1.15);f.drawImage(ec,198,54);f.restore();return}[FACE.eyeL,FACE.eyeR].forEach(function(q){var rx=FACE.ew/2+1.7,top=q[1]-FACE.eh*.62-1.2,bot=top+(FACE.eh*1.24+1.4)*lid;
 f.save();f.fillStyle=skinC;f.shadowColor=skinC;f.shadowBlur=2.2;f.beginPath();f.moveTo(q[0]-rx,q[1]-1);
 f.quadraticCurveTo(q[0]-rx*.2,top-2.2,q[0]+rx,q[1]-1.2);f.lineTo(q[0]+rx,Math.min(bot,q[1]+FACE.eh*.6));
 f.quadraticCurveTo(q[0],bot+FACE.eh*.38*lid,q[0]-rx,Math.min(bot,q[1]+FACE.eh*.6));f.closePath();f.fill();f.shadowBlur=0;
 if(lid>.45){f.globalAlpha=Math.min(1,(lid-.45)*2.2);f.strokeStyle=lidC;f.lineWidth=1.05;f.lineCap="round";f.beginPath();var yb=Math.min(bot,q[1]+FACE.eh*.6);
  f.moveTo(q[0]-rx+1.2,yb-.3);f.quadraticCurveTo(q[0],yb+FACE.eh*.38*lid-.2,q[0]+rx-1.2,yb-.3);f.stroke()}f.restore()})}
var EYEM=null,EYEK=null;function mkEyeMask(){EYEK=mk(80,24);var k=EYEK.getContext("2d");[[FACE.eyeL[0]-198,FACE.eyeL[1]-54],[FACE.eyeR[0]-198,FACE.eyeR[1]-54]].forEach(function(q){var g=k.createRadialGradient(q[0],q[1],2,q[0],q[1],12);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.6,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");k.save();k.translate(q[0],q[1]);k.scale(1,.62);k.translate(-q[0],-q[1]);k.fillStyle=g;k.fillRect(q[0]-14,q[1]-14,28,28);k.restore()});return mk(80,24)}
function drawBrows(b){if(b<.05)return;var up=b*1.4;bw.clearRect(0,0,64,14);bw.drawImage(FIG,FACE.brow[0],FACE.brow[1],64,14,0,0,64,14);f.drawImage(BRW,0,0,64,14,FACE.brow[0],FACE.brow[1]-up,64,14)}
function headMove(hx,hy,hr){if(Math.abs(hx)<.05&&Math.abs(hy)<.05&&Math.abs(hr)<.002)return;var H=FACE.head,N=FACE.neck;
 hd.globalCompositeOperation="source-over";hd.clearRect(0,0,130,160);hd.drawImage(FIG,H[0],H[1],130,160,0,0,130,160);
 hd.globalCompositeOperation="destination-in";hd.drawImage(HMASK,0,0);
 f.save();f.translate(N[0]+hx,N[1]+hy);f.rotate(hr);f.translate(-N[0],-N[1]);f.drawImage(HDC,H[0],H[1]);f.restore()}
/* live faces: chat header + launcher show her talking face */
var FC=[$("olh-fcv"),$("olh-lcv")].filter(Boolean),fcT=0;
function liveFaces(t){if(t-fcT<.033)return;fcT=t;FC.forEach(function(c){if(!c.offsetParent)return;var x=c.getContext("2d"),s=c.width;x.clearRect(0,0,s,s);x.drawImage(FIG,FACE.live[0],FACE.live[1],FACE.live[2],FACE.live[2],0,0,s,s)});root.classList.add("has-live")}

var mouth={o:0,w:.5};
function loop(ts){requestAnimationFrame(loop);if(!vis||document.hidden){t0=0;return}if(window.OLGA_GOV&&!OLGA_GOV.allow(ts))return;var t=ts/1000,dt=Math.min(.05,t0?t-t0:.016);t0=t;var m0=mode;
 var e=mode==="in"||mode==="out"?now()-mT:99;
 if(mode==="in"&&e>ENTER_END){mode="on";VS.enterOn();RIG.w=0;AR.L=armState();AR.R=armState();PS.prev="body";PS.cur="clasp";PS.k=1;PS.w=0;PS.tk=0;PS.D={L:0,R:0};PS.pk={L:1,R:1};PS.amp=AMP.clasp;SKS=skFrom(bodyPar());PS.frz=now()+.3;PS.q=[];PS.until=now()+1.2;PS.idleT=now()+12;guideReady||flushBubble();setTimeout(tourKick,300)}
 if(mode==="out"&&e>LEAVE_END){finishLeave()}
 choreo(e);var S=ST;
 if(mode==="in"){if(e>3&&!scripted.a){scripted.a=1;idle.tg=1;idle.until=t+.85;idle.next=t+30}if(e>3.8&&!scripted.b){scripted.b=1;idle.tg=-1;idle.until=t+.8}}
 /* arms: entrance/exit choreography, or the live gesture engine */
 if(mode==="on"){stepPose(dt,t);S.pose=0}
 if(mode!==m0&&(mode==="in"||mode==="out")){e=now()-mT;choreo(e);S=ST;["L","R"].forEach(function(k){var a=AR[k];a.phi=S.phi;a.lift=S.lift;a.o=0;a.ht=0;a.vp=a.vl=a.vh=0})}
 else{["L","R"].forEach(function(k){var a=AR[k];a.phi=S.phi;a.lift=S.lift;a.o=0;a.ht=0;a.vp=a.vl=a.vh=0})}
 var pl=HB.look;stepHead(dt,t);
 /* the voice accent reaches arms and body through a spring, so syllables never make her twitch */
 for(var bsN=Math.max(1,Math.ceil(dt/.012)),bsH=dt/bsN,bsI=0;bsI<bsN;bsI++){BS.v+=(324*((BEAT.v||0)-BS.x)-36*BS.v)*bsH;BS.x+=BS.v*bsH}if(!isFinite(BS.x)||!isFinite(BS.v)||Math.abs(BS.x)>8){BS.x=0;BS.v=0}
 var m=(mode==="on"&&canVoice())?mouthNow():null,tgO=m?m.o:0,tgW=m?m.w:.5;
 mouth.o+=(tgO-mouth.o)*(1-Math.exp(-dt*(tgO>mouth.o?34:20)));mouth.w+=(tgW-mouth.w)*(1-Math.exp(-dt*18));
 var lid=blinkV>0?Math.sin(blinkV*Math.PI):0;
 g.clearRect(0,0,CW,CH);
 var fxOn=mode==="in"||mode==="out";stepFx(dt,t,e);
 if(S.pres<=0&&!fxOn){if(DUST.length){drawDust(false);drawDust(true)}return}
 var aL=armXf("L"),aR=armXf("R");
 drawGlow();drawDust(false);
 /* ground shadow (warm desert sand) */
 var sha=S.pres*(mode==="in"?FX.rv:(mode==="out"?1-FX.blow:1));if(sha>.01){g.save();g.globalAlpha=sha;var gr=g.createRadialGradient(CW/2,CH-14,4,CW/2,CH-14,210);gr.addColorStop(0,"rgba(70,40,18,.40)");gr.addColorStop(1,"rgba(70,40,18,0)");g.fillStyle=gr;g.scale(1,.18);g.fillRect(0,(CH-14)/.18-220,CW,440);g.restore()}
 /* ---- Saqr ---- */
 if(S.pres>0){
  f.setTransform(1,0,0,1,0,0);f.globalCompositeOperation="source-over";f.globalAlpha=1;f.clearRect(0,0,HW,HH);
  var arms=[["L",aL],["R",aR]],pw=!ANYPOSE?0:S.pose<=.001?0:(S.pose>=.999?1:S.pose*S.pose*(3-2*S.pose));
  function drawArm(k,a,front){var A=ARMDEF[k],px=A.pv[0],py=A.pv[1],wx=A.wr[0]-px,wy=A.wr[1]-py;
   rg.save();rg.translate(px,py);rg.rotate(a.rot);rg.scale(a.c,1);
   rg.save();rg.translate(wx,wy);rg.scale(1/a.c,1);rg.rotate(a.wr);rg.scale(a.c,1);rg.translate(-wx,-wy);rg.drawImage(HAND[k],-px,-py);rg.restore();
   rg.drawImage(front?ARMF[k]:ARM[k],-px,-py);rg.restore()}
  if(pw>0){rg.setTransform(1,0,0,1,0,0);rg.globalCompositeOperation="source-over";rg.globalAlpha=1;rg.clearRect(0,0,HW,HH);
   arms.forEach(function(x){if(x[1].c>=0)drawArm(x[0],x[1],false)});rg.drawImage(TORSO,0,0);
   arms.forEach(function(x){if(x[1].c<0)drawArm(x[0],x[1],true)})}
  /* body*(1-w) + rig*w: an exact dissolve, so no ghost hands or double sleeves */
  VSON=mode==="on"&&VS.ready();
  if(VSON){VS.step(!!SPK);if(!VS.draw(f)){VSON=false;f.drawImage(IM.body,0,0,HW,HH)}}
  else if(mode==="on"){var C=curSkel(t),kk=PS.w>=1?1:PS.w;PS.C=C;
   /* both photos sit on the same moving arm, so the hand-over reads as motion, not as a fade */
   drawFigOn(f,PS.prev,PS.cur,C,kk);
  }else{var fromP=(mode==="out"&&SNAPON)?SNAP:IM.body;mixPhotos(f,fromP,RIGC,pw,fromP===IM.body)}
  f.globalAlpha=1;
  /* face: lips, eyelids, brows -> then the whole head moves (turn, nod, tilt) */
  if(S.d<.5&&!VSON){drawMouth(mouth.o,mouth.w);drawLids(lid);HB.bv=(HB.bv||0)+((HB.brow*.9+HB.joy*.4)-(HB.bv||0))*Math.min(1,dt*9);drawBrows(HB.bv)}
  var hx=HB.look*2.8,hy=HB.nod*1.6+(HB.nodBase||0)*1.4,hr=cl(HB.look*.028+HB.tilt*.032,-.04,.04);
  if(!reduced&&!VSON)headMove(hx,hy,hr);
  /* his black bisht hangs behind his arms */
  if(IM.cape&&IM.cape.width&&!VSON){f.globalCompositeOperation="destination-over";f.drawImage(IM.cape,0,0,HW,HH);f.globalCompositeOperation="source-over"}
  /* entrance: he forms out of the sand from the ground up, with a warm golden rim on the forming edge */
  if(mode==="in"&&FX.rv<1){var ln=revealLine(),gm=f.createLinearGradient(0,ln,0,ln+120);gm.addColorStop(0,"rgba(0,0,0,0)");gm.addColorStop(1,"rgba(0,0,0,1)");
   f.globalCompositeOperation="destination-in";f.fillStyle=gm;f.fillRect(0,0,HW,HH);
   f.globalCompositeOperation="source-atop";var rim=f.createLinearGradient(0,ln,0,ln+130);rim.addColorStop(0,"rgba(236,196,128,.95)");rim.addColorStop(.7,"rgba(236,196,128,0)");f.fillStyle=rim;f.fillRect(0,0,HW,HH);f.globalCompositeOperation="source-over"}
  /* exit: the wind carries him away grain by grain, from the windward side */
  if(mode==="out"&&FX.blow>0){var bx=blowThr()*HW,gb=f.createLinearGradient(bx-24,0,bx+36,0);gb.addColorStop(0,"rgba(0,0,0,0)");gb.addColorStop(1,"rgba(0,0,0,1)");
   f.globalCompositeOperation="destination-out";f.fillStyle=gb;f.fillRect(0,0,HW,HH);
   f.globalCompositeOperation="source-atop";var gs=f.createLinearGradient(bx-100,0,bx+10,0);gs.addColorStop(0,"rgba(224,184,124,0)");gs.addColorStop(1,"rgba(224,184,124,.9)");f.fillStyle=gs;f.fillRect(0,0,HW,HH);f.globalCompositeOperation="source-over"}
  if(mode==="on")liveFaces(t);
  /* body: breathing, weight shifts, lean into the conversation */
  var talk=SPK?1:0;HB.lean=(HB.lean||0)+((talk?1:0)-(HB.lean||0))*Math.min(1,dt*2);
  /* every extra sway eases in and out, so a reaction never kicks the body */
  HB.ps=(HB.ps||0)+(((GS.name==="present"&&NQ.active)?lookToContent()*.006:0)-(HB.ps||0))*Math.min(1,dt*3);
  HB.je=(HB.je||0)+(HB.joy-(HB.je||0))*Math.min(1,dt*(HB.joy>(HB.je||0)?6:3));
  PS.bs=(PS.bs||0)+((mode==="on"?PS.bob:0)-(PS.bs||0))*Math.min(1,dt*8);
  var sway=reduced?0:Math.sin(t*.9)*.008+Math.sin(t*.37)*.006+HB.look*.007+HB.ps+HB.je*Math.sin(t*9)*.01;
  var br=reduced?1:1+Math.sin(t*1.6)*.0045,bob=reduced?0:Math.sin(t*1.6)*1.4-BS.x*1.2-4*pw*(1-pw)*2.4-PS.bs*.9,ds=(1-.075*S.d)*(1+HB.lean*.012),lift=34*S.d;
  g.save();g.globalAlpha=S.pres;g.translate(HX+HW/2,HY+HH-lift);g.rotate(sway);g.scale(ds*(1+(br-1)*.4),ds*br);g.translate(-HW/2,-HH+bob);
  g.drawImage(FIG,0,0);g.restore()}
 drawGrains();drawTent(t);drawDust(true);
}
function hitHala(ev){var r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*CW;return (mode==="on"||(mode==="in"&&guideReady))&&x>HX+90&&x<HX+HW-90}
/* debug / QA hooks (harmless in production) */
window.__olhDebug={local:function(q,L){return localReply(q,L||lang)},blink:function(){blinkV=1},gesture:gesture,say:say,narrate:function(id){seen[id]=1;narrate(tourItems(id),id)},state:function(){return {vs:VSON,mode:mode,ps:PS.cur,pk:PS.k,gl:!!GLR,rig:RIG.w,pose:ST.pose,g:GS.name,spk:SPK?SPK.kind:null,o:mouth.o,w:mouth.w,AR:AR,HB:HB,NQ:{active:NQ.active,i:NQ.i,sec:NQ.sec,silent:NQ.silent}}},unlock:firstTouch};
makeHeadMask();
ui();render();spkUi();
})();
