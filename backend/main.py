from __future__ import annotations

import json
import mimetypes
import shutil
import threading
import time
import traceback
import uuid
from pathlib import Path
from typing import Any, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .audio_dsp import (
    extract_acoustic_telemetry,
    extract_filmstrip,
    fuse_forensic_package,
    prepare_browser_video,
)
from .config import (
    ALLOWED_MODELS,
    EXAMPLES_DIR,
    JOBS_DIR,
    STATIC_DIR,
    get_api_key,
    get_default_model,
    get_proxy,
    mask_api_key,
    set_runtime_settings,
)
from .gemini_forensic import analyze_video_forensics, ask_forensic_question

# Ensure browser-strict MIME types for ES modules & WebAssembly (MediaPipe FaceLandmarker)
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("video/mp4", ".mp4")

app = FastAPI(
    title="Scrubber AI — Multimodal Video Lie Detector",
    description="Open-source second-by-second multimodal video polygraph & micro-expression workstation powered by 20Hz DSP, MediaPipe 478-pt FaceMesh, and Gemini 4.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_JOB_STATES: dict[str, dict[str, Any]] = {}
_JOB_LOCK = threading.Lock()


def _resolve_case_dir(job_id: str) -> Path:
    """Resolves a job_id from either user `data/jobs/<id>` or built-in `examples/<id>`."""
    safe_id = Path(job_id).name
    user_dir = JOBS_DIR / safe_id
    if user_dir.exists():
        return user_dir
    example_dir = EXAMPLES_DIR / safe_id
    if example_dir.exists():
        return example_dir
    return user_dir


def _update_job_state(job_id: str, **kwargs: Any) -> None:
    with _JOB_LOCK:
        cur = _JOB_STATES.setdefault(
            job_id,
            {
                "job_id": job_id,
                "status": "queued",
                "progress": 0,
                "stage": "Queued...",
                "stage_zh": "排队等待中...",
                "error": None,
                "created_at": time.time(),
            },
        )
        cur.update(kwargs)


def _run_analysis_pipeline(
    job_id: str,
    raw_upload_path: Path,
    original_filename: str,
    context_hint: str,
    model_id: str,
) -> None:
    job_dir = JOBS_DIR / job_id
    try:
        _update_job_state(
            job_id,
            status="processing",
            progress=8,
            stage="Normalizing video container & keyframe index via FFmpeg...",
            stage_zh="正在标准化视频封装与关键帧索引（FFmpeg）...",
        )
        video_path, video_meta = prepare_browser_video(raw_upload_path, job_dir)
        duration = float(video_meta["duration"])
        if duration <= 0.3:
            raise ValueError("Video duration is too short (< 0.5s) for forensic analysis.")

        if raw_upload_path != video_path and raw_upload_path.exists():
            raw_upload_path.unlink(missing_ok=True)

        _update_job_state(
            job_id,
            progress=16,
            stage="Extracting NLE filmstrip thumbnails (VIDEO track)...",
            stage_zh="正在提取视频胶片缩略图轨（VIDEO Track）...",
        )
        thumbs = extract_filmstrip(video_path, job_dir, duration=duration, count=24)

        _update_job_state(
            job_id,
            progress=24,
            stage="Computing 20Hz vocal pitch F0 (Hz), stereo RMS (dB) & STFT spectrogram...",
            stage_zh="正在测算 20Hz 声学基频 F0 (Hz)、双声道电平 (dB) 与短时傅里叶频谱...",
        )
        dsp_data = extract_acoustic_telemetry(video_path, job_dir, duration=duration)

        def _on_ai_progress(msg_en: str, msg_zh: str, pct: int) -> None:
            _update_job_state(job_id, stage=msg_en, stage_zh=msg_zh, progress=pct)

        llm_report, model_used = analyze_video_forensics(
            video_path=video_path,
            duration=duration,
            context_hint=context_hint,
            dsp_data=dsp_data,
            model_id=model_id or None,
            on_progress=_on_ai_progress,
        )

        _update_job_state(
            job_id,
            progress=93,
            stage="Aligning multi-track timeline & 0.5× slow-motion rewind windows...",
            stage_zh="正在对齐多轨时间轴与 0.5× 破绽自动慢放回看窗口...",
        )
        fused = fuse_forensic_package(
            job_id=job_id,
            video_meta=video_meta,
            thumbs=thumbs,
            dsp=dsp_data,
            report=llm_report,
            model_used=model_used,
        )
        fused["original_filename"] = original_filename
        fused["created_at"] = time.time()
        fused["context_hint"] = context_hint

        result_file = job_dir / "result.json"
        result_file.write_text(json.dumps(fused, ensure_ascii=False, indent=2), encoding="utf-8")

        _update_job_state(
            job_id,
            status="completed",
            progress=100,
            stage="Forensic analysis complete",
            stage_zh="测谎分析完成",
        )
    except Exception as exc:
        traceback.print_exc()
        _update_job_state(
            job_id,
            status="failed",
            stage="Analysis failed",
            stage_zh="分析中断",
            error=str(exc),
        )


class SettingsPayload(BaseModel):
    api_key: Optional[str] = None
    model: Optional[str] = None
    proxy: Optional[str] = None
    persist: bool = True


class FollowupQuestionPayload(BaseModel):
    question: str
    model: Optional[str] = None
    lang: str = "en"


@app.get("/api/settings")
def api_get_settings() -> dict[str, Any]:
    key = get_api_key()
    return {
        "has_api_key": bool(key),
        "masked_key": mask_api_key(key),
        "current_model": get_default_model(),
        "models": ALLOWED_MODELS,
        "proxy": get_proxy() or "",
    }


@app.post("/api/settings")
def api_update_settings(payload: SettingsPayload) -> dict[str, Any]:
    set_runtime_settings(
        api_key=payload.api_key,
        model=payload.model,
        proxy=payload.proxy,
        persist_local=payload.persist,
    )
    return api_get_settings()


@app.get("/api/jobs")
def api_list_jobs() -> dict[str, Any]:
    items: list[dict[str, Any]] = []
    search_roots = [JOBS_DIR, EXAMPLES_DIR]
    seen_ids: set[str] = set()

    for root in search_roots:
        if not root.exists():
            continue
        for res_path in root.glob("*/result.json"):
            try:
                data = json.loads(res_path.read_text(encoding="utf-8"))
                jid = data["job_id"]
                if jid in seen_ids:
                    continue
                seen_ids.add(jid)
                verdict = data.get("verdict", {})
                slips = [s for s in data.get("slips", []) if s.get("is_deception_slip")]
                items.append(
                    {
                        "job_id": jid,
                        "title": data.get("title") or data.get("original_filename", "未命名视频"),
                        "title_en": data.get("title_en") or data.get("title") or data.get("original_filename", "Untitled Video"),
                        "original_filename": data.get("original_filename", ""),
                        "created_at": data.get("created_at", res_path.stat().st_mtime),
                        "duration": data.get("video", {}).get("duration", 0),
                        "thumb": (data.get("video", {}).get("thumbs") or [None])[0],
                        "deception_score": verdict.get("deception_score", 0),
                        "risk_level": verdict.get("risk_level", "LOW"),
                        "slip_count": len(slips),
                        "model_used": data.get("model_used", ""),
                        "is_example": root == EXAMPLES_DIR,
                    }
                )
            except Exception:
                continue

    items.sort(key=lambda x: (0 if x.get("is_example") else 1, x.get("created_at", 0)), reverse=True)
    return {"jobs": items}


@app.post("/api/analyze")
async def api_analyze_video(
    file: UploadFile = File(...),
    context_hint: str = Form(""),
    model: str = Form(""),
) -> dict[str, Any]:
    if not get_api_key():
        raise HTTPException(
            status_code=400,
            detail="GEMINI_API_KEY is not configured. Click 'API Key ⚙' in the top-right corner or add GEMINI_API_KEY to your .env file.",
        )

    filename = file.filename or "upload.mp4"
    suffix = Path(filename).suffix.lower() or ".mp4"
    allowed_exts = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v"}
    if suffix not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported video format '{suffix}'. Please upload MP4, MOV, WebM, or MKV.",
        )

    job_id = uuid.uuid4().hex[:10]
    job_dir = JOBS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)
    raw_path = job_dir / f"raw_upload{suffix}"

    with raw_path.open("wb") as out_f:
        shutil.copyfileobj(file.file, out_f)

    chosen_model = model.strip() if model.strip() else get_default_model()
    _update_job_state(
        job_id,
        status="processing",
        progress=3,
        stage="Video uploaded, starting multimodal forensic pipeline...",
        stage_zh="视频上传成功，正在启动多模态测谎流水线...",
    )

    worker = threading.Thread(
        target=_run_analysis_pipeline,
        args=(job_id, raw_path, filename, context_hint, chosen_model),
        daemon=True,
    )
    worker.start()

    return {"job_id": job_id, "status": "processing"}


@app.get("/api/jobs/{job_id}/status")
def api_job_status(job_id: str) -> dict[str, Any]:
    case_dir = _resolve_case_dir(job_id)
    result_file = case_dir / "result.json"
    with _JOB_LOCK:
        st = _JOB_STATES.get(job_id)
        if st:
            return dict(st)

    if result_file.exists():
        return {
            "job_id": job_id,
            "status": "completed",
            "progress": 100,
            "stage": "Forensic analysis complete",
            "stage_zh": "测谎分析完成",
            "error": None,
        }
    raise HTTPException(status_code=404, detail="Forensic job not found.")


@app.get("/api/jobs/{job_id}/result")
def api_job_result(job_id: str) -> JSONResponse:
    case_dir = _resolve_case_dir(job_id)
    result_file = case_dir / "result.json"
    if not result_file.exists():
        raise HTTPException(status_code=404, detail="Forensic result not ready or not found.")
    data = json.loads(result_file.read_text(encoding="utf-8"))
    return JSONResponse(content=data)


@app.get("/api/jobs/{job_id}/video.mp4")
def api_job_video(job_id: str) -> FileResponse:
    case_dir = _resolve_case_dir(job_id)
    video_file = case_dir / "video.mp4"
    if not video_file.exists():
        raise HTTPException(status_code=404, detail="Video file not found.")
    return FileResponse(path=video_file, media_type="video/mp4")


@app.get("/api/jobs/{job_id}/thumbs/{thumb_name}")
def api_job_thumb(job_id: str, thumb_name: str) -> FileResponse:
    case_dir = _resolve_case_dir(job_id)
    safe_name = Path(thumb_name).name
    thumb_file = case_dir / "thumbs" / safe_name
    if not thumb_file.exists():
        raise HTTPException(status_code=404, detail="Thumbnail not found.")
    return FileResponse(path=thumb_file, media_type="image/jpeg")


@app.delete("/api/jobs/{job_id}")
def api_delete_job(job_id: str) -> dict[str, Any]:
    safe_id = Path(job_id).name
    job_dir = JOBS_DIR / safe_id
    if job_dir.exists():
        shutil.rmtree(job_dir, ignore_errors=True)
    with _JOB_LOCK:
        _JOB_STATES.pop(safe_id, None)
    return {"ok": True}


@app.post("/api/jobs/{job_id}/ask")
def api_ask_followup(job_id: str, payload: FollowupQuestionPayload) -> dict[str, Any]:
    case_dir = _resolve_case_dir(job_id)
    result_file = case_dir / "result.json"
    if not result_file.exists():
        raise HTTPException(status_code=404, detail="Forensic archive not found.")
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    forensic_data = json.loads(result_file.read_text(encoding="utf-8"))
    answer = ask_forensic_question(
        forensic_result=forensic_data,
        question=payload.question.strip(),
        model_id=payload.model or None,
        lang=payload.lang or "en",
    )
    return {"answer": answer}


app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
def serve_index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")
