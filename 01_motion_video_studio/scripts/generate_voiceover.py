#!/usr/bin/env python3
"""Generate free neural voiceover MP3 + exact word-level captions.json via edge-tts.

Supported default voices (₹0, no API key required):
  - English (--lang en): en-US-AndrewNeural
  - Hindi   (--lang hi): hi-IN-MadhurNeural

Usage:
  python3 scripts/generate_voiceover.py --lang en
  python3 scripts/generate_voiceover.py --lang hi --text "नमस्ते! यह एआई स्टूडियो मास्टर है।"
"""

from __future__ import annotations

import argparse
import asyncio
import inspect
import json
from pathlib import Path
from typing import Any

VOICES = {
    "en": "en-US-AndrewNeural",
    "hi": "hi-IN-MadhurNeural",
}

DEFAULT_SCRIPTS = {
    "en": (
        "Welcome to AI Studio Master. Build cinema grade motion graphics, "
        "animated websites, and custom AI models for zero rupees."
    ),
    "hi": (
        "एआई स्टूडियो मास्टर में आपका स्वागत है। अब शून्य रुपये में "
        "मोशन ग्राफिक्स वीडियो, एनिमेटेड वेबसाइट और कस्टम एआई मॉडल बनाएं।"
    ),
}

TICKS_PER_MS = 10_000.0  # edge-tts reports offset/duration in 100-nanosecond ticks.


def _build_communicator(edge_tts: Any, text: str, voice: str, rate: str, pitch: str) -> Any:
    """Create edge_tts.Communicate compatible with both v6 and v7+ signatures."""
    kwargs: dict[str, Any] = {
        "text": text,
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
    }
    params = inspect.signature(edge_tts.Communicate.__init__).parameters
    if "boundary" in params:
        kwargs["boundary"] = "WordBoundary"
    return edge_tts.Communicate(**kwargs)


async def synthesize_voiceover(
    text: str,
    language: str,
    voice: str,
    output_audio: Path,
    output_captions: Path,
    rate: str,
    pitch: str,
) -> dict[str, Any]:
    import edge_tts

    output_audio.parent.mkdir(parents=True, exist_ok=True)
    output_captions.parent.mkdir(parents=True, exist_ok=True)

    communicator = _build_communicator(edge_tts, text=text, voice=voice, rate=rate, pitch=pitch)
    audio_bytes = bytearray()
    words: list[dict[str, Any]] = []

    async for chunk in communicator.stream():
        chunk_type = chunk.get("type")
        if chunk_type == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk_type == "WordBoundary":
            offset_ticks = float(chunk.get("offset", 0))
            duration_ticks = float(chunk.get("duration", 0))
            word_text = str(chunk.get("text", "")).strip()
            if not word_text:
                continue
            start_ms = round(offset_ticks / TICKS_PER_MS)
            end_ms = round((offset_ticks + duration_ticks) / TICKS_PER_MS)
            words.append(
                {
                    "word": word_text,
                    "startMs": start_ms,
                    "endMs": max(end_ms, start_ms + 80),
                }
            )

    if not audio_bytes:
        raise RuntimeError("edge-tts returned empty audio output. Check network connectivity and voice name.")

    if not words:
        raise RuntimeError("edge-tts did not emit WordBoundary timestamps. Try upgrading edge-tts.")

    output_audio.write_bytes(bytes(audio_bytes))

    duration_ms = max(item["endMs"] for item in words) + 250
    payload: dict[str, Any] = {
        "voice": voice,
        "language": language,
        "text": text,
        "durationMs": duration_ms,
        "words": words,
    }
    output_captions.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def parse_args() -> argparse.Namespace:
    project_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="Generate free edge-tts voiceover MP3 + word captions JSON.")
    parser.add_argument("--lang", choices=sorted(VOICES.keys()), default="en", help="Language preset: en or hi.")
    parser.add_argument("--voice", default=None, help="Override edge-tts neural voice name.")
    parser.add_argument("--text", default=None, help="Script text to synthesize.")
    parser.add_argument("--rate", default="+0%", help="Speech rate adjustment, e.g. '+5%' or '-5%'.")
    parser.add_argument("--pitch", default="+0Hz", help="Speech pitch adjustment, e.g. '+2Hz'.")
    parser.add_argument(
        "--output-audio",
        type=Path,
        default=project_root / "public" / "voiceover.mp3",
        help="Destination MP3 path.",
    )
    parser.add_argument(
        "--output-captions",
        type=Path,
        default=project_root / "public" / "captions.json",
        help="Destination captions JSON path.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    voice = args.voice or VOICES[args.lang]
    text = (args.text or DEFAULT_SCRIPTS[args.lang]).strip()
    if not text:
        raise ValueError("Script text cannot be empty.")

    payload = asyncio.run(
        synthesize_voiceover(
            text=text,
            language=args.lang,
            voice=voice,
            output_audio=args.output_audio,
            output_captions=args.output_captions,
            rate=args.rate,
            pitch=args.pitch,
        )
    )
    print(f"Saved voiceover: {args.output_audio}")
    print(f"Saved captions : {args.output_captions} ({len(payload['words'])} words, {payload['durationMs']} ms)")
    print(f"Voice used     : {payload['voice']}")


if __name__ == "__main__":
    main()
