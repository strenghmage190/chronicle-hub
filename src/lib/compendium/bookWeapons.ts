// Os grupos e modificadores seguem a tabela da p. 304 do livro básico V5.
export type V5Weapon = {
  names: string[];
  rating: number;
  group: string;
  attribute: string;
  skill: string;
  page?: string;
  rule?: string;
  effect?: string;
  damageType?: string;
};

const melee = { attribute: "Destreza", skill: "Armas Brancas" };
const heavy = { ...melee, attribute: "Força" };
const gun = { attribute: "Autocontrole", skill: "Armas de Fogo" };
const stake = "Uma estaca paralisa o vampiro quando o ataque localizado ao coração causa pelo menos 5 de dano.";
export const v5Weapons: V5Weapon[] = [
  { names: ["Arma improvisada"], rating: 0, group: "Improvisada", ...melee },
  { names: ["Estaca"], rating: 0, group: "Perfuração", ...melee, rule: stake },
  { names: ["Soco-inglês"], rating: 1, group: "Impacto leve", attribute: "Força", skill: "Briga" },
  { names: ["Cassetete", "Porrete", "Chave de roda"], rating: 2, group: "Impacto pesado", ...melee },
  { names: ["Taco de beisebol"], rating: 2, group: "Impacto pesado", ...heavy },
  { names: ["Canivete automático"], rating: 2, group: "Perfuração leve", ...melee },
  { names: ["Besta"], rating: 2, group: "Perfuração leve", ...gun },
  { names: ["Pistola .22"], rating: 2, group: "Disparo leve", ...gun },
  { names: ["Espada larga"], rating: 3, group: "Corpo a corpo pesado", ...melee },
  { names: ["Machado de bombeiro"], rating: 3, group: "Corpo a corpo pesado", ...heavy },
  { names: ["Rifle .308", "Pistola 9 mm", "Espingarda (alcance efetivo)"], rating: 3, group: "Disparo médio", ...gun },
  { names: ["Espingarda calibre 12 (curta distância)", "Revólver .357 Magnum"], rating: 4, group: "Disparo pesado", ...gun },
  { names: ["Claymore", "Viga de aço"], rating: 4, group: "Corpo a corpo massivo", ...heavy },
  { names: ["Lançador de estacas"], rating: 0, group: "Estaca", ...gun, page: "381", rule: stake },
  { names: ["Bengala laminada"], rating: 2, group: "Disfarçada", ...melee, page: "304, 379", rule: "Perfil de lâmina leve aplicado à bengala. −1 dado no ataque, salvo crítico na fabricação." },
  { names: ["Caneta-pistola .22"], rating: 2, group: "Disfarçada", ...gun, page: "304, 379", rule: "−1 dado no ataque, salvo crítico na fabricação." },
  { names: ["Relógio de bolso com lâmina"], rating: 2, group: "Disfarçada", ...melee, page: "304, 379", rule: "Usa o perfil de lâmina leve. −1 dado no ataque, salvo crítico na fabricação." },
  { names: ["Projétil bafo de dragão"], rating: 0, group: "Incendiária", ...gun, page: "380", damageType: "Agravado contra vampiros", rule: "O alvo em chamas sofre mais 1 agravado por rodada." },
  { names: ["Projétil Raufoss"], rating: 5, group: "Incendiária", ...gun, page: "380", damageType: "Agravado", rule: "Ignora armadura." },
  { names: ["Hafla"], rating: 0, group: "Incendiária", ...gun, page: "380", effect: "3 agravados no impacto e por turno em chamas", rule: "Dificuldade mínima 3." },
  { names: ["Lança-chamas"], rating: 0, group: "Incendiária", ...gun, page: "380", damageType: "Agravado", rule: "Aplica dano também a cada turno em que as chamas persistirem." },
  { names: ["Coquetel molotov"], rating: 0, group: "Arremesso", attribute: "Destreza", skill: "Atletismo", page: "380", effect: "2 agravados por turno em chamas", rule: "Dificuldade 4." },
  { names: ["Lançador de rede"], rating: 0, group: "Contenção", ...gun, page: "380–381", effect: "Reduz Destreza como dano superficial", rule: "Com Destreza zero, o alvo fica imobilizado." },
];

export const assimTraits = {
  Ágil: "O ataque armado pode usar Reação em lugar de Potência.",
  Letal: "Uma vez por dia, converte Adaptações da jogada em Sucessos. Um uso extra dá um Sucesso ao custo de um nível de Qualidade.",
  Improvisado: "O teste perde um Sucesso, salvo se investir uma Adaptação.",
  Eficiente: "Uma vez por dia, substitui um d6 por um d10. Repetir em outro teste no mesmo dia custa um nível de Qualidade.",
  Explosivo: "O artefato é consumido e causa 4d10 de dano na área.",
  Inflamável: "Reduzir a Qualidade em um nível e investir os Sucessos pedidos permite incendiar a área. São 3d10 de queimadura e mais 2d10 ao fim do turno se o alvo não investir um Sucesso e uma Adaptação.",
  "Uso único": "Consumido após o uso.",
  Frágil: "Uma Pressão a menos reduz a Qualidade. Se estiver defeituoso, quebra no próximo uso.",
};

type Artifact = [string, number, string, (keyof typeof assimTraits)[], string?];
export const assimWeaponArtifacts: Artifact[] = [
  ["Taco de baseball com pregos", 0, "96", ["Improvisado", "Letal"]],
  ["Faca de combate", 1, "96", ["Ágil"]],
  ["Machado de Guerra", 1, "96", ["Letal"]],
  ["Katana", 3, "96", ["Ágil", "Eficiente"]],
  ["Revólver", 3, "97", ["Letal", "Eficiente"], "Munição"],
  ["Granada", 4, "97", ["Explosivo", "Uso único"]],
  ["Lança-chamas", 4, "97", ["Inflamável"]],
  ["Coquetel molotov", 1, "97", ["Frágil", "Improvisado", "Uso único", "Inflamável"]],
];
