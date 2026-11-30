/* Apply the bilingual static-page copy without touching store behaviour. */
(function(){
  "use strict";
  function apply(lang){
    var content=window.CN_SITE_CONTENT;
    if(!content)return;
    var ar=lang==="ar", root=document.documentElement;
    root.lang=ar?"ar":"en";
    root.dir=ar?"rtl":"ltr";

    content.copy.forEach(function(item){
      var value=item[ar?"ar":"en"];
      Array.prototype.forEach.call(document.querySelectorAll(item.selector),function(el){
        if(item.html)el.innerHTML=value;
        else if(el.childNodes.length===1&&el.firstChild.nodeType===3)el.textContent=value;
        else{
          /* Preserve decorative icons and reveal wrappers when only the text changes. */
          var textNodes=Array.prototype.filter.call(el.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()});
          if(textNodes.length){textNodes[0].textContent=value;textNodes.slice(1).forEach(function(n){n.textContent=""})}
          else el.textContent=value;
        }
      });
    });

    content.attributes.forEach(function(item){
      Array.prototype.forEach.call(document.querySelectorAll(item.selector),function(el){
        el.setAttribute(item.attribute,item[ar?"ar":"en"]);
      });
    });

    var meta=content.meta;
    document.title=meta.title[lang];
    var descriptions=document.querySelectorAll('meta[name="description"],meta[property="og:description"]');
    Array.prototype.forEach.call(descriptions,function(el){el.setAttribute("content",el.getAttribute("property")==="og:description"?meta.ogDescription[lang]:meta.description[lang])});
    var ogTitle=document.querySelector('meta[property="og:title"]');
    if(ogTitle)ogTitle.setAttribute("content",meta.ogTitle[lang]);

    var wa=content.whatsapp[lang], number=(window.CN_STORE_CONFIG||{}).whatsapp||"962790991111";
    Array.prototype.forEach.call(document.querySelectorAll("[data-wa]"),function(el){
      el.setAttribute("data-wa",wa);
      el.setAttribute("href","https://wa.me/"+number+"?text="+encodeURIComponent(wa));
      el.setAttribute("target","_blank");
      el.setAttribute("rel","noopener");
    });
  }
  window.CNSiteLanguage={apply:apply};
})();
