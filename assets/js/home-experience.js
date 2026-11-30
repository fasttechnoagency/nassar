(function(){
"use strict";
var WA="962790991111";
var REDUCE=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v}, lerp=function(a,b,t){return a+(b-a)*t};
var map=function(v,a,b){return clamp((v-a)/(b-a),0,1)};
var easeIO=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var easeOut=function(t){return 1-Math.pow(1-t,3)};

/* WhatsApp links */
$$("[data-wa]").forEach(function(a){a.href="https://wa.me/"+WA+"?text="+encodeURIComponent(a.getAttribute("data-wa"));a.target="_blank";a.rel="noopener"});

/* split hero title into letters */
var h1=$("#heroH1"), txt=h1.textContent; h1.textContent="";
txt.split("").forEach(function(c,i){var s=document.createElement("span");if(c===" "){s.className="sp";}else{s.className="ch";s.textContent=c;s.style.transitionDelay=(0.25+i*0.055)+"s";}s.setAttribute("aria-hidden","true");h1.appendChild(s)});

/* split headings into words */
$$(".split").forEach(function(el){
  var nodes=Array.prototype.slice.call(el.childNodes), out=document.createDocumentFragment(), k=0;
  nodes.forEach(function(n){
    var isEl=n.nodeType===1, text=n.textContent, words=text.split(/(\s+)/);
    words.forEach(function(w){
      if(!w) return; if(/^\s+$/.test(w)){out.appendChild(document.createTextNode(" "));return;}
      var o=document.createElement("span");o.className="w";var i=document.createElement("span");i.textContent=w;
      if(isEl){i.className=n.className;}
      i.style.transitionDelay=(k++*0.06)+"s";o.appendChild(i);out.appendChild(o);
    });
  });
  el.textContent="";el.appendChild(out);
});

/* reveal on view */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;(t.__rv||[t]).forEach(function(x){x.classList.add("in")});io.unobserve(t)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  $$(".rv,.split").forEach(function(el){io.observe(el)});
  /* clip-path hides an element from IntersectionObserver, so watch the mask's parent instead */
  $$(".mask").forEach(function(el){var p=el.parentElement;p.__rv=(p.__rv||[]).concat(el);io.observe(p)});
}else{$$(".rv,.split,.mask").forEach(function(el){el.classList.add("in")})}

/* ---------- film: one continuous, real shot — warm liquid jameed poured over the whole tray,
   then the chef's black-gloved hand crowning it with fried almonds. Scroll scrubs the footage;
   neighbouring frames are cross-blended so motion stays fluid at any scroll speed. ---------- */
var F=window.__CN_FRAMES__||[], N=F.length, imgs=new Array(N), loaded=0, loader=$("#loader"), bar=$("#loadbar");
var canvas=$("#canvas"), ctx=canvas.getContext("2d",{alpha:false}), cw=0, ch=0, DPR=1, start=Date.now(), ready=false, lastKey="";
var IW=1600, IH=900;
/* the part of the hero scroll that plays the footage (the rest is the arch opening and the final card) */
var FILM_A=0.10, FILM_B=0.90;
var FIRST=Math.min(N,6);function onLoad(){loaded++;bar.style.transform="scaleX("+Math.min(1,loaded/FIRST)+")";if(loaded>=FIRST&&imgs[0]&&imgs[0].complete)finish()}
function finish(){if(ready)return;var wait=Math.max(0,350-(Date.now()-start));setTimeout(function(){loader.classList.add("done");document.documentElement.classList.add("ready");ready=true;lastKey="";setTimeout(function(){loader.style.display="none"},1300)},wait)}
window.__CN_IMGS__=imgs;for(var i=0;i<N;i++){(function(i){var im=new Image();im.decoding="async";try{im.fetchPriority=i<FIRST?"high":"low"}catch(e){}im.onload=function(){if(im.decode){im.decode().then(onLoad,onLoad)}else onLoad()};im.onerror=onLoad;im.src=__cnSrc(F[i]);imgs[i]=im})(i)}
if(!N)finish();
setTimeout(function(){if(!ready)finish()},4000);

function sizeCanvas(){DPR=Math.min(window.devicePixelRatio||1,2);cw=canvas.clientWidth;ch=canvas.clientHeight;canvas.width=Math.round(cw*DPR);canvas.height=Math.round(ch*DPR);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";lastKey=""}
function frame(k){var j=k;while(j>0&&!(imgs[j]&&imgs[j].complete&&imgs[j].naturalWidth))j--;var im=imgs[j];return im&&im.naturalWidth?im:null}

function render(p){
  var fp=map(p,FILM_A,FILM_B)*(N-1), i0=Math.floor(fp), i1=Math.min(N-1,i0+1), mix=Math.round((fp-i0)*24)/24;
  var zoom=(1.10-0.10*easeOut(map(p,0,0.18)))*(1+0.05*easeIO(map(p,0.90,1)));
  var key=i0+"|"+mix+"|"+zoom.toFixed(4)+"|"+cw+"x"+ch;
  if(key===lastKey)return;
  var a=frame(i0), b=frame(i1);if(!a)return;
  lastKey=key;
  var s=Math.max(cw/IW,ch/IH)*zoom, dw=IW*s, dh=IH*s, fx=cw<ch?0.56:0.5, dx=(cw-dw)*fx, dy=(ch-dh)*0.5;
  ctx.setTransform(DPR*s,0,0,DPR*s,DPR*dx,DPR*dy);
  ctx.globalAlpha=1;ctx.drawImage(a,0,0,IW,IH);
  if(b&&b!==a&&mix>0){ctx.globalAlpha=mix;ctx.drawImage(b,0,0,IW,IH);ctx.globalAlpha=1}
  ctx.setTransform(1,0,0,1,0,0);
}

/* ---------- elements ---------- */
var nav=$("#nav"), hero=$("#top"), film=$("#film"), archLine=$("#archLine"), sealRing=$("#sealRing"), heroTitle=$("#heroTitle"), heroSub=$("#heroSub"), sideL=$("#sideL"), sideR=$("#sideR"), rail=$("#rail"), railItems=$$("#rail div"), heroProg=$("#heroProg");
var chaps=$$(".chap").map(function(el){return {el:el,a:parseFloat(el.dataset.in),b:parseFloat(el.dataset.out),final:el.classList.contains("final")}});
var menu=$("#menu"), track=$("#track"), hsBar=$("#hsBar"), hsNum=$("#hsNum"), dishes=$$(".dish");
var waF=$("#waFloat"), pars=$$("[data-par]");
var vw=innerWidth, vh=innerHeight, pin=true;

function layout(){
  vw=innerWidth; vh=innerHeight;
  pin=vw>980 && !("ontouchstart" in window && vw<1200);
  document.documentElement.classList.toggle("no-pin",!pin);
  if(pin&&menu&&track){var dist=track.scrollWidth-vw; menu.style.height=(vh+Math.max(0,dist))+"px"}else if(menu){menu.style.height=""}
  sizeCanvas();
}
addEventListener("resize",function(){layout()});
layout();

/* arch geometry for the hero opening */
function archBox(e){
  var mobile=vw<760||vw/vh<0.9;
  var h0=mobile?vh*0.44:vh*0.5, w0=mobile?Math.min(vw*0.72,h0*0.82):Math.min(vw*0.32,540);
  var cx=vw/2, top0=mobile?vh*0.37:vh*0.30;
  var l=lerp(cx-w0/2,0,e), r=lerp(vw-(cx+w0/2),0,e), t=lerp(top0,0,e), b=lerp(vh-(top0+h0),0,e);
  var R=lerp(w0/2,0,e), R2=lerp(18,0,e);
  return {l:l,r:r,t:t,b:b,R:R,R2:R2};
}

/* ---------- scroll loop ---------- */
var sy=scrollY, target=scrollY, lastDir=0, lastY=scrollY, t0=performance.now();
addEventListener("scroll",function(){target=scrollY},{passive:true});
function sectionProgress(el){var r=el.getBoundingClientRect();var len=el.offsetHeight-vh;return len>0?clamp(-r.top/len,0,1):0}

function tick(now){
  sy=lerp(sy,target,REDUCE?1:0.14); if(Math.abs(sy-target)<.1)sy=target;
  var dt=Math.min(64,now-t0); t0=now;

  /* nav */
  var y=target; var dir=y>lastY?1:y<lastY?-1:0; if(dir)lastDir=dir; lastY=y;
  nav.classList.toggle("solid",y>vh*0.6);
  if(window.__cnNavPin){if(dir<0||(dir>0&&performance.now()>window.__cnNavPin))window.__cnNavPin=0}
  nav.classList.toggle("hide",!window.__cnNavPin&&lastDir>0&&y>vh*1.2&&!document.body.classList.contains("menu-open")&&!document.documentElement.classList.contains("menu-open"));

  /* hero */
  var hr=hero.getBoundingClientRect();
  if(hr.bottom>0){
    var len=hero.offsetHeight-vh, p=clamp((sy-hero.offsetTop)/len,0,1);
    var e=window.__cn3d?1:easeIO(map(p,0.0,0.17));
    var g=archBox(e);
    var cp="inset("+g.t.toFixed(1)+"px "+g.r.toFixed(1)+"px "+g.b.toFixed(1)+"px "+g.l.toFixed(1)+"px round "+g.R.toFixed(1)+"px "+g.R.toFixed(1)+"px "+g.R2.toFixed(1)+"px "+g.R2.toFixed(1)+"px)";
    film.style.clipPath=cp; film.style.webkitClipPath=cp;
    var off=16; archLine.style.left=(g.l-off)+"px";archLine.style.top=(g.t-off)+"px";archLine.style.width=(vw-g.l-g.r+off*2)+"px";archLine.style.height=(vh-g.t-g.b+off*2)+"px";
    archLine.style.borderRadius=(g.R+off)+"px "+(g.R+off)+"px "+(g.R2+off)+"px "+(g.R2+off)+"px";archLine.style.opacity=(1-e)*(ready?1:0);
    sealRing.style.opacity=(0.55*(1-e)).toFixed(3); sealRing.style.transform="translate(-50%,-50%) scale("+(1+e*0.6)+")";
    var tE=map(p,0,0.12);
    heroTitle.style.opacity=(1-tE).toFixed(3); heroTitle.style.transform="translateY("+(-tE*80)+"px)"; h1.style.letterSpacing=(0.02+tE*0.25)+"em";
    heroSub.style.opacity=(1-map(p,0,0.06)).toFixed(3); sideL.style.opacity=sideR.style.opacity=(1-map(p,0,0.08)).toFixed(3);
    if(window.__cn3d)window.__cn3d(p);else if(ready)render(p);
    var active=0;
    chaps.forEach(function(c,ci){
      var fi=map(p,c.a,c.a+0.05), fo=1-map(p,c.b-0.05,c.b), o=Math.min(fi,fo);
      var ty=(1-fi)*40-(1-fo)*40;
      c.el.style.opacity=o.toFixed(3);
      c.el.style.filter=o<.99?"blur("+((1-o)*8).toFixed(1)+"px)":"none";
      c.el.style.transform=c.final?"translate(-50%,calc(-50% + "+ty.toFixed(1)+"px))":"translateY("+ty.toFixed(1)+"px)";
      c.el.style.pointerEvents=o>.5?"auto":"none";
      if(p>=c.a)active=ci+1;
    });
    rail.classList.toggle("on",p>0.05&&p<0.99);
    railItems.forEach(function(r,ri){r.classList.toggle("on",ri===active)});
    heroProg.style.transform="scaleX("+p.toFixed(4)+")";
  }

  /* horizontal menu */
  if(pin&&menu&&track){
    var mp=sectionProgress(menu), dist=track.scrollWidth-vw;
    track.style.transform="translate3d("+(-mp*dist).toFixed(1)+"px,0,0)";
    hsBar.style.transform="scaleX("+mp.toFixed(4)+")";
    var n=Math.min(dishes.length,Math.round(mp*(dishes.length-1))+1); hsNum.textContent=(n<10?"0":"")+n;
  }

  /* parallax */
  pars.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;var c=(r.top+r.height/2-vh/2);el.style.transform="translate3d(0,"+(c*parseFloat(el.dataset.par)).toFixed(1)+"px,0)"});

  waF.classList.toggle("on",target>hero.offsetTop+hero.offsetHeight-vh*0.6);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* active nav link */
var links=$$(".nav-links a");
if("IntersectionObserver" in window){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle("on",l.getAttribute("href")==="#"+e.target.id)})}})},{rootMargin:"-45% 0px -50% 0px"});["jameed","menu","story","reels","visit"].forEach(function(id){var s=document.getElementById(id);if(s)so.observe(s)})}

/* smooth anchor navigation */
$$('a[href^="#"]').forEach(function(a){a.addEventListener("click",function(ev){var id=a.getAttribute("href");if(id.length<2&&id!=="#")return;if(id==="#")return;var t=document.querySelector(id);if(!t)return;ev.preventDefault();closeMenu();var y=id==="#top"?0:t.getBoundingClientRect().top+scrollY-(id==="#menu"?0:20);window.scrollTo({top:y,behavior:REDUCE?"auto":"smooth"})})});

/* mobile menu */
var burger=$("#burger"), root=document.documentElement;
function closeMenu(){root.classList.remove("menu-open");burger.setAttribute("aria-expanded","false");document.body.classList.remove("locked")}
burger.addEventListener("click",function(){var o=root.classList.toggle("menu-open");burger.setAttribute("aria-expanded",o?"true":"false");document.body.classList.toggle("locked",o)});
$$(".mmenu a.m").forEach(function(a,i){a.style.transitionDelay=(0.25+i*0.07)+"s"});

/* reels lightbox */
var lb=$("#lb"), lbFrame=$("#lbFrame"), lbOpen=$("#lbOpen");
$$(".reel").forEach(function(r){r.addEventListener("click",function(){var id=r.dataset.id;lbFrame.src="https://www.instagram.com/reel/"+id+"/embed/";lbOpen.href="https://www.instagram.com/reel/"+id+"/";lb.classList.add("on");document.body.classList.add("locked")});r.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();r.click()}})});
function closeLb(){lb.classList.remove("on");document.body.classList.remove("locked");setTimeout(function(){lbFrame.src="about:blank"},500)}
$("#lbX").addEventListener("click",closeLb);lb.addEventListener("click",function(e){if(e.target===lb)closeLb()});
addEventListener("keydown",function(e){if(e.key==="Escape"){closeLb();closeMenu()}});

/* cursor */
var cur=$(".cursor");
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!REDUCE){
  var mx=-100,my=-100,cx=-100,cy=-100;
  addEventListener("mousemove",function(e){mx=e.clientX;my=e.clientY});
  (function loop(){cx=lerp(cx,mx,.2);cy=lerp(cy,my,.2);cur.style.transform="translate3d("+cx+"px,"+cy+"px,0)";requestAnimationFrame(loop)})();
  $$("a,button,.reel,.dish").forEach(function(el){el.addEventListener("mouseenter",function(){cur.classList.add("big")});el.addEventListener("mouseleave",function(){cur.classList.remove("big")})});
  /* magnetic buttons */
  $$(".btn").forEach(function(b){b.addEventListener("mousemove",function(e){var r=b.getBoundingClientRect();b.style.transform="translate("+((e.clientX-r.left-r.width/2)*0.18)+"px,"+((e.clientY-r.top-r.height/2)*0.25)+"px)"});b.addEventListener("mouseleave",function(){b.style.transform=""})});
}
})();
