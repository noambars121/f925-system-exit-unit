#!/bin/bash

# A script to optimize a raw video file for the web
# Usage: ./optimize-video.sh input.mp4 [output_dir]

INPUT=$1
OUTDIR=${2:-.}
BASENAME=$(basename "$INPUT" | cut -d. -f1)

if [ -z "$INPUT" ]; then
  echo "Usage: $0 <input_video> [output_directory]"
  exit 1
fi

mkdir -p "$OUTDIR"

echo "Optimizing $INPUT..."

# Desktop MP4 (1080p, H.264, CRF 23, faststart)
ffmpeg -i "$INPUT" -vf "scale=1920:-2" -c:v libx264 -profile:v high -level:v 4.0 -crf 23 -preset slow -an -movflags +faststart -y "$OUTDIR/${BASENAME}-desktop.mp4"

# Desktop WebM (1080p, VP9, CRF 30)
ffmpeg -i "$INPUT" -vf "scale=1920:-2" -c:v libvpx-vp9 -crf 30 -b:v 0 -an -y "$OUTDIR/${BASENAME}-desktop.webm"

# Mobile MP4 (720x1280, H.264, CRF 26, faststart)
ffmpeg -i "$INPUT" -vf "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease" -c:v libx264 -profile:v high -level:v 4.0 -crf 26 -preset slow -an -movflags +faststart -y "$OUTDIR/${BASENAME}-mobile.mp4"

# Mobile WebM
ffmpeg -i "$INPUT" -vf "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease" -c:v libvpx-vp9 -crf 34 -b:v 0 -an -y "$OUTDIR/${BASENAME}-mobile.webm"

# Poster Image Desktop
ffmpeg -i "$INPUT" -vframes 1 -q:v 2 -y "$OUTDIR/${BASENAME}-desktop-poster.jpg"

# Poster Image Mobile
ffmpeg -i "$INPUT" -vframes 1 -vf "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease" -q:v 2 -y "$OUTDIR/${BASENAME}-mobile-poster.jpg"

echo "Done! Optimized files saved in $OUTDIR"
