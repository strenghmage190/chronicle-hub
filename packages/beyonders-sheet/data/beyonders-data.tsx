import { PathwayData } from '../types';
import { toloData } from './pathways/tolo';
import { erroData } from './pathways/erro';
import { portaData } from './pathways/porta';
import { visionarioData } from './pathways/visionario';
import { tiranoData } from './pathways/tirano';
import { torreBrancaData } from './pathways/torre-branca';
import { enforcadoData } from './pathways/enforcado';
import { solData } from './pathways/sol';
import { demoniaData } from './pathways/demonia';
import { justiceiroData } from './pathways/justiceiro';
import { maeData } from './pathways/mae';
import { luaData } from './pathways/lua';
import { acorrentadoData } from './pathways/acorrentado';
import { giganteData } from './pathways/gigante';
import { abismoData } from './pathways/abismo';
import { morteData } from './pathways/morte';
import { imperadorNegroData } from './pathways/imperador-negro';
import { padreVermelhoData } from './pathways/padre-vermelho';
import { paragonData } from './pathways/paragon';
import { devoradorData } from './pathways/devorador';
import { patriarcaData } from './pathways/patriarca';
import { trevasData } from './pathways/trevas';
import { eremitaData } from './pathways/eremita';
import { rodaDaFortunaData } from './pathways/roda-da-fortuna';

export const caminhosData: PathwayData[] = [
    toloData,
    erroData,
    portaData,
    visionarioData,
    tiranoData,
    torreBrancaData,
    enforcadoData,
    solData,
    demoniaData,
    justiceiroData,
    maeData,
    luaData,
    acorrentadoData,
    giganteData,
    abismoData,
    morteData,
    imperadorNegroData,
    padreVermelhoData,
    paragonData,
    devoradorData,
    patriarcaData,
    trevasData,
    eremitaData,
    rodaDaFortunaData,
];

// Alias para compatibilidade
export const beyonderAbilities = caminhosData;
