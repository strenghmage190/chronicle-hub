import type { PathwayData } from '../../types';
import { caminhosData } from '../beyonders-data';

export const PATHWAYS_DATA: Record<string, PathwayData> = Object.fromEntries(
  caminhosData.map(pathway => [pathway.pathway, pathway]),
);
PATHWAYS_DATA['CAMINHO DO CAÇADOR'] = PATHWAYS_DATA['CAMINHO DO PADRE VERMELHO'];

export default PATHWAYS_DATA;
