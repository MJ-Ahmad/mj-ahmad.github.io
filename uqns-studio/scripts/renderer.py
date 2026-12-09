"""Chromium (Playwright) দিয়ে কার্ড/ফ্রেম রেন্ডার। ফন্ট: quran-reader-এর QMH Madina ও QMH IndoPak।"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from common import KIT, SETTINGS, MARK_RE

TEMPLATE = KIT / "templates/studio.html"


class Renderer:
    def __enter__(self):
        self._p = sync_playwright().start()
        self._b = self._p.chromium.launch(args=["--allow-file-access-from-files"])
        self._pg = self._b.new_page(device_scale_factor=1)
        self._pg.goto(TEMPLATE.as_uri())
        self._pg.wait_for_function("document.fonts.status === 'loaded'", timeout=20000)
        # ফন্ট সত্যিই লোড হয়েছে কি না যাচাই
        # ফন্ট সত্যিই লোড হয়েছে কি না: স্পষ্টভাবে load() করে তারপর যাচাই
        self._pg.evaluate("""async () => {
            await Promise.all([
              document.fonts.load('16px "QMH Madina"'),
              document.fonts.load('16px "QMH IndoPak"'),
              document.fonts.load('16px "UQNS Sans"')]);
            return true; }""")
        self.fonts_loaded = [fam for fam, css in {
            "QMH Madina": '16px "QMH Madina"', "QMH IndoPak": '16px "QMH IndoPak"',
            "UQNS Sans": '16px "UQNS Sans"'}.items()
            if self._pg.evaluate("c => document.fonts.check(c)", css)]
        return self

    def __exit__(self, *a):
        import json
        out = Path(__file__).resolve().parent.parent / "build/render_fonts.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps({"fonts_loaded": self.fonts_loaded}, ensure_ascii=False), encoding="utf-8")
        self._b.close(); self._p.stop()

    def render(self, spec, out_png):
        w, h = spec["w"], spec["h"]
        self._pg.set_viewport_size({"width": w, "height": h})
        self._pg.evaluate("s => render(s)", spec)
        self._pg.wait_for_timeout(30)
        self._pg.screenshot(path=str(out_png), clip={"x": 0, "y": 0, "width": w, "height": h})
        return out_png


def fmt_size(name):
    f = SETTINGS["formats"][name]
    return f["w"], f["h"]


def ayah_spec(fmt, surah_en, ayah_label, madina, indopak, reciter=None, show_indopak=True):
    w, h = fmt_size(fmt)
    compact = h > w  # স্টোরি/স্কয়ার: টেক্সট একটু বড় হবে না, কিন্তু উচ্চতা ভাগ হবে
    return {
        "mode": "ayah", "w": w, "h": h, "surah_en": surah_en, "ayah_label": ayah_label,
        "madina": madina, "indopak": indopak, "show_indopak": show_indopak and bool(indopak),
        "reciter": reciter,
        "top_pad": 190 if not compact else 200, "bottom_pad": 210 if not compact else 260,
    }


def page_spec(fmt, surah_en, surah_ar, ayah_label, page, lines, reciter=None):
    w, h = fmt_size(fmt)
    return {"mode": "page", "w": w, "h": h, "surah_en": surah_en, "surah_ar": surah_ar,
            "ayah_label": ayah_label, "page": page, "lines": lines, "reciter": reciter,
            "head_top": 110, "body_top": 190, "body_bottom": 128, "body_left": 150}


def intro_spec(fmt, title, surah_ar=None, reciter=None, kicker="Qur\u2019an \u00b7 Recitation"):
    w, h = fmt_size(fmt)
    return {"mode": "intro", "w": w, "h": h, "title": title, "surah_ar": surah_ar,
            "reciter": reciter, "kicker": kicker}


def end_spec(fmt):
    w, h = fmt_size(fmt)
    return {"mode": "end", "w": w, "h": h}


def clean_text(s):
    return s
