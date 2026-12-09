#!/usr/bin/env python3
"""
ধাপ ৪ — ভিডিও (ল্যান্ডস্কেপ 1920×1080 ডিফল্ট, UQNS ব্র্যান্ডিং সহ)

  ayah-video   একটি/কয়েকটি আয়াত, একাধিক কারি (ছোট আয়াতে ৫ জন একসাথে)।
               প্রতি কারির অংশে তাঁর নাম একবার; শেষে UQNS End Card ও লিংক।
  surah-video  একটি পূর্ণ সূরা, একজন কারি। মদিনা ১৪৪১ পৃষ্ঠার লেআউটে
               আয়াতগুলো একের পর এক হাইলাইট হয়; প্রতিটি আয়াতের সময় তার নিজের অডিও
               থেকে নেওয়া। কারির নাম শুধু শুরুর Intro-তে একবার।

ব্যবহার:
  python3 scripts/04_videos.py ayah-video --sura 2 --ayahs 246 --qaris group
  python3 scripts/04_videos.py ayah-video --sura 2 --ayahs 246-250 --qaris group --formats landscape,square,story
  python3 scripts/04_videos.py surah-video --sura 112 --qari husary
"""
import argparse, json, subprocess, sys, shutil
from pathlib import Path
from collections import OrderedDict
from common import KIT, SETTINGS, QARIS, QARIS_CFG, load_index, sura_entries, ayah_text, word_count, parse_range, duration
from renderer import Renderer, ayah_spec, page_spec, intro_spec, end_spec

OUT = KIT / "output/videos"
BUILD = KIT / "build"
VID = SETTINGS["video"]
URL = SETTINGS["brand"]["cta_url"]
FPS = VID["fps"]


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"[ffmpeg error]\n{' '.join(cmd)}\n{r.stderr[-1500:]}")


def manifest_items():
    m = json.loads((KIT / "audio/manifest.json").read_text(encoding="utf-8"))
    return {(i["qari"], i["sura"], i["ayah"]): i for i in m["items"] if i["status"] == "ok"}


def audio_path(item):
    return KIT / item["file"]


NORM = BUILD / "norm"


def normalize_wav(src):
    """যেকোনো কোডেকের অডিও → 44.1kHz স্টেরিও WAV (একবার বানানো হলে ক্যাশ)। কোডেক মিশলে concat ভাঙে, তাই এই ধাপ।"""
    NORM.mkdir(parents=True, exist_ok=True)
    import hashlib
    key = hashlib.md5(str(Path(src).resolve()).encode()).hexdigest()[:12] + "_" + str(Path(src).stat().st_mtime_ns)[-8:]
    dst = NORM / f"{key}.wav"
    if not dst.exists():
        run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(dst)])
    return dst


def silence(secs, out):
    out = Path(out).with_suffix(".wav")
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
         "-t", f"{secs:.3f}", "-c:a", "pcm_s16le", str(out)])
    return out


def concat_audio(files, out):
    """সব ইনপুট প্রথমে WAV-এ নরমালাইজ, তারপর concat → AAC। ফলাফল: out (m4a)।"""
    wavs = [normalize_wav(f) for f in files]
    lst = out.with_suffix(".txt")
    lst.write_text("".join(f"file '{w.resolve()}'\n" for w in wavs), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
         "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "160k", str(out)])
    return out


def still_segment(png, audio, out, tail=0.0):
    af = f"apad=pad_dur={tail}" if tail else "anull"
    run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS), "-i", str(png), "-i", str(audio),
         "-c:v", "libx264", "-preset", "medium", "-crf", str(VID["crf"]), "-tune", "stillimage",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "160k",
         "-af", af, "-shortest", "-movflags", "+faststart", str(out)])
    return out


def still_silent(png, secs, out):
    run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS), "-i", str(png),
         "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
         "-t", f"{secs:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", str(VID["crf"]),
         "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-ar", "44100",
         "-ac", "2", "-b:a", "160k", "-movflags", "+faststart", str(out)])
    return out


def concat_segments(segs, out):
    lst = out.with_suffix(".txt")
    lst.write_text("".join(f"file '{Path(s).resolve()}'\n" for s in segs), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
         "-movflags", "+faststart", str(out)])
    return out


def write_caption(out, title, lines):
    txt = f"{title}\n\n" + "\n".join(lines) + f"\n\nUQNS · Universal Qur'an Navigation System\n{URL}\n"
    out.with_suffix(".txt").write_text(txt, encoding="utf-8")


# ---------------- ayah-video ----------------
def cmd_ayah(args):
    idx = load_index()
    a1, a2 = parse_range(args.ayahs)
    qids = QARIS_CFG["default_group"] if args.qaris == "group" else [x.strip() for x in args.qaris.split(",")]
    items = manifest_items()
    for qid in qids:
        for a in range(a1, a2 + 1):
            if (qid, args.sura, a) not in items:
                sys.exit(f"[error] অডিও নেই: {qid} · {args.sura}:{a}. আগে './run.sh audio' চালান।")
    mad = " ".join(ayah_text(idx, args.sura, a, "madina") for a in range(a1, a2 + 1))
    ind = " ".join(ayah_text(idx, args.sura, a, "indopak") for a in range(a1, a2 + 1))
    en = SETTINGS["surah_names_en"][args.sura]
    lab = f"{args.sura}:{a1}" if a1 == a2 else f"{args.sura}:{a1}–{a2}"
    tag = f"{args.sura:03d}-{a1:03d}" + (f"-{a2:03d}" if a2 != a1 else "")
    qtag = "+".join(qids) if args.qaris != "group" else f"group{len(qids)}"
    OUT.mkdir(parents=True, exist_ok=True); BUILD.mkdir(parents=True, exist_ok=True)
    fmts = args.formats.split(",")

    with Renderer() as r:
        for fmt in fmts:
            w = SETTINGS["formats"][fmt]["w"]
            segs = []
            intro_png = BUILD / f"intro_{tag}_{fmt}.png"
            r.render(intro_spec(fmt, f"{en} · {lab}", surah_ar=idx["suras"][str(args.sura)]["name_ar"],
                                kicker="Qur\u2019an \u00b7 Recitation"), intro_png)
            intro = still_silent(intro_png, VID["intro_sec"], BUILD / f"seg_intro_{tag}_{fmt}.mp4")
            segs.append(intro)
            for qid in qids:
                files = [audio_path(items[(qid, args.sura, a)]) for a in range(a1, a2 + 1)]
                aud = concat_audio(files, BUILD / f"aud_{qid}_{tag}.m4a")
                png = BUILD / f"card_{qid}_{tag}_{fmt}.png"
                r.render(ayah_spec(fmt, en, lab, mad, ind, reciter=QARIS[qid]["name_en"],
                                   show_indopak=True), png)
                segs.append(still_segment(png, aud, BUILD / f"seg_{qid}_{tag}_{fmt}.mp4", tail=VID["tail_sec"]))
            end_png = BUILD / f"end_{fmt}.png"
            r.render(end_spec(fmt), end_png)
            segs.append(still_silent(end_png, VID["outro_sec"], BUILD / f"seg_end_{fmt}.mp4"))
            out = OUT / f"ayah_{tag}_{qtag}_{fmt}.mp4"
            concat_segments(segs, out)
            write_caption(out, f"{en} ({lab}) — Quran recitation by {len(qids)} reciters",
                          [f"Reciters: " + ", ".join(QARIS[q]["name_en"] for q in qids),
                           "Madina Mushaf 1441H and IndoPak script."])
            print(f"  ✓ {out.relative_to(KIT)}  ({w}px)")


# ---------------- surah-video ----------------
def page_lines(idx, sura, page, cur):
    ents = [e for e in sura_entries(idx, sura, "madina") if e["page"] == page]
    order, byl = [], OrderedDict()
    for e in ents:
        for ln in e["lines"]:
            k = ln["l"]
            if k not in byl:
                byl[k] = {"header": False, "words": []}; order.append(k)
            if e["n"] == 0:
                byl[k]["header"] = True
            for w in ln["t"].split():
                byl[k]["words"].append({"t": w, "hl": (cur > 0 and e["n"] == cur), "header": e["n"] == 0})
    return [{"header": byl[k]["header"], "words": byl[k]["words"]} for k in order]


def ayah_parts(idx, sura, n):
    parts = OrderedDict()
    for e in sura_entries(idx, sura, "madina"):
        if e["n"] != n:
            continue
        txt = " ".join(l["t"] for l in e["lines"])
        parts[e["page"]] = parts.get(e["page"], 0) + max(1, word_count(txt))
    tot = sum(parts.values()) or 1
    return [(p, c / tot) for p, c in parts.items()]


def cmd_surah(args):
    idx = load_index()
    items = manifest_items()
    s = args.sura
    maxa = max(e["n"] for e in sura_entries(idx, s, "madina"))
    a_list = range(1, maxa + 1)
    missing = [a for a in a_list if (args.qari, s, a) not in items]
    if missing:
        sys.exit(f"[error] অডিও নেই ({len(missing)}টি আয়াত)। প্রথমে: ./run.sh audio --sura {s} --ayahs 1-{maxa} --qaris {args.qari}")
    en = SETTINGS["surah_names_en"][s]
    ar = idx["suras"][str(s)]["name_ar"]
    OUT.mkdir(parents=True, exist_ok=True); BUILD.mkdir(parents=True, exist_ok=True)
    tag = f"{s:03d}"
    fdir = BUILD / f"frames_{tag}_{args.qari}"
    fdir.mkdir(parents=True, exist_ok=True)

    durs = {a: duration(audio_path(items[(args.qari, s, a)])) for a in a_list}
    total_audio = sum(durs.values())
    print(f"  সূরা {en}: {maxa} আয়াত · মোট অডিও {total_audio/60:.1f} মিনিট")

    frames = []  # (png, duration)
    fmt = "landscape"
    with Renderer() as r:
        intro_png = fdir / "00_intro.png"
        r.render(intro_spec(fmt, f"{en}", surah_ar=ar, reciter=QARIS[args.qari]["name_en"],
                            kicker="Qur\u2019an \u00b7 Recitation \u00b7 Madina Mushaf 1441H"), intro_png)
        frames.append((intro_png, VID["intro_sec"]))
        k = 0
        for a in a_list:
            for page, share in ayah_parts(idx, s, a):
                k += 1
                png = fdir / f"f{k:05d}.png"
                lines = page_lines(idx, s, page, a)
                r.render(page_spec(fmt, en, ar, f"Ayah {a}", page, lines), png)
                frames.append((png, durs[a] * share))
        outro_png = fdir / "99_end.png"
        r.render(end_spec(fmt), outro_png)
        frames.append((outro_png, VID["outro_sec"]))
        print(f"  ফ্রেম: {len(frames)} (পৃষ্ঠা-অংশ সহ)")

    # অডিও: intro নীরবতা + সব আয়াত + outro নীরবতা
    files = [audio_path(items[(args.qari, s, a)]) for a in a_list]
    sil_in = silence(VID["intro_sec"], BUILD / f"sil_in_{tag}.m4a")
    sil_out = silence(VID["outro_sec"], BUILD / f"sil_out_{tag}.m4a")
    aud = concat_audio([sil_in, *files, sil_out], BUILD / f"surah_{tag}_{args.qari}.m4a")

    lst = BUILD / f"frames_{tag}_{args.qari}.txt"
    with open(lst, "w", encoding="utf-8") as f:
        for png, d in frames:
            f.write(f"file '{Path(png).resolve()}'\nduration {d:.4f}\n")
        f.write(f"file '{Path(frames[-1][0]).resolve()}'\n")
    out = OUT / f"surah_{tag}_{args.qari}_{fmt}.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(aud),
         "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", str(VID["crf"]), "-pix_fmt", "yuv420p",
         "-c:a", "copy", "-shortest", "-movflags", "+faststart", str(out)])
    write_caption(out, f"Surah {en} — Quran recitation by {QARIS[args.qari]['name_en']}",
                  [f"Reciter: {QARIS[args.qari]['name_en']}", "Madina Mushaf 1441H page layout with ayah-by-ayah highlight."])
    print(f"  ✓ {out.relative_to(KIT)}")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("ayah-video")
    a.add_argument("--sura", type=int, required=True)
    a.add_argument("--ayahs", required=True)
    a.add_argument("--qaris", default="group")
    a.add_argument("--formats", default="landscape")
    s = sub.add_parser("surah-video")
    s.add_argument("--sura", type=int, required=True)
    s.add_argument("--qari", required=True)
    args = ap.parse_args()
    if args.cmd == "ayah-video":
        cmd_ayah(args)
    else:
        cmd_surah(args)


if __name__ == "__main__":
    main()
