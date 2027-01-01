"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Dices,
  ArrowLeft,
  Clock3,
  Eye,
  Film,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  Check,
  FlipHorizontal2,
  Stamp,
} from "lucide-react";
import { LEGADO_NEX, TRAINING_NEX, actionPointsMax } from "@/lib/systems/ordemLegado";
import { defenses } from "./ordemGuard";
import { Modal } from "@/components/ui/Modal";
import { getOrdemElementCutoutSrc, ORDEM_ELEMENT_INK_SYMBOLS, ORDEM_SCENES } from "@/lib/systems/ordemAssets";
import type { sampleMeters } from "./OrdemMeters";
import { LegadoSkillFields } from "./LegadoSkillFields";
import type { useSkillSample } from "./OrdemSkills";
import { resolve } from "./ordemRoll";
import { modes, useStress, type Stress } from "./stress";
import {
  ATTR_KEYS,
  ATTR_LABELS,
  INFRACTION_LEVELS,
  LEGADO_ORIGINS,
  LEGADO_SKILLS,
  skillVoice,
  skillFace,
  LEGADO_TRAILS,
  secondaryPowers,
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

interface EvidencePhoto {
  id: string;
  title: string;
  time: string;
  src: string;
  note: string;
  back: string;
}

const EVIDENCE_PHOTOS: EvidencePhoto[] = [
  { id: "porta", title: "Porta da estação", time: "03h17", src: "/images/ordem/papers/lab-porta.webp", note: "Fresta aberta por dentro", back: "A maçaneta está do lado errado. Saí por aqui ontem." },
  { id: "relogio", title: "Relógio parado", time: "03h17", src: "/images/ordem/papers/lab-relogio.webp", note: "Ponteiros ainda batem", back: "Tirei a pilha. Agora só ouço os segundos quando prendo a respiração." },
  { id: "mata", title: "Floresta Invertida", time: "03h24", src: "/images/ordem/papers/lab-mata.webp", note: "Clareira sem som de vento", back: "Revelei o negativo duas vezes. Na primeira, eu estava entre as árvores." },
  { id: "quadro", title: "Quadro da Agência", time: "Arquivo", src: "/images/ordem/papers/lab-quadro.webp", note: "Vínculos e recortes", back: "A linha termina numa fotografia minha. A data é de amanhã." },
];

const ELEMENT_TEXTURES: Record<string, string> = {
  Sangue: ORDEM_SCENES.affinitySangue,
  Morte: ORDEM_SCENES.affinityMorte,
  Conhecimento: ORDEM_SCENES.affinityConhecimento,
  Energia: ORDEM_SCENES.affinityEnergia,
  Medo: "/images/ordem/papers/lab-medo.webp",
};

const LANDING_ANGLES = [-6, 5, -3, 7, -4];

function DiePolygon({ face, low }: { face?: number; low?: boolean }) {
  return (
    <svg viewBox="0 0 90 92" className="rlp-die-svg" role="img" aria-label={face ? `Face ${face}` : "d20"}>
      <g fill="currentColor" stroke="none">
        <path d="M7 24 45 16 45 3Z M7 24 18 67 7 68Z M72 67 45 89 83 68Z" opacity=".62" />
        <path d="M7 24 45 16 18 67Z M45 16 83 24 83 68 72 67Z M18 67 45 89 7 68Z" opacity=".22" />
      </g>
      <path d="M45 3 83 24V68L45 89 7 68V24Z" strokeWidth="2.4" />
      <path d="M7 24 45 16 83 24 72 67 45 89 18 67Z M7 68 18 67 45 16 72 67H18 M72 67 83 68 M45 3V16" strokeWidth="1.2" />
      <text x="45" y="57" textAnchor="middle" className="font-mono-num" style={{ fontSize: face ? 25 : 17 }}>
        {face ?? (low ? "↓" : "d20")}
      </text>
    </svg>
  );
}

const ATTR_VOICES = {
  agi: "O assoalho range no quarto passo. Dê só três.",
  for: "A porta cede primeiro. Segure o que vier depois.",
  int: "Alguém arrancou a página. A pressão da caneta ficou na próxima.",
  pre: "Diga o nome dele. Vamos ver quem olha.",
  vig: "Até a escada. Depois a gente conta os ferimentos.",
};

function ResourceVoice({ face, name, line, clock }: {
  face: string; name: string; line: string; clock?: { remaining: number; max: number };
}) {
  return (
    <div className="rlp-resource-voice">
      <div className="rlp-psyche" data-skill={face} data-face={face} aria-hidden="true">
        <div className="rlp-portrait" />
        {clock && <svg className="rlp-dial" viewBox="0 0 100 100" fill="none" strokeWidth={6}>
          {Array.from({ length: clock.max }, (_, i) =>
            <circle key={i} cx={50} cy={50} r={46} pathLength={100} data-spent={i >= clock.remaining}
              strokeDasharray={`${100 / clock.max - 2} 100`} transform={`rotate(${i * 360 / clock.max - 86} 50 50)`} />
          )}
        </svg>}
      </div>
      <blockquote className="rlp-voice">
        <cite className="rlp-voice-who">{name}</cite>
        <p>“{line}”</p>
      </blockquote>
    </div>
  );
}

export function LegadoHand({ count, traded: safeTrades, change, lab, rolls = [], result, rollingFaces, motionOff }: {
  count: number; traded: number[]; change: (slots: number[]) => void;
  lab?: boolean; rolls?: number[]; result?: ReturnType<typeof resolve> | null;
  rollingFaces?: number[] | null; motionOff?: boolean;
}) {
  const slotIds = Array.from({ length: count || 2 }, (_, i) => i + 1);
  const displayedFaces = rollingFaces ?? rolls;
  return <div className={lab ? "rlp-dice-tray" : "rlp-check-hand"} role="group" aria-label="Dados da rolagem">
    {slotIds.map((id, slotIdx) => {
      const traded = safeTrades.includes(id);
      const dieIndex = id - 1 - safeTrades.filter(n => n < id).length;
      const kept = !rollingFaces && result?.keptIndex === dieIndex;
      const face = traded ? undefined : displayedFaces[dieIndex];
      const canToggle = !result && !rollingFaces && count > 1 && id > 1;
      const landingAngle = LANDING_ANGLES[slotIdx % LANDING_ANGLES.length];
      const tile = traded ? (
        <span className="rlp-mark-plus3 font-mono-num">+3</span>
      ) : (
        <DiePolygon face={face} low={count === 0} />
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
            change(traded ? safeTrades.filter(n => n !== id) : [...safeTrades, id])
          }
        >
          <span className="rlp-card-art" aria-hidden="true" />
          {tile}
          <span className="rlp-die-tag">{traded ? "Devolver" : "Trocar +3"}</span>
        </button>
      ) : (
        <div
          key={id}
          className="rlp-die-slot rlp-die-static"
          data-traded={traded}
          data-kept={!traded && kept}
          data-rolling={Boolean(rollingFaces && !traded)}
          data-discarded={Boolean(result && !traded && !kept)}
          style={{ "--rlp-land-rot": `${result && !motionOff ? landingAngle : 0}deg` } as CSSProperties}
        >
          <span className="rlp-card-art" aria-hidden="true" />
          {tile}
          <span className="rlp-die-tag">
            {traded
              ? "Trocado"
              : rollingFaces
              ? "Rolando"
              : result
              ? kept
                ? "Usado"
                : "Descartado"
              : count === 0
              ? `Dado ${id}`
              : "Base"}
          </span>
        </div>
      );
    })}
  </div>;
}

export function LegadoCheckVoice({ attr, name, trade, san, sanMax }: {
  attr: string; name?: string; trade: number; san: number; sanMax: number;
}) {
  const key = ATTR_KEYS.find(k => k === attr);
  if (!key) return null;
  const voice = name ? skillVoice(name) : undefined;
  const state = sanityBand(san, sanMax) !== "estavel" ? "perturbado" : trade > 0 ? "sacrificio" : "repouso";
  return <div className="rlp-check-voice" data-state={state}>
    <ResourceVoice face={name ? skillFace(name, key) : key} name={name ?? ATTR_LABELS[key].full}
      line={voice?.[state] ?? ATTR_VOICES[key]} />
  </div>;
}

export function LegadoAttributes({ skills, value, roll }: {
  skills: LegadoProps["skills"]; value: (key: string) => number; roll: (key: AttrKey) => void;
}) {
  const [selected, setSelected] = useState<AttrKey | null>(null);
  const empty = useStress() === "Vazio";
  return <section className="rlp-stats" aria-label="Atributos"
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setSelected(null);
    }}
    onKeyDown={event => {
      if (event.key !== "Escape" || !selected) return;
      event.currentTarget.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      setSelected(null);
    }}>
    <div className="rlp-stat-line">
      {ATTR_KEYS.map(key => <button type="button" key={key} aria-expanded={selected === key}
        aria-label={ATTR_LABELS[key].full + " " + value(key)}
        onClick={() => setSelected(selected === key ? null : key)}>
        <span className="rlp-psyche" data-face={key} aria-hidden />
        <span>{ATTR_LABELS[key].short}</span><b>{value(key)}</b>
      </button>)}
    </div>
    {selected && <div className="rlp-stat-detail">
      <ResourceVoice face={selected} name={ATTR_LABELS[selected].full} line={ATTR_VOICES[selected]} />
      <div className="rlp-stat-edit">
        <button type="button" aria-label={"Diminuir " + ATTR_LABELS[selected].full} disabled={empty || skills.base(selected) <= 0}
          onClick={() => skills.update(selected, skills.base(selected) - 1)}><Minus size={16} /></button>
        <button type="button" aria-label={"Aumentar " + ATTR_LABELS[selected].full} disabled={empty || skills.base(selected) >= 6}
          onClick={() => skills.update(selected, skills.base(selected) + 1)}><Plus size={16} /></button>
        <button type="button" aria-haspopup="dialog" onClick={() => { roll(selected); setSelected(null); }}>
          <Dices size={17} /> Rolar {ATTR_LABELS[selected].full}
        </button>
      </div>
    </div>}
  </section>;
}

function PowerList({ marks, nex }: { marks: typeof LEGADO_ORIGINS[number]["marks"]; nex: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const power = marks.find(m => m.nex === selected);
  return <>
    <ol className="rlp-marks">
      {marks.map(m => (
        <li key={m.nex} data-unlocked={nex >= m.nex} aria-current={m.nex === nex ? "step" : undefined}>
          <button type="button" aria-expanded={selected === m.nex} onClick={() => setSelected(selected === m.nex ? null : m.nex)}>
            <span className="font-mono-num">{m.nex}%</span>
            <strong>{m.label}</strong>
          </button>
        </li>
      ))}
    </ol>
    {power && <p className="rlp-power" aria-live="polite"><b>{power.label}</b> · {power.detail}</p>}
  </>;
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

type Agent = ReturnType<typeof sampleMeters>;
const views = { lab: "Bancada", sheet: "Ficha do agente", shield: "Escudo do Mestre" };
const groups = { test: "Mesa de investigação", resources: "Recursos", cards: "Origem e Trilha", all: "Todas as peças" };

interface LegadoProps {
  onScenario?: (mode: Stress) => void;
  focus: boolean;
  toggleFocus: () => void;
  element: string;
  setElement: (name: string) => void;
  view: string;
  setView: (view: string) => void;
  paper: string;
  setPaper: (surface: string) => void;
  sheetSlot: HTMLDivElement | null;
  sheetPage: string;
  sanitySlot: HTMLDivElement | null;
  boostedAttr: AttrKey | null;
  setBoostedAttr: (attr: AttrKey | null) => void;
  agent: Agent;
  peMax: number;
  choices: number[];
  setChoices: (choices: number[]) => void;
  updateAgent: (patch: Partial<Agent>) => void;
  skills: ReturnType<typeof useSkillSample>;
}

export function LegadoPlaytest({
  onScenario, focus, toggleFocus, element, setElement, view, setView, paper, setPaper, agent, updateAgent, skills, peMax, choices, setChoices, sheetSlot, sheetPage, sanitySlot, boostedAttr, setBoostedAttr,
}: LegadoProps) {
  const stress = useStress();
  const seed = scenarioSeed(stress);
  const disabled = stress === "Desabilitado";
  const prefersReduced = useReducedMotion();

  const [group, setGroup] = useState("test");
  const compact = view === "lab" && (group === "resources" || group === "cards");
  const [reelOpen, setReelOpen] = useState(false);
  const [photoId, setPhotoId] = useState(EVIDENCE_PHOTOS[0].id);
  const [showBack, setShowBack] = useState(false);
  const [photoTick, setPhotoTick] = useState(0);
  const [infraction, setInfraction] = useState<InfractionLevel>(seed.infraction);

  const { san, sanMax, identity } = agent;
  const attrs = Object.fromEntries(ATTR_KEYS.map(key => [key, skills.value(key)])) as Attrs;
  const [showSanity, setShowSanity] = useState(false);
  const [showOrigin, setShowOrigin] = useState(false);
  const [activeAttr, setActiveAttr] = useState<AttrKey>("int");
  const [phobia, setPhobia] = useState(seed.phobia);

  const chosenOrigin = LEGADO_ORIGINS.find(o => o.name === identity.origin);
  const originId = chosenOrigin?.id;
  const chosenTrail = LEGADO_TRAILS.find(t => t.name === identity.trail);
  const trailId = chosenTrail?.id ?? "";
  const otherTrail = LEGADO_TRAILS.find(t => t.id !== trailId) ?? LEGADO_TRAILS[0];
  const secondary = secondaryPowers(otherTrail, agent.nex, choices);
  const multiTrailId = trailId && secondary.length ? otherTrail.id : null;
  const currentMark = chosenOrigin?.marks.find(m => m.nex === agent.nex) ?? chosenTrail?.marks.find(m => m.nex === agent.nex);
  const gain = TRAINING_NEX.includes(agent.nex)
    ? choices.includes(agent.nex) ? "Multi-Trilha · " + secondary.at(-1)?.label : "Treinamento Geral"
    : (currentMark?.label ?? "Consulte a progressão da ficha") + (agent.nex === 50 ? " e afinidade" : "");

  const [skillId, setSkillId] = useState(LEGADO_SKILLS[0].id);
  const [useCraft, setUseCraft] = useState(false);
  const [difficulty, setDifficulty] = useState(seed.difficulty);
  const [trades, setTrades] = useState<number[]>([]);
  const [rolls, setRolls] = useState<number[]>([]);
  const [rollingFaces, setRollingFaces] = useState<number[] | null>(null);
  const [cutInText, setCutInText] = useState<string | null>(null);
  const [sanPulse, setSanPulse] = useState(0);
  const [paPulse, setPaPulse] = useState(0);

  const rollTimerRef = useRef<number | null>(null);
  const rollIntervalRef = useRef<number | null>(null);
  const cutInTimerRef = useRef<number | null>(null);

  const motionOff = focus || Boolean(prefersReduced) || view !== "lab";

  const paMax = actionPointsMax(effectiveAttr(attrs.agi, "agi", boostedAttr, san, sanMax));
  const [paSpent, setPaSpent] = useState(0);
  const [reactionUsed, setReactionUsed] = useState(false);

  const origin = chosenOrigin ?? LEGADO_ORIGINS[0];
  const trail = chosenTrail ?? LEGADO_TRAILS[0];
  const skill = LEGADO_SKILLS.find(s => s.id === skillId) ?? LEGADO_SKILLS[0];
  const activePhoto = EVIDENCE_PHOTOS.find(p => p.id === photoId) ?? EVIDENCE_PHOTOS[0];

  const band = sanityBand(san, sanMax);
  const boostAmt = madnessBoostAmount(san, sanMax);
  const skillBlocked = isSkillBlocked(skill.id, trailId, multiTrailId);
  const effectiveTraining = skillBlocked ? 0 : skills.base(skill.name);
  const fixed = skills.fixedBonus(skill.name);
  const craftApplied = useCraft && originId ? 5 : 0;

  const attrValue = effectiveAttr(attrs[skill.attr], skill.attr, boostedAttr, san, sanMax);
  const maxTrades = Math.max(0, attrValue - 1);
  const safeTrades = trades.filter(id => id >= 2 && id <= attrValue).slice(0, maxTrades);

  const dt = Number(difficulty);
  const validDt = difficulty !== "" && Number.isSafeInteger(dt) && dt >= 0 && dt <= 999;

  const dice = legadoSkillRoll(attrValue, effectiveTraining, craftApplied, safeTrades.length, fixed);
  const result = rolls.length ? resolve(dice, rolls, dt) : null;
  const margin = result ? result.total - dt : 0;
  const isCritical = result?.outcome === "Sucesso crítico" || result?.outcome === "Falha crítica";

  // Uma edição feita na ficha não pode recalcular as faces de um teste anterior.
  useEffect(() => {
    resetRoll();
  }, [attrValue, effectiveTraining, fixed, originId, trailId]);

  useEffect(() => {
    if (!boostAmt) setBoostedAttr(null);
  }, [boostAmt]);

  const toneMask = getOrdemElementCutoutSrc(element, "light");
  const elementTexture = ELEMENT_TEXTURES[element] ?? null;
  const guard = defenses("legado", key => ATTR_KEYS.includes(key as AttrKey)
    ? effectiveAttr(attrs[key as AttrKey], key as AttrKey, boostedAttr, san, sanMax) : skills.value(key), 0);
  const attrHint = {
    agi: `${paMax} PA por turno · Defesa base ${guard.defense}`,
    for: `${guard.movement.toLocaleString("pt-BR")} m por movimento · Defesa base ${guard.defense}`,
    int: `${2 + 2 * skills.base("int")} graus de treino iniciais`,
    pre: `${peMax} PE máximos`,
    vig: `${agent.pvMax} PV máximos · ${guard.limit} rodadas em Morrendo · RD não paranormal ${guard.rd}`,
  };
  const paRemaining = Math.max(0, paMax - paSpent);

  const voiceState = band !== "estavel" ? "perturbado" : safeTrades.length > 0 ? "sacrificio" : "repouso";
  const voiceLine = skill.voices[voiceState];

  const infractionMeta = INFRACTION_LEVELS[infraction];
  const sanPct = sanMax > 0 ? Math.max(0, Math.min(100, (san / sanMax) * 100)) : 0;

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      if (rollTimerRef.current) window.clearTimeout(rollTimerRef.current);
      if (cutInTimerRef.current) window.clearTimeout(cutInTimerRef.current);
    };
  }, []);

  function clearRollTimers() {
    if (rollIntervalRef.current) {
      window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    if (rollTimerRef.current) {
      window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = null;
    }
    if (cutInTimerRef.current) {
      window.clearTimeout(cutInTimerRef.current);
      cutInTimerRef.current = null;
    }
  }

  function resetRoll() {
    clearRollTimers();
    setRollingFaces(null);
    setCutInText(null);
    setTrades([]);
    setRolls([]);
  }

  function changeSkill(nextId: string) {
    setSkillId(nextId);
    resetRoll();
  }

  function selectPhoto(nextId: string) {
    setShowBack(false);
    setPhotoId(nextId);
    setPhotoTick(t => t + 1);
  }

  function selectElement(nextEl: string) {
    setElement(nextEl);
    setPhotoTick(t => t + 1);
  }

  function adjustAttr(key: AttrKey, delta: number) {
    setActiveAttr(key);
    skills.update(key, Math.max(0, Math.min(6, skills.base(key) + delta)));
    resetRoll();
  }

  function adjustSan(delta: number) {
    const next = Math.max(0, Math.min(sanMax, san + delta));
    updateAgent({ san: next });
    setSanPulse(p => p + 1);
  }

  function spendPa(cost: number) {
    setPaSpent(prev => Math.min(paMax, prev + cost));
    setPaPulse(p => p + 1);
  }

  function newTurn() {
    setPaSpent(0);
    setPaPulse(p => p + 1);
  }

  function finalizeRoll(finalFaces: number[]) {
    setRollingFaces(null);
    setRolls(finalFaces);
    const outcome = resolve(dice, finalFaces, dt).outcome;
    if (!motionOff && (outcome === "Sucesso crítico" || outcome === "Falha crítica")) {
      setCutInText(`${outcome.toUpperCase()} · ${skill.name.toUpperCase()}`);
      cutInTimerRef.current = window.setTimeout(() => setCutInText(null), 1100);
    }
  }

  function rollDice() {
    if (!validDt || rollingFaces) return;
    const finalFaces = dice.faces.map(sides => 1 + Math.floor(Math.random() * sides));
    if (motionOff) {
      finalizeRoll(finalFaces);
      return;
    }
    setRollingFaces(dice.faces.map(sides => 1 + Math.floor(Math.random() * sides)));
    rollIntervalRef.current = window.setInterval(() => {
      setRollingFaces(dice.faces.map(sides => 1 + Math.floor(Math.random() * sides)));
    }, 75);
    rollTimerRef.current = window.setTimeout(() => {
      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
      finalizeRoll(finalFaces);
    }, 340);
  }

  const tradeBonus = safeTrades.length * 3;

  const appearance = (
    <select className="rlp-appearance" aria-label="Aparência da cena" value={element} onChange={e => selectElement(e.target.value)}>
      <option value="">Original</option>
      {Object.keys(ORDEM_ELEMENT_INK_SYMBOLS).map(name => <option key={name}>{name}</option>)}
    </select>
  );

  const actions = (
    <div className="rlp-panel rlp-pa-panel">
      <div className="rlp-panel-head">
        <h2 className="font-display rlp-panel-title">Pontos de Ação</h2>
        <span className="font-mono-num rlp-pa-count" role="status">
          {paRemaining} / {paMax} PA
        </span>
      </div>
      <ResourceVoice face="tempo" name="O relógio" clock={{ remaining: paRemaining, max: paMax }} line={!paRemaining
        ? "O ponteiro parou. Agora é a vez deles."
        : paSpent ? "Você ouviu o clique. Eles também." : "Dá tempo de chegar à porta. De voltar, eu já não sei."} />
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
          {reactionUsed ? "Reação gasta" : "Reação · 0 PA"}
        </button>
      </div>
      <small>Livre · 0 PA　/　Uma reação por rodada</small>
      <div className="rlp-turns">
        <button type="button" className="rlp-new-turn" onClick={newTurn}>Novo turno</button>
        <button type="button" className="rlp-new-turn" onClick={() => { newTurn(); setReactionUsed(false); }}>
          <RotateCcw size={15} aria-hidden /> Nova rodada
        </button>
      </div>
    </div>
  );

  const sanity = (
    <div className="rlp-panel rlp-san-panel" data-band={band}>
      <div className="rlp-panel-head">
        <h2 className="font-display rlp-panel-title">Sanidade</h2>
        <span className="rlp-san-status font-mono-num" data-band={band}>
          {band === "ruptura" && <ShieldAlert size={14} aria-hidden="true" />}
          {band === "perturbado" && <AlertTriangle size={14} aria-hidden="true" />}
          {band === "ruptura" ? "Perturbado (<5)" : band === "perturbado" ? "Perturbado" : "Estável"} · {san}/{sanMax}
        </span>
      </div>

      <ResourceVoice face="mente" name="A testemunha" line={band === "estavel"
        ? "Repita seu nome. Se ouvir duas vozes, pare."
        : band === "perturbado" ? "Não fui eu que respondi. A boca era minha." : "Você pode ir. Eu termino de ser você."} />
      <div className="rlp-san-bar-wrap">
        <div
          className="chronicle-progress rlp-san-bar"
          role="progressbar"
          aria-label="Sanidade"
          aria-valuemin={0}
          aria-valuemax={sanMax}
          aria-valuenow={san}
        >
          <span className="rlp-san-fill" style={{ width: `${sanPct}%` }} />
          <span className="rlp-san-mark rlp-mark-50" title="Limiar Perturbado (50%)" aria-hidden="true" />
          {sanMax > 0 && (
            <span
              className="rlp-san-mark rlp-mark-5"
              style={{ left: `${Math.min(100, (5 / sanMax) * 100)}%` }}
              title="Limiar Crítico (5 SAN)"
              aria-hidden="true"
            />
          )}
        </div>
        <div className="rlp-san-legend font-mono-num">
          <span>Abaixo de 5 (+2)</span>
          <span>Abaixo de 50% (+1)</span>
        </div>
      </div>

      <div className="rlp-san-btns">
        {[-5, -1, 1, 5].map(delta => (
          <button
            key={delta}
            type="button"
            aria-label={`${delta > 0 ? "Recuperar" : "Perder"} ${Math.abs(delta)} de Sanidade`}
            disabled={delta > 0 ? san >= sanMax : san <= 0}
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
                disabled={attrs[key] >= 6 && boostedAttr !== key}
                aria-pressed={boostedAttr === key}
                onClick={() => {
                  resetRoll();
                  setActiveAttr(key);
                  setBoostedAttr(boostedAttr === key ? null : key);
                }}
              >
                {ATTR_LABELS[key].short}
              </button>
            ))}
          </div>
          <small>Máximo 6. Aceitar causa Medo. Só é possível removê-lo acima de metade da SAN.</small>
        </div>
      )}

      <details className="rlp-phobia">
        <summary>Fobia · {phobia || "Definir"}</summary>
        <label className="rlp-phobia-field">
          <span>Fobia · na presença dela, dano mental dobrado e sem recuperação de SAN</span>
          <input
            type="text"
            value={phobia}
            placeholder="Ex.: relógios parados, espelhos…"
            maxLength={120}
            onChange={e => setPhobia(e.target.value)}
          />
        </label>
      </details>
    </div>
  );

  const systems = (
    <section className="rlp-systems-row" data-sanity-open={showSanity} aria-label="Atributos, Pontos de Ação e Sanidade">
      <div className="rlp-panel rlp-attrs-panel">
        <div className="rlp-attr-list" role="group" aria-label="Atributos">
          {ATTR_KEYS.map(key => {
            const eff = effectiveAttr(attrs[key], key, boostedAttr, san, sanMax);
            const name = ATTR_LABELS[key].full;
            return (
              <div key={key} className="rlp-attr-row" data-active={activeAttr === key}>
                <span className="rlp-card-art" aria-hidden="true" />
                <button type="button" className="rlp-attr-face" aria-label={`${name} ${eff}`}
                  aria-pressed={activeAttr === key} onClick={() => setActiveAttr(key)}>
                  <span className="rlp-psyche" data-face={key} aria-hidden="true"><span className="rlp-portrait" /></span>
                  <span className="rlp-attr-name">{name}</span>
                  <span className="rlp-attr-abbr">{ATTR_LABELS[key].short}</span>
                  <strong data-boosted={eff > attrs[key]}>{eff}</strong>
                </button>
              </div>
            );
          })}
        </div>
        <div className="rlp-attr-reading" aria-live="polite">
          <div className="rlp-attr-ctrl">
            <button type="button" aria-label={`Diminuir ${ATTR_LABELS[activeAttr].full}`} disabled={skills.base(activeAttr) <= 0}
              onClick={() => adjustAttr(activeAttr, -1)}><Minus size={16} aria-hidden /></button>
            <strong>{ATTR_LABELS[activeAttr].short}</strong>
            <button type="button" aria-label={`Aumentar ${ATTR_LABELS[activeAttr].full}`} disabled={stress === "Vazio" || skills.base(activeAttr) >= 6}
              onClick={() => adjustAttr(activeAttr, 1)}><Plus size={16} aria-hidden /></button>
          </div>
          <blockquote className="rlp-voice">
            <cite className="rlp-voice-who">{ATTR_LABELS[activeAttr].full} · {attrHint[activeAttr]}</cite>
            <p>“{ATTR_VOICES[activeAttr]}”</p>
          </blockquote>
        </div>
      </div>

      <div className="rlp-switch" role="group" aria-label="Recurso em uso">
        <button type="button" aria-pressed={!showSanity} onClick={() => setShowSanity(false)}>Ações · {paRemaining}/{paMax}</button>
        <button type="button" aria-pressed={showSanity} onClick={() => setShowSanity(true)}>Sanidade · {san}/{sanMax}</button>
      </div>
      {actions}
      {sanity}
    </section>
  );

  const evolution = (
    <>
      <div className="rlp-sample-note">
        <label>NEX
          <select aria-label="NEX da bancada" value={agent.nex} onChange={event => {
            updateAgent({ nex: Number(event.target.value) });
            resetRoll();
          }}>
            {!LEGADO_NEX.includes(agent.nex) && <option value={agent.nex}>{agent.nex}%</option>}
            {LEGADO_NEX.map((n, index) => <option key={n} value={n}>{n}% · Nível {index + 1}</option>)}
          </select>
        </label>
        <div aria-live="polite">
          <strong>{gain}</strong>
          <p>Prévia de evolução · Atributos e treinos são ajustados à mão. Livro, pp. 11 e 171.</p>
        </div>
      </div>
      <section className="rlp-cards-section" data-origin-open={showOrigin} aria-label="Cartas de Origem e Trilha">
        <div className="rlp-switch" role="group" aria-label="Progressão em uso">
          <button type="button" aria-pressed={showOrigin} onClick={() => setShowOrigin(true)}>Origem e treinos</button>
          <button type="button" aria-pressed={!showOrigin} onClick={() => setShowOrigin(false)}>Trilha</button>
        </div>
        <article className="rlp-card rlp-card-origin">
          <OriginCorners />
          <div className="rlp-card-head">
            <div className="rlp-card-title-row">
              <span className="rlp-engraving" aria-hidden="true" />
              <div>
                <h2 className="font-display">{!originId && "Exemplo de "}Origem · {origin.name}</h2>
                <p>{origin.summary}</p>
              </div>
            </div>
            <div className="rlp-card-switch" role="group" aria-label="Alternar Origem">
              {LEGADO_ORIGINS.map(o => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={o.id === originId}
                  onClick={() => {
                    setUseCraft(false);
                    updateAgent({ identity: { ...identity, origin: o.name } });
                    resetRoll();
                  }}
                >
                  {o.name}
                </button>
              ))}
            </div>
          </div>
          <div className="rlp-card-meta font-mono-num">
            Ofício · {origin.name}　/　Livro, p. {origin.id === "investigador" ? 36 : 74}
          </div>
          <PowerList key={origin.id} nex={agent.nex} marks={origin.marks} />
          <details className="rlp-training">
            <summary>Treinamentos gerais e Multi-Trilha</summary>
            <p>Em cada nível disponível, você pode trocar um treino pelo próximo poder de {otherTrail.name}. As duas trilhas exigem Tática.</p>
            {TRAINING_NEX.map(n => {
              const power = choices.includes(n) && n <= agent.nex ? secondaryPowers(otherTrail, n, choices).at(-1) : undefined;
              return <button type="button" key={n} aria-pressed={!!power}
                disabled={!trailId || n > agent.nex || (!power && skills.base("Tática") < 5)}
                onClick={() => {
                  setChoices(power ? choices.filter(choice => choice !== n) : [...choices, n]);
                  resetRoll();
                }}>
                <span className="font-mono-num">{n}%</span>
                <span>{power ? power.label : "Treinamento Geral"}</span>
                <span>{power ? "Desfazer" : "Multi-Trilha"}</span>
              </button>;
            })}
            {!!multiTrailId && <p>Também fica proibido treinar {otherTrail.blockedSkillName}. Livro, p. 92.</p>}
          </details>
        </article>

        <article className="rlp-card rlp-card-trail">
          <TrailCorners />
          <div className="rlp-card-head">
            <div className="rlp-card-title-row">
              <span className="rlp-engraving" aria-hidden="true" />
              <div>
                <h2 className="font-display">{!trailId && "Exemplo de "}Trilha · {trail.name}</h2>
                <p>{trail.summary}</p>
              </div>
            </div>
            <div className="rlp-card-switch" role="group" aria-label="Alternar Trilha">
              {LEGADO_TRAILS.map(t => (
                <button
                  key={t.id}
                  disabled={skills.base("Tática") < 5}
                  type="button"
                  aria-pressed={t.id === trailId}
                  onClick={() => {
                    updateAgent({ identity: { ...identity, trail: t.name } });
                    resetRoll();
                  }}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <div className="rlp-card-meta">
            <span>Treino em Tática {skills.base("Tática") < 5 && "· requisito pendente"}</span>
            <span className="rlp-blocked-pill">
              <Lock size={13} aria-hidden="true" />
              Proibido treinar {trail.blockedSkillName}
            </span>
          </div>
          <PowerList key={trail.id} nex={agent.nex} marks={trail.marks} />
          <small>Renascimento · pp. {trail.id === "aniquilador" ? "87–88" : "90–91"}</small>
        </article>
      </section>
    </>
  );

  return (
    <div
      className="rlp-root"
      data-fx={focus ? "off" : "on"}
      data-reveal={element}
      data-view={view}
      data-group={group}
      data-compact={compact}
      hidden={!onScenario && view !== "lab"}
      data-sanity={band}
      style={{ "--rlp-sacrifice-ratio": attrValue > 1 ? safeTrades.length / (attrValue - 1) : 0 } as CSSProperties}
    >
      {cutInText && !motionOff && (
        <button
          type="button"
          className="rlp-cutin"
          aria-label={`${cutInText}. Clique para fechar`}
          onClick={() => setCutInText(null)}
        >
          <span>{cutInText}</span>
        </button>
      )}

      {onScenario && <header className="rlp-topbar">
        <a href="#ordem" className="rlp-back">
          <ArrowLeft size={16} aria-hidden="true" />
          DevKit
        </a>
        <span className="rlp-top-title">Renascimento Legado</span>
        <label className="rlp-scenario-label">
          <span>Agente de teste</span>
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
          aria-label="Ver filme"
          className="rlp-reel-btn"
          onClick={() => setReelOpen(true)}
        >
          <Film size={16} aria-hidden="true" />
          <span>Ver filme</span>
        </button>
        <button
          type="button"
          aria-label="Modo foco"
          className="rlp-focus-btn"
          aria-pressed={focus}
          onClick={toggleFocus}
        >
          <Eye size={16} aria-hidden="true" />
          <span>Modo foco</span>
        </button>
      </header>}

      {onScenario && (
        <nav className="rlp-views" aria-label="DevKit de Renascimento Legado">
          {Object.entries(views).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={id === view} onClick={() => setView(id)}>
              {label}
            </button>
          ))}
          {view !== "lab" && (
            <>
              <label>Superfície
                <select value={paper} onChange={e => setPaper(e.target.value)}>
                  <option value="manila">Manila</option>
                  <option value="slate">Ardósia</option>
                </select>
              </label>
              {appearance}
            </>
          )}
        </nav>
      )}
      <div className="rlp-content" inert={disabled}>
        <section className="rlp-dossier" aria-label="Dossiê do Agente — Arquivo de Taurus">
          {view === "lab" && (!motionOff ? (
            <video
              className="rlp-ambient-video"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster="/assets/legado/mesa-0317-poster.webp"
              aria-hidden="true"
            >
              <source src="/assets/legado/mesa-0317-loop.webm" type="video/webm" />
              <source src="/assets/legado/mesa-0317-loop.mp4" type="video/mp4" />
            </video>
          ) : (
            <img
              src="/assets/legado/mesa-0317-poster.webp"
              alt=""
              className="rlp-ambient-video"
              aria-hidden="true"
            />
          ))}

          <div className="rlp-title-block">
            <h1 className="rlp-cutout" aria-label="Renascimento Legado">
              <span aria-hidden="true">
                {"RENASCIMENTO".split("").map((ch, i) => (
                  <b key={i}>{ch}</b>
                ))}
              </span>
              <em aria-hidden="true">Legado</em>
            </h1>
          </div>
          <div className="rlp-agent-id">
            <div className="rlp-polaroid" aria-hidden="true">
              <div className="rlp-polaroid-img">
                {toneMask && <i style={{ maskImage: `url("${toneMask}")` }} />}
              </div>
              <span className="font-mono-num">{seed.agencyCode}</span>
            </div>
            <div className="rlp-agent-meta">
              <strong className="font-display rlp-agent-name">{identity.name || "Sem identificação"}</strong>
              <span className="rlp-agent-sub">
                Origem: <b>{identity.origin || "Sem origem"}</b> · Trilha: <b>{identity.trail || "Sem trilha"}</b>
                {multiTrailId ? ` + ${LEGADO_TRAILS.find(t => t.id === multiTrailId)?.name}` : ""} · NEX{" "}
                <span className="font-mono-num">{agent.nex}%</span>
              </span>
              <div className="rlp-vitals-strip">
                <span className="font-mono-num">PV {agent.pv}/{agent.pvMax}</span>
                <span className="font-mono-num">PE {agent.pe}/{peMax}</span>
                <span
                  key={`san-${sanPulse}`}
                  className="font-mono-num rlp-vital-pulse"
                  data-alert={band !== "estavel"}
                >
                  SAN {san}/{sanMax}
                </span>
                <span key={`pa-${paPulse}`} className="font-mono-num rlp-vital-pulse">
                  PA {paRemaining}/{paMax}
                </span>
              </div>
            </div>
          </div>

          <div className="rlp-infractions" role="group" aria-label="Infrações da Família Taurus">
            <div className="rlp-inf-head">
              <span>Infrações · Família Taurus</span>
              <span role="status" className="rlp-inf-note" data-expelled={infraction === 3}>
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
          </div>

          {compact && appearance}
          <div className="rlp-inks" role="group" aria-label="Aparência da cena (visual)">
            {[["", ""], ...Object.entries(ORDEM_ELEMENT_INK_SYMBOLS)].map(([name, src]) => (
              <button
                type="button"
                key={name || "original"}
                aria-pressed={element === name}
                onClick={() => selectElement(name)}
              >
                {src ? <i style={{ maskImage: `url("${src}")` }} aria-hidden="true" /> : <Clock3 size={18} aria-hidden="true" />}
                <span>{name || "Original"}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="rlp-groups" role="group" aria-label="Peças da bancada">
          {Object.entries(groups).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
              {label}
            </button>
          ))}
        </div>
        <section className="rlp-table" aria-label="Mesa de Investigação e Sacrifício de Dados">
          <div className="rlp-scene-col" data-state={voiceState}>
            <div className="rlp-collage">
              <div className="rlp-psyche" data-skill={skillId} aria-hidden="true">
                <div className="rlp-portrait" key={skillId + voiceState} />
              </div>
              <button
                type="button"
                className="rlp-photo-frame"
                aria-label={showBack ? "Ver frente da fotografia" : "Virar fotografia"}
                aria-describedby="rlp-photo-description"
                aria-pressed={showBack}
                onClick={() => setShowBack(!showBack)}
              >
                <span id="rlp-photo-description" className="rlp-photo" key={photoTick} data-develop={!motionOff && photoTick > 0}>
                  {showBack ? (
                    <span className="rlp-photo-back" aria-live="polite">{activePhoto.back}</span>
                  ) : (
                    <>
                      <img
                        src={activePhoto.src}
                        alt={`${activePhoto.title} · ${activePhoto.note}`}
                        className="rlp-photo-base"
                      />
                      {elementTexture && (
                        <img src={elementTexture} alt="" className="rlp-photo-affinity" aria-hidden="true" />
                      )}
                      {toneMask && <i key={element} style={{ maskImage: `url("${toneMask}")` }} aria-hidden="true" />}
                      {!motionOff && photoTick > 0 && <span className="rlp-photo-flash" aria-hidden="true" />}
                    </>
                  )}
                </span>
                <span className="rlp-photo-caption">
                  <span>{showBack ? activePhoto.note : activePhoto.id === "porta" ? seed.clueTitle : activePhoto.title}</span>
                  <span className="font-mono-num">{activePhoto.time}</span>
                  <FlipHorizontal2 size={17} aria-hidden="true" />
                </span>
              </button>
            </div>
            <blockquote className="rlp-voice" aria-live="polite">
              <cite className="rlp-voice-who">{skill.name}</cite>
              <p className="rpg-prose">“{voiceLine}”</p>
            </blockquote>
            <div className="rlp-evidence-strip" role="group" aria-label="Fotos de evidência">
              {EVIDENCE_PHOTOS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className="rlp-ev-thumb"
                  aria-pressed={p.id === activePhoto.id}
                  onClick={() => selectPhoto(p.id)}
                >
                  <img src={p.src} alt="" loading="lazy" />
                  <span>{p.title}</span>
                </button>
              ))}
            </div>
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
                  {skillBlocked ? "Sem treino pela trilha (+0)" : `Treino +${effectiveTraining}`}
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
                  readOnly={!!result || !!rollingFaces}
                  aria-invalid={!validDt}
                  onChange={e => setDifficulty(e.target.value)}
                />
              </label>
            </div>

            <div className="rlp-skill-fields">
              <LegadoSkillFields key={skill.id} name={skill.name} skills={skills} locked={skillBlocked}
                disabled={disabled || stress === "Vazio" || !!rollingFaces} />
            </div>
            <div className="rlp-craft-row">
              <button
                type="button"
                className="rlp-craft-chip"
                aria-pressed={!!originId && useCraft}
                disabled={!originId || !!result || !!rollingFaces}
                onClick={() => setUseCraft(c => !c)}
              >
                <span className="rlp-check" aria-hidden="true">{originId && useCraft && <Check size={15} />}</span>
                <span>
                  {originId ? <>Ofício · {origin.name} <b className="font-mono-num">+5</b> · com aval do Mestre</> : "Sem Ofício de exemplo para esta origem"}
                </span>
              </button>
              {safeTrades.length > 0 && (
                <span className="rlp-sacrifice-note font-mono-num">
                  {safeTrades.length} {safeTrades.length === 1 ? "dado sacrificado" : "dados sacrificados"} → +{tradeBonus}
                </span>
              )}
            </div>

            <LegadoHand count={attrValue} traded={safeTrades} change={setTrades} lab
              rolls={rolls} result={result} rollingFaces={rollingFaces} motionOff={motionOff} />

            <div
              className="rlp-slip"
              role="status"
              data-outcome={result?.outcome}
              data-critical={isCritical}
            >
              <div className="rlp-slip-left">
                <strong>
                  {rollingFaces
                    ? "Rolando reserva…"
                    : result
                    ? result.outcome
                    : attrValue === 0
                    ? "Menor dado (0 no atributo)"
                    : "Maior dado"}
                </strong>
                <small className="font-mono-num">
                  Treino +{effectiveTraining}{fixed !== 0 && <> · Fixo {fixed > 0 && "+"}{fixed}</>} · Trocas +{tradeBonus} · Ofício +{craftApplied}
                  {result ? ` · Margem ${margin >= 0 ? "+" : ""}${margin}` : ""}
                </small>
              </div>
              <b className="rlp-slip-total font-mono-num">
                {result ? `${rolls[result.keptIndex ?? 0]} ${dice.bonus < 0 ? "−" : "+"} ${Math.abs(dice.bonus)} = ${result.total}` : dice.formula}
              </b>
            </div>

            <div className="rlp-roll-actions">
              <button
                type="button"
                className="rlp-roll-primary"
                disabled={!validDt || !!rollingFaces}
                onClick={() => (result ? resetRoll() : rollDice())}
              >
                {!validDt
                  ? "Informe a DT de 0 a 999"
                  : rollingFaces
                  ? "Rolando…"
                  : result
                  ? "Novo teste"
                  : `Rolar ${skill.name}`}
              </button>
              {!result && (
                <button
                  type="button"
                  className="rlp-undo-btn"
                  aria-label="Desfazer trocas"
                  disabled={!safeTrades.length || !!rollingFaces}
                  onClick={resetRoll}
                >
                  <RotateCcw size={18} aria-hidden="true" />
                  <span>Desfazer</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {view === "lab" && <>{systems}{evolution}</>}
        {sheetSlot && createPortal(
          <div className="rlp-root" data-view="lab" data-reveal={element} data-fx={focus ? "off" : "on"}>
            {sheetPage === "cards" ? evolution : actions}
          </div>, sheetSlot
        )}
        {sanitySlot && createPortal(
          <div className="rlp-root" data-view="lab" data-reveal={element} data-fx={focus ? "off" : "on"}>
            {sanity}
          </div>, sanitySlot
        )}
      </div>

      {reelOpen && (
        <Modal
          open
          onClose={() => setReelOpen(false)}
          frameClassName="rlp-reel-modal"
          maxWidthClass="max-w-3xl"
          title="Renascimento Legado · 03h17"
          footer={
            <div className="rlp-reel-foot">
              <button type="button" className="rlp-back" onClick={() => setReelOpen(false)}>
                Fechar
              </button>
            </div>
          }
        >
          <div className="rlp-reel-body">
            <video
              controls
              autoPlay={!motionOff}
              playsInline
              poster="/assets/legado/legado-reel-poster.webp"
              className="rlp-reel-player"
            >
              <source src="/assets/legado/legado-reel.mp4" type="video/mp4" />
            </video>
            <p className="rlp-reel-caption">
              Estudo de movimento em quatro atos. A rolagem do filme é uma demonstração.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
