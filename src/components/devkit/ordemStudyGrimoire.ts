import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { grimoire, type Art } from "./ordemCasting";

export function artTheme(art: Art, agent: string) {
  return getOrdemElementTone(art.detail.split(" · ")[0])?.label ?? agent;
}

// Exemplos resumidos do Livro Básico 1.3 para a bancada, sem alterar o acervo salvo.
const [heal, shock, surge, guide] = grimoire.arquivo;
export const studyGrimoire: Art[] = [
  {
    name: "Cinerária", kind: "Ritual", circle: 1, detail: "Medo · Padrão · Curto",
    facts: { execution: "Padrão", range: "Curto", duration: "Cena" },
    forms: [
      { label: "Base", cost: 1, text: "A névoa aumenta em 5 a DT dos rituais conjurados dentro dela." },
      { label: "Discente", cost: 3, text: "Além de aumentar a DT em 5, a névoa reduz em 2 PE o custo dos rituais conjurados na área." },
      { label: "Verdadeiro", cost: 6, text: "Além de aumentar a DT em 5, a névoa maximiza o dano dos rituais conjurados na área." },
    ],
  },
  {
    name: "Armadura de Sangue", kind: "Ritual", circle: 1, detail: "Sangue · Padrão · Pessoal",
    facts: { execution: "Padrão", range: "Pessoal", duration: "Cena" },
    forms: [
      { label: "Base", cost: 1, text: "Uma carapaça de sangue concede +5 na Defesa. Use o maior bônus entre ela e a proteção vestida." },
      { label: "Discente", cost: 6, reference: true, text: "A carapaça concede +10 na Defesa e RD 5 contra dano balístico, corte, impacto e perfuração. Requer 3º círculo." },
      { label: "Verdadeiro", cost: 10, reference: true, text: "A carapaça concede +15 na Defesa e RD 10 contra dano balístico, corte, impacto e perfuração. Requer 4º círculo e afinidade com Sangue." },
    ],
  },
  heal,
  {
    name: "Terceiro Olho", kind: "Ritual", circle: 1, detail: "Conhecimento · Padrão · Pessoal",
    facts: { execution: "Padrão", range: "Pessoal", duration: "Cena" },
    forms: [
      { label: "Base", cost: 1, text: "Enxergue auras em alcance longo e identifique o elemento e a intensidade de cada manifestação." },
      { label: "Discente", cost: 3, facts: { duration: "1 dia" }, text: "A visão das auras paranormais dura um dia inteiro." },
      { label: "Verdadeiro", cost: 6, text: "Além das auras, você enxerga seres e objetos invisíveis como silhuetas translúcidas." },
    ],
  },
  shock, surge,
  {
    name: "Campo Protetor", kind: "Poder", book: "Livro de Regras", detail: "Energia · Esquiva",
    forms: [{ label: "Ativar", cost: 1, text: "Pré-requisitos: Energia 1\nAo se esquivar, envolva o corpo em Energia e receba +5 na Defesa.\nAfinidade: Receba também +5 em Reflexos. Até o início do próximo turno, um sucesso em Reflexos que reduziria o dano pela metade evita todo o dano." }],
  },
  {
    name: "Visão do Oculto", kind: "Poder", detail: "Conhecimento · Passivo", reference: true,
    forms: [{ label: "Consultar", cost: 0, text: "Execução: Passivo\nVocê enxerga no escuro e recebe +5 em Percepção.\nAfinidade: Você ignora camuflagem." }],
  },
  guide,
];
