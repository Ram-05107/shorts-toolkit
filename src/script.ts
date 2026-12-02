import rawTimings from "./timings.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Word-level timings written by scripts/transcribe.py. */
export type SpokenWord = { text: string; start: number; end: number };
type Timings = { duration: number; words: SpokenWord[] };

const TIMINGS = rawTimings as unknown as Timings;

// The narration, verbatim. Captions and shot anchors are both derived from
// this string, so editing it here re-times the whole film.
export const NARRATION = [
  "Gue kasih tau satu hal: dinosaurus itu ga musnah semua.",
  "Satu di antaranya mungkin lagi nangkring di depan rumah lu.",
  "Tapi buat ngerti ini, kita harus mulai dari hari paling sial di sejarah bumi.",
  "66 juta tahun lalu, asteroid segede gunung nabrak bumi.",
  "Tapi ilmuwan baru ngeh tahun 1980.",
  "Dua orang, bapak dan anak, Luis dan Walter Alvarez, nemu lapisan tanah tipis yang penuh iridium, logam yang langka di bumi tapi banyak di asteroid.",
  "Masalahnya, ga ada yang percaya.",
  "Soalnya kawahnya ga ketemu.",
  "Nah, plot twist-nya: kawahnya sebenernya udah kecatat dari tahun 70-an.",
  "Perusahaan minyak lagi survei di Yucatán dan nemu struktur bundar raksasa di bawah tanah.",
  "Baru awal 90-an semua nyambung: itu kawah Chicxulub, lebarnya sekitar 180 kilometer.",
  "Dampaknya bikin sekitar tiga perempat spesies hilang.",
  "Tapi perhatiin kata-kata gue.",
  "Yang musnah itu dinosaurus NON-burung.",
  "Terus siapa yang lolos?",
  "Petunjuknya udah ketemu dari tahun 1861.",
  "Di Jerman, orang nemu fosil Archaeopteryx.",
  "Setengah reptil, setengah burung.",
  "Itu cuma dua tahun setelah buku Darwin terbit, dan ilmuwan bernama Thomas Huxley langsung bilang: burung itu keturunan dinosaurus.",
  "Tapi waktu itu masih tebakan.",
  "Bukti telaknya baru muncul tahun 1996.",
  "Di Tiongkok, ditemuin Sinosauropteryx, dinosaurus pelari kecil yang badannya diselimuti bulu halus.",
  "Sejak itu fosil dinosaurus berbulu nemu terus.",
  "Dinosaurus yang kita bayangin bersisik semua?",
  "Ternyata banyak yang berbulu.",
  "Tapi ada satu temuan lagi yang bikin gue merinding.",
  "Tahun 2007, peneliti Mary Schweitzer berhasil ngambil protein dari tulang T-Rex umur 68 juta tahun.",
  "Pas dibandingin sama hewan modern, yang paling mirip?",
  "Ayam.",
  "Serius, ayam.",
  "Sekarang pertanyaannya: kenapa cuma burung yang selamat?",
  "Burung kecil, bisa terbang jauh nyari makan, dan yang paling penting, paruhnya tanpa gigi.",
  "Para peneliti menduga itu bikin mereka bisa makan biji-bijian yang masih ada pas dunia gelap dan tumbuhan mati.",
  "Dinosaurus lain butuh daging dan daun, dan itu habis.",
  "Jadi, benarkah dinosaurus musnah sepenuhnya?",
  "Engga.",
  "Yang punah cuma yang non-burung.",
  "Sisanya ada lebih dari 10 ribu spesies, dan lagi terbang di atas kepala lu.",
  "Menurut lu, burung apa yang paling serem segede T-Rex?",
  "Komen di bawah.",
].join(" ");

export const SCRIPT_WORDS = NARRATION.split(/\s+/).filter((w) => w.length > 0);

export type IconName =
  | "teeth"
  | "window"
  | "meteor"
  | "impact"
  | "book"
  | "strata"
  | "element"
  | "silhouettes"
  | "crater"
  | "map"
  | "bird"
  | "feather"
  | "egg"
  | "runner"
  | "bone"
  | "chicken"
  | "seed"
  | "flock";

export type SceneDef = {
  /** Words of NARRATION that open this shot. */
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

// 44 shots, roughly one every 2-3 seconds. Cues are matched against our own
// narration, never against the transcript, so a bad transcription only shifts
// the pacing slightly instead of dropping a shot onto the wrong sentence.
const SCENES: SceneDef[] = [
  { cue: "Gue kasih tau", icon: "teeth", kicker: "DINOSAURUS BELUM MUSNAH", stick: true },
  { cue: "nangkring", icon: "window", kicker: "DI DEPAN RUMAH LU" },
  { cue: "hari paling sial", icon: "meteor", kicker: "HARI PALING SIAL DI BUMI" },
  { cue: "asteroid segede", icon: "impact", kicker: "ASTEROID SEGEDE GUNUNG" },
  { cue: "baru ngeh", icon: "book", kicker: "BARU KETAHUAN 1980" },
  { cue: "Dua orang", icon: "strata", kicker: "ALVAREZ, BAPAK & ANAK" },
  { cue: "iridium", icon: "element", kicker: "IRIDIUM" },
  { cue: "ga ada yang percaya", icon: "silhouettes", kicker: "GA ADA YANG PERCAYA" },
  { cue: "kawahnya ga ketemu", icon: "crater", kicker: "KAWAHNYA GA KETEMU" },
  { cue: "plot", icon: "map", kicker: "PLOT TWIST" },
  { cue: "Perusahaan minyak", icon: "map", kicker: "SURVEI MINYAK, 70-AN" },
  { cue: "Yucatán", icon: "map", kicker: "YUCATÁN, MEKSIKO" },
  { cue: "Chicxulub", icon: "crater", kicker: "KAWAH CHICXULUB" },
  { cue: "180 kilometer", icon: "crater", kicker: "180 KILOMETER" },
  { cue: "tiga perempat", icon: "silhouettes", kicker: "3/4 SPESIES HILANG" },
  { cue: "perhatiin kata-kata", icon: "teeth", kicker: "PERHATIIN" },
  { cue: "NON-burung", icon: "teeth", kicker: "YANG MUSNAH: NON-BURUNG" },
  { cue: "siapa yang lolos", icon: "bird", kicker: "SIAPA YANG LOLOS?" },
  { cue: "1861", icon: "feather", kicker: "PETUNJUK, 1861" },
  { cue: "Di Jerman", icon: "feather", kicker: "ARCHAEOPTERYX" },
  { cue: "Setengah reptil", icon: "feather", kicker: "SETENGAH REPTIL, SETENGAH BURUNG" },
  { cue: "buku Darwin", icon: "book", kicker: "DUA TAHUN SETELAH DARWIN" },
  { cue: "Huxley", icon: "book", kicker: "THOMAS HUXLEY" },
  { cue: "masih tebakan", icon: "egg", kicker: "BARU SEBATAS TEBAKAN" },
  { cue: "1996", icon: "feather", kicker: "1996" },
  { cue: "Tiongkok", icon: "map", kicker: "TIONGKOK" },
  { cue: "Sinosauropteryx", icon: "runner", kicker: "SINOSAUROPTERYX" },
  { cue: "berbulu nemu terus", icon: "feather", kicker: "FOSIL BERBULU TERUS NEMU" },
  { cue: "bersisik semua", icon: "teeth", kicker: "BERSISIK SEMUA? SALAH" },
  { cue: "merinding", icon: "teeth", kicker: "SATU TEMUAN LAGI" },
  { cue: "2007", icon: "bone", kicker: "2007" },
  { cue: "Mary Schweitzer", icon: "bone", kicker: "MARY SCHWEITZER" },
  { cue: "68 juta", icon: "bone", kicker: "TULANG T-REX, 68 JUTA TAHUN" },
  { cue: "paling mirip", icon: "chicken", kicker: "PALING MIRIP?" },
  { cue: "Serius", icon: "chicken", kicker: "AYAM." },
  { cue: "kenapa cuma burung", icon: "bird", kicker: "KENAPA CUMA BURUNG?" },
  { cue: "paruhnya tanpa gigi", icon: "chicken", kicker: "PARUH TANPA GIGI" },
  { cue: "biji-bijian", icon: "seed", kicker: "BIJI-BIJIAN" },
  { cue: "daging dan daun", icon: "teeth", kicker: "DAGING & DAUN HABIS" },
  { cue: "benarkah", icon: "egg", kicker: "JADI, BENARKAH?" },
  { cue: "Engga", icon: "egg", kicker: "ENGGA." },
  { cue: "Sisanya", icon: "flock", kicker: "10.000+ SPESIES MASIH HIDUP" },
  { cue: "Menurut lu", icon: "window", kicker: "BURUNG APA YANG PALING SEREM?" },
  { cue: "Komen di bawah", icon: "bird", kicker: "KOMEN DI BAWAH", stick: true },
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
// keeps its shape even when whisper hears a few words more or fewer than were
// spoken.
function alignWords(spoken: SpokenWord[]): { starts: number[]; ends: number[] } {
  const n = SCRIPT_WORDS.length;
  if (spoken.length === 0) {
    const total = 100;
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
