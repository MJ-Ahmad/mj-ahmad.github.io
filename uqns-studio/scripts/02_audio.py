#!/usr/bin/env python3
"""
ধাপ ২ — অডিও: কারি × আয়াত অনুযায়ী আলাদা MP3 (everyayah.com নামকরণ: SSSAAA.mp3)।
উৎস (অগ্রাধিকার): ১) audio/manual/<qari>/<SSSAAA>.mp3  ২) ডাউনলোড  ৩) --demo (শুধু পরীক্ষা)

ব্যবহার:
  python3 scripts/02_audio.py --sura 2 --ayahs 246-250 --qaris group
  python3 scripts/02_audio.py --sura 2 --ayahs 1-286 --qaris husary
  python3 scripts/02_audio.py --sura 112 --ayahs 1-4 --qaris all --demo
"""
import argparse, hashlib, json, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path
from common import KIT, QARIS, QARIS_CFG, load_index, ayah_text, word_count, parse_range, duration

AUDIO = KIT / "audio"
MANUAL = AUDIO / "manual"
UA = "Mozilla/5.0 (UQNS-studio)"
MIN_SEC, MAX_SEC = 0.5, 90.0


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 16), b""):
            h.update(c)
    return h.hexdigest()


def download(url, dest, retries, timeout):
    last = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                data = r.read()
            if len(data) < 1000:
                raise OSError(f"ফাইল খুব ছোট ({len(data)} bytes)")
            dest.write_bytes(data)
            return None
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            last = str(e)
            time.sleep(attempt * 2)
    return last


def make_demo(dest, seconds, freq):
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                        f"sine=frequency={freq}:duration={seconds:.2f}", "-c:a", "libmp3lame", "-b:a", "96k", str(dest)],
                       capture_output=True, text=True)
    return None if r.returncode == 0 else r.stderr.strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sura", type=int, required=True)
    ap.add_argument("--ayahs", required=True)
    ap.add_argument("--qaris", default="group", help="group | all | id,id,...")
    ap.add_argument("--local-dir", help="নিজের ফাইল: <dir>/<qari>/<SSSAAA>.mp3 (এটা আগে নেওয়া হয়)")
    ap.add_argument("--demo", action="store_true")
    ap.add_argument("--retries", type=int, default=3)
    ap.add_argument("--timeout", type=int, default=30)
    args = ap.parse_args()

    idx = load_index()
    a1, a2 = parse_range(args.ayahs)
    maxa = idx["suras"][str(args.sura)]["scripts"]["madina"] and max(
        e["n"] for e in idx["suras"][str(args.sura)]["scripts"]["madina"])
    if not (1 <= a1 <= a2 <= maxa):
        sys.exit(f"[error] সূরা {args.sura}: আয়াত ১–{maxa}")

    if args.qaris == "group":
        qids = QARIS_CFG["default_group"]
    elif args.qaris == "all":
        qids = [q["id"] for q in QARIS_CFG["qaris"]]
    else:
        qids = [x.strip() for x in args.qaris.split(",") if x.strip()]
    for q in qids:
        if q not in QARIS:
            sys.exit(f"[error] অজানা কারি: {q}. উপলব্ধ: {', '.join(QARIS)}")

    local = Path(args.local_dir).resolve() if args.local_dir else None
    manifest_path = AUDIO / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {"items": []}
    keyed = {(i["qari"], i["sura"], i["ayah"]): i for i in manifest["items"]}
    failures = 0

    for qid in qids:
        q = QARIS[qid]
        print(f"\n→ {q['name_en']} ({qid})")
        qdir = AUDIO / qid
        qdir.mkdir(parents=True, exist_ok=True)
        for a in range(a1, a2 + 1):
            name = f"{args.sura:03d}{a:03d}.mp3"
            dest = qdir / name
            url = f"{QARIS_CFG['base_url']}{q['folder']}/{name}"
            item = {"qari": qid, "sura": args.sura, "ayah": a, "file": f"audio/{qid}/{name}",
                    "url": url, "source": None, "status": "pending", "error": None,
                    "duration_sec": None, "sha256": None}
            src_local = local / qid / name if local else None
            if src_local and src_local.exists():
                shutil.copyfile(src_local, dest); item["source"] = "manual"
            elif args.demo:
                words = word_count(ayah_text(idx, args.sura, a, "madina"))
                secs = 0.8 + words * 0.42
                err = make_demo(dest, secs, 200 + (sum(map(ord, qid)) % 300))
                if err:
                    item.update(status="failed", error=err); failures += 1
                    keyed[(qid, args.sura, a)] = item; continue
                item["source"] = "demo"
            else:
                err = download(url, dest, args.retries, args.timeout)
                if err:
                    item.update(status="failed", error=f"ডাউনলোড ব্যর্থ: {err}")
                    failures += 1
                    keyed[(qid, args.sura, a)] = item
                    print(f"   ✗ {a}: {item['error']}")
                    if a == a1 and failures > 3:
                        print("   (একাধিক ব্যর্থতা — এই কারি বাদ দিয়ে পরেরটিতে যাচ্ছি)")
                        break
                    continue
                item["source"] = "download"

            d = duration(dest)
            if not (MIN_SEC <= d <= MAX_SEC):
                item.update(status="failed", error=f"সময়কাল অস্বাভাবিক ({d:.1f}s)", duration_sec=round(d, 2))
                failures += 1
            else:
                item.update(status="ok", duration_sec=round(d, 3), sha256=sha256(dest))
            keyed[(qid, args.sura, a)] = item
            print(f"   {'✓' if item['status']=='ok' else '✗'} {args.sura}:{a} · {item['source'] or '-'} · {d:.2f}s")

    manifest["items"] = sorted(keyed.values(), key=lambda i: (i["sura"], i["ayah"], i["qari"]))
    manifest["generated_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    ok = sum(1 for i in manifest["items"] if i["status"] == "ok")
    print(f"\nমোট manifest: {ok} সফল / {len(manifest['items'])} · ব্যর্থ এই রানে: {failures}")
    if failures and ok == 0:
        sys.exit(2)


if __name__ == "__main__":
    main()
