from __future__ import annotations

import os
from pathlib import Path
from typing import Optional
from dotenv import dotenv_values

PROJECT_ROOT = Path(__file__).resolve().parent.parent
STATIC_DIR = PROJECT_ROOT / "static"
DATA_DIR = PROJECT_ROOT / "data"
JOBS_DIR = DATA_DIR / "jobs"
EXAMPLES_DIR = PROJECT_ROOT / "examples"

for _d in (DATA_DIR, JOBS_DIR):
    _d.mkdir(parents=True, exist_ok=True)

ALLOWED_MODELS = [
    {
        "id": "gemini-4-hydrogen",
        "label": "Gemini 4 Hydrogen（推荐 · 极速多模态视频测谎）",
        "label_en": "Gemini 4 Hydrogen (Recommended · Fast Multimodal Polygraph)",
        "description": "Balanced high-FPS micro-expression tracking, verbatim speech disfluency detection, and low latency.",
    },
    {
        "id": "gemini-4-neon",
        "label": "Gemini 4 Neon（均衡高智推理）",
        "label_en": "Gemini 4 Neon (Balanced High-Intelligence Reasoning)",
        "description": "Enhanced semantic contradiction cross-checking and cognitive-load attribution.",
    },
    {
        "id": "gemini-4-carbon",
        "label": "Gemini 4 Carbon（旗舰深度审讯级推理）",
        "label_en": "Gemini 4 Carbon (Flagship Deep Interrogation Reasoning)",
        "description": "Maximum reasoning depth for long interviews, subtle verbal evasions, and multi-turn cross-examination.",
    },
]

DEFAULT_MODEL = "gemini-4-hydrogen"

_RUNTIME_OVERRIDES: dict[str, Optional[str]] = {
    "api_key": None,
    "model": None,
    "proxy": None,
}


def _read_project_env() -> dict[str, str]:
    """Reads configuration strictly from the project's own .env file."""
    env_file = PROJECT_ROOT / ".env"
    if not env_file.exists():
        return {}
    vals = dotenv_values(env_file)
    placeholder_tokens = {"", "your_gemini_api_key_here", "YOUR_GEMINI_API_KEY", "changeme"}
    return {
        k: str(v).strip()
        for k, v in vals.items()
        if v is not None and str(v).strip() not in placeholder_tokens
    }


def get_api_key() -> Optional[str]:
    """
    Resolves GEMINI_API_KEY in priority order:
      1. In-app Settings UI override
      2. Environment variable (GEMINI_API_KEY or GOOGLE_API_KEY)
      3. Project root .env file
    """
    if _RUNTIME_OVERRIDES["api_key"]:
        return _RUNTIME_OVERRIDES["api_key"]

    placeholder_tokens = {"", "your_gemini_api_key_here", "YOUR_GEMINI_API_KEY", "changeme"}
    for env_name in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
        val = os.environ.get(env_name, "").strip()
        if val not in placeholder_tokens:
            return val

    file_vals = _read_project_env()
    return file_vals.get("GEMINI_API_KEY") or file_vals.get("GOOGLE_API_KEY")


def get_proxy() -> Optional[str]:
    if _RUNTIME_OVERRIDES["proxy"] is not None:
        return _RUNTIME_OVERRIDES["proxy"] or None
    for env_name in ("HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY"):
        val = os.environ.get(env_name, "").strip()
        if val:
            return val
    file_vals = _read_project_env()
    return file_vals.get("HTTPS_PROXY") or file_vals.get("HTTP_PROXY")


def get_default_model() -> str:
    if _RUNTIME_OVERRIDES["model"]:
        return _RUNTIME_OVERRIDES["model"]
    return (
        os.environ.get("SCRUBBER_GEMINI_MODEL")
        or _read_project_env().get("SCRUBBER_GEMINI_MODEL")
        or DEFAULT_MODEL
    )


def set_runtime_settings(
    api_key: Optional[str] = None,
    model: Optional[str] = None,
    proxy: Optional[str] = None,
    persist_local: bool = False,
) -> None:
    if api_key is not None:
        cleaned = api_key.strip()
        if cleaned == "__CLEAR__":
            _RUNTIME_OVERRIDES["api_key"] = None
        elif cleaned:
            _RUNTIME_OVERRIDES["api_key"] = cleaned

    if model is not None and any(m["id"] == model for m in ALLOWED_MODELS):
        _RUNTIME_OVERRIDES["model"] = model

    if proxy is not None:
        _RUNTIME_OVERRIDES["proxy"] = proxy.strip()
        if _RUNTIME_OVERRIDES["proxy"]:
            os.environ["HTTPS_PROXY"] = _RUNTIME_OVERRIDES["proxy"]
            os.environ["HTTP_PROXY"] = _RUNTIME_OVERRIDES["proxy"]

    if persist_local:
        env_file = PROJECT_ROOT / ".env"
        existing = dict(dotenv_values(env_file)) if env_file.exists() else {}
        if api_key == "__CLEAR__":
            existing.pop("GEMINI_API_KEY", None)
        elif _RUNTIME_OVERRIDES["api_key"]:
            existing["GEMINI_API_KEY"] = _RUNTIME_OVERRIDES["api_key"]
        if _RUNTIME_OVERRIDES["model"]:
            existing["SCRUBBER_GEMINI_MODEL"] = _RUNTIME_OVERRIDES["model"]
        if _RUNTIME_OVERRIDES["proxy"] is not None:
            if _RUNTIME_OVERRIDES["proxy"]:
                existing["HTTPS_PROXY"] = _RUNTIME_OVERRIDES["proxy"]
            else:
                existing.pop("HTTPS_PROXY", None)
        lines = [f"{k}={v}" for k, v in existing.items() if v is not None]
        env_file.write_text("\n".join(lines) + "\n", encoding="utf-8")


def mask_api_key(key: Optional[str]) -> str:
    if not key:
        return ""
    if len(key) <= 10:
        return "***"
    return f"{key[:4]}••••••••{key[-4:]}"
