import { calcularResultado, rolarUmDado } from '../utils/narrativeDiceSystem';

export function rollBeyondersRemorse(humanity: number, rng = Math.random) {
    const dice = Array.from({ length: Math.max(0, Math.min(10, Math.trunc(humanity))) }, (_, index) => ({
        ...rolarUmDado('d10', String(index), rng),
        selecionado: true,
    }));
    const result = calcularResultado(dice);
    return {
        successes: result.sucessos,
        corruption: result.corrupcao,
        dice: dice.map(die => ({ value: die.valorNumerico, symbols: die.simbolos })),
    };
}
