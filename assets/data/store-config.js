/* =========================================================
   CENTRAL NASSAR — Store configuration & catalogue
   Edit prices, products, delivery zones and promo codes here.
   ========================================================= */
window.CN_STORE_CONFIG = {
  whatsapp: "962790991111",          // restaurant WhatsApp (international format, no +)
  freeDeliveryOver: 40,              // JD — free delivery threshold
  minDeliveryOrder: 10,              // JD — minimum order for delivery
  openFrom: 11, openTo: 23,          // scheduling slots (24h clock)
  /* Orders dashboard (Supabase). Leave url/anonKey empty to send orders by WhatsApp.
     Once your dashboard is ready, paste your project URL + anon (publishable) key here
     and every order will be saved to the "orders" table (see supabase-orders.sql). */
  supabase: { url: "https://c--63c00ede-9b89-454d-8ec5-2f84f6803c6e-prod.lovable.cloud", anonKey: "sb_publishable_QOpgy5PL6IJDqaluL6Skxg_XKAC8-PM", table: "orders" },
  promos: {
    AHLAN10: { type: "percent", value: 10, min: 0,   label: { en: "10% welcome discount", ar: "خصم ترحيبي 10%" } },
    FEAST20: { type: "percent", value: 20, min: 150, label: { en: "20% off gatherings over 150 JD", ar: "خصم 20% على الولائم فوق 150 د.أ" } }
  },
  zones: [
    { id: "a", fee: 1.5, en: "Jabal Al-Hussein · Nuzha · Abdali · Shmeisani · Lweibdeh", ar: "جبل الحسين · النزهة · العبدلي · الشميساني · اللويبدة" },
    { id: "b", fee: 2.5, en: "Jabal Amman · Downtown · Gardens · Tla' Al-Ali · Sweileh", ar: "جبل عمّان · وسط البلد · الجاردنز · تلاع العلي · صويلح" },
    { id: "c", fee: 3.5, en: "Abdoun · Sweifieh · Dabouq · Khalda · Marka · Tabarbour", ar: "عبدون · الصويفية · دابوق · خلدا · ماركا · طبربور" },
    { id: "d", fee: 5,   en: "Other areas of Amman (confirmed by phone)", ar: "مناطق أخرى في عمّان (يُؤكَّد هاتفياً)" }
  ]
};

(function(){
var o=function(en,ar){return {en:en,ar:ar}};
var S=function(id,en,ar,p){return {id:id,t:o(en,ar),p:p}};           // size choice (absolute price)
var A=function(id,en,ar,a){return {id:id,t:o(en,ar),a:a||0}};        // add-on choice (adds to price)
var trays=function(one,t4,t8,t12){var c=[S("one","Single plate","صحن فردي",one),S("t4","Tray for 4","سدر لـ 4 أشخاص",t4),S("t8","Tray for 8","سدر لـ 8 أشخاص",t8)];if(t12)c.push(S("t12","Tray for 12","سدر لـ 12 شخصاً",t12));return {id:"size",type:"one",t:o("Size","الحجم"),ch:c}};

window.CN_CATS=[
  {id:"mansaf",  t:o("Mansaf","المنسف")},
  {id:"trays",   t:o("Rice & Oven Trays","الصواني والأرز")},
  {id:"grill",   t:o("Charcoal Grill","المشاوي")},
  {id:"feasts",  t:o("Feasts & Whole Lamb","الولائم والذبائح")},
  {id:"butchery",t:o("Butchery","الملحمة")},
  {id:"sides",   t:o("Sides & Salads","المقبلات والسلطات")},
  {id:"sweets",  t:o("Desserts","الحلويات")},
  {id:"drinks",  t:o("Drinks","المشروبات")}
];

window.CN_PRODUCTS=[
/* ---- Mansaf ---- */
{id:"royal-mansaf",cat:"mansaf",img:"mansaf",hot:1,pop:100,price:8.5,tag:o("Signature","الطبق الأشهر"),
 name:o("Royal Mansaf","المنسف الملكي"),
 desc:o("Baladi lamb simmered in Jameed Karaki, served over shrak bread and saffron rice, crowned by hand with golden fried almonds.","لحم بلدي مطبوخ بالجميد الكركي، يُقدَّم على خبز الشراك والأرز بالزعفران، ومزيَّن باللوز المقلي الذهبي."),
 opts:[trays(8.5,32,62,90),{id:"extra",type:"many",t:o("Extras","إضافات"),ch:[A("jameed","Extra jameed sauce","جميد إضافي",1.5),A("nuts","Extra almonds & pine nuts","لوز وصنوبر إضافي",2),A("meat","Extra piece of lamb","قطعة لحم إضافية",4),A("shrak","Extra shrak bread","خبز شراك إضافي",0.5)]}]},
{id:"chicken-mansaf",cat:"mansaf",art:{ar:"منسف دجاج",g:"tray"},pop:70,price:6.5,
 name:o("Chicken Mansaf","منسف دجاج"),
 desc:o("Charcoal-kissed chicken over saffron rice and shrak, with warm jameed poured to the rim.","دجاج على الفحم فوق أرز الزعفران والشراك، مع جميد دافئ يُسكب حتى الحافة."),
 opts:[trays(6.5,24,46,68),{id:"extra",type:"many",t:o("Extras","إضافات"),ch:[A("jameed","Extra jameed sauce","جميد إضافي",1.5),A("nuts","Extra almonds","لوز إضافي",1.5)]}]},
{id:"mansaf-family-box",cat:"mansaf",img:"tray",pop:80,price:52,tag:o("Family box","صندوق العائلة"),
 name:o("Mansaf Family Box","صندوق منسف العائلة"),
 desc:o("A tray of royal mansaf for 6, two Arabic salads, yogurt, shrak bread and six cold laban — ready for the table.","سدر منسف ملكي لـ 6 أشخاص مع سلطتين عربيتين ولبن وخبز شراك و6 لبن عيران — جاهز للسفرة."),
 opts:[{id:"meat",type:"one",t:o("Meat","نوع اللحم"),ch:[A("lamb","Baladi lamb","لحم بلدي",0),A("chicken","Chicken","دجاج",-14)]}]},

/* ---- Trays ---- */
{id:"lamb-ouzi",cat:"trays",img:"ouzi",pop:85,price:9,tag:o("For gatherings","للعزائم"),
 name:o("Lamb Ouzi","قوزي باللحم"),
 desc:o("Tender lamb over spiced rice with minced meat, green peas and carrots, finished with golden almonds.","لحم طري على أرز متبّل باللحم المفروم والبازيلاء والجزر، مزيَّن باللوز الذهبي."),
 opts:[trays(9,34,66,96)]},
{id:"qidra",cat:"trays",img:"qidra",pop:75,price:8,tag:o("House classic","كلاسيكية البيت"),
 name:o("Qidra Khalili","قدرة خليلية"),
 desc:o("Slow-cooked lamb on fragrant saffron rice with chickpeas and whole garlic — the true Hebron way.","لحم مطهو ببطء على أرز الزعفران مع الحمص والثوم الكامل — على الطريقة الخليلية الأصيلة."),
 opts:[trays(8,30,58,84)]},
{id:"lamb-zarb",cat:"trays",img:"zarb",pop:72,price:9,tag:o("Underground oven","فرن الزرب"),
 name:o("Lamb Zarb","زرب لحم"),
 desc:o("Lamb and vegetables slow-roasted zarb-style for a deep, smoky tenderness over golden rice.","لحم وخضار مشوية على طريقة الزرب لطراوة مدخّنة عميقة فوق الأرز الذهبي."),
 opts:[trays(9,34,66)]},
{id:"chicken-zarb",cat:"trays",img:"chicken",pop:78,price:6.5,tag:o("Quick & generous","سريع وكريم"),
 name:o("Charcoal Chicken on Zarb Rice","دجاج على الفحم مع أرز الزرب"),
 desc:o("Marinated chicken kissed by charcoal, served over zarb-style rice for when you want flavour, fast.","دجاج متبّل على الفحم يُقدَّم على أرز الزرب — نكهة كاملة بسرعة."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("half","Half chicken","نصف دجاجة",6.5),S("whole","Whole chicken","دجاجة كاملة",11),S("t4","Family tray (4)","صينية عائلية (4)",24)]}]},
{id:"okra-tray",cat:"trays",img:"okra",pop:55,price:7.5,tag:o("Home tray","صينية بيتية"),
 name:o("Okra & Lamb Tray","صينية بامية باللحم"),
 desc:o("Baby okra baked with lamb, roasted tomatoes and whole garlic in a rich, slow-reduced sauce.","بامية صغيرة مخبوزة مع اللحم والبندورة المشوية والثوم الكامل بصلصة غنية."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("one","Single","فردي",7.5),S("t4","Tray for 4","صينية لـ 4",28)]},{id:"rice",type:"one",t:o("Served with","يُقدَّم مع"),ch:[A("rice","Vermicelli rice","أرز بالشعيرية",0),A("bread","Bread only","خبز فقط",-0.5)]}]},
{id:"siniyeh",cat:"trays",img:"siniyeh",pop:58,price:8,tag:o("Oven tray","صينية فرن"),
 name:o("Lamb & Potato Siniyeh","صينية لحم وبطاطا"),
 desc:o("Lamb ribs baked with potatoes, sweet onions and whole garlic until caramelised and tender.","ريش لحم مخبوزة مع البطاطا والبصل الحلو والثوم حتى تتكرمل وتطرى."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("one","Single","فردي",8),S("t4","Tray for 4","صينية لـ 4",30)]}]},
{id:"winter-tray",cat:"trays",img:"winter",pop:50,price:7,tag:o("Seasonal","موسمي"),
 name:o("Maqluba Winter Tray","صينية مقلوبة شتوية"),
 desc:o("Upside-down rice with fried aubergine, cauliflower and tender lamb — flipped warm at your table.","أرز مقلوب مع الباذنجان والزهرة المقلية واللحم الطري — يُقلب ساخناً على سفرتك."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("one","Single","فردي",7),S("t4","Tray for 4","صينية لـ 4",26),S("t8","Tray for 8","صينية لـ 8",50)]},{id:"meat",type:"one",t:o("Meat","اللحم"),ch:[A("lamb","Lamb","لحم",0),A("chicken","Chicken","دجاج",-1)]}]},

/* ---- Grill ---- */
{id:"royal-mixed-grill",cat:"grill",img:"grill",hot:1,pop:95,price:10,tag:o("Charcoal","على الفحم"),
 name:o("Royal Mixed Grill","مشاوي مشكّلة ملكية"),
 desc:o("Kebab, shish tawook, lamb cubes and chops over real charcoal, with grilled vegetables and fresh bread.","كباب وشيش طاووق وتكّة لحم وريش على الفحم الحقيقي، مع خضار مشوية وخبز طازج."),
 opts:[{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("500","Half kilo","نصف كيلو",10),S("1kg","1 kg","1 كيلو",18),S("2kg","2 kg","2 كيلو",35)]},{id:"extra",type:"many",t:o("Extras","إضافات"),ch:[A("veg","Extra grilled vegetables","خضار مشوية إضافية",1.5),A("hummus","Hummus","حمّص",2),A("garlic","Garlic toum","ثومية",0.75)]}]},
{id:"lamb-kebab",cat:"grill",art:{ar:"كباب",g:"skewer",dark:1},pop:82,price:8.5,
 name:o("Charcoal Lamb Kebab","كباب لحم على الفحم"),
 desc:o("Hand-minced baladi lamb with parsley and onion, turned skewer by skewer over white-hot coals.","لحم بلدي مفروم يدوياً مع البقدونس والبصل، يُقلب سيخاً سيخاً على الفحم المتّقد."),
 opts:[{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("500","Half kilo","نصف كيلو",8.5),S("1kg","1 kg","1 كيلو",16)]},{id:"style",type:"one",t:o("Style","الطريقة"),ch:[A("plain","Classic","عادي",0),A("spicy","Spicy","حار",0),A("tahini","Kebab with tahini","كباب بالطحينة",1)]}]},
{id:"shish-tawook",cat:"grill",art:{ar:"شيش طاووق",g:"skewer",dark:1},pop:74,price:6.5,
 name:o("Shish Tawook","شيش طاووق"),
 desc:o("Chicken breast marinated in yogurt, garlic and lemon, charred on the mangal.","صدر دجاج متبّل باللبن والثوم والليمون، مشوي على المنقل."),
 opts:[{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("500","Half kilo","نصف كيلو",6.5),S("1kg","1 kg","1 كيلو",12)]}]},
{id:"lamb-chops",cat:"grill",art:{ar:"ريش غنم",g:"skewer",dark:1},pop:68,price:11,
 name:o("Baladi Lamb Chops","ريش غنم بلدي"),
 desc:o("Thick-cut baladi chops, salted simply and grilled over charcoal to a juicy pink.","ريش بلدية سميكة، مملّحة ببساطة ومشوية على الفحم لتبقى طرية وغنية."),
 opts:[{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("500","Half kilo","نصف كيلو",11),S("1kg","1 kg","1 كيلو",20)]},{id:"done",type:"one",t:o("Doneness","درجة الاستواء"),ch:[A("med","Medium","وسط",0),A("well","Well done","مستوي جيداً",0)]}]},
{id:"charcoal-chicken",cat:"grill",art:{ar:"دجاج فحم",g:"skewer",dark:1},pop:66,price:3.5,
 name:o("Charcoal Chicken","دجاج على الفحم"),
 desc:o("Butterflied chicken in our house spice, grilled over coals, with garlic toum and pickles.","دجاج مفتوح بتتبيلة البيت، مشوي على الفحم، مع الثومية والمخلل."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("half","Half","نصف",3.5),S("whole","Whole","كاملة",6)]}]},

/* ---- Feasts ---- */
{id:"stuffed-whole-lamb",cat:"feasts",img:"stuffed",hot:1,pop:90,price:230,notice:24,tag:o("Whole lamb","ذبيحة كاملة"),
 name:o("Stuffed Whole Lamb","خروف محشي كامل"),
 desc:o("A whole baladi lamb stuffed with rice, freekeh or vine leaves — the centrepiece for weddings and feasts.","خروف بلدي كامل محشي بالأرز أو الفريكة أو ورق العنب — قلب الأعراس والولائم."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("m","Serves 15–20","يكفي 15–20 شخصاً",230),S("l","Serves 25–30","يكفي 25–30 شخصاً",320)]},{id:"stuff",type:"one",t:o("Stuffing","الحشوة"),ch:[A("rice","Spiced rice & nuts","أرز متبّل ومكسرات",0),A("freekeh","Freekeh","فريكة",10),A("vine","Vine leaves","ورق عنب",25)]}]},
{id:"two-lambs-feast",cat:"feasts",img:"twolambs",pop:60,price:600,notice:48,tag:o("Weddings","للأعراس"),
 name:o("Two Lambs, One Feast","ذبيحتان لوليمة واحدة"),
 desc:o("Two stuffed baladi lambs on grand trays of rice, with salads, yogurt and bread for up to 60 guests.","خروفان بلديان محشيان على صواني أرز كبيرة، مع السلطات واللبن والخبز لما يصل إلى 60 ضيفاً."),
 opts:[{id:"setup",type:"many",t:o("Service","الخدمة"),ch:[A("serve","On-site serving staff","طاقم تقديم في الموقع",60),A("trays","Brass trays & stands","صواني نحاسية وحوامل",35)]}]},
{id:"grand-gathering",cat:"feasts",img:"gathering",pop:65,price:145,notice:12,tag:o("Made to share","للمشاركة"),
 name:o("Grand Gathering Spread","سفرة العزيمة الكبرى"),
 desc:o("A tray of royal mansaf and a tray of lamb ouzi for 20, with salads, yogurt, shrak and laban.","سدر منسف ملكي وسدر قوزي لـ 20 شخصاً مع السلطات واللبن والشراك والعيران."),
 opts:[{id:"size",type:"one",t:o("Guests","عدد الضيوف"),ch:[S("20","20 guests","20 ضيفاً",145),S("30","30 guests","30 ضيفاً",210)]}]},

/* ---- Butchery ---- */
{id:"baladi-lamb",cat:"butchery",img:"meat",hot:1,pop:88,price:13,tag:o("Fresh today","طازج اليوم"),
 name:o("Fresh Baladi Lamb","لحم خروف بلدي طازج"),
 desc:o("Cut to order at our counter every morning. Choose the cut and weight — we pack it cold and ready to cook.","يُقطَّع حسب الطلب كل صباح. اختر القطعة والوزن — نغلّفه بارداً وجاهزاً للطبخ."),
 opts:[{id:"cut",type:"one",t:o("Cut","القطعة"),ch:[A("mansaf","Mansaf cut (on the bone)","تقطيع منسف (بالعظم)",0),A("leg","Leg","فخذ",1),A("shoulder","Shoulder","كتف",0),A("ribs","Ribs","ريش",2)]},{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("1","1 kg","1 كيلو",13),S("2","2 kg","2 كيلو",26),S("3","3 kg","3 كيلو",39),S("5","5 kg","5 كيلو",64)]}]},
{id:"minced-lamb",cat:"butchery",art:{ar:"لحمة مفرومة",g:"cleaver"},pop:62,price:6.5,
 name:o("Minced Baladi Lamb","لحم بلدي مفروم"),
 desc:o("Freshly minced at the counter — lean, or with a little fat for kofta and kebab.","يُفرم طازجاً — صافٍ أو مع قليل من الدهن للكفتة والكباب."),
 opts:[{id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("500","Half kilo","نصف كيلو",6.5),S("1","1 kg","1 كيلو",12)]},{id:"fat",type:"one",t:o("Mince","الفرم"),ch:[A("lean","Lean","صافي",0),A("kofta","Kofta mix (onion & parsley)","خلطة كفتة (بصل وبقدونس)",0.5)]}]},
{id:"whole-lamb-raw",cat:"butchery",art:{ar:"ذبيحة بلدية",g:"cleaver"},pop:52,price:185,notice:24,
 name:o("Whole Baladi Lamb — Butcher Cut","ذبيحة بلدية كاملة — تقطيع ملحمة"),
 desc:o("A whole or half baladi lamb, slaughtered and cut to your instructions, packed for your freezer.","ذبيحة بلدية كاملة أو نصف، تُذبح وتُقطَّع حسب طلبك وتُغلَّف للفريزر."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("half","Half lamb","نصف ذبيحة",95),S("whole","Whole lamb","ذبيحة كاملة",185)]},{id:"cut",type:"one",t:o("Cutting","التقطيع"),ch:[A("mansaf","Mansaf pieces","قطع منسف",0),A("mixed","Mixed: chops, mince, cubes","مشكّل: ريش، مفروم، مكعبات",5)]}]},
{id:"jameed-karaki",cat:"butchery",img:"jameed",pop:76,price:2.75,tag:o("From Karak","من الكرك"),
 name:o("Jameed Karaki","جميد كركي"),
 desc:o("Hand-rolled, sun-dried jameed from Karak — the same we use in our mansaf. Take the secret home.","جميد كركي مجفّف بالشمس ومكوّر يدوياً — نفس الجميد في منسفنا. خذ السر إلى بيتك."),
 opts:[{id:"size",type:"one",t:o("Pack","العبوة"),ch:[S("ball","One ball","كرة واحدة",2.75),S("pack4","Pack of 4","عبوة 4 كرات",10),S("liquid","Ready liquid jameed (1 L)","جميد سائل جاهز (1 لتر)",6)]}]},

/* ---- Sides ---- */
{id:"arabic-salad",cat:"sides",art:{ar:"سلطة عربية",g:"leaf"},pop:60,price:2,name:o("Arabic Salad","سلطة عربية"),desc:o("Tomato, cucumber, onion and mint with lemon and olive oil.","بندورة وخيار وبصل ونعنع مع الليمون وزيت الزيتون.")},
{id:"hummus",cat:"sides",art:{ar:"حمّص",g:"leaf"},pop:58,price:2,name:o("Hummus","حمّص"),desc:o("Silky chickpeas and tahini, finished with olive oil.","حمّص ناعم بالطحينة مع زيت الزيتون.")},
{id:"mutabbal",cat:"sides",art:{ar:"متبّل",g:"leaf"},pop:45,price:2,name:o("Mutabbal","متبّل"),desc:o("Charcoal-smoked aubergine with tahini and garlic.","باذنجان مدخّن على الفحم مع الطحينة والثوم.")},
{id:"yogurt",cat:"sides",art:{ar:"لبن بخيار",g:"leaf"},pop:50,price:1.5,name:o("Yogurt & Cucumber","لبن بخيار"),desc:o("Cool yogurt with cucumber and dried mint — perfect with mansaf.","لبن بارد مع الخيار والنعنع اليابس — رفيق المنسف.")},
{id:"shrak",cat:"sides",art:{ar:"خبز شراك",g:"bread"},pop:40,price:1,name:o("Shrak Bread (pack of 5)","خبز شراك (5 أرغفة)"),desc:o("Paper-thin bread baked on the saj.","خبز رقيق مخبوز على الصاج.")},
{id:"saffron-rice",cat:"sides",art:{ar:"أرز بالزعفران",g:"tray"},pop:42,price:2.5,name:o("Saffron Rice","أرز بالزعفران"),desc:o("Fluffy rice with saffron, ghee and toasted nuts.","أرز بالزعفران والسمن البلدي مع المكسرات المحمّصة.")},

/* ---- Desserts ---- */
{id:"kunafa",cat:"sweets",art:{ar:"كنافة",g:"sweet",dark:1},pop:64,price:3.5,name:o("Nabulsi Kunafa","كنافة نابلسية"),desc:o("Warm kunafa with stretchy cheese and orange-blossom syrup.","كنافة ساخنة بالجبنة المطّاطة وقطر ماء الزهر."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("one","Plate","صحن",3.5),S("tray","Tray (10 pieces)","صينية (10 قطع)",18)]}]},
{id:"muhallabia",cat:"sweets",art:{ar:"مهلبية",g:"sweet",dark:1},pop:44,price:1.75,name:o("Muhallabia","مهلبية"),desc:o("Milk pudding with rose water and crushed pistachio.","مهلبية بماء الورد والفستق الحلبي.")},

/* ---- Drinks ---- */
{id:"laban",cat:"drinks",art:{ar:"لبن عيران",g:"cup"},pop:55,price:0.75,name:o("Laban Ayran","لبن عيران"),desc:o("Cold salted yogurt drink.","لبن عيران بارد.")},
{id:"lemon-mint",cat:"drinks",art:{ar:"ليمون ونعنع",g:"cup"},pop:48,price:2.25,name:o("Lemon & Mint","ليمون ونعنع"),desc:o("Fresh lemon blended with mint and ice.","ليمون طازج مع النعنع والثلج.")},
{id:"soft-drink",cat:"drinks",art:{ar:"مشروب غازي",g:"cup"},pop:46,price:0.75,name:o("Soft Drink","مشروب غازي"),desc:o("Chilled can.","علبة باردة."),
 opts:[{id:"flavor",type:"one",t:o("Flavour","النوع"),ch:[A("pepsi","Pepsi","بيبسي",0),A("7up","7UP","سفن أب",0),A("mirinda","Mirinda","ميرندا",0)]}]},
{id:"water",cat:"drinks",art:{ar:"ماء",g:"cup"},pop:30,price:0.35,name:o("Mineral Water","مياه معدنية"),desc:o("500 ml bottle.","عبوة 500 مل.")}
];

window.CN_T={
en:{nav_grill:"Grill",nav_jameed:"Jameed",nav_menu:"Menu",nav_shop:"Shop",nav_story:"Our Story",nav_reels:"Reels",nav_visit:"Visit",orderNow:"Order Now",m_shop:"The Market",openCart:"Open your cart",
shopEyebrow:"The Nassar Market · سوق نصار",shopH1:"Order the table,",shopH2:"delivered warm.",shopLead:"Mansaf trays, charcoal grills, feasts and fresh baladi meat from our own butchery — choose, customise and send your order in a minute.",prom1:"Free delivery over 40 JD",prom2:"Fresh lamb, cut daily",prom3:"45–60 min across Amman",
plEyebrow:"Plan a gathering",plH1:"How many",plH2:"are coming?",plLead:"Tell us the number of guests and we will build the right trays, salads and drinks for you — then add everything to your order in one tap.",plGuests:"Guests",plPeople:"people",plEst:"Estimated total",plAdd:"Add the gathering",
all:"All",fav:"Favourites",search:"Search mansaf, grills, lamb…",s_feat:"Featured",s_low:"Price: low to high",s_high:"Price: high to low",s_name:"Name A–Z",reset:"Clear filters",items:"dishes",item1:"dish",
from:"from",add:"Add",choose:"Choose",quick:"Quick add",emptyH:"Nothing in your cart yet",emptyP:"Try another category or search word.",showAll:"Show everything",
yourTray:"Your cart",cartEyebrow:"Your order",cartH1:"Your",cartH2:"cart.",cartEmptyH:"Your cart is empty",cartEmptyP:"Start with a royal mansaf — everything else follows.",browse:"Browse the market",remove:"Remove",
freeLeft:"Add {x} more for free delivery",freeYes:"You've unlocked free delivery",alsoLike:"Complete the table",promo:"Promo code",apply:"Apply",subtotal:"Subtotal",discount:"Discount",delivery:"Delivery",deliveryCalc:"calculated at checkout",total:"Total",checkout:"Checkout",keep:"Keep shopping",clear:"Empty cart",myOrders:"My orders",
promoOk:"Code applied: {x}",promoBad:"This code isn't valid",promoMin:"This code needs a subtotal of {x}",
addToTray:"Add to Cart",required:"Choose one",optional:"Optional",notes:"Special requests (no onions, extra lemon…)",notice:"Needs {x} hours' notice — you'll pick a date at checkout.",added:"Added to your cart",view:"View",
coEyebrow:"Checkout",coH1:"Almost",coH2:"at the table.",sec1:"Your details",sec2:"Delivery or pickup",sec3:"When",sec4:"Payment",name:"Full name",phone:"Mobile number",phoneHint:"07X XXX XXXX",email:"Email (optional)",dlv:"Delivery",dlvSub:"To your door in Amman",pick:"Pickup",pickSub:"Ali Nsouh Al-Taher St",area:"Area",address:"Street, building, floor & landmark",asap:"As soon as possible",asapSub:"45–60 minutes",sched:"Schedule",schedSub:"Pick a date & time",date:"Date",time:"Time",cash:"Cash on delivery",cashSub:"Pay when it arrives",cliq:"CliQ transfer",cliqSub:"We'll send the alias",card:"Card on delivery",cardSub:"POS at your door",counter:"Pay at the counter",counterSub:"Cash or card",orderNotes:"Notes for the kitchen or driver",summary:"Order summary",place:"Place order",placeWa:"Send order on WhatsApp",
payNote:"Your order is confirmed by our team by phone or WhatsApp before it's prepared.",errName:"Please enter your name",errPhone:"Enter a valid Jordanian mobile (07X XXX XXXX)",errArea:"Choose your area",errAddr:"Add your address",errDate:"Choose a date and time",errNotice:"Some items need {x} hours' notice — choose a later time.",errMin:"Minimum order for delivery is {x}",errSend:"We couldn't send your order. Please try again or order on WhatsApp.",noticeForce:"Your cart includes feast items that need advance notice.",
okEyebrow:"Order received",okH1:"Thank you,",okH2:"it's on the fire.",okP:"We've received your order and will call you shortly to confirm. Keep this number for reference.",okPWa:"WhatsApp has opened with your full order — just press send. Keep this number for reference.",orderNo:"Order no.",openWa:"Open WhatsApp again",sendWa:"Also send on WhatsApp",backShop:"Back to the market",
ordH:"My orders",ordEmpty:"No orders yet — your first cart is waiting.",reorder:"Order again",
wa_new:"New order",wa_name:"Name",wa_phone:"Phone",wa_dlv:"Delivery",wa_pick:"Pickup",wa_when:"Time",wa_pay:"Payment",wa_notes:"Notes",wa_sub:"Subtotal",wa_disc:"Discount",wa_fee:"Delivery",wa_total:"Total",
cur:"JD",free:"Free",gMansaf:"Mansaf",gOuzi:"Ouzi",gQidra:"Qidra",pl_salad:"Arabic salads",pl_yog:"Yogurt & cucumber",pl_laban:"Laban ayran",
d_hero:"Order a Mansaf",d_grillSee:"See the grills",d_grillOrder:"Order from the grill",d_explore:"Explore the menu",addTray:"Add to Cart"},
ar:{nav_grill:"الشواء",nav_jameed:"الجميد",nav_menu:"القائمة",nav_shop:"المتجر",nav_story:"قصتنا",nav_reels:"ريلز",nav_visit:"زورونا",orderNow:"اطلب الآن",m_shop:"المتجر",openCart:"افتح سلّتك",
shopEyebrow:"سوق نصار · The Nassar Market",shopH1:"اطلب السفرة،",shopH2:"تصلك ساخنة.",shopLead:"سدور منسف، مشاوي على الفحم، ولائم ولحم بلدي طازج من ملحمتنا — اختر وعدّل وأرسل طلبك خلال دقيقة.",prom1:"توصيل مجاني فوق 40 د.أ",prom2:"لحم طازج يُقطَّع يومياً",prom3:"45–60 دقيقة داخل عمّان",
plEyebrow:"خطّط لعزيمتك",plH1:"كم عدد",plH2:"ضيوفك؟",plLead:"أخبرنا بعدد الضيوف ونجهّز لك السدور والسلطات والمشروبات المناسبة — ثم أضف كل شيء لطلبك بضغطة واحدة.",plGuests:"الضيوف",plPeople:"شخصاً",plEst:"التكلفة التقديرية",plAdd:"أضف العزيمة",
all:"الكل",fav:"المفضّلة",search:"ابحث عن منسف، مشاوي، لحم…",s_feat:"الأكثر طلباً",s_low:"السعر: من الأقل",s_high:"السعر: من الأعلى",s_name:"الاسم",reset:"مسح الفلاتر",items:"طبقاً",item1:"طبق",
from:"ابتداءً من",add:"أضف",choose:"اختر",quick:"إضافة سريعة",emptyH:"لا شيء هنا بعد",emptyP:"جرّب قسماً آخر أو كلمة بحث مختلفة.",showAll:"عرض الكل",
yourTray:"سلّتك",cartEyebrow:"طلبك",cartH1:"سلّة",cartH2:"طلبك.",cartEmptyH:"سلّتك فارغة",cartEmptyP:"ابدأ بمنسف ملكي — والباقي يتبعه.",browse:"تصفّح المتجر",remove:"حذف",
freeLeft:"أضف {x} للحصول على توصيل مجاني",freeYes:"حصلت على توصيل مجاني",alsoLike:"أكمل السفرة",promo:"كود الخصم",apply:"تطبيق",subtotal:"المجموع الفرعي",discount:"الخصم",delivery:"التوصيل",deliveryCalc:"يُحسب عند الدفع",total:"الإجمالي",checkout:"إتمام الطلب",keep:"متابعة التسوق",clear:"إفراغ السلة",myOrders:"طلباتي",
promoOk:"تم تطبيق الكود: {x}",promoBad:"هذا الكود غير صالح",promoMin:"هذا الكود يتطلب مجموعاً لا يقل عن {x}",
addToTray:"أضف إلى السلة",required:"اختر واحداً",optional:"اختياري",notes:"طلبات خاصة (بدون بصل، ليمون إضافي…)",notice:"يحتاج إشعاراً مسبقاً بـ {x} ساعة — ستختار الموعد عند إتمام الطلب.",added:"أُضيف إلى سلّتك",view:"عرض",
coEyebrow:"إتمام الطلب",coH1:"اقتربت",coH2:"من السفرة.",sec1:"بياناتك",sec2:"توصيل أو استلام",sec3:"الموعد",sec4:"الدفع",name:"الاسم الكامل",phone:"رقم الموبايل",phoneHint:"07X XXX XXXX",email:"البريد الإلكتروني (اختياري)",dlv:"توصيل",dlvSub:"إلى باب بيتك في عمّان",pick:"استلام",pickSub:"شارع علي نصوح الطاهر",area:"المنطقة",address:"الشارع، العمارة، الطابق وأقرب معلم",asap:"بأسرع وقت",asapSub:"45–60 دقيقة",sched:"موعد محدد",schedSub:"اختر التاريخ والوقت",date:"التاريخ",time:"الوقت",cash:"الدفع عند الاستلام",cashSub:"ادفع نقداً عند الوصول",cliq:"تحويل كليك CliQ",cliqSub:"نرسل لك الاسم المستعار",card:"بطاقة عند الاستلام",cardSub:"جهاز دفع عند الباب",counter:"الدفع في المطعم",counterSub:"نقداً أو بالبطاقة",orderNotes:"ملاحظات للمطبخ أو السائق",summary:"ملخص الطلب",place:"تأكيد الطلب",placeWa:"إرسال الطلب عبر واتساب",
payNote:"يؤكد فريقنا طلبك هاتفياً أو عبر واتساب قبل تحضيره.",errName:"يرجى إدخال الاسم",errPhone:"أدخل رقم موبايل أردني صحيح (07X XXX XXXX)",errArea:"اختر منطقتك",errAddr:"أضف عنوانك",errDate:"اختر التاريخ والوقت",errNotice:"بعض الأصناف تحتاج إشعاراً مسبقاً بـ {x} ساعة — اختر موعداً لاحقاً.",errMin:"الحد الأدنى لطلبات التوصيل {x}",errSend:"تعذّر إرسال طلبك. حاول مجدداً أو اطلب عبر واتساب.",noticeForce:"سلّتك تحتوي على أصناف ولائم تحتاج إشعاراً مسبقاً.",
okEyebrow:"تم استلام الطلب",okH1:"شكراً لك،",okH2:"طلبك على النار.",okP:"استلمنا طلبك وسنتصل بك قريباً لتأكيده. احتفظ بهذا الرقم للمراجعة.",okPWa:"فُتح واتساب برسالة طلبك كاملة — اضغط إرسال فقط. احتفظ بهذا الرقم للمراجعة.",orderNo:"رقم الطلب",openWa:"افتح واتساب مجدداً",sendWa:"أرسله عبر واتساب أيضاً",backShop:"العودة إلى المتجر",
ordH:"طلباتي",ordEmpty:"لا طلبات بعد — سلّتك الأولى بانتظارك.",reorder:"اطلب مجدداً",
wa_new:"طلب جديد",wa_name:"الاسم",wa_phone:"الهاتف",wa_dlv:"توصيل",wa_pick:"استلام من المطعم",wa_when:"الموعد",wa_pay:"الدفع",wa_notes:"ملاحظات",wa_sub:"المجموع الفرعي",wa_disc:"الخصم",wa_fee:"التوصيل",wa_total:"الإجمالي",
cur:"د.أ",free:"مجاني",gMansaf:"منسف",gOuzi:"قوزي",gQidra:"قدرة",pl_salad:"سلطة عربية",pl_yog:"لبن بخيار",pl_laban:"لبن عيران",
d_hero:"اطلب منسفاً",d_grillSee:"شاهد المشاوي",d_grillOrder:"اطلب من المشاوي",d_explore:"تصفّح القائمة",addTray:"أضف للسلة"}
};
})();
