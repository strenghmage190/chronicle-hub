import type { calcularResultado, DadoRolado, TipoDado } from '../../../../utils/narrativeDice';

export type CategoriaDadoLivre = 'normal' | 'narrativo';
export type ResolucaoNumericaLivre = 'soma' | 'maior' | 'menor' | 'doisMaiores' | 'somaDescartaMenor';
export type ModoNarrativeRoller = 'padrao' | 'controle' | 'livre' | 'iniciativa';
export type FaseNarrativeRoller = 'setup' | 'escolha' | 'tecelao' | 'finalizado';

export interface SelecaoPool {
  nome: string;
  tipo: TipoDado;
  quantidade: number;
}

export interface DadoLivreConfig {
  tipo: string;
  qtd: number;
  categoria: CategoriaDadoLivre;
  label: string;
}

export interface ResultadoLivre {
  id: string;
  tipo: string;
  categoria: CategoriaDadoLivre;
  valorNumerico: number;
  simbolos: Array<'S' | 'C' | 'A'>;
}

export interface ResumoNumericoLivre {
  base: number;
  final: number;
  consideradosIds: string[];
  descartadosIds: string[];
  possuiDados: boolean;
}

export interface CombatenteIniciativa {
  nome: string;
  raciocinio: number;
  percepcao: number;
}

export interface CombatenteIniciativaResultado extends CombatenteIniciativa {
  iniciativaTotal: number;
  iniciativaRoll: number;
  dadosRolados: DadoRolado[];
  corrupcao: number;
}

export const DADOS_LIVRES_DISPONIVEIS: ReadonlyArray<{ tipo: string; categoria: CategoriaDadoLivre; label: string }> = [
  { tipo: 'd4', categoria: 'normal', label: 'd4' },
  { tipo: 'd6', categoria: 'normal', label: 'd6' },
  { tipo: 'd8', categoria: 'normal', label: 'd8' },
  { tipo: 'd10', categoria: 'normal', label: 'd10' },
  { tipo: 'd12', categoria: 'normal', label: 'd12' },
  { tipo: 'd20', categoria: 'normal', label: 'd20' },
  { tipo: 'd100', categoria: 'normal', label: 'd100' },
];

export const DADOS_NARRATIVOS_LIVRES: ReadonlyArray<{ tipo: TipoDado; categoria: CategoriaDadoLivre; label: string }> = [
  { tipo: 'd6', categoria: 'narrativo', label: 'Instinto d6' },
  { tipo: 'd10', categoria: 'narrativo', label: 'Razão d10' },
  { tipo: 'd12', categoria: 'narrativo', label: 'Arcano d12' },
];

export const OPCOES_RESOLUCAO_LIVRE: Array<{ valor: ResolucaoNumericaLivre; label: string }> = [
  { valor: 'soma', label: 'Somar' },
  { valor: 'maior', label: 'Maior' },
  { valor: 'menor', label: 'Menor' },
  { valor: 'doisMaiores', label: '2 Maiores' },
  { valor: 'somaDescartaMenor', label: 'Soma s/ Menor' },
];

export const calcularResumoNumericoLivre = (
  resultados: ResultadoLivre[],
  resolucao: ResolucaoNumericaLivre,
  bonusFixo: number
): ResumoNumericoLivre => {
  const resultadosNormais = resultados.filter(resultado => resultado.categoria === 'normal');

  if (resultadosNormais.length === 0) {
    return {
      base: 0,
      final: bonusFixo,
      consideradosIds: [],
      descartadosIds: [],
      possuiDados: false,
    };
  }

  if (resolucao === 'doisMaiores') {
    const ordenados = [...resultadosNormais].sort((a, b) => b.valorNumerico - a.valorNumerico);
    const considerados = ordenados.slice(0, Math.min(2, ordenados.length));
    const descartados = ordenados.slice(Math.min(2, ordenados.length));
    const base = considerados.reduce((acc, resultado) => acc + resultado.valorNumerico, 0);
    return {
      base,
      final: base + bonusFixo,
      consideradosIds: considerados.map(resultado => resultado.id),
      descartadosIds: descartados.map(resultado => resultado.id),
      possuiDados: true,
    };
  }

  if (resolucao === 'somaDescartaMenor') {
    if (resultadosNormais.length === 1) {
      return {
        base: resultadosNormais[0].valorNumerico,
        final: resultadosNormais[0].valorNumerico + bonusFixo,
        consideradosIds: [resultadosNormais[0].id],
        descartadosIds: [],
        possuiDados: true,
      };
    }

    const menor = resultadosNormais.reduce((atualMenor, resultado) =>
      resultado.valorNumerico < atualMenor.valorNumerico ? resultado : atualMenor
    );
    const descartou = { value: false };
    const considerados = resultadosNormais.filter(resultado => {
      if (!descartou.value && resultado.id === menor.id) {
        descartou.value = true;
        return false;
      }
      return true;
    });
    const base = considerados.reduce((acc, resultado) => acc + resultado.valorNumerico, 0);
    return {
      base,
      final: base + bonusFixo,
      consideradosIds: considerados.map(resultado => resultado.id),
      descartadosIds: [menor.id],
      possuiDados: true,
    };
  }

  if (resolucao === 'maior') {
    const escolhido = resultadosNormais.reduce((maior, atual) => (atual.valorNumerico > maior.valorNumerico ? atual : maior));
    return {
      base: escolhido.valorNumerico,
      final: escolhido.valorNumerico + bonusFixo,
      consideradosIds: [escolhido.id],
      descartadosIds: resultadosNormais.filter(resultado => resultado.id !== escolhido.id).map(resultado => resultado.id),
      possuiDados: true,
    };
  }

  if (resolucao === 'menor') {
    const escolhido = resultadosNormais.reduce((menor, atual) => (atual.valorNumerico < menor.valorNumerico ? atual : menor));
    return {
      base: escolhido.valorNumerico,
      final: escolhido.valorNumerico + bonusFixo,
      consideradosIds: [escolhido.id],
      descartadosIds: resultadosNormais.filter(resultado => resultado.id !== escolhido.id).map(resultado => resultado.id),
      possuiDados: true,
    };
  }

  const somaTotal = resultadosNormais.reduce((acc, resultado) => acc + resultado.valorNumerico, 0);
  return {
    base: somaTotal,
    final: somaTotal + bonusFixo,
    consideradosIds: resultadosNormais.map(resultado => resultado.id),
    descartadosIds: [],
    possuiDados: true,
  };
};

// ---------------------------------------------------------------------------
// Weaver (Tecelão) phase reducer
// ---------------------------------------------------------------------------

export interface WeaverState {
  sucessosAdicionados: number;
  corrupcaoMitigada: number;
  vantagensNarrativas: string[];
  novaVantagem: string;
  error: string;
}

export type WeaverAction =
  | { type: 'ADD_SUCCESS'; atuacaoTotal: number }
  | { type: 'MITIGATE_CORRUPTION'; atuacaoTotal: number; corrupcaoTotal: number }
  | { type: 'ADD_ADVANTAGE'; advantage: string; atuacaoTotal: number }
  | { type: 'REMOVE_ADVANTAGE'; index: number }
  | { type: 'SET_NOVA_VANTAGEM'; value: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET' };

export const WEAVER_INITIAL: WeaverState = {
  sucessosAdicionados: 0,
  corrupcaoMitigada: 0,
  vantagensNarrativas: [],
  novaVantagem: '',
  error: '',
};

/** Returns how many Atuação points the player has already committed. */
export const computeAtuacaoGasta = (state: WeaverState): number =>
  state.corrupcaoMitigada + state.sucessosAdicionados * 2 + state.vantagensNarrativas.length;

/**
 * Pure reducer for the Tecelão phase.
 * All business-rule validation lives here so it can be tested in isolation
 * without mounting any component.
 */
export function weaverReducer(state: WeaverState, action: WeaverAction): WeaverState {
  switch (action.type) {
    case 'ADD_SUCCESS': {
      const restante = action.atuacaoTotal - computeAtuacaoGasta(state);
      if (restante < 2) {
        return { ...state, error: 'Você precisa de 2 Atuações para adicionar 1 Sucesso!' };
      }
      return { ...state, sucessosAdicionados: state.sucessosAdicionados + 1, error: '' };
    }
    case 'MITIGATE_CORRUPTION': {
      if (state.corrupcaoMitigada >= action.corrupcaoTotal) {
        return { ...state, error: 'Não há mais Corrupção para mitigar!' };
      }
      const restante = action.atuacaoTotal - computeAtuacaoGasta(state);
      if (restante < 1) {
        return { ...state, error: 'Você precisa de 1 Atuação para mitigar 1 Corrupção!' };
      }
      return { ...state, corrupcaoMitigada: state.corrupcaoMitigada + 1, error: '' };
    }
    case 'ADD_ADVANTAGE': {
      if (!action.advantage.trim()) return state;
      const restante = action.atuacaoTotal - computeAtuacaoGasta(state);
      if (restante < 1) {
        return { ...state, error: 'Você precisa de 1 Atuação para criar uma vantagem!' };
      }
      return {
        ...state,
        vantagensNarrativas: [...state.vantagensNarrativas, action.advantage.trim()],
        novaVantagem: '',
        error: '',
      };
    }
    case 'REMOVE_ADVANTAGE':
      return {
        ...state,
        vantagensNarrativas: state.vantagensNarrativas.filter((_, i) => i !== action.index),
      };
    case 'SET_NOVA_VANTAGEM':
      return { ...state, novaVantagem: action.value };
    case 'CLEAR_ERROR':
      return { ...state, error: '' };
    case 'RESET':
      return WEAVER_INITIAL;
    default:
      return state;
  }
}

export type NarrativeRollResult = ReturnType<typeof calcularResultado> & {
  mode?: ModoNarrativeRoller;
  dadosRolados?: Array<DadoRolado | ResultadoLivre>;
  totalNumerico?: number;
  iniciativa?: CombatenteIniciativaResultado[];
  whisperCost?: number;
  willCost?: number;
  narrativeAdvantages?: string[];
};
