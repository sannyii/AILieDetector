# Scrubber AI — Multimodal Video Lie Detector & Micro-Expression Workstation

<p align="center">
  <strong>Second-by-second multimodal behavioral, vocal-pitch &amp; facial micro-expression analyzer with automatic 0.5× slow-motion slip replay.</strong>
</p>

<p align="center">
  <a href="./README.md"><strong>English</strong></a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white" alt="Python 3.10+" />
  <img src="https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Gemini_4-Multimodal_Interactions_API-8E75B2?logo=google&logoColor=white" alt="Gemini 4" />
  <img src="https://img.shields.io/badge/MediaPipe-478pt_3D_FaceMesh-00B0FF" alt="MediaPipe FaceLandmarker" />
  <img src="https://img.shields.io/badge/License-MIT-2ee59d" alt="MIT License" />
</p>

<p align="center">
  <img src="./docs/assets/scrubber-workstation-preview.png" alt="Scrubber AI Broadcast Forensic Workstation" width="100%" />
</p>

---

## Overview

Inspired by broadcast-grade forensic NLE scrubbers (such as `@HoodieFade_`'s viral Senate hearing breakdown), **Scrubber AI** turns any interview, congressional hearing, deposition, or webcam statement into a **multi-track behavioral & acoustic polygraph timeline**.

Drop in any video (`.mp4`, `.mov`, `.webm`, `.mkv`) or record live from your webcam. Scrubber AI fuses **three independent engines**—deterministic **20Hz acoustic DSP**, **60FPS 3D facial micro-expression tracking**, and **Gemini 4 high-FPS multimodal reasoning**—and **automatically rewinds and plays back every verbal or facial slip in `0.5×` slow-motion**.

> **Instant Zero-Key Demo Included:** Cloning and launching Scrubber AI boots directly into a pre-analyzed **Senate Hearing ("The Money Question")** showcase case so you can explore the full 60FPS Face Mesh, 20Hz pitch/spectrum tracks, and `0.5×` Auto Slow-Mo Rewind immediately—even before entering a `GEMINI_API_KEY`.

---

## Key Features

### 1. Deterministic 20Hz Acoustic & Spectral DSP (`backend/audio_dsp.py`)
- **Fundamental Vocal Pitch $F_0$ (`Hz`)**: Band-limited normalized autocorrelation with parabolic peak interpolation measures true vocal pitch every `50ms` (`20Hz`), computing each speaker's personal neutral baseline and live pitch excursions (e.g., `+13 vs his 124 Hz`).
- **Stereo VU Telemetry & Prosody Metrics**: Live `L/R` dBFS segmented LED meters, rolling speech rate (`words/s` or `chars/s`), cumulative **Self-Corrections**, **Restarts**, **Answer Delay (`s`)**, and a composite `0–100` **Stress Index**.
- **Broadcast Waveform & STFT Spectrogram**: High-DPI speaker-diarized `WAVEFORM` track and a real Short-Time Fourier Transform (`60–4600 Hz`) Magma spectrogram overlaid with the cyan $F_0$ pitch contour (`SPECTRUM + pitch`).

### 2. 60FPS 3D Facial Micro-Expression Cam (`static/app.js` + MediaPipe WASM)
- **Robotic Auto-Zoom (`3.1× → 4.2×`)**: Locks onto the active speaker on the `PROGRAM` monitor and renders a stabilized close-up crop in `FACE CAM`, automatically pushing in from `3.1×` to `4.2×` with a forensic scanline during `0.5×` slow-motion slip replays.
- **478-Point Face Mesh & 52 ARKit Blendshapes**: Runs 100% locally in WebAssembly (zero external CDN calls after setup), tracking eyebrow flashes (`AU1+AU2` lift vectors), upper-eyelid widening (`AU5`), golden iris/pupil rings, lip compression (`AU24`), and asymmetrical masking smiles (`AU12`).

### 3. Gemini 4 High-FPS Verbatim Forensic Engine (`backend/gemini_forensic.py`)
- **Zero-Cleanup Verbatim Transcription**: Built on the official `google-genai` Interactions API (`gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon`) with up to **4 FPS video frame sampling**. Preserves every stutter, mid-sentence abort (`"I make... no"`), repeated start (`"I, I'm"`), and hesitation filler.
- **Structured Forensic Report & Interactive Cross-Examination**: Outputs calibrated deception-risk and credibility scores, baseline vs. high-stakes behavioral comparisons, timestamped slip cards, and an interactive **AI Interrogator Q&A** grounded on the extracted timeline.
- ** Automatic Remote Cleanup**: Temporary media uploaded to the Gemini Files API is automatically deleted in a `finally` block immediately after analysis.

### 4. Auto `0.5×` Slow-Mo Slip Rewind Director
- Whenever playback crosses a flagged deception slip (verbal abort, onset stutter, brow flash, masking smile, or vocal pitch spike), Scrubber AI **automatically rewinds to the slip onset, switches to `SLOW 0.5×`, zooms `FACE CAM` to `4.2×`, plays through the micro-expression & vocal leak in slow motion, and smoothly resumes `1×` playback**.

### 5. Instant Bilingual Toggle (`English` / `简体中文`)
- Native English-first interface with a 1-click **`🌐 中文` / `🌐 EN`** toggle in the top header that switches all UI controls, telemetry labels, timeline markers, and forensic report narratives in real time without reloading.

---

## System Architecture

```mermaid
flowchart LR
    A["Video Upload (.mp4/.mov/.webm)\nor Live Webcam Recording"] --> B["FFmpeg Container Normalization\n& 24-Frame NLE Filmstrip"]
    B --> C["20Hz Python DSP (NumPy / SciPy)\n• F0 Pitch Track (Hz) & Baseline\n• Stereo RMS (dB) & Waveform\n• STFT Spectrogram (60–4600 Hz)"]
    B --> D["Gemini 4 Multimodal API (up to 4 FPS)\n• Speaker Diarization & Roles\n• 100% Verbatim Disfluencies\n• FACS Micro-Expression & Slip Windows\n• Bilingual Forensic Verdict (EN + ZH)"]
    C --> E["Forensic Fusion Engine\n20Hz Stress Curve + Karaoke Word Alignment\n+ Auto 0.5× Rewind Windows"]
    D --> E
    E --> F["Scrubber NLE Web Workstation\n• 60FPS MediaPipe 478-pt FaceLandmarker\n• 3.1× / 4.2× Robotic Face Cam\n• Auto 0.5× Slow-Mo Director & AI Q&A"]
```

---

## Quick Start

### Prerequisites

- **Python** `3.10+` ([`uv`](https://docs.astral.sh/uv/) recommended, or standard `python3 -m venv`)
- **FFmpeg** (`ffmpeg` and `ffprobe` installed — e.g. `brew install ffmpeg` on macOS or `sudo apt install ffmpeg` on Ubuntu)
- **Node.js / npm** (used once on first launch to unpack local `@mediapipe/tasks-vision` WASM files)
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) *(required to analyze new videos; the built-in showcase demo works immediately without a key)*

### 1. Clone & Configure API Key

```bash
git clone https://github.com/sannyii/AILieDetector.git
cd AILieDetector
cp .env.example .env
```

Open `.env` and insert your Gemini API Key (or leave it for now and paste it directly in the Web UI):

```dotenv
GEMINI_API_KEY=your_gemini_api_key_here
SCRUBBER_GEMINI_MODEL=gemini-4-hydrogen
```

### 2. Launch Workstation

```bash
chmod +x run.sh
./run.sh
```

`run.sh` automatically creates `.venv`, installs Python dependencies, downloads the local MediaPipe `FaceLandmarker` WebAssembly bundle & model on first run, and starts the server at:

👉 **http://127.0.0.1:8765**

---

## Configuring `GEMINI_API_KEY` (3 Ways)

Scrubber AI resolves your API key in the following priority order (never exposing the raw key back to the browser—only a masked status like `AIza••••••••9f2A`):

1. **In-App Settings Modal (No Restart Needed)**: Click **`Set API Key ⚙`** in the top-right corner of the web UI, paste your key, choose your default Gemini 4 model (`gemini-4-hydrogen`, `gemini-4-neon`, or `gemini-4-carbon`), and click **Save Settings**.
2. **Environment Variable**:
   ```bash
   export GEMINI_API_KEY="AIza..."
   ./run.sh
   ```
3. **Project `.env` File**: Set `GEMINI_API_KEY=...` in `.env` at the repository root (gitignored by default).

---

## REST API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/settings` | Returns masked API key status, active model, and available Gemini 4 models. |
| `POST` | `/api/settings` | Updates runtime/persisted `api_key`, `model`, or `proxy`. |
| `POST` | `/api/analyze` | Uploads a video (`multipart/form-data`: `file`, `context_hint`, `model`) and starts an async forensic job. |
| `GET` | `/api/jobs` | Lists all analyzed user jobs and built-in showcase examples. |
| `GET` | `/api/jobs/{job_id}/status` | Polls real-time pipeline progress (`0–100%`) and bilingual stage descriptions. |
| `GET` | `/api/jobs/{job_id}/result` | Returns the complete fused `20Hz` DSP + diarized transcript + slip timeline JSON. |
| `POST` | `/api/jobs/{job_id}/ask` | Asks a follow-up cross-examination question (`{ question, lang }`) grounded on the job archive. |

---

## Project Structure

```text
.
├── .env.example                 # Clean API key & model configuration template
├── CONTRIBUTING.md              # Developer setup & architectural guidelines
├── LICENSE                      # MIT License
├── README.md                    # English documentation (primary)
├── README.zh-CN.md              # Chinese documentation
├── pyproject.toml               # Python project metadata & dependencies
├── requirements.txt             # Pip requirements list
├── run.sh                       # One-command bootstrap & server launcher
├── scripts/
│   └── setup_mediapipe.sh       # Fetches local MediaPipe WASM & FaceLandmarker model
├── backend/
│   ├── config.py                # Clean API key, model & proxy resolution
│   ├── schemas.py               # Pydantic schemas for bilingual Gemini Structured Output
│   ├── audio_dsp.py             # FFmpeg + NumPy/SciPy 20Hz F0 pitch, RMS, STFT & fusion
│   ├── gemini_forensic.py       # Official google-genai Files + Interactions API pipeline
│   └── main.py                  # FastAPI server, async job queue & Range video streaming
├── examples/
│   └── demo_sam_altman/         # Built-in zero-key showcase case (Senate hearing clip)
└── static/
    ├── index.html               # Broadcast NLE workstation UI (English default + ZH toggle)
    ├── styles.css               # Obsidian-violet broadcast studio theme
    └── app.js                   # 60FPS MediaPipe Face Cam, NLE canvases & 0.5× Rewind Director
```

---

## Ethical & Scientific Disclaimer

**Scrubber AI is an experimental research, media-analysis, and educational tool—not a legal, clinical, or law-enforcement polygraph instrument.**

Vocal pitch shifts, speech disfluencies (self-corrections, restarts, answer latency), and facial action units (`AU1/2/5/12/24`) measure **momentary cognitive load, emotional arousal, and self-monitoring**, which can occur in both deceptive and truthful individuals under stress or public questioning. Never use automated behavioral scoring as standalone proof of guilt, dishonesty, or legal liability.

---

## License

Released under the [MIT License](./LICENSE).
