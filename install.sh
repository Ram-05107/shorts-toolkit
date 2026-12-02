#!/usr/bin/env bash
# Shorts Toolkit - one installer for the shorts/video skills and tools.
#
#   ./install.sh              skills + python + node + self-installing bundles
#   ./install.sh --all        the above, plus the 3D engine assets (big download)
#   ./install.sh --skills     only copy the skills into ~/.claude/skills
#   ./install.sh --python     only the python tools (venv in ~/.shorts-toolkit)
#   ./install.sh --node       only the JS packages of this folder
#   ./install.sh --cli        only the bundles that install themselves via npx
#   ./install.sh --assets     only the 3D rigs / furniture / fonts
#   ./install.sh --report     only print what is already on this machine
#
# Env:
#   SKILLS_DIR   where skills are copied        (default ~/.claude/skills)
#   TOOLS_DIR    scratch + python venv          (default ~/.shorts-toolkit)
#
# Safe to re-run: repos are pulled, folders are merged, packages are upgraded.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="${SKILLS_DIR:-$HOME/.claude/skills}"
TOOLS_DIR="${TOOLS_DIR:-$HOME/.shorts-toolkit}"
SRC_DIR="$TOOLS_DIR/src"

DO_SKILLS=0
DO_PYTHON=0
DO_NODE=0
DO_CLI=0
DO_ASSETS=0
DO_REPORT=0

FAILED=()
WARNED=()

say()  { printf '\n==> %s\n' "$*"; }
ok()   { printf '  ok    %s\n' "$*"; }
warn() { printf '  warn  %s\n' "$*"; WARNED+=("$*"); }
fail() { printf '  FAIL  %s\n' "$*"; FAILED+=("$*"); }

usage() {
  sed -n '2,18p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

if [ "$#" -eq 0 ]; then
  set -- --skills --python --node --cli
fi

for arg in "$@"; do
  case "$arg" in
    --all)    DO_SKILLS=1; DO_PYTHON=1; DO_NODE=1; DO_CLI=1; DO_ASSETS=1 ;;
    --skills) DO_SKILLS=1 ;;
    --python) DO_PYTHON=1 ;;
    --node)   DO_NODE=1 ;;
    --cli)    DO_CLI=1 ;;
    --assets) DO_ASSETS=1; DO_SKILLS=1 ;;
    --report) DO_REPORT=1 ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'unknown option: %s\n\n' "$arg"; usage; exit 2 ;;
  esac
done

# ---------------------------------------------------------------- helpers

clone_or_update() {
  local url="$1" dest="$2"
  if [ -d "$dest/.git" ]; then
    if git -C "$dest" pull --ff-only --quiet 2>/dev/null; then
      ok "updated $(basename "$dest")"
    else
      warn "$(basename "$dest"): pull skipped (local changes or offline)"
    fi
  elif git clone --depth 1 --quiet "$url" "$dest" 2>/dev/null; then
    ok "cloned $(basename "$dest")"
  else
    fail "clone failed: $url"
    return 1
  fi
}

# Merge one directory into another, leaving VCS metadata behind.
copy_tree() {
  local from="$1" to="$2"
  [ -d "$from" ] || { fail "missing folder: $from"; return 1; }
  mkdir -p "$to"
  ( cd "$from" && tar -cf - --exclude=.git . ) | ( cd "$to" && tar -xf - )
}

has_chrome() {
  local c
  for c in google-chrome google-chrome-stable chromium chromium-browser; do
    command -v "$c" >/dev/null 2>&1 && return 0
  done
  [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]
}

# ---------------------------------------------------------------- skills

install_skills() {
  if ! command -v git >/dev/null 2>&1; then
    fail "git is required for the skills"
    return
  fi
  mkdir -p "$SKILLS_DIR" "$SRC_DIR"
  say "Skills -> $SKILLS_DIR"

  # 1. fahniazz/claude-shorts-skills - four skills plus the Minecraft renderer.
  if clone_or_update https://github.com/fahniazz/claude-shorts-skills.git \
       "$SRC_DIR/claude-shorts-skills"; then
    local s
    for s in "$SRC_DIR/claude-shorts-skills"/skills/*/; do
      [ -d "$s" ] || continue
      copy_tree "$s" "$SKILLS_DIR/$(basename "$s")" \
        && ok "$(basename "$s")"
    done
    if command -v node >/dev/null 2>&1 \
       && [ -f "$SKILLS_DIR/minecraft-story/scripts/install.mjs" ]; then
      if node "$SKILLS_DIR/minecraft-story/scripts/install.mjs" >/dev/null 2>&1; then
        ok "minecraft-story sub-agents"
      else
        warn "minecraft-story sub-agents: run 'node $SKILLS_DIR/minecraft-story/scripts/install.mjs'"
      fi
    fi
  fi

  # 2. mromidev/claude-animated-shorts - one skill at the repo root.
  #    Installed as claude-animated-shorts, NOT cartoon-3d-short: that name
  #    belongs to the fahniazz skill above and would be overwritten.
  if clone_or_update https://github.com/mromidev/claude-animated-shorts.git \
       "$SRC_DIR/claude-animated-shorts"; then
    copy_tree "$SRC_DIR/claude-animated-shorts" "$SKILLS_DIR/claude-animated-shorts" \
      && ok "claude-animated-shorts (2D characters in a 3D world)"
  fi

  # 3. thuann-vn/claude-3d-animated-shorts - cloned straight into the skills folder.
  if clone_or_update https://github.com/thuann-vn/claude-3d-animated-shorts.git \
       "$SKILLS_DIR/claude-3d-animated-shorts"; then
    ok "claude-3d-animated-shorts (rigged 3D characters)"
  fi

  # 4. kaomei/stickman-video-director - the skill lives one level down.
  if clone_or_update https://github.com/kaomei/stickman-video-director.git \
       "$SRC_DIR/stickman-video-director"; then
    copy_tree "$SRC_DIR/stickman-video-director/skills/directing-stickman-videos" \
              "$SKILLS_DIR/directing-stickman-videos" \
      && ok "directing-stickman-videos (18 styles, model + code engine)"
  fi
}

# ---------------------------------------------------------------- assets

install_assets() {
  local dir="$SKILLS_DIR/claude-3d-animated-shorts"
  say "3D engine assets"
  if [ ! -d "$dir" ]; then
    fail "claude-3d-animated-shorts not installed yet (run --skills first)"
    return
  fi

  if [ -f "$dir/scripts/fetch-assets.sh" ]; then
    if ( cd "$dir" && bash scripts/fetch-assets.sh ); then
      ok "rigs, horse, fonts (not redistributed by the repo)"
    else
      warn "fetch-assets.sh failed: run 'cd $dir && bash scripts/fetch-assets.sh'"
    fi
  fi

  if ! command -v npm >/dev/null 2>&1; then
    warn "npm missing: skip 'cd $dir/engine && npm install'"
    return
  fi
  if [ -d "$dir/engine" ]; then
    if ( cd "$dir/engine" && npm install --no-audit --no-fund >/dev/null 2>&1 ); then
      ok "engine npm dependencies"
    else
      warn "engine npm install failed: run 'cd $dir/engine && npm install'"
    fi
  fi
}

# ---------------------------------------------------------------- python

install_python() {
  say "Python tools -> $TOOLS_DIR/.venv"

  local py=""
  local c
  for c in python3 python; do
    if command -v "$c" >/dev/null 2>&1; then py="$c"; break; fi
  done
  if [ -z "$py" ]; then
    fail "python3 not found"
    return
  fi

  mkdir -p "$TOOLS_DIR"
  if [ ! -x "$TOOLS_DIR/.venv/bin/pip" ]; then
    if ! "$py" -m venv "$TOOLS_DIR/.venv"; then
      fail "venv creation failed (python3-venv installed?)"
      return
    fi
    ok "venv created"
  fi

  local pip="$TOOLS_DIR/.venv/bin/pip"
  "$pip" install --quiet --upgrade pip setuptools wheel >/dev/null 2>&1 \
    || warn "pip self-upgrade failed (continuing)"

  # Each package on its own: piper builds C++ on some platforms and is the
  # one most likely to fail, and that must not take the others down with it.
  local pkg
  for pkg in faster-whisper piper-tts auto-editor moviepy imageio-ffmpeg; do
    if "$pip" install --quiet "$pkg" >/dev/null 2>&1; then
      ok "$pkg"
    else
      fail "pip install $pkg"
    fi
  done

  cat <<EOF

  Voice:  $TOOLS_DIR/.venv/bin/piper -m en_US-lessac-medium -f out.wav
  Word timings: $TOOLS_DIR/.venv/bin/python -m faster_whisper
  Cut silence:  $TOOLS_DIR/.venv/bin/auto-editor in.mp4 --edit audio:threshold=-30dB
EOF
}

# ---------------------------------------------------------------- node

install_node() {
  say "JS toolchain -> $ROOT"
  if ! command -v npm >/dev/null 2>&1; then
    fail "npm not found: install Node 22.19+ from https://nodejs.org"
    return
  fi
  if [ ! -f "$ROOT/package.json" ]; then
    fail "package.json missing next to install.sh"
    return
  fi
  if ( cd "$ROOT" && npm install --no-audit --no-fund >/dev/null 2>&1 ); then
    ok "gsap, three, @react-three/fiber, remotion, @remotion/three, hyperframes"
  else
    fail "npm install in $ROOT (run it by hand to see the error)"
  fi
}

# ---------------------------------------------------------------- npx bundles

install_cli() {
  say "Bundles that install themselves (npx)"
  if ! command -v npx >/dev/null 2>&1; then
    warn "npx not found: install Node 22.19+ first"
    return
  fi

  if npx --yes skills add remotion-dev/skills >/dev/null 2>&1; then
    ok "remotion-dev/skills"
  else
    warn "remotion-dev/skills: run 'npx skills add remotion-dev/skills' (it may ask you to pick)"
  fi

  if npx --yes impeccable install --providers=claude --scope=global >/dev/null 2>&1; then
    ok "impeccable (+ design hook)"
  else
    warn "impeccable: run 'npx impeccable install' and answer its prompts"
  fi

  if npx --yes hyperframes skills update >/dev/null 2>&1; then
    ok "hyperframes core skills"
  else
    warn "hyperframes: run 'npx hyperframes skills update'"
  fi
}

# ---------------------------------------------------------------- report

report_system() {
  say "What is on this machine"
  local b
  for b in git node npm python3 ffmpeg ffprobe blender; do
    if command -v "$b" >/dev/null 2>&1; then
      ok "$b"
    else
      warn "$b missing"
    fi
  done
  if has_chrome; then
    ok "chrome/chromium (Remotion and HyperFrames can render)"
  else
    warn "chrome/chromium missing (Remotion can download its own)"
  fi

  cat <<'EOF'

  install hints
    ffmpeg   macOS: brew install ffmpeg   Debian: sudo apt install ffmpeg   Windows: winget install Gyan.FFmpeg
    blender  macOS: brew install --cask blender   Debian: sudo apt install blender   Windows: winget install BlenderFoundation.Blender
    node     HyperFrames needs 22.19+    https://nodejs.org
    chrome   macOS: brew install --cask google-chrome   Debian: sudo apt install chromium
EOF
}

# ---------------------------------------------------------------- main

[ "$DO_SKILLS" = 1 ] && install_skills
[ "$DO_ASSETS" = 1 ] && install_assets
[ "$DO_PYTHON" = 1 ] && install_python
[ "$DO_NODE"   = 1 ] && install_node
[ "$DO_CLI"    = 1 ] && install_cli
[ "$DO_REPORT" = 1 ] && report_system

say "Summary"
printf '  skills      %s\n' "$SKILLS_DIR"
printf '  python venv %s\n' "$TOOLS_DIR/.venv"
printf '  js packages %s\n' "$ROOT/node_modules"

if [ "${#WARNED[@]}" -gt 0 ]; then
  printf '  %d warning(s), see above\n' "${#WARNED[@]}"
fi

if [ "${#FAILED[@]}" -eq 0 ]; then
  printf '  result      every requested step succeeded\n'
  exit 0
fi

printf '  result      %d step(s) failed:\n' "${#FAILED[@]}"
for f in ${FAILED[@]+"${FAILED[@]}"}; do
  printf '              - %s\n' "$f"
done
exit 1
