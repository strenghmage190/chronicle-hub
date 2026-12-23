import { useState, useEffect, useMemo, memo } from "react";
import { createPortal } from "react-dom";
import { Sparkles, BookOpen, Plus, X, Zap, Globe, ChevronRight, Wand2, Trash2, Dice6 } from "lucide-react";
import { toast } from "sonner";
import { Ritual, LearnedParticle, PathwayData } from "../../../../../types";
import { GrimoireModal } from "./GrimoireModal";
import { HeavyRitualModal } from '../../../../../src/features/crafting/components/HeavyRitualModal';

interface MagicData {
  rituais: Ritual[];
  particles: {
    innate: LearnedParticle[];
    universal: LearnedParticle[];
    studied: LearnedParticle[];
    revelation: LearnedParticle[];
  };
}

interface BeyonderAbility {
  id: number;
  name: string;
  seqName?: string;
  isDomain?: boolean;
}

interface MagicTabContentProps {
  magic: MagicData;
  onUpdate: (magic: MagicData) => void;
  sequence?: number;
  agentAttrs?: Record<string, number>;
  skillsGerais?: { name: string; pts: number; attr?: string }[];
  occultismPoints?: number;
  onOpenNarrativeDiceRoller?: (config: {
    actionName: string;
    skillName?: string;
    attrPool: number;
    skillPool: number;
    bonusPool?: number;
    onCancel?: () => void;
    onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
  }) => void;
  paDisponivel?: number;
  habilidadesBeyonder?: BeyonderAbility[];
  onSpendPA?: (amount: number) => void;
  characterPathways?: string[];
  allPathways?: Record<string, PathwayData>;
  agentCharacter?: {
    pathwayName: string;
    sequence: number;
    raciocinio: number;
    inteligencia: number;
    percepcao: number;
    ocultismo: number;
  };
}

// ── Arcane Deconstruction Modal ───────────────────────────────────────────────
interface ArcaneDeconstructionModalProps {
  isOpen: boolean;
  onClose: () => void;
  paDisponivel: number;
  habilidadesBeyonder: BeyonderAbility[];
  onConfirm: (particleName: string, abilityName: string) => void;
}

function ArcaneDeconstructionModal({ isOpen, onClose, paDisponivel, habilidadesBeyonder, onConfirm }: ArcaneDeconstructionModalProps) {
  const [selectedAbilityId, setSelectedAbilityId] = useState('');
  const [particleName, setParticleName] = useState('');
  const COST = 50;
  const canAfford = paDisponivel >= COST;
  const domainAbilities = habilidadesBeyonder.filter(h => h.isDomain);

  useEffect(() => {
    if (isOpen) { setSelectedAbilityId(''); setParticleName(''); }
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedAbility = domainAbilities.find(h => h.id.toString() === selectedAbilityId);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl bg-zinc-900 border border-zinc-700 p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>Desconstrução Arcana</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>
        <p className="text-sm text-zinc-400 mb-5">
          Você gastará <span className="text-amber-400 font-medium">50 PA</span> para desconstruir uma habilidade e revelar sua Partícula Mágica fundamental.
        </p>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400 uppercase tracking-wider">Habilidade a Desconstruir</label>
            <select
              value={selectedAbilityId}
              onChange={e => setSelectedAbilityId(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-amber-700/50"
            >
              <option value="" disabled>Selecione uma habilidade...</option>
              {domainAbilities.map(h => (
                <option key={h.id} value={h.id.toString()}>{h.name} ({h.seqName || 'Única'})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400 uppercase tracking-wider">Partícula Revelada</label>
            <input
              type="text"
              value={particleName}
              onChange={e => setParticleName(e.target.value)}
              placeholder="Ex: Neurospasta (Objeto)"
              className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-amber-700/50"
            />
          </div>
          {!canAfford && <p className="text-xs text-red-400">PA insuficiente. Você precisa de {COST} PA.</p>}
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2 rounded-xl border border-zinc-700 text-zinc-400 text-sm hover:bg-zinc-800 transition-colors">
            Cancelar
          </button>
          <button
            disabled={!canAfford || !selectedAbilityId || !particleName.trim()}
            onClick={() => onConfirm(particleName, selectedAbility?.name ?? 'Desconhecida')}
            className="flex-1 px-4 py-2 rounded-xl bg-amber-900/40 border border-amber-700/50 text-amber-300 text-sm hover:bg-amber-900/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Confirmar e Aprender
          </button>
        </div>
      </div>
    </div>,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
}

// ── Particle Detail Popup ─────────────────────────────────────────────────────
function ParticleDetailPopup({ particle, onClose }: { particle: LearnedParticle | null; onClose: () => void }) {
  if (!particle) return null;

  let acquisitionBadge = '';
  let acquisitionLabel = '';
  if (particle.isDomain || particle.acquisitionMethod === 'innate') {
    acquisitionBadge = '⚡'; acquisitionLabel = 'Inata do Caminho';
  } else if (particle.acquisitionMethod === 'universal') {
    acquisitionBadge = '🌐'; acquisitionLabel = 'Universal';
  } else if (particle.acquisitionMethod === 'study') {
    acquisitionBadge = '📚'; acquisitionLabel = 'Estudada';
  } else if (particle.acquisitionMethod === 'revelation') {
    acquisitionBadge = '✨'; acquisitionLabel = 'Revelação Arcana';
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl bg-zinc-900 border border-zinc-700 p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>{particle.name}</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 mt-1 inline-block">
              {particle.type}{particle.palavra ? ` (${particle.palavra})` : ''}
            </span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>
        {acquisitionLabel && (
          <div className="flex items-center gap-2 mb-3 text-xs text-zinc-400">
            <span>{acquisitionBadge}</span><span>{acquisitionLabel}</span>
          </div>
        )}
        {particle.associatedSkill && (
          <p className="text-xs text-zinc-500 mb-2"><strong className="text-zinc-400">Habilidade:</strong> {particle.associatedSkill}</p>
        )}
        {particle.arcanaName && (
          <p className="text-xs text-zinc-500 mb-2"><strong className="text-zinc-400">Arcana:</strong> {particle.arcanaName}</p>
        )}
        {particle.isCorrupted && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-red-950/40 border border-red-800/40 text-red-300 text-xs">
            ⚠️ <strong>PARTÍCULA CORROMPIDA</strong> — Usar pode causar efeitos adversos!
          </div>
        )}
        <p className="text-sm text-zinc-400">{particle.description}</p>
        <div className="mt-4 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors">
            Fechar
          </button>
        </div>
      </div>
    </div>,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
}

// ── Particle type badge helper ────────────────────────────────────────────────
const TYPE_TOKENS: Record<string, { abbr: string; cls: string }> = {
  "Função":        { abbr: "Fn",   cls: "bg-purple-950/60 text-purple-400 border-purple-800/40" },
  "Objeto":        { abbr: "Obj",  cls: "bg-amber-950/60  text-amber-400  border-amber-800/40"  },
  "Característica":{ abbr: "Car",  cls: "bg-cyan-950/60   text-cyan-400   border-cyan-800/40"   },
  "Complemento":   { abbr: "Comp", cls: "bg-emerald-950/60 text-emerald-400 border-emerald-800/40" },
  "Criador":       { abbr: "Cria", cls: "bg-rose-950/60   text-rose-400   border-rose-800/40"   },
  "Descoberta":    { abbr: "Desc", cls: "bg-zinc-800/60   text-zinc-400   border-zinc-700/40"   },
};

function TypeBadge({ type }: { type?: string }) {
  if (!type) return null;
  const token = TYPE_TOKENS[type];
  if (!token) return null;
  return (
    <span className={`text-[9px] px-1 py-0.5 rounded border font-medium tracking-wide ${token.cls}`}>
      {token.abbr}
    </span>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export const MagicTabContent = memo(function MagicTabContent({
  magic,
  onUpdate,
  sequence = 9,
  agentAttrs = {},
  skillsGerais = [],
  occultismPoints = 0,
  onOpenNarrativeDiceRoller,
  paDisponivel = 0,
  habilidadesBeyonder = [],
  onSpendPA,
  characterPathways = [],
  allPathways = {},
  agentCharacter,
}: MagicTabContentProps) {
  const [openRitual, setOpenRitual] = useState<number | null>(null);
  const [editingRitual, setEditingRitual] = useState<number | null>(null);
  const [selectedParticle, setSelectedParticle] = useState<LearnedParticle | null>(null);
  const [isGrimoireOpen, setIsGrimoireOpen] = useState(false);
  const [isDeconstructionOpen, setIsDeconstructionOpen] = useState(false);
  const [isHeavyRitualOpen, setIsHeavyRitualOpen] = useState(false);

  const rituais = magic.rituais ?? [];
  const particles = magic.particles ?? { innate: [], universal: [], studied: [], revelation: [] };

  const normalizePathToken = (value?: string) => {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^caminho\s+d[oa]s?\s+/i, '')
      .replace(/^caminho\s+/i, '')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const resolvePathwayData = (rawPathwayName: string): PathwayData | undefined => {
    if (!rawPathwayName) return undefined;
    if (allPathways?.[rawPathwayName]) return allPathways[rawPathwayName];

    const wanted = normalizePathToken(rawPathwayName);
    const entries = Object.entries(allPathways || {});

    let found = entries.find(([key, data]) => {
      return normalizePathToken(key) === wanted || normalizePathToken(data?.pathway) === wanted;
    });

    if (!found) {
      found = entries.find(([key, data]) => {
        const keyToken = normalizePathToken(key);
        const dataToken = normalizePathToken(data?.pathway);
        return keyToken.includes(wanted) || wanted.includes(keyToken) || dataToken.includes(wanted) || wanted.includes(dataToken);
      });
    }

    return found?.[1];
  };

  const availableDomainParticles = useMemo(() => {
    if (!characterPathways.length) return [] as Array<{ pathway: string; particle: Omit<LearnedParticle, 'id'>; learned: boolean }>;

    const ownedNames = new Set([
      ...(particles.innate ?? []).map((p) => (p.name || '').toLowerCase()),
      ...(particles.universal ?? []).map((p) => (p.name || '').toLowerCase()),
      ...(particles.studied ?? []).map((p) => (p.name || '').toLowerCase()),
      ...(particles.revelation ?? []).map((p) => (p.name || '').toLowerCase()),
    ]);

    const result: Array<{ pathway: string; particle: Omit<LearnedParticle, 'id'>; learned: boolean }> = [];
    const seen = new Set<string>();

    for (const pathwayName of characterPathways) {
      const pathwayData = resolvePathwayData(pathwayName);
      const domainList = pathwayData?.domain?.particulas ?? [];
      for (const domain of domainList) {
        const dedupeKey = `${pathwayData?.pathway || pathwayName}::${String(domain.name || '').toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const lowerName = (domain.name || '').toLowerCase();
        if (!domain.name) continue;
        result.push({
          pathway: pathwayData?.pathway || pathwayName,
          learned: ownedNames.has(lowerName),
          particle: {
            type: domain.type || 'Domínio',
            name: domain.name,
            palavra: domain.translation,
            description: domain.conceito || domain.exemplo || '',
            isDomain: true,
            acquisitionMethod: 'innate',
          },
        });
      }
    }

    return result;
  }, [characterPathways, allPathways, particles.innate, particles.revelation, particles.studied, particles.universal]);

  const getAttr = (name: string) => {
    const key = (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const map: Record<string, string> = {
      for: 'forca', forca: 'forca',
      des: 'destreza', destreza: 'destreza',
      vig: 'vigor', vigor: 'vigor',
      car: 'carisma', carisma: 'carisma',
      man: 'manipulacao', manipulacao: 'manipulacao',
      aut: 'autocontrole', autocontrole: 'autocontrole',
      per: 'percepcao', percepcao: 'percepcao',
      int: 'inteligencia', inteligencia: 'inteligencia',
      rac: 'raciocinio', raciocinio: 'raciocinio',
      esp: 'espiritualidade', espiritualidade: 'espiritualidade',
    };
    const mapped = map[key] || key;
    return Number(agentAttrs[mapped as keyof typeof agentAttrs] ?? 0);
  };

  const getSkill = (name: string) => {
    const target = (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const found = skillsGerais.find((s) =>
      (s.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim() === target,
    );
    return Number(found?.pts ?? 0);
  };

  const getOccultismPoints = () => Math.max(0, Number(occultismPoints || 0), getSkill('Ocultismo'));

  const handleRollRitual = (ritual: Ritual) => {
    const isSemideusOrHigher = sequence <= 4;

    if (isSemideusOrHigher) {
      const espiritualidade = getAttr('espiritualidade');
      const atributoRelevante = getAttr('percepcao');
      onOpenNarrativeDiceRoller?.({
        actionName: `Tecelagem Arcana: ${ritual.name}`,
        skillName: 'Atributo Relevante',
        attrPool: espiritualidade,
        skillPool: atributoRelevante,
      });

      if (!onOpenNarrativeDiceRoller) {
        toast.info('Rolagem da magia indisponível', {
          description: 'Conecte o roller narrativo para rolar direto pela aba Magia.',
        });
      }
      return;
    }

    const inteligencia = getAttr('inteligencia');
    const ocultismo = getOccultismPoints();
    onOpenNarrativeDiceRoller?.({
      actionName: `Inscrição Arcana: ${ritual.name}`,
      skillName: 'Ocultismo',
      attrPool: inteligencia,
      skillPool: ocultismo,
    });

    if (!onOpenNarrativeDiceRoller) {
      toast.info('Rolagem da magia indisponível', {
        description: 'Conecte o roller narrativo para rolar direto pela aba Magia.',
      });
    }
  };

  const handleAddRitual = () => {
    const newRitual: Ritual = { id: Date.now(), name: 'Novo Ritual', description: '' };
    onUpdate({ ...magic, rituais: [...rituais, newRitual] });
    setEditingRitual(newRitual.id);
  };

  const handleDeleteRitual = (id: number) => {
    setEditingRitual(null);
    setOpenRitual(null);
    onUpdate({ ...magic, rituais: rituais.filter(r => r.id !== id) });
  };

  const handleRitualChange = (id: number, field: keyof Ritual, value: string) => {
    onUpdate({ ...magic, rituais: rituais.map(r => r.id === id ? { ...r, [field]: value } : r) });
  };

  const handleDeleteParticle = (id: number) => {
    if (particles.innate.some(p => p.id === id)) return;
    onUpdate({
      ...magic,
      particles: {
        innate: particles.innate,
        universal: particles.universal.filter(p => p.id !== id),
        studied: particles.studied.filter(p => p.id !== id),
        revelation: particles.revelation.filter(p => p.id !== id),
      },
    });
  };

  const handleAddParticlesFromGrimoire = (newParticles: Omit<LearnedParticle, 'id'>[]) => {
    const updated = {
      innate: [...(particles.innate ?? [])],
      universal: [...(particles.universal ?? [])],
      studied: [...(particles.studied ?? [])],
      revelation: [...(particles.revelation ?? [])],
    };
    newParticles.forEach(p => {
      const withId: LearnedParticle = { ...(p as any), id: Date.now() + Math.random() };
      if (p.isDomain || p.acquisitionMethod === 'innate') updated.innate.push(withId);
      else if (p.acquisitionMethod === 'universal') updated.universal.push(withId);
      else if (p.acquisitionMethod === 'revelation') updated.revelation.push(withId);
      else updated.studied.push(withId);
    });
    onUpdate({ ...magic, particles: updated });
    toast.success(`${newParticles.length} partícula(s) adicionada(s)!`);
    setIsGrimoireOpen(false);
  };

  const handleDeconstructionConfirm = (particleName: string, abilityName: string) => {
    const COST = 50;
    const newParticle: LearnedParticle = {
      id: Date.now() + Math.random(),
      type: 'Descoberta',
      name: particleName.trim(),
      description: `Partícula descoberta através da desconstrução da habilidade: ${abilityName}.`,
      isDomain: false,
      acquisitionMethod: 'study',
    };
    onUpdate({ ...magic, particles: { ...particles, studied: [...(particles.studied ?? []), newParticle] } });
    onSpendPA?.(COST);
    toast.success(`Partícula "${particleName}" aprendida! (${COST} PA gastos)`);
    setIsDeconstructionOpen(false);
  };

  const allEmpty =
    (particles.innate?.length ?? 0) === 0 &&
    (particles.universal?.length ?? 0) === 0 &&
    (particles.studied?.length ?? 0) === 0 &&
    (particles.revelation?.length ?? 0) === 0;

  return (
    <div className="space-y-6">

      {/* ── Rituals ─────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Rituais & Feitiçaria
            </h4>
          </div>
          <button
            onClick={handleAddRitual}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-900/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/50 transition-colors"
          >
            <Plus className="w-3 h-3" />
            Novo Ritual
          </button>
        </div>

        {rituais.length === 0 ? (
          <div className="text-center py-8 text-zinc-600 text-sm">Nenhum ritual criado ainda.</div>
        ) : (
          <div className="space-y-2">
            {rituais.map(ritual => (
              <div key={ritual.id} className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                {editingRitual === ritual.id ? (
                  /* Edit mode */
                  <div className="p-3 space-y-2">
                    <input
                      autoFocus
                      value={ritual.name}
                      onChange={e => handleRitualChange(ritual.id, 'name', e.target.value)}
                      className="w-full bg-zinc-800 border border-zinc-700/50 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-purple-700/50"
                    />
                    <textarea
                      value={ritual.description}
                      onChange={e => handleRitualChange(ritual.id, 'description', e.target.value)}
                      placeholder="Descrição do ritual..."
                      rows={3}
                      className="w-full bg-zinc-800 border border-zinc-700/50 rounded-lg px-3 py-2 text-sm text-zinc-400 placeholder:text-zinc-600 focus:outline-none focus:border-purple-700/50 resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleDeleteRitual(ritual.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-950/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/40 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> Deletar
                      </button>
                      <button
                        onClick={() => setEditingRitual(null)}
                        className="px-3 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs hover:bg-zinc-700 transition-colors"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                ) : (
                  /* View mode */
                  <>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setOpenRitual(openRitual === ritual.id ? null : ritual.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenRitual(openRitual === ritual.id ? null : ritual.id); } }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800/30 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        <span className="text-sm text-zinc-200">{ritual.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={e => { e.stopPropagation(); handleRollRitual(ritual); }}
                          className="w-7 h-7 rounded-lg border border-purple-800/40 bg-purple-900/20 text-purple-400 hover:bg-purple-900/40 transition-colors"
                          title={sequence <= 4 ? 'Rolar Tecelagem Arcana' : 'Rolar Inscrição Arcana'}
                        >
                          <Dice6 className="w-3.5 h-3.5 mx-auto" />
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); setEditingRitual(ritual.id); setOpenRitual(null); }}
                          className="p-1 rounded text-zinc-600 hover:text-zinc-300 transition-colors text-xs"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <ChevronRight className={`w-4 h-4 text-zinc-600 transition-transform ${openRitual === ritual.id ? "rotate-90" : ""}`} />
                      </div>
                    </div>
                    {openRitual === ritual.id && (
                      <div className="px-4 pb-4 border-t border-zinc-800/40 pt-3">
                        {ritual.description
                          ? <p className="text-sm text-zinc-400">{ritual.description}</p>
                          : <p className="text-sm text-zinc-600 italic">Sem descrição. Clique em ✏️ para editar.</p>
                        }
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Particles ────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">

        {/* Section header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-zinc-800/40 bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Partículas Arcanas
            </h4>
          </div>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {sequence <= 4 && (
              <button
                onClick={() => setIsDeconstructionOpen(true)}
                className="flex min-h-11 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-400 text-[11px] hover:bg-amber-900/40 hover:border-amber-700/50 transition-colors"
              >
                <Wand2 className="w-3 h-3" />
                Desconstrução
              </button>
            )}
            {agentCharacter && onOpenNarrativeDiceRoller && (
              <button
                id="open-heavy-ritual-btn"
                className="min-h-11"
                onClick={() => setIsHeavyRitualOpen(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '7px 10px', borderRadius: '8px', cursor: 'pointer',
                  background: 'rgba(180,83,9,0.15)',
                  border: '1px solid rgba(234,179,8,0.35)',
                  color: '#fbbf24', fontSize: '11px', fontWeight: 600,
                  fontFamily: "'Cinzel', serif", letterSpacing: '0.04em',
                }}
                title="Realizar um Ritual Pesado — canalização massiva de energia arcana"
              >
                ⚗ Ritual Pesado
              </button>
            )}
            <button
              onClick={() => setIsGrimoireOpen(true)}
              className="flex min-h-11 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-400 text-[11px] hover:bg-zinc-700/50 hover:text-zinc-300 transition-colors"
            >
              <BookOpen className="w-3 h-3" />
              Grimório
            </button>
          </div>
        </div>

        {allEmpty ? (
          <div className="text-center py-10 text-zinc-600 text-sm">Nenhuma partícula aprendida.</div>
        ) : (
          <div className="divide-y divide-zinc-800/40">

            {/* Innate */}
            {(particles.innate?.length ?? 0) > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-950/10">
                  <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                  <span className="text-[11px] font-medium text-amber-400 tracking-wide">Inatas do Caminho</span>
                  <span className="text-[10px] text-zinc-600 ml-auto">Seq 9 — poção</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-900/40 text-amber-500 font-medium ml-2">
                    {particles.innate.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 px-3 py-3">
                  {particles.innate.map((p, idx) => (
                    <button
                      key={p.id ?? `${p.name}-${idx}`}
                      onClick={() => setSelectedParticle(p)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900/70 border border-amber-900/40 text-amber-300 text-[11px] hover:border-amber-700/50 hover:bg-amber-950/30 transition-all group"
                      title="Partícula inata — não pode ser removida"
                    >
                      <TypeBadge type={p.type} />
                      <span className="font-semibold">{p.name}</span>
                      {p.palavra && <span className="text-amber-500/60 group-hover:text-amber-500/80">({p.palavra})</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Universal */}
            {(particles.universal?.length ?? 0) > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-cyan-950/10">
                  <Globe className="w-3 h-3 text-cyan-500 shrink-0" />
                  <span className="text-[11px] font-medium text-cyan-400 tracking-wide">Universais</span>
                  <span className="text-[10px] text-zinc-600 ml-auto">3 pts investigativos = 1</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-900/40 text-cyan-500 font-medium ml-2">
                    {particles.universal.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 px-3 py-3">
                  {particles.universal.map((p, idx) => (
                    <div
                      key={p.id ?? `${p.name}-${idx}`}
                      className="flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-zinc-900/70 border border-cyan-900/40 text-cyan-300 text-[11px] hover:border-cyan-700/50 transition-all group"
                    >
                      <button onClick={() => setSelectedParticle(p)} className="flex items-center gap-1.5">
                        <TypeBadge type={p.type} />
                        <span className="font-semibold">{p.name}</span>
                        {p.palavra && <span className="text-cyan-500/60 group-hover:text-cyan-500/80">({p.palavra})</span>}
                      </button>
                      <button
                        onClick={() => handleDeleteParticle(p.id)}
                        className="ml-1 w-4 h-4 flex items-center justify-center rounded text-zinc-600 hover:text-red-400 hover:bg-red-950/40 transition-colors"
                        title="Remover"
                      ><X className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Studied */}
            {(particles.studied?.length ?? 0) > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-950/10">
                  <BookOpen className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span className="text-[11px] font-medium text-emerald-400 tracking-wide">Grimório do Estudioso</span>
                  <span className="text-[10px] text-zinc-600 ml-auto">10 PA + 1 semana + Int+Oculto</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-900/40 text-emerald-500 font-medium ml-2">
                    {particles.studied.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 px-3 py-3">
                  {particles.studied.map((p, idx) => (
                    <div
                      key={p.id ?? `${p.name}-${idx}`}
                      className={`flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg text-[11px] border transition-all group ${
                        p.isCorrupted
                          ? 'bg-zinc-900/70 border-red-900/50 text-red-300 hover:border-red-700/50'
                          : 'bg-zinc-900/70 border-emerald-900/40 text-emerald-300 hover:border-emerald-700/50'
                      }`}
                    >
                      <button onClick={() => setSelectedParticle(p)} className="flex items-center gap-1.5">
                        <TypeBadge type={p.type} />
                        <span className="font-semibold">{p.name}</span>
                        {p.palavra && (
                          <span className={`${p.isCorrupted ? 'text-red-500/60 group-hover:text-red-500/80' : 'text-emerald-500/60 group-hover:text-emerald-500/80'}`}>
                            ({p.palavra})
                          </span>
                        )}
                        {p.isCorrupted && <span className="text-red-500 text-[10px]">⚠</span>}
                      </button>
                      <button
                        onClick={() => handleDeleteParticle(p.id)}
                        className="ml-1 w-4 h-4 flex items-center justify-center rounded text-zinc-600 hover:text-red-400 hover:bg-red-950/40 transition-colors"
                        title="Remover"
                      ><X className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Revelation */}
            {(particles.revelation?.length ?? 0) > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-violet-950/10">
                  <Sparkles className="w-3 h-3 text-violet-500 shrink-0" />
                  <span className="text-[11px] font-medium text-violet-400 tracking-wide">Revelações Arcanas</span>
                  <span className="text-[10px] text-zinc-600 ml-auto">100% digestão (Seq 8, 7, 5, 2)</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-900/40 text-violet-500 font-medium ml-2">
                    {particles.revelation.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 px-3 py-3">
                  {particles.revelation.map((p, idx) => (
                    <div
                      key={p.id ?? `${p.name}-${idx}`}
                      className="flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-zinc-900/70 border border-violet-900/40 text-violet-300 text-[11px] hover:border-violet-700/50 transition-all group"
                    >
                      <button onClick={() => setSelectedParticle(p)} className="flex items-center gap-1.5">
                        <TypeBadge type={p.type} />
                        <span className="font-semibold">{p.name}</span>
                        {p.palavra && <span className="text-violet-500/60 group-hover:text-violet-500/80">({p.palavra})</span>}
                      </button>
                      <button
                        onClick={() => handleDeleteParticle(p.id)}
                        className="ml-1 w-4 h-4 flex items-center justify-center rounded text-zinc-600 hover:text-red-400 hover:bg-red-950/40 transition-colors"
                        title="Remover"
                      ><X className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <ParticleDetailPopup particle={selectedParticle} onClose={() => setSelectedParticle(null)} />

      <ArcaneDeconstructionModal
        isOpen={isDeconstructionOpen}
        onClose={() => setIsDeconstructionOpen(false)}
        paDisponivel={paDisponivel}
        habilidadesBeyonder={habilidadesBeyonder}
        onConfirm={handleDeconstructionConfirm}
      />

      {isGrimoireOpen && (
        <GrimoireModal
          isOpen={isGrimoireOpen}
          onClose={() => { setIsGrimoireOpen(false); }}
          onAddParticles={handleAddParticlesFromGrimoire}
          domainParticles={availableDomainParticles}
        />
      )}

      {isHeavyRitualOpen && agentCharacter && onOpenNarrativeDiceRoller && (
        <HeavyRitualModal
          pathwayName={agentCharacter.pathwayName}
          sequence={agentCharacter.sequence}
          raciocinio={agentCharacter.raciocinio}
          inteligencia={agentCharacter.inteligencia}
          percepcao={agentCharacter.percepcao}
          ocultismo={agentCharacter.ocultismo}
          onClose={() => setIsHeavyRitualOpen(false)}
          onOpenNarrativeDiceRoller={onOpenNarrativeDiceRoller}
        />
      )}
    </div>
  );
});
