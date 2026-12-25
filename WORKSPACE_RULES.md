# AI Studio Master — Strict Workspace Rules

> **Budget Mandate: ₹0.00 / $0.00 ONLY** — Zero credit cards, zero paid API keys, zero surprise cloud bills.

## 1. Zero-Cost & Tooling Rules

1. **₹0 Cost Only**: Every dependency, SDK, model, TTS engine, hosting platform, and compute runtime in this repository must have a permanent free tier requiring **no credit card**.
   - Code & orchestration: Local / Antigravity + GitHub Free
   - Static & React hosting: **Vercel Hobby Free**
   - Voiceover & word-level timestamps: **`edge-tts`** (free Microsoft Edge neural TTS, no API key)
   - Motion graphics & rendering: **Remotion** + **FFmpeg** (`h264_nvenc` on free GPU, `libx264` fallback on CPU)
   - Custom AI training: **Unsloth** 4-bit QLoRA on **Google Colab Free T4 GPU** or **Kaggle Free T4/P100 GPU**
   - Persistent storage: **Google Drive** (15 GB Free)
   - Temporary public API tunneling: **Cloudflare Quick Tunnel** (`cloudflared` free, no account required)
2. **No Paid API Keys**: Never commit or require OpenAI, Anthropic, ElevenLabs, RunPod, Modal, or paid Hugging Face Inference keys. Only optional free-tier tokens if explicitly needed by the user.
3. **No Placeholders or Incomplete Code**: Every file, component, script, dataset, and notebook cell must be complete, valid, and runnable out of the box with zero `TODO`, `pass`, or stub implementations.

## 2. Compute Discipline (CPU First, Free GPU Last)

Free GPU quotas on Google Colab and Kaggle are strictly limited and reset on rolling windows. Follow this exact workflow:

| Stage | Runtime | Allowed Tasks |
| :--- | :--- | :--- |
| **1. Prep, Code & Build** | **CPU Only** (local or Colab CPU) | Editing code, `npm install`, `npm run build`, dataset JSONL validation, `edge-tts` voiceover + `captions.json` generation, mounting Google Drive |
| **2. Heavy Compute** | **Colab Free T4 GPU** (or Kaggle GPU) | Final Remotion MP4 encoding with FFmpeg `h264_nvenc`, Unsloth 4-bit QLoRA fine-tuning, GGUF `q4_k_m` export, optional live inference tunnel |
| **3. Teardown** | **Mandatory Immediate Disconnect** | Always copy/verify outputs in Google Drive, then immediately click **`Runtime → Disconnect and delete runtime`** |

## 3. Colab Runtime Safety Checklist

- [ ] Finish all editing, JSON validation, and voiceover generation on **CPU** before switching to T4 GPU.
- [ ] Run `nvidia-smi` at the start of any GPU session to confirm a T4 (or P100) GPU is actually assigned.
- [ ] Save final artifacts directly to Google Drive so disconnecting never loses work:
  - Videos: `/content/drive/MyDrive/AI_Studio/01_Videos/outputs/`
  - Models: `/content/drive/MyDrive/AI_Studio/03_CustomAI/models/`
- [ ] Keep batch sizes and sequence lengths OOM-safe for 15 GB VRAM (`max_seq_length=2048`, 4-bit quantization, gradient checkpointing `"unsloth"`).
- [ ] **Disconnect immediately** once execution finishes: `Runtime → Disconnect and delete runtime`. Do not leave idle tabs attached to a GPU runtime.

## 4. Monorepo Structure

```text
ai-studio-master/
├── WORKSPACE_RULES.md
├── .gitignore
├── README.md
├── 01_motion_video_studio/   # Remotion + React + TS + Tailwind + edge-tts + Colab render notebook
├── 02_animated_web_studio/   # Vite + React + TS + Tailwind + Framer Motion + GSAP + Three.js + Vercel config
└── 03_custom_ai_model/       # JSONL dataset + validator + Unsloth QLoRA Colab/Kaggle notebook + free FastAPI tunnel
```

## 5. Motion Video Direction & Delivery Standards

- **Contextual Photo Badges & Visuals**: Every video must pair kinetic typography and motion graphics with small, topic-matched real/photorealistic photos inside circular frames (`rounded-full`), rounded glass boxes, animated PIP chips, subtle Ken Burns zoom, spring pop-ins, and active glow rings synced directly to voiceover beats (`captions.json`) so viewers stay engaged every 2.5–4 seconds.
- **No Text-Only Slides**: Match each spoken topic/phrase with a relevant visual photo (`public/images/`) and crisp Devanagari/English typography (`Noto Sans Devanagari` with generous line height for Hindi).
- **Audio Design (Voiceover + SFX + Ambient Bed)**: Layer every narration (`edge-tts`) with frame-accurate animation SFX (`scripts/generate_sfx.py`: `sfx_whoosh.wav`, `sfx_pop.wav`, `sfx_chime.wav`, `sfx_tick.wav`, `sfx_alert.wav`) and a subtle warm ambient background bed (`bg_bed.mp3`, ~`volume=0.18`) ducked cleanly under speech.
- **Auto-Save to Google Drive**: Upload every finished `.mp4` directly to `AI_Studio/01_Videos/outputs/` in Google Drive (private to the owner unless asked otherwise) and share the direct Drive link.
