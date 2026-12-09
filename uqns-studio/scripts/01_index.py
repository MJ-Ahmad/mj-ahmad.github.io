#!/usr/bin/env python3
"""
ধাপ ১ — ইনডেক্স: প্রজেক্টের মদিনা ১৪৪১ ও ইন্দোপাক ডেটাবেস থেকে সব সূরা/আয়াত তৈরি করে
data/quran_index.json লেখে, এবং ফন্ট ও লোগো (assets) প্রজেক্ট থেকে যাচাই করে।

প্রতিটি আয়াত = একাধিক "এন্ট্রি" (পৃষ্ঠা অনুযায়ী ভাগ হতে পারে)। এন্ট্রিতে লাইন (l) ও
টেক্সট (t) থাকে। সূরার শিরোনাম/বিসমিল্লাহ n=0 হিসেবে চিহ্নিত।

ব্যবহার: python3 scripts/01_index.py --project-root <kalamullah>
"""
import argparse, json, shutil, sys
from pathlib import Path
from common import KIT, MARK_RE, AR2W, INDEX_PATH

HEADER_HINTS = ("سُورَةُ", "بِسْمِ")


def build_script(db, label):
    out = {}
    for si, s in enumerate(db["suras"], 1):
        entries, buf, pending_header = [], [], []
        for e in s["ayas"]:
            text = " ".join(f["t"] for f in e["r"])
            m = MARK_RE.findall(text)
            if m:
                n = int(m[-1].translate(AR2W))
                for be in buf:
                    entries.append(_entry(n, be))
                buf = []
                entries.append(_entry(n, e))
            elif any(h in text for h in HEADER_HINTS) and not buf:
                entries.append(_entry(0, e))
            else:
                buf.append(e)     # পৃষ্ঠা-বিভাজনে অসম্পূর্ণ অংশ; পরের আয়াতের সাথে যাবে
        if buf:
            entries.extend(_entry(0, be) for be in buf)
        out[str(si)] = entries
    return out


def _entry(n, e):
    return {"n": n, "page": e["p"], "lines": [{"l": f["l"], "t": f["t"]} for f in e["r"]]}


def check(entries_by_sura, expected_map=None):
    report = {}
    for sura, ents in entries_by_sura.items():
        nums = sorted({e["n"] for e in ents if e["n"] > 0})
        seq_ok = nums == list(range(1, len(nums) + 1))
        report[sura] = {"ayahs": len(nums), "sequential": seq_ok}
    return report


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project-root", required=True)
    args = ap.parse_args()
    root = Path(args.project_root).resolve()
    db_dir = root / "quran-reader/assets/db"
    mad_p, ind_p = db_dir / "Madina-1441H.json", db_dir / "IndoPak-15.json"
    for p in (mad_p, ind_p):
        if not p.exists():
            sys.exit(f"[error] পাওয়া যায়নি: {p}")

    mad = json.loads(mad_p.read_text(encoding="utf-8"))
    ind = json.loads(ind_p.read_text(encoding="utf-8"))
    mad_ents = build_script(mad, "madina")
    ind_ents = build_script(ind, "indopak")

    suras = {}
    for si, s in enumerate(mad["suras"], 1):
        suras[str(si)] = {
            "number": si,
            "name_ar": s["name"],
            "scripts": {"madina": mad_ents[str(si)], "indopak": ind_ents[str(si)]},
        }
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    INDEX_PATH.write_text(json.dumps({"version": 1, "source": str(db_dir), "suras": suras},
                                     ensure_ascii=False), encoding="utf-8")

    mad_chk, ind_chk = check(mad_ents), check(ind_ents)
    total = sum(v["ayahs"] for v in mad_chk.values())
    problems = []
    for k in mad_chk:
        if mad_chk[k]["ayahs"] != ind_chk[k]["ayahs"]:
            problems.append({"sura": int(k), "madina": mad_chk[k]["ayahs"], "indopak": ind_chk[k]["ayahs"],
                             "note": "আয়াত সংখ্যা মেলেনি — ডেটাবেস যাচাই করুন"})
        for lbl, c in (("madina", mad_chk), ("indopak", ind_chk)):
            if not c[k]["sequential"]:
                problems.append({"sura": int(k), "script": lbl, "note": "আয়াত নম্বর ধারাবাহিক নয়"})
    (KIT / "data/index_report.json").write_text(json.dumps(
        {"total_ayahs_madina": total, "problems": problems}, ensure_ascii=False, indent=2), encoding="utf-8")

    # ফন্ট ও লোগো: প্রজেক্ট থেকে ক্রস-চেক (কিট-এর কপি ইতিমধ্যে আছে)
    for rel in ["quran-reader/assets/db/v2/madina-qmh.woff2", "quran-reader/assets/db/v2/indopak-qmh.woff2",
                "assets/logo/logo-white.png"]:
        src = root / rel
        if src.exists():
            print(f"  ✓ উৎস পাওয়া গেছে: {rel}")
        else:
            print(f"  ⚠ উৎস নেই: {rel}")

    print(f"[ok] ইনডেক্স: {len(suras)} সূরা · {total} আয়াত (মদিনা) → data/quran_index.json")
    if problems:
        print(f"[warn] {len(problems)}টি অসঙ্গতি পাওয়া গেছে → data/index_report.json")
        for p in problems[:8]:
            print("   -", p)
    else:
        print("[ok] সব সূরায় আয়াত সংখ্যা ও ক্রম মিলেছে")


if __name__ == "__main__":
    main()
