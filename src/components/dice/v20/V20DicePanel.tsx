import { ChoiceChips } from "@/components/ui/ChoiceChips";
import "./v20-dice-tray.css";

const difficulties = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => ({ value, label: value }));

interface V20DicePanelProps {
  label: string;
  pool: number;
  difficulty: number;
  effectiveDifficulty: number;
  specialty: boolean;
  willpower: boolean;
  canSpend: boolean;
  rolling: boolean;
  needsAttribute: boolean;
  untrainedKnowledge: boolean;
  untrainedSkill: boolean;
  onLabel: (value: string) => void;
  onPool: (value: number) => void;
  onDifficulty: (value: number) => void;
  onSpecialty: (value: boolean) => void;
  onWillpower: (value: boolean) => void;
  onRoll: () => void;
}

export function V20DicePanel({
  label, pool, difficulty, effectiveDifficulty, specialty, willpower, canSpend, rolling,
  needsAttribute, untrainedKnowledge, untrainedSkill,
  onLabel, onPool, onDifficulty, onSpecialty, onWillpower, onRoll,
}: V20DicePanelProps) {
  return (
    <section className="v20-dice-tray font-sans text-sm" aria-label="Parada de dados V20">
      <input type="text" className="input-dark min-h-11 w-full" aria-label="Nome do teste"
        value={label} onChange={event => onLabel(event.target.value)} placeholder="Destreza + Furtividade" />
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="font-display">Parada d10</span>
        <div className="flex items-center gap-1">
          <button type="button" className="btn-ghost-glass size-11" aria-label="Retirar dado"
            disabled={pool <= 1} onClick={() => onPool(pool - 1)}>−</button>
          <input type="number" min={1} max={30} value={pool || ""} aria-label="Parada (d10)"
            className="input-dark font-mono-num min-h-11 w-16 text-center"
            onChange={event => onPool(Math.max(0, Math.min(30, Math.trunc(Number(event.target.value)))))} />
          <button type="button" className="btn-ghost-glass size-11" aria-label="Adicionar dado"
            disabled={pool >= 30} onClick={() => onPool(pool + 1)}>+</button>
        </div>
      </div>
      <ChoiceChips label="Dificuldade base" choices={difficulties} value={difficulty} onChange={onDifficulty} />
      <div>
        <label>
          <input type="checkbox" checked={specialty} onChange={event => onSpecialty(event.target.checked)} />
          Especialização · cada 10 vale 2 sucessos
        </label>
        <label>
          <input type="checkbox" checked={willpower} disabled={rolling || (!canSpend && !willpower)}
            onChange={event => onWillpower(event.target.checked)} />
          Gastar 1 Força de Vontade (+1 sucesso automático)
        </label>
      </div>
      {needsAttribute ? (
        <p>Selecione o atributo do teste.</p>
      ) : untrainedKnowledge ? (
        <p>Este Conhecimento exige pelo menos 1 ponto. Para uma exceção autorizada pelo Narrador, limpe a Habilidade e prepare a parada manualmente.</p>
      ) : untrainedSkill ? (
        <p>Perícia sem pontos. A dificuldade aumenta em 1 até o limite de 10.</p>
      ) : null}
      <button type="button" className="btn-accent min-h-11 font-bold" onClick={onRoll}
        disabled={rolling || (willpower && !canSpend) || needsAttribute || untrainedKnowledge || pool < 1}>
        Rolar {pool}d10 (Dif {effectiveDifficulty})
      </button>
    </section>
  );
}
