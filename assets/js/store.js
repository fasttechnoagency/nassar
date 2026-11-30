/* =========================================================
   CENTRAL NASSAR — Store engine
   Catalogue · filters · product sheet · cart · checkout · orders
   ========================================================= */
(function(){
"use strict";
var C=window.CN_STORE_CONFIG, P=window.CN_PRODUCTS, CATS=window.CN_CATS, TT=window.CN_T;
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var byId={}; P.forEach(function(p){byId[p.id]=p});
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var lang=store.get("cn_lang",null)||((navigator.language||"").toLowerCase().indexOf("ar")===0?"ar":"en");
var t=function(k,x){var s=(TT[lang]&&TT[lang][k])||TT.en[k]||k;return x!=null?s.replace("{x}",x):s};
var L=function(o){return o==null?"":typeof o==="string"?o:(o[lang]||o.en)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var r2=function(n){return Math.round(n*100)/100};
var money=function(n){var v=r2(n).toFixed(2);return lang==="ar"?v+" "+t("cur"):v+" "+t("cur")};
var REDUCE=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- product images: reuse the photos already in the page, as light blob URLs ---------- */
var IMG={};
$$("[data-pimg]").forEach(function(im){
  var k=im.getAttribute("data-pimg"), src=im.getAttribute("src")||"";
  if(IMG[k])return;
  try{
    var m=src.match(/^data:([^;]+);base64,(.*)$/);
    if(m){var bin=atob(m[2]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);IMG[k]=URL.createObjectURL(new Blob([u],{type:m[1]}))}
    else IMG[k]=src;
  }catch(e){IMG[k]=src}
});
var GLYPH={
  tray:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><ellipse cx="24" cy="30" rx="20" ry="6"/><path d="M8 28c2-9 9-14 16-14s14 5 16 14"/><path d="M24 14v-4M20 10h8"/></svg>',
  skewer:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 42 42 6"/><rect x="14" y="22" width="9" height="9" rx="3" transform="rotate(-45 18 26)"/><rect x="21" y="15" width="9" height="9" rx="3" transform="rotate(-45 25 19)"/><rect x="28" y="8" width="9" height="9" rx="3" transform="rotate(-45 32 12)"/><path d="M10 46c1-3 3-4 2-7M16 46c1-3 3-4 2-7"/></svg>',
  cleaver:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M8 10h26v18H14l-6-6z"/><circle cx="29" cy="15" r="2"/><path d="M34 19h6v4l-6 2"/></svg>',
  cup:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M13 12h22l-3 30H16z"/><path d="M14 20h20"/><path d="M28 12l4-8"/></svg>',
  sweet:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 30h36l-4 8H10z"/><path d="M9 30c3-6 8-9 15-9s12 3 15 9"/><path d="M18 24l2-3M26 22l1-3M32 25l2-2"/></svg>',
  leaf:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M10 38C10 20 22 10 40 8c-2 18-12 30-30 30z"/><path d="M10 38 28 20"/></svg>',
  bread:'<svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><ellipse cx="24" cy="24" rx="18" ry="12"/><path d="M14 20c3 2 6 2 9 0s6-2 9 0M14 27c3 2 6 2 9 0s6-2 9 0"/></svg>'
};
function media(p,eager){
  var ps=p.photo||(p.img&&IMG[p.img]);
  if(ps)return '<img src="'+ps+'" decoding="async" alt="'+esc(L(p.name))+'"'+(eager?"":' loading="lazy"')+' />';
  var a=p.art||{ar:L(p.name),g:"tray"};
  return '<div class="part'+(a.dark?" dark":"")+'"><div>'+(GLYPH[a.g]||"")+'<b>'+esc(a.ar)+'</b><small>Central Nassar</small></div></div>';
}

/* ---------- pricing ---------- */
function defaults(p){var s={};(p.opts||[]).forEach(function(g){s[g.id]=g.type==="one"?g.ch[0].id:[]});return s}
function unit(p,sel){
  var base=p.price, add=0;
  (p.opts||[]).forEach(function(g){
    var v=sel&&sel[g.id];
    g.ch.forEach(function(c){
      var on=g.type==="one"?v===c.id:(v||[]).indexOf(c.id)>-1;
      if(!on)return;
      if(c.p!=null)base=c.p;else add+=c.a||0;
    });
  });
  return r2(base+add);
}
function fromPrice(p){var m=p.price;(p.opts||[]).forEach(function(g){if(g.type==="one"){var ps=g.ch.filter(function(c){return c.p!=null}).map(function(c){return c.p});if(ps.length)m=Math.min.apply(null,ps)}});return m}
function hasChoice(p){return (p.opts||[]).some(function(g){return g.type==="many"||g.ch.length>1})}
function optText(p,sel){
  var out=[];(p.opts||[]).forEach(function(g){var v=sel&&sel[g.id];g.ch.forEach(function(c){var on=g.type==="one"?v===c.id:(v||[]).indexOf(c.id)>-1;if(on&&(g.type==="many"||g.ch.length>1))out.push(L(c.t))})});
  return out.join(" · ");
}

/* ---------- state ---------- */
var cart=store.get("cn_cart",[]).filter(function(l){return byId[l.id]});
var favs=store.get("cn_fav",[]);
var promo=store.get("cn_promo",null);
var orders=store.get("cn_orders",[]);
var view={cat:"all",q:"",sort:"feat"}, lastChanged=null;
function saveCart(){store.set("cn_cart",cart);store.set("cn_promo",promo)}
function lineKey(id,sel,note){return id+"|"+JSON.stringify(sel||{})+"|"+(note||"")}
function count(){return cart.reduce(function(s,l){return s+l.qty},0)}
function subtotal(){return r2(cart.reduce(function(s,l){return s+unit(byId[l.id],l.sel)*l.qty},0))}
function promoInfo(sub){
  if(!promo)return {ok:false,amt:0};
  var pr=C.promos[promo];if(!pr)return {ok:false,amt:0,bad:true};
  if(sub<pr.min)return {ok:false,amt:0,min:pr.min};
  var amt=pr.type==="percent"?sub*pr.value/100:pr.value;
  return {ok:true,amt:r2(Math.min(amt,sub)),label:L(pr.label)};
}
function maxNotice(){return cart.reduce(function(m,l){return Math.max(m,byId[l.id].notice||0)},0)}

function addToCart(id,sel,qty,note,srcEl,silent){
  var p=byId[id];if(!p)return;sel=sel||defaults(p);qty=qty||1;
  var k=lineKey(id,sel,note), ex=cart.filter(function(l){return lineKey(l.id,l.sel,l.note)===k})[0];
  if(ex)ex.qty+=qty;else cart.push({id:id,sel:sel,qty:qty,note:note||""});
  saveCart();refreshCart(true);
  if(srcEl)fly(srcEl,p);
  if(!silent)toast(t("added")+" — "+L(p.name),true,p);
}

/* =========================================================
   i18n
   ========================================================= */
var langSwap=false;
function applyLang(){
  document.documentElement.classList.toggle("cn-ar",lang==="ar");
  if(window.CNSiteLanguage)window.CNSiteLanguage.apply(lang);
  $$(".cn-l10n").forEach(function(el){el.setAttribute("dir",lang==="ar"?"rtl":"ltr");el.setAttribute("lang",lang)});
  $$("[data-t]").forEach(function(el){el.textContent=t(el.getAttribute("data-t"))});
  var lb=$("#cnLang"); if(lb){lb.textContent=lang==="ar"?"EN":"ع";lb.setAttribute("data-to",lang==="ar"?"en":"ar");lb.setAttribute("aria-label",lang==="ar"?"Switch to English":"التبديل إلى العربية")}
  var q=$("#shopQ"); if(q)q.placeholder=t("search");
  var so=$("#shopSort"); if(so){so.innerHTML=["feat","low","high","name"].map(function(k){return '<option value="'+k+'"'+(view.sort===k?" selected":"")+'>'+t("s_"+k)+'</option>'}).join("")}
  $$("[data-price-of]").forEach(function(el){var p=byId[el.getAttribute("data-price-of")];if(p){el.setAttribute("dir",lang==="ar"?"rtl":"ltr");el.innerHTML='<small>'+t("from")+'</small> '+money(fromPrice(p))}});
  var cg=$("#catGrid"); if(langSwap&&cg&&cg.classList.contains("is-in"))cg.classList.add("is-static");
  renderCats();renderGrid();renderPlanner();refreshCart(false);
  if(modalKind&&modalRender)modalRender();
}
function setLangNow(l){lang=l;store.set("cn_lang",l);co.errs={};co.err="";langSwap=true;try{applyLang()}finally{langSwap=false}}
function setLang(l){if(l===lang)return;if(window.__cnLangFx){window.__cnLangFx(l,function(){setLangNow(l)})}else setLangNow(l)}

/* =========================================================
   SHOP GRID
   ========================================================= */
var grid=$("#pgrid");
/* =========================================================
   SHOP v2 — visual category cards · sticky live toolbar ·
   product cards with size pills + add → quantity stepper
   ========================================================= */
Object.assign(TT.en,{
  catsK:"Shop by category", catsHint:"Tap a category to see its dishes",
  catShow:"Showing", catFor:"for", catClear:"Show all", catClearS:"All",
  inCart:"in cart", details:"Details", custom:"Customise", tapHint:"Tap for details", tapCustom:"Tap to customise",
  cd_all:"The complete Nassar menu", cd_grill:"Over real charcoal", cd_arabic:"Mansaf, zarb & rice dishes", cd_sandwiches:"Quick & generous", cd_casseroles:"Oven-baked trays", cd_sides:"Dips & fresh salads", cd_drinks:"Shanina, soft drinks & water", cd_butchery:"Fresh meat, priced per kg", cd_poultry:"Fresh chicken, free cutting", cd_fav:"The dishes you saved"
});
Object.assign(TT.ar,{
  catsK:"تسوّق حسب القسم", catsHint:"اختر القسم الذي يناسب سُفرتك",
  catShow:"القسم الحالي", catFor:"نتائج البحث عن", catClear:"عرض كل الأطباق", catClearS:"الكل",
  inCart:"في السلة", details:"عرض التفاصيل", custom:"تخصيص الطلب", tapHint:"اضغط لعرض التفاصيل", tapCustom:"اضغط لاختيار الحجم والإضافات",
  cd_all:"منيو نصّار كاملًا", cd_grill:"على الفحم الحقيقي", cd_arabic:"منسف وزرب وأطباق الأرز", cd_sandwiches:"سريعة وسخيّة", cd_casseroles:"صواني من الفرن", cd_sides:"مقبلات وسلطات طازجة", cd_drinks:"شنينة ومشروبات غازية ومياه", cd_butchery:"لحوم طازجة بسعر الكيلو", cd_poultry:"دجاج طازج والتقطيع مجانًا", cd_fav:"الأطباق التي أضفتها إلى المفضّلة"
});
var ICO={
  bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
  minus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>'
};
var MP=function(k){return "assets/img/menu/"+k+".webp"};
var CAT_META={
  all:{acc:"#C9A15A",img:[MP("mixed-grill"),MP("mansaf"),MP("rice-trays")],g:"tray"},
  grill:{acc:"#C2410C",img:[MP("mixed-grill"),MP("shish-tawook")],g:"skewer"},
  arabic:{acc:"#C9A15A",img:[MP("mansaf"),MP("zarb"),MP("rice-trays")],g:"tray"},
  sandwiches:{acc:"#A67C35",img:[MP("kebab-sandwich"),MP("mini-burger")],g:"bread"},
  casseroles:{acc:"#9E1B2F",img:[MP("kofta-tahini"),MP("kofta-tomato")],g:"tray"},
  sides:{acc:"#7A7A3E",img:[MP("hummus"),MP("tabbouleh")],g:"leaf"},
  drinks:{acc:"#8A5A3C",img:[MP("drinks")],g:"cup"},
  butchery:{acc:"#7C1426",img:[MP("raw-lamb"),MP("veal-fillet")],g:"cleaver"},
  poultry:{acc:"#B5772E",img:[MP("raw-chicken"),MP("whole-chicken")],g:"cleaver"},
  fav:{acc:"#9E1B2F",img:[],g:"heart"}
};
function imgOf(k){return IMG[k]||(k.indexOf("/")>-1?k:"")}
function catList(){
  var l=[{id:"all",t:t("all"),n:P.length}].concat(CATS.map(function(c){return {id:c.id,t:L(c.t),n:P.filter(function(p){return p.cat===c.id}).length}}));
  return l;
}
function favCount(){return favs.filter(function(f){return byId[f]}).length}
function catLabel(id){return id==="all"?t("all"):id==="fav"?t("fav"):catName(id)}
function nDishes(n){
  if(lang==="ar"){if(n===0)return "لا توجد أطباق";if(n===1)return "طبق واحد";if(n===2)return "طبقان";if(n<=10)return n+" أطباق";return n+" طبقاً"}
  return n+(n===1?" dish":" dishes");
}
function catCardHTML(c,i){
  var m=CAT_META[c.id]||{acc:"#A67C35",img:[]}, on=c.id===view.cat;
  var ims=m.img.filter(imgOf);
  var med=ims.length?ims.map(function(k,j){return '<span class="catc__b catc__b--'+(j+1)+'"><img src="'+imgOf(k)+'" alt="" draggable="false" decoding="async"></span>'}).join("")
    :'<span class="catc__glyph">'+(GLYPH[m.g]||"")+'</span>';
  return '<button type="button" class="catc catc--'+c.id+(on?' is-active':'')+(ims.length?'':' catc--art')+'" data-cat="'+c.id+'" role="tab" id="cat-'+c.id+'" aria-selected="'+on+'" aria-controls="pgrid" tabindex="'+(on?0:-1)+'" data-n="'+ims.length+'" style="--acc:'+m.acc+';--i:'+i+'">'+
    '<span class="catc__media" aria-hidden="true"><span class="catc__halo"></span>'+med+'</span>'+
    '<span class="catc__txt"><b class="catc__name cn-serif">'+esc(c.t)+'</b><small class="catc__desc">'+esc(t("cd_"+c.id))+'</small></span>'+
    '<span class="catc__count">'+nDishes(c.n)+'</span>'+
    '<span class="catc__tick" aria-hidden="true">'+ICO.check+'</span>'+
  '</button>';
}
function miniChipHTML(c){
  var m=CAT_META[c.id]||{acc:"#A67C35",img:[]}, on=c.id===view.cat, k=m.img.filter(imgOf)[c.id==="all"?1:0];
  return '<button type="button" class="mchip mchip--'+c.id+(on?' is-active':'')+'" data-cat="'+c.id+'" aria-pressed="'+on+'" style="--acc:'+m.acc+'">'+
    '<span class="mchip__dot" aria-hidden="true">'+(k?'<img src="'+imgOf(k)+'" alt="" draggable="false">':(c.id==="fav"?ICO.heart:(GLYPH[m.g]||"")))+'</span>'+
    '<span>'+esc(c.t)+'</span><i>'+c.n+'</i></button>';
}
function renderCats(lite){
  var g=$("#catGrid"), mini=$("#catMini"), head=$("#catHead");
  if(head){
    var fc=favCount();
    head.innerHTML='<span class="ccats__k">'+t("catsK")+'</span>'+
      (fc?'<button type="button" class="ccats__fav'+(view.cat==="fav"?' is-active':'')+'" data-cat="fav">'+ICO.heart+'<span>'+t("fav")+'</span><i>'+fc+'</i></button>':'<span class="ccats__hint">'+t("catsHint")+'</span>');
  }
  var list=catList();
  if(g&&!lite)g.innerHTML=list.map(catCardHTML).join("");
  if(mini){var ml=list.slice();if(favCount())ml.push({id:"fav",t:t("fav"),n:favCount()});mini.innerHTML=ml.map(miniChipHTML).join("")}
}
function syncCats(){
  $$("#catGrid [data-cat],#catMini [data-cat],#catHead [data-cat]").forEach(function(x){
    var on=x.getAttribute("data-cat")===view.cat; x.classList.toggle("is-active",on);
    if(x.classList.contains("catc")){x.setAttribute("aria-selected",on);x.tabIndex=on?0:-1}else x.setAttribute("aria-pressed",on);
  });
}
function renderCatStatus(n){
  var el=$("#catStatus"); if(!el)return;
  var c=view.cat, m=CAT_META[c]||{}, q=view.q.trim();
  el.style.setProperty("--acc",m.acc||"#A67C35");
  el.innerHTML='<span class="tbar__dot" aria-hidden="true"></span>'+
    '<span class="tbar__txt"><b class="cn-serif">'+esc(catLabel(c))+'</b><small>'+nDishes(n)+(q?' · '+t("catFor")+' «'+esc(q)+'»':'')+'</small></span>'+
    (c!=="all"||q?'<button type="button" class="tbar__clear" data-reset aria-label="'+t("catClear")+'">'+ICO.x+'<span>'+t("catClearS")+'</span></button>':'');
}
function filtered(){
  var q=view.q.trim().toLowerCase();
  var arr=P.filter(function(p){
    if(view.cat==="fav"&&favs.indexOf(p.id)<0)return false;
    if(view.cat!=="all"&&view.cat!=="fav"&&p.cat!==view.cat)return false;
    if(q){var hay=(p.name.en+" "+p.name.ar+" "+p.desc.en+" "+p.desc.ar+" "+(p.tag?p.tag.en+" "+p.tag.ar:"")).toLowerCase();if(!q.split(/\s+/).every(function(w){return hay.indexOf(w)>-1}))return false}
    return true;
  });
  var s=view.sort;
  arr.sort(function(a,b){return s==="low"?unit(a,cardSel(a))-unit(b,cardSel(b)):s==="high"?unit(b,cardSel(b))-unit(a,cardSel(a)):s==="name"?L(a.name).localeCompare(L(b.name),lang):(b.pop||0)-(a.pop||0)});
  return arr;
}
function catName(id){var c=CATS.filter(function(c){return c.id===id})[0];return c?L(c.t):""}

/* ---- card: size pills + add → stepper ---- */
var csel={};
function sizeGroup(p){return (p.opts||[]).filter(function(g){return g.id==="size"&&g.type==="one"&&g.ch.length>1})[0]}
function cardSel(p){var s=defaults(p),g=sizeGroup(p);if(g&&csel[p.id])s[g.id]=csel[p.id];return s}
function shortSize(c){
  var id=c.id, m=/^t(\d+)$/.exec(id);
  if(id==="one")return lang==="ar"?"فردي":"Single";
  if(m)return lang==="ar"?"يكفي "+m[1]:"For "+m[1];
  if(id==="500")return lang==="ar"?"½ كيلو":"½ kg";
  if(id==="1kg"||id==="1")return lang==="ar"?"1 كيلو":"1 kg";
  if(id==="2kg")return lang==="ar"?"2 كيلو":"2 kg";
  if(id==="tray")return lang==="ar"?"صينية":"Tray";
  if(id==="ball")return lang==="ar"?"كرة":"1 ball";
  if(id==="pack4")return lang==="ar"?"4 كرات":"Pack of 4";
  if(id==="liquid")return lang==="ar"?"سائل 1 لتر":"Liquid 1 L";
  if(id==="m")return lang==="ar"?"\u206615–20\u2069 شخصاً":"15–20 guests";
  if(id==="l")return lang==="ar"?"\u206625–30\u2069 شخصاً":"25–30 guests";
  return L(c.t);
}
function sameSize(p,l,s){var g=sizeGroup(p);return !g||((l.sel||{})[g.id]===s[g.id])}
function cardQty(p){var s=cardSel(p);return cart.reduce(function(n,l){return l.id===p.id&&sameSize(p,l,s)?n+l.qty:n},0)}
function numHTML(n){return r2(n).toFixed(2)+'<small>'+t("cur")+'</small>'}
function sizesHTML(p){
  var g=sizeGroup(p);
  if(!g)return '<p class="pcard__desc">'+esc(L(p.desc))+'</p>';
  var cur=cardSel(p)[g.id];
  return '<div class="sizes" role="radiogroup" aria-label="'+esc(L(g.t))+'">'+g.ch.map(function(c){var on=c.id===cur;return '<button type="button" class="size'+(on?' is-on':'')+'" role="radio" aria-checked="'+on+'" data-size="'+p.id+'" data-sz="'+c.id+'" title="'+esc(L(c.t))+'">'+esc(shortSize(c))+'</button>'}).join("")+'</div>';
}
function qctlHTML(p){
  return '<span class="qctl" data-qctl="'+p.id+'">'+
    '<button type="button" class="add" data-cadd="'+p.id+'" aria-label="'+esc(t("add")+" — "+L(p.name))+'">'+ICO.bag+'<span>'+t("add")+'</span></button>'+
    '<span class="qstep" role="group"><button type="button" class="qstep__btn" data-cdec="'+p.id+'" aria-label="−">'+ICO.minus+'</button>'+
    '<span class="qstep__n" aria-live="polite"><b>0</b><small>'+t("inCart")+'</small></span>'+
    '<button type="button" class="qstep__btn" data-cinc="'+p.id+'" aria-label="+">'+ICO.plus+'</button></span></span>';
}
function card(p,i){
  var fav=favs.indexOf(p.id)>-1, choice=hasChoice(p), other=lang==="ar"?"en":"ar";
  return '<article class="pcard" data-id="'+p.id+'" data-pcat="'+p.cat+'" style="--acc:'+((CAT_META[p.cat]||{}).acc||"#C9A15A")+';--i:'+(i%4)+'">'+
    '<div class="pcard__stage" data-open="'+p.id+'" role="button" tabindex="0" aria-label="'+esc(t("details")+" — "+L(p.name))+'">'+
      (p.tag?'<span class="pcard__badge'+(p.hot?" hot":"")+'">'+esc(L(p.tag))+'</span>':"")+
      '<div class="pcard__acts">'+
        '<button type="button" class="pcard__act pcard__act--fav'+(fav?" on":"")+'" data-fav="'+p.id+'" aria-label="'+t("fav")+'" aria-pressed="'+fav+'">'+ICO.heart+'</button>'+
        '<button type="button" class="pcard__act" data-open="'+p.id+'" aria-label="'+t("details")+'">'+ICO.eye+'</button>'+
      '</div>'+
      '<div class="pcard__tilt"><div class="pcard__media">'+media(p)+'</div></div>'+
      '<span class="pcard__hint">'+(choice?ICO.spark:ICO.eye)+'<span>'+(choice?t("tapCustom"):t("tapHint"))+'</span></span>'+
    '</div>'+
    '<div class="pcard__body">'+
      '<span class="pcard__cat">'+esc(catName(p.cat))+'</span>'+
      '<h3 class="pcard__name"><button type="button" data-open="'+p.id+'">'+esc(L(p.name))+'</button></h3>'+
      '<span class="pcard__alt" lang="'+other+'" dir="'+(other==="ar"?"rtl":"ltr")+'">'+esc(p.name[other])+'</span>'+
      sizesHTML(p)+
      (p.notice?'<span class="pcard__note">◆ '+esc(t("notice",p.notice).split("—")[0])+'</span>':"")+
      '<div class="pcard__foot"><span class="price" data-price="'+p.id+'" dir="ltr">'+numHTML(unit(p,cardSel(p)))+'</span>'+qctlHTML(p)+'</div>'+
    '</div></article>';
}
var revealIO="IntersectionObserver" in window&&!REDUCE?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");revealIO.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08}):null;
function revealCards(){
  if(langSwap){ // language switch: cards on screen show at once, off-screen ones keep their scroll reveal
    var vh0=innerHeight;
    $$(".pcard",grid).forEach(function(c){var r=c.getBoundingClientRect();if(r.top<vh0&&r.bottom>0)c.classList.add("is-in","is-instant");else if(revealIO)revealIO.observe(c);else c.classList.add("is-in")});
    return;
  }
  $$(".pcard",grid).forEach(function(c){if(revealIO)revealIO.observe(c);else c.classList.add("is-in")});
  // anything already in view shows immediately
  requestAnimationFrame(function(){$$(".pcard",grid).forEach(function(c){var r=c.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)c.classList.add("is-in")})});
}
function bindTilt(root){
  if(REDUCE||!window.matchMedia("(hover:hover) and (pointer:fine)").matches)return;
  $$(".pcard__stage",root).forEach(function(st){
    var tl=st.querySelector(".pcard__tilt");
    st.addEventListener("pointermove",function(e){var r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tl.style.transform="rotateY("+(x*12).toFixed(2)+"deg) rotateX("+(-y*9).toFixed(2)+"deg)"});
    st.addEventListener("pointerleave",function(){tl.style.transform=""});
  });
}
function syncSteppers(changed){
  $$("[data-qctl]").forEach(function(bx){
    var id=bx.getAttribute("data-qctl"), p=byId[id]; if(!p)return;
    var q=cardQty(p), on=q>0, n=bx.querySelector(".qstep__n b"), was=bx.classList.contains("in-bag");
    bx.classList.toggle("in-bag",on);
    if(n&&n.textContent!==String(q)){n.textContent=q;if(on&&was&&changed===id){n.classList.remove("tick");void n.offsetWidth;n.classList.add("tick")}}
    var c=bx.closest(".pcard"); if(c)c.classList.toggle("is-in-bag",on);
  });
}
function setSize(pid,sz){
  var p=byId[pid],g=p&&sizeGroup(p); if(!g)return; csel[pid]=sz;
  $$('[data-size="'+pid+'"]').forEach(function(b){var on=b.getAttribute("data-sz")===sz;b.classList.toggle("is-on",on);b.setAttribute("aria-checked",on)});
  $$('[data-price="'+pid+'"]').forEach(function(el){el.innerHTML=numHTML(unit(p,cardSel(p)));el.classList.remove("is-flip");void el.offsetWidth;el.classList.add("is-flip")});
  syncSteppers();
}
function renderGrid(){
  if(!grid)return;
  var arr=filtered();
  grid.innerHTML=arr.length?arr.map(card).join(""):'<div class="pempty"><b>'+t("emptyH")+'</b><p>'+t("emptyP")+'</p><button class="btn btn-line" data-reset>'+t("showAll")+'</button></div>';
  revealCards();bindTilt(grid);syncSteppers();renderCatStatus(arr.length);
}
function scrollToGrid(){
  var tb=$("#shopBar"); if(!tb||!grid)return;
  var r=grid.getBoundingClientRect(), off=(parseFloat(getComputedStyle(tb).top)||70)+tb.offsetHeight+14;
  if(r.top>innerHeight*.6||r.top<off-40)window.scrollTo({top:r.top+scrollY-off,behavior:REDUCE?"auto":"smooth"});
}
function centerMiniChip(instant){
  var mc=$("#catMini .mchip.is-active"), mini=$("#catMini"); if(!mc||!mini)return;
  var mr=mini.getBoundingClientRect(), cr=mc.getBoundingClientRect();
  mini.scrollBy({left:(cr.left+cr.width/2)-(mr.left+mr.width/2),behavior:(instant||REDUCE)?"auto":"smooth"});
}
function setCat(c,opts){
  opts=opts||{};
  if(c!=="all"&&c!=="fav"&&!CATS.some(function(x){return x.id===c}))c="all";
  var changed=c!==view.cat; view.cat=c;
  syncCats(); renderGrid();
  if(changed&&!REDUCE){grid.classList.remove("is-swapping");void grid.offsetWidth;grid.classList.add("is-swapping")}
  if(opts.reveal)scrollToGrid();
  var tb=$("#shopBar"); if(tb&&tb.classList.contains("is-compact"))centerMiniChip(false);
}
(function(){
  var cg=$("#catGrid"), tb=$("#shopBar");
  if(cg)cg.addEventListener("keydown",function(e){
    var keys=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"]; if(keys.indexOf(e.key)<0)return;
    var tabs=$$(".catc",cg), i=tabs.indexOf(document.activeElement); if(i<0)return;
    var rtl=lang==="ar", n=tabs.length, d;
    if(e.key==="Home")i=0;else if(e.key==="End")i=n-1;
    else{d=(e.key==="ArrowRight"||e.key==="ArrowDown")?1:-1;if(rtl&&(e.key==="ArrowRight"||e.key==="ArrowLeft"))d=-d;i=(i+d+n)%n}
    e.preventDefault();tabs[i].focus();setCat(tabs[i].getAttribute("data-cat"));
  });
  if(cg&&tb&&"IntersectionObserver" in window){
    new IntersectionObserver(function(es){es.forEach(function(e){
      var on=!e.isIntersecting&&e.boundingClientRect.top<0, was=tb.classList.contains("is-compact");
      tb.classList.toggle("is-compact",on); if(on&&!was)centerMiniChip(true);
    })},{rootMargin:"-140px 0px 0px 0px",threshold:0}).observe(cg);
  }
  if(cg){if("IntersectionObserver" in window){var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cg.classList.add("is-in");cio.disconnect()}})},{threshold:.15});cio.observe(cg)}else cg.classList.add("is-in")}
  document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("pcard__stage")){e.preventDefault();openProduct(e.target.getAttribute("data-open"))}});
})();


/* =========================================================
   GATHERING PLANNER
   ========================================================= */
var plDish="mansaf-kilo", plRange=$("#plRange");
function trayPlan(g){var kg=Math.max(1,Math.ceil(g/4)),k3=Math.floor(kg/3),r=kg-k3*3;return {k3:k3,k2:r===2?1:0,k1:r===1?1:0}}
function planItems(){
  var g=+(plRange?plRange.value:12), tp=trayPlan(g), items=[], p=byId[plDish];
  ["k3","k2","k1"].forEach(function(k){if(tp[k]){var s=defaults(p);s.size=k;items.push({id:plDish,sel:s,qty:tp[k]})}});
  items.push({id:"arabic-salad",sel:{},qty:Math.ceil(g/4)});
  items.push({id:"cucumber-yogurt",sel:{},qty:Math.ceil(g/4)});
  items.push({id:"shanina",sel:{},qty:g});
  return items;
}
function renderPlanner(){
  var d=$("#plDishes");if(!d)return;
  d.innerHTML=[["mansaf-kilo","gMansaf"],["zarb-kilo","gOuzi"],["rice-dishes","gQidra"]].map(function(x){return '<button type="button" data-pl="'+x[0]+'" class="'+(plDish===x[0]?"on":"")+'">'+t(x[1])+'</button>'}).join("");
  var items=planItems(), tot=0;
  $("#plN").textContent=plRange.value;
  $("#plList").innerHTML=items.map(function(it){var p=byId[it.id],u=unit(p,it.sel);tot+=u*it.qty;var size=p.opts&&it.sel.size?(p.opts[0].ch.filter(function(c){return c.id===it.sel.size})[0]||{}).t:null;return '<li><span>'+it.qty+'× '+esc(L(p.name))+(size?" — "+esc(L(size)):"")+'</span><b>'+money(u*it.qty)+'</b></li>'}).join("");
  $("#plTotal").textContent=money(tot);
}

/* =========================================================
   CART DRAWER
   ========================================================= */
var drawer=$("#cnDrawer"), scrim=$("#cnScrim");
function lock(on){document.body.classList.toggle("locked",on||drawer.classList.contains("on")||$("#cnModal").classList.contains("on"))}
function openCart(){drawer.classList.add("on");drawer.setAttribute("aria-hidden","false");scrim.classList.add("on");lock(true)}
function closeCart(){drawer.classList.remove("on");drawer.setAttribute("aria-hidden","true");scrim.classList.remove("on");lock(false)}
function thumb(p){return '<div class="cthumb">'+media(p)+'</div>'}
function refreshCart(bump){
  var n=count(), sub=subtotal();
  syncSteppers(lastChanged);lastChanged=null;
  $$(".cn-badge").forEach(function(b){b.textContent=n;b.classList.toggle("on",n>0);if(bump&&n){b.classList.remove("cn-bump");void b.offsetWidth;b.classList.add("cn-bump")}});
  var nb=$("#cnCartBtn"); if(nb)nb.setAttribute("aria-label",(lang==="ar"?"سلة الطلبات":"Cart")+(n?" · "+n+" · "+money(sub):""));
  // free delivery meter
  var fr=$("#drFree"), net=r2(sub-promoInfo(sub).amt), left=r2(C.freeDeliveryOver-net);
  fr.classList.toggle("cn-hidden",!n);
  fr.innerHTML=(left>0?t("freeLeft",money(left)):"✦ "+t("freeYes"))+'<div class="bar"><i style="transform:scaleX('+Math.min(1,net/C.freeDeliveryOver).toFixed(3)+')"></i></div>';
  var body=$("#drBody"), foot=$("#drFoot");
  if(!n){
    body.innerHTML='<div class="dr-empty"><div class="seal"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3"><ellipse cx="24" cy="30" rx="20" ry="6"/><path d="M8 28c2-9 9-14 16-14s14 5 16 14"/><path d="M24 14v-4M20 10h8"/></svg></div><b>'+t("cartEmptyH")+'</b><p>'+t("cartEmptyP")+'</p><a class="btn btn-gold" href="#shop" data-goshop>'+t("browse")+'</a></div>'+(orders.length?'<div class="dr-mini"><button data-orders>'+t("myOrders")+' ('+orders.length+')</button></div>':"");
    foot.innerHTML="";foot.classList.add("cn-hidden");return;
  }
  foot.classList.remove("cn-hidden");
  var inCart=cart.map(function(l){return l.id});
  var ups=P.filter(function(p){return (p.cat==="sides"||p.cat==="drinks"||p.cat==="sweets")&&inCart.indexOf(p.id)<0}).sort(function(a,b){return b.pop-a.pop}).slice(0,6);
  body.innerHTML=cart.map(function(l,i){var p=byId[l.id],u=unit(p,l.sel),o=optText(p,l.sel);return '<div class="citem">'+thumb(p)+'<div><h4>'+esc(L(p.name))+'</h4>'+(o?'<div class="opts">'+esc(o)+'</div>':"")+(l.note?'<div class="note">“'+esc(l.note)+'”</div>':"")+'<div class="qty"><button data-dec="'+i+'" aria-label="−">−</button><span>'+l.qty+'</span><button data-inc="'+i+'" aria-label="+">+</button></div></div><div><div class="lp">'+money(u*l.qty)+'</div><button class="rm" data-rm="'+i+'">'+t("remove")+'</button></div></div>'}).join("")+
    (ups.length?'<div class="upsell"><span class="eyebrow">'+t("alsoLike")+'</span><div class="ups-row">'+ups.map(function(p){return '<div class="ups"><b>'+esc(L(p.name))+'</b><span>'+money(fromPrice(p))+'</span><button data-quick="'+p.id+'">+ '+t("add")+'</button></div>'}).join("")+'</div></div>':"");
  var pi=promoInfo(sub);
  foot.innerHTML='<form class="promo" id="promoF"><input id="promoIn" placeholder="'+t("promo")+'" value="'+esc(promo||"")+'" autocomplete="off" /><button type="submit">'+t("apply")+'</button></form>'+
    (promo?'<div class="promo-msg'+(pi.ok?"":" bad")+'">'+(pi.ok?t("promoOk",pi.label):pi.min?t("promoMin",money(pi.min)):t("promoBad"))+'</div>':"")+
    '<div class="sum"><div><span>'+t("subtotal")+'</span><span>'+money(sub)+'</span></div>'+(pi.ok?'<div class="disc"><span>'+t("discount")+' ('+esc(promo)+')</span><span>−'+money(pi.amt)+'</span></div>':"")+
    '<div><span>'+t("delivery")+'</span><span>'+(sub-pi.amt>=C.freeDeliveryOver?t("free"):t("deliveryCalc"))+'</span></div>'+
    '<div class="tot"><span>'+t("total")+'</span><b>'+money(sub-pi.amt)+'</b></div></div>'+
    '<button class="btn btn-crimson cn-wide" data-checkout>'+t("checkout")+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>'+
    '<div class="dr-mini"><button data-close="drawer">'+t("keep")+'</button>'+(orders.length?'<button data-orders>'+t("myOrders")+'</button>':"")+'<button data-clear>'+t("clear")+'</button></div>';
}

/* =========================================================
   MODAL (product / checkout / success / orders)
   ========================================================= */
var modal=$("#cnModal"), box=$("#mdBox"), modalKind=null, modalRender=null;
function openModal(kind,render){modalKind=kind;modalRender=render;render();modal.classList.add("on");modal.setAttribute("aria-hidden","false");box.scrollTop=0;lock(true)}
function closeModal(){modal.classList.remove("on");modal.setAttribute("aria-hidden","true");modalKind=null;modalRender=null;lock(false);if(/^#p\//.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
var closeBtn='<button class="cn-x md-close" data-close="modal" aria-label="'+(lang==="ar"?"إغلاق النافذة":"Close dialog")+'">&times;</button>';

/* ---- product sheet ---- */
var pm={id:null,sel:null,qty:1,note:""};
function openProduct(id){
  var p=byId[id];if(!p)return;
  pm={id:id,sel:defaults(p),qty:1,note:""};
  try{history.replaceState(null,"","#p/"+id)}catch(e){}
  openModal("product",renderProduct);
}
function renderProduct(){
  var p=byId[pm.id], u=unit(p,pm.sel);
  var groups=(p.opts||[]).map(function(g){
    if(g.type==="one"&&g.ch.length<2)return "";
    return '<div class="og"><div class="og-h"><b>'+esc(L(g.t))+'</b><span>'+(g.type==="one"?t("required"):t("optional"))+'</span></div><div class="ochips">'+g.ch.map(function(c){
      var on=g.type==="one"?pm.sel[g.id]===c.id:pm.sel[g.id].indexOf(c.id)>-1;
      var pr=c.p!=null?money(c.p):c.a?(c.a>0?"+":"−")+money(Math.abs(c.a)):"";
      return '<button type="button" class="ochip'+(g.type==="many"?" sq":"")+(on?" on":"")+'" data-g="'+g.id+'" data-c="'+c.id+'"><i></i>'+esc(L(c.t))+(pr?' <small>'+pr+'</small>':"")+'</button>'}).join("")+'</div></div>'}).join("");
  box.innerHTML=closeBtn+'<div class="pm"><div class="pm-media"><div class="pm-frame"><span class="pm-fr" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div class="pimg">'+media(p,true)+(p.tag?'<span class="ptag'+(p.hot?" hot":"")+'">'+esc(L(p.tag))+'</span>':"")+'</div></div></div>'+
   '<div class="pm-info"><span class="eyebrow">'+esc(catName(p.cat))+'</span><h3 class="cn-serif">'+esc(L(p.name))+'</h3>'+(lang==="en"?'<span class="ar">'+esc(p.name.ar)+'</span>':'<span class="ar" style="font-family:var(--serif);font-style:italic;color:var(--saffron-deep)">'+esc(p.name.en)+'</span>')+
   '<p class="desc">'+esc(L(p.desc))+'</p>'+
   (p.notice?'<div class="pm-alert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>'+t("notice",p.notice)+'</span></div>':"")+
   groups+'<textarea class="pm-notes" id="pmNote" placeholder="'+t("notes")+'">'+esc(pm.note)+'</textarea>'+
   '<div class="pm-buy"><div class="qty lg"><button data-pmq="-1" aria-label="−">−</button><span>'+pm.qty+'</span><button data-pmq="1" aria-label="+">+</button></div><button class="btn btn-crimson" id="pmAdd"><span>'+t("addToTray")+'</span><b class="cn-serif" style="font-family:var(--serif);font-size:20px;font-weight:500;letter-spacing:0">'+money(u*pm.qty)+'</b></button></div></div></div>';
}

/* ---- checkout ---- */
var cust=store.get("cn_customer",{name:"",phone:"",email:"",area:"",address:"",mode:"delivery",pay:"cash"});
var co={when:"asap",date:"",time:"",notes:"",errs:{},sending:false,err:""};
function pad(n){return (n<10?"0":"")+n}
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function minSchedule(){var h=Math.max(1,maxNotice());return new Date(Date.now()+h*3600e3)}
function slots(){var s=[];for(var h=C.openFrom;h<=C.openTo;h++){s.push(pad(h)+":00");if(h<C.openTo)s.push(pad(h)+":30")}return s}
function zoneFee(){if(cust.mode!=="delivery")return 0;var z=C.zones.filter(function(z){return z.id===cust.area})[0];return z?z.fee:0}
function totals(){var sub=subtotal(),pi=promoInfo(sub),after=r2(sub-pi.amt),fee=cust.mode==="delivery"?(after>=C.freeDeliveryOver?0:zoneFee()):0;return {sub:sub,disc:pi.ok?pi.amt:0,code:pi.ok?promo:null,fee:fee,total:r2(after+fee)}}
function openCheckout(){if(!count())return;closeCart();if(maxNotice())co.when="sched";openModal("checkout",renderCheckout)}
function fld(id,label,input,full){return '<div class="fld'+(full?" full":"")+(co.errs[id]?" err":"")+'" data-f="'+id+'"><label for="co_'+id+'">'+label+'</label>'+input+'<span class="em">'+(co.errs[id]||"")+'</span></div>'}
function seg(name,cur,opts){return '<div class="seg">'+opts.map(function(o){return '<button type="button" class="'+(cur===o[0]?"on":"")+'" data-seg="'+name+'" data-v="'+o[0]+'"'+(o[3]?" disabled style=\"opacity:.45;cursor:not-allowed\"":"")+'><b>'+o[1]+'</b><span>'+o[2]+'</span></button>'}).join("")+'</div>'}
function renderCheckout(){
  var tt=totals(), notice=maxNotice(), useDb=!!(C.supabase&&C.supabase.url&&C.supabase.anonKey);
  var minD=minSchedule(); if(!co.date)co.date=ymd(minD);
  var html=closeBtn+'<form class="co" id="coForm" novalidate><div class="co-main"><span class="eyebrow">'+t("coEyebrow")+'</span><h3 class="cn-serif">'+t("coH1")+' <em>'+t("coH2")+'</em></h3>'+
   '<div class="co-sec"><b><i>1</i>'+t("sec1")+'</b><div class="fgrid">'+
     fld("name",t("name"),'<input id="co_name" autocomplete="name" value="'+esc(cust.name)+'" />')+
     fld("phone",t("phone"),'<input id="co_phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="'+t("phoneHint")+'" value="'+esc(cust.phone)+'" dir="ltr" />')+
     fld("email",t("email"),'<input id="co_email" type="email" autocomplete="email" value="'+esc(cust.email)+'" dir="ltr" />',true)+
   '</div></div>'+
   '<div class="co-sec"><b><i>2</i>'+t("sec2")+'</b>'+seg("mode",cust.mode,[["delivery",t("dlv"),t("dlvSub")],["pickup",t("pick"),t("pickSub")]])+
     (cust.mode==="delivery"?'<div class="fgrid" style="margin-top:12px">'+
       fld("area",t("area"),'<select id="co_area"><option value="">—</option>'+C.zones.map(function(z){return '<option value="'+z.id+'"'+(cust.area===z.id?" selected":"")+'>'+esc(z[lang]||z.en)+' — '+money(z.fee)+'</option>'}).join("")+'</select>',true)+
       fld("address",t("address"),'<textarea id="co_address" autocomplete="street-address">'+esc(cust.address)+'</textarea>',true)+'</div>':"")+
   '</div>'+
   '<div class="co-sec"><b><i>3</i>'+t("sec3")+'</b>'+(notice?'<div class="pm-alert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>'+t("noticeForce")+' ('+notice+'h)</span></div>':"")+
     seg("when",co.when,[["asap",t("asap"),t("asapSub"),!!notice],["sched",t("sched"),t("schedSub")]])+
     (co.when==="sched"?'<div class="fgrid" style="margin-top:12px">'+fld("date",t("date"),'<input id="co_date" type="date" min="'+ymd(minD)+'" value="'+esc(co.date)+'" />')+fld("time",t("time"),'<select id="co_time"><option value="">—</option>'+slots().map(function(s){return '<option'+(co.time===s?" selected":"")+'>'+s+'</option>'}).join("")+'</select>')+'</div>':"")+
   '</div>'+
   '<div class="co-sec"><b><i>4</i>'+t("sec4")+'</b>'+(cust.mode==="delivery"?seg("pay",cust.pay,[["cash",t("cash"),t("cashSub")],["cliq",t("cliq"),t("cliqSub")],["card",t("card"),t("cardSub")]]):seg("pay","counter",[["counter",t("counter"),t("counterSub")]]))+'</div>'+
   '<div class="co-sec" style="margin-bottom:0">'+fld("notes",t("orderNotes"),'<textarea id="co_notes">'+esc(co.notes)+'</textarea>',true)+'</div>'+
   '</div><aside class="co-side"><h4 class="cn-serif">'+t("summary")+'</h4><div class="co-items">'+cart.map(function(l){var p=byId[l.id];var o=optText(p,l.sel);return '<div class="co-it"><em>'+l.qty+'</em><div>'+esc(L(p.name))+(o?'<small>'+esc(o)+'</small>':"")+'</div><span>'+money(unit(p,l.sel)*l.qty)+'</span></div>'}).join("")+'</div>'+
   '<div class="sum"><div><span>'+t("subtotal")+'</span><span>'+money(tt.sub)+'</span></div>'+(tt.disc?'<div class="disc"><span>'+t("discount")+' ('+esc(tt.code)+')</span><span>−'+money(tt.disc)+'</span></div>':"")+
   (cust.mode==="delivery"?'<div><span>'+t("delivery")+'</span><span>'+(cust.area?(tt.fee?money(tt.fee):t("free")):"—")+'</span></div>':"")+
   '<div class="tot"><span>'+t("total")+'</span><b>'+money(tt.total)+'</b></div></div>'+
   '<button class="btn btn-crimson cn-wide" type="submit"'+(co.sending?" disabled":"")+'>'+(useDb?t("place"):t("placeWa"))+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>'+
   '<div class="co-err'+(co.err?" on":"")+'">'+esc(co.err)+'</div>'+
   '<div class="co-pay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg><span>'+t("payNote")+'</span></div></aside></form>';
  box.innerHTML=html;
}
function readCheckout(){
  var v=function(id){var el=$("#co_"+id);return el?el.value:""};
  if($("#co_name"))cust.name=v("name").trim();
  if($("#co_phone"))cust.phone=v("phone").trim();
  if($("#co_email"))cust.email=v("email").trim();
  if($("#co_area"))cust.area=v("area");
  if($("#co_address"))cust.address=v("address").trim();
  if($("#co_date"))co.date=v("date");
  if($("#co_time"))co.time=v("time");
  if($("#co_notes"))co.notes=v("notes").trim();
}
function normPhone(s){var d=String(s).replace(/[^\d+]/g,"").replace(/^\+/,"");if(/^9627\d{8}$/.test(d))return "0"+d.slice(3);if(/^7\d{8}$/.test(d))return "0"+d;return d}
function validate(){
  var e={}, tt=totals();
  if(cust.name.length<2)e.name=t("errName");
  if(!/^07[789]\d{7}$/.test(normPhone(cust.phone)))e.phone=t("errPhone");
  if(cust.mode==="delivery"){if(!cust.area)e.area=t("errArea");if(cust.address.length<6)e.address=t("errAddr")}
  if(co.when==="sched"){
    if(!co.date||!co.time)e.date=t("errDate");
    else{var dt=new Date(co.date+"T"+co.time+":00");if(dt<minSchedule())e.date=maxNotice()?t("errNotice",maxNotice()):t("errDate")}
  }
  var err="";
  if(cust.mode==="delivery"&&tt.sub-tt.disc<C.minDeliveryOrder)err=t("errMin",money(C.minDeliveryOrder));
  co.errs=e;co.err=err;
  return !Object.keys(e).length&&!err;
}
function zoneName(id,lg){var z=C.zones.filter(function(z){return z.id===id})[0];return z?(z[lg]||z.en):""}
function buildOrder(){
  var tt=totals(), no="CN-"+Date.now().toString(36).slice(-6).toUpperCase();
  var sched=co.when==="sched"&&co.date&&co.time?new Date(co.date+"T"+co.time+":00").toISOString():null;
  return {
    order_number:no, created_at:new Date().toISOString(), status:"new", language:lang,
    customer_name:cust.name, customer_phone:normPhone(cust.phone), customer_email:cust.email||null,
    fulfillment:cust.mode, area:cust.mode==="delivery"?zoneName(cust.area,"en"):null, address:cust.mode==="delivery"?cust.address:null,
    scheduled_for:sched, payment_method:cust.mode==="delivery"?cust.pay:"counter", notes:co.notes||null,
    items:cart.map(function(l){var p=byId[l.id];return {product_id:p.id,name:p.name.en,name_ar:p.name.ar,options:optText(p,l.sel),selection:l.sel,qty:l.qty,unit_price:unit(p,l.sel),line_total:r2(unit(p,l.sel)*l.qty),note:l.note||null}}),
    subtotal:tt.sub, discount:tt.disc, promo_code:tt.code, delivery_fee:tt.fee, total:tt.total, currency:"JOD"
  };
}
function waText(o){
  var lines=[], cur=t("cur");
  lines.push("🧾 "+t("wa_new")+" · "+o.order_number+" — Central Nassar");
  lines.push("━━━━━━━━━━━━");
  o.items.forEach(function(it){lines.push(it.qty+"× "+(lang==="ar"?it.name_ar:it.name)+(it.options?" ("+it.options+")":"")+" — "+it.line_total.toFixed(2)+" "+cur+(it.note?"\n   ✎ "+it.note:""))});
  lines.push("━━━━━━━━━━━━");
  lines.push(t("wa_sub")+": "+o.subtotal.toFixed(2)+" "+cur);
  if(o.discount)lines.push(t("wa_disc")+" ("+o.promo_code+"): −"+o.discount.toFixed(2)+" "+cur);
  if(o.fulfillment==="delivery")lines.push(t("wa_fee")+": "+(o.delivery_fee?o.delivery_fee.toFixed(2)+" "+cur:t("free")));
  lines.push("*"+t("wa_total")+": "+o.total.toFixed(2)+" "+cur+"*");
  lines.push("━━━━━━━━━━━━");
  lines.push("👤 "+t("wa_name")+": "+o.customer_name);
  lines.push("📞 "+t("wa_phone")+": "+o.customer_phone);
  lines.push(o.fulfillment==="delivery"?"🚚 "+t("wa_dlv")+": "+zoneName(cust.area,lang)+" — "+o.address:"🏠 "+t("wa_pick"));
  lines.push("🕒 "+t("wa_when")+": "+(o.scheduled_for?co.date+" "+co.time:t("asap")));
  lines.push("💳 "+t("wa_pay")+": "+t(o.payment_method==="counter"?"counter":o.payment_method));
  if(o.notes)lines.push("📝 "+t("wa_notes")+": "+o.notes);
  return lines.join("\n");
}
function waUrl(o){return "https://api.whatsapp.com/send?phone="+C.whatsapp+"&text="+encodeURIComponent(waText(o))}
function submitOrder(){
  readCheckout();
  if(!validate()){renderCheckout();var f=$(".fld.err",box)||$(".co-err.on",box);if(f)f.scrollIntoView({behavior:REDUCE?"auto":"smooth",block:"center"});return}
  store.set("cn_customer",cust);
  var o=buildOrder(), sb=C.supabase||{};
  var done=function(viaWa){
    orders.unshift({no:o.order_number,date:o.created_at,total:o.total,count:count(),items:cart.map(function(l){return {id:l.id,sel:l.sel,qty:l.qty,note:l.note}}),wa:waUrl(o)});
    orders=orders.slice(0,20);store.set("cn_orders",orders);
    var url=waUrl(o);cart=[];promo=null;saveCart();refreshCart(false);co.notes="";co.errs={};co.err="";co.sending=false;
    openModal("ok",function(){renderOk(o,url,viaWa)});
  };
  if(sb.url&&sb.anonKey){
    co.sending=true;co.err="";renderCheckout();
    fetch(sb.url.replace(/\/$/,"")+"/rest/v1/"+(sb.table||"orders"),{method:"POST",headers:{"apikey":sb.anonKey,"Authorization":"Bearer "+sb.anonKey,"Content-Type":"application/json","Prefer":"return=minimal"},body:JSON.stringify(o)})
      .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);done(false)})
      .catch(function(){co.sending=false;co.err=t("errSend");renderCheckout()});
  }else{
    window.open(waUrl(o),"_blank","noopener");
    done(true);
  }
}
function renderOk(o,url,viaWa){
  box.innerHTML=closeBtn+'<div class="ok"><div class="ok-seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div><span class="eyebrow">'+t("okEyebrow")+'</span><h3 class="cn-serif">'+t("okH1")+' <em class="gold">'+t("okH2")+'</em></h3><p>'+(viaWa?t("okPWa"):t("okP"))+'</p>'+
   '<div class="ok-no"><small>'+t("orderNo")+'</small>'+esc(o.order_number)+' · '+money(o.total)+'</div><div class="row"><a class="btn btn-line" href="'+url+'" target="_blank" rel="noopener">'+(viaWa?t("openWa"):t("sendWa"))+'</a><button class="btn btn-gold" data-close="modal" data-goshop>'+t("backShop")+'</button></div></div>';
}

/* ---- orders history ---- */
function openOrders(){closeCart();openModal("orders",function(){
  box.innerHTML=closeBtn+'<div class="ord"><span class="eyebrow">Central Nassar</span><h3 class="cn-serif">'+t("ordH")+'</h3>'+(orders.length?'<div class="ord-list">'+orders.map(function(od,i){var d=new Date(od.date);return '<div class="ord-it"><div><b>'+esc(od.no)+'</b><small>'+d.toLocaleString(lang==="ar"?"ar-JO":"en-GB",{dateStyle:"medium",timeStyle:"short"})+' · '+nDishes(od.count)+'</small><small>'+od.items.map(function(it){var p=byId[it.id];return p?it.qty+"× "+esc(L(p.name)):""}).join(" · ")+'</small></div><div class="acts"><b class="cn-serif">'+money(od.total)+'</b><button class="padd" data-reorder="'+i+'">'+t("reorder")+'</button></div></div>'}).join("")+'</div>':'<p style="color:var(--ink-soft)">'+t("ordEmpty")+'</p>')+'</div>';
})}

/* =========================================================
   feedback: toast + fly-to-cart
   ========================================================= */
var toastEl=$("#cnToast"), toastT;
function toast(msg,withView,p){
  var th=p?(p.img&&IMG[p.img]?'<span class="tth"><img src="'+IMG[p.img]+'" alt="" /></span>':'<span class="tth tth--art">'+(GLYPH[(p.art||{}).g]||"")+'</span>'):'<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i>';
  toastEl.innerHTML=th+'<span>'+esc(msg)+'</span>'+(withView?'<button data-opencart>'+t("view")+'</button>':"");
  toastEl.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("on")},2600);
}
/* =========================================================
   FLY-TO-TRAY FX — the dish is lifted into a glowing orb half
   filled with golden samneh, flies into your tray and sheds
   embers & samneh drops on the way; the reverse brings it back.
   One shared rAF loop · transform/opacity only · sprite particles
   ========================================================= */
var NFX=(function(){
  var mob=window.matchMedia("(max-width:760px)").matches;
  var lowEnd=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
  var BUDGET=mob?(lowEnd?55:85):240, MAXFLY=mob?3:5, PUDMAX=mob?4:10;
  var GHEE=["#A67C35","#C9A15A","#D9A54A","#E9C985","#C2410C","#B8862F"];
  var GLOW=["#FFC46B","#FF7A2F","#E9C985","#FFF1D6","#F5B54A"];
  var rnd=function(a,b){return a+Math.random()*(b-a)}, ri=function(n){return Math.random()*n|0};
  var easeIO=function(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}, easeOut=function(k){return 1-Math.pow(1-k,3)};
  var cv=null,cx=null,DPR=1,W=0,H=0,parts=[],flights=[],running=false,lastT=0,ema=16.7,dirty=null,puddles=0;
  var SPR={d:[],s:[]};
  function mkC(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
  function rgba(hex,a){var n=parseInt(hex.slice(1),16);return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"}
  function sprites(){
    if(SPR.d.length)return;
    GHEE.forEach(function(col){
      var c=mkC(80,36),g=c.getContext("2d");g.scale(2,2);
      g.fillStyle=col;g.beginPath();g.moveTo(2,9);g.quadraticCurveTo(22,1.9,31,2);g.arc(31,9,7,-Math.PI/2,Math.PI/2);g.quadraticCurveTo(22,16.1,2,9);g.fill();
      g.globalAlpha=.35;g.fillStyle="#5A2A14";g.beginPath();g.arc(31.7,11.4,4.9,0,Math.PI);g.fill();
      g.globalAlpha=.85;g.fillStyle="#FFF6E3";g.beginPath();g.ellipse(32.8,6.2,2.7,1.5,0,0,6.283);g.fill();
      SPR.d.push(c)});
    GLOW.forEach(function(col){
      var c=mkC(32,32),g=c.getContext("2d"),gr=g.createRadialGradient(16,16,0,16,16,16);
      gr.addColorStop(0,col);gr.addColorStop(.3,col);gr.addColorStop(.38,rgba(col,.32));gr.addColorStop(1,rgba(col,0));
      g.fillStyle=gr;g.fillRect(0,0,32,32);SPR.s.push(c)});
  }
  function size(){
    var w=window.innerWidth,h=Math.max(window.innerHeight,document.documentElement.clientHeight||0);
    if(cv&&w===W&&h<=H&&h>H-140)return;
    W=w;H=h+(mob?80:0);DPR=Math.min(window.devicePixelRatio||1,mob?1.5:2);
    cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+"px";cv.style.height=H+"px";dirty=null;
  }
  function ensure(){
    if(!cv){cv=document.createElement("canvas");cv.className="nfx-cv";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);cx=cv.getContext("2d");sprites()}
    size();
  }
  function q(){return ema>34?.35:(ema>24?.65:1)}
  function drop(x,y,vx,vy,big,life){
    if(parts.length>=BUDGET)return;
    parts.push({k:0,x:x,y:y,vx:vx,vy:vy,r:big?rnd(2.8,5):rnd(1.4,3),s:ri(SPR.d.length),l:0,m:life||(mob?rnd(.8,1.25):rnd(1.1,1.7))});
  }
  function spark(x,y,sp){
    if(parts.length>=BUDGET||(mob&&Math.random()<.4))return;
    var a=rnd(0,6.283),v=rnd(40,sp*60);
    parts.push({k:1,x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(20,90),r:rnd(1,2.6),s:ri(SPR.s.length),l:0,m:mob?rnd(.35,.7):rnd(.5,1.05)});
  }
  function puddle(x,y,r){if(puddles>=PUDMAX)return;puddles++;parts.push({k:2,x:x,y:y,r:1.5,max:r,c:GHEE[ri(GHEE.length)],l:0,m:mob?.9:1.3})}
  function burst(x,y,ns,nd,sp){var f=q();ns=Math.round(ns*f);nd=Math.round(nd*f);
    for(var i=0;i<ns;i++)spark(x,y,sp);for(i=0;i<nd;i++)drop(x+rnd(-14,14),y+rnd(-6,6),rnd(-220,220),rnd(-380,-80),false)}
  function ring(x,y,s,delay){var el=document.createElement("div");el.className="nfx-ring";el.style.left=x+"px";el.style.top=y+"px";el.style.width=el.style.height=s+"px";if(delay)el.style.animationDelay=delay+"ms";document.body.appendChild(el);setTimeout(function(){el.remove()},1000+(delay||0))}
  function pulse(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
  function buzz(p){if(navigator.vibrate)try{navigator.vibrate(p)}catch(_){}}
  function kick(){if(!running){running=true;lastT=0;cv.style.display="block";requestAnimationFrame(loop)}}
  function loop(now){
    var dt=lastT?Math.min(.05,(now-lastT)/1000):1/60;lastT=now;ema=ema*.9+dt*1000*.1;
    for(var f=flights.length-1;f>=0;f--){if(flights[f].step(now,dt)===false)flights.splice(f,1)}
    cx.setTransform(1,0,0,1,0,0);
    if(dirty)cx.clearRect(Math.max(0,dirty[0]*DPR-2),Math.max(0,dirty[1]*DPR-2),(dirty[2]-dirty[0])*DPR+4,(dirty[3]-dirty[1])*DPR+4);
    else cx.clearRect(0,0,cv.width,cv.height);
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,floor=window.innerHeight-3,g=1500*dt,dmp=Math.pow(.4,dt),dmp2=Math.pow(.55,dt);
    for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l+=dt;var k=p.l/p.m;
      if(k>=1){if(p.k===2)puddles--;parts[i]=parts[parts.length-1];parts.pop();continue}
      var a=Math.min(1,(1-k)*1.5),e;
      if(p.k===2){p.r+=(p.max-p.r)*Math.min(1,dt*11);
        cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=a*.5;cx.fillStyle=p.c;cx.beginPath();cx.ellipse(p.x,p.y,p.r,p.r*.26,0,0,6.283);cx.fill();
        e=p.r+2;
      }else if(p.k===0){
        p.vy+=g;p.vx*=dmp;p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.y>floor){puddle(p.x,floor,rnd(8,17)*(p.r/3));if(!mob&&parts.length<BUDGET){parts.push({k:0,x:p.x,y:floor-3,vx:rnd(-90,90),vy:rnd(-200,-80),r:p.r*.4,s:p.s,l:0,m:.35})}parts[i]=parts[parts.length-1];parts.pop();continue}
        var sp=Math.sqrt(p.vx*p.vx+p.vy*p.vy),s=p.r/7*DPR*.5,st=Math.min(1.55,.55+sp/700),c=p.vx/(sp||1),sn=p.vy/(sp||1);
        if(!sp){c=0;sn=1}
        cx.setTransform(c*s*st,sn*s*st,-sn*s,c*s,p.x*DPR,p.y*DPR);cx.globalAlpha=a*.95;cx.drawImage(SPR.d[p.s],-62,-18);
        e=p.r*(2+st*3);
      }else{
        p.vy+=120*dt;p.vx*=dmp2;p.vy*=dmp2;p.x+=p.vx*dt;p.y+=p.vy*dt;
        var z=p.r*2.8/16*DPR;cx.setTransform(z,0,0,z,p.x*DPR,p.y*DPR);cx.globalAlpha=a;cx.drawImage(SPR.s[p.s],-16,-16);
        e=p.r*2.9;
      }
      if(p.x-e<x0)x0=p.x-e;if(p.y-e<y0)y0=p.y-e;if(p.x+e>x1)x1=p.x+e;if(p.y+e>y1)y1=p.y+e;
    }
    cx.globalAlpha=1;
    dirty=x1>x0?[x0,y0,x1,y1]:null;
    if(parts.length||flights.length)requestAnimationFrame(loop);
    else{running=false;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);dirty=null;cv.style.display="none"}
  }
  /* where the cart lives: the cart button in the top bar (the bar is brought back into view during a flight) */
  function showNav(ms){window.__cnNavPin=performance.now()+ms;var nav=$("#nav");if(nav)nav.classList.remove("hide")}
  function target(){
    var nb=$("#cnCartBtn");
    var b=nb&&nb.getBoundingClientRect();
    if(b&&b.width&&b.bottom>-80)return {x:b.left+b.width/2,y:Math.max(b.top+b.height/2,24),el:nb};
    return {x:lang==="ar"?40:innerWidth-40,y:innerHeight-60,el:null};
  }
  function makeOrb(p,D,back){
    var orb=document.createElement("div");orb.className="nfx-orb"+(back?" nfx-orb--back":"");
    orb.style.width=orb.style.height=D+"px";
    if(p.img&&IMG[p.img]){var im=document.createElement("img");im.alt="";im.decoding="sync";im.src=IMG[p.img];orb.appendChild(im)}
    else{var a=p.art||{g:"tray"},ar=document.createElement("span");ar.className="nfx-art"+(a.dark?" dark":"");ar.innerHTML=(GLYPH[a.g]||"");orb.appendChild(ar)}
    var oil=document.createElement("i");oil.className="nfx-oil";orb.appendChild(oil);
    return orb;
  }
  function place(orb,x,y,D,rot,sc,op){orb.style.transform="translate3d("+(x-D/2).toFixed(1)+"px,"+(y-D/2).toFixed(1)+"px,0) rotate("+rot.toFixed(1)+"deg) scale("+sc.toFixed(3)+")";if(op!==undefined)orb.style.opacity=op.toFixed(3)}
  function badgePop(){$$(".cn-badge").forEach(function(b){pulse(b,"cn-bump")})}
  /* dish -> tray */
  function fly(rect,p,btn,done,to){
    if(btn)pulse(btn,"nfx-press");
    if(!to)showNav(2200);
    if(REDUCE||!p||flights.length>=MAXFLY){badgePop();buzz(10);done&&done();return}
    ensure();
    var r=rect&&rect.width?rect:{left:innerWidth/2-60,top:innerHeight*.35-75,width:120,height:150};
    var near=!!to,TG=to||target;
    var D=near?Math.max(54,Math.min(76,r.width*.7)):(mob?68:Math.max(76,Math.min(108,r.width*.42)));
    var sx=r.left+r.width/2,sy=r.top+r.height/2,s0=Math.max(.8,Math.min(2.1,Math.min(r.width,r.height)/D));
    var T1=near?260:(mob?300:420),T2=near?560:(mob?640:900),t0=performance.now(),lx=sx,ly=sy-16,acc=0,c1x=0,c1y=0,init=false;
    var orb=makeOrb(p,D,false);place(orb,sx,sy,D,0,s0,0);document.body.appendChild(orb);
    burst(sx,sy,mob?10:24,mob?6:14,7);buzz(8);
    flights.push({step:function(now,dt){
      var e=now-t0;
      if(e<T1){var k=easeOut(e/T1);place(orb,sx,sy-k*16,D,0,s0+(1-s0)*k+Math.sin(k*Math.PI)*.1,Math.min(1,e/110));return}
      var tg=TG();
      if(!init){init=true;c1x=sx+(tg.x-sx)*.15;c1y=Math.max(80,Math.min(sy,tg.y+200)-Math.max(150,innerHeight*.26))}
      var k2=Math.min((e-T1)/T2,1),qq=easeIO(k2),u=1-qq;
      var ix=u*u*sx+2*u*qq*c1x+qq*qq*tg.x,iy=u*u*(sy-16)+2*u*qq*c1y+qq*qq*tg.y;
      var vx=(ix-lx)/Math.max(dt,.008),vy=(iy-ly)/Math.max(dt,.008);lx=ix;ly=iy;
      var sc=1-qq*.72,tilt=Math.max(-50,Math.min(50,vx*.035))+Math.sin(k2*9)*5;
      place(orb,ix,iy,D,tilt,sc,1);
      if(k2<.88){acc+=dt*(mob?26:95)*q();var rr=D*sc*.45;
        while(acc>=1){acc--;drop(ix+rnd(-rr*.55,rr*.55),iy+rr*.78,-vx*.2+rnd(-50,50),-vy*.1+rnd(15,110),Math.random()<.22)}}
      if(Math.random()<(mob?.3:.7))spark(ix+rnd(-8,8),iy+rnd(-8,8),2.2);
      if(k2<1)return;
      var a=orb.animate([{opacity:1,transform:orb.style.transform},{opacity:0,transform:"translate3d("+(tg.x-D/2).toFixed(1)+"px,"+(tg.y-D/2).toFixed(1)+"px,0) scale(0)"}],{duration:200,easing:"cubic-bezier(.6,0,.9,.3)",fill:"forwards"});
      a.onfinish=function(){orb.remove()};setTimeout(function(){orb.isConnected&&orb.remove()},400);
      ring(tg.x,tg.y,near?70:90,0);if(!mob&&!near)ring(tg.x,tg.y,140,90);
      burst(tg.x,tg.y,mob?14:40,mob?4:12,8);
      if(tg.el)pulse(tg.el,tg.cls||"nfx-hit");
      badgePop();buzz([12,40,18]);
      done&&done();
      return false;
    }});
    kick();
  }
  /* tray -> back to its place on the card */
  function back(dest,p,btn,done,from){
    if(btn)pulse(btn,"nfx-press");
    if(!from)showNav(1800);
    if(REDUCE||!p||flights.length>=MAXFLY){buzz(8);done&&done();return}
    ensure();var SRC=from||target,near=!!from;
    var d0=dest(),r0=d0.r&&d0.r.width?d0.r:{left:innerWidth/2-60,top:innerHeight*.45-75,width:120,height:150};
    var D=near?Math.max(54,Math.min(76,r0.width*.7)):(mob?64:Math.max(72,Math.min(104,r0.width*.42)));
    var s=SRC();if(s.el)pulse(s.el,s.cls==="nfx-soft"?"nfx-soft":"nfx-out");
    ring(s.x,s.y,near?66:90,0);
    burst(s.x,s.y,near?10:(mob?10:22),0,5);buzz(10);
    var T0=near?160:200,T1=near?520:(mob?600:860),T2=near?300:(mob?300:420),t0=performance.now(),bx=s.x,by=s.y,lx=bx,ly=by,cxp=0,cyp=0,started=false,landed=false,acc=0;
    var orb=makeOrb(p,D,true);place(orb,bx,by,D,0,.05,1);document.body.appendChild(orb);
    function cur(){var d=dest();return d.r&&d.r.width?d:{r:r0,el:null}}
    flights.push({step:function(now,dt){
      var e=now-t0;
      if(e<T0){s=SRC();bx=s.x;by=s.y;lx=bx;ly=by;place(orb,bx,by,D,0,.05+easeOut(e/T0)*.27,1);return}
      var d=cur(),r=d.r,ex=r.left+r.width/2,ey=r.top+r.height/2;
      if(!started){started=true;cxp=bx+(ex-bx)*.85;cyp=Math.max(60,Math.min(by,ey)-(near?70:Math.max(130,innerHeight*.2)))}
      var e1=e-T0;
      if(e1<T1){var k2=e1/T1,qq=easeIO(k2),u=1-qq;
        var ix=u*u*bx+2*u*qq*cxp+qq*qq*ex,iy=u*u*by+2*u*qq*cyp+qq*qq*ey;
        var vx=(ix-lx)/Math.max(dt,.008),vy=(iy-ly)/Math.max(dt,.008);lx=ix;ly=iy;
        var sc=.32+qq*.68;place(orb,ix,iy,D,Math.max(-45,Math.min(45,vx*.035))+Math.sin(k2*8)*4,sc,1);
        if(k2<.9){acc+=dt*(mob?16:60)*q();var rr=D*sc*.45;while(acc>=1){acc--;drop(ix+rnd(-rr*.5,rr*.5),iy+rr*.78,-vx*.18+rnd(-45,45),-vy*.1+rnd(15,95),Math.random()<.18)}}
        if(Math.random()<(mob?.25:.55))spark(ix+rnd(-8,8),iy+rnd(-8,8),2);
        return;
      }
      var k3=Math.min((e1-T1)/T2,1),m=easeOut(k3),full=Math.max(1,Math.min(2.4,Math.min(r.width,r.height)/D));
      if(!landed){landed=true;orb.classList.add("is-land");
        burst(ex,ey,near?12:(mob?12:28),0,5);
        var nd=Math.round((near?4:(mob?4:10))*q());for(var g2=0;g2<nd;g2++)drop(ex+rnd(-r.width*.25,r.width*.25),r.top+r.height*.82,rnd(-180,180),rnd(-300,-60),false);
        if(!near&&!mob)puddle(ex,Math.min(innerHeight-4,r.top+r.height*.9),Math.min(70,r.width*.42));
      }
      place(orb,ex,ey,D,0,1+(full-1)*m,1-m*m);
      if(k3<1)return;
      orb.remove();
      if(d.el)pulse(d.el,"nfx-land");
      done&&done();
      return false;
    }});
    kick();
  }
  return {fly:fly,back:back};
})();
/* where the dish leaves from / returns to */
function srcImg(el){
  if(!el)return null;
  var c=el.closest(".pcard,.citem,.pm,.planner");
  if(!c)return el;
  return c.querySelector(".pcard__media,.cthumb,.pm-media .pimg")||el;
}
function drawerTgt(){var h=$("#cnDrawer .dr-head h3"),r=h.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,el:h,cls:"nfx-soft"}}
function fly(srcEl,p){
  try{
    if(srcEl&&srcEl.closest("#cnDrawer")){var th=srcImg(srcEl);return NFX.fly(th.getBoundingClientRect(),p,srcEl,null,drawerTgt)}
    var im=srcImg(srcEl);NFX.fly(im?im.getBoundingClientRect():null,p,srcEl&&srcEl.tagName==="BUTTON"?srcEl:null);
  }catch(e){}
}
function flyBack(btn,p,lineIdx){
  try{
    if(btn.closest("#cnDrawer")){
      var r0=(srcImg(btn)||btn).getBoundingClientRect();
      return NFX.back(function(){var b=$('#drBody [data-dec="'+lineIdx+'"]'),n=b&&b.closest(".citem"),e=n&&n.querySelector(".cthumb");return e?{r:e.getBoundingClientRect(),el:e}:{r:r0,el:null}},p,btn,null,drawerTgt);
    }
    var c=btn.closest(".pcard"),e=c&&c.querySelector(".pcard__media"),r1=e&&e.getBoundingClientRect();
    NFX.back(function(){return e&&e.isConnected?{r:e.getBoundingClientRect(),el:e}:{r:r1,el:null}},p,btn,null);
  }catch(_){}
}

/* =========================================================
   events (delegated)
   ========================================================= */
document.addEventListener("click",function(e){
  var el=e.target.closest("[data-size],[data-cadd],[data-cinc],[data-cdec],[data-open],[data-quick],[data-fav],[data-cat],[data-close],[data-checkout],[data-inc],[data-dec],[data-rm],[data-clear],[data-orders],[data-reorder],[data-opencart],[data-g],[data-pmq],[data-seg],[data-pl],[data-reset],[data-goshop],#pmAdd,#plAdd,#cnCartBtn,#cnLang,#shopReset");
  if(!el)return;
  var d=el.dataset;
  if(el.id==="cnLang"){e.preventDefault();setLang(lang==="ar"?"en":"ar");return}
  if(el.id==="cnCartBtn"||d.opencart!=null){e.preventDefault();toastEl.classList.remove("on");openCart();return}
  if(d.goshop!=null){e.preventDefault();closeCart();if(modalKind)closeModal();var s=$("#shop");if(s)window.scrollTo({top:s.getBoundingClientRect().top+scrollY-20,behavior:REDUCE?"auto":"smooth"});return}
  if(d.close==="drawer"){closeCart();return}
  if(d.close==="modal"){closeModal();return}
  if(d.size){e.preventDefault();e.stopPropagation();setSize(d.size,d.sz);return}
  if(d.cadd||d.cinc){e.preventDefault();e.stopPropagation();var cid=d.cadd||d.cinc,cp=byId[cid];if(!cp)return;if(cardQty(cp)>=99)return;lastChanged=cid;addToCart(cid,cardSel(cp),1,"",el,!!d.cinc);return}
  if(d.cdec){e.preventDefault();e.stopPropagation();var dp=byId[d.cdec];if(!dp)return;var ds=cardSel(dp),dk=lineKey(dp.id,ds,""),ex=-1,lm=-1;
    cart.forEach(function(l,i){if(l.id===dp.id&&sameSize(dp,l,ds)){lm=i;if(lineKey(l.id,l.sel,l.note)===dk)ex=i}});
    var di=ex>-1?ex:lm;if(di<0)return;flyBack(el,dp);lastChanged=dp.id;cart[di].qty--;if(cart[di].qty<1)cart.splice(di,1);saveCart();refreshCart(true);return}
  if(d.fav){e.preventDefault();e.stopPropagation();var i=favs.indexOf(d.fav);if(i>-1)favs.splice(i,1);else favs.push(d.fav);store.set("cn_fav",favs);el.classList.toggle("on",i<0);el.classList.remove("cn-bump");void el.offsetWidth;el.classList.add("cn-bump");var fe=favs.indexOf(d.fav)>-1;el.setAttribute("aria-pressed",fe);if(view.cat==="fav"&&!favs.length)view.cat="all";renderCats(true);syncCats();if(view.cat==="fav"||view.cat==="all"&&!favs.length&&!fe)renderGrid();return}
  if(d.quick){e.preventDefault();e.stopPropagation();addToCart(d.quick,null,1,"",el);return}
  if(d.open){e.preventDefault();openProduct(d.open);return}
  if(d.cat){e.preventDefault();setCat(d.cat,{reveal:true});return}
  if(d.reset!=null||el.id==="shopReset"){view.q="";var q=$("#shopQ");if(q)q.value="";var wasAll=view.cat==="all";setCat("all");if(wasAll)renderGrid();return}
  if(d.checkout!=null){openCheckout();return}
  if(d.inc!=null){var il=cart[+d.inc];if(!il)return;il.qty++;lastChanged=il.id;fly(el,byId[il.id]);saveCart();refreshCart(true);return}
  if(d.dec!=null){var l=cart[+d.dec];if(!l)return;flyBack(el,byId[l.id],l.qty>1?+d.dec:-1);lastChanged=l.id;l.qty--;if(l.qty<1)cart.splice(+d.dec,1);saveCart();refreshCart(false);return}
  if(d.rm!=null){cart.splice(+d.rm,1);saveCart();refreshCart(false);return}
  if(d.clear!=null){cart=[];promo=null;saveCart();refreshCart(false);return}
  if(d.orders!=null){openOrders();return}
  if(d.reorder!=null){var od=orders[+d.reorder];od.items.forEach(function(it){if(byId[it.id])addToCart(it.id,it.sel,it.qty,it.note,null,true)});closeModal();openCart();return}
  if(d.g){var p=byId[pm.id],g=(p.opts||[]).filter(function(g){return g.id===d.g})[0];if(!g)return;pm.note=($("#pmNote")||{}).value||pm.note;if(g.type==="one")pm.sel[g.id]=d.c;else{var a=pm.sel[g.id],k=a.indexOf(d.c);if(k>-1)a.splice(k,1);else a.push(d.c)}renderProduct();return}
  if(d.pmq){pm.note=($("#pmNote")||{}).value||pm.note;pm.qty=Math.max(1,Math.min(99,pm.qty+(+d.pmq)));renderProduct();return}
  if(el.id==="pmAdd"){var note=(($("#pmNote")||{}).value||"").trim();var sel=JSON.parse(JSON.stringify(pm.sel));addToCart(pm.id,sel,pm.qty,note,el);closeModal();return}
  if(d.seg){readCheckout();if(d.seg==="mode"){cust.mode=d.v;cust.pay=d.v==="pickup"?"counter":(cust.pay==="counter"?"cash":cust.pay)}else if(d.seg==="when"){if(el.disabled)return;co.when=d.v}else if(d.seg==="pay")cust.pay=d.v;co.errs={};co.err="";renderCheckout();return}
  if(d.pl){plDish=d.pl;renderPlanner();return}
  if(el.id==="plAdd"){planItems().forEach(function(it,i){addToCart(it.id,it.sel,it.qty,"",i===0?el:null,true)});toast(t("added"),true);return}
},true);

document.addEventListener("submit",function(e){
  if(e.target.id==="promoF"){e.preventDefault();var v=($("#promoIn").value||"").trim().toUpperCase();promo=v||null;saveCart();refreshCart(false);return}
  if(e.target.id==="coForm"){e.preventDefault();if(!co.sending)submitOrder()}
});
document.addEventListener("change",function(e){
  if(e.target.id==="shopSort"){view.sort=e.target.value;renderGrid()}
  if(e.target.closest&&e.target.closest("#coForm")&&(e.target.id==="co_area")){readCheckout();co.errs={};renderCheckout()}
});
var qT;document.addEventListener("input",function(e){
  if(e.target.id==="shopQ"){clearTimeout(qT);qT=setTimeout(function(){view.q=e.target.value;if(view.q&&view.cat!=="all"){view.cat="all";syncCats()}renderGrid()},160)}
  if(e.target.id==="plRange")renderPlanner();
});
addEventListener("keydown",function(e){if(e.key==="Escape"){if(modal.classList.contains("on"))closeModal();else if(drawer.classList.contains("on"))closeCart()}});
scrim.addEventListener("click",closeCart);

/* big cursor on store elements (matches the site cursor) */
var cur=$(".cursor");
if(cur){document.addEventListener("mouseover",function(e){if(e.target.closest&&e.target.closest(".pcard,.catc,.mchip,.size,.add,.qstep__btn,.ochip,.seg button,.cn-icobtn,.padd,.ups button"))cur.classList.add("big")});document.addEventListener("mouseout",function(e){if(e.target.closest&&e.target.closest(".pcard,.catc,.mchip,.size,.add,.qstep__btn,.ochip,.seg button,.cn-icobtn,.padd,.ups button"))cur.classList.remove("big")})}

/* nav: highlight Shop link when in view */
var shopSec=$("#shop"), shopLink=$('.nav-links a[href="#shop"]');
if(shopSec&&shopLink&&"IntersectionObserver" in window){new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){$$(".nav-links a").forEach(function(a){a.classList.toggle("on",a===shopLink)})}})},{rootMargin:"-45% 0px -50% 0px"}).observe(shopSec)}

/* boot */
applyLang();
if(/^#p\//.test(location.hash)){var pid=location.hash.slice(3);if(byId[pid])setTimeout(function(){openProduct(pid)},400)}
window.CNStore={add:addToCart,open:openProduct,cart:function(){return cart},openCart:openCart,setLang:setLang};
})();
