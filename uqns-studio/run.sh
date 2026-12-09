#!/usr/bin/env bash
# =============================================================================
#  UQNS ভিডিও স্টুডিও — কুরআন আয়াত/সূরা থেকে ব্র্যান্ডেড ভিডিও ও কার্ড
#  ধাপ: setup → index → audio → cards → ayah-video / surah-video → report
# =============================================================================
set -uo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"
cd "$KIT"
mkdir -p logs audio output/cards output/videos build data
LOG="$KIT/logs/run-$(date +%Y%m%d-%H%M%S).log"
say()  { printf '%s\n' "$*" | tee -a "$LOG"; }
step() { say ""; say "═══ $* ═══"; }
die()  { say "✗ $*"; exit 1; }

usage() {
cat <<USAGE
ব্যবহার: ./run.sh <কমান্ড> [বিকল্প]

  setup                                   টুল, Chromium ও ফন্ট পরীক্ষা
  index --project-root <পথ>               কুরআন ইনডেক্স (মদিনা + ইন্দোপাক) তৈরি
  audio --sura S --ayahs R [--qaris ...] [--local-dir D] [--demo]
                                          কারির আয়াতভিত্তিক অডিও
  cards --sura S --ayahs R [--formats landscape,square,story]
                                          পিকচার কার্ড (মদিনা + ইন্দোপাক)
  ayah-video --sura S --ayahs R [--qaris group|all|id,id] [--formats landscape]
                                          আয়াত/রেঞ্জ ভিডিও, একাধিক কারি একসাথে
  surah-video --sura S --qari ID          পূর্ণ সূরা, মদিনা পৃষ্ঠা-লেআউটে হাইলাইট
  report                                  QA রিপোর্ট (output/REPORT.md)
  all --sura S --ayahs R [--qaris ...] [--demo] [--surah] [--project-root P] [--local-dir D]
                                          সব ধাপ একসাথে (--surah দিলে পূর্ণ সূরাও)
  clean                                   output/, build/, audio/ খালি (ডেটা ও ফন্ট থাকবে)

উদাহরণ:
  ./run.sh index --project-root ../..
  ./run.sh all --sura 2 --ayahs 246 --qaris group
  ./run.sh all --sura 112 --ayahs 1-4 --qaris all --demo          # পরীক্ষা
  ./run.sh surah-video --sura 1 --qari husary
USAGE
}

# সাধারণ বিকল্প পার্স: --key value
getopt_val() { local key="$1"; shift; while [[ $# -gt 0 ]]; do [[ "$1" == "$key" ]] && { echo "$2"; return; }; shift; done; }
has_flag()  { local f="$1"; shift; for a in "$@"; do [[ "$a" == "$f" ]] && return 0; done; return 1; }

do_setup() {
  step "setup"
  for t in python3 ffmpeg ffprobe; do
    command -v "$t" >/dev/null 2>&1 || die "'$t' নেই। ইনস্টল করুন (উবুন্টু: sudo apt install ffmpeg python3)"
  done
  python3 -c "import playwright" 2>/dev/null || die "Playwright নেই: pip install playwright && python3 -m playwright install chromium"
  python3 -c "import PIL" 2>/dev/null || die "Pillow নেই: pip install pillow"
  say "✓ python3, ffmpeg, ffprobe, playwright, pillow"
  python3 - <<'PY' >>"$LOG" 2>&1 || die "Chromium চালু হচ্ছে না। চালান: python3 -m playwright install chromium"
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); b.close()
PY
  say "✓ Chromium চালু"
  for f in assets/fonts/madina-qmh.woff2 assets/fonts/indopak-qmh.woff2 assets/brand/logo-color.png; do
    [[ -s "$f" ]] && say "✓ $f" || die "নেই: $f"
  done
}

do_index() { step "index"; python3 scripts/01_index.py "$@" 2>&1 | tee -a "$LOG" || die "index ব্যর্থ"; }
do_audio() { step "audio"; python3 scripts/02_audio.py "$@" 2>&1 | tee -a "$LOG"; return "${PIPESTATUS[0]}"; }
do_cards() { step "cards"; python3 scripts/03_cards.py "$@" 2>&1 | tee -a "$LOG" || die "cards ব্যর্থ"; }
do_ayah()  { step "ayah-video"; python3 scripts/04_videos.py ayah-video "$@" 2>&1 | tee -a "$LOG" || die "ayah-video ব্যর্থ"; }
do_surah() { step "surah-video"; python3 scripts/04_videos.py surah-video "$@" 2>&1 | tee -a "$LOG" || die "surah-video ব্যর্থ"; }
do_report(){ step "report"; python3 scripts/05_report.py 2>&1 | tee -a "$LOG"; }

do_clean() {
  step "clean"
  rm -rf output/cards output/videos build audio/*/ audio/manifest.json
  mkdir -p output/cards output/videos build audio
  say "✓ পরিষ্কার (data/ ও assets/ অক্ষত)"
}

CMD="${1:-help}"; shift || true
case "$CMD" in
  help|-h|--help) usage ;;
  setup)  do_setup ;;
  index)  do_index "$@" ;;
  audio)  do_audio "$@" ;;
  cards)  do_cards "$@" ;;
  ayah-video)  do_ayah "$@" ;;
  surah-video) do_surah "$@" ;;
  report) do_report ;;
  clean)  do_clean ;;
  all)
    SURA="$(getopt_val --sura "$@")"; AYAHS="$(getopt_val --ayahs "$@")"
    QARIS="$(getopt_val --qaris "$@")"; [[ -z "$QARIS" ]] && QARIS="group"
    PROJ="$(getopt_val --project-root "$@")"; LOCAL="$(getopt_val --local-dir "$@")"
    [[ -n "$SURA" && -n "$AYAHS" ]] || die "--sura ও --ayahs দিন (উদাহরণ: --sura 2 --ayahs 246)"
    say "লগ: $LOG"
    do_setup
    if [[ -n "$PROJ" ]]; then do_index --project-root "$PROJ"
    elif [[ ! -s data/quran_index.json ]]; then die "data/quran_index.json নেই — --project-root <প্রজেক্ট> দিন"; fi
    AUD=(--sura "$SURA" --ayahs "$AYAHS" --qaris "$QARIS")
    has_flag --demo "$@" && AUD+=(--demo)
    [[ -n "$LOCAL" ]] && AUD+=(--local-dir "$LOCAL")
    AUDIO_OK=1; do_audio "${AUD[@]}" || AUDIO_OK=0
    do_cards --sura "$SURA" --ayahs "$AYAHS" --formats landscape,square,story
    if [[ $AUDIO_OK -eq 1 ]]; then
      VIDF=(--sura "$SURA" --ayahs "$AYAHS" --qaris "$QARIS" --formats landscape,square,story)
      do_ayah "${VIDF[@]}"
      if has_flag --surah "$@"; then
        Q=$(python3 -c "import json;print(json.load(open('config/qaris.json'))['default_group'][0])")
        AYS=$(python3 -c "import json,sys;i=json.load(open('data/quran_index.json'));print(max(e['n'] for e in i['suras']['$SURA']['scripts']['madina']))")
        do_audio --sura "$SURA" --ayahs "1-$AYS" --qaris "$Q" $(has_flag --demo "$@" && echo --demo) || true
        do_surah --sura "$SURA" --qari "$Q"
      fi
    else
      say "⚠ অডিও ব্যর্থ — ভিডিও বাদ। কার্ড ও রিপোর্ট তৈরি হয়েছে। অডিও: audio/manual/ ব্যবহার করুন।"
    fi
    do_report
    say ""; say "✓ সম্পন্ন · কার্ড: output/cards/ · ভিডিও: output/videos/ · রিপোর্ট: output/REPORT.md"
    ;;
  *) usage; exit 1 ;;
esac
