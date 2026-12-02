import React, { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Plus,
  Zap,
  Target,
  Trash2,
  ShieldAlert,
  Flame,
  Star,
  Activity,
  History,
  Languages
} from "lucide-react";
import { Attack, ActiveCombatBuff, LearnedLanguage } from "../../../../../../types";
import { getActiveLanguageDefinitions } from "../../../../../../utils/calculations";
import { CINZEL_STYLE, ATTRIBUTES } from "./types";
import { cap } from "./utils";
import { toast } from "sonner";

export interface ActiveBuffsSectionProps {
  attacks: Attack[];
  activeBuffs: ActiveCombatBuff[];
  onUpdateActiveBuffs: (buffs: ActiveCombatBuff[]) => void;
  selectedLanguageEffectIds: string[];
  onUpdateSelectedLanguageEffects: (ids: string[]) => void;
  learnedLanguages: LearnedLanguage[];
  skillOptions: string[];
  isOpen: boolean;
  onToggle: () => void;
}

export function ActiveBuffsSection({
  attacks,
  activeBuffs,
  onUpdateActiveBuffs,
  selectedLanguageEffectIds,
  onUpdateSelectedLanguageEffects,
  learnedLanguages,
  skillOptions,
  isOpen,
  onToggle,
}: ActiveBuffsSectionProps) {
  const [buffDraft, setBuffDraft] = useState<{
    name: string;
    kind: ActiveCombatBuff["kind"];
    value: number;
    formula: string;
    targetSkill: string;
    targetAttribute: string;
    targetAttackId: string;
    isTemporary: boolean;
  }>({
    name: "",
    kind: "attack_pool_bonus",
    value: 1,
    formula: "",
    targetSkill: "",
    targetAttribute: "",
    targetAttackId: "",
    isTemporary: true,
  });

  const addManualBuff = () => {
    if (!buffDraft.name.trim()) {
      toast.warning("Nome do buff obrigatório");
      return;
    }

    const needsFormula =
      buffDraft.kind === "damage_formula_add" || buffDraft.kind === "damage_formula_replace";
    if (needsFormula && !buffDraft.formula.trim()) {
      toast.warning("Informe a fórmula do buff");
      return;
    }

    const buff: ActiveCombatBuff = {
      id: `buff-${Date.now()}`,
      name: buffDraft.name.trim(),
      kind: buffDraft.kind,
      source: "custom",
      value: needsFormula ? undefined : Number(buffDraft.value || 0),
      formula: needsFormula ? buffDraft.formula.trim() : undefined,
      targetSkill: buffDraft.targetSkill.trim() || undefined,
      targetAttribute: buffDraft.targetAttribute.trim() || undefined,
      targetAttackId: buffDraft.targetAttackId || undefined,
      isTemporary: buffDraft.isTemporary,
      isActive: true,
    };

    onUpdateActiveBuffs([...activeBuffs, buff]);
    setBuffDraft((prev) => ({ ...prev, name: "", formula: "" }));
    toast.success(`Efeito "${buff.name}" ativado`);
  };

  const toggleManualBuff = (buffId: string) => {
    onUpdateActiveBuffs(
      activeBuffs.map((b) => (b.id === buffId ? { ...b, isActive: !b.isActive } : b))
    );
  };

  const removeManualBuff = (buffId: string) => {
    onUpdateActiveBuffs(activeBuffs.filter((b) => b.id !== buffId));
  };

  const activeLanguageEffects = useMemo(() => {
    const activeDefs = getActiveLanguageDefinitions({
      character: {
        learnedLanguages,
      },
    });

    return activeDefs.flatMap(({ definition }) =>
      definition.effects.map((effect, idx) => {
        const effectId = `lang:${definition.id}:${effect.type}:${effect.target || "all"}:${idx}`;
        return {
          effectId,
          label: `${definition.name} · ${effect.note || effect.type}`,
          definition,
          effect,
        };
      })
    );
  }, [learnedLanguages]);

  const buffFieldClass =
    "bg-zinc-950/80 border border-cyan-900/30 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all appearance-none cursor-pointer";

  const kindIcons: Record<string, React.ReactNode> = {
    damage_bonus: <Flame className="w-3 h-3 text-orange-400" />,
    attack_pool_bonus: <Zap className="w-3 h-3 text-cyan-400" />,
    skill_bonus: <Target className="w-3 h-3 text-emerald-400" />,
    attribute_bonus: <Activity className="w-3 h-3 text-blue-400" />,
    damage_formula_add: <Plus className="w-3 h-3 text-orange-300" />,
    damage_formula_replace: <ShieldAlert className="w-3 h-3 text-red-400" />,
  };

  return (
    <div className="rounded-xl border border-cyan-900/40 bg-zinc-950/40 backdrop-blur-md overflow-hidden shadow-2xl mb-4 group/section">
      <button
        onClick={onToggle}
        className="w-full px-4 py-4 flex items-center justify-between hover:bg-cyan-950/20 transition-all group/btn"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className={`absolute inset-0 bg-cyan-500/20 blur-md rounded-full transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`} />
            <div className={`p-2 rounded-xl bg-zinc-950/60 border transition-all duration-300 ${isOpen ? 'border-cyan-400 scale-110 shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'border-cyan-900/50 group-hover/btn:border-cyan-600'}`}>
              <Zap className={`w-4 h-4 transition-all duration-300 ${isOpen ? 'text-cyan-400' : 'text-cyan-700'}`} />
            </div>
          </div>
          <div className="flex flex-col items-start translate-y-[1px]">
            <span className="text-[11px] tracking-[0.25em] uppercase font-black text-cyan-100 leading-none" style={CINZEL_STYLE}>
              Efeitos Ativos
            </span>
            <span className="text-[9px] text-cyan-600/80 uppercase tracking-[0.15em] font-extrabold mt-1">
              {activeBuffs.filter(b => b.isActive).length + selectedLanguageEffectIds.length} modificadores em vigor
            </span>
          </div>
        </div>
        <div className={`p-1.5 rounded-full bg-cyan-950/30 border border-cyan-900/40 transition-all ${isOpen ? 'rotate-90 border-cyan-500/50' : ''}`}>
           <ChevronRight className="w-3.5 h-3.5 text-cyan-500/70" />
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-6 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 ease-out">

          {/* Linguagens */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-3 bg-cyan-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                <h4 className="text-[9px] uppercase tracking-[0.2em] text-cyan-400 font-black">
                  Linguagens Místicas
                </h4>
             </div>

            {activeLanguageEffects.length === 0 ? (
              <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/10 p-4 text-center border-dashed">
                <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">Sem conexões linguísticas ativas</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeLanguageEffects.map((entry) => {
                  const checked = selectedLanguageEffectIds.includes(entry.effectId);
                  const [title, desc] = entry.label.split(" · ");
                  return (
                    <label
                      key={entry.effectId}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden ${
                        checked
                          ? "bg-cyan-950/30 border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.1)]"
                          : "bg-zinc-900/20 border-zinc-800/80 hover:border-cyan-900/50 hover:bg-zinc-900/40"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...selectedLanguageEffectIds, entry.effectId]
                            : selectedLanguageEffectIds.filter((id) => id !== entry.effectId);
                          onUpdateSelectedLanguageEffects(next);
                        }}
                        className="h-4 w-4 rounded-lg border-cyan-900/50 bg-zinc-950 text-cyan-500 focus:ring-cyan-500/40 transition-all border-2"
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`text-[11px] font-black tracking-wide truncate ${checked ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                          {title}
                        </p>
                        <p className={`text-[10px] font-medium truncate leading-tight mt-0.5 ${checked ? 'text-cyan-400' : 'text-zinc-600'}`}>
                          {desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent" />

          {/* Buffs Manuais */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-3 bg-cyan-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                <h4 className="text-[9px] uppercase tracking-[0.2em] text-cyan-400 font-black">
                  Novo Modificador de Combate
                </h4>
             </div>

            <div className="rounded-2xl border border-cyan-950 bg-zinc-900/40 p-5 space-y-4 shadow-inner">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Essência do Efeito</label>
                  <input
                    value={buffDraft.name}
                    onChange={(e) => setBuffDraft((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Ex: Inspiração Heroica"
                    className={`w-full ${buffFieldClass} h-10`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Natureza</label>
                  <select
                    value={buffDraft.kind}
                    onChange={(e) => setBuffDraft((s) => ({ ...s, kind: e.target.value as any }))}
                    className={`w-full ${buffFieldClass} h-10 font-bold`}
                  >
                    <option value="attack_pool_bonus">Parada (+)</option>
                    <option value="damage_bonus">Dano Fixo (+)</option>
                    <option value="skill_bonus">Perícia (+)</option>
                    <option value="attribute_bonus">Atributo (+)</option>
                    <option value="damage_formula_add">Dano (Formula)</option>
                    <option value="damage_formula_replace">Dano (Subst.)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Magnitude</label>
                  {buffDraft.kind.includes('formula') ? (
                    <input
                      value={buffDraft.formula}
                      onChange={(e) => setBuffDraft((s) => ({ ...s, formula: e.target.value }))}
                      placeholder="Ex: 1d6"
                      className={`w-full ${buffFieldClass} h-10`}
                    />
                  ) : (
                    <input
                      type="number"
                      value={buffDraft.value}
                      onChange={(e) => setBuffDraft((s) => ({ ...s, value: Number(e.target.value) }))}
                      className={`w-full ${buffFieldClass} h-10 font-black text-center`}
                    />
                  )}
                </div>

                {buffDraft.kind === "skill_bonus" && (
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Foco Pericial</label>
                    <select
                      value={buffDraft.targetSkill}
                      onChange={(e) => setBuffDraft((s) => ({ ...s, targetSkill: e.target.value }))}
                      className={`w-full ${buffFieldClass} h-10`}
                    >
                      <option value="">Todas as perícias</option>
                      {skillOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}

                {buffDraft.kind === "attribute_bonus" && (
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Foco de Atributo</label>
                    <select
                      value={buffDraft.targetAttribute}
                      onChange={(e) => setBuffDraft((s) => ({ ...s, targetAttribute: e.target.value }))}
                      className={`w-full ${buffFieldClass} h-10`}
                    >
                      <option value="">Selecionar atributo...</option>
                      {ATTRIBUTES.map(a => <option key={a} value={a}>{cap(a)}</option>)}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[9px] uppercase text-zinc-500 font-black tracking-widest ml-1">Alvo do Golpe</label>
                  <select
                    value={buffDraft.targetAttackId}
                    onChange={(e) => setBuffDraft((s) => ({ ...s, targetAttackId: e.target.value }))}
                    className={`w-full ${buffFieldClass} h-10`}
                  >
                    <option value="">Todos os ataques</option>
                    {attacks.map(atk => <option key={atk.id} value={atk.id}>{atk.name}</option>)}
                  </select>
                </div>

                <div className="sm:col-span-2 flex items-end">
                   <button
                    onClick={(e) => {
                      e.preventDefault();
                      setBuffDraft(s => ({ ...s, isTemporary: !s.isTemporary }));
                    }}
                    className={`w-full flex items-center justify-center gap-2 h-10 rounded-xl border-2 transition-all text-[10px] font-black uppercase tracking-widest ${
                      buffDraft.isTemporary
                        ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                        : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {buffDraft.isTemporary ? <History className="w-4 h-4" /> : <Star className="w-4 h-4 shadow-[0_0_10px_rgba(16,185,129,0.4)]" />}
                    {buffDraft.isTemporary ? 'Carga Temporária' : 'Permanente'}
                  </button>
                </div>
              </div>

              <button
                onClick={addManualBuff}
                className="group relative w-full h-12 flex items-center justify-center overflow-hidden rounded-2xl bg-cyan-600 hover:bg-cyan-500 transition-all shadow-[0_10px_30px_rgba(8,145,178,0.2)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                <span className="relative text-[12px] font-black uppercase tracking-[0.3em] text-white">Incorporar Efeito</span>
              </button>
            </div>

            {/* Listagem */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between px-1">
                 <div className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    <h4 className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/80 font-black">
                      Modificadores Ativos
                    </h4>
                 </div>
              </div>

              {activeBuffs.length === 0 ? (
                <div className="py-12 text-center bg-zinc-950/40 rounded-3xl border border-zinc-900 border-dashed group/empty">
                   <div className="w-12 h-12 rounded-full bg-zinc-900/50 flex items-center justify-center mx-auto mb-4 border border-zinc-800 transition-all group-hover/empty:scale-110">
                      <Zap className="w-5 h-5 text-zinc-800" />
                   </div>
                   <p className="text-[10px] text-zinc-700 uppercase tracking-[0.2em] font-black">Fluxo de energia estável</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
                  {activeBuffs.map((buff) => (
                    <div
                      key={buff.id}
                      className={`group flex items-center justify-between p-4 rounded-3xl border transition-all relative overflow-hidden ${
                        buff.isActive
                          ? "bg-cyan-950/15 border-cyan-500/30 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                          : "bg-zinc-900/20 border-zinc-800/80 grayscale opacity-40 hover:opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0 relative z-10">
                        <div className={`p-2.5 rounded-2xl border-2 transition-all ${
                          buff.isActive ? 'bg-cyan-900/30 border-cyan-400/40 text-cyan-400' : 'bg-zinc-950 border-zinc-800 text-zinc-700'
                        }`}>
                          {kindIcons[buff.kind] || <Zap className="w-4 h-4" />}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className={`text-[13px] font-black tracking-tight truncate ${buff.isActive ? 'text-white' : 'text-zinc-600'}`}>
                              {buff.name}
                            </span>
                            {buff.isTemporary &&
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-tighter border border-amber-500/20">
                                <History className="w-2.5 h-2.5" /> TEMP
                              </span>
                            }
                          </div>
                          <div className="flex items-center gap-2.5 text-[9px] uppercase tracking-widest font-black opacity-60">
                             <span className={`truncate ${buff.isActive ? 'text-cyan-400' : 'text-zinc-700'}`}>
                                {buff.kind.replace(/_/g, ' ')}
                                {buff.value ? ` | ${buff.value >= 0 ? '+' : ''}${buff.value}` : buff.formula ? ` | ${buff.formula}` : ''}
                             </span>
                             {buff.targetSkill && <span className="text-emerald-500/80">· {buff.targetSkill}</span>}
                             {buff.targetAttribute && <span className="text-blue-500/80">· {cap(buff.targetAttribute)}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-4 relative z-10">
                        <button
                          onClick={() => toggleManualBuff(buff.id)}
                          className={`w-9 h-9 flex items-center justify-center rounded-2xl border-2 transition-all ${
                            buff.isActive
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-400 hover:scale-110 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                              : 'bg-zinc-950 border-zinc-800 text-zinc-700 hover:text-zinc-500'
                          }`}
                        >
                          <Activity className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeManualBuff(buff.id)}
                          className="w-9 h-9 flex items-center justify-center rounded-2xl bg-zinc-950/60 border-2 border-zinc-900 text-zinc-700 hover:text-red-500 hover:border-red-900/50 hover:bg-red-950/20 hover:scale-110 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
