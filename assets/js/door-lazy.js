/* Loads the 3D storefront door (three.js + scene) only after the home page is visible,
   so the first screen on mobile paints instantly. Starts on first scroll/touch or when the browser is idle. */
(function(){
  var FILES=["assets/js/vendor/three.min.js", "assets/js/door-assets.js", "assets/js/inside-tour.js", "assets/js/door-intro.js"], started=false;
  if(location.protocol==="file:")FILES.splice(3,0,"assets/data/door-offline.js");
  function load(i){ if(i>=FILES.length)return; var s=document.createElement("script"); s.src=FILES[i]; s.async=false; s.onload=s.onerror=function(){load(i+1)}; document.body.appendChild(s); }
  function start(){ if(started)return; started=true; ["scroll","touchstart","wheel","keydown"].forEach(function(e){removeEventListener(e,start)}); load(0); }
  function whenReady(cb){ var r=document.documentElement; if(r.classList.contains("ready"))return cb(); var mo=new MutationObserver(function(){ if(r.classList.contains("ready")){mo.disconnect();cb()} }); mo.observe(r,{attributes:true,attributeFilter:["class"]}); setTimeout(function(){mo.disconnect();cb()},4500); }
  ["scroll","touchstart","wheel","keydown"].forEach(function(e){addEventListener(e,start,{passive:true,once:true})});
  whenReady(function(){ (window.requestIdleCallback||function(f){setTimeout(f,200)})(start,{timeout:1200}); });
})();
