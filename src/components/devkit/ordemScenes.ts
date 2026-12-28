import type { Edition } from "./ordemIdentity";

export const pictures = { relogio: "Relógio", bosque: "Bosque", porta: "Passagem", xerox: "Documento" };
export type SceneCard = {
  title: string; text: string; mood: string; art: keyof typeof pictures; skill: string; secret: string;
};
export type Deck = { cards: SceneCard[]; selected: number };

const scenes: Record<Edition, SceneCard[]> = {
  arquivo: [
    { title: "Onze segundos", mood: "Apagão", art: "relogio", skill: "Investigação",
      text: "O relógio salta de 03h17 para 03h18. No vidro, vocês ainda estão entrando na sala.",
      secret: "A câmera gravou onze segundos que ninguém lembra. Mostre a fita se examinarem o relógio." },
    { title: "Última chamada", mood: "Chuva", art: "porta", skill: "Percepção",
      text: "O alto-falante anuncia um trem para uma cidade que não existe no mapa. Uma porta se abre na plataforma.",
      secret: "A voz é do agente mais próximo da porta. Entregue um bilhete a ele." },
    { title: "Carbono", mood: "Estática", art: "xerox", skill: "Ocultismo",
      text: "Na bilheteria, uma máquina sem energia imprime passagens com os nomes de vocês.",
      secret: "As iniciais dos destinos formam o nome da próxima vítima." },
    { title: "Trilhos frios", mood: "Neblina", art: "bosque", skill: "Sobrevivência",
      text: "Além da cerca, dois trilhos gelados desaparecem entre as árvores. Há pegadas só de ida.",
      secret: "As pegadas voltam pelas copas. Um galho quebrado aponta para o túnel." },
  ],
  vigilia: [
    { title: "A quarta sombra", mood: "Cerração", art: "bosque", skill: "Percepção",
      text: "A névoa abre uma clareira. Quando vocês param, uma sombra continua andando até o rio.",
      secret: "Ela imita quem carrega a fita, sempre um passo adiante." },
    { title: "Água parada", mood: "Silêncio", art: "relogio", skill: "Inspecionar",
      text: "O rio fica imóvel. Um relógio de bolso sobe à superfície, seco e ainda funcionando.",
      secret: "O nome gravado na tampa também aparece no marco de pedra." },
    { title: "A cabana", mood: "Vento", art: "porta", skill: "Disciplina",
      text: "Alguém bate na porta da cabana pelo lado de dentro. A cada batida, a trilha encurta.",
      secret: "As batidas param se alguém responder pelo nome de um desaparecido." },
    { title: "Mapa de sal", mood: "Garoa", art: "xerox", skill: "Bruxaria",
      text: "A chuva apaga a tinta do mapa. No verso, cristais de sal desenham outro caminho.",
      secret: "A trilha de sal só existe no reflexo do rio." },
  ],
  legado: [
    { title: "A folha ausente", mood: "Poeira", art: "xerox", skill: "Ocultismo",
      text: "A página dezessete aparece sob o vidro da mesa. A última linha ainda está sendo escrita.",
      secret: "A tinta copia o que o leitor pensa. Pergunte em segredo qual nome lhe ocorreu." },
    { title: "Inventário", mood: "Breu", art: "porta", skill: "Investigação",
      text: "A chave gira sozinha. Atrás da porta há uma segunda sala de arquivo, idêntica à primeira.",
      secret: "Na segunda sala, as gavetas estão ordenadas por data de morte." },
    { title: "A herança", mood: "Calor", art: "relogio", skill: "Vontade",
      text: "Um relógio toca treze vezes. A cada badalada, uma fotografia de família ganha um rosto novo.",
      secret: "O último rosto pertence ao agente que abriu o caderno." },
    { title: "Raízes", mood: "Sereno", art: "bosque", skill: "Sobrevivência",
      text: "Raízes atravessam as tábuas do arquivo. Folhas de papel brotam das pontas.",
      secret: "Uma certidão presa à raiz mais funda revela o primeiro dono do caderno." },
  ],
};

export function initialScenes(edition: Edition, empty = false): Deck {
  return { cards: empty ? [] : scenes[edition], selected: 0 };
}

export function drawScene(deck: Deck, chance = Math.random()): Deck {
  if (deck.cards.length < 2) return deck;
  const step = 1 + Math.floor(chance * (deck.cards.length - 1));
  return { ...deck, selected: (deck.selected + step) % deck.cards.length };
}

export function saveScene(deck: Deck, draft: SceneCard, create: boolean): Deck {
  const card = { ...draft, title: draft.title.trim(), text: draft.text.trim(), mood: draft.mood.trim(), secret: draft.secret.trim() };
  if (create) return { cards: [...deck.cards, card], selected: deck.cards.length };
  return { ...deck, cards: deck.cards.map((old, i) => i === deck.selected ? card : old) };
}

export function projection({ title, text, art, mood }: SceneCard) {
  return { title, text, art, mood };
}
