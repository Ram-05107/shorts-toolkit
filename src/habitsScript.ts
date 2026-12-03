import rawTimings from "./timings.json";
import { buildTimeline, splitScript } from "./timeline";
import type { FilmTimeline, Shot, Timings } from "./timeline";

const TIMINGS = rawTimings as unknown as Timings;

// The voice-over, word for word as written in the script. The film is aligned
// to the recording by word count, so keep this in step with what is spoken.
// The four laws and the montage have no narration: their shots take the pause
// the voice-over leaves there, spread evenly over it.
export const NARRATION = [
  "Capek banget nggak sih scroll media sosial, isinya berita negatif terus?",
  "Sekarang jujur ya, menurut kamu media sosialnya yang bikin capek, atau beritanya?",
  "Menurutku, dua-duanya bukan akar masalahnya.",
  "Sini aku kasih tau.",
  "Di buku Atomic Habits... kebiasaannya yang bikin kamu terus balik lagi.",
  "Tapi James Clear kasih empat hukum buat memutus kebiasaan buruk, tinggal dibalik.",
  "James Clear bilang, lingkungan itu sering lebih kuat daripada niat.",
  "Jadi kalau tiap buka HP kamu langsung disambut berita buruk, wajar kalau energi habis.",
  "Ini relevan banget sekarang... informasi yang mau kamu terima.",
  "Jadi balik ke pertanyaan tadi: media sosialnya, beritanya, atau kebiasaanmu yang bikin capek scrolling? Hahaha.",
].join(" ");

const SCRIPT_WORDS = splitScript(NARRATION);

export type ArtName =
  | "tired"
  | "feed"
  | "question"
  | "ab"
  | "cross"
  | "whisper"
  | "book"
  | "loop0"
  | "loop1"
  | "loop2"
  | "loop3"
  | "loop4"
  | "loopback"
  | "fuel"
  | "four"
  | "reverse"
  | "eyeoff"
  | "folder"
  | "logout"
  | "toggle"
  | "bell"
  | "calm"
  | "padlock"
  | "door"
  | "sad"
  | "clock"
  | "env"
  | "split"
  | "battery"
  | "news"
  | "algo"
  | "alert"
  | "choose"
  | "recap"
  | "answer"
  | "comment";

export type SfxName = "whoosh" | "pop" | "ting";

export type HabitShotDef = {
  /** Words of NARRATION that open this shot. Left out, the shot is spread over the gap before the next cue. */
  cue?: string;
  art: ArtName;
  kicker: string;
  /** Story beat, 1 to 8 as in the script. A whoosh lands where it changes. */
  group: number;
  /** A sound on the shot itself, instead of the automatic cut whoosh. */
  sfx?: SfxName;
  sfxDelay?: number;
};

export type HabitShot = Shot<HabitShotDef>;
export type HabitTimeline = FilmTimeline<HabitShotDef>;

// Shots in order, following the script's eight beats.
const SHOTS: HabitShotDef[] = [
  // 1. Hook
  { cue: "Capek banget nggak sih", art: "tired", kicker: "CAPEK SCROLL BERITA NEGATIF?", group: 1, sfx: "ting", sfxDelay: 30 },
  { cue: "scroll media sosial", art: "feed", kicker: "ISINYA NEGATIF TERUS", group: 1 },
  { cue: "Sekarang jujur ya", art: "question", kicker: "JUJUR: YANG BIKIN CAPEK?", group: 1 },
  { cue: "atau beritanya", art: "ab", kicker: "A: MEDIA SOSIAL / B: BERITA", group: 1 },
  // 2. Tease
  { cue: "dua-duanya bukan akar masalahnya", art: "cross", kicker: "DUA-DUANYA BUKAN AKAR MASALAHNYA", group: 2 },
  { cue: "Sini aku kasih tau", art: "whisper", kicker: "SINI AKU KASIH TAU", group: 2 },
  // 3. The four stages of the habit loop
  { cue: "Di buku Atomic Habits", art: "book", kicker: "ATOMIC HABITS, JAMES CLEAR", group: 3 },
  { cue: "kebiasaannya yang bikin", art: "loop0", kicker: "4 TAHAP KEBIASAAN", group: 3 },
  { art: "loop1", kicker: "1. PEMICU: GABUT", group: 3, sfx: "pop" },
  { art: "loop2", kicker: "2. KEINGINAN: NGISI WAKTU", group: 3, sfx: "pop" },
  { art: "loop3", kicker: "3. TINDAKAN: BUKA APLIKASI", group: 3, sfx: "pop" },
  { art: "loop4", kicker: "4. HADIAH: SENSASI \u201cAKU UPDATE\u201d", group: 3, sfx: "pop" },
  { cue: "terus balik lagi", art: "loopback", kicker: "TERUS BALIK LAGI", group: 3 },
  { art: "fuel", kicker: "BERITA = BAHAN BAKAR. KEBIASAAN = MESINNYA.", group: 3 },
  // 4. Turn
  { cue: "empat hukum", art: "four", kicker: "4 HUKUM, TINGGAL DIBALIK", group: 4 },
  { cue: "Tinggal dibalik", art: "reverse", kicker: "TINGGAL DIBALIK", group: 4 },
  // 5. The four laws, about seven seconds each
  { art: "eyeoff", kicker: "1. BIKIN GAK TERLIHAT", group: 5, sfx: "whoosh" },
  { art: "folder", kicker: "GESER KE FOLDER PALING BELAKANG", group: 5 },
  { art: "logout", kicker: "TERUS LOGOUT", group: 5 },
  { art: "toggle", kicker: "2. BIKIN GAK MENARIK", group: 5, sfx: "whoosh" },
  { art: "bell", kicker: "NOTIFIKASI: MATI", group: 5 },
  { art: "calm", kicker: "KAMU NGGAK HARUS TAHU SEMUANYA DETIK INI JUGA", group: 5 },
  { art: "padlock", kicker: "3. BIKIN AKSESNYA SULIT", group: 5, sfx: "whoosh" },
  { art: "door", kicker: "TARUH HP DI LUAR KAMAR", group: 5 },
  { art: "sad", kicker: "4. BIKIN GAK MEMUASKAN", group: 5, sfx: "whoosh" },
  { art: "clock", kicker: "BATAS WAKTU TERCAPAI", group: 5 },
  // 6. Environment
  { cue: "lingkungan itu sering", art: "env", kicker: "LINGKUNGAN > NIAT", group: 6 },
  { cue: "tiap buka HP", art: "split", kicker: "HP PENUH NOTIFIKASI VS HP BERSIH", group: 6 },
  { cue: "energi habis", art: "battery", kicker: "ENERGI HABIS", group: 6 },
  // 7. Why it matters now
  { cue: "Ini relevan banget", art: "news", kicker: "INI RELEVAN BANGET SEKARANG", group: 7 },
  { art: "algo", kicker: "ALGORITMA DIRANCANG BIAR GAK BERHENTI SCROLLING", group: 7 },
  { art: "alert", kicker: "BERITA BURUK LEBIH CEPAT MENARIK PERHATIAN", group: 7 },
  { art: "choose", kicker: "PILIH KAPAN & SEBERAPA BANYAK", group: 7 },
  { cue: "informasi yang mau", art: "calm", kicker: "SANTAI. HP BERSIH.", group: 7 },
  // 8. Close
  { cue: "Jadi balik ke pertanyaan", art: "recap", kicker: "A / B / C", group: 8 },
  { cue: "kebiasaanmu yang bikin", art: "answer", kicker: "ATOMIC HABITS", group: 8 },
  { cue: "Hahaha", art: "comment", kicker: "JAWAB DI KOMEN", group: 8 },
];

export const TIMELINE: HabitTimeline = buildTimeline(SCRIPT_WORDS, SHOTS, TIMINGS);

export type SoundEvent = { startFrame: number; file: string; volume: number };

// Where the lo-fi bed steps aside and where it comes back: it drops out for a
// second as the tease lands, lifts through the "why this matters now" montage,
// and lets go under the sign-off. The frames are read off the timeline, so
// re-timing the voice-over moves the music with it.
const firstInGroup = (group: number): number =>
  TIMELINE.scenes.find((scene) => scene.group === group)?.startFrame ?? 0;

export type MusicCues = {
  duckStart: number;
  swellStart: number;
  settleStart: number;
};

export const MUSIC_CUES: MusicCues = {
  duckStart: firstInGroup(2),
  swellStart: firstInGroup(7),
  settleStart: firstInGroup(8),
};

const SFX_FILE: Record<SfxName, string> = {
  whoosh: "whoosh.wav",
  pop: "pop.wav",
  ting: "ting.wav",
};

const SFX_VOLUME: Record<SfxName, number> = { whoosh: 0.42, pop: 0.3, ting: 0.45 };

// A whoosh wherever the story moves to a new beat, plus whatever a shot asks
// for on top: the notification ting, a pop as each box of the loop lands, a
// swoosh as each law comes up.
export const SOUNDS: SoundEvent[] = TIMELINE.scenes.flatMap((scene, i) => {
  const events: SoundEvent[] = [];
  const previous = TIMELINE.scenes[i - 1];
  if (previous && previous.group !== scene.group && !scene.sfx) {
    events.push({
      startFrame: Math.max(0, scene.startFrame - 5),
      file: SFX_FILE.whoosh,
      volume: SFX_VOLUME.whoosh,
    });
  }
  if (scene.sfx) {
    events.push({
      startFrame: scene.startFrame + (scene.sfxDelay ?? 0),
      file: SFX_FILE[scene.sfx],
      volume: SFX_VOLUME[scene.sfx],
    });
  }
  return events;
});
