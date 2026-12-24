#!/usr/bin/env bash
# Installs HyperFrames, Whisper, Remotion and yt-dlp. Safe to re-run.
# Usage: install.sh [hyperframes] [whisper] [remotion] [yt-dlp]   (default: all)
set -uo pipefail

HYPERFRAMES_VERSION=0.10.68
WHISPER_TAG=v1.9.5
# Revision and checksum that HyperFrames pins for the multilingual "small" model.
MODEL_REV=5359861c739e955e79d9a303bcbc70fb988958b1
MODEL_SHA=1be3a9b2063867b937e64e2ec7483364a79917e157fa98c5d94b5c1fffea987b
REMOTION_DIR="${REMOTION_DIR:-/home/user/remotion-studio}"

TOOLS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOGS="$(mktemp -d)"

install_hyperframes() {
  command -v hyperframes >/dev/null || npm install -g "hyperframes@$HYPERFRAMES_VERSION" || return 1
  hyperframes --version
}

build_whisper() {
  command -v whisper-cli >/dev/null && return 0
  local src
  src="$(mktemp -d)" || return 1
  git clone -q --depth 1 --branch "$WHISPER_TAG" https://github.com/ggml-org/whisper.cpp.git "$src" &&
    cmake -S "$src" -B "$src/build" -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DWHISPER_BUILD_TESTS=OFF &&
    cmake --build "$src/build" -j"$(nproc)" --target whisper-cli &&
    install -m755 "$src/build/bin/whisper-cli" /usr/local/bin/whisper-cli
  local status=$?
  rm -rf "$src"
  return $status
}

fetch_model() {
  local dir="$HOME/.cache/hyperframes/whisper/models"
  local model="$dir/ggml-small.bin"
  [ -f "$model" ] && return 0
  (umask 077 && mkdir -p "$dir") || return 1
  curl -fL --retry 2 -sS -o "$model.part" \
    "https://huggingface.co/ggerganov/whisper.cpp/resolve/$MODEL_REV/ggml-small.bin" &&
    echo "$MODEL_SHA  $model.part" | sha256sum -c - &&
    chmod 600 "$model.part" && mv "$model.part" "$model" && return 0
  rm -f "$model.part"
  return 1
}

install_whisper() {
  fetch_model & local model_pid=$!
  local status=0
  build_whisper || status=1
  wait "$model_pid" || status=1
  return $status
}

install_remotion() {
  if [ ! -e "$REMOTION_DIR" ]; then
    mkdir -p "$(dirname "$REMOTION_DIR")" && cp -r "$TOOLS_DIR/remotion-template" "$REMOTION_DIR" || return 1
  fi
  [ -d "$REMOTION_DIR/node_modules/remotion" ] || (cd "$REMOTION_DIR" && npm ci)
}

install_yt_dlp() {
  command -v yt-dlp >/dev/null || python3 -m pip install "yt-dlp[default]" || return 1
  local config="$HOME/.config/yt-dlp/config"
  mkdir -p "$(dirname "$config")"
  grep -qs -- '--js-runtimes' "$config" || echo '--js-runtimes node' >>"$config"
  yt-dlp --version
}

[ $# -gt 0 ] || set -- hyperframes whisper remotion yt-dlp
for tool in "$@"; do
  case "$tool" in
    hyperframes | whisper | remotion | yt-dlp) ;;
    *) echo "unknown tool: $tool" >&2; exit 2 ;;
  esac
done

declare -A pids
for tool in "$@"; do
  "install_${tool//-/_}" >"$LOGS/$tool.log" 2>&1 &
  pids[$tool]=$!
done

failed=0
for tool in "$@"; do
  if wait "${pids[$tool]}"; then
    echo "OK    $tool"
  else
    failed=1
    echo "FAIL  $tool (log: $LOGS/$tool.log)"
    tail -n 5 "$LOGS/$tool.log"
  fi
done
exit $failed
