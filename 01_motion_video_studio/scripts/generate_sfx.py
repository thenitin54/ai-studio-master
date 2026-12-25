#!/usr/bin/env python3
"""Generate clean, royalty-free 48kHz stereo WAV sound effects + subtle ambient bed.

Pure Python stdlib (zero extra dependencies, ₹0 cost, zero copyright risk).
Outputs to 01_motion_video_studio/public/audio/:
  - sfx_whoosh.wav  : Smooth scene-transition air sweep
  - sfx_pop.wav     : Tactile pop for circular photo avatars & cards
  - sfx_chime.wav   : Warm harmonic bell for money highlights & official portal
  - sfx_tick.wav    : Subtle UI step click for sequential flow items
  - sfx_alert.wav   : Gentle double pulse for caution banners
  - bg_bed.wav      : Subtle modern news-explainer ambient synth pad (30.5s)
"""

from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

SR = 48_000


def write_stereo_wav(path: Path, left: list[float], right: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max(1e-6, max(max(abs(x) for x in left), max(abs(x) for x in right)))
    norm = 0.88 / peak if peak > 0.88 else 1.0

    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for l_val, r_val in zip(left, right):
            li = int(max(-32767, min(32767, l_val * norm * 32767)))
            ri = int(max(-32767, min(32767, r_val * norm * 32767)))
            frames += struct.pack("<hh", li, ri)
        wf.writeframes(bytes(frames))


def make_whoosh(duration: float = 0.44) -> tuple[list[float], list[float]]:
    n = int(SR * duration)
    rng = random.Random(42)
    lp_l = lp_r = 0.0
    left: list[float] = []
    right: list[float] = []
    for i in range(n):
        t = i / n
        env = math.sin(math.pi * t) ** 1.7
        # Sweep filter alpha upward then down for a crisp studio whoosh
        alpha = 0.025 + 0.16 * (math.sin(math.pi * t) ** 2)
        nl = rng.uniform(-1.0, 1.0)
        nr = rng.uniform(-1.0, 1.0)
        lp_l += alpha * (nl - lp_l)
        lp_r += alpha * (nr - lp_r)
        # Add subtle low air body
        body = math.sin(2.0 * math.pi * (95 + 160 * t) * (i / SR)) * 0.18
        pan_l = math.cos(t * math.pi * 0.5) * 0.85 + 0.15
        pan_r = math.sin(t * math.pi * 0.5) * 0.85 + 0.15
        left.append((lp_l * 0.95 + body) * env * pan_l * 0.72)
        right.append((lp_r * 0.95 + body) * env * pan_r * 0.72)
    return left, right


def make_pop(duration: float = 0.14) -> tuple[list[float], list[float]]:
    n = int(SR * duration)
    left: list[float] = []
    right: list[float] = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        progress = i / n
        freq = 220.0 + 460.0 * math.exp(-t * 28.0)
        phase += 2.0 * math.pi * freq / SR
        env = (1.0 - math.exp(-t * 420.0)) * math.exp(-t * 32.0)
        sample = (math.sin(phase) * 0.8 + math.sin(phase * 2.0) * 0.2) * env * 0.75
        left.append(sample * (1.0 - 0.1 * progress))
        right.append(sample * (0.9 + 0.1 * progress))
    return left, right


def make_chime(duration: float = 0.88) -> tuple[list[float], list[float]]:
    n = int(SR * duration)
    left: list[float] = []
    right: list[float] = []
    notes = [
        (587.33, 0.00, 0.42),  # D5
        (880.00, 0.05, 0.34),  # A5
        (1174.66, 0.10, 0.28),  # D6
    ]
    for i in range(n):
        t = i / SR
        vl = vr = 0.0
        for idx, (freq, onset, amp) in enumerate(notes):
            dt = t - onset
            if dt <= 0:
                continue
            env = (1.0 - math.exp(-dt * 180.0)) * math.exp(-dt * 4.2)
            tone = (
                math.sin(2.0 * math.pi * freq * dt) * 0.78
                + math.sin(2.0 * math.pi * freq * 2.0 * dt) * 0.16
                + math.sin(2.0 * math.pi * freq * 3.0 * dt) * 0.06
            ) * env * amp
            pan = 0.38 if idx == 0 else (0.62 if idx == 1 else 0.5)
            vl += tone * (1.0 - pan * 0.3)
            vr += tone * (0.7 + pan * 0.3)
        left.append(vl * 0.7)
        right.append(vr * 0.7)
    return left, right


def make_tick(duration: float = 0.08) -> tuple[list[float], list[float]]:
    n = int(SR * duration)
    left: list[float] = []
    right: list[float] = []
    for i in range(n):
        t = i / SR
        env = (1.0 - math.exp(-t * 900.0)) * math.exp(-t * 68.0)
        tone = (
            math.sin(2.0 * math.pi * 1320.0 * t) * 0.55
            + math.sin(2.0 * math.pi * 2640.0 * t) * 0.25
        ) * env * 0.65
        left.append(tone)
        right.append(tone)
    return left, right


def make_alert(duration: float = 0.42) -> tuple[list[float], list[float]]:
    n = int(SR * duration)
    left: list[float] = []
    right: list[float] = []
    pulses = [(0.0, 440.0), (0.16, 370.0)]
    for i in range(n):
        t = i / SR
        val = 0.0
        for onset, freq in pulses:
            dt = t - onset
            if 0 <= dt <= 0.18:
                env = (1.0 - math.exp(-dt * 240.0)) * math.exp(-dt * 18.0)
                val += (math.sin(2.0 * math.pi * freq * dt) * 0.75 + math.sin(2.0 * math.pi * freq * 1.5 * dt) * 0.25) * env * 0.52
        left.append(val)
        right.append(val)
    return left, right


def make_bg_bed(duration: float = 30.5) -> tuple[list[float], list[float]]:
    """Warm, modern explainer ambient pad + soft rhythmic pulse (non-distracting)."""
    n = int(SR * duration)
    # Warm optimistic chord progression: Dmaj7 -> Bm7 -> Gmaj7 -> A6sus
    chords = [
        [146.83, 220.00, 293.66, 369.99],  # D
        [123.47, 185.00, 246.94, 293.66],  # Bm
        [196.00, 246.94, 293.66, 369.99],  # Gmaj7
        [164.81, 220.00, 277.18, 329.63],  # A
    ]
    chord_len = 7.625  # 4 chords cover 30.5s
    left: list[float] = []
    right: list[float] = []
    lp_l = lp_r = 0.0
    beat_hz = 100.0 / 60.0  # 100 BPM subtle documentary pulse

    for i in range(n):
        t = i / SR
        # Smooth fade in/out over 1.2s
        fade_in = min(1.0, t / 1.1)
        fade_out = min(1.0, max(0.0, (duration - t) / 1.8))
        master_env = fade_in * fade_out

        idx = min(len(chords) - 1, int(t / chord_len))
        next_idx = min(len(chords) - 1, idx + 1)
        local_t = t - idx * chord_len
        xfade = max(0.0, min(1.0, (local_t - (chord_len - 1.2)) / 1.2))

        pad_l = pad_r = 0.0
        for v_i, (f1, f2) in enumerate(zip(chords[idx], chords[next_idx])):
            freq = f1 * (1.0 - xfade) + f2 * xfade
            detune = 0.45 if v_i % 2 == 0 else -0.45
            sl = math.sin(2.0 * math.pi * (freq + detune) * t)
            sr = math.sin(2.0 * math.pi * (freq - detune) * t)
            amp = 0.24 if v_i == 0 else 0.14
            pad_l += sl * amp
            pad_r += sr * amp

        # Subtle rhythmic shimmer pulse (keeps viewer engaged without fighting speech)
        beat_phase = (t * beat_hz) % 1.0
        sub_pulse = math.exp(-beat_phase * 8.5) * math.sin(2.0 * math.pi * 73.42 * t) * 0.18
        hat_tick = math.exp(-((t * beat_hz * 2.0) % 1.0) * 32.0) * math.sin(2.0 * math.pi * 587.33 * t) * 0.035

        raw_l = (pad_l + sub_pulse + hat_tick) * master_env
        raw_r = (pad_r + sub_pulse + hat_tick * 0.85) * master_env
        # Gentle low-pass smoothing to sit cleanly under Hindi speech frequencies
        lp_l += 0.075 * (raw_l - lp_l)
        lp_r += 0.075 * (raw_r - lp_r)
        left.append(lp_l * 0.55)
        right.append(lp_r * 0.55)

    return left, right


def main() -> None:
    audio_dir = Path(__file__).resolve().parent.parent / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    assets = {
        "sfx_whoosh.wav": make_whoosh(),
        "sfx_pop.wav": make_pop(),
        "sfx_chime.wav": make_chime(),
        "sfx_tick.wav": make_tick(),
        "sfx_alert.wav": make_alert(),
        "bg_bed.wav": make_bg_bed(),
    }
    for name, (l_ch, r_ch) in assets.items():
        target = audio_dir / name
        write_stereo_wav(target, l_ch, r_ch)
        print(f"Generated {target} ({target.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
