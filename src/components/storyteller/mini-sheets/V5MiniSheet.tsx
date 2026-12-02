"use client";

import { AlertOctagon, Droplet, Flame, Heart, Minus, Plus, Shield } from "lucide-react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { cn } from "@/lib/utils";
import { isTrackerImpaired } from "@/lib/v5/rules";
import type { CharacterData, TrackerField } from "@/lib/v5/types";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { MiniSheetCardShell, StatPill, StatusBadge } from "./MiniSheetPrimitives";

function renderBoxTrack(
  max: number,
  superficial: number,
  aggravated: number,
  aggTone: "rose" | "violet"
) {
  const safeMax = Math.max(1, max);
  const aggCount = Math.min(safeMax, Math.max(0, aggravated));
  const supCount = Math.min(Math.max(0, safeMax - aggCount), Math.max(0, superficial));

  return (
    <div className="flex flex-wrap gap-1" aria-hidden="true">
      {Array.from({ length: safeMax }, (_, i) => {
        if (i < aggCount) {
          return (
            <span
              key={i}
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded border text-[10px] font-bold leading-none",
                aggTone === "rose"
                  ? "border-rose-500/70 bg-rose-900/75 text-rose-100"
                  : "border-violet-500/70 bg-violet-900/75 text-violet-100"
              )}
            >
              ✕
            </span>
          );
        }
        if (i < aggCount + supCount) {
          return (
            <span
              key={i}
              className="flex h-4 w-4 items-center justify-center rounded border border-amber-500/60 bg-amber-950/75 text-[10px] font-bold leading-none text-amber-200"
            >
              /
            </span>
          );
        }
        return (
          <span
            key={i}
            className="h-4 w-4 rounded border border-white/15 bg-black/50"
          />
        );
      })}
    </div>
  );
}

export function V5MiniSheet({
  char,
  campaignId,
  damageMode,
  onSetMode,
  onAdjustV5,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  damageMode: { health: "superficial" | "aggravated"; willpower: "superficial" | "aggravated" };
  onSetMode: (tracker: "health" | "willpower", kind: "superficial" | "aggravated") => void;
  onAdjustV5: (field: TrackerField, delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const healthLeft = Math.max(
    0,
    char.healthMax - char.healthSuperficial - char.healthAggravated
  );
  const wpLeft = Math.max(
    0,
    char.willpowerMax - char.willpowerSuperficial - char.willpowerAggravated
  );
  const inTorpor = char.healthAggravated >= char.healthMax;
  const impaired =
    !inTorpor &&
    (isTrackerImpaired(char.healthSuperficial, char.healthAggravated, char.healthMax) ||
      isTrackerImpaired(char.willpowerSuperficial, char.willpowerAggravated, char.willpowerMax));

  const hasBadges =
    char.hunger >= 4 || inTorpor || impaired || char.stains > 0;

  const hasPeekData =
    char.disciplines.length > 0 || Boolean(char.ambition) || Boolean(char.desire);

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-rose-600/85 via-red-500/45 to-transparent"
      alertClassName={
        char.hunger >= 5 ? "animate-hunger-pulse border-red-600" : undefined
      }
      subtitle={
        <>
          <WodSymbol
            src={getClanSymbolSrc(char.clan)}
            alt={char.clan}
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]"
          />
          <span className="truncate">
            {char.clan} · {char.generation}ª Ger. · {char.playerName || "Sem jogador"}
          </span>
        </>
      }
      badges={
        hasBadges ? (
          <>
            {char.hunger >= 5 ? (
              <StatusBadge tone="danger" icon={<Flame className="h-2.5 w-2.5 text-rose-400" />}>
                Fome 5
              </StatusBadge>
            ) : char.hunger === 4 ? (
              <StatusBadge tone="warn" icon={<Flame className="h-2.5 w-2.5 text-amber-400" />}>
                Fome 4
              </StatusBadge>
            ) : null}
            {inTorpor ? (
              <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
                Torpor
              </StatusBadge>
            ) : impaired ? (
              <StatusBadge tone="warn" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
                Debilitado
              </StatusBadge>
            ) : null}
            {char.stains > 0 ? (
              <StatusBadge tone="info">
                {char.stains} {char.stains === 1 ? "Mácula" : "Máculas"}
              </StatusBadge>
            ) : null}
          </>
        ) : null
      }
      statStrip={
        <div className={cn("grid gap-1.5", char.predatorType ? "grid-cols-3" : "grid-cols-2")}>
          <StatPill label="Pot. Sangue" value={char.bloodPotency} tone="rose" />
          <StatPill label="Humanidade" value={`${char.humanity}/10`} tone="amber" />
          {char.predatorType ? (
            <StatPill label="Predador" value={char.predatorType} />
          ) : null}
        </div>
      }
      quickPeek={
        hasPeekData ? (
          <>
            {char.disciplines.length > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Disciplinas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {char.disciplines.map((d) => (
                    <span
                      key={d.id}
                      className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
                    >
                      {d.name}{" "}
                      <span className="font-mono-num font-semibold text-rose-300">
                        {d.level}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {char.ambition || char.desire ? (
              <div className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                {char.ambition ? (
                  <p>
                    <span className="text-[var(--text-muted)]">Ambição:</span> {char.ambition}
                  </p>
                ) : null}
                {char.desire ? (
                  <p>
                    <span className="text-[var(--text-muted)]">Desejo:</span> {char.desire}
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        ) : undefined
      }
      onWhisper={onWhisper}
      onSecret={onSecret}
      onAdjustXp={(d) => onAdjustV5("xp", d)}
    >
      {/* Fome (pips clicáveis 0–5) */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-rose-300">
            <Droplet className="h-3.5 w-3.5" />
            Fome{" "}
            <span className="font-mono-num text-[var(--text-primary)]">
              {char.hunger}
              <span className="text-[var(--text-muted)]">/5</span>
            </span>
          </p>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((level) => {
              const filled = char.hunger >= level;
              const target = char.hunger === level ? level - 1 : level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onAdjustV5("hunger", target - char.hunger)}
                  aria-label={`Definir Fome para ${target}`}
                  className={cn(
                    "h-5 w-5 rotate-45 rounded-[3px] border transition active:scale-90",
                    filled
                      ? "border-rose-400 bg-rose-600 shadow-[0_0_8px_rgba(225,29,72,0.5)]"
                      : "border-white/20 bg-black/60 hover:border-rose-400/50"
                  )}
                />
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onAdjustV5("hunger", -1)}
            disabled={char.hunger <= 0}
            aria-label="Reduzir Fome"
            className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg active:scale-95 disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAdjustV5("hunger", 1)}
            disabled={char.hunger >= 5}
            aria-label="Aumentar Fome"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/50 bg-rose-900/70 text-white transition hover:bg-rose-800 active:scale-95 disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Vitalidade */}
      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Vitalidade{" "}
            <span className="font-mono-num text-[var(--text-muted)]">
              ({healthLeft}/{char.healthMax})
            </span>
          </p>
          <div className="flex rounded-lg border border-white/[0.08] bg-black/50 p-0.5 text-[10px] font-semibold">
            <button
              type="button"
              onClick={() => onSetMode("health", "superficial")}
              className={cn(
                "rounded-md px-2 py-0.5",
                damageMode.health === "superficial"
                  ? "bg-amber-950/90 text-amber-200"
                  : "text-[var(--text-muted)]"
              )}
            >
              Sup /
            </button>
            <button
              type="button"
              onClick={() => onSetMode("health", "aggravated")}
              className={cn(
                "rounded-md px-2 py-0.5",
                damageMode.health === "aggravated"
                  ? "bg-rose-800 text-white"
                  : "text-[var(--text-muted)]"
              )}
            >
              Agr X
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {renderBoxTrack(
            char.healthMax,
            char.healthSuperficial,
            char.healthAggravated,
            "rose"
          )}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onAdjustV5(
                  damageMode.health === "superficial"
                    ? "health_superficial"
                    : "health_aggravated",
                  1
                )
              }
              className="flex h-8 items-center justify-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/70"
            >
              <Minus className="h-3 w-3" /> Dano
            </button>
            <button
              type="button"
              onClick={() =>
                onAdjustV5(
                  damageMode.health === "superficial"
                    ? "health_superficial"
                    : "health_aggravated",
                  -1
                )
              }
              className="btn-ghost-glass flex h-8 items-center justify-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-emerald-300"
            >
              <Plus className="h-3 w-3" /> Curar
            </button>
          </div>
        </div>
      </div>

      {/* Força de Vontade */}
      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Shield className="h-3.5 w-3.5 text-violet-400" />
            Força de Vontade{" "}
            <span className="font-mono-num text-[var(--text-muted)]">
              ({wpLeft}/{char.willpowerMax})
            </span>
          </p>
          <div className="flex rounded-lg border border-white/[0.08] bg-black/50 p-0.5 text-[10px] font-semibold">
            <button
              type="button"
              onClick={() => onSetMode("willpower", "superficial")}
              className={cn(
                "rounded-md px-2 py-0.5",
                damageMode.willpower === "superficial"
                  ? "bg-amber-950/90 text-amber-200"
                  : "text-[var(--text-muted)]"
              )}
            >
              Sup /
            </button>
            <button
              type="button"
              onClick={() => onSetMode("willpower", "aggravated")}
              className={cn(
                "rounded-md px-2 py-0.5",
                damageMode.willpower === "aggravated"
                  ? "bg-violet-800 text-white"
                  : "text-[var(--text-muted)]"
              )}
            >
              Agr X
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {renderBoxTrack(
            char.willpowerMax,
            char.willpowerSuperficial,
            char.willpowerAggravated,
            "violet"
          )}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onAdjustV5(
                  damageMode.willpower === "superficial"
                    ? "willpower_superficial"
                    : "willpower_aggravated",
                  1
                )
              }
              className="flex h-8 items-center justify-center gap-1 rounded-lg border border-violet-500/40 bg-violet-950/60 px-2.5 text-[11px] font-semibold text-violet-200 hover:bg-violet-900/70"
            >
              <Minus className="h-3 w-3" /> Gastar
            </button>
            <button
              type="button"
              onClick={() =>
                onAdjustV5(
                  damageMode.willpower === "superficial"
                    ? "willpower_superficial"
                    : "willpower_aggravated",
                  -1
                )
              }
              className="btn-ghost-glass flex h-8 items-center justify-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-emerald-300"
            >
              <Plus className="h-3 w-3" /> Recup.
            </button>
          </div>
        </div>
      </div>

      {/* Humanidade & Máculas */}
      <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => {
              const isHumanity = i < char.humanity;
              const isStain = !isHumanity && i >= 10 - char.stains;
              return (
                <span
                  key={i}
                  className={cn(
                    "flex h-3.5 w-3.5 items-center justify-center rounded-sm border text-[9px] font-bold leading-none",
                    isHumanity
                      ? "border-amber-400/70 bg-amber-500/40 text-amber-100"
                      : isStain
                        ? "border-violet-400/70 bg-violet-950/80 text-violet-200"
                        : "border-white/15 bg-black/50"
                  )}
                >
                  {isStain ? "/" : ""}
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Hum.</span>
            <button
              type="button"
              onClick={() => onAdjustV5("humanity", -1)}
              disabled={char.humanity <= 0}
              aria-label="Reduzir Humanidade"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded disabled:opacity-35"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustV5("humanity", 1)}
              disabled={char.humanity >= 10}
              aria-label="Aumentar Humanidade"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded text-amber-300 disabled:opacity-35"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Máculas</span>
            <button
              type="button"
              onClick={() => onAdjustV5("stains", -1)}
              disabled={char.stains <= 0}
              aria-label="Reduzir Máculas"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded disabled:opacity-35"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustV5("stains", 1)}
              disabled={char.stains >= Math.max(0, 10 - char.humanity)}
              aria-label="Adicionar Mácula"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded text-violet-300 disabled:opacity-35"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </MiniSheetCardShell>
  );
}
