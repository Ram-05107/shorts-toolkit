"""Transcribe the voice-over and write word-level timings for the composition.

    python transcribe.py <audio> <src/timings.json> <ffprobe-duration-seconds>

The output is what src/script.ts aligns the captions and scene anchors against.
"""
import json
import sys

from faster_whisper import WhisperModel

MODEL = "small"
LANGUAGE = "id"


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2

    audio_path, out_path = sys.argv[1], sys.argv[2]
    duration = float(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] else 0.0

    model = WhisperModel(MODEL, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio_path,
        language=LANGUAGE,
        word_timestamps=True,
        vad_filter=True,
        beam_size=1,
    )

    words = []
    for segment in segments:
        for word in segment.words or []:
            text = word.word.strip()
            if not text:
                continue
            words.append(
                {"text": text, "start": round(word.start, 3), "end": round(word.end, 3)}
            )

    if words and duration <= 0:
        duration = words[-1]["end"]

    with open(out_path, "w", encoding="utf-8") as handle:
        json.dump({"duration": round(duration, 3), "words": words}, handle, ensure_ascii=False)

    print(
        f"transcribed {len(words)} words in {duration:.1f}s "
        f"(language={getattr(info, 'language', LANGUAGE)})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
