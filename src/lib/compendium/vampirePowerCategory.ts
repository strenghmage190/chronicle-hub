export type PowerFamily = "Disciplinas" | "Rituais" | "Cerimônias" | "Alquimia";

export function parseVampireCategory(raw: string) {
  const translations: string[] = [];
  const notes: string[] = [];
  const cleaned = raw.replace(/\s*\(\*([^*]+)\*([^()]*)\)/g, (_, title: string, qualifier: string) => {
    translations.push(title);
    const note = qualifier.replace(/^[\s,—-]+/, "").trim();
    if (note) notes.push(note);
    return "";
  }).replace(/\*/g, "").trim();
  const parts = cleaned.split(/\s+—\s+/);
  const level = cleaned.match(/(?:^|—\s*)Nível\s+(\d+)\b/i);
  return {
    titlePt: cleaned,
    qualifier: notes.join(" · "),
    titleEn: translations.join(" · "),
    category: parts[0],
    section: parts.filter(part => !/^Nível\s+\d+$/i.test(part)).at(-1) || parts[0],
    level: level ? Number(level[1]) : null,
  };
}

export function powerFamily(system: string, category: string, section: string): PowerFamily {
  if (system === "vtm_v5") {
    if (/^alquimia/i.test(section) || /^alquimia/i.test(category)) return "Alquimia";
    if (/—\s*Ritual de Feitiçaria de Sangue\b/i.test(section)) return "Rituais";
    if (/^cerim[oô]nia|^obl[ií]vio/i.test(section) && category.startsWith("Ritual")) return "Cerimônias";
    if (/^cerim[oô]nia/i.test(category)) return "Cerimônias";
  }
  return category.startsWith("Ritual") ? "Rituais" : "Disciplinas";
}
