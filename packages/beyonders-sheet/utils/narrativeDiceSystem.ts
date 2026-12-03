/* ==============================================
   BEYONDERS - Sistema de Dados Narrativos
   Baseado nas regras de Lord of the Mysteries
   ============================================== */

export const TIPO_DADO = {
    INSTINTO: 'd6',
    RAZAO: 'd10',
    ARCANO: 'd12'
} as const;

export type TipoDado = typeof TIPO_DADO[keyof typeof TIPO_DADO];

export const RESULTADOS = {
    VAZIO: 'null',
    SUCESSO: 'S',
    CORRUPCAO: 'C',
    ATUACAO: 'A'
} as const;

export type Resultado = typeof RESULTADOS[keyof typeof RESULTADOS];

export interface DadoRolado {
    id: string;
    valorNumerico: number;
    simbolos: Resultado[];
    tipo: TipoDado;
    selecionado: boolean;
    custoCorrupcao: boolean; // Se foi selecionado além do limite gratuito
    selecaoTipo?: 'gratis' | 'custo';
    erro?: boolean;
    pulsing?: boolean;
}

export interface ResultadoFinal {
    sucessos: number;
    corrupcao: number;
    atuacao: number;
    dadosSelecionados: DadoRolado[];
    totalRolledCorruption?: number;
    lutarSangrando?: boolean;
    // Modificadores aplicados pelo jogador (gasto de Atuação)
    sucessosExtra?: number;
    corrupcaoMitigada?: number;
    atuacaoGasta?: number;
    narrativeAdvantages?: string[];
    usedPower?: boolean;
    powerCost?: number;
    whisperCost?: number;
    willCost?: number;
    // Dados de dano (FPS)
    damageTotal?: number;
    damageDiceRolls?: number[];
    finalDamageFormula?: string;
}

/**
 * Escala de Passos de Dano (FPS)
 */
export const FPS_SCALE = [
    'd3', 'd4', 'd6', 'd8', 'd10', 'd12',
    '2d6', '2d8', '2d10', '2d12',
    '3d6', '3d8', '3d10', '3d12',
    '4d10', '4d12',
    '5d10', '5d12'
];

/**
 * Sobe degraus na escala de FPS
 */
export function getFormulaStep(base: string, steps: number): string {
    if (steps <= 0) return base;

    // Remove espaços e separa bônus fixo (ex: d10+2 -> base: d10, bonus: 2)
    const clean = base.replace(/\s+/g, '');
    const match = clean.match(/(\d*d\d+)([+-]\d+)?/i);

    if (!match) return base;

    let [_, dicePart, bonusPart = ''] = match;
    if (!dicePart.startsWith('d') && !/^\d+d/.test(dicePart)) dicePart = 'd' + dicePart;
    if (dicePart.startsWith('d')) dicePart = '1' + dicePart;

    // Achar o índice na escala
    let currentIndex = FPS_SCALE.indexOf(dicePart.toLowerCase());
    if (currentIndex === -1) {
        // Tenta normalizar d6 para 1d6 se não achou
        currentIndex = FPS_SCALE.indexOf(dicePart.replace('1d', 'd').toLowerCase());
    }

    if (currentIndex === -1) return base; // Não achou na escala

    const newIndex = Math.min(currentIndex + steps, FPS_SCALE.length - 1);
    return FPS_SCALE[newIndex] + bonusPart;
}

/**
 * Rola uma fórmula de dados numérica complexa (ex: "(1d4+1) + (1d8)", "2d6+2", "d8+1")
 */
export function rollFormula(formula: string): { total: number, rolls: number[] } {
    if (!formula || !formula.trim()) {
        return { total: 0, rolls: [] };
    }

    const rolls: number[] = [];

    // Normaliza shorthand: "d8" -> "1d8", "+ d6" -> "+ 1d6"
    const normalized = formula.replace(/(^|[^0-9a-zA-Z])d(\d+)/gi, '$11d$2');

    // Substitui cada termo de dado (ex: 1d4, 1d8) pela soma rolada
    const diceRegex = /(\d+)d(\d+)/gi;
    const formulaEvaluated = normalized.replace(diceRegex, (_, qtdStr, facesStr) => {
        const qtd = parseInt(qtdStr, 10);
        const faces = parseInt(facesStr, 10);
        let sum = 0;
        for (let i = 0; i < qtd; i++) {
            const val = Math.floor(Math.random() * faces) + 1;
            rolls.push(val);
            sum += val;
        }
        return sum.toString();
    });

    let total = 0;
    try {
        const sanitized = formulaEvaluated.replace(/[^0-9+\-*/().]/g, '');
        if (sanitized) {
            total = Function(`"use strict"; return (${sanitized})`)();
        }
    } catch {
        total = rolls.reduce((a, b) => a + b, 0);
    }

    return { total: Math.max(0, Math.round(total)), rolls };
}

export function narrativeFaceSymbols(tipo: TipoDado, valor: number): Resultado[] {
    let faces: Resultado[] = [];

    // Lógica para D6 (Instinto)
    if (tipo === 'd6') {
        if (valor >= 3 && valor <= 4) faces = [RESULTADOS.CORRUPCAO];
        else if (valor === 5) faces = [RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 6) faces = [RESULTADOS.SUCESSO];
        else faces = [RESULTADOS.VAZIO]; // 1-2
    }
    // Lógica para D10 (Razão)
    else if (tipo === 'd10') {
        if (valor >= 3 && valor <= 4) faces = [RESULTADOS.CORRUPCAO];
        else if (valor === 5) faces = [RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 6) faces = [RESULTADOS.SUCESSO];
        else if (valor === 7) faces = [RESULTADOS.SUCESSO, RESULTADOS.SUCESSO];
        else if (valor === 8) faces = [RESULTADOS.SUCESSO, RESULTADOS.ATUACAO];
        else if (valor === 9) faces = [RESULTADOS.SUCESSO, RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 10) faces = [RESULTADOS.SUCESSO, RESULTADOS.SUCESSO, RESULTADOS.CORRUPCAO];
        else faces = [RESULTADOS.VAZIO]; // 1-2
    }
    // Lógica para D12 (Arcano)
    else if (tipo === 'd12') {
        if (valor >= 3 && valor <= 4) faces = [RESULTADOS.CORRUPCAO];
        else if (valor === 5) faces = [RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 6) faces = [RESULTADOS.SUCESSO];
        else if (valor === 7) faces = [RESULTADOS.SUCESSO, RESULTADOS.SUCESSO];
        else if (valor === 8) faces = [RESULTADOS.SUCESSO, RESULTADOS.ATUACAO];
        else if (valor === 9) faces = [RESULTADOS.SUCESSO, RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 10) faces = [RESULTADOS.SUCESSO, RESULTADOS.SUCESSO, RESULTADOS.CORRUPCAO];
        else if (valor === 11) faces = [RESULTADOS.SUCESSO, RESULTADOS.ATUACAO, RESULTADOS.ATUACAO, RESULTADOS.ATUACAO, RESULTADOS.CORRUPCAO];
        else if (valor === 12) faces = [RESULTADOS.CORRUPCAO, RESULTADOS.CORRUPCAO]; // Catástrofe
        else faces = [RESULTADOS.VAZIO]; // 1-2
    }

    return faces;
}

/**
 * Rola um único dado e retorna seu resultado com símbolos
 */
export function rolarUmDado(tipo: TipoDado, id: string, rng = Math.random): DadoRolado {
    const maxValue = tipo === 'd12' ? 12 : tipo === 'd10' ? 10 : 6;
    const valor = Math.floor(rng() * maxValue) + 1;
    return {
        id,
        valorNumerico: valor,
        simbolos: narrativeFaceSymbols(tipo, valor),
        tipo,
        selecionado: false,
        custoCorrupcao: false
    };
}

/**
 * Rola múltiplos dados de um tipo
 */
export function rolarDados(tipo: TipoDado, quantidade: number): DadoRolado[] {
    return Array.from({ length: quantidade }, (_, i) =>
        rolarUmDado(tipo, `${tipo}-${Date.now()}-${i}`)
    );
}

export function rollBeyondersPool(d6: number, d10: number, d12: number): DadoRolado[] {
    return [...rolarDados('d6', d6), ...rolarDados('d10', d10), ...rolarDados('d12', d12)];
}

/**
 * Calcula quantos dados podem ser mantidos gratuitamente baseado na Sequência
 */
export function calcularDadosGratuitos(sequence: number): number {
    // Seq 9-8: Novato → 1 dado gratuito
    // Seq 7-6: Adepto → 2 dados gratuitos
    // Seq 5-4: Mestre (Semideus) → 3 dados gratuitos
    // Seq 3-2: Santo (Anjo) → 4 dados gratuitos
    // Seq 1: Rei dos Anjos → 5 dados gratuitos
    if (sequence >= 8) return 1;
    if (sequence >= 6) return 2;
    if (sequence >= 4) return 3;
    if (sequence >= 2) return 4;
    if (sequence >= 1) return 5;
    return 1; // Fallback
}

/**
 * Retorna um nome descritivo de "Maestria" baseado na Sequência.
 */
export function obterNomeMaestria(sequence: number): string {
    if (sequence >= 8) return 'Novato';
    if (sequence >= 6) return 'Adepto';
    if (sequence >= 4) return 'Mestre';
    if (sequence >= 2) return 'Santo';
    if (sequence >= 1) return 'Rei dos Anjos';
    return 'Desconhecido';
}

/**
 * Valida se um dado pode ser selecionado (regra: dados extras só com corrupção)
 */
export function podeSelecionar(
    dado: DadoRolado,
    dadosSelecionados: DadoRolado[],
    limiteGratuito: number
): { pode: boolean; motivo?: string; custoCorrupcao: boolean } {
    // Se o dado já está selecionado, pode desselecionar
    if (dado.selecionado) {
        return { pode: true, custoCorrupcao: false };
    }

    const totalSelecionados = dadosSelecionados.filter(d => d.selecionado).length;
    // Dentro do limite gratuito
    if (totalSelecionados < limiteGratuito) {
        return { pode: true, custoCorrupcao: false };
    }

    // Além do limite: precisa ter corrupção no dado
    const temCorrupcao = dado.simbolos.includes(RESULTADOS.CORRUPCAO);
    if (!temCorrupcao) {
        return {
            pode: false,
            motivo: 'Para manter dados extras, você deve aceitar um resultado com Corrupção! 👁️',
            custoCorrupcao: false
        };
    }

    return { pode: true, custoCorrupcao: true };
}

/**
 * Alterna a seleção de um dado aplicando regras de maestria/custo de corrupção.
 * Retorna um objeto com `novoDados` e, em caso de erro, a mensagem em `erro`.
 */
export function selecionarDado(
    dados: DadoRolado[],
    dadoId: string,
    limiteGratuito: number
): { novoDados?: DadoRolado[]; erro?: string; dadoCorrupcaoPareado?: string } {
    const idx = dados.findIndex(d => d.id === dadoId);
    if (idx === -1) return { erro: 'Dado não encontrado.' };

    const alvo = dados[idx];
    const validacao = podeSelecionar(alvo, dados, limiteGratuito);
    if (!validacao.pode) return { erro: validacao.motivo };

    // Clona o array para imutabilidade
    const novo = dados.map(d => ({ ...d }));

    const normalizarTiposSelecao = (arr: DadoRolado[]) => {
        const selecionados = arr.filter(d => d.selecionado);
        const extrasNecessarios = Math.max(0, selecionados.length - limiteGratuito);

        // limpa flags primeiro
        arr.forEach((d) => {
            if (!d.selecionado) {
                d.custoCorrupcao = false;
                d.selecaoTipo = undefined;
                return;
            }
            d.custoCorrupcao = false;
            d.selecaoTipo = 'gratis';
        });

        if (extrasNecessarios <= 0) return;

        // escolhe dados com Corrupcao para pagar custo
        const candidatos = arr.filter(d => d.selecionado && d.simbolos.includes(RESULTADOS.CORRUPCAO));
        for (let i = 0; i < Math.min(extrasNecessarios, candidatos.length); i++) {
            candidatos[i].custoCorrupcao = true;
            candidatos[i].selecaoTipo = 'custo';
        }
    };

    // Se já estava selecionado, desseleciona
    if (alvo.selecionado) {
        novo[idx].selecionado = false;
        novo[idx].custoCorrupcao = false;
        novo[idx].selecaoTipo = undefined;
        normalizarTiposSelecao(novo);
        return { novoDados: novo };
    }

    // Selecionando agora
    const totalSelecionados = novo.filter(d => d.selecionado).length;
    if (totalSelecionados < limiteGratuito) {
        novo[idx].selecionado = true;
        novo[idx].custoCorrupcao = false;
        novo[idx].selecaoTipo = 'gratis';
        normalizarTiposSelecao(novo);
        return { novoDados: novo };
    }

    // Além do limite: só se o dado tiver Corrupção (já validado em podeSelecionar)
    novo[idx].selecionado = true;
    novo[idx].custoCorrupcao = true;
    novo[idx].selecaoTipo = 'custo';
    normalizarTiposSelecao(novo);

    // Marca para feedback visual se este dado tem corrupção
    const temCorrupcao = novo[idx].simbolos.includes(RESULTADOS.CORRUPCAO);
    if (temCorrupcao) {
        return { novoDados: novo, dadoCorrupcaoPareado: novo[idx].id };
    }

    return { novoDados: novo };
}

/**
 * Calcula o resultado final dos dados selecionados
 */
export function calcularResultado(dados: DadoRolado[]): ResultadoFinal {
    const dadosSelecionados = dados.filter(d => d.selecionado);

    let sucessos = 0;
    let corrupcao = 0;
    let atuacao = 0;

    dadosSelecionados.forEach(dado => {
        dado.simbolos.forEach(simbolo => {
            if (simbolo === RESULTADOS.SUCESSO) sucessos++;
            else if (simbolo === RESULTADOS.CORRUPCAO) corrupcao++;
            else if (simbolo === RESULTADOS.ATUACAO) atuacao++;
        });
    });

    return {
        sucessos,
        corrupcao,
        atuacao,
        dadosSelecionados
    };
}

/**
 * Gera log formatado do resultado
 */
export function gerarLogResultado(
    nomePersonagem: string,
    nomeAcao: string,
    resultado: ResultadoFinal
): string {
    const { sucessos, corrupcao, atuacao } = resultado;

    let log = `🎲 ${nomePersonagem} testou ${nomeAcao}:\n`;
    log += `✦ ${sucessos} Sucesso${sucessos !== 1 ? 's' : ''}`;

    if (corrupcao > 0) {
        log += ` | 👁️ ${corrupcao} Corrupção`;
    }

    if (atuacao > 0) {
        log += ` | 🎭 ${atuacao} Atuação`;
    }

    return log;
}
