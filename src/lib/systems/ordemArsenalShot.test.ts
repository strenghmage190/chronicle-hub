import { expect, it } from "vitest";
import { arsenal, attackPool, damage } from "@/components/devkit/ordemCombat";
import { readArsenalShot, rerollArsenalShot, type ArsenalShot } from "./ordemArsenalShot";

it("retoma a arma e o custo já pagos para trocar o resultado e recalcular o crítico", () => {
  const weapon = arsenal.arquivo[0];
  const normal = damage(weapon, 2, false);
  const critical = damage(weapon, 2, true);
  const shot: ArsenalShot = {
    id: "shot",
    weapon,
    defense: 15,
    cost: 2,
    skill: "Pontaria",
    rolls: [10],
    dice: attackPool("arquivo", weapon, 1, 0, 0),
    harm: normal,
    normal,
    critical,
  };
  const snapshot = JSON.parse(JSON.stringify({ ordemDossiers: { arquivo: { arsenalShot: shot } } }));
  const saved = readArsenalShot(snapshot, "arquivo")!;
  const next = rerollArsenalShot(saved, { dice: [20, 11, 12], diceSides: [20, 20, 20], formula: "3d20" });
  expect(next.outcome).toBe("Acerto crítico");
  expect(next.shot).toMatchObject({
    id: "shot",
    cost: 2,
    weapon,
    rolls: [20, 11, 12],
    harm: critical,
    rerolled: true,
    test: null,
  });
  expect(readArsenalShot(snapshot, "legado")).toBeUndefined();
  expect(readArsenalShot(snapshot, "vigilia")).toBeUndefined();
});

it("preserva Indicar Fraquezas no ataque inspirado reaberto",()=>{
  const weapon=arsenal.legado[0];
  const harm=damage(weapon,0,false);
  const shot:ArsenalShot = {id:"legado",weapon,defense:15,cost:2,skill:"Pontaria",
    rolls:[2],dice:attackPool("legado",weapon,1,0,0),harm};
  const result=rerollArsenalShot(shot,{dice:[20],formula:"1d20 +5",inspirationBonus:3});
  expect(result.shot.dice).toMatchObject({bonus:5,commanderWeakness:true});
  expect(result.outcome).toBe("Acerto crítico");
});
