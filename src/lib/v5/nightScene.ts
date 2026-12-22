import { resonance } from "./nightRituals";
export const spcs = ["Segurança mortal", "Carniçal", "Caçador da Segunda Inquisição", "Neófito hostil"];
export function urbanPrey(rng = Math.random) {
  const pick = (rows: string[]) => rows[Math.floor(rng() * rows.length)];
  const blood = resonance(rng);
  return [
    pick([
      "Laura Nunes, socorrista no fim do plantão",
      "Edson Assis, motorista de aplicativo",
      "Caio Ribeiro, garçom juntando as gorjetas",
      "Renata Luz, DJ voltando de bicicleta",
      "Iara Paes, enfermeira na troca de turno",
    ]),
    pick([
      "Ponto de ônibus na Consolação",
      "Fila do pão na padaria 24 horas",
      "Estacionamento de um hospital",
      "Último balcão aberto na Galeria",
      "Posto de gasolina na Marginal",
    ]),
    blood.humor + " · " + blood.intensity,
    pick([
      "Um segurança acompanha tudo no monitor.",
      "Uma chamada de vídeo continua aberta.",
      "Um carro da ronda encosta na esquina.",
      "Alguém reconhece o caçador de outra noite.",
    ]),
  ];
}
export const threads = [
  "Laço de Sangue 1",
  "Laço de Sangue 2",
  "Laço de Sangue 3",
  "Rivalidade",
  "Favor trivial",
  "Favor menor",
  "Favor maior",
  "Favor de sangue",
  "Contato",
  "Informante",
  "Pilar intacto",
  "Pilar abalado",
  "Pilar destruído",
];
export function threadStyle(label: string) {
  return label.startsWith("Favor")
    ? "favor"
    : label.startsWith("Pilar")
      ? "pillar"
      : /Contato|Informante/.test(label)
        ? "contact"
        : "blood";
}
export function positions(count: number) {
  const cols = Math.max(2, Math.ceil(Math.sqrt(count)));
  const rows = Math.ceil(count / cols);
  return {
    width: cols * 224,
    height: Math.max(1, rows) * 222,
    points: Array.from({ length: count }, (_, i) => ({
      x: 112 + (i % cols) * 224,
      y: 111 + Math.floor(i / cols) * 222,
    })),
  };
}
