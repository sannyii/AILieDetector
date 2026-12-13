from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class SpeakerProfile(BaseModel):
    id: str = Field(description="Unique short speaker ID such as 'spk_1' or 'spk_2'.")
    name: str = Field(
        description="Display name in original/English uppercase form, e.g. 'SAM ALTMAN', 'SEN. KENNEDY', 'JENSEN HUANG'."
    )
    name_zh: str = Field(
        default="",
        description="Chinese display name, e.g. '山姆·奥特曼', '肯尼迪参议员', '黄仁勋', '受访者'.",
    )
    role: Literal["subject", "interviewer", "other"] = Field(
        description="Role in the conversation: 'subject' for the main person being evaluated for truthfulness, 'interviewer' for the questioner."
    )


class UtteranceSegment(BaseModel):
    speaker_id: str = Field(description="Speaker ID matching one of speakers[].id.")
    start_time: float = Field(description="Exact start timestamp in seconds (e.g. 4.12).")
    end_time: float = Field(description="Exact end timestamp in seconds (e.g. 6.05).")
    verbatim_text: str = Field(
        description="100% verbatim transcript preserving every stutter, self-correction ('I make no'), false start ('I I\\'m'), repetition, and filler word."
    )
    answer_delay_sec: Optional[float] = Field(
        default=None,
        description="If replying to a question or prompt, response latency in seconds between question end and first spoken syllable (e.g. 0.18).",
    )
    self_corrections: int = Field(
        default=0,
        description="Count of mid-sentence aborts, word replacements, or self-corrections inside this utterance.",
    )
    restarts: int = Field(
        default=0,
        description="Count of stuttered/repeated word or phrase starts inside this utterance (e.g. 'I, I\\'m' or '我、我其实').",
    )


class ForensicSlipEvent(BaseModel):
    id: str = Field(description="Unique event ID such as 'evt_1', 'evt_2'.")
    timestamp: float = Field(description="Exact focal timestamp in seconds where the anomaly peaks.")
    start_time: float = Field(description="Start of the anomaly window in seconds.")
    end_time: float = Field(description="End of the anomaly window in seconds.")
    speaker_id: str = Field(description="Speaker ID involved in this event.")
    category: Literal[
        "QUESTION",
        "SELF_CORRECTION",
        "RESTART",
        "BROWS_EYES",
        "MICRO_SMILE",
        "VOCAL_PITCH",
        "PAUSE_EVASION",
        "CONTRADICTION",
    ] = Field(description="Forensic event category.")
    is_deception_slip: bool = Field(
        description="True when this is an involuntary behavioral/vocal/verbal slip by a subject that should trigger 0.5x slow-motion instant replay; False for pure context markers like QUESTION."
    )
    timeline_label: str = Field(
        description="Compact English badge label for the NLE timeline ruler (<= 22 chars), e.g. 'QUESTION, MONEY', 'SELF-CORRECTION', 'BROWS UP', 'SMILE', 'RESTART \"I, I\\'m\"'."
    )
    timeline_label_zh: str = Field(
        default="",
        description="Compact Chinese badge label for the NLE timeline ruler (<= 12 chars), e.g. '金钱质询', '半截改口', '挑眉瞪眼', '防御微笑', '重复起句'.",
    )
    hud_tag: str = Field(
        description="Uppercase English forensic callout header on Face Cam, e.g. 'SELF-CORRECTION', 'BROWS UP, EYES WIDE', 'RESTART \"I, I\\'m\"', 'SMILE', 'PITCH SPIKE'."
    )
    hud_tag_zh: str = Field(
        default="",
        description="Concise Chinese forensic callout header on Face Cam, e.g. '即时改口 · 自我修正', '挑眉瞪眼 · 微表情', '句首口吃 · 重复起句', '防御性微笑'.",
    )
    hud_subtext: str = Field(
        description="Short punchy 1-line Chinese forensic detail under hud_tag (<= 36 chars), e.g. '先说 \"I make\" 随即急刹改口 \"no\"'."
    )
    hud_subtext_en: str = Field(
        default="",
        description="Short punchy 1-line English forensic detail under hud_tag (<= 40 chars), e.g. '\"I make\" then cuts off with \"no\"', 'started the line twice'.",
    )
    modality: Literal["AUDIO", "FACE", "AUDIO + FACE", "VERBAL"] = Field(
        description="Which forensic channel caught this signal."
    )
    severity: int = Field(
        ge=0,
        le=100,
        description="Deception / cognitive-load severity score from 0 to 100.",
    )
    quote: str = Field(description="Exact spoken words occurring around this timestamp.")
    facial_cue: str = Field(
        description="Concrete facial micro-expression observation in Chinese."
    )
    facial_cue_en: str = Field(
        default="",
        description="Concrete facial micro-expression observation in English.",
    )
    vocal_cue: str = Field(
        description="Concrete vocal prosody observation in Chinese."
    )
    vocal_cue_en: str = Field(
        default="",
        description="Concrete vocal prosody observation in English.",
    )
    forensic_analysis: str = Field(
        description="Concise Chinese forensic behavioral analysis explaining why this slip leaks cognitive load, suppression, or deception."
    )
    forensic_analysis_en: str = Field(
        default="",
        description="Concise English forensic behavioral analysis explaining why this slip leaks cognitive load, suppression, or deception.",
    )


class ForensicVerdict(BaseModel):
    deception_score: int = Field(
        ge=0,
        le=100,
        description="Overall estimated deception / concealment risk index (0 = completely candid, 100 = severe multi-channel deception indicators).",
    )
    credibility_score: int = Field(
        ge=0,
        le=100,
        description="Overall credibility index (0 to 100).",
    )
    risk_level: Literal["LOW", "MODERATE", "HIGH", "CRITICAL"] = Field(
        description="Categorical deception risk tier."
    )
    verdict_headline: str = Field(
        description="Sharp 1-sentence Chinese verdict headline summarizing the lie-detection outcome."
    )
    verdict_headline_en: str = Field(
        default="",
        description="Sharp 1-sentence English verdict headline summarizing the lie-detection outcome.",
    )
    executive_summary: str = Field(
        description="2-4 sentence Chinese forensic summary synthesizing audio disfluencies, pitch shifts, micro-expressions, and semantic evasions."
    )
    executive_summary_en: str = Field(
        default="",
        description="2-4 sentence English forensic summary synthesizing audio disfluencies, pitch shifts, micro-expressions, and semantic evasions.",
    )
    baseline_profile: str = Field(
        description="Chinese summary of the subject's calm baseline behavior vs stressed deviations."
    )
    baseline_profile_en: str = Field(
        default="",
        description="English summary of the subject's calm baseline behavior vs stressed deviations.",
    )
    key_contradictions: list[str] = Field(
        description="2-5 bullet points in Chinese listing the strongest concrete verbal/vocal/facial mismatches with timestamps."
    )
    key_contradictions_en: list[str] = Field(
        default_factory=list,
        description="2-5 bullet points in English listing the strongest concrete verbal/vocal/facial mismatches with timestamps.",
    )
    followup_questions: list[str] = Field(
        description="3 sharp cross-examination follow-up questions in Chinese designed to probe the detected weak spots."
    )
    followup_questions_en: list[str] = Field(
        default_factory=list,
        description="3 sharp cross-examination follow-up questions in English designed to probe the detected weak spots.",
    )


class ForensicLLMReport(BaseModel):
    title: str = Field(
        description="Concise descriptive Chinese case title, e.g. '参议院听证会：薪酬与股权质询'."
    )
    title_en: str = Field(
        default="",
        description="Concise descriptive English case title, e.g. 'Senate hearing, the money question'.",
    )
    language: str = Field(description="Primary spoken language code, e.g. 'en' or 'zh'.")
    primary_subject_id: str = Field(
        description="The speaker_id of the primary subject being analyzed for deception."
    )
    speakers: list[SpeakerProfile]
    utterances: list[UtteranceSegment]
    slips: list[ForensicSlipEvent]
    verdict: ForensicVerdict
