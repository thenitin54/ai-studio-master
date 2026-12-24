# 01 — Motion Video Studio (Remotion + edge-tts + Colab T4)

A **₹0** code-based 1080p 30fps motion graphics pipeline combining Remotion, React, TypeScript, Tailwind CSS, free `edge-tts` neural voiceovers (English & Hindi), and hardware-accelerated FFmpeg `h264_nvenc` rendering on Google Colab Free T4 GPU.

## Files

- `src/Root.tsx` — Registers the `1920x1080 @ 30fps` `MotionShowcase` composition and dynamically reads `public/captions.json` and `public/voiceover.mp3`.
- `src/Composition.tsx` — Spring-animated kinetic typography captions synced word-by-word, dark gradient background, glassmorphism info cards, smooth transitions, and animated progress bar.
- `scripts/generate_voiceover.py` — Free `edge-tts` script supporting:
  - English (`--lang en`): `en-US-AndrewNeural`
  - Hindi (`--lang hi`): `hi-IN-MadhurNeural`
- `public/captions.json` — Default word-timed captions file so the project previews cleanly out of the box.
- `render_video_colab.ipynb` — Google Colab notebook (CPU prep → T4 GPU render → Drive export → disconnect reminder).

## Usage

### 1. Generate Voiceover & Word Timestamps (CPU)
```bash
pip install edge-tts
python3 scripts/generate_voiceover.py --lang en
# or Hindi:
python3 scripts/generate_voiceover.py --lang hi
```

### 2. Preview Remotion Studio (CPU)
```bash
npm install
npm run dev
```

### 3. Render 1080p MP4 on Free Colab T4 GPU
Upload `render_video_colab.ipynb` to [Google Colab](https://colab.research.google.com/), run Cells 1–2 on **CPU**, switch to **T4 GPU** for Cell 3, then run Cell 4 and **disconnect immediately**.
