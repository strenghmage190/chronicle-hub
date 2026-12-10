export const BASE_PATHWAYS = [
    'CAMINHO DO TOLO', 'CAMINHO DA PORTA', 'CAMINHO DO ERRO', 'CAMINHO DO VISIONÁRIO',
    'CAMINHO DO SOL', 'CAMINHO DO TIRANO', 'CAMINHO DA TORRE BRANCA',
    'CAMINHO DO ENFORCADO', 'CAMINHO DAS TREVAS', 'CAMINHO DA MORTE',
    'CAMINHO DO GIGANTE DO CREPÚSCULO', 'CAMINHO DO DEMÔNIO',
    'CAMINHO DO PADRE VERMELHO', 'CAMINHO DO EREMITA', 'CAMINHO DO PARAGON',
    'CAMINHO DA MÃE', 'CAMINHO DA LUA', 'CAMINHO DO ABISMO',
    'CAMINHO DO ACORRENTADO', 'CAMINHO DO JUSTICEIRO', 'CAMINHO DO IMPERADOR NEGRO',
    'CAMINHO DA RODA DA FORTUNA'
];

// Mapeamento para exibição amigável
export const PATHWAY_DISPLAY_NAMES: Record<string, string> = {
    'CAMINHO DO TOLO': 'Tolo',
    'CAMINHO DA PORTA': 'Porta',
    'CAMINHO DO ERRO': 'Erro',
    'CAMINHO DO VISIONÁRIO': 'Visionário',
    'CAMINHO DO SOL': 'Sol',
    'CAMINHO DO TIRANO': 'Tirano',
    'CAMINHO DA TORRE BRANCA': 'Torre Branca',
    'CAMINHO DO ENFORCADO': 'Enforcado',
    'CAMINHO DAS TREVAS': 'Trevas',
    'CAMINHO DA MORTE': 'Morte',
    'CAMINHO DO GIGANTE DO CREPÚSCULO': 'Gigante do Crepúsculo',
    'CAMINHO DO DEMÔNIO': 'Demônio',
    'CAMINHO DO PADRE VERMELHO': 'Padre Vermelho',
    'CAMINHO DO EREMITA': 'Eremita',
    'CAMINHO DO PARAGON': 'Paragon',
    'CAMINHO DO DEVORADOR': 'Devorador',
    'CAMINHO DO PATRIARCA': 'Patriarca',
    'CAMINHO DA MÃE': 'Mãe',
    'CAMINHO DA LUA': 'Lua',
    'CAMINHO DO ABISMO': 'Abismo',
    'CAMINHO DO ACORRENTADO': 'Acorrentado',
    'CAMINHO DO JUSTICEIRO': 'Justiceiro',
    'CAMINHO DO IMPERADOR NEGRO': 'Imperador Negro',
    'CAMINHO DA RODA DA FORTUNA': 'Roda da Fortuna',
    'CAMINHO DO ÉON ETERNO': 'Éon Eterno',
    'CAMINHO DO PRIMOGÊNITO DO CAOS': 'Primogênito do Caos'
};


export function canonicalPathwayName(name: string): string {
    const token = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
    if (token === 'CAMINHO DO CACADOR' || token === 'CACADOR') return 'CAMINHO DO PADRE VERMELHO';
    return BASE_PATHWAYS.find(path => path.normalize('NFD').replace(/[\u0300-\u036f]/g, '') === token) ?? name;
}
