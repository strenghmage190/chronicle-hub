import type { CompendiumItem } from "@/lib/compendium/schema";
import { fighter } from "./ordemEncounter";
import { profile } from "./ordemThreat";
import files from "./ordemPortraits.json";

export const portraits: Record<string, string[]> = files;
const allowed = new Set(Object.values(files).flat());

export function imageFor(path?: string) {
  if (path && allowed.has(path)) return "/images/ordem/bestiario/" + path;
}

export function bestiary(items: CompendiumItem[]) {
  return items.flatMap(item => {
    if (item.categoria !== "Ameaça") return [];
    const [header, ...body] = item.descricao.split("\n");
    const stats = /^VD (\d+) · PV (\d+) · Defesa (\d+|—)(?: · (.+))?$/.exec(header);
    if (!stats) return [];
    const name = item.nome, vd = Number(stats[1]), hp = Number(stats[2]);
    const defense = stats[3] === "—" ? undefined : Number(stats[3]);
    const element = stats[4] ?? "";
    const images = portraits[name] ?? [];
    const source = [item.livro_fonte, item.pagina && "p. " + item.pagina].filter(Boolean).join(" · ");
    const text = body.join("\n").trim();
    const book = item.livro_fonte;
    const official = book === "Livro de Regras" || book === "Sobrevivendo ao Horror";
    const fear = text.match(/presença[^.]*?DT (\d+) contra (\d+d\d+) de dano mental/i);
    return [{
      book, official,
      name, vd, hp, defense, element, images, source, text, header,
      create(id: string, portrait = images[0]) {
        const base = fighter(id, "Ameaça");
        const weak = text.match(/Vulnerabilidade: ([^.\n]+)/)?.[1] ?? "";
        return { ...base, name, hp, max: hp, defense: defense ?? NaN, element,
          notes: source + "\n" + header + "\n" + text, ...(portrait && { portrait }),
          ...(fear && { presence: "DT " + fear[1] + " · " + fear[2] }),
          profile: { ...profile(base), vd, weak, ...(fear && {dt:fear[1],mental:fear[2]}) } };
      },
    }];
  });
}
