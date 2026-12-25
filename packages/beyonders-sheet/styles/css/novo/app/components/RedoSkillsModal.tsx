import { useState, useMemo, useEffect } from "react";
import { initialHabilidadesState } from "../../../../../constants";
import { getPrimaryPathway, canonicalSkillName } from "../utils/characterMapping";

export interface RedoSkillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: any;
  onSave: (newHabilidades: any) => void;
}

export function RedoSkillsModal({ isOpen, onClose, agent, onSave }: RedoSkillsModalProps) {
  const isAnimalCompanion = agent?.character?.companionType === 'animal';
  const primaryPathway = getPrimaryPathway(agent);
  const isMundaneCharacter = Boolean(agent?.character?.isMundane) && !primaryPathway;

  // Legacy reference skills (the old allocations they had)
  const legacyGerais = useMemo(() => agent?.habilidades?.gerais ?? agent?.character?.habilidades?.gerais ?? [], [agent]);
  const legacyInvestigativas = useMemo(() => agent?.habilidades?.investigativas ?? agent?.character?.habilidades?.investigativas ?? [], [agent]);

  // Set up priorities
  const [priorities, setPriorities] = useState<Record<string, 'primary' | 'secondary' | 'tertiary' | null>>({
    geral: null,
    social: null,
    investigative: null,
  });

  const getPointsLimit = (category: string) => {
    if (isAnimalCompanion) {
      if (category === 'investigative') return 3;
      return 5;
    }
    const prio = priorities[category];
    if (isMundaneCharacter) {
      if (prio === 'primary') return 10;
      if (prio === 'secondary') return 7;
      if (prio === 'tertiary') return 3;
    } else {
      if (prio === 'primary') return 13;
      if (prio === 'secondary') return 9;
      if (prio === 'tertiary') return 5;
    }
    return 0;
  };

  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [specializations, setSpecializations] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    const initialAlloc: Record<string, number> = {};
    const initialSpecs: Record<string, string> = {};

    // Default allocations to 0 so they start with a clean slate
    initialHabilidadesState.gerais.forEach(s => {
      initialAlloc[s.name] = 0;
    });
    initialHabilidadesState.sociais.forEach(s => {
      initialAlloc[s.name] = 0;
    });
    initialHabilidadesState.investigativas.forEach(s => {
      initialAlloc[s.name] = 0;
      const old = legacyInvestigativas.find((lg: any) => canonicalSkillName(lg.name) === s.name);
      initialSpecs[s.name] = old?.especializacao ?? '';
    });

    setAllocations(initialAlloc);
    setSpecializations(initialSpecs);
    setPriorities({
      geral: null,
      social: null,
      investigative: null,
    });
  }, [isOpen, legacyGerais, legacyInvestigativas]);

  const resetAllAllocations = () => {
    const resetAlloc: Record<string, number> = {};
    initialHabilidadesState.gerais.forEach(s => { resetAlloc[s.name] = 0; });
    initialHabilidadesState.sociais.forEach(s => { resetAlloc[s.name] = 0; });
    initialHabilidadesState.investigativas.forEach(s => { resetAlloc[s.name] = 0; });
    setAllocations(resetAlloc);
  };

  const handleSelectPriority = (category: string, priority: 'primary' | 'secondary' | 'tertiary') => {
    setPriorities(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(cat => {
        if (next[cat] === priority) {
          next[cat] = prev[category];
        }
      });
      next[category] = priority;
      return next;
    });
  };

  const sumCategoryPoints = (category: 'geral' | 'social' | 'investigative') => {
    const list = category === 'geral'
      ? initialHabilidadesState.gerais
      : category === 'social'
      ? initialHabilidadesState.sociais
      : initialHabilidadesState.investigativas;
    return list.reduce((sum, s) => sum + (allocations[s.name] || 0), 0);
  };

  const handleAdjustSkill = (skillName: string, category: 'geral' | 'social' | 'investigative', delta: number) => {
    const current = allocations[skillName] || 0;
    const next = current + delta;
    if (next < 0) return;

    // Apply skill ceilings
    let ceiling = 3;
    if (isMundaneCharacter) {
      if (skillName === 'Ocultismo') {
        ceiling = 1;
      } else {
        ceiling = 2;
      }
    }
    if (next > ceiling) return;

    if (delta > 0) {
      if (isAnimalCompanion) {
        if (category === 'investigative') {
          const used = sumCategoryPoints('investigative');
          if (used >= 3) return;
        } else {
          const geralUsed = sumCategoryPoints('geral');
          const socialUsed = sumCategoryPoints('social');
          if (geralUsed + socialUsed >= 5) return;
        }
      } else {
        const prio = priorities[category];
        if (!prio) return;
        const limit = getPointsLimit(category);
        const used = sumCategoryPoints(category);
        if (used >= limit) return;
      }
    }

    setAllocations(prev => ({ ...prev, [skillName]: next }));
  };

  const isPrioritizationComplete = isAnimalCompanion || (priorities.geral && priorities.social && priorities.investigative);

  const getRemainingPoints = (category: 'geral' | 'social' | 'investigative') => {
    if (isAnimalCompanion) {
      if (category === 'investigative') return 3 - sumCategoryPoints('investigative');
      return 5 - (sumCategoryPoints('geral') + sumCategoryPoints('social'));
    }
    const limit = getPointsLimit(category);
    return limit - sumCategoryPoints(category);
  };

  const canSave = useMemo(() => {
    if (!isPrioritizationComplete) return false;

    // Check if Ofícios has points but no specialization
    const oficiosAllocated = allocations['Ofícios'] || 0;
    if (oficiosAllocated > 0 && !specializations['Ofícios']?.trim()) {
      return false;
    }

    if (isAnimalCompanion) {
      return getRemainingPoints('investigative') === 0 && getRemainingPoints('geral') === 0;
    }
    return (
      getRemainingPoints('geral') === 0 &&
      getRemainingPoints('social') === 0 &&
      getRemainingPoints('investigative') === 0
    );
  }, [priorities, allocations, specializations, isAnimalCompanion]);

  const handleConfirm = () => {
    if (!canSave) return;

    const baseHabilidades = agent?.habilidades ?? {};
    const newHabs = {
      ...baseHabilidades,
      gerais: initialHabilidadesState.gerais.map(s => ({
        name: s.name,
        attr: s.attr,
        pts: allocations[s.name] || 0,
        points: allocations[s.name] || 0,
      })),
      sociais: initialHabilidadesState.sociais.map(s => ({
        name: s.name,
        attr: s.attr,
        pts: allocations[s.name] || 0,
        points: allocations[s.name] || 0,
      })),
      investigativas: initialHabilidadesState.investigativas.map(s => ({
        name: s.name,
        attr: s.attr,
        pts: allocations[s.name] || 0,
        points: allocations[s.name] || 0,
        maxPts: allocations[s.name] || 0,
        especializacao: specializations[s.name] || '',
      })),
    };

    onSave(newHabs);
  };

  if (!isOpen || !agent) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-zinc-900 border border-amber-900/35 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-zinc-800 flex justify-between items-start shrink-0">
          <div>
            <h3 className="text-lg text-amber-400 font-semibold uppercase tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>
              Readequar Perícias (Habilidades)
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Adapte sua ficha para o novo modelo de 3 categorias. Suas perícias antigas estão listadas à esquerda como referência.
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-200 p-1 rounded-lg bg-zinc-800/40 hover:bg-zinc-800 transition-all text-sm">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 rounded-xl bg-zinc-950/40 border border-zinc-800 p-4 space-y-4">
            <h4 className="text-xs text-amber-500 uppercase tracking-widest font-semibold border-b border-zinc-800 pb-2" style={{ fontFamily: "'Cinzel', serif" }}>
              Ficha Antiga
            </h4>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {legacyGerais.length > 0 && (
                <div>
                  <h5 className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Gerais/Físicas</h5>
                  <div className="space-y-1 bg-zinc-900/30 p-2 rounded-lg border border-zinc-800/40">
                    {legacyGerais.map((s: any) => {
                      const pts = s.pts ?? s.points ?? 0;
                      if (pts === 0) return null;
                      return (
                        <div key={s.name} className="flex justify-between items-center text-[11px] text-zinc-300">
                          <span className="truncate">{s.name}</span>
                          <span className="font-semibold text-amber-500">●{pts}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {legacyInvestigativas.length > 0 && (
                <div>
                  <h5 className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Investigativas</h5>
                  <div className="space-y-1 bg-zinc-900/30 p-2 rounded-lg border border-zinc-800/40">
                    {legacyInvestigativas.map((s: any) => {
                      const pts = s.pts ?? s.points ?? 0;
                      if (pts === 0) return null;
                      return (
                        <div key={s.name} className="flex flex-col text-[11px] text-zinc-300">
                          <div className="flex justify-between items-center">
                            <span className="truncate">{s.name}</span>
                            <span className="font-semibold text-purple-400">●{pts}</span>
                          </div>
                          {s.especializacao && (
                            <span className="text-[9px] text-zinc-500 italic ml-2">({s.especializacao})</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {legacyGerais.length === 0 && legacyInvestigativas.length === 0 && (
                <p className="text-[11px] text-zinc-600 italic">Nenhum ponto investido anteriormente.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            {!isAnimalCompanion && (
              <div className="p-4 rounded-xl bg-amber-950/15 border border-amber-900/20">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs text-amber-400 font-semibold tracking-wider uppercase" style={{ fontFamily: "'Cinzel', serif" }}>
                    1. Priorização de Categorias
                  </h4>
                  <button
                    onClick={resetAllAllocations}
                    className="text-[9px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-red-950/30 hover:text-red-400 border border-zinc-700 text-zinc-400 font-bold tracking-wider uppercase transition-colors active:scale-95"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    Resetar Distribuição
                  </button>
                </div>
                <p className="text-[11px] text-zinc-400 mb-4 leading-relaxed">
                  {isMundaneCharacter ? (
                    "Regras Mundanas: Escolha sua categoria Primária (10 pontos), Secundária (7 pontos) e Terciária (3 pontos). Teto Profissional de no máximo 2 pontos por perícia (e no máximo 1 ponto em Ocultismo)."
                  ) : (
                    "Regras Beyonder: Escolha sua categoria Primária (13 pontos), Secundária (9 pontos) e Terciária (5 pontos). Teto Humano de no máximo 3 pontos por perícia."
                  )}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'geral', label: 'Físicas (Gerais)' },
                    { key: 'social', label: 'Sociais (Máscaras)' },
                    { key: 'investigative', label: 'Investigativas' },
                  ].map(cat => {
                    const activePrio = priorities[cat.key];
                    return (
                      <div key={cat.key} className="bg-zinc-950/20 border border-zinc-800 rounded-xl p-3 flex flex-col justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold text-zinc-300 block">{cat.label}</span>
                          <span className="text-[10px] text-zinc-500 mt-0.5 block">
                            Usado: <strong className="text-zinc-300">{sumCategoryPoints(cat.key as any)}</strong> / {getPointsLimit(cat.key) || '?'} pts
                          </span>
                        </div>
                        <div className="flex gap-1">
                          {[
                            { key: 'primary', label: isMundaneCharacter ? '10' : '13', tooltip: 'Primária' },
                            { key: 'secondary', label: isMundaneCharacter ? '7' : '9', tooltip: 'Secundária' },
                            { key: 'tertiary', label: isMundaneCharacter ? '3' : '5', tooltip: 'Terciária' },
                          ].map(prio => (
                            <button
                              key={prio.key}
                              onClick={() => handleSelectPriority(cat.key, prio.key as any)}
                              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                                activePrio === prio.key
                                  ? 'bg-amber-600 border-amber-500 text-amber-50'
                                  : 'bg-zinc-800/40 border-zinc-700/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                              }`}
                              title={prio.tooltip}
                            >
                              {prio.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isAnimalCompanion && (
              <div className="p-4 rounded-xl bg-amber-950/15 border border-amber-900/20 text-xs text-amber-200">
                <span className="font-semibold block uppercase tracking-wider mb-1" style={{ fontFamily: "'Cinzel', serif" }}>Regras de Companheiro Animal</span>
                Como Companheiro Animal, você possui 5 pontos para distribuir entre Físicas e Sociais, e 3 pontos para Investigativas. O teto humano é de 3 pontos por perícia.
              </div>
            )}

            <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-300 ${!isPrioritizationComplete ? 'opacity-40 pointer-events-none' : ''}`}>
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/15 p-3 flex flex-col h-auto md:h-[52vh]">
                <div className="border-b border-zinc-800 pb-2 mb-3 shrink-0 flex justify-between items-center">
                  <span className="text-xs font-semibold text-zinc-200" style={{ fontFamily: "'Cinzel', serif" }}>Físicas</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${getRemainingPoints('geral') === 0 ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/35' : 'bg-amber-950/40 text-amber-400 border border-amber-900/35'}`}>
                    {getRemainingPoints('geral')} restantes
                  </span>
                </div>
                <div className="space-y-2 pr-1 md:flex-1 md:overflow-y-auto">
                  {initialHabilidadesState.gerais.map(s => {
                    const val = allocations[s.name] || 0;
                    return (
                      <div key={s.name} className="flex justify-between items-center text-xs p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/30 hover:border-zinc-800 transition-colors">
                        <div className="min-w-0 flex-1">
                          <span className="text-zinc-300 font-medium block truncate" title={s.name}>{s.name}</span>
                          <span className="text-[9px] text-zinc-500">{s.attr}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <button onClick={() => handleAdjustSkill(s.name, 'geral', -1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">-</button>
                          <span className="w-6 text-center text-xs font-bold text-zinc-200">{val}</span>
                          <button onClick={() => handleAdjustSkill(s.name, 'geral', 1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/15 p-3 flex flex-col h-auto md:h-[52vh]">
                <div className="border-b border-zinc-800 pb-2 mb-3 shrink-0 flex justify-between items-center">
                  <span className="text-xs font-semibold text-zinc-200" style={{ fontFamily: "'Cinzel', serif" }}>Sociais</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${isAnimalCompanion ? (getRemainingPoints('geral') === 0 ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/35' : 'bg-amber-950/40 text-amber-400 border border-amber-900/35') : (getRemainingPoints('social') === 0 ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/35' : 'bg-amber-950/40 text-amber-400 border border-amber-900/35')}`}>
                    {!isAnimalCompanion ? `${getRemainingPoints('social')} restantes` : 'Compartilhado'}
                  </span>
                </div>
                <div className="space-y-2 pr-1 md:flex-1 md:overflow-y-auto">
                  {initialHabilidadesState.sociais.map(s => {
                    const val = allocations[s.name] || 0;
                    return (
                      <div key={s.name} className="flex justify-between items-center text-xs p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/30 hover:border-zinc-800 transition-colors">
                        <div className="min-w-0 flex-1">
                          <span className="text-zinc-300 font-medium block truncate" title={s.name}>{s.name}</span>
                          <span className="text-[9px] text-zinc-500">{s.attr}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <button onClick={() => handleAdjustSkill(s.name, 'social', -1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">-</button>
                          <span className="w-6 text-center text-xs font-bold text-zinc-200">{val}</span>
                          <button onClick={() => handleAdjustSkill(s.name, 'social', 1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/15 p-3 flex flex-col h-auto md:h-[52vh]">
                <div className="border-b border-zinc-800 pb-2 mb-3 shrink-0 flex justify-between items-center">
                  <span className="text-xs font-semibold text-zinc-200" style={{ fontFamily: "'Cinzel', serif" }}>Investigativas</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${getRemainingPoints('investigative') === 0 ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/35' : 'bg-amber-950/40 text-amber-400 border border-amber-900/35'}`}>
                    {getRemainingPoints('investigative')} restantes
                  </span>
                </div>
                <div className="space-y-2 pr-1 md:flex-1 md:overflow-y-auto">
                  {initialHabilidadesState.investigativas.map(s => {
                    const val = allocations[s.name] || 0;
                    return (
                      <div key={s.name} className="flex flex-col gap-1.5 p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/30 hover:border-zinc-800 transition-colors">
                        <div className="flex justify-between items-center text-xs">
                          <div className="min-w-0 flex-1">
                            <span className="text-zinc-300 font-medium block truncate" title={s.name}>{s.name}</span>
                            <span className="text-[9px] text-zinc-500">{s.attr}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <button onClick={() => handleAdjustSkill(s.name, 'investigative', -1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">-</button>
                            <span className="w-6 text-center text-xs font-bold text-zinc-200">{val}</span>
                            <button onClick={() => handleAdjustSkill(s.name, 'investigative', 1)} className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-semibold text-xs active:scale-95 transition-all">+</button>
                          </div>
                        </div>
                        {val > 0 && (
                          <div className="space-y-1">
                            <input
                              type="text"
                              value={specializations[s.name] || ''}
                              onChange={(e) => setSpecializations(prev => ({ ...prev, [s.name]: e.target.value }))}
                              placeholder={s.name === 'Ofícios' ? "Ex: Alquimia, Forja, Alfaiataria..." : "Especialização..."}
                              className="w-full bg-zinc-950/60 border border-zinc-800/80 rounded px-1.5 py-1 text-[10px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-purple-900/50"
                            />
                            {s.name === 'Ofícios' && !specializations[s.name]?.trim() && (
                              <span className="text-[9px] text-orange-400 block">⚠ Obrigatório: Área de atuação (Forja, Alquimia, etc).</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950/30 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="text-xs text-zinc-400 text-center sm:text-left">
            {!isPrioritizationComplete && (
              <span className="text-amber-500">⚠ Escolha as prioridades das três categorias para começar a distribuir.</span>
            )}
            {isPrioritizationComplete && !canSave && (
              <span className="text-amber-500">
                {allocations['Ofícios'] > 0 && !specializations['Ofícios']?.trim()
                  ? "⚠ Digite qual é a área de atuação do Ofício (ex: Alquimia, Forja) para poder salvar."
                  : "⚠ Distribua exatamente todos os pontos disponíveis em cada categoria."}
              </span>
            )}
            {canSave && (
              <span className="text-emerald-400 font-medium">✓ Distribuição concluída! Pronto para salvar.</span>
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto justify-center sm:justify-end">
            <button onClick={onClose} className="flex-1 sm:flex-none px-4 py-2 border border-zinc-700 text-zinc-300 rounded-xl text-xs uppercase tracking-wider transition-all hover:bg-zinc-800">
              Cancelar
            </button>
            <button
              disabled={!canSave}
              onClick={handleConfirm}
              className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs uppercase font-bold tracking-widest transition-all ${
                canSave
                  ? 'bg-amber-600 hover:bg-amber-500 text-amber-50 border border-amber-500/40 shadow-lg shadow-amber-950/30 active:scale-95'
                  : 'bg-zinc-800 border border-zinc-700/50 text-zinc-500 cursor-not-allowed'
              }`}
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
