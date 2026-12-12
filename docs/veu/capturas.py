"""Renderiza amostras locais dos livros disponíveis, sem publicar páginas."""
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parents[2] / "pdfs"
samples = [
    ("etmos-ficha", "Etmos-RPG.pdf", 70, 125, 840),
    ("etmos-frase", "Etmos-RPG.pdf", 112, 100, 480),
    ("etmos-estresse", "Etmos-RPG.pdf", 120, 280, 490),
    # nome, livro, página do PDF, início e altura do recorte a 1600 px
    ("assim-disputa", "Assimilação Livro Base.pdf", 67, 890, 220),
    ("assim-cabo", "Assimilação Livro Base.pdf", 90, 335, 390),
    ("assim-ficha", "Assimilação Livro Base.pdf", 322, 900, 635),
    ("bey-cantos", "Beyonders 0.982S.pdf", 24, 0, 385),
    ("bey-grimorio", "LIVRO II O GRIMÓRIO DOS 22 CAMINHOS (pronto).pdf", 12, 1100, 448),
    ("ordem-recorte", "OP - Livro Básico 1.3.pdf", 35, 375, 385),
    ("ordem-ficha", "OP - Livro Básico 1.3.pdf", 330, 695, 455),
    ("ordem-reticula", "OP - Sobrevivendo ao Horror.pdf", 39, 910, 365),
    ("v20-capa", "Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf", 1, 405, 875),
    ("v20-grade", "Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf", 99, 0, 265),
    ("v5-mancha", "Vampire the Masquerade.pdf", 54, 900, 565),
    ("v5-colagem", "Vampire the Masquerade.pdf", 149, 600, 680),
    # Listas e tabelas, sem cabeçalhos de licença ou rodapés.
    ("assim-lista", "Assimilação Livro Base.pdf", 155, 300, 618),
    ("bey-tabela", "Beyonders 0.982S.pdf", 92, 140, 620),
    ("grimorio-lista", "LIVRO II O GRIMÓRIO DOS 22 CAMINHOS (pronto).pdf", 25, 382, 648),
    ("ordem-rituais", "OP - Livro Básico 1.3.pdf", 135, 95, 745),
    ("horror-itens", "OP - Sobrevivendo ao Horror.pdf", 40, 310, 700),
    ("v20-disciplinas", "Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf", 138, 262, 625),
    ("v5-disciplinas", "Vampire the Masquerade.pdf", 256, 385, 735),
]
if __name__ == "__main__":
    target = root / "atlas"
    target.mkdir(exist_ok=True)
    for name, book, page, top, height in samples:
        src = root / "livros" / book
        if not src.is_file():
            print("Ausente", book)
            continue
        run(["pdftoppm", "-singlefile", "-f", str(page), "-l", str(page),
             "-scale-to", "1600", "-y", str(top), "-H", str(height), "-png",
             str(src), str(target / name)], check=True)
