#!/usr/bin/env bash
# Fetch the voice-over, build the transition whoosh, and write src/timings.json.
#
#   bash scripts/prepare-audio.sh [drive-file-id] [public/voiceover.mp3]
#
# Needs curl and ffmpeg on PATH. Installs faster-whisper into .venv-audio on
# first run (about 500 MB of wheels + model, so it is cached per checkout).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FILE_ID="${1:-1zLqsOXVGCyc43c_gGbPJje5ler9RbfX8}"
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

# Short tones for the notification ting and the pop on each loop box. Same
# fallback as the whoosh: silence rather than a missing asset.
echo "==> building the ting and the pop"
ffmpeg -y -loglevel error -f lavfi -i "sine=frequency=1760:duration=0.6" \
  -af "afade=t=out:st=0.05:d=0.55,volume=0.5" "$ROOT/public/ting.wav" || {
    echo "    ting synthesis failed, using silence"
    ffmpeg -y -loglevel error -f lavfi -i "anullsrc=r=44100:cl=mono" -t 0.6 "$ROOT/public/ting.wav"
  }
ffmpeg -y -loglevel error -f lavfi -i "sine=frequency=520:duration=0.12" \
  -af "afade=t=out:st=0.02:d=0.1,volume=0.6" "$ROOT/public/pop.wav" || {
    echo "    pop synthesis failed, using silence"
    ffmpeg -y -loglevel error -f lavfi -i "anullsrc=r=44100:cl=mono" -t 0.12 "$ROOT/public/pop.wav"
  }

# A quiet lo-fi bed as long as the voice-over: four soft sines of an A chord
# with a slow tremolo for the pad, a thin band of filtered noise for the vinyl
# hiss. It fades in at the head and out under the sign-off; the film's own
# gain curve (src/HabitShort.tsx) drops it out for a second on the tease and
# lifts it through the "why this matters now" montage.
#
# amix halves the signal of every input it mixes by default, which would bury
# the bed, so each stage mixes with normalize=0 and sets its own level: the
# pad sits around a third of full scale, the hiss under it.
echo "==> building the lo-fi bed"
MUSIC="$ROOT/public/music.mp3"
BED_LEN="$(awk -v d="$DURATION" 'BEGIN{printf "%.2f", (d + 1 > 6 ? d + 1 : 6)}')"
BED_FADE="$(awk -v d="$BED_LEN" 'BEGIN{printf "%.2f", (d > 5 ? d - 4 : 0)}')"
ffmpeg -y -loglevel error \
  -f lavfi -i "sine=frequency=110:duration=$BED_LEN" \
  -f lavfi -i "sine=frequency=164.81:duration=$BED_LEN" \
  -f lavfi -i "sine=frequency=220:duration=$BED_LEN" \
  -f lavfi -i "sine=frequency=277.18:duration=$BED_LEN" \
  -f lavfi -i "anoisesrc=d=$BED_LEN:c=pink:r=44100:a=0.3" \
  -filter_complex "[0][1][2][3]amix=inputs=4:normalize=0,volume=0.34,lowpass=f=1400,tremolo=f=0.22:d=0.4[pad];[4]highpass=f=1600,lowpass=f=5200,volume=0.055[air];[pad][air]amix=inputs=2:normalize=0,alimiter=limit=0.9,afade=t=in:st=0:d=3,afade=t=out:st=$BED_FADE:d=4" \
  -ar 44100 -ac 2 -c:a libmp3lame -b:a 128k "$MUSIC" || {
    echo "    bed synthesis failed, using silence"
    ffmpeg -y -loglevel error -f lavfi -i "anullsrc=r=44100:cl=stereo" -t "$BED_LEN" "$MUSIC"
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
