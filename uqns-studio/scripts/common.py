"""সাধারণ সহায়ক: পথ, কনফিগ, ffprobe, সংখ্যা রূপান্তর।"""
import json, re, subprocess
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
SETTINGS = json.loads((KIT / "config/settings.json").read_text(encoding="utf-8"))
QARIS_CFG = json.loads((KIT / "config/qaris.json").read_text(encoding="utf-8"))
QARIS = {q["id"]: q for q in QARIS_CFG["qaris"]}
INDEX_PATH = KIT / "data/quran_index.json"
AR2W = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
MARK_RE = re.compile("\u06dd([\u0660-\u0669]+)")


def load_index():
    if not INDEX_PATH.exists():
        raise SystemExit("[error] data/quran_index.json নেই — আগে './run.sh index --project-root <প্রজেক্ট>' চালান")
    return json.loads(INDEX_PATH.read_text(encoding="utf-8"))


def sura_entries(idx, sura, script="madina"):
    return idx["suras"][str(sura)]["scripts"][script]


def ayah_entries(idx, sura, ayah, script="madina"):
    ents = [e for e in sura_entries(idx, sura, script) if e["n"] == ayah]
    if not ents:
        raise SystemExit(f"[error] সূরা {sura} আয়াত {ayah} পাওয়া যায়নি")
    return ents


def ayah_text(idx, sura, ayah, script="madina"):
    out = []
    for e in ayah_entries(idx, sura, ayah, script):
        out.append(" ".join(l["t"] for l in e["lines"]))
    return " ".join(out)


def word_count(text):
    return len([w for w in text.split() if not MARK_RE.fullmatch(w)])


def parse_range(spec):
    """'246' -> (246,246); '246-250' -> (246,250)"""
    if "-" in spec:
        a, b = spec.split("-", 1)
        return int(a), int(b)
    return int(spec), int(spec)


def ffprobe_json(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "format=duration,size:stream=codec_type,width,height,sample_rate,channels",
                        "-of", "json", str(path)], capture_output=True, text=True)
    return json.loads(r.stdout or "{}")


def duration(path):
    info = ffprobe_json(path)
    return float(info.get("format", {}).get("duration", 0) or 0)


def bn_digits(s):
    return str(s).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))
