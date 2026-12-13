# Scrubber AI — 多模态视频测谎与微表情破绽分析系统

<p align="center">
  <strong>逐秒拆解任意访谈、听证或对质视频：融合 20Hz 声学基频 DSP、60FPS 3D 面部微表情网格与 Gemini 4 高帧率多模态审讯推理，并在每处破绽自动倒带进行 0.5× 慢动作回放。</strong>
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md"><strong>简体中文</strong></a> ·
  <a href="./CONTRIBUTING.md">贡献指南</a> ·
  <a href="./LICENSE">MIT 协议</a>
</p>

<p align="center">
  <img src="./docs/assets/scrubber-workstation-zh.png" alt="Scrubber AI 中文工作台界面" width="100%" />
</p>

---

## 项目简介

**Scrubber AI** 灵感源自广播级多轨审讯检视工作台（如 X 平台 `@HoodieFade_` 爆火的听证会逐秒测谎拆解），支持上传任意本地视频（`.mp4` / `.mov` / `.webm` / `.mkv`）或直接通过浏览器摄像头现场录制回答，自动完成声轨与面部微表情的同步测谎分析。

- **开箱自带交互演示**：克隆仓库启动后自动加载内置的 **Sam Altman 参议院听证会薪酬质询案例**，即使尚未配置 `GEMINI_API_KEY`，也能直接体验 60FPS 实时 3D 面部网格、20Hz 基频/频谱轨与破绽自动 `0.5×` 慢动作倒带回放。
- **全站中英双语实时热切换**：默认英文界面，点击顶栏 **`🌐 中文` / `🌐 EN`** 即可在不刷新页面的情况下一键切换全界面、时间轴标记与整份测谎鉴定报告。

---

## 核心能力

1. **20Hz 物理声学与频谱引擎（`backend/audio_dsp.py`）**
   - 基于带通滤波与归一化自相关（Autocorrelation + 抛物线插值）每 `50ms` 提取真实**声带基频 $F_0$ (`Hz`)** 及受访者个人基线偏差。
   - 实时计算双声道 **RMS 分贝电平 (`dB`)**、**语速**、**自我修正 (`Self-Corrections`)**、**重复起句 (`Restarts`)**、**回答延迟 (`Answer Delay`)** 与 **综合压力指数 (`STRESS 0–100`)**。
   - 渲染真实 **STFT 语音频谱热力图 + 青色基频曲线 (`SPECTRUM + pitch`)** 与说话人分色波形轨（`WAVEFORM`）。

2. **60FPS 3D 面部微表情特写窗（`static/app.js` + 本地 MediaPipe WASM）**
   - 浏览器本地运行 MediaPipe `FaceLandmarker`（478 点 3D 面部网格 + 52 维 ARKit 微表情肌肉系数），自动锁定发言人进行 **`3.1×`** 稳定特写跟焦（慢放复核时自动推近至 **`4.2×`** 并叠加扫描线）。
   - 实时标注挑眉矢量（`AU1+AU2`）、瞪眼（`AU5`）、虹膜瞳孔、唇部压抑（`AU24`）与掩饰性微笑（`AU12`）。

3. **Gemini 4 高帧率逐字审讯推理（`backend/gemini_forensic.py`）**
   - 基于官方 `google-genai` SDK 直连（支持 `gemini-4-hydrogen` / `gemini-4-neon` / `gemini-4-carbon`，最高 **4 FPS** 抽帧）。
   - **零修饰逐字转写**：100% 保留口吃、半截改口（如 `"I make... no"`）、重复起句（如 `"I, I'm"`）与犹豫停顿，单次同步生成中英双语测谎鉴定报告，并支持右侧抽屉 **AI 审讯官交互追问**。

---

## 快速开始

### 1. 克隆项目并配置 API Key

```bash
git clone https://github.com/sannyii/AILieDetector.git
cd AILieDetector
cp .env.example .env
```

在 `.env` 中填入你的 [Google AI Studio](https://aistudio.google.com/apikey) `GEMINI_API_KEY`（也可以先不填，启动后直接在网页右上角点击 **`Set API Key ⚙`** 粘贴保存）：

```dotenv
GEMINI_API_KEY=your_gemini_api_key_here
SCRUBBER_GEMINI_MODEL=gemini-4-hydrogen
```

### 2. 一键启动

```bash
chmod +x run.sh
./run.sh
```

首次运行会自动创建 `.venv` 虚拟环境、安装依赖并拉取本地离线 MediaPipe 模型资源，随后打开浏览器访问：

👉 **http://127.0.0.1:8765**

---

## 免责声明

本项目仅供多模态人工智能研究、媒体素养分析与教学演示使用，**不构成法律、司法、临床或测谎取证依据**。声带基频波动、语流卡顿与微表情动作单元反映的是瞬时**认知负荷与情绪唤醒水平**，受访者在高压公开质询下的紧张同样可能产生类似信号，请勿将其作为判定个体撒谎的唯一证据。

---

## 开源协议

基于 [MIT License](./LICENSE) 开源。
