# AI Studio Master

A complete, **100% free (₹0, zero credit card, zero paid APIs)** production monorepo combining:

1. **`01_motion_video_studio/`** — Code-based 1080p 30fps motion-graphics video studio built with Remotion, React, TypeScript, Tailwind CSS, `edge-tts` word-synced captions, and a Google Colab CPU→T4 GPU (`h264_nvenc`) render notebook.
2. **`02_animated_web_studio/`** — Responsive animated web studio & reusable UI design system built with Vite, React, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Three.js / React Three Fiber, and zero-config Vercel deployment.
3. **`03_custom_ai_model/`** — Complete custom LLM fine-tuning pipeline using Unsloth 4-bit QLoRA (`Qwen2.5-3B-Instruct-bnb-4bit`), dataset validation script, sample JSONL dataset, GGUF `q4_k_m` export to Google Drive, and an optional free Cloudflare Quick Tunnel FastAPI server.

See [WORKSPACE_RULES.md](./WORKSPACE_RULES.md) for strict zero-cost and free GPU quota rules.

## Quick Start

### Animated Web Studio (runs locally right now)
```bash
cd 02_animated_web_studio
npm install
npm run dev
```

### Motion Video Studio (voiceover on CPU, render on Colab T4)
```bash
cd 01_motion_video_studio
pip install edge-tts
python3 scripts/generate_voiceover.py --lang en --text "Welcome to AI Studio Master."
```
Then upload `01_motion_video_studio/render_video_colab.ipynb` to Google Colab.

### Custom AI Model (validate on CPU, train on Colab/Kaggle T4)
```bash
cd 03_custom_ai_model
python3 scripts/validate_dataset.py data/sample_train.jsonl
```
Then upload `03_custom_ai_model/finetune_unsloth_colab.ipynb` to Google Colab or Kaggle.
