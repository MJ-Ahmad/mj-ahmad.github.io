/* UQNS shell for Sarayan. Shares the UQNS language key ("uqns.lang") so the choice carries
   between the home page and this reader. Only the shell bar is translated for now;
   the reader's own UI is translated in later tasks (see ../../tasks.html). */
(function () {
  var LANG_KEY = 'uqns.lang', LANGS = ['en', 'bn', 'ar'];
  var T = {
    en: { home: 'UQNS home', title: "Read the Qur'an", label: 'Language' },
    bn: { home: 'UQNS হোম', title: 'কোরআন পড়ুন', label: 'ভাষা' },
    ar: { home: 'الرئيسية', title: 'اقرأ القرآن', label: 'اللغة' }
  };
  function get() { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(LANG_KEY, v); } catch (e) {} }
  var lang = LANGS.indexOf(get()) > -1 ? get() : 'en';

  var bar = document.createElement('div');
  bar.className = 'uqns-bar';
  bar.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  bar.innerHTML =
    '<a class="uqns-brand" href="../" id="uqnsHome"><img src="assets/uqns/logo-color.png" alt="UQNS" width="28" height="28"><span>UQNS</span></a>' +
    '<span class="uqns-title" id="uqnsTitle"></span><span class="uqns-spacer"></span>' +
    '<div class="uqns-lang" role="group" id="uqnsLang">' +
    LANGS.map(function (l) { return '<button type="button" data-lang="' + l + '">' + l.toUpperCase() + '</button>'; }).join('') +
    '</div>';
  document.body.classList.add('uqns-shell');
  document.body.insertBefore(bar, document.body.firstChild);

  function apply(l) {
    lang = l; set(l);
    bar.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    bar.querySelector('#uqnsHome').setAttribute('title', T[l].home);
    bar.querySelector('#uqnsTitle').textContent = T[l].title;
    bar.querySelector('#uqnsLang').setAttribute('aria-label', T[l].label);
    Array.prototype.forEach.call(bar.querySelectorAll('[data-lang]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('uqns:lang', { detail: { lang: l } }));
  }
  bar.querySelector('#uqnsLang').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (b) apply(b.getAttribute('data-lang'));
  });
  apply(lang);
})();
