from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Any, Callable, Optional

from google import genai

from .config import get_api_key, get_default_model, get_proxy
from .schemas import ForensicLLMReport

FORENSIC_SYSTEM_INSTRUCTION = """You are SCRUBBER-FORENSIC, an elite multimodal behavioral, psycholinguistic, and micro-expression deception-analysis system modeled on forensic interrogation science (FACS facial action units, vocal stress & prosody shifts, cognitive-load disfluency analysis, and Criteria-Based Content Analysis).

Your mission is to dissect the uploaded video SECOND BY SECOND across BOTH the audio track and the facial/body visual track:

1. SPEAKER DIARIZATION & ROLES:
   - Identify every distinct speaker in the video (e.g., interviewer/questioner vs. primary subject being questioned, or single-speaker monologue).
   - Designate the main person whose truthfulness/credibility is under scrutiny as `primary_subject_id` (`role: "subject"`).

2. 100% VERBATIM TRANSCRIPTION (ZERO CLEANUP):
   - You MUST preserve EVERY stutter, false start, cut-off phrase, self-correction (e.g. "I make... no", "我本来...不对"), word repetition ("I, I'm", "那个、那个"), and vocal filler ("uh", "um", "嗯").
   - Never sanitize grammar! Disfluencies are primary forensic evidence.
   - Provide accurate `start_time` and `end_time` in seconds (to 0.1s precision) for each utterance, plus `answer_delay_sec` (response latency from question end to answer start), `self_corrections`, and `restarts`.

3. SECOND-BY-SECOND FORENSIC SLIPS & MICRO-EXPRESSIONS (`slips`):
   - Flag key probing questions (`category: "QUESTION"`, `is_deception_slip: false`) so the timeline shows what triggered each reaction.
   - Flag EVERY involuntary behavioral, vocal, or verbal slip (`is_deception_slip: true`) so the video player can automatically rewind and replay that exact moment in 0.5x slow-motion:
     * `SELF_CORRECTION`: Speaker starts revealing something then aborts/pivots mid-phrase (e.g. `"I make" then "no"`).
     * `RESTART`: Repeated word/syllable onset under spike of cognitive load (e.g. `RESTART "I, I'm"`).
     * `BROWS_EYES`: Sudden eyebrow flash (AU1+AU2), wide-eyed surprise/emphasis (AU5), rapid blink burst, or gaze aversion contradicting calm verbal denial (e.g. `BROWS UP, EYES WIDE`).
     * `MICRO_SMILE`: Incongruent micro-smile / "duping delight" (AU12), asymmetrical smirk, or hard lip compression/purse (AU24) right after a sensitive claim.
     * `VOCAL_PITCH`: Noticeable vocal pitch jump, voice crack, vocal tension, or sudden rush/drop in speech rate.
     * `PAUSE_EVASION`: Abnormal hesitation delay, non-answer deflection, overly narrow legalistic denial, or distancing language.
     * `CONTRADICTION`: Direct semantic inconsistency or mismatch between head shake/nod and spoken assertion.
   - Make `timeline_label` and `hud_tag` crisp uppercase English forensic HUD tags (`QUESTION, MONEY`, `SELF-CORRECTION`, `BROWS UP, EYES WIDE`, `SMILE`, `RESTART "I, I'm"`), and populate `timeline_label_zh` and `hud_tag_zh` with concise Chinese equivalents (`金钱质询`, `半截改口`, `挑眉瞪眼`, `掩饰微笑`, `句首口吃`).
   - Populate BOTH English AND Chinese fields completely (`title_en` + `title`, `name` + `name_zh`, `hud_subtext_en` + `hud_subtext`, `facial_cue_en` + `facial_cue`, `vocal_cue_en` + `vocal_cue`, `forensic_analysis_en` + `forensic_analysis`, and all `verdict` `_en` + Chinese fields) so users can toggle seamlessly between English and Chinese!

4. CALIBRATED FORENSIC VERDICT:
   - Compare the subject's calm baseline behavior against high-stakes segments.
   - Distinguish genuine cognitive retrieval from defensive self-censorship or deception. Be objective, concrete, and cite exact timestamps (`MM:SS.s`)."""


def _summarize_dsp_hints(dsp_data: Optional[dict[str, Any]], duration: float) -> str:
    """Builds a compact acoustic telemetry cue sheet from local 20Hz DSP to anchor timestamps."""
    if not dsp_data:
        return ""
    dt = float(dsp_data.get("dt", 0.05))
    pitches = dsp_data.get("pitch_hz", [])
    voiced = dsp_data.get("voiced", [])
    base_hz = float(dsp_data.get("global_baseline_hz") or 115.0)
    if not pitches:
        return ""

    spikes: list[str] = []
    pauses: list[str] = []

    i = 0
    n = len(pitches)
    while i < n:
        hz = pitches[i]
        if hz > 0 and base_hz > 0 and abs(hz - base_hz) / base_hz >= 0.20:
            t_s = i * dt
            peak_hz = hz
            j = i + 1
            while j < n and pitches[j] > 0 and abs(pitches[j] - base_hz) / base_hz >= 0.15:
                if abs(pitches[j] - base_hz) > abs(peak_hz - base_hz):
                    peak_hz = pitches[j]
                j += 1
            if len(spikes) < 12:
                diff = round(peak_hz - base_hz)
                sign = f"+{diff}" if diff >= 0 else str(diff)
                spikes.append(f"{t_s:.2f}s ({peak_hz:.0f}Hz, {sign}Hz vs median {base_hz:.0f}Hz)")
            i = j
        else:
            i += 1

    i = 0
    while i < len(voiced):
        if voiced[i] == 0:
            j = i + 1
            while j < len(voiced) and voiced[j] == 0:
                j += 1
            gap_dur = (j - i) * dt
            if 0.22 <= gap_dur <= 3.0 and i > 0 and j < len(voiced) and len(pauses) < 14:
                pauses.append(f"{i * dt:.2f}s–{j * dt:.2f}s ({gap_dur:.2f}s pause)")
            i = j
        else:
            i += 1

    lines = [f"Local 20Hz DSP Acoustic Measurements (Median Voiced F0 = {base_hz:.1f} Hz, Total Duration = {duration:.2f}s):"]
    if spikes:
        lines.append("- Measured F0 Pitch Excursions: " + "; ".join(spikes))
    if pauses:
        lines.append("- Measured Audio Pauses/Gaps: " + "; ".join(pauses))
    return "\n".join(lines)


def _build_genai_client(api_key_override: Optional[str] = None) -> genai.Client:
    api_key = api_key_override or get_api_key()
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Click 'API Key ⚙' in the top-right corner or set GEMINI_API_KEY in your .env file."
        )
    proxy = get_proxy()
    if proxy:
        os.environ["HTTPS_PROXY"] = proxy
        os.environ["HTTP_PROXY"] = proxy
    return genai.Client(api_key=api_key, http_options={"timeout": 300_000})


def _select_sampling_fps(duration: float) -> float:
    if duration <= 75.0:
        return 4.0
    if duration <= 180.0:
        return 2.0
    return 1.0


def analyze_video_forensics(
    video_path: Path,
    duration: float,
    context_hint: str = "",
    dsp_data: Optional[dict[str, Any]] = None,
    model_id: Optional[str] = None,
    api_key_override: Optional[str] = None,
    on_progress: Optional[Callable[[str, str, int], None]] = None,
) -> tuple[ForensicLLMReport, str]:
    """Uploads video via official Gemini Files API and runs high-FPS multimodal structured deception analysis."""
    chosen_model = model_id or get_default_model()
    client = _build_genai_client(api_key_override)

    if on_progress:
        on_progress(
            "Uploading video stream to Gemini 4 Multimodal Engine...",
            "正在上传视频流至 Gemini 4 多模态审讯引擎...",
            32,
        )

    uploaded = client.files.upload(file=str(video_path))
    file_name = uploaded.name

    wait_cycles = 0
    while not uploaded.state or getattr(uploaded.state, "name", str(uploaded.state)) not in ("ACTIVE", "FileState.ACTIVE"):
        state_str = getattr(uploaded.state, "name", str(uploaded.state))
        if "FAILED" in str(state_str).upper():
            raise RuntimeError(f"Gemini video preprocessing failed (state: {state_str}).")
        wait_cycles += 1
        if on_progress:
            pct = min(56, 35 + wait_cycles * 4)
            on_progress(
                f"Decoding audio & video frames on Gemini ({wait_cycles * 2}s)...",
                f"Gemini 正在解码音视频帧流（{wait_cycles * 2}s）...",
                pct,
            )
        time.sleep(2.0)
        uploaded = client.files.get(name=file_name)

    sampling_fps = _select_sampling_fps(duration)
    if on_progress:
        on_progress(
            f"Analyzing facial micro-expressions & verbatim slips at {sampling_fps:g} FPS ({chosen_model})...",
            f"正在以 {sampling_fps:g} FPS 高帧率追踪面部微表情与言语破绽（{chosen_model}）...",
            62,
        )

    dsp_summary = _summarize_dsp_hints(dsp_data, duration)
    user_prompt = (
        f"Analyze this {duration:.2f}-second video for verbal, vocal, and facial micro-expression deception indicators.\n"
        f"Total video duration is strictly {duration:.2f} seconds — all timestamps MUST fall within [0.0, {duration:.2f}].\n"
    )
    if dsp_summary:
        user_prompt += f"{dsp_summary}\n"
    if context_hint.strip():
        user_prompt += f"Background / Case Context provided by user: {context_hint.strip()}\n"
    user_prompt += (
        "Break down every spoken utterance verbatim (keeping stutters, self-corrections, restarts, pauses) "
        "and pinpoint every micro-expression & vocal slip with exact start_time and end_time for 0.5x slow-motion instant replay."
    )

    schema = ForensicLLMReport.model_json_schema()

    try:
        try:
            interaction = client.interactions.create(
                model=chosen_model,
                system_instruction=FORENSIC_SYSTEM_INSTRUCTION,
                input=[
                    {
                        "type": "video",
                        "uri": uploaded.uri,
                        "mime_type": uploaded.mime_type or "video/mp4",
                        "processing": {
                            "type": "static",
                            "fps": sampling_fps,
                        },
                    },
                    {"type": "text", "text": user_prompt},
                ],
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": schema,
                },
            )
        except Exception as first_err:
            if "processing" in str(first_err).lower() or "fps" in str(first_err).lower():
                interaction = client.interactions.create(
                    model=chosen_model,
                    system_instruction=FORENSIC_SYSTEM_INSTRUCTION,
                    input=[
                        {
                            "type": "video",
                            "uri": uploaded.uri,
                            "mime_type": uploaded.mime_type or "video/mp4",
                        },
                        {"type": "text", "text": user_prompt},
                    ],
                    response_format={
                        "type": "text",
                        "mime_type": "application/json",
                        "schema": schema,
                    },
                )
            else:
                raise

        if on_progress:
            on_progress(
                "Fusing 20Hz pitch contour, micro-expression markers & 0.5× slow-mo tracks...",
                "正在融合 20Hz 基频曲线、微表情标记与 0.5× 慢放轨道...",
                88,
            )

        raw_json = interaction.output_text
        if not raw_json:
            raise RuntimeError("Empty response from Gemini API. Please retry.")
        report = ForensicLLMReport.model_validate_json(raw_json)
        return report, chosen_model
    finally:
        try:
            if file_name:
                client.files.delete(name=file_name)
        except Exception:
            pass


def ask_forensic_question(
    forensic_result: dict[str, Any],
    question: str,
    model_id: Optional[str] = None,
    lang: str = "en",
) -> str:
    """Interactive forensic cross-examination assistant supporting English and Chinese."""
    client = _build_genai_client()
    chosen_model = model_id or get_default_model()

    compact_ctx = {
        "title_en": forensic_result.get("title_en"),
        "title": forensic_result.get("title"),
        "duration": forensic_result.get("video", {}).get("duration"),
        "subject_baseline_hz": forensic_result.get("subject_baseline_hz"),
        "speakers": forensic_result.get("speakers"),
        "utterances": [
            {
                "speaker_id": u["speaker_id"],
                "start": u["start_time"],
                "end": u["end_time"],
                "text": u["verbatim_text"],
                "delay": u["answer_delay_sec"],
            }
            for u in forensic_result.get("utterances", [])
        ],
        "slips": forensic_result.get("slips", []),
        "verdict": forensic_result.get("verdict", {}),
    }

    if lang == "zh":
        sys_guide = (
            "你是 Scrubber AI 多模态测谎审讯专家。请严格基于已提取的视频逐字记录、声学基频异常、微表情破绽时间轴回答用户追问。"
            "直接引用具体时间戳（如 00:06.2）与原话/微表情证据，请用犀利、专业、简明的中文回答。"
        )
    else:
        sys_guide = (
            "You are the Scrubber AI Multimodal Forensic Interrogator. Answer the user's cross-examination question "
            "strictly grounded on the extracted verbatim transcript, vocal pitch anomalies, and micro-expression timeline. "
            "Cite exact timestamps (e.g. 00:06.2) and verbatim quotes. Respond in sharp, concise English."
        )

    interaction = client.interactions.create(
        model=chosen_model,
        system_instruction=sys_guide,
        input=(
            f"[Forensic Timeline Archive]:\n{json.dumps(compact_ctx, ensure_ascii=False)}\n\n"
            f"[Cross-Examination Question]:\n{question}"
        ),
    )
    return interaction.output_text or ("未能生成回答。" if lang == "zh" else "No response generated.")
