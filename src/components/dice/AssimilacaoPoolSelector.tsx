import { useState } from "react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import {
  ASSIMILACAO_INSTINCTS, ASSIMILACAO_KNOWLEDGES, ASSIMILACAO_PRACTICES,
  type AssimilacaoSheetData, type AssimilacaoInstinctKey,
  type AssimilacaoKnowledgeKey, type AssimilacaoPracticeKey,
} from "@/lib/systems/assimilacao";

export type Aptitude = AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;

export function readAptitude(sheet: AssimilacaoSheetData, key: Aptitude) {
  const knowledge = ASSIMILACAO_KNOWLEDGES.find(item => item.key === key);
  if (knowledge) return { label: knowledge.label, value: sheet.knowledges[knowledge.key] };
  const practice = ASSIMILACAO_PRACTICES.find(item => item.key === key)!;
  return { label: practice.label, value: sheet.practices[practice.key] };
}

export function AssimilacaoPoolSelector({ sheet, instinct, aptitude, onInstinct, onAptitude, secondInstinct, onSecondInstinct }: {
  sheet: AssimilacaoSheetData;
  instinct: AssimilacaoInstinctKey;
  aptitude: Aptitude;
  onInstinct: (key: AssimilacaoInstinctKey) => void;
  onAptitude: (key: Aptitude) => void;
  secondInstinct?: AssimilacaoInstinctKey;
  onSecondInstinct?: (key: AssimilacaoInstinctKey) => void;
}) {
  const [editingSecond, setEditingSecond] = useState(false);
  const chooseSecond = editingSecond && onSecondInstinct;
  const instincts = ASSIMILACAO_INSTINCTS.map(item => ({
    value: item.key,
    label: item.label + " · " + sheet.instincts[item.key] + "d6",
  }));
  const aptitudes = [...ASSIMILACAO_PRACTICES, ...ASSIMILACAO_KNOWLEDGES].map(item => ({
    value: item.key,
    label: item.label + " · " + readAptitude(sheet, item.key).value + "d10",
  }));
  return (
    <div className="grid w-full min-w-0 grid-cols-2 items-start gap-2 text-xs">
      <div className="min-w-0 space-y-2">
        {onSecondInstinct && <div className="flex flex-wrap gap-1">
          <button type="button" className="btn-ghost-glass min-h-11 rounded px-2 text-xs aria-pressed:border-[var(--accent)]"
            aria-pressed={!editingSecond} onClick={() => setEditingSecond(false)}>Principal</button>
          <button type="button" className="btn-ghost-glass min-h-11 rounded px-2 text-xs aria-pressed:border-[var(--accent)]"
            aria-pressed={editingSecond} onClick={() => setEditingSecond(true)}>Segundo</button>
        </div>}
        <ChoiceChips label={chooseSecond ? "Segundo instinto · d6" : "Instintos · d6"} choices={instincts}
          value={chooseSecond ? secondInstinct : instinct} onChange={chooseSecond || onInstinct} scroll />
      </div>
      <ChoiceChips label="Práticas e conhecimentos · d10" choices={aptitudes} value={aptitude}
        onChange={onAptitude} scroll />
    </div>
  );
}
