// utils/pathway-styles.ts
// Map common pathway names to the CSS class names defined in recurso-unico.css

function normalize(s?: string) {
  if (!s) return '';
  return s
    .toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/caminho\s+do\s+|caminho\s+da\s+/g, '')
    .trim();
}

export function getPathwayClassName(pathwayName?: string): string | undefined {
  if (!pathwayName) return undefined;
  const n = normalize(pathwayName);

  // Keyword-based mapping (covers many variations in the data)
  if (n.includes('acorrentad') || n.includes('tensao') || n.includes('tens') ) return 'recurso--acorrentado';
  if (n.includes('justiceir') || n.includes('justic')) return 'recurso--justiceiro';
  if (n.includes('imperador')) return 'recurso--imperador-negro';
  if (n.includes('padre') || n.includes('sacerdot')) return 'recurso--padre-vermelho';
  if (n.includes('visionar') || n.includes('visionario')) return 'recurso--visionario';
  if (n.includes('demoni') || n.includes('demonio')) return 'recurso--demonio';
  if (n.includes('gigant')) return 'recurso--gigante';
  if (n.includes('morte')) return 'recurso--morte';
  if (n.includes('trevas') || n.includes('trev')) return 'recurso--trevas';
  if (n.includes('enforc') || n.includes('enforcad')) return 'recurso--enforcado';
  // Padronizar Torre Branca para 'torre' (visual igual)
  if (n.includes('torre')) return 'recurso--torre-branca';
  if (n.includes('tirano')) return 'recurso--tirano';
  if (n.includes('sol')) return 'recurso--sol';
  if (n.includes('erro') || n.includes('bug') || n.includes('realidad')) return 'recurso--erro';
  if (n.includes('roda') && n.includes('fortuna')) return 'recurso--roda-da-fortuna';
  if (n.includes('porta')) return 'recurso--porta';
  if (n.includes('tolo') || n.includes('bobo')) return 'recurso--tolo';
  if (n.includes('eremita') || n.includes('ermit')) return 'recurso--eremita';
  if (n.includes('paragon')) return 'recurso--paragon';
  if (n.includes('mae') || n.includes('mãe')) return 'recurso--mae';
  if (n.includes('lua')) return 'recurso--lua';
  if (n.includes('abismo')) return 'recurso--abismo';
  if (n.includes('patriarca')) return 'recurso--patriarca';
  if (n.includes('devorador')) return 'recurso--devorador';

  // Fallback: create a slug-like suffix from the normalized name
  const slug = n.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (!slug) return undefined;
  return `recurso--${slug}`;
}

export default getPathwayClassName;
