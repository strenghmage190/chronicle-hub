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

export function AssimilacaoPoolSelector({ sheet, instinct, aptitude, onInstinct, onAptitude }: {
  sheet: AssimilacaoSheetData;
  instinct: AssimilacaoInstinctKey;
  aptitude: Aptitude;
  onInstinct: (key: AssimilacaoInstinctKey) => void;
  onAptitude: (key: Aptitude) => void;
}) {
  const field = "mt-1 block min-h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 text-sm text-[var(--text-primary)]";
  return (
    <div className="grid w-full min-w-0 gap-2 text-xs sm:grid-cols-2">
      <label>Instinto
        <select className={field} value={instinct} onChange={e => onInstinct(e.target.value as AssimilacaoInstinctKey)}>
          {ASSIMILACAO_INSTINCTS.map(i => <option key={i.key} value={i.key}>{i.label} ({sheet.instincts[i.key]}d6)</option>)}
        </select>
      </label>
      <label>Prática ou conhecimento
        <select className={field} value={aptitude} onChange={e => onAptitude(e.target.value as Aptitude)}>
          <optgroup label="Práticas">
            {ASSIMILACAO_PRACTICES.map(i => <option key={i.key} value={i.key}>{i.label} ({sheet.practices[i.key]}d10)</option>)}
          </optgroup>
          <optgroup label="Conhecimentos">
            {ASSIMILACAO_KNOWLEDGES.map(i => <option key={i.key} value={i.key}>{i.label} ({sheet.knowledges[i.key]}d10)</option>)}
          </optgroup>
        </select>
      </label>
    </div>
  );
}
