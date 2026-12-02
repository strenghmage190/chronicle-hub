/* ==============================================
   BEYONDERS - Adaptador para Sistema de Dados Narrativos
   Converte rolagens antigas para o novo sistema
   ============================================== */

import {
    rolarDados,
    calcularDadosGratuitos,
    calcularResultado,
    DadoRolado,
    ResultadoFinal,
    TIPO_DADO
} from './narrativeDice';

/**
 * Interface compatível com o sistema antigo
 */
export interface RollResult {
    rolls: number[];
    successes: number;
    corrupcao?: number;
    atuacao?: number;
}

/**
 * Rola dados no sistema narrativo e retorna em formato compatível com o sistema antigo
 * @param attributeValue Valor do atributo (d6)
 * @param skillValue Valor da perícia (d10 ou d12)
 * @param sequence Sequência do personagem (para dados gratuitos)
 * @param usePower Se está usando poder místico (d10 -> d12)
 * @returns Resultado compatível com sistema antigo
 */
export function rollNarrativeDice(
    attributeValue: number,
    skillValue: number,
    sequence: number = 9,
    usePower: boolean = false
): RollResult & { dadosDetalhados: DadoRolado[]; resultado: ResultadoFinal } {
    // Rola dados de atributo (d6 - Instinto)
    const dadosAtributo = rolarDados(TIPO_DADO.INSTINTO, attributeValue);

    // Rola dados de perícia (d10 - Razão ou d12 - Arcano)
    const tipoPericia = usePower ? TIPO_DADO.ARCANO : TIPO_DADO.RAZAO;
    const dadosPericia = rolarDados(tipoPericia, skillValue);

    const todosDados = [...dadosAtributo, ...dadosPericia];
    const limiteGratuito = calcularDadosGratuitos(sequence);

    // Seleciona automaticamente os melhores dados até o limite gratuito
    const dadosSelecionados = selecionarMelhoresDados(todosDados, limiteGratuito);

    // Calcula resultado
    const resultado = calcularResultado(dadosSelecionados);

    // Converte para formato antigo (apenas os valores numéricos)
    const rolls = dadosSelecionados.map(d => d.valorNumerico);

    return {
        rolls,
        successes: resultado.sucessos,
        corrupcao: resultado.corrupcao,
        atuacao: resultado.atuacao,
        dadosDetalhados: dadosSelecionados,
        resultado
    };
}

/**
 * Seleciona automaticamente os melhores dados até o limite gratuito
 * Prioriza dados com mais sucessos
 */
function selecionarMelhoresDados(dados: DadoRolado[], limite: number): DadoRolado[] {
    // Ordena dados por prioridade:
    // 1. Dados com sucesso (mais sucessos primeiro)
    // 2. Dados com atuação
    // 3. Dados vazios
    // 4. Dados apenas com corrupção (evitar)
    const dadosOrdenados = [...dados].sort((a, b) => {
        const scoreA = calcularScoreDado(a);
        const scoreB = calcularScoreDado(b);
        return scoreB - scoreA;
    });

    // Seleciona os N melhores dados
    const selecionados = dadosOrdenados.slice(0, limite);

    // Marca como selecionados
    return dados.map(d => ({
        ...d,
        selecionado: selecionados.some(s => s.id === d.id),
        custoCorrupcao: false
    }));
}

/**
 * Calcula score de um dado para ordenação (maior = melhor)
 */
function calcularScoreDado(dado: DadoRolado): number {
    let score = 0;

    // Conta sucessos (muito valioso)
    const sucessos = dado.simbolos.filter(s => s === 'S').length;
    score += sucessos * 100;

    // Conta atuações (valioso)
    const atuacoes = dado.simbolos.filter(s => s === 'A').length;
    score += atuacoes * 10;

    // Penaliza corrupção
    const corrupcoes = dado.simbolos.filter(s => s === 'C').length;
    score -= corrupcoes * 5;

    // Penaliza vazios
    const vazios = dado.simbolos.filter(s => s === 'null').length;
    if (vazios === dado.simbolos.length) {
        score -= 50; // Dado completamente vazio
    }

    return score;
}

/**
 * Wrapper para manter compatibilidade com rollDice antigo
 * Usa valores padrão razoáveis
 */
export function rollDiceCompat(pool: number, difficulty: number = 6): RollResult {
    // Divide pool entre atributo e perícia (aproximação)
    const attributeValue = Math.min(Math.floor(pool / 2), 5);
    const skillValue = pool - attributeValue;

    const result = rollNarrativeDice(attributeValue, skillValue, 9, false);

    return {
        rolls: result.rolls,
        successes: result.successes,
        corrupcao: result.corrupcao,
        atuacao: result.atuacao
    };
}

/**
 * Gera log de resultado para exibir ao usuário
 */
export function gerarLogNarrativo(
    actionName: string,
    attributeValue: number,
    skillValue: number,
    resultado: ResultadoFinal,
    usePower: boolean = false
): string {
    const tipoDados = usePower ? 'd12 (Arcano)' : 'd10 (Razão)';

    let log = `**${actionName}**\n`;
    log += `Parada: ${attributeValue}d6 + ${skillValue}${tipoDados}\n`;
    log += `✦ ${resultado.sucessos} Sucesso${resultado.sucessos !== 1 ? 's' : ''}`;

    if (resultado.corrupcao > 0) {
        log += ` | 👁️ ${resultado.corrupcao} Corrupção`;
    }

    if (resultado.atuacao > 0) {
        log += ` | 🎭 ${resultado.atuacao} Atuação`;
    }

    // Extra info about spent atuações and mitigations
    if (resultado.atuacaoGasta && resultado.atuacaoGasta > 0) {
        log += ` | 🎭 Gasto: ${resultado.atuacaoGasta}`;
    }
    if (resultado.corrupcaoMitigada && resultado.corrupcaoMitigada > 0) {
        log += ` | 🔻 Corrupção Mitigada: ${resultado.corrupcaoMitigada}`;
    }
    if (resultado.sucessosExtra && resultado.sucessosExtra > 0) {
        log += ` | ✦ Sucessos Forçados: ${resultado.sucessosExtra}`;
    }
    if (resultado.narrativeAdvantages && resultado.narrativeAdvantages.length > 0) {
        log += ` | Vantagens: ${resultado.narrativeAdvantages.join('; ')}`;
    }

    return log;
}
