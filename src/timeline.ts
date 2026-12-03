/** The timing machinery both films share.
 *
 * scripts/transcribe.py writes word-level timings for the voice-over; this maps
 * the written narration onto them by position, cuts every shot at its cue word
 * and lays the captions down a couple of words at a time. A misheard word
 * therefore shifts the pacing a little instead of dropping a shot onto the
 * wrong sentence.
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Word-level timings written by scripts/transcribe.py. */
export type SpokenWord = { text: string; start: number; end: number };
export type Timings = { duration: number; words: SpokenWord[] };

export type Caption = { text: string; startFrame: number; endFrame: number };

export type ShotDef = { cue?: string };
export type Shot<D extends ShotDef> = D & { startFrame: number; endFrame: number };

export type FilmTimeline<D extends ShotDef> = {
  durationInFrames: number;
  scenes: Shot<D>[];
  captions: Caption[];
  hasAudio: boolean;
};

export type BuildOptions = {
  fps?: number;
  /** Words per caption card. */
  captionWords?: number;
  /** Seconds of picture kept after the last spoken word. */
  tail?: number;
};

const norm = (word: string) => word.toLowerCase().replace(/[^a-z0-9]/g, "");

export function splitScript(narration: string): string[] {
  return narration.split(/\s+/).filter((word) => word.length > 0);
}

function findCue(words: string[], cue: string, from: number): number {
  const parts = cue.trim().split(/\s+/).map(norm).filter(Boolean);
  if (parts.length === 0) return -1;
  for (let i = from; i <= words.length - parts.length; i++) {
    let hit = true;
    for (let j = 0; j < parts.length; j++) {
      if (words[i + j] !== parts[j]) {
        hit = false;
        break;
      }
    }
    if (hit) return i;
  }
  return -1;
}

// Map every word of the script onto the transcript by position, so the film
// keeps its shape even when whisper hears a few words more or fewer than were
// spoken.
function alignWords(script: string[], spoken: SpokenWord[]): { starts: number[]; ends: number[] } {
  const n = script.length;
  if (spoken.length === 0) {
    const total = 100;
    const step = total / n;
    return {
      starts: script.map((_, i) => i * step),
      ends: script.map((_, i) => (i + 1) * step),
    };
  }
  const m = spoken.length;
  const at = (i: number) => spoken[Math.min(m - 1, Math.floor((i * m) / n))];
  return {
    starts: script.map((_, i) => at(i).start),
    ends: script.map((_, i) => at(i).end),
  };
}

export function buildTimeline<D extends ShotDef>(
  script: string[],
  defs: D[],
  timings: Timings,
  options: BuildOptions = {},
): FilmTimeline<D> {
  const { fps = FPS, captionWords = 2, tail = 1.2 } = options;

  const { starts, ends } = alignWords(script, timings.words);
  const hasAudio = timings.words.length > 0;

  const spokenEnd = hasAudio ? timings.words[timings.words.length - 1].end : 0;
  const lastEnd = Math.max(spokenEnd, ends[ends.length - 1], timings.duration || 0);
  const durationInFrames = Math.max(fps * 8, Math.ceil((lastEnd + tail) * fps));

  // A shot with a cue is pinned to the word it is cued on. The others are
  // spread evenly over the time between their neighbours, so a stretch with no
  // narration (a montage, say) still gets its shots instead of stacking them.
  const words = script.map(norm);
  const known: (number | undefined)[] = [];
  let cursor = 0;
  defs.forEach((def, i) => {
    const hit = def.cue ? findCue(words, def.cue, cursor) : -1;
    if (hit >= 0) cursor = hit + 1;
    if (i === 0) known.push(0);
    else known.push(hit >= 0 ? Math.round(starts[hit] * fps) : undefined);
  });
  known.push(durationInFrames);

  let anchor = 0;
  for (let b = 1; b < known.length; b++) {
    const end = known[b];
    if (end === undefined) continue;
    const begin = known[anchor] as number;
    for (let j = anchor + 1; j < b; j++) {
      known[j] = Math.round(begin + ((end - begin) * (j - anchor)) / (b - anchor));
    }
    anchor = b;
  }
  const sceneStarts = known.slice(0, defs.length) as number[];

  const scenes: Shot<D>[] = defs.map((def, i) => {
    const startFrame = Math.min(sceneStarts[i], Math.max(0, durationInFrames - 20));
    const next = i + 1 < defs.length ? sceneStarts[i + 1] : durationInFrames;
    return {
      ...def,
      startFrame,
      endFrame: Math.max(startFrame + 1, Math.min(next, durationInFrames)),
    };
  });

  const captions: Caption[] = [];
  for (let i = 0; i < script.length; i += captionWords) {
    const last = Math.min(script.length - 1, i + captionWords - 1);
    const startFrame = Math.round(starts[i] * fps);
    const endFrame = Math.max(startFrame + 6, Math.round(ends[last] * fps));
    captions.push({
      text: script.slice(i, last + 1).join(" "),
      startFrame,
      endFrame,
    });
  }

  return { durationInFrames, scenes, captions, hasAudio };
}
