// RecursoUnicoTracker/index.tsx
import React, { useState, useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import {
  BrainIcon, SunIcon, MoonIcon, CrescentIcon, ChainIcon, LinkIcon,
  DropletIcon, SkullIcon, HourglassIcon, SwordsIcon, ScrollIcon,
  SearchIcon, EarIcon, GearIcon, HammerIcon, WrenchIcon, ToolsIcon, CrossIcon,
  TargetIcon, LeafIcon, HeartIcon, MushroomIcon, BatIcon, FogIcon,
  WarningIcon, TempleIcon, SparkleIcon,
} from './RecursoIcons';
import './RecursoUnicoTracker.css';

interface RecursoUnicoTrackerProps {
  recursoUnico: {
    nome: string;
    descricao?: string;
    calculoMaximo?: string;
  };
  value: number;
  onChange: (val: number) => void;
  computedMax?: number | null;
  stageLabels?: string[];
  stageTooltips?: (string | undefined)[];
  pathwaySlug?: string;
  manualMax?: number | null;
  onManualMaxChange?: (val: number | null) => void;
}

// ── Theme map (small subset used for inline accents) ───────────────────────
const PATHWAY_THEMES: Record<string, { accent: string; accentDim: string; accentText: string; headerBg: string }> = {
  "imperador-negro": { accent: "rgba(180, 83, 9, 0.45)", accentDim: "rgba(124, 58, 237, 0.18)", accentText: "#fde68a", headerBg: "rgba(76, 29, 149, 0.45)" },
  "roda-da-fortuna": { accent: "rgba(34, 197, 94, 0.45)", accentDim: "rgba(34, 197, 94, 0.14)", accentText: "#facc15", headerBg: "rgba(6, 78, 59, 0.55)" },
  "acorrentado":  { accent: "rgba(220,38,38,0.35)",   accentDim: "rgba(220,38,38,0.15)",   accentText: "#fca5a5", headerBg: "rgba(127,29,29,0.35)" },
  "tirano":       { accent: "rgba(6,182,212,0.4)",    accentDim: "rgba(6,182,212,0.08)",   accentText: "#67e8f9", headerBg: "rgba(14,116,144,0.60)" },
  "enforcado":    { accent: "rgba(236,72,153,0.35)",  accentDim: "rgba(236,72,153,0.08)",  accentText: "#f9a8d4", headerBg: "rgba(131,24,67,0.30)" },
  "visionario":   { accent: "rgba(234,179,8,0.4)",    accentDim: "rgba(99,102,241,0.3)",   accentText: "#fef08a", headerBg: "rgba(30,27,75,0.8)" },
  "sol":          { accent: "rgba(234,179,8,0.4)",    accentDim: "rgba(234,179,8,0.15)",   accentText: "#fde68a", headerBg: "rgba(120,53,15,0.4)" },
  "morte":        { accent: "rgba(16, 185, 129, 0.4)", accentDim: "rgba(6, 78, 59, 0.3)",   accentText: "#a7f3d0", headerBg: "rgba(2, 44, 34, 0.6)" },
  "trevas":       { accent: "rgba(51, 65, 85, 0.5)",  accentDim: "rgba(30, 41, 59, 0.4)",  accentText: "#cbd5e1", headerBg: "rgba(2, 6, 23, 0.8)" },
  "gigante":      { accent: "rgba(234, 88, 12, 0.5)", accentDim: "rgba(234, 88, 12, 0.4)", accentText: "#fed7aa", headerBg: "rgba(67, 20, 7, 0.8)" },
  "demonio":      { accent: "rgba(162, 28, 175, 0.4)",accentDim: "rgba(112, 26, 117, 0.4)",accentText: "#f0abfc", headerBg: "rgba(30, 27, 75, 0.8)" },
  "tolo":         { accent: "rgba(34, 211, 238, 0.3)",accentDim: "rgba(71, 85, 105, 0.4)", accentText: "#cbd5e1", headerBg: "rgba(15, 23, 42, 0.6)" },
  "porta":        { accent: "rgba(56, 189, 248, 0.4)",accentDim: "rgba(99, 102, 241, 0.2)",accentText: "#bae6fd", headerBg: "rgba(30, 27, 75, 0.8)" },
  "erro":         { accent: "rgba(245, 158, 11, 0.4)",accentDim: "rgba(20, 184, 166, 0.3)",accentText: "#fcd34d", headerBg: "rgba(15, 23, 42, 0.8)" },
  "torre-branca": { accent: "rgba(56, 189, 248, 0.4)",accentDim: "rgba(14, 165, 233, 0.2)",accentText: "#7dd3fc", headerBg: "rgba(7, 89, 133, 0.4)" },
  "padre-vermelho": { accent: "rgba(220, 38, 38, 0.4)", accentDim: "rgba(220, 38, 38, 0.15)", accentText: "#fca5a5", headerBg: "rgba(153, 27, 27, 0.4)" },
  "abismo":       { accent: "rgba(124, 58, 237, 0.4)",accentDim: "rgba(124, 58, 237, 0.1)", accentText: "#c4b5fd", headerBg: "rgba(46, 16, 101, 0.6)" },
  "eremita":      { accent: "rgba(16, 185, 129, 0.4)", accentDim: "rgba(16, 185, 129, 0.1)",  accentText: "#6ee7b7", headerBg: "rgba(6, 78, 59, 0.5)" },
  "justiceiro":   { accent: "rgba(244, 63, 94, 0.4)",  accentDim: "rgba(244, 63, 94, 0.1)",   accentText: "#fda4af", headerBg: "rgba(136, 19, 55, 0.5)" },
  "lua":          { accent: "rgba(147, 197, 253, 0.3)",accentDim: "rgba(147, 197, 253, 0.1)", accentText: "#bfdbfe", headerBg: "rgba(30, 58, 138, 0.5)" },
  "mae":          { accent: "rgba(16, 185, 129, 0.4)",  accentDim: "rgba(16, 185, 129, 0.1)",   accentText: "#10b981", headerBg: "rgba(6, 78, 59, 0.5)" },
  "paragon":      { accent: "rgba(180, 83, 9, 0.4)",  accentDim: "rgba(180, 83, 9, 0.1)",   accentText: "#fbbf24", headerBg: "rgba(120, 53, 15, 0.5)" },
  "patriarca":    { accent: "rgba(74, 124, 47, 0.4)", accentDim: "rgba(74, 124, 47, 0.15)", accentText: "#a8d5a8", headerBg: "rgba(45, 80, 22, 0.45)" },
  "devorador":    { accent: "rgba(124, 45, 18, 0.45)", accentDim: "rgba(124, 45, 18, 0.15)", accentText: "#fdba74", headerBg: "rgba(67, 20, 7, 0.5)" },
};
const FALLBACK = { accent: "rgba(100,100,100,0.3)", accentDim: "rgba(100,100,100,0.08)", accentText: "#a1a1aa", headerBg: "rgba(24,24,27,0.9)" };
import './themes/abismo.css';
import './themes/acorrentado.css';
import './themes/demonio.css';
import './themes/devorador.css';
import './themes/enforcado.css';
import './themes/eremita.css';
import './themes/erro.css';
import './themes/gigante.css';
import './themes/imperador-negro.css';
import './themes/justiceiro.css';
import './themes/lua.css';
import './themes/mae.css';
import './themes/morte.css';
import './themes/padre-vermelho.css';
import './themes/paragon.css';
import './themes/patriarca.css';
import './themes/porta.css';
import './themes/roda-da-fortuna.css';
import './themes/sol.css';
import './themes/tirano.css';
import './themes/tolo.css';
import './themes/torre-branca.css';
import './themes/trevas.css';
import './themes/visionario.css';

function normalizeSlug(s?: string) {
  if (!s) return "";
  const base = s.toLowerCase()
    .replace(/^recurso--/, "")
    .replace(/\s+/g, "-");
  const normalized = base
    .replace(/^caminho-d[aoe]-/, "")
    .replace(/^caminho-/, "");

  // Canonical aliases used by theme files
  if (normalized === "imperador") return "imperador-negro";
  if (normalized === "roda") return "roda-da-fortuna";

  return normalized;
}

function resolveTheme(slug?: string) {
  if (!slug) return FALLBACK;
  const key = normalizeSlug(slug);
  return PATHWAY_THEMES[key] ?? FALLBACK;
}

// ── Shared pip track ─────────────────────────────────────────────────────
function PipTrack({
  value, max, accentText, accent, onChange, showNumeric = true,
}: { value: number; max: number; accentText: string; accent: string; onChange: (v: number) => void; showNumeric?: boolean }) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));
  return (
    <div className="tracker-row">
      <button className="tracker-btn" onClick={() => onChange(clamp(value - 1))} disabled={value <= 0}>
        <Minus size={12} />
      </button>
      <div className="pip-track">
        {Array.from({ length: max }).map((_, i) => (
          <div
            key={i}
            className={`pip${i < value ? " active" : ""}`}
            style={i < value ? { "--pip-bg": accentText, "--pip-glow": accent } as React.CSSProperties : {}}
            onClick={() => onChange(i < value ? i : i + 1)}
          />
        ))}
      </div>
      <button className="tracker-btn" onClick={() => onChange(clamp(value + 1))} disabled={value >= max}>
        <Plus size={12} />
      </button>
      {showNumeric && (
        <div className="tracker-value">
          <input
            type="number"
            className="tracker-input"
            style={{ color: accentText }}
            value={value}
            min={0}
            max={max}
            onChange={(e) => onChange(clamp(parseInt(e.target.value) || 0))}
          />
          <span className="tracker-max-label">/ {max}</span>
        </div>
      )}
    </div>
  );
}

// ── ACORRENTADO — Painel de Tensão com tabela de estados ────────────────
const TENSAO_ESTADOS = [
  { range: "0",   label: "Contido",        cls: "",        desc: "Sem efeitos; controle total. Age normalmente." },
  { range: "1–2", label: "Irritado",       cls: "",        desc: "+1 dado em Força / intimidação; -1 em testes de Astúcia." },
  { range: "3–4", label: "Desacorrentado", cls: "",        desc: "+2 dano físico, +2 dados em Força agressiva; -1 social, testes de Vontade." },
  { range: "5",   label: "Frenesi",        cls: "frenesi", desc: "+3 dano corpo a corpo; imunidade parcial a medo; pode atacar aliados." },
];

function isEstadoActive(rangeStr: string, value: number): boolean {
  if (rangeStr === "0")   return value === 0;
  if (rangeStr === "1–2") return value === 1 || value === 2;
  if (rangeStr === "3–4") return value === 3 || value === 4;
  if (rangeStr === "5")   return value === 5;
  return false;
}

function AcorrentadoTensaoBody({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const MAX = 5;
  return (
    <>
      <PipTrack value={value} max={MAX} accentText="#fca5a5" accent="rgba(220,38,38,0.5)" onChange={onChange} />

      <div className="tensao-container">
        {TENSAO_ESTADOS.map((estado) => {
          const isActive = isEstadoActive(estado.range, value);
          return (
            <div
              key={estado.range}
              className={`tensao-estado ${estado.cls} ${isActive ? "active" : ""}`}
              style={{ cursor: "pointer" }}
              onClick={() => {
                const targets: Record<string, number> = { "0": 0, "1–2": 1, "3–4": 3, "5": 5 };
                onChange(targets[estado.range] ?? value);
              }}
            >
              <div className="tensao-badge">{estado.range}</div>
              <div className="tensao-info">
                <span className="tensao-title">{estado.label}</span>
                <span className="tensao-desc">{estado.desc}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── TIRANO — Estágios da Tempestade ─────────────────────────────────────
function TiranoEstagiosBody({
  value, onChange, stageLabels, stageTooltips,
}: { value: number; onChange: (v: number) => void; stageLabels: string[]; stageTooltips?: (string | undefined)[] }) {
  const MAX = stageLabels.length;
  return (
    <>
      <PipTrack value={value} max={MAX} accentText="#67e8f9" accent="rgba(6,182,212,0.5)" onChange={onChange} />
      <div className="flex-col">
        {stageLabels.map((label, i) => {
          const stageNum = i + 1;
          const isActive = value >= stageNum;
          return (
            <div
              key={i}
              className={`estagio-row${isActive ? " active" : ""}`}
              onClick={() => onChange(isActive && value === stageNum ? stageNum - 1 : stageNum)}
            >
              <div className="estagio-number">{stageNum}</div>
              <div className="estagio-content">
                <div className="estagio-name">{label}</div>
                {stageTooltips?.[i] && <div className="estagio-desc">{stageTooltips[i]}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── VISIONÁRIO — Fios de Influência e Fios Corrompidos ───────────────────
function VisionarioFiosBody({
  value, max, onChange, computedMax, onManualMaxChange, manualMax, theme
}: {
  value: number; max: number; onChange: (v: number) => void;
  computedMax?: number | null; onManualMaxChange?: (v: number | null) => void; manualMax?: number | null; theme: any;
}) {
  const [corrupt, setCorrupt] = useState(0);
  const MAX_CORRUPT = 16;

  return (
    <>
      <div className="fios-split">
        {/* Lado Normais */}
        <div className="fios-pool normal">
          <div className="fios-pool-label">Fios de Influência</div>
          <div className="fios-pips">
            {Array.from({ length: max }).map((_, i) => (
              <div
                key={i}
                className={`fios-pip ${i < value ? "normal-full" : "normal-empty"}`}
                onClick={() => onChange(i < value ? i : i + 1)}
              />
            ))}
          </div>
        </div>

        {/* Lado Corrompidos (Tracking Visual Isolado) */}
        <div className="fios-pool corrupt">
          <div className="fios-pool-label">Fios Corrompidos</div>
          <div className="fios-pips">
            {Array.from({ length: MAX_CORRUPT }).map((_, i) => (
              <div
                key={i}
                className={`fios-pip ${i < corrupt ? "corrupt-full" : "corrupt-empty"}`}
                onClick={() => setCorrupt(i < corrupt ? i : i + 1)}
              />
            ))}
          </div>
        </div>
      </div>

    </>
  );
}

// ── TORRE BRANCA — Arsenal da Razão ───────────────────────────────────
function TorreBrancaBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const arsenal = [
    { name: "Ataque Calculado", cost: 1, type: "Ação" },
    { name: "Instrução Tática", cost: 1, type: "Livre" },
    { name: "Esquiva Calculada", cost: 1, type: "Reação" },
    { name: "Engenharia Reversa", cost: 2, type: "Reação" },
    { name: "Premeditação", cost: 2, type: "Narrativa" },
    { name: "Reação em Cadeia", cost: 3, type: "Ação" },
  ];

  return (
    <>
      <PipTrack value={value} max={max} accentText="#7dd3fc" accent="rgba(56,189,248,0.5)" onChange={onChange} />

      <div className="insight-arsenal">
        <div className="recurso-section-title">Arsenal da Razão</div>

        <div className="generation-actions">
          <button className="insight-gen-btn" onClick={() => onChange(Math.min(max, value + 1))}>
            <BrainIcon size={12} /> Escrutínio Profundo (+1)
          </button>
        </div>

        {arsenal.map((item, i) => {
          const isAvailable = value >= item.cost;
          return (
            <div
              key={i}
              className={`insight-item ${isAvailable ? "available" : "locked"}`}
              onClick={() => isAvailable && onChange(value - item.cost)}
            >
              <div className="insight-cost">{item.cost}</div>
              <div className="insight-name">{item.name}</div>
              <div className="insight-type">{item.type}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── SOL — Hinos do Sol ────────────────────────────────────────────────
function SolBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const hinos = [
    { name: "Hino da Purificação", cost: 2, type: "Ataque" },
    { name: "Hino da Inspiração", cost: 1, type: "Movimento" },
    { name: "Hino do Julgamento", cost: 3, type: "Reação" },
  ];

  return (
    <>
      <PipTrack value={value} max={max} accentText="#fde047" accent="rgba(234,179,8,0.5)" onChange={onChange} />
      <div className="hinos-list">
        <div className="recurso-section-title"><SunIcon size={12} /> Hinos do Sol</div>
        {hinos.map((hino, i) => {
          const isAvailable = value >= hino.cost;
          return (
            <div
              key={i}
              className={`hino-item ${isAvailable ? "active" : "locked"}`}
              onClick={() => isAvailable && onChange(value - hino.cost)}
            >
              <div className="hino-content">
                <span className="hino-name">{hino.name}</span>
                <span className="hino-type">{hino.type}</span>
              </div>
              <span className="hino-cost">{hino.cost} Brasas</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── MORTE — Posturas e Servos ──────────────────────────────────────────
function MorteBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const [postura, setPostura] = React.useState("ceifador");
  const renderAction = (a: { n: string; c: number }) => {
    const isAvail = value >= a.c;
    return (
      <button key={a.n} className="morte-btn" disabled={!isAvail} onClick={() => onChange(value - a.c)}>
        {a.n} ({a.c})
      </button>
    );
  };
  return (
    <>
      <PipTrack value={value} max={max} accentText="#a7f3d0" accent="rgba(16,185,129,0.5)" onChange={onChange} />

      <div className="morte-actions">
        <div className="postura-toggle">
          <button className={`postura-btn ${postura === "ceifador" ? "active" : ""}`} onClick={() => setPostura("ceifador")}>Ceifador</button>
          <button className={`postura-btn ${postura === "general" ? "active" : ""}`} onClick={() => setPostura("general")}>General</button>
        </div>

        <div className="morte-grid">
          {(postura === "ceifador" ? [
            { n: "Toque", c: 1 }, { n: "Sopro", c: 3 }, { n: "Negação", c: 3 }
          ] : [
            { n: "Servo", c: 2 }, { n: "Arma", c: 1 }, { n: "Corpo", c: 2 }, { n: "Explodir", c: 3 }
          ]).map(renderAction)}
        </div>
      </div>
    </>
  );
}

// ── TREVAS — Fios de Sombra ───────────────────────────────────────────
function TrevasBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  return (
    <>
      <div className="fios-container">
        <PipTrack value={value} max={max} accentText="#cbd5e1" accent="rgba(51,65,85,0.5)" onChange={onChange} />
        <div className="fios-actions">
          {[
            { n: "Mortalha", c: 1 }, { n: "Ocultar", c: 2 },
            { n: "Terror/Sono", c: 1 }, { n: "Apagar Luz", c: 3 }
          ].map(a => {
            const isAvail = value >= a.c;
            return (
              <button
                key={a.n} className="trevas-btn" disabled={!isAvail} onClick={() => onChange(value - a.c)}
              >
                {a.n} ({a.c})
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ── PORTA — Dobras ────────────────────────────────────────────────────
function PortaBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  return (
    <>
      <PipTrack value={value} max={max} accentText="#bae6fd" accent="rgba(56,189,248,0.5)" onChange={onChange} />
      <div className="porta-actions">
        {[
          { n: "Fenda", c: 1 }, { n: "Passo", c: 1 },
          { n: "Fosso", c: 2 }, { n: "Exílio", c: 3 }
        ].map(a => {
          const isAvail = value >= a.c;
          return (
            <button key={a.n} className="porta-btn" disabled={!isAvail} onClick={() => onChange(value - a.c)}>
              {a.n} ({a.c})
            </button>
          );
        })}
      </div>
    </>
  );
}

// ── ENFORCADO — Marcas de Martírio ──────────────────────────────────────
function EnforcadoBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const [elo, setElo] = useState(false);
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  return (
    <>
      <PipTrack value={value} max={max} accentText="#f9a8d4" accent="rgba(236,72,153,0.5)" onChange={onChange} />

      <div className="enforcado-grid">
        <button className="enforcado-btn wide" onClick={() => onChange(clamp(value + Math.floor(Math.random() * 4) + 1))}>
          <ChainIcon size={12} /> Escutar Profanação (+1d4 Marcas / Dano Mental)
        </button>

        <button className={`enforcado-btn${elo ? " active" : ""}`} onClick={() => setElo(!elo)}>
          <LinkIcon size={12} /> {elo ? "Elo Ativo" : "Conexão Blasfema (0)"}
        </button>

        <button className="enforcado-btn" disabled={value < 1} onClick={() => onChange(value - 1)}>
          <DropletIcon size={12} /> Julgamento (Gastar 1)
        </button>

        <button className="enforcado-btn" disabled={value < 4} onClick={() => onChange(value - 4)}>
          <MoonIcon size={12} /> Campo Corrompido (4)
        </button>

        <button className="enforcado-btn drain" disabled={value === 0} onClick={() => onChange(0)}>
          <HourglassIcon size={12} /> Relógio Parado (ALL)
        </button>
      </div>
    </>
  );
}

// ── PADRE VERMELHO — Fervor ──────────────────────────────────────────
function PadreVermelhoBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const [tab, setTab] = useState("comandos");
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  const actions: Record<string, { n: string; c: number; t: string }[]> = {
    comandos: [
      { n: "Investida", c: 1, t: "Bônus" },
      { n: "Supressão", c: 2, t: "Bônus" },
      { n: "Sacrifício", c: 2, t: "Reação" },
    ],
    chamas: [
      { n: "Pensa", c: 1, t: "Mod" },
      { n: "Esculpir", c: 1, t: "Mod" },
      { n: "Explodir", c: 3, t: "Conflagração" },
    ],
    intriga: [
      { n: "Dúvida", c: 1, t: "Ação" },
      { n: "Paixão", c: 3, t: "Ação" },
    ]
  };

  return (
    <>
      <PipTrack value={value} max={max} accentText="#fca5a5" accent="rgba(220,38,38,0.5)" onChange={onChange} />

      <div className="vermelho-tabs">
        {Object.keys(actions).map(t => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="vermelho-grid">
        <button className="vermelho-btn gen" onClick={() => onChange(clamp(value + 1))}>
          <SwordsIcon size={12} /> Incitar Conflito (+1 Fervor)
        </button>

        {actions[tab].map(a => {
          const isAvail = value >= a.c;
          return (
            <button key={a.n} className="vermelho-btn" disabled={!isAvail} onClick={() => onChange(value - a.c)}>
              <div className="vermelho-btn-name">{a.n}</div>
              <div className="vermelho-btn-cost">{a.t} ({a.c})</div>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ── EREMITA — Fragmentos do Oculto ───────────────────────────────────
function EremitaBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  return (
    <>
      <PipTrack value={value} max={max} accentText="#c4b5fd" accent="rgba(124, 58, 237, 0.5)" onChange={onChange} />

      <div className="eremita-subtitle"><ScrollIcon size={12} /> Geração de Fragmentos</div>
      <div className="eremita-grid">
        <button className="eremita-btn gen" onClick={() => onChange(clamp(value + 1))}>
          <SearchIcon size={12} /> Análise Arcana (+1)
        </button>
        <button className="eremita-btn danger" onClick={() => onChange(clamp(value + 3))}>
          <EarIcon size={12} /> Ouvir Sussurros (+3)
          <span className="eremita-warning">Sofre 1d4 Vontade</span>
        </button>
      </div>

      <div className="eremita-subtitle"><SparkleIcon size={12} /> Sintaxe Herege / Segredo</div>
      <div className="eremita-grid">
        <button className="eremita-btn" disabled={value < 1} onClick={() => onChange(value - 1)}>
          <strong>Atraso</strong> (1)
          <span className="eremita-detail">Contingência</span>
        </button>
        <button className="eremita-btn" disabled={value < 2} onClick={() => onChange(value - 2)}>
          <strong>Mutação</strong> (2)
          <span className="eremita-detail">Conto de Fadas</span>
        </button>
        <button className="eremita-btn" disabled={value < 1} onClick={() => onChange(value - 1)}>
          <strong>Ofuscação</strong> (1)
          <span className="eremita-detail">Magia Silenciosa</span>
        </button>
        <button className="eremita-btn dashed" disabled={value < 2} onClick={() => onChange(value - 2)}>
          <strong>Nome Oculto</strong> (2)
          <span className="eremita-detail">Ignora Defesa</span>
        </button>
      </div>
    </>
  );
}

// ── PARAGON — Sucata Mística e Prototipagem ─────────────────────────
function ParagonBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));
  const [activeTab, setActiveTab] = useState<'modulos' | 'prototipagem'>('modulos');

  const modules = [
    { n: "Módulo Incendiário", c: 1, d: "+2 dados Fogo (Cena)" },
    { n: "Exoesqueleto Propulsor", c: 2, d: "Desengajar/Correr Bônus" },
    { n: "Reator Espiritual", c: 2, d: "+3 dados Vontade (Ancoragem)" },
  ];

  return (
    <>
      <PipTrack value={value} max={max} accentText="#fbbf24" accent="rgba(180, 83, 9, 0.5)" onChange={onChange} />

      <div className="paragon-controls">
        <div className="paragon-grid">
          <button className="paragon-btn primary" onClick={() => onChange(clamp(value + 1))}>
            <GearIcon size={12} /> Análise Estrutural (+1)
          </button>
          <button className="paragon-btn" onClick={() => onChange(clamp(value + Math.floor(Math.random() * 4) + 1))}>
            <WrenchIcon size={12} /> Desmantelar (+1d4)
          </button>
          <button className="paragon-btn" onClick={() => onChange(clamp(value - 1))} disabled={value < 1}>
            <HammerIcon size={12} /> Ajuste Rápido (-1)
          </button>
        </div>

        <div className="paragon-tabs">
          <button className={activeTab === 'modulos' ? 'active' : ''} onClick={() => setActiveTab('modulos')}>Módulos</button>
          <button className={activeTab === 'prototipagem' ? 'active' : ''} onClick={() => setActiveTab('prototipagem')}>Prototipagem</button>
        </div>

        {activeTab === 'modulos' ? (
          <div className="module-list">
            {modules.map(mod => {
              const canAfford = value >= mod.c;
              return (
                <div
                  key={mod.n}
                  className={`module-item ${canAfford ? 'available' : 'locked'}`}
                  onClick={() => canAfford && onChange(value - mod.c)}
                >
                  <div className="module-info">
                    <span className="module-name">{mod.n}</span>
                    <span className="module-desc">{mod.d}</span>
                  </div>
                  <span className="module-cost">{mod.c} <GearIcon size={10} /></span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="paragon-macgyver">
             <button className="paragon-btn primary" disabled={value < 3} onClick={() => onChange(value - 3)}>
              <ToolsIcon size={12} /> Montagem MacGyver (3)
            </button>
            <p className="paragon-hint">
              Cria um "Artefato Temporário Irregular" que replica um feitiço Nvl 1-3.
            </p>
          </div>
        )}

        <div className="paragon-grid">
           <button className="paragon-btn fail" disabled={value < 2} onClick={() => onChange(value - 2)}>
            <CrossIcon size={12} /> Falha de Projeto (2)
          </button>
          <button className="paragon-btn success" disabled={value < 1} onClick={() => onChange(value - 1)}>
            <TargetIcon size={12} /> Ponto de Ruptura (1)
          </button>
        </div>
      </div>
    </>
  );
}

// ── MOTHER (MÃE) — Ciclo da Vida e Morte ─────────────────────────
function MaeBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  const manifestations = [
    { n: "Terreno Vívido", c: 2, d: "Raízes/Vinhas: Cobertura ou Lentidão", t: "life" },
    { n: "Toque Pestilento", c: 2, d: "Praga: Penalidade em Vigor e Dano", t: "decay" },
    { n: "Defesa Simbiótica", c: 3, d: "Anima escudos vegetais (Guarda-costas)", t: "life" },
    { n: "Florescer Proibido", c: 3, d: "Pólen Alucinógeno: Confusão em área", t: "decay" },
  ];

  return (
    <>
      <PipTrack value={value} max={max} accentText="#10b981" accent="rgba(16, 185, 129, 0.5)" onChange={onChange} />

      <div className="mae-controls">
        <div className="biome-grid">
          <button className="biome-btn" onClick={() => onChange(clamp(value + Math.floor(Math.random() * 3) + 1))}>
            <LeafIcon size={12} /> Colher Vida (+1d3)
          </button>
          <button className="biome-btn" onClick={() => onChange(clamp(value + 1))}>
            <HeartIcon size={12} /> Simbiose (+1)
          </button>
        </div>

        <div className="recurso-section-title"><LeafIcon size={12} /> Vida (Crescimento)</div>
        <div className="manifest-list">
          {manifestations.filter(m => m.t === 'life').map(m => {
            const canAfford = value >= m.c;
            return (
              <div
                key={m.n}
                className={`manifest-item ${canAfford ? 'available' : 'locked'}`}
                onClick={() => canAfford && onChange(value - m.c)}
              >
                <div className="manifest-info">
                  <span className="manifest-name">{m.n}</span>
                  <span className="manifest-desc">{m.d}</span>
                </div>
                <span className="manifest-cost">{m.c} <LeafIcon size={10} /></span>
              </div>
            );
          })}
        </div>

        <div className="recurso-section-title"><MushroomIcon size={12} /> Decomposição (Pragas)</div>
        <div className="manifest-list">
          {manifestations.filter(m => m.t === 'decay').map(m => {
            const canAfford = value >= m.c;
            return (
              <div
                key={m.n}
                className={`manifest-item decay ${canAfford ? 'available' : 'locked'}`}
                onClick={() => canAfford && onChange(value - m.c)}
              >
                <div className="manifest-info">
                  <span className="manifest-name decay">{m.n}</span>
                  <span className="manifest-desc">{m.d}</span>
                </div>
                <span className="manifest-cost decay">{m.c} <LeafIcon size={10} /></span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ── LUA (LUA) — Economia da Vitae e Frenesi ───────────────────────
function LuaBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const isFrenesi = value === 0;
  const actions = [
    { name: "Beijo do Predador", icon: <BatIcon size={14} />, desc: "Recuperar PS via Mordida", cost: -1 },
    { name: "Moldar Carnificina", icon: <DropletIcon size={14} />, desc: "Escudo ou Estaca", cost: 1 },
    { name: "Passo de Bruma", icon: <FogIcon size={14} />, desc: "Teleporte nas Sombras", cost: 2 },
  ];

  return (
    <>
      <PipTrack value={value} max={max} accentText="#fda4af" accent="rgba(190, 18, 60, 0.5)" onChange={onChange} />

      {isFrenesi && (
        <div className="frenesi-alert-banner">
          <div className="frenesi-title">
            <WarningIcon size={14} /> Frenesi de Fome Ativo
          </div>
          <div className="frenesi-desc">
            Sua Besta Interior despertou. Você deve atacar a criatura mais próxima para se alimentar. +2 Força, sem controle.
          </div>
        </div>
      )}
      <div className="recurso-section-title"><DropletIcon size={12} /> O Beijo (Geração)</div>
      <div className="lua-quick-actions full-width">
        {actions.filter(a => a.cost < 0).map(action => (
          <div
            key={action.name}
            className="lua-action-btn gen"
            onClick={() => onChange(Math.min(max, value + 2))}
          >
            <span className="icon">{action.icon}</span>
            <div className="action-info">
                <span className="name">{action.name}</span>
                <span className="desc">{action.desc}</span>
            </div>
            <span className="cost">Gera PS</span>
          </div>
        ))}
      </div>

      <div className="recurso-section-title"><CrescentIcon size={12} /> Arte do Sangue (Consumo)</div>
      <div className="lua-quick-actions">
        {actions.filter(a => a.cost > 0).map(action => {
          const isAvail = value >= action.cost;
          return (
            <div
              key={action.name}
              className={`lua-action-btn ${!isAvail ? 'locked' : ''}`}
              onClick={() => isAvail && onChange(value - action.cost)}
            >
              <span className="icon">{action.icon}</span>
              <span className="name">{action.name}</span>
              <span className="cost">{action.cost} PS</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── ABISMO (ABISMO) — Pacto da Carne e Malícia ───────────────────
const PECADOS = ["Ira", "Gula", "Avareza", "Luxúria", "Inveja", "Preguiça", "Orgulho"];

function AbismoBody({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const [selectedPecado, setSelectedPecado] = useState<string | null>(null);

  return (
    <>
      <PipTrack value={value} max={max} accentText="#c4b5fd" accent="rgba(124, 58, 237, 0.5)" onChange={onChange} />

      <div className="recurso-section-title"><TempleIcon size={12} /> Os Pecados</div>
      <div className="pecado-bar">
        {PECADOS.map(p => (
          <button
            key={p}
            className={`pecado-btn ${selectedPecado === p ? 'active' : ''}`}
            onClick={() => setSelectedPecado(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="recurso-section-title"><MoonIcon size={12} /> Malícia & Pactos</div>
      <div className="abismo-actions">
        <button className="abismo-btn" disabled={value < 3} onClick={() => onChange(value - 3)}>
          <MoonIcon size={12} /> Macular Ambiente
          <span className="abismo-btn-cost">3 EM</span>
        </button>
        <button className="abismo-btn danger" onClick={() => {
          alert("Pacto de Emergência Selado. +1 Ponto na Balança da Alma (Humanidade -1). Sucesso Total Absoluto!");
        }}>
          <DropletIcon size={12} /> Pacto de Emergência
          <span className="abismo-btn-cost">Preço: Alma</span>
        </button>
      </div>
    </>
  );
}

// ── PATRIARCA — Murmúrios Parasitas ───────────────────────────────
function PatriarcaBody({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));
  const [tab, setTab] = useState<"coleta" | "controle" | "ruptura">("coleta");

  return (
    <>
      <div className="murmurioCounter">
        <div className="murmurioDisplay">
          <span className="murmurioLabel">Murmúrios Parasitas</span>
          <span className="murmurioValue">{value}<span className="murmurioMax">/{max}</span></span>
        </div>
        <PipTrack value={value} max={max} accentText="#a8d5a8" accent="rgba(74, 124, 47, 0.5)" onChange={onChange} showNumeric={false} />
      </div>

      <div className="patriarca-tabs">
        <button className={`patriarca-tab ${tab === "coleta" ? "active" : ""}`} onClick={() => setTab("coleta")}>Coleta</button>
        <button className={`patriarca-tab ${tab === "controle" ? "active" : ""}`} onClick={() => setTab("controle")}>Controle</button>
        <button className={`patriarca-tab ${tab === "ruptura" ? "active" : ""}`} onClick={() => setTab("ruptura")}>Ruptura</button>
      </div>

      {tab === "coleta" && (
        <>
          <div className="patriarca-info-box">
            Ganhe 1 Murmúrio após Atuação Bizarra bem-sucedida, falha inimiga contra a Tagarelice ou o gatilho de A Fome Satisfeita.
          </div>
          <button className="patriarca-action-btn" onClick={() => onChange(clamp(value + 1))}>+ Registrar Murmúrio</button>
        </>
      )}

      {tab === "controle" && (
        <>
          <div className="patriarca-info-box">
            <strong>Impor o Roteiro:</strong> a falha em Vontade impõe um papel por 1d3 rodadas.
          </div>
          <button className="patriarca-action-btn" disabled={value < 2} onClick={() => onChange(clamp(value - 2))}>Gastar 2 (Roteiro)</button>
          <div className="patriarca-info-box">
            <strong>Raízes da Árvore Mãe:</strong> reação ao desejo intenso. Gaste 1 a 3 Murmúrios para limitar a recuperação de PV ou PE.
          </div>
          {[1, 2, 3].map(cost => (
            <button key={cost} className="patriarca-action-btn" disabled={value < cost}
              onClick={() => onChange(clamp(value - cost))}>Raízes · gastar {cost}</button>
          ))}
        </>
      )}

      {tab === "ruptura" && (
        <>
          <div className="patriarca-info-box warning">
            Despojar a Razão afeta uma aura de 10 m por 1d3 rodadas.
          </div>
          <button className="patriarca-action-btn drain" disabled={value < 4} onClick={() => onChange(clamp(value - 4))}>Gastar 4 (Ruptura)</button>
        </>
      )}
    </>
  );
}

// ── DEVORADOR — Fosso Gástrico ─────────────────────────────────────
function DevoradorBody({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));
  const [mode, setMode] = useState<"colher" | "processar" | "servir">("colher");

  const actions = {
    colher: [
      { n: "Mordida Abissal", c: -1, d: "Registre após causar dano letal com a ação de 1 PE" },
      { n: "Fagocitose Reativa", c: -1, d: "Registre após zerar a potência com a reação de 1 PE" },
    ],
    processar: [
      { n: "Privação Sádica", c: 0, d: "A habilidade fica bloqueada enquanto o ingrediente estiver no Fosso." },
      { n: "Fermentação Ácida", c: 0, d: "A cada turno, 1 PE ou 1d6 agravado por ingrediente que continuar retido." },
    ],
    servir: [
      { n: "Metabolismo Quimérico", c: 1, d: "Ação de Movimento para mutação adaptativa" },
      { n: "Convergência Gástrica", c: 2, d: "Ação Principal, 1 PE e dois ingredientes diferentes" },
    ],
  };

  return (
    <>
      <div className="fossoCounter">
        <div className="fossoHeader">
          <span className="fossoLabel">Fosso Gástrico</span>
          <span className="fossoValue">{value}<span className="fossoMax">/{max}</span></span>
        </div>
        <PipTrack value={value} max={max} accentText="#fdba74" accent="rgba(124, 45, 18, 0.5)" onChange={onChange} showNumeric={false} />
      </div>

      <div className="devorador-tabs">
        <button className={`devorador-tab ${mode === "colher" ? "active" : ""}`} onClick={() => setMode("colher")}>Colher</button>
        <button className={`devorador-tab ${mode === "processar" ? "active" : ""}`} onClick={() => setMode("processar")}>Processar</button>
        <button className={`devorador-tab ${mode === "servir" ? "active" : ""}`} onClick={() => setMode("servir")}>Servir</button>
      </div>

      <div className="devorador-grid">
        {actions[mode].map((a) => {
          const isGain = a.c < 0;
          const absCost = Math.abs(a.c);
          if (!a.c) return (
            <div key={a.n} className="devorador-action">
              <span className="devorador-action-name">{a.n}</span>
              <span className="devorador-action-desc">{a.d}</span>
            </div>
          );
          const canUse = isGain ? value < max : value >= absCost;
          return (
            <button
              key={a.n}
              className={`devorador-action ${canUse ? "" : "locked"}`}
              disabled={!canUse}
              onClick={() => {
                if (isGain) onChange(clamp(value + absCost));
                else onChange(clamp(value - absCost));
              }}
            >
              <span className="devorador-action-name">{a.n}</span>
              <span className="devorador-action-desc">{a.d}</span>
              <span className="devorador-action-cost">{isGain ? `+${absCost}` : `-${absCost}`}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}


// ── DEMÔNIO — Ecos de Malícia ─────────────────────────────────────
function DemonioPip({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <svg
      width="22" height="22" viewBox="0 0 24 24"
      onClick={onClick}
      className={`demonio-pip ${active ? 'active' : ''}`}
    >
      <defs>
        <linearGradient id="activeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e879f9" />
          <stop offset="100%" stopColor="#a21caf" />
        </linearGradient>
        <linearGradient id="inactiveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(30, 27, 75, 0.5)" />
          <stop offset="100%" stopColor="rgba(15, 23, 42, 0.5)" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="16" height="16" rx="2"
        transform="rotate(45 12 12)"
        fill={active ? "url(#activeGrad)" : "url(#inactiveGrad)"}
        stroke={active ? "#fdf4ff" : "rgba(217, 70, 239, 0.35)"}
        strokeWidth="1.5"
      />
      {active ? (
        <path d="M12 7C12 7 9 10 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12C15 10 12 7 12 7Z" fill="#fff" opacity="0.9" />
      ) : (
        <circle cx="12" cy="12" r="2" fill="rgba(217, 70, 239, 0.2)" />
      )}
    </svg>
  );
}

function DemonioBody({ recursoUnico, value, max, onChange }: { recursoUnico: any; value: number; max: number; onChange: (v: number) => void }) {
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  return (
    <>
      <div className="demonio-status-bar">
        <span className="demonio-status-label">Ecos Acumulados</span>
        <div className="demonio-status-values">
          <span className="demonio-status-current">{value}</span>
          <span className="demonio-status-max">/ {max}</span>
          {recursoUnico.calculoMaximo && (
            <span className="demonio-status-formula">({recursoUnico.calculoMaximo})</span>
          )}
        </div>
      </div>

      <div className="demonio-pip-track-container">
        <button className="demonio-round-btn" onClick={() => onChange(clamp(value - 1))} disabled={value <= 0}>
          <Minus size={11} />
        </button>

        <div className="demonio-pip-track">
          {Array.from({ length: max }).map((_, i) => (
            <DemonioPip key={i} active={i < value} onClick={() => onChange(i < value ? i : i + 1)} />
          ))}
        </div>

        <button className="demonio-round-btn" onClick={() => onChange(clamp(value + 1))} disabled={value >= max}>
          <Plus size={11} />
        </button>
      </div>
    </>
  );
}

// ── Generic body (pips only) ─────────────────────────────────────────────
function GenericBody({
  value, max, theme, onChange,
}: {
  value: number; max: number; theme: typeof FALLBACK; onChange: (v: number) => void;
}) {
  return (
    <>
      <PipTrack value={value} max={max} accentText={theme.accentText} accent={theme.accent} onChange={onChange} />
    </>
  );
}

// ── Main component ──────────────────────────────────────────────────────
export function RecursoUnicoTracker({
  recursoUnico,
  value,
  onChange,
  computedMax,
  stageLabels,
  stageTooltips,
  pathwaySlug,
  manualMax = null,
  onManualMaxChange,
}: RecursoUnicoTrackerProps) {
  const theme = resolveTheme(pathwaySlug);
  const slug = normalizeSlug(pathwaySlug);

  const max = manualMax ?? computedMax ?? 5;
  const clamp = (v: number) => Math.max(0, Math.min(max, v));

  const isAcorrentado = slug === "acorrentado";
  const isTirano = slug === "tirano" && stageLabels && stageLabels.length > 0;
  const isVisionario = slug === "visionario";
  const isTorreBranca = slug === "torre-branca";
  const isSol = slug === "sol";
  const isMorte = slug === "morte";
  const isPorta = slug === "porta";
  const isTrevas = slug === "trevas";
  const isEnforcado = slug === "enforcado";
  const isPadreVermelho = slug === "padre-vermelho";
  const isEremita = slug === "eremita";
  const isParagon = slug === "paragon";
  const isMae = slug === "mae";
  const isLua = slug === "lua";
  const isAbismo = slug === "abismo";
  const isPatriarca = slug === "patriarca";
  const isDevorador = slug === "devorador";
  const isDemonio = slug === "demonio";


  return (
    <div
      className={`recurso-card recurso--${slug}${value >= max ? " is-at-max" : ""}`}
      style={{ borderColor: theme.accentDim, background: "rgba(18,18,20,0.85)" }}
    >
      <div
        className="accent-bar"
        style={{ background: `linear-gradient(180deg, transparent, ${theme.accent}, transparent)` }}
      />

      <div
        className="recurso-header"
        style={{ background: `linear-gradient(90deg, ${theme.headerBg}, transparent)` }}
      >
        <div className="dot-icon" style={{ background: theme.accentText }} />
        <h4 style={{ color: theme.accentText }}>{recursoUnico.nome}</h4>
        {recursoUnico.calculoMaximo && !isDemonio && (
          <span className="max-label">Máx: {recursoUnico.calculoMaximo}</span>
        )}
        <div className="divider-line" />
      </div>

      <div className="recurso-body">
        {recursoUnico.descricao && (
          <p className="recurso-desc">{recursoUnico.descricao}</p>
        )}

        <div className="recurso-divider">
          <div className="line" />
          <div className="diamond" style={{ background: theme.accentText }} />
          <div className="line" />
        </div>

        {isAcorrentado ? (
          <AcorrentadoTensaoBody value={value} onChange={(v) => onChange(clamp(v))} />
        ) : isTirano ? (
          <TiranoEstagiosBody
            value={value}
            onChange={(v) => onChange(clamp(v))}
            stageLabels={stageLabels!}
            stageTooltips={stageTooltips}
          />
        ) : isVisionario ? (
          <VisionarioFiosBody
            value={value}
            max={max}
            onChange={(v) => onChange(clamp(v))}
            computedMax={computedMax}
            onManualMaxChange={onManualMaxChange}
            manualMax={manualMax}
            theme={theme}
          />
        ) : isTorreBranca ? (
          <TorreBrancaBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isSol ? (
          <SolBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isMorte ? (
          <MorteBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isPorta ? (
          <PortaBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isTrevas ? (
          <TrevasBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isEnforcado ? (
          <EnforcadoBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isPadreVermelho ? (
          <PadreVermelhoBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isEremita ? (
          <EremitaBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isParagon ? (
          <ParagonBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isMae ? (
          <MaeBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isLua ? (
          <LuaBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isAbismo ? (
          <AbismoBody value={value} max={max} onChange={(v) => onChange(clamp(v))} />
        ) : isPatriarca ? (
          <PatriarcaBody
            value={value}
            max={max}
            onChange={(v) => onChange(clamp(v))}
          />
        ) : isDevorador ? (
          <DevoradorBody
            value={value}
            max={max}
            onChange={(v) => onChange(clamp(v))}
          />
        ) : isDemonio ? (
          <DemonioBody
            recursoUnico={recursoUnico}
            value={value}
            max={max}
            onChange={(v) => onChange(clamp(v))}
          />
        ) : (
          <GenericBody
            value={value}
            max={max}
            theme={theme}
            onChange={(v) => onChange(clamp(v))}
          />
        )}

        <div className="manual-limit-section">
            <div className="manual-limit-header">
               <span className="manual-limit-label">Limite de {recursoUnico.nome}</span>
               {manualMax !== null && onManualMaxChange && (
                 <button onClick={() => onManualMaxChange(null)} className="manual-limit-reset" title="Voltar para a fórmula automática">
                   <SparkleIcon size={12} /> Resetar Fórmula
                 </button>
               )}
            </div>
            <div className="tracker-row" style={{ justifyContent: 'center' }}>
              <button className="tracker-btn" onClick={() => onManualMaxChange?.(Math.max(1, (manualMax ?? max) - 1))}>
                <Minus size={11} />
              </button>
              <div className="manual-max-display">
                <input type="number" className="tracker-input" style={{ color: theme.accentText, width: '40px', fontSize: '12px' }} value={max} min={1}
                  onChange={(e) => onManualMaxChange?.(Math.max(1, parseInt(e.target.value) || 1))} />
                {recursoUnico.calculoMaximo && manualMax === null && (
                  <span className="manual-limit-formula">({recursoUnico.calculoMaximo})</span>
                )}
              </div>
              <button className="tracker-btn" onClick={() => onManualMaxChange?.((manualMax ?? max) + 1)}>
                <Plus size={11} />
              </button>
            </div>
          </div>
      </div>
    </div>
  );
}

export default RecursoUnicoTracker;
