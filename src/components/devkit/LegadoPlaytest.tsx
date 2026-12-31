"use client";

import { useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Clock3,
  Eye,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Stamp,
} from "lucide-react";
import { getOrdemElementCutoutSrc, ORDEM_ELEMENT_INK_SYMBOLS } from "@/lib/systems/ordemAssets";
import { resolve } from "./ordemRoll";
import { modes, useStress, type Stress } from "./stress";
import {
  ATTR_KEYS,
  ATTR_LABELS,
  INFRACTION_LEVELS,
  LEGADO_ORIGINS,
  LEGADO_SKILLS,
  LEGADO_TRAILS,
  actionPointsMax,
  effectiveAttr,
  isSkillBlocked,
  legadoSkillRoll,
  madnessBoostAmount,
  sanityBand,
  scenarioSeed,
  type AttrKey,
  type Attrs,
  type InfractionLevel,
} from "./legadoPlaytest";
import "./legado-playtest.css";

function DiePolygon({ face, low }: { face?: number; low?: boolean }) {
  return (
    <svg viewBox="0 0 90 92" className="rlp-die-svg" role="img" aria-label={face ? `Face ${face}` : "d20"}>
      <path d="M45 3 83 24V68L45 89 7 68V24Z" strokeWidth="2.4" />
      <path d="M7 24 45 16 83 24 72 67 45 89 18 67Z M7 68 18 67 45 16 72 67H18 M72 67 83 68 M45 3V16" strokeWidth="1.2" />
      <text x="45" y="57" textAnchor="middle" className="font-mono-num" style={{ fontSize: face ? 25 : 17 }}>
        {face ?? (low ? "↓" : "d20")}
      </text>
    </svg>
  );
}

function AttributeWheel({
  baseAttrs,
  boostedAttr,
  san,
  sanMax,
  activeAttr,
}: {
  baseAttrs: Attrs;
  boostedAttr: AttrKey | null;
  san: number;
  sanMax: number;
  activeAttr: AttrKey;
}) {
  const cx = 130;
  const cy = 128;
  const maxR = 84;
  const angles = [-90, -18, 54, 126, 198].map(deg => (deg * Math.PI) / 180);

  const ringPoints = (r: number) =>
    angles.map(a => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`).join(" ");

  const statPoints = ATTR_KEYS.map((key, i) => {
    const eff = effectiveAttr(baseAttrs[key], key, boostedAttr, san, sanMax);
    const ratio = Math.max(0.14, Math.min(1, eff / 5));
    const r = maxR * ratio;
    return `${(cx + r * Math.cos(angles[i])).toFixed(1)},${(cy + r * Math.sin(angles[i])).toFixed(1)}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 260 256" className="rlp-wheel-svg" aria-hidden="true">
      <circle cx={cx} cy={cy} r={maxR + 10} className="rlp-wheel-outer" />
      <polygon points={ringPoints(maxR)} className="rlp-wheel-grid" />
      <polygon points={ringPoints(maxR * 0.6)} className="rlp-wheel-grid" />
      {angles.map((a, i) => (
        <line
          key={ATTR_KEYS[i]}
          x1={cx}
          y1={cy}
          x2={cx + maxR * Math.cos(a)}
          y2={cy + maxR * Math.sin(a)}
          className="rlp-wheel-spoke"
        />
      ))}
      <polygon points={statPoints} className="rlp-wheel-fill" />
      {ATTR_KEYS.map((key, i) => {
        const eff = effectiveAttr(baseAttrs[key], key, boostedAttr, san, sanMax);
        const lx = cx + (maxR + 26) * Math.cos(angles[i]);
        const ly = cy + (maxR + 26) * Math.sin(angles[i]);
        const active = activeAttr === key;
        const boosted = boostedAttr === key && madnessBoostAmount(san, sanMax) > 0;
        return (
          <g key={key} className="rlp-wheel-node" data-active={active} data-boosted={boosted}>
            <text x={lx} y={ly - 4} textAnchor="middle" className="rlp-wheel-lbl">
              {ATTR_LABELS[key].short}
            </text>
            <text x={lx} y={ly + 14} textAnchor="middle" className="rlp-wheel-val font-mono-num">
              {eff}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function OriginCorners() {
  return (
    <div className="rlp-ornament rlp-ornament-origin" aria-hidden="true">
      <svg className="rlp-corner tl" viewBox="0 0 24 24"><path d="M1 12V6L6 1H12M5 12V8L8 5H12" /></svg>
      <svg className="rlp-corner tr" viewBox="0 0 24 24"><path d="M12 1H18L23 6V12M12 5H16L19 8V12" /></svg>
      <svg className="rlp-corner bl" viewBox="0 0 24 24"><path d="M1 12V18L6 23H12M5 12V16L8 19H12" /></svg>
      <svg className="rlp-corner br" viewBox="0 0 24 24"><path d="M12 23H18L23 18V12M12 19H16L19 16V12" /></svg>
    </div>
  );
}

function TrailCorners() {
  return (
    <div className="rlp-ornament rlp-ornament-trail" aria-hidden="true">
      <svg className="rlp-corner tl" viewBox="0 0 24 24"><path d="M1 22V1H22M1 10L10 1" /></svg>
      <svg className="rlp-corner tr" viewBox="0 0 24 24"><path d="M2 1H23V22M14 1L23 10" /></svg>
      <svg className="rlp-corner bl" viewBox="0 0 24 24"><path d="M1 2V23H22M1 14L10 23" /></svg>
      <svg className="rlp-corner br" viewBox="0 0 24 24"><path d="M23 2V23H2M23 14L14 23" /></svg>
      <svg className="rlp-gem top" viewBox="0 0 16 16"><polygon points="8,1 14,8 8,15 2,8" /></svg>
      <svg className="rlp-gem bottom" viewBox="0 0 16 16"><polygon points="8,1 14,8 8,15 2,8" /></svg>
    </div>
  );
}

export function LegadoPlaytest({ onScenario }: { onScenario: (mode: Stress) => void }) {
  const stress = useStress();
  const seed = scenarioSeed(stress);
  const disabled = stress === "Desabilitado";

  const [focus, setFocus] = useState(false);
  const [element, setElement] = useState("");
  const [infraction, setInfraction] = useState<InfractionLevel>(seed.infraction);

  const [attrs, setAttrs] = useState<Attrs>(seed.attrs);
  const [san, setSan] = useState(seed.san);
  const [boostedAttr, setBoostedAttr] = useState<AttrKey | null>(null);
  const [phobia, setPhobia] = useState(seed.phobia);

  const [originId, setOriginId] = useState(LEGADO_ORIGINS[0].id);
  const [trailId, setTrailId] = useState(LEGADO_TRAILS[0].id);
  const [multiTrailId, setMultiTrailId] = useState<string | null>(null);

  const [skillId, setSkillId] = useState(LEGADO_SKILLS[0].id);
  const [useCraft, setUseCraft] = useState(false);
  const [difficulty, setDifficulty] = useState(seed.difficulty);
  const [trades, setTrades] = useState<number[]>([]);
  const [rolls, setRolls] = useState<number[]>([]);

  const paMax = actionPointsMax(effectiveAttr(attrs.agi, "agi", boostedAttr, san, seed.sanMax));
  const [paSpent, setPaSpent] = useState(0);
  const [reactionUsed, setReactionUsed] = useState(false);

  const origin = LEGADO_ORIGINS.find(o => o.id === originId) ?? LEGADO_ORIGINS[0];
  const trail = LEGADO_TRAILS.find(t => t.id === trailId) ?? LEGADO_TRAILS[0];
  const skill = LEGADO_SKILLS.find(s => s.id === skillId) ?? LEGADO_SKILLS[0];

  const band = sanityBand(san, seed.sanMax);
  const boostAmt = madnessBoostAmount(san, seed.sanMax);
  const skillBlocked = isSkillBlocked(skill.id, trailId, multiTrailId);
  const effectiveTraining = skillBlocked ? 0 : seed.trainingScale * skill.training;
  const craftApplied = useCraft ? origin.craftBonus : 0;

  const attrValue = effectiveAttr(attrs[skill.attr], skill.attr, boostedAttr, san, seed.sanMax);
  const maxTrades = Math.max(0, attrValue - 1);
  const safeTrades = trades.filter(id => id >= 2 && id <= attrValue).slice(0, maxTrades);

  const dt = Number(difficulty);
  const validDt = difficulty !== "" && Number.isSafeInteger(dt) && dt >= 0 && dt <= 999;

  const dice = legadoSkillRoll(attrValue, effectiveTraining, craftApplied, safeTrades.length);
  const result = rolls.length ? resolve(dice, rolls, dt) : null;
  const margin = result ? result.total - dt : 0;
  const isCritical = result?.outcome === "Sucesso crítico" || result?.outcome === "Falha crítica";

  const toneMask = getOrdemElementCutoutSrc(element, "light");
  const paRemaining = Math.max(0, paMax - paSpent);

  const voiceState = band !== "estavel" ? "perturbado" : safeTrades.length > 0 ? "sacrificio" : "repouso";
  const voiceLine = skill.voices[voiceState];

  const infractionMeta = INFRACTION_LEVELS[infraction];
  const sanPct = seed.sanMax > 0 ? Math.max(0, Math.min(100, (san / seed.sanMax) * 100)) : 0;

  function resetRoll() {
    setTrades([]);
    setRolls([]);
  }

  function changeSkill(nextId: string) {
    setSkillId(nextId);
    resetRoll();
  }

  function adjustAttr(key: AttrKey, delta: number) {
    setAttrs(prev => ({ ...prev, [key]: Math.max(0, Math.min(5, prev[key] + delta)) }));
    resetRoll();
  }

  function adjustSan(delta: number) {
    setSan(prev => {
      const next = Math.max(0, Math.min(seed.sanMax, prev + delta));
      if (sanityBand(next, seed.sanMax) === "estavel") {
        setBoostedAttr(null);
      }
      return next;
    });
  }

  function spendPa(cost: number) {
    setPaSpent(prev => Math.min(paMax, prev + cost));
  }

  function newTurn() {
    setPaSpent(0);
    setReactionUsed(false);
  }

  function rollDice() {
    if (!validDt) return;
    setRolls(dice.faces.map(sides => 1 + Math.floor(Math.random() * sides)));
  }

  function toggleMultiTrail() {
    if (multiTrailId) {
      setMultiTrailId(null);
      return;
    }
    const other = LEGADO_TRAILS.find(t => t.id !== trailId);
    setMultiTrailId(other ? other.id : null);
  }

  const slotIds = attrValue === 0 ? [1, 2] : Array.from({ length: attrValue }, (_, i) => i + 1);
  const tradeBonus = safeTrades.length * 3;

  return (
    <div
      className="rlp-root"
      data-fx={focus ? "off" : "on"}
      data-reveal={element}
      data-sanity={band}
      style={{ "--rlp-sacrifice-ratio": attrValue > 1 ? safeTrades.length / (attrValue - 1) : 0 } as CSSProperties}
    >
      <header className="rlp-topbar">
        <a href="#ordem" className="rlp-back">
          <ArrowLeft size={16} aria-hidden="true" />
          DevKit
        </a>
        <span className="rlp-top-title">Renascimento Legado · Playtest</span>
        <label className="rlp-scenario-label">
          Agente de teste
          <select
            value={stress}
            aria-label="Agente de teste"
            onChange={e => onScenario(e.target.value as Stress)}
          >
            {modes.map(mode => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="rlp-focus-btn"
          aria-pressed={focus}
          onClick={() => setFocus(f => !f)}
        >
          <Eye size={16} aria-hidden="true" />
          <span>Modo foco</span>
        </button>
      </header>

      <div className="rlp-content" inert={disabled}>
        <section className="rlp-dossier" aria-label="Dossiê do Agente — Arquivo de Taurus">
          <div className="rlp-title-block">
            <h1 className="rlp-cutout" aria-label="Renascimento Legado">
              <span aria-hidden="true">
                {"RENASCIMENTO".split("").map((ch, i) => (
                  <b key={i}>{ch}</b>
                ))}
              </span>
              <em aria-hidden="true">Legado</em>
            </h1>
            <div className="rlp-agent-id">
              <div className="rlp-polaroid" aria-hidden="true">
                <div className="rlp-polaroid-img">
                  {toneMask && <i style={{ maskImage: `url("${toneMask}")` }} />}
                </div>
                <span className="font-mono-num">{seed.agencyCode}</span>
              </div>
              <div className="rlp-agent-meta">
                <strong className="font-display rlp-agent-name">{seed.agentName}</strong>
                <span className="rlp-agent-sub">
                  Origem: <b>{origin.name}</b> · Trilha: <b>{trail.name}</b>
                  {multiTrailId ? ` + ${LEGADO_TRAILS.find(t => t.id === multiTrailId)?.name}` : ""} · NEX{" "}
                  <span className="font-mono-num">{seed.nex}%</span>
                </span>
                <div className="rlp-vitals-strip">
                  <span className="font-mono-num">PV {seed.pv}/{seed.pvMax}</span>
                  <span className="font-mono-num">PE {seed.pe}/{seed.peMax}</span>
                  <span className="font-mono-num" data-alert={band !== "estavel"}>
                    SAN {san}/{seed.sanMax}
                  </span>
                  <span className="font-mono-num">PA {paRemaining}/{paMax}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rlp-infractions" role="group" aria-label="Infrações da Família Taurus">
            <div className="rlp-inf-head">
              <span>Infrações · Família Taurus</span>
              <span className="rlp-inf-note" data-expelled={infraction === 3}>
                {infraction === 3 && <Stamp size={14} aria-hidden="true" />}
                {infractionMeta.note}
              </span>
            </div>
            <div className="rlp-inf-buttons">
              {INFRACTION_LEVELS.map(lvl => (
                <button
                  key={lvl.level}
                  type="button"
                  aria-pressed={infraction === lvl.level}
                  data-level={lvl.level}
                  onClick={() => setInfraction(lvl.level)}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
            {infraction === 3 && (
              <div className="rlp-stamp-expelled" role="status">
                [AGENTE EXPULSO]
              </div>
            )}
          </div>

          <div className="rlp-inks" role="group" aria-label="Aparência da cena (visual)">
            {[["", ""], ...Object.entries(ORDEM_ELEMENT_INK_SYMBOLS)].map(([name, src]) => (
              <button
                type="button"
                key={name || "original"}
                aria-pressed={element === name}
                onClick={() => setElement(name)}
              >
                {src ? <i style={{ maskImage: `url("${src}")` }} aria-hidden="true" /> : <Clock3 size={18} aria-hidden="true" />}
                <span>{name || "Original"}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="rlp-table" aria-label="Mesa de Investigação e Sacrifício de Dados">
          <div className="rlp-scene-col">
            <div className="rlp-photo-frame">
              <div className="rlp-photo" aria-hidden="true">
                {toneMask && <i key={element} style={{ maskImage: `url("${toneMask}")` }} />}
              </div>
              <div className="rlp-photo-caption">
                <span>{seed.clueTitle}</span>
                <span className="font-mono-num">03h17</span>
              </div>
            </div>
            <blockquote className="rlp-voice" data-state={voiceState}>
              <cite className="rlp-voice-who">{skill.name}</cite>
              <p className="rpg-prose">“{voiceLine}”</p>
            </blockquote>
          </div>

          <div className="rlp-roll-col">
            <div className="rlp-skill-tabs" role="group" aria-label="Escolher perícia">
              {LEGADO_SKILLS.map(s => {
                const blocked = isSkillBlocked(s.id, trailId, multiTrailId);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === skillId}
                    data-blocked={blocked}
                    onClick={() => changeSkill(s.id)}
                  >
                    <span>{s.name}</span>
                    {blocked && <Lock size={13} aria-label="Bloqueada pela trilha" />}
                  </button>
                );
              })}
            </div>

            <div className="rlp-roll-head">
              <div>
                <h2 className="font-display rlp-skill-heading">{skill.name}</h2>
                <span className="rlp-skill-sub font-mono-num">
                  {ATTR_LABELS[skill.attr].full} {attrValue} ·{" "}
                  {skillBlocked ? "Proibida pela Trilha (+0)" : `Treino +${effectiveTraining}`}
                </span>
              </div>
              <label className="rlp-dt-field">
                <span>DT</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  value={difficulty}
                  readOnly={!!result}
                  aria-invalid={!validDt}
                  onChange={e => setDifficulty(e.target.value)}
                />
              </label>
            </div>

            <div className="rlp-craft-row">
              <button
                type="button"
                className="rlp-craft-chip"
                aria-pressed={useCraft}
                disabled={!!result}
                onClick={() => setUseCraft(c => !c)}
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>
                  Ofício: {origin.craftName} <b className="font-mono-num">+{origin.craftBonus}</b>
                </span>
              </button>
              {safeTrades.length > 0 && (
                <span className="rlp-sacrifice-note font-mono-num">
                  {safeTrades.length} {safeTrades.length === 1 ? "dado sacrificado" : "dados sacrificados"} → +{tradeBonus}
                </span>
              )}
            </div>

            <div className="rlp-dice-tray" role="group" aria-label="Dados da rolagem">
              {slotIds.map(id => {
                const traded = safeTrades.includes(id);
                const dieIndex = id - 1 - safeTrades.filter(n => n < id).length;
                const kept = result?.keptIndex === dieIndex;
                const face = traded ? undefined : rolls[dieIndex];
                const canToggle = !result && attrValue > 1 && id > 1;
                const tile = traded ? (
                  <span className="rlp-mark-plus3 font-mono-num">+3</span>
                ) : (
                  <DiePolygon face={face} low={attrValue === 0} />
                );
                return canToggle ? (
                  <button
                    key={id}
                    type="button"
                    className="rlp-die-slot"
                    aria-pressed={traded}
                    data-traded={traded}
                    aria-label={traded ? `Devolver dado ${id}` : `Sacrificar dado ${id} por +3`}
                    onClick={() =>
                      setTrades(traded ? safeTrades.filter(n => n !== id) : [...safeTrades, id])
                    }
                  >
                    {tile}
                    <span className="rlp-die-tag">{traded ? "Devolver" : "Trocar +3"}</span>
                  </button>
                ) : (
                  <div
                    key={id}
                    className="rlp-die-slot rlp-die-static"
                    data-kept={!traded && kept}
                    data-discarded={Boolean(result && !traded && !kept)}
                  >
                    {tile}
                    <span className="rlp-die-tag">
                      {traded ? "Trocado" : result ? (kept ? "Usado" : "Descartado") : attrValue === 0 ? `Dado ${id}` : "Base"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="rlp-slip"
              role="status"
              data-outcome={result?.outcome}
              data-critical={isCritical}
            >
              <div className="rlp-slip-left">
                <strong>{result ? result.outcome : attrValue === 0 ? "Menor dado (0 no atributo)" : "Maior dado"}</strong>
                <small className="font-mono-num">
                  Treino +{effectiveTraining} · Trocas +{tradeBonus} · Ofício +{craftApplied}
                  {result ? ` · Margem ${margin >= 0 ? "+" : ""}${margin}` : ""}
                </small>
              </div>
              <b className="rlp-slip-total font-mono-num">
                {result ? `${rolls[result.keptIndex ?? 0]} + ${dice.bonus} = ${result.total}` : dice.formula}
              </b>
            </div>

            <div className="rlp-roll-actions">
              <button
                type="button"
                className="rlp-roll-primary"
                disabled={!validDt}
                onClick={() => (result ? resetRoll() : rollDice())}
              >
                {!validDt ? "Informe a DT de 0 a 999" : result ? "Novo teste" : `Rolar ${skill.name}`}
              </button>
              {!result && (
                <button
                  type="button"
                  className="rlp-undo-btn"
                  aria-label="Desfazer trocas"
                  disabled={!safeTrades.length}
                  onClick={resetRoll}
                >
                  <RotateCcw size={18} aria-hidden="true" />
                  <span>Desfazer</span>
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="rlp-systems-row" aria-label="Atributos, Pontos de Ação e Sanidade">
          <div className="rlp-panel rlp-attrs-panel">
            <h2 className="font-display rlp-panel-title">Roda de Atributos</h2>
            <div className="rlp-wheel-layout">
              <AttributeWheel
                baseAttrs={attrs}
                boostedAttr={boostedAttr}
                san={san}
                sanMax={seed.sanMax}
                activeAttr={skill.attr}
              />
              <div className="rlp-attr-list">
                {ATTR_KEYS.map(key => {
                  const eff = effectiveAttr(attrs[key], key, boostedAttr, san, seed.sanMax);
                  const isBoosted = boostedAttr === key && boostAmt > 0;
                  return (
                    <div key={key} className="rlp-attr-row" data-active={skill.attr === key}>
                      <span className="rlp-attr-name">
                        {ATTR_LABELS[key].full}
                        {isBoosted && <em className="font-mono-num">+{boostAmt}</em>}
                      </span>
                      <div className="rlp-attr-ctrl">
                        <button
                          type="button"
                          aria-label={`Diminuir ${ATTR_LABELS[key].full}`}
                          disabled={attrs[key] <= 0}
                          onClick={() => adjustAttr(key, -1)}
                        >
                          <Minus size={14} aria-hidden="true" />
                        </button>
                        <strong className="font-mono-num">{eff}</strong>
                        <button
                          type="button"
                          aria-label={`Aumentar ${ATTR_LABELS[key].full}`}
                          disabled={attrs[key] >= 5}
                          onClick={() => adjustAttr(key, 1)}
                        >
                          <Plus size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rlp-panel rlp-pa-panel">
            <div className="rlp-panel-head">
              <h2 className="font-display rlp-panel-title">Pontos de Ação</h2>
              <span className="font-mono-num rlp-pa-count">
                {paRemaining} / {paMax} PA
              </span>
            </div>
            <div className="rlp-pa-seals" aria-label={`${paRemaining} de ${paMax} pontos de ação disponíveis`}>
              {Array.from({ length: paMax }, (_, i) => (
                <span key={i} className="rlp-pa-seal" data-spent={i >= paRemaining} aria-hidden="true" />
              ))}
            </div>
            <div className="rlp-pa-actions">
              <button type="button" disabled={paRemaining < 2} onClick={() => spendPa(2)}>
                Padrão <b className="font-mono-num">−2</b>
              </button>
              <button type="button" disabled={paRemaining < 1} onClick={() => spendPa(1)}>
                Movimento <b className="font-mono-num">−1</b>
              </button>
              <button type="button" disabled={paRemaining < 3} onClick={() => spendPa(3)}>
                Completa <b className="font-mono-num">−3</b>
              </button>
              <button
                type="button"
                aria-pressed={reactionUsed}
                disabled={reactionUsed}
                onClick={() => setReactionUsed(true)}
              >
                {reactionUsed ? "Reação gasta" : "Reação (1/rod.)"}
              </button>
            </div>
            <button type="button" className="rlp-new-turn" onClick={newTurn}>
              <RotateCcw size={15} aria-hidden="true" />
              Novo turno
            </button>
          </div>

          <div className="rlp-panel rlp-san-panel" data-band={band}>
            <div className="rlp-panel-head">
              <h2 className="font-display rlp-panel-title">Sanidade</h2>
              <span className="rlp-san-status font-mono-num" data-band={band}>
                {band === "ruptura" && <ShieldAlert size={14} aria-hidden="true" />}
                {band === "perturbado" && <AlertTriangle size={14} aria-hidden="true" />}
                {band === "ruptura" ? "Ruptura (<5)" : band === "perturbado" ? "Perturbado" : "Estável"} · {san}/{seed.sanMax}
              </span>
            </div>

            <div className="rlp-san-bar-wrap">
              <div
                className="chronicle-progress rlp-san-bar"
                role="progressbar"
                aria-label="Sanidade"
                aria-valuemin={0}
                aria-valuemax={seed.sanMax}
                aria-valuenow={san}
              >
                <span className="rlp-san-fill" style={{ width: `${sanPct}%` }} />
                <span className="rlp-san-mark rlp-mark-50" title="Limiar Perturbado (50%)" aria-hidden="true" />
                {seed.sanMax > 0 && (
                  <span
                    className="rlp-san-mark rlp-mark-5"
                    style={{ left: `${Math.min(100, (5 / seed.sanMax) * 100)}%` }}
                    title="Limiar Crítico (5 SAN)"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="rlp-san-legend font-mono-num">
                <span>5 SAN (+2)</span>
                <span>50% (+1)</span>
              </div>
            </div>

            <div className="rlp-san-btns">
              {[-5, -1, 1, 5].map(delta => (
                <button
                  key={delta}
                  type="button"
                  aria-label={`${delta > 0 ? "Recuperar" : "Perder"} ${Math.abs(delta)} de Sanidade`}
                  onClick={() => adjustSan(delta)}
                >
                  <span className="font-mono-num">{delta > 0 ? `+${delta}` : delta}</span>
                </button>
              ))}
            </div>

            {band !== "estavel" && (
              <div className="rlp-madness-box" role="region" aria-label="Enlouquecendo por Poder">
                <strong>Apoiar-se no Outro Lado (+{boostAmt} Atributo)</strong>
                <div className="rlp-madness-attrs">
                  {ATTR_KEYS.map(key => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={boostedAttr === key}
                      onClick={() => setBoostedAttr(boostedAttr === key ? null : key)}
                    >
                      {ATTR_LABELS[key].short}
                    </button>
                  ))}
                </div>
                <small>Efeito de Medo ativo até recuperar acima de 50% de SAN.</small>
              </div>
            )}

            <label className="rlp-phobia-field">
              <span>Fobia (dano mental dobrado se ativada)</span>
              <input
                type="text"
                value={phobia}
                placeholder="Ex.: relógios parados, espelhos…"
                maxLength={120}
                onChange={e => setPhobia(e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="rlp-cards-section" aria-label="Cartas de Origem e Trilha">
          <article className="rlp-card rlp-card-origin">
            <OriginCorners />
            <div className="rlp-card-head">
              <div>
                <h2 className="font-display">Origem · {origin.name}</h2>
                <p>{origin.summary}</p>
              </div>
              <div className="rlp-card-switch" role="group" aria-label="Alternar Origem">
                {LEGADO_ORIGINS.map(o => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={o.id === originId}
                    onClick={() => {
                      setOriginId(o.id);
                      resetRoll();
                    }}
                  >
                    {o.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="rlp-card-meta font-mono-num">
              Ofício: {origin.craftName} (+{origin.craftBonus})
            </div>
            <ol className="rlp-marks">
              {origin.marks.map(m => {
                const unlocked = seed.nex >= parseInt(m.nex, 10);
                return (
                  <li key={m.nex} data-unlocked={unlocked}>
                    <span className="font-mono-num">{m.nex}</span>
                    <div>
                      <strong>{m.label}</strong>
                      <p>{m.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </article>

          <article className="rlp-card rlp-card-trail">
            <TrailCorners />
            <div className="rlp-card-head">
              <div>
                <h2 className="font-display">Trilha · {trail.name}</h2>
                <p>{trail.summary}</p>
              </div>
              <div className="rlp-card-switch" role="group" aria-label="Alternar Trilha">
                {LEGADO_TRAILS.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={t.id === trailId}
                    onClick={() => {
                      setTrailId(t.id);
                      if (multiTrailId === t.id) setMultiTrailId(null);
                      resetRoll();
                    }}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="rlp-card-meta">
              <span>{trail.prerequisite}</span>
              <span className="rlp-blocked-pill">
                <Lock size={13} aria-hidden="true" />
                Proibido treinar {trail.blockedSkillName}
              </span>
            </div>
            <ol className="rlp-marks">
              {trail.marks.map(m => {
                const unlocked = seed.nex >= parseInt(m.nex, 10);
                return (
                  <li key={m.nex} data-unlocked={unlocked}>
                    <span className="font-mono-num">{m.nex}</span>
                    <div>
                      <strong>{m.label}</strong>
                      <p>{m.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="rlp-multi-trail">
              <button
                type="button"
                aria-pressed={!!multiTrailId}
                onClick={toggleMultiTrail}
              >
                {multiTrailId
                  ? `Remover Multi-Trilha (${LEGADO_TRAILS.find(t => t.id === multiTrailId)?.name})`
                  : "Ativar slot Multi-Trilha"}
              </button>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
