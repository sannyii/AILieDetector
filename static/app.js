import { FaceLandmarker, FilesetResolver } from "/static/vendor/mediapipe/vision_bundle.mjs";

/* =========================================================================
   Scrubber AI — Multimodal Video Polygraph & Micro-Expression Workstation
   Full Bilingual (中文 / English) Real-Time Switching Edition
   ========================================================================= */

const I18N = {
  zh: {
    pageTitle: "Scrubber AI — 多模态视频测谎与微表情破绽分析系统",
    langBtn: "🌐 EN",
    dropTitle: "松开鼠标上传视频进行 AI 测谎",
    dropSub: "自动分离声轨基频 (Hz)、停顿与口误，同步追踪眉眼唇微表情",
    waitingVideo: "等待上传或选择测谎视频...",
    verdictBtnTip: "点击展开详细测谎鉴定报告",
    btnUpload: "＋ 上传视频测谎",
    btnWebcam: "🎥 现场录制",
    btnWebcamTip: "使用摄像头现场录制一段回答进行测谎",
    btnCases: "📂 案例库",
    btnCasesTip: "查看已分析案例库",
    btnReport: "📋 测谎报告",
    btnReportTip: "打开完整测谎报告、破绽列表与 AI 审讯追问",
    playPauseTip: "点击播放 / 暂停 (Space)",
    autoRewindOn: "↺ 自动慢放: 开",
    autoRewindOff: "↺ 自动慢放: 关",
    autoRewindTip: "开启后：每当检测到口误/微表情破绽，系统自动倒带并以 0.5× 慢动作回放",
    overlayModeTip: "切换面部网格与追踪框显示模式",
    overlayAudioFace: "声学 + 面部",
    overlayFaceOnly: "仅面部网格",
    overlayClean: "纯净原画",
    settingsTip: "AI 推理通道与模型设置",

    welcomeBadge: "多模态视频测谎工作台 · GEMINI 4 + MEDIAPIPE + 20HZ DSP",
    welcomeTitle: "Scrubber AI 视频测谎系统",
    welcomeDescHtml:
      "逐秒拆解任意访谈、听证或对质视频：实时分离<strong>声带基频 (Hz)</strong>、<strong>回答延迟 (s)</strong>、<strong>自我修正与重复起句</strong>，同步 60FPS 追踪<strong>眉毛、瞳孔、眼睑与唇部微表情</strong>，并在每一处说谎破绽自动倒带进行 <strong>0.5× 慢动作回放</strong>。",
    welcomeUploadBtn: "＋ 上传本地视频开始测谎",
    welcomeWebcamBtn: "🎥 开启摄像头现场录制测谎",
    recentCasesHdr: "已分析的测谎档案（点击直接加载）",

    paneProgram: "主监看窗",
    paneFaceCam: "微表情特写",
    paneVoice: "声学检视器",
    mpLoading: "加载 3D 面部网格...",
    mpReadyGpu: "478点微表情追踪在线",
    mpReadyCpu: "微表情追踪在线 (CPU)",
    mpFallback: "视觉聚焦模式",
    hudSpeaking: "发言中",
    rewindBanner: "↺ 捕捉到破绽 · 自动倒带 0.5× 慢动作回放",
    onCamera: "画面锁定",
    faceCamBoxTag: "面部特写",
    browLipMini: (b, l) => `挑眉 ${b}% · 抿唇 ${l}%`,
    microBrowWide: "挑眉瞪眼 · 微表情",
    microSmile: "嘴角微表情笑",

    pitchSuffix: "声带基频",
    pitchListening: "倾听中",
    pitchPause: "停顿",
    baselineFmt: (hz) => `基线 ${hz} Hz`,
    deltaBaseFmt: (sign, hz) => `${sign} (基线 ${hz} Hz)`,
    lblLevel: "电平 LEVEL",
    lblSpeechRate: "语速",
    lblSelfCorrections: "半截改口 / 自我修正",
    lblRestarts: "句首口吃 / 重复起句",
    lblAnswerDelay: "回答延迟",
    lblStress: "综合压力指数",
    waiting: "等待发言",
    rateWords: "词/秒",
    rateChars: "字/秒",

    tlHeader: "时间轴",
    tlSource: "原片",
    stepBackTip: "后退 0.1 秒 (←)",
    stepFwdTip: "前进 0.1 秒 (→)",
    btnPrevSlip: "⏮ 上一破绽",
    btnNextSlip: "下一破绽 ⏭",
    slipCountFmt: (n) => `破绽 ${n} 处`,
    tlZoom: "缩放",
    totalDurFmt: (tc) => `总长 ${tc}`,
    thMarkers: "破绽标记",
    thVideo: "视频帧",
    thWaveform: "声波",
    thSpectrum: "频谱",
    thPitchSub: "+ 基频曲线",
    thEdit: "回放",
    thSpeedSub: "自动变速",

    riskBadgeFmt: (score, tier) => `欺骗风险 ${score}/100 · ${tier}`,
    tierShort: { LOW: "低风险", MODERATE: "中度存疑", HIGH: "高度疑似隐瞒", CRITICAL: "高危欺骗特征" },
    tierLong: { LOW: "低风险 (LOW)", MODERATE: "中度存疑 (MOD)", HIGH: "高风险 (HIGH)", CRITICAL: "极高危 (CRIT)" },

    drawerKicker: "多模态测谎鉴定报告",
    drawerTitle: "AI 多模态测谎鉴定与破绽拆解",
    lblDeceptionScore: "欺骗/隐瞒风险指数",
    lblCredibilityScore: "陈述可信度",
    lblRiskTier: "风险等级",
    lblBaselinePrefix: "基线对比：",
    hdrContradictions: "核心言行矛盾点",
    hdrSlipsTimeline: "逐秒破绽时间轴（点击 0.5× 慢放复核）",
    slipFacialLbl: "面部微表情：",
    slipVocalLbl: "声学与语流：",
    slipReplayBtn: "↺ 0.5× 慢动作回放此破绽",
    hdrFollowup: "建议审讯追问 & AI 交叉质询",
    askPlaceholder: "向 AI 测谎专家追问某个时间点或话术细节...",
    btnAsk: "追问",
    btnAsking: "分析中...",
    askThinking: "正在调取逐秒声学与微表情档案交叉比对...",

    uploadModalTitle: "上传视频进行 AI 多模态测谎",
    dzTitle: "点击选择视频文件，或直接拖拽视频到此",
    dzSelectedFmt: (name, mb) => `已选择：${name} (${mb} MB)`,
    dzSub: "支持 MP4 / MOV / WebM / MKV（建议 5 秒 – 10 分钟的访谈、听证、对质或自拍视频）",
    lblContextHint: "背景提示 / 重点核查问题（可选）",
    contextHintPlaceholder: "例如：核查受访者关于薪酬/芯片流向/不在场证明的回答是否隐瞒实情...",
    lblModelSelect: "多模态推理模型",
    btnCancel: "取消",
    btnStartAnalyze: "开始逐秒测谎分析",
    uploadingStage: "正在上传视频文件...",

    webcamModalTitle: "🎥 摄像头现场录制测谎",
    lblWebcamContext: "审讯问题 / 测试背景（可选）",
    webcamContextPlaceholder: "例如：请回答昨晚 9 点你在哪里？或者讲述两真一假让 AI 揪出假话",
    btnStartRec: "● 开始录制",
    btnStopRec: "■ 停止录制",
    btnReRec: "● 重新录制",
    btnSubmitRec: "提交录制视频测谎",
    webcamErrFmt: (msg) => `无法访问摄像头或麦克风：${msg}`,

    casesModalTitle: "📂 已分析测谎案例库",
    emptyCasesMsg: "暂无已分析视频，请点击「上传视频测谎」开始。",
    caseMetaFmt: (dur, score, slips) => `${dur} · 风险 ${score}/100 · 破绽 ${slips} 处`,

    settingsModalTitle: "⚙ Gemini API 密钥与引擎设置",
    lblDefaultModel: "默认多模态测谎模型",
    lblApiKey: "Gemini API Key",
    apiKeyPlaceholder: "填入您的 Google AI Studio API 密钥 (AIza...)",
    apiKeyHelpText: "可从 Google AI Studio 获取密钥：",
    lblProxy: "HTTPS 代理（可选，直连留空即可）",
    proxyPlaceholder: "例如 http://127.0.0.1:7890",
    btnSaveSettings: "保存设置",
    settingsSaved: "设置已保存并生效！",
    keyReadyFmt: (mask) => `已配置 (${mask})`,
    keyMissing: "待配置 API Key",
    apiBtnReady: "API 已就绪",
    apiBtnSet: "配置 API",
    missingKeyMsg: "尚未配置 Gemini API Key（上传新视频分析需配置密钥）。",
    missingKeyAction: "立即配置 API Key →",
  },

  en: {
    pageTitle: "Scrubber AI — Multimodal Video Polygraph & Micro-Expression Analyzer",
    langBtn: "🌐 中文",
    dropTitle: "Drop Video to Run AI Lie Detection",
    dropSub: "Splits vocal pitch (Hz), pauses & verbal slips while tracking brow, eye & lip micro-expressions",
    waitingVideo: "Waiting for video upload or case selection...",
    verdictBtnTip: "Click to open full Forensic Credibility Report",
    btnUpload: "＋ Upload Video",
    btnWebcam: "🎥 Record Live",
    btnWebcamTip: "Record a live answer via webcam & mic for polygraph analysis",
    btnCases: "📂 Cases",
    btnCasesTip: "Browse analyzed forensic cases",
    btnReport: "📋 Report",
    btnReportTip: "Open full forensic report, slip cards & AI cross-examination",
    playPauseTip: "Play / Pause (Space)",
    autoRewindOn: "↺ Auto Slow-Mo: ON",
    autoRewindOff: "↺ Auto Slow-Mo: OFF",
    autoRewindTip: "Automatically rewinds and plays back every detected slip in 0.5× slow-motion",
    overlayModeTip: "Cycle facial mesh & tracker overlay mode",
    overlayAudioFace: "AUDIO + FACE",
    overlayFaceOnly: "FACE MESH",
    overlayClean: "CLEAN VIDEO",
    settingsTip: "AI Engine & Model Settings",

    welcomeBadge: "MULTIMODAL FORENSIC POLYGRAPH · GEMINI 4 + MEDIAPIPE + 20HZ DSP",
    welcomeTitle: "Scrubber AI Video Lie Detector",
    welcomeDescHtml:
      "Dissects any interview, hearing, or interrogation second by second: isolates <strong>vocal pitch (Hz)</strong>, <strong>answer delay (s)</strong>, <strong>self-corrections & restarts</strong>, tracks 60FPS <strong>brows, pupils, eyelids & lips</strong>, and auto-rewinds every slip in <strong>0.5× slow-motion</strong>.",
    welcomeUploadBtn: "＋ Upload Video to Analyze",
    welcomeWebcamBtn: "🎥 Record Live via Webcam",
    recentCasesHdr: "Analyzed Forensic Cases (Click to Load)",

    paneProgram: "PROGRAM",
    paneFaceCam: "FACE CAM",
    paneVoice: "VOICE INSPECTOR",
    mpLoading: "Loading 3D Face Mesh...",
    mpReadyGpu: "478-pt Face Mesh Online",
    mpReadyCpu: "Face Mesh Online (CPU)",
    mpFallback: "Visual Focus Mode",
    hudSpeaking: "speaking",
    rewindBanner: "↺ SLIP DETECTED · AUTO-REWIND 0.5× SLOW-MO",
    onCamera: "on camera",
    faceCamBoxTag: "FACE CAM",
    browLipMini: (b, l) => `Brow ${b}% · Lip ${l}%`,
    microBrowWide: "BROWS UP, EYES WIDE",
    microSmile: "MICRO-SMILE",

    pitchSuffix: "PITCH",
    pitchListening: "listening",
    pitchPause: "pause",
    baselineFmt: (hz) => `baseline ${hz} Hz`,
    deltaBaseFmt: (sign, hz) => `${sign} vs his ${hz} Hz`,
    lblLevel: "LEVEL",
    lblSpeechRate: "SPEECH RATE",
    lblSelfCorrections: "SELF-CORRECTIONS",
    lblRestarts: "RESTARTS",
    lblAnswerDelay: "ANSWER DELAY",
    lblStress: "STRESS",
    waiting: "waiting",
    rateWords: "words/s",
    rateChars: "chars/s",

    tlHeader: "TIMELINE",
    tlSource: "source",
    stepBackTip: "Step back 0.1s (←)",
    stepFwdTip: "Step forward 0.1s (→)",
    btnPrevSlip: "⏮ Prev Slip",
    btnNextSlip: "Next Slip ⏭",
    slipCountFmt: (n) => `${n} Slips`,
    tlZoom: "ZOOM",
    totalDurFmt: (tc) => `total ${tc}`,
    thMarkers: "MARKERS",
    thVideo: "VIDEO",
    thWaveform: "WAVEFORM",
    thSpectrum: "SPECTRUM",
    thPitchSub: "+ pitch",
    thEdit: "EDIT",
    thSpeedSub: "speed",

    riskBadgeFmt: (score, tier) => `DECEPTION RISK ${score}/100 · ${tier}`,
    tierShort: { LOW: "LOW RISK", MODERATE: "MODERATE", HIGH: "HIGH RISK", CRITICAL: "CRITICAL" },
    tierLong: { LOW: "LOW RISK", MODERATE: "MODERATE", HIGH: "HIGH RISK", CRITICAL: "CRITICAL" },

    drawerKicker: "FORENSIC CREDIBILITY REPORT",
    drawerTitle: "Multimodal Polygraph & Slip Breakdown",
    lblDeceptionScore: "Deception Risk",
    lblCredibilityScore: "Credibility",
    lblRiskTier: "Risk Tier",
    lblBaselinePrefix: "Baseline Profile: ",
    hdrContradictions: "Key Verbal & Non-Verbal Contradictions",
    hdrSlipsTimeline: "Second-by-Second Slips (Click for 0.5× Replay)",
    slipFacialLbl: "Facial Micro-Expression: ",
    slipVocalLbl: "Vocal & Prosody: ",
    slipReplayBtn: "↺ 0.5× Slow-Mo Replay",
    hdrFollowup: "Suggested Follow-Ups & AI Cross-Examination",
    askPlaceholder: "Ask the AI forensic expert about any timestamp or claim...",
    btnAsk: "Ask",
    btnAsking: "Thinking...",
    askThinking: "Cross-referencing verbatim transcript, pitch curve & micro-expressions...",

    uploadModalTitle: "Upload Video for Multimodal AI Lie Detection",
    dzTitle: "Click to choose a video file, or drag & drop here",
    dzSelectedFmt: (name, mb) => `Selected: ${name} (${mb} MB)`,
    dzSub: "Supports MP4 / MOV / WebM / MKV (5s – 10m interviews, hearings, or statements)",
    lblContextHint: "Case Context / Focus Question (Optional)",
    contextHintPlaceholder: "e.g., Check truthfulness regarding compensation, chip exports, or alibi...",
    lblModelSelect: "Multimodal Reasoning Model",
    btnCancel: "Cancel",
    btnStartAnalyze: "Start Second-by-Second Analysis",
    uploadingStage: "Uploading video file...",

    webcamModalTitle: "🎥 Live Webcam Polygraph Recording",
    lblWebcamContext: "Interrogation Question / Context (Optional)",
    webcamContextPlaceholder: "e.g., Where were you at 9 PM last night? Or tell two truths and a lie",
    btnStartRec: "● Start Recording",
    btnStopRec: "■ Stop Recording",
    btnReRec: "● Record Again",
    btnSubmitRec: "Analyze Recording",
    webcamErrFmt: (msg) => `Cannot access camera or microphone: ${msg}`,

    casesModalTitle: "📂 Analyzed Forensic Cases",
    emptyCasesMsg: "No analyzed videos yet. Click '+ Upload Video' to begin.",
    caseMetaFmt: (dur, score, slips) => `${dur} · Risk ${score}/100 · ${slips} Slips`,

    settingsModalTitle: "⚙ Gemini API Key & Engine Settings",
    lblDefaultModel: "Default Multimodal Model",
    lblApiKey: "Gemini API Key",
    apiKeyPlaceholder: "Paste your Google AI Studio API Key (AIza...)",
    apiKeyHelpText: "Get an API key from Google AI Studio:",
    lblProxy: "HTTPS Proxy (Optional, leave blank for direct)",
    proxyPlaceholder: "e.g., http://127.0.0.1:7890",
    btnSaveSettings: "Save Settings",
    settingsSaved: "Settings saved and applied!",
    keyReadyFmt: (mask) => `Configured (${mask})`,
    keyMissing: "Not Configured",
    apiBtnReady: "API Ready",
    apiBtnSet: "Set API Key",
    missingKeyMsg: "Gemini API Key is required to analyze new videos.",
    missingKeyAction: "Configure API Key →",
  },
};

const state = {
  // Default to English ("en") for open-source distribution; supports 1-click live switch to Chinese ("zh")
  lang: localStorage.getItem("scrubber_lang") === "zh" ? "zh" : "en",
  mpStatusKey: "mpLoading",
  currentCase: null,
  jobs: [],
  settings: null,
  autoRewind: true,
  overlayMode: "AUDIO_FACE", // "AUDIO_FACE" | "FACE_ONLY" | "CLEAN"
  timelineZoom: 1.0,

  // Slow-Mo Auto-Rewind Director State
  slowMoSession: null,
  autoRewoundIds: new Set(),

  // MediaPipe FaceLandmarker State
  faceLandmarker: null,
  mpReady: false,
  lastMpTimestamp: 0,
  lastVideoTimeDetected: -1,
  latestLandmarks: null,
  latestBlendshapes: null,

  // Smoothed robotic Face Cam crop box (normalized 0..1)
  smoothBox: { cx: 0.5, cy: 0.38, size: 0.34, initialized: false },
  currentZoomFactor: 3.1,

  // VU Peak Hold
  peakHoldL: 0,
  peakHoldR: 0,

  // Cached Offscreen Spectrogram Bitmap
  specOffscreen: null,

  // Upload & Webcam Recording
  selectedFile: null,
  mediaStream: null,
  mediaRecorder: null,
  recordedChunks: [],
  recordedBlob: null,
  recStartTime: 0,
  recTimerInterval: null,
};

function tr(key) {
  return I18N[state.lang]?.[key] ?? I18N.zh[key] ?? key;
}

function pickBilingual(obj, zhField, enField) {
  if (!obj) return "";
  if (state.lang === "en") {
    const enVal = obj[enField];
    if (Array.isArray(enVal)) return enVal.length ? enVal : (obj[zhField] || []);
    return enVal || obj[zhField] || "";
  }
  const zhVal = obj[zhField];
  if (Array.isArray(zhVal)) return zhVal.length ? zhVal : (obj[enField] || []);
  return zhVal || obj[enField] || "";
}

function speakerDisplayName(sp) {
  if (!sp) return "SUBJECT";
  return state.lang === "zh" ? (sp.name_zh || sp.name) : (sp.name || sp.name_zh);
}

// DOM References
const el = {
  dropOverlay: document.getElementById("dropOverlay"),
  welcomeScreen: document.getElementById("welcomeScreen"),
  welcomeDesc: document.getElementById("welcomeDesc"),
  recentCasesWelcome: document.getElementById("recentCasesWelcome"),
  welcomeCasesList: document.getElementById("welcomeCasesList"),

  caseTitle: document.getElementById("caseTitle"),
  verdictBadgeBtn: document.getElementById("verdictBadgeBtn"),
  verdictPillText: document.getElementById("verdictPillText"),
  casesCountBadge: document.getElementById("casesCountBadge"),

  playSpeedPill: document.getElementById("playSpeedPill"),
  playSpeedIcon: document.getElementById("playSpeedIcon"),
  playSpeedText: document.getElementById("playSpeedText"),
  autoRewindBtn: document.getElementById("autoRewindBtn"),
  autoRewindText: document.getElementById("autoRewindText"),
  overlayModeBtn: document.getElementById("overlayModeBtn"),
  overlayModeText: document.getElementById("overlayModeText"),
  langToggleBtn: document.getElementById("langToggleBtn"),
  langToggleText: document.getElementById("langToggleText"),

  programVideo: document.getElementById("programVideo"),
  programOverlay: document.getElementById("programOverlay"),
  faceDetectorStatus: document.getElementById("faceDetectorStatus"),
  speakerHudBadge: document.getElementById("speakerHudBadge"),
  speakerHudName: document.getElementById("speakerHudName"),
  programTimecode: document.getElementById("programTimecode"),
  rewindBanner: document.getElementById("rewindBanner"),
  karaokeSubtitle: document.getElementById("karaokeSubtitle"),

  faceCamCanvas: document.getElementById("faceCamCanvas"),
  faceZoomLabel: document.getElementById("faceZoomLabel"),
  blendshapeMini: document.getElementById("blendshapeMini"),
  faceSlipCallout: document.getElementById("faceSlipCallout"),
  faceCalloutTag: document.getElementById("faceCalloutTag"),
  faceCalloutSub: document.getElementById("faceCalloutSub"),
  faceMicroPill: document.getElementById("faceMicroPill"),
  faceSubjectName: document.getElementById("faceSubjectName"),

  pitchLabel: document.getElementById("pitchLabel"),
  pitchValue: document.getElementById("pitchValue"),
  pitchDelta: document.getElementById("pitchDelta"),
  levelDbValue: document.getElementById("levelDbValue"),
  vuBarL: document.getElementById("vuBarL"),
  vuBarR: document.getElementById("vuBarR"),
  metricSpeechRate: document.getElementById("metricSpeechRate"),
  metricSelfCorrections: document.getElementById("metricSelfCorrections"),
  metricRestarts: document.getElementById("metricRestarts"),
  metricAnswerDelay: document.getElementById("metricAnswerDelay"),
  stressValue: document.getElementById("stressValue"),
  stressSegments: document.getElementById("stressSegments"),

  tlPlayBtn: document.getElementById("tlPlayBtn"),
  tlStepBackBtn: document.getElementById("tlStepBackBtn"),
  tlStepFwdBtn: document.getElementById("tlStepFwdBtn"),
  tlTimeReadout: document.getElementById("tlTimeReadout"),
  tlDurationReadout: document.getElementById("tlDurationReadout"),
  slipSummaryLabel: document.getElementById("slipSummaryLabel"),
  prevSlipBtn: document.getElementById("prevSlipBtn"),
  nextSlipBtn: document.getElementById("nextSlipBtn"),
  tlZoomSlider: document.getElementById("tlZoomSlider"),
  tlZoomVal: document.getElementById("tlZoomVal"),

  timelineScroll: document.getElementById("timelineScroll"),
  timelineWorld: document.getElementById("timelineWorld"),
  rulerTrack: document.getElementById("rulerTrack"),
  videoFilmstripTrack: document.getElementById("videoFilmstripTrack"),
  speakerTrackHeaders: document.getElementById("speakerTrackHeaders"),
  speakerTracksContainer: document.getElementById("speakerTracksContainer"),
  waveformCanvas: document.getElementById("waveformCanvas"),
  spectrumCanvas: document.getElementById("spectrumCanvas"),
  speedTrack: document.getElementById("speedTrack"),
  playheadLine: document.getElementById("playheadLine"),

  // Drawer
  reportDrawer: document.getElementById("reportDrawer"),
  repDeceptionScore: document.getElementById("repDeceptionScore"),
  repCredibilityScore: document.getElementById("repCredibilityScore"),
  repRiskTier: document.getElementById("repRiskTier"),
  repHeadline: document.getElementById("repHeadline"),
  repSummary: document.getElementById("repSummary"),
  repBaseline: document.getElementById("repBaseline"),
  repContradictions: document.getElementById("repContradictions"),
  repSlipCount: document.getElementById("repSlipCount"),
  repSlipsList: document.getElementById("repSlipsList"),
  repFollowupChips: document.getElementById("repFollowupChips"),
  askInput: document.getElementById("askInput"),
  askSubmitBtn: document.getElementById("askSubmitBtn"),
  askAnswerBox: document.getElementById("askAnswerBox"),

  // Upload Modal
  uploadModal: document.getElementById("uploadModal"),
  videoFileInput: document.getElementById("videoFileInput"),
  fileDropZone: document.getElementById("fileDropZone"),
  dzFileName: document.getElementById("dzFileName"),
  contextHintInput: document.getElementById("contextHintInput"),
  analyzeModelSelect: document.getElementById("analyzeModelSelect"),
  analysisProgressBox: document.getElementById("analysisProgressBox"),
  progressStageText: document.getElementById("progressStageText"),
  progressPctText: document.getElementById("progressPctText"),
  progressBarFill: document.getElementById("progressBarFill"),
  uploadErrorBox: document.getElementById("uploadErrorBox"),
  startAnalyzeBtn: document.getElementById("startAnalyzeBtn"),

  // Webcam Modal
  webcamModal: document.getElementById("webcamModal"),
  webcamPreview: document.getElementById("webcamPreview"),
  recTimerBadge: document.getElementById("recTimerBadge"),
  webcamContextInput: document.getElementById("webcamContextInput"),
  webcamErrorBox: document.getElementById("webcamErrorBox"),
  recToggleBtn: document.getElementById("recToggleBtn"),
  useRecordingBtn: document.getElementById("useRecordingBtn"),

  // Cases & Settings Modals
  casesModal: document.getElementById("casesModal"),
  casesListContainer: document.getElementById("casesListContainer"),
  settingsModal: document.getElementById("settingsModal"),
  apiKeyDot: document.getElementById("apiKeyDot"),
  providerStatusBadge: document.getElementById("providerStatusBadge"),
  missingKeyBanner: document.getElementById("missingKeyBanner"),
  jumpToSettingsBtn: document.getElementById("jumpToSettingsBtn"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  apiKeyStatusTag: document.getElementById("apiKeyStatusTag"),
  defaultModelSelect: document.getElementById("defaultModelSelect"),
  proxyInput: document.getElementById("proxyInput"),
  settingsMsg: document.getElementById("settingsMsg"),
};

/* -------------------------------------------------------------------------
   0. Bilingual Live Switcher
   ------------------------------------------------------------------------- */
function applyLanguage() {
  document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
  document.title = tr("pageTitle");
  el.langToggleText.textContent = tr("langBtn");

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    // Preserve dynamic caseTitle if a case is loaded
    if (node === el.caseTitle && state.currentCase) return;
    if (node === el.dzFileName && state.selectedFile) return;
    const val = tr(key);
    if (typeof val === "string") node.textContent = val;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const key = node.getAttribute("data-i18n-placeholder");
    node.setAttribute("placeholder", tr(key));
  });

  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    const key = node.getAttribute("data-i18n-title");
    node.setAttribute("title", tr(key));
  });

  el.welcomeDesc.innerHTML = tr("welcomeDescHtml");
  el.faceDetectorStatus.textContent = tr(state.mpStatusKey);
  el.autoRewindText.textContent = state.autoRewind ? tr("autoRewindOn") : tr("autoRewindOff");

  const modeMap = {
    AUDIO_FACE: tr("overlayAudioFace"),
    FACE_ONLY: tr("overlayFaceOnly"),
    CLEAN: tr("overlayClean"),
  };
  el.overlayModeText.textContent = modeMap[state.overlayMode];

  if (state.selectedFile) {
    const mb = (state.selectedFile.size / (1024 * 1024)).toFixed(1);
    el.dzFileName.textContent = tr("dzSelectedFmt")(state.selectedFile.name, mb);
  }

  populateModelSelects();
  renderCasesLists();

  if (state.currentCase) {
    refreshActiveCaseHeaderAndReport();
    renderTimeline();
  }
}

function toggleLanguage() {
  state.lang = state.lang === "zh" ? "en" : "zh";
  localStorage.setItem("scrubber_lang", state.lang);
  applyLanguage();
}

/* -------------------------------------------------------------------------
   1. Initialization & Segmented LED Meters
   ------------------------------------------------------------------------- */
const NUM_LED = 26;

function initLedBars() {
  for (const container of [el.vuBarL, el.vuBarR, el.stressSegments]) {
    container.innerHTML = "";
    for (let i = 0; i < NUM_LED; i++) {
      const seg = document.createElement("div");
      seg.className = "led-seg";
      container.appendChild(seg);
    }
  }
}

function updateLedBar(container, ratio, peakIndex = -1) {
  const activeCount = Math.round(Math.max(0, Math.min(1, ratio)) * NUM_LED);
  const children = container.children;
  for (let i = 0; i < children.length; i++) {
    let cls = "led-seg";
    if (i < activeCount) {
      if (i < 16) cls += " on-green";
      else if (i < 21) cls += " on-amber";
      else cls += " on-red";
    } else if (i === peakIndex) {
      cls += " peak-tick";
    }
    children[i].className = cls;
  }
}

function formatTimecode(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

let audioCtx = null;
function playRewindCue() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    const now = audioCtx.currentTime;
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch (_) {}
}

/* -------------------------------------------------------------------------
   2. Local MediaPipe 478-Point FaceLandmarker + 52 ARKit Blendshapes
   ------------------------------------------------------------------------- */
async function initFaceLandmarker() {
  try {
    state.mpStatusKey = "mpLoading";
    el.faceDetectorStatus.textContent = tr("mpLoading");
    const vision = await FilesetResolver.forVisionTasks("/static/vendor/mediapipe/wasm");
    state.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "/static/vendor/mediapipe/face_landmarker.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numFaces: 2,
      outputFaceBlendshapes: true,
    });
    state.mpReady = true;
    state.mpStatusKey = "mpReadyGpu";
    el.faceDetectorStatus.textContent = tr("mpReadyGpu");
  } catch (err) {
    try {
      const vision = await FilesetResolver.forVisionTasks("/static/vendor/mediapipe/wasm");
      state.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/static/vendor/mediapipe/face_landmarker.task",
        },
        runningMode: "VIDEO",
        numFaces: 2,
        outputFaceBlendshapes: true,
      });
      state.mpReady = true;
      state.mpStatusKey = "mpReadyCpu";
      el.faceDetectorStatus.textContent = tr("mpReadyCpu");
    } catch (_) {
      state.mpStatusKey = "mpFallback";
      el.faceDetectorStatus.textContent = tr("mpFallback");
    }
  }
}

function selectPrimaryFace(landmarksList, blendshapesList) {
  if (!landmarksList || landmarksList.length === 0) return { lm: null, bs: null };
  let bestIdx = 0;
  let bestScore = -1;
  for (let i = 0; i < landmarksList.length; i++) {
    const pts = landmarksList[i];
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const area = (maxX - minX) * (maxY - minY);
    const cx = 0.5 * (minX + maxX);
    const distCenter = Math.abs(cx - 0.5);
    const score = area * (1.3 - 0.5 * distCenter);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  const bsMap = {};
  const cats = blendshapesList?.[bestIdx]?.categories || [];
  for (const c of cats) {
    bsMap[c.categoryName] = c.score;
  }
  return { lm: landmarksList[bestIdx], bs: bsMap };
}

/* -------------------------------------------------------------------------
   3. Magma / Inferno Spectrogram Offscreen Renderer
   ------------------------------------------------------------------------- */
function magmaColor(v) {
  const t = v / 255;
  if (t < 0.22) {
    const k = t / 0.22;
    return [Math.round(10 + 38 * k), Math.round(8 + 12 * k), Math.round(20 + 62 * k)];
  }
  if (t < 0.5) {
    const k = (t - 0.22) / 0.28;
    return [Math.round(48 + 108 * k), Math.round(20 + 18 * k), Math.round(82 + 48 * k)];
  }
  if (t < 0.78) {
    const k = (t - 0.5) / 0.28;
    return [Math.round(156 + 86 * k), Math.round(38 + 86 * k), Math.round(130 - 65 * k)];
  }
  const k = (t - 0.78) / 0.22;
  return [Math.round(242 + 13 * k), Math.round(124 + 116 * k), Math.round(65 + 110 * k)];
}

function buildSpectrogramBitmap(specObj) {
  const { cols, bins, data_b64 } = specObj;
  const rawStr = atob(data_b64);
  const bytes = new Uint8Array(rawStr.length);
  for (let i = 0; i < rawStr.length; i++) bytes[i] = rawStr.charCodeAt(i);

  const off = document.createElement("canvas");
  off.width = cols;
  off.height = bins;
  const ctx = off.getContext("2d");
  const img = ctx.createImageData(cols, bins);
  const px = img.data;

  for (let b = 0; b < bins; b++) {
    const canvasY = bins - 1 - b;
    for (let c = 0; c < cols; c++) {
      const val = bytes[b * cols + c] || 0;
      const [r, g, bl] = magmaColor(val);
      const offIdx = (canvasY * cols + c) * 4;
      px[offIdx] = r;
      px[offIdx + 1] = g;
      px[offIdx + 2] = bl;
      px[offIdx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return off;
}

/* -------------------------------------------------------------------------
   4. NLE Multi-Track Timeline Builder & Canvas Renderer
   ------------------------------------------------------------------------- */
function renderTimeline() {
  const c = state.currentCase;
  if (!c) return;
  const duration = Math.max(0.5, c.video.duration);

  const scrollWidth = el.timelineScroll.clientWidth || 900;
  const worldW = Math.round(scrollWidth * state.timelineZoom);
  el.timelineWorld.style.width = `${worldW}px`;

  // 1. Ruler Ticks & Slip Flags
  el.rulerTrack.innerHTML = "";
  el.timelineWorld.querySelectorAll(".slip-guide-line").forEach((n) => n.remove());

  const targetTicks = Math.max(6, Math.round(10 * state.timelineZoom));
  const rawStep = duration / targetTicks;
  const niceSteps = [0.5, 1, 2, 5, 10, 15, 30, 60];
  const step = niceSteps.find((s) => s >= rawStep) || 60;

  for (let t = 0; t <= duration; t += step) {
    const tick = document.createElement("div");
    tick.className = "ruler-tick";
    tick.style.left = `${(t / duration) * 100}%`;
    const mm = String(Math.floor(t / 60)).padStart(2, "0");
    const ss = String(Math.floor(t % 60)).padStart(2, "0");
    tick.textContent = `${mm}:${ss}`;
    el.rulerTrack.appendChild(tick);
  }

  for (const sl of c.slips) {
    const pct = (sl.start_time / duration) * 100;
    const flag = document.createElement("div");
    let cls = "slip-flag ";
    if (!sl.is_deception_slip || sl.category === "QUESTION") cls += "flag-question";
    else if (sl.category === "BROWS_EYES" || sl.category === "MICRO_SMILE") cls += "flag-cyan";
    else cls += "flag-coral";

    flag.className = cls;
    flag.style.left = `${Math.min(96, Math.max(0, pct))}%`;
    const lbl = pickBilingual(sl, "timeline_label_zh", "timeline_label") || sl.hud_tag;
    const tagTxt = pickBilingual(sl, "hud_tag_zh", "hud_tag");
    const subTxt = pickBilingual(sl, "hud_subtext", "hud_subtext_en");
    flag.textContent = lbl;
    flag.title = `${formatTimecode(sl.start_time)} — ${tagTxt}: ${subTxt}`;
    flag.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerManualSlowMo(sl);
    });
    el.rulerTrack.appendChild(flag);

    const guide = document.createElement("div");
    guide.className = "slip-guide-line";
    guide.style.left = `${pct}%`;
    guide.style.background =
      !sl.is_deception_slip || sl.category === "QUESTION"
        ? "#f5a623"
        : sl.category === "BROWS_EYES" || sl.category === "MICRO_SMILE"
          ? "#2bd9ff"
          : "#ff4d79";
    el.timelineWorld.appendChild(guide);
  }

  // 2. Filmstrip Track
  el.videoFilmstripTrack.innerHTML = "";
  for (const url of c.video.thumbs || []) {
    const img = document.createElement("img");
    img.className = "film-thumb";
    img.src = url;
    img.alt = "";
    el.videoFilmstripTrack.appendChild(img);
  }

  // 3. Dynamic Diarized Speaker Tracks
  el.speakerTrackHeaders.innerHTML = "";
  el.speakerTracksContainer.innerHTML = "";
  const speakers = c.speakers || [];
  for (const sp of speakers) {
    const dispName = speakerDisplayName(sp);
    const hdr = document.createElement("div");
    hdr.className = "th-cell th-speaker";
    hdr.innerHTML = `<span class="th-bar" style="background:${sp.color}"></span><span style="color:${sp.color};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:4px;">${escapeHtml(dispName)}</span>`;
    el.speakerTrackHeaders.appendChild(hdr);

    const row = document.createElement("div");
    row.className = "track-row track-speaker";
    const spUtts = (c.utterances || []).filter((u) => u.speaker_id === sp.id);
    for (const u of spUtts) {
      const blk = document.createElement("div");
      blk.className = "utt-block";
      const leftPct = (u.start_time / duration) * 100;
      const widthPct = Math.max(0.8, ((u.end_time - u.start_time) / duration) * 100);
      blk.style.left = `${leftPct}%`;
      blk.style.width = `${widthPct}%`;
      blk.style.background = sp.is_primary_subject ? "rgba(140, 109, 255, 0.34)" : "rgba(245, 166, 35, 0.85)";
      blk.style.color = sp.is_primary_subject ? "#f3efff" : "#1a1102";
      blk.style.borderColor = sp.color;
      blk.textContent = u.verbatim_text;
      blk.title = `[${formatTimecode(u.start_time)}] ${dispName}: ${u.verbatim_text}`;
      blk.addEventListener("click", (e) => {
        e.stopPropagation();
        clearSlowMo();
        el.programVideo.currentTime = u.start_time;
        el.programVideo.play().catch(() => {});
      });
      row.appendChild(blk);
    }
    el.speakerTracksContainer.appendChild(row);
  }

  drawWaveformCanvas(worldW);
  drawSpectrumCanvas(worldW);

  el.speedTrack.innerHTML = `<div class="speed-base-bar"></div>`;
  for (const sl of c.slips) {
    if (!sl.is_deception_slip) continue;
    const zone = document.createElement("div");
    zone.className = "speed-slow-zone";
    const lPct = (sl.rewind_start / duration) * 100;
    const wPct = Math.max(1.2, ((sl.rewind_end - sl.rewind_start) / duration) * 100);
    zone.style.left = `${lPct}%`;
    zone.style.width = `${wPct}%`;
    zone.textContent = "SLOW 0.5×";
    el.speedTrack.appendChild(zone);
  }
}

function drawWaveformCanvas(worldW) {
  const c = state.currentCase;
  if (!c) return;
  const dpr = window.devicePixelRatio || 1;
  const h = 38;
  el.waveformCanvas.width = Math.round(worldW * dpr);
  el.waveformCanvas.height = Math.round(h * dpr);
  const ctx = el.waveformCanvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, worldW, h);

  const peaks = c.telemetry.waveform || [];
  if (!peaks.length) return;
  const duration = Math.max(0.5, c.video.duration);
  const spMap = Object.fromEntries((c.speakers || []).map((s) => [s.id, s]));

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(worldW, h / 2);
  ctx.stroke();

  const barStep = Math.max(2, worldW / peaks.length);
  const numBars = Math.floor(worldW / barStep);

  for (let i = 0; i < numBars; i++) {
    const ratio = i / numBars;
    const t = ratio * duration;
    const pIdx = Math.min(peaks.length - 1, Math.floor(ratio * peaks.length));
    const amp = peaks[pIdx] || 0;

    let color = "#6f6499";
    const activeUtt = c.utterances.find((u) => t >= u.start_time && t <= u.end_time);
    if (activeUtt && spMap[activeUtt.speaker_id]) {
      color = spMap[activeUtt.speaker_id].color;
    }
    const inSlip = c.slips.some((s) => s.is_deception_slip && t >= s.start_time && t <= s.end_time);
    if (inSlip) color = "#ff4d79";

    const barH = Math.max(1.5, amp * (h - 6));
    const x = i * barStep;
    ctx.fillStyle = color;
    ctx.fillRect(x, (h - barH) / 2, Math.max(1.2, barStep * 0.66), barH);
  }
}

function drawSpectrumCanvas(worldW) {
  const c = state.currentCase;
  if (!c) return;
  const dpr = window.devicePixelRatio || 1;
  const h = 48;
  el.spectrumCanvas.width = Math.round(worldW * dpr);
  el.spectrumCanvas.height = Math.round(h * dpr);
  const ctx = el.spectrumCanvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, worldW, h);

  if (state.specOffscreen) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(state.specOffscreen, 0, 0, worldW, h);
  }

  const pitches = c.telemetry.pitch_hz || [];
  const n = pitches.length;
  if (n > 1) {
    ctx.strokeStyle = "#2bd9ff";
    ctx.lineWidth = 1.9;
    ctx.shadowColor = "rgba(43, 217, 255, 0.7)";
    ctx.shadowBlur = 4;

    let drawing = false;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const hz = pitches[i];
      const x = (i / (n - 1)) * worldW;
      if (hz >= 65 && hz <= 380) {
        const norm = (hz - 65) / (340 - 65);
        const y = h - 4 - Math.max(0, Math.min(1, norm)) * (h - 8);
        if (!drawing) {
          ctx.moveTo(x, y);
          drawing = true;
        } else {
          ctx.lineTo(x, y);
        }
      } else {
        drawing = false;
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

/* -------------------------------------------------------------------------
   5. Auto Slow-Mo Rewind Director & Playback Controls
   ------------------------------------------------------------------------- */
function startSlowMoSession(slip, isAuto = true) {
  const v = el.programVideo;
  state.slowMoSession = {
    slip,
    endAt: slip.rewind_end,
    isAuto,
  };
  if (isAuto) playRewindCue();

  v.currentTime = slip.rewind_start;
  v.playbackRate = 0.5;
  if (v.paused) v.play().catch(() => {});

  updatePlaybackIndicators();
  el.rewindBanner.classList.remove("hidden");
}

function clearSlowMo() {
  if (!state.slowMoSession && el.programVideo.playbackRate === 1.0) return;
  state.slowMoSession = null;
  el.programVideo.playbackRate = 1.0;
  el.rewindBanner.classList.add("hidden");
  updatePlaybackIndicators();
}

function triggerManualSlowMo(slip) {
  if (!state.currentCase) return;
  state.autoRewoundIds.add(slip.id);
  startSlowMoSession(slip, false);
}

function updatePlaybackIndicators() {
  const v = el.programVideo;
  const isSlow = Boolean(state.slowMoSession) || v.playbackRate < 0.8;

  if (isSlow) {
    el.playSpeedPill.className = "speed-pill speed-slow";
    el.playSpeedIcon.textContent = v.paused ? "▶" : "❚❚";
    el.playSpeedText.textContent = "SLOW 0.5×";
    el.playheadLine.classList.add("playhead-slow");
    el.faceZoomLabel.classList.add("zoom-slow");
  } else {
    el.playSpeedPill.className = "speed-pill speed-normal";
    el.playSpeedIcon.textContent = v.paused ? "▶" : "❚❚";
    el.playSpeedText.textContent = "PLAY 1×";
    el.playheadLine.classList.remove("playhead-slow");
    el.faceZoomLabel.classList.remove("zoom-slow");
  }
  el.tlPlayBtn.textContent = v.paused ? "▶" : "❚❚";
}

/* -------------------------------------------------------------------------
   6. 60 FPS Broadcast Render Loop
   ------------------------------------------------------------------------- */
function drawLandmarkPath(ctx, landmarks, connections, mapPt, color, lineWidth = 2, close = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (const conn of connections) {
    const p1 = mapPt(landmarks[conn.start]);
    const p2 = mapPt(landmarks[conn.end]);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  if (close) ctx.closePath();
  ctx.stroke();
}

function renderFrameLoop() {
  requestAnimationFrame(renderFrameLoop);

  const c = state.currentCase;
  const v = el.programVideo;
  if (!c || !v.duration) return;

  const t = v.currentTime || 0;
  const duration = c.video.duration || v.duration;

  if (t < 0.25 && !state.slowMoSession && state.autoRewoundIds.size > 0) {
    state.autoRewoundIds.clear();
  }

  if (state.slowMoSession) {
    if (t >= state.slowMoSession.endAt || t < state.slowMoSession.slip.rewind_start - 0.3) {
      clearSlowMo();
    }
  } else if (state.autoRewind && !v.paused) {
    for (const sl of c.slips) {
      if (!sl.is_deception_slip) continue;
      if (!state.autoRewoundIds.has(sl.id) && t >= sl.end_time + 0.08 && t <= sl.end_time + 0.75) {
        state.autoRewoundIds.add(sl.id);
        startSlowMoSession(sl, true);
        break;
      }
    }
  }

  const tc = formatTimecode(t);
  el.programTimecode.textContent = tc;
  el.tlTimeReadout.textContent = tc;
  el.tlDurationReadout.textContent = tr("totalDurFmt")(formatTimecode(duration));

  const progressPct = Math.max(0, Math.min(100, (t / duration) * 100));
  el.playheadLine.style.left = `${progressPct}%`;

  if (state.timelineZoom > 1.05 && !v.paused) {
    const worldW = el.timelineWorld.clientWidth;
    const viewW = el.timelineScroll.clientWidth;
    const headPx = (t / duration) * worldW;
    if (headPx > el.timelineScroll.scrollLeft + viewW * 0.85 || headPx < el.timelineScroll.scrollLeft) {
      el.timelineScroll.scrollLeft = Math.max(0, headPx - viewW * 0.25);
    }
  }

  const spMap = Object.fromEntries((c.speakers || []).map((s) => [s.id, s]));
  const activeUtt = c.utterances.find((u) => t >= u.start_time - 0.06 && t <= u.end_time + 0.14);
  const primarySpeaker = spMap[c.primary_subject_id] || c.speakers?.[0];

  if (activeUtt && spMap[activeUtt.speaker_id]) {
    const sp = spMap[activeUtt.speaker_id];
    const dispName = speakerDisplayName(sp);
    el.speakerHudBadge.classList.remove("hidden");
    el.speakerHudName.textContent = dispName;
    el.speakerHudBadge.style.background = sp.is_primary_subject
      ? "rgba(140, 109, 255, 0.9)"
      : "rgba(245, 166, 35, 0.92)";
    el.speakerHudBadge.style.color = sp.is_primary_subject ? "#fff" : "#181002";

    const htmlWords = (activeUtt.words || []).map((w) => {
      let cls = "sub-word ";
      if (t >= w.start && t <= w.end + 0.08) {
        cls += w.is_slip ? "slip-word active-word" : "active-word";
      } else if (t > w.end) {
        cls += w.is_slip ? "slip-word spoken" : "spoken";
      } else {
        cls += "future";
      }
      return `<span class="${cls}">${escapeHtml(w.text)}</span>`;
    });
    el.karaokeSubtitle.innerHTML = htmlWords.join(" ");
    el.faceSubjectName.textContent = dispName;
  } else {
    el.speakerHudBadge.classList.add("hidden");
    el.karaokeSubtitle.innerHTML = "";
    if (primarySpeaker) el.faceSubjectName.textContent = speakerDisplayName(primarySpeaker);
  }

  const activeSlip =
    state.slowMoSession?.slip ||
    c.slips.find((s) => s.is_deception_slip && t >= s.start_time - 0.15 && t <= s.end_time + 0.35);

  updateVoiceInspector(c, t, activeUtt, primarySpeaker);

  if (state.mpReady && state.faceLandmarker && v.readyState >= 2 && Math.abs(t - state.lastVideoTimeDetected) > 0.015) {
    try {
      const nowMs = Math.max(state.lastMpTimestamp + 1, performance.now());
      state.lastMpTimestamp = nowMs;
      state.lastVideoTimeDetected = t;
      const res = state.faceLandmarker.detectForVideo(v, nowMs);
      const picked = selectPrimaryFace(res.faceLandmarks, res.faceBlendshapes);
      state.latestLandmarks = picked.lm;
      state.latestBlendshapes = picked.bs;
    } catch (_) {}
  }

  renderProgramAndFaceCam(v, activeSlip);
}

function updateVoiceInspector(c, t, activeUtt, primarySpeaker) {
  const tel = c.telemetry;
  const idx = Math.max(0, Math.min(tel.n_frames - 1, Math.floor(t / tel.dt)));

  const subjName = speakerDisplayName(primarySpeaker);
  el.pitchLabel.textContent = `${subjName} ${tr("pitchSuffix")}`;

  const hz = tel.pitch_hz[idx] || 0;
  const spMap = Object.fromEntries((c.speakers || []).map((s) => [s.id, s]));
  const curSpeaker = activeUtt ? spMap[activeUtt.speaker_id] : primarySpeaker;
  const baseHz = Math.round(curSpeaker?.baseline_pitch_hz || c.subject_baseline_hz || 110);

  if (!activeUtt) {
    el.pitchValue.className = "pitch-main pitch-idle";
    el.pitchValue.textContent = el.programVideo.paused ? tr("pitchPause") : tr("pitchListening");
    el.pitchDelta.className = "pitch-delta";
    el.pitchDelta.textContent = tr("baselineFmt")(baseHz);
  } else if (curSpeaker && !curSpeaker.is_primary_subject && c.speakers.length > 1) {
    el.pitchValue.className = "pitch-main pitch-idle";
    el.pitchValue.textContent = tr("pitchListening");
    el.pitchDelta.className = "pitch-delta";
    el.pitchDelta.textContent = tr("baselineFmt")(Math.round(c.subject_baseline_hz));
  } else if (hz > 0) {
    el.pitchValue.className = "pitch-main";
    el.pitchValue.innerHTML = `${Math.round(hz)}<span class="hz-unit">Hz</span>`;
    const diff = Math.round(hz - baseHz);
    const sign = diff >= 0 ? `+${diff}` : `${diff}`;
    el.pitchDelta.textContent = tr("deltaBaseFmt")(sign, baseHz);
    el.pitchDelta.className = Math.abs(diff) >= 14 ? "pitch-delta delta-spike" : "pitch-delta";
  } else {
    el.pitchValue.className = "pitch-main pitch-idle";
    el.pitchValue.textContent = tr("pitchPause");
    el.pitchDelta.className = "pitch-delta";
    el.pitchDelta.textContent = tr("baselineFmt")(baseHz);
  }

  const dbL = tel.db_l[idx] ?? -60;
  const dbR = tel.db_r[idx] ?? -60;
  el.levelDbValue.textContent = `${dbL.toFixed(1)} dB`;
  const normL = (dbL + 58) / 58;
  const normR = (dbR + 58) / 58;
  const idxL = Math.min(NUM_LED - 1, Math.round(normL * NUM_LED));
  const idxR = Math.min(NUM_LED - 1, Math.round(normR * NUM_LED));
  state.peakHoldL = Math.max(idxL, state.peakHoldL - 0.15);
  state.peakHoldR = Math.max(idxR, state.peakHoldR - 0.15);
  updateLedBar(el.vuBarL, normL, Math.round(state.peakHoldL));
  updateLedBar(el.vuBarR, normR, Math.round(state.peakHoldR));

  const rate = tel.speech_rate[idx] || 0;
  const unitLabel = c.language && c.language.startsWith("zh") ? tr("rateChars") : tr("rateWords");
  el.metricSpeechRate.textContent = rate > 0 ? `${rate.toFixed(1)} ${unitLabel}` : tr("waiting");

  const sc = tel.self_corrections[idx] || 0;
  el.metricSelfCorrections.textContent = String(sc);
  el.metricSelfCorrections.className = sc > 0 ? "metric-val val-alert" : "metric-val val-zero";

  const rs = tel.restarts[idx] || 0;
  el.metricRestarts.textContent = String(rs);
  el.metricRestarts.className = rs > 0 ? "metric-val val-alert" : "metric-val val-zero";

  const delay = tel.answer_delay[idx] || 0;
  el.metricAnswerDelay.textContent = delay > 0 ? `${delay.toFixed(2)} s` : tr("waiting");

  const stress = tel.stress[idx] ?? 21;
  el.stressValue.textContent = String(stress);
  if (stress >= 48) el.stressValue.className = "stress-score stress-high";
  else if (stress >= 33) el.stressValue.className = "stress-score stress-mid";
  else el.stressValue.className = "stress-score";
  updateLedBar(el.stressSegments, stress / 100);
}

function renderProgramAndFaceCam(v, activeSlip) {
  const vw = v.videoWidth || 1280;
  const vh = v.videoHeight || 720;

  const pCanvas = el.programOverlay;
  const stageW = pCanvas.clientWidth || 640;
  const stageH = pCanvas.clientHeight || 360;
  if (pCanvas.width !== stageW || pCanvas.height !== stageH) {
    pCanvas.width = stageW;
    pCanvas.height = stageH;
  }
  const pCtx = pCanvas.getContext("2d");
  pCtx.clearRect(0, 0, stageW, stageH);

  const videoAspect = vw / vh;
  const stageAspect = stageW / stageH;
  let dispW, dispH, offX, offY;
  if (videoAspect > stageAspect) {
    dispW = stageW;
    dispH = stageW / videoAspect;
    offX = 0;
    offY = (stageH - dispH) / 2;
  } else {
    dispH = stageH;
    dispW = stageH * videoAspect;
    offY = 0;
    offX = (stageW - dispW) / 2;
  }

  const lm = state.latestLandmarks;
  const bs = state.latestBlendshapes || {};
  if (lm && lm.length > 0) {
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    for (const p of lm) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const cx = 0.5 * (minX + maxX);
    const cy = 0.5 * (minY + maxY) - 0.02;
    const faceSpan = Math.max(maxX - minX, (maxY - minY) * (vh / vw));
    const targetSize = Math.max(0.18, Math.min(0.62, faceSpan * 1.48));

    if (!state.smoothBox.initialized) {
      state.smoothBox = { cx, cy, size: targetSize, initialized: true };
    } else {
      const a = 0.22;
      state.smoothBox.cx += (cx - state.smoothBox.cx) * a;
      state.smoothBox.cy += (cy - state.smoothBox.cy) * a;
      state.smoothBox.size += (targetSize - state.smoothBox.size) * a;
    }
  } else if (!state.smoothBox.initialized) {
    state.smoothBox = { cx: 0.5, cy: 0.36, size: 0.36, initialized: true };
  }

  const targetZoom = state.slowMoSession ? 4.2 : 3.1;
  state.currentZoomFactor += (targetZoom - state.currentZoomFactor) * 0.14;
  el.faceZoomLabel.textContent = `${state.currentZoomFactor.toFixed(1)}×`;

  const zoomTightness = 3.1 / state.currentZoomFactor;
  const cropNormW = Math.min(0.85, state.smoothBox.size * zoomTightness);
  const cropNormH = Math.min(0.88, cropNormW * (vw / vh) * 0.88);
  const cropX0 = Math.max(0, Math.min(1 - cropNormW, state.smoothBox.cx - cropNormW / 2));
  const cropY0 = Math.max(0, Math.min(1 - cropNormH, state.smoothBox.cy - cropNormH / 2));

  if (state.overlayMode !== "CLEAN") {
    const bx = offX + cropX0 * dispW;
    const by = offY + cropY0 * dispH;
    const bw = cropNormW * dispW;
    const bh = cropNormH * dispH;

    pCtx.save();
    pCtx.strokeStyle = state.slowMoSession ? "#2bd9ff" : "#f5a623";
    pCtx.lineWidth = 1.6;
    pCtx.setLineDash([6, 4]);
    pCtx.strokeRect(bx, by, bw, bh);
    pCtx.setLineDash([]);

    const boxLabel = tr("faceCamBoxTag");
    pCtx.fillStyle = state.slowMoSession ? "#2bd9ff" : "#f5a623";
    pCtx.beginPath();
    pCtx.roundRect(bx - 1, Math.max(4, by - 20), 68, 19, 4);
    pCtx.fill();
    pCtx.fillStyle = "#140e02";
    pCtx.font = "800 10px 'JetBrains Mono', sans-serif";
    pCtx.fillText(boxLabel, bx + 7, Math.max(17, by - 7));
    pCtx.restore();
  }

  const fCanvas = el.faceCamCanvas;
  const fw = fCanvas.width;
  const fh = fCanvas.height;
  const fCtx = fCanvas.getContext("2d");
  fCtx.clearRect(0, 0, fw, fh);

  if (v.readyState >= 2) {
    fCtx.drawImage(v, cropX0 * vw, cropY0 * vh, cropNormW * vw, cropNormH * vh, 0, 0, fw, fh);
  }

  const browUp = Math.max(bs.browInnerUp || 0, bs.browOuterUpLeft || 0, bs.browOuterUpRight || 0);
  const eyeWide = Math.max(bs.eyeWideLeft || 0, bs.eyeWideRight || 0);
  const smileScore = Math.max(bs.mouthSmileLeft || 0, bs.mouthSmileRight || 0);
  const lipPress = Math.max(bs.mouthPressLeft || 0, bs.mouthPressRight || 0);

  el.blendshapeMini.textContent = tr("browLipMini")((browUp * 100).toFixed(0), (lipPress * 100).toFixed(0));

  const isBrowAlert = browUp > 0.27 || eyeWide > 0.22 || activeSlip?.category === "BROWS_EYES";
  const isSmileAlert = smileScore > 0.28 || activeSlip?.category === "MICRO_SMILE";

  if (lm && state.overlayMode !== "CLEAN") {
    const mapPt = (pt) => ({
      x: ((pt.x - cropX0) / cropNormW) * fw,
      y: ((pt.y - cropY0) / cropNormH) * fh,
    });

    fCtx.save();
    fCtx.setLineDash([4, 4]);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, mapPt, "rgba(186, 170, 240, 0.30)", 1.3);
    fCtx.setLineDash([]);

    const browColor = isBrowAlert ? "#2bd9ff" : "#a888ff";
    const browWidth = isBrowAlert ? 3.2 : 2.3;
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW, mapPt, browColor, browWidth);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW, mapPt, browColor, browWidth);

    if (isBrowAlert) {
      for (const idx of [105, 334]) {
        const bp = mapPt(lm[idx]);
        fCtx.fillStyle = "#2bd9ff";
        fCtx.beginPath();
        fCtx.moveTo(bp.x, bp.y - 18);
        fCtx.lineTo(bp.x - 5, bp.y - 9);
        fCtx.lineTo(bp.x + 5, bp.y - 9);
        fCtx.closePath();
        fCtx.fill();
      }
    }

    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, mapPt, "rgba(255,255,255,0.92)", 1.8);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, mapPt, "rgba(255,255,255,0.92)", 1.8);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS, mapPt, "#ffd23f", 2.1);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS, mapPt, "#ffd23f", 2.1);
    drawLandmarkPath(fCtx, lm, FaceLandmarker.FACE_LANDMARKS_LIPS, mapPt, "#ff5484", 2.3);

    if (isSmileAlert) {
      fCtx.strokeStyle = "#2bd9ff";
      fCtx.lineWidth = 2.0;
      fCtx.setLineDash([4, 3]);
      for (const cornerIdx of [61, 291]) {
        const cp = mapPt(lm[cornerIdx]);
        const dir = cornerIdx === 61 ? -1 : 1;
        fCtx.beginPath();
        fCtx.arc(cp.x + dir * 6, cp.y - 2, 16, dir > 0 ? -0.8 : Math.PI - 0.8, dir > 0 ? 0.8 : Math.PI + 0.8);
        fCtx.stroke();
      }
      fCtx.setLineDash([]);
    }
    fCtx.restore();
  }

  if (state.slowMoSession) {
    const sweepY = (performance.now() * 0.09) % fh;
    const grad = fCtx.createLinearGradient(0, sweepY - 28, 0, sweepY + 4);
    grad.addColorStop(0, "rgba(43, 217, 255, 0)");
    grad.addColorStop(1, "rgba(43, 217, 255, 0.20)");
    fCtx.fillStyle = grad;
    fCtx.fillRect(0, sweepY - 28, fw, 32);

    fCtx.strokeStyle = "rgba(43, 217, 255, 0.82)";
    fCtx.lineWidth = 1.4;
    fCtx.beginPath();
    fCtx.moveTo(0, sweepY);
    fCtx.lineTo(fw, sweepY);
    fCtx.stroke();
  }

  if (activeSlip) {
    const isCyanCat = activeSlip.category === "BROWS_EYES" || activeSlip.category === "MICRO_SMILE";
    el.faceSlipCallout.className = isCyanCat ? "face-callout callout-cyan" : "face-callout";
    el.faceCalloutTag.textContent = pickBilingual(activeSlip, "hud_tag_zh", "hud_tag");
    el.faceCalloutSub.textContent = pickBilingual(activeSlip, "hud_subtext", "hud_subtext_en");
    el.faceSlipCallout.classList.remove("hidden");
  } else {
    el.faceSlipCallout.classList.add("hidden");
  }

  if (isBrowAlert && (!activeSlip || activeSlip.category !== "BROWS_EYES")) {
    el.faceMicroPill.textContent = tr("microBrowWide");
    el.faceMicroPill.classList.remove("hidden");
  } else if (isSmileAlert && (!activeSlip || activeSlip.category !== "MICRO_SMILE")) {
    el.faceMicroPill.textContent = tr("microSmile");
    el.faceMicroPill.classList.remove("hidden");
  } else {
    el.faceMicroPill.classList.add("hidden");
  }
}

/* -------------------------------------------------------------------------
   7. Load Case Data & Populate Bilingual Forensic Report Drawer
   ------------------------------------------------------------------------- */
function refreshActiveCaseHeaderAndReport() {
  const data = state.currentCase;
  if (!data) return;

  el.caseTitle.textContent =
    pickBilingual(data, "title", "title_en") || data.original_filename || "Case";

  const vd = data.verdict || {};
  const tierShortMap = tr("tierShort");
  el.verdictBadgeBtn.className = `verdict-pill risk-${vd.risk_level || "LOW"}`;
  el.verdictPillText.textContent = tr("riskBadgeFmt")(
    vd.deception_score ?? "--",
    tierShortMap[vd.risk_level] || vd.risk_level
  );
  el.verdictBadgeBtn.classList.remove("hidden");

  const deceptionSlips = (data.slips || []).filter((s) => s.is_deception_slip);
  el.slipSummaryLabel.textContent = tr("slipCountFmt")(deceptionSlips.length);

  populateReportDrawer(data);
}

async function loadCaseById(jobId) {
  const resp = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/result`);
  if (!resp.ok) throw new Error("Failed to load forensic case");
  const data = await resp.json();

  clearSlowMo();
  state.currentCase = data;
  state.autoRewoundIds.clear();
  state.smoothBox.initialized = false;
  state.lastVideoTimeDetected = -1;
  state.specOffscreen = buildSpectrogramBitmap(data.telemetry.spectrogram);

  el.welcomeScreen.classList.add("hidden");
  el.programVideo.src = data.video.url;
  el.programVideo.load();

  refreshActiveCaseHeaderAndReport();
  renderTimeline();
}

function populateReportDrawer(data) {
  const vd = data.verdict || {};
  const tierLongMap = tr("tierLong");
  el.repDeceptionScore.textContent = `${vd.deception_score ?? "--"}`;
  el.repCredibilityScore.textContent = `${vd.credibility_score ?? "--"}`;
  el.repRiskTier.textContent = tierLongMap[vd.risk_level] || vd.risk_level || "--";
  el.repHeadline.textContent = pickBilingual(vd, "verdict_headline", "verdict_headline_en");
  el.repSummary.textContent = pickBilingual(vd, "executive_summary", "executive_summary_en");
  el.repBaseline.textContent = pickBilingual(vd, "baseline_profile", "baseline_profile_en");

  el.repContradictions.innerHTML = "";
  const contradictions = pickBilingual(vd, "key_contradictions", "key_contradictions_en") || [];
  for (const item of contradictions) {
    const li = document.createElement("li");
    li.textContent = item;
    el.repContradictions.appendChild(li);
  }

  const slips = data.slips || [];
  const realSlips = slips.filter((s) => s.is_deception_slip);
  el.repSlipCount.textContent = String(realSlips.length);
  el.repSlipsList.innerHTML = "";

  for (const sl of slips) {
    const card = document.createElement("div");
    const isCyan = sl.category === "BROWS_EYES" || sl.category === "MICRO_SMILE";
    card.className = `slip-card ${sl.is_deception_slip ? (isCyan ? "is-cyan" : "is-slip") : ""}`;
    const tagTxt = pickBilingual(sl, "hud_tag_zh", "hud_tag");
    const facialTxt = pickBilingual(sl, "facial_cue", "facial_cue_en");
    const vocalTxt = pickBilingual(sl, "vocal_cue", "vocal_cue_en");
    const analysisTxt = pickBilingual(sl, "forensic_analysis", "forensic_analysis_en");
    const subTxt = pickBilingual(sl, "hud_subtext", "hud_subtext_en");

    card.innerHTML = `
      <div class="slip-card-top">
        <span class="slip-ts">${formatTimecode(sl.start_time)} – ${formatTimecode(sl.end_time)}</span>
        <span class="slip-tag-pill">${escapeHtml(tagTxt)} · ${sl.modality}</span>
      </div>
      <div class="slip-quote">“${escapeHtml(sl.quote || subTxt)}”</div>
      <div class="slip-cues">
        <div><strong>${escapeHtml(tr("slipFacialLbl"))}</strong>${escapeHtml(facialTxt)}</div>
        <div><strong>${escapeHtml(tr("slipVocalLbl"))}</strong>${escapeHtml(vocalTxt)}</div>
      </div>
      <div class="slip-analysis">${escapeHtml(analysisTxt)}</div>
      <button class="slip-replay-btn">${escapeHtml(tr("slipReplayBtn"))}</button>
    `;
    card.querySelector(".slip-replay-btn").addEventListener("click", () => {
      triggerManualSlowMo(sl);
    });
    el.repSlipsList.appendChild(card);
  }

  el.repFollowupChips.innerHTML = "";
  const followups = pickBilingual(vd, "followup_questions", "followup_questions_en") || [];
  for (const q of followups) {
    const btn = document.createElement("button");
    btn.className = "followup-chip";
    btn.textContent = `💬 ${q}`;
    btn.addEventListener("click", () => {
      el.askInput.value = q;
      submitFollowupQuestion();
    });
    el.repFollowupChips.appendChild(btn);
  }
}

async function submitFollowupQuestion() {
  if (!state.currentCase) return;
  const q = el.askInput.value.trim();
  if (!q) return;

  el.askSubmitBtn.disabled = true;
  el.askSubmitBtn.textContent = tr("btnAsking");
  el.askAnswerBox.classList.remove("hidden");
  el.askAnswerBox.textContent = tr("askThinking");

  try {
    const resp = await fetch(`/api/jobs/${encodeURIComponent(state.currentCase.job_id)}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, lang: state.lang }),
    });
    const res = await resp.json();
    if (!resp.ok) throw new Error(res.detail || "Request failed");
    el.askAnswerBox.textContent = res.answer;
  } catch (err) {
    el.askAnswerBox.textContent = `Error: ${err.message}`;
  } finally {
    el.askSubmitBtn.disabled = false;
    el.askSubmitBtn.textContent = tr("btnAsk");
  }
}

/* -------------------------------------------------------------------------
   8. Upload, Polling, Webcam Recorder & Settings
   ------------------------------------------------------------------------- */
async function refreshSettingsAndJobs() {
  const [sResp, jResp] = await Promise.all([fetch("/api/settings"), fetch("/api/jobs")]);
  if (sResp.ok) {
    state.settings = await sResp.json();
    populateModelSelects();
  }
  if (jResp.ok) {
    const jData = await jResp.json();
    state.jobs = jData.jobs || [];
    el.casesCountBadge.textContent = String(state.jobs.length);
    renderCasesLists();
  }
}

function populateModelSelects() {
  const s = state.settings;
  if (!s) return;

  if (el.apiKeyDot) {
    el.apiKeyDot.classList.toggle("ready", Boolean(s.has_api_key));
  }
  if (el.providerStatusBadge) {
    el.providerStatusBadge.textContent = s.has_api_key ? tr("apiBtnReady") : tr("apiBtnSet");
  }
  if (el.missingKeyBanner) {
    el.missingKeyBanner.classList.toggle("hidden", Boolean(s.has_api_key));
  }

  for (const sel of [el.analyzeModelSelect, el.defaultModelSelect]) {
    const prevVal = sel.value;
    sel.innerHTML = "";
    for (const m of s.models) {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = state.lang === "en" ? (m.label_en || m.label) : m.label;
      if (m.id === (prevVal || s.current_model)) opt.selected = true;
      sel.appendChild(opt);
    }
  }
  el.apiKeyStatusTag.textContent = s.has_api_key ? tr("keyReadyFmt")(s.masked_key) : tr("keyMissing");
  el.apiKeyStatusTag.style.color = s.has_api_key ? "#2ee59d" : "#f5a623";
  el.proxyInput.value = s.proxy || "";
}

function renderCasesLists() {
  el.casesListContainer.innerHTML = "";
  el.welcomeCasesList.innerHTML = "";

  if (state.jobs.length === 0) {
    el.recentCasesWelcome.classList.add("hidden");
    el.casesListContainer.innerHTML = `<div style="color:#9a92b8;font-size:13px;padding:12px;">${escapeHtml(tr("emptyCasesMsg"))}</div>`;
    return;
  }

  el.recentCasesWelcome.classList.remove("hidden");

  for (const job of state.jobs) {
    const jobTitle = state.lang === "en" ? (job.title_en || job.title) : job.title;
    const metaSub = tr("caseMetaFmt")(formatTimecode(job.duration), job.deception_score, job.slip_count);
    const cardHtml = `
      ${job.thumb ? `<img class="case-thumb" src="${job.thumb}" alt="" />` : `<div class="case-thumb"></div>`}
      <div class="case-meta">
        <div class="case-item-title">${escapeHtml(jobTitle)}</div>
        <div class="case-item-sub">${escapeHtml(metaSub)}</div>
      </div>
    `;

    const item = document.createElement("div");
    item.className = "case-item";
    item.innerHTML = cardHtml;
    item.addEventListener("click", async () => {
      el.casesModal.classList.add("hidden");
      await loadCaseById(job.job_id);
    });
    el.casesListContainer.appendChild(item);

    const wItem = document.createElement("div");
    wItem.className = "case-item";
    wItem.innerHTML = cardHtml;
    wItem.addEventListener("click", async () => {
      await loadCaseById(job.job_id);
    });
    el.welcomeCasesList.appendChild(wItem);
  }
}

function selectFileForUpload(file) {
  if (!file) return;
  state.selectedFile = file;
  const mb = (file.size / (1024 * 1024)).toFixed(1);
  el.dzFileName.textContent = tr("dzSelectedFmt")(file.name, mb);
  el.startAnalyzeBtn.disabled = false;
  el.uploadErrorBox.classList.add("hidden");
}

async function runUploadAndPoll(file, contextHint, modelId) {
  el.startAnalyzeBtn.disabled = true;
  el.uploadErrorBox.classList.add("hidden");
  el.analysisProgressBox.classList.remove("hidden");
  el.progressStageText.textContent = tr("uploadingStage");
  el.progressPctText.textContent = "5%";
  el.progressBarFill.style.width = "5%";

  try {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("context_hint", contextHint || "");
    fd.append("model", modelId || "");

    const resp = await fetch("/api/analyze", { method: "POST", body: fd });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || "Upload failed");

    const jobId = data.job_id;
    while (true) {
      await new Promise((r) => setTimeout(r, 900));
      const stResp = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/status`);
      const st = await stResp.json();
      if (!stResp.ok) throw new Error(st.detail || "Status check failed");

      const stageMsg = state.lang === "zh" ? (st.stage_zh || st.stage) : (st.stage || st.stage_zh);
      el.progressStageText.textContent = stageMsg || "...";
      el.progressPctText.textContent = `${st.progress || 0}%`;
      el.progressBarFill.style.width = `${st.progress || 0}%`;

      if (st.status === "completed") {
        el.uploadModal.classList.add("hidden");
        el.analysisProgressBox.classList.add("hidden");
        await refreshSettingsAndJobs();
        await loadCaseById(jobId);
        el.reportDrawer.classList.remove("hidden");
        el.programVideo.play().catch(() => {});
        break;
      }
      if (st.status === "failed") {
        throw new Error(st.error || "Analysis failed");
      }
    }
  } catch (err) {
    el.uploadErrorBox.textContent = err.message;
    el.uploadErrorBox.classList.remove("hidden");
    el.startAnalyzeBtn.disabled = false;
  }
}

async function openWebcamModal() {
  el.webcamErrorBox.classList.add("hidden");
  el.useRecordingBtn.disabled = true;
  el.recTimerBadge.classList.add("hidden");
  el.recToggleBtn.textContent = tr("btnStartRec");
  state.recordedBlob = null;
  el.webcamModal.classList.remove("hidden");

  try {
    state.mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    el.webcamPreview.srcObject = state.mediaStream;
  } catch (err) {
    el.webcamErrorBox.textContent = tr("webcamErrFmt")(err.message);
    el.webcamErrorBox.classList.remove("hidden");
  }
}

function closeWebcamModal() {
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach((t) => t.stop());
    state.mediaStream = null;
  }
  clearInterval(state.recTimerInterval);
  el.webcamModal.classList.add("hidden");
}

function toggleWebcamRecording() {
  if (!state.mediaStream) return;
  if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
    state.mediaRecorder.stop();
    clearInterval(state.recTimerInterval);
    el.recToggleBtn.textContent = tr("btnReRec");
    el.recTimerBadge.classList.add("hidden");
    return;
  }

  state.recordedChunks = [];
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : "video/webm";
  const mr = new MediaRecorder(state.mediaStream, { mimeType: mime });
  mr.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) state.recordedChunks.push(e.data);
  };
  mr.onstop = () => {
    state.recordedBlob = new Blob(state.recordedChunks, { type: "video/webm" });
    el.useRecordingBtn.disabled = false;
  };
  mr.start(200);
  state.mediaRecorder = mr;
  state.recStartTime = Date.now();
  el.recToggleBtn.textContent = tr("btnStopRec");
  el.recTimerBadge.classList.remove("hidden");
  el.useRecordingBtn.disabled = true;

  state.recTimerInterval = setInterval(() => {
    const sec = Math.floor((Date.now() - state.recStartTime) / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    el.recTimerBadge.textContent = `● REC ${mm}:${ss}`;
  }, 300);
}

/* -------------------------------------------------------------------------
   9. Event Bindings
   ------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bindEvents() {
  el.langToggleBtn.addEventListener("click", toggleLanguage);

  const togglePlay = () => {
    if (!state.currentCase) return;
    if (el.programVideo.paused) el.programVideo.play().catch(() => {});
    else el.programVideo.pause();
  };
  el.playSpeedPill.addEventListener("click", togglePlay);
  el.tlPlayBtn.addEventListener("click", togglePlay);
  el.programVideo.addEventListener("click", togglePlay);
  el.programVideo.addEventListener("play", updatePlaybackIndicators);
  el.programVideo.addEventListener("pause", updatePlaybackIndicators);
  el.programVideo.addEventListener("ratechange", updatePlaybackIndicators);

  el.tlStepBackBtn.addEventListener("click", () => {
    clearSlowMo();
    el.programVideo.pause();
    el.programVideo.currentTime = Math.max(0, el.programVideo.currentTime - 0.1);
  });
  el.tlStepFwdBtn.addEventListener("click", () => {
    clearSlowMo();
    el.programVideo.pause();
    el.programVideo.currentTime = Math.min(el.programVideo.duration || 0, el.programVideo.currentTime + 0.1);
  });

  const jumpSlip = (dir) => {
    if (!state.currentCase) return;
    const slips = state.currentCase.slips.filter((s) => s.is_deception_slip);
    if (!slips.length) return;
    const t = el.programVideo.currentTime;
    let target;
    if (dir > 0) {
      target = slips.find((s) => s.start_time > t + 0.25) || slips[0];
    } else {
      const prevs = slips.filter((s) => s.start_time < t - 0.5);
      target = prevs.length ? prevs[prevs.length - 1] : slips[slips.length - 1];
    }
    triggerManualSlowMo(target);
  };
  el.prevSlipBtn.addEventListener("click", () => jumpSlip(-1));
  el.nextSlipBtn.addEventListener("click", () => jumpSlip(1));

  el.autoRewindBtn.addEventListener("click", () => {
    state.autoRewind = !state.autoRewind;
    el.autoRewindBtn.classList.toggle("active", state.autoRewind);
    el.autoRewindText.textContent = state.autoRewind ? tr("autoRewindOn") : tr("autoRewindOff");
    if (!state.autoRewind) clearSlowMo();
  });

  el.overlayModeBtn.addEventListener("click", () => {
    const order = ["AUDIO_FACE", "FACE_ONLY", "CLEAN"];
    const next = order[(order.indexOf(state.overlayMode) + 1) % order.length];
    state.overlayMode = next;
    const modeMap = {
      AUDIO_FACE: tr("overlayAudioFace"),
      FACE_ONLY: tr("overlayFaceOnly"),
      CLEAN: tr("overlayClean"),
    };
    el.overlayModeText.textContent = modeMap[next];
    el.overlayModeBtn.classList.toggle("active", next !== "CLEAN");
  });

  let scrubbing = false;
  const scrubAtEvent = (e) => {
    if (!state.currentCase) return;
    const rect = el.timelineWorld.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    clearSlowMo();
    const targetT = ratio * state.currentCase.video.duration;
    for (const sl of state.currentCase.slips) {
      if (sl.start_time >= targetT) state.autoRewoundIds.delete(sl.id);
    }
    el.programVideo.currentTime = targetT;
  };
  el.timelineWorld.addEventListener("mousedown", (e) => {
    scrubbing = true;
    scrubAtEvent(e);
  });
  window.addEventListener("mousemove", (e) => {
    if (scrubbing) scrubAtEvent(e);
  });
  window.addEventListener("mouseup", () => {
    scrubbing = false;
  });

  el.tlZoomSlider.addEventListener("input", () => {
    state.timelineZoom = parseFloat(el.tlZoomSlider.value) || 1;
    el.tlZoomVal.textContent = `${state.timelineZoom.toFixed(1)}×`;
    renderTimeline();
  });
  window.addEventListener("resize", () => {
    if (state.currentCase) renderTimeline();
  });

  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.code === "ArrowLeft") {
      e.preventDefault();
      clearSlowMo();
      el.programVideo.currentTime = Math.max(0, el.programVideo.currentTime - (e.shiftKey ? 1.0 : 0.1));
    } else if (e.code === "ArrowRight") {
      e.preventDefault();
      clearSlowMo();
      el.programVideo.currentTime = Math.min(
        el.programVideo.duration || 0,
        el.programVideo.currentTime + (e.shiftKey ? 1.0 : 0.1)
      );
    }
  });

  const openUpload = () => {
    el.uploadErrorBox.classList.add("hidden");
    el.analysisProgressBox.classList.add("hidden");
    el.uploadModal.classList.remove("hidden");
  };
  document.getElementById("openUploadBtn").addEventListener("click", openUpload);
  document.getElementById("welcomeUploadBtn").addEventListener("click", openUpload);
  document.getElementById("closeUploadModalBtn").addEventListener("click", () => el.uploadModal.classList.add("hidden"));
  document.getElementById("cancelUploadBtn").addEventListener("click", () => el.uploadModal.classList.add("hidden"));

  el.videoFileInput.addEventListener("change", (e) => {
    if (e.target.files?.[0]) selectFileForUpload(e.target.files[0]);
  });

  el.startAnalyzeBtn.addEventListener("click", () => {
    if (!state.selectedFile) return;
    runUploadAndPoll(state.selectedFile, el.contextHintInput.value, el.analyzeModelSelect.value);
  });

  window.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.dropOverlay.classList.remove("hidden");
  });
  el.dropOverlay.addEventListener("dragleave", (e) => {
    if (e.target === el.dropOverlay) el.dropOverlay.classList.add("hidden");
  });
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    el.dropOverlay.classList.add("hidden");
    const f = e.dataTransfer?.files?.[0];
    if (f) {
      selectFileForUpload(f);
      openUpload();
    }
  });

  document.getElementById("openWebcamBtn").addEventListener("click", openWebcamModal);
  document.getElementById("welcomeWebcamBtn").addEventListener("click", openWebcamModal);
  document.getElementById("closeWebcamModalBtn").addEventListener("click", closeWebcamModal);
  el.recToggleBtn.addEventListener("click", toggleWebcamRecording);
  el.useRecordingBtn.addEventListener("click", () => {
    if (!state.recordedBlob) return;
    const file = new File([state.recordedBlob], `webcam_test_${Date.now()}.webm`, { type: "video/webm" });
    const ctxHint = el.webcamContextInput.value;
    closeWebcamModal();
    selectFileForUpload(file);
    el.contextHintInput.value = ctxHint;
    openUpload();
    runUploadAndPoll(file, ctxHint, el.analyzeModelSelect.value);
  });

  const toggleReport = () => el.reportDrawer.classList.toggle("hidden");
  document.getElementById("openReportBtn").addEventListener("click", toggleReport);
  el.verdictBadgeBtn.addEventListener("click", () => el.reportDrawer.classList.remove("hidden"));
  document.getElementById("closeReportBtn").addEventListener("click", () => el.reportDrawer.classList.add("hidden"));
  el.askSubmitBtn.addEventListener("click", submitFollowupQuestion);
  el.askInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitFollowupQuestion();
  });

  document.getElementById("openCasesBtn").addEventListener("click", () => {
    refreshSettingsAndJobs();
    el.casesModal.classList.remove("hidden");
  });
  document.getElementById("closeCasesModalBtn").addEventListener("click", () => el.casesModal.classList.add("hidden"));

  if (el.jumpToSettingsBtn) {
    el.jumpToSettingsBtn.addEventListener("click", () => {
      el.uploadModal.classList.add("hidden");
      el.settingsMsg.classList.add("hidden");
      el.settingsModal.classList.remove("hidden");
      el.apiKeyInput.focus();
    });
  }
  document.getElementById("openSettingsBtn").addEventListener("click", () => {
    el.settingsMsg.classList.add("hidden");
    el.settingsModal.classList.remove("hidden");
  });
  document.getElementById("closeSettingsModalBtn").addEventListener("click", () => el.settingsModal.classList.add("hidden"));
  document.getElementById("saveSettingsBtn").addEventListener("click", async () => {
    const payload = {
      api_key: el.apiKeyInput.value.trim() || null,
      model: el.defaultModelSelect.value,
      proxy: el.proxyInput.value.trim(),
      persist: true,
    };
    const resp = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (resp.ok) {
      el.apiKeyInput.value = "";
      await refreshSettingsAndJobs();
      el.settingsMsg.textContent = tr("settingsSaved");
      el.settingsMsg.classList.remove("hidden");
    }
  });
}

/* -------------------------------------------------------------------------
   10. Boot Workstation
   ------------------------------------------------------------------------- */
async function boot() {
  initLedBars();
  bindEvents();
  applyLanguage();
  initFaceLandmarker();
  await refreshSettingsAndJobs();

  if (state.jobs.length > 0) {
    await loadCaseById(state.jobs[0].job_id);
  }
  requestAnimationFrame(renderFrameLoop);
}

boot();
