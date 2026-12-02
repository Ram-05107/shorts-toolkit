import rawTimings from "./timings.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Word-level timings written by scripts/transcribe.py. */
export type SpokenWord = { text: string; start: number; end: number };
type Timings = { duration: number; words: SpokenWord[] };

const TIMINGS = rawTimings as unknown as Timings;

// The narration, verbatim. Captions and scene anchors are both derived from
// this string, so editing it here re-times the whole film.
export const NARRATION = [
  "Dinosaurus itu belum punah!",
  "Kamu tahu nggak? Dinosaurus sebenarnya nggak punah.",
  "Mereka masih hidup, dan mungkin kamu makan salah satunya tadi pagi.",
  "66 juta tahun lalu, meteor besar menghantam bumi dan memusnahkan sekitar 75% kehidupan.",
  "Tapi satu kelompok dinosaurus berhasil selamat.",
  "Dan keturunan mereka ada di sekitarmu sekarang.",
  "Jawabannya: burung.",
  "Secara ilmiah, burung adalah dinosaurus teropoda, kelompok yang sama dengan T-Rex dan Velociraptor.",
  "Jadi bukan sekadar kerabat jauh, burung itu benar-benar dinosaurus yang masih hidup.",
  "Ada lebih dari 10.000 spesies dinosaurus yang masih terbang di langit hari ini.",
  "Buktinya?",
  "Pertama, tulang garpu pada ayam sama dengan tulang selangka yang menyatu pada dinosaurus teropoda.",
  "Kedua, fosil dinosaurus berbulu ditemukan di Tiongkok, banyak di antaranya punya bulu seperti burung.",
  "Ketiga, lihat kaki ayam: bersisik, bercakar, dan jalannya mirip teropoda.",
  "Mau yang paling mirip dinosaurus? Lihat kasuari, yang juga hidup di Papua, Indonesia.",
  "Tingginya bisa sampai 1,8 meter, cakarnya tajam, dan dijuluki burung paling berbahaya di dunia.",
  "Lalu ada burung unta yang larinya bisa 70 km/jam, mirip dinosaurus pelari cepat.",
  "Dan fakta paling gila: para peneliti pernah mengekstrak protein dari fosil T-Rex, dan hasilnya paling mirip dengan ayam.",
  "Ya, kerabat hidup terdekat T-Rex, secara molekuler, adalah ayam.",
  "Jadi lain kali lihat burung hinggap di jendelamu, ingat: itu dinosaurus.",
  "Follow untuk fakta sains seru lainnya, dan komen: menurutmu burung apa yang paling mirip dinosaurus?",
].join(" ");

export const SCRIPT_WORDS = NARRATION.split(/\s+/).filter((w) => w.length > 0);

export type IconName =
  | "egg"
  | "crack"
  | "drumstick"
  | "meteor"
  | "impact"
  | "bird"
  | "teeth"
  | "feather"
  | "foot"
  | "cassowary"
  | "ostrich"
  | "wishbone"
  | "dna"
  | "window"
  | "flock";

export type SceneDef = {
  /** Words of NARRATION that open this scene. */
  cue: string;
  icon: IconName;
  kicker: string;
  stick?: boolean;
};

export type Scene = SceneDef & { startFrame: number; endFrame: number };
export type Caption = { text: string; startFrame: number; endFrame: number };
export type Timeline = {
  durationInFrames: number;
  scenes: Scene[];
  captions: Caption[];
  hasAudio: boolean;
};

// 20 beats, one per story turn. Cues are matched against our own narration,
// never against the transcript, so a bad transcription only shifts the pacing
// slightly instead of desyncing a scene onto the wrong sentence.
const SCENES: SceneDef[] = [
  { cue: "Dinosaurus itu belum", icon: "crack", kicker: "66 JUTA TAHUN", stick: true },
  { cue: "Kamu tahu nggak", icon: "egg", kicker: "YAKIN?" },
  { cue: "Mereka masih hidup", icon: "drumstick", kicker: "TADI PAGI" },
  { cue: "66 juta", icon: "meteor", kicker: "66 JUTA TAHUN LALU" },
  { cue: "memusnahkan", icon: "impact", kicker: "75% KEHIDUPAN MUSNAH" },
  { cue: "satu kelompok", icon: "crack", kicker: "SATU KELOMPOK SELAMAT", stick: true },
  { cue: "Jawabannya", icon: "bird", kicker: "JAWABANNYA" },
  { cue: "Secara ilmiah", icon: "teeth", kicker: "TEROPODA" },
  { cue: "10.000", icon: "flock", kicker: "10.000 SPESIES" },
  { cue: "Buktinya", icon: "teeth", kicker: "BUKTINYA?" },
  { cue: "Pertama", icon: "wishbone", kicker: "BUKTI 1 · TULANG GARPU" },
  { cue: "Kedua", icon: "feather", kicker: "BUKTI 2 · BULU" },
  { cue: "Ketiga", icon: "foot", kicker: "BUKTI 3 · KAKI" },
  { cue: "Mau yang paling", icon: "cassowary", kicker: "PALING MIRIP" },
  { cue: "Tingginya", icon: "cassowary", kicker: "1,8 METER" },
  { cue: "burung unta", icon: "ostrich", kicker: "70 KM/JAM" },
  { cue: "protein", icon: "dna", kicker: "PROTEIN T-REX" },
  { cue: "kerabat hidup", icon: "bird", kicker: "KERABAT TERDEKAT" },
  { cue: "lain kali", icon: "window", kicker: "INGAT", stick: true },
  { cue: "Follow", icon: "bird", kicker: "KOMEN DI BAWAH", stick: true },
];

const CAPTION_WORDS = 2;

const norm = (word: string) => word.toLowerCase().replace(/[^a-z0-9]/g, "");
const NORM_WORDS = SCRIPT_WORDS.map(norm);

function findCue(cue: string, from: number): number {
  const parts = cue.trim().split(/\s+/).map(norm).filter(Boolean);
  if (parts.length === 0) return -1;
  for (let i = from; i <= NORM_WORDS.length - parts.length; i++) {
    let hit = true;
    for (let j = 0; j < parts.length; j++) {
      if (NORM_WORDS[i + j] !== parts[j]) {
        hit = false;
        break;
      }
    }
    if (hit) return i;
  }
  return -1;
}

// Map every word of the script onto the transcript by position, so the film
// keeps its shape even when whisper hears 3 fewer or 5 more words than spoken.
function alignWords(spoken: SpokenWord[]): { starts: number[]; ends: number[] } {
  const n = SCRIPT_WORDS.length;
  if (spoken.length === 0) {
    const total = 110;
    const step = total / n;
    return {
      starts: SCRIPT_WORDS.map((_, i) => i * step),
      ends: SCRIPT_WORDS.map((_, i) => (i + 1) * step),
    };
  }
  const m = spoken.length;
  const at = (i: number) => spoken[Math.min(m - 1, Math.floor((i * m) / n))];
  return {
    starts: SCRIPT_WORDS.map((_, i) => at(i).start),
    ends: SCRIPT_WORDS.map((_, i) => at(i).end),
  };
}

function build(): Timeline {
  const { starts, ends } = alignWords(TIMINGS.words);
  const hasAudio = TIMINGS.words.length > 0;

  const spokenEnd = hasAudio ? TIMINGS.words[TIMINGS.words.length - 1].end : 0;
  const lastEnd = Math.max(spokenEnd, ends[ends.length - 1], TIMINGS.duration || 0);
  const durationInFrames = Math.max(FPS * 8, Math.ceil((lastEnd + 1.2) * FPS));

  const cueAt: number[] = [];
  let cursor = 0;
  SCENES.forEach((def, i) => {
    let hit = findCue(def.cue, cursor);
    if (hit < 0) {
      hit = Math.min(
        SCRIPT_WORDS.length - 1,
        Math.max(cursor, Math.round((i * SCRIPT_WORDS.length) / SCENES.length)),
      );
    }
    cueAt.push(hit);
    cursor = hit + 1;
  });

  const sceneStarts = cueAt.map((wordIndex, i) =>
    i === 0 ? 0 : Math.round(starts[wordIndex] * FPS),
  );

  const scenes: Scene[] = SCENES.map((def, i) => {
    const startFrame = Math.min(sceneStarts[i], Math.max(0, durationInFrames - 20));
    const next = i + 1 < SCENES.length ? sceneStarts[i + 1] : durationInFrames;
    return {
      ...def,
      startFrame,
      endFrame: Math.max(startFrame + 1, Math.min(next, durationInFrames)),
    };
  });

  const captions: Caption[] = [];
  for (let i = 0; i < SCRIPT_WORDS.length; i += CAPTION_WORDS) {
    const last = Math.min(SCRIPT_WORDS.length - 1, i + CAPTION_WORDS - 1);
    const startFrame = Math.round(starts[i] * FPS);
    const endFrame = Math.max(startFrame + 6, Math.round(ends[last] * FPS));
    captions.push({
      text: SCRIPT_WORDS.slice(i, last + 1).join(" "),
      startFrame,
      endFrame,
    });
  }

  return { durationInFrames, scenes, captions, hasAudio };
}

export const TIMELINE = build();
