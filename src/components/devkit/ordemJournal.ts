import type { Edition } from "./ordemIdentity";

export const sections = ["História", "Aparência", "Personalidade", "Vínculos", "Anotações", "Páginas"] as const;
export type Section = typeof sections[number];
export type Page = { id: string; kind: Section; title: string; text: string };
export type Journal = { pages: Page[]; pin: string | null };

const fragments = {
  arquivo: {
    story: "Eu arquivava gravações da central. Na última fita do plantão ouvi minha voz pedindo socorro. A data na etiqueta era a de amanhã.",
    title: "Não atender às 03h17",
    note: "O telefone da estação tocou de novo. Desliguei o fio da parede. Na terceira chamada, alguém atendeu.",
  },
  vigilia: {
    story: "Passei três noites procurando minha irmã na mata. Na quarta manhã encontrei a trilha de volta. Minhas pegadas vinham na direção contrária.",
    title: "Contar os passos",
    note: "Da ponte ao marco de pedra são vinte passos. Hoje contei vinte e um. O último veio de trás.",
  },
  legado: {
    story: "Minha mãe deixou um caderno de exorcismos com uma página arrancada. Encontrei a folha anos depois, costurada no forro do meu casaco.",
    title: "A letra é minha",
    note: "Comparei o verso da folha com a minha assinatura. Até o risco que faço no H está lá.",
  },
};

export function sampleJournal(edition: Edition, empty = false, long = false): Journal {
  const { story, title, note } = fragments[edition];
  const pages: Page[] = [
    { id: "story", kind: "História", title: "", text: empty ? "" : long ? (story + "\n\n").repeat(12) : story },
    { id: "look", kind: "Aparência", title: "", text: empty ? "" : "Cabelo cortado na altura do queixo. Uma cicatriz fina acompanha a linha da mão esquerda." },
    { id: "temper", kind: "Personalidade", title: "", text: empty ? "" : "Faço perguntas quando estou com medo. Se eu ficar em silêncio, é hora de correr." },
  ];
  if (!empty) pages.push(
    { id: "sister", kind: "Vínculos", title: "Clara · irmã", text: "Nosso código são duas batidas curtas e uma longa. Prometi que sempre responderia." },
    { id: "first", kind: "Anotações", title: long ? note : title, text: note },
  );
  return { pages, pin: empty ? null : "first" };
}

export function journalPreview({ pages, pin }: Journal) {
  const page = pages.find(p => p.id === pin);
  return page ? page.title.trim() || page.text.trim().split("\n")[0] : "";
}
