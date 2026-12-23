import { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Search, BookOpen, Globe, Sparkles, Check } from "lucide-react";
import { magicData } from "../../../../../data/magic-data";
import { LearnedParticle } from "../../../../../types";

// ── types ─────────────────────────────────────────────────────────────────────

type TabKey = "Funções" | "Objetos" | "Características" | "Complementos" | "Domínios";
type AcquisitionMethod = "study" | "revelation" | "universal";

interface GrimoireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddParticles: (particles: Omit<LearnedParticle, "id">[]) => void;
  domainParticles?: Array<{
    pathway: string;
    particle: Omit<LearnedParticle, "id">;
    learned?: boolean;
  }>;
}

type SelectedParticleEntry = {
  particle: Omit<LearnedParticle, "id">;
  source: "grimoire" | "domain";
};

// ── per-category design tokens ────────────────────────────────────────────────

const CAT_TOKENS: Record<
  TabKey,
  { label: string; emoji: string; tab: string; tagSelected: string; tagIdle: string; dot: string }
> = {
  "Funções": {
    label: "Funções",
    emoji: "⚙️",
    tab: "text-purple-400 border-purple-700",
    tagSelected: "bg-purple-950/60 border-purple-600/60 text-purple-200 ring-1 ring-purple-500/40",
    tagIdle: "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-purple-800/50 hover:bg-purple-950/20",
    dot: "bg-purple-500",
  },
  "Objetos": {
    label: "Objetos",
    emoji: "📦",
    tab: "text-amber-400 border-amber-700",
    tagSelected: "bg-amber-950/60 border-amber-600/60 text-amber-200 ring-1 ring-amber-500/40",
    tagIdle: "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-amber-800/50 hover:bg-amber-950/20",
    dot: "bg-amber-500",
  },
  "Características": {
    label: "Características",
    emoji: "✦",
    tab: "text-cyan-400 border-cyan-700",
    tagSelected: "bg-cyan-950/60 border-cyan-600/60 text-cyan-200 ring-1 ring-cyan-500/40",
    tagIdle: "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-cyan-800/50 hover:bg-cyan-950/20",
    dot: "bg-cyan-500",
  },
  "Complementos": {
    label: "Complementos",
    emoji: "🔗",
    tab: "text-emerald-400 border-emerald-700",
    tagSelected: "bg-emerald-950/60 border-emerald-600/60 text-emerald-200 ring-1 ring-emerald-500/40",
    tagIdle: "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-emerald-800/50 hover:bg-emerald-950/20",
    dot: "bg-emerald-500",
  },
  "Domínios": {
    label: "Domínios",
    emoji: "👑",
    tab: "text-amber-300 border-amber-700",
    tagSelected: "bg-amber-950/60 border-amber-600/60 text-amber-200 ring-1 ring-amber-500/40",
    tagIdle: "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-amber-800/50 hover:bg-amber-950/20",
    dot: "bg-amber-500",
  },
};

const ACQ_METHODS: { key: AcquisitionMethod; label: string; hint: string; colors: string; selectedColors: string }[] = [
  {
    key: "study",
    label: "📚 Estudo",
    hint: "10 PA + 1 semana + teste Int+Oculto. Falha crítica = partícula corrompida.",
    colors: "border-zinc-700 text-zinc-400 hover:border-emerald-700/50 hover:text-emerald-400",
    selectedColors: "bg-emerald-950/30 border-emerald-700/50 text-emerald-300",
  },
  {
    key: "revelation",
    label: "✨ Revelação",
    hint: "Revelada ao atingir 100% de digestão (Seq 8, 7, 5, 2).",
    colors: "border-zinc-700 text-zinc-400 hover:border-violet-700/50 hover:text-violet-400",
    selectedColors: "bg-violet-950/30 border-violet-700/50 text-violet-300",
  },
  {
    key: "universal",
    label: "🌐 Universal",
    hint: "Cada 3 pontos em habilidades investigativas = 1 partícula universal.",
    colors: "border-zinc-700 text-zinc-400 hover:border-cyan-700/50 hover:text-cyan-400",
    selectedColors: "bg-cyan-950/30 border-cyan-700/50 text-cyan-300",
  },
];

const TABS: TabKey[] = ["Funções", "Objetos", "Características", "Complementos", "Domínios"];

// ── component ─────────────────────────────────────────────────────────────────

export function GrimoireModal({ isOpen, onClose, onAddParticles, domainParticles = [] }: GrimoireModalProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("Funções");
  const [acquisitionMethod, setAcquisitionMethod] = useState<AcquisitionMethod>("study");
  const [associatedSkill, setAssociatedSkill] = useState("");
  const [arcanaName, setArcanaName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<Record<string, SelectedParticleEntry>>({});

  // reset on open
  useEffect(() => {
    if (isOpen) {
      setSelected({});
      setSearchTerm("");
      setAssociatedSkill("");
      setArcanaName("");
    }
  }, [isOpen]);

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = dialog.current;
    if (!isOpen || !panel) return;
    const opener = document.activeElement;
    panel.showModal();
    return () => {
      panel.close();
      if (opener instanceof HTMLElement && opener.isConnected && document.activeElement === document.body) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  const allParticles: Record<TabKey, { nome: string; palavra?: string; desc: string; type: string }[]> = useMemo(() => ({
    "Funções": magicData.funcoes.map(p => ({ ...p, type: "Função" })),
    "Objetos": magicData.objetos.map(p => ({ ...p, type: "Objeto" })),
    "Características": (Object.values(magicData.caracteristicas) as any[]).flat().map((p: any) => ({ ...p, type: "Característica" })),
    "Complementos": [...magicData.complementos, ...magicData.criadores].map(p => ({ ...p, type: "Complemento" })),
    "Domínios": [],
  }), []);

  const visibleParticles = useMemo(() => {
    const list = allParticles[activeTab] ?? [];
    if (!searchTerm.trim()) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(p =>
      p.nome.toLowerCase().includes(q) ||
      (p.palavra ?? "").toLowerCase().includes(q) ||
      (p.desc ?? "").toLowerCase().includes(q)
    );
  }, [activeTab, allParticles, searchTerm]);

  const selectedCount = Object.keys(selected).length;

  const visibleDomainParticles = useMemo(() => {
    if (!searchTerm.trim()) return domainParticles;
    const q = searchTerm.toLowerCase();
    return domainParticles.filter(({ pathway, particle }) =>
      pathway.toLowerCase().includes(q) ||
      (particle.name ?? "").toLowerCase().includes(q) ||
      (particle.palavra ?? "").toLowerCase().includes(q) ||
      (particle.description ?? "").toLowerCase().includes(q),
    );
  }, [domainParticles, searchTerm]);

  const toggleParticle = (p: { nome: string; palavra?: string; desc: string; type: string }) => {
    const key = `${p.type}-${p.nome}`;
    setSelected(prev => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = {
          source: "grimoire",
          particle: {
            type: p.type,
            name: p.nome,
            palavra: p.palavra,
            description: p.desc,
          },
        };
      }
      return next;
    });
  };

  const toggleDomainParticle = (pathway: string, particle: Omit<LearnedParticle, "id">) => {
    const key = `domain-${pathway}-${particle.type}-${particle.name}`;
    setSelected(prev => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = {
          source: "domain",
          particle: {
            ...particle,
            isDomain: true,
            acquisitionMethod: "innate",
          },
        };
      }
      return next;
    });
  };

  const selectedEntries = Object.values(selected);
  const hasRegularSelection = selectedEntries.some((entry) => entry.source === "grimoire");
  const canConfirm =
    selectedCount > 0 &&
    (!hasRegularSelection || acquisitionMethod !== "universal" || associatedSkill.trim() !== "") &&
    (!hasRegularSelection || acquisitionMethod !== "revelation" || arcanaName.trim() !== "");

  const handleConfirm = () => {
    const particles = Object.values(selected).map(({ particle, source }) => {
      if (source === "domain") {
        return {
          ...particle,
          isDomain: true,
          acquisitionMethod: "innate" as const,
          associatedSkill: undefined,
          arcanaName: undefined,
          isCorrupted: false,
        };
      }

      return {
        ...particle,
        acquisitionMethod,
        associatedSkill: acquisitionMethod === "universal" ? associatedSkill.trim() : undefined,
        arcanaName: acquisitionMethod === "revelation" ? arcanaName.trim() : undefined,
        isCorrupted: false,
      };
    });
    onAddParticles(particles as Omit<LearnedParticle, "id">[]);
  };

  const tokens = CAT_TOKENS[activeTab];
  const acqInfo = ACQ_METHODS.find(a => a.key === acquisitionMethod)!;

  if (!isOpen) return null;

  return createPortal(
    <dialog
      ref={dialog}
      aria-label="Grimório de Partículas Arcanas"
      className="fixed inset-0 m-auto w-[calc(100%-1.5rem)] max-w-2xl max-h-[calc(100dvh-1.5rem)] flex-col bg-zinc-950 text-zinc-100 border border-zinc-800/60 rounded-2xl overflow-hidden shadow-2xl open:flex backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
      }}
    >
        {/* ── Header ── */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-4 border-b border-zinc-800/40 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex w-8 h-8 shrink-0 rounded-lg bg-amber-900/20 border border-amber-800/30 items-center justify-center">
              <BookOpen className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>
                Grimório de Partículas Arcanas
              </h2>
              <p className="text-[10px] text-zinc-600 tracking-wider uppercase">Selecione e adicione partículas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar grimório"
            className="size-11 shrink-0 rounded-lg bg-zinc-800/60 flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700/60 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain">
        {/* ── Acquisition method ── */}
        {activeTab !== "Domínios" && (
          <div className="px-3 sm:px-5 pt-3 pb-3 border-b border-zinc-800/40 flex-shrink-0 space-y-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Método de Aquisição</p>
          <div className="flex gap-2">
            {ACQ_METHODS.map(m => (
              <button
                key={m.key}
                aria-pressed={acquisitionMethod === m.key}
                onClick={() => setAcquisitionMethod(m.key)}
                className={`min-h-11 flex-1 px-1 sm:px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  acquisitionMethod === m.key ? m.selectedColors : m.colors
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {/* hint & extra input */}
          <p className="text-[11px] text-zinc-500 leading-relaxed">{acqInfo.hint}</p>
          {acquisitionMethod === "universal" && (
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Globe className="w-3 h-3 text-cyan-500" /> Habilidade Associada
              </label>
              <input
                autoFocus
                aria-label="Habilidade associada"
                value={associatedSkill}
                onChange={e => setAssociatedSkill(e.target.value)}
                placeholder="Ex. Antropologia"
                className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-700/50 transition-colors"
              />
            </div>
          )}
          {acquisitionMethod === "revelation" && (
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-violet-400" /> Nome da Arcana
              </label>
              <input
                autoFocus
                aria-label="Nome da arcana"
                value={arcanaName}
                onChange={e => setArcanaName(e.target.value)}
                placeholder="Ex. Sacerdotisa"
                className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-violet-700/50 transition-colors"
              />
            </div>
          )}
          </div>
        )}

        {/* ── Category tabs ── */}
        <div className="flex flex-wrap gap-1 px-3 pt-3 pb-1 border-b border-zinc-800/40">
          {TABS.map(tab => {
            const t = CAT_TOKENS[tab];
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab)}
                className={`flex min-h-10 grow items-center justify-center gap-1 px-1.5 py-1 rounded-lg text-xs whitespace-nowrap font-medium transition-colors ${
                  isActive
                    ? `${t.tab} bg-zinc-800/60 border border-current`
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                <span>{t.emoji}</span>
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ── Search ── */}
        <div className="px-4 pt-3 pb-2 flex-shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 focus-within:border-amber-400">
            <Search className="size-4 shrink-0 text-zinc-400" aria-hidden />
            <input
              type="search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              aria-label={`Buscar em ${tokens.label}`}
              placeholder="Buscar partícula"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-zinc-200 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {/* ── Particle grid ── */}
        <div className="px-4 pb-4">
          {activeTab === "Domínios" ? (
            visibleDomainParticles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-zinc-600">
                <BookOpen className="w-8 h-8 mb-3 opacity-30" />
                <p className="text-sm">Nenhuma partícula de domínio encontrada.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {visibleDomainParticles.map(({ pathway, particle, learned }) => {
                  const key = `domain-${pathway}-${particle.type}-${particle.name}`;
                  const isSelected = !!selected[key];
                  const isDisabled = !!learned;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        if (isDisabled) return;
                        toggleDomainParticle(pathway, particle);
                      }}
                      disabled={isDisabled}
                      className={`relative text-left rounded-xl border px-3 py-2.5 transition-all duration-150 ${
                        isDisabled
                          ? "bg-zinc-900/30 border-zinc-800/50 text-zinc-600 cursor-not-allowed"
                          : isSelected
                            ? "bg-amber-950/60 border-amber-600/60 text-amber-200 ring-1 ring-amber-500/40"
                            : "bg-zinc-900/40 border-zinc-800/60 text-zinc-300 hover:border-amber-800/50 hover:bg-amber-950/20"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-emerald-400" />
                        </span>
                      )}
                      {isDisabled && (
                        <span className="absolute top-2 right-2 text-[9px] px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                          aprendida
                        </span>
                      )}
                      <div className="pr-4">
                        <div className="text-[10px] uppercase tracking-widest text-amber-500/80 truncate">{pathway}</div>
                        <div className="text-xs font-semibold truncate mt-0.5">
                          {particle.name}
                          {particle.palavra && <span className="font-normal text-zinc-500 ml-1">({particle.palavra})</span>}
                        </div>
                        <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2 leading-relaxed">{particle.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : visibleParticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-600">
              <BookOpen className="w-8 h-8 mb-3 opacity-30" />
              <p className="text-sm">Nenhuma partícula encontrada.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {visibleParticles.map(p => {
                const key = `${p.type}-${p.nome}`;
                const isSelected = !!selected[key];
                return (
                  <button
                    key={key}
                    onClick={() => toggleParticle(p)}
                    className={`relative text-left rounded-xl border px-3 py-2.5 transition-all duration-150 ${
                      isSelected ? tokens.tagSelected : tokens.tagIdle
                    }`}
                  >
                    {/* selected check */}
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                      </span>
                    )}
                    <div className="flex items-start gap-2 pr-4">
                      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${tokens.dot}`} />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {p.nome}
                          {p.palavra && (
                            <span className="font-normal text-zinc-500 ml-1">({p.palavra})</span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2 leading-relaxed">{p.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        </div>
        {/* ── Footer ── */}
        <div className="flex flex-wrap gap-2 items-center justify-between px-3 py-2 sm:px-5 sm:py-3.5 border-t border-zinc-800/40 flex-shrink-0 bg-zinc-950/80">
          <div className="flex items-center gap-2">
            {selectedCount > 0 ? (
              <>
                <span className="text-xs text-zinc-400">
                  <span className="text-zinc-200 font-semibold">{selectedCount}</span> selecionada{selectedCount !== 1 ? "s" : ""}
                </span>
                <button
                  onClick={() => setSelected({})}
                  className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors underline underline-offset-2"
                >
                  limpar
                </button>
              </>
            ) : (
              <span className="hidden sm:inline text-xs text-zinc-400">Nenhuma selecionada</span>
            )}
          </div>
          <div className="ml-auto flex items-stretch gap-2">
            <button
              onClick={onClose}
              className="min-h-11 px-3 py-2 rounded-xl border border-zinc-700 text-zinc-300 text-xs hover:bg-zinc-800/60 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={!canConfirm}
              className="flex items-center gap-1.5 px-2 py-2 rounded-xl bg-amber-900/30 border border-amber-700/50 text-amber-300 text-xs font-medium hover:bg-amber-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <BookOpen className="w-3 h-3" />
              Adicionar {selectedCount > 0 ? selectedCount : ""} Partícula{selectedCount !== 1 ? "s" : ""}
            </button>
          </div>
        </div>
    </dialog>,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
}
