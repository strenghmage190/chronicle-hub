"""Import the 52 official cards from the local Livro Base using Poppler."""
import json
import re
import subprocess
import tempfile
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SUITS = dict(zip("FGHI", "♥♦♠♣"))
SYMBOLS = {
    "A": "[Sucesso]", "B": "[Adaptação]", "C": "[Pressão]",
    "e": "ponto de Assimilação", "d": "ponto de Determinação",
    "E": "nível de Assimilação", "S": "nível de Saúde", "s": "ponto de Saúde",
    "1": "d10", "2": "d12", "6": "d6", "P": "penalidade",
}


def clean(text):
    text = re.sub(r"(?:liberado|licenciado) para[^\n]*|[\w.+-]+@[\w.-]+|PÁGINA\s+\d+|---+", "", text, flags=re.I)
    text = re.sub(r"-\s*\n(?=\w)", "", text)
    text = re.sub(r"«([^»]+)»", lambda m: " " + " ".join(SYMBOLS[c] for c in m[1]) + " ", text)
    text = " ".join(unicodedata.normalize("NFKC", text).split())
    return re.sub(r" +([.,;)])", r"\1", text).strip()


def import_cards():
    with tempfile.TemporaryDirectory() as directory:
        target = Path(directory) / "deck.xml"
        subprocess.run(["pdftohtml", "-xml", "-hidden", "-i", "-f", "135", "-l", "172",
                        ROOT / "pdfs/livros/Assimilação Livro Base.pdf", target], check=True)
        document = ET.parse(target)
    fonts = {f.get("id"): (f.get("family").split("+")[-1], f.get("size")) for f in document.iter("fontspec")}
    lines = []
    for page in document.iter("page"):
        previous_y = None
        for span in page.findall("text"):
            font, size = fonts[span.get("font")]
            value = "".join(span.itertext())
            if size not in {"18", "27", "10"} or "@" in value:
                continue
            if size == "27" and "Assimilaç" in value:
                value = "\n# " + value
            if font == "simbolos_assimilas":
                value = ("§" if size == "27" else "«") + value.strip() + ("§" if size == "27" else "»")
            if font == "ASRPGDINDEMI" and size == "18":
                value = "~" + value + "~"
            y = int(span.get("top"))
            if previous_y is None or abs(y - previous_y) > 4:
                lines.append("")
            lines[-1] += value
            previous_y = y
    cards = []
    for block in "\n".join(lines).split("\n# ")[1:]:
        header = re.match(r"(.+?) (10|[A2-9JQK])§([FGHI])§", block, re.S)
        name, rank, suit = header.groups()
        parts = re.split(r"^«([ABC]+)»\s*[—–-]\s*", block[header.end():], flags=re.M)
        levels = []
        for cost, text in zip(parts[1::2], parts[2::2]):
            ability = re.match(r"((?:~[^~]+~\s*)+)(?:(?:«E»\s*)(\d+)\+)?\s*(.*)", text, re.S)
            title, minimum, effect = ability.groups()
            levels.append(dict(name=clean(title.replace("~", "")).rstrip(":"), cost=cost,
                               minimum=int(minimum or 0), effect=clean(effect.replace("~", ""))))
        assert len(levels) == (3 if suit == "I" else 6), name
        cards.append(dict(name=clean(name), cardCode=rank + SUITS[suit], description=clean(parts[0]), levels=levels))
    assert len({card["cardCode"] for card in cards}) == 52
    return cards


if __name__ == "__main__":
    destination = ROOT / "compendio/json/assimilacao/cartas.json"
    destination.write_text(json.dumps(import_cards(), indent=2, ensure_ascii=False) + "\n")
