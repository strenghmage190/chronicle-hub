import type {AssimilacaoAptitude,AssimilacaoInstinctKey} from "./assimilacao";
// Livro Base, pp. 45–56. Instintos começam em 1, as demais escalas em 0.
export const ranks: Record<AssimilacaoInstinctKey | AssimilacaoAptitude, string[]> = {
  influencia: ["", "Tímida", "Equilibrada", "Persuasiva", "Magnética", "Líder"],
  percepcao: ["", "Distraída", "Atenta", "Perspicaz", "Aguçada", "Vigilante"],
  potencia: ["", "Fraca", "Funcional", "Forte", "Poderosa", "Titânica"],
  reacao: ["", "Lenta", "Esperta", "Ágil", "Veloz", "Relâmpago"],
  resolucao: ["", "Vacilante", "Estável", "Determinada", "Inquebrável", "Indomável"],
  sagacidade: ["", "Ingênua", "Razoável", "Astuta", "Brilhante", "Genial"],
  biologia: ["Leiga", "Curiosa", "Naturalista", "Bióloga", "Especialista", "Pioneira"],
  erudicao: ["Leiga", "Informada", "Estudante", "Erudita", "Mentora", "Iluminada"],
  engenharia: ["Leiga", "Entusiasta", "Técnica", "Engenheira", "Inventora", "Visionária"],
  geografia: ["Leiga", "Inexperiente", "Viajante", "Exploradora", "Geógrafa", "Doutora em Geografia"],
  medicina: [
    "Leiga",
    "Primeiros socorros",
    "Estudiosa de medicina",
    "Médica",
    "Cirurgiã ou pesquisadora",
    "Cientista disruptiva",
  ],
  seguranca: ["Leiga", "Precavida", "Vigia", "Protetora", "Estrategista", "Guardiã"],
  armas: ["Inábil", "Aficionada", "Habilidosa", "Duelista", "Armeira", "Veterana"],
  atletismo: ["Inábil", "Funcional", "Praticante", "Atleta", "Alta-performance", "Imbatível"],
  expressao: ["Inábil", "Acanhada", "Comunicadora", "Persuasiva", "Encantadora", "Ícone"],
  furtividade: ["Inábil", "Discreta", "Cuidadosa", "Infiltradora", "Ninja", "Fantasma"],
  manufaturas: ["Inábil", "Coordenada", "Prendada", "Artesã", "Construtora", "Inovadora"],
  sobrevivencia: ["Inábil", "Campista", "Escoteira", "Patrulheira", "Mateira", "Exploradora"],
};
