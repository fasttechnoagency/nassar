(function(){
  if(!window.OLGA_GOV||!OLGA_GOV.mob||!window.IntersectionObserver) return;
  var r=document.getElementById("olh-root"), g=document.getElementById("pgrid"); if(!r||!g) return;
  var inGrid=false, quiet=false, qt=0;
  function upd(){ r.classList.toggle("olh-shop",inGrid); r.classList.toggle("olh-shop-quiet",inGrid&&quiet); }
  new IntersectionObserver(function(es){ inGrid=es[0].isIntersecting; clearTimeout(qt);
    if(inGrid&&!quiet) qt=setTimeout(function(){ quiet=true; upd(); },2600);   /* her line about the shop is seen, then she tucks away */
    upd(); },{rootMargin:"0px 0px -30% 0px"}).observe(g);
  document.addEventListener("touchstart",function(e){ if(inGrid&&!quiet&&!r.contains(e.target)){ quiet=true; upd(); } },{passive:true});
})();
