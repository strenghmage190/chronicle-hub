import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronDown, AlertTriangle, CheckCircle, XCircle, Skull, Star } from 'lucide-react';
import {
  computeAdjustedDT,
  classifyRitualOutcome,
  validateNomeHonorifico,
  getCustoPERitual,
  TipoDestinatario,
  ResultadoRitual,
} from '../../../../utils/heavyRitualLogic';
import { magicData } from '../../../../data/magic-data';
import styles from '../styles/HeavyRitualModal.module.css';

// ─── Partículas do magicData ─────────────────────────────────────────────────

const ALL_FUNCOES      = magicData.funcoes.map(p => ({ nome: p.nome, palavra: p.palavra }));
const ALL_OBJETOS      = magicData.objetos.map(p => ({ nome: p.nome, palavra: p.palavra }));
const ALL_CARACTERISTICAS = (Object.values(magicData.caracteristicas) as any[][]).flat()
  .map((p: any) => ({ nome: p.nome, palavra: p.palavra }));
const ALL_COMPLEMENTOS = magicData.complementos.map(p => ({ nome: p.nome, palavra: p.palavra }));

// ─── Interfaces públicas ──────────────────────────────────────────────────────

export interface HeavyRitualNarrativeConfig {
  actionName: string;
  skillName?: string;
  attrPool: number;
  skillPool: number;
  bonusPool?: number;
  onCancel?: () => void;
  onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
}

interface HeavyRitualModalProps {
  // Dados do personagem
  pathwayName: string;
  sequence: number;
  raciocinio: number;
  inteligencia: number;
  percepcao: number;
  ocultismo: number;
  // Callbacks
  onClose: () => void;
  onOpenNarrativeDiceRoller: (config: HeavyRitualNarrativeConfig) => void;
}

// ─── Utilitários visuais ──────────────────────────────────────────────────────

function ParticleSelect({ label, color, value, onChange, options, placeholder, optional }: {
  label: string; color: string; value: string; onChange: (v: string) => void;
  options: { nome: string; palavra: string }[]; placeholder: string; optional?: boolean;
}) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '9px', color: '#78716c', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>
        <span style={{ color }}>{label}</span>
        {optional && <span style={{ marginLeft: '4px', color: '#57534e' }}>(opcional)</span>}
      </label>
      <div style={{ position: 'relative' }}>
        <select value={value} onChange={e => onChange(e.target.value)} style={{
          width: '100%', boxSizing: 'border-box',
          background: 'rgba(10,9,5,0.9)',
          border: `1px solid ${value ? `${color}55` : 'rgba(68,63,52,0.5)'}`,
          borderRadius: '8px', padding: '7px 28px 7px 10px',
          fontSize: '12px', color: value ? '#e8dcc8' : '#78716c',
          outline: 'none', appearance: 'none', cursor: 'pointer',
        }}>
          <option value="">{placeholder}</option>
          {options.map(o => (
            <option key={o.palavra} value={o.palavra}>{o.nome} ({o.palavra})</option>
          ))}
        </select>
        <ChevronDown style={{ width: '11px', height: '11px', color: '#57534e', position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      </div>
    </div>
  );
}

function StepCircle({ num, current, completed }: { num: number; current: number; completed: boolean }) {
  const isActive = num === current;
  const isDone = completed;
  const bg = isDone ? '#92400e' : isActive ? '#b45309' : 'rgba(41,37,36,0.8)';
  const border = isDone || isActive ? '#fbbf24' : 'rgba(68,63,52,0.6)';
  const textColor = isDone || isActive ? '#fef3c7' : '#78716c';
  return (
    <div style={{
      width: '28px', height: '28px', borderRadius: '50%',
      background: bg, border: `2px solid ${border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '12px', fontWeight: 700, color: textColor,
      boxShadow: isActive ? '0 0 10px rgba(251,191,36,0.35)' : 'none',
      transition: 'all 0.2s', flexShrink: 0,
    }}>
      {isDone ? '✓' : num}
    </div>
  );
}

const STEP_LABELS = [
  'Endereço Cósmico',
  'Dificuldade & Heresia',
  'Acúmulo de Ressonância',
  'Clímax & Corrupção',
];

function Stepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '20px', overflowX: 'auto' }}>
      {([1, 2, 3, 4] as const).map((n, i) => (
        <React.Fragment key={n}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '60px' }}>
            <StepCircle num={n} current={current} completed={n < current} />
            <span style={{ fontSize: '8px', color: n <= current ? '#d97706' : '#57534e', textAlign: 'center', lineHeight: 1.2 }}>
              {STEP_LABELS[i]}
            </span>
          </div>
          {n < 4 && (
            <div style={{ flex: 1, height: '2px', background: n < current ? 'rgba(217,119,6,0.5)' : 'rgba(41,37,36,0.8)', margin: '0 4px', marginBottom: '16px' }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

function KpiBox({ label, value, color, note }: { label: string; value: string | number; color: string; note?: string }) {
  return (
    <div style={{ padding: '8px 6px', background: 'rgba(10,9,5,0.7)', border: '1px solid rgba(68,63,52,0.5)', borderRadius: '10px', textAlign: 'center' }}>
      <p style={{ margin: '0 0 3px', fontSize: '8px', color: '#78716c', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ margin: 0, fontSize: '19px', fontWeight: 800, color, fontFamily: "'Cinzel', serif", lineHeight: 1 }}>{value}</p>
      {note && <p style={{ margin: '2px 0 0', fontSize: '9px', color: '#fbbf24' }}>{note}</p>}
    </div>
  );
}

const PREP_ACTIONS = [
  { id: 'astro', label: 'Sincronização Astrológica', desc: 'Alinha a intenção com os corpos celestes', attrKey: 'raciocinio' as const, icon: '⭐' },
  { id: 'altar', label: 'Consagração do Altar', desc: 'Purifica o espaço ritual com percepção aguçada', attrKey: 'percepcao' as const, icon: '🕯' },
  { id: 'oferenda', label: 'Oferenda Apropriada', desc: 'Agrado à entidade com intuição intelectual', attrKey: 'inteligencia' as const, icon: '⚗' },
] as const;

// ─── Componente Principal ─────────────────────────────────────────────────────

export const HeavyRitualModal: React.FC<HeavyRitualModalProps> = ({
  pathwayName,
  sequence,
  raciocinio,
  inteligencia,
  percepcao,
  ocultismo,
  onClose,
  onOpenNarrativeDiceRoller,
}) => {
  // ── Passo atual ────────────────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // ── Passo 1 — Phrase Builder ───────────────────────────────────────────────
  const [funcao, setFuncao] = useState('');
  const [objeto, setObjeto] = useState('');
  const [caracteristica, setCaracteristica] = useState('');
  const [complemento, setComplemento] = useState('');
  const [nomeHonorifico, setNomeHonorifico] = useState('');
  const [tipoDestinatario, setTipoDestinatario] = useState<TipoDestinatario>('divindade');

  // ── Passo 2 — Dificuldade ──────────────────────────────────────────────────
  const [baseDT, setBaseDT] = useState(3);
  const [heresyLevel, setHeresyLevel] = useState<0 | 2 | 3>(0); // 0=nenhuma, 2=parcial, 3=total

  // ── Passo 3 — Ressonância ──────────────────────────────────────────────────
  const [resonancePoints, setResonancePoints] = useState(0);
  const [prepActionsUsed, setPrepActionsUsed] = useState(0);
  const [aguardandoPrepRoll, setAguardandoPrepRoll] = useState(false);
  const [prepRolledActions, setPrepRolledActions] = useState<Set<string>>(new Set());

  // ── Passo 4 — Clímax ───────────────────────────────────────────────────────
  const [aguardandoClimaxRoll, setAguardandoClimaxRoll] = useState(false);
  const [resultadoFinal, setResultadoFinal] = useState<{
    tipo: ResultadoRitual;
    sucessos: number;
    corrupcoes: number;
  } | null>(null);

  // ── Computed ───────────────────────────────────────────────────────────────
  const phraseWords = [funcao, objeto, caracteristica, complemento].filter(Boolean);
  const fraseDisplay = phraseWords.map(p => {
    const found = [...ALL_FUNCOES, ...ALL_OBJETOS, ...ALL_CARACTERISTICAS, ...ALL_COMPLEMENTOS]
      .find(x => x.palavra === p);
    return found ? `${found.nome} (${p})` : p;
  }).join(' + ');

  const heresyPenalty = heresyLevel;
  const adjustedDT = computeAdjustedDT(baseDT, heresyPenalty, resonancePoints);
  const custoPE = getCustoPERitual(baseDT);
  const nomeValid = validateNomeHonorifico(nomeHonorifico, tipoDestinatario);
  const nomeLineCount = nomeHonorifico.split('\n').filter(l => l.trim().length > 0).length;

  const step1Complete = phraseWords.length >= 2 && nomeValid.valid;
  const step2Complete = baseDT >= 1;
  const canRunClimax = !aguardandoClimaxRoll && !resultadoFinal;

  const attrPoolMap: Record<typeof PREP_ACTIONS[number]['attrKey'], number> = {
    raciocinio,
    inteligencia,
    percepcao,
  };

  // ── Z-Index trick ──────────────────────────────────────────────────────────
  const overlayStyle: React.CSSProperties = {
    position: 'fixed', inset: 0,
    zIndex: (aguardandoPrepRoll || aguardandoClimaxRoll) ? -1 : 99998,
    visibility: (aguardandoPrepRoll || aguardandoClimaxRoll) ? 'hidden' : 'visible',
    background: 'rgba(5,4,2,0.90)', backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
  };

  // ── Handlers ───────────────────────────────────────────────────────────────
  function handlePrepRoll(actionId: string, attrKey: typeof PREP_ACTIONS[number]['attrKey'], label: string) {
    setAguardandoPrepRoll(true);
    onOpenNarrativeDiceRoller({
      actionName: label,
      skillName: 'Ocultismo',
      attrPool: attrPoolMap[attrKey],
      skillPool: ocultismo,
      onCancel: () => setAguardandoPrepRoll(false),
      onRollComplete: (suc) => {
        setResonancePoints(prev => prev + suc);
        setPrepActionsUsed(prev => prev + 1);
        setPrepRolledActions(prev => new Set([...prev, actionId]));
        setAguardandoPrepRoll(false);
      },
    });
  }

  function handleClimaxRoll() {
    if (!canRunClimax) return;
    setAguardandoClimaxRoll(true);
    onOpenNarrativeDiceRoller({
      actionName: `Ritual Arcano — ${fraseDisplay}`,
      skillName: 'Ocultismo',
      attrPool: raciocinio,
      skillPool: ocultismo,
      onCancel: () => setAguardandoClimaxRoll(false),
      onRollComplete: (suc, cor) => {
        const tipo = classifyRitualOutcome(suc, cor, adjustedDT);
        setResultadoFinal({ tipo, sucessos: suc, corrupcoes: cor });
        setAguardandoClimaxRoll(false);
      },
    });
  }

  // ── Resultado visual ───────────────────────────────────────────────────────
  function ResultadoBanner() {
    if (!resultadoFinal) return null;
    const { tipo, corrupcoes } = resultadoFinal;
    if (tipo === 'resposta-dos-justos') return (
      <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(16,185,129,0.08)', border: '2px solid rgba(16,185,129,0.35)', display: 'flex', gap: '12px', marginTop: '16px' }}>
        <CheckCircle style={{ width: '22px', height: '22px', color: '#10b981', flexShrink: 0 }} />
        <div>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#34d399', fontFamily: "'Cinzel', serif" }}>A Resposta dos Justos</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#6ee7b7', lineHeight: 1.5 }}>O contrato foi aceito sem juros. A entidade ouviu e respondeu com clareza.</p>
        </div>
      </div>
    );
    if (tipo === 'pacto-sombrio') return (
      <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(234,179,8,0.08)', border: '2px solid rgba(234,179,8,0.35)', display: 'flex', gap: '12px', marginTop: '16px' }}>
        <AlertTriangle style={{ width: '22px', height: '22px', color: '#eab308', flexShrink: 0 }} />
        <div>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#fbbf24', fontFamily: "'Cinzel', serif" }}>Pacto Sombrio</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#fde68a', lineHeight: 1.5 }}>O ritual funcionou, mas o Cosmos cobra seu preço. <strong>{corrupcoes}</strong> ponto(s) vão para a Reserva do Mestre.</p>
        </div>
      </div>
    );
    return (
      <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(220,38,38,0.08)', border: '2px solid rgba(220,38,38,0.35)', display: 'flex', gap: '12px', marginTop: '16px' }}>
        <Skull style={{ width: '22px', height: '22px', color: '#ef4444', flexShrink: 0 }} />
        <div>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#f87171', fontFamily: "'Cinzel', serif" }}>Convergência dos Exilados</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#fca5a5', lineHeight: 1.5 }}>O sinal chegou distorcido. Uma entidade errada respondeu. O Narrador decide as consequências catastróficas.</p>
        </div>
      </div>
    );
  }

  // ── Conteúdo de cada passo ─────────────────────────────────────────────────
  function renderStep1() {
    const lineLabel = tipoDestinatario === 'espirito' ? '/5+' : '/3';
    return (
      <div>
        <p style={{ margin: '0 0 12px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Construtor de Frase Mágica
        </p>

        {/* Phrase builder */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
          <ParticleSelect label="Função (Verbo)" color="#fbbf24" value={funcao} onChange={setFuncao} options={ALL_FUNCOES} placeholder="Selecione..." />
          <ParticleSelect label="Objeto (Subst.)" color="#f59e0b" value={objeto} onChange={setObjeto} options={ALL_OBJETOS} placeholder="Selecione..." />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
          <ParticleSelect label="Caract. (Adj.)" color="#d97706" value={caracteristica} onChange={setCaracteristica} options={ALL_CARACTERISTICAS} placeholder="Nenhuma (Opcional)" optional />
          <ParticleSelect label="Complemento" color="#b45309" value={complemento} onChange={setComplemento} options={ALL_COMPLEMENTOS} placeholder="Nenhum (Opcional)" optional />
        </div>

        {/* Preview */}
        {phraseWords.length >= 1 && (
          <div style={{ padding: '10px 14px', background: 'rgba(10,9,5,0.8)', border: '1px solid rgba(180,83,9,0.3)', borderRadius: '10px', marginBottom: '16px' }}>
            <p style={{ margin: 0, fontSize: '10px', color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Intenção Arcana</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#fef3c7', fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}>{fraseDisplay}</p>
          </div>
        )}

        {/* Tipo Destinatário */}
        <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tipo de Destinatário</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
          {([
            ['divindade', 'Divindade Ortodoxa', '3 epítetos exatos'],
            ['espirito', 'Espírito / Entidade', '≥5 linhas para precisão'],
            ['si-mesmo', 'Orar a Si Mesmo', '3 epítetos — limitado à Sequência'],
          ] as const).map(([val, label, hint]) => (
            <label key={val} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px 10px', borderRadius: '8px', background: tipoDestinatario === val ? 'rgba(180,83,9,0.15)' : 'rgba(10,9,5,0.5)', border: `1px solid ${tipoDestinatario === val ? 'rgba(234,179,8,0.35)' : 'rgba(68,63,52,0.4)'}`, transition: 'all 0.15s' }}>
              <input type="radio" name="destinatario" value={val} checked={tipoDestinatario === val} onChange={() => setTipoDestinatario(val)} style={{ accentColor: '#fbbf24' }} />
              <div>
                <span style={{ fontSize: '12px', color: '#e8dcc8', fontWeight: 500 }}>{label}</span>
                <span style={{ marginLeft: '8px', fontSize: '10px', color: '#78716c' }}>{hint}</span>
              </div>
            </label>
          ))}
        </div>

        {/* Nome Honorífico */}
        <p style={{ margin: '0 0 6px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Nome Honorífico</p>
        <textarea
          rows={6}
          value={nomeHonorifico}
          onChange={e => setNomeHonorifico(e.target.value)}
          placeholder="Uma linha por epíteto..."
          style={{
            width: '100%', boxSizing: 'border-box',
            background: 'rgba(10,9,5,0.9)', border: `1px solid ${nomeValid.valid ? 'rgba(16,185,129,0.35)' : nomeHonorifico.length > 0 ? 'rgba(220,38,38,0.35)' : 'rgba(68,63,52,0.5)'}`,
            borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#e8dcc8',
            outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: "'Inter', sans-serif",
          }}
        />
        <p style={{ margin: '4px 0 0', fontSize: '10px', color: nomeValid.valid ? '#34d399' : nomeHonorifico.length > 0 ? '#f87171' : '#78716c' }}>
          Linhas: {nomeLineCount}{lineLabel} {nomeValid.message && `— ${nomeValid.message}`}
        </p>

        {/* Avançar */}
        <button
          onClick={() => setCurrentStep(2)}
          disabled={!step1Complete}
          style={{
            width: '100%', marginTop: '16px', padding: '10px', borderRadius: '10px',
            background: step1Complete ? 'linear-gradient(135deg, #92400e, #b45309)' : 'rgba(41,37,36,0.5)',
            border: `1px solid ${step1Complete ? 'rgba(234,179,8,0.4)' : 'rgba(68,63,52,0.4)'}`,
            color: step1Complete ? '#fef3c7' : '#57534e', fontSize: '13px', fontWeight: 600,
            cursor: step1Complete ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
            fontFamily: "'Cinzel', serif",
          }}
        >
          Passo 2: Calcular Heresia →
        </button>
      </div>
    );
  }

  function renderStep2() {
    const dtWithHeresy = baseDT + heresyPenalty;
    return (
      <div>
        {/* DT Base */}
        <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          DT Base (definida pelo Narrador)
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <input
            type="range" min={1} max={6} value={baseDT}
            onChange={e => setBaseDT(Number(e.target.value))}
            style={{ flex: 1, accentColor: '#fbbf24' }}
          />
          <span style={{ fontSize: '24px', fontWeight: 800, color: '#fbbf24', fontFamily: "'Cinzel', serif", minWidth: '28px', textAlign: 'center' }}>{baseDT}</span>
        </div>

        {/* Heresia — toggle manual */}
        <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Há Heresia na Frase?
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
          {([
            [0,  'Nenhuma',             'A frase está alinhada ao domínio do Caminho',       '#34d399', 'rgba(16,185,129,0.06)',  'rgba(16,185,129,0.3)' ],
            [2,  'Heresia Parcial (+2)', 'A frase não usa partículas do domínio',             '#fbbf24', 'rgba(234,179,8,0.06)',  'rgba(234,179,8,0.3)' ],
            [3,  'Heresia Total (+3)',   'A frase contradiz ativamente o domínio do Caminho', '#f87171', 'rgba(220,38,38,0.06)',  'rgba(220,38,38,0.3)' ],
          ] as const).map(([val, label, hint, textColor, bg, border]) => (
            <button
              key={val}
              onClick={() => setHeresyLevel(val)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', textAlign: 'left',
                background: heresyLevel === val ? bg : 'rgba(10,9,5,0.5)',
                border: `1px solid ${heresyLevel === val ? border : 'rgba(68,63,52,0.4)'}`,
                transition: 'all 0.15s',
              }}
            >
              <div style={{
                width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
                background: heresyLevel === val ? textColor : 'rgba(68,63,52,0.4)',
                border: `2px solid ${heresyLevel === val ? textColor : 'rgba(68,63,52,0.4)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {heresyLevel === val && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0a0905' }} />}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: heresyLevel === val ? textColor : '#e8dcc8' }}>{label}</p>
                <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#78716c', lineHeight: 1.3 }}>{hint}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Resumo KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '16px' }}>
          <KpiBox label="DT Base" value={baseDT} color="#fbbf24" />
          <KpiBox label="+ Heresia" value={heresyPenalty > 0 ? `+${heresyPenalty}` : '—'} color={heresyPenalty > 0 ? '#f87171' : '#78716c'} />
          <KpiBox label="DT Sem Res." value={dtWithHeresy} color="#fbbf24" />
        </div>
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', color: '#78716c' }}>Custo em PE: </span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#fbbf24' }}>{custoPE} PE</span>
        </div>

        {/* Navegação */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setCurrentStep(1)} style={btnBackStyle}>← Voltar</button>
          <button onClick={() => setCurrentStep(3)} disabled={!step2Complete} style={btnNextStyle}>
            Passo 3: Preparação →
          </button>
        </div>
      </div>
    );
  }

  function renderStep3() {
    return (
      <div>
        <p style={{ margin: '0 0 12px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Ações de Preparação (até 3 — cada sucesso reduz a DT)
        </p>

        {/* Cards de Ação */}
        {PREP_ACTIONS.map(action => {
          const alreadyRolled = prepRolledActions.has(action.id);
          const attrVal = attrPoolMap[action.attrKey];
          return (
            <div key={action.id} style={{
              padding: '12px', borderRadius: '10px', marginBottom: '8px',
              background: alreadyRolled ? 'rgba(180,83,9,0.08)' : 'rgba(10,9,5,0.6)',
              border: `1px solid ${alreadyRolled ? 'rgba(234,179,8,0.3)' : 'rgba(68,63,52,0.5)'}`,
              display: 'flex', alignItems: 'center', gap: '12px',
            }}>
              <span style={{ fontSize: '20px' }}>{action.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: alreadyRolled ? '#fef3c7' : '#e8dcc8' }}>{action.label}</p>
                <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#78716c', lineHeight: 1.4 }}>{action.desc}</p>
                <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#b45309' }}>
                  {attrVal}d6 ({action.attrKey}) + {ocultismo}d12 (Ocultismo)
                </p>
              </div>
              <button
                onClick={() => handlePrepRoll(action.id, action.attrKey, action.label)}
                disabled={alreadyRolled || prepActionsUsed >= 3}
                style={{
                  padding: '6px 12px', borderRadius: '8px', cursor: alreadyRolled || prepActionsUsed >= 3 ? 'not-allowed' : 'pointer',
                  background: alreadyRolled ? 'rgba(68,63,52,0.3)' : 'rgba(180,83,9,0.2)',
                  border: `1px solid ${alreadyRolled ? 'rgba(68,63,52,0.4)' : 'rgba(234,179,8,0.4)'}`,
                  color: alreadyRolled ? '#57534e' : '#fbbf24',
                  fontSize: '11px', fontWeight: 600, whiteSpace: 'nowrap',
                  transition: 'all 0.15s',
                }}
              >
                {alreadyRolled ? '✓ Rolado' : 'Rolar'}
              </button>
            </div>
          );
        })}

        {/* Status em tempo real */}
        <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(10,9,5,0.7)', border: '1px solid rgba(68,63,52,0.4)', marginBottom: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            <KpiBox label="Pt. Ressonância" value={resonancePoints} color="#fbbf24" />
            <KpiBox label="DT Ajust. Final" value={adjustedDT} color={resonancePoints > 0 ? '#34d399' : '#fbbf24'} note={resonancePoints > 0 ? `-${resonancePoints}` : undefined} />
            <KpiBox label="Ações Usadas" value={`${prepActionsUsed}/3`} color="#d97706" />
          </div>
        </div>

        {/* Navegação */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setCurrentStep(2)} style={btnBackStyle}>← Voltar</button>
          <button onClick={() => setCurrentStep(4)} style={btnNextStyle}>
            Avançar para Clímax →
          </button>
        </div>
      </div>
    );
  }

  function renderStep4() {
    return (
      <div>
        {/* Resumo */}
        <div style={{ padding: '14px', borderRadius: '12px', background: 'rgba(10,9,5,0.8)', border: '1px solid rgba(180,83,9,0.3)', marginBottom: '16px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '10px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Resumo do Ritual</p>
          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#e8dcc8' }}>
            <span style={{ color: '#78716c' }}>Frase: </span>{fraseDisplay || '(não definida)'}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginTop: '8px' }}>
            <KpiBox label="DT Final" value={adjustedDT} color="#fbbf24" />
            <KpiBox label="Custo PE" value={custoPE} color="#d97706" />
            <KpiBox label="Ressonância" value={resonancePoints > 0 ? `-${resonancePoints}` : '—'} color="#34d399" />
          </div>
        </div>

        {/* Pool da rolagem */}
        <div style={{ padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', background: 'rgba(180,83,9,0.08)', border: '1px solid rgba(234,179,8,0.25)' }}>
          <p style={{ margin: '0 0 6px', fontSize: '10px', color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Rolagem Arcana Final</p>
          <p style={{ margin: 0, fontSize: '12px', color: '#fef3c7' }}>
            <Star style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px', color: '#fbbf24' }} />
            {raciocinio}d6 (Raciocínio — Instinto Mental) + {ocultismo}d12 (Ocultismo — Arcano)
          </p>
        </div>

        {/* Botão de rolagem */}
        {!resultadoFinal && (
          <button
            onClick={handleClimaxRoll}
            disabled={!canRunClimax}
            style={{
              width: '100%', padding: '12px', borderRadius: '12px',
              background: canRunClimax ? 'linear-gradient(135deg, #92400e, #b45309, #d97706)' : 'rgba(41,37,36,0.5)',
              border: `1px solid ${canRunClimax ? 'rgba(251,191,36,0.5)' : 'rgba(68,63,52,0.4)'}`,
              color: canRunClimax ? '#fef3c7' : '#57534e',
              fontSize: '14px', fontWeight: 700, cursor: canRunClimax ? 'pointer' : 'not-allowed',
              fontFamily: "'Cinzel', serif", letterSpacing: '0.04em',
              boxShadow: canRunClimax ? '0 0 20px rgba(251,191,36,0.2)' : 'none',
              transition: 'all 0.2s', marginBottom: '12px',
            }}
          >
            ⚗ Realizar Rolagem Arcana
          </button>
        )}

        {/* Resultado */}
        <ResultadoBanner />

        {/* Navegação */}
        {!resultadoFinal && (
          <button onClick={() => setCurrentStep(3)} style={{ ...btnBackStyle, marginTop: '8px' }}>← Voltar</button>
        )}
        {resultadoFinal && (
          <button onClick={onClose} style={{ ...btnNextStyle, marginTop: '12px', width: '100%' }}>
            Fechar Ritual
          </button>
        )}
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  const content = (
    <div
      className={styles.overlay}
      style={overlayStyle}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'linear-gradient(135deg, #0f0e0a 0%, #0a0905 100%)',
        border: '1px solid rgba(234,179,8,0.35)', borderRadius: '20px',
        boxShadow: '0 30px 70px rgba(0,0,0,0.9), 0 0 60px rgba(234,179,8,0.08)',
        padding: '24px', width: '100%', maxWidth: '580px',
        maxHeight: '92vh', overflowY: 'auto',
        fontFamily: "'Inter', sans-serif",
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(180,83,9,0.2)', border: '1px solid rgba(234,179,8,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px',
            }}>⚗</div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#fef3c7', fontFamily: "'Cinzel', serif" }}>
                Engenharia Arcana
              </h2>
              <p style={{ margin: 0, fontSize: '10px', color: '#92400e', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                Ritual Pesado — {sequence}ª Sequência
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#57534e', padding: '4px', borderRadius: '6px', display: 'flex' }}>
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Stepper */}
        <Stepper current={currentStep} />

        {/* Step Content */}
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
      </div>
    </div>
  );

  return createPortal(content, document.querySelector(".beyonders-sheet") ?? document.body);
};

// ─── Estilos de botão compartilhados ─────────────────────────────────────────

const btnNextStyle: React.CSSProperties = {
  flex: 1, padding: '10px 16px', borderRadius: '10px',
  background: 'linear-gradient(135deg, #92400e, #b45309)',
  border: '1px solid rgba(234,179,8,0.4)',
  color: '#fef3c7', fontSize: '13px', fontWeight: 600,
  cursor: 'pointer', transition: 'all 0.15s',
  fontFamily: "'Cinzel', serif",
};

const btnBackStyle: React.CSSProperties = {
  flex: '0 0 auto', padding: '10px 16px', borderRadius: '10px',
  background: 'rgba(41,37,36,0.5)', border: '1px solid rgba(68,63,52,0.5)',
  color: '#78716c', fontSize: '13px', fontWeight: 500,
  cursor: 'pointer', transition: 'all 0.15s',
};
