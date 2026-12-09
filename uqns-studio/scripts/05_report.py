#!/usr/bin/env python3
"""
ধাপ ৫ — বিশ্লেষণ ও মান-নিয়ন্ত্রণ: output/REPORT.md
স্বয়ংক্রিয় পরীক্ষা: ইনডেক্স, ফন্ট (প্রকৃত লোড), অডিও উৎস, কার্ডের মাপ, ভিডিও স্ট্রিম/সময়কাল,
CTA লিংক, ডেমো অডিওর ব্যবহার। তারপর প্রকাশের আগে মানুষের চেকলিস্ট।
"""
import json
from datetime import datetime
from pathlib import Path
from PIL import Image
from common import KIT, SETTINGS, QARIS, QARIS_CFG, ffprobe_json

OUT = KIT / "output/REPORT.md"


def load(p, default=None):
    p = Path(p)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def main():
    checks, L = [], []

    def check(name, ok, detail=""):
        checks.append((name, bool(ok), detail))

    idx_rep = load(KIT / "data/index_report.json", {})
    check("কুরআন ইনডেক্স তৈরি (৬২৩৬ আয়াত)", idx_rep.get("total_ayahs_madina") == 6236,
          f"{idx_rep.get('total_ayahs_madina', 0)} আয়াত")
    probs = idx_rep.get("problems", [])
    check("ডেটাবেস অসঙ্গতি নেই", not probs, f"{len(probs)}টি — নিচে বিস্তারিত")

    fonts = load(KIT / "build/render_fonts.json", {}).get("fonts_loaded", [])
    check("ফন্ট লোড: QMH Madina", "QMH Madina" in fonts, ", ".join(fonts))
    check("ফন্ট লোড: QMH IndoPak", "QMH IndoPak" in fonts)
    check("লোগো (UQNS) আছে", (KIT / "assets/brand/logo-color.png").exists())

    man = load(KIT / "audio/manifest.json", {"items": []})
    items = man["items"]
    ok_items = [i for i in items if i["status"] == "ok"]
    demo = [i for i in ok_items if i.get("source") == "demo"]
    check("কমপক্ষে ৫ জন কারির অডিও আছে", len({i["qari"] for i in ok_items}) >= 5,
          f"{len({i['qari'] for i in ok_items})} জন")
    check("প্রকাশযোগ্য অডিও (ডেমো নয়)", len(ok_items) - len(demo) > 0,
          f"ডেমো: {len(demo)} / মোট সফল {len(ok_items)}")

    cards = sorted((KIT / "output/cards").glob("*.png"))
    card_ok = True; card_rows = []
    for c in cards:
        fmt = c.stem.split("_")[-1]
        with Image.open(c) as im:
            wh = im.size
        exp = SETTINGS["formats"].get(fmt)
        good = bool(exp) and wh == (exp["w"], exp["h"])
        card_ok &= good
        card_rows.append((c.name, f"{wh[0]}×{wh[1]}", good))
    if cards:
        check("কার্ডের মাপ ফরম্যাট অনুযায়ী ঠিক", card_ok, f"{len(cards)}টি কার্ড")

    vids = sorted((KIT / "output/videos").glob("*.mp4"))
    vid_rows = []
    for v in vids:
        info = ffprobe_json(v)
        st = {s.get("codec_type"): s for s in info.get("streams", [])}
        dur = float(info.get("format", {}).get("duration", 0) or 0)
        vs, au = st.get("video"), st.get("audio")
        uses_demo = False
        if v.name.startswith("surah_"):
            parts = v.stem.split("_")  # surah_067_husary_landscape
            qari = parts[2]
            uses_demo = any(i["qari"] == qari and i.get("source") == "demo" for i in ok_items)
        elif v.name.startswith("ayah_"):
            uses_demo = any(i.get("source") == "demo" for i in ok_items)
        ok = bool(vs and au and dur > 1)
        vid_rows.append((v.name, f"{vs.get('width')}×{vs.get('height')}" if vs else "—", dur,
                         "✅" if au else "❌", uses_demo, ok))
    if vids:
        check("প্রতিটি ভিডিওতে ছবি ও অডিও স্ট্রিম", all(r[5] for r in vid_rows), f"{len(vids)}টি ভিডিও")
        check("ভিডিও লোড ল্যান্ডস্কেপ/স্কয়ার/স্টোরি সাইজে", all(r[1] in
              {f"{f['w']}×{f['h']}" for f in SETTINGS["formats"].values()} for r in vid_rows))
    captions = list((KIT / "output/videos").glob("*.txt"))
    cta_ok = all(SETTINGS["brand"]["cta_url"] in c.read_text(encoding="utf-8") for c in captions) if captions else False
    check("প্রতিটি ভিডিওর ক্যাপশনে লিংক আছে", cta_ok and len(captions) == len(vids), f"{len(captions)}টি ক্যাপশন")

    passed = sum(c[1] for c in checks)
    L.append("# রিপোর্ট — UQNS ভিডিও স্টুডিও")
    L.append(f"\nতৈরি: {datetime.now().strftime('%Y-%m-%d %H:%M')} · স্বয়ংক্রিয় পরীক্ষা: **{passed}/{len(checks)} পাস**\n")

    L.append("## ১. স্বয়ংক্রিয় পরীক্ষা\n")
    L.append("| পরীক্ষা | ফলাফল | বিবরণ |\n|---|---|---|")
    for n, ok, d in checks:
        L.append(f"| {n} | {'✅ পাস' if ok else '❌ ব্যর্থ'} | {d} |")
    L.append("")

    L.append("## ২. ডেটাবেস অসঙ্গতি (পরিচিত)\n")
    if probs:
        for p in probs:
            L.append(f"- সূরা {p.get('sura')}: {p.get('note')} ({', '.join(f'{k}={v}' for k, v in p.items() if k in ('madina','indopak','script'))})")
        L.append("\nএগুলো ডেটাবেসের নম্বরিংয়ের সমস্যা। লেখা (টেক্সট) নিজে ঠিক আছে। সূরা ১ (আল-ফাতিহা) ইন্দোপাক ডেটাবেসে বিসমিল্লাহ ও প্রথম আয়াত একসাথে এক এন্ট্রিতে আছে, তাই ইন্দোপাক নম্বর মদিনার সঙ্গে মেলে না। মদিনা ডেটাবেস ব্যবহার করে সূরা-ভিত্তিক ভিডিওর হাইলাইট ঠিক হয়েছে।\n")
    else:
        L.append("_কোনো অসঙ্গতি নেই।_\n")

    L.append("## ৩. কারি ও অডিও\n")
    L.append("| কারি | সূরা:আয়াত | উৎস | সময় | অবস্থা |\n|---|---|---|---|---|")
    for i in items:
        dur = f"{i['duration_sec']:.2f}s" if i.get("duration_sec") else "—"
        st = "✅" if i["status"] == "ok" else f"❌ {i.get('error') or ''}"
        L.append(f"| {QARIS[i['qari']]['name_en']} | {i['sura']}:{i['ayah']} | {i.get('source') or '—'} | {dur} | {st} |")
    L.append("")

    L.append("## ৪. ভিডিও\n")
    if vid_rows:
        L.append("| ফাইল | মাপ | সময় | অডিও | ডেমো অডিও | ঠিক |\n|---|---|---|---|---|---|")
        for n, wh, d, au, dm, ok in vid_rows:
            L.append(f"| {n} | {wh} | {d/60:.2f} মি. ({d:.1f}s) | {au} | {'⚠️ হ্যাঁ' if dm else 'না'} | {'✅' if ok else '❌'} |")
    else:
        L.append("_কোনো ভিডিও নেই।_")
    L.append("")

    L.append("## ৫. কার্ড\n")
    if card_rows:
        L.append("| ফাইল | মাপ | ঠিক |\n|---|---|---|")
        for n, wh, ok in card_rows:
            L.append(f"| {n} | {wh} | {'✅' if ok else '❌'} |")
    L.append("")

    L.append("## ৬. প্রকাশের আগে মানুষের চেকলিস্ট\n")
    for item in [
        "ভিডিও ও কার্ড খুলে দেখেছি: লোগো, আয়াত, হাইলাইট ও লিংক ঠিক আছে",
        "মদিনা ও ইন্দোপাক লেখা সংশ্লিষ্ট হাতের মুসহাফের সাথে মিলিয়েছি",
        "প্রতিটি কারির অডিও তাঁর উৎসের শর্ত অনুযায়ী ব্যবহারযোগ্য (everyayah.com বা নিজের অনুমতি)",
        "কোনো ডেমো (পরীক্ষার টোন) অডিওর ভিডিও প্রকাশ করছি না",
        "সূরা-ভিত্তিক ভিডিওতে পৃষ্ঠার শেষে পরের সূরার শিরোনাম আসে না (এটি স্বাভাবিক সীমাবদ্ধতা) — ঠিক আছে",
        "ক্যাপশনের লিংক ও ক্রেডিট ঠিক আছে",
        "ভিডিওর শুরু ও শেষ কান পেতে শুনে দেখেছি",
    ]:
        L.append(f"- [ ] {item}")
    L.append("")
    L.append("## ৭. পরবর্তী ধাপ\n")
    L.append("১. প্রথমবার আসল অডিও ডাউনলোড করে `./run.sh audio` চালান; ব্যর্থ আয়াত থাকলে `audio/manual/` ব্যবহার করুন।  ")
    L.append("২. একটি ছোট ভিডিও (যেমন সূরা ইখলাস) দিয়ে ডিজাইন যাচাই করে তারপর বড় সূরা তৈরি করুন।  ")
    L.append("৩. সূরা আল-ফাতিহার ইন্দোপাক নম্বর ডেটাবেস-পর্যায়ে ঠিক করা উচিত (উপরের ২নং)।")
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"[ok] রিপোর্ট: output/REPORT.md — {passed}/{len(checks)} স্বয়ংক্রিয় পরীক্ষা পাস")


if __name__ == "__main__":
    main()
