import { rollAssimilacaoPool, type AssimilacaoFace, type AssimilacaoDieRoll } from "../dice/engine";
export const symbols = ["pressao", "sucesso", "adaptacao"] as const;
export type SymbolKey = (typeof symbols)[number];
export type Pool = [number, number, number];
export const empty = (): AssimilacaoFace => ({ pressao: 0, sucesso: 0, adaptacao: 0 });
export type Action = { name: string; cost: AssimilacaoFace; spent: AssimilacaoFace };
export function action(name: string, pressao = 0, sucesso = 0, adaptacao = 0): Action {
  return { name, cost: { pressao, sucesso, adaptacao }, spent: empty() };
}
export function actor(name: string, pool: Pool, actions: Action[], target = 0) {
  return {
    name,
    pool,
    actions,
    target,
    progress: 0,
    balance: empty(),
    dice: [] as AssimilacaoDieRoll[],
    discard: [] as number[],
    extra: 0,
    locked: false,
  };
}
export type Actor = ReturnType<typeof actor>;
export const pending = (a: Actor) =>
  a.dice.length > 0 && (!a.locked || a.balance.pressao + a.balance.sucesso > 0);
export function confirmHand(a: Actor) {
  if (a.locked || !a.dice.length || a.discard.length !== a.extra) return;
  a.locked = true;
  a.dice.forEach((die, i) => {
    if (!a.discard.includes(i)) for (const s of symbols) a.balance[s] += die[s];
  });
}
export function rollActor(a: Actor, extra: number, rng = Math.random) {
  const [d6Count, d10Count, d12Count] = a.pool;
  if (a.dice.length || !a.pool.some(Boolean) || (a.target && a.progress >= a.target)) return;
  a.extra = extra;
  a.dice = rollAssimilacaoPool({ d6Count, d10Count, d12Count: d12Count + extra, keepAll: true, rng }).dice;
  if (!extra) confirmHand(a);
}
export function invest(a: Actor, i: number, s: SymbolKey) {
  const item = a.actions[i];
  if (!a.locked || !a.balance[s] || !item || item.spent[s] >= item.cost[s]) return;
  item.spent[s]++;
  a.balance[s]--;
}
export const scenarios = [
  "Bloqueio na Estrada",
  "Invasão do Forte",
  "Laboratório Contaminado",
  "Guepardal Gigante",
  "Mercado Inundando",
  "Colapso da Represa",
  "Cena livre",
];
export function score(index = 0, count = 1) {
  const n = Math.max(1, count),
    more = n - 1;
  const goals: { name: string; target: number; progress: number; secondary: boolean }[] = [];
  const goal = (name: string, target: number, secondary = false) =>
    goals.push({ name, target, secondary, progress: 0 });
  const actors: Actor[] = [];
  let conditions = "";
  const add = (pool: Pool, ...actions: Action[]) => actors.push(actor("Conflito", pool, actions));
  switch (index) {
    case 0:
      add(
        [2, 1, 1],
        action("Disparo", 3),
        action("Corpo a corpo", 2),
        action("Afeição", 0, 4),
        action("Desarmar", 0, 0, 3),
        action("Render", 4, 0, 5),
      );
      actors.push(actor("Contrabandista", [3, 0, 0], [action("Fui pego!", 0, 4), action("Furto", 5)], 3));
      goal("Romper o bloqueio", 7 + 3 * more);
      goal("Negociar passagem", 8 + 4 * more);
      goal("Fuga", 2 * n);
      goal("Detectar ameaça oculta", 4 + more, true);
      conditions = "Neutralizar o contrabandista exige Adaptação no mesmo turno.";
      break;
    case 1:
      conditions = "Muralhas elevadas • acrescente 1d6 por rodada ao sistema automático.";
      add(
        [2, 3, 1],
        action("Advertência", 1),
        action("Rajada das torres", 4),
        action("Fogo cruzado", 4),
        action("Contra-ataque", 4),
        action("Avanço", 0, 2),
        action("Pane", 0, 5),
        action("Desabamento", 0, 0, 3),
      );
      goal("Derrotar defensores", 11 + 3 * more);
      goal("Convencer a guarda", 11 + 3 * more);
      goal("Fuga", 2 * n);
      goal("Abrir porta lateral", 4, true);
      goal("Tomar posto", 8, true);
      goal("Liberar cativos", 5, true);
      break;
    case 2:
      conditions = "Local fechado • risco de exposição tóxica.";
      add(
        [2, 0, 1],
        action("Névoa tóxica", 5),
        action("Vedação", 0, 5),
        action("Porta de contenção", 0, 0, 3),
      );
      goal("Conter vazamento", 11 + 3 * more);
      goal("Isolar área", 8 + 2 * more);
      goal("Fuga", 3 * n);
      goal("Dados da pesquisa", 5, true);
      goal("Equipamento de proteção", 6, true);
      goal("Tratar aliado", 2, true);
      break;
    case 3:
      add([1, 1, 4], action("Mordida", 3), action("Garras", 2), action("Fadiga", 0, 3));
      goal("Neutralizar", 15 + 3 * more);
      goal("Afugentar", 10 + 2 * more);
      goal("Fuga", 10 * n);
      goal("Impedir o voo", 9 + 2 * more, true);
      break;
    case 4:
      conditions = "Pressão da água • atenção ao deslocamento.";
      add(
        [2, 1, 0],
        action("Detritos", 2),
        action("Submersão", 2, 0, 1),
        action("Vazamento", 0, 0, 3),
        action("Saída livre", 0, 3),
      );
      goal("Fuga do mercado", 5 + 2 * more);
      goal("Coletar recursos", 2, true);
      break;
    case 5:
      conditions = "Estrutura instável • aumente a pilha em 1d6 por rodada.";
      add(
        [2, 0, 2],
        action("Rachadura", 3),
        action("Torrente", 3),
        action("Rompimento parcial", 4),
        action("Mecanismo", 0, 3),
        action("Ativação", 0, 0, 2),
        action("Rompimento total", 7),
      );
      goal("Conter a represa", 11 + 2 * more);
      goal("Evacuar o povoado", 8 + 2 * more);
      goal("Fuga", 2 * n);
      break;
    default:
      add([1, 1, 0], action("Revés", 2), action("Oportunidade", 0, 2));
  }
  return { name: scenarios[index], round: 1, gm: false, conditions, goals, actors };
}
export type Score = ReturnType<typeof score>;
export function advanceTurn(scene: Score) {
  if (scene.actors.some(pending)) return;
  if (scene.gm) {
    scene.round++;
    for (const a of scene.actors) {
      a.dice = [];
      a.discard = [];
      a.locked = false;
      a.balance = empty();
      a.extra = 0;
    }
  }
  scene.gm = !scene.gm;
}
export function coordinate(method: number, rng = Math.random) {
  if (method === 2) return Math.floor(rng() * 6) + 1;
  const r = rollAssimilacaoPool({ d10Count: method === 0 ? 2 : 0, d12Count: method === 1 ? 2 : 0, rng });
  return Math.min(6, Math.max(1, r.totalSucesso + r.totalAdaptacao + r.totalPressao));
}
