import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import "./ImprovementModal.css";
import "./_ascension-modal.css";
import { X, ChevronRight, Sparkles, TrendingUp, BookOpen, Users, Flame, ShieldAlert, Zap, Save } from "lucide-react";
import { SequenceAdvancementModal } from "../../../../../components/advancement/SequenceAdvancementModal";

interface Attribute {
  name: string;
  value: number;
}

interface Skill {
  name: string;
  pts: number;
  attr: string;
  maxPts?: number;
  total?: number;
  especializacao?: string;
}

interface Background {
  id: string;
  name: string;
  points: number;
  description?: string;
}

interface ImprovementModalProps {
  onPotionRitual?(): void;
  isOpen: boolean;
  onClose: () => void;
  characterData: any;
  onUpdateCharacter: (updates: any) => void;
  isBoon?: boolean;
}

// PA/PH requirements by sequence (from original pa-tracker.tsx logic)
const paRequirementsBySequence: Record<number, number> = {
  9: 120,
  8: 150,
  7: 180,
  6: 220,
  5: 260,
  4: 300,
  3: 350,
  2: 400,
  1: 500,
  0: 1000,
};

export const ImprovementModal = React.memo(function ImprovementModal({
  isOpen,
  onClose,
  characterData,
  onUpdateCharacter,
  onPotionRitual,
  isBoon = false,
}: ImprovementModalProps) {
  const [activeSection, setActiveSection] = useState<string>("atributos");
  const [localPaSpent, setLocalPaSpent] = useState(0);
  const [pendingUpdates, setPendingUpdates] = useState<any>({});
  const [isAdvancementModalOpen, setIsAdvancementModalOpen] = useState(false);

  // Normalize data for the integrated advancement modal
  const effectiveAgent = useMemo(() => {
    if (!characterData) return null;
    const flatAttrs: any = {};
    Object.values(characterData.attributes || {}).forEach((cat: any) => {
      if (Array.isArray(cat)) {
        cat.forEach((a: any) => {
          if (a && a.name) flatAttrs[a.name.toLowerCase().replace(/ç/g, 'c').replace(/ã/g, 'a')] = a.value;
        });
      }
    });

    const paDisponivel = isBoon
      ? (characterData?.character?.boonPaAvailable ?? 0)
      : (characterData.pa?.available ?? 0);
    const paTotalGasto = isBoon
      ? (characterData?.character?.boonPaSpent ?? 0)
      : (characterData.pa?.spent ?? 0);
    const activeSeq = isBoon
      ? (characterData?.character?.boonSequence ?? 9)
      : (characterData.sequence ?? 9);

    return {
      ...characterData,
      attributes: {
        ...flatAttrs,
        vigor: flatAttrs.vigor || 0,
        autocontrole: flatAttrs.autocontrole || 0,
      },
      habilidades: {
        gerais: characterData.skillsGerais || [],
        sociais: characterData.skillsSociais || [],
        investigativas: characterData.skillsInvestigativas || [],
      },
      character: {
        // spread characterData so misc character fields flow through
        ...characterData,
        // override with the correct PA fields the SequenceAdvancementModal needs
        paDisponivel,
        paTotalGasto,
        sequence: activeSeq,
      },
    };
  }, [characterData, isBoon]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen || !characterData) return null;

  const {
    pa = { available: 0, spent: 0 },
    digestion = { current: 0, target: 100 },
    attributes = {},
    skillsGerais = [],
    skillsSociais = [],
    skillsInvestigativas = [],
    antecedentes = { backgrounds: [] },
    sequence: baseSequence = 9
  } = characterData;

  // Active track data (depends on isBoon mode)
  const paAvailable = isBoon
    ? (characterData?.character?.boonPaAvailable ?? 0)
    : (pa.available || 0);
  const paSpent = isBoon
    ? (characterData?.character?.boonPaSpent ?? 0)
    : (pa.spent || 0);
  const sequence = isBoon
    ? (characterData?.character?.boonSequence ?? 9)
    : (characterData?.sequence ?? baseSequence ?? 9);

  const targetPa = paRequirementsBySequence[sequence] || 100;
  const currentTotalPa = paSpent + paAvailable;
  const progressPercent = Math.min(100, Math.floor((currentTotalPa / targetPa) * 100));
  const availableToSpend = paAvailable - localPaSpent;

  // Always derive BOTH tracks for the sidebar dual display
  const potionAvailable = pa.available || 0;
  const potionSpent = pa.spent || 0;
  const potionSequence = characterData?.sequence ?? baseSequence ?? 9;
  const potionTarget = paRequirementsBySequence[potionSequence] || 100;
  const potionTotal = potionSpent + potionAvailable;
  const potionProgress = Math.min(100, Math.floor((potionTotal / potionTarget) * 100));

  const boonAvailable = characterData?.character?.boonPaAvailable ?? 0;
  const boonSpent = characterData?.character?.boonPaSpent ?? 0;
  const boonSequence = characterData?.character?.boonSequence ?? 9;
  const boonTarget = paRequirementsBySequence[boonSequence] || 100;
  const boonTotal = boonSpent + boonAvailable;
  const boonProgress = Math.min(100, Math.floor((boonTotal / boonTarget) * 100));

  // Only show boon track if this character actually has boon fields stored
  const hasBoonTrack = (characterData?.character?.boonPaAvailable !== undefined)
    || (characterData?.character?.boonSequence !== undefined)
    || isBoon;

  /* ── handlers ───────────────────────────────────────────────────────────── */
  const getAttrs = (cat: string): Attribute[] => pendingUpdates.attributes?.[cat] || attributes[cat] || [];
  const getSkills = (t: string): Skill[] => {
    if (t === "skillsGerais") return pendingUpdates.skillsGerais || skillsGerais || [];
    if (t === "skillsSociais") return pendingUpdates.skillsSociais || skillsSociais || [];
    if (t === "skillsInvestigativas") return pendingUpdates.skillsInvestigativas || skillsInvestigativas || [];
    return [];
  };
  const getBgs = (): Background[] => pendingUpdates.antecedentes?.backgrounds || antecedentes.backgrounds || [];

  const handleAttributeIncrease = (cat: string, name: string, cur: number) => {
    const cost = (cur + 1) * 5;
    if (availableToSpend < cost || cur >= 10) return;
    setLocalPaSpent(p => p + cost);
    setPendingUpdates((p: any) => ({
      ...p,
      attributes: {
        ...p.attributes,
        [cat]: getAttrs(cat).map((a: Attribute) => (a.name === name ? { ...a, value: a.value + 1 } : a)),
      },
    }));
  };

  const handleAttributeDecrease = (cat: string, name: string, cur: number) => {
    const origVal = attributes[cat]?.find((a: Attribute) => a.name === name)?.value ?? cur;
    if (cur <= origVal) return;
    const cost = cur * 5;
    setLocalPaSpent(p => Math.max(0, p - cost));
    setPendingUpdates((p: any) => ({
      ...p,
      attributes: {
        ...p.attributes,
        [cat]: getAttrs(cat).map((a: Attribute) => (a.name === name ? { ...a, value: a.value - 1 } : a)),
      },
    }));
  };

  const handleSkillIncrease = (type: "skillsGerais" | "skillsSociais" | "skillsInvestigativas", name: string, cur: number) => {
    const cost = (cur + 1) * 2;
    if (availableToSpend < cost || cur >= 5) return;
    setLocalPaSpent(p => p + cost);
    setPendingUpdates((p: any) => ({
      ...p,
      [type]: getSkills(type).map((s: Skill) =>
        s.name === name
          ? {
              ...s,
              pts: s.pts + 1,
              ...(type === "skillsInvestigativas" ? { maxPts: (s.maxPts ?? s.pts) + 1 } : {}),
            }
          : s,
      ),
    }));
  };

  const handleSkillDecrease = (type: "skillsGerais" | "skillsSociais" | "skillsInvestigativas", name: string, cur: number) => {
    const origList = type === "skillsGerais" ? skillsGerais : type === "skillsSociais" ? skillsSociais : skillsInvestigativas;
    const origPts = origList.find((s: Skill) => s.name === name)?.pts ?? cur;
    if (cur <= origPts) return;
    const cost = cur * 2;
    setLocalPaSpent(p => Math.max(0, p - cost));
    setPendingUpdates((p: any) => ({
      ...p,
      [type]: getSkills(type).map((s: Skill) =>
        s.name === name
          ? {
              ...s,
              pts: s.pts - 1,
              ...(type === "skillsInvestigativas" ? { maxPts: Math.max(0, (s.maxPts ?? s.pts) - 1) } : {}),
            }
          : s,
      ),
    }));
  };

  const handleBackgroundIncrease = (id: string, cur: number) => {
    const cost = 3;
    if (availableToSpend < cost || cur >= 5) return;
    setLocalPaSpent(p => p + cost);
    setPendingUpdates((p: any) => ({
      ...p,
      antecedentes: {
        ...p.antecedentes,
        backgrounds: getBgs().map((b: Background) => (b.id === id ? { ...b, points: b.points + 1 } : b)),
      },
    }));
  };

  const handleBackgroundDecrease = (id: string, cur: number) => {
    const origPts = antecedentes.backgrounds.find((b: Background) => b.id === id)?.points ?? cur;
    if (cur <= origPts) return;
    setLocalPaSpent(p => Math.max(0, p - 3));
    setPendingUpdates((p: any) => ({
      ...p,
      antecedentes: {
        ...p.antecedentes,
        backgrounds: getBgs().map((b: Background) => (b.id === id ? { ...b, points: b.points - 1 } : b)),
      },
    }));
  };

  const handleConfirm = () => {
    onUpdateCharacter({
      ...pendingUpdates,
      pa: { available: paAvailable - localPaSpent, spent: paSpent + localPaSpent },
      isBoon,
    });
    setLocalPaSpent(0); setPendingUpdates({}); onClose();
  };

  /* ── components ─────────────────────────────────────────────────────────── */
  const ItemCard = ({ label, sub, cost, max, current, onBuy, canDecrease, onSell, icon: Icon }: any) => {
    const canAfford = availableToSpend >= cost && current < (max ?? 10);
    return (
      <div className="st-card">
        <div className="st-card-header">
          <div className="st-card-title">
            {Icon && <Icon className="w-4 h-4" />}
            {label}
          </div>
          <div className="st-cost-tag" style={isBoon ? { background: 'rgba(88,28,135,0.3)', color: '#c084fc', borderColor: 'rgba(168,85,247,0.3)' } : {}}>{cost} {isBoon ? 'PH' : 'PA'}</div>
        </div>
        <div className="st-attr-row">
          <span className="st-attr-name">{sub}</span>
          <div className="st-attr-controls">
            {canDecrease && (
              <button className="st-increase-btn" onClick={onSell}>-</button>
            )}
            <span className="st-attr-value">{current}</span>
            <button className="st-increase-btn" onClick={onBuy} disabled={!canAfford}>+</button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeSection) {
      case "atributos":
        return (
          <div className="space-y-8">
            <div className="st-section-header">
              <h2>Atributos Primários</h2>
              <p>Fortaleça sua base física, social e mental. Cada nível custa (nível atual + 1) x 5 {isBoon ? 'PH' : 'PA'}.</p>
            </div>
            <div className="space-y-6">
              {[
                { key: "fisicos", label: "Físicos" },
                { key: "sociais", label: "Sociais" },
                { key: "mentais", label: "Mentais" },
              ].map(cat => (
                <div key={cat.key} className="mb-6">
                  <div className="text-[10px] tracking-widest uppercase text-zinc-600 mb-3 ml-1">{cat.label}</div>
                  <div className="st-grid">
                    {getAttrs(cat.key).map((a: Attribute) => {
                      const origVal = (attributes[cat.key] || []).find((o: Attribute) => o.name === a.name)?.value ?? a.value;
                      return (
                        <ItemCard
                          key={a.name}
                          label={a.name}
                          sub={`${a.value} → ${a.value + 1}`}
                          cost={(a.value + 1) * 5}
                          current={a.value}
                          onBuy={() => handleAttributeIncrease(cat.key, a.name, a.value)}
                          canDecrease={a.value > origVal}
                          onSell={() => handleAttributeDecrease(cat.key, a.name, a.value)}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "skillsGerais":
      case "skillsSociais":
      case "skillsInvestigativas":
        const isGerais = activeSection === "skillsGerais";
        const isSociais = activeSection === "skillsSociais";
        const title = isGerais
          ? "Perícias Físicas"
          : isSociais
          ? "Perícias Sociais"
          : "Perícias Investigativas";
        return (
          <div className="space-y-8">
            <div className="st-section-header">
              <h2>{title}</h2>
              <p>Refine suas habilidades especializadas. Cada nível custa (nível atual + 1) x 2 {isBoon ? 'PH' : 'PA'}.</p>
            </div>
            <div className="st-grid">
              {getSkills(activeSection).map((s: Skill) => {
                const origList = isGerais ? skillsGerais : isSociais ? skillsSociais : skillsInvestigativas;
                const origPts = (origList || []).find((o: Skill) => o.name === s.name)?.pts ?? s.pts;
                return (
                  <ItemCard
                    key={s.name}
                    label={s.name}
                    sub={`Nível ${s.pts} → ${s.pts + 1} (${s.attr})`}
                    cost={(s.pts + 1) * 2}
                    current={s.pts}
                    max={5}
                    onBuy={() => handleSkillIncrease(activeSection as any, s.name, s.pts)}
                    canDecrease={s.pts > origPts}
                    onSell={() => handleSkillDecrease(activeSection as any, s.name, s.pts)}
                  />
                );
              })}
            </div>
          </div>
        );
      case "antecedentes":
        return (
          <div className="space-y-8">
            <div className="st-section-header">
              <h2>Antecedentes</h2>
              <p>Recursos, aliados e conexões que moldam sua história. Cada nível custa 3 {isBoon ? 'PH' : 'PA'}.</p>
            </div>
            <div className="st-grid">
              {getBgs().map((bg: Background) => {
                const origPts = (antecedentes.backgrounds || []).find((o: Background) => o.id === bg.id)?.points ?? bg.points;
                return (
                  <ItemCard
                    key={bg.id}
                    label={bg.name}
                    sub={`Nível ${bg.points} → ${bg.points + 1}`}
                    cost={3}
                    current={bg.points}
                    max={5}
                    onBuy={() => handleBackgroundIncrease(bg.id, bg.points)}
                    canDecrease={bg.points > origPts}
                    onSell={() => handleBackgroundDecrease(bg.id, bg.points)}
                  />
                );
              })}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return createPortal(
    <div className="st-modal-overlay" onClick={onClose}>
      <div className="st-modal-container" onClick={e => e.stopPropagation()}>

        <header className="st-modal-header" style={isBoon ? { borderBottom: '1px solid rgba(168,85,247,0.3)', background: 'linear-gradient(135deg, rgba(88,28,135,0.15) 0%, transparent 60%)' } : {}}>
          <div className="st-modal-title">
            {isBoon
              ? <Sparkles className="w-6 h-6" style={{ color: '#c084fc' }} />
              : <TrendingUp className="w-6 h-6 text-[#c6a96e]" />
            }
            <h2 style={isBoon ? { color: '#c084fc' } : {}}>
              {isBoon ? 'Evolução da Bênção (PH)' : 'Melhorias de Personagem'}
            </h2>
          </div>
          <button className="st-close-btn" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="st-modal-content">
          <aside className="st-sidebar">
            {/* ── Energia Disponível ────────────────────────────── */}
            <div className="st-sidebar-section">
              <h3>Gastando agora</h3>
              <div className="st-pa-card" style={isBoon
                ? { borderColor: 'rgba(168,85,247,0.4)', background: 'linear-gradient(135deg, rgba(88,28,135,0.2), rgba(0,0,0,0.4))' }
                : {}}>
                <div className="st-pa-info">
                  <h4>{isBoon ? 'Pontos de Heresia (PH)' : 'Pontos de Atributo (PA)'}</h4>
                  <div className="st-pa-value" style={isBoon ? { color: '#c084fc' } : {}}>
                    {availableToSpend}
                    <span style={{ fontSize: '0.9rem', marginLeft: '4px', opacity: 0.7 }}>
                      {isBoon ? 'PH' : 'PA'}
                    </span>
                  </div>
                  {localPaSpent > 0 && (
                    <div style={{ fontSize: '0.65rem', color: isBoon ? '#a855f7' : '#c6a96e', marginTop: '2px', opacity: 0.8 }}>
                      −{localPaSpent} {isBoon ? 'PH' : 'PA'} pendentes
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Duplo Rastreador de Sequência ─────────────────── */}
            <div className="st-sidebar-section">
              <h3>Progressão de Sequência</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

                {/* Poção Track */}
                <div style={{
                  borderRadius: '0.875rem',
                  border: isBoon
                    ? '1px solid rgba(255,255,255,0.06)'
                    : '1px solid rgba(220,38,38,0.35)',
                  background: isBoon
                    ? 'rgba(0,0,0,0.2)'
                    : 'linear-gradient(135deg, rgba(127,29,29,0.2), rgba(0,0,0,0.3))',
                  padding: '0.875rem',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s',
                }}>
                  {/* Active indicator */}
                  {!isBoon && (
                    <div style={{
                      position: 'absolute', top: '0.5rem', right: '0.5rem',
                      fontSize: '0.55rem', color: '#ef4444', textTransform: 'uppercase',
                      letterSpacing: '0.1em', fontWeight: 700,
                      background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
                      borderRadius: '0.25rem', padding: '1px 5px',
                    }}>ativo</div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1rem' }}>⚗️</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span style={{
                          fontFamily: "'Cinzel', serif",
                          fontSize: '0.7rem', fontWeight: 700,
                          color: isBoon ? '#555' : '#ef4444',
                          textTransform: 'uppercase', letterSpacing: '0.08em',
                        }}>Poção (PA)</span>
                        <span style={{
                          fontFamily: "'Cinzel', serif",
                          fontSize: '1rem', fontWeight: 700,
                          color: isBoon ? '#444' : '#fca5a5',
                        }}>Seq {potionSequence}</span>
                      </div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div style={{
                    height: '6px', borderRadius: '99px',
                    background: 'rgba(255,255,255,0.06)',
                    overflow: 'hidden', marginBottom: '0.4rem',
                  }}>
                    <div style={{
                      height: '100%', borderRadius: '99px',
                      width: `${potionProgress}%`,
                      background: isBoon
                        ? 'rgba(100,100,100,0.3)'
                        : 'linear-gradient(90deg, #7f1d1d, #dc2626, #f87171)',
                      boxShadow: isBoon ? 'none' : '0 0 8px rgba(220,38,38,0.4)',
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: '0.65rem',
                    color: isBoon ? '#444' : '#9a3131',
                  }}>
                    <span>{potionTotal} / {potionTarget} PA</span>
                    <span style={{ fontWeight: 700, color: isBoon ? '#444' : '#ef4444' }}>{potionProgress}%</span>
                  </div>
                </div>

                {/* Bênção Track — only visible for boon characters */}
                {hasBoonTrack && (
                  <div style={{
                    borderRadius: '0.875rem',
                    border: isBoon
                      ? '1px solid rgba(168,85,247,0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                    background: isBoon
                      ? 'linear-gradient(135deg, rgba(88,28,135,0.25), rgba(0,0,0,0.3))'
                      : 'rgba(0,0,0,0.2)',
                    padding: '0.875rem',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.3s',
                  }}>
                    {/* Glow when active */}
                    {isBoon && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'radial-gradient(circle at top left, rgba(168,85,247,0.08), transparent 60%)',
                        pointerEvents: 'none',
                      }} />
                    )}
                    {isBoon && (
                      <div style={{
                        position: 'absolute', top: '0.5rem', right: '0.5rem',
                        fontSize: '0.55rem', color: '#c084fc', textTransform: 'uppercase',
                        letterSpacing: '0.1em', fontWeight: 700,
                        background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.35)',
                        borderRadius: '0.25rem', padding: '1px 5px',
                      }}>ativo</div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', position: 'relative' }}>
                      <span style={{ fontSize: '1rem' }}>🔮</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <span style={{
                            fontFamily: "'Cinzel', serif",
                            fontSize: '0.7rem', fontWeight: 700,
                            color: isBoon ? '#c084fc' : '#555',
                            textTransform: 'uppercase', letterSpacing: '0.08em',
                          }}>Bênção (PH)</span>
                          <span style={{
                            fontFamily: "'Cinzel', serif",
                            fontSize: '1rem', fontWeight: 700,
                            color: isBoon ? '#e9d5ff' : '#555',
                          }}>Seq {boonSequence}</span>
                        </div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div style={{
                      height: '6px', borderRadius: '99px',
                      background: 'rgba(255,255,255,0.06)',
                      overflow: 'hidden', marginBottom: '0.4rem',
                    }}>
                      <div style={{
                        height: '100%', borderRadius: '99px',
                        width: `${boonProgress}%`,
                        background: isBoon
                          ? 'linear-gradient(90deg, #4c1d95, #7c3aed, #c084fc)'
                          : 'rgba(100,100,100,0.3)',
                        boxShadow: isBoon ? '0 0 10px rgba(192,132,252,0.5)' : 'none',
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      fontSize: '0.65rem',
                      color: isBoon ? '#7c3aed' : '#444',
                    }}>
                      <span>{boonTotal} / {boonTarget} PH</span>
                      <span style={{ fontWeight: 700, color: isBoon ? '#a855f7' : '#444' }}>{boonProgress}%</span>
                    </div>
                    {isBoon && boonProgress >= 100 && (
                      <div style={{
                        marginTop: '0.5rem', fontSize: '0.65rem',
                        color: '#c084fc', display: 'flex', alignItems: 'center', gap: '4px',
                      }}>
                        <span>✨</span> Pronto para Evolução da Bênção!
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>

            {/* ── Navegação ─────────────────────────────────────── */}
            <nav className="st-nav-list">
              {[
                { id: "atributos", label: "Atributos", icon: Zap },
                { id: "skillsGerais", label: "Perícias Físicas", icon: BookOpen },
                { id: "skillsSociais", label: "Perícias Sociais", icon: Users },
                { id: "skillsInvestigativas", label: "Investigação", icon: BookOpen },
                { id: "antecedentes", label: "Antecedentes", icon: ShieldAlert },
              ].map(item => (
                <button
                  key={item.id}
                  className={`st-nav-item ${activeSection === item.id ? "active" : ""}`}
                  onClick={() => setActiveSection(item.id)}
                  style={activeSection === item.id && isBoon ? {
                    background: 'rgba(88,28,135,0.15)',
                    borderColor: 'rgba(168,85,247,0.25)',
                    color: '#c084fc',
                  } : {}}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </div>
                  <ChevronRight className="w-3 h-3 opacity-30" />
                </button>
              ))}
            </nav>
          </aside>

          <main className="st-main-area">
            {renderContent()}
          </main>
        </div>

        <footer className="st-modal-footer" style={isBoon ? { borderTop: '1px solid rgba(168,85,247,0.2)' } : {}}>
          <button className="st-btn st-btn-ghost" onClick={onClose}>Cancelar</button>
          <button
            className="st-btn st-btn-primary"
            disabled={localPaSpent === 0}
            onClick={handleConfirm}
            style={isBoon ? { background: 'linear-gradient(135deg, #6b21a8, #7c3aed)', borderColor: 'rgba(168,85,247,0.4)' } : {}}
          >
            <Save className="w-4 h-4" />
            {isBoon ? 'Confirmar Gasto de PH' : 'Confirmar Melhorias'}
          </button>

          {(isBoon || onPotionRitual) && <button
            onClick={isBoon ? () => setIsAdvancementModalOpen(true) : onPotionRitual}
            disabled={sequence <= 1}
            title={
              progressPercent < 100
                ? isBoon
                  ? `⚠ Heresia ${progressPercent.toFixed(0)}% — Evolução com penalidades!`
                  : `⚠ Digestão ${progressPercent.toFixed(0)}% — Avanço com penalidades!`
                : isBoon
                  ? "Heresia perfeita — evolução da Bênção sem penalidades"
                  : "Digestão perfeita — avanço sem penalidades"
            }
            className={`st-btn st-advance-btn ${progressPercent < 100 ? 'opacity-80' : ''}`}
            style={isBoon ? {
              background: progressPercent >= 100
                ? 'linear-gradient(135deg, #6b21a8, #9333ea)'
                : 'rgba(88,28,135,0.4)',
              borderColor: 'rgba(168,85,247,0.5)',
              boxShadow: progressPercent >= 100 ? '0 0 20px rgba(168,85,247,0.4)' : undefined,
            } : {}}
          >
            <Sparkles className="w-4 h-4" />
            {isBoon
              ? progressPercent < 100
                ? `⚠ EVOLUÇÃO DA BÊNÇÃO (${progressPercent.toFixed(0)}%)`
                : '🔮 RITUAL DE EVOLUÇÃO DA BÊNÇÃO'
              : progressPercent < 100
                ? `⚠ ASCENSÃO (${progressPercent.toFixed(0)}%)`
                : 'INICIAR RITUAL DE ASCENSÃO'
            }
          </button>}
        </footer>

        {isAdvancementModalOpen && effectiveAgent && (
          <SequenceAdvancementModal
            open={isAdvancementModalOpen}
            onClose={() => setIsAdvancementModalOpen(false)}
            agent={effectiveAgent as any}
            isBoon={isBoon}
            onAdvance={(result) => {
              const isSuccess = ['sovereign', 'divine', 'tainted', 'tainted_survival'].includes(result.verdict);
              const willPointsSpent = (result as any).willPointsSpent || 0;
              const currentWillPoints = characterData.willpower?.current ?? characterData.willPoints ?? 0;
              const newWillPoints = Math.max(0, currentWillPoints - willPointsSpent);

              if (isSuccess) {
                const newSeq = (sequence || 9) - 1;
                const reqPa = paRequirementsBySequence[sequence] || 100;
                const currentPA = (paSpent || 0) + (paAvailable || 0);
                const leftoverPA = Math.max(0, currentPA - reqPa);

                onUpdateCharacter({
                  sequence: newSeq,
                  willPoints: newWillPoints,
                  digestion: {
                    ...digestion,
                    current: leftoverPA,
                    target: isBoon ? 100 : (paRequirementsBySequence[newSeq] || 100)
                  },
                  pa: {
                    available: leftoverPA, // Keep only the leftover PA that exceeded the digestion requirement
                    spent: 0
                  },
                  isBoon,
                });
                setIsAdvancementModalOpen(false);
                onClose();
              } else if (result.verdict === 'fail') {
                const physicalDamage = (result as any).physicalDamage || 0;
                const newVitality = Math.max(0, (characterData.vitality ?? 0) - physicalDamage);
                onUpdateCharacter({
                  vitality: newVitality,
                  willPoints: newWillPoints
                });
                setIsAdvancementModalOpen(false);
                onClose();
              } else {
                // Rampager ou A Queda (perda de controle permanente)
                onUpdateCharacter({
                  willPoints: newWillPoints
                });
                setIsAdvancementModalOpen(false);
                onClose();
              }
            }}
          />
        )}
      </div>
    </div>,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
});
