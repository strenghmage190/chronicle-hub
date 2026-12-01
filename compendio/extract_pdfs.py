#!/usr/bin/env python3
"""Extrai texto multi-coluna e sumários (TOC) dos PDFs em pdfs/livros/ para compendio/raw_text/."""

import json
import os
import time
from pathlib import Path
import fitz  # PyMuPDF

PDF_DIR = Path("/mnt/jogos/Apps/Vampiras/pdfs/livros")
OUT_DIR = Path("/mnt/jogos/Apps/Vampiras/compendio/raw_text")

BOOKS = [
    {
        "filename": "Vampire the Masquerade.pdf",
        "slug": "v5_core",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Core Rulebook",
    },
    {
        "filename": "V5_Companion_2020_12_10.pdf",
        "slug": "v5_companion",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Companion",
    },
    {
        "filename": "Vampire The Masquerade 5.0 - Anarch.pdf",
        "slug": "v5_anarch",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Anarch",
    },
    {
        "filename": "Vampire The Masquerade 5.0 - Camarilla.pdf",
        "slug": "v5_camarilla",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Camarilla",
    },
    {
        "filename": "Vampire the Masquerade 5.0 - Chicago by Night.pdf",
        "slug": "v5_chicago_by_night",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Chicago by Night",
    },
    {
        "filename": "VtM V5 - Cults of the Blood Gods (Backer's Copy).pdf",
        "slug": "v5_cults_of_the_blood_gods",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — Cults of the Blood Gods",
    },
    {
        "filename": "Vampire the Masquerade 5.0 - The fall of London.pdf",
        "slug": "v5_fall_of_london",
        "sistema": "VtM V5",
        "titulo": "Vampire: The Masquerade 5th Edition — The Fall of London",
    },
    {
        "filename": "OP - Livro Básico 1.3.pdf",
        "slug": "op_livro_basico",
        "sistema": "Ordem Paranormal",
        "titulo": "Ordem Paranormal RPG — Livro Básico 1.3",
    },
    {
        "filename": "OP - Sobrevivendo ao Horror.pdf",
        "slug": "op_sobrevivendo_ao_horror",
        "sistema": "Ordem Paranormal",
        "titulo": "Ordem Paranormal RPG — Sobrevivendo ao Horror",
    },
    {
        "filename": "Assimilação Livro Base.pdf",
        "slug": "assimilacao_livro_base",
        "sistema": "Assimilação",
        "titulo": "Assimilação RPG — Livro Base",
    },
]

SKIPPED = [
    {
        "filename": "Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf",
        "sistema": "VtM V20",
        "motivo": "Ignorado conforme solicitação do usuário (apenas V5).",
    }
]


def extract_page_multicolumn(page: fitz.Page) -> str:
    """Extrai blocos de texto respeitando leitura em duas colunas e cabeçalhos full-width."""
    blocks = page.get_text("blocks")
    text_blocks = [b for b in blocks if b[6] == 0 and b[4].strip()]
    if not text_blocks:
        return ""

    page_w = page.rect.width
    mid_x = page_w / 2.0

    # Classifica blocos: full-width (cruza o centro com margem) vs coluna esquerda vs coluna direita
    top_span = []
    left_col = []
    right_col = []
    bottom_span = []

    page_h = page.rect.height
    for b in text_blocks:
        x0, y0, x1, y1, text, *_ = b
        spans_center = (x0 < mid_x - 20) and (x1 > mid_x + 20)
        if spans_center:
            if y0 < page_h * 0.25:
                top_span.append(b)
            elif not left_col and not right_col:
                top_span.append(b)
            else:
                bottom_span.append(b)
        elif (x0 + x1) / 2.0 < mid_x:
            left_col.append(b)
        else:
            right_col.append(b)

    top_span.sort(key=lambda b: (round(b[1], 1), round(b[0], 1)))
    left_col.sort(key=lambda b: (round(b[1], 1), round(b[0], 1)))
    right_col.sort(key=lambda b: (round(b[1], 1), round(b[0], 1)))
    bottom_span.sort(key=lambda b: (round(b[1], 1), round(b[0], 1)))

    ordered = top_span + left_col + right_col + bottom_span
    return "\n\n".join(b[4].strip() for b in ordered)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    inventory_lines = [
        "# Inventário de Extração — Fase 1\n",
        "| Sistema | Livro | Arquivo | Páginas | Chars Totais | Págs. < 30 chars | Status |",
        "|---|---|---|---:|---:|---:|---|",
    ]

    for book in BOOKS:
        pdf_path = PDF_DIR / book["filename"]
        if not pdf_path.exists():
            print(f"[ERRO] Não encontrado: {pdf_path}")
            continue

        t0 = time.time()
        doc = fitz.open(str(pdf_path))
        num_pages = len(doc)
        toc = doc.get_toc()

        # Salva TOC
        toc_json_path = OUT_DIR / f"{book['slug']}_toc.json"
        toc_md_path = OUT_DIR / f"{book['slug']}_toc.md"
        with open(toc_json_path, "w", encoding="utf-8") as f:
            json.dump(toc, f, ensure_ascii=False, indent=2)

        with open(toc_md_path, "w", encoding="utf-8") as f:
            f.write(f"# Sumário — {book['titulo']}\n\n")
            if not toc:
                f.write("*(Sem TOC embutido no PDF)*\n")
            else:
                for level, title, page_num in toc:
                    indent = "  " * max(0, level - 1)
                    f.write(f"{indent}- {title} *(p. {page_num})*\n")

        # Extrai texto página a página
        txt_path = OUT_DIR / f"{book['slug']}.txt"
        total_chars = 0
        low_text_pages = []

        with open(txt_path, "w", encoding="utf-8") as out:
            out.write(f"# {book['titulo']}\n")
            out.write(f"# Sistema: {book['sistema']}\n")
            out.write(f"# Arquivo: {book['filename']}\n")
            out.write(f"# Total de páginas: {num_pages}\n\n")

            for i in range(num_pages):
                page_num = i + 1
                page = doc[i]
                page_text = extract_page_multicolumn(page)
                non_ws = len("".join(page_text.split()))
                total_chars += non_ws
                if non_ws < 30:
                    low_text_pages.append(page_num)

                out.write(f"\n--- PÁGINA {page_num} ---\n\n")
                if page_text:
                    out.write(page_text)
                    out.write("\n")

        elapsed = time.time() - t0
        status = "OK (Texto selecionável)"
        if len(low_text_pages) > num_pages * 0.5:
            status = "ALERTA: Possível PDF escaneado"

        inventory_lines.append(
            f"| {book['sistema']} | {book['titulo']} | `{book['filename']}` | {num_pages} | {total_chars:,} | {len(low_text_pages)} | {status} |"
        )
        print(
            f"[OK] {book['slug']}: {num_pages} págs, {total_chars:,} chars, "
            f"{len(low_text_pages)} págs <30 chars, {len(toc)} entradas TOC ({elapsed:.1f}s)"
        )

    inventory_lines.append("\n## Ignorados\n")
    for s in SKIPPED:
        inventory_lines.append(f"- `{s['filename']}` ({s['sistema']}): {s['motivo']}")

    inv_path = OUT_DIR / "_inventario.md"
    with open(inv_path, "w", encoding="utf-8") as f:
        f.write("\n".join(inventory_lines) + "\n")
    print(f"\nInventário salvo em {inv_path}")


if __name__ == "__main__":
    main()
