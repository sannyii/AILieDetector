from __future__ import annotations

import base64
import json
import math
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np
from scipy import ndimage, signal

from .schemas import ForensicLLMReport


def probe_video(src_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v",
        "quiet",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(src_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    info = json.loads(res.stdout or "{}")
    streams = info.get("streams", [])
    fmt = info.get("format", {})

    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    if not v_stream:
        raise ValueError("上传的文件中未检测到有效视频流（No video stream found）。")

    duration = float(fmt.get("duration") or v_stream.get("duration") or 0.0)
    width = int(v_stream.get("width") or 1280)
    height = int(v_stream.get("height") or 720)
    v_codec = (v_stream.get("codec_name") or "").lower()
    a_codec = (a_stream.get("codec_name") or "").lower() if a_stream else ""

    fps = 30.0
    r_frame_rate = v_stream.get("avg_frame_rate") or v_stream.get("r_frame_rate") or "30/1"
    if "/" in str(r_frame_rate):
        num, den = str(r_frame_rate).split("/", 1)
        if float(den) > 0 and float(num) > 0:
            fps = round(float(num) / float(den), 2)

    return {
        "duration": duration,
        "width": width,
        "height": height,
        "fps": fps,
        "video_codec": v_codec,
        "audio_codec": a_codec,
        "has_audio": a_stream is not None,
    }


def prepare_browser_video(src_path: Path, job_dir: Path) -> tuple[Path, dict[str, Any]]:
    meta = probe_video(src_path)
    out_video = job_dir / "video.mp4"

    is_fast_compatible = (
        src_path.suffix.lower() == ".mp4"
        and meta["video_codec"] == "h264"
        and (not meta["has_audio"] or meta["audio_codec"] in ("aac", "mp3"))
        and meta["duration"] > 0.1
    )

    if is_fast_compatible:
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            str(src_path),
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            str(out_video),
        ]
        res = subprocess.run(cmd, capture_output=True)
        if res.returncode == 0 and out_video.exists():
            meta = probe_video(out_video)
            return out_video, meta

    # Transcode to universal browser-seekable H.264 + AAC MP4
    scale_filter = "scale='min(1280,iw)':-2"
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src_path),
        "-vf",
        scale_filter,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "22",
        "-pix_fmt",
        "yuv420p",
        "-g",
        "30",
    ]
    if meta["has_audio"]:
        cmd += ["-c:a", "aac", "-b:a", "128k", "-ac", "2", "-ar", "44100"]
    else:
        cmd += ["-an"]
    cmd += ["-movflags", "+faststart", str(out_video)]
    subprocess.run(cmd, capture_output=True, check=True)
    meta = probe_video(out_video)
    return out_video, meta


def extract_filmstrip(video_path: Path, job_dir: Path, duration: float, count: int = 24) -> list[str]:
    thumbs_dir = job_dir / "thumbs"
    thumbs_dir.mkdir(parents=True, exist_ok=True)
    safe_dur = max(duration, 1.0)
    count = max(10, min(32, int(round(count))))
    fps_val = count / safe_dur

    pattern = thumbs_dir / "thumb_%03d.jpg"
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(video_path),
        "-vf",
        f"fps={fps_val:.5f},scale=160:90:force_original_aspect_ratio=increase,crop=160:90",
        "-frames:v",
        str(count),
        "-q:v",
        "5",
        str(pattern),
    ]
    subprocess.run(cmd, capture_output=True)
    files = sorted(thumbs_dir.glob("thumb_*.jpg"))
    return [f.name for f in files]


def _estimate_pitch_track(
    mono: np.ndarray,
    sr: int,
    dt: float = 0.05,
    fmin: float = 72.0,
    fmax: float = 360.0,
) -> np.ndarray:
    """Fast vectorized normalized-autocorrelation pitch (F0 in Hz) estimator at 20 Hz."""
    n_samples = len(mono)
    duration = n_samples / sr
    n_frames = max(1, int(math.ceil(duration / dt)))
    win_len = int(0.042 * sr)  # 42ms window (~3+ periods at 75Hz)
    hop = int(dt * sr)

    min_lag = max(2, int(sr / fmax))
    max_lag = min(win_len - 4, int(sr / fmin))

    # Light band-pass 65..600 Hz to suppress rumble & sibilance for cleaner F0
    sos = signal.butter(3, [65.0 / (sr / 2), 650.0 / (sr / 2)], btype="bandpass", output="sos")
    filtered = signal.sosfiltfilt(sos, mono) if n_samples > win_len * 2 else mono

    # Global adaptive energy gate
    global_rms = float(np.sqrt(np.mean(mono**2)) + 1e-8)
    rms_gate = max(0.004, global_rms * 0.16)

    pitches = np.zeros(n_frames, dtype=np.float32)
    hann = np.hanning(win_len).astype(np.float32)

    for idx in range(n_frames):
        center = idx * hop + hop // 2
        start = center - win_len // 2
        end = start + win_len
        if start < 0 or end > n_samples:
            seg = np.zeros(win_len, dtype=np.float32)
            s0 = max(0, start)
            e0 = min(n_samples, end)
            if e0 > s0:
                seg[(s0 - start) : (s0 - start) + (e0 - s0)] = filtered[s0:e0]
        else:
            seg = filtered[start:end]

        raw_seg = mono[max(0, start) : min(n_samples, end)]
        if len(raw_seg) == 0 or float(np.sqrt(np.mean(raw_seg**2))) < rms_gate:
            continue

        # Zero-crossing check to reject pure unvoiced fricatives
        zcr = float(np.mean(np.abs(np.diff(np.signbit(raw_seg)))))
        if zcr > 0.34:
            continue

        seg = (seg - np.mean(seg)) * hann
        n_fft = 1 << (2 * win_len - 1).bit_length()
        spec = np.fft.rfft(seg, n=n_fft)
        acf = np.fft.irfft(spec * np.conj(spec), n=n_fft)[:win_len]
        if acf[0] <= 1e-9:
            continue
        acf = acf / acf[0]

        search = acf[min_lag : max_lag + 1]
        if len(search) < 3:
            continue

        # Pick first strong local peak >= 0.93 * max_peak (avoids subharmonic octave-halving while preventing 2*F0 harmonic lock)
        max_val = float(np.max(search))
        if max_val < 0.40:
            continue

        peaks, props = signal.find_peaks(search, height=max(0.40, max_val * 0.93), distance=5)
        if len(peaks) > 0:
            best_rel = int(peaks[0])
        else:
            best_rel = int(np.argmax(search))

        lag = min_lag + best_rel
        # Parabolic interpolation for sub-sample precision
        if 1 <= lag < win_len - 1:
            y0, y1, y2 = float(acf[lag - 1]), float(acf[lag]), float(acf[lag + 1])
            denom = 2.0 * (2.0 * y1 - y0 - y2)
            if abs(denom) > 1e-7:
                delta = np.clip((y0 - y2) / denom, -0.5, 0.5)
                lag_f = lag + delta
            else:
                lag_f = float(lag)
        else:
            lag_f = float(lag)

        hz = sr / lag_f
        if fmin <= hz <= fmax:
            pitches[idx] = round(hz, 1)

    # Despike single-frame octave jumps while keeping genuine short slips
    voiced_idx = np.where(pitches > 0)[0]
    if len(voiced_idx) >= 5:
        smoothed = pitches.copy()
        med3 = ndimage.median_filter(pitches, size=3)
        for i in voiced_idx:
            if med3[i] > 0 and abs(pitches[i] - med3[i]) > 45:
                smoothed[i] = med3[i]
        pitches = smoothed

    return pitches


def extract_acoustic_telemetry(video_path: Path, job_dir: Path, duration: float) -> dict[str, Any]:
    dt = 0.05  # 20 Hz telemetry rate
    sr = 16000
    n_frames = max(1, int(math.ceil(max(duration, 0.1) / dt)))
    wav_path = job_dir / "audio_16k.wav"

    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(video_path),
        "-vn",
        "-ac",
        "2",
        "-ar",
        str(sr),
        "-acodec",
        "pcm_s16le",
        str(wav_path),
    ]
    res = subprocess.run(cmd, capture_output=True)

    if res.returncode != 0 or not wav_path.exists():
        # Silent video fallback
        zeros = [0.0] * n_frames
        floor_db = [-60.0] * n_frames
        spec_cols, spec_bins = 400, 48
        empty_spec = base64.b64encode(bytes(spec_cols * spec_bins)).decode("ascii")
        return {
            "dt": dt,
            "n_frames": n_frames,
            "pitch_hz": zeros,
            "db_l": floor_db,
            "db_r": floor_db,
            "voiced": [0] * n_frames,
            "global_baseline_hz": 0.0,
            "waveform": [0.0] * 600,
            "spectrogram": {
                "cols": spec_cols,
                "bins": spec_bins,
                "data_b64": empty_spec,
            },
        }

    with wave.open(str(wav_path), "rb") as wf:
        n_ch = wf.getnchannels()
        n_pcm = wf.getnframes()
        raw_bytes = wf.readframes(n_pcm)

    pcm = np.frombuffer(raw_bytes, dtype=np.int16).astype(np.float32) / 32768.0
    if n_ch >= 2:
        pcm = pcm.reshape(-1, n_ch)
        left = pcm[:, 0]
        right = pcm[:, 1]
    else:
        left = pcm
        right = pcm
    mono = 0.5 * (left + right)

    # Remove temporary wav to save disk
    try:
        wav_path.unlink(missing_ok=True)
    except OSError:
        pass

    # 1. 20Hz stereo dBFS level
    hop = int(dt * sr)
    db_l: list[float] = []
    db_r: list[float] = []
    rms_mono = np.zeros(n_frames, dtype=np.float32)

    for i in range(n_frames):
        s = i * hop
        e = min(len(mono), s + hop)
        if e <= s:
            db_l.append(-60.0)
            db_r.append(-60.0)
            continue
        rl = float(np.sqrt(np.mean(left[s:e] ** 2)) + 1e-7)
        rr = float(np.sqrt(np.mean(right[s:e] ** 2)) + 1e-7)
        rm = float(np.sqrt(np.mean(mono[s:e] ** 2)) + 1e-7)
        rms_mono[i] = rm
        db_l.append(round(float(np.clip(20.0 * math.log10(rl), -60.0, 0.0)), 1))
        db_r.append(round(float(np.clip(20.0 * math.log10(rr), -60.0, 0.0)), 1))

    # 2. 20Hz Fundamental Pitch (Hz)
    pitches = _estimate_pitch_track(mono, sr=sr, dt=dt)
    if len(pitches) < n_frames:
        pitches = np.pad(pitches, (0, n_frames - len(pitches)))
    else:
        pitches = pitches[:n_frames]

    voiced_vals = pitches[pitches > 0]
    global_baseline_hz = round(float(np.median(voiced_vals)), 1) if len(voiced_vals) > 0 else 115.0

    # Voiced activity flag
    rms_thresh = max(0.005, float(np.percentile(rms_mono, 30)) * 1.4)
    voiced = [1 if (rms_mono[i] > rms_thresh or pitches[i] > 0) else 0 for i in range(n_frames)]

    # 3. High-DPI Waveform peaks (~720 bars)
    wf_bars = max(480, min(1400, int(round(duration * 28))))
    if len(mono) >= wf_bars:
        idx_edges = np.linspace(0, len(mono), wf_bars + 1, dtype=int)
        peaks = np.array(
            [float(np.max(np.abs(mono[idx_edges[k] : max(idx_edges[k] + 1, idx_edges[k + 1])]))) for k in range(wf_bars)],
            dtype=np.float32,
        )
    else:
        peaks = np.zeros(wf_bars, dtype=np.float32)
    p99 = float(np.percentile(peaks, 99.2)) if len(peaks) else 1.0
    if p99 > 1e-6:
        peaks = np.clip(peaks / p99, 0.0, 1.0)
    waveform = [round(float(v), 3) for v in peaks]

    # 4. STFT Spectrogram (0..4500 Hz -> 48 bins x ~600 cols, uint8 base64)
    spec_bins = 48
    spec_cols = max(360, min(1000, int(round(duration * 22))))
    if len(mono) > 512:
        freqs, times, zxx = signal.stft(mono, fs=sr, nperseg=512, noverlap=384, padded=True)
        mag = np.abs(zxx)
        # Keep 60 Hz .. 4600 Hz speech harmonic band
        band_mask = (freqs >= 60.0) & (freqs <= 4600.0)
        band_mag = mag[band_mask, :]
        log_spec = 20.0 * np.log10(band_mag + 1e-6)
        lo = float(np.percentile(log_spec, 18))
        hi = float(np.percentile(log_spec, 99.4))
        norm_spec = np.clip((log_spec - lo) / max(hi - lo, 1e-3), 0.0, 1.0)

        # Resample cleanly to (spec_bins, spec_cols)
        zoom_f = spec_bins / max(1, norm_spec.shape[0])
        zoom_t = spec_cols / max(1, norm_spec.shape[1])
        resized = ndimage.zoom(norm_spec, (zoom_f, zoom_t), order=1)
        resized = np.clip(resized[:spec_bins, :spec_cols], 0.0, 1.0)
        u8 = (resized * 255.0).astype(np.uint8)  # shape: (bins_low_to_high, cols)
        spec_b64 = base64.b64encode(u8.tobytes()).decode("ascii")
    else:
        spec_b64 = base64.b64encode(bytes(spec_bins * spec_cols)).decode("ascii")

    return {
        "dt": dt,
        "n_frames": n_frames,
        "pitch_hz": [round(float(x), 1) for x in pitches],
        "db_l": db_l,
        "db_r": db_r,
        "voiced": voiced,
        "global_baseline_hz": global_baseline_hz,
        "waveform": waveform,
        "spectrogram": {
            "cols": spec_cols,
            "bins": spec_bins,
            "data_b64": spec_b64,
        },
    }


def _tokenize_for_karaoke(text: str) -> list[str]:
    """Splits English words or CJK characters/punctuation into clean display tokens."""
    pattern = re.compile(r"[A-Za-z0-9']+|[0-9]+(?:\.[0-9]+)?|[\u4e00-\u9fff]|[^\sA-Za-z0-9\u4e00-\u9fff]")
    raw = pattern.findall(text.strip())
    # Attach trailing punctuation to preceding token
    merged: list[str] = []
    punct = set(",.!?;:，。！？；：、”’\"')】]")
    for tok in raw:
        if merged and tok in punct:
            merged[-1] = merged[-1] + tok
        else:
            merged.append(tok)
    return merged or ([text.strip()] if text.strip() else [])


def fuse_forensic_package(
    job_id: str,
    video_meta: dict[str, Any],
    thumbs: list[str],
    dsp: dict[str, Any],
    report: ForensicLLMReport,
    model_used: str,
) -> dict[str, Any]:
    duration = float(video_meta["duration"])
    dt = float(dsp["dt"])
    n_frames = int(dsp["n_frames"])
    pitches = dsp["pitch_hz"]
    db_l = dsp["db_l"]

    # Sort utterances & slips chronologically and clamp within [0, duration]
    utterances_sorted = sorted(report.utterances, key=lambda u: u.start_time)
    slips_sorted = sorted(report.slips, key=lambda s: s.start_time)

    # Compute per-speaker baseline pitch (Hz)
    speaker_pitches: dict[str, list[float]] = {sp.id: [] for sp in report.speakers}
    frame_speaker: list[str] = [""] * n_frames

    for utt in utterances_sorted:
        s_idx = max(0, min(n_frames - 1, int(utt.start_time / dt)))
        e_idx = max(s_idx, min(n_frames, int(math.ceil(utt.end_time / dt))))
        for idx in range(s_idx, e_idx):
            frame_speaker[idx] = utt.speaker_id
            if pitches[idx] > 0:
                speaker_pitches.setdefault(utt.speaker_id, []).append(pitches[idx])

    speaker_baselines: dict[str, float] = {}
    for sp in report.speakers:
        vals = speaker_pitches.get(sp.id, [])
        if len(vals) >= 3:
            speaker_baselines[sp.id] = round(float(np.median(vals)), 1)
        else:
            speaker_baselines[sp.id] = dsp["global_baseline_hz"] or 115.0

    primary_id = report.primary_subject_id
    if not any(sp.id == primary_id for sp in report.speakers) and report.speakers:
        subj = next((sp for sp in report.speakers if sp.role == "subject"), report.speakers[0])
        primary_id = subj.id
    subject_baseline_hz = speaker_baselines.get(primary_id, dsp["global_baseline_hz"] or 115.0)

    # Enrich utterances with karaoke word timings & speech rate
    enriched_utterances: list[dict[str, Any]] = []
    frame_speech_rate = [0.0] * n_frames

    for u_idx, utt in enumerate(utterances_sorted):
        st = round(max(0.0, min(duration, utt.start_time)), 2)
        et = round(max(st + 0.15, min(duration, utt.end_time)), 2)
        tokens = _tokenize_for_karaoke(utt.verbatim_text)
        n_units = max(1, len(tokens))
        seg_dur = max(0.2, et - st)
        rate = round(n_units / seg_dur, 1)

        # Weight each token duration by syllable/character length
        weights = [max(1.0, len(re.sub(r"[^\w\u4e00-\u9fff]", "", t)) * 0.7 + 0.6) for t in tokens]
        total_w = sum(weights) or 1.0
        cursor = st
        words_out: list[dict[str, Any]] = []
        for tok, w in zip(tokens, weights):
            w_dur = seg_dur * (w / total_w)
            w_start = round(cursor, 2)
            w_end = round(min(et, cursor + w_dur), 2)
            cursor += w_dur
            # Check if token falls inside a deception slip window
            in_slip = any(
                sl.is_deception_slip
                and sl.speaker_id == utt.speaker_id
                and not (w_end < sl.start_time - 0.12 or w_start > sl.end_time + 0.12)
                for sl in slips_sorted
            )
            words_out.append(
                {
                    "text": tok,
                    "start": w_start,
                    "end": max(w_start + 0.04, w_end),
                    "is_slip": in_slip,
                }
            )

        # Compute measured answer delay if preceded by another speaker
        ans_delay = utt.answer_delay_sec
        if ans_delay is None and u_idx > 0 and utterances_sorted[u_idx - 1].speaker_id != utt.speaker_id:
            gap = st - utterances_sorted[u_idx - 1].end_time
            if 0.0 <= gap <= 4.5:
                ans_delay = round(gap, 2)

        s_i = max(0, min(n_frames - 1, int(st / dt)))
        e_i = max(s_i, min(n_frames, int(math.ceil(et / dt))))
        for idx in range(s_i, e_i):
            if dsp["voiced"][idx]:
                frame_speech_rate[idx] = rate

        enriched_utterances.append(
            {
                "id": f"utt_{u_idx + 1}",
                "speaker_id": utt.speaker_id,
                "start_time": st,
                "end_time": et,
                "verbatim_text": utt.verbatim_text,
                "speech_rate": rate,
                "answer_delay_sec": round(ans_delay, 2) if ans_delay is not None else None,
                "self_corrections": utt.self_corrections,
                "restarts": utt.restarts,
                "words": words_out,
            }
        )

    # Enrich slips with exact auto-rewind slow-mo windows
    enriched_slips: list[dict[str, Any]] = []
    for s_idx, sl in enumerate(slips_sorted):
        st = round(max(0.0, min(duration, sl.start_time)), 2)
        et = round(max(st + 0.4, min(duration, sl.end_time)), 2)
        ts = round(max(st, min(et, sl.timestamp)), 2)
        # Rewind window: pad 0.35s before slip start through 0.35s after slip end (clamped to ~1.4s..4.2s)
        rw_start = round(max(0.0, st - 0.35), 2)
        rw_end = round(min(duration, max(et + 0.30, rw_start + 1.5)), 2)
        if rw_end - rw_start > 4.8:
            rw_end = round(min(duration, rw_start + 4.8), 2)

        enriched_slips.append(
            {
                "id": sl.id or f"slip_{s_idx + 1}",
                "timestamp": ts,
                "start_time": st,
                "end_time": et,
                "rewind_start": rw_start,
                "rewind_end": rw_end,
                "speaker_id": sl.speaker_id,
                "category": sl.category,
                "is_deception_slip": sl.is_deception_slip,
                "timeline_label": sl.timeline_label,
                "timeline_label_zh": sl.timeline_label_zh or sl.timeline_label,
                "hud_tag": sl.hud_tag,
                "hud_tag_zh": sl.hud_tag_zh or sl.hud_tag,
                "hud_subtext": sl.hud_subtext,
                "hud_subtext_en": sl.hud_subtext_en or sl.hud_subtext,
                "modality": sl.modality,
                "severity": sl.severity,
                "quote": sl.quote,
                "facial_cue": sl.facial_cue,
                "facial_cue_en": sl.facial_cue_en or sl.facial_cue,
                "vocal_cue": sl.vocal_cue,
                "vocal_cue_en": sl.vocal_cue_en or sl.vocal_cue,
                "forensic_analysis": sl.forensic_analysis,
                "forensic_analysis_en": sl.forensic_analysis_en or sl.forensic_analysis,
            }
        )

    # Build 20Hz Stress Curve (0..100) + Cumulative Disfluency Counters
    stress_curve = np.full(n_frames, 21.0, dtype=np.float32)
    for i in range(n_frames):
        sp_id = frame_speaker[i] or primary_id
        base_hz = speaker_baselines.get(sp_id, subject_baseline_hz)
        hz = pitches[i]
        if hz > 0 and base_hz > 0:
            rel_dev = abs(hz - base_hz) / base_hz
            stress_curve[i] += min(22.0, rel_dev * 85.0)
        if db_l[i] > -18.0:
            stress_curve[i] += min(6.0, (db_l[i] + 18.0) * 0.5)

    for sl in enriched_slips:
        if not sl["is_deception_slip"]:
            continue
        center_t = 0.5 * (sl["start_time"] + sl["end_time"])
        half_w = max(0.55, 0.5 * (sl["end_time"] - sl["start_time"]) + 0.35)
        boost_peak = max(18.0, (sl["severity"] / 100.0) * 52.0)
        for i in range(n_frames):
            t = i * dt
            dist = abs(t - center_t) / half_w
            if dist < 2.6:
                stress_curve[i] += boost_peak * math.exp(-0.5 * (dist * 1.45) ** 2)

    stress_curve = ndimage.gaussian_filter1d(stress_curve, sigma=2.2)
    stress_list = [int(round(float(np.clip(v, 14.0, 98.0)))) for v in stress_curve]

    # Cumulative self_corrections, restarts, and current answer_delay at 20Hz
    cum_sc = [0] * n_frames
    cum_rs = [0] * n_frames
    ans_delay_track = [0.0] * n_frames

    sc_events = sorted(
        [sl["start_time"] for sl in enriched_slips if sl["category"] == "SELF_CORRECTION"]
    )
    rs_events = sorted(
        [sl["start_time"] for sl in enriched_slips if sl["category"] == "RESTART"]
    )

    # Fallback to utterance counts if slip categories didn't explicitly itemize every one
    if not sc_events:
        for u in enriched_utterances:
            if u["self_corrections"] > 0:
                sc_events.extend([u["start_time"]] * u["self_corrections"])
    if not rs_events:
        for u in enriched_utterances:
            if u["restarts"] > 0:
                rs_events.extend([u["start_time"]] * u["restarts"])

    cur_delay = 0.0
    utt_delays = sorted(
        [(u["start_time"], u["answer_delay_sec"]) for u in enriched_utterances if u["answer_delay_sec"] is not None],
        key=lambda x: x[0],
    )
    d_ptr = 0
    for i in range(n_frames):
        t = i * dt
        while d_ptr < len(utt_delays) and utt_delays[d_ptr][0] <= t + 0.05:
            cur_delay = float(utt_delays[d_ptr][1])
            d_ptr += 1
        ans_delay_track[i] = cur_delay
        cum_sc[i] = sum(1 for ev_t in sc_events if ev_t <= t + 0.05)
        cum_rs[i] = sum(1 for ev_t in rs_events if ev_t <= t + 0.05)

    # Assign distinct NLE track colors to speakers
    palette = [
        {"id": "amber", "hex": "#f5a623", "bg": "rgba(245, 166, 35, 0.20)"},
        {"id": "violet", "hex": "#8b6cff", "bg": "rgba(139, 108, 255, 0.24)"},
        {"id": "cyan", "hex": "#25d8ff", "bg": "rgba(37, 216, 255, 0.20)"},
        {"id": "emerald", "hex": "#2ee59d", "bg": "rgba(46, 229, 157, 0.20)"},
    ]
    speakers_out: list[dict[str, Any]] = []
    # Put interviewer first (amber) and subject second (violet) to match Scrubber NLE layout!
    ordered_speakers = sorted(
        report.speakers,
        key=lambda s: (0 if s.role == "interviewer" else (1 if s.id == primary_id else 2)),
    )
    for idx, sp in enumerate(ordered_speakers):
        col = palette[1] if sp.id == primary_id and len(ordered_speakers) > 1 else palette[idx % len(palette)]
        if sp.role == "interviewer":
            col = palette[0]
        speakers_out.append(
            {
                "id": sp.id,
                "name": sp.name,
                "name_zh": sp.name_zh or sp.name,
                "role": sp.role,
                "is_primary_subject": sp.id == primary_id,
                "baseline_pitch_hz": speaker_baselines.get(sp.id, subject_baseline_hz),
                "color": col["hex"],
                "track_bg": col["bg"],
            }
        )

    return {
        "job_id": job_id,
        "title": report.title,
        "title_en": report.title_en or report.title,
        "language": report.language,
        "model_used": model_used,
        "video": {
            "url": f"/api/jobs/{job_id}/video.mp4",
            "duration": round(duration, 2),
            "width": video_meta["width"],
            "height": video_meta["height"],
            "fps": video_meta["fps"],
            "thumbs": [f"/api/jobs/{job_id}/thumbs/{t}" for t in thumbs],
        },
        "primary_subject_id": primary_id,
        "subject_baseline_hz": subject_baseline_hz,
        "speakers": speakers_out,
        "utterances": enriched_utterances,
        "slips": enriched_slips,
        "verdict": report.verdict.model_dump(),
        "telemetry": {
            "dt": dt,
            "n_frames": n_frames,
            "pitch_hz": pitches,
            "db_l": db_l,
            "db_r": dsp["db_r"],
            "speech_rate": frame_speech_rate,
            "self_corrections": cum_sc,
            "restarts": cum_rs,
            "answer_delay": ans_delay_track,
            "stress": stress_list,
            "waveform": dsp["waveform"],
            "spectrogram": dsp["spectrogram"],
        },
    }
