import React, { useMemo, memo } from 'react';
import { Check, Languages } from 'lucide-react';
import { LANGUAGES_DATA } from '../../../../../data/languages-data';
import { LearnedLanguage } from '../../../../../types';
import { getActiveLanguageDefinitions } from '../../../../../utils/calculations';

interface LanguagesTabContentProps {
  learnedLanguages: LearnedLanguage[];
  occultismPoints: number;
  onChange: (next: LearnedLanguage[]) => void;
}

export const LanguagesTabContent = memo(function LanguagesTabContent({ learnedLanguages, occultismPoints, onChange }: LanguagesTabContentProps) {
  const learnedMap = useMemo(() => {
    const map = new Map<string, LearnedLanguage>();
    (learnedLanguages || []).forEach((entry) => map.set(entry.languageId, entry));
    return map;
  }, [learnedLanguages]);

  const activeIds = useMemo(() => {
    const active = getActiveLanguageDefinitions({
      character: {
        learnedLanguages,
        habilidades: {
          ocultismo: {
            pts: occultismPoints,
          },
        },
      },
    });
    return new Set(active.map((item) => item.definition.id));
  }, [learnedLanguages, occultismPoints]);

  const toggleLanguage = (languageId: string) => {
    if (learnedMap.has(languageId)) {
      onChange(learnedLanguages.filter((entry) => entry.languageId !== languageId));
      return;
    }

    onChange([
      ...learnedLanguages,
      {
        languageId,
        learnedAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 p-4">
        <div className="flex items-center gap-2 mb-1">
          <Languages className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
            Linguas Misticas
          </h4>
        </div>
        <p className="text-sm text-zinc-400">Selecione as linguas conhecidas para ativar seus bonus automaticamente.</p>
      </div>

      <div className="space-y-2">
        {LANGUAGES_DATA.map((language) => {
          const learned = learnedMap.get(language.id);
          const isLearned = Boolean(learned);
          const isActive = activeIds.has(language.id) && isLearned;

          return (
            <div key={language.id} className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 p-3">
              <div className="flex items-start justify-between gap-3">
                <button
                  onClick={() => toggleLanguage(language.id)}
                  className={`shrink-0 mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    isLearned
                      ? 'bg-cyan-900/40 border-cyan-700/60 text-cyan-300'
                      : 'bg-zinc-900 border-zinc-700 text-transparent hover:border-zinc-500'
                  }`}
                  title={isLearned ? 'Remover lingua' : 'Aprender lingua'}
                >
                  <Check className="w-3 h-3" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h5 className="text-sm text-zinc-100">{language.name}</h5>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 uppercase tracking-wider">
                      {language.category}
                    </span>
                    {isLearned && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${isActive ? 'bg-emerald-900/30 border-emerald-700/40 text-emerald-300' : 'bg-amber-900/30 border-amber-700/40 text-amber-300'}`}>
                        {isActive ? 'Bonus ativo' : 'Bonus inativo'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-500 mt-1">{language.description}</p>
                  <p className="text-xs text-zinc-400 mt-1">{language.mysticalUse}</p>

                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
