# 03 — Custom AI Model (Unsloth 4-bit QLoRA + GGUF + Free Tunnel API)

Fine-tune `unsloth/Qwen2.5-3B-Instruct-bnb-4bit` on a free **Google Colab / Kaggle T4 GPU** (₹0, zero credit card), export both LoRA adapters and a portable `q4_k_m` GGUF directly to Google Drive, and optionally serve a live `/generate` API over a free Cloudflare Quick Tunnel.

## Files

- `data/sample_train.jsonl` — 10 clean Alpaca-format instruction/input/output training samples.
- `scripts/validate_dataset.py` — CPU-only validator supporting Alpaca (`instruction`/`input`/`output`) and ChatML (`messages`) JSONL files.
- `finetune_unsloth_colab.ipynb` — Complete 5-cell Colab / Kaggle notebook ready to upload and run.

## Usage

### 1. Validate Dataset on CPU First
```bash
python3 scripts/validate_dataset.py data/sample_train.jsonl
```

### 2. Fine-Tune on Free Colab / Kaggle T4 GPU
Upload `finetune_unsloth_colab.ipynb` to [Google Colab](https://colab.research.google.com/) (or Kaggle Notebooks with T4 GPU enabled), run Cells 1–4, verify the `.gguf` exists in Google Drive, test optionally via Cell 5, and **disconnect immediately**.
