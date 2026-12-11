import { describe, expect, it } from 'vitest';
import PATHWAYS_DATA from '../../../packages/beyonders-sheet/data/pathways';
import { BOOK_PATHS, getBookPowerReceipt, preserveOwnedBookPowerIds, resolveBookPowerId, resolveBookPowerIds } from '../../../packages/beyonders-sheet/data/pathways/book-ii';
import { createBeyondersAgent } from '../../../packages/beyonders-sheet/model';
import { potionTransition } from '../../../packages/beyonders-sheet/lib/potionRitual';
import { getPathwayPowerSource } from '../../../packages/beyonders-sheet/lib/pathwayPowerSource';
import { getPathwayNodeCost, canClaimFreePathwayNode } from '../../../packages/beyonders-sheet/lib/pathwayRules';
import { ALL_PATHS, getPathwayBaseNodes } from '../../../packages/beyonders-sheet/styles/css/skiltreepa/skillTreeRegistry';

const bookPaths = ALL_PATHS.filter(path => BOOK_PATHS[path.id]);

describe('Poderes do Livro II', () => {
  it('cobre os 22 Caminhos e mantém as Bênçãos fora do catálogo do Livro II', () => {
    expect(bookPaths).toHaveLength(22);
    expect(ALL_PATHS.filter(path => !BOOK_PATHS[path.id]).map(path => path.id).sort())
      .toEqual(['devorador', 'patriarca']);
  });

  it.each(bookPaths.map(path => [path.id, path] as const))('resolve cada poder e suas ligações em %s', (_, path) => {
    const book = BOOK_PATHS[path.id]!;
    expect(path.sequences.map(sequence => sequence.seqNum).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(Object.keys(book.innates)).toHaveLength(9);
    expect(book.mythic.poderes.length).toBeGreaterThanOrEqual(3);

    const powers = [...path.sequences.flatMap(sequence => sequence.nodes), ...path.keystones];
    const byId = new Map(powers.map(power => [power.id, power]));
    expect(byId.size).toBe(powers.length);

    for (const sequence of path.sequences) {
      const core = sequence.nodes.find(node => node.tier === 'core')!;
      expect(core.book).toMatchObject({ sequence: sequence.seqNum });
      expect(sequence.nodes.some(node => node.tier === 'base' && !node.legacyOnly)).toBe(true);
    }

    for (const record of book.powers) {
      const power = byId.get(record.id)!;
      expect(power.label, record.id).toBe(record.label);
      expect(power.legacyOnly).toBeUndefined();
      expect(power.book).toMatchObject({ page: record.page, sequence: record.sequence });
      expect(record.page).toBeGreaterThan(25);
      expect(record.description.length).toBeGreaterThan(10);
      expect(power.description).toBe(record.description);
      expect(power.cost).toBe(getPathwayNodeCost(record.sequence, record.tier));
      if (record.tier === 'support') {
        const parent = byId.get(power.requires[0]);
        expect(parent?.book?.sequence).toBe(record.sequence);
        expect(parent).toMatchObject({ tier: 'base' });
      }
      for (const required of power.requires) {
        expect(byId.has(required), `${power.id} → ${required}`).toBe(true);
      }
    }
  });

  it('atualiza o Tolo pelos IDs salvos com teste, condição, alcance e manutenção do Livro II', () => {
    const rank = bookPaths.find(path => path.id === 'fool')!.sequences.find(sequence => sequence.seqNum === 9)!;
    const vision = rank.nodes.find(node => node.id === 'fool_9_b3')!;
    const aura = rank.nodes.find(node => node.id === 'fool_9_s5')!;
    expect(vision.book).toMatchObject({ peCost: 1, page: 38 });
    expect(vision.description).toMatch(/1 PE por rodada \(sustentado\).*raio de 15 metros/s);
    expect(aura.requires).toEqual([vision.id]);
    expect(aura.description).toMatch(/Enquanto a Visão estiver ativa.*Inteligência \+ Psicologia/s);
    expect(PATHWAYS_DATA['CAMINHO DO TOLO'].poderesInatos?.find(power => Number(power.seq) === 9)?.desc)
      .toContain('Vontade (DT 1)');
    expect(PATHWAYS_DATA['CAMINHO DO TOLO'].formaMitica?.poderes.map(power => power.nome))
      .toContain('Adulterar Memória - Seq. 3');
  });

  it('mantém o resumo de Bônus e Fardo do Sábio disponível junto à descrição do Livro II', () => {
    const savant = PATHWAYS_DATA['CAMINHO DO PARAGON'].poderesInatos?.find(power => power.seq === '9');
    expect(savant).toMatchObject({
      nome: 'Sábio (Savant)',
      bookPage: 1290,
      sheetSummary: {
        bonus: expect.stringContaining('Leitura de Estrutura'),
        burden: expect.stringContaining('Paralisia Analítica'),
      },
    });
    expect(savant?.desc).toBe(BOOK_PATHS.paragon?.innates['9'][2]);
    expect(savant?.bonus).toBeUndefined();
    expect(savant?.burden).toBeUndefined();
  });

  it('resolve as 90 correspondências manuais sem duplicar compras nem perder o recibo de PA', () => {
    const recovered = bookPaths.flatMap(path => [
      ...BOOK_PATHS[path.id]!.powers.flatMap(power => power.legacyIds ?? []),
      ...['tor_1_s24', 'dem_8_b1_2_e1', 'h5-r1-3'].filter(id =>
        BOOK_PATHS[path.id]!.powers.some(power => power.id === id),
      ),
    ]);
    expect(new Set(recovered).size).toBe(90);
    const unmatched = bookPaths.flatMap(path => [
      ...path.sequences.flatMap(sequence => sequence.nodes),
      ...path.keystones,
    ]).filter(power => power.legacyOnly);
    expect(unmatched).toHaveLength(154);

    const jetId = resolveBookPowerId('tir_7_b3');
    expect(jetId).not.toBe('tir_7_b3');
    expect([...resolveBookPowerIds(['tir_7_b3', jetId, 'ab4-r1-2'])]).toEqual([jetId, 'ab4-r1-2']);
    expect(getBookPowerReceipt(jetId, { tir_7_b3: 14 })).toBe(14);
    expect(getBookPowerReceipt(jetId, { tir_7_b3: 14, [jetId]: 0 })).toBe(0);
    const tyrant = bookPaths.find(path => path.id === 'tyrant')!;
    const seq7 = tyrant.sequences.find(sequence => sequence.seqNum === 7)!;
    expect(seq7.nodes.find(node => node.id === jetId)?.description).toMatch(/Força \+ Esportes.*2d8.*3 metros/s);
    expect(seq7.nodes.find(node => node.id === resolveBookPowerId('tir_7_s5'))?.requires).toEqual([jetId]);
  });

  it('recupera o título da Angular da Morte e mantém suas duas ligações do Livro II', () => {
    const death = bookPaths.find(path => path.id === 'morte')!;
    const throne = death.keystones.find(keystone => keystone.id === resolveBookPowerId('mor_key12'))!;
    expect(throne.label).toContain('O COMANDO DO IMPERADOR PÁLIDO');
    expect(throne.book).toMatchObject({ sequence: 6, page: 869 });
    expect(throne.requires).toContain(resolveBookPowerId('mor_6_b2'));

    const father = bookPaths.find(path => path.id === 'padre-vermelho')!;
    const rank5 = father.sequences.find(sequence => sequence.seqNum === 5)!;
    expect(rank5.nodes.find(node => node.id === 'h5-r1-3a')?.requires).toEqual(['h5-r1-3']);
    expect(rank5.nodes.find(node => node.id === 'h5-r1-3')?.description).toContain('dano triplicado');
  });

  it('aceita o ID salvo no próximo ritual sem conceder o mesmo nodo novamente', () => {
    const oldId = 'tir_7_b3';
    const pathway = 'CAMINHO DO TIRANO';
    const agent = createBeyondersAgent('Marta', 'Mesa') as { character: Record<string, unknown> };
    const character = { ...agent.character, pathway, isMundane: false, sequence: 8 };
    const next = potionTransition({ ...agent, character }, pathway, {}, oldId)!;
    expect(next.freeNode?.id).toBe(resolveBookPowerId(oldId));
    expect(next.patch.character.skillTreeUnlocked).toEqual([resolveBookPowerId(oldId)]);

    const saved = { ...agent, character: { ...character, skillTreeUnlocked: [oldId] } };
    const duplicate = potionTransition(saved, pathway, {}, oldId)!;
    expect(duplicate.patch.character.skillTreeUnlocked).toEqual([oldId]);
    expect(duplicate.patch.character.skillTreeFreeUnlockedIds ?? []).toHaveLength(0);
  });

  it('atribui as três variantes da Roda à fonte do Padre Vermelho sem compartilhar compras', () => {
    const roda = bookPaths.find(path => path.id === 'roda-da-fortuna')!;
    const padre = bookPaths.find(path => path.id === 'padre-vermelho')!;
    const pairs = [
      ['kwf-key38', 'kh-key28', 1183],
      ['kwf-key39', 'kh-key29', 1183],
      ['kwf-key40', 'kh-key30', 1184],
    ] as const;
    for (const [oldId, publishedId, page] of pairs) {
      const variant = roda.keystones.find(power => power.id === oldId)!;
      const original = padre.keystones.find(power => power.id === publishedId)!;
      expect(variant.legacyOnly).toBe(true);
      expect(resolveBookPowerId(oldId)).toBe(oldId);
      expect(getPathwayPowerSource(variant)).toContain(`Padre Vermelho, Livro II, p. ${page}`);
      expect(getPathwayPowerSource(original)).toBe(`Livro II · p. ${page}`);
    }
    expect(roda.keystones.find(power => power.id === 'kwf-key39')?.description).toContain('Serpente Mítica');
    expect(padre.keystones.find(power => power.id === 'kh-key29')?.description).toContain('Gigante da Calamidade');
  });

  it('atualiza as Angulares do Acorrentado e Enforcado e conserva os valores antigos sem recibo', () => {
    const pairs = [
      ['acorrentado', 'kac2-k6', 'kac3-k2', 1741, 50, 'Tensão zera'],
      ['hanged', 'enf_key42', 'enf_key36', 728, 65, '50%'],
    ] as const;
    for (const [pathId, oldId, bookId, page, cost, effect] of pairs) {
      const path = bookPaths.find(entry => entry.id === pathId)!;
      const power = path.keystones.find(entry => entry.id === bookId)!;
      const acquired = resolveBookPowerIds([oldId]);
      expect(acquired.has(bookId)).toBe(true);
      expect(path.keystones.some(entry => entry.id === oldId)).toBe(false);
      expect(power.book).toMatchObject({ page, legacyCosts: { [oldId]: cost } });
      expect(power.description).toContain(effect);
      expect(preserveOwnedBookPowerIds([...acquired, 'nova-compra'], [oldId]))
        .toEqual([oldId, 'nova-compra']);
      expect(preserveOwnedBookPowerIds([], [oldId])).toEqual([]);
    }
  });

  it('preserva os identificadores legados ao vedar novas compras de nodos sem correspondência', () => {
    const path = bookPaths.find(entry => entry.id === 'paragon')!;
    const sequence = path.sequences.find(entry => entry.nodes.some(node => node.legacyOnly && node.tier === 'base'))!;
    const oldNode = sequence.nodes.find(node => node.legacyOnly && node.tier === 'base')!;
    expect(oldNode.legacyCost).toBeDefined();
    expect(getPathwayBaseNodes(path.id, sequence.seqNum)).not.toContainEqual(oldNode);
    expect(canClaimFreePathwayNode(oldNode, sequence, sequence.seqNum, new Set(), new Set(oldNode.requires))).toBe(false);
  });
});
