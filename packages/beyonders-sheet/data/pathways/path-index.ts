import { ALL_PATHS } from '../../styles/css/skiltreepa/skillTreeRegistry';
import type { Path } from '../../styles/css/skiltreepa/skillTreeData';

// A ficha usa tanto o título da árvore quanto o nome completo do caminho.
export const PATHS_BY_NAME: Record<string, Path> = Object.create(null);
for (const path of ALL_PATHS) {
  const title = path.label.toUpperCase();
  const fullName = title.replace(/^O /, 'CAMINHO DO ').replace(/^A /, 'CAMINHO DA ');
  PATHS_BY_NAME[title] = path;
  PATHS_BY_NAME[fullName] = path;
  if (path.id === 'demonio') {
    PATHS_BY_NAME['CAMINHO DO DEMÔNIO'] = path;
    PATHS_BY_NAME['CAMINHO DA DEMONIA'] = path;
  }
  if (path.id === 'padre-vermelho') {
    PATHS_BY_NAME['CAMINHO DO PADRE VERMELHO'] = path;
    PATHS_BY_NAME['CAMINHO DO CAÇADOR'] = path;
  }
}
