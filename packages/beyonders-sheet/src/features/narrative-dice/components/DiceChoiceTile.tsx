import { DieIcon } from "../../../../../../src/components/storyteller/beyonders/BeyondersShieldOrnaments";
import React from "react";
import type { DadoRolado } from "../../../../utils/narrativeDiceSystem";

const labels = { S: "Sucesso", A: "Atuação", C: "Corrupção", null: "Vazio" };

export function DiceChoiceTile({ die, select, corruptionStage = 0 }: { corruptionStage?: number; die: DadoRolado; select(id: string): void }) {
  const symbols = die.simbolos.length ? die.simbolos : ["null" as const];
  return (
    <button type="button" className={["shield-die", die.erro && "dice--error", corruptionStage >= 2 && die.simbolos.includes("C") && "dice--glitched"].filter(Boolean).join(" ")} aria-pressed={die.selecionado} onClick={() => select(die.id)}>
      <DieIcon type={die.tipo}/><small>{die.tipo}</small>
      <strong className="font-mono-num">{die.valorNumerico}</strong>
      <span className="shield-symbols">{symbols.map((symbol, i) =>
        <span data-symbol={symbol} key={i}>{labels[symbol]}</span>
      )}</span>
      {die.selecionado && <small>✓ {die.custoCorrupcao ? "Custa Corrupção" : "Grátis"}</small>}
    </button>
  );
}
