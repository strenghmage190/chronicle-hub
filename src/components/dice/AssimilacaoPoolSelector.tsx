import { useState } from "react";
import { Check } from "lucide-react";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  type AssimilacaoInstinctKey,
  type AssimilacaoKnowledgeKey,
  type AssimilacaoPracticeKey,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";

export type Aptitude = AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;

export function readAptitude(sheet: AssimilacaoSheetData, key: Aptitude) {
  const knowledge = ASSIMILACAO_KNOWLEDGES.find((item) => item.key === key);
  if (knowledge) return { label: knowledge.label, value: sheet.knowledges[knowledge.key] };
  const practice = ASSIMILACAO_PRACTICES.find((item) => item.key === key)!;
  return { label: practice.label, value: sheet.practices[practice.key] };
}

export interface AssimilacaoPoolSelectorProps {
  sheet: AssimilacaoSheetData;
  instinct: AssimilacaoInstinctKey;
  aptitude: Aptitude;
  onInstinct: (key: AssimilacaoInstinctKey) => void;
  onAptitude: (key: Aptitude) => void;
  secondInstinct?: AssimilacaoInstinctKey;
  onSecondInstinct?: (key: AssimilacaoInstinctKey) => void;
  manual?: boolean;
  onToggleManual?: (manual: boolean) => void;
  onPick?: (kind: "instinct" | "aptitude" | "second") => void;
}

export function AssimilacaoPoolSelector({
  sheet,
  instinct,
  aptitude,
  onInstinct,
  onAptitude,
  secondInstinct,
  onSecondInstinct,
  manual = false,
  onToggleManual,
  onPick,
}: AssimilacaoPoolSelectorProps) {
  const [editingSecond, setEditingSecond] = useState(false);
  const chooseSecond = editingSecond && Boolean(onSecondInstinct);

  const handleSelectInstinct = (key: AssimilacaoInstinctKey) => {
    if (chooseSecond && onSecondInstinct) {
      onSecondInstinct(key);
      onPick?.("second");
      return;
    }
    onInstinct(key);
    onPick?.("instinct");
  };

  const handleSelectAptitude = (key: Aptitude) => {
    onAptitude(key);
    onPick?.("aptitude");
  };

  const renderAptitudeButton = (item: { key: Aptitude; label: string }) => {
    const val = readAptitude(sheet, item.key).value;
    const isSelected = !manual && aptitude === item.key;
    return (
      <button
        key={item.key}
        type="button"
        className="assim-item"
        aria-pressed={isSelected}
        data-role={isSelected ? "primary" : undefined}
        data-zero={val === 0 ? "true" : undefined}
        onClick={() => handleSelectAptitude(item.key)}
      >
        <span className="assim-item__name">
          {isSelected ? <Check className="assim-item__check" aria-hidden="true" /> : null}
          <span className="truncate">{item.label}</span>
        </span>
        <span className="assim-item__die font-mono-num tabular-nums">{val}d10</span>
      </button>
    );
  };

  return (
    <div className="assim-selector">
      {(onSecondInstinct || onToggleManual) && (
        <div className="assim-mode-bar">
          {onSecondInstinct ? (
            <div className="assim-segmented" role="group" aria-label="Modo de seleção de instinto">
              <button
                type="button"
                className="assim-segmented__btn"
                aria-pressed={!editingSecond}
                onClick={() => setEditingSecond(false)}
              >
                Principal
              </button>
              <button
                type="button"
                className="assim-segmented__btn"
                aria-pressed={editingSecond}
                onClick={() => setEditingSecond(true)}
              >
                Segundo
              </button>
            </div>
          ) : (
            <span />
          )}

          {onToggleManual && (
            <button
              type="button"
              role="switch"
              aria-checked={manual}
              className="assim-switch"
              onClick={() => onToggleManual(!manual)}
            >
              <span className="assim-switch__track" aria-hidden="true">
                <span className="assim-switch__thumb" />
              </span>
              <span className="assim-switch__label">Ajuste manual</span>
            </button>
          )}
        </div>
      )}

      <div className="assim-columns">
        {/* Coluna 1: Instintos (d6) */}
        <section className="assim-well" aria-label={chooseSecond ? "Segundo instinto" : "Instintos"}>
          <header className="assim-well__head">
            <span className="assim-well__title">
              {chooseSecond ? "Segundo instinto" : "Instintos"}
            </span>
            <span className="assim-well__badge font-mono-num">d6</span>
          </header>
          <div className="assim-well__scroll chronicle-scroll">
            <div className="assim-list">
              {ASSIMILACAO_INSTINCTS.map((item) => {
                const val = sheet.instincts[item.key];
                const isPrimary = !manual && instinct === item.key;
                const isSecond = secondInstinct === item.key;
                const isPressed = chooseSecond ? isSecond : isPrimary;
                const role = chooseSecond
                  ? isSecond
                    ? "second"
                    : isPrimary
                      ? "primary-muted"
                      : undefined
                  : isPrimary
                    ? "primary"
                    : isSecond && onSecondInstinct && secondInstinct !== instinct
                      ? "second-muted"
                      : undefined;

                return (
                  <button
                    key={item.key}
                    type="button"
                    className="assim-item"
                    aria-pressed={isPressed}
                    data-role={role}
                    data-zero={val === 0 ? "true" : undefined}
                    onClick={() => handleSelectInstinct(item.key)}
                  >
                    <span className="assim-item__name">
                      {role === "primary" ? (
                        <span className="assim-item__dot" aria-hidden="true" />
                      ) : role === "second" ? (
                        <span className="assim-item__tag">2º</span>
                      ) : role === "primary-muted" ? (
                        <span className="assim-item__tag assim-item__tag--muted">1º</span>
                      ) : null}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="assim-item__die font-mono-num tabular-nums">{val}d6</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Coluna 2: Práticas e Conhecimentos (d10) */}
        <section className="assim-well" aria-label="Práticas e conhecimentos">
          <header className="assim-well__head">
            <span className="assim-well__title">Práticas e conhecimentos</span>
            <span className="assim-well__badge font-mono-num">d10</span>
          </header>
          <div className="assim-well__scroll chronicle-scroll">
            <div className="assim-aptitude-groups">
              <div className="assim-group">
                <p className="assim-group__label">Práticas</p>
                <div className="assim-aptitude-grid">
                  {ASSIMILACAO_PRACTICES.map(renderAptitudeButton)}
                </div>
              </div>
              <div className="assim-group">
                <p className="assim-group__label">Conhecimentos</p>
                <div className="assim-aptitude-grid">
                  {ASSIMILACAO_KNOWLEDGES.map(renderAptitudeButton)}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
