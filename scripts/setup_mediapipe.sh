#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MP_DIR="${ROOT_DIR}/static/vendor/mediapipe"

if [ -f "${MP_DIR}/vision_bundle.mjs" ] && [ -f "${MP_DIR}/face_landmarker.task" ]; then
  exit 0
fi

echo "📦 Downloading MediaPipe FaceLandmarker WebAssembly runtime & model..."
mkdir -p "${MP_DIR}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

(
  cd "${TMP_DIR}"
  npm pack @mediapipe/tasks-vision@0.10.18 --silent
  tar -xzf mediapipe-tasks-vision-*.tgz
  cp package/vision_bundle.mjs "${MP_DIR}/"
  cp -r package/wasm "${MP_DIR}/"
)

curl -fL "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task" \
  -o "${MP_DIR}/face_landmarker.task"

echo "✅ MediaPipe 478-point FaceLandmarker assets installed locally."
