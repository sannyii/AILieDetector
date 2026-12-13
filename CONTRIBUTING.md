# Contributing to Scrubber AI

Thank you for your interest in contributing to **Scrubber AI**! We welcome bug reports, signal-processing improvements, UI refinements, and new multimodal evaluation benchmarks.

---

## Development Setup

### Prerequisites

- **Python** `3.10+` (`uv` recommended, standard `venv` + `pip` supported)
- **FFmpeg** (`ffmpeg` and `ffprobe` available in `PATH`)
- **Node.js / npm** (used once during setup by `scripts/setup_mediapipe.sh` to unpack `@mediapipe/tasks-vision` WebAssembly assets locally)
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) (optional if only testing UI playback on the built-in showcase case in `examples/demo_sam_altman/`)

### Running Locally

```bash
git clone https://github.com/sannyii/AILieDetector.git
cd AILieDetector
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_gemini_api_key_here
./run.sh
```

The server starts on `http://127.0.0.1:8765`. For hot-reloading backend changes during development:

```bash
.venv/bin/uvicorn backend.main:app --reload --host 127.0.0.1 --port 8765
```

---

## Architecture Guidelines

1. **Physical Signals vs. LLM Reasoning**
   - Keep physical acoustic measurements (`F0` fundamental pitch in `Hz`, stereo dBFS RMS levels, waveform envelopes, and STFT spectrograms) deterministic inside `backend/audio_dsp.py`. Never hallucinate physical `Hz` or `dB` numbers via an LLM.
   - Keep 60 FPS 3D facial landmark tracking and ARKit blendshape extraction deterministic on the client inside `static/app.js` using MediaPipe `FaceLandmarker`.
   - Use Gemini 4 (`backend/gemini_forensic.py`) strictly for high-FPS multimodal video understanding: speaker diarization, 100% verbatim disfluency transcription (preserving stutters, self-corrections, and restarts), semantic-facial mismatch reasoning, and interactive cross-examination.

2. **Bilingual Parity (`EN` / `中文`)**
   - Every user-facing string in `static/index.html` and `static/app.js` must exist in both `I18N.en` (default) and `I18N.zh`.
   - New fields added to `backend/schemas.py` for narrative output should provide English (`*_en`) and Chinese counterparts so instant client-side language switching continues to work without re-running inference.

3. **Security & Privacy**
   - Never commit `.env` files, real API keys, or user-uploaded video files (`data/`).
   - Remote files uploaded via the Gemini Files API must always be deleted inside a `finally` block once inference finishes.

---

## Submitting Pull Requests

1. Create a feature branch (`git checkout -b feat/your-feature`).
2. Test both English and Chinese UI modes (`🌐 中文` / `🌐 EN`) and verify there are zero browser console errors.
3. Ensure `git status` contains no `.env` secrets or large untracked `.mp4` blobs before opening a PR.
