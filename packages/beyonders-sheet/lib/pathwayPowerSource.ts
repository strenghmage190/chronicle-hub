import type { SkillNode } from '../styles/css/skiltreepa/skillTreeData';

const relatedSources: Readonly<Record<string, string>> = {
  'kwf-key38': 'Variante da Roda da Fortuna · versão publicada no Padre Vermelho, Livro II, p. 1183',
  'kwf-key39': 'Variante da Roda da Fortuna · versão publicada no Padre Vermelho, Livro II, p. 1183',
  'kwf-key40': 'Variante da Roda da Fortuna · versão publicada no Padre Vermelho, Livro II, p. 1184',
  'enf_key38': 'O nome também aparece no Livro Base, p. 218, para a cópia de feitiços da Porta.',
  'm4-p3-2a': 'O nome também aparece no Imperador Negro, Livro II, p. 1876, para transferir uma condição pelo vínculo.',
  'ac2-r3-3': 'O nome também aparece no Acorrentado, Livro II, p. 1726, para a proteção contra rastreamento.',
  'pa2_b1': 'O Protocolo de Rede das pp. 1292–1293 do Livro II é uma autoridade inata do Paragon sobre as mentes de uma área.',
  'pa1_b2': 'O nome também aparece no Paragon, Livro II, p. 1358, para a Angular que desfaz uma Forma Mítica.',
  'kpa-key27': 'O Renascimento Industrial, Livro II, p. 1382, reconstrói a equipe e concede exoesqueletos após um ataque letal.',
};

export function getPathwayPowerSource(power: Pick<SkillNode, 'id' | 'book' | 'legacyOnly'>): string | undefined {
  if (power.book) return `${power.book.title ?? 'Livro II'} · p. ${power.book.page}`;
  if (!power.legacyOnly) return undefined;

  const source = relatedSources[power.id];
  return source ? `Catálogo original do site · ${source}` : 'Poder legado · catálogo original do site';
}
