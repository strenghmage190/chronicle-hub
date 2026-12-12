"use client";

import { ResourceFill } from "@/components/ui/ResourceFill";
import { Dices, Star, X } from "lucide-react";
import { readAptitude } from "@/components/dice/AssimilacaoPoolSelector";
import {
  ASSIMILACAO_FAVORITE_LIMIT,
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  getAccumulatedMutationPressures,
  getHealthPerLevel,
  getTotalHealthMax,
  type AssimilacaoFavoriteRoll,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import "./assim-pocket.css";

export function AssimilacaoFavoriteRolls({
  data,
  onRoll,
  onRemove,
  pocket = false,
  saving = false,
}: {
  data: AssimilacaoSheetData;
  onRoll: (roll: AssimilacaoFavoriteRoll) => void;
  onRemove?: (roll: AssimilacaoFavoriteRoll) => void;
  pocket?: boolean;
  saving?: boolean;
}) {
  return (
    <section className="assim-pocket-favorites" data-pocket={pocket} aria-label="Rolagens favoritas">
      <div className="assim-pocket-favorite-label">
        <Star className="size-4 shrink-0" aria-hidden="true" />
        <h2 className="font-display text-base">Rolagens favoritas</h2>
        {!pocket && <span className="font-mono-num text-xs">{data.favoriteRolls.length}/{ASSIMILACAO_FAVORITE_LIMIT}</span>}
      </div>
      {data.favoriteRolls.length ? (
        <ul className="assim-pocket-rolls chronicle-scroll">
          {data.favoriteRolls.map((roll) => {
            const instinct = ASSIMILACAO_INSTINCTS.find(({ key }) => key === roll.instinct)?.label ?? roll.instinct;
            const skill = readAptitude(data, roll.aptitude);
            const label = `${instinct} + ${skill.label}`;
            const dice = data.instincts[roll.instinct];
            return (
              <li className="assim-pocket-roll" key={`${roll.instinct}:${roll.aptitude}`}>
                <button
                  type="button"
                  className="btn-ghost-glass assim-pocket-roll-button"
                  disabled={dice + skill.value === 0}
                  aria-label={`Rolar ${label}`}
                  onClick={() => onRoll(roll)}
                >
                  <Dices className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
                {onRemove && (
                  <button
                    type="button"
                    className="btn-ghost-glass assim-pocket-remove"
                    aria-label={`Remover favorita ${label}`}
                    disabled={saving}
                    onClick={() => onRemove(roll)}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-[var(--text-secondary)]">
          {pocket ? "Fixe uma combinação na aba Parada da ficha completa." : "Use a estrela em Parada para fixar uma combinação."}
        </p>
      )}
    </section>
  );
}

export function AssimilacaoPocket({
  name,
  data,
  onRoll,
}: {
  name: string;
  data: AssimilacaoSheetData;
  onRoll?: (roll: AssimilacaoFavoriteRoll) => void;
}) {
  const healthMax = getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao);
  const healthPerLevel = getHealthPerLevel(data.instincts.potencia, data.instincts.resolucao);
  const condition = ASSIMILACAO_HEALTH_LEVELS[Math.min(5, Math.floor(data.healthDamage / healthPerLevel))];
  const pressure = getAccumulatedMutationPressures(data.mutations);
  const lost = data.lostToAssimilation || pressure >= 10;
  const resources = [
    { id: "health", label: "Saúde", value: Math.max(0, healthMax - data.healthDamage), max: healthMax },
    { id: "determination", label: "Determinação", value: data.determinationPoints, max: data.determinationLevel },
    { id: "assimilation", label: "Assimilação", value: data.assimilationPoints, max: data.assimilationLevel },
  ];

  return (
    <main className="assim-pocket-view" aria-label="Ficha de Bolso">
      <h1 className="font-display text-xl font-semibold [overflow-wrap:anywhere]">{name}</h1>
      <div className="assim-pocket-vitals">
        {resources.map(({ id, label, value, max }) => (
          <div className="assim-pocket-vital" data-resource={id} key={id}>
            <span className="text-xs">{label}</span>
            <strong className="font-mono-num text-lg">{value}/{max}</strong>
            <div
              className="chronicle-progress"
              role="progressbar"
              aria-label={label}
              aria-valuenow={value}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, max)}
            >
              <ResourceFill current={value} max={max} className="bg-[var(--pocket-tone)]" />
            </div>
          </div>
        ))}
      </div>
      <section className="assim-pocket-condition" aria-label="Condição e Pressões">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold">{condition.label}</h2>
          <span className="assim-pocket-pressure font-mono-num text-xs" data-critical={pressure >= 7 || lost}>
            Pressões {pressure}/10
          </span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{condition.penalty}</p>
        {(lost || pressure >= 7 || data.determinationPoints === 0) && (
          <p className="text-xs font-semibold text-[var(--assim-amber,#d99b26)]">
            {lost ? "Perda de controle" : pressure >= 7 ? "Risco crítico de Assimilação" : "Suscetível à Assimilação"}
          </p>
        )}
      </section>
      {onRoll && <AssimilacaoFavoriteRolls data={data} onRoll={onRoll} pocket />}
    </main>
  );
}
