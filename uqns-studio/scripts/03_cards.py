#!/usr/bin/env python3
"""
ধাপ ৩ — পিকচার কার্ড: নির্দিষ্ট আয়াত (বা রেঞ্জ) এর কার্ড, মদিনা ও ইন্দোপাক দুটি ফন্টে।
ব্যবহার:
  python3 scripts/03_cards.py --sura 2 --ayahs 246 [--formats landscape,square,story]
  python3 scripts/03_cards.py --sura 2 --ayahs 246 --script madina    (শুধু মদিনা)
"""
import argparse, sys
from pathlib import Path
from common import KIT, SETTINGS, load_index, ayah_text, parse_range, sura_entries
from renderer import Renderer, ayah_spec


def label_for(idx, sura, a1, a2):
    name = idx["suras"][str(sura)]["name_ar"]
    names = SETTINGS.get("surah_names_en", [])
    en = names[sura] if 0 < sura < len(names) else f"Surah {sura}"
    lab = f"{sura}:{a1}" if a1 == a2 else f"{sura}:{a1}–{a2}"
    return en, lab


def build_texts(idx, sura, a1, a2):
    mad, ind = [], []
    for a in range(a1, a2 + 1):
        mad.append(ayah_text(idx, sura, a, "madina"))
        ind.append(ayah_text(idx, sura, a, "indopak"))
    return " ".join(mad), " ".join(ind)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sura", type=int, required=True)
    ap.add_argument("--ayahs", required=True)
    ap.add_argument("--formats", default="landscape,square,story")
    ap.add_argument("--script", choices=["both", "madina"], default="both")
    ap.add_argument("--out", default=str(KIT / "output/cards"))
    args = ap.parse_args()

    idx = load_index()
    a1, a2 = parse_range(args.ayahs)
    maxa = max(e["n"] for e in sura_entries(idx, args.sura, "madina"))
    if not (1 <= a1 <= a2 <= maxa):
        sys.exit(f"[error] সূরা {args.sura} এর আয়াত ১–{maxa}। দেওয়া: {a1}-{a2}")
    mad, ind = build_texts(idx, args.sura, a1, a2)
    if args.script == "madina": ind = ""
    en, lab = label_for(idx, args.sura, a1, a2)
    outdir = Path(args.out); outdir.mkdir(parents=True, exist_ok=True)
    tag = f"{args.sura:03d}-{a1:03d}" + (f"-{a2:03d}" if a2 != a1 else "")
    with Renderer() as r:
        print(f"  শ্রেণী ফন্ট লোড: {', '.join(r.fonts_loaded)}")
        for fmt in args.formats.split(","):
            spec = ayah_spec(fmt, en, lab, mad, ind, reciter=None, show_indopak=(args.script != "madina"))
            p = outdir / f"card_{tag}_{fmt}.png"
            r.render(spec, p)
            print(f"  ✓ {p.relative_to(KIT)}")


if __name__ == "__main__":
    main()
