#!/usr/bin/env python3
"""Validate Alpaca or ChatML JSONL training datasets on CPU before spending GPU quota.

Supported row formats:
  1. Alpaca : {"instruction": "...", "input": "...", "output": "..."}
  2. ChatML : {"messages": [{"role": "system|user|assistant", "content": "..."}, ...]}

Usage:
  python3 scripts/validate_dataset.py data/sample_train.jsonl
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

VALID_ROLES = {"system", "user", "assistant"}


def _estimate_tokens(text: str) -> int:
    """Fast CPU-only heuristic token estimate (~4 chars per token for English/mixed text)."""
    return max(1, round(len(text) / 4))


def validate_record(row: Any, line_no: int) -> tuple[str | None, str | None, int, str]:
    """Validate one JSONL object and return (format_name, error_message, est_tokens, dedup_key)."""
    if not isinstance(row, dict):
        return None, f"Line {line_no}: record must be a JSON object.", 0, ""

    # ChatML format
    if "messages" in row:
        messages = row["messages"]
        if not isinstance(messages, list) or len(messages) < 2:
            return "chatml", f"Line {line_no}: 'messages' must be a list with at least 2 turns.", 0, ""

        total_chars = 0
        has_user = False
        has_assistant = False
        parts: list[str] = []

        for idx, msg in enumerate(messages, start=1):
            if not isinstance(msg, dict):
                return "chatml", f"Line {line_no}, message {idx}: must be a JSON object.", 0, ""
            role = msg.get("role")
            content = msg.get("content")
            if role not in VALID_ROLES:
                return "chatml", f"Line {line_no}, message {idx}: invalid role {role!r}.", 0, ""
            if not isinstance(content, str) or not content.strip():
                return "chatml", f"Line {line_no}, message {idx}: 'content' must be a non-empty string.", 0, ""
            if role == "user":
                has_user = True
            elif role == "assistant":
                has_assistant = True
            total_chars += len(content)
            parts.append(f"{role}:{content.strip()}")

        if not (has_user and has_assistant):
            return "chatml", f"Line {line_no}: ChatML sample must include both 'user' and 'assistant' turns.", 0, ""

        return "chatml", None, _estimate_tokens("x" * total_chars), "|".join(parts)

    # Alpaca format
    if "instruction" in row or "output" in row:
        instruction = row.get("instruction")
        output = row.get("output")
        inp = row.get("input", "")

        if not isinstance(instruction, str) or not instruction.strip():
            return "alpaca", f"Line {line_no}: 'instruction' must be a non-empty string.", 0, ""
        if not isinstance(inp, str):
            return "alpaca", f"Line {line_no}: 'input' must be a string when present.", 0, ""
        if not isinstance(output, str) or not output.strip():
            return "alpaca", f"Line {line_no}: 'output' must be a non-empty string.", 0, ""

        total_chars = len(instruction) + len(inp) + len(output)
        dedup_key = f"{instruction.strip()}||{inp.strip()}||{output.strip()}"
        return "alpaca", None, _estimate_tokens("x" * total_chars), dedup_key

    return None, f"Line {line_no}: unrecognized schema (expected Alpaca keys or ChatML 'messages').", 0, ""


def validate_file(path: Path, max_tokens: int) -> int:
    if not path.exists():
        print(f"ERROR: Dataset file not found: {path}", file=sys.stderr)
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    seen_keys: set[str] = set()
    formats: dict[str, int] = {"alpaca": 0, "chatml": 0}
    token_counts: list[int] = []

    raw_lines = path.read_text(encoding="utf-8").splitlines()
    for line_no, raw in enumerate(raw_lines, start=1):
        stripped = raw.strip()
        if not stripped:
            continue

        try:
            obj = json.loads(stripped)
        except json.JSONDecodeError as exc:
            errors.append(f"Line {line_no}: invalid JSON ({exc.msg} at col {exc.colno}).")
            continue

        fmt, err, est_tokens, dedup_key = validate_record(obj, line_no)
        if err:
            errors.append(err)
            continue

        if fmt:
            formats[fmt] += 1
        token_counts.append(est_tokens)

        if est_tokens > max_tokens:
            warnings.append(f"Line {line_no}: estimated {est_tokens} tokens exceeds max_seq_length={max_tokens}.")

        if dedup_key in seen_keys:
            warnings.append(f"Line {line_no}: duplicate sample detected.")
        seen_keys.add(dedup_key)

    valid_count = len(token_counts)
    print(f"Dataset file  : {path}")
    print(f"Valid samples : {valid_count} (alpaca={formats['alpaca']}, chatml={formats['chatml']})")

    if token_counts:
        avg_tokens = sum(token_counts) / valid_count
        print(f"Est. tokens   : min={min(token_counts)}, avg={avg_tokens:.1f}, max={max(token_counts)}")

    if warnings:
        print(f"\nWarnings ({len(warnings)}):")
        for msg in warnings:
            print(f"  - {msg}")

    if errors:
        print(f"\nErrors ({len(errors)}):", file=sys.stderr)
        for msg in errors:
            print(f"  - {msg}", file=sys.stderr)
        return 1

    if valid_count == 0:
        print("ERROR: Dataset contains zero valid samples.", file=sys.stderr)
        return 1

    print("\nValidation PASSED — ready for Unsloth QLoRA fine-tuning.")
    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Validate Alpaca/ChatML JSONL datasets on CPU.")
    parser.add_argument("dataset", type=Path, help="Path to .jsonl training file.")
    parser.add_argument("--max-tokens", type=int, default=2048, help="Warn if estimated tokens exceed this limit.")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    raise SystemExit(validate_file(args.dataset, max_tokens=args.max_tokens))
