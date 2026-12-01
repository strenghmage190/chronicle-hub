#!/usr/bin/env python3
"""Utilitário para ler intervalos exatos de páginas de compendio/raw_text/<slug>.txt."""

import re
import sys
from pathlib import Path

RAW_DIR = Path("/mnt/jogos/Apps/Vampiras/compendio/raw_text")


def slice_pages(slug: str, start: int, end: int) -> str:
    text = (RAW_DIR / f"{slug}.txt").read_text(encoding="utf-8")
    pattern = re.compile(r"--- PÁGINA (\d+) ---")
    matches = list(pattern.finditer(text))
    chunks = []
    for idx, m in enumerate(matches):
        p = int(m.group(1))
        if start <= p <= end:
            s = m.start()
            e = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
            chunks.append(text[s:e].strip())
    return "\n\n".join(chunks)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Uso: slice_pages.py <slug> <start_page> <end_page>")
        sys.exit(1)
    print(slice_pages(sys.argv[1], int(sys.argv[2]), int(sys.argv[3])))
