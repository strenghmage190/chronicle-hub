import { describe, expect, it } from 'vitest';
import {
  calculateScaledStats, classifyByTTK, getPathwaySynergy, MUNDANE_SYNERGY,
  getPathwayAbilities, hasPathwayTree, runSimulation, runQuickSimulation,
  parseMonsterText, type SimulationConfig,
} from '../../../packages/beyonders-sheet/balance';

type Enemy = SimulationConfig['creature'];

function makeEnemy(overrides: Partial<Enemy> = {}): Enemy {
  return {
    id: 'test-enemy',
    name: 'Test Creature',
    description: 'A test creature',
    threatLevel: 'Média',
    recommendedSequence: 'Sequência 8',
    attributes: {
      forca: 4, destreza: 4, vigor: 4,
      carisma: 2, manipulacao: 2, autocontrole: 3,
      percepcao: 4, inteligencia: 3, raciocinio: 3,
      espiritualidade: 2,
    },
    espiritualidade: 2,
    healthPoints: 48,
    initiative: 4,
    defense: 5,
    absorption: 4,
    movement: 6,
    attacks: [{ name: 'Ataque', dicePool: 7, damage: '1d6', qualities: '', notes: '' }],
    abilities: [],
    vulnerabilities: [],
    weaknesses: [],
    skills: { vontade: 3, vigor: 4, percepcao: 4, inteligencia: 3, raciocinio: 3 },
    ...overrides,
  };
}

describe('Balanceamento de Beyonders', () => {
  it('escala as ameaças e classifica o tempo de combate', () => {
    expect(calculateScaledStats(8, 'soldado', 1).hp).toBe(48);
    expect(calculateScaledStats(8, 'lacaio', 1).hp).toBe(24);
    expect(calculateScaledStats(8, 'chefe', 4).hp).toBeGreaterThan(96);
    expect(classifyByTTK(3).rating).toBe('padrao');
    expect(classifyByTTK(7).rating).toBe('boss');
    expect(getPathwaySynergy(null)).toEqual(MUNDANE_SYNERGY);
    expect(getPathwaySynergy('CAMINHO DO TOLO')).not.toEqual(MUNDANE_SYNERGY);
  });

  it('resolve a árvore do Gigante pelo nome usado na ficha', () => {
    const path = 'CAMINHO DO GIGANTE DO CREPÚSCULO';
    expect(hasPathwayTree(path)).toBe(true);
    expect(getPathwayAbilities(path, 8).abilities.length).toBeGreaterThan(0);
    expect(hasPathwayTree('desconhecido')).toBe(false);
  });

  it('usa os dados da ficha da campanha no diagnóstico', () => {
    const result = runSimulation({
      creature: makeEnemy(), iterations: 4, playerSequence: 9, playerCount: 1,
      realPlayers: [{
        character: { name: 'Lia', sequence: 8, maxVitality: 37, vitality: 37, spirituality: 6 },
        attributes: { raciocinio: 4, vigor: 3 },
        habilidades: { gerais: [], investigativas: [] },
      }],
    });
    expect(result.diagnosis.playerSheet.hp).toBe(37);
    expect(result.diagnosis.groupSummary).toEqual([expect.objectContaining({ label: 'Lia' })]);
  });

  it.each(['soldado', 'lacaio', 'chefe'] as const)('simula o encontro %s', (encounterType) => {
    const stats = calculateScaledStats(8, encounterType, 2);
    const creature = makeEnemy({ healthPoints: stats.hp, defense: stats.def, absorption: stats.abs });
    const config: SimulationConfig = { creature, iterations: 12, playerCount: 2, playerSequence: 8, encounterType };
    const full = runSimulation(config);
    const quick = runQuickSimulation(creature, 2, 8, null, encounterType);
    expect(full.iterations).toBe(12);
    expect(quick.iterations).toBe(200);
    for (const result of [full, quick]) {
      expect(result.ttk.mean).toBeGreaterThan(0);
      expect(result.tpkRate).toBeGreaterThanOrEqual(0);
      expect(result.tpkRate).toBeLessThanOrEqual(100);
      expect(result.diagnosis.creatureSheet).toMatchObject({ name: creature.name, hp: stats.hp });
      expect(result.ttkDistribution.reduce((total, bucket) => total + bucket.count, 0)).toBe(result.iterations);
    }
  });
});

describe('Importador Inteligente de Ameaças', () => {
    it('deve processar e importar corretamente o exemplo prático da Aranha de Caça Negra', () => {
        const text = `# FICHA DE AMEAÇA: Aranha de Caça Negra
*Nível de Perigo: Médio (Desafio para Seq. 7)*

**Atributos:**
- **Físicos:** Força 4, Destreza 6, Vigor 3
- **Mentais:** Inteligência 2, Percepção 6, Raciocínio 3
- **Espiritualidade:** 1
- **Vitalidade:** 70 PV
- **Defesa:** 4 (Guarda Dinâmica) | **Absorção:** 6 (Carapaça de Vigor)

**Habilidades e Poderes:**
- **Olhos Compostos (Passivo):** Vê em 360 graus; não pode ser flanqueada ou surpreendida.
- **Teia Estratégica (Reação):** Ao tentar escapar/investir, dispara teia; Força DT4 ou imobilizado 1 turno.
- **Mordida Paralisante (Ação Principal):** Ataque de mordida paralisante.
  - *Ataque:* 10 dados (Destreza + Briga)
  - *Dano:* 1d8 + Veneno
  - *Efeito:* Se causar dano, Vigor DT3 ou ficar Lento.`;

        const parsed = parseMonsterText(text);

        expect(parsed.name).toBe('Aranha de Caça Negra');
        expect(parsed.threatLevel).toBe('Média');
        expect(parsed.recommendedSequence).toBe('Sequência 7');
        
        // Atributos
        expect(parsed.attributes.forca).toBe(4);
        expect(parsed.attributes.destreza).toBe(6);
        expect(parsed.attributes.vigor).toBe(3);
        expect(parsed.attributes.inteligencia).toBe(2);
        expect(parsed.attributes.percepcao).toBe(6);
        expect(parsed.attributes.raciocinio).toBe(3);
        expect(parsed.attributes.espiritualidade).toBe(1);

        // Combate
        expect(parsed.healthPoints).toBe(70);
        expect(parsed.defense).toBe(4);
        expect(parsed.defenseBreakdown).toBe('Guarda Dinâmica');
        expect(parsed.absorption).toBe(6);
        expect(parsed.absorptionBreakdown).toBe('Carapaça de Vigor');

        // Habilidades
        expect(parsed.abilities).toHaveLength(2); // Olhos Compostos e Teia Estratégica são marcados como habilidades
        expect(parsed.abilities[0].name).toBe('Olhos Compostos');
        expect(parsed.abilities[0].actionType).toBe('Passivo');
        expect(parsed.abilities[0].description).toBe('Vê em 360 graus; não pode ser flanqueada ou surpreendida.');

        expect(parsed.abilities[1].name).toBe('Teia Estratégica');
        expect(parsed.abilities[1].actionType).toBe('Reação');
        
        // Ataques
        expect(parsed.attacks).toHaveLength(1);
        expect(parsed.attacks[0].name).toBe('Mordida Paralisante');
        expect(parsed.attacks[0].dicePool).toBe(10);
        expect(parsed.attacks[0].damage).toBe('1d8 + Veneno');
    });
});
