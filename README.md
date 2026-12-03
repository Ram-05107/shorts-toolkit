# Shorts Toolkit

Kit instalasi untuk semua skill dan tool yang kamu minta. Satu perintah, semuanya
masuk ke tempatnya.

Semua yang bisa diotomasi ada di `install.sh`. Yang tidak bisa diotomasi
(binary besar seperti Blender, atau FFmpeg sistem) **dideteksi** dan dikasih
perintah instalasinya, bukan diam-diam dilewati.

## Pakai

Butuh: `git`, Node 22.19+, Python 3.

```bash
git clone <repo-ini> shorts-toolkit
cd shorts-toolkit
bash install.sh          # pakai "bash", file belum tentu executable
# atau: chmod +x install.sh && ./install.sh
```

Mau semuanya termasuk aset 3D yang besar sekalian: `bash install.sh --all`.

Hasilnya:

| Lokasi | Isi |
| --- | --- |
| `~/.claude/skills/` | 7 folder skill, siap dibaca agent |
| `~/.shorts-toolkit/.venv/` | faster-whisper, piper-tts, auto-editor, moviepy |
| `node_modules/` (folder ini) | gsap, three, @react-three/fiber, remotion, @remotion/three, hyperframes |

Flag: `--skills`, `--python`, `--node`, `--cli`, `--assets`, `--report`, `--all`.
Tanpa flag = skills + python + node + cli. `--assets` mengunduh rig 3D dan
furniture (ratusan MB), jadi dipisah.

Skrip aman diulang: repo di-pull, folder digabung, paket di-upgrade.

## SKILL

| Sumber | Yang masuk | Hasil |
| --- | --- | --- |
| [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills) | clone + copy `skills/*` | `cartoon-3d-short`, `captions`, `minecraft-shorts`, `minecraft-story` |
| [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | clone + copy root | `claude-animated-shorts` |
| [thuann-vn/claude-3d-animated-shorts](https://github.com/thuann-vn/claude-3d-animated-shorts) | clone langsung | `claude-3d-animated-shorts` |
| [kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director) | clone + copy subfolder | `directing-stickman-videos` |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | `npx skills add remotion-dev/skills` | 13 skill Remotion |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `npx impeccable install` | skill desain + design hook |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | `npx hyperframes skills update` | 9 skill HyperFrames |

### Satu jebakan yang sudah ditangani

`fahniazz` dan `mromidev` sama-sama memakai nama folder `cartoon-3d-short`.
Kalau diikuti instruksi README masing-masing, yang kedua menimpa yang pertama.
`install.sh` memasang versi `mromidev` sebagai **`claude-animated-shorts`**,
jadi keduanya hidup berdampingan.

`minecraft-story` butuh langkah tambahan (sub-agents) — skrip menjalankannya,
atau manual: `node ~/.claude/skills/minecraft-story/scripts/install.mjs`.

`claude-3d-animated-shorts` butuh aset yang tidak ikut di repo (rig Xbot,
horse, font). Jalankan `./install.sh --assets`.

## TOOL

| Repo | Jenis | Dipasang sebagai |
| --- | --- | --- |
| [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) | binary sistem | **tidak** diotomasi — lihat hint di akhir skrip |
| [blender/blender](https://github.com/blender/blender) | aplikasi ~400 MB | **tidak** diotomasi — `brew install --cask blender` |
| [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper) | pip | `faster-whisper` di venv |
| [OHF-Voice/piper1-gpl](https://github.com/OHF-Voice/piper1-gpl) | pip | `piper-tts` di venv (TTS lokal) |
| [WyattBlue/auto-editor](https://github.com/WyattBlue/auto-editor) | pip | `auto-editor` di venv (potong sepi) |
| [Zulko/moviepy](https://github.com/Zulko/moviepy) | pip | `moviepy` di venv |
| [greensock/GSAP](https://github.com/greensock/GSAP) | npm | `gsap` di `node_modules` |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | npm | `three` di `node_modules` |
| [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | npm | `remotion`, `@remotion/cli`, `@remotion/three` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | npm | `hyperframes` |
| [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | MCP server | `.mcp.json` di folder ini |
| [WordPress/openverse](https://github.com/WordPress/openverse) | API | tidak perlu install — pakai `api.openverse.org` |

### chrome-devtools-mcp

`.mcp.json` sudah disiapkan. Di Claude Code, setujui server `chrome-devtools`
saat pertama dibuka, atau jalankan `claude mcp add chrome-devtools -- npx -y
chrome-devtools-mcp@latest`.

### openverse

Bukan library, ini API pencarian media berlisensi terbuka. Paling gampang
langsung pakai HTTP: `https://api.openverse.org/v1/images/?q=...` (tanpa API key
untuk kuota kecil). Jalankan stack penuh hanya kalau kamu butuh instance sendiri,
dengan Docker dari repo-nya.

## Yang tidak bisa dipasang dari HP

Repo ini ditulis di aplikasi HP, jadi tidak ada terminal. Yang **tidak** bisa
dilakukan di sini: compile, `git clone`, `npm install`, `pip install`.

Karena itu:

1. `install.sh` dijalankan di PC/laptop (macOS/Linux; Windows lewat WSL atau Git Bash).
2. Atau biarkan GitHub Actions yang membuktikannya: workflow
   `.github/workflows/verify-install.yml` menjalankan installer di mesin Linux
   bersih, mengecek ketujuh folder skill benar-benar ada, lalu menyimpan
   hasilnya sebagai artifact `installed-skills` yang bisa kamu unduh dan taruh
   langsung di `~/.claude/skills`.

## Catatan

- **Remotion** bukan open source penuh. Source-available: gratis untuk individu
  dan tim kecil, tapi ada lisensi berbayar untuk perusahaan (3+ karyawan).
  Baca dulu sebelum dipakai komersial.
- **Piper** GPL-3.0. Kalau kamu distribusikan produk yang menautkan Piper,
  produknya ikut GPL.
- **Blender** GPL. **HyperFrames** dan **Impeccable** Apache-2.0, **stickman**
  dan **claude-shorts-skills** MIT.
- Versi paket npm ditulis `latest` supaya tidak pecah karena nomor versi yang
  salah tebak. Untuk produksi, kunci versinya setelah install pertama.
- `fetch-assets.sh` di skill 3D mengunduh aset dari Poly Haven, Kenney dan
  KayKit — semua CC0, tapi besar.


## Render di GitHub

Komposisi utamanya `HabitShort` di `src/` (`DinoShort` tetap ada sebagai
komposisi kedua): 1080x1920, 30 fps, durasi mengikuti voice-over.

Cara kerjanya:

1. `scripts/prepare-audio.sh` mengunduh voice-over dari Google Drive,
   menormalkannya ke `public/voiceover.mp3`, lalu mentranskripsinya dengan
   faster-whisper (word timestamps, bahasa Indonesia) ke `src/timings.json`.
2. `src/script.ts` menyelaraskan naskah yang ditulis tangan dengan kata-kata
   hasil transkrip, jadi caption dan perpindahan scene mengikuti ucapan yang
   sebenarnya. Kalau transkrip kosong, naskah dibagi rata sebagai cadangan.
3. Remotion merender, hasilnya jadi artifact.

Film-nya 44 shot, satu tiap 2-3 detik, dan setiap perpindahan shot dibarengi
whoosh. Whoosh-nya tidak diunduh: `prepare-audio.sh` menyintesisnya dengan
ffmpeg (`anoisesrc` + fade), jadi tidak ada aset pihak ketiga yang perlu
dilisensikan. Begitu juga ting, pop, dan musik latar lo-fi-nya: bed akor A dari
sine dengan tremolo pelan plus hiss pita tipis, panjangnya mengikuti voice-over.
Gain musiknya turun sejenak di bagian bisik-bisik dan naik di montase terakhir
(`src/HabitShort.tsx`). Caption maksimal 2 kata per baris.

Ganti voice-over: `bash scripts/prepare-audio.sh <drive-file-id>`.

Alurnya:

1. Push ke GitHub → workflow **render** jalan otomatis setiap kali `src/` atau
   `scripts/` berubah.
2. Tab **Actions** → run terbaru → unduh artifact `video-DinoShort`.
3. Ulang manual: Actions → **render** → **Run workflow**, isi `composition` dan
   `scale` (`0.5` untuk tes cepat setengah resolusi).

Mengganti naskah: edit `NARRATION` dan `SCENES` di `src/script.ts`. Cue tiap
scene dicocokkan ke naskah itu sendiri, bukan ke transkrip, jadi salah dengar
whisper cuma menggeser pacing sedikit, bukan memindahkan scene ke kalimat lain.

Render lokal:

```bash
npm install
bash scripts/prepare-audio.sh
npm run render      # hasilnya di out/short.mp4
npm run studio      # pratinjau interaktif di browser
```

