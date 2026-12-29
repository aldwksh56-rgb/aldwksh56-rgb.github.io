/* ===========================================================
   أسئلة اللعبة لكل درس — منصة نغم التعليمية
   كل درس له ٣ أسئلة قصيرة، والأسئلة متبنية على محتوى الدرس نفسه
   (اللي مكتوب في data.js: learn و desc)، عشان اللعبة تقيس
   إن الطفل فهم الدرس، مش لعبة عامة.

   شكل السؤال:
     { kind:"pick",    q:"السؤال", options:["أ","ب","ج"], answer:"أ" }
     { kind:"count",   q:"كام تفاحة؟", icon:"🍎", n:3 }
     { kind:"sum",     a:2, b:3, op:"+", q:"سؤال بالكلام (اختياري)" }
     { kind:"compare", q:"أنهي مجموعة فيها أكتر؟", left:{icon:"🍎",n:3}, right:{icon:"🍌",n:5}, answer:"right" }
     { kind:"order",   q:"رتب من الصغير للكبير", items:["١","٢","٣"] }
     { kind:"match",   q:"وصّل الحرف بالكلمة", pairs:[["ب","🏠 بيت"],["م","🍌 موز"]] }

   عشان تعدّل سؤال: غيّر النص في مكانه. عشان تزوّد درس جديد:
   زوّد مفتاح جديد بنفس رقم الدرس اللي في data.js.
   =========================================================== */

/* ---------- الصفوف ----------
   المنصة مش مربوطة بصف واحد. كل صف ليه دروسه ومواده،
   وأسئلة كل درس بتتكتب في GAMES بنفس رقم الدرس.
   عشان تزوّد صف جديد: زوّده هنا، وبعدها دروسه في data.js
   وأسئلتها تحت في GAMES. */
globalThis.GRADES = [
  { id:"g1", name:"الصف الأول الابتدائي", current:true }
];

/* ---------- تقسيم المواد: مواد عربي ومواد لغات ----------
   لو حبيت تضيف مادة جديدة، زوّدها في data.js وبعدين حطّ اسمها
   في المجموعة اللي تناسبها هنا. */
globalThis.TRACKS = [
  { id:"ar",   name:"مواد عربي",  hint:"المنهج بالعربي",   subjects:["arabic","math","quran"] },
  { id:"lang", name:"مواد لغات", hint:"المنهج بالإنجليزي", subjects:["english"] }
];

globalThis.GAMES = {

  /* ================= اللغة العربية ================= */

  "ar-1": { title:"لعبة حرف الألف", qs:[
    { kind:"pick", q:"دوس على حرف الألف", options:["أ","ب","ت"], answer:"أ" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الألف؟", options:["🦁 أسد","🏠 بيت","🍌 موز"], answer:"🦁 أسد" },
    { kind:"pick", q:"وأنهي كلمة كمان تبدأ بحرف الألف؟", options:["🐰 أرنب","🐄 بقرة","👩 ماما"], answer:"🐰 أرنب" }
  ]},

  "ar-2": { title:"لعبة حرف الباء", qs:[
    { kind:"pick", q:"دوس على حرف الباء", options:["ب","م","أ"], answer:"ب" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الباء؟", options:["🏠 بيت","👂 أذن","🍋 ليمون"], answer:"🏠 بيت" },
    { kind:"pick", q:"وأنهي كلمة كمان تبدأ بحرف الباء؟", options:["🐄 بقرة","🐟 سمكة","🐯 نمر"], answer:"🐄 بقرة" }
  ]},

  "ar-3": { title:"لعبة حرف الميم", qs:[
    { kind:"pick", q:"دوس على حرف الميم", options:["م","ن","ب"], answer:"م" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الميم؟", options:["🍌 موز","🌹 وردة","🐘 فيل"], answer:"🍌 موز" },
    { kind:"pick", q:"وأنهي كلمة كمان تبدأ بحرف الميم؟", options:["🏫 مدرسة","🦁 أسد","🐓 ديك"], answer:"🏫 مدرسة" }
  ]},

  "ar-4": { title:"لعبة الحاء والجيم", qs:[
    { kind:"pick", q:"دوس على حرف الحاء", options:["ح","ج","خ"], answer:"ح" },
    { kind:"pick", q:"دوس على حرف الجيم", options:["ج","ح","ق"], answer:"ج" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الجيم؟", options:["🐪 جمل","🐴 حصان","🐸 ضفدع"], answer:"🐪 جمل" }
  ]},

  "ar-5": { title:"لعبة الدال والخاء", qs:[
    { kind:"pick", q:"دوس على حرف الدال", options:["د","ذ","ر"], answer:"د" },
    { kind:"pick", q:"دوس على حرف الخاء", options:["خ","ح","ج"], answer:"خ" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الخاء؟", options:["🍞 خبز","🐻 دب","🦊 ثعلب"], answer:"🍞 خبز" }
  ]},

  "ar-6": { title:"لعبة حرف التاء", qs:[
    { kind:"pick", q:"دوس على حرف التاء", options:["ت","ن","ب"], answer:"ت" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف التاء؟", options:["🍎 تفاحة","🐟 سمكة","🦒 زرافة"], answer:"🍎 تفاحة" },
    { kind:"pick", q:"القصة اللي سمعناها في الدرس اسمها إيه؟", options:["أحب أسرتي","حيواناتي","مدرستي"], answer:"أحب أسرتي" }
  ]},

  "ar-7": { title:"لعبة اللام والسين والنون", qs:[
    { kind:"pick", q:"دوس على حرف اللام", options:["ل","ن","س"], answer:"ل" },
    { kind:"pick", q:"دوس على حرف السين", options:["س","ش","ص"], answer:"س" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف النون؟", options:["🐯 نمر","🍋 ليمون","🐟 سمكة"], answer:"🐯 نمر" }
  ]},

  "ar-8": { title:"لعبة الراء والفاء", qs:[
    { kind:"pick", q:"دوس على حرف الراء", options:["ر","ز","د"], answer:"ر" },
    { kind:"pick", q:"دوس على حرف الفاء", options:["ف","ق","و"], answer:"ف" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الفاء؟", options:["🐘 فيل","🪶 ريشة","🦁 أسد"], answer:"🐘 فيل" }
  ]},

  "ar-9": { title:"لعبة الكاف والقاف", qs:[
    { kind:"pick", q:"دوس على حرف الكاف", options:["ك","ق","ل"], answer:"ك" },
    { kind:"pick", q:"دوس على حرف القاف", options:["ق","ف","ك"], answer:"ق" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف القاف؟", options:["🌙 قمر","⚽ كرة","🐄 بقرة"], answer:"🌙 قمر" }
  ]},

  "ar-10": { title:"لعبة الياء والعين والشين", qs:[
    { kind:"pick", q:"دوس على حرف العين", options:["ع","غ","ح"], answer:"ع" },
    { kind:"pick", q:"دوس على حرف الشين", options:["ش","س","ص"], answer:"ش" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الياء؟", options:["🖐️ يد","👁️ عين","☀️ شمس"], answer:"🖐️ يد" }
  ]},

  "ar-11": { title:"لعبة الواو والهاء والذال والظاء", qs:[
    { kind:"pick", q:"دوس على حرف الواو", options:["و","ه","ر"], answer:"و" },
    { kind:"pick", q:"دوس على حرف الهاء", options:["ه","ح","ع"], answer:"ه" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الواو؟", options:["🌹 وردة","✉️ ظرف","☁️ غيمة"], answer:"🌹 وردة" }
  ]},

  "ar-12": { title:"لعبة مراجعة الحروف", qs:[
    { kind:"pick", q:"دوس على حرف الضاد", options:["ض","ص","س"], answer:"ض" },
    { kind:"pick", q:"أنهي كلمة تبدأ بحرف الزاي؟", options:["🦒 زرافة","🍅 طماطم","🐸 ضفدع"], answer:"🦒 زرافة" },
    { kind:"match", q:"وصّل كل حرف بالكلمة اللي تبدأ بيه", pairs:[["ز","🦒 زرافة"],["ض","🐸 ضفدع"],["غ","☁️ غيمة"]] }
  ]},

  /* ================= English ================= */

  "en-1": { title:"Game: Hello", qs:[
    { kind:"pick", q:"In the morning you say… 👋", options:["Good morning","Good night","Goodbye"], answer:"Good morning" },
    { kind:"pick", q:"What's your name? 😊", options:["My name is Ali","I am five","Thank you"], answer:"My name is Ali" },
    { kind:"pick", q:"Which letter does 'ice' start with?", options:["I","T","E"], answer:"I" }
  ]},

  "en-2": { title:"Game: In the classroom", qs:[
    { kind:"pick", q:"What's this? 📖", options:["book","pen","bag"], answer:"book" },
    { kind:"pick", q:"What's this? 🎒", options:["bag","chair","book"], answer:"bag" },
    { kind:"pick", q:"This is a ___ 🖊️", options:["pen","bag","book"], answer:"pen" }
  ]},

  "en-3": { title:"Game: In the garden", qs:[
    { kind:"pick", q:"What's this? 🌳", options:["tree","flower","bird"], answer:"tree" },
    { kind:"pick", q:"What's this? 🐦", options:["bird","sun","tree"], answer:"bird" },
    { kind:"pick", q:"Which letter does 'sun' start with?", options:["S","C","B"], answer:"S" }
  ]},

  "en-4": { title:"Game: Shapes and colours", qs:[
    { kind:"pick", q:"What shape is this? ⭕", options:["circle","square","star"], answer:"circle" },
    { kind:"pick", q:"What colour is this? 🔴", options:["red","blue","green"], answer:"red" },
    { kind:"pick", q:"Which letter does 'apple' start with?", options:["A","E","U"], answer:"A" }
  ]},

  "en-5": { title:"Game: My family", qs:[
    { kind:"pick", q:"Who is this? 👩", options:["mother","father","sister"], answer:"mother" },
    { kind:"pick", q:"Who is this? 👦", options:["brother","sister","father"], answer:"brother" },
    { kind:"pick", q:"This is my ___ 👨", options:["father","mother","sister"], answer:"father" }
  ]},

  "en-6": { title:"Game: Numbers 1–5", qs:[
    { kind:"pick", q:"How many? 🍎 🍎 🍎", options:["three","four","five"], answer:"three" },
    { kind:"pick", q:"Which number comes after four?", options:["five","three","one"], answer:"five" },
    { kind:"match", q:"Match the word with the number", pairs:[["one","1"],["two","2"],["three","3"]] }
  ]},

  "en-7": { title:"Game: Head to toe", qs:[
    { kind:"pick", q:"What's this? 👁️", options:["eye","nose","hand"], answer:"eye" },
    { kind:"pick", q:"What's this? 👃", options:["nose","eye","head"], answer:"nose" },
    { kind:"pick", q:"What's this? ✋", options:["hand","head","eye"], answer:"hand" }
  ]},

  "en-8": { title:"Game: My 5 senses", qs:[
    { kind:"pick", q:"I can ___ with my eyes 👀", options:["see","hear","smell"], answer:"see" },
    { kind:"pick", q:"I can ___ with my ears 👂", options:["hear","see","smell"], answer:"hear" },
    { kind:"pick", q:"I can ___ with my nose 👃", options:["smell","see","hear"], answer:"smell" }
  ]},

  "en-9": { title:"Game: On the farm", qs:[
    { kind:"pick", q:"What's this? 🐄", options:["cow","duck","hen"], answer:"cow" },
    { kind:"pick", q:"What's this? 🦆", options:["duck","cow","hen"], answer:"duck" },
    { kind:"pick", q:"I see a ___ 🐔", options:["hen","duck","cow"], answer:"hen" }
  ]},

  "en-10": { title:"Game: Numbers 6–10", qs:[
    { kind:"pick", q:"How many? 🐟 🐟 🐟 🐟 🐟 🐟", options:["six","seven","ten"], answer:"six" },
    { kind:"pick", q:"Which number comes after nine?", options:["ten","eight","six"], answer:"ten" },
    { kind:"pick", q:"How many? ⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐", options:["seven","six","nine"], answer:"seven" }
  ]},

  "en-11": { title:"Game: Animals around me", qs:[
    { kind:"pick", q:"What's this? 🐱", options:["cat","dog","lion"], answer:"cat" },
    { kind:"pick", q:"What's this? 🦁", options:["lion","monkey","dog"], answer:"lion" },
    { kind:"pick", q:"The elephant is ___ 🐘", options:["big","small"], answer:"big" }
  ]},

  "en-12": { title:"Game: My pets", qs:[
    { kind:"pick", q:"I have a ___ 🐱", options:["cat","dog","lion"], answer:"cat" },
    { kind:"pick", q:"What's this? 🐶", options:["dog","cat","duck"], answer:"dog" },
    { kind:"pick", q:"Which letter does 'jug' start with?", options:["J","U","G"], answer:"J" }
  ]},

  /* ================= الحساب ================= */

  "ma-1": { title:"لعبة الأعداد من ١ لـ ٥", qs:[
    { kind:"count", q:"كام تفاحة؟", icon:"🍎", n:3 },
    { kind:"count", q:"وكام نجمة؟", icon:"⭐", n:5 },
    { kind:"order", q:"دوس على الأرقام بالترتيب من الصغير للكبير", items:["١","٢","٣","٤"] }
  ]},

  "ma-2": { title:"لعبة الأعداد من ٦ لـ ١٠", qs:[
    { kind:"count", q:"كام سمكة؟", icon:"🐟", n:7 },
    { kind:"count", q:"وكام كورة؟", icon:"⚽", n:9 },
    { kind:"order", q:"دوس على الأرقام بالترتيب من الصغير للكبير", items:["٦","٧","٨","٩"] }
  ]},

  "ma-3": { title:"لعبة أكبر وأصغر", qs:[
    { kind:"compare", q:"دوس على المجموعة اللي فيها أكتر", left:{icon:"🍎",n:3}, right:{icon:"🍌",n:5}, answer:"right" },
    { kind:"compare", q:"دوس على المجموعة اللي فيها أقل", left:{icon:"⭐",n:6}, right:{icon:"🐟",n:2}, answer:"right" },
    { kind:"compare", q:"ومجموعتين زي بعض؟ دوس على المتساويين", left:{icon:"🐰",n:4}, right:{icon:"🐦",n:4}, answer:"equal" }
  ]},

  "ma-4": { title:"لعبة الموقع والترتيب", qs:[
    { kind:"pick", q:"إيه اللي قبل ٣؟", options:["٢","٤","٥"], answer:"٢" },
    { kind:"pick", q:"وإيه اللي بعد ٧؟", options:["٨","٦","٥"], answer:"٨" },
    { kind:"order", q:"دوس عليهم بالترتيب من الأول للآخر", items:["١","٢","٣"] }
  ]},

  "ma-5": { title:"لعبة الجمع", qs:[
    { kind:"sum", a:2, b:3, op:"+" },
    { kind:"sum", a:4, b:1, op:"+" },
    { kind:"sum", a:3, b:0, op:"+" }
  ]},

  "ma-6": { title:"لعبة مسائل الجمع", qs:[
    { kind:"sum", q:"مع ماما ٣ تفاحات، وجابت ٢ كمان. بقى معاها كام؟", a:3, b:2, op:"+" },
    { kind:"sum", q:"في الفصل ٢ ولاد و٣ بنات. كام واحد في الفصل؟", a:2, b:3, op:"+" },
    { kind:"sum", q:"٢ + ٣ + ١ = كام؟", a:2, b:3, c:1, op:"+" }
  ]},

  "ma-7": { title:"لعبة الطرح", qs:[
    { kind:"sum", a:5, b:2, op:"−" },
    { kind:"sum", a:4, b:4, op:"−" },
    { kind:"sum", a:6, b:1, op:"−" }
  ]},

  "ma-8": { title:"لعبة مسائل الطرح", qs:[
    { kind:"sum", q:"كان معاك ٥ أقلام وخدت منهم ٢. فاضل كام؟", a:5, b:2, op:"−" },
    { kind:"sum", q:"كان في السلة ٧ برتقانات ووقع منهم ٣. فاضل كام؟", a:7, b:3, op:"−" },
    { kind:"sum", q:"عندك ٩ بالونات وطار ٤. فاضل كام؟", a:9, b:4, op:"−" }
  ]},

  "ma-9": { title:"لعبة الأطوال", qs:[
    { kind:"order", q:"دوس عليهم من الأقصر للأطول", items:["🐜 نملة","🐈 قطة","🐘 فيل"] },
    { kind:"pick", q:"مين أطول؟", options:["🐘 الفيل","🐜 النملة"], answer:"🐘 الفيل" },
    { kind:"order", q:"دوس عليهم من الأطول للأقصر", items:["🚌 أتوبيس","🚗 عربية","🚲 عجلة"] }
  ]},

  "ma-10": { title:"لعبة تمثيل البيانات", qs:[
    { kind:"pick", q:"عدّينا ٤ تفاحات و٢ موز. أنهي أكتر؟", options:["🍎 التفاح","🍌 الموز"], answer:"🍎 التفاح" },
    { kind:"pick", q:"عدّينا ٣ قطط و٥ كلاب. أنهي أقل؟", options:["🐱 القطط","🐶 الكلاب"], answer:"🐱 القطط" },
    { kind:"count", q:"كام تفاحة في الجدول؟", icon:"🍎", n:4 }
  ]},

  "ma-11": { title:"لعبة الأعداد الأكبر من ١٠", qs:[
    { kind:"pick", q:"١٣ يعني عشرة وكام؟", options:["٣","١","٥"], answer:"٣" },
    { kind:"pick", q:"إيه اللي بعد ١٩؟", options:["٢٠","١٨","١٢"], answer:"٢٠" },
    { kind:"order", q:"دوس عليهم من الصغير للكبير", items:["١١","١٢","١٣","١٤"] }
  ]},

  "ma-12": { title:"لعبة الساعة", qs:[
    { kind:"pick", q:"الساعة كام؟ 🕒", options:["٣","٦","٩"], answer:"٣" },
    { kind:"pick", q:"والساعة دي كام؟ 🕘", options:["٩","٦","٣"], answer:"٩" },
    { kind:"pick", q:"والمدرسة بتبدأ الصبح. الساعة كام؟ 🕗", options:["٨","١٢","٩"], answer:"٨" }
  ]},

  /* ================= القرآن الكريم ================= */

  "qu-1": { title:"لعبة سورة الفاتحة", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الفاتحة","الناس","الكوثر"], answer:"الفاتحة" },
    { kind:"pick", q:"سورة الفاتحة كام آية؟", options:["٧","٣","٥"], answer:"٧" },
    { kind:"pick", q:"أنهي سورة بنقراها في كل صلاة؟", options:["الفاتحة","الفلق","المسد"], answer:"الفاتحة" }
  ]},

  "qu-2": { title:"لعبة سورة الكوثر", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الكوثر","الماعون","قريش"], answer:"الكوثر" },
    { kind:"pick", q:"سورة الكوثر كام آية؟", options:["٣","٥","٧"], answer:"٣" },
    { kind:"pick", q:"مين أقصر: الكوثر ولا الفاتحة؟", options:["الكوثر","الفاتحة"], answer:"الكوثر" }
  ]},

  "qu-3": { title:"لعبة سورة الماعون", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الماعون","الكوثر","الناس"], answer:"الماعون" },
    { kind:"pick", q:"سورة الماعون كام آية؟", options:["٧","٥","٣"], answer:"٧" },
    { kind:"pick", q:"مين أطول: الماعون ولا الكوثر؟", options:["الماعون","الكوثر"], answer:"الماعون" }
  ]},

  "qu-4": { title:"لعبة سورة قريش", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["قريش","الكافرون","النصر"], answer:"قريش" },
    { kind:"pick", q:"سورة قريش كام آية؟", options:["٤","٦","٣"], answer:"٤" },
    { kind:"pick", q:"مين أطول: قريش ولا الكوثر؟", options:["قريش","الكوثر"], answer:"قريش" }
  ]},

  "qu-5": { title:"لعبة سورة الكافرون", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الكافرون","المسد","الإخلاص"], answer:"الكافرون" },
    { kind:"pick", q:"سورة الكافرون كام آية؟", options:["٦","٤","٧"], answer:"٦" },
    { kind:"pick", q:"مين أطول: الكافرون ولا قريش؟", options:["الكافرون","قريش"], answer:"الكافرون" }
  ]},

  "qu-6": { title:"لعبة سورة النصر", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["النصر","الفلق","قريش"], answer:"النصر" },
    { kind:"pick", q:"سورة النصر كام آية؟", options:["٣","٦","٤"], answer:"٣" },
    { kind:"pick", q:"مين أطول: الكافرون ولا النصر؟", options:["الكافرون","النصر"], answer:"الكافرون" }
  ]},

  "qu-7": { title:"لعبة سورة المسد", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["المسد","النصر","الفاتحة"], answer:"المسد" },
    { kind:"pick", q:"سورة المسد كام آية؟", options:["٥","٧","٣"], answer:"٥" },
    { kind:"pick", q:"مين أطول: المسد ولا النصر؟", options:["المسد","النصر"], answer:"المسد" }
  ]},

  "qu-8": { title:"لعبة سورة الإخلاص", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الإخلاص","الفلق","المسد"], answer:"الإخلاص" },
    { kind:"pick", q:"سورة الإخلاص كام آية؟", options:["٤","٦","٥"], answer:"٤" },
    { kind:"pick", q:"مين أطول: المسد ولا الإخلاص؟", options:["المسد","الإخلاص"], answer:"المسد" }
  ]},

  "qu-9": { title:"لعبة سورة الفلق", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الفلق","الناس","الإخلاص"], answer:"الفلق" },
    { kind:"pick", q:"سورة الفلق كام آية؟", options:["٥","٣","٧"], answer:"٥" },
    { kind:"pick", q:"مين أطول: الفلق ولا الإخلاص؟", options:["الفلق","الإخلاص"], answer:"الفلق" }
  ]},

  "qu-10": { title:"لعبة سورة الناس", qs:[
    { kind:"pick", q:"اسم السورة اللي بنحفظها في الدرس ده؟", options:["الناس","الفلق","الكوثر"], answer:"الناس" },
    { kind:"pick", q:"سورة الناس كام آية؟", options:["٦","٤","٥"], answer:"٦" },
    { kind:"pick", q:"أنهي سورة آخر سورة في المصحف؟", options:["الناس","الفلق","الفاتحة"], answer:"الناس" }
  ]}

};
