import React, { useState } from "react";
import { Eye, AlertTriangle, Shield, Sword, Search, Zap, BookOpen, UserCheck, Flame, Dice6 } from "lucide-react";
import { toast } from "sonner";
import { CINZEL_STYLE } from "./types";
import { cap, rollNarrativePool } from "./utils";

type SocialLeverageLevel = "none" | "minor" | "major" | "extreme";

const SOCIAL_LEVERAGE: Record<
  SocialLeverageLevel,
  {
    label: string;
    color: string;
    border: string;
    effect: string;
  }
> = {
  none: {
    label: "Sem Alavanca",
    color: "text-zinc-400",
    border: "border-zinc-700/40",
    effect: "Sem leitura prévia do alvo: -2 dados em testes sociais relevantes.",
  },
  minor: {
    label: "Alavanca Menor",
    color: "text-blue-300",
    border: "border-blue-800/40",
    effect: "Neutraliza penalidades circunstanciais; argumento em dificuldade normal.",
  },
  major: {
    label: "Alavanca Maior",
    color: "text-amber-300",
    border: "border-amber-800/40",
    effect: "+2 dados em Carisma/Presença e cada sucesso social abre +1 Porta adicional.",
  },
  extreme: {
    label: "Alavanca Extrema",
    color: "text-red-300",
    border: "border-red-800/40",
    effect: "Teste de resistência do alvo cai para dificuldade 1 ou concede 2 testes bônus focados em colapso mental.",
  },
};

const SOCIAL_POSTURES = [
  {
    id: "ofensiva",
    name: "Ofensiva Brutal",
    icon: <Sword className="w-4 h-4" />,
    style: "Confrontar, oprimir, impor autoridade (Justiceiro/Tirano).",
    attack: "Presença + Intimidação",
    attribute: "carisma",
    skills: ["Intimidação"],
    defense: "Vontade (pura)",
    success: "Abre 1 Porta e aplica condição Abalado.",
    fail: "Alvo ignora a ameaça e recebe +1 dado para revidar.",
    color: "from-red-600/20 to-zinc-950/40",
    accent: "text-red-400",
    border: "border-red-900/40",
  },
  {
    id: "subterfugio",
    name: "Subterfúgio Teatral",
    icon: <Zap className="w-4 h-4" />,
    style: "Falsa empatia, sedução e meia-verdade (Vidente/Demônio/Erro).",
    attack: "Manipulação + Lábia/Atuação",
    attribute: "manipulacao",
    skills: ["Lábia", "Diplomacia"],
    defense: "Percepção + Empatia",
    success: "Abre 1 Porta e planta paranoia sutil.",
    fail: "Falha mágica pode gerar Corrupção passiva no ambiente.",
    color: "from-amber-600/20 to-zinc-950/40",
    accent: "text-amber-400",
    border: "border-amber-800/40",
  },
  {
    id: "deflexao",
    name: "Deflexão Analítica",
    style: "Expor lacunas e desmontar lógica (Paragon/Torre Branca).",
    icon: <Shield className="w-4 h-4" />,
    attack: "Inteligência + Direito/Investigação",
    attribute: "inteligencia",
    skills: ["Direito", "Investigação"],
    defense: "Teste de Ataque do oponente",
    success: "Anula argumento alheio e ganha +3 de Defesa social no próximo ataque.",
    fail: "Você perde o ritmo e cede iniciativa narrativa.",
    color: "from-blue-600/20 to-zinc-950/40",
    accent: "text-blue-400",
    border: "border-blue-900/40",
  },
];

const TENSION_PHASES = [
  {
    id: 1,
    name: "Fase 1 · Observação Opressiva",
    desc: "Superfície civil intacta. Leitura de aura passiva, sem ruptura imediata.",
  },
  {
    id: 2,
    name: "Fase 2 · Sussurros do Abismo",
    desc: "Falhas e Corrupção começam a distorcer a sala: calafrios, tiques e sombras anormais.",
  },
  {
    id: 3,
    name: "Fase 3 · Ruptura do Salão",
    desc: "A máscara cai. Negociação termina e a cena vira Iniciativas Livres imediatamente.",
  },
];

export interface SocialIntrigueSectionProps {
  spiritualityCurrent: number;
  getAttr: (name: string) => number;
  getSkill: (name: string) => number;
  onSpendPE?: (amount: number) => void;
  onOpenNarrativeDiceRoller?: (config: any) => void;
}

export function SocialIntrigueSection({
  spiritualityCurrent,
  getAttr,
  getSkill,
  onSpendPE,
  onOpenNarrativeDiceRoller,
}: SocialIntrigueSectionProps) {
  const [socialTargetWill, setSocialTargetWill] = useState(4);
  const [socialTargetStatus, setSocialTargetStatus] = useState(1);
  const [socialOpenedDoors, setSocialOpenedDoors] = useState(0);
  const [socialLeverage, setSocialLeverage] = useState<SocialLeverageLevel>("minor");
  const [socialPosture, setSocialPosture] = useState<(typeof SOCIAL_POSTURES)[number]["id"]>("subterfugio");
  const [socialSkillByPosture, setSocialSkillByPosture] = useState<Record<string, string>>({
    ofensiva: "Intimidação",
    subterfugio: "Lábia",
    deflexao: "Investigação",
  });
  const [socialBonus, setSocialBonus] = useState(0);
  const [socialDefenseDifficulty, setSocialDefenseDifficulty] = useState(2);
  const [socialUseArcane, setSocialUseArcane] = useState(false);
  const [socialPeSpend, setSocialPeSpend] = useState(1);
  const [lastSocialRoll, setLastSocialRoll] = useState<{
    pool: number;
    successes: number;
    corruption: number;
    acting: number;
    symbols: string;
    diceFaces: string[];
    openedDoors: number;
    success: boolean;
    peSpent: number;
  } | null>(null);
  const [tensionPhase, setTensionPhase] = useState<1 | 2 | 3>(1);

  const socialTotalDoors = Math.max(1, Math.ceil(Math.max(0, socialTargetWill) / 2) + Math.max(0, socialTargetStatus));
  const socialDoorsOpenedClamped = Math.max(0, Math.min(socialOpenedDoors, socialTotalDoors));
  const socialDoorsRemaining = Math.max(0, socialTotalDoors - socialDoorsOpenedClamped);
  const selectedLeverage = SOCIAL_LEVERAGE[socialLeverage];
  const selectedPosture = SOCIAL_POSTURES.find((p) => p.id === socialPosture) ?? SOCIAL_POSTURES[0];
  const selectedSocialSkill =
    socialSkillByPosture[socialPosture] ?? selectedPosture.skills[0] ?? "Intimidação";
  const socialLeverageMod = socialLeverage === "none" ? -2 : socialLeverage === "major" ? 2 : 0;
  const socialArcaneBonus = socialUseArcane ? 1 : 0;

  const socialAttrPool = getAttr(selectedPosture.attribute);
  const socialSkillPool = getSkill(selectedSocialSkill);
  const socialFinalPool = Math.max(
    0,
    socialAttrPool + socialSkillPool + socialBonus + socialLeverageMod + socialArcaneBonus,
  );

  const rollSocialAttack = () => {
    const peCost = socialUseArcane ? Math.max(1, Number(socialPeSpend || 1)) : 0;

    if (peCost > 0) {
      if (spiritualityCurrent < peCost) {
        toast.warning("PE insuficiente para infusão arcana", {
          description: `PE atual: ${spiritualityCurrent} | custo configurado: ${peCost}.`,
        });
        return;
      }
      onSpendPE?.(peCost);
    }

    const { safePool, successes, corrupcao, atuacao, symbols, diceFaces } = rollNarrativePool(socialFinalPool);
    if (safePool <= 0) {
      toast.warning("Ataque social sem dados", {
        description: "Ajuste postura, perícia, alavanca ou bônus para gerar pelo menos 1 dado.",
      });
      return;
    }

    const success = successes >= Math.max(1, socialDefenseDifficulty);
    const openedDoors = success ? 1 + (socialLeverage === "major" ? 1 : 0) : 0;
    const nextPhase = corrupcao > 0 ? Math.min(3, tensionPhase + 1) : tensionPhase;

    if (corrupcao > 0) setTensionPhase(nextPhase as 1 | 2 | 3);
    if (openedDoors > 0) setSocialOpenedDoors((v) => Math.min(socialTotalDoors, v + openedDoors));

    setLastSocialRoll({
      pool: safePool,
      successes,
      corruption: corrupcao,
      acting: atuacao,
      symbols,
      diceFaces,
      openedDoors,
      success,
      peSpent: peCost,
    });

    const baseLabel = success ? "Duelo Social vencido" : "Duelo Social resistido pelo alvo";
    const detail = `Parada ${safePool} | DT alvo ${socialDefenseDifficulty} | [${symbols}]${
      openedDoors ? ` | +${openedDoors} Porta(s)` : ""
    }${corrupcao ? ` | Corrupção ${corrupcao}` : ""}${peCost ? ` | PE gasto ${peCost}` : ""}`;

    if (success) {
      toast.success(baseLabel, { description: detail });
    } else {
      toast.error(baseLabel, { description: detail });
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header e status do alvo */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-600/20 to-amber-900/20 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-2xl border border-amber-800/30 bg-zinc-950/80 shadow-2xl backdrop-blur-sm overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:rotate-12 transition">
            <UserCheck className="w-24 h-24 text-amber-500" />
          </div>

          <div className="flex flex-col gap-1.5 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              <span className="text-[13px] tracking-[0.2em] font-bold uppercase text-amber-400" style={CINZEL_STYLE}>
                Jogo das Máscaras
              </span>
            </div>
            <span className="text-[11px] text-zinc-400/90 italic ml-4">Mecânica de Duelo e Intriga Social: observe a postura para encontrar fraquezas.</span>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="flex flex-col items-end px-3 py-1.5 rounded-xl border border-amber-800/20 bg-amber-950/20">
               <span className="text-[9px] uppercase text-amber-500/60 font-bold tracking-tighter">PE Disponível</span>
               <span className="text-sm font-serif text-amber-200">{spiritualityCurrent}</span>
            </div>
            <div className="flex flex-col items-end px-3 py-1.5 rounded-xl border border-violet-800/20 bg-violet-950/20">
               <span className="text-[9px] uppercase text-violet-400/60 font-bold tracking-tighter">Portas Abertas</span>
               <span className="text-sm font-serif text-violet-300">{socialDoorsOpenedClamped} / {socialTotalDoors}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Resistência do Alvo e Portas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 grid grid-cols-2 gap-3">
           <div className="group flex flex-col gap-2 rounded-xl border border-zinc-800/40 bg-zinc-900/40 p-4 hover:border-zinc-700/60 transition shadow-inner">
              <label className="flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Vontade do Alvo</span>
                <div className="flex items-center gap-3">
                  <Flame className="w-4 h-4 text-orange-500/60" />
                  <input
                    type="number"
                    min={0}
                    value={socialTargetWill}
                    onChange={(e) => setSocialTargetWill(Math.max(0, Number(e.target.value || 0)))}
                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-xl font-serif text-zinc-200"
                  />
                </div>
              </label>
           </div>

           <div className="group flex flex-col gap-2 rounded-xl border border-zinc-800/40 bg-zinc-900/40 p-4 hover:border-zinc-700/60 transition shadow-inner">
              <label className="flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Status Social</span>
                <div className="flex items-center gap-3">
                  <Zap className="w-4 h-4 text-violet-500/60" />
                  <input
                    type="number"
                    min={0}
                    value={socialTargetStatus}
                    onChange={(e) => setSocialTargetStatus(Math.max(0, Number(e.target.value || 0)))}
                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-xl font-serif text-zinc-200"
                  />
                </div>
              </label>
           </div>
        </div>

        <div className="md:col-span-4 flex flex-col items-center justify-center gap-1 rounded-xl border border-amber-600/40 bg-gradient-to-b from-amber-950/30 to-amber-950/10 p-4 shadow-lg ring-1 ring-amber-500/10">
          <span className="text-[10px] text-amber-500 uppercase font-black tracking-widest">Barreira Total</span>
          <div className="relative">
            <span className="text-4xl text-amber-300 font-serif drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]">{socialTotalDoors}</span>
            <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <span className="text-[9px] text-amber-600/80 text-center font-medium mt-1 leading-tight">ceil(Vontade/2) + Status</span>
        </div>
      </div>

      {/* Controle de Portas Abertas */}
      <div className="flex items-center p-3 rounded-2xl bg-zinc-900/40 border border-zinc-800/50 gap-4">
        <div className="flex items-center gap-2">
           <button
            onClick={() => setSocialOpenedDoors((v) => Math.max(0, v - 1))}
            className="w-9 h-9 rounded-xl border border-zinc-700/50 bg-zinc-800 hover:bg-zinc-700 transition flex items-center justify-center text-zinc-300"
          >-</button>

          <div className="flex flex-col items-center min-w-[100px]">
            <span className="text-sm font-bold text-zinc-200 tracking-tighter">
              {socialDoorsOpenedClamped} <span className="text-zinc-600 mx-1">/</span> {socialTotalDoors}
            </span>
            <div className="w-full h-1 bg-zinc-800 rounded-full mt-1 overflow-hidden">
               <div
                 className="h-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
                 style={{ width: `${(socialDoorsOpenedClamped / socialTotalDoors) * 100}%` }}
               />
            </div>
          </div>

          <button
            onClick={() => setSocialOpenedDoors((v) => Math.min(socialTotalDoors, v + 1))}
            className="w-9 h-9 rounded-xl border border-zinc-700/50 bg-zinc-800 hover:bg-zinc-700 transition flex items-center justify-center text-zinc-300"
          >+</button>
        </div>

        <button
          onClick={() => setSocialOpenedDoors(0)}
          className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 text-[10px] text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition uppercase tracking-tighter"
        >Zerar</button>

        <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-900/20 bg-emerald-950/10">
          <div className={`w-1.5 h-1.5 rounded-full ${socialDoorsRemaining === 0 ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "bg-zinc-600"}`} />
          <span className={`text-[10px] font-bold uppercase tracking-wider ${socialDoorsRemaining === 0 ? "text-emerald-400" : "text-zinc-500"}`}>
            {socialDoorsRemaining === 0 ? "Máscara Despedaçada" : `${socialDoorsRemaining} Portas Restantes`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Posturas */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 px-1">
             <Sword className="w-3.5 h-3.5 text-zinc-500" />
             <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Filosofia de Confronto</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {SOCIAL_POSTURES.map((posture) => {
              const selected = posture.id === socialPosture;
              return (
                <button
                  key={posture.id}
                  onClick={() => setSocialPosture(posture.id)}
                  className={`group relative text-left rounded-xl border p-4 transition-all duration-300 overflow-hidden ${
                    selected
                      ? `${posture.border} bg-gradient-to-br ${posture.color} shadow-lg scale-[1.02]`
                      : "border-zinc-800/40 bg-zinc-900/40 hover:bg-zinc-800/40 hover:border-zinc-700/60"
                  }`}
                >
                  <div className={`absolute top-0 right-0 p-4 opacity-5 -rotate-12 transition ${selected ? 'opacity-10 scale-150' : 'group-hover:opacity-10 group-hover:scale-110'}`}>
                    {posture.icon}
                  </div>

                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className={`p-1.5 rounded-lg border ${selected ? posture.border + " bg-zinc-950/40 shadow-inner" : "border-zinc-800 bg-zinc-950/20"}`}>
                       <div className={selected ? posture.accent : "text-zinc-600"}>{posture.icon}</div>
                    </div>
                    <span className={`text-xs font-bold ${selected ? posture.accent : "text-zinc-300"}`}>{posture.name}</span>
                  </div>

                  <p className="text-[10px] text-zinc-500 leading-relaxed mb-3 pr-8">{posture.style}</p>

                  <div className="flex flex-wrap gap-4 pt-3 border-t border-zinc-800/30">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] uppercase font-black text-zinc-600">Investida</span>
                      <span className="text-[10px] text-zinc-300 font-medium">{posture.attack}</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] uppercase font-black text-zinc-600">Paredão</span>
                      <span className="text-[10px] text-zinc-400 italic">{posture.defense}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Leverage e Configurações */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 px-1">
               <Zap className="w-3.5 h-3.5 text-zinc-500" />
               <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Trunfo Narrativo</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(SOCIAL_LEVERAGE) as SocialLeverageLevel[]).map((key) => {
                const item = SOCIAL_LEVERAGE[key];
                const selected = key === socialLeverage;
                return (
                  <button
                    key={key}
                    onClick={() => setSocialLeverage(key)}
                    className={`relative text-left rounded-xl border px-3 py-2.5 transition-all duration-200 ${
                      selected
                        ? `${item.border} bg-zinc-800/80 shadow-md ring-1 ring-inset ${item.border}`
                        : "border-zinc-800/40 bg-zinc-900/40 hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className={`p-1 rounded mb-1.5 w-fit ${selected ? 'bg-zinc-950/40' : 'bg-transparent'}`}>
                       <span className={`text-[10px] font-black ${selected ? item.color : "text-zinc-600"}`}>{item.label}</span>
                    </div>
                    <p className="text-[9px] text-zinc-500 leading-[1.3] line-clamp-2">{item.effect}</p>
                    {selected && <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full ${item.color.replace('text-', 'bg-')}`} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4 p-5 rounded-2xl border border-zinc-800/50 bg-gradient-to-br from-zinc-900/50 to-zinc-950 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Flame className="w-20 h-20 text-orange-500" />
             </div>

             <div className="flex items-center gap-2 mb-1">
               <Flame className="w-3.5 h-3.5 text-orange-400" />
               <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Imposição Marcial</span>
             </div>

             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="flex items-center gap-3 group cursor-pointer w-fit">
                      <div
                        className={`relative w-10 h-5 rounded-full transition-colors duration-300 ring-2 ring-zinc-800 ${socialUseArcane ? 'bg-orange-600 shadow-[0_0_10px_rgba(234,88,12,0.4)]' : 'bg-zinc-700'}`}
                      >
                        <input
                          type="checkbox"
                          checked={socialUseArcane}
                          onChange={(e) => setSocialUseArcane(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${socialUseArcane ? 'translate-x-5' : 'translate-x-0'}`} />
                      </div>
                      <span className={`text-xs font-bold transition-colors ${socialUseArcane ? 'text-orange-300' : 'text-zinc-500'}`}>Infusão Ardente</span>
                    </label>
                  </div>

                  {socialUseArcane && (
                    <div className="flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase font-black text-zinc-600 mb-1">Impacto em PE</span>
                        <div className="flex items-center gap-2 bg-black/30 rounded-lg p-1 px-2 border border-orange-900/20">
                          <input
                            type="number"
                            min={1}
                            value={socialPeSpend}
                            onChange={(e) => setSocialPeSpend(Math.max(1, Number(e.target.value || 1)))}
                            className="w-12 bg-transparent border-none focus:ring-0 text-sm font-serif text-orange-200 p-0"
                          />
                          <Zap className="w-3 h-3 text-orange-500/60" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1 min-w-[80px]">
                   <span className="text-[9px] uppercase text-zinc-600 font-bold tracking-widest">Total</span>
                   <div className="text-3xl font-serif text-amber-200 drop-shadow-[0_0_8px_rgba(252,211,77,0.2)]">
                      {socialFinalPool}
                   </div>
                   <span className="text-[8px] uppercase text-zinc-500 font-black">Dados</span>
                </div>
             </div>

             <div className="flex gap-2.5 mt-2">
                <button
                  onClick={() => {
                    if (onOpenNarrativeDiceRoller) {
                      onOpenNarrativeDiceRoller({
                        actionName: `Duelo Social: ${selectedPosture.name}`,
                        skillName: selectedSocialSkill,
                        attrPool: Math.max(0, socialAttrPool),
                        skillPool: Math.max(0, socialSkillPool),
                        bonusPool: socialBonus + socialLeverageMod + socialArcaneBonus,
                      });
                      return;
                    }
                    rollSocialAttack();
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-black text-xs font-black uppercase tracking-tighter transition-all hover:shadow-[0_0_15px_rgba(245,158,11,0.4)] active:scale-95"
                >
                  Confrontar Alvo
                </button>
                <button
                  onClick={rollSocialAttack}
                  className="px-3 py-2.5 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition"
                  title="Rolar Rápido"
                >
                  <Dice6 className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>
      </div>

      {/* Relatório de Dados */}
      {lastSocialRoll && (
        <div className="animate-in slide-in-from-top-4 duration-300 flex flex-col gap-4 p-5 rounded-2xl border border-zinc-800 bg-black/40 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-zinc-800/50 pb-3">
             <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${lastSocialRoll.success ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className={`text-[11px] font-bold uppercase tracking-wider ${lastSocialRoll.success ? 'text-emerald-400' : 'text-red-400'}`}>
                  {lastSocialRoll.success ? "Vitória Dialética" : "Aparado pela Vontade"}
                </span>
             </div>
             <span className="text-[10px] text-zinc-600 font-mono">Dificuldade DT: {socialDefenseDifficulty}</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
             <div className="flex flex-col">
                <span className="text-[9px] uppercase font-black text-zinc-600 mb-1">Sucessos</span>
                <span className="text-xl font-serif text-white">{lastSocialRoll.successes}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[9px] uppercase font-black text-zinc-600 mb-1">Corrupção</span>
                <span className="text-xl font-serif text-zinc-400">{lastSocialRoll.corruption}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[9px] uppercase font-black text-zinc-600 mb-1">Atuação</span>
                <span className="text-xl font-serif text-zinc-400">{lastSocialRoll.acting}</span>
             </div>
             <div className="flex flex-col">
                <span className="text-[9px] uppercase font-black text-zinc-600 mb-1">Gasto PE</span>
                <span className="text-xl font-serif text-orange-300">{lastSocialRoll.peSpent}</span>
             </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {lastSocialRoll.diceFaces.map((face, idx) => (
              <div
                key={`social-face-${idx}`}
                className="w-8 h-8 rounded-lg border border-zinc-800 bg-zinc-950 flex items-center justify-center text-sm shadow-inner group-hover:border-zinc-700 transition"
              >
                <span className={face === '✦' ? 'text-amber-400' : face === '👁' ? 'text-violet-400' : face.includes('🎭') ? 'text-emerald-400' : 'text-zinc-600'}>
                  {face}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 text-[10px] text-zinc-500 italic p-3 rounded-lg bg-zinc-950/40 border border-zinc-900 border-dashed">
            {lastSocialRoll.success
              ? `Os argumentos perfuraram a psique do alvo. ${lastSocialRoll.openedDoors} porta(s) foram destrancadas.`
              : "O alvo resistiu às investidas. Considere mudar de postura ou oferecer uma alavanca real."}
          </div>
        </div>
      )}

      {/* Relógio de Tensão Digital */}
      <div className="flex flex-col gap-4 p-5 rounded-2xl border border-zinc-800/40 bg-zinc-900/20">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-zinc-600" />
            <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Clima Narrativo</span>
          </div>
          <div className="flex gap-1.5">
             {[1,2,3].map(p => (
               <div key={`tension-dot-${p}`} className={`w-1.5 h-1.5 rounded-full ${tensionPhase >= p ? (p === 3 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-violet-500') : 'bg-zinc-800'}`} />
             ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {TENSION_PHASES.map((phase) => {
            const active = phase.id === tensionPhase;
            const isCritical = phase.id === 3;
            return (
              <button
                key={phase.id}
                onClick={() => setTensionPhase(phase.id as 1 | 2 | 3)}
                className={`relative text-left rounded-xl border p-4 transition-all duration-300 overflow-hidden ${
                  active
                    ? isCritical
                      ? "border-red-600/50 bg-red-950/20 shadow-[0_0_15px_rgba(185,28,28,0.1)] scale-[1.03] z-10"
                      : "border-violet-600/50 bg-violet-950/20 shadow-[0_0_15px_rgba(124,58,237,0.1)] scale-[1.03] z-10"
                    : "border-zinc-800/40 bg-zinc-950/40 hover:bg-zinc-900/60"
                }`}
              >
                <div className="flex flex-col gap-1.5 relative z-10">
                   <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold ${active ? (isCritical ? 'text-red-400' : 'text-violet-400') : 'text-zinc-500'}`}>
                        {phase.name.split('·')[0]}
                      </span>
                      {active && <div className={`w-1 h-1 rounded-full animate-ping ${isCritical ? 'bg-red-500' : 'bg-violet-500'}`} />}
                   </div>
                   <span className={`text-xs font-bold leading-tight ${active ? 'text-zinc-100' : 'text-zinc-600'}`}>{phase.name.split('·')[1]}</span>
                   <p className="text-[10px] text-zinc-500/80 leading-relaxed mt-1">{phase.desc}</p>
                </div>
                {active && (
                  <div className={`absolute -bottom-1 -right-1 opacity-10 transition ${isCritical ? 'text-red-400' : 'text-violet-400'}`}>
                    <AlertTriangle className="w-12 h-12" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Veredito */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 px-1">
           <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
           <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Veredito · Ruptura</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-900/30 bg-gradient-to-br from-emerald-950/20 to-zinc-950 p-5 hover:border-emerald-700/40 transition-all duration-300">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-emerald-900/30 border border-emerald-800/40">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-sm font-bold text-emerald-300">Ceder ao Argumento</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                O alvo aceita os termos e submete sua vontade. Esta é a vitória ideal, preservando a coerência social sem retaliação imediata.
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-red-900/30 bg-gradient-to-br from-red-950/20 to-zinc-950 p-5 hover:border-red-700/40 transition-all duration-300">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-red-900/30 border border-red-800/40">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                </div>
                <span className="text-sm font-bold text-red-300">Surto e Colapso</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                A máscara cai violentamente. O alvo perde a civilidade, inicia iniciativas livres e recebe condições mentais severas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
