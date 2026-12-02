#!/usr/bin/env bash
# Fetch the voice-over, build the transition whoosh, and write src/timings.json.
#
#   bash scripts/prepare-audio.sh [drive-file-id] [public/voiceover.mp3]
#
# Needs curl and ffmpeg on PATH. Installs faster-whisper into .venv-audio on
# first run (about 500 MB of wheels + model, so it is cached per checkout).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FILE_ID="${1:-1Jdoi6dxv6XSH1239q5usadSP6h27vJ8w}"
OUT="${2:-$ROOT/public/voiceover.mp3}"
WHOOSH="$ROOT/public/whoosh.wav"
TIMINGS="$ROOT/src/timings.json"

for bin in curl ffmpeg ffprobe; do
  command -v "$bin" >/dev/null 2>&1 || { echo "missing $bin"; exit 1; }
done

mkdir -p "$(dirname "$OUT")"
RAW="$(mktemp)"

echo "==> downloading voice-over $FILE_ID"
curl -sSL --fail -A "Mozilla/5.0" \
  -o "$RAW" \
  "https://drive.usercontent.google.com/download?id=${FILE_ID}&export=download&confirm=t"

if head -c 400 "$RAW" | tr -d '\000' | grep -qi "<html\|<HTML"; then
  echo "Drive served an HTML page instead of the audio: check the file's sharing setting"
  exit 1
fi
if [ "$(wc -c < "$RAW")" -lt 50000 ]; then
  echo "download is suspiciously small ($(wc -c < "$RAW") bytes)"
  exit 1
fi

echo "==> normalising to mp3"
ffmpeg -y -loglevel error -i "$RAW" -vn -ac 2 -ar 44100 -c:a libmp3lame -b:a 192k "$OUT"
rm -f "$RAW"

DURATION="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")"
echo "==> voice-over is ${DURATION}s"

# Filtered noise with a fast in and a slow out reads as a whoosh on a cut. If
# this build of ffmpeg has no lavfi noise source, fall back to silence so the
# render still works instead of dying on a missing asset.
echo "==> building the transition whoosh"
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=0.5:c=pink:r=44100:a=0.7" \
  -af "highpass=f=520,lowpass=f=6800,afade=t=in:st=0:d=0.09,afade=t=out:st=0.14:d=0.36" \
  "$WHOOSH" || {
    echo "    whoosh synthesis failed, using silence"
    ffmpeg -y -loglevel error -f lavfi -i "anullsrc=r=44100:cl=stereo" -t 0.5 "$WHOOSH"
  }

PY="$(command -v python3 || command -v python)"
if ! "$PY" -c "import faster_whisper" >/dev/null 2>&1; then
  VENV="$ROOT/.venv-audio"
  if [ ! -x "$VENV/bin/python" ]; then
    echo "==> creating $VENV"
    "$PY" -m venv "$VENV"
  fi
  echo "==> installing faster-whisper"
  "$VENV/bin/pip" install --quiet --upgrade pip >/dev/null
  "$VENV/bin/pip" install --quiet faster-whisper numpy
  PY="$VENV/bin/python"
fi

echo "==> transcribing"
"$PY" "$ROOT/scripts/transcribe.py" "$OUT" "$TIMINGS" "$DURATION"

echo "==> done"
