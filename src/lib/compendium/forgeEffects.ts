import { activateItem, receivedItem } from "../systems/etmosItems";
import { normalizeEtmos } from "../systems/etmos";
import type { CompendiumItem as Item } from "./schema";
import { curseElement } from "./ordemGear";
import { evaluateDiceFormula } from "../dice/formula";
import { rollV5RouseCheck, rollAssimilacaoPool } from "../dice/engine";
import { getV20GenerationRules } from "../systems/v20";
import { defaultUses, wear } from "../systems/assimilacaoField";

export const costOptions: Record<Item["sistema"], string[]> = {
  vtm_v5: ["Teste de Despertar"],
  vtm_v20: ["Sangue"],
  ordem_paranormal: ["PE"],
  beyonders: ["Espiritualidade"],
  etmos: ["Estresse"],
  assimilacao: [],
  generic: ["Recurso da ficha"],
};
export const refStages = ["Expurgo", "Sintonia rúnica", "Fusão", "Polimento"];
export const sealRules: Record<string, string> = {
  "3": "1 hora · DT 2",
  "2": "4 horas · DT 3",
  "1": "2 dias · DT 5",
  "0": "Contenção definida pelo Mestre",
};
export const specialty: Record<Item["sistema"], string[]> = {
  vtm_v5: ["Disciplina ou ritual", "Potência do Sangue exigida", "Condição de alimentação"],
  vtm_v20: ["Disciplina ou Taumaturgia", "Encantamento", "Restrição de uso"],
  ordem_paranormal: ["Identificação", "Efeito especial", "Preço especial"],
  assimilacao: ["Ativações", "Condição de desgaste"],
  beyonders: [
    "Caminho de origem",
    "Sequência de origem",
    "Afinidade",
    "Material de contenção",
    "Diagrama",
    "Receptáculo",
  ],
  etmos: ["Linhas mágicas", "Palavras de ativação", "Material"],
  generic: ["Regra da mesa"],
};
export const effectFields = new Set([
  ...Object.values(specialty).flat(),
  ...refStages,
  "Elemento",
  "Receita",
  "Gatilho",
  "Poder",
  "Passivo",
  "Equipado",
  "Ativo",
  "Selado",
  "Carga máxima",
  "Cargas restantes",
  "Desgaste por uso",
  "Grau de conservação",
  "Desgaste acumulado",
  "DT do projeto",
  "Sucessos da fusão",
  "Criações do diagrama",
  "Afixo mágico",
]);

export function sealedArtifact(item: Item) {
  return item.sistema === "beyonders" && item.equipamento?.campos.Classe === "Artefato Selado";
}
export function sealed(item: Item) {
  return sealedArtifact(item) && item.equipamento?.campos.Selado !== "Não";
}
export function refResult(f: Record<string, string>) {
  const [a, b, c, d] = refStages.map((k) => f[k]);
  if (c === "Explosão" || (a === "Falha" && b === "Falha")) return "Lixo espiritual";
  if (![a, b, c, d].every(Boolean)) return "Em andamento";
  if (d === "Falha") return "Defeituoso";
  if ([a, b, c, d].filter((v) => v === "Crítico").length >= 2) return "Obra-Prima · afixo mágico";
  return [a, b, c, d].includes("Falha") ? "Avaliar com o Mestre" : "Padrão";
}
// Ordem 1.3, PDF pp. 154–155. O preço ocorre na falha, não ao ativar.
const triggers: Record<string, string> = {
  Conhecimento: "INT",
  Energia: "AGI",
  Morte: "PRE",
  Sangue: "FOR ou VIG",
};
export function cursePrices(item: Item) {
  if (item.sistema !== "ordem_paranormal") return [];
  const elements = [...new Set(item.equipamento?.maldicoes)].map(curseElement);
  return Object.entries(triggers).flatMap(([element, trait]) => {
    const cost = 2 * elements.filter((x) => x === element).length;
    return cost ? [{ element, trait, cost }] : [];
  });
}
export function activeModifiers(item: Item) {
  const f = item.equipamento?.campos;
  if (sealed(item) || (item.sistema === "assimilacao" && f?.Durabilidade === "Quebrado")) return [];
  return item.modificadores.filter(
    (m) => m.ativoQuando === "sempre" || (m.ativoQuando === "equipado" ? f?.Equipado : f?.Ativo) === "Sim",
  );
}
export function attackAdjustment(items: Item[], weapon: Item) {
  const r = weapon.rolagem;
  return items.flatMap(activeModifiers).reduce((sum, m) => {
    const target = m.alvoTipo === "atributo" ? r.atributo : m.alvoTipo === "pericia" ? r.pericia : null;
    return target &&
      target.trim().toLowerCase() === m.alvo.trim().toLowerCase() &&
      /^[+-]?\d{1,3}$/.test(m.valorOuCondicao)
      ? sum + Number(m.valorOuCondicao)
      : sum;
  }, 0);
}
export function capacity(item: Item) {
  const f = item.equipamento?.campos ?? {};
  if (item.sistema === "etmos" && f.Receita) {
    try {
      return (
        receivedItem(item.id, "Prévia", f.Receita, f.Classe === "Consumível", "Partícula").charges || null
      );
    } catch {
      return null;
    }
  }
  if (f["Carga máxima"]) return Number(f["Carga máxima"]);
  if (item.sistema === "assimilacao") return defaultUses(item.tags);
  return Number(f.Cargas) > 0 ? Number(f.Cargas) : null;
}
export function charges(item: Item) {
  const f = item.equipamento?.campos ?? {};
  return Number(f["Cargas restantes"] ?? capacity(item) ?? 0);
}
export function templateItem(item: Item) {
  if (!item.equipamento) return item;
  const campos = { ...item.equipamento.campos };
  for (const key of [
    "Equipado",
    "Ativo",
    "Selado",
    "Cargas restantes",
    "Grau de conservação",
    "Desgaste acumulado",
  ])
    delete campos[key];
  return { ...item, equipamento: { ...item.equipamento, campos } };
}

export type GearAction =
  "equip" | "remove" | "activate" | "stop" | "seal" | "release" | "refill" | { failure: string };
type Read = (path: string) => unknown;
function amount(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw new Error("Recurso indisponível ou inválido na ficha.");
  return value;
}
export function applyGearAction(item: Item, action: GearAction, read: Read, rng = Math.random) {
  const gear = item.equipamento;
  if (!gear) throw new Error("Abra o item na Forja antes de usar.");
  const f = { ...gear.campos };
  const patch: Record<string, unknown> = {};
  const report: string[] = [];
  const max = capacity(item);
  const pd = read("systemData.optionalRules.determinationPoints") === true;
  function spend(path: string, n: number, label: string, loss = false) {
    const balance = amount(patch[path] ?? read(path));
    if (balance < n && !loss) throw new Error(label + " insuficiente.");
    patch[path] = Math.max(0, balance - n);
    report.push(label + " " + balance + " → " + patch[path]);
  }
  if (typeof action === "object") {
    const price = cursePrices(item).find((x) => x.element === action.failure);
    if (!price) throw new Error("Maldição indisponível.");
    spend(pd ? "systemData.pdCurrent" : "systemData.sanCurrent", price.cost, pd ? "PD" : "SAN", true);
  } else if (action === "seal" || action === "release") {
    if (!sealedArtifact(item)) throw new Error("Este item não é um artefato selado.");
    f.Selado = action === "seal" ? "Sim" : "Não";
    if (action === "seal") f.Ativo = "Não";
  } else if (action === "remove" || action === "equip") {
    f.Equipado = action === "equip" ? "Sim" : "Não";
    if (action === "remove") f.Ativo = "Não";
  } else if (action === "stop") f.Ativo = "Não";
  else if (action === "refill") {
    if (max === null) throw new Error("Sem limite de cargas.");
    f["Cargas restantes"] = String(amount(max));
  } else {
    if (f.Ativo === "Sim") throw new Error("Encerre o efeito anterior antes de usar.");
    if (sealed(item)) throw new Error("Libere o selo antes de usar.");
    if (item.sistema === "assimilacao" && f.Durabilidade === "Quebrado")
      throw new Error("Repare o item antes de usar.");
    const recipe = item.sistema === "etmos" && f.Receita;
    if (recipe) {
      const native = receivedItem(
        item.id,
        item.nome,
        recipe,
        f.Classe === "Consumível",
        f["Linhas mágicas"] || "",
      );
      const cost = amount(Number(f["Custo de recurso"] || 0));
      const d = normalizeEtmos(read("systemData"));
      const current = {
        ...native,
        charges: max === null ? native.charges : amount(charges(item)),
        active: f.Ativo === "Sim",
      };
      const next = activateItem({ ...d, items: [current] }, current, cost);
      for (const key of ["stress", "wounds", "healing", "effort", "dedicated"] as const)
        if (next[key] !== d[key]) patch["systemData." + key] = next[key];
      if (max !== null) f["Cargas restantes"] = String(next.items[0].charges);
      f.Ativo = next.items[0].active ? "Sim" : "Não";
      report.push(recipe + " · Estresse +" + cost);
    } else if (max !== null) {
      const left = Math.min(amount(max), amount(charges(item)));
      if (!left) throw new Error("Sem cargas disponíveis.");
      f["Cargas restantes"] = String(left - 1);
      report.push("Cargas " + (left - 1) + "/" + max);
    }
    if (!recipe && f.Classe === "Consumível" && f.Quantidade !== undefined && max === null) {
      const n = amount(Number(f.Quantidade));
      if (!n) throw new Error("O consumível acabou.");
      f.Quantidade = String(n - 1);
      report.push("Quantidade " + f.Quantidade);
    }
    if (recipe && item.custos.some((c) => c.quantidade && c.porUsoOuTurno === "uso"))
      throw new Error("Remova o custo extra. A receita já tem custo próprio.");
    let blood = 0;
    for (const cost of item.custos) {
      const n = amount(cost.quantidade);
      if (!n) continue;
      if (cost.porUsoOuTurno !== "uso") {
        report.push(n + " " + cost.recurso + " por " + cost.porUsoOuTurno + " · manual");
        continue;
      }
      switch (item.sistema) {
        case "vtm_v5": {
          if (cost.recurso !== "Teste de Despertar") throw new Error("Revise o custo de Despertar.");
          const hunger = amount(patch.hunger ?? read("hunger"));
          if (n > 5 || hunger === 5) throw new Error("Confira a Fome e o limite de testes de Despertar.");
          const rolls = Array.from({ length: n }, () => rollV5RouseCheck(rng));
          patch.hunger = Math.min(5, hunger + rolls.filter((r) => !r.passed).length);
          report.push(
            "Despertar [" + rolls.map((r) => r.die).join(", ") + "] · Fome " + hunger + " → " + patch.hunger,
          );
          break;
        }
        case "vtm_v20":
          if (cost.recurso !== "Sangue") throw new Error("Revise o custo de sangue.");
          blood += n;
          if (blood > getV20GenerationRules(amount(read("generation"))).bloodPerTurn)
            throw new Error("Custo acima do limite de sangue por turno.");
          spend("systemData.bloodPoolCurrent", n, "Sangue");
          break;
        case "ordem_paranormal":
          if (cost.recurso !== "PE") throw new Error("Revise o custo em PE.");
          spend(pd ? "systemData.pdCurrent" : "systemData.peCurrent", n, pd ? "PD" : "PE");
          break;
        case "beyonders":
          if (cost.recurso !== "Espiritualidade") throw new Error("Revise o custo de espiritualidade.");
          spend("agent.character.spirituality", n, cost.recurso);
          break;
        case "etmos":
          if (cost.recurso !== "Estresse") throw new Error("Revise o custo de estresse.");
          patch["systemData.stress"] = amount(patch["systemData.stress"] ?? read("systemData.stress")) + n;
          report.push("Estresse +" + n);
          break;
        case "generic": {
          const bars = patch["systemData.resources"] ?? read("systemData.resources");
          if (!Array.isArray(bars) || bars.filter((b) => b.label === cost.recurso).length !== 1)
            throw new Error("Informe o nome exato de uma barra da ficha.");
          patch["systemData.resources"] = bars.map((b) => {
            if (b.label !== cost.recurso) return b;
            if (amount(b.current) < n) throw new Error(cost.recurso + " insuficiente.");
            return { ...b, current: b.current - n };
          });
          report.push(cost.recurso + " −" + n);
          break;
        }
        default:
          throw new Error("Confira o custo com o Mestre.");
      }
    }
    for (const inst of item.instanciasDanoCura) {
      if (inst.formula.length > 100 || !/^[0-9dD+\s-]+$/.test(inst.formula))
        throw new Error("Use uma fórmula numérica sem variáveis.");
      const match = item.sistema === "assimilacao" && /^(\d+)d(6|10|12)$/i.exec(inst.formula);
      if (match) {
        const count = Number(match[1]);
        if (count < 1 || count > 15) throw new Error("Use de 1 a 15 dados de símbolos.");
        const r = rollAssimilacaoPool({
          d6Count: match[2] === "6" ? count : 0,
          d10Count: match[2] === "10" ? count : 0,
          d12Count: match[2] === "12" ? count : 0,
          keepAll: true,
          rng,
        });
        report.push(
          inst.tipoInstancia +
            " " +
            inst.tipoDano +
            " · " +
            (r.totalSucesso + r.totalPressao + r.totalAdaptacao) +
            " símbolos",
        );
      } else {
        if (item.sistema === "assimilacao" && !/^\d+$/.test(inst.formula))
          throw new Error("Use um valor fixo ou uma pilha de símbolos.");
        const result = evaluateDiceFormula(inst.formula, { rng });
        report.push(inst.tipoInstancia + " " + inst.tipoDano + " · " + result.summary);
      }
    }
    if (item.sistema === "assimilacao" && f["Desgaste por uso"] === "Sim") {
      const grades = ["Quebrado", "Danificado", "Desgastado", "Intacto"] as const;
      const grade = amount(
        Number(f["Grau de conservação"] ?? grades.findIndex((x) => x === (f.Durabilidade || "Intacto"))),
      );
      const worn = wear({
        id: item.id,
        name: item.nome,
        notes: "",
        grade,
        wear: amount(Number(f["Desgaste acumulado"] || 0)),
        quality: grades[Math.min(grade, 3)],
      });
      f.Durabilidade = worn.quality;
      f["Grau de conservação"] = String(worn.grade);
      f["Desgaste acumulado"] = String(worn.wear);
      report.push(worn.quality + " · desgaste " + worn.wear + "/" + worn.grade);
    }
    if (!recipe && (item.modificadores.some((m) => m.ativoQuando === "ativo") || item.duracao))
      f.Ativo = "Sim";
    if (f.Poder) report.push(f.Poder);
    if (sealedArtifact(item)) report.push(f["Poder contido"], f["Preço vivo"]);
  }
  return { item: { ...item, equipamento: { ...gear, campos: f } }, patch, report: report.filter(Boolean) };
}
