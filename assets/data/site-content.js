/* =========================================================
   CENTRAL NASSAR — Bilingual page copy
   Static home, door, story, reels, visit and footer content.
   Product, cart and checkout copy lives in store-config.js.
   ========================================================= */
(function(){
  function c(selector,en,ar,html){return {selector:selector,en:en,ar:ar,html:!!html}}
  function a(selector,attribute,en,ar){return {selector:selector,attribute:attribute,en:en,ar:ar}}

  window.CN_SITE_CONTENT={
    meta:{
      title:{
        en:"Central Nassar — Order Mansaf, Grills & Baladi Lamb Online · Amman",
        ar:"نصّار المركزي — اطلب المنسف والمشاوي واللحم البلدي في عمّان"
      },
      description:{
        en:"Central Nassar Restaurant, Amman — royal Jordanian mansaf with Jameed Karaki, fresh baladi lamb from our own butchery, charcoal grills and generous trays for every gathering.",
        ar:"مطعم نصّار المركزي في عمّان — منسف أردني بالجميد الكركي، لحم ضأن بلدي طازج من ملحمتنا، مشاوي على الفحم، وسدور سخية لكل عزيمة."
      },
      ogTitle:{
        en:"Central Nassar — The House of Jordanian Mansaf",
        ar:"نصّار المركزي — بيت المنسف الأردني"
      },
      ogDescription:{
        en:"Royal mansaf with Jameed Karaki, baladi lamb, charcoal grills and trays for gatherings. Ali Nsouh Al-Taher St, Amman.",
        ar:"منسف ملكي بالجميد الكركي، لحم بلدي، مشاوي على الفحم وسدور للعزائم. شارع علي نصوح الطاهر، عمّان."
      }
    },
    whatsapp:{
      en:"Hello Central Nassar, I would like to place an order.",
      ar:"مرحباً مطعم نصّار المركزي، أودّ إرسال طلب."
    },
    copy:[
      /* Loader and navigation */
      c(".loader-txt","Preparing your table…","نُجهّز سُفرتك…"),
      c(".brand b","Central Nassar","نصّار المركزي"),
      c(".brand small","Amman · Jordan","عمّان · الأردن"),

      /* The 3D door */
      c(".door-side.l span","Ali Nsouh Al-Taher St<br/>Amman · Jordan","شارع علي نصوح الطاهر<br/>عمّان · الأردن",true),
      c(".door-side.r span","Grills · Butchery<br/>مشاوي · ملحمة","مشاوي على الفحم<br/>ولحم بلدي طازج",true),
      c(".door-head .eyebrow","Central Nassar · مطعم نصار المركزي","نصّار المركزي · Central Nassar"),
      c(".door-head h2","Come in, <span class=\"it gold\">the tray is ready.</span>","تفضّل، <span class=\"it gold\">السُّفرة بانتظارك.</span>",true),
      c(".door-cue .tx","Scroll to open the doors","مرّر لتفتح الباب"),
      c(".dr-welcome .eyebrow","Now entering","أهلاً بك في دارنا"),
      c(".dr-welcome h3","Ahlan wa <em>sahlan.</em>","أهلاً <em>وسهلاً.</em>",true),
      c(".dr-welcome .ar","أهلاً وسهلاً","الدار دارك"),
      c(".dr-welcome p","Pull up a chair — the jameed is warm.","تفضّل بالجلوس؛ الجميد الدافئ جاهز للسكب."),
      c('.dr-ch li:nth-child(1) span',"The approach","الوصول"),
      c('.dr-ch li:nth-child(2) span',"The doors open","يُفتح الباب"),
      c('.dr-ch li:nth-child(3) span',"Step inside","ادخل إلى الدار"),
      c('.dr-ch li:nth-child(4) span',"The cold room","غرفة التبريد"),
      c('.dr-ch li:nth-child(5) span',"Your table","طاولتك"),
      c('.dr-chap[data-in=".50"] .eyebrow',"04 — The Cold Room · غرفة التبريد","04 — غرفة التبريد"),
      c('.dr-chap[data-in=".50"] h3',"Baladi lamb,<br/><span class=\"it crim\">hung on the hook.</span>","لحم بلدي طازج،<br/><span class=\"it crim\">من ملحمتنا.</span>",true),
      c('.dr-chap[data-in=".50"] p',"Whole lambs from our own butchery, resting in the cold until the morning cut — the same lamb that crowns your mansaf.","تُحفظ ذبائحنا البلدية في التبريد حتى موعد التقطيع صباحًا؛ وهي ذاتها التي نطهوها لتكون تاجًا على سدر المنسف."),
      c('.dr-chap[data-in=".79"] .eyebrow',"05 — Your Table · طاولتك","05 — طاولتك"),
      c('.dr-chap[data-in=".79"] h3',"Pull up a chair,<br/><span class=\"it gold\">the tray is here.</span>","تفضّل إلى طاولتك،<br/><span class=\"it gold\">السُّفرة جاهزة.</span>",true),
      c('.dr-chap[data-in=".79"] p',"Wooden tables, warm light and a tray of mansaf set right in front of you. Keep scrolling — the jameed is about to be poured.","طاولات خشبية وإضاءة دافئة وسدر منسف أمامك مباشرة. تابع التمرير؛ حان وقت سكب الجميد."),

      /* Hero film */
      c("#sideL","House of Mansaf<br/>Amman · Jordan","بيت المنسف الأردني<br/>عمّان · الأردن",true),
      c("#sideR","Fresh baladi lamb<br/>Every single day","لحم ضأن بلدي طازج<br/>كل يوم",true),
      c(".hero-title .eyebrow","The House of Jordanian Mansaf","بيت المنسف الأردني"),
      c("#heroH1","CENTRAL NASSAR","نصّار المركزي"),
      c(".hero-sub p","Mansaf, as Jordan has always made it.","منسف أردني، كما عرفته الأردن دائمًا."),
      c(".hero-sub .cue","Scroll to serve","تابع التمرير؛ السُّفرة بانتظارك"),
      c('.chap[data-in=".12"] .eyebrow',"01 — Baladi Lamb","01 — لحم بلدي طازج"),
      c('.chap[data-in=".12"] h2',"From our butchery,<br/><span class=\"it gold\">every morning.</span>","من ملحمتنا،<br/><span class=\"it gold\">كل صباح.</span>",true),
      c('.chap[data-in=".12"] p',"Fresh baladi lamb, cut in-house and slow-simmered until it yields to the touch — laid over saffron rice and shrak bread, waiting for its jameed.","نختار لحم الضأن البلدي طازجًا كل يوم، ونقطّعه في ملحمتنا ثم نطهوه على مهل حتى يصبح طريًا؛ لنضعه فوق الأرز بالزعفران وخبز الشراك قبل سكب الجميد الدافئ."),
      c('.chap[data-in=".22"] .eyebrow',"02 — The Pour","02 — سكبة الجميد"),
      c('.chap[data-in=".22"] h2',"Jameed Karaki,<br/><span class=\"it crim\">poured warm &amp; light.</span>","جميد كركي،<br/><span class=\"it crim\">يُسكب دافئًا وسلسًا.</span>",true),
      c('.chap[data-in=".22"] p',"Sun-dried jameed from Karak, softened by hand into a thin, flowing sauce — poured warm from a clear glass pitcher straight over the lamb.","نُعدّ الجميد الكركي المجفف تحت الشمس يدويًا حتى يصبح ناعم القوام، ثم نسكبه دافئًا من إبريق زجاجي فوق اللحم مباشرة."),
      c('.chap[data-in=".36"] .eyebrow',"03 — Every Grain","03 — كل حبة أرز"),
      c('.chap[data-in=".36"] h2',"From the lamb<br/><span class=\"it gold\">to the very rim.</span>","من قلب السدر<br/><span class=\"it gold\">إلى أطرافه.</span>",true),
      c('.chap[data-in=".36"] p',"The pitcher circles the whole tray, so the liquid jameed runs across all of the rice right out to the bread — seeping between the grains until nothing is left dry.","ندور بالإبريق حول السدر كله، ليغمر الجميد الأرز ويصل إلى خبز الشراك؛ فتتشرّب كل حبة نكهته الغنية."),
      c('.chap[data-in=".58"] .eyebrow',"04 — The Chef's Hand","04 — لمسة الشيف"),
      c('.chap[data-in=".58"] h2',"Almonds,<br/><span class=\"it crim\">scattered by hand.</span>","لوز ذهبي،<br/><span class=\"it crim\">يُنثر بأيدي خبيرة.</span>",true),
      c('.chap[data-in=".58"] p',"Only once the jameed has settled does the chef reach in — a black-gloved hand full of golden fried almonds, sprinkled slowly across the tray.","بعد أن يستقر الجميد، يضيف الشيف اللوز المقلي الذهبي ببطء فوق السدر؛ لمسة أخيرة تمنح كل لقمة قرمشة ونكهة."),
      c('.chap[data-in=".74"] .eyebrow',"05 — The Crown","05 — التاج الذهبي"),
      c('.chap[data-in=".74"] h2',"Golden on white,<br/><span class=\"it gold\">edge to edge.</span>","لوز ذهبي<br/><span class=\"it gold\">يغطي السدر.</span>",true),
      c('.chap[data-in=".74"] p',"Every almond settles where it falls, sinking softly into the warm sauce — from the lamb at the centre to the edge of the bread.","يتوزّع اللوز فوق الجميد الدافئ، من اللحم في قلب السدر حتى خبز الشراك عند أطرافه؛ لتكتمل الصورة والنكهة."),
      c('.chap.final .eyebrow',"Central Nassar · Amman","نصّار المركزي · عمّان"),
      c('.chap.final h2',"Mansaf, <span class=\"it gold\">as it<br/>should be.</span>","منسف، <span class=\"it gold\">كما ينبغي<br/>أن يكون.</span>",true),
      c('.rail [data-i="0"] span',"Arrival","الوصول"),
      c('.rail [data-i="1"] span',"Baladi Lamb","لحم بلدي"),
      c('.rail [data-i="2"] span',"The Pour","سكبة الجميد"),
      c('.rail [data-i="3"] span',"Every Grain","كل حبة أرز"),
      c('.rail [data-i="4"] span',"The Hand","لمسة الشيف"),
      c('.rail [data-i="5"] span',"The Crown","التاج الذهبي"),
      c('.rail [data-i="6"] span',"Served","السُّفرة جاهزة"),

      /* Story */
      c("#story .eyebrow","Our Story","حكايتنا"),
      c("#story .h2","From our butchery <span class=\"it gold\">to your plate.</span>","من ملحمتنا <span class=\"it gold\">إلى سُفرتك.</span>",true),
      c("#story .lead:nth-of-type(1)","Central Nassar is a house of Jordanian hospitality in the heart of Amman. Our restaurant sits beside our own butchery, so the lamb on your tray is fresh every single day — chosen, cut and cooked under one roof.","نصّار المركزي بيتٌ للضيافة الأردنية في قلب عمّان. يجاور مطعمنا ملحمتنا الخاصة؛ لذلك يصل لحم الضأن إلى سدرك طازجًا كل يوم، مختارًا ومقطّعًا ومطهوًا تحت سقف واحد."),
      c("#story .lead:nth-of-type(2)","We cook the dishes Jordan gathers around: royal mansaf, ouzi, zarb, qidra and charcoal grills — and we prepare grand trays and whole lambs for weddings, family feasts and every occasion worth celebrating.","نُعدّ الأطباق التي تجتمع حولها العائلة: المنسف الملكي، والقوزي، والزرب، والقدرة الخليلية، والمشاوي على الفحم. كما نجهّز السدور الكبيرة والذبائح المحشية للأعراس والعزائم وكل مناسبة تستحق الاحتفال."),
      c('.fact:nth-child(1) h4',"Our own butchery","ملحمتنا الخاصة"),
      c('.fact:nth-child(1) p',"Fresh baladi meat daily — from our counter straight to the kitchen.","لحم بلدي طازج يوميًا؛ من ثلاجة العرض إلى مطبخنا مباشرة."),
      c('.fact:nth-child(2) h4',"Trays for gatherings","سدور لكل عزيمة"),
      c('.fact:nth-child(2) p',"Mansaf, ouzi and stuffed whole lamb, prepared to order for your guests.","منسف وقوزي وذبائح محشية، نحضّرها حسب طلبك وعدد ضيوفك."),
      c('.fact:nth-child(3) h4',"Charcoal, always","على الفحم دائمًا"),
      c('.fact:nth-child(3) p',"Grills cooked over real charcoal for that deep, smoky flavour.","نشوي على الفحم الحقيقي لنمنح المشاوي نكهتها المدخّنة الأصيلة."),

      /* Reels */
      c("#reels .h2","Fresh from <span class=\"it gold\">our kitchen.</span>","من مطبخنا، <span class=\"it gold\">إلى شاشتك.</span>",true),
      c("#reels .lead","Watch the trays come together — straight from our Instagram reels. Tap any reel to play it here.","شاهد كيف نُجهّز السدور والمشاوي في فيديوهاتنا على إنستغرام. اضغط على أي فيديو لمشاهدته هنا."),
      c('.reel[data-id="Dfh67PFMjBI"] .cap small',"The eternal question","سؤال لا يحسمه الوقت"),
      c('.reel[data-id="Dfh67PFMjBI"] .cap b',"Zarb or Mansaf?","زرب أم منسف؟"),
      c('.reel[data-id="DfXGfh7s2Af"] .cap small',"Quick & generous","سريع وسخي"),
      c('.reel[data-id="DfXGfh7s2Af"] .cap b',"Charcoal chicken on zarb rice","دجاج على الفحم مع أرز الزرب"),
      c('.reel[data-id="DfSBJ8AsKLt"] .cap small',"House classic","من أطباق الدار"),
      c('.reel[data-id="DfSBJ8AsKLt"] .cap b',"Qidra Khalili, done right","قدرة خليلية على أصولها"),
      c('.reel[data-id="DfQF4POMfoT"] .cap small',"Oven trays","صواني الفرن"),
      c('.reel[data-id="DfQF4POMfoT"] .cap b',"A tray to remember","صينية تستحق التجربة"),
      c('.reel[data-id="DfFIPvGM6TL"] .cap small',"For gatherings","للعزائم"),
      c('.reel[data-id="DfFIPvGM6TL"] .cap b',"Lamb Ouzi","قوزي باللحم"),
      c('.reel[data-id="De1MFBcka9J"] .cap small',"Made to share","سُفرة تجمع الجميع"),
      c('.reel[data-id="De1MFBcka9J"] .cap b',"The gathering","العزيمة"),
      c('.reel[data-id="DezOOunsirL"] .cap small',"Feasts & weddings","للولائم والأعراس"),
      c('.reel[data-id="DezOOunsirL"] .cap b',"Stuffed whole lambs","ذبائح محشية"),
      c('.reel[data-id="DeuGcISqXaX"] .cap small',"Whole lamb","ذبائح كاملة"),
      c('.reel[data-id="DeuGcISqXaX"] .cap b',"Two lambs, one feast","ذبيحتان لوليمة واحدة"),
      c('.reel[data-id="DercdKnsjdP"] .cap small',"Home cooking","من مطبخ البيت"),
      c('.reel[data-id="DercdKnsjdP"] .cap b',"The okra tray","صينية البامية"),
      c('.reel[data-id="DfNI9TzMLtb"] .cap small',"Warmth in every tray","دفء البيت في كل صينية"),
      c('.reel[data-id="DfNI9TzMLtb"] .cap b',"Winter trays","صواني الشتاء"),
      c(".reels-foot .btn","Follow on Instagram","تابعنا على إنستغرام"),

      /* Visit and footer */
      c("#visit .eyebrow","Visit · Order · Reserve","زورنا · اطلب · احجز"),
      c("#visit .h2","Reserve <span class=\"it crim\">your tray.</span>","سُفرتك <span class=\"it crim\">بانتظارك.</span>",true),
      c("#visit .lead","Planning a gathering or craving a mansaf tonight? Message us on WhatsApp or call — we will prepare everything with care.","تُخطّط لعزيمة أم تشتهي منسفًا الليلة؟ راسلنا على واتساب أو اتصل بنا، وسنجهّز طلبك بعناية."),
      c('.contact-item[data-wa] small',"WhatsApp","واتساب"),
      c('.contact-item[href="tel:+962798212222"] small',"Orders & catering","الطلبات والولائم"),
      c('.contact-item[href="tel:+962798868855"] small',"Delivery line","خط التوصيل"),
      c('.contact-item[href^="https://maps"] small',"Find us","موقعنا"),
      c('.contact-item[href^="https://maps"] b',"Ali Nsouh Al-Taher St, Amman","شارع علي نصوح الطاهر، عمّان"),
      c(".map .pin b","Central Nassar Restaurant","مطعم نصّار المركزي"),
      c(".map .pin div span","Ali Nsouh Al-Taher Street · Amman, Jordan","شارع علي نصوح الطاهر · عمّان، الأردن"),
      c(".map .pin .link-arrow span","Directions","الاتجاهات"),
      c(".foot-big","<span class=\"it gold\">Central</span> Nassar","<span class=\"it gold\">نصّار</span> المركزي",true),
      c(".foot-row > span","© 2026 Central Nassar Restaurant · Amman, Jordan","© 2026 مطعم نصّار المركزي · عمّان، الأردن"),
      c('.foot-row a[href="#reels"]',"Reels","فيديوهاتنا"),
      c('.foot-row a[href="#top"]',"Back to top ↑","العودة إلى الأعلى ↑"),
      c("#lbOpen","Open on Instagram ↗","المشاهدة على إنستغرام ↗")
    ],
    attributes:[
      a("#loader","aria-label","Loading","جارٍ التحميل"),
      a(".brand","aria-label","Central Nassar — home","نصّار المركزي — الصفحة الرئيسية"),
      a(".brand img","alt","Central Nassar Restaurant logo","شعار مطعم نصّار المركزي"),
      a(".nav-links","aria-label","Main navigation","التنقل الرئيسي"),
      a("#cnCartBtn","aria-label","Cart","سلة الطلبات"),
      a("#burger","aria-label","Open menu","فتح القائمة"),
      a("#door","aria-label","Central Nassar storefront — scroll to open the doors and step inside","واجهة نصّار المركزي — مرّر لفتح الباب والدخول"),
      a("#top","aria-label","Central Nassar — the house of Jordanian mansaf","نصّار المركزي — بيت المنسف الأردني"),
      a("#heroH1","aria-label","Central Nassar","نصّار المركزي"),
      a("#shop","aria-label","Order online","اطلب عبر الإنترنت"),
      a("#catGrid","aria-label","Categories","أقسام المتجر"),
      a("#catMini","aria-label","Categories","أقسام المتجر"),
      a("#shopSort","aria-label","Sort products","ترتيب المنتجات"),
      a("#shopQ","aria-label","Search the menu","ابحث في القائمة"),
      a('.collage [data-pimg="facade"]',"alt","The Central Nassar restaurant and butchery on Ali Nsouh Al-Taher Street, Amman","مطعم وملحمة نصّار المركزي في شارع علي نصوح الطاهر، عمّان"),
      a('.collage [data-pimg="meat"]',"alt","Fresh baladi meat prepared by hand","لحم بلدي طازج مُعدّ يدويًا"),
      a('.collage [data-pimg="tray"]',"alt","A Jordanian tray served on a traditional woven rug","سدر أردني مقدَّم على سجادة تقليدية"),
      a("#waFloat","aria-label","Order on WhatsApp","اطلب عبر واتساب"),
      a("#lb","aria-label","Instagram reel","فيديو من إنستغرام"),
      a("#lbX","aria-label","Close","إغلاق"),
      a("#lbFrame","title","Instagram reel","فيديو من إنستغرام"),
      a("#cnDrawer","aria-label","Cart","سلة الطلبات"),
      a('.cn-x[data-close="drawer"]',"aria-label","Close cart","إغلاق السلة"),
      a(".map iframe","title","Central Nassar Restaurant on Google Maps","موقع مطعم نصّار المركزي على خرائط Google"),
      a('.reel[data-id="Dfh67PFMjBI"]',"aria-label","Play reel: Zarb or Mansaf?","تشغيل الفيديو: زرب أم منسف؟"),
      a('.reel[data-id="DfXGfh7s2Af"]',"aria-label","Play reel: Charcoal chicken on zarb rice","تشغيل الفيديو: دجاج على الفحم مع أرز الزرب"),
      a('.reel[data-id="DfSBJ8AsKLt"]',"aria-label","Play reel: Qidra Khalili, done right","تشغيل الفيديو: قدرة خليلية على أصولها"),
      a('.reel[data-id="DfQF4POMfoT"]',"aria-label","Play reel: A tray to remember","تشغيل الفيديو: صينية تستحق التجربة"),
      a('.reel[data-id="DfFIPvGM6TL"]',"aria-label","Play reel: Lamb Ouzi","تشغيل الفيديو: قوزي باللحم"),
      a('.reel[data-id="De1MFBcka9J"]',"aria-label","Play reel: The gathering","تشغيل الفيديو: العزيمة"),
      a('.reel[data-id="DezOOunsirL"]',"aria-label","Play reel: Stuffed whole lambs","تشغيل الفيديو: ذبائح محشية"),
      a('.reel[data-id="DeuGcISqXaX"]',"aria-label","Play reel: Two lambs, one feast","تشغيل الفيديو: ذبيحتان لوليمة واحدة"),
      a('.reel[data-id="DercdKnsjdP"]',"aria-label","Play reel: The okra tray","تشغيل الفيديو: صينية البامية"),
      a('.reel[data-id="DfNI9TzMLtb"]',"aria-label","Play reel: Winter trays","تشغيل الفيديو: صواني الشتاء")
    ]
  };
})();
