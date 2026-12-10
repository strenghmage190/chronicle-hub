"use client";

import { useState, type ReactNode } from "react";
import {
  Axe,
  Backpack,
  Crosshair,
  Flame,
  Shield,
  Sparkles,
  Swords,
} from "lucide-react";
import {
  convertArmoredDamage,
  formatSpaces,
  gearKind,
  gearStats,
  prestige,
} from "@/lib/compendium/arsenal";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { cn } from "@/lib/utils";

export function isFirearmOrRanged(item: CompendiumItem): boolean {
  const f = item.equipamento?.campos ?? {};
  const cls = (f.Classe ?? "").toLowerCase();
  const skill = (item.rolagem?.pericia ?? "").toLowerCase();
  if (["corpo a corpo", "branca", "improvisada", "arremesso"].includes(cls)) {
    return false;
  }
  if (
    cls.includes("fogo") ||
    cls.includes("disparo") ||
    skill === "pontaria" ||
    skill === "armas de fogo"
  ) {
    return true;
  }
  return false;
}

export function getWeaponSubtypeBucket(
  item: CompendiumItem,
): "Branca" | "Fogo" | "Proteção" | "Item" {
  const kind = gearKind(item);
  if (kind === "Proteção") return "Proteção";
  if (kind === "Item") return "Item";
  return isFirearmOrRanged(item) ? "Fogo" : "Branca";
}

function getSubtypeIcon(item: CompendiumItem) {
  const kind = gearKind(item);
  const f = item.equipamento?.campos ?? {};
  const text = `${item.nome} ${item.subcategoria} ${f.Classe ?? ""} ${f.Proficiência ?? ""}`.toLowerCase();

  if (kind === "Proteção") return Shield;
  if (kind === "Item") {
    if (/munição|munições|cartucho|bala/.test(text)) return Crosshair;
    if (/explosiv|granada|bomba/.test(text)) return Flame;
    if (/paranormal|amaldiçoado|artefato|relíquia|místico/.test(text)) {
      return Sparkles;
    }
    return Backpack;
  }
  if (item.icone === "Axe") return Axe;
  if (/pesada|granada|lança-chamas|bazuca|explosiv|canhão/.test(text)) {
    return Flame;
  }
  if (isFirearmOrRanged(item)) return Crosshair;
  return Swords;
}

function getTierBadge(item: CompendiumItem): {
  label: string;
  toneClass: string;
} | null {
  const f = item.equipamento?.campos ?? {};
  const stats = gearStats(item);

  if (item.sistema === "ordem_paranormal") {
    const tierLabel = prestige[stats.tier] ?? String(stats.tier);
    const toneMap: Record<number, string> = {
      0: "border-slate-500/35 bg-slate-500/12 text-slate-300",
      1: "border-zinc-300/35 bg-zinc-300/12 text-zinc-200",
      2: "border-amber-400/40 bg-amber-400/15 text-amber-200",
      3: "border-orange-400/45 bg-orange-400/15 text-orange-200",
      4: "border-rose-500/50 bg-rose-500/18 text-rose-200",
    };
    return {
      label: `CAT ${tierLabel}`,
      toneClass: toneMap[Math.min(4, Math.max(0, stats.tier))] ?? toneMap[0],
    };
  }

  if (item.sistema === "beyonders") {
    if (f.Grau) {
      return {
        label: `Grau ${f.Grau}`,
        toneClass: "border-amber-400/40 bg-amber-400/12 text-amber-200",
      };
    }
    if (f.Qualidade) {
      const q = f.Qualidade;
      const tone =
        q === "Místico"
          ? "border-violet-400/45 bg-violet-400/15 text-violet-200"
          : q === "Obra-Prima"
            ? "border-amber-400/45 bg-amber-400/15 text-amber-200"
            : q === "Superior"
              ? "border-sky-400/40 bg-sky-400/12 text-sky-200"
              : "border-white/15 bg-white/5 text-[var(--text-secondary)]";
      return { label: q, toneClass: tone };
    }
  }

  if (f.Escassez) {
    return {
      label: `Escassez ${f.Escassez}`,
      toneClass: "border-amber-500/35 bg-amber-500/12 text-amber-200",
    };
  }

  if (f["Risco à Máscara"]) {
    const risk = f["Risco à Máscara"];
    const tone =
      risk === "Alerta da SI"
        ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
        : risk === "Atenção Policial"
          ? "border-amber-400/40 bg-amber-400/12 text-amber-200"
          : "border-white/15 bg-white/5 text-[var(--text-secondary)]";
    return { label: risk, toneClass: tone };
  }

  if (f["Custo de recurso"]) {
    return {
      label: f["Custo de recurso"],
      toneClass: "border-white/15 bg-white/5 text-[var(--text-secondary)]",
    };
  }

  if (f.Classe) {
    return {
      label: f.Classe,
      toneClass: "border-white/15 bg-white/5 text-[var(--text-secondary)]",
    };
  }

  return null;
}

interface MetricCell {
  label: string;
  value: string;
  sub?: string;
}

function getFourMetrics(item: CompendiumItem): [MetricCell, MetricCell, MetricCell, MetricCell] {
  const stats = gearStats(item);
  const f = item.equipamento?.campos ?? {};
  const w = item.arma;
  const kind = gearKind(item);

  // Cell 1: Dano / Proteção / Efeito
  let cell1: MetricCell = { label: "Tipo", value: f.Classe || kind || "Item" };
  if (w) {
    const dmg =
      item.sistema === "vtm_v5"
        ? `+${w.danoBase}`
        : item.sistema === "vtm_v20"
          ? `${w.somaForca ? "FOR+" : ""}${w.danoBase}d10`
          : item.sistema === "assimilacao"
            ? String(w.danoBase)
            : `${stats.formula}${f["Munição equipada"] === "Explosiva" ? "+2d6" : ""}${
                item.sistema === "ordem_paranormal" && w.somaForca ? "+FOR" : ""
              }`;
    cell1 = {
      label: item.sistema === "vtm_v5" ? "Mod. Dano" : "Dano",
      value: f["Efeito no conflito"] ? "Especial" : dmg || "—",
      sub: w.tipoDano || undefined,
    };
  } else if (kind === "Proteção") {
    if (stats.defense > 0) {
      cell1 = { label: "Defesa", value: `+${stats.defense}` };
    } else if (f.Armadura) {
      cell1 = { label: "Armadura", value: f.Armadura, sub: "Agrav. → Sup." };
    } else if (f.Absorção) {
      cell1 = { label: "Absorção", value: `+${f.Absorção}` };
    }
  } else if (f.Quantidade || f.Cargas) {
    cell1 = {
      label: f.Cargas ? "Cargas" : "Qtd.",
      value: f.Cargas || f.Quantidade || "1",
    };
  }

  // Cell 2: Crítico / Dificuldade / Durabilidade / Ataque
  let cell2: MetricCell = { label: "Detalhe", value: "—" };
  if (w && item.sistema === "ordem_paranormal") {
    cell2 = {
      label: "Crítico",
      value: `${stats.threshold}/×${stats.multiplier}`,
      sub: stats.attack ? `Atq +${stats.attack}` : undefined,
    };
  } else if (w && item.sistema === "beyonders") {
    cell2 = {
      label: "Crítico",
      value: `${item.rolagem.margemCritico}/×${item.rolagem.multiplicadorCritico}`,
      sub: stats.attack ? `Atq +${stats.attack}` : undefined,
    };
  } else if (w && item.sistema === "vtm_v20") {
    cell2 = {
      label: "Dificuldade",
      value: `Dif. ${f.Dificuldade ?? "6"}`,
      sub: f.Cadência ? `Cad. ${f.Cadência}` : undefined,
    };
  } else if (item.sistema === "assimilacao") {
    cell2 = {
      label: "Durabilidade",
      value: f.Durabilidade || "Intacto",
      sub: f.Características || undefined,
    };
  } else if (item.sistema === "vtm_v5") {
    cell2 = {
      label: w ? "Perícia" : "Classe",
      value: w ? item.rolagem.pericia || "Briga" : f.Classe || "Item",
    };
  } else if (stats.attack) {
    cell2 = { label: "Ataque", value: `+${stats.attack}` };
  } else if (f["Nível de acesso"]) {
    cell2 = { label: "Nível Acesso", value: `N.A. ${f["Nível de acesso"]}` };
  }

  // Cell 3: Alcance / Ocultabilidade / Empunhadura
  let cell3: MetricCell = { label: "Alcance", value: item.alcance || "—" };
  if (item.alcance) {
    cell3 = {
      label: "Alcance",
      value: item.alcance,
      sub: f.Empunhadura || f.Ocultabilidade || undefined,
    };
  } else if (f.Ocultabilidade) {
    cell3 = { label: "Ocultab.", value: f.Ocultabilidade };
  } else if (f.Empunhadura) {
    cell3 = { label: "Empunhadura", value: f.Empunhadura };
  } else if (f["Penalidade de Destreza"]) {
    cell3 = { label: "Pen. DES", value: f["Penalidade de Destreza"] };
  }

  // Cell 4: Carga / Espaços / Munição / N.A.
  let cell4: MetricCell = { label: "Carga", value: "—" };
  if (f.Espaços !== undefined && f.Espaços !== "") {
    cell4 = {
      label: "Espaços",
      value: formatSpaces(stats.spaces),
      sub: isFirearmOrRanged(item) && Number(f.Pente) > 0 ? `Pente ${f.Pente}` : undefined,
    };
  } else if (isFirearmOrRanged(item) && Number(f.Pente) > 0) {
    cell4 = { label: "Pente", value: `${f.Pente} mun.` };
  } else if (f["Nível de acesso"]) {
    cell4 = { label: "Acesso", value: `N.A. ${f["Nível de acesso"]}` };
  } else if (f.Espiritualidade) {
    cell4 = { label: "Espirit.", value: f.Espiritualidade };
  } else if (f["Custo de recurso"]) {
    cell4 = { label: "Custo", value: f["Custo de recurso"] };
  }

  return [cell1, cell2, cell3, cell4];
}

export function ArsenalCard({
  item,
  footer,
  extra,
  className,
}: {
  item: CompendiumItem;
  footer?: ReactNode;
  extra?: ReactNode;
  className?: string;
}) {
  const [incoming, setIncoming] = useState(0);
  const f = item.equipamento?.campos ?? {};
  const kind = gearKind(item);
  const armor = Number(f.Armadura ?? 0);
  const converted = convertArmoredDamage(incoming, armor);
  const Icon = getSubtypeIcon(item);
  const badge = getTierBadge(item);
  const metrics = getFourMetrics(item);

  const mods = item.equipamento?.modificacoes ?? [];
  const curses = item.equipamento?.maldicoes ?? [];
  const subtitleParts = [
    f.Proficiência || f.Classe || kind,
    item.livro_fonte,
  ].filter(Boolean);

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 transition-colors hover:border-[var(--accent)]/40",
        className,
      )}
    >
      {/* Faixa 1 — Cabeçalho (1 linha) */}
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--accent)]"
          >
            <Icon size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-sans text-sm font-semibold leading-tight text-[var(--text-primary)]">
              {item.nome || "Sem nome"}
            </h3>
            {subtitleParts.length > 0 && (
              <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {subtitleParts.join(" · ")}
              </p>
            )}
          </div>
        </div>
        {badge && (
          <span
            className={cn(
              "font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              badge.toneClass,
            )}
          >
            {badge.label}
          </span>
        )}
      </div>

      {/* Faixa 2 — Grade de 4 Micro-Métricas */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="min-w-0 rounded-md border border-white/[0.06] bg-[var(--bg-base)]/55 px-2 py-1.5"
          >
            <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {m.label}
            </div>
            <div className="font-mono-num truncate text-xs font-bold text-[var(--text-primary)]">
              {m.value}
            </div>
            {m.sub && (
              <div className="truncate text-[10px] text-[var(--text-secondary)]">
                {m.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Micro-chips de modificações, maldições e tags */}
      {(mods.length > 0 || curses.length > 0 || item.tags.length > 0) && (
        <div className="flex flex-wrap gap-1">
          {mods.map((m) => (
            <span
              key={`mod-${m}`}
              className="rounded border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)]"
            >
              {m}
            </span>
          ))}
          {curses.map((c) => (
            <span
              key={`curse-${c}`}
              className="rounded border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-medium text-rose-200"
            >
              {c}
            </span>
          ))}
          {item.tags.slice(0, 4).map((t) => (
            <span
              key={`tag-${t}`}
              className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Conversor V5 de armadura (quando aplicável) */}
      {item.sistema === "vtm_v5" && kind === "Proteção" && armor > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.06] bg-[var(--bg-base)]/40 px-2.5 py-1.5 text-xs">
          <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            Agravado:
            <input
              className="input-dark font-mono-num h-7 w-12 px-1.5 text-center text-xs [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              type="number"
              min={0}
              value={incoming}
              onChange={(e) => setIncoming(Math.max(0, Number(e.target.value)))}
            />
          </label>
          <span className="font-mono-num text-[11px] text-[var(--text-primary)]">
            {converted.aggravated} agrav. · {converted.superficial} superf.
          </span>
        </div>
      )}

      {extra}

      {/* Faixa 3 — Rodapé de Ações */}
      {footer && (
        <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
          {footer}
        </div>
      )}
    </article>
  );
}
