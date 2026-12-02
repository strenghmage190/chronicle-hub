#!/usr/bin/env python3
"""Gera e valida os arquivos JSON estruturados do Compêndio (Fase 3) a partir dos Markdowns."""

import json
import os
import re
import unicodedata
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DOCS_DIR = BASE_DIR / "docs"
JSON_DIR = BASE_DIR / "json"

REQUIRED_FIELDS = ["id", "nome", "categoria", "descricao", "sistema", "livro_fonte", "pagina"]


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return text or "item"


def extract_source(text: str, default_book: str) -> tuple[str, str]:
    """Extrai (livro_fonte, pagina) de citações *(Fonte: Livro, p. XX)* ou *(p. XX)*."""
    m = re.search(r"\*\(Fonte:\s*([^,;)]+?)(?:,\s*pp?\.\s*([^)]+))?\)\*", text)
    if m:
        book = m.group(1).strip()
        page = (m.group(2) or "N/A").strip()
        return book, page
    m2 = re.search(r"\*\(([^,;)]+?),\s*pp?\.\s*([^)]+)\)\*", text)
    if m2:
        return m2.group(1).strip(), m2.group(2).strip()
    m3 = re.search(r"\*\(p+\.\s*([^)]+)\)\*", text)
    if m3:
        return default_book, m3.group(1).strip()
    return default_book, "N/A"


def clean_markdown(text: str) -> str:
    text = re.sub(r"\*\(Fonte:[^)]+\)\*", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def parse_heading_sections(md_path: Path, sistema: str, categoria_default: str, default_book: str, heading_prefix: str = "### ") -> list[dict]:
    lines = md_path.read_text(encoding="utf-8").splitlines()
    entries = []
    current_h2 = categoria_default
    current_title = None
    buf = []
    seen_ids = set()

    def flush():
        nonlocal current_title, buf
        if current_title and buf:
            body = "\n".join(buf).strip()
            book, page = extract_source(body, default_book)
            uid = slugify(f"{current_title}")
            if uid in seen_ids:
                uid = slugify(f"{current_h2}-{current_title}")
            i = 2
            orig_uid = uid
            while uid in seen_ids:
                uid = f"{orig_uid}-{i}"
                i += 1
            seen_ids.add(uid)
            entries.append({
                "id": uid,
                "nome": current_title.strip(),
                "categoria": current_h2,
                "descricao": clean_markdown(body),
                "sistema": clean_markdown(body),
                "livro_fonte": book,
                "pagina": page,
            })
        current_title = None
        buf = []

    for line in lines:
        if line.startswith("## ") and heading_prefix == "### ":
            flush()
            current_h2 = re.sub(r"\*\([^)]+\)\*", "", line[3:]).strip()
        elif line.startswith(heading_prefix):
            flush()
            current_title = re.sub(r"\*\([^)]+\)\*", "", line[len(heading_prefix):]).strip()
        elif current_title is not None:
            if line.strip() == "---":
                continue
            buf.append(line)
    flush()
    return entries


def parse_bullet_items(md_path: Path, sistema: str, default_book: str, default_cat: str) -> list[dict]:
    lines = md_path.read_text(encoding="utf-8").splitlines()
    entries = []
    seen_ids = set()
    cat_h2 = default_cat
    cat_h3 = ""
    book_ctx = default_book

    # Keep indented mechanics with the power or ritual that introduces them.
    blocks = []
    for line in lines:
        if sistema == "Vampiro: A Máscara V5" and blocks and blocks[-1].startswith("- **") and line.startswith("  "):
            blocks[-1] += " " + line.strip()
        else:
            blocks.append(line)
    for line in blocks:
        if line.startswith("## "):
            cat_h2 = re.sub(r"\*\([^)]+\)\*", "", line[3:]).strip()
            cat_h3 = ""
        elif line.startswith("### "):
            cat_h3 = re.sub(r"\*\([^)]+\)\*", "", line[4:]).strip()
        elif line.startswith("*(Fonte:"):
            b, _ = extract_source(line, default_book)
            book_ctx = b
        elif line.startswith("- **"):
            m = re.match(r"^- \*\*(.+?):\*\*\s*(.+)$", line)
            if not m:
                m = re.match(r"^- \*\*(.+?)\*\*\s*(.*)$", line)
            if m:
                nome = m.group(1).strip().rstrip(":")
                desc = m.group(2).strip()
                book, page = extract_source(desc, book_ctx)
                cat = f"{cat_h2} — {cat_h3}" if cat_h3 else cat_h2
                uid = slugify(nome)
                if uid in seen_ids:
                    uid = slugify(f"{cat}-{nome}")
                i = 2
                orig = uid
                while uid in seen_ids:
                    uid = f"{orig}-{i}"
                    i += 1
                seen_ids.add(uid)
                entries.append({
                    "id": uid,
                    "nome": nome,
                    "categoria": cat,
                    "descricao": clean_markdown(desc) or nome,
                    "sistema": clean_markdown(desc) or nome,
                    "livro_fonte": book,
                    "pagina": page,
                })
    return entries


def parse_ordem_rituals(md_path: Path) -> list[dict]:
    groups = parse_bullet_items(md_path, "Ordem Paranormal RPG", "Ordem Paranormal Livro Básico v1.3", "Rituais Paranormais")
    items = []
    for group in groups:
        if "Regras de Conjuração" in group["categoria"]:
            items.append({**group, "categoria": "Regra Oficial"})
            continue
        circle_heading = re.search(r"(\d)º Círculo", group["categoria"])
        element = group["nome"]
        for match in re.finditer(r"\*([A-ZÀ-Ú][^*()]*)\*(?: \((\d)º, p\. (\d+)\))?", group["descricao"]):
            name, circle, page = match.groups()
            circle = circle or circle_heading.group(1)
            items.append({
                **group, "id": slugify(f"ritual-{element}-{name}"), "nome": name,
                "categoria": "Ritual", "elemento": element, "circulo": int(circle),
                "descricao": f"Ritual de {element}, {circle}º círculo.",
                "sistema": "Ordem Paranormal RPG", "pagina": page or group["pagina"],
                "prerequisitos": "Poder de trilha específico" if "exige poder de trilha" in group["descricao"] else "",
            })
    return items


def write_and_validate(rel_path: str, data: list[dict]) -> int:
    out_path = JSON_DIR / rel_path
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    loaded = json.loads(out_path.read_text(encoding="utf-8"))
    assert isinstance(loaded, list) and len(loaded) > 0, f"{rel_path}: lista vazia!"
    ids = set()
    for idx, item in enumerate(loaded):
        for field in REQUIRED_FIELDS:
            assert field in item and isinstance(item[field], str) and item[field].strip(), (
                f"{rel_path}[{idx}] campo inválido ou vazio: {field}"
            )
        assert item["id"] not in ids, f"{rel_path}: id duplicado {item['id']}"
        ids.add(item["id"])
    return len(loaded)


def main():
    counts = {}

    # 1. VtM V5
    v5 = DOCS_DIR / "vtm_v5"
    counts["vtm_v5/regras.json"] = write_and_validate(
        "vtm_v5/regras.json",
        parse_heading_sections(v5 / "01_Regras_e_Mecanicas.md", "Vampiro: A Máscara V5", "Regras e Mecânicas", "V5 Core Rulebook", "## ")
    )
    counts["vtm_v5/clas.json"] = write_and_validate(
        "vtm_v5/clas.json",
        parse_heading_sections(v5 / "02_Clas_e_Linhagens.md", "Vampiro: A Máscara V5", "Clãs", "V5 Core Rulebook", "## ")
    )
    counts["vtm_v5/disciplinas.json"] = write_and_validate(
        "vtm_v5/disciplinas.json",
        parse_bullet_items(v5 / "03_Disciplinas_e_Poderes.md", "Vampiro: A Máscara V5", "V5 Core Rulebook", "Disciplinas")
    )
    counts["vtm_v5/rituais.json"] = write_and_validate(
        "vtm_v5/rituais.json",
        parse_bullet_items(v5 / "04_Rituais_e_Cerimonias.md", "Vampiro: A Máscara V5", "V5 Core Rulebook", "Rituais e Cerimônias")
    )
    counts["vtm_v5/vantagens.json"] = write_and_validate(
        "vtm_v5/vantagens.json",
        parse_bullet_items(v5 / "05_Vantagens_Defeitos_e_Antecedentes.md", "Vampiro: A Máscara V5", "V5 Core Rulebook", "Vantagens e Loresheets")
    )
    counts["vtm_v5/predadores.json"] = write_and_validate(
        "vtm_v5/predadores.json",
        parse_heading_sections(v5 / "06_Tipos_de_Predador.md", "Vampiro: A Máscara V5", "Tipos de Predador", "V5 Core Rulebook", "## ")
    )

    # 2. Ordem Paranormal RPG
    op = DOCS_DIR / "ordem_paranormal"
    counts["ordem_paranormal/regras.json"] = write_and_validate(
        "ordem_paranormal/regras.json",
        parse_heading_sections(op / "01_Regras_e_Mecanicas.md", "Ordem Paranormal RPG", "Regras e Mecânicas", "Ordem Paranormal Livro Básico v1.3", "## ")
    )
    counts["ordem_paranormal/classes.json"] = write_and_validate(
        "ordem_paranormal/classes.json",
        parse_heading_sections(op / "02_Classes_e_Trilhas.md", "Ordem Paranormal RPG", "Classes e Trilhas", "Ordem Paranormal Livro Básico v1.3", "## ")
    )
    counts["ordem_paranormal/poderes_e_origens.json"] = write_and_validate(
        "ordem_paranormal/poderes_e_origens.json",
        parse_bullet_items(op / "03_Poderes_e_Origens.md", "Ordem Paranormal RPG", "Ordem Paranormal Livro Básico v1.3", "Poderes e Origens")
    )
    counts["ordem_paranormal/rituais.json"] = write_and_validate(
        "ordem_paranormal/rituais.json",
        parse_ordem_rituals(op / "04_Rituais_Paranormais.md")
    )

    # 3. Assimilação RPG
    assim = DOCS_DIR / "assimilacao"
    counts["assimilacao/regras.json"] = write_and_validate(
        "assimilacao/regras.json",
        parse_heading_sections(assim / "01_Regras_e_Mecanicas.md", "Assimilação RPG", "Regras e Mecânicas", "Assimilação RPG — Livro Base", "## ")
    )
    counts["assimilacao/assimilacoes.json"] = write_and_validate(
        "assimilacao/assimilacoes.json",
        parse_bullet_items(assim / "03_Assimilacoes_e_Mutacoes.md", "Assimilação RPG", "Assimilação RPG — Livro Base", "Assimilações")
    )

    # Auditar links locais nos Markdowns
    broken_links = []
    for md in DOCS_DIR.rglob("*.md"):
        content = md.read_text(encoding="utf-8")
        for m in re.finditer(r"file:///([^)\s]+)", content):
            target = Path("/" + m.group(1))
            if not target.exists():
                broken_links.append((str(md), str(target)))

    print("JSONs validados com sucesso:")
    for k, v in counts.items():
        print(f"  - {k}: {v} entradas")
    print(f"Total de entradas JSON: {sum(counts.values())}")
    print(f"Links file:// quebrados nos Markdowns: {len(broken_links)}")
    if broken_links:
        for b in broken_links:
            print("  BROKEN:", b)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
