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
  supabase: { url: "https://c--391f513c-0934-45d3-ae03-2a296e467e88-prod.lovable.cloud", anonKey: "sb_publishable_BUHsRy3q0Io32PE2RiHUcQ_BFCcBy1T", table: "orders" },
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
var trays=function(one,t4,t8,t12){var c=[S("one","Single plate","صحن فردي",one),S("t4","Tray for 4","سدر يكفي 4 أشخاص",t4),S("t8","Tray for 8","سدر يكفي 8 أشخاص",t8)];if(t12)c.push(S("t12","Tray for 12","سدر يكفي 12 شخصًا",t12));return {id:"size",type:"one",t:o("Size","الحجم"),ch:c}};

var M=function(k){return "assets/img/menu/"+k+".webp"};
var kilo=function(k1){return {id:"size",type:"one",t:o("Quantity","الكمية"),ch:[S("k1","1 kg","1 كيلو",k1),S("k2","2 kg","2 كيلو",k1*2),S("k3","3 kg","3 كيلو",k1*3)]}};
var grill=function(kg,half){return {id:"size",type:"one",t:o("Quantity","الكمية"),ch:[S("kg","1 kg","كيلو",kg),S("half","½ kg","نص كيلو",half)]}};
var dish=function(big,small){return {id:"size",type:"one",t:o("Size","الحجم"),ch:[S("big","Large tray","صينية كبيرة",big),S("small","Small tray","صينية صغيرة",small)]}};
var wt=function(p){return {id:"size",type:"one",t:o("Weight","الوزن"),ch:[S("k1","1 kg","1 كيلو",p),S("h","½ kg","نص كيلو",Math.round(p*50)/100),S("k2","2 kg","2 كيلو",p*2)]}};

window.CN_CATS=[
  {id:"grill",    t:o("Grills","المشاوي")},
  {id:"arabic",   t:o("Arabic Dishes","الأطباق العربية")},
  {id:"sandwiches",t:o("Sandwiches","الساندويشات")},
  {id:"casseroles",t:o("Casseroles","الصواني")},
  {id:"sides",    t:o("Appetizers","المقبلات")},
  {id:"drinks",   t:o("Drinks","المشروبات")},
  {id:"butchery", t:o("The Butchery","الملحمة")},
  {id:"poultry",  t:o("Poultry","الدواجن")}
];

window.CN_PRODUCTS=[
/* ---- Grills (per kg / half kg) ---- */
{id:"lamb-chops",cat:"grill",photo:M("lamb-chops"),hot:1,pop:96,price:25,tag:o("Charcoal","على الفحم"),name:o("Lamb Chops","ريش خروف"),
 desc:o("Tender lamb chops grilled over charcoal, served with grilled tomato and onion.","ريش خروف طرية مشوية على الفحم، تُقدَّم مع البندورة والبصل المشويين."),opts:[grill(25,13)]},
{id:"lamb-tenderloin",cat:"grill",photo:M("lamb-tenderloin"),pop:84,price:27,tag:o("Premium cut","قطعية مميزة"),name:o("Lamb Tenderloin","فتايل خروف"),
 desc:o("The most tender lamb cut, skewered and grilled juicy over charcoal.","أطرى قطعيات الخروف، تُشكّ بالأسياخ وتُشوى على الفحم فتبقى طرية وغنية بعصارتها."),opts:[grill(27,14)]},
{id:"lamb-cubes",cat:"grill",photo:M("lamb-cubes"),pop:88,price:25,name:o("Lamb Cubes (Shaqaf)","شقف خروف"),
 desc:o("Cubes of fresh lamb, lightly seasoned and grilled on skewers.","قطع لحم خروف طازجة بتتبيلة خفيفة، مشوية على الأسياخ."),opts:[grill(25,13)]},
{id:"meat-kebab",cat:"grill",photo:M("meat-kebab"),hot:1,pop:92,price:22,name:o("Meat Kebab","كباب لحم"),
 desc:o("Hand-minced meat with parsley and onion, grilled on charcoal.","لحم مفروم يدويًا مع البقدونس والبصل، مشوي على الفحم."),opts:[grill(22,11)]},
{id:"iraqi-kebab",cat:"grill",photo:M("iraqi-kebab"),pop:80,price:24,name:o("Iraqi Kebab","كباب عراقي"),
 desc:o("Long flat lamb kebab the Iraqi way, served with sumac onions and grilled tomato.","كباب لحم ضأن على الطريقة العراقية، يُقدَّم مع البصل بالسماق والبندورة المشوية."),opts:[grill(24,12)]},
{id:"shish-tawook",cat:"grill",photo:M("shish-tawook"),hot:1,pop:90,price:16,name:o("Shish Tawook","شيش طاووق"),
 desc:o("Marinated chicken breast cubes, grilled golden, with garlic sauce.","قطع صدر دجاج متبّلة ومشوية حتى تصبح ذهبية، تُقدَّم مع الثومية."),opts:[grill(16,8)]},
{id:"chicken-kebab",cat:"grill",photo:M("chicken-kebab"),pop:74,price:16,name:o("Chicken Kebab","كباب دجاج"),
 desc:o("Minced chicken with herbs and peppers, grilled on skewers.","دجاج مفروم مع الأعشاب والفلفل، مشوي على الأسياخ."),opts:[grill(16,8)]},
{id:"baghdad-chicken",cat:"grill",photo:M("baghdad-chicken"),pop:72,price:16,name:o("Baghdad Chicken","دجاج بغداد"),
 desc:o("Chicken pieces in a rich red Baghdadi marinade, charred over charcoal.","قطع دجاج بتتبيلة بغدادية حمراء غنية، مشوية على الفحم."),opts:[grill(16,8)]},
{id:"mixed-grill-chops",cat:"grill",photo:M("mixed-grill"),hot:1,pop:94,price:23,tag:o("Mixed","مشكّل"),name:o("Mixed Grill: Cubes, Kebab & Chops","مشكّل: شقف، كباب، ريش"),
 desc:o("Lamb cubes, meat kebab and lamb chops on one generous platter.","شقف خروف وكباب لحم وريش خروف في طبق واحد سخي."),opts:[grill(23,12)]},
{id:"mixed-grill-tawook",cat:"grill",photo:M("mixed-grill"),pop:86,price:22,tag:o("Mixed","مشكّل"),name:o("Mixed Grill: Cubes, Kebab & Tawook","مشكّل: شقف، كباب، شيش طاووق"),
 desc:o("Lamb cubes, meat kebab and shish tawook on one platter.","شقف خروف وكباب لحم وشيش طاووق في طبق واحد."),opts:[grill(22,11)]},
{id:"charcoal-chicken",cat:"grill",photo:M("charcoal-chicken"),pop:85,price:8,name:o("Charcoal Chicken","دجاج على الفحم"),
 desc:o("Whole marinated chicken grilled over charcoal until golden and crisp.","دجاج متبّل مشوي على الفحم حتى يصبح ذهبيًا ومقرمشًا."),
 opts:[{id:"size",type:"one",t:o("Size","الحجم"),ch:[S("whole","Whole chicken","دجاجة كاملة",8),S("half","Half chicken","نص دجاجة",4)]}]},

/* ---- Arabic dishes ---- */
{id:"mansaf-kilo",cat:"arabic",photo:M("mansaf"),hot:1,pop:100,price:23,tag:o("Signature","الطبق الأشهر"),name:o("Mansaf by the Kilo","منسف بالكيلو"),
 desc:o("Baladi lamb cooked in jameed, over rice and shrak bread, topped with fried nuts.","لحم بلدي مطبوخ بالجميد، فوق الأرز وخبز الشراك، ومزيّن بالمكسرات المقلية."),opts:[kilo(23)]},
{id:"mansaf-meal",cat:"arabic",photo:M("mansaf"),pop:90,price:9,name:o("Mansaf Single Meal","وجبة منسف فردية"),
 desc:o("An individual mansaf with one piece of lamb.","وجبة منسف فردية مع قطعة لحم واحدة.")},
{id:"zarb-kilo",cat:"arabic",photo:M("zarb"),hot:1,pop:88,price:23,name:o("Zarb by the Kilo","زرب بالكيلو"),
 desc:o("Meat and vegetables slow-roasted zarb-style for a deep smoky flavour, over rice.","لحم وخضار مطهوة على طريقة الزرب بنكهة مدخّنة عميقة، فوق الأرز."),opts:[kilo(23)]},
{id:"zarb-meal",cat:"arabic",photo:M("zarb"),pop:78,price:9,name:o("Zarb Single Meal","وجبة زرب فردية"),
 desc:o("An individual zarb meal.","وجبة زرب فردية.")},
{id:"ouzi-pouch",cat:"arabic",photo:M("ouzi-pouch"),pop:76,price:4.5,name:o("Ouzi Pouch","صرّة أوزي"),
 desc:o("Golden pastry parcel filled with spiced rice, peas and minced meat.","عجينة ذهبية محشوة بالأرز المتبّل والبازيلاء واللحم المفروم.")},
{id:"fteit",cat:"arabic",photo:M("fteit"),pop:70,price:23,name:o("Fteit","فتّيت"),
 desc:o("Layers of bread soaked in broth with rice and meat, finished with yogurt and nuts.","طبقات خبز مشرّبة بالمرق مع الأرز واللحم، تُزيَّن باللبن والمكسرات.")},
{id:"chicken-freekeh",cat:"arabic",photo:M("chicken-freekeh"),pop:74,price:10,name:o("Stuffed Chicken with Freekeh","دجاج محشي فريكة"),
 desc:o("Whole chicken stuffed with smoky freekeh and roasted golden.","دجاجة كاملة محشوة بالفريكة ومحمّرة حتى تصبح ذهبية.")},
{id:"chicken-rice",cat:"arabic",photo:M("chicken-rice"),pop:73,price:10,name:o("Stuffed Chicken with Rice","دجاج محشي رز"),
 desc:o("Whole chicken stuffed with spiced rice and minced meat, topped with almonds.","دجاجة كاملة محشوة بالأرز المتبّل واللحم المفروم، مزيّنة باللوز.")},
{id:"lamb-grape-leaves",cat:"arabic",photo:M("stuffed-lamb"),pop:68,price:25,notice:24,tag:o("Per kg","بالكيلو"),name:o("Lamb Stuffed with Grape Leaves & Rice","خروف محشي ورق عنب على رز"),
 desc:o("Served with yogurt salad, pickles and daqqus. Price per kg.","يُقدَّم مع سلطة لبن ومخلل ودقّوس. السعر للكيلو.")},
{id:"lamb-stuffed-rice",cat:"arabic",photo:M("stuffed-lamb"),pop:66,price:22,notice:24,tag:o("Per kg","بالكيلو"),name:o("Lamb Stuffed with Rice","خروف محشي رز على رز"),
 desc:o("Served with yogurt salad, pickles and daqqus. Price per kg.","يُقدَّم مع سلطة لبن ومخلل ودقّوس. السعر للكيلو.")},
{id:"rice-dishes",cat:"arabic",photo:M("rice-trays"),pop:82,price:23,notice:24,tag:o("Order a day ahead","يُطلب قبل يوم"),name:o("Qidreh · Ouzi · Makbous · Bukhari · Maqluba · Mandi","قدرة، أوزي، مكبوس، بخاري، مقلوبة، مندي"),
 desc:o("Choose your rice dish. Requires ordering one day in advance.","اختر طبق الأرز الذي تحبه. يلزم الطلب المسبق قبل يوم."),
 opts:[kilo(23),{id:"dish",type:"one",t:o("Dish","الطبق"),ch:[A("qidreh","Qidreh","قدرة"),A("ouzi","Ouzi","أوزي"),A("makbous","Makbous","مكبوس"),A("bukhari","Bukhari","بخاري"),A("maqluba","Maqluba","مقلوبة"),A("mandi","Mandi","مندي")]}]},

/* ---- Sandwiches ---- */
{id:"kebab-sandwich",cat:"sandwiches",photo:M("kebab-sandwich"),pop:80,price:2,name:o("Kebab Sandwich","سندويش كباب"),desc:o("Grilled meat kebab in Arabic bread with onion, parsley and tomato.","كباب لحم مشوي بخبز عربي مع البصل والبقدونس والبندورة.")},
{id:"tawook-sandwich",cat:"sandwiches",photo:M("tawook-sandwich"),pop:82,price:2,name:o("Shish Tawook Sandwich","سندويش شيش طاووق"),desc:o("Grilled tawook with garlic sauce and pickles.","شيش طاووق مشوي مع الثومية والمخلل.")},
{id:"chicken-sandwich",cat:"sandwiches",photo:M("tawook-sandwich"),pop:70,price:2,name:o("Boneless Chicken Sandwich","سندويش دجاج مسحّب"),desc:o("Boneless grilled chicken with garlic sauce.","دجاج مسحّب مشوي مع الثومية.")},
{id:"cubes-sandwich",cat:"sandwiches",photo:M("cubes-sandwich"),pop:76,price:3,name:o("Meat Cubes Sandwich","سندويش شقف"),desc:o("Grilled lamb cubes with tahini, tomato and onion.","شقف لحم مشوي مع الطحينية والبندورة والبصل.")},
{id:"mini-burger",cat:"sandwiches",photo:M("mini-burger"),pop:72,price:15,tag:o("12 pieces","12 قطعة"),name:o("Mini Burger · 12 pcs","ميني برغر · 12 قطعة"),desc:o("Twelve mini burgers, perfect for sharing.","اثنا عشر ميني برغر، مثالية للمشاركة.")},

/* ---- Casseroles ---- */
{id:"kofta-tahini",cat:"casseroles",photo:M("kofta-tahini"),pop:78,price:20,name:o("Kofta with Tahini","كفتة بالطحينية"),desc:o("Baked kofta and potatoes under a golden tahini sauce.","كفتة وبطاطا مخبوزة تحت صلصة الطحينية الذهبية."),opts:[dish(20,10)]},
{id:"kofta-tomato",cat:"casseroles",photo:M("kofta-tomato"),pop:76,price:20,name:o("Kofta in Tomato Sauce","كفتة بالبندورة"),desc:o("Baked kofta with potatoes, tomato and green peppers.","كفتة مخبوزة مع البطاطا والبندورة والفلفل الأخضر."),opts:[dish(20,10)]},
{id:"ras-asfour",cat:"casseroles",photo:M("ras-asfour-potatoes"),pop:70,price:25,name:o("Lamb Ras Asfour with Potatoes","رأس عصفور خروف مع بطاطا"),desc:o("Small lamb pieces baked with potatoes, onions and peppers.","قطع لحم خروف صغيرة مخبوزة مع البطاطا والبصل والفلفل.")},
{id:"chicken-potatoes",cat:"casseroles",photo:M("chicken-potatoes"),pop:72,price:10,name:o("Chicken with Potatoes","دجاج مع بطاطا"),desc:o("Oven-baked chicken with golden potatoes, lemon and garlic.","دجاج بالفرن مع البطاطا الذهبية والليمون والثوم.")},

/* ---- Appetizers ---- */
{id:"hummus",cat:"sides",photo:M("hummus"),pop:70,price:2,name:o("Hummus","حمّص"),desc:o("Creamy hummus with olive oil.","حمّص كريمي بزيت الزيتون.")},
{id:"moutabbal",cat:"sides",photo:M("moutabbal"),pop:62,price:2,name:o("Moutabbal","متبّل"),desc:o("Smoky eggplant with tahini.","باذنجان مشوي مع الطحينية.")},
{id:"arabic-salad",cat:"sides",photo:M("arabic-salad"),pop:68,price:3,name:o("Arabic Salad","سلطة عربية"),desc:o("Tomato, cucumber, onion and mint with lemon and olive oil.","بندورة وخيار وبصل ونعنع مع الليمون وزيت الزيتون.")},
{id:"turkish-salad",cat:"sides",photo:M("turkish-salad"),pop:60,price:3,name:o("Turkish Salad","سلطة تركية"),desc:o("Finely chopped tomato, peppers and onion with pomegranate molasses.","بندورة وفلفل وبصل مفرومة ناعمًا مع دبس الرمان.")},
{id:"tabbouleh",cat:"sides",photo:M("tabbouleh"),pop:64,price:3,name:o("Tabbouleh","تبّولة"),desc:o("Fresh parsley, tomato and bulgur with lemon.","بقدونس طازج وبندورة وبرغل مع الليمون.")},
{id:"cucumber-yogurt",cat:"sides",photo:M("cucumber-yogurt"),pop:63,price:3,name:o("Cucumber Yogurt Salad","خيار باللبن"),desc:o("Yogurt with cucumber, garlic and dried mint.","لبن مع الخيار والثوم والنعنع المجفف.")},
{id:"garlic-sauce",cat:"sides",photo:M("garlic-sauce"),pop:58,price:3,name:o("Garlic Sauce","متومة"),desc:o("Whipped garlic sauce.","صلصة ثوم مخفوقة.")},
{id:"fries",cat:"sides",photo:M("fries"),pop:66,price:2.5,name:o("French Fries","بطاطا مقلية"),desc:o("Crispy golden fries.","بطاطا مقلية ذهبية ومقرمشة.")},

/* ---- Drinks ---- */
{id:"shanina",cat:"drinks",photo:M("drinks"),pop:60,price:0.75,name:o("Shanina","شنينة"),desc:o("Cold salted yogurt drink.","لبن شنينة بارد.")},
{id:"soft-drinks",cat:"drinks",photo:M("drinks"),pop:58,price:0.75,name:o("Soft Drinks","مشروبات غازية"),desc:o("Chilled soft drinks.","مشروبات غازية باردة.")},
{id:"water",cat:"drinks",photo:M("drinks"),pop:50,price:0.5,name:o("Mineral Water","مياه معدنية"),desc:o("Bottled mineral water.","مياه معدنية معبّأة.")},

/* ---- Butchery (prices per kg) ---- */
{id:"veal-burger",cat:"butchery",photo:M("raw-burger"),pop:64,price:14,name:o("Veal Burger","برغر لحمة عجل"),desc:o("Fresh veal burger patties.","أقراص برغر عجل طازجة."),opts:[wt(14)]},
{id:"lamb-veal-burger",cat:"butchery",photo:M("raw-burger"),pop:62,price:18,name:o("Lamb & Veal Burger","برغر لحمة خروف وعجل"),desc:o("Burger patties of lamb and veal.","أقراص برغر من لحم الخروف والعجل."),opts:[wt(18)]},
{id:"minced-veal",cat:"butchery",photo:M("minced-veal"),pop:70,price:12,name:o("Minced Veal","عجل مفروم"),desc:o("Freshly minced veal.","لحم عجل مفروم طازج."),opts:[wt(12)]},
{id:"veal-fillet",cat:"butchery",photo:M("veal-fillet"),pop:66,price:21,name:o("Veal Fillet","عجل فيليه"),desc:o("Tender veal fillet.","فيليه عجل طري."),opts:[wt(21)]},
{id:"veal-ras-asfour",cat:"butchery",photo:M("veal-fillet"),pop:60,price:16,name:o("Veal Ras Asfour","عجل رأس عصفور"),desc:o("Small veal cubes for stews and grilling.","قطع عجل صغيرة للطبخ والشوي."),opts:[wt(16)]},
{id:"veal-steak",cat:"butchery",photo:M("veal-fillet"),pop:62,price:16,name:o("Veal Steak","عجل ستيك"),desc:o("Veal steaks cut to order.","ستيك عجل يُقطَّع حسب الطلب."),opts:[wt(16)]},
{id:"lamb",cat:"butchery",photo:M("raw-lamb"),hot:1,pop:80,price:11,tag:o("11–14 JD","11–14 د.أ"),name:o("Lamb","خروف"),desc:o("Fresh lamb; price varies by cut from 11 to 14 JD per kg.","خروف طازج؛ يتراوح السعر حسب القطعية بين 11 و14 د.أ للكيلو."),
 opts:[{id:"size",type:"one",t:o("Cut price","سعر القطعية"),ch:[S("c11","11 JD / kg","11 د.أ للكيلو",11),S("c12","12 JD / kg","12 د.أ للكيلو",12),S("c13","13 JD / kg","13 د.أ للكيلو",13),S("c14","14 JD / kg","14 د.أ للكيلو",14)]}]},
{id:"portioned-lamb",cat:"butchery",photo:M("raw-lamb"),pop:68,price:22,name:o("Portioned Lamb","خروف مجروم"),desc:o("Lamb trimmed and portioned, ready to cook.","لحم خروف منظّف ومجروم وجاهز للطبخ."),opts:[wt(22)]},
{id:"lamb-ribs",cat:"butchery",photo:M("raw-lamb"),pop:66,price:20,name:o("Cleaned Lamb Ribs","ريش منظّفة"),desc:o("Trimmed lamb ribs ready for the grill.","ريش خروف منظّفة وجاهزة للشوي."),opts:[wt(20)]},
{id:"lamb-pluck",cat:"butchery",photo:M("raw-lamb"),pop:50,price:12,name:o("Lamb Pluck","معاليق خروف"),desc:o("Fresh lamb liver and pluck.","معاليق خروف طازجة."),opts:[wt(12)]},
{id:"naqaneq",cat:"butchery",photo:M("raw-kofta"),pop:52,price:14,name:o("Naqaneq (Sausage)","نقانق"),desc:o("House-made sausages.","نقانق محضّرة في الملحمة."),opts:[wt(14)]},
{id:"lamb-veal-kofta",cat:"butchery",photo:M("raw-kofta"),pop:64,price:19,name:o("Lamb & Veal Kofta","كفتة خروف وعجل"),desc:o("Seasoned kofta of lamb and veal.","كفتة متبّلة من لحم الخروف والعجل."),opts:[wt(19)]},
{id:"lamb-kofta",cat:"butchery",photo:M("raw-kofta"),pop:62,price:18,name:o("Lamb Kofta","كفتة خروف"),desc:o("Seasoned lamb kofta.","كفتة خروف متبّلة."),opts:[wt(18)]},
{id:"veal-kofta",cat:"butchery",photo:M("raw-kofta"),pop:60,price:12,name:o("Veal Kofta","كفتة عجل"),desc:o("Seasoned veal kofta.","كفتة عجل متبّلة."),opts:[wt(12)]},

/* ---- Poultry (prices per kg, free cutting) ---- */
{id:"chicken-breast",cat:"poultry",photo:M("raw-chicken"),pop:72,price:8,name:o("Boneless Chicken Breast","صدر دجاج مسحّب"),desc:o("Free cutting service.","خدمة التقطيع مجانًا."),opts:[wt(8)]},
{id:"chicken-thigh",cat:"poultry",photo:M("raw-chicken"),pop:66,price:7,name:o("Boneless Chicken Thigh","فخذ دجاج مسحّب"),desc:o("Free cutting service.","خدمة التقطيع مجانًا."),opts:[wt(7)]},
{id:"chicken-wings",cat:"poultry",photo:M("chicken-wings"),pop:60,price:2,name:o("Chicken Wings","أجنحة دجاج"),desc:o("Fresh chicken wings.","أجنحة دجاج طازجة."),opts:[wt(2)]},
{id:"chicken-burger",cat:"poultry",photo:M("raw-burger"),pop:56,price:8,name:o("Chicken Burger","برغر دجاج"),desc:o("Fresh chicken burger patties.","أقراص برغر دجاج طازجة."),opts:[wt(8)]},
{id:"whole-chicken",cat:"poultry",photo:M("whole-chicken"),pop:70,price:2.2,name:o("Whole Chicken","دجاج كامل"),desc:o("Fresh whole chicken; free cutting.","دجاج كامل طازج؛ التقطيع مجانًا."),opts:[wt(2.2)]},
{id:"breast-bone-in",cat:"poultry",photo:M("whole-chicken"),pop:58,price:3.75,name:o("Bone-in Chicken Breast","صدر دجاج بعظمه"),desc:o("Free cutting service.","خدمة التقطيع مجانًا."),opts:[wt(3.75)]},
{id:"thigh-bone-in",cat:"poultry",photo:M("whole-chicken"),pop:56,price:2.2,name:o("Bone-in Chicken Thigh","فخذ دجاج بعظمه"),desc:o("Free cutting service.","خدمة التقطيع مجانًا."),opts:[wt(2.2)]},
{id:"escalope",cat:"poultry",photo:M("escalope"),pop:64,price:8,name:o("Breaded Chicken Escalope","إسكالوب دجاج بقرشلة"),desc:o("Ready-to-fry breaded escalope.","إسكالوب مغلّف بالقرشلة جاهز للقلي."),opts:[wt(8)]}
];

window.CN_T={
en:{nav_grill:"Grill",nav_jameed:"Jameed",nav_menu:"Menu",nav_shop:"Shop",nav_story:"Our Story",nav_reels:"Reels",nav_visit:"Visit",orderNow:"Order Now",m_shop:"The Market",openCart:"Open your cart",
shopEyebrow:"The Nassar Market · سوق نصار",shopH1:"Order the table,",shopH2:"delivered warm.",shopLead:"Mansaf trays, charcoal grills, feasts and fresh baladi meat from our own butchery — choose, customise and send your order in a minute.",prom1:"Free delivery over 40 JD",prom2:"Fresh lamb, cut daily",prom3:"45–60 min across Amman",
plEyebrow:"Plan a gathering",plH1:"How many",plH2:"are coming?",plLead:"Tell us the number of guests and we will build the right trays, salads and drinks for you — then add everything to your order in one tap.",plGuests:"Guests",plPeople:"people",plEst:"Estimated total",plAdd:"Add the gathering",
all:"All",fav:"Favourites",search:"Search mansaf, grills, lamb…",s_feat:"Featured",s_low:"Price: low to high",s_high:"Price: high to low",s_name:"Name A–Z",reset:"Clear filters",items:"dishes",item1:"dish",
from:"from",add:"Add",choose:"Choose",quick:"Quick add",emptyH:"Nothing in your cart yet",emptyP:"Try another category or search word.",showAll:"Show everything",
yourTray:"Your cart",cartEyebrow:"Your order",cartH1:"Your",cartH2:"cart.",cartEmptyH:"Your cart is empty",cartEmptyP:"Start with a mansaf — everything else follows.",browse:"Browse the market",remove:"Remove",
freeLeft:"Add {x} more for free delivery",freeYes:"You've unlocked free delivery",alsoLike:"Complete the table",promo:"Promo code",apply:"Apply",subtotal:"Subtotal",discount:"Discount",delivery:"Delivery",deliveryCalc:"calculated at checkout",total:"Total",checkout:"Checkout",keep:"Keep shopping",clear:"Empty cart",myOrders:"My orders",
promoOk:"Code applied: {x}",promoBad:"This code isn't valid",promoMin:"This code needs a subtotal of {x}",
addToTray:"Add to Cart",required:"Choose one",optional:"Optional",notes:"Special requests (no onions, extra lemon…)",notice:"Needs {x} hours' notice — you'll pick a date at checkout.",added:"Added to your cart",view:"View",
coEyebrow:"Checkout",coH1:"Almost",coH2:"at the table.",sec1:"Your details",sec2:"Delivery or pickup",sec3:"When",sec4:"Payment",name:"Full name",phone:"Mobile number",phoneHint:"07X XXX XXXX",email:"Email (optional)",dlv:"Delivery",dlvSub:"To your door in Amman",pick:"Pickup",pickSub:"Ali Nsouh Al-Taher St",area:"Area",address:"Street, building, floor & landmark",asap:"As soon as possible",asapSub:"45–60 minutes",sched:"Schedule",schedSub:"Pick a date & time",date:"Date",time:"Time",cash:"Cash on delivery",cashSub:"Pay when it arrives",cliq:"CliQ transfer",cliqSub:"We'll send the alias",card:"Card on delivery",cardSub:"POS at your door",counter:"Pay at the counter",counterSub:"Cash or card",orderNotes:"Notes for the kitchen or driver",summary:"Order summary",place:"Place order",placeWa:"Send order on WhatsApp",
payNote:"Your order is confirmed by our team by phone or WhatsApp before it's prepared.",errName:"Please enter your name",errPhone:"Enter a valid Jordanian mobile (07X XXX XXXX)",errArea:"Choose your area",errAddr:"Add your address",errDate:"Choose a date and time",errNotice:"Some items need {x} hours' notice — choose a later time.",errMin:"Minimum order for delivery is {x}",errSend:"We couldn't send your order. Please try again or order on WhatsApp.",noticeForce:"Your cart includes feast items that need advance notice.",
okEyebrow:"Order received",okH1:"Thank you,",okH2:"it's on the fire.",okP:"We've received your order and will call you shortly to confirm. Keep this number for reference.",okPWa:"WhatsApp has opened with your full order — just press send. Keep this number for reference.",orderNo:"Order no.",openWa:"Open WhatsApp again",sendWa:"Also send on WhatsApp",backShop:"Back to the market",
ordH:"My orders",ordEmpty:"No orders yet — your first cart is waiting.",reorder:"Order again",
wa_new:"New order",wa_name:"Name",wa_phone:"Phone",wa_dlv:"Delivery",wa_pick:"Pickup",wa_when:"Time",wa_pay:"Payment",wa_notes:"Notes",wa_sub:"Subtotal",wa_disc:"Discount",wa_fee:"Delivery",wa_total:"Total",
cur:"JD",free:"Free",gMansaf:"Mansaf",gOuzi:"Zarb",gQidra:"Qidreh",pl_salad:"Arabic salads",pl_yog:"Cucumber yogurt",pl_laban:"Shanina",
d_hero:"Order a Mansaf",d_grillSee:"See the grills",d_grillOrder:"Order from the grill",d_explore:"Explore the menu",addTray:"Add to Cart"},
ar:{nav_grill:"المشاوي",nav_jameed:"الجميد الكركي",nav_menu:"قائمة الطعام",nav_shop:"سوق نصّار",nav_story:"حكايتنا",nav_reels:"فيديوهاتنا",nav_visit:"زورنا",orderNow:"اطلب الآن",m_shop:"سوق نصّار",openCart:"عرض السلة",
shopEyebrow:"سوق نصّار · The Nassar Market",shopH1:"اطلب سُفرتك،",shopH2:"تصلك ساخنة.",shopLead:"سدور منسف ومشاوي على الفحم وولائم ولحم بلدي طازج من ملحمتنا؛ اختر ما تحب، وحدّد الحجم والإضافات، وأرسل طلبك خلال دقيقة.",prom1:"توصيل مجاني للطلبات فوق 40 د.أ",prom2:"لحم بلدي طازج يُقطَّع يوميًا",prom3:"التوصيل خلال 45–60 دقيقة داخل عمّان",
plEyebrow:"خطّط لعزيمتك",plH1:"كم عدد",plH2:"ضيوفك؟",plLead:"حدّد عدد الضيوف، وسنقترح لك السدور والسلطات والمشروبات المناسبة؛ ثم أضفها جميعًا إلى طلبك بضغطة واحدة.",plGuests:"عدد الضيوف",plPeople:"ضيوف",plEst:"التكلفة التقديرية",plAdd:"أضف العزيمة إلى السلة",
all:"الكل",fav:"المفضّلة",search:"ابحث عن منسف أو مشاوي أو لحم…",s_feat:"الأكثر طلبًا",s_low:"السعر: من الأقل إلى الأعلى",s_high:"السعر: من الأعلى إلى الأقل",s_name:"الاسم: أ–ي",reset:"مسح عوامل التصفية",items:"طبقًا",item1:"طبق واحد",
from:"ابتداءً من",add:"أضف",choose:"اختر",quick:"إضافة سريعة",emptyH:"لا توجد نتائج مطابقة",emptyP:"جرّب قسمًا آخر أو استخدم كلمة بحث مختلفة.",showAll:"عرض جميع الأطباق",
yourTray:"سلّتك",cartEyebrow:"طلبك",cartH1:"سلّة",cartH2:"طلبك.",cartEmptyH:"سلّتك فارغة",cartEmptyP:"ابدأ بالمنسف، ثم أكمل سُفرتك بما تحب.",browse:"تصفّح سوق نصّار",remove:"إزالة",
freeLeft:"أضف بقيمة {x} ليصبح التوصيل مجانيًا",freeYes:"رائع! التوصيل مجاني لطلبك",alsoLike:"أكمل سُفرتك",promo:"أدخل كود الخصم",apply:"تطبيق الكود",subtotal:"المجموع الفرعي",discount:"الخصم",delivery:"رسوم التوصيل",deliveryCalc:"تُحسب عند إتمام الطلب",total:"الإجمالي",checkout:"إتمام الطلب",keep:"متابعة التسوق",clear:"إفراغ السلة",myOrders:"طلباتي السابقة",
promoOk:"تم تطبيق الكود: {x}",promoBad:"كود الخصم غير صالح",promoMin:"يتطلب هذا الكود أن يكون المجموع الفرعي {x} أو أكثر",
addToTray:"أضف إلى السلة",required:"اختر خيارًا واحدًا",optional:"إضافات اختيارية",notes:"ملاحظاتك للمطبخ (مثل: بدون بصل أو ليمون إضافي…)",notice:"يحتاج هذا الطلب إلى الحجز قبل {x} ساعة — يمكنك اختيار الموعد عند إتمام الطلب.",added:"أُضيف إلى سلّتك",view:"عرض السلة",
coEyebrow:"إتمام الطلب",coH1:"بقيت خطوة",coH2:"ويكتمل طلبك.",sec1:"بياناتك",sec2:"التوصيل أو الاستلام",sec3:"موعد الطلب",sec4:"طريقة الدفع",name:"الاسم الكامل",phone:"رقم الموبايل",phoneHint:"07X XXX XXXX",email:"البريد الإلكتروني (اختياري)",dlv:"توصيل",dlvSub:"إلى عنوانك داخل عمّان",pick:"استلام من المطعم",pickSub:"شارع علي نصوح الطاهر",area:"منطقة التوصيل",address:"الشارع، رقم العمارة، الطابق وأقرب معلم",asap:"في أقرب وقت",asapSub:"خلال 45–60 دقيقة تقريبًا",sched:"تحديد موعد",schedSub:"اختر التاريخ والوقت المناسبين",date:"التاريخ",time:"الوقت",cash:"نقدًا عند التوصيل",cashSub:"ادفع نقدًا عند وصول الطلب",cliq:"تحويل عبر كليك CliQ",cliqSub:"نرسل لك معرّف التحويل",card:"بطاقة عند التوصيل",cardSub:"الدفع بجهاز البطاقة عند الباب",counter:"الدفع في المطعم",counterSub:"نقدًا أو ببطاقة عند الاستلام",orderNotes:"ملاحظات للمطبخ أو مندوب التوصيل",summary:"ملخّص الطلب",place:"تأكيد الطلب",placeWa:"إرسال الطلب عبر واتساب",
payNote:"يتواصل معك فريقنا لتأكيد الطلب هاتفيًا أو عبر واتساب قبل البدء بتجهيزه.",errName:"يرجى إدخال الاسم الكامل",errPhone:"أدخل رقم موبايل أردنيًا صحيحًا بالصيغة 07X XXX XXXX",errArea:"اختر منطقة التوصيل",errAddr:"أدخل عنوانًا واضحًا مع أقرب معلم",errDate:"اختر تاريخ التسليم ووقته",errNotice:"تتطلب بعض الأصناف الحجز قبل {x} ساعة؛ اختر موعدًا لاحقًا.",errMin:"الحد الأدنى لطلب التوصيل هو {x}",errSend:"تعذّر إرسال طلبك. حاول مرة أخرى أو أرسله عبر واتساب.",noticeForce:"تتضمن سلّتك أصناف ولائم تحتاج إلى طلب مسبق.",
okEyebrow:"وصلنا طلبك",okH1:"شكرًا لك،",okH2:"بدأنا بتجهيز طلبك.",okP:"وصلنا طلبك، وسيتواصل معك فريقنا قريبًا لتأكيده. احتفظ برقم الطلب للرجوع إليه.",okPWa:"فُتح واتساب ورسالتك جاهزة بتفاصيل الطلب كاملة؛ اضغط «إرسال» لإتمامها. احتفظ برقم الطلب للرجوع إليه.",orderNo:"رقم الطلب",openWa:"فتح واتساب مجددًا",sendWa:"إرسال نسخة عبر واتساب",backShop:"العودة إلى سوق نصّار",
ordH:"طلباتي السابقة",ordEmpty:"لا توجد طلبات سابقة بعد.",reorder:"إعادة الطلب",
wa_new:"طلب جديد",wa_name:"الاسم",wa_phone:"رقم الهاتف",wa_dlv:"التوصيل",wa_pick:"استلام من المطعم",wa_when:"الموعد",wa_pay:"طريقة الدفع",wa_notes:"ملاحظات",wa_sub:"المجموع الفرعي",wa_disc:"الخصم",wa_fee:"رسوم التوصيل",wa_total:"الإجمالي",
cur:"د.أ",free:"مجاني",gMansaf:"منسف",gOuzi:"زرب",gQidra:"قدرة",pl_salad:"سلطة عربية",pl_yog:"خيار باللبن",pl_laban:"شنينة",
d_hero:"اطلب المنسف",d_grillSee:"شاهد المشاوي",d_grillOrder:"اطلب من المشاوي",d_explore:"تصفّح قائمة الطعام",addTray:"أضف إلى السلة"}
};
})();
