#!/usr/bin/env bash
# Muat turun klip RAW dari Google Drive (folder dikongsi dengan link),
# buat proxy 1080x1920 H.264 30fps + audio yang dibersihkan untuk Remotion.
# Usage: bash scripts/prepare_media.sh [raw_dir]
set -euo pipefail
RAW=${1:-raw}
mkdir -p "$RAW" public/clips public/audio

declare -A IDS=(
  [IMG_8155]=1Gtyhl_A0rgSJTyeIpiczyakTBLzMsfQR
  [IMG_8156]=1w6hFP602qghNQE1c2N5U9hXmm_e9_mU0
  [IMG_8162]=1jer2WQ6vEKy3Mm2ksM1ssJ9BiSLzfC81
  [IMG_8166]=1-TgMXPLVoEEaP2ifk3Ueu_XqDZfN_rJR
  [IMG_8188]=1h4FbhpeecCvAy0XlbQRQaMda6GVG3cEc
  [IMG_8203]=13N68dZnfPw-yUCWUy_hcmlIdPkwG-V11
  [finale]=13470aj4uv7k8sTI1d8_CKgb57ucgQ6d8
)

for name in "${!IDS[@]}"; do
  f="$RAW/$name.MOV"
  [ -f "$f" ] || curl -sSL --retry 4 -o "$f" "https://drive.usercontent.google.com/download?id=${IDS[$name]}&export=download&confirm=t"
done

for name in IMG_8155 IMG_8156 IMG_8162 IMG_8166 IMG_8188 IMG_8203; do
  # iPhone 4K HEVC (rotated) -> 1080x1920 H.264 (ffmpeg auto-rotates)
  ffmpeg -v error -y -i "$RAW/$name.MOV" -map 0:v:0 -an -vf "scale=1080:1920:flags=lanczos,fps=30" \
    -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -movflags +faststart "public/clips/$name.mp4"
  # speech clean-up: high/low-pass, denoise, compress, loudness -16 LUFS
  ffmpeg -v error -y -i "$RAW/$name.MOV" -map 0:a:0 \
    -af "highpass=f=90,lowpass=f=12000,afftdn=nf=-25,acompressor=threshold=-24dB:ratio=3:attack=10:release=150,loudnorm=I=-16:TP=-1.5:LRA=9" \
    -ar 48000 -ac 2 "public/audio/$name.wav"
done
ffmpeg -v error -y -i "$RAW/finale.MOV" -map 0:v:0 -an -vf "fps=30" -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -movflags +faststart public/clips/finale.mp4
ffmpeg -v error -y -i "$RAW/finale.MOV" -map 0:a:0 -af "loudnorm=I=-15:TP=-1.5" -ar 48000 -ac 2 public/audio/finale.wav
echo "Media ready."
