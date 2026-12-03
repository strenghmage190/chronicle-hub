import { rolarUmDado, calcularDadosGratuitos, RESULTADOS, rollFormula, type DadoRolado } from '../../utils/narrativeDiceSystem';
import type { DiceModifiers } from '../combatInterceptors';

function rollPool(poolSize: number, isD12 = false, state?: { corruption: number; sequence?: number }, mods?: DiceModifiers): number {
  if (poolSize <= 0) return 0;
  
  const tipoDado = isD12 ? 'd12' : 'd10';
  const limiteGratuito = state && typeof state.sequence === 'number' ? calcularDadosGratuitos(state.sequence) : 2;

  const dados: DadoRolado[] = [];
  for (let i = 0; i < poolSize; i++) {
    dados.push(rolarUmDado(tipoDado, `sim-${i}-${Date.now()}-${Math.random()}`));
  }

  const contarSimbolo = (dado: DadoRolado, simbolo: string) => dado.simbolos.filter(s => s === simbolo).length;

  const avaliarDado = (dado: DadoRolado) => {
    const s = contarSimbolo(dado, RESULTADOS.SUCESSO);
    const a = contarSimbolo(dado, RESULTADOS.ATUACAO);
    const c = contarSimbolo(dado, RESULTADOS.CORRUPCAO);
    return s * 10 + a - c * 0.1;
  };

  dados.sort((a, b) => avaliarDado(b) - avaliarDado(a));

  let totalSuccesses = 0;
  let selecionadosCount = 0;

  for (const dado of dados) {
    const s = contarSimbolo(dado, RESULTADOS.SUCESSO);
    const c = contarSimbolo(dado, RESULTADOS.CORRUPCAO);

    if (selecionadosCount < limiteGratuito) {
      totalSuccesses += s;
      selecionadosCount++;
      if (c > 0 && state) {
        state.corruption += c;
      }
      if (isD12 && dado.valorNumerico === 1 && state) {
        state.corruption++;
      }
    }
    else if (c > 0) {
      const corrupcaoAtual = state ? state.corruption : 0;
      if (s > 0 && corrupcaoAtual < 4 && state) {
        totalSuccesses += s;
        state.corruption += c;
        selecionadosCount++;
      }
    }
  }

  return totalSuccesses;
}

function rollDamageFormula(formula: string): number {
  return rollFormula(formula).total;
}

export { rollPool, rollDamageFormula };
