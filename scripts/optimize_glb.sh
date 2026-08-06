#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -lt 2 ]; then echo "Usage: $0 input.glb output.glb"; exit 1; fi
INPUT="$1"; OUTPUT="$2"
# Requires gltf-transform: npm install -g @gltf-transform/cli
# Review visual quality after each step; these are starting values, not universal defaults.
gltf-transform optimize "$INPUT" "$OUTPUT" \
  --compress meshopt \
  --texture-compress webp \
  --texture-size 2048 \
  --simplify-error 0.0005
