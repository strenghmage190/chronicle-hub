import { expect, it } from "vitest";
import { type FearMode, lethalRecoveryDice, attackTraits, specialAttacks, ammoChanges, remainingAmmo, arsenal, attackPool, hit, damage, attackRecord, damageRecord } from "./ordemCombat";

it("só multiplica os dados em acertos dentro da margem", () => {
  const [gun, blade] = arsenal.arquivo;
  const shot = attackPool("arquivo", gun, 2, 5, 0);
  expect(hit(shot, gun, [19, 4], 25).success).toBe(false);
  expect(hit(shot, gun, [19, 4], 24).critical).toBe(true);
  expect(damage(gun, 2, true).faces).toEqual(Array(6).fill(6));
  expect(damage(blade, 2, true).formula).toBe("2d6 + 2");
  expect(hit(attackPool("arquivo", gun, 0, 0, 0), gun, [20, 1], 15).success).toBe(false);
});

it("reaproveita a rolagem alta ou os dois dados do crítico na Vigília", () => {
  const [blade, siege] = arsenal.vigilia;
  const attack = attackPool("vigilia", blade, 8, 6, 0);
  expect(hit(attack, blade, [4, 2], 7)).toMatchObject({ success: true, total: 7 });
  expect(hit(attack, blade, [1, 1], 2).success).toBe(false);
  expect(damage(blade, 1, false, [4, 2])).toMatchObject({ faces: [], fixed: 8 });
  expect(damage(siege, 1, true, [6, 6]).fixed).toBe(22);
});

it("soma margem e conversão no Legado e só critica por diferença de dez", () => {
  const [gun] = arsenal.legado;
  const sources: [string, number][] = [];
  const shot = attackPool("legado", gun, 2, 5, 1, [], gun.skill, undefined, sources);
  expect(sources).toContainEqual(["Margem", 2]);
  expect(shot.formula).toBe("1d20 +10");
  expect(hit(shot, gun, [20], 31).success).toBe(false);
  expect(hit(shot, gun, [15], 15).critical).toBe(true);
  expect(hit(shot, gun, [15], 16).critical).toBe(false);
});

it("registra ataque e dano sem repetir a rolagem nem perder o crítico", () => {
  const [gun] = arsenal.arquivo;
  const pool = attackPool("arquivo", gun, 2, 5, 0);
  expect(attackRecord(pool, gun, [19, 4], 24)).toMatchObject({
    kind: "attack", dice: [19, 4], total: 24, outcome: "Acerto crítico", difficulty: 24,
  });
  expect(attackRecord(pool, gun, [19, 4], 25).outcome).toBe("Falha");
  const [blade] = arsenal.vigilia;
  expect(damageRecord(blade, damage(blade, 1, false, [4, 2]), [], [4, 2])).toMatchObject({
    kind: "damage", total: 8, formula: "4 + 4", dice: [4, 2],
  });
});

it("separa munição de armas homônimas sem recarregar fichas antigas", () => {
  const native = arsenal.arquivo[0];
  const copy = { ...native, key: "item_a" };
  const saved = { [native.name]: 0 };
  expect(remainingAmmo(copy, saved)).toBe(0);
  const reloaded = { ...saved, ...ammoChanges([native, copy], native, saved, 6) };
  expect(remainingAmmo(copy, reloaded)).toBe(0);
  expect(remainingAmmo(native, reloaded)).toBe(6);
  expect(ammoChanges([native, copy], copy, reloaded, 4)).toEqual({ item_a: 4 });
  expect(saved).toEqual({ [native.name]: 0 });
});

it("usa os marcos da trilha Guerreiro sem acumular o Ataque Especial do livro básico", () => {
  for (const [nex, steps] of [[5,0], [10,1], [40,2], [60,3], [80,4], [99,4]]) {
    const traits = attackTraits("legado", nex, "Guerreiro", [], []);
    const options = specialAttacks([], true, traits);
    expect(options.at(-1)?.cost ?? 0).toBe(steps ? steps + 1 : 0);
    if (steps) expect(options.at(-1)?.damage).toBe(steps * (nex === 99 ? 10 : 5));
  }
  expect(attackTraits("legado", 30, "", ["Golpes Amaldiçoados"], []).curse).toBe(false);
  expect(attackTraits("legado", 35, "", ["Golpes Amaldiçoados"], []).curse).toBe(true);
  expect(attackTraits("arquivo", 25, "Combatente", [], []).steps).toBe(2);
  expect(attackTraits("arquivo", 25, "Especialista", [], []).steps).toBe(0);
});

it("separa o dado de Pavor do ataque, do crítico e do dano da Vigília", () => {
  const gun = arsenal.vigilia[1];
  const attack = (mode: FearMode) => attackPool("vigilia", gun, 8, 8, 0, [], gun.skill, { sides: 6, mode });
  expect(attack("control").faces).toEqual([8,8,4]);
  expect(hit(attack("normal"),gun,[7,2,4],7)).toMatchObject({total:7,success:true,used:[7]});
  expect(hit(attack("normal"),gun,[3,1,5],2)).toMatchObject({total:0,outcome:"Falha crítica"});
  expect(hit(attack("normal"),gun,[6,2,6],7)).toMatchObject({total:6,critical:false});
  const bonus = hit(attack("embrace"),gun,[8,6,6],30);
  expect(bonus).toMatchObject({total:20,critical:true});
  expect(damage(gun,0,true,bonus.used).fixed).toBe(24);
  expect(attackRecord(attack("control"),gun,[2,3,1],7).fear?.ended).toBe(true);
});

it("calcula a recuperação de Técnica Letal renascida com o dano efetivo", () => {
  expect([0, 14, 15, 29, 30, 45, 60, 150, -1, 15.5].map(lethalRecoveryDice))
    .toEqual([1, 1, 1, 1, 2, 3, 4, 4, 0, 0]);
});
