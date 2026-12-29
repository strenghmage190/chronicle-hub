import type { TimelineEvent } from "@/lib/v5/types";
import type { Edition } from "./ordemIdentity";

export const formats = { foto: "Fotografia", recorte: "Recorte", fita: "Fita K7" };
export type Clue = {
  event?: TimelineEvent; object?: string; npcs?: string[]; places?: string[];
  id: number; kind: keyof typeof formats; title: string; scene: string;
  text: string; secret: string; revealed: boolean;
};

export function cluePreview({ kind, title, text }: Clue) {
  return { kind, title, text };
}

export function saveClue(rows: Clue[], draft: Clue): Clue[] {
  const clean = { ...draft, title: draft.title.trim(), scene: draft.scene.trim(), text: draft.text.trim(), secret: draft.secret.trim() };
  if (!draft.id) return [{ ...clean, id: rows.length + 1, revealed: false }, ...rows];
  return rows.map(old => old.id !== draft.id ? old : {
    ...clean, revealed: old.revealed && old.kind === clean.kind && old.title === clean.title && old.text === clean.text,
  });
}

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function filterClues(rows: Clue[], query: string, scene: string, visibility: string) {
  const search = normalize(query);
  return rows.filter(c => (!scene || c.scene === scene) &&
    (!visibility || c.revealed === (visibility === "reveladas")) &&
    normalize([c.title, c.text, c.scene, c.object, formats[c.kind]].join(" ")).includes(search));
}

const evidence = {
  arquivo: [
    ["Corredor", "A fechadura está intacta. Há pegadas de cinza do lado de dentro.", "A chave está com a zeladora."],
    ["Central", "Às 03h17, a estação ficou sem luz por onze segundos.", "A câmera continuou gravando."],
    ["Central", "Uma voz pede socorro. A mesma frase volta antes que a primeira termine.", "Ouça o canal esquerdo ao contrário."],
  ],
  vigilia: [
    ["Trilha", "Há marcas de unhas na pedra, acima da linha dos olhos.", "O marco foi virado durante a noite."],
    ["Margem", "As pegadas saem do rio e terminam junto ao marco.", "A lama ainda está morna."],
    ["Trilha", "Depois que o grupo para, um último passo quebra um galho.", "O som acompanha quem leva a fita."],
  ],
  legado: [
    ["Arquivo", "Uma única gaveta acumula poeira por dentro.", "O fundo é falso."],
    ["Arquivo", "O índice salta da página 16 para a 18. A lombada não tem rasgos.", "A folha está sob o vidro da mesa."],
    ["Gabinete", "Na gravação, alguém lê uma carta que ainda não foi escrita.", "A assinatura é de quem escuta."],
  ],
};

export function initialClues(edition: Edition, titles: string[]): Clue[] {
  return (["foto", "recorte", "fita"] as const).map((kind, index) => {
    const [scene, text, secret] = evidence[edition][index];
    return { id: index + 1, kind, title: titles[index], scene, text, secret, revealed: index === 0 };
  });
}
