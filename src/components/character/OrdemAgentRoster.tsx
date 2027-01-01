"use client";

import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Heart,
  Plus,
  Search,
  User,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { ordemAgent } from "./ordemAgent";
import { memo, useMemo, useState } from "react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import {
  getOrdemAffinityKey,
} from "./ordemSheetHelpers";
import "./ordem-roster.css";

interface OrdemAgentRosterProps {
  campaignId: string;
  uid?: string;
  master: boolean;
  characters: CharacterData[];
  loading: boolean;
  create: () => void;
  pending: boolean;
  download: () => void;
  exporting: boolean;
}

function VitalMiniBar({
  label,
  current,
  max,
  fillClass,
  icon,
}: {
  label: string;
  current: number;
  max: number;
  fillClass: string;
  icon: React.ReactNode;
}) {
  const safeMax = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, Math.round((current / safeMax) * 100)));

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-1 text-xs">
        <span className="ordem-typewriter inline-flex items-center gap-1 font-bold text-[var(--text-secondary)]">
          {icon}
          {label}
        </span>
        <span className="font-mono-num font-bold text-[var(--text-primary)]">
          {current}/{max}
        </span>
      </div>
      <div
        className="chronicle-progress h-1.5 w-full overflow-hidden rounded-[1px] bg-black/45"
        role="progressbar"
        data-vital={label}
        aria-label={label}
        aria-valuenow={Math.max(0, current)}
        aria-valuemin={0}
        aria-valuemax={safeMax}
      >
        <div
          className={cn("h-full transition-[width] duration-200", fillClass)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function OrdemAgentRoster({
  campaignId,
  uid,
  master,
  characters,
  loading,
  create,
  pending,
  download,
  exporting,
}: OrdemAgentRosterProps) {
  const [query, setQuery] = useState("");
  const hasOwned = Boolean(uid && characters.some((c) => c.userId === uid));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((char) => {
      const ordem = ordemAgent(char);
      return (
        char.name.toLowerCase().includes(q) ||
        ordem.title.toLowerCase().includes(q) ||
        ordem.trail.toLowerCase().includes(q) ||
        ordem.origin.toLowerCase().includes(q) ||
        ordem.rank.toLowerCase().includes(q) ||
        (char.playerName ?? "").toLowerCase().includes(q)
      );
    });
  }, [characters, query]);

  return (
    <div className="ordem-roster-root mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      {/* Cabeçalho Tático do Arquivo */}
      <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="ordem-typewriter text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
            ORDO REALITAS // ARQUIVO DE AGENTES
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {master ? "Fichas da Mesa" : "Arquivo de Dossiês"}
            </h1>
            {!loading ? (
              <span className="font-mono-num rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
                {characters.length}{" "}
                {characters.length === 1 ? "agente" : "agentes"}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Consulte os recursos de cada agente ou abra o dossiê completo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar agente, classe, trilha, origem ou vocação"
              placeholder="Buscar no arquivo…"
              className="min-h-11 w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] py-2 pr-3 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          {hasOwned ? (
            <button
              type="button"
              disabled={exporting}
              onClick={download}
              className="btn-ghost-glass ordem-roster-btn min-h-11 px-3.5 text-xs font-semibold"
            >
              {exporting ? "Exportando…" : "Exportar fichas"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={create}
            disabled={pending}
            className="btn-accent ordem-roster-btn inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-bold"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            {pending ? "Abrindo…" : "Recrutar Agente"}
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      {loading ? (
        <div
          role="status"
          aria-label="Carregando dossiês da Ordem"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="rounded-[2px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70 p-10 text-center">
          <Users
            className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]"
            strokeWidth={1.5}
          />
          <h2 className="ordem-typewriter text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            [NENHUM AGENTE REGISTRADO]
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-[var(--text-secondary)]">
            Recrute o primeiro agente da Ordo Realitas para gerar sua credencial e sincronizar a ficha com a mesa.
          </p>
          <button
            type="button"
            onClick={create}
            disabled={pending}
            className="btn-accent ordem-roster-btn mt-5 inline-flex min-h-11 items-center gap-2 px-4 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            {pending ? "Abrindo…" : "Recrutar Agente"}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)]/70 p-8 text-center">
          <p className="ordem-typewriter text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Nenhum dossiê corresponde a &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="ordem-roster-btn mt-3 border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            Limpar busca
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((char, idx) => (
            <AgentCard key={char.id} char={char} idx={idx} campaignId={campaignId} isMine={Boolean(uid && uid === char.userId)} />
          ))}
        </div>
      )}
    </div>
  );
}

const AgentCard = memo(function AgentCard({ char, idx, campaignId, isMine }: {
  char: CharacterData;
  idx: number;
  campaignId: string;
  isMine: boolean;
}) {
  const ordem = ordemAgent(char);
  const affinityKey = ordem.affinity ? getOrdemAffinityKey(ordem.affinity) : undefined;
  const docCode = ordem.protocol || `#${String(idx + 1).padStart(2, "0")}`;

  return (
    <Link
      href={`/c/${campaignId}/characters/${char.id}`}
      data-affinity={affinityKey}
      data-ordem-edition={ordem.edition}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--spot-x",
          `${e.clientX - rect.left}px`
        );
        e.currentTarget.style.setProperty(
          "--spot-y",
          `${e.clientY - rect.top}px`
        );
      }}
      className="ordem-dossier-card group flex min-w-0 flex-col justify-between p-4 shadow-lg"
    >
      <div className="space-y-3">
        {/* Topo: Protocolo + Patente + Afinidade */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-dashed border-[var(--border)] pb-2">
          <span className="ordem-typewriter text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            DOC {docCode}
          </span>
          <div className="flex flex-wrap items-center gap-1">
            <span className="ordem-typewriter rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] font-bold uppercase text-[var(--text-secondary)]">
              {ordem.rank}
            </span>
            {affinityKey && ordem.affinity ? (
              <span className="ordem-typewriter inline-flex items-center gap-1 rounded-[2px] border border-[var(--card-accent)]/50 bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] font-bold uppercase text-[var(--text-primary)]">
                <OrdemElementSymbol
                  element={ordem.affinity}
                  size="sm"
                  className="h-3 w-3"
                />
                {ordem.affinity}
              </span>
            ) : null}
            {isMine ? (
              <span className="rounded-[2px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--text-primary)]">
                Sua
              </span>
            ) : null}
          </div>
        </div>

        {/* Identidade: Foto 3x4 + Clipe + Dados */}
        <div className="flex items-start gap-3.5 pt-0.5">
          <div className="ordem-roster-photo aspect-[3/4] w-16 shrink-0">
            <span className="ordem-roster-clip" aria-hidden="true" />
            {ordem.photo ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={ordem.photo}
                alt={char.name}
                className="h-full w-full rounded-[1px] object-cover"
              />
            ) : (
              <div className="ordem-typewriter flex h-full w-full items-center justify-center bg-gradient-to-br from-[#23201b] to-[#111114] text-xl font-bold text-[var(--accent)]">
                {char.name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="ordem-typewriter truncate text-base font-bold text-[var(--text-primary)]">
              {char.name}
            </h2>
            <p className="font-mono-num truncate text-xs font-semibold text-[var(--accent)]">
              {ordem.identity}
            </p>
            <p className="truncate text-[11px] text-[var(--text-secondary)]">
              {ordem.edition === "vigilia" ? "Vocação" : "Origem"} · {ordem.origin || "Não definida"}
            </p>
            <p className="flex items-center gap-1 truncate text-[11px] text-[var(--text-muted)]">
              <User className="h-3 w-3 shrink-0" />
              {char.playerName || "Sem jogador"}
            </p>
          </div>
        </div>

        {ordem.rows.some(row => row.status) && (
          <div className="flex flex-wrap gap-1.5">
            {ordem.rows.map(row => row.status && (
              <span key={row.id} className="ordem-typewriter inline-flex items-center gap-1 border border-current px-1.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                <AlertTriangle className="size-3 shrink-0" />{row.status}
              </span>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/70 p-2.5">
          {ordem.rows.map(({ id, unit, value, max }) => {
            const Icon = id === "pv" ? Heart : id === "san" ? Brain : Zap;
            return <div key={id} className={id === "pv" || id === "pd" ? "col-span-2" : undefined}>
              <VitalMiniBar label={unit} current={value} max={max}
                fillClass={id === "pv" ? "bg-[#dc2626]" : id === "san" ? "bg-[#818cf8]" : "bg-[#d4af37]"}
                icon={<Icon className="size-3" />} />
            </div>;
          })}
        </div>
      </div>

      {/* Rodapé: Código de Barras + Ação */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-dashed border-[var(--border)] pt-2.5">
        <span className="ordem-roster-barcode" aria-hidden="true" />
        <span className="ordem-typewriter inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-muted)] group-hover:text-[var(--text-primary)]">
          Abrir dossiê <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
});
