/* UQNS Qur'an reader (read/reader/)
   Read by surah · juz · page · ruku · manzil · hizb · ayah, in two page systems:
     • Madinah Mushaf 1441H (604 pages) and IndoPak Hifz (15-line, 610 pages): the page view is drawn by the
       <quran-madina-html> component of ../quran-reader/ — same fonts (QMH New Madina / QMH IndoPak), same
       justified-line layout, same page tables — fully offline.
   plus Tajweed colouring (AlQuran Cloud API), meaning/tafsir (bundled), and per-ayah audio (EveryAyah).
   The Qur'anic text is only displayed, never modified. */
(function () {
  'use strict';
  var Q = window.QuranData, L = window.UQNS_DATA_LOADER;
  if (!Q || !L) return;

  /* ---------- API endpoints (all key-less, CORS-enabled) ---------- */
  var API = {
    qcom: 'https://api.quran.com/api/v4',        // IndoPak text + IndoPak 15-line page layout (mushaf=6)
    cloud: 'https://api.alquran.cloud/v1',       // Tajweed-marked Uthmani text
    audio: window.UQNS_AUDIO_BASE || 'https://everyayah.com/data/'
  };
  var MP = 604, TOTAL = 6236;
  var SURA = Q.Sura, JUZ = Q.Juz, HQ = Q.HizbQaurter, MAN = Q.Manzil, RUK = Q.Ruku, PAGE = Q.Page;
  var RECITERS = window.UQNS_RECITERS || [];

  var BN_SURA = ['', 'আল-ফাতিহা', 'আল-বাকারা', 'আলে ইমরান', 'আন-নিসা', 'আল-মায়িদা', 'আল-আন‘আম', 'আল-আ‘রাফ', 'আল-আনফাল', 'আত-তাওবা', 'ইউনুস', 'হূদ', 'ইউসুফ', 'আর-রা‘দ', 'ইব্রাহীম', 'আল-হিজর', 'আন-নাহল', 'আল-ইসরা', 'আল-কাহফ', 'মারইয়াম', 'ত্বা-হা', 'আল-আম্বিয়া', 'আল-হাজ্জ', 'আল-মু’মিনূন', 'আন-নূর', 'আল-ফুরকান', 'আশ-শু‘আরা', 'আন-নামল', 'আল-কাসাস', 'আল-আনকাবূত', 'আর-রূম', 'লুকমান', 'আস-সাজদা', 'আল-আহযাব', 'সাবা', 'ফাতির', 'ইয়া-সীন', 'আস-সাফফাত', 'সোয়াদ', 'আয-যুমার', 'গাফির', 'ফুসসিলাত', 'আশ-শূরা', 'আয-যুখরুফ', 'আদ-দুখান', 'আল-জাসিয়া', 'আল-আহকাফ', 'মুহাম্মাদ', 'আল-ফাতহ', 'আল-হুজুরাত', 'ক্বাফ', 'আয-যারিয়াত', 'আত-তূর', 'আন-নাজম', 'আল-ক্বামার', 'আর-রহমান', 'আল-ওয়াক্বিয়া', 'আল-হাদীদ', 'আল-মুজাদালা', 'আল-হাশর', 'আল-মুমতাহিনা', 'আস-সাফ', 'আল-জুমু‘আ', 'আল-মুনাফিকূন', 'আত-তাগাবুন', 'আত-ত্বালাক্ব', 'আত-তাহরীম', 'আল-মুলক', 'আল-ক্বালাম', 'আল-হাক্কাহ', 'আল-মা‘আরিজ', 'নূহ', 'আল-জিন', 'আল-মুযযাম্মিল', 'আল-মুদ্দাসসির', 'আল-ক্বিয়ামাহ', 'আল-ইনসান', 'আল-মুরসালাত', 'আন-নাবা', 'আন-নাযি‘আত', 'আবাসা', 'আত-তাকভীর', 'আল-ইনফিতার', 'আল-মুতাফফিফীন', 'আল-ইনশিক্বাক্ব', 'আল-বুরূজ', 'আত-ত্বারিক্ব', 'আল-আ‘লা', 'আল-গাশিয়াহ', 'আল-ফাজর', 'আল-বালাদ', 'আশ-শামস', 'আল-লাইল', 'আদ-দুহা', 'আল-ইনশিরাহ', 'আত-তীন', 'আল-আলাক্ব', 'আল-ক্বদর', 'আল-বাইয়্যিনাহ', 'আয-যিলযাল', 'আল-আদিয়াত', 'আল-ক্বারি‘আহ', 'আত-তাকাসুর', 'আল-আসর', 'আল-হুমাযাহ', 'আল-ফীল', 'কুরাইশ', 'আল-মা‘ঊন', 'আল-কাওসার', 'আল-কাফিরূন', 'আন-নাসর', 'আল-লাহাব', 'আল-ইখলাস', 'আল-ফালাক্ব', 'আন-নাস'];

  /* ---------- UI strings (the site dictionary has no reader-specific copy) ---------- */
  var RT = {
    en: { home: 'Home', index: 'Index', settings: 'Settings', close: 'Close', prev: 'Previous', next: 'Next', play: 'Play', pause: 'Pause', bookmark: 'Bookmark', copy: 'Copy',
      s: 'Surah', j: 'Juz', p: 'Page', r: 'Ruku', m: 'Manzil', h: 'Hizb', a: 'Ayah', saved: 'Saved', juzN: 'Juz {n}', hizbN: 'Hizb {n}', rukuN: 'Ruku {n}', manzilN: 'Manzil {n}', pageN: 'Page {n}', surahN: 'Surah {n}',
      meccan: 'Meccan', medinan: 'Medinan', ayat: '{n} ayat', filter: 'Filter surahs…', go: 'Go', ayahGo: 'Go to ayah', loading: 'Loading…', empty: 'Nothing saved yet. Tap an ayah, then the bookmark.',
      script: 'Script', madinah: 'Madinah Mushaf (1441)', indopak: 'IndoPak Hifz', tajweed: 'Tajweed (colour)', view: 'Reading view', vMushaf: 'Mushaf page', vAyah: 'Ayah by ayah',
      meaning: 'Meaning / tafsir', none: 'None', font: 'Text size', reciter: 'Reciter', style: 'Recitation', murattal: 'Murattal', mujawwad: 'Mujawwad', speed: 'Speed', repeat: 'Repeat ayah',
      noIndo: 'IndoPak data could not be loaded (offline?). Showing the Madinah text in an IndoPak-style font instead.', libErr: 'The Mushaf page component could not be loaded. Showing plain Madinah text instead.', noTaj: 'Tajweed data could not be loaded (offline?). Showing plain text.',
      copied: 'Copied', saved1: 'Bookmarked', unsaved: 'Bookmark removed', audioErr: 'Audio could not be played. Check your connection.', more: 'Load more', nextPage: 'Next', prevPage: 'Prev',
      page: 'p. {n}', loadErr: 'Could not load this page.', bism: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
      tj: { h: 'Silent letter', n: 'Madd (2)', p: 'Madd (2/4/6)', m: 'Madd (4–5)', o: 'Madd (6)', q: 'Qalqalah', f: 'Ikhfa', c: 'Ikhfa shafawi', w: 'Idgham shafawi', a: 'Idgham + ghunnah', u: 'Idgham − ghunnah', d: 'Idgham mutajanisayn', b: 'Idgham mutaqaribayn', i: 'Iqlab', g: 'Ghunnah' } },
    bn: { home: 'হোম', index: 'সূচি', settings: 'সেটিংস', close: 'বন্ধ', prev: 'আগের', next: 'পরের', play: 'চালান', pause: 'থামান', bookmark: 'বুকমার্ক', copy: 'কপি',
      s: 'সূরা', j: 'পারা', p: 'পৃষ্ঠা', r: 'রুকু', m: 'মানজিল', h: 'হিযব', a: 'আয়াত', saved: 'সংরক্ষিত', juzN: 'পারা {n}', hizbN: 'হিযব {n}', rukuN: 'রুকু {n}', manzilN: 'মানজিল {n}', pageN: 'পৃষ্ঠা {n}', surahN: 'সূরা {n}',
      meccan: 'মাক্কী', medinan: 'মাদানী', ayat: '{n} আয়াত', filter: 'সূরা খুঁজুন…', go: 'যান', ayahGo: 'আয়াতে যান', loading: 'লোড হচ্ছে…', empty: 'এখনো কিছু সংরক্ষিত নেই। আয়াতে ট্যাপ করে বুকমার্ক চাপুন।',
      script: 'লিপি', madinah: 'মদিনা মুসহাফ (১৪৪১)', indopak: 'ইন্দোপাক হিফজ', tajweed: 'তাজবিদ (রঙিন)', view: 'পড়ার ধরন', vMushaf: 'মুসহাফ পৃষ্ঠা', vAyah: 'আয়াত ধরে ধরে',
      meaning: 'অর্থ / তাফসীর', none: 'নেই', font: 'লেখার আকার', reciter: 'ক্বারী', style: 'তিলাওয়াত', murattal: 'মুরাত্তাল', mujawwad: 'মুজাওয়াদ', speed: 'গতি', repeat: 'আয়াত পুনরাবৃত্তি',
      noIndo: 'ইন্দোপাক ডেটা লোড করা যায়নি (অফলাইন?)। ইন্দোপাক ধাঁচের ফন্টে মদিনা লেখা দেখানো হচ্ছে।', libErr: 'মুসহাফ পৃষ্ঠার কম্পোনেন্ট লোড করা যায়নি। সাধারণ মদিনা টেক্সট দেখানো হচ্ছে।', noTaj: 'তাজবিদ ডেটা লোড করা যায়নি (অফলাইন?)। সাধারণ লেখা দেখানো হচ্ছে।',
      copied: 'কপি হয়েছে', saved1: 'বুকমার্ক হয়েছে', unsaved: 'বুকমার্ক সরানো হয়েছে', audioErr: 'অডিও চালানো যায়নি। ইন্টারনেট সংযোগ দেখুন।', more: 'আরও দেখুন', nextPage: 'পরের', prevPage: 'আগের',
      page: 'পৃ. {n}', loadErr: 'এই পৃষ্ঠা লোড করা যায়নি।', bism: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
      tj: { h: 'নীরব হরফ', n: 'মাদ্দ (২)', p: 'মাদ্দ (২/৪/৬)', m: 'মাদ্দ (৪–৫)', o: 'মাদ্দ (৬)', q: 'ক্বলকলা', f: 'ইখফা', c: 'ইখফা শাফাবী', w: 'ইদগাম শাফাবী', a: 'ইদগাম + গুন্নাহ', u: 'ইদগাম − গুন্নাহ', d: 'ইদগাম মুতাজানিসাইন', b: 'ইদগাম মুতাক্বারিবাইন', i: 'ইক্বলাব', g: 'গুন্নাহ' } },
    ar: { home: 'الرئيسية', index: 'الفهرس', settings: 'الإعدادات', close: 'إغلاق', prev: 'السابق', next: 'التالي', play: 'تشغيل', pause: 'إيقاف', bookmark: 'علامة', copy: 'نسخ',
      s: 'السورة', j: 'الجزء', p: 'الصفحة', r: 'الركوع', m: 'المنزل', h: 'الحزب', a: 'الآية', saved: 'المحفوظات', juzN: 'الجزء {n}', hizbN: 'الحزب {n}', rukuN: 'الركوع {n}', manzilN: 'المنزل {n}', pageN: 'صفحة {n}', surahN: 'سورة {n}',
      meccan: 'مكية', medinan: 'مدنية', ayat: '{n} آية', filter: 'ابحث في السور…', go: 'اذهب', ayahGo: 'اذهب إلى آية', loading: 'جارٍ التحميل…', empty: 'لا توجد علامات بعد. المس آية ثم العلامة.',
      script: 'الخط', madinah: 'مصحف المدينة (١٤٤١)', indopak: 'الهندي للحفظ', tajweed: 'التجويد (ملوّن)', view: 'طريقة القراءة', vMushaf: 'صفحة المصحف', vAyah: 'آية آية',
      meaning: 'المعنى / التفسير', none: 'بدون', font: 'حجم الخط', reciter: 'القارئ', style: 'الأداء', murattal: 'مرتّل', mujawwad: 'مجوّد', speed: 'السرعة', repeat: 'تكرار الآية',
      noIndo: 'تعذّر تحميل الخط الهندي (لا اتصال؟). عُرض نص المدينة بخط هندي الطابع.', libErr: 'تعذّر تحميل مكوّن صفحة المصحف. يُعرض نصّ المدينة العادي.', noTaj: 'تعذّر تحميل التجويد (لا اتصال؟). عُرض النص العادي.',
      copied: 'تم النسخ', saved1: 'تمت الإضافة', unsaved: 'أُزيلت العلامة', audioErr: 'تعذّر تشغيل الصوت.', more: 'عرض المزيد', nextPage: 'التالي', prevPage: 'السابق',
      page: 'ص {n}', loadErr: 'تعذّر تحميل الصفحة.', bism: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
      tj: { h: 'حرف ساكن', n: 'مدّ (٢)', p: 'مدّ (٢/٤/٦)', m: 'مدّ (٤–٥)', o: 'مدّ (٦)', q: 'قلقلة', f: 'إخفاء', c: 'إخفاء شفوي', w: 'إدغام شفوي', a: 'إدغام بغنة', u: 'إدغام بلا غنة', d: 'إدغام متجانسين', b: 'إدغام متقاربين', i: 'إقلاب', g: 'غنة' } }
  };
  RT.en.hifz = 'Hifz mode'; RT.en.hifzOn = 'On'; RT.en.hifzOff = 'Off'; RT.en.cover = 'Hide / show text (Hifz)'; RT.en.hifzHint = 'Text is hidden. Tap a page or ayah to check yourself.';
  RT.bn.hifz = 'হিফজ মোড'; RT.bn.hifzOn = 'চালু'; RT.bn.hifzOff = 'বন্ধ'; RT.bn.cover = 'লেখা লুকান / দেখান (হিফজ)'; RT.bn.hifzHint = 'লেখা ঢাকা আছে। মিলিয়ে দেখতে পৃষ্ঠা বা আয়াতে ট্যাপ করুন।';
  RT.ar.hifz = 'وضع الحفظ'; RT.ar.hifzOn = 'تشغيل'; RT.ar.hifzOff = 'إيقاف'; RT.ar.cover = 'إخفاء / إظهار النص (الحفظ)'; RT.ar.hifzHint = 'النص مخفي. المس الصفحة أو الآية للتحقق.';
  var TRANS = [
    { id: 'bn.bengali', file: 'data/quran-translations/bn.bengali.js', label: 'বাংলা · মুহিউদ্দীন খান', ar: false },
    { id: 'en.yusufali', file: 'data/quran-translations/en.yusufali.js', label: 'English · Yusuf Ali', ar: false },
    { id: 'ar.muyassar', file: 'data/quran-translations/ar.muyassar.js', label: 'العربية · تفسير الميسر', ar: true },
    { id: 'ar.jalalayn', file: 'data/quran-translations/ar.jalalayn.js', label: 'العربية · تفسير الجلالين', ar: true }
  ];
  var MODES = ['s', 'j', 'p', 'r', 'm', 'h', 'a'];
  var UN = { j: 'juzN', p: 'pageN', r: 'rukuN', m: 'manzilN', h: 'hizbN' };
  var MAXU = { s: 114, j: 30, h: 60, r: 556, m: 7, p: 604 };

  /* ---------- state ---------- */
  var KEY = 'uqns.qr.v1';
  var st = { u: 's', n: 1, view: 'mushaf', script: 'madinah', tr: 'auto', fs: 30, page: 1, resume: 0, qari: '', style: 'murattal', speed: 1, rep: 1, bm: [], sel: 0, hifz: 0, cover: 0 };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { if (k in st) st[k] = sv[k]; }); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---------- entry parameters from the read/ home: ?script=madinah|indopak|tajweed  &hifz=1|0  &open=s|j|p|r|m|h ---------- */
  var OPEN = '';
  (function () {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var sc = q.get('script'), hz = q.get('hifz'), op = q.get('open'), vw = q.get('view');
    if (sc === 'madinah' || sc === 'indopak' || sc === 'tajweed') st.script = sc;
    if (hz === '1') { st.hifz = 1; st.cover = 1; if (!sc) st.script = 'indopak'; } else if (hz === '0') { st.hifz = 0; st.cover = 0; }
    if (vw === 'mushaf' || vw === 'ayah') st.view = vw;
    if (/^[sjprmh]$/.test(op || '')) OPEN = op;
    if (sc || hz || op || vw) { persist(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} }
  })();
  var indoOK = true, mode = 's', rendering = 0, shown = 0, chunkEnd = 0, token = 0;

  /* ---------- quran-reader component (Madina 1441H / IndoPak 15-line) ---------- */
  var LIBDIR = 'quran-reader/';
  var LAYOUT_KEY = { madinah: '1441H', indopak: 'IndoPak' };            // data-layout of the component
  var LAYOUT_STEM = { madinah: 'Madina-1441H', indopak: 'IndoPak-15' }; // folder inside assets/db/v2/
  var PT = PAGE, NP = MP;      // active page table ([sura, ayah] of each page start) and page count
  var libOK = false, libFail = false;

  /* ---------- helpers ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function lang() { var l = document.documentElement.lang; return RT[l] ? l : 'en'; }
  function T(k, p) { var s = (RT[lang()][k] !== undefined ? RT[lang()][k] : RT.en[k]) || k; if (p) Object.keys(p).forEach(function (x) { s = s.split('{' + x + '}').join(p[x]); }); return s; }
  function nd(n, l) { l = l || lang(); var m = l === 'bn' ? '০১২৩৪৫৬৭৮৯' : l === 'ar' ? '٠١٢٣٤٥٦٧٨٩' : ''; return m ? String(n).replace(/\d/g, function (d) { return m[d]; }) : String(n); }
  function ar(n) { return nd(n, 'ar'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n, w) { n = String(n); while (n.length < (w || 3)) n = '0' + n; return n; }
  function sName(n) { var l = lang(); return l === 'ar' ? SURA[n][4] : l === 'bn' ? BN_SURA[n] : SURA[n][5]; }
  function toast(msg) { var t = $('qrToast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 3200); }
  function status(msg) { var s = $('qrStatus'); s.hidden = !msg; s.textContent = msg || ''; }

  var GS = [], GA = [];
  for (var s0 = 1; s0 <= 114; s0++) for (var a0 = 1; a0 <= SURA[s0][1]; a0++) { GS[SURA[s0][0] + a0] = s0; GA[SURA[s0][0] + a0] = a0; }
  function g(s, a) { return SURA[s][0] + a; }
  function nxt(arr, n) { var e = arr[n + 1]; return e ? g(e[0], e[1]) : TOTAL + 1; }
  function bounds(u, n) {
    switch (u) {
      case 's': return [SURA[n][0] + 1, SURA[n][0] + SURA[n][1]];
      case 'j': return [g(JUZ[n][0], JUZ[n][1]), nxt(JUZ, n) - 1];
      case 'h': var q = 4 * (n - 1) + 1; return [g(HQ[q][0], HQ[q][1]), nxt(HQ, q + 3) - 1];
      case 'r': return [g(RUK[n][0], RUK[n][1]), nxt(RUK, n) - 1];
      case 'm': return [g(MAN[n][0], MAN[n][1]), nxt(MAN, n) - 1];
      default: return [g(PT[n][0], PT[n][1]), nxt(PT, n) - 1];
    }
  }
  function madinahPageOf(x) { var lo = 1, hi = NP; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (g(PT[mid][0], PT[mid][1]) <= x) lo = mid; else hi = mid - 1; } return lo; }
  function juzOf(x) { var j = 1; for (var i = 1; i <= 30; i++) if (g(JUZ[i][0], JUZ[i][1]) <= x) j = i; return j; }
  function unitOf(u, x) { // which unit number contains ayah x
    if (u === 's') return GS[x]; if (u === 'p') return madinahPageOf(x); if (u === 'j') return juzOf(x);
    var arr = u === 'r' ? RUK : u === 'm' ? MAN : HQ, max = u === 'r' ? 556 : u === 'm' ? 7 : 240, r = 1;
    for (var i = 1; i <= max; i++) if (g(arr[i][0], arr[i][1]) <= x) r = i;
    return u === 'h' ? Math.ceil(r / 4) : r;
  }
  function plain(s) { return s.replace(/\[[a-z]:?\d*\[([^\]]*)\]/g, '$1').replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/[یى]/g, 'ي').replace(/ہ/g, 'ه'); }
  function stripBism(x, t) { // verse 1 of suras 2–114 (not 9) may carry the basmala; it is shown as a header instead
    if (GA[x] !== 1 || GS[x] === 1 || GS[x] === 9) return t;
    var tok = t.trim().split(/\s+/);
    return tok.length > 4 && plain(tok[0]) === 'بسم' ? tok.slice(4).join(' ') : t;
  }

  /* ---------- text sources ---------- */
  var cache = {};
  function jget(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem('uqns.c.' + k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem('uqns.c.' + k, JSON.stringify(v)); } catch (e) { /* quota */ } }
  function remote(key, fetcher) {
    if (cache[key]) return cache[key];
    var c = lsGet(key); if (c) return (cache[key] = Promise.resolve(c));
    return (cache[key] = fetcher().then(function (v) { lsSet(key, v); return v; }).catch(function (e) { delete cache[key]; throw e; }));
  }
  function localSurah(s) { // plain Uthmani text from the bundled file → array by ayah number
    return L.text().then(function (txt) { var o = []; for (var a = 1; a <= SURA[s][1]; a++) o[a] = esc(txt[s + ':' + a] || ''); return o; });
  }
  function tajweedHtml(raw) { return esc(raw).replace(/\[([a-z]):?\d*\[([^\]]*)\]/g, '<span class="tj-$1">$2</span>'); }
  function surahTexts(script, s) { // → Promise<array by ayah no.> of HTML strings
    if (script === 'tajweed') {
      return remote('tj' + s, function () { return jget(API.cloud + '/surah/' + s + '/quran-tajweed').then(function (d) { var o = []; d.data.ayahs.forEach(function (a) { o[a.numberInSurah] = a.text; }); return o; }); })
        .then(function (o) { return o.map(function (t, a) { return t ? tajweedHtml(stripBism(g(s, a), t)) : t; }); });
    }
    if (script === 'indopak' && indoOK) {
      return remote('ip' + s, function () { return jget(API.qcom + '/quran/verses/indopak?chapter_number=' + s).then(function (d) { var o = []; d.verses.forEach(function (v) { o[+v.verse_key.split(':')[1]] = v.text_indopak || v.text_indopak_nastaleeq || ''; }); return o; }); })
        .then(function (o) { return o.map(function (t, a) { return t ? esc(stripBism(g(s, a), t)) : t; }); });
    }
    return localSurah(s).then(function (o) { return o.map(function (t, a) { return t ? stripBism(g(s, a), t) : t; }); });
  }
  function safeSurah(s) {
    return surahTexts(st.script, s).catch(function () {
      if (st.script === 'indopak') { indoOK = false; status(T('noIndo')); } else if (st.script === 'tajweed') status(T('noTaj'));
      return localSurah(s).then(function (o) { return o.map(function (t, a) { return t ? stripBism(g(s, a), t) : t; }); });
    });
  }
  function textsFor(list) { // list of global ayah numbers → Promise<{g: html}>
    var ss = {}; list.forEach(function (x) { ss[GS[x]] = 1; });
    return Promise.all(Object.keys(ss).map(function (s) { return safeSurah(+s).then(function (o) { return [+s, o]; }); })).then(function (rs) {
      var map = {}, by = {}; rs.forEach(function (r) { by[r[0]] = r[1]; });
      list.forEach(function (x) { map[x] = by[GS[x]][GA[x]] || ''; }); return map;
    });
  }
  function maxPage() { return NP; }

  /* ---------- translation ---------- */
  var trObj = {};
  function trId() { return st.tr === 'auto' ? (lang() === 'ar' ? 'ar.muyassar' : lang() === 'bn' ? 'bn.bengali' : 'en.yusufali') : st.tr; }
  function trMeta() { var id = trId(); return TRANS.filter(function (t) { return t.id === id; })[0]; }
  function loadTr() {
    var m = trMeta(); if (!m) return Promise.resolve(null);
    if (trObj[m.id]) return Promise.resolve(trObj[m.id]);
    return new Promise(function (res) {
      var ready = function () { return window.QuranTranslations && window.QuranTranslations[m.id]; };
      if (ready()) return res(window.QuranTranslations[m.id]);
      var sc = document.createElement('script'); sc.src = m.file;
      sc.onload = function () { res(ready() ? (trObj[m.id] = window.QuranTranslations[m.id]) : null); }; sc.onerror = function () { res(null); };
      document.head.appendChild(sc);
    });
  }
  function trText(x) { var m = trMeta(), o = m && trObj[m.id]; return o ? (o[GS[x] + ':' + GA[x]] || '') : ''; }
  function trHtml(txt, cls) { return txt ? '<p class="' + cls + (trMeta() && trMeta().ar ? ' ar' : '') + '">' + esc(txt) + '</p>' : ''; }

  /* ---------- navigation ---------- */
  function setHash() { var h = '#' + st.u + st.n; if (location.hash !== h && st.u !== 'a') history.replaceState(null, '', h); }
  function parseHash() {
    var h = (location.hash || '').slice(1), m; st.sel = 0;
    if (h === 'mushaf') { st.view = 'mushaf'; st.u = 'p'; st.n = st.page || 1; return true; }
    if ((m = /^([sjhrmp])(\d+)(?:-(\d+))?$/.exec(h))) { var u = m[1], n = Math.min(+m[2], MAXU[u]) || 1; st.u = u; st.n = n; if (m[3] && u === 's') st.sel = g(n, Math.min(+m[3], SURA[n][1])); return true; }
    if ((m = /^a(\d+):(\d+)$/.exec(h))) { var sN = Math.min(+m[1], 114), aN = Math.min(+m[2], SURA[sN][1]); st.u = 's'; st.n = sN; st.sel = g(sN, aN); return true; }
    return false;
  }
  function anchor() { return st.view === 'mushaf' && st.cur ? st.cur : firstG(); }
  function firstG() { return st.sel && st.sel >= bounds(st.u, st.n)[0] && st.sel <= bounds(st.u, st.n)[1] ? st.sel : bounds(st.u, st.n)[0]; }
  function go(u, n, ayahG) {
    if (u === 'a') return;
    hideAyahBar(); closeSheets(); st.u = u; st.n = Math.max(1, Math.min(MAXU[u], n)); st.sel = ayahG || 0;
    var x = ayahG || bounds(st.u, st.n)[0];
    if (st.view === 'mushaf') { pageFor(x).then(function (p) { st.page = p; persist(); setHash(); render(); window.scrollTo(0, 0); }); }
    else { persist(); setHash(); render(); window.scrollTo(0, 0); }
  }
  function pageFor(x) { return Promise.resolve(madinahPageOf(x)); }
  function turnPage(d) {
    var p = Math.max(1, Math.min(maxPage(), st.page + d)); if (p === st.page) return;
    st.page = p; st.sel = 0; hideAyahBar(); persist(); render(); window.scrollTo(0, 0);
  }
  function step(d) { // prev/next unit in ayah view
    var n = st.n + d; if (n < 1 || n > MAXU[st.u]) return; go(st.u, n);
  }

  /* ---------- rendering ---------- */
  function applyFs() { document.documentElement.style.setProperty('--qr-fs', st.fs + 'px'); }
  function banner(s) {
    return '<div class="sbanner"><div class="sb-ar">سورة ' + esc(SURA[s][4]).replace(/^سورة\s*/, '') + '</div><div class="sb-meta">' + esc(sName(s)) + ' · ' + (SURA[s][7] === 'Meccan' ? T('meccan') : T('medinan')) + ' · ' + T('ayat', { n: nd(SURA[s][1]) }) + '</div></div>' +
      (s !== 1 && s !== 9 ? '<div class="bism ' + st.script + '">' + T('bism') + '</div>' : '');
  }
  function ayHtml(x, t) { return '<span class="ay" data-g="' + x + '">' + t + ' <span class="an">' + ar(GA[x]) + '</span></span> '; }

  function renderMushaf() { if (libOK) return renderLib(); renderLegacyMushaf(); }

  /* Page view drawn by <quran-madina-html> (identical to quran-reader/): the component fetches the layout DB and
     font itself; here the page is only scaled to the width of the screen, exactly as quran-reader/ does. */
  var libRO = null, libMO = null, libRaf = 0;
  function libEls(x) { return x ? document.getElementsByClassName('quran-madina-html-' + pad(GS[x], 3) + '-' + pad(GA[x], 3)) : []; }
  function ayEl(x) { return document.querySelector('.ay[data-g="' + x + '"]') || libEls(x)[0] || null; }
  function fitLib() {
    var wrap = document.querySelector('.qmh-wrap'); if (!wrap) return;
    var stage = wrap.firstChild, tag = stage && stage.firstChild; if (!tag) return;
    stage.style.transform = 'none';
    var ref = $('qmhRef'); if (ref && ref.offsetHeight) tag.style.minHeight = (ref.offsetHeight + 40) + 'px';
    var w = tag.offsetWidth, h = tag.offsetHeight; if (!w || !h) return;
    var k = Math.max(0.2, Math.min(wrap.clientWidth / w, 3));
    stage.style.width = w + 'px'; stage.style.marginLeft = (-w / 2) + 'px'; stage.style.transform = 'scale(' + k + ')';
    var hh = Math.round(h * k) + 'px'; if (wrap.style.height !== hh) wrap.style.height = hh;
  }
  function renderLib() {
    ++token; var p = st.page, box = $('qrContent');
    if (libRO) libRO.disconnect(); if (libMO) libMO.disconnect();
    box.innerHTML = '<div class="qmh-wrap"><div class="qmh-stage"><quran-madina-html actions="uqns-meaning uqns-play" page="' + p + '"></quran-madina-html></div></div>';
    if (!$('qmhRef')) { var r = document.createElement('div'); r.id = 'qmhRef'; r.setAttribute('aria-hidden', 'true'); r.className = 'qmh-ref';
      r.innerHTML = '<quran-madina-html page="3" headless="true" actions="none"></quran-madina-html>'; document.body.appendChild(r); }
    var tag = box.querySelector('quran-madina-html');
    if (window.ResizeObserver) { libRO = libRO || new ResizeObserver(fitLib); libRO.disconnect(); libRO.observe(tag); libRO.observe($('qmhRef')); }
    if (window.MutationObserver) { libMO = libMO || new MutationObserver(function () { cancelAnimationFrame(libRaf); libRaf = requestAnimationFrame(function () { fitLib(); afterRender(); }); });
      libMO.disconnect(); libMO.observe(tag, { childList: true, subtree: true }); }
    fitLib();
    st.cur = bounds('p', p)[0]; title(st.cur, p); afterRender();
  }
  function libActions() {
    var El = customElements.get('quran-madina-html'); if (!El || !El.registerAction) return;
    var ic = function (d) { return '<svg viewBox="0 0 24 24" class="quran-madina-html-icon"><path fill="currentColor" d="' + d + '"/></svg>'; };
    El.registerAction({ id: 'uqns-meaning', title: T('meaning'), order: 10, icon: ic('M4 4h16v12H8l-4 4V4zm2 2v8.2L7.2 14H18V6H6z'),
      onSelect: function (c) { selectAyah(g(c.sura, c.aya)); } });
    El.registerAction({ id: 'uqns-play', title: T('play'), order: 20, icon: ic('M8 5v14l11-7z'),
      onSelect: function (c) { playAyah(g(c.sura, c.aya)); } });
  }

  /* Tajweed view (and fallback when the component cannot load): plain Madinah text from the bundled file */
  function renderLegacyMushaf() {
    var my = ++token, p = st.page, box = $('qrContent');
    box.innerHTML = '<div class="qr-loading">' + T('loading') + '</div>';
    var a = [], b = [g(PT[p][0], PT[p][1]), nxt(PT, p) - 1]; for (var x0 = b[0]; x0 <= b[1]; x0++) a.push(x0);
    textsFor(a).then(function (m) { return a.map(function (x) { return { x: x, t: m[x] }; }); }).then(function (rows) {
      if (my !== token) return;
      if (!rows.length) { box.innerHTML = '<div class="qr-loading">' + T('loadErr') + '</div>'; return; }
      var h = '<div class="mpage"><div class="mp-head"><span>' + esc(T('juzN', { n: nd(juzOf(rows[0].x)) })) + '</span><span>' + esc(sName(GS[rows[0].x])) + '</span></div><div class="qtext ' + st.script + '">';
      rows.forEach(function (r) { if (GA[r.x] === 1) h += '</div>' + banner(GS[r.x]) + '<div class="qtext ' + st.script + '">'; h += ayHtml(r.x, r.t); });
      h += '</div><div class="mp-foot">' + ar(p) + '</div></div>';
      box.innerHTML = h; afterRender();
      st.cur = rows[0].x; title(rows[0].x, p);
    }).catch(function () { if (my === token) box.innerHTML = '<div class="qr-loading">' + T('loadErr') + '</div>'; });
  }

  function renderAyahs() {
    var my = ++token, b = bounds(st.u, st.n), box = $('qrContent');
    box.innerHTML = ''; shown = b[0] - 1; chunkEnd = b[1];
    title(b[0]);
    loadTr().then(function () { if (my === token) appendChunk(my); });
  }
  function appendChunk(my) {
    if (shown >= chunkEnd) return;
    var from = shown + 1, to = Math.min(chunkEnd, shown + 30), list = []; for (var x = from; x <= to; x++) list.push(x);
    var box = $('qrContent'), old = box.querySelector('.qr-more'); if (old) old.remove();
    textsFor(list).then(function (m) {
      if (my !== token) return;
      var h = '';
      list.forEach(function (x) {
        if (GA[x] === 1) h += banner(GS[x]);
        h += '<article class="arow" data-g="' + x + '"><div class="arow-head"><span class="arow-ref">' + nd(GS[x]) + ':' + nd(GA[x]) + '</span></div><div class="qtext ' + st.script + '"><span class="ay" data-g="' + x + '">' + m[x] + '</span></div>' + trHtml(trText(x), 'arow-tr') + '</article>';
      });
      box.insertAdjacentHTML('beforeend', h); shown = to;
      if (shown < chunkEnd) box.insertAdjacentHTML('beforeend', '<button type="button" class="btn qr-more">' + esc(T('more')) + '</button>');
      afterRender();
    }).catch(function () { if (my === token) box.insertAdjacentHTML('beforeend', '<div class="qr-loading">' + T('loadErr') + '</div>'); });
  }

  function title(x, p) {
    var s = GS[x], main, sub;
    if (st.view === 'mushaf') { main = sName(s); sub = T('juzN', { n: nd(juzOf(x)) }) + ' · ' + T('pageN', { n: nd(p || st.page) }); }
    else { main = st.u === 's' ? sName(st.n) : T(UN[st.u], { n: nd(st.n) }); sub = st.u === 's' ? T('juzN', { n: nd(juzOf(x)) }) : sName(s) + ' · ' + nd(s) + ':' + nd(GA[x]); }
    $('qrTitleMain').textContent = main; $('qrTitleSub').textContent = sub;
  }

  function pagerUpdate() {
    var p = $('qrPager'), isM = st.view === 'mushaf';
    $('pgNext').textContent = '‹ ' + T('nextPage'); $('pgPrev').textContent = T('prevPage') + ' ›';
    p.classList.toggle('hide-slider', !isM);
    var sl = $('pgSlider'); sl.max = maxPage(); sl.value = st.page;
    if (!isM) { $('pgNext').disabled = st.n >= MAXU[st.u]; $('pgPrev').disabled = st.n <= 1; }
    else { $('pgNext').disabled = st.page >= maxPage(); $('pgPrev').disabled = st.page <= 1; }
  }
  function legend() {
    var el = $('qrTajLegend'); el.hidden = st.script !== 'tajweed'; if (el.hidden) return;
    el.innerHTML = Object.keys(RT[lang()].tj).map(function (k) { return '<span class="tj-' + k + '">' + esc(RT[lang()].tj[k]) + '</span>'; }).join('');
  }
  function modesBar() {
    var el = $('qrModes'); el.innerHTML = '';
    MODES.forEach(function (m) { var b = document.createElement('button'); b.type = 'button'; b.className = 'qr-chip'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', m === (st.u) ? 'true' : 'false'); b.textContent = T(m);
      b.addEventListener('click', function () { openIndex(m); }); el.appendChild(b); });
  }
  function afterRender() { markSel(); markPlaying(); pagerUpdate(); legend(); if (st.sel && !afterRender.done) { var e = ayEl(st.sel); if (e) { e.scrollIntoView({ block: 'center' }); afterRender.done = 1; selectAyah(st.sel, true); } } }
  function applyHifz() {
    var b = document.body; b.classList.toggle('qr-hifz', !!st.hifz); b.classList.toggle('qr-cover', !!(st.hifz && st.cover));
    var c = $('btnCover'); if (c) { c.hidden = !st.hifz; c.setAttribute('aria-pressed', st.cover ? 'true' : 'false'); c.setAttribute('aria-label', T('cover')); c.setAttribute('title', T('cover')); }
    var cc = $('qrContent'); if (cc) cc.classList.remove('peek');
    document.querySelectorAll('.arow.reveal').forEach(function (r) { r.classList.remove('reveal'); });
  }
  function render() {
    afterRender.done = 0; applyFs(); modesBar(); applyHifz();
    var indoAyah = !indoOK && st.script === 'indopak' && st.view === 'ayah';
    $('qrContent').className = indoAyah ? 'indo-fallback' : '';
    status(libFail && st.view === 'mushaf' ? T('libErr') : indoAyah ? T('noIndo') : '');
    if (st.view === 'mushaf') { if (st.page > maxPage()) st.page = maxPage(); loadTr().then(renderMushaf); } else renderAyahs();
    pagerUpdate(); legend();
  }

  /* ---------- selection / ayah bar / audio ---------- */
  var audio = new Audio(), playingG = 0, repLeft = 0;
  audio.preload = 'auto';
  function qari() { return RECITERS.filter(function (r) { return r.id === st.qari; })[0] || RECITERS[0]; }
  function folder(r) { return (st.style === 'mujawwad' && r.mujawwad) ? r.mujawwad : (r.murattal || r.mujawwad); }
  function urlFor(x) { var r = qari(); return r ? API.audio + folder(r) + '/' + pad(GS[x]) + pad(GA[x]) + '.mp3' : ''; }
  function markCls(cls, x) {
    Array.prototype.slice.call(document.getElementsByClassName(cls)).forEach(function (e) { e.classList.remove(cls); });
    if (x) Array.prototype.forEach.call(libEls(x), function (e) { e.classList.add(cls); });
  }
  function markSel() { document.querySelectorAll('.ay.sel,.arow.sel').forEach(function (e) { e.classList.remove('sel'); }); markCls('uq-sel', st.sel); if (!st.sel) return;
    document.querySelectorAll('.ay[data-g="' + st.sel + '"]').forEach(function (e) { e.classList.add('sel'); }); var r = document.querySelector('.arow[data-g="' + st.sel + '"]'); if (r) r.classList.add('sel'); }
  function markPlaying() { document.querySelectorAll('.playing').forEach(function (e) { e.classList.remove('playing'); }); markCls('uq-play', playingG); if (!playingG) return;
    document.querySelectorAll('.ay[data-g="' + playingG + '"]').forEach(function (e) { e.classList.add('playing'); }); var r = document.querySelector('.arow[data-g="' + playingG + '"]'); if (r) r.classList.add('playing'); }
  function selectAyah(x, noScroll) {
    st.sel = x; markSel(); $('ayahBar').hidden = false;
    $('abRef').textContent = nd(GS[x]) + ':' + nd(GA[x]); $('abName').textContent = sName(GS[x]);
    $('abMark').classList.toggle('on', st.bm.indexOf(x) !== -1);
    var t = $('abTr'); loadTr().then(function () { var tx = trText(x); t.hidden = !tx; t.textContent = tx; t.className = 'ab-tr' + (trMeta() && trMeta().ar ? ' ar' : ''); });
    updatePlayIcon();
  }
  function hideAyahBar() { $('ayahBar').hidden = true; st.sel = 0; markSel(); }
  function updatePlayIcon() { $('abPlayIcon').setAttribute('d', (!audio.paused && playingG === st.sel) ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'); }
  function playAyah(x) {
    if (!qari()) return toast(T('audioErr'));
    playingG = x; repLeft = st.rep; audio.src = urlFor(x); audio.playbackRate = st.speed;
    audio.play().catch(function () { toast(T('audioErr')); });
    selectAyah(x); markPlaying(); updatePlayIcon();
    if (x < TOTAL) { var pre = new Audio(); pre.preload = 'auto'; pre.src = urlFor(x + 1); }
  }
  function waitFor(x) { return new Promise(function (res) { var n = 0, t = setInterval(function () { if (ayEl(x) || ++n > 80) { clearInterval(t); res(); } }, 100); }); }
  function ensureVisible(x) { // keep the playing ayah on screen; turn the page or load more when needed
    if (ayEl(x)) return Promise.resolve();
    if (st.view === 'mushaf') return pageFor(x).then(function (p) { st.page = p; st.sel = 0; persist(); render(); return waitFor(x); });
    if (x <= chunkEnd) { appendChunk(token); return waitFor(x); }
    return Promise.resolve();
  }
  function nextAyah(d) { var x = (st.sel || playingG || firstG()) + d; if (x < 1 || x > TOTAL) return; ensureVisible(x).then(function () { if (!audio.paused || playingG) playAyah(x); else selectAyah(x); var e = ayEl(x); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); }
  audio.addEventListener('ended', function () { if (repLeft > 1) { repLeft--; audio.currentTime = 0; audio.play(); return; } if (playingG < TOTAL) nextAyah(1); });
  audio.addEventListener('pause', updatePlayIcon); audio.addEventListener('play', updatePlayIcon);
  audio.addEventListener('error', function () { toast(T('audioErr')); });

  /* ---------- sheets: index ---------- */
  var idxMode = 's';
  function openSheet(id) { $('qrBackdrop').hidden = false; $(id).hidden = false; }
  function closeSheets() { $('qrBackdrop').hidden = true; $('sheetIndex').hidden = true; $('sheetSettings').hidden = true; }
  function row(nb, t1, t2, extra, onclick) { var b = document.createElement('button'); b.type = 'button'; b.className = 'irow';
    b.innerHTML = '<span class="nb">' + esc(nb) + '</span><span class="tx"><div class="t1">' + esc(t1) + '</div><div class="t2">' + esc(t2) + '</div></span>' + (extra ? '<span class="ar">' + esc(extra) + '</span>' : ''); b.addEventListener('click', onclick); return b; }
  function where(x) { return sName(GS[x]) + ' ' + nd(GS[x]) + ':' + nd(GA[x]); }
  function openIndex(m) {
    idxMode = m || st.u; openSheet('sheetIndex');
    var tabs = $('idxTabs'); tabs.innerHTML = '';
    MODES.concat(['b']).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.className = 'qr-chip'; b.setAttribute('aria-selected', k === idxMode ? 'true' : 'false'); b.textContent = k === 'b' ? '★ ' + T('saved') : T(k); b.addEventListener('click', function () { openIndex(k); }); tabs.appendChild(b); });
    var tools = $('idxTools'), body = $('idxBody'); tools.innerHTML = ''; body.innerHTML = '';
    if (idxMode === 's') {
      tools.innerHTML = '<input type="search" id="idxFilter" placeholder="' + esc(T('filter')) + '">';
      var draw = function (f) { body.innerHTML = ''; f = (f || '').toLowerCase().trim();
        for (var n = 1; n <= 114; n++) { var nm = [SURA[n][4], SURA[n][5], SURA[n][6], BN_SURA[n], String(n)].join(' ').toLowerCase(); if (f && nm.indexOf(f) === -1) continue;
          (function (n) { body.appendChild(row(nd(n), sName(n), (SURA[n][7] === 'Meccan' ? T('meccan') : T('medinan')) + ' · ' + T('ayat', { n: nd(SURA[n][1]) }) + ' · ' + (lang() === 'ar' ? SURA[n][6] : SURA[n][6]), SURA[n][4], function () { go('s', n); })); })(n); } };
      draw(); $('idxFilter').addEventListener('input', function (e) { draw(e.target.value); });
    } else if (idxMode === 'p') {
      var gr = document.createElement('div'); gr.className = 'pgrid'; var mx = maxPage();
      for (var p = 1; p <= mx; p++) { var b = document.createElement('button'); b.type = 'button'; b.textContent = nd(p); if (st.view === 'mushaf' && p === st.page) b.className = 'cur';
        (function (p) { b.addEventListener('click', function () { if (st.view === 'mushaf') { st.u = 'p'; st.n = Math.min(p, NP); st.page = p; st.sel = 0; persist(); closeSheets(); hideAyahBar(); render(); window.scrollTo(0, 0); } else go('p', p); }); })(p); gr.appendChild(b); }
      body.appendChild(gr);
    } else if (idxMode === 'a') {
      body.innerHTML = '<div class="ayahgo"><select id="agS"></select><input id="agA" type="number" min="1" inputmode="numeric" placeholder="1"><button type="button" class="btn btn-primary" id="agGo">' + esc(T('go')) + '</button></div>';
      var sel = $('agS'); for (var n2 = 1; n2 <= 114; n2++) sel.insertAdjacentHTML('beforeend', '<option value="' + n2 + '">' + nd(n2) + ' · ' + esc(sName(n2)) + '</option>');
      $('agGo').addEventListener('click', function () { var s = +sel.value, a = Math.max(1, Math.min(SURA[s][1], +$('agA').value || 1)); go('s', s, g(s, a)); });
    } else if (idxMode === 'b') {
      if (!st.bm.length) body.innerHTML = '<p class="qr-loading">' + esc(T('empty')) + '</p>';
      st.bm.slice().sort(function (a, b) { return a - b; }).forEach(function (x) { body.appendChild(row(nd(GS[x]) + ':' + nd(GA[x]), sName(GS[x]), T('a'), '', function () { go('s', GS[x], x); })); });
    } else {
      var N = MAXU[idxMode];
      for (var i = 1; i <= N; i++) (function (i) {
        var bd = bounds(idxMode, i)[0];
        body.appendChild(row(nd(i), T(UN[idxMode], { n: nd(i) }), where(bd) + ' · ' + T('pageN', { n: nd(madinahPageOf(bd)) }), SURA[GS[bd]][4], function () { go(idxMode, i); }));
      })(i);
    }
  }
  $('qrTitle').addEventListener('click', function () { openIndex(); });

  /* ---------- sheets: settings ---------- */
  function seg(id, items, cur) { return '<div class="seg" id="' + id + '">' + items.map(function (i) { return '<button type="button" data-v="' + esc(i[0]) + '" aria-pressed="' + (String(i[0]) === String(cur)) + '">' + esc(i[1]) + '</button>'; }).join('') + '</div>'; }
  function openSettings() {
    openSheet('sheetSettings'); var b = $('setBody');
    var rec = RECITERS.map(function (r) { return '<option value="' + r.id + '"' + (qari() && r.id === qari().id ? ' selected' : '') + '>' + esc(r.name[lang()] || r.name.en) + '</option>'; }).join('');
    var trOpts = '<option value="none"' + (st.tr === 'none' ? ' selected' : '') + '>' + esc(T('none')) + '</option>' + TRANS.map(function (t) { return '<option value="' + t.id + '"' + (st.tr === t.id ? ' selected' : '') + '>' + esc(t.label) + '</option>'; }).join('');
    b.innerHTML =
      '<div class="set-row"><label>' + esc(T('script')) + '</label>' + seg('sScript', [['madinah', T('madinah')], ['indopak', T('indopak')], ['tajweed', T('tajweed')]], st.script) + '</div>' +
      '<div class="set-row"><label>' + esc(T('hifz')) + '</label>' + seg('sHifz', [[0, T('hifzOff')], [1, T('hifzOn')]], st.hifz ? 1 : 0) + '</div>' +
      '<div class="set-row"><label>' + esc(T('view')) + '</label>' + seg('sView', [['mushaf', T('vMushaf')], ['ayah', T('vAyah')]], st.view) + '</div>' +
      '<div class="set-row"><label>' + esc(T('meaning')) + '</label><select id="sTr"><option value="auto"' + (st.tr === 'auto' ? ' selected' : '') + '>Auto (EN · BN · AR)</option>' + trOpts + '</select></div>' +
      '<div class="set-row"><label>' + esc(T('font')) + ' — ' + st.fs + 'px</label><input type="range" id="sFs" min="20" max="52" value="' + st.fs + '"></div>' +
      '<div class="set-row"><label>' + esc(T('reciter')) + '</label><select id="sQari">' + rec + '</select></div>' +
      '<div class="set-row"><label>' + esc(T('style')) + '</label>' + seg('sStyle', [['murattal', T('murattal')], ['mujawwad', T('mujawwad')]], st.style) + '</div>' +
      '<div class="set-row"><label>' + esc(T('speed')) + '</label>' + seg('sSpeed', [[0.75, '0.75×'], [1, '1×'], [1.25, '1.25×'], [1.5, '1.5×']], st.speed) + '</div>' +
      '<div class="set-row"><label>' + esc(T('repeat')) + '</label>' + seg('sRep', [[1, '1×'], [2, '2×'], [3, '3×'], [5, '5×']], st.rep) + '</div>';
    var segs = function (id, fn) { $(id).addEventListener('click', function (e) { var bt = e.target.closest('button'); if (!bt) return; fn(bt.getAttribute('data-v')); $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); }); persist(); }); };
    segs('sScript', function (v) { if (v === st.script) return; var x = anchor(); st.script = v; st.resume = x; indoOK = true; persist(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} location.reload(); });
    segs('sView', function (v) { var x = anchor(); st.view = v; if (v === 'ayah') { st.u = 's'; st.n = GS[x]; st.sel = 0; persist(); closeSheets(); render(); } else pageFor(x).then(function (p) { st.page = p; persist(); closeSheets(); render(); }); });
    segs('sHifz', function (v) { st.hifz = +v; st.cover = st.hifz ? 1 : 0; persist(); applyHifz(); if (st.hifz) status(T('hifzHint')); else status(''); });
    segs('sStyle', function (v) { st.style = v; }); segs('sSpeed', function (v) { st.speed = +v; audio.playbackRate = st.speed; }); segs('sRep', function (v) { st.rep = +v; });
    $('sTr').addEventListener('change', function (e) { st.tr = e.target.value; persist(); render(); });
    $('sFs').addEventListener('input', function (e) { st.fs = +e.target.value; applyFs(); e.target.previousElementSibling.textContent = T('font') + ' — ' + st.fs + 'px'; persist(); });
    $('sQari').addEventListener('change', function (e) { st.qari = e.target.value; persist(); });
  }

  /* ---------- events ---------- */
  $('btnIndex').addEventListener('click', function () { openIndex(); });
  $('btnCover').addEventListener('click', function () { st.cover = st.cover ? 0 : 1; persist(); applyHifz(); });
  $('qrContent').addEventListener('click', function (e) { // Hifz self-test: tap to reveal / re-cover
    if (!document.body.classList.contains('qr-cover')) return;
    var row = e.target.closest('.arow'); if (row) row.classList.toggle('reveal'); else this.classList.toggle('peek');
  }, true);
  $('btnSettings').addEventListener('click', openSettings);
  $('qrBackdrop').addEventListener('click', closeSheets);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheets(); if (e.target.matches('input,select,textarea')) return;
    if (st.view === 'mushaf') { if (e.key === 'ArrowLeft') turnPage(1); if (e.key === 'ArrowRight') turnPage(-1); } });
  $('pgNext').addEventListener('click', function () { st.view === 'mushaf' ? turnPage(1) : step(1); });
  $('pgPrev').addEventListener('click', function () { st.view === 'mushaf' ? turnPage(-1) : step(-1); });
  $('pgSlider').addEventListener('change', function (e) { st.page = +e.target.value; st.sel = 0; hideAyahBar(); persist(); render(); window.scrollTo(0, 0); });
  $('qrContent').addEventListener('click', function (e) {
    var more = e.target.closest('.qr-more'); if (more) { appendChunk(token); return; }
    var ay = e.target.closest('.ay'); if (ay) { var x = +ay.getAttribute('data-g'); if (st.sel === x && !$('ayahBar').hidden) hideAyahBar(); else selectAyah(x); }
  });
  $('abClose').addEventListener('click', function () { audio.pause(); playingG = 0; markPlaying(); hideAyahBar(); });
  $('abPlay').addEventListener('click', function () { if (!audio.paused && playingG === st.sel) audio.pause(); else playAyah(st.sel); });
  $('abPrev').addEventListener('click', function () { nextAyah(-1); }); $('abNext').addEventListener('click', function () { nextAyah(1); });
  $('abMark').addEventListener('click', function () { var i = st.bm.indexOf(st.sel); if (i === -1) { st.bm.push(st.sel); toast(T('saved1')); } else { st.bm.splice(i, 1); toast(T('unsaved')); } persist(); $('abMark').classList.toggle('on', i === -1); });
  $('abCopy').addEventListener('click', function () { var e = document.querySelector('.ay[data-g="' + st.sel + '"]'); var raw = e ? e.firstChild.textContent || e.textContent : Array.prototype.map.call(libEls(st.sel), function (n) { return n.textContent; }).join(' ').replace(/\u0640/g, '').replace(/\s+/g, ' ').trim(); var txt = raw + '\n' + trText(st.sel) + '\n[' + GS[st.sel] + ':' + GA[st.sel] + ']';
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast(T('copied')); }, function () { toast(T('copied')); }); });
  // swipe to turn pages (right → next page, as in a Mushaf)
  var tx = 0, ty = 0;
  $('qrContent').addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  $('qrContent').addEventListener('touchend', function (e) { if (st.view !== 'mushaf') return; var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) turnPage(dx > 0 ? 1 : -1); }, { passive: true });
  document.addEventListener('uqns:lang', function () {
    if (libOK) libActions();
    document.querySelectorAll('[data-rt-aria]').forEach(function (el) { el.setAttribute('aria-label', T(el.getAttribute('data-rt-aria'))); });
    if (st.tr === 'auto') render(); else { modesBar(); pagerUpdate(); legend(); }
    var xx = st.sel || bounds(st.u, st.n)[0]; title(xx, st.page);
    if (st.sel) selectAyah(st.sel, true);
  });
  window.addEventListener('hashchange', function () { var old = st.u + st.n; if (parseHash() && (st.u + st.n) !== old) go(st.u, st.n, st.sel); });

  /* ---------- boot ---------- */
  function loadLayout() { // component script + page table of the chosen layout, from ../quran-reader/ (same files quran-reader/ uses)
    var key = LAYOUT_KEY[st.script]; if (!key) return Promise.resolve();
    var script = new Promise(function (res, rej) {
      var el = document.createElement('script'); el.src = LIBDIR + 'dist/quran-madina-html.js';
      el.setAttribute('data-cdn', LIBDIR); el.setAttribute('data-layout', key); el.setAttribute('data-font-size', '20');
      el.onload = res; el.onerror = function () { rej(new Error('component')); }; document.head.appendChild(el);
    });
    var man = fetch(LIBDIR + 'assets/db/v2/' + LAYOUT_STEM[st.script] + '/manifest.json').then(function (r) { if (!r.ok) throw new Error('manifest'); return r.json(); });
    return Promise.all([script, man]).then(function (r) {
      var pt = [null]; r[1].pages.forEach(function (row) { pt.push([row[0] + 1, row[1] < 2 ? 1 : row[1] - 1]); }); // slots 0/1 = title/basmala, ayah n = slot n+1
      PT = pt; NP = pt.length - 1; MAXU.p = NP; libOK = true; customElements.whenDefined('quran-madina-html').then(libActions); // the component defines itself once its DB has loaded
    }).catch(function (e) { console.error('quran-reader component:', e); libFail = true; PT = PAGE; NP = MP; MAXU.p = MP; });
  }
  function boot() {
    if (!st.qari && RECITERS[0]) st.qari = RECITERS[0].id;
    document.querySelectorAll('[data-rt-aria]').forEach(function (el) { el.setAttribute('aria-label', T(el.getAttribute('data-rt-aria'))); });
    var resume = st.resume; st.resume = 0;
    if (resume) { // script was switched: reopen the same ayah in the new page system
      st.sel = 0; if (st.view === 'mushaf') { st.page = madinahPageOf(resume); st.u = 'p'; st.n = st.page; } else { st.u = 's'; st.n = GS[resume]; st.sel = resume; }
      persist(); render(); return;
    }
    var fromHash = parseHash();
    if (fromHash) { var x0 = st.sel || bounds(st.u, st.n)[0]; pageFor(x0).then(function (p) { if (st.view === 'mushaf') st.page = p; persist(); render(); }); }
    else { if (!st.page) st.page = 1; st.u = st.u || 'p'; render(); }
  }
  loadLayout().then(function () { boot(); if (OPEN) setTimeout(function () { openIndex(OPEN); }, 250); });
})();
