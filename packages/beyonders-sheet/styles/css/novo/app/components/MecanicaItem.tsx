// ── Smart MecanicaItem — drop-in replacement for BeyonderTab ──────────────
// Paste parseMechanicMeta, TYPE_STYLES, DescFormatted and MecanicaItem
// then swap the .map() bodies in both single-pathway and todos views.

import { Zap } from "lucide-react";

// ── Type detection ─────────────────────────────────────────────────────────
import styles from './MecanicaItem.module.css';

function parseMechanicMeta(nome: string, custo?: string, desc?: string, sectionTitle?: string) {
  const parenMatch = nome.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  const label = parenMatch ? parenMatch[1].trim() : nome.trim();
  const meta = parenMatch ? parenMatch[2] : "";

  // look for cost either in parenthetical meta, custo field or in the name text
  const combinedCusto = (custo || "") + " " + meta + " " + nome;
  const costMatch = combinedCusto.match(/(\d+\s+\w+\w+|[\d]+\s*PE|[\d]+\s*EM|[\d]+\s*Eco[s]?)/i);
  const cost = costMatch ? costMatch[0] : null;

  // normalize search across name+meta+custo+desc+sectionTitle so types are correctly detected
  const combined = (meta + " " + nome + " " + (custo || "") + " " + (desc || "") + " " + (sectionTitle || "")).toLowerCase();
  let action: string | null = null;
  let type: "passivo" | "reacao" | "bonus" | "movimento" | "padrao" | "livre" | "info" = "info";

  // detect explicit leading labels like "Ação — Nome da Mecânica"
  const lead = nome.match(/^\s*(reação|ação de movimento|ação bônus|ação padrão|ação livre|ação|movimento|bônus|passivo)\b\s*[—–:-]?/i);
  if (lead) {
    const key = lead[1].toLowerCase();
    if (key.includes("reação")) { action = "Reação"; type = "reacao"; }
    else if (key.includes("bônus") || key.includes("ação bônus") || key.includes("bônus")) { action = "Bônus"; type = "bonus"; }
    else if (key.includes("movimento")) { action = "Mov."; type = "movimento"; }
    else if (key.includes("padrão") || key === "ação") { action = "Ação"; type = "padrao"; }
    else if (key.includes("livre")) { action = "Livre"; type = "livre"; }
    else if (key.includes("passivo")) { type = "passivo"; }
  }

  // fallback: search in combined meta+name+custo+desc+sectionTitle text
  if (type === "info") {
    if (combined.includes("reação") || combined.includes("reacao")) { action = "Reação"; type = "reacao"; }
    else if (combined.includes("ação bônus") || combined.includes("acao bonus") || combined.includes("bônus") || combined.includes("bonus")) { action = "Bônus"; type = "bonus"; }
    else if (combined.includes("ação de movimento") || combined.includes("acao de movimento") || combined.includes("movimento")) { action = "Mov."; type = "movimento"; }
    else if (combined.includes("ação livre") || combined.includes("acao livre") || combined.includes("livre")) { action = "Livre"; type = "livre"; }
    else if (combined.includes("ação padrão") || combined.includes("acao padrao") || combined.includes("ação") || combined.includes("acao")) { action = action ?? "Ação"; type = "padrao"; }
    else if (combined.includes("passivo") || combined.includes("passiva") || combined.includes("como acumular") || combined.includes("acumular") || combined.includes("ganhar") || combined.includes("adquirir")) { type = "passivo"; }
    else if (combined.includes("eco") || combined.includes("pe ") || combined.includes("custo")) { action = "Ação"; type = "padrao"; }
  }

  return { label, action, cost, type };
}

const TYPE_STYLES = {
  reacao:    { border: "border-amber-800/50",  bg: "rgba(120,53,15,0.08)",   badge: "bg-amber-900/40 border-amber-700/50 text-amber-300",   dot: "rgba(251,191,36,0.7)",   line: "rgba(251,191,36,0.12)",   tag: "#f6c84a" },
  bonus:     { border: "border-blue-800/50",   bg: "rgba(30,64,175,0.08)",   badge: "bg-blue-900/40 border-blue-700/50 text-blue-300",       dot: "rgba(96,165,250,0.75)",    line: "rgba(96,165,250,0.12)",   tag: "#7cc0ff" },
  movimento: { border: "border-teal-800/50",   bg: "rgba(13,94,78,0.08)",    badge: "bg-teal-900/40 border-teal-700/50 text-teal-300",       dot: "rgba(45,212,191,0.75)",    line: "rgba(45,212,191,0.12)",   tag: "#48d8bf" },
  padrao:    { border: "border-red-800/50",    bg: "rgba(127,29,29,0.08)",   badge: "bg-red-900/40 border-red-700/50 text-red-300",          dot: "rgba(248,113,113,0.75)",     line: "rgba(248,113,113,0.12)",  tag: "#fb8181" },
  livre:     { border: "border-zinc-700/50",   bg: "rgba(39,39,42,0.08)",    badge: "bg-zinc-800/60 border-zinc-600/50 text-zinc-300",       dot: "rgba(161,161,170,0.7)",    line: "rgba(161,161,170,0.08)", tag: "#a1a1aa" },
  passivo:   { border: "border-purple-800/50", bg: "rgba(88,28,135,0.08)",   badge: "bg-purple-900/40 border-purple-700/50 text-purple-300", dot: "rgba(192,132,252,0.75)",  line: "rgba(192,132,252,0.12)",  tag: "#c07bff" },
  info:      { border: "border-zinc-700/40",   bg: "rgba(24,24,27,0.5)",     badge: "bg-zinc-800/60 border-zinc-600/50 text-zinc-400",       dot: "rgba(113,113,122,0.7)",    line: "rgba(113,113,122,0.08)", tag: "#9ca3af" },
} as const;

// ── Description formatter ──────────────────────────────────────────────────

/**
 * Detects if the text is a numbered/labeled list embedded in prose.
 * Patterns like "0 Contido: ... 1-2 Irritado: ..." or "(1) ... (2) ..."
 * or "1. ... 2. ..."
 */
function parseDescriptionLines(desc: string): Array<{ prefix: string | null; text: string }> | null {
  // Pattern A: "LABEL: content. LABEL: content."
  // e.g. "0 Contido: estado base. 1-2 Irritado: +1 dado em Força e Vigor."
  const patternA = /(?:^|(?<=\.\s))(\d[\d\-–]*\s+\w[\w\s]*?):\s/g;
  const matchesA = [...desc.matchAll(patternA)];
  if (matchesA.length >= 2) {
    const parts: { prefix: string | null; text: string }[] = [];
    let lastIdx = 0;
    for (let i = 0; i < matchesA.length; i++) {
      const m = matchesA[i];
      const nextStart = matchesA[i + 1]?.index ?? desc.length;
      // Find where the prefix starts (go back before the match)
      const prefixStart = m.index!;
      if (prefixStart > lastIdx) {
        const before = desc.slice(lastIdx, prefixStart).trim();
        if (before) parts.push({ prefix: null, text: before });
      }
      const content = desc.slice(m.index! + m[0].length, nextStart).replace(/\.\s*$/, "").trim();
      parts.push({ prefix: m[1].trim(), text: content });
      lastIdx = nextStart;
    }
    if (parts.length >= 2) return parts;
  }

  // Pattern B: numbered bullets "(1)" or "1." at sentence start
  const patternB = /(?:^|\n)\s*[\(\[]?(\d+)[\)\]\.]\s+/g;
  const matchesB = [...desc.matchAll(patternB)];
  if (matchesB.length >= 2) {
    const parts: { prefix: string | null; text: string }[] = [];
    let lastIdx = 0;
    for (let i = 0; i < matchesB.length; i++) {
      const m = matchesB[i];
      const nextStart = matchesB[i + 1]?.index ?? desc.length;
      if (m.index! > lastIdx) {
        const before = desc.slice(lastIdx, m.index!).trim();
        if (before) parts.push({ prefix: null, text: before });
      }
      const content = desc.slice(m.index! + m[0].length, nextStart).trim().replace(/[.;]\s*$/, "");
      parts.push({ prefix: m[1], text: content });
      lastIdx = nextStart;
    }
    if (parts.length >= 2) return parts;
  }

  // Pattern C: colon-separated short clauses split by semicolons
  // e.g. "+1 Tensão para X; +2 Tensão para Y; +3 Tensão para Z"
  if (desc.includes(";") && desc.split(";").length >= 3) {
    const clauses = desc.split(";").map(s => s.trim()).filter(Boolean);
    return clauses.map(c => ({ prefix: null, text: c.replace(/[.]\s*$/, "") }));
  }

  return null;
}

/** Highlight dice, PE/EM costs, and key numbers in inline text */
function highlightInlineText(text: string): React.ReactNode[] {
  // Patterns to highlight
  const pattern = /(\+\d+(?:\s+dado[s]?)?|\d+d\d+(?:[+-]\d+)?|\d+\s*PE|\d+\s*EM|\d+\s*Dobra[s]?|\d+\s*Bug[s]?|\d+\s*EM\b|RD\s*\d+|\d+\s*Vontade)/gi;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    parts.push(
      <span
        key={key++}
        className="text-zinc-200 font-medium px-0.5 rounded"
        style={{ background: "rgba(255,255,255,0.05)" }}
      >
        {match[0]}
      </span>
    );
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < text.length) parts.push(text.slice(lastIdx));
  return parts;
}

function DescFormatted({ desc, tagColorStyle }: { desc: string; tagColorStyle?: string }) {
  const lines = parseDescriptionLines(desc);

  if (lines) {
    return (
      <div className="space-y-1.5">
        {lines.map((line, i) => (
          <div key={i} className="flex items-start gap-2">
            {line.prefix ? (
              <span
                className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-zinc-700/40 bg-zinc-800/60 tabular-nums leading-none mt-0.5`}
                style={{ minWidth: "2rem", textAlign: "center", color: tagColorStyle }}
              >
                {line.prefix}
              </span>
            ) : (
              <div className="w-1 h-1 rounded-full bg-zinc-600/60 shrink-0 mt-1.5" />
            )}
            <p className="text-xs text-zinc-500 leading-relaxed">
              {highlightInlineText(line.text)}
            </p>
          </div>
        ))}
      </div>
    );
  }

  // Fallback: plain text with inline highlights
  return (
    <p className="text-xs text-zinc-500 leading-relaxed">
      {highlightInlineText(desc)}
    </p>
  );
}

// ── Main item card ─────────────────────────────────────────────────────────

const PATHWAY_COLORS: Record<string, string> = {
  demonio: "#be185d",
  abismo: "#d32f2f",
  acorrentado: "#795548",
  imperador: "#a1a1aa",
  "imperador-negro": "#a1a1aa",
  "roda-da-fortuna": "#ffd700",
  roda: "#ffd700",
  visionario: "#a5b4fc",
  trevas: "#312e81",
  "torre-branca": "#e2e8f0",
  tolo: "#c8a96e",
  tirano: "#3b82f6",
  sol: "#fde047",
  porta: "#4682b4",
  paragon: "#3b82f6",
  patriarca: "#4caf50",
  "padre-vermelho": "#ff4d00",
  mae: "#4caf50",
  lua: "#e91e63",
  morte: "#94a3b8",
  justiceiro: "#ffcc00",
  eremita: "#9333ea",
  erro: "#fde68a",
  enforcado: "#7e22ce",
  devorador: "#7c2d12"
};

export function MecanicaItem({ item, pathwaySlug }: { item: any; pathwaySlug?: string }) {
  const parsed = parseMechanicMeta(
    item.nome ?? '',
    item.custo ?? item.cost ?? '',
    item.desc ?? '',
    item.sectionTitle ?? ''
  );
  const explicitCost = item.custo ?? item.cost ?? item.custo?.toString?.();
  const meta = { ...parsed, cost: explicitCost ?? parsed.cost };
  const pathwayClass = pathwaySlug ? `recurso--${pathwaySlug}` : '';
  const palette = TYPE_STYLES[meta.type as keyof typeof TYPE_STYLES] ?? TYPE_STYLES.info;
  const typeLabelMap: Record<string, string> = {
    reacao: 'Reação',
    bonus: 'Bônus',
    movimento: 'Mov.',
    padrao: 'Ação',
    livre: 'Livre',
    passivo: 'Passivo',
  };

  const actionLabel = meta.action ?? (meta.type && meta.type !== 'info' ? (typeLabelMap as any)[meta.type] : null);

  const defaultColor = pathwaySlug ? (PATHWAY_COLORS[pathwaySlug.toLowerCase()] || '#9ca3af') : '#9ca3af';
  const tagColor = palette.tag && palette.tag !== '#9ca3af' ? palette.tag : defaultColor;
  const borderHexColor = `${tagColor}40`; // 25% opacidade
  const bgGradient = `linear-gradient(135deg, ${tagColor}1a, rgba(16, 16, 18, 0.95))`; // ~10% opacidade do tema

  return (
    <div
      className={`${pathwayClass}`}
      style={{
        background: bgGradient,
        border: `1px solid ${borderHexColor}`,
        position: 'relative',
        borderRadius: '0.75rem',
        overflow: 'hidden',
        padding: '0.75rem 1rem 0.75rem 1.25rem',
        display: 'block',
        transition: 'all 0.18s ease'
      }}
    >
      {/* Cantos ornamentais */}
      <div style={{ top: '0.375rem', left: '0.375rem', width: '0.625rem', height: '0.625rem', borderTop: `1px solid ${tagColor}40`, borderLeft: `1px solid ${tagColor}40`, position: 'absolute', pointerEvents: 'none' }} />
      <div style={{ bottom: '0.375rem', right: '0.375rem', width: '0.625rem', height: '0.625rem', borderBottom: `1px solid ${tagColor}40`, borderRight: `1px solid ${tagColor}40`, position: 'absolute', pointerEvents: 'none' }} />

      {/* Barra vertical esquerda */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: tagColor, opacity: 0.6 }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '0.375rem', height: '0.375rem', borderRadius: '9999px', background: tagColor, flexShrink: 0, opacity: 0.8 }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: tagColor, fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}>
              {meta.label}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
            {meta.cost && (
              <span className="acao-custo" style={{ fontSize: '8px', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.05em', border: `1px solid ${tagColor}22`, background: 'rgba(255,255,255,0.02)', color: tagColor }}>
                {meta.cost}
              </span>
            )}
            {actionLabel && (
              <span className="tag-acao" style={{ fontSize: '8px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#d4d4d8', border: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {actionLabel}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', opacity: 0.3 }}>
          <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${tagColor}, transparent)` }} />
          <div style={{ width: '0.25rem', height: '0.25rem', transform: 'rotate(45deg)', background: tagColor }} />
          <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${tagColor}, transparent)` }} />
        </div>

        <div className="acao-desc" style={{ fontSize: '0.8rem', color: '#a1a1aa', lineHeight: 1.4 }}>
          <DescFormatted desc={item.desc ?? ''} tagColorStyle={tagColor} />
        </div>
      </div>
    </div>
  );
}

// ── Usage in BeyonderTab ───────────────────────────────────────────────────
// Replace BOTH occurrences of the mecanicaUnica items map with:
//
//  {mecanicaUnica && (
//    <AccordionSection title={mecanicaUnica.titulo} icon={<Zap className="w-4 h-4 text-blue-400 shrink-0" />}>
//      <div className="space-y-2">
//        {mecanicaUnica.items.map((item: any, idx: number) => (
//          <MecanicaItem key={idx} item={item} />
//        ))}
//      </div>
//    </AccordionSection>
//  )}
//
// The same applies to pd.mecanicaUnica in the "todos" view.
