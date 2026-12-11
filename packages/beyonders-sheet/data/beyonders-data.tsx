import type { PathwayData, PoderInato } from '../types';
import { BOOK_PATHS } from './pathways/book-ii';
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

function withBookPowers(path: PathwayData, id: string): PathwayData {
    const book = BOOK_PATHS[id];
    if (!book) return path;

    const primaryRanks = new Set<string>();
    const poderesInatos = (path.poderesInatos ?? []).map((power): PoderInato => {
        const rank = String(power.seq).match(/\d+/)?.[0];
        const record = rank ? book.innates[rank] : undefined;
        if (!rank || !record || primaryRanks.has(rank) || /Maestria Arcana/i.test(power.nome)) return power;

        primaryRanks.add(rank);
        const [nome, bookPage, desc] = record;
        return {
            seq: power.seq,
            nome,
            bookPage,
            desc,
            sheetSummary: { bonus: power.bonus, burden: power.burden },
        };
    });
    for (const [rank, [nome, bookPage, desc]] of Object.entries(book.innates)) {
        if (!primaryRanks.has(rank)) poderesInatos.push({ seq: rank, nome, bookPage, desc });
    }

    const { page, ...mythic } = book.mythic;
    return { ...path, poderesInatos, formaMitica: { ...mythic, bookPage: page } };
}

export const caminhosData: PathwayData[] = [
    withBookPowers(toloData, 'fool'),
    withBookPowers(erroData, 'error'),
    withBookPowers(portaData, 'door'),
    withBookPowers(visionarioData, 'visionary'),
    withBookPowers(tiranoData, 'tyrant'),
    withBookPowers(torreBrancaData, 'white-tower'),
    withBookPowers(enforcadoData, 'hanged'),
    withBookPowers(solData, 'sun'),
    withBookPowers(demoniaData, 'demonio'),
    withBookPowers(justiceiroData, 'justiceiro'),
    withBookPowers(maeData, 'mae'),
    withBookPowers(luaData, 'lua'),
    withBookPowers(acorrentadoData, 'acorrentado'),
    withBookPowers(giganteData, 'gigante'),
    withBookPowers(abismoData, 'abismo'),
    withBookPowers(morteData, 'morte'),
    withBookPowers(imperadorNegroData, 'black-emperor'),
    withBookPowers(padreVermelhoData, 'padre-vermelho'),
    withBookPowers(paragonData, 'paragon'),
    withBookPowers(devoradorData, 'devorador'),
    withBookPowers(patriarcaData, 'patriarca'),
    withBookPowers(trevasData, 'darkness'),
    withBookPowers(eremitaData, 'eremita'),
    withBookPowers(rodaDaFortunaData, 'roda-da-fortuna'),
];

// Alias para compatibilidade
export const beyonderAbilities = caminhosData;
