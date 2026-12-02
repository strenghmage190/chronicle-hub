import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Wand2,
  BookOpen,
  Dice6,
  Trash2,
  Zap,
  Search,
  Plus,
  AlertTriangle,
  Info,
  Flame,
  Star
} from "lucide-react";
import { toast } from "sonner";
import { LearnedParticle, Ritual } from "../../../../../../types";
import { CIN_STYLE_VIOLET, CINZEL_STYLE } from "./types";
import { cap, normalizeText, rollNarrativePool } from "./utils";

const MAGIC_CATEGORIES = {
  funcao: ["al", "ar", "im", "am", "et", "as", "in", "ev", "an", "il", "it", "un", "es", "lues"],
  objeto: ["ivi", "ali", "exa", "ora", "eli", "ani", "azi", "ala", "eva", "omu", "pneuma", "hypnos", "locus"],
  caracteristica: [
    "ig", "quan", "aer", "mun", "lum", "ten", "imu", "phys", "divinatio", "miasma", "fatum", "rat", "kronos", "kaos", "machina",
  ],
};

type ParticleCategory = "funcao" | "objeto" | "caracteristica" | "complemento";

function getParticleCategories(p: LearnedParticle): ParticleCategory[] {
  const categories = new Set<ParticleCategory>();
  const palavra = normalizeText(p.palavra || p.name);
  if (MAGIC_CATEGORIES.funcao.includes(palavra)) categories.add("funcao");
  if (MAGIC_CATEGORIES.objeto.includes(palavra)) categories.add("objeto");
  if (MAGIC_CATEGORIES.caracteristica.includes(palavra)) categories.add("caracteristica");

  const typeStr = normalizeText(p.type || "");
  if (typeStr.includes("funcao") || typeStr.includes("verbo")) categories.add("funcao");
  if (typeStr.includes("objeto") || typeStr.includes("substantivo")) categories.add("objeto");
  if (typeStr.includes("caracteristica") || typeStr.includes("elemento")) categories.add("caracteristica");

  if (!categories.size) categories.add("complemento");
  return Array.from(categories);
}

function buildStructuredRitual(
  funcao: LearnedParticle | null,
  objeto: LearnedParticle | null,
  caract: LearnedParticle | null,
  intent: string,
): { ritual?: Omit<Ritual, "id">; error?: string } {
  if (!funcao || !objeto) {
    return { error: "Um feitiço precisa de ao menos uma Função e um Objeto." };
  }

  const parts = [funcao, objeto, caract].filter(Boolean) as LearnedParticle[];
  const fraseMagica = parts.map((p) => cap(p.palavra || p.name)).join(" ");
  const titleTraduzido = parts.map((p) => p.name).join(" + ");

  const description = [
    `FRASE MÁGICA | ${fraseMagica}`,
    `TRADUÇÃO | ${titleTraduzido}`,
    `INTENÇÃO | ${intent || "Nenhuma intenção declarada."}`,
    "INFO | DT e Nível de Falha/Dano base devem ser definidos pelo Narrador.",
  ].join("\n");

  return {
    ritual: {
      name: titleTraduzido,
      description,
    },
  };
}

function findParticleByToken(
  token: string,
  particles: LearnedParticle[],
  usedIds: Set<number>,
): LearnedParticle | null {
  const normalizedToken = normalizeText(token);
  if (!normalizedToken) return null;

  return (
    particles.find((p) => {
      if (usedIds.has(p.id)) return false;
      const name = normalizeText(p.name || "");
      const palavra = normalizeText(p.palavra || "");
      return (
        name.startsWith(normalizedToken) ||
        palavra.startsWith(normalizedToken) ||
        name.includes(` ${normalizedToken}`) ||
        palavra.includes(` ${normalizedToken}`)
      );
    }) || null
  );
}

function buildQuickRitualFromCommand(
  command: string,
  particles: LearnedParticle[],
): { ritual?: Omit<Ritual, "id">; error?: string } {
  const tokens = command
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length < 2) return { error: "Ex.: ev exa invoca inanimado" };

  const used = new Set<number>();
  const first = findParticleByToken(tokens[0], particles, used);
  if (!first) return { error: `Partícula "${tokens[0]}" não encontrada.` };
  used.add(first.id);

  const second = findParticleByToken(tokens[1], particles, used);
  if (!second) return { error: `Partícula "${tokens[1]}" não encontrada.` };

  const intent = tokens.slice(2).join(" ").trim() || "Efeito em branco.";
  const titleTraduzido = `${first.name} + ${second.name}`;
  const fraseMagica = `${cap(first.palavra || first.name)} ${cap(second.palavra || second.name)}`;

  const description = [
    `FRASE MÁGICA | ${fraseMagica}`,
    `TRADUÇÃO | ${titleTraduzido}`,
    `INTENÇÃO | ${intent}`,
    "INFO | Feitiço livre: narrador define escala, DT e custo final.",
  ].join("\n");

  return {
    ritual: {
      name: titleTraduzido,
      description,
    },
  };
}

export function SpellCardContent({ desc }: { desc: string }) {
  if (!desc.includes("|")) {
    return (
      <p className="text-xs text-zinc-400 whitespace-pre-wrap px-3 py-2">
        {desc.replace(/\*\*/g, "")}
      </p>
    );
  }

  const lines = desc
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-1 px-3 py-3 bg-violet-950/20 border-t border-violet-900/40">
      {lines.map((line, i) => {
        const [headRaw, ...rest] = line.split("|");
        const head = (headRaw || "").trim().toUpperCase();
        const value = rest.join("|").trim();
        if (!value) return null;

        if (head === "FRASE MÁGICA") {
          return (
            <div key={`${head}-${i}`} className="rounded border border-violet-800/50 bg-violet-900/30 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-violet-400">Frase Arcana</p>
              <p className="text-sm text-violet-200" style={CINZEL_STYLE}>
                {value}
              </p>
            </div>
          );
        }

        if (head === "TRADUÇÃO") {
          return (
            <p key={`${head}-${i}`} className="text-xs text-zinc-300">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 mr-1">Conjuração</span>
              {value}
            </p>
          );
        }

        if (head === "INTENÇÃO") {
          return (
            <p key={`${head}-${i}`} className="text-xs text-amber-200">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 mr-1">Intenção</span>
              "{value}"
            </p>
          );
        }

        if (head === "INFO") {
          return (
            <p key={`${head}-${i}`} className="text-[10px] uppercase italic text-zinc-500 border-t border-violet-900/30 pt-1 mt-1">
              {value}
            </p>
          );
        }

        return (
          <p key={`${head}-${i}`} className="text-xs text-zinc-300">
            {value}
          </p>
        );
      })}
    </div>
  );
}

export interface GrimoireSectionProps {
  magicParticles: LearnedParticle[];
  currentSpells: Ritual[];
  sequence: number;
  onUpdateSpells: (spells: Ritual[]) => void;
  onCreateQuickRitual?: (ritual: Omit<Ritual, "id">) => void;
  onOpenNarrativeDiceRoller?: (config: any) => void;
  getAttr: (name: string) => number;
  getSkill: (name: string) => number;
  getOccultismPoints: () => number;
}

export function GrimoireSection({
  magicParticles,
  currentSpells,
  sequence,
  onUpdateSpells,
  onCreateQuickRitual,
  onOpenNarrativeDiceRoller,
  getAttr,
  getSkill,
  getOccultismPoints,
}: GrimoireSectionProps) {
  const [builderMode, setBuilderMode] = useState<"visual" | "manual">("visual");
  const [quickSpellCommand, setQuickSpellCommand] = useState("");
  const [spellBuilder, setSpellBuilder] = useState({
    funcao: "" as string | number,
    objeto: "" as string | number,
    caract: "" as string | number,
    intent: "",
  });

  const indexedParticles = useMemo(() => {
    return (magicParticles || []).map((particle, idx) => {
      const parsedId = Number((particle as any)?.id);
      if (Number.isFinite(parsedId)) return { ...particle, id: parsedId };
      return { ...particle, id: -(idx + 1) };
    });
  }, [magicParticles]);

  const knownParticles = useMemo(() => {
    const grouped: Record<ParticleCategory, LearnedParticle[]> = {
      funcao: [],
      objeto: [],
      caracteristica: [],
      complemento: [],
    };
    const seenByCategory: Record<ParticleCategory, Set<number>> = {
      funcao: new Set<number>(),
      objeto: new Set<number>(),
      caracteristica: new Set<number>(),
      complemento: new Set<number>(),
    };

    indexedParticles.forEach((p) => {
      for (const category of getParticleCategories(p)) {
        if (!seenByCategory[category].has(p.id)) {
          seenByCategory[category].add(p.id);
          grouped[category].push(p);
        }
      }
    });

    return grouped;
  }, [indexedParticles]);

  const visualSelectorOptions = useMemo(() => {
    const mergeWithComplemento = (base: LearnedParticle[]) => {
      const seen = new Set<number>();
      const merged: LearnedParticle[] = [];

      for (const p of [...base, ...knownParticles.complemento]) {
        if (seen.has(p.id)) continue;
        seen.add(p.id);
        merged.push(p);
      }

      return merged;
    };

    return {
      funcao: mergeWithComplemento(knownParticles.funcao),
      objeto: mergeWithComplemento(knownParticles.objeto),
      caracteristica: mergeWithComplemento(knownParticles.caracteristica),
    };
  }, [knownParticles]);

  const handleCreateCombatMagic = () => {
    let parsed: { ritual?: Omit<Ritual, "id">; error?: string };

    if (builderMode === "visual") {
      const getParticle = (id: string | number) =>
        indexedParticles.find((p) => p.id.toString() === id.toString()) || null;
      parsed = buildStructuredRitual(
        getParticle(spellBuilder.funcao),
        getParticle(spellBuilder.objeto),
        getParticle(spellBuilder.caract),
        spellBuilder.intent,
      );
    } else {
      parsed = buildQuickRitualFromCommand(quickSpellCommand, indexedParticles);
    }

    if (!parsed.ritual) {
      toast.error(parsed.error || "Não foi possível montar o feitiço.");
      return;
    }

    const combatRitual: Ritual = { ...parsed.ritual, id: Date.now() };
    onUpdateSpells([...currentSpells, combatRitual]);

    if (onCreateQuickRitual) onCreateQuickRitual(parsed.ritual);

    toast.success(`Feitiço criado: ${parsed.ritual.name}`);
    setQuickSpellCommand("");
    setSpellBuilder({ funcao: "", objeto: "", caract: "", intent: "" });
  };

  const rollSpellCast = (spell: Ritual) => {
    const isSemideusOrHigher = sequence <= 4;

    if (isSemideusOrHigher) {
      const spiritualidade = getAttr("espiritualidade");
      const atributoRelevante = getAttr("percepcao");
      const pool = spiritualidade + atributoRelevante;

      if (onOpenNarrativeDiceRoller) {
        onOpenNarrativeDiceRoller({
          actionName: `Tecelagem Arcana: ${spell.name}`,
          skillName: "Atributo Relevante",
          attrPool: spiritualidade,
          skillPool: atributoRelevante,
        });
        return;
      }

      const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(pool);
      if (safePool <= 0) {
        toast.warning(`Tecelagem Arcana sem dados (${spell.name})`, {
          description: "Parada: Espiritualidade + Atributo Relevante (padrão: Percepção).",
        });
        return;
      }

      toast.info(`✨ ${spell.name} — Tecelagem Arcana`, {
        description: `Parada: ${safePool} | [${symbols}]${corrupcao ? ` | 👁 ${corrupcao}` : ""}${atuacao ? ` | 🎭 ${atuacao}` : ""} | ✦ ${successes}`,
      });
      return;
    }

    const inteligencia = getAttr("inteligencia");
    const ocultismo = getOccultismPoints();
    const pool = inteligencia + ocultismo;

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: `Inscrição Arcana: ${spell.name}`,
        skillName: "Ocultismo",
        attrPool: inteligencia,
        skillPool: ocultismo,
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(pool);
    if (safePool <= 0) {
      toast.warning(`Inscrição Arcana sem dados (${spell.name})`, {
        description: "Parada: Inteligência + Ocultismo.",
      });
      return;
    }

    toast.info(`📜 ${spell.name} — Inscrição Arcana`, {
      description: `Parada: ${safePool} | [${symbols}]${corrupcao ? ` | 👁 ${corrupcao}` : ""}${atuacao ? ` | 🎭 ${atuacao}` : ""} | ✦ ${successes}`,
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header Premium */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600/20 to-fuchsia-900/20 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-2xl border border-violet-800/30 bg-zinc-950/80 shadow-2xl backdrop-blur-sm overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:rotate-12 transition">
            <Sparkles className="w-24 h-24 text-violet-500" />
          </div>

          <div className="flex flex-col gap-1.5 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              <span className="text-[13px] tracking-[0.2em] font-bold uppercase text-violet-400" style={CINZEL_STYLE}>
                Grimório de Batalha
              </span>
            </div>
            <span className="text-[11px] text-zinc-400/90 italic ml-4">Engenharia Arcana: transmute partículas em efeitos imediatos.</span>
          </div>

          <div className="flex items-center gap-2 relative z-10">
            <div className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold tracking-tight transition ${sequence <= 4 ? "border-amber-800/40 bg-amber-950/20 text-amber-300" : "border-violet-800/40 bg-violet-950/20 text-violet-300"}`}>
               {sequence <= 4 ? "TECELAGEM ARCANA (SEMIDEUS)" : "INSCRIÇÃO ARCANA"}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Forja de Feitiços */}
        <div className="lg:col-span-12 flex flex-col gap-4 p-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 shadow-inner relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Wand2 className="w-32 h-32 text-violet-500" />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-violet-900/30 border border-violet-800/40 text-violet-400">
                 <Wand2 className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-zinc-200">Câmara de Transmutação</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Forjar Novo Feitiço</span>
              </div>
            </div>

            <div className="flex bg-zinc-950/50 p-1 rounded-lg border border-zinc-800/50 self-end sm:self-center">
              <button
                onClick={() => setBuilderMode("visual")}
                className={`px-3 py-1 text-[10px] font-bold transition-all rounded ${builderMode === "visual" ? "bg-violet-600 text-white shadow-md shadow-violet-900/20" : "text-zinc-500 hover:text-zinc-300"}`}
              >CONSTRUTOR</button>
              <button
                onClick={() => setBuilderMode("manual")}
                className={`px-3 py-1 text-[10px] font-bold transition-all rounded ${builderMode === "manual" ? "bg-violet-600 text-white shadow-md shadow-violet-900/20" : "text-zinc-500 hover:text-zinc-300"}`}
              >RÁPIDO</button>
            </div>
          </div>

          {builderMode === "visual" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-tighter ml-1">Função (Verbo)</label>
                <select
                  value={spellBuilder.funcao}
                  onChange={(e) => setSpellBuilder({ ...spellBuilder, funcao: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-violet-300 focus:ring-1 focus:ring-violet-500/50 outline-none"
                >
                  <option value="">Selecione...</option>
                  {visualSelectorOptions.funcao.map((p) => (
                    <option key={p.id} value={p.id}>{p.palavra || p.name} ({p.name})</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-tighter ml-1">Objeto (Subst.)</label>
                <select
                  value={spellBuilder.objeto}
                  onChange={(e) => setSpellBuilder({ ...spellBuilder, objeto: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-blue-300 focus:ring-1 focus:ring-blue-500/50 outline-none"
                >
                  <option value="">Selecione...</option>
                  {visualSelectorOptions.objeto.map((p) => (
                    <option key={p.id} value={p.id}>{p.palavra || p.name} ({p.name})</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-tighter ml-1">Caract. (Adj.)</label>
                <select
                  value={spellBuilder.caract}
                  onChange={(e) => setSpellBuilder({ ...spellBuilder, caract: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-amber-300 focus:ring-1 focus:ring-amber-500/50 outline-none"
                >
                  <option value="">Nenhuma (Opcional)</option>
                  {visualSelectorOptions.caracteristica.map((p) => (
                    <option key={p.id} value={p.id}>{p.palavra || p.name} ({p.name})</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3 flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-tighter ml-1">Intenção Narrativa</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={spellBuilder.intent}
                    onChange={(e) => setSpellBuilder({ ...spellBuilder, intent: e.target.value })}
                    placeholder="Ex.: Criar uma barreira de chamas que queime quem atravessar..."
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 placeholder:text-zinc-700 focus:ring-1 focus:ring-violet-500/50 outline-none"
                  />
                  <button
                    onClick={handleCreateCombatMagic}
                    disabled={!spellBuilder.funcao || !spellBuilder.objeto}
                    className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:shadow-[0_0_15px_rgba(139,92,246,0.4)] disabled:opacity-30 active:scale-95"
                  >
                    Selar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 bg-violet-950/10 border border-violet-900/20 rounded-lg px-3 py-2">
                 <Info className="w-3.5 h-3.5 text-violet-400" />
                 <p className="text-[10px] text-zinc-500">
                    Sintaxe condensada: <span className="text-violet-300 font-mono">ev exa fragmentar mente</span> (Função + Objeto + Intenção)
                 </p>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Zap className="w-3.5 h-3.5 text-zinc-700" />
                   </div>
                   <input
                    type="text"
                    value={quickSpellCommand}
                    onChange={(e) => setQuickSpellCommand(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateCombatMagic();
                    }}
                    placeholder="ev exa incinerar o alvo..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-300 placeholder:text-zinc-800 focus:ring-1 focus:ring-violet-500/50 outline-none"
                  />
                </div>
                <button
                  onClick={handleCreateCombatMagic}
                  disabled={!quickSpellCommand.trim()}
                  className="px-6 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-violet-600 hover:border-violet-500 text-zinc-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-30"
                >
                  Projetar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Listagem de Feitiços */}
        <div className="lg:col-span-12 flex flex-col gap-4">
           <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[10px] tracking-widest uppercase font-bold text-zinc-500">Inscrições Ativas</span>
             </div>
             <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-zinc-600 uppercase font-black">{currentSpells.length} Selos</span>
             </div>
           </div>

           {currentSpells.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-12 rounded-2xl border border-zinc-800/40 bg-zinc-900/20 border-dashed">
                <BookOpen className="w-8 h-8 text-zinc-800 mb-3" />
                <p className="text-xs text-zinc-600 font-medium tracking-tight">Grimório vazio. Forje um feitiço para começar.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
               {currentSpells.map((spell) => (
                 <div key={spell.id} className="group relative rounded-2xl border border-violet-900/30 bg-zinc-900/60 transition-all duration-300 hover:border-violet-700/50 hover:shadow-2xl hover:shadow-violet-900/10 hover:-translate-y-1 overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-10 transition pointer-events-none">
                       <Dice6 className="w-16 h-16 text-violet-400" />
                    </div>

                    <div className="flex items-center justify-between gap-3 p-4">
                       <div className="flex items-center gap-2 ml-1 min-w-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_5px_rgba(139,92,246,0.6)]" />
                          <h5 className="text-[13px] font-bold text-violet-200 truncate">{spell.name}</h5>
                       </div>

                       <div className="flex items-center gap-1.5 relative z-10">
                          <button
                            onClick={() => rollSpellCast(spell)}
                            className="w-8 h-8 rounded-lg bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center transition-all shadow-lg active:scale-90"
                            title="Conjurar Feitiço"
                          >
                             <Dice6 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onUpdateSpells(currentSpells.filter((s) => s.id !== spell.id))}
                            className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-600 hover:text-red-400 hover:border-red-900/30 transition-colors"
                            title="Apagar Selo"
                          >
                             <Trash2 className="w-3.5 h-3.5" />
                          </button>
                       </div>
                    </div>

                    <div className="px-1 pb-1">
                       <SpellCardContent desc={spell.description || ""} />
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
