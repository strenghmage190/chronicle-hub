"""Atualiza o catálogo a partir do diretório packs-backup/_source do Foundry."""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

CATEGORIES = {
    "agents": "Agente", "armaments": "Arma", "bookrules": "Regra Oficial",
    "classes": "Classe", "creatingmissions": "Tabela de missão", "general": "Equipamento",
    "origins": "Origem", "others": "Tabela", "paths": "Trilha", "protections": "Proteção",
    "rituals": "Ritual", "threats": "Ameaça", "pathFighter": "Habilidade de trilha",
    "pathOccultist": "Habilidade de trilha", "pathSpecialist": "Habilidade de trilha",
    "fighterPowers": "Poder de combatente", "specialistPowers": "Poder de especialista",
    "occultistPowers": "Poder de ocultista", "generalPowers": "Poder geral",
    "originPowers": "Poder de origem", "paranormalPowers": "Poder Paranormal",
    "survivalPowers": "Poder de sobrevivente",
}
ELEMENTS = dict(blood="Sangue", death="Morte", energy="Energia", knowledge="Conhecimento", fear="Medo")
ACTIONS = dict(default="padrao", movement="movimento", reaction="reacao", free="livre", complete="completa", full="completa")
REACH = dict(extreme="Extremo", short="Curto", touch="Toque", long="Longo", unlimited="Ilimitado", medium="Médio", personal="Pessoal")
DURATION = dict(scene="Cena", day="Dia", instant="Instantânea", instantaneous="Instantânea", sustained="Sustentada", permanent="Permanente", special="Especial", setDuration="Definida no texto")


def clean(value):
    value = re.sub(r"</(?:p|div|li|tr|h[1-6])>|<br\s*/?>", "\n", value or "", flags=re.I)
    value = html.unescape(re.sub(r"<[^>]+>", "", value)).replace("\xa0", " ")
    value = re.sub(r"@UUID\[[^\]]+\]\{([^}]+)\}", r"\1", value)
    value = re.sub(r"@DisplayDice\[qtd:(\d+)\|sign:(plus|minus)\|dc:(\w+)\]",
                   lambda m: ("+" if m[2] == "plus" else "−") + m[1] + m[3], value)
    return re.sub(r"\n\s*\n+", "\n\n", value).strip()


def ritual_description(system):
    text = clean(system["description"])
    for label, flag in [("Discente", "studentForm"), ("Verdadeiro", "trueForm")]:
        # Se o efeito já veio em prosa, preserve seus requisitos e o custo adicional.
        heading = rf"\b{label}\s*(?=\(|:)"
        if re.search(heading, text, re.I):
            text = re.sub(heading, lambda m: "\n\n" + m.group().strip() + " ", text, flags=re.I)
            continue
        form = system.get(label.lower(), {})
        if system.get(flag) is False or not (form.get("pe") or form.get("dano")):
            continue
        details = []
        if form.get("pe") is not None:
            details.append(f"{form['pe']} PE no total")
        if form.get("dano"):
            details.append(f"rolagem {form['dano']}")
        text += f"\n\n{label}: " + ", ".join(details) + "."
    for key, form in system.items():
        if key.startswith("extra") and form.get("name"):
            text += f"\n\n{form['name']} ({form['versao']}): {form['pe']} PE no total, rolagem {form['dano']}."
    return text


def load_catalog(root):
    folders = {f.parent: json.loads(f.read_text())["name"] for f in root.rglob("_folder.json")}
    sources = {folder.name: name for folder, name in folders.items() if folder.parent.parent == root}
    sources.update({"renascimento": "Renascimento", "ordem-termina": "OTA · Ordem x Termina"})
    path_classes = {"pathFighter": "Combatente", "pathSpecialist": "Especialista", "pathOccultist": "Ocultista"}
    # Algumas coleções publicam as trilhas somente como pastas de habilidades por NEX.
    path_sources = {f.relative_to(root / "paths").parts[0] for f in (root / "paths").rglob("*.json")
                    if f.name != "_folder.json"}
    path_abilities = {}
    entries = []
    for pack, category in CATEGORIES.items():
        for file in sorted((root / pack).rglob("*.json")):
            if file.name == "_folder.json":
                continue
            doc = json.loads(file.read_text())
            system = doc.get("system", {})
            parts = file.relative_to(root).parts
            source = sources[parts[1]] if len(parts) > 2 else "Foundry VTT"
            sub = folders.get(file.parent, "") if len(parts) > 3 else ""
            key = doc.get("_id") or hashlib.sha256(str(file.relative_to(root)).encode()).hexdigest()[:16]
            entry = dict(id=f"foundry-{pack}-{key}", nome=doc["name"], categoria=category, livro_fonte=source)
            body = [system.get("description") or system.get("details", {}).get("description")
                    or system.get("biography") or doc.get("description")]
            if "pages" in doc:
                body.extend(p["name"] + "\n" + p.get("text", {}).get("content", "") for p in doc["pages"])
            for result in doc.get("results", []):
                interval = "–".join(map(str, result.get("range", [])))
                body.append(" ".join(filter(None, [interval, result.get("name"), result.get("description")])))
            if pack == "threats":
                attrs = system["attributes"]
                body.insert(0, f"VD {attrs['vd']['value']} · PV {attrs['hp']['max']} · Defesa {system['defense']['value']}")
            for field, label in [("damage", "Dano"), ("critical", "Crítico"), ("weight", "Espaços"), ("category", "Categoria"), ("defense", "Defesa")]:
                value = system.get(field)
                if isinstance(value, (str, int)) and value != "":
                    body.append(f"{label}: {value}")
            if pack == "rituals":
                ritual_text = ritual_description(system)
                sub = ELEMENTS[system["element"]]
                circle = int(system["circle"])
                entry.update(nivelOuCirculo=f"{circle}º Círculo", acao=ACTIONS[system["execution"]])
                cost = system.get("normal", {}).get("pe")
                if str(cost).isdigit():
                    entry["custos"] = [dict(id="pe", recurso="PE", quantidade=int(cost), porUsoOuTurno="uso")]
            for field, target, labels in [("range", "alcance", REACH), ("duration", "duracao", DURATION)]:
                if system.get(field):
                    entry[target] = labels.get(system[field], system[field])
            if sub:
                entry["subcategoria"] = sub
            if system.get("preRequisite"):
                entry["prerequisitos"] = clean(system["preRequisite"])
            entry["descricao"] = "\n\n".join(filter(None, (clean(s) for s in body)))
            if pack == "rituals":
                entry["descricao"] = ritual_text.strip()
            entries.append(entry)
            if pack in path_classes and parts[1] not in path_sources:
                folder = root.joinpath(*parts[:3])
                path_abilities.setdefault(folder, []).append(entry)

    for folder, abilities in sorted(path_abilities.items()):
        pack, collection, slug = folder.relative_to(root).parts
        entries.append(dict(
            id=f"foundry-trilha-{pack}-{collection}-{slug}", nome=folders[folder],
            categoria="Trilha", subcategoria=path_classes[pack], livro_fonte=sources[collection],
            descricao="\n\n".join(f"**{a['nome']}**\n\n{a['descricao']}" for a in abilities),
        ))
    assert len({e["id"] for e in entries}) == len(entries)
    return entries


if __name__ == "__main__":
    catalog = load_catalog(Path(sys.argv[1]))
    output = Path(__file__).parent / "json/ordem_paranormal/foundry.json"
    output.write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in catalog) + "\n]\n")
