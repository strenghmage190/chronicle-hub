import { describe, expect, it } from "vitest";
import {
  rerollV5WithWillpower,
  weaveBeyonders, rerollBeyondersDice, rollBeyondersPool, evaluateBeyonders, selectBeyondersDie, beyondersMastery,
  rollAssimilacaoPool,
  summarizeKeptDice,
  rollGenericDice,
  rollOrdemCheck,
  evaluateV20Pool, rollV20Pool,
  rollV5Pool,
  rollV5RouseCheck,
} from "./engine";

function seqRng(values: number[]) {
  let i = 0;
  return () => {
    const val = values[i % values.length];
    i += 1;
    return val;
  };
}

describe("Multi-system Dice Engine", () => {
  it.each([
    [1, 1, 1, "success"],
    [2, 4, 4, "critical"],
    [2, 5, 4, "failure"],
    [3, 5, 5, "critical"],
    [4, 8, 8, "critical"],
  ] as const)("V5 · %i dez(es) contra DT %i", (count, difficulty, successes, outcome) => {
    expect(rollV5Pool(count, 0, difficulty, () => 0.99)).toMatchObject({ successes, outcome });
  });

  it("detects V5 Messy Critical when a pair of 10s includes a Hunger die", () => {
    // Pool 4, Hunger 2 -> 2 normal + 2 hunger.
    // Normal rolls: 10 (0.99), 6 (0.55) | Hunger rolls: 10 (0.99), 3 (0.25)
    const res = rollV5Pool(4, 2, 2, seqRng([0.99, 0.55, 0.99, 0.25]));
    expect(res.normalDice).toEqual([10, 6]);
    expect(res.hungerDice).toEqual([10, 3]);
    expect(res.successes).toBe(5); // 3 base successes + 2 bonus from pair of 10s
    expect(res.outcome).toBe("messy_critical");
    expect(res.summary).toContain("Crítico Bagunçado!");
  });

  it("rerolls up to 3 selected normal dice with Willpower without touching hunger dice", () => {
    // Initial: normal [2, 4, 8, 3], hunger [10, 1]
    // Reroll indices [0, 1, 3, 2] -> capped at first 3 unique valid indices [0, 1, 3]
    const res = rerollV5WithWillpower({
      normalDice: [2, 4, 8, 3],
      hungerDice: [10, 1],
      difficulty: 3,
      selectedNormalIndices: [0, 1, 3, 2, 99, -1],
      rng: seqRng([0.99, 0.65, 0.55]), // 10, 7, 6
    });
    expect(res.normalDice).toEqual([10, 7, 8, 6]);
    expect(res.hungerDice).toEqual([10, 1]); // untouched!
    expect(res.successes).toBe(7); // 5 successes (10,7,8,6,10) + 2 bonus from pair of 10s
    expect(res.outcome).toBe("messy_critical");
    expect(res.summary).toContain("(Re-rolado c/ 1 FdV)");
  });

  it("detects V5 Bestial Failure when failing with a 1 on a Hunger die", () => {
    const res = rollV5Pool(3, 2, 2, seqRng([0.3, 0.01, 0.4]));
    expect(res.normalDice).toEqual([4]);
    expect(res.hungerDice).toEqual([1, 5]);
    expect(res.successes).toBe(0);
    expect(res.outcome).toBe("bestial_failure");
  });

  it("evaluates V5 Rouse Check accurately", () => {
    expect(rollV5RouseCheck(() => 0.55).passed).toBe(true); // 6
    expect(rollV5RouseCheck(() => 0.45).passed).toBe(false); // 5
  });

  it("uses the kept natural die for an Ordem weapon’s critical threshold", () => {
    const hit = rollOrdemCheck(2, 5, seqRng([0.4, 0.91]), 19);
    expect(hit).toMatchObject({ chosen: 19, total: 24, outcome: "critical" });
    expect(hit.summary).toContain("Crítico na margem 19+");
    const below = rollOrdemCheck(0, 5, seqRng([0.99, 0.86]), 19);
    expect(below).toMatchObject({ chosen: 18, total: 23, outcome: "normal" });
    expect(rollOrdemCheck(1, 5, seqRng([0.91])).outcome).toBe("normal");
  });

  it("rolls Ordem Paranormal highest-of-N and 0-attribute lowest-of-2", () => {
    const pos = rollOrdemCheck(3, 5, seqRng([0.1, 0.85, 0.4])); // 3, 18, 9 -> 18 + 5 = 23
    expect(pos.chosen).toBe(18);
    expect(pos.total).toBe(23);
    expect(pos.disadvantage).toBe(false);

    const zeroAttr = rollOrdemCheck(0, 10, seqRng([0.95, 0.15])); // 20, 4 -> min 4 + 10 = 14
    expect(zeroAttr.chosen).toBe(4);
    expect(zeroAttr.total).toBe(14);
    expect(zeroAttr.disadvantage).toBe(true);
  });

  it("adjusts Ordem dice count while preserving the zero-attribute disadvantage", () => {
    const result = rollOrdemCheck(0, 5, seqRng([0.9, 0.1, 0.6]), 20, 1);
    expect(result).toMatchObject({ dice: [19, 3, 13], chosen: 3, total: 8, disadvantage: true });
    expect(rollOrdemCheck(1, 0, seqRng([0.5]), 20, -1).dice).toEqual([11]);
  });

  it("rolls generic dice with modifier", () => {
    const res = rollGenericDice(2, 6, 3, seqRng([0.5, 0.85])); // 4 + 6 + 3 = 13
    expect(res.dice).toEqual([4, 6]);
    expect(res.total).toBe(13);
  });

  // V20, PDF pp. 104, 257–258, 275. Um sucesso cancelado evita a falha crítica.
  it.each([
    { dice: [2, 3], difficulty: 2, successes: 2, outcome: "success" },
    { dice: [6, 1, 1], difficulty: 6, successes: 0, outcome: "failure" },
    { dice: [6, 1, 1], difficulty: 7, successes: 0, outcome: "botch" },
    { dice: [9, 10, 1], difficulty: 10, successes: 0, outcome: "failure" },
    { dice: [9, 10, 1], difficulty: 10, specialty: true, successes: 1, outcome: "success" },
    { dice: [1, 1], difficulty: 6, willpower: true, successes: 1, outcome: "success" },
  ])("V20 · $dice contra $difficulty → $outcome ($successes)", ({ dice, difficulty, specialty, willpower, successes, outcome }) => {
    expect(evaluateV20Pool(dice, difficulty, specialty, willpower)).toMatchObject({ successes, outcome });
  });

  it("limits the V20 pool and difficulty before rolling", () => {
    expect(rollV20Pool(31, 11, false, () => 0.99)).toMatchObject({ successes: 30, difficulty: 10 });
    expect(rollV20Pool(0, 1, false, () => 0.1)).toMatchObject({ successes: 1, difficulty: 2 });
  });

  it("evaluates V20 pools with 1s cancelling successes, botches, and specialties", () => {
    // Pool 4, Diff 6, specialty=true: rolls [10, 6, 1, 4] -> base 2 + 1 (spec 10) - 1 (one) = 2 successes
    const specRes = rollV20Pool(4, 6, true, seqRng([0.99, 0.55, 0.01, 0.35]));
    expect(specRes.dice).toEqual([10, 6, 1, 4]);
    expect(specRes.successes).toBe(2);
    expect(specRes.outcome).toBe("success");

    // Botch: 0 raw successes and at least one 1
    const botchRes = rollV20Pool(3, 6, false, seqRng([0.3, 0.02, 0.4]));
    expect(botchRes.outcome).toBe("botch");
  });
  it("adds a V20 Willpower success even when the dice would botch", () => {
    expect(rollV20Pool(3, 6, false, seqRng([0, 0, 0.2]), true))
      .toMatchObject({ rawSuccesses: 0, ones: 2, successes: 1, outcome: "success" });
  });

});

describe("Assimilação · Roll & Keep", () => {
  it("soma somente as faces mantidas e começa em zero sem seleção", () => {
    const roll = rollAssimilacaoPool({ d6Count: 2, d10Count: 1, rng: seqRng([0, .5, .99]) });
    expect(roll.keepCount).toBe(1);
    expect(summarizeKeptDice(roll, [])).toEqual({ dice: [], sucesso: 0, adaptacao: 0, pressao: 0 });
    const face = roll.dice[2];
    expect(summarizeKeptDice(roll, [2, 2, 99, 1])).toEqual({
      dice: [face], sucesso: face.sucesso, adaptacao: face.adaptacao, pressao: face.pressao,
    });
  });

  it("troca a aptidão por outro instinto, converte todos os d6 e mantém um dado extra", () => {
    const pool = { d6Count: 3, d10Count: 5, d12Count: 1, secondInstinct: 3 };
    const roll = rollAssimilacaoPool(pool);
    expect(roll.dice.map(d => d.dieType)).toEqual(Array(7).fill("d12"));
    expect(roll.keepCount).toBe(2);
    expect(rollAssimilacaoPool({ ...pool, keepCount: 4 }).keepCount).toBe(4);
  });

  it("limita Manter ao tamanho da parada e preserva o teste especial que mantém tudo", () => {
    expect(rollAssimilacaoPool({ d6Count: 2, keepCount: 4 }).keepCount).toBe(2);
    expect(rollAssimilacaoPool({ d10Count: 1, d12Count: 10, keepAll: true }).keepCount).toBe(11);
  });
});

describe("Beyonders narrativo", () => {
  it("mantém um dado grátis e exige corrupção nas escolhas extras", () => {
    const pool = rollBeyondersPool(0, 3, 0, false, false, 0, seqRng([.59,.59,.89]));
    const free = selectBeyondersDie(pool, pool[0].id, 1).novoDados!;
    expect(free[0].selecaoTipo).toBe("gratis");
    expect(selectBeyondersDie(free, pool[1].id, 1).erro).toBeTruthy();
    const extra = selectBeyondersDie(free, pool[2].id, 1).novoDados!;
    expect(extra[2].custoCorrupcao).toBe(true);
    expect(selectBeyondersDie(extra, pool[0].id, 1).novoDados![2].selecaoTipo).toBe("gratis");
  });
  it("gasta Atuação em mitigação, sucesso e vantagem", () => {
    const base = {sucessos:1, corrupcao:1, atuacao:4};
    expect(weaveBeyonders(base,1,1,1)).toEqual({sucessos:2,corrupcao:0,atuacao:0,spent:4});
    expect(()=>weaveBeyonders(base,1,2,0)).toThrow();
    expect(()=>weaveBeyonders(base,2,0,0)).toThrow();
  });

  it("aplica a penalidade na perícia antes do atributo e preserva as faces da ficha", () => {
    const dice = rollBeyondersPool(3, 2, -3, false, false, 1, () => .99);
    expect(dice.map(d=>d.tipo)).toEqual(["d6","d6","d12"]);
    expect(dice.map(d=>d.simbolos)).toEqual([["S"],["S"],["C","C"]]);
    expect(new Set(dice.map(d=>d.id)).size).toBe(3);
  });
  it("relança apenas as faces escolhidas e respeita o máximo de três", () => {
    const dice = rollBeyondersPool(2, 2, 0, false, false, 0, () => 0);
    expect(rerollBeyondersDice(dice, [dice[1].id], () => .99).map(d => d.valorNumerico)).toEqual([1,6,1,1]);
    expect(() => rerollBeyondersDice(dice,dice.map(d=>d.id))).toThrow();
  });
  it("converte o atributo com Sincronia e conta apenas dados mantidos", () => {
    const dice = rollBeyondersPool(1, 1, 1, true, false, 0, () => .99);
    expect(dice.map(d=>d.tipo)).toEqual(["d12","d10","d10"]);
    const kept=selectBeyondersDie(dice,dice[1].id,beyondersMastery(9)).novoDados!;
    expect(evaluateBeyonders(kept)).toMatchObject({sucessos:2,corrupcao:1,atuacao:0});
  });
});

it("reproduz cada face de Assimilação conforme a tabela da página 43",()=>{
  const table=["","","C","C","BC","A","AA","AB","ABC","AAC","ABBC","CC"];
  for(const size of [6,10,12]){
    for(let i=0;i<size;i++){
      const [die]=rollAssimilacaoPool({["d"+size+"Count"]:1,rng:()=>(i+.5)/size}).dice;
      expect("A".repeat(die.sucesso)+"B".repeat(die.adaptacao)+"C".repeat(die.pressao)).toBe(table[i]);
    }
  }
});
