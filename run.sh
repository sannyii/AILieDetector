#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-8765}"
HOST="${HOST:-127.0.0.1}"

# 1. Auto-create or self-heal virtual environment (relocation-safe)
if [ ! -x ".venv/bin/python" ] || ! .venv/bin/python -c "import uvicorn, fastapi, google.genai" >/dev/null 2>&1; then
  echo "🔧 Initializing Python virtual environment..."
  rm -rf .venv
  if command -v uv >/dev/null 2>&1; then
    uv venv --python 3.12 .venv
    uv pip install --python .venv/bin/python -r requirements.txt
  else
    python3 -m venv .venv
    .venv/bin/python -m pip install --upgrade pip
    .venv/bin/python -m pip install -r requirements.txt
  fi
fi

# 2. Auto-fetch local MediaPipe WASM & 478-pt FaceLandmarker model if missing
bash scripts/setup_mediapipe.sh

# 3. Copy .env.example -> .env on first boot if .env doesn't exist
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
  echo "📝 Created .env from .env.example (set GEMINI_API_KEY in .env or via the Web UI 'Set API Key ⚙' button)."
fi

echo "🚀 Scrubber AI is running at http://${HOST}:${PORT}"
exec .venv/bin/python -m uvicorn backend.main:app --host "${HOST}" --port "${PORT}"
