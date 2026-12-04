import { safeUuid } from "@/lib/utils";
import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Flame, Zap, AlertTriangle, CheckCircle, XCircle, ChevronDown, Plus, Lock, Unlock } from 'lucide-react';
import { Amuleto, ResultadoForja, MetalCondutor } from '../../../../types';
import {
  getDTForja,
  getCustoPEForja,
  calcularBonusMaestria,
  calcularDanoBaseAmuleto,
  METAL_TIER,
  getTierLabel,
  VALIDADE_PADRAO_MS,
} from '../../../../utils/arcaneEngineering';
import { magicData } from '../../../../data/magic-data';

// ─── Constantes visuais ───────────────────────────────────────────────────────

const METAL_LABEL: Record<MetalCondutor, string> = {
  ouro: 'Ouro', prata: 'Prata', latao: 'Latão', cobre: 'Cobre',
  chumbo: 'Chumbo', osso: 'Osso', madeira: 'Madeira', cristal: 'Cristal',
  sangue: 'Sangue', joia: 'Joia Preciosa', restos: 'Restos de Beyonder',
};

const METAL_STYLE: Record<MetalCondutor, { bg: string; border: string; text: string; glow: string }> = {
  ouro:    { bg: 'rgba(161,107,7,0.15)',  border: '#b45309', text: '#fbbf24', glow: '0 0 8px rgba(251,191,36,0.3)' },
  prata:   { bg: 'rgba(148,163,184,0.1)', border: '#64748b', text: '#cbd5e1', glow: '0 0 8px rgba(203,213,225,0.2)' },
  latao:   { bg: 'rgba(120,53,15,0.15)',  border: '#92400e', text: '#d97706', glow: '0 0 6px rgba(217,119,6,0.2)' },
  cobre:   { bg: 'rgba(154,52,18,0.15)',  border: '#9a3412', text: '#f97316', glow: '0 0 6px rgba(249,115,22,0.2)' },
  chumbo:  { bg: 'rgba(39,39,42,0.4)',    border: '#52525b', text: '#a1a1aa', glow: 'none' },
  osso:    { bg: 'rgba(245,245,220,0.05)',border: '#78716c', text: '#d6d3d1', glow: 'none' },
  madeira: { bg: 'rgba(101,163,13,0.1)',  border: '#4d7c0f', text: '#84cc16', glow: 'none' },
  cristal: { bg: 'rgba(96,165,250,0.1)',  border: '#3b82f6', text: '#93c5fd', glow: '0 0 8px rgba(147,197,253,0.25)' },
  sangue:  { bg: 'rgba(185,28,28,0.15)',  border: '#b91c1c', text: '#fca5a5', glow: '0 0 10px rgba(220,38,38,0.35)' },
  joia:    { bg: 'rgba(124,58,237,0.15)', border: '#7c3aed', text: '#c4b5fd', glow: '0 0 10px rgba(167,139,250,0.35)' },
  restos:  { bg: 'rgba(120,40,40,0.2)',   border: '#7f1d1d', text: '#f87171', glow: '0 0 10px rgba(248,113,113,0.3)' },
};

const TIER_BADGE: Record<string, { label: string; color: string }> = {
  simples:    { label: 'Simples',   color: '#a16207' },
  nobre:      { label: 'Nobre',     color: '#7c3aed' },
  espiritual: { label: 'Espiritual',color: '#dc2626' },
};

const METAIS_ORDERED: MetalCondutor[] = [
  'latao', 'cobre', 'osso', 'madeira',
  'ouro', 'prata', 'chumbo', 'cristal',
  'sangue', 'joia', 'restos',
];

// ─── Todas as partículas do magicData ─────────────────────────────────────────

const ALL_FUNCOES      = magicData.funcoes.map(p => ({ nome: p.nome, palavra: p.palavra }));
const ALL_OBJETOS      = magicData.objetos.map(p => ({ nome: p.nome, palavra: p.palavra }));
const ALL_CARACTERISTICAS = (Object.values(magicData.caracteristicas) as any[][]).flat().map((p: any) => ({ nome: p.nome, palavra: p.palavra }));
const ALL_COMPLEMENTOS = magicData.complementos.map(p => ({ nome: p.nome, palavra: p.palavra }));

// Palavra do complemento Adição
const ADICAO_PALAVRA = 'Ag';

// ─── Props ────────────────────────────────────────────────────────────────────

interface NarrativeDiceConfig {
  actionName: string;
  skillName?: string;
  attrPool: number;
  skillPool: number;
  bonusPool?: number;
  onCancel?: () => void;
  onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
}

/** Partícula simples — só o que o formulário precisa */
interface SimpleParticle { nome: string; palavra: string; }

/** Partículas aprendidas compactadas para o formulário */
export interface ForgeLearnedParticles {
  funcoes: SimpleParticle[];
  objetos: SimpleParticle[];
  caracteristicas: SimpleParticle[];
  complementos: SimpleParticle[];
}

interface MinorForgeModalProps {
  sequence: number;
  criadorId: string;
  onForge: (resultado: ResultadoForja) => void | Promise<void>;
  onCancel: () => void;
  inteligencia?: number;
  ocultismo?: number;
  /** Partículas que o personagem conhece — se undefined, usa todas (modo NPC/livre) */
  learnedParticles?: ForgeLearnedParticles;
  onOpenNarrativeDiceRoller?: (config: NarrativeDiceConfig) => void;
}

// ─── Componente ───────────────────────────────────────────────────────────────

export const MinorForgeModal: React.FC<MinorForgeModalProps> = ({
  sequence,
  criadorId,
  onForge,
  onCancel,
  inteligencia = 1,
  ocultismo = 1,
  learnedParticles,
  onOpenNarrativeDiceRoller,
}) => {
  // "modo livre": usa todas as partículas (padrão se não há learnedParticles)
  const [modoLivre, setModoLivre] = useState(!learnedParticles);

  const funcoes = modoLivre ? ALL_FUNCOES : (learnedParticles?.funcoes ?? ALL_FUNCOES);
  const objetos = modoLivre ? ALL_OBJETOS : (learnedParticles?.objetos ?? ALL_OBJETOS);
  const caracteristicas = modoLivre ? ALL_CARACTERISTICAS : (learnedParticles?.caracteristicas ?? ALL_CARACTERISTICAS);
  const complementos = modoLivre ? ALL_COMPLEMENTOS : (learnedParticles?.complementos ?? ALL_COMPLEMENTOS);

  const temParticulas = learnedParticles !== undefined;

  // ── Câmara de Transmutação ──────────────────────────────────────────────────
  const [funcao, setFuncao] = useState('');
  const [objeto, setObjeto] = useState('');
  const [caracteristica, setCaracteristica] = useState('');
  const [caracteristica2, setCaracteristica2] = useState('');
  const [complemento, setComplemento] = useState('');
  const [metal, setMetal] = useState<MetalCondutor | ''>('');
  const [falhaInerente, setFalhaInerente] = useState('');

  // Quando muda modo livre, limpa seleções que podem não existir no outro modo
  const handleModoLivreToggle = () => {
    setModoLivre(v => !v);
    setFuncao(''); setObjeto(''); setCaracteristica('');
    setCaracteristica2(''); setComplemento('');
  };

  const temAdicao = complemento === ADICAO_PALAVRA;
  const handleComplementoChange = (v: string) => {
    setComplemento(v);
    if (v !== ADICAO_PALAVRA) setCaracteristica2('');
  };

  // ── Estado de rolagem ──────────────────────────────────────────────────────
  const [aguardandoResultado, setAguardandoResultado] = useState(false);
  const [resultadoRolagem, setResultadoRolagem] = useState<{
    sucessos: number; corrupcoes: number; tipo: ResultadoForja['tipo'];
  } | null>(null);

  // ── Frase construída ────────────────────────────────────────────────────────
  const particulas = useMemo(() => {
    const parts: string[] = [];
    if (funcao) parts.push(funcao);
    if (objeto) parts.push(objeto);
    if (caracteristica) parts.push(caracteristica);
    if (complemento) parts.push(complemento);
    if (temAdicao && caracteristica2) parts.push(caracteristica2);
    return parts;
  }, [funcao, objeto, caracteristica, complemento, caracteristica2, temAdicao]);

  const frase = useMemo(() => {
    const label = (lista: SimpleParticle[], p: string) => {
      const found = lista.find(x => x.palavra === p);
      return found ? `${found.nome} (${found.palavra})` : p;
    };
    const segs: string[] = [];
    if (funcao) segs.push(label(ALL_FUNCOES, funcao));
    if (objeto) segs.push(label(ALL_OBJETOS, objeto));
    if (caracteristica) segs.push(label(ALL_CARACTERISTICAS, caracteristica));
    if (complemento) segs.push(label(ALL_COMPLEMENTOS, complemento));
    if (temAdicao && caracteristica2) segs.push(label(ALL_CARACTERISTICAS, caracteristica2));
    return segs.join(' + ');
  }, [funcao, objeto, caracteristica, complemento, caracteristica2, temAdicao]);

  const nivel = particulas.length;
  const metalSelected = metal as MetalCondutor;
  const dt = useMemo(() =>
    metal ? getDTForja(nivel, metalSelected) : nivel,
    [nivel, metal, metalSelected]
  );
  const custoPE = getCustoPEForja(nivel);
  const bonusMaestria = calcularBonusMaestria(sequence);
  const danoBas = calcularDanoBaseAmuleto(nivel, sequence);
  const penalMetal = metal ? (getDTForja(nivel, metalSelected) > nivel ? 2 : 0) : 0;
  const canForge = metal !== '' && nivel >= 2;

  // ── Rolagem ─────────────────────────────────────────────────────────────────
  function handleRolar() {
    if (!canForge || !onOpenNarrativeDiceRoller) return;
    setAguardandoResultado(true);
    onOpenNarrativeDiceRoller({
      actionName: `Teste de Forja — ${frase}`,
      skillName: 'Ocultismo',
      attrPool: inteligencia,
      skillPool: ocultismo,
      onCancel: () => setAguardandoResultado(false),
      onRollComplete: (sucessos, corrupcoes) => {
        setAguardandoResultado(false);
        const atingiu = sucessos >= dt;
        const tipo: ResultadoForja['tipo'] =
          corrupcoes > sucessos && !atingiu ? 'falha-critica' :
          atingiu && corrupcoes > 0 ? 'sucesso-corrupcao' :
          atingiu ? 'sucesso' : 'falha-critica';
        setResultadoRolagem({ sucessos, corrupcoes, tipo });
      },
    });
  }

  const [amuletId] = useState(() => safeUuid());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  async function handleConfirmar() {
    if (!resultadoRolagem || !metal) return;
    const { tipo, corrupcoes } = resultadoRolagem;
    if (tipo === 'falha-critica') {
      onForge({ tipo: 'falha-critica', corrupcao: corrupcoes, backlash: `Estouro! Dano ${danoBas} letal.` });
      return;
    }
    const amuleto: Amuleto = {
      id: amuletId,
      frase, particulas, metal: metalSelected, nivel,
      criador: criadorId, sequenciaCriador: sequence,
      bonusMaestria, danoBas,
      validade: Date.now() + VALIDADE_PADRAO_MS,
      falhaInerente: tipo === 'sucesso-corrupcao'
        ? (falhaInerente.trim() || 'A definir pelo Narrador')
        : undefined,
      corrupcaoForja: corrupcoes > 0 ? corrupcoes : undefined,
    };
    if (saving) return;
    setSaving(true);
    try { await onForge({ tipo, amuleto, corrupcao: corrupcoes }); }
    catch { setSaveError("Não foi possível guardar o amuleto. Tente novamente."); }
    finally { setSaving(false); }
  }

  // ─── Portal: quando aguardandoResultado=true, oculta o overlay sem desmontá-lo ──

  const overlayStyle: React.CSSProperties = {
    position: 'fixed', inset: 0,
    // Esconde o modal quando aguardando dados para o NarrativeDiceRoller aparecer
    zIndex: aguardandoResultado ? -1 : 99999,
    visibility: aguardandoResultado ? 'hidden' : 'visible',
    background: 'rgba(5,5,10,0.88)', backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
  };

  const content = (
    <div style={overlayStyle} onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{
        background: 'linear-gradient(135deg, #0f0f17 0%, #0a0a12 100%)',
        border: '1px solid rgba(124,58,237,0.35)', borderRadius: '20px',
        boxShadow: '0 30px 70px rgba(0,0,0,0.85), 0 0 50px rgba(124,58,237,0.12)',
        padding: '24px', width: '100%', maxWidth: '580px',
        maxHeight: '92vh', overflowY: 'auto',
        fontFamily: "'Inter', sans-serif",
      }} onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame style={{ width: '18px', height: '18px', color: '#a78bfa' }} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#e2e8f0', fontFamily: "'Cinzel', serif" }}>A Forja Menor</h2>
              <p style={{ margin: 0, fontSize: '10px', color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Câmara de Transmutação</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Toggle Modo Livre */}
            {temParticulas && (
              <button onClick={handleModoLivreToggle} title={modoLivre ? 'Mostrando todas as partículas' : 'Mostrando apenas partículas aprendidas'} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '4px 8px', borderRadius: '8px', cursor: 'pointer',
                background: modoLivre ? 'rgba(245,158,11,0.15)' : 'rgba(51,65,85,0.4)',
                border: `1px solid ${modoLivre ? 'rgba(245,158,11,0.4)' : 'rgba(51,65,85,0.5)'}`,
                color: modoLivre ? '#fbbf24' : '#64748b', fontSize: '10px', fontWeight: 600,
                transition: 'all 0.15s',
              }}>
                {modoLivre ? <Unlock style={{ width: '10px', height: '10px' }} /> : <Lock style={{ width: '10px', height: '10px' }} />}
                {modoLivre ? 'Modo Livre' : 'Só Aprendidas'}
              </button>
            )}
            <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: '4px', borderRadius: '6px', display: 'flex' }}>
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>

        {/* ── Aviso modo livre ── */}
        {modoLivre && temParticulas && (
          <div style={{ padding: '8px 12px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', marginBottom: '12px', display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Unlock style={{ width: '11px', height: '11px', color: '#fbbf24', flexShrink: 0 }} />
            <p style={{ margin: 0, fontSize: '10px', color: '#d97706', lineHeight: 1.4 }}>
              Modo Livre — todas as partículas exibidas (como NPC ou criação assistida).
            </p>
          </div>
        )}

        {/* ── Banner resultado ── */}
        {resultadoRolagem && <ResultadoBanner tipo={resultadoRolagem.tipo} danoBas={danoBas} />}

        {/* ── Câmara de Transmutação ── */}
        {!resultadoRolagem && (
          <div style={{ marginBottom: '16px' }}>
            <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Construtor de Frase Mágica
              {!modoLivre && temParticulas && (
                <span style={{ marginLeft: '6px', color: '#475569' }}>— partículas aprendidas</span>
              )}
            </p>

            {/* linha 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <ParticleSelect label="Função (Verbo)" color="#a78bfa" value={funcao} onChange={setFuncao} options={funcoes} placeholder={funcoes.length === 0 ? 'Nenhuma aprendida' : 'Selecione...'} disabled={funcoes.length === 0} />
              <ParticleSelect label="Objeto (Subst.)" color="#fbbf24" value={objeto} onChange={setObjeto} options={objetos} placeholder={objetos.length === 0 ? 'Nenhum aprendido' : 'Selecione...'} disabled={objetos.length === 0} />
            </div>

            {/* linha 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <ParticleSelect label="Caract. (Adj.)" color="#67e8f9" value={caracteristica} onChange={setCaracteristica} options={caracteristicas} placeholder={caracteristicas.length === 0 ? 'Nenhuma aprendida' : 'Nenhuma (Opcional)'} optional />
              <ParticleSelect label="Complemento" color="#86efac" value={complemento} onChange={handleComplementoChange} options={complementos} placeholder={complementos.length === 0 ? 'Nenhum aprendido' : 'Nenhum (Opcional)'} optional />
            </div>

            {/* 2ª Característica (Adição) */}
            {temAdicao && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', padding: '10px 12px', background: 'rgba(134,239,172,0.06)', border: '1px solid rgba(134,239,172,0.2)', borderRadius: '10px', marginBottom: '8px' }}>
                <Plus style={{ width: '14px', height: '14px', color: '#86efac', flexShrink: 0, marginBottom: '8px' }} />
                <div style={{ flex: 1 }}>
                  <ParticleSelect
                    label="2ª Característica (Adição — Ag)"
                    color="#86efac"
                    value={caracteristica2}
                    onChange={setCaracteristica2}
                    options={caracteristicas.filter(c => c.palavra !== caracteristica)}
                    placeholder="Selecione a 2ª Característica..."
                    optional
                  />
                </div>
              </div>
            )}

            {/* Preview da frase */}
            {nivel >= 1 && (
              <div style={{ padding: '10px 14px', background: 'rgba(15,15,30,0.7)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '10px' }}>
                <p style={{ margin: 0, fontSize: '10px', color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Intenção Narrativa</p>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#c4b5fd', fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}>{frase}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Metal ── */}
        {!resultadoRolagem && (
          <div style={{ marginBottom: '16px' }}>
            <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Metal Condutor</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
              {METAIS_ORDERED.map(m => {
                const s = METAL_STYLE[m];
                const isSelected = metal === m;
                const tier = METAL_TIER[m];
                return (
                  <button key={m} onClick={() => setMetal(m)} title={getTierLabel(m)} style={{
                    background: isSelected ? s.bg : 'rgba(15,15,20,0.6)',
                    border: `1px solid ${isSelected ? s.border : 'rgba(51,65,85,0.4)'}`,
                    borderRadius: '8px', padding: '7px 4px', cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                    boxShadow: isSelected ? s.glow : 'none', transition: 'all 0.15s',
                  }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: isSelected ? s.text : '#64748b' }}>{METAL_LABEL[m]}</span>
                    <span style={{ fontSize: '8px', color: TIER_BADGE[tier].color }}>{TIER_BADGE[tier].label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── KPIs ── */}
        {nivel >= 1 && metal && !resultadoRolagem && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '12px' }}>
            <KpiBox label="Nível" value={nivel} color="#a78bfa" />
            <KpiBox label="DT Forja" value={dt} color={penalMetal ? '#f87171' : '#34d399'} note={penalMetal ? 'Metal +2 DT' : undefined} />
            <KpiBox label="Custo PE" value={custoPE} color="#60a5fa" />
            <KpiBox label="Dano Base" value={danoBas} color="#f87171" />
          </div>
        )}

        {penalMetal > 0 && !resultadoRolagem && (
          <div style={{ padding: '8px 12px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', marginBottom: '12px', display: 'flex', gap: '8px' }}>
            <AlertTriangle style={{ width: '13px', height: '13px', color: '#fbbf24', flexShrink: 0, marginTop: '2px' }} />
            <p style={{ margin: 0, fontSize: '11px', color: '#d97706', lineHeight: 1.4 }}>Metal insuficiente para DT {nivel}. DT real: <strong>{dt}</strong>.</p>
          </div>
        )}

        {/* ── Falha inerente ── */}
        {resultadoRolagem?.tipo === 'sucesso-corrupcao' && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', color: '#fca5a5', marginBottom: '6px' }}>
              Falha Inerente ({resultadoRolagem.corrupcoes}C de Corrupção)
            </label>
            <input value={falhaInerente} onChange={e => setFalhaInerente(e.target.value)}
              placeholder="Ex: Queima a mão ao ativar..."
              style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(15,15,25,0.8)', border: '1px solid rgba(220,38,38,0.35)', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', color: '#e2e8f0', outline: 'none' }}
            />
          </div>
        )}

        {/* ── Sem roller ── */}
        {saveError && <p role="alert">{saveError}</p>}
        {!onOpenNarrativeDiceRoller && !resultadoRolagem && (
          <div style={{ padding: '10px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', marginBottom: '12px', display: 'flex', gap: '8px' }}>
            <AlertTriangle style={{ width: '14px', height: '14px', color: '#fbbf24', flexShrink: 0, marginTop: '2px' }} />
            <p style={{ margin: 0, fontSize: '11px', color: '#d97706', lineHeight: 1.4 }}>O Roller Narrativo não está disponível nesta aba.</p>
          </div>
        )}

        {/* ── Ações ── */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          {!resultadoRolagem ? (
            <>
              <button onClick={onCancel} style={btnGhostStyle}>Cancelar</button>
              <button onClick={handleRolar} disabled={!canForge || !onOpenNarrativeDiceRoller}
                style={{ ...btnPrimaryStyle, opacity: (canForge && onOpenNarrativeDiceRoller) ? 1 : 0.4, cursor: (canForge && onOpenNarrativeDiceRoller) ? 'pointer' : 'not-allowed' }}>
                <Zap style={{ width: '14px', height: '14px' }} />
                {onOpenNarrativeDiceRoller ? 'Rolar Dados de Forja' : 'Roller não conectado'}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setResultadoRolagem(null)} style={btnGhostStyle}>← Rolar Novamente</button>
              {resultadoRolagem.tipo !== 'falha-critica' && (
                <button disabled={saving} onClick={handleConfirmar} style={btnPrimaryStyle}>
                  <CheckCircle style={{ width: '14px', height: '14px' }} />
                  Selar Amuleto
                </button>
              )}
              {resultadoRolagem.tipo === 'falha-critica' && (
                <button onClick={() => onForge({ tipo: 'falha-critica', backlash: `Estouro! Dano ${danoBas} letal.` })}
                  style={{ ...btnPrimaryStyle, background: 'linear-gradient(135deg, #7f1d1d, #991b1b)' }}>
                  <XCircle style={{ width: '14px', height: '14px' }} />
                  Confirmar Falha
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.querySelector(".beyonders-sheet") ?? document.body);
};

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function ParticleSelect({ label, color, value, onChange, options, placeholder, optional, disabled }: {
  label: string; color: string; value: string; onChange: (v: string) => void;
  options: { nome: string; palavra: string }[]; placeholder: string; optional?: boolean; disabled?: boolean;
}) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '9px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>
        <span style={{ color: disabled ? '#334155' : color }}>{label}</span>
        {options.length > 0 && !disabled && (
          <span style={{ marginLeft: '4px', color: '#334155' }}>({options.length})</span>
        )}
      </label>
      <div style={{ position: 'relative' }}>
        <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled} style={{
          width: '100%', boxSizing: 'border-box',
          background: disabled ? 'rgba(15,15,22,0.5)' : 'rgba(12,12,22,0.9)',
          border: `1px solid ${value ? `${color}55` : disabled ? 'rgba(30,41,59,0.5)' : 'rgba(51,65,85,0.5)'}`,
          borderRadius: '8px', padding: '7px 28px 7px 10px',
          fontSize: '12px', color: disabled ? '#334155' : value ? '#e2e8f0' : '#475569',
          outline: 'none', appearance: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}>
          <option value="">{placeholder}</option>
          {options.map(o => (
            <option key={o.palavra} value={o.palavra}>{o.nome} ({o.palavra})</option>
          ))}
        </select>
        <ChevronDown style={{ width: '12px', height: '12px', color: '#475569', position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      </div>
    </div>
  );
}

function ResultadoBanner({ tipo, danoBas }: { tipo: ResultadoForja['tipo']; danoBas: number }) {
  if (tipo === 'sucesso') return (
    <div style={{ padding: '14px 16px', borderRadius: '12px', marginBottom: '20px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', display: 'flex', gap: '10px' }}>
      <CheckCircle style={{ width: '18px', height: '18px', color: '#10b981', flexShrink: 0 }} />
      <div>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#34d399' }}>Sucesso Limpo</p>
        <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#6ee7b7', lineHeight: 1.4 }}>O metal absorveu a intenção sem falhas.</p>
      </div>
    </div>
  );
  if (tipo === 'sucesso-corrupcao') return (
    <div style={{ padding: '14px 16px', borderRadius: '12px', marginBottom: '20px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', gap: '10px' }}>
      <AlertTriangle style={{ width: '18px', height: '18px', color: '#f59e0b', flexShrink: 0 }} />
      <div>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#fbbf24' }}>Pacto com o Poder</p>
        <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#fde68a', lineHeight: 1.4 }}>Forjado, mas manchado. Defina a falha inerente abaixo.</p>
      </div>
    </div>
  );
  return (
    <div style={{ padding: '14px 16px', borderRadius: '12px', marginBottom: '20px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)', display: 'flex', gap: '10px' }}>
      <XCircle style={{ width: '18px', height: '18px', color: '#ef4444', flexShrink: 0 }} />
      <div>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#f87171' }}>Estouro de Corrupção!</p>
        <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#fca5a5', lineHeight: 1.4 }}>Material destruído. {danoBas} de dano letal.</p>
      </div>
    </div>
  );
}

function KpiBox({ label, value, color, note }: { label: string; value: string | number; color: string; note?: string }) {
  return (
    <div style={{ padding: '8px 6px', background: 'rgba(15,15,25,0.6)', border: '1px solid rgba(51,65,85,0.4)', borderRadius: '10px', textAlign: 'center' }}>
      <p style={{ margin: '0 0 3px', fontSize: '8px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ margin: 0, fontSize: '19px', fontWeight: 800, color, fontFamily: "'Cinzel', serif", lineHeight: 1 }}>{value}</p>
      {note && <p style={{ margin: '2px 0 0', fontSize: '9px', color: '#ef4444' }}>{note}</p>}
    </div>
  );
}

const btnPrimaryStyle: React.CSSProperties = {
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
  padding: '10px 16px', borderRadius: '10px',
  background: 'linear-gradient(135deg, #6d28d9, #7c3aed)',
  border: '1px solid rgba(139,92,246,0.5)',
  color: '#e9d5ff', fontSize: '13px', fontWeight: 600,
  cursor: 'pointer', transition: 'all 0.15s',
};

const btnGhostStyle: React.CSSProperties = {
  flex: '0 0 auto', padding: '10px 16px', borderRadius: '10px',
  background: 'rgba(30,30,45,0.5)', border: '1px solid rgba(71,85,105,0.5)',
  color: '#64748b', fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
};
