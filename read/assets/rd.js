/* UQNS Read — logic for the brand pages (home, tajweed, hifz): theme, language EN/BN/AR, surah grid,
   resume, Tajweed guide and Hifz tracker. Shares uqns.theme / uqns.lang with the rest of the project.
   No network requests. */
(function () {
  'use strict';
  var BN_SURA = ['', 'আল-ফাতিহা', 'আল-বাকারা', 'আলে ইমরান', 'আন-নিসা', 'আল-মায়িদা', 'আল-আন‘আম', 'আল-আ‘রাফ', 'আল-আনফাল', 'আত-তাওবা', 'ইউনুস', 'হূদ', 'ইউসুফ', 'আর-রা‘দ', 'ইব্রাহীম', 'আল-হিজর', 'আন-নাহল', 'আল-ইসরা', 'আল-কাহফ', 'মারইয়াম', 'ত্বা-হা', 'আল-আম্বিয়া', 'আল-হাজ্জ', 'আল-মু’মিনূন', 'আন-নূর', 'আল-ফুরকান', 'আশ-শু‘আরা', 'আন-নামল', 'আল-কাসাস', 'আল-আনকাবূত', 'আর-রূম', 'লুকমান', 'আস-সাজদা', 'আল-আহযাব', 'সাবা', 'ফাতির', 'ইয়া-সীন', 'আস-সাফফাত', 'সোয়াদ', 'আয-যুমার', 'গাফির', 'ফুসসিলাত', 'আশ-শূরা', 'আয-যুখরুফ', 'আদ-দুখান', 'আল-জাসিয়া', 'আল-আহকাফ', 'মুহাম্মাদ', 'আল-ফাতহ', 'আল-হুজুরাত', 'ক্বাফ', 'আয-যারিয়াত', 'আত-তূর', 'আন-নাজম', 'আল-ক্বামার', 'আর-রহমান', 'আল-ওয়াক্বিয়া', 'আল-হাদীদ', 'আল-মুজাদালা', 'আল-হাশর', 'আল-মুমতাহিনা', 'আস-সাফ', 'আল-জুমু‘আ', 'আল-মুনাফিকূন', 'আত-তাগাবুন', 'আত-ত্বালাক্ব', 'আত-তাহরীম', 'আল-মুলক', 'আল-ক্বালাম', 'আল-হাক্কাহ', 'আল-মা‘আরিজ', 'নূহ', 'আল-জিন', 'আল-মুযযাম্মিল', 'আল-মুদ্দাসসির', 'আল-ক্বিয়ামাহ', 'আল-ইনসান', 'আল-মুরসালাত', 'আন-নাবা', 'আন-নাযি‘আত', 'আবাসা', 'আত-তাকভীর', 'আল-ইনফিতার', 'আল-মুতাফফিফীন', 'আল-ইনশিক্বাক্ব', 'আল-বুরূজ', 'আত-ত্বারিক্ব', 'আল-আ‘লা', 'আল-গাশিয়াহ', 'আল-ফাজর', 'আল-বালাদ', 'আশ-শামস', 'আল-লাইল', 'আদ-দুহা', 'আল-ইনশিরাহ', 'আত-তীন', 'আল-আলাক্ব', 'আল-ক্বদর', 'আল-বাইয়্যিনাহ', 'আয-যিলযাল', 'আল-আদিয়াত', 'আল-ক্বারি‘আহ', 'আত-তাকাসুর', 'আল-আসর', 'আল-হুমাযাহ', 'আল-ফীল', 'কুরাইশ', 'আল-মা‘ঊন', 'আল-কাওসার', 'আল-কাফিরূন', 'আন-নাসর', 'আল-লাহাব', 'আল-ইখলাস', 'আল-ফালাক্ব', 'আন-নাস'];
  var D = {
    en: {
      'brand.sub': "Qur'an Reader", 'nav.home': 'Home', 'nav.read': 'Read', 'nav.tajweed': 'Tajweed', 'nav.hifz': 'Hifz',
      'theme': 'Toggle theme', 'lang': 'Language', 'back': 'Back to Read home',
      'hero.lead': 'Read the Mushaf page by page in the Madinah 1441 or IndoPak 15-line script. Study Tajweed in colour, memorise in Hifz mode, and listen ayah by ayah — all in one place.',
      'cta.start': 'Start reading', 'cta.index': 'Browse index', 'resume.t': 'Continue reading', 'resume.b': 'Resume',
      'u.p': 'Page {n}', 'u.s': 'Surah {n}', 'u.j': 'Juz {n}', 'u.r': 'Ruku {n}', 'u.m': 'Manzil {n}', 'u.h': 'Hizb {n}',
      'feat.h': 'Choose how to read', 'feat.s': 'Every mode opens the same reader, so your place and bookmarks are kept.',
      'c.madinah.h': 'Madinah Mushaf 1441', 'c.madinah.p': 'The 604-page Madinah Mushaf in the QMH New Madina script, line for line.',
      'c.indopak.h': 'IndoPak 15-line', 'c.indopak.p': 'The familiar South-Asian Mushaf of 610 pages with 15 lines, in QMH IndoPak script.',
      'c.tajweed.h': 'Tajweed', 'c.tajweed.p': 'Colour-coded ghunnah, ikhfa, idgham, qalqalah and madd, with a guide to each rule.',
      'c.hifz.h': 'Hifzul Qur’an', 'c.hifz.p': 'Hide the text, recite from memory, then reveal to check. Track your 30 juz.',
      'c.meaning.h': 'Meaning & tafsir', 'c.meaning.p': 'Bangla, English and Arabic meaning and tafsir beside every ayah.',
      'c.audio.h': 'Ayah-by-ayah audio', 'c.audio.p': 'Choose a reciter, speed and repeat count; play from any ayah.',
      'tag.new': 'New', 'go': 'Open', 'browse.h': 'Browse by', 'b.s': 'Surah', 'b.j': 'Juz', 'b.p': 'Page', 'b.r': 'Ruku', 'b.m': 'Manzil', 'b.h': 'Hizb',
      'sur.h': 'All 114 surahs', 'sur.ph': 'Find a surah by name or number…', 'sur.none': 'No surah found.',
      'res.h': 'Built for study and research', 'res.s': 'Tools that help you read closely, compare and come back.',
      'res.1': '<b>Deep links.</b> Every surah, ayah, page and juz has its own address, for example #s2-255.',
      'res.2': '<b>Two page systems.</b> Madinah 1441 and IndoPak 15-line, each with its own page table.',
      'res.3': '<b>Bookmarks and resume.</b> Your place and bookmarks stay on your device.',
      'res.4': '<b>Copy an ayah</b> with its reference in one tap.',
      'res.5': '<b>Unmodified text.</b> The Qur’anic text is only displayed, never edited.',
      'ft.about': 'About', 'ft.about.p': 'UQNS Read is a quiet, distraction-free Qur’an reader for study, tajweed and memorisation.',
      'ft.explore': 'Explore', 'ft.project': 'Project', 'ft.main': 'UQNS main site', 'ft.mushaf': 'Mushaf viewer',
      'ft.copy': '© UQNS · Universal Qur’an Navigation System', 'ft.note': 'The Qur’anic text is displayed unmodified.',
      'taj.h': 'Tajweed', 'taj.p': 'Learn what each colour means, then read the Mushaf in colour. The colours are a reading aid — learn the rules with a qualified teacher.',
      'taj.cta': 'Read in Tajweed colours', 'taj.rules': 'Colour guide', 'taj.rules.s': 'Fifteen colour classes, each with the rule it marks.',
      'taj.note': 'Tajweed colouring is downloaded the first time a surah is opened and then kept on your device. Without a connection the plain text is shown.',
      'taj.h.h': 'Silent letter', 'taj.h.p': 'Written but not pronounced, such as the lam of “al” before a sun letter.',
      'taj.n.h': 'Madd — 2 counts', 'taj.n.p': 'Natural prolongation of a vowel for two counts.',
      'taj.p.h': 'Madd — 2 / 4 / 6 counts', 'taj.p.p': 'Permissible prolongation; its length depends on the reciter and on stopping.',
      'taj.m.h': 'Madd — 4 to 5 counts', 'taj.m.p': 'Necessary prolongation where a madd letter is followed by hamzah in the same word.',
      'taj.o.h': 'Madd — 6 counts', 'taj.o.p': 'Necessary prolongation of six counts, such as before a shaddah or a sukun.',
      'taj.q.h': 'Qalqalah', 'taj.q.p': 'An echoing bounce on qaf, ta, ba, jim and dal when they carry sukun.',
      'taj.f.h': 'Ikhfa', 'taj.f.p': 'Noon sakinah or tanween softly hidden before fifteen letters, with ghunnah.',
      'taj.c.h': 'Ikhfa shafawi', 'taj.c.p': 'Meem sakinah followed by ba: the meem is hidden with ghunnah.',
      'taj.w.h': 'Idgham shafawi', 'taj.w.p': 'Meem sakinah followed by meem: the two merge with ghunnah.',
      'taj.a.h': 'Idgham with ghunnah', 'taj.a.p': 'Noon sakinah or tanween merges into ya, noon, meem or waw, keeping ghunnah.',
      'taj.u.h': 'Idgham without ghunnah', 'taj.u.p': 'Noon sakinah or tanween merges fully into lam or ra, without ghunnah.',
      'taj.d.h': 'Idgham mutajanisayn', 'taj.d.p': 'Two letters from the same articulation point meet, the first being sakin, and merge.',
      'taj.b.h': 'Idgham mutaqaribayn', 'taj.b.p': 'Two letters with close articulation points meet and merge.',
      'taj.i.h': 'Iqlab', 'taj.i.p': 'Noon sakinah or tanween before ba turns into a hidden meem, with ghunnah.',
      'taj.g.h': 'Ghunnah', 'taj.g.p': 'The nasal sound held for about two counts on a doubled noon or meem.',
      'hz.h': 'Hifzul Qur’an', 'hz.p': 'A focused space for memorisation: IndoPak 15-line pages, audio repeat, and a cover that hides the text so you can recite from memory.',
      'hz.cta': 'Start Hifz', 'hz.how': 'How Hifz mode works',
      'hz.1h': 'Listen', 'hz.1p': 'Play the ayah and set the repeat count to 3× or 5× in Settings.',
      'hz.2h': 'Read', 'hz.2p': 'Read it with your eyes from the IndoPak page.',
      'hz.3h': 'Hide and recite', 'hz.3p': 'Tap the eye button to cover the text, then recite from memory.',
      'hz.4h': 'Reveal and check', 'hz.4p': 'Tap the page or an ayah to uncover it and correct yourself.',
      'hz.5h': 'Revise', 'hz.5p': 'Keep three tracks: new lesson (sabaq), recent revision (sabqi) and old revision (manzil).',
      'hz.juz': 'Your 30 juz', 'hz.juz.s': 'Tap a juz to open it in Hifz mode. Use the button below it to mark it complete.',
      'hz.done': '{n} of 30 juz complete', 'hz.mark': 'Mark complete', 'hz.unmark': 'Completed', 'juz': 'Juz {n}',
      'hz.note': 'Your progress is saved only on this device.',
      'hero.title': 'Read, learn and memorise the Qur’an.',
      'hero.img.alt': 'The opening pages of a Mushaf: Surah Al-Fatihah and the start of Al-Baqarah.',
      'fact.s': '<b>114</b> surahs',
      'fact.j': '<b>30</b> juz',
      'fact.p': '<b>604 / 610</b> pages (Madinah / IndoPak)',
      'taj.strip.s': 'Each colour marks one rule. These are six you will meet most often.',
      'taj.les': 'Tajweed lessons',
      'hz.tool': 'Hifz tool (Arabic)',
      'hz.track': 'Juz tracker',
      'hz.reveal': 'Tap to uncover the ayah',
      'les.h': 'Tajweed lessons',
      'les.s': 'Short lessons on each rule, written in Arabic. An English index is available too.',
      'les.all': 'All lessons',
      'les.en': 'English index'
    },
    bn: {
      'brand.sub': 'কুরআন রিডার', 'nav.home': 'হোম', 'nav.read': 'পড়ুন', 'nav.tajweed': 'তাজভিদ', 'nav.hifz': 'হিফজ',
      'theme': 'থিম পরিবর্তন', 'lang': 'ভাষা', 'back': 'রিডের হোমে ফিরুন',
      'hero.lead': 'মদিনা ১৪৪১ বা ইন্দোপাক ১৫ লাইনের লিপিতে পৃষ্ঠা ধরে মুসহাফ পড়ুন। রঙিন তাজভিদ শিখুন, হিফজ মোডে মুখস্থ করুন এবং আয়াত ধরে ধরে তিলাওয়াত শুনুন — সবকিছু এক জায়গায়।',
      'cta.start': 'পড়া শুরু করুন', 'cta.index': 'সূচি দেখুন', 'resume.t': 'যেখানে ছিলেন', 'resume.b': 'চালিয়ে যান',
      'u.p': 'পৃষ্ঠা {n}', 'u.s': 'সূরা {n}', 'u.j': 'পারা {n}', 'u.r': 'রুকু {n}', 'u.m': 'মানজিল {n}', 'u.h': 'হিযব {n}',
      'feat.h': 'কীভাবে পড়বেন বেছে নিন', 'feat.s': 'সব মোডই একই রিডারে খোলে, তাই আপনার অবস্থান ও বুকমার্ক অক্ষুণ্ণ থাকে।',
      'c.madinah.h': 'মদিনা মুসহাফ ১৪৪১', 'c.madinah.p': 'QMH New Madina লিপিতে ৬০৪ পৃষ্ঠার মদিনা মুসহাফ, লাইন মিলিয়ে।',
      'c.indopak.h': 'ইন্দোপাক ১৫ লাইন', 'c.indopak.p': 'দক্ষিণ এশিয়ার পরিচিত ৬১০ পৃষ্ঠার, ১৫ লাইনের মুসহাফ — QMH IndoPak লিপিতে।',
      'c.tajweed.h': 'তাজভিদ', 'c.tajweed.p': 'গুন্নাহ, ইখফা, ইদগাম, ক্বলকলা ও মাদ্দের রঙিন চিহ্ন, প্রতিটি নিয়মের ব্যাখ্যাসহ।',
      'c.hifz.h': 'হিফজুল কুরআন', 'c.hifz.p': 'লেখা ঢেকে মুখস্থ তিলাওয়াত করুন, তারপর খুলে মিলিয়ে নিন। ৩০ পারার অগ্রগতি দেখুন।',
      'c.meaning.h': 'অর্থ ও তাফসীর', 'c.meaning.p': 'প্রতিটি আয়াতের পাশে বাংলা, ইংরেজি ও আরবি অর্থ ও তাফসীর।',
      'c.audio.h': 'আয়াত ধরে অডিও', 'c.audio.p': 'ক্বারী, গতি ও পুনরাবৃত্তি বেছে নিন; যেকোনো আয়াত থেকে শুনুন।',
      'tag.new': 'নতুন', 'go': 'খুলুন', 'browse.h': 'যেভাবে খুঁজবেন', 'b.s': 'সূরা', 'b.j': 'পারা', 'b.p': 'পৃষ্ঠা', 'b.r': 'রুকু', 'b.m': 'মানজিল', 'b.h': 'হিযব',
      'sur.h': 'সব ১১৪টি সূরা', 'sur.ph': 'নাম বা নম্বর দিয়ে সূরা খুঁজুন…', 'sur.none': 'কোনো সূরা পাওয়া যায়নি।',
      'res.h': 'অধ্যয়ন ও গবেষণার উপযোগী', 'res.s': 'মনোযোগ দিয়ে পড়া, তুলনা করা এবং ফিরে আসার সুবিধা।',
      'res.1': '<b>সরাসরি লিংক।</b> প্রতিটি সূরা, আয়াত, পৃষ্ঠা ও পারার নিজস্ব ঠিকানা আছে, যেমন #s2-255।',
      'res.2': '<b>দুই ধরনের পৃষ্ঠা-বিন্যাস।</b> মদিনা ১৪৪১ ও ইন্দোপাক ১৫ লাইন, প্রতিটির নিজস্ব পৃষ্ঠা-তালিকাসহ।',
      'res.3': '<b>বুকমার্ক ও পুনরায় শুরু।</b> আপনার অবস্থান ও বুকমার্ক আপনার ডিভাইসেই থাকে।',
      'res.4': '<b>আয়াত কপি</b> করুন রেফারেন্সসহ, এক ট্যাপে।',
      'res.5': '<b>অপরিবর্তিত পাঠ।</b> কুরআনের পাঠ শুধু প্রদর্শিত হয়, কখনো সম্পাদিত হয় না।',
      'ft.about': 'পরিচিতি', 'ft.about.p': 'UQNS Read হলো অধ্যয়ন, তাজভিদ ও হিফজের জন্য শান্ত, মনোযোগ-বান্ধব একটি কুরআন রিডার।',
      'ft.explore': 'অন্বেষণ', 'ft.project': 'প্রকল্প', 'ft.main': 'UQNS মূল সাইট', 'ft.mushaf': 'মুসহাফ ভিউয়ার',
      'ft.copy': '© UQNS · ইউনিভার্সাল কুরআন নেভিগেশন সিস্টেম', 'ft.note': 'কুরআনের পাঠ অপরিবর্তিতভাবে প্রদর্শিত হয়।',
      'taj.h': 'তাজভিদ', 'taj.p': 'প্রতিটি রঙের অর্থ জানুন, তারপর রঙিন মুসহাফ পড়ুন। রঙ কেবল পড়ার সহায়ক — নিয়মগুলো যোগ্য উস্তাদের কাছে শিখুন।',
      'taj.cta': 'তাজভিদ রঙে পড়ুন', 'taj.rules': 'রঙের নির্দেশিকা', 'taj.rules.s': 'পনেরোটি রঙের শ্রেণি, প্রতিটি কোন নিয়ম বোঝায় তাসহ।',
      'taj.note': 'কোনো সূরা প্রথমবার খুললে তাজভিদের রঙ ডাউনলোড হয় এবং ডিভাইসে সংরক্ষিত থাকে। সংযোগ না থাকলে সাধারণ লেখা দেখানো হয়।',
      'taj.h.h': 'নীরব হরফ', 'taj.h.p': 'লেখা থাকে কিন্তু উচ্চারিত হয় না, যেমন শামসী হরফের আগে “আল”-এর লাম।',
      'taj.n.h': 'মাদ্দ — ২ আলিফ', 'taj.n.p': 'স্বাভাবিক মাদ্দ: স্বরকে দুই মাত্রা টানা।',
      'taj.p.h': 'মাদ্দ — ২ / ৪ / ৬ আলিফ', 'taj.p.p': 'জায়িয মাদ্দ; দৈর্ঘ্য নির্ভর করে ক্বারী ও ওয়াক্ফের ওপর।',
      'taj.m.h': 'মাদ্দ — ৪ থেকে ৫ আলিফ', 'taj.m.p': 'ওয়াজিব মাদ্দ: মাদ্দের হরফের পর একই শব্দে হামযা থাকলে।',
      'taj.o.h': 'মাদ্দ — ৬ আলিফ', 'taj.o.p': 'লাযিম মাদ্দ: তাশদীদ বা সুকূনের আগে ছয় মাত্রা টানা।',
      'taj.q.h': 'ক্বলকলা', 'taj.q.p': 'ক্বাফ, ত্বা, বা, জীম, দাল সাকিন হলে প্রতিধ্বনির মতো ঝাঁকুনি।',
      'taj.f.h': 'ইখফা', 'taj.f.p': 'নূন সাকিন বা তানবীন পনেরোটি হরফের আগে গুন্নাহসহ হালকা গোপন হয়।',
      'taj.c.h': 'ইখফা শাফাবী', 'taj.c.p': 'মীম সাকিনের পর বা এলে মীম গুন্নাহসহ গোপন হয়।',
      'taj.w.h': 'ইদগাম শাফাবী', 'taj.w.p': 'মীম সাকিনের পর মীম এলে দুটি গুন্নাহসহ মিশে যায়।',
      'taj.a.h': 'ইদগাম গুন্নাহসহ', 'taj.a.p': 'নূন সাকিন বা তানবীন ই, ন, ম বা ও-এর সঙ্গে গুন্নাহ রেখে মিশে যায়।',
      'taj.u.h': 'ইদগাম গুন্নাহ ছাড়া', 'taj.u.p': 'নূন সাকিন বা তানবীন ল বা র-এর সঙ্গে গুন্নাহ ছাড়া পুরোপুরি মিশে যায়।',
      'taj.d.h': 'ইদগাম মুতাজানিসাইন', 'taj.d.p': 'একই মাখরাজের দুই হরফ মিলিত হলে, প্রথমটি সাকিন, তখন মিশে যায়।',
      'taj.b.h': 'ইদগাম মুতাক্বারিবাইন', 'taj.b.p': 'কাছাকাছি মাখরাজের দুই হরফ মিলিত হলে মিশে যায়।',
      'taj.i.h': 'ইক্বলাব', 'taj.i.p': 'বা-এর আগে নূন সাকিন বা তানবীন গুন্নাহসহ গোপন মীমে রূপ নেয়।',
      'taj.g.h': 'গুন্নাহ', 'taj.g.p': 'তাশদীদযুক্ত নূন বা মীমে নাকের আওয়াজ প্রায় দুই মাত্রা ধরে রাখা।',
      'hz.h': 'হিফজুল কুরআন', 'hz.p': 'মুখস্থের জন্য মনোযোগ-বান্ধব স্থান: ইন্দোপাক ১৫ লাইনের পৃষ্ঠা, অডিও পুনরাবৃত্তি, আর লেখা ঢেকে দেওয়ার আবরণ — যাতে মুখস্থ তিলাওয়াত করা যায়।',
      'hz.cta': 'হিফজ শুরু করুন', 'hz.how': 'হিফজ মোড যেভাবে কাজ করে',
      'hz.1h': 'শুনুন', 'hz.1p': 'আয়াত চালান এবং সেটিংসে পুনরাবৃত্তি ৩ বা ৫ বার করুন।',
      'hz.2h': 'দেখে পড়ুন', 'hz.2p': 'ইন্দোপাক পৃষ্ঠা থেকে দেখে দেখে পড়ুন।',
      'hz.3h': 'ঢেকে তিলাওয়াত', 'hz.3p': 'চোখের বোতামে চেপে লেখা ঢাকুন, তারপর মুখস্থ পড়ুন।',
      'hz.4h': 'খুলে মিলিয়ে নিন', 'hz.4p': 'পৃষ্ঠা বা আয়াতে ট্যাপ করে খুলুন এবং ভুল শুধরে নিন।',
      'hz.5h': 'পুনরাবৃত্তি', 'hz.5p': 'তিনটি ধারা রাখুন: নতুন পাঠ (সবক), সাম্প্রতিক পাঠ (সবকী) ও পুরোনো পাঠ (মানযিল)।',
      'hz.juz': 'আপনার ৩০ পারা', 'hz.juz.s': 'হিফজ মোডে খুলতে পারায় ট্যাপ করুন। সম্পন্ন চিহ্নিত করতে নিচের বোতাম ব্যবহার করুন।',
      'hz.done': '৩০ পারার মধ্যে {n}টি সম্পন্ন', 'hz.mark': 'সম্পন্ন করুন', 'hz.unmark': 'সম্পন্ন', 'juz': 'পারা {n}',
      'hz.note': 'আপনার অগ্রগতি শুধু এই ডিভাইসেই সংরক্ষিত থাকে।',
      'hero.title': 'কুরআন পড়ুন, তাজভিদ শিখুন, হিফজ করুন।',
      'hero.img.alt': 'মুসহাফের শুরুর দুই পৃষ্ঠা: সূরা আল-ফাতিহা ও সূরা আল-বাকারার সূচনা।',
      'fact.s': '<b>১১৪</b> সূরা',
      'fact.j': '<b>৩০</b> পারা',
      'fact.p': '<b>৬০৪ / ৬১০</b> পৃষ্ঠা (মদিনা / ইন্দোপাক)',
      'taj.strip.s': 'প্রতিটি রং একটি নিয়ম বোঝায়। সবচেয়ে বেশি সামনে আসে এমন ছয়টি এখানে দেখুন।',
      'taj.les': 'তাজভিদের পাঠ',
      'hz.tool': 'হিফজ টুল (আরবি)',
      'hz.track': 'পারা ট্র্যাকার',
      'hz.reveal': 'আয়াত দেখতে ট্যাপ করুন',
      'les.h': 'তাজভিদের পাঠ',
      'les.s': 'প্রতিটি নিয়মের সংক্ষিপ্ত পাঠ, আরবিতে লেখা। ইংরেজি সূচিও আছে।',
      'les.all': 'সব পাঠ',
      'les.en': 'ইংরেজি সূচি'
    },
    ar: {
      'brand.sub': 'قارئ القرآن', 'nav.home': 'الرئيسية', 'nav.read': 'اقرأ', 'nav.tajweed': 'التجويد', 'nav.hifz': 'الحفظ',
      'theme': 'تبديل المظهر', 'lang': 'اللغة', 'back': 'العودة إلى رئيسية القراءة',
      'hero.lead': 'اقرأ المصحف صفحةً صفحة بخط المدينة ١٤٤١ أو الخط الهندي ذي ١٥ سطرًا. تعلّم التجويد بالألوان، واحفظ بوضع الحفظ، واستمع آيةً آية — في مكان واحد.',
      'cta.start': 'ابدأ القراءة', 'cta.index': 'تصفّح الفهرس', 'resume.t': 'تابع القراءة', 'resume.b': 'متابعة',
      'u.p': 'صفحة {n}', 'u.s': 'سورة {n}', 'u.j': 'الجزء {n}', 'u.r': 'الركوع {n}', 'u.m': 'المنزل {n}', 'u.h': 'الحزب {n}',
      'feat.h': 'اختر طريقة القراءة', 'feat.s': 'كل الأوضاع تفتح القارئ نفسه، فيبقى موضعك وعلاماتك محفوظة.',
      'c.madinah.h': 'مصحف المدينة ١٤٤١', 'c.madinah.p': 'مصحف المدينة في ٦٠٤ صفحات بخط QMH New Madina سطرًا بسطر.',
      'c.indopak.h': 'الهندي ١٥ سطرًا', 'c.indopak.p': 'المصحف المعروف في جنوب آسيا بـ٦١٠ صفحات و١٥ سطرًا بخط QMH IndoPak.',
      'c.tajweed.h': 'التجويد', 'c.tajweed.p': 'ألوان للغنة والإخفاء والإدغام والقلقلة والمدّ مع شرح كل حكم.',
      'c.hifz.h': 'حفظ القرآن', 'c.hifz.p': 'أخفِ النص واتلُ من الحفظ ثم اكشفه للتصحيح، وتابع أجزاءك الثلاثين.',
      'c.meaning.h': 'المعنى والتفسير', 'c.meaning.p': 'المعنى والتفسير بالبنغالية والإنجليزية والعربية بجانب كل آية.',
      'c.audio.h': 'صوت آية آية', 'c.audio.p': 'اختر القارئ والسرعة وعدد التكرار، وشغّل من أي آية.',
      'tag.new': 'جديد', 'go': 'افتح', 'browse.h': 'تصفّح حسب', 'b.s': 'السورة', 'b.j': 'الجزء', 'b.p': 'الصفحة', 'b.r': 'الركوع', 'b.m': 'المنزل', 'b.h': 'الحزب',
      'sur.h': 'السور الـ١١٤', 'sur.ph': 'ابحث عن سورة بالاسم أو الرقم…', 'sur.none': 'لا توجد سورة مطابقة.',
      'res.h': 'مهيّأ للدراسة والبحث', 'res.s': 'أدوات تعينك على القراءة المتأنية والمقارنة والعودة.',
      'res.1': '<b>روابط مباشرة.</b> لكل سورة وآية وصفحة وجزء عنوانه، مثل #s2-255.',
      'res.2': '<b>نظامان للصفحات.</b> المدينة ١٤٤١ والهندي ١٥ سطرًا، لكلٍّ جدول صفحاته.',
      'res.3': '<b>علامات ومتابعة.</b> موضعك وعلاماتك تبقى على جهازك.',
      'res.4': '<b>انسخ الآية</b> مع مرجعها بلمسة.',
      'res.5': '<b>نص غير معدَّل.</b> يُعرض النص القرآني فقط ولا يُحرَّر أبدًا.',
      'ft.about': 'عن الموقع', 'ft.about.p': 'UQNS Read قارئ قرآن هادئ للدراسة والتجويد والحفظ.',
      'ft.explore': 'استكشف', 'ft.project': 'المشروع', 'ft.main': 'موقع UQNS الرئيسي', 'ft.mushaf': 'عارض المصحف',
      'ft.copy': '© UQNS · نظام التنقل الشامل في القرآن', 'ft.note': 'يُعرض النص القرآني دون أي تعديل.',
      'taj.h': 'التجويد', 'taj.p': 'تعرّف على معنى كل لون ثم اقرأ المصحف ملوّنًا. الألوان معينة على القراءة — وتعلّم الأحكام على يد معلّم مؤهَّل.',
      'taj.cta': 'اقرأ بألوان التجويد', 'taj.rules': 'دليل الألوان', 'taj.rules.s': 'خمسة عشر صنفًا لونيًا، ولكلٍّ الحكم الذي يدل عليه.',
      'taj.note': 'تُحمَّل ألوان التجويد عند فتح السورة أول مرة ثم تُحفظ على جهازك. وبلا اتصال يظهر النص العادي.',
      'taj.h.h': 'حرف لا يُنطق', 'taj.h.p': 'مكتوب غير منطوق، كلام «أل» قبل الحرف الشمسي.',
      'taj.n.h': 'مدّ — حركتان', 'taj.n.p': 'المدّ الطبيعي بمقدار حركتين.',
      'taj.p.h': 'مدّ — ٢ / ٤ / ٦', 'taj.p.p': 'مدّ جائز يختلف طوله بحسب القارئ والوقف.',
      'taj.m.h': 'مدّ — ٤ إلى ٥', 'taj.m.p': 'مدّ واجب متصل: حرف مدّ يليه همز في كلمة واحدة.',
      'taj.o.h': 'مدّ — ٦ حركات', 'taj.o.p': 'مدّ لازم بست حركات، كقبل الشدّة أو السكون.',
      'taj.q.h': 'القلقلة', 'taj.q.p': 'اهتزاز صوتي في القاف والطاء والباء والجيم والدال إذا سكنت.',
      'taj.f.h': 'الإخفاء', 'taj.f.p': 'إخفاء النون الساكنة أو التنوين قبل خمسة عشر حرفًا مع غنة.',
      'taj.c.h': 'الإخفاء الشفوي', 'taj.c.p': 'الميم الساكنة قبل الباء تُخفى مع غنة.',
      'taj.w.h': 'الإدغام الشفوي', 'taj.w.p': 'الميم الساكنة قبل الميم تُدغم مع غنة.',
      'taj.a.h': 'إدغام بغنة', 'taj.a.p': 'تُدغم النون الساكنة أو التنوين في ي ن م و مع بقاء الغنة.',
      'taj.u.h': 'إدغام بلا غنة', 'taj.u.p': 'تُدغم النون الساكنة أو التنوين في ل أو ر إدغامًا كاملًا بلا غنة.',
      'taj.d.h': 'إدغام المتجانسين', 'taj.d.p': 'حرفان متحدا المخرج، أولهما ساكن، فيُدغمان.',
      'taj.b.h': 'إدغام المتقاربين', 'taj.b.p': 'حرفان متقاربا المخرج يلتقيان فيُدغمان.',
      'taj.i.h': 'الإقلاب', 'taj.i.p': 'النون الساكنة أو التنوين قبل الباء تنقلب ميمًا مخفاة مع غنة.',
      'taj.g.h': 'الغنة', 'taj.g.p': 'صوت الخيشوم بمقدار حركتين تقريبًا في النون والميم المشدّدتين.',
      'hz.h': 'حفظ القرآن', 'hz.p': 'مساحة مركّزة للحفظ: صفحات الخط الهندي ١٥ سطرًا، وتكرار صوتي، وغطاء يُخفي النص لتتلو من الحفظ.',
      'hz.cta': 'ابدأ الحفظ', 'hz.how': 'كيف يعمل وضع الحفظ',
      'hz.1h': 'استمع', 'hz.1p': 'شغّل الآية واضبط التكرار على ٣ أو ٥ مرات من الإعدادات.',
      'hz.2h': 'اقرأ', 'hz.2p': 'اقرأها بعينك من صفحة الخط الهندي.',
      'hz.3h': 'أخفِ واتلُ', 'hz.3p': 'المس زر العين لإخفاء النص ثم اتلُ من الحفظ.',
      'hz.4h': 'اكشف وصحّح', 'hz.4p': 'المس الصفحة أو الآية لإظهارها وتصحيح نفسك.',
      'hz.5h': 'راجع', 'hz.5p': 'اجعل لك ثلاثة مسارات: السبق (الجديد)، والسبقي (القريب)، والمنزل (القديم).',
      'hz.juz': 'أجزاؤك الثلاثون', 'hz.juz.s': 'المس الجزء لفتحه بوضع الحفظ. واستخدم الزر تحته لتعليمه منجزًا.',
      'hz.done': 'أُنجز {n} من ٣٠ جزءًا', 'hz.mark': 'علّم منجزًا', 'hz.unmark': 'منجز', 'juz': 'الجزء {n}',
      'hz.note': 'يُحفظ تقدّمك على هذا الجهاز فقط.',
      'hero.title': 'اقرأ القرآن، وتعلّم تجويده، واحفظه.',
      'hero.img.alt': 'الصفحتان الأولى والثانية من المصحف: سورة الفاتحة وبداية سورة البقرة.',
      'fact.s': '<b>١١٤</b> سورة',
      'fact.j': '<b>٣٠</b> جزءًا',
      'fact.p': '<b>٦٠٤ / ٦١٠</b> صفحة (المدينة / الهندي)',
      'taj.strip.s': 'كل لون يدلّ على حكم واحد. هذه ستة ألوان تصادفها كثيرًا.',
      'taj.les': 'دروس التجويد',
      'hz.tool': 'أداة الحفظ',
      'hz.track': 'متابعة الأجزاء',
      'hz.reveal': 'اضغط لإظهار الآية',
      'les.h': 'دروس التجويد',
      'les.s': 'دروس موجزة لكل حكم، مكتوبة بالعربية. وتتوفر أيضًا فهرسة بالإنجليزية.',
      'les.all': 'كل الدروس',
      'les.en': 'الفهرس الإنجليزي'
    }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, save = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var lang = store('uqns.lang'); if (!D[lang]) { var nl = (navigator.language || 'en').slice(0, 2); lang = D[nl] ? nl : 'en'; }
  var Q = window.QuranData, SURA = Q && Q.Sura, JUZ = Q && Q.Juz;
  function T(k, p) { var s = (D[lang][k] !== undefined ? D[lang][k] : D.en[k]) || k; if (p) Object.keys(p).forEach(function (x) { s = s.split('{' + x + '}').join(p[x]); }); return s; }
  function nd(n) { var m = lang === 'bn' ? '০১২৩৪৫৬৭৮৯' : lang === 'ar' ? '٠١٢٣٤٥٦٧٨٩' : ''; return m ? String(n).replace(/\d/g, function (d) { return m[d]; }) : String(n); }
  function sName(n) { return lang === 'ar' ? SURA[n][4] : lang === 'bn' ? BN_SURA[n] : SURA[n][5]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var page = document.body.getAttribute('data-page');
  var ROOT = document.body.getAttribute('data-root') || '';   // path from this page to read/

  /* ---------- theme ---------- */
  function theme(t) { document.documentElement.setAttribute('data-theme', t); }
  var tb = $('#themeBtn'); if (tb) tb.addEventListener('click', function () { var n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; theme(n); save('uqns.theme', n); });

  /* ---------- static text ---------- */
  function applyText() {
    var r = document.documentElement; r.lang = lang; r.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-t]').forEach(function (el) { el.innerHTML = T(el.getAttribute('data-t')); });
    $$('[data-t-attr]').forEach(function (el) { el.getAttribute('data-t-attr').split(';').forEach(function (p) { var a = p.split(':'); el.setAttribute(a[0], T(a[1])); }); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); save('uqns.lang', lang); applyText(); renderDynamic(); }); });

  /* ---------- dynamic blocks ---------- */
  function resume() {
    var box = $('#resume'); if (!box) return; var st; try { st = JSON.parse(localStorage.getItem('uqns.qr.v1') || 'null'); } catch (e) { st = null; }
    if (!st || !st.u || !st.n) { box.hidden = true; return; }
    var lbl = T('u.' + st.u, { n: nd(st.u === 's' && SURA ? st.n : st.n) }); if (st.u === 's' && SURA && SURA[st.n]) lbl = sName(st.n);
    box.hidden = false; box.href = ROOT + 'reader/#' + st.u + st.n; $('#resumeLbl', box).textContent = lbl;
  }
  function surahGrid(filter) {
    var el = $('#surahs'); if (!el || !SURA) return; var f = (filter || '').trim().toLowerCase(), h = '', c = 0;
    for (var n = 1; n <= 114; n++) {
      var hay = (n + ' ' + SURA[n][5] + ' ' + SURA[n][6] + ' ' + BN_SURA[n] + ' ' + SURA[n][4]).toLowerCase();
      if (f && hay.indexOf(f) < 0) continue; c++;
      h += '<a href="' + ROOT + 'reader/#s' + n + '"><i>' + nd(n) + '</i><span>' + esc(sName(n)) + '</span><em lang="ar">' + esc(SURA[n][4]) + '</em></a>';
    }
    el.innerHTML = c ? h : '<p style="color:var(--muted)">' + esc(T('sur.none')) + '</p>';
  }
  var HZ = 'uqns.hifz.v1'; function hzGet() { try { return JSON.parse(localStorage.getItem(HZ) || '[]') || []; } catch (e) { return []; } }
  function hifzGrid() {
    var el = $('#juzGrid'); if (!el || !SURA || !JUZ) return; var done = hzGet(), h = '';
    for (var j = 1; j <= 30; j++) {
      var d = done.indexOf(j) >= 0;
      h += '<div class="jz"><a class="' + (d ? 'done' : '') + '" href="' + ROOT + 'reader/?hifz=1&script=indopak#j' + j + '"><b>' + nd(j) + '</b><small>' + esc(T('juz', { n: nd(j) })) + '</small><span lang="ar">' + esc(SURA[JUZ[j][0]][4]) + '</span></a>' +
           '<button type="button" data-j="' + j + '" aria-pressed="' + d + '">' + esc(T(d ? 'hz.unmark' : 'hz.mark')) + '</button></div>';
    }
    el.innerHTML = h; var n = done.length;
    $('#hzDone').textContent = T('hz.done', { n: nd(n) }); $('#hzBar').style.width = (n / 30 * 100) + '%';
    $$('button[data-j]', el).forEach(function (b) { b.addEventListener('click', function () { var j = +b.getAttribute('data-j'), a = hzGet(), i = a.indexOf(j); if (i >= 0) a.splice(i, 1); else a.push(j); save(HZ, JSON.stringify(a)); hifzGrid(); }); });
  }
  var TAJ = ['h', 'n', 'p', 'm', 'o', 'q', 'f', 'c', 'w', 'a', 'u', 'd', 'b', 'i', 'g'], SAMPLE = { h: 'ٱ', n: 'آ', p: 'ا', m: 'آ', o: 'آ', q: 'ق', f: 'نْ', c: 'مْ', w: 'مّ', a: 'ـًا', u: 'نْ', d: 'دْ', b: 'ذْ', i: 'نْ', g: 'نّ' };
  function tajGrid() {
    var el = $('#rules'); if (!el) return;
    el.innerHTML = TAJ.map(function (k) { return '<article class="rule"><div class="sw ar tj-' + k + '" aria-hidden="true">' + SAMPLE[k] + '</div><div><h3 class="tj-' + k + '">' + esc(T('taj.' + k + '.h')) + '</h3><p>' + esc(T('taj.' + k + '.p')) + '</p></div></article>'; }).join('');
  }

  var STRIP = ['q', 'f', 'a', 'i', 'g', 'o'];
  function tajStrip() {
    var el = $('#tajStrip'); if (!el) return;
    el.innerHTML = STRIP.map(function (k) { return '<div class="swatch"><span class="ar tj-' + k + '" aria-hidden="true">' + SAMPLE[k] + '</span><b class="tj-' + k + '">' + esc(T('taj.' + k + '.h')) + '</b></div>'; }).join('');
  }
  var demo = $('#hzDemo'); if (demo) demo.addEventListener('click', function () { var on = demo.getAttribute('aria-pressed') !== 'true'; demo.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  function renderDynamic() { resume(); surahGrid(($('#surahSearch') || {}).value); hifzGrid(); tajGrid(); tajStrip(); }
  var ss = $('#surahSearch'); if (ss) ss.addEventListener('input', function () { surahGrid(ss.value); });
  applyText(); renderDynamic();
  var intro = $('#intro'); if (intro) { intro.addEventListener('animationend', function (e) { if (e.animationName === 'introOut') intro.remove(); }); intro.addEventListener('click', function () { intro.remove(); }); }
})();
