import { describe, expect, it } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { archiveSceneFields, spendWeapon, adjustDossier, ordemEdition, readOrdemDossier } from "./ordemDossierData";

function character(systemData: Record<string, unknown>): CharacterData {
  return { name: "Agente de teste", personalNotes: "Uma fita", systemData } as CharacterData;
}

describe("dados do dossiê de Ordem", () => {
  it("mantém os dados de uma ficha sem edição registrada", () => {
    const old = character({ pvCurrent: 0, peCurrent: 0, defense: 0, nex: 0, optionalRules: { determinationPoints: false } });
    const { meters, values, bag } = readOrdemDossier(old, ordemEdition(undefined));
    expect(meters.pv).toBe(0);
    expect(meters.pe).toBe(0);
    expect(meters.nex).toBe(0);
    expect(meters.determination).toBe(false);
    expect(meters.protection + 10 + values.agi).toBe(0);
    expect(meters.journal.pages.find(page => page.kind === "Anotações")?.text).toBe("Uma fita");
    expect(bag).toEqual({});
  });

  it("carrega progressão, perícias e equipamentos da edição selecionada", () => {
    const data = character({
      ordemEdition: "vigilia",
      nex: 30,
      ordemDossiers: {
        vigilia: {
          meters: { level: 4, rank: 2, pv: 0, pd: 0 },
          values: { fis: 8, Inspecionar: 10 },
          bag: { "Cota de malha": { quantity: 1, equipped: true, spent: 1 } },
        },
        legado: { meters: { nex: 50, pact: "Paixão" }, values: { Luta: 10 } },
      },
    });
    const vigilia = readOrdemDossier(data, ordemEdition(data.systemData?.ordemEdition));
    expect(vigilia.meters).toMatchObject({ level: 4, rank: 2, pv: 0, pd: 0, determination: true, pact: "" });
    expect(vigilia.values).toEqual({ fis: 8, Inspecionar: 10 });
    expect(vigilia.bag["Cota de malha"].spent).toBe(1);
    const legado = readOrdemDossier(data, "legado");
    expect(legado.meters).toMatchObject({ nex: 50, pact: "Paixão", determination: false });
    expect(legado.bag).toEqual({});
    expect(readOrdemDossier(data, "arquivo").meters.nex).toBe(30);
  });
});

it("preserva itens e poderes clássicos, separa o acervo de cada edição e respeita quantidade zero", () => {
  const old = character({
    abilities: [{ id: "a", name: "Sentido", costPe: "0", description: "" }],
    ordemInventory: [{ id: "i", name: "Chave", spaces: 0, quantity: 2, notes: "" }],
    ordemDossiers: {
      arquivo: { bag: { "item_gear%3Ai": { quantity: 0, equipped: false } }, learned: ["Cicatrização"] },
      legado: { records: [{ id: "manual:1", name: "Eco", section: "powers" }] },
    },
  });
  const sheet = readOrdemDossier(old, "arquivo");
  expect(sheet.learned).toEqual(["Cicatrização", "Sentido"]);
  expect(sheet.bag["item_gear%3Ai"].quantity).toBe(0);
  expect(sheet.records).toEqual([]);
  expect(readOrdemDossier(old, "legado").records[0].name).toBe("Eco");
  expect(readOrdemDossier(old, "vigilia").classic).toEqual([]);
});

it("reabre um poder com afinidade e escolhas sem vazar entre edições", () => {
  const old = readOrdemDossier(character({}), "arquivo");
  expect(old.meters.activePowers).toEqual([]);
  expect(old.pathChoices).toEqual({});
  const data = character({ nex: 50, affinity: "Morte", ordemDossiers: { arquivo: {
    pathChoices: { item_abc: { "10_0": "Katana" } },
    meters: { turnUses: ["Surto Temporal"], activePowers: [
      { name: "Surto Temporal", affinity: "Morte", duration: "Turno", note: "Ação adicional." },
    ] },
  } } });
  for (const edition of ["arquivo", "legado", "arquivo"] as const) {
    const sheet = readOrdemDossier(data, edition);
    expect(sheet.meters.activePowers).toHaveLength(edition === "arquivo" ? 1 : 0);
    expect(sheet.pathChoices.item_abc?.["10_0"]).toBe(edition === "arquivo" ? "Katana" : undefined);
    expect(sheet.meters.turnUses).toEqual(edition === "arquivo" ? ["Surto Temporal"] : []);
  }
});

it("mantém os efeitos por ficha ao alternar e reabrir sem alterar o treino", () => {
  const effect = { name: "Mira", duration: "Cena", bonuses: { Pontaria: 5 }, affinity: "", note: "" };
  const data = { skills: { Pontaria: 0 }, ordemDossiers: { arquivo: { meters: { activePowers: [effect] } } } };
  const read = (fields: Record<string, unknown>) => readOrdemDossier(character(fields), "arquivo");
  expect(read(data).meters.activePowers).toEqual([effect]);
  expect(read({}).meters.activePowers).toEqual([]);
  const reopened = read({ ...data, skills: { Pontaria: 10 } });
  expect(reopened.meters.activePowers).toEqual([effect]);
  expect(reopened.values.Pontaria).toBe(10);
});

describe("recursos da equipe em campo", () => {
  it("preserva a ficha clássica, sem materializar defaults ou perder campos", () => {
    const old = { pvCurrent: 1, pvMax: 10, sanCurrent: 0, optionalRules: { determinationPoints: false }, extra: 0 };
    const result = adjustDossier(character(old), "arquivo", "pv", -2);
    expect(result).toMatchObject({ ...old, pvCurrent: 0 });
    expect(result).not.toHaveProperty("ordemEdition");
    expect(readOrdemDossier(character(result), "arquivo").meters.danger.dying).toBe(true);
    expect(old.pvCurrent).toBe(1);
  });

  it.each(["vigilia", "legado"] as const)("limita PD de %s e ignora uma edição trocada durante a gravação", edition => {
    const data = { ordemEdition: edition, pdCurrent: 12, ordemDossiers: {
      arquivo: { values: { agi: 3 } },
      [edition]: { pdLimit: 5, meters: { determination: true, pd: 0, level: 2 } },
    }};
    const result = adjustDossier(character(data), edition, "pd", 7);
    expect(result).toMatchObject({ pdCurrent: 12, ordemDossiers: {
      arquivo: data.ordemDossiers.arquivo, [edition]: { pdLimit: 5, meters: { pd: 5, level: 2 } },
    }});
    expect(adjustDossier(character(data), "arquivo", "pv", -1)).toBe(data);
  });
});

it("aplica os passivos do compêndio na equipe e conserva os limites básicos ao curar e reabrir", () => {
  const records = ["Sangue de Ferro", "Potencial Aprimorado", "Precognição"].map(name => ({
    name, id: name, kind: "Poder", section: "powers", book: "Livro de Regras", text: "",
  }));
  const data = { nex: 25, pvCurrent: 20, pvMax: 20, peCurrent: 10, peMax: 10, ordemDossiers: { arquivo: { records } } };
  const healed = adjustDossier(character(data), "arquivo", "pv", 12);
  const recovered = adjustDossier(character(healed), "arquivo", "pe", 9);
  expect(recovered).toMatchObject({ pvCurrent: 30, pvMax: 20, peCurrent: 15, peMax: 10 });
  const reopened = readOrdemDossier(character(recovered), "arquivo");
  expect(reopened.meters).toMatchObject({ pv: 30, pvMax: 30, pe: 15 });
  expect(reopened.peLimit).toBe(15);
  expect(reopened.meters.activePowers.map(p => p.name)).toContain("Precognição");
  expect(recovered.ordemDossiers).toMatchObject({ arquivo: { records } });
  expect(readOrdemDossier(character(data), "vigilia").meters.activePowers).toEqual([]);
});

describe("arsenal compartilhado", () => {
  it.each(["arquivo", "vigilia", "legado"] as const)("cobra uma vez e preserva campos antigos em %s", edition => {
    const name = { arquivo: "Revólver", vigilia: "Balista", legado: "Pistola" }[edition];
    const old = character({
      ...(edition !== "arquivo" && { ordemEdition: edition }), peMax: 8, peCurrent: 6, extra: false,
      ordemDossiers: { [edition]: { bag: { [name]: { quantity: 1, equipped: true } },
        ammo: { [name]: 1 }, meters: { pe: 6, pd: 3, cursed: true }, pdLimit: 5, peLimit: 8 } },
    });
    const sheet = readOrdemDossier(old, edition);
    const shot = { edition, weapon: sheet.equipped[0], rounds: 1, cost: 2, unit: sheet.meters.determination ? "PD" : "PE", cursed: true };
    const data = spendWeapon(old, shot);
    expect(data.extra).toBe(false);
    const after = readOrdemDossier(character(data), edition);
    expect(after.ammo[name]).toBe(0);
    expect(after.meters.cursed).toBe(false);
    expect(edition === "vigilia" ? after.meters.pd : after.meters.pe).toBe(edition === "vigilia" ? 1 : 4);
    expect(() => spendWeapon(character(data), shot)).toThrow();
    expect(() => spendWeapon(old, { ...shot, cost: 10 })).toThrow();
    const loaded = spendWeapon(character(data), { ...shot, rounds: 0, cost: 0, reload: true, cursed: false });
    expect(readOrdemDossier(character(loaded), edition).ammo[name]).toBe(shot.weapon.capacity);
    expect(readOrdemDossier(old, edition).ammo[name]).toBe(1);
  });
});

it("liga habilidades aprendidas do Legado ao arsenal e respeita o NEX da ficha", () => {
  const sheet = readOrdemDossier(character({ ordemEdition: "legado", ordemDossiers: { legado: {
    learned: ["Golpes Amaldiçoados"], meters: { nex: 40, profile: { trail: "Guerreiro" } },
  } } }), "legado");
  expect(sheet.traits).toMatchObject({ steps: 2, curse: true, double: false, fear: 0 });
});

it("consome Pavor preparado sem descontar PD duas vezes e preserva as demais condições", () => {
  const agent = character({ ordemEdition: "vigilia", ordemDossiers: { vigilia: {
    bag: { Gládio: { quantity: 1, equipped: true } }, pdLimit: 8,
    meters: { pd: 5, effects: [{name:"Pavor"}, {name:"Caído"}], activePowers: [{preparedFear:"control"}] },
  } } });
  const sheet = readOrdemDossier(agent, "vigilia");
  expect(sheet.traits.fear).toBe(6);
  const action = { edition: "vigilia", weapon: sheet.equipped[0], cost: 0, unit: "PD", cursed: false,
    fear: { sides: 6, mode: "control", prepared: true, ended: true } } as const;
  const data = spendWeapon(agent, action);
  const next = readOrdemDossier(character(data), "vigilia");
  expect(next.meters).toMatchObject({pd:5, effects:[{name:"Caído"}], activePowers:[]});
  expect(() => spendWeapon(character(data), action)).toThrow(/Pavor/);
});

it("aplica Gatuno da edição certa e ignora versões incompatíveis ao reabrir", () => {
  const entry = (book: string) => ({
    id: "oficial:gatuno-" + book, name: "NEX 40% - Gatuno", section: "powers",
    kind: "Habilidade de trilha", text: "", book,
  });
  const records = [entry("Renascimento"), entry("Livro de Regras")];
  const data = character({ nex: 40, ordemDossiers: {
    arquivo: { records },
    legado: { meters: { nex: 40 }, records },
  } });
  expect(readOrdemDossier(data, "arquivo").passives[0].bonuses).toEqual({ Atletismo: 5, Crime: 5 });
  expect(readOrdemDossier(data, "legado").passives[0].bonuses).toEqual({ Atletismo: 5, Furtividade: 5 });
  expect(readOrdemDossier(data, "legado").records).toHaveLength(2);
  expect(readOrdemDossier(data, "legado").allRecords).toHaveLength(1);
  expect(readOrdemDossier(data, "vigilia").passives).toEqual([]);
});

it("retira poderes secundários quando o NEX cai abaixo do marco que os concedeu", () => {
  const name = "NEX 40% - Gatuno";
  const ficha = (nex: number) => character({
    ordemEdition: "legado", ordemDossiers: { legado: {
      meters: { nex, profile: { trail: "Guerreiro" } },
      records: [{ id: "oficial:gatuno", name, branch: "Infiltrador", section: "powers", kind: "Habilidade de trilha", book: "Renascimento", text: "" }],
      training: { 55: { power: name, trail: "Infiltrador" } },
    } },
  });
  const read = (nex: number) => readOrdemDossier(ficha(nex), "legado").passives.find(power => power.name === "Gatuno");
  expect(read(55)?.bonuses?.Furtividade).toBe(5);
  expect(read(45)).toBeUndefined();
  expect(read(55)?.bonuses?.Furtividade).toBe(5);
});

it("mantém PD de prato acima do máximo e gasta os temporários primeiro sem afetar outra edição",()=>{
  const sheet=character({pdCurrent:12,pdMax:10,optionalRules:{determinationPoints:true},
    ordemDossiers:{arquivo:{meters:{tempPD:2}},legado:{keep:0}}});
  const spent=adjustDossier(sheet,"arquivo","pd",-1);
  expect(spent).toMatchObject({pdCurrent:11,pdMax:10,ordemDossiers:{arquivo:{meters:{tempPD:1}},legado:{keep:0}}});
  expect(readOrdemDossier(character(spent),"arquivo").meters).toMatchObject({pd:11,tempPD:1});
  expect(adjustDossier(character(spent),"arquivo","pd",-3)).toMatchObject({pdCurrent:8,ordemDossiers:{arquivo:{meters:{tempPD:0}}}});
  expect(readOrdemDossier(character({pdCurrent:0}),"arquivo").meters.tempPD).toBe(0);
});

it("interlúdio grava só o saldo, libera o turno e preserva o teto original e os outros ferimentos",()=>{
  const {meters}=readOrdemDossier(character({pvCurrent:4,pvMax:20,sanCurrent:0,nex:35,
    ordemDossiers:{arquivo:{meters:{effects:[{wound:"vig"},{wound:"for"},{scene:true},{fear:"Perseguição"}]}}}}),"arquivo");
  const patch=archiveSceneFields(meters,{pv:18,san:6,lastRest:"Teste",effects:meters.effects.slice(1)});
  expect(patch).toMatchObject({pvCurrent:18,sanCurrent:6,"ordemDossiers.arquivo.meters.effortSpent":0,
    "ordemDossiers.arquivo.meters.lastRest":"Teste","ordemDossiers.arquivo.meters.effects":[{wound:"for"}]});
  expect(patch).not.toHaveProperty("pvMax");
  expect(patch).not.toHaveProperty("peCurrent");
});
