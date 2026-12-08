/* hostname redirect removed */// ===== الإعلانات والإحصاءات (تُضبط القيم من لوحة التحكم ← الإعدادات) =====
var SQ_ADSENSE = /*SQ:adsense*/'ca-pub-9854153653609744'/*SQ*/;
var SQ_GA4 = /*SQ:ga4*/'G-6MK0DFDZ7F'/*SQ*/;
document.addEventListener("DOMContentLoaded", function() {
    // AdSense: مرة واحدة فقط (كثير من الصفحات تحمّله في <head> أيضاً)
    
    // السنة في الفوتر (بدل document.write)
    var y = String(new Date().getFullYear());
    [].forEach.call(document.querySelectorAll('.sq-year'), function (e) { e.textContent = y; });
});
(function(){var u=window.location.pathname+window.location.search,c=u.replace(/\/{2,}/g,'/');if(c!==u)window.location.replace(window.location.origin+c);})();
// الهيكل الموحّد «سكينة» ظاهر؟ (عندها لا نكرر زر الوضع وأزرار القنوات وبطاقة «تابعنا»، فهي فيه)
function sqShellOn() { var h = document.querySelector('.hd.sqs'); return !!h && getComputedStyle(h).display !== 'none'; }
// تحميل سكربت عند الحاجة فقط
function sqLoadScript(src, cb) { var x = document.createElement('script'); x.src = src; x.async = true; x.onload = cb; document.head.appendChild(x); }

$(document).ready(function() {
    "use strict";

    var window_width = $(window).width(),
        window_height = window.innerHeight,
        header_height = $(".default-header").height(),
        header_height_static = $(".site-header.static").outerHeight(),
        fitscreen = window_height - header_height;

    $(".fullscreen").css("height", window_height)
    $(".fitscreen").css("height", fitscreen);

    //------- Niceselect  js --------//  

    if ($.fn.niceSelect && document.getElementById("default-select")) {
        $('select').niceSelect();
    };
    if ($.fn.niceSelect && document.getElementById("default-select2")) {
        $('select').niceSelect();
    };
    if ($.fn.niceSelect && document.getElementById("service-select")) {
        $('select').niceSelect();
    };    

    //------- Lightbox  js --------//  

    // تُحمَّل مكتبة النوافذ المنبثقة فقط في الصفحات التي تحتاجها
    function sqInitPopups() {
    $('.img-gal').magnificPopup({
        type: 'image',
        gallery: {
            enabled: true
        }
    });

    $('.play-btn').magnificPopup({
        type: 'iframe',
        mainClass: 'mfp-fade',
        removalDelay: 160,
        preloader: false,
        fixedContentPos: false
    });
    }
    if ($('.img-gal, .play-btn').length) { if ($.fn.magnificPopup) sqInitPopups(); else sqLoadScript('/js/jquery.magnific-popup.min.js', sqInitPopups); }

    //------- Datepicker  js --------//  

      $( function() {
        if ($.fn.datepicker) { $( "#datepicker" ).datepicker(); $( "#datepicker2" ).datepicker(); }
      } );


    //------- Superfist nav menu  js --------//  

    if ($.fn.superfish) $('.nav-menu').superfish({
        animation: {
            opacity: 'show'
        },
        speed: 400
    });

    /* ---------------------------------------------
     accordion
     --------------------------------------------- */

    var allPanels = $(".accordion > dd").hide();
    allPanels.first().slideDown("easeOutExpo");
    $(".accordion").each(function() {
        $(this).find("dt > a").first().addClass("active").parent().next().css({
            display: "block"
        });
    });


     $(document).on('click', '.accordion > dt > a', function(e) {

        var current = $(this).parent().next("dd");
        $(this).parents(".accordion").find("dt > a").removeClass("active");
        $(this).addClass("active");
        $(this).parents(".accordion").find("dd").slideUp("easeInExpo");
        $(this).parent().next().slideDown("easeOutExpo");

        return false;

    });

    //------- Tabs Js --------//  
    if ($.fn.jqTabs && document.getElementById("horizontalTab")) {

    $('#horizontalTab').jqTabs({
        direction: 'horizontal',
        duration: 200
    });
    
    };  


    //------- Owl Carusel  js --------//  


    // تُحمَّل مكتبة العرض المتحرك فقط في الصفحات التي تحتاجها
    function sqInitOwl() {
    $('.active-popular-carusel').owlCarousel({
        items:4,
        margin: 30,
        loop:true,
        dots: true,
        autoplayHoverPause: true,
        smartSpeed:650,         
        autoplay:true,      
            responsive: {
            0: {
                items: 1
            },
            480: {
                items: 1,
            },
            768: {
                items: 2,
            },
            992: {
                items:4
            }
        }
    });

    $('.active-upcoming-event-carusel').owlCarousel({
        items:2,
        margin: 30,
        loop:true,
        dots: true,
        autoplayHoverPause: true,
        smartSpeed:650,         
        autoplay:true,      
            responsive: {
            0: {
                items: 1
            },
            480: {
                items: 1,
            },
            992: {
                items: 2,
            }
        }
    });


    $('.active-review-carusel').owlCarousel({
        items:2,
        margin: 30,
        loop:true,
        dots: true,
        autoplayHoverPause: true,
        smartSpeed:650,         
        autoplay:true,      
            responsive: {
            0: {
                items: 1
            },
            480: {
                items: 1,
            },
            768: {
                items: 2,
            }
        }
    });
    }
    if ($('.active-popular-carusel, .active-upcoming-event-carusel, .active-review-carusel').length) { if ($.fn.owlCarousel) sqInitOwl(); else sqLoadScript('/js/owl.carousel.min.js', sqInitOwl); }

    //------- Mobile Nav  js --------//  

    if ($('#nav-menu-container').length) {
        var $mobile_nav = $('#nav-menu-container').clone().prop({
            id: 'mobile-nav'
        });
        $mobile_nav.find('> ul').attr({
            'class': '',
            'id': ''
        });
        $('body').append($mobile_nav);
        $('body').prepend('<button type="button" id="mobile-nav-toggle" title="القائمة"><i class="lnr lnr-menu"></i></button>');
        $('body').append('<div id="mobile-body-overly"></div>');
        $('#mobile-nav').find('.menu-has-children').prepend('<i class="lnr lnr-chevron-down"></i>');

        $(document).on('click', '.menu-has-children i', function(e) {
            $(this).next().toggleClass('menu-item-active');
            $(this).nextAll('ul').eq(0).slideToggle();
            $(this).toggleClass("lnr-chevron-up lnr-chevron-down");
        });

        $(document).on('click', '#mobile-nav-toggle', function(e) {
            $('body').toggleClass('mobile-nav-active');
            $('#mobile-nav-toggle i').toggleClass('lnr-cross lnr-menu');
            $('#mobile-body-overly').toggle();
        });

            $(document).on('click', function(e) {
            var container = $("#mobile-nav, #mobile-nav-toggle");
            if (!container.is(e.target) && container.has(e.target).length === 0) {
                if ($('body').hasClass('mobile-nav-active')) {
                    $('body').removeClass('mobile-nav-active');
                    $('#mobile-nav-toggle i').toggleClass('lnr-cross lnr-menu');
                    $('#mobile-body-overly').fadeOut();
                }
            }
        });
    } else if ($("#mobile-nav, #mobile-nav-toggle").length) {
        $("#mobile-nav, #mobile-nav-toggle").hide();
    }

    //------- Smooth Scroll  js --------//  

    $('.nav-menu a, #mobile-nav a, .scrollto').on('click', function() {
        if (location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '') && location.hostname == this.hostname) {
            var target = $(this.hash);
            if (target.length) {
                var top_space = 0;

                if ($('#header').length) {
                    top_space = $('#header').outerHeight();

                    if (!$('#header').hasClass('header-fixed')) {
                        top_space = top_space;
                    }
                }

                $('html, body').animate({
                    scrollTop: target.offset().top - top_space
                }, 1500, 'easeInOutExpo');

                if ($(this).parents('.nav-menu').length) {
                    $('.nav-menu .menu-active').removeClass('menu-active');
                    $(this).closest('li').addClass('menu-active');
                }

                if ($('body').hasClass('mobile-nav-active')) {
                    $('body').removeClass('mobile-nav-active');
                    $('#mobile-nav-toggle i').toggleClass('lnr-times lnr-bars');
                    $('#mobile-body-overly').fadeOut();
                }
                return false;
            }
        }
    });

    // كان هنا إخفاء الصفحة كاملة ($('html, body').hide()) حتى يكتمل تحميل jQuery، فيرى الزائر صفحة بيضاء.
    if (window.location.hash && window.location.hash.length > 1) {
        var $t = $(window.location.hash.replace(/[^\w#\-]/g, ''));
        if ($t.length) setTimeout(function () { $('html, body').animate({ scrollTop: $t.offset().top - 108 }, 600); }, 0);
    }



    //------- Header Scroll Class  js --------//  

    $(window).scroll(function() {
        if ($(this).scrollTop() > 100) {
            $('#header').addClass('header-scrolled');
        } else {
            $('#header').removeClass('header-scrolled');
        }
    });

    //------- Mailchimp js --------//  

    $(document).ready(function() {
        if ($.fn.ajaxChimp) $('#mc_embed_signup').find('form').ajaxChimp();
    });

});


// main.js - الوضعان النهاري والليلي لموقع القرآن الكريم
(function() {
    'use strict';
    var KEY = 'theme';
    var ICON_MOON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    var ICON_SUN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';

    function saved() {
        var t = null; try { t = localStorage.getItem(KEY); } catch (e) {}
        return t === 'dark' ? 'dark' : 'light'; // الذهبي والأخضر القديمان يعودان إلى النهاري
    }

    // ========== الزر ==========
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sq-theme-btn';
    btn.setAttribute('aria-label', 'تبديل الوضع النهاري والليلي');

    function applyTheme(theme, animate) {
        var run = function () {
            document.body.classList.toggle('simple-dark-mode', theme === 'dark');
            document.body.classList.remove('golden-mode', 'green-mode');
            document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
            btn.innerHTML = theme === 'dark' ? ICON_SUN : ICON_MOON;
            btn.title = theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
            btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        };
        // انتقال ناعم بين الوضعين في المتصفحات الحديثة
        if (animate && document.startViewTransition && document.visibilityState === 'visible' && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(run);
        else run();
        try { localStorage.setItem(KEY, theme); } catch (e) {}
    }
    window.applyTheme = function (t) { applyTheme(t === 'dark' ? 'dark' : 'light', true); };
    window.toggleTheme = function () { applyTheme(document.body.classList.contains('simple-dark-mode') ? 'light' : 'dark', true); };
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); window.toggleTheme(); });

    // تنسيقات الوضعين موجودة في css/sq-polish.css (تُحمَّل في رأس الصفحة فلا يظهر وميض أبيض)
    if (!document.querySelector('link[href*="sq-polish.css"]')) { var ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = '/css/sq-polish.css?v=8'; document.head.appendChild(ln); }

    function init() {
        if (!btn.parentNode && !sqShellOn()) document.body.appendChild(btn);
        applyTheme(saved(), false);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();





document.addEventListener("DOMContentLoaded", function() {
    if (sqShellOn()) return;
    var floatingMessage = document.createElement('div');
    floatingMessage.id = "floating-message";
    floatingMessage.style.display = "none";
    floatingMessage.style.borderRadius = "10px";
    floatingMessage.style.position = "fixed";
    floatingMessage.style.top = "50%";
    floatingMessage.style.transform = "translate(-30%, -50%)";
    floatingMessage.style.backgroundColor = "#ffffff";
    floatingMessage.style.padding = "22px";
    floatingMessage.style.border = "1px solid #ccc";
    floatingMessage.style.textAlign = "center";
    floatingMessage.style.zIndex = "9999";
    floatingMessage.style.boxShadow = "0 5px 20px rgba(0,0,0,0.15)";
    floatingMessage.innerHTML = `
        <link rel="stylesheet" href="/css/font-awesome.min.css">
		<div style="position: absolute; top: 10px; left: 10px; cursor: pointer; font-weight: 400;font-size: 20px; color: #999;" id="close-button"><i class="fa fa-times"></i></div>
        <p style="font-size: 18px; font-weight: 600;">Follow 📱 تابعنا</p>
        <div style="font-size:30px;">
            <p>
                <a target="_blank" rel="noreferrer nofollow" href="https://www.youtube.com/@qu2an"><i style="color:#ffffff; background-color: red; border-radius: 50%;width: 50px; padding: 10px;" class="fa fa-youtube"></i></a>
                <a target="_blank" rel="noreferrer nofollow" href="https://whatsapp.com/channel/0029Va5MToh7Noa3Lp0KeE3I"><i style="color:#ffffff; background-color: #25d366;width: 50px; border-radius: 50%; padding: 10px;" class="fa fa-whatsapp"></i></a>
                <a target="_blank" rel="noreferrer nofollow" href="https://t.me/+WH6339De7VWXnSTa"><i style="color:#ffffff; background-color: #21a7e5; border-radius: 50%;width: 50px; padding: 10px;" class="fa fa-telegram"></i></a>
            </p>
            <p>
                <a target="_blank" rel="noreferrer nofollow" href="https://www.facebook.com/qu2an"><i style="color:#ffffff; background-color: #3c5a98; border-radius: 50%;width: 50px; padding: 10px;" class="fa fa-facebook"></i></a>
                <a target="_blank" rel="noreferrer nofollow" href="https://www.instagram.com/qu2an/"><i style="color:#ffffff; background-color: #f7016c; border-radius: 50%;width: 50px; padding: 10px;" class="fa fa-instagram"></i></a>
            </p>
        </div>
    `;
    document.body.appendChild(floatingMessage);

    // دالة لإغلاق البنر
    function closeMessage() {
        floatingMessage.style.display = "none";
        localStorage.setItem("messageClosed", true);
    }

    // زر الإغلاق
    var closeButton = document.getElementById("close-button");
    
    if (!localStorage.getItem("messageClosed")) {
        setTimeout(function() {
            floatingMessage.style.display = "block";
            
            // إغلاق عند النقر خارج البنر
            setTimeout(function() {
                document.addEventListener('click', function outsideClickHandler(e) {
                    if (!floatingMessage.contains(e.target) && floatingMessage.style.display === "block") {
                        closeMessage();
                        document.removeEventListener('click', outsideClickHandler);
                    }
                });
            }, 100);
        }, 50000);
    }

    // إغلاق عند النقر على زر X
    closeButton.addEventListener("click", function(e) {
        e.stopPropagation(); // منع انتشار الحدث
        closeMessage();
    });

    // إغلاق عند الضغط على مفتاح ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && floatingMessage.style.display === "block") {
            closeMessage();
        }
    });

    // دالة لمسح حالة الإغلاق بعد 24 ساعة
    function clearMessageStatus() {
        localStorage.removeItem("messageClosed");
    }

    window.onload = function() {
        setTimeout(clearMessageStatus, 24 * 60 * 60 * 1000);
    };
});



document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "social_bubble_dismissed";
    const SHOW_AFTER_DAYS = 3;

    // احترام قرار الزائر (والهيكل الموحّد له أزراره)
    if (localStorage.getItem(STORAGE_KEY) || sqShellOn()) return;


    // ─── حاوية الأزرار ───
    const wrapper = document.createElement("div");
    wrapper.setAttribute("role", "complementary");
    wrapper.setAttribute("aria-label", "روابط قنواتنا على وسائل التواصل");
    wrapper.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        direction: rtl;
    `;

    // ─── إضافة كل قناة ───
    channels.forEach((channel, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", `قناة ${channel.name}`);
        button.style.cssText = `
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: ${channel.color};
            border: none;
            cursor: pointer;
            box-shadow: 0 4px 14px ${channel.shadow};
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            padding: 0;
            opacity: 0;
            animation: bubble-in 0.4s ease ${index * 0.15}s forwards;
        `;
        button.innerHTML = `
            ${channel.icon}
            <span style="position:absolute;inset:0;border-radius:50%;
                         background:${channel.color};opacity:0.6;
                         animation:pulse 2s infinite;"></span>
        `;

        // hover
        button.addEventListener("mouseenter", () => {
            button.style.transform = "scale(1.1)";
            button.style.boxShadow = `0 6px 20px ${channel.shadow}`;
        });
        button.addEventListener("mouseleave", () => {
            button.style.transform = "scale(1)";
            button.style.boxShadow = `0 4px 14px ${channel.shadow}`;
        });

        // فتح الرابط (بدون <a> في DOM)
        button.addEventListener("click", () => {
            window.open(channel.url, "_blank", "noopener,noreferrer");
        });

        // دعم لوحة المفاتيح
        button.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                window.open(channel.url, "_blank", "noopener,noreferrer");
            }
        });

        wrapper.appendChild(button);
    });

    // ─── زر إغلاق مشترك ───
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "إغلاق");
    closeBtn.textContent = "×";
    closeBtn.style.cssText = `
        position: absolute;
        top: -8px;
        right: -8px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #fff;
        border: 1px solid #ddd;
        cursor: pointer;
        font-size: 14px;
        line-height: 1;
        color: #666;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.15);
    `;
    wrapper.appendChild(closeBtn);

    // إظهار زر الإغلاق عند hover على أي زر
    wrapper.addEventListener("mouseenter", () => closeBtn.style.display = "flex");
    wrapper.addEventListener("mouseleave", () => closeBtn.style.display = "none");

    closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        localStorage.setItem(STORAGE_KEY, Date.now().toString());
        wrapper.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        wrapper.style.opacity = "0";
        wrapper.style.transform = "translateY(20px)";
        setTimeout(() => wrapper.remove(), 300);
    });

    document.body.appendChild(wrapper);

    // ─── CSS للحركات ───
    const style = document.createElement("style");
    style.textContent = `
        @keyframes pulse {
            0%   { transform: scale(1);   opacity: 0.6; }
            70%  { transform: scale(1.7); opacity: 0;   }
            100% { transform: scale(1.7); opacity: 0;   }
        }
        @keyframes bubble-in {
            from { opacity: 0; transform: translateY(20px) scale(0.5); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (max-width: 480px) {
            [aria-label="روابط قنواتنا على وسائل التواصل"] { bottom: 14px; left: 14px; }
            [aria-label="روابط قنواتنا على وسائل التواصل"] button {
                width: 50px; height: 50px;
            }
        }
    `;
    document.head.appendChild(style);

    // ─── إعادة الإظهار بعد 3 أيام (تنظيف الحالة) ───
    setTimeout(() => localStorage.removeItem(STORAGE_KEY), SHOW_AFTER_DAYS * 86400000);
});

// ===== لمسات ناعمة: شريط تقدّم القراءة وزر العودة للأعلى =====
(function () {
    'use strict';
    function init() {
        // شريط تقدّم القراءة في صفحات نص القرآن فقط
        var quran = document.querySelector('[style*="hafs"]');
        if (quran && quran.textContent.length > 400) {
            var bar = document.createElement('div'); bar.className = 'sq-progress'; bar.setAttribute('aria-hidden', 'true');
            document.body.appendChild(bar);
            var tick = false;
            var upd = function () {
                tick = false;
                var r = quran.getBoundingClientRect(), h = r.height - innerHeight * .6;
                var p = h > 0 ? Math.min(1, Math.max(0, -r.top / h)) : 0;
                bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
            };
            addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
            upd();
        }
        // زر العودة للأعلى بعد تمرير شاشتين
        var top = document.createElement('button'); top.type = 'button'; top.className = 'sq-top'; top.setAttribute('aria-label', 'العودة إلى أعلى الصفحة');
        top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M6 14l6-6 6 6"/></svg>';
        top.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
        document.body.appendChild(top);
        var shown = false;
        addEventListener('scroll', function () { var s = scrollY > innerHeight * 2; if (s !== shown) { shown = s; top.classList.toggle('on', s); } }, { passive: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// ===== الوضع الليلي الذكي: يصلح تلقائياً أي نص غير مقروء أو خلفية فاتحة متبقية =====
(function () {
    'use strict';
    var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH|IMG|PICTURE|VIDEO|CANVAS|IFRAME|INS|BR|HR|INPUT|SELECT|TEXTAREA|OPTION)$/;
    var SURFACE = 'rgb(23, 30, 40)', TEXT = '#e4e7ec';
    var touched = [];
    function parse(c) { var m = c && c.match(/[\d.]+/g); if (!m || m.length < 3) return null; return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 }; }
    function lum(c) { var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); }
    function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
    function lighten(c) {
        var r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = 0, h = 0, d = mx - mn;
        if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
        if (s < .15) return null; // رمادي → اللون الفاتح العام
        return 'hsl(' + Math.round(h) + ',' + Math.round(Math.min(s, .75) * 100) + '%,' + 74 + '%)';
    }
    // تحويل لون (#hex أو hsl) إلى rgb دون لمس الصفحة
    function toRgb(v) {
        if (v.charAt(0) === '#') { var h = v.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 }; }
        var m = v.match(/[\d.]+/g), H = +m[0], S = +m[1] / 100, L = +m[2] / 100, C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs((H / 60) % 2 - 1)), M = L - C / 2, r = 0, g = 0, b = 0;
        if (H < 60) { r = C; g = X; } else if (H < 120) { r = X; g = C; } else if (H < 180) { g = C; b = X; } else if (H < 240) { g = X; b = C; } else if (H < 300) { r = X; b = C; } else { r = C; b = X; }
        return { r: (r + M) * 255, g: (g + M) * 255, b: (b + M) * 255, a: 1 };
    }
    function setImp(el, prop, val) { if (!el.hasAttribute('data-sqd')) touched.push(el); el.setAttribute('data-sqd', '1'); el.style.setProperty(prop, val, 'important'); (el._sqp = el._sqp || {})[prop] = 1; }
    function bgOf(el) {
        for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
            var cs = getComputedStyle(e);
            if (cs.backgroundImage !== 'none' && cs.backgroundImage.indexOf('gradient') < 0) return null; // فوق صورة: لا نلمسه
            var c = parse(cs.backgroundColor); if (c && c.a > .5) return { el: e, c: c };
        }
        return { el: document.body, c: parse(getComputedStyle(document.body).backgroundColor) };
    }
    function fix() {
        if (!document.body.classList.contains('simple-dark-mode')) return;
        var all = document.body.getElementsByTagName('*'), i = 0;
        (function chunk() {
            var t0 = Date.now();
            for (; i < all.length && Date.now() - t0 < 12; i++) {
                var el = all[i];
                if (SKIP.test(el.tagName) || el.closest('ins,.adsbygoogle,#header,.banner-area,svg,.sqs')) continue;
                var txt = false; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim().length > 1) { txt = true; break; }
                if (!txt) continue;
                var bg = bgOf(el); if (!bg || !bg.c) continue;
                if (lum(bg.c) > .45 && bg.el !== document.body && bg.el !== document.documentElement) { // خلفية فاتحة متبقية
                    var bc = bg.c; var sat = Math.max(bc.r, bc.g, bc.b) - Math.min(bc.r, bc.g, bc.b);
                    if (sat < 40) { setImp(bg.el, 'background-color', SURFACE); bg.c = parse(SURFACE); }
                }
                var col = parse(getComputedStyle(el).color); if (!col) continue;
                if (ratio(col, bg.c) >= 4.5) continue;
                var cands = [lighten(col), TEXT, '#ffffff', '#0f141b'], best = null, bestR = 0;
                for (var k = 0; k < cands.length; k++) {
                    if (!cands[k]) continue;
                    var pc = toRgb(cands[k]);
                    var rr = ratio(pc, bg.c); if (rr >= 4.5) { best = cands[k]; break; } if (rr > bestR) { bestR = rr; best = cands[k]; }
                }
                if (best) setImp(el, 'color', best);
            }
            if (i < all.length) setTimeout(chunk, 0);
        })();
    }
    function undo() { touched.forEach(function (el) { for (var p in (el._sqp || {})) el.style.removeProperty(p); el._sqp = {}; el.removeAttribute('data-sqd'); }); touched = []; }
    window.sqDarkFix = function () { if (document.body.classList.contains('simple-dark-mode')) fix(); else undo(); };
    function init() {
        var last = document.body.classList.contains('simple-dark-mode');
        new MutationObserver(function () { var d = document.body.classList.contains('simple-dark-mode'); if (d === last) return; last = d; undo(); setTimeout(window.sqDarkFix, 30); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        setTimeout(window.sqDarkFix, 300); setTimeout(window.sqDarkFix, 2500);
        // محتوى يُضاف لاحقاً بالجافاسكربت (الاختبارات، التفاسير...) يُفحص أيضاً
        var deb = null;
        new MutationObserver(function (ms) {
            if (!document.body.classList.contains('simple-dark-mode')) return;
            for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { clearTimeout(deb); deb = setTimeout(fix, 250); return; }
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
