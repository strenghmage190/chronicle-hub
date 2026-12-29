"use client";

import { requestDiceRoll } from "@/lib/dice/dispatch";
import { Asterisk, AlertOctagon, Dices, MessageCircle, Droplet, Heart, Minus, Plus, Shield, Sparkles } from "lucide-react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import {
  V20_CLANS,
  V20_HEALTH_LEVELS,
  getV20GenerationRules,
  getV20WoundPenalty,
  type V20HealthDamage,
  type V20ResourceField,
  type V20SystemData,
} from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import {
  GaugeResourceRow,
  MiniSheetCardShell,
  StatPill,
  StatusBadge,
} from "./MiniSheetPrimitives";

const quickAction = "btn-ghost-glass inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-xs";

function getWorstWoundLabel(boxes: V20HealthDamage[]): string {
  let worstIdx = -1;
  for (let i = 0; i < V20_HEALTH_LEVELS.length; i += 1) {
    if (boxes[i] && boxes[i] !== "none") worstIdx = i;
  }
  return worstIdx >= 0 ? (V20_HEALTH_LEVELS[worstIdx]?.label ?? "Ferido") : "Ileso";
}

export function V20MiniSheet({
  char,
  campaignId,
  v20,
  healthKind,
  onSetHealthKind,
  onAdjustV20,
  onAdjustV20Health,
  onCycleV20Health,
  onAdjustXp,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  v20: V20SystemData;
  healthKind: Exclude<V20HealthDamage, "none">;
  onSetHealthKind: (kind: Exclude<V20HealthDamage, "none">) => void;
  onAdjustV20: (field: V20ResourceField, delta: number) => void;
  onAdjustV20Health: (kind: Exclude<V20HealthDamage, "none">, delta: 1 | -1) => void;
  onCycleV20Health: (boxIndex: number) => void;
  onAdjustXp: (delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const genRules = getV20GenerationRules(char.generation);
  const woundPenalty = getV20WoundPenalty(v20.healthBoxes);
  const worstLabel = getWorstWoundLabel(v20.healthBoxes);
  const lowBlood = v20.bloodPoolCurrent <= 2;
  const clanDef = V20_CLANS.find(
    (c) => c.name.toLowerCase() === char.clan.trim().toLowerCase()
  );
  const weaknessText = v20.weakness || clanDef?.weakness || "";
  const clanSymbolSrc = getClanSymbolSrc(char.clan);

  const hasBadges = woundPenalty === null || woundPenalty < 0 || lowBlood;
  const hasPeek =
    Boolean(weaknessText) ||
    char.disciplines.length > 0 ||
    Boolean(v20.nature) ||
    Boolean(v20.demeanor);

  const card = (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-[var(--accent)] via-[var(--accent-muted)] to-transparent"
      cardClassName="@container ring-1 ring-inset ring-amber-500/15"
      watermark={
        <WodSymbol
          src={clanSymbolSrc}
          alt=""
          className="h-24 w-24 text-amber-300"
        />
      }
      alertClassName={
        woundPenalty === null ? "border-[var(--accent)]" : undefined
      }
      subtitle={
        <>
          <WodSymbol
            src={clanSymbolSrc}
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
            {woundPenalty === null ? (
              <StatusBadge tone="warn" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
                Incapacitado
              </StatusBadge>
            ) : woundPenalty < 0 ? (
              <StatusBadge
                tone="warn"
                icon={<AlertOctagon className="h-2.5 w-2.5" />}
              >
                {worstLabel} ({woundPenalty} {woundPenalty === -1 ? "dado" : "dados"})
              </StatusBadge>
            ) : null}
            {lowBlood ? (
              <StatusBadge tone="warn" icon={<Droplet className="h-2.5 w-2.5" />}>
                Sangue Crítico
              </StatusBadge>
            ) : null}
          </>
        ) : null
      }
      statStrip={
        <div className="grid grid-cols-2 @[21rem]:grid-cols-4 gap-1">
          <StatPill label="Sg/Tr" value={genRules.bloodPerTurn} tone="accent" />
          <StatPill
            label={v20.virtues.conscienceLabel.slice(0, 4)}
            value={v20.virtues.conscience}
          />
          <StatPill
            label={v20.virtues.selfControlLabel.slice(0, 4)}
            value={v20.virtues.selfControl}
          />
          <StatPill label="Cor." value={v20.virtues.courage} />
        </div>
      }
      quickPeek={
        hasPeek ? (
          <>
            {v20.nature || v20.demeanor ? (
              <p className="text-[11px] text-[var(--text-secondary)]">
                {v20.nature ? (
                  <>
                    <span className="text-[var(--text-muted)]">Natureza:</span> {v20.nature}
                  </>
                ) : null}
                {v20.nature && v20.demeanor ? " · " : null}
                {v20.demeanor ? (
                  <>
                    <span className="text-[var(--text-muted)]">Comport.:</span> {v20.demeanor}
                  </>
                ) : null}
              </p>
            ) : null}
            {char.disciplines.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {char.disciplines.map((d) => (
                  <button type="button" key={d.id} className="btn-ghost-glass min-h-11 rounded-md px-2 text-xs"
                    onClick={() => requestDiceRoll({ label: d.name, characterId: char.id, characterName: char.name, v20RollType: "v20_discipline" })}>
                    {d.name}{" "}
                    <span className="font-mono-num font-semibold text-[var(--accent)]">
                      {d.level}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
            {weaknessText ? (
              <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-amber-300">Fraqueza:</span> {weaknessText}
              </p>
            ) : null}
          </>
        ) : undefined
      }
      onSecret={onSecret}
      onAdjustXp={onAdjustXp}
    >
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={quickAction}
          disabled={v20.bloodPoolCurrent < 1}
          onClick={() => onAdjustV20("blood", -1)}
          aria-label="Gastar 1 Sangue"
        >
          <Droplet size={16} aria-hidden className="text-[var(--accent)]" />−1 Sangue
        </button>
        {([["Frenesi", v20.virtues.selfControl], ["Rötschreck", v20.virtues.courage]] as const).map(([test, pool]) => (
          <button key={test} type="button" className={quickAction} aria-label={`Teste de ${test}`}
            onClick={() => requestDiceRoll({
              label: `Teste de ${test}`, characterId: char.id, characterName: char.name,
              v20Pool: pool, v20Diff: 6, v20RollType: "v20_frenzy",
            })}>
            <Dices size={16} aria-hidden /> {test}
          </button>
        ))}
        <button type="button" className={quickAction} onClick={onWhisper} title="Sussurrar" aria-label="Sussurrar">
          <MessageCircle size={16} aria-hidden />
        </button>
      </div>
      <GaugeResourceRow
        label="Reserva de Sangue"
        icon={<Droplet className="h-3.5 w-3.5 text-[var(--accent)]" />}
        current={v20.bloodPoolCurrent}
        max={v20.bloodPoolMax}
        color="accent"
        step5={v20.bloodPoolMax >= 20}
        sublabel={`Máx. ${genRules.bloodPerTurn} por turno`}
        onDelta={(d) => onAdjustV20("blood", d)}
      />

      {/* Vitalidade V20 (7 níveis clicáveis) */}
      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Heart className="h-3.5 w-3.5 text-[var(--accent)]" />
            Vitalidade{" "}
            <span className="font-mono-num text-[var(--text-muted)]">
              ({worstLabel})
            </span>
          </p>
          <div className="flex rounded-lg border border-white/[0.08] bg-black/50 p-0.5 text-[10px] font-semibold">
            {(
              [
                ["bashing", "Cont."],
                ["lethal", "Letal"],
                ["aggravated", "Agr."],
              ] as const
            ).map(([kind, label]) => {
              const active = healthKind === kind;
              return (
                <button
                  key={kind}
                  aria-pressed={active}
                  type="button"
                  onClick={() => onSetHealthKind(kind)}
                  className={cn(
                    "min-h-11 min-w-11 rounded-md px-2 py-0.5",
                    active ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "text-[var(--text-muted)]"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid min-w-0 flex-1 basis-[332px] grid-cols-4 @[388px]:grid-cols-7 gap-1">
            {V20_HEALTH_LEVELS.map((lvl, i) => {
              const dmg = v20.healthBoxes[i] ?? "none";
              const state = { none: "Ileso", bashing: "Contusão", lethal: "Letal", aggravated: "Agravado" }[dmg];
              const lvlDesc = `${lvl.label} (${lvl.penalty ?? "sem ação"}) · ${state}`;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onCycleV20Health(i)}
                  title={`${lvlDesc} — clique para alternar`}
                  aria-label={`Alternar dano em ${lvlDesc}`}
                  className={cn(
                    "flex flex-col gap-1 min-h-11 items-center justify-center rounded border text-sm font-bold leading-none transition-colors hover:border-white/40",
                    dmg === "aggravated"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : dmg === "lethal"
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : dmg === "bashing"
                          ? "border-amber-500/60 bg-amber-950/75 text-amber-200"
                          : "border-white/15 bg-black/50 text-transparent"
                  )}
                >
                  {dmg === "aggravated" ? <Asterisk aria-hidden className="mx-auto size-3"/> : dmg === "lethal" ? "X" : dmg === "bashing" ? "/" : "·"}
                  <span className={cn("font-mono-num text-[10px]", dmg === "none" && "text-[var(--text-secondary)]")}>
                    {lvl.penalty ?? "Incap."}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onAdjustV20Health(healthKind, 1)}
              className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              <Minus className="h-3 w-3" /> Dano
            </button>
            <button
              type="button"
              onClick={() => onAdjustV20Health(healthKind, -1)}
              className="btn-ghost-glass flex min-h-11 items-center justify-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-emerald-300"
            >
              <Plus className="h-3 w-3" /> Curar
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 @[32rem]:grid-cols-2">
        <GaugeResourceRow
          label="FdV Temp."
          icon={<Shield className="h-3.5 w-3.5 text-[var(--accent)]" />}
          current={v20.willpowerTemp}
          max={v20.willpowerPerm}
          color="emerald"
          onDelta={(d) => onAdjustV20("willpowerTemp", d)}
        />
        <GaugeResourceRow
          label={v20.pathName || "Humanidade"}
          icon={<Sparkles className="h-3.5 w-3.5 text-amber-400" />}
          current={v20.pathRating}
          max={10}
          color="amber"
          onDelta={(d) => onAdjustV20("pathRating", d)}
        />
      </div>
    </MiniSheetCardShell>
  );
  return <div id={`v20-${char.id}`} tabIndex={-1} className="v20-mini">{card}</div>;
}
