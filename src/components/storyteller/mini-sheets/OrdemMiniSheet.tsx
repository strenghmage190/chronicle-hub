"use client";

import { ordemEdition, ordemEditions, readOrdemDossier } from "@/components/character/ordemDossierData";
import { vitalRows } from "@/components/devkit/OrdemMeters";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { AlertOctagon, Brain, Dices, Skull, Zap } from "lucide-react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import {
  ORDEM_ATTRIBUTES,
  calcOrdemMaxLoad,
  calcOrdemPdMax,
  calcOrdemUsedLoad,
  getOrdemExposureSteps,
  type OrdemResourceField,
  type OrdemSystemData,
} from "@/lib/systems/ordem";
import type { CharacterData } from "@/lib/v5/types";
import {
  GaugeResourceRow,
  MiniSheetCardShell,
  StatPill,
  StatusBadge,
} from "./MiniSheetPrimitives";

export function OrdemMiniSheet({
  char,
  campaignId,
  ordem,
  onAdjustOrdem,
  onAdjustXp,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  ordem: OrdemSystemData;
  onAdjustOrdem: (field: OrdemResourceField, delta: number) => void;
  onAdjustXp: (delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const edition = ordemEdition(char.systemData?.ordemEdition);
  if (edition !== "arquivo") {
    const { meters, peLimit, pdLimit } = readOrdemDossier(char, edition);
    return <MiniSheetCardShell character={char} campaignId={campaignId}
      accentBarClass="from-[var(--accent)] via-[var(--accent-muted)]/60 to-transparent"
      subtitle={[ordemEditions[edition], meters.identity.role, char.playerName].filter(Boolean).join(" · ")}
      badges={<StatusBadge tone="info">{edition === "vigilia" ? "Nível " + meters.level : "NEX " + meters.nex + "%"}</StatusBadge>}
      onWhisper={onWhisper} onSecret={onSecret} onAdjustXp={onAdjustXp}>
      {vitalRows(meters, edition, peLimit, pdLimit).map(row =>
        <GaugeResourceRow key={row.id} label={row.unit} current={row.value} max={row.max} sublabel={row.status}
          icon={<TrackerSymbol kind={row.id === "pv" ? "ordem-pv" : row.id === "san" ? "ordem-san" : "ordem-pe"} />}
          color={row.id === "pv" ? "rose" : "amber"} onDelta={delta => onAdjustOrdem(row.id, delta)} />)}
    </MiniSheetCardShell>;
  }
  const pePerTurn =
    ordem.classe === "Sobrevivente"
      ? (ordem.survivorStage ?? 1)
      : getOrdemExposureSteps(ordem.nex);
  const usePd = Boolean(ordem.optionalRules?.determinationPoints);
  const pdMax = ordem.pdMax ?? calcOrdemPdMax(ordem.classe, ordem.nex, ordem.attributes.pre, ordem.survivorStage ?? 1);
  const pdCurrent = ordem.pdCurrent ?? pdMax;
  const isDying = ordem.pvCurrent <= 0;
  const isBloodied = !isDying && ordem.pvCurrent <= Math.floor(ordem.pvMax / 2);
  const isInsane = usePd ? pdCurrent <= 0 : ordem.sanCurrent <= 0;
  const isShaken = !isInsane && (usePd ? pdCurrent <= Math.floor(pdMax / 2) : ordem.sanCurrent <= Math.floor(ordem.sanMax / 2));
  const usedLoad = calcOrdemUsedLoad(ordem.ordemInventory);
  const maxLoad = calcOrdemMaxLoad(ordem.attributes.for, ordem.maxLoadOverride);
  const knownElements = Array.from(
    new Set(
      ordem.rituals
        .map((r) => r.element)
        .filter((el) => el && el !== "Nenhum")
    )
  );

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-[var(--accent)] via-[var(--accent-muted)]/60 to-transparent"
      cardClassName="ring-1 ring-inset ring-[var(--border)]"
      cornerBrackets
      alertClassName={
        isDying || isInsane ? "border-rose-500/65" : undefined
      }
      subtitle={
        <span className="truncate">
          {ordem.classe}
          {ordem.trilha ? ` · ${ordem.trilha}` : ""} · {char.playerName || "Sem jogador"}
        </span>
      }
      badges={
        <>
          <StatusBadge tone="info">
            {ordem.classe === "Sobrevivente" ? `Estágio ${ordem.survivorStage ?? 1}` : `NEX ${ordem.nex}%`}
          </StatusBadge>
          {isDying ? (
            <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
              Morrendo
            </StatusBadge>
          ) : isBloodied ? (
            <StatusBadge tone="warn">Machucado</StatusBadge>
          ) : null}
          {isInsane ? (
            <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
              Enlouquecendo
            </StatusBadge>
          ) : isShaken ? (
            <StatusBadge tone="warn">Perturbado</StatusBadge>
          ) : null}
          {knownElements.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-black/45 px-2 py-0.5">
              {knownElements.map((el) => (
                <OrdemElementSymbol key={el} element={el} size="sm" className="h-3.5 w-3.5" />
              ))}
            </span>
          ) : null}
        </>
      }
      statStrip={
        <div className="grid grid-cols-[repeat(auto-fit,minmax(92px,1fr))] gap-1.5">
          <StatPill label="DEF" value={ordem.defense} tone="accent" />
          <StatPill label="DESL" value={ordem.movement || "9m"} />
          <StatPill label="PE/Tr" value={pePerTurn} tone="accent" />
          <StatPill label="Carga" value={`${usedLoad}/${maxLoad}`} />
        </div>
      }
      quickPeek={
        <>
          <div className="grid grid-cols-5 gap-1">
            {ORDEM_ATTRIBUTES.map((attr) => (
              <div
                key={attr.key}
                className="rounded-lg border border-white/[0.06] bg-black/50 py-1 text-center"
              >
                <p className="text-[9px] uppercase text-[var(--text-muted)]">{attr.short}</p>
                <p className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                  {ordem.attributes[attr.key] ?? 0}
                </p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            <span className="text-[var(--text-muted)]">Patente:</span> {ordem.patente}
            {ordem.origem ? ` · Origem: ${ordem.origem}` : ""}
          </p>
          {ordem.rituals.length > 0 ? (
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Rituais ({ordem.rituals.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {ordem.rituals.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center gap-1 rounded-md border border-cyan-500/25 bg-cyan-950/35 px-2 py-0.5 text-[11px] text-cyan-100"
                  >
                    <OrdemElementSymbol element={r.element} size="sm" className="h-3.5 w-3.5" />
                    {r.name} · {r.costPe} PE
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {ordem.abilities.length > 0 ? (
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Habilidades ({ordem.abilities.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {ordem.abilities.map((ab) => (
                  <span
                    key={ab.id}
                    className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                  >
                    {ab.name}
                    {ab.costPe ? ` (${ab.costPe})` : ""}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </>
      }
      onWhisper={onWhisper}
      onSecret={onSecret}
      onAdjustXp={onAdjustXp}
    >
      <div className="space-y-1.5 rounded-xl border border-white/[0.07] bg-black/35 p-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            title="Teste de Sanidade · Vontade"
            className="btn-ghost-glass inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-amber-100/90"
            onClick={() =>
              requestDiceRoll({
                label: "Teste de Sanidade · Vontade",
                characterId: char.id,
                characterName: char.name,
                attributeKey: "pre",
                skillKey: "Vontade",
                ordemAttr: ordem.attributes.pre,
                ordemBonus: ordem.skills.Vontade ?? 0,
              })
            }
          >
            <Dices className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
            <span className="truncate">Sanidade</span>
          </button>
          <button
            type="button"
            title="Custo do Paranormal · Ocultismo (DT 20+PE)"
            className="btn-ghost-glass inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-cyan-100/90"
            onClick={() =>
              requestDiceRoll({
                label: "Custo do Paranormal · Ocultismo (DT 20+PE)",
                characterId: char.id,
                characterName: char.name,
                attributeKey: "int",
                skillKey: "Ocultismo",
                ordemAttr: ordem.attributes.int,
                ordemBonus: ordem.skills.Ocultismo ?? 0,
              })
            }
          >
            <Dices className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span className="truncate">Paranormal</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
          <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/45 p-0.5">
            <span className="inline-flex items-center gap-1 px-1.5 text-[11px] text-[var(--text-muted)]">
              <Brain className="h-3 w-3 text-amber-300/80" />
              Mental
            </span>
            {[1, 2].map((cost) => (
              <button
                key={cost}
                type="button"
                title={`Aplicar ${cost} de dano mental`}
                disabled={(usePd ? pdCurrent : ordem.sanCurrent) <= 0}
                onClick={() => onAdjustOrdem(usePd ? "pd" : "san", -cost)}
                className="btn-ghost-glass font-mono-num min-h-7 rounded-md px-2 text-[11px] font-semibold disabled:opacity-35"
              >
                −{cost}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isDying}
              onClick={() => onAdjustOrdem("pv", -ordem.pvCurrent)}
              className="btn-danger inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium disabled:opacity-35"
            >
              <Skull className="h-3 w-3 shrink-0" />
              Morrendo
            </button>
            <button
              type="button"
              disabled={isInsane}
              onClick={() =>
                onAdjustOrdem(usePd ? "pd" : "san", -(usePd ? pdCurrent : ordem.sanCurrent))
              }
              className="btn-ghost-glass inline-flex min-h-8 items-center gap-1 rounded-lg border-purple-500/35 bg-purple-950/35 px-2.5 text-[11px] font-medium text-purple-200 hover:border-purple-400/60 disabled:opacity-35"
            >
              <Zap className="h-3 w-3 shrink-0 text-purple-300" />
              Enlouquecendo
            </button>
          </div>
        </div>
      </div>
      <GaugeResourceRow
        label="PV"
        icon={<TrackerSymbol kind="ordem-pv" className="h-3.5 w-3.5" />}
        current={ordem.pvCurrent}
        max={ordem.pvMax}
        color="rose"
        step5
        statusTag={
          isDying
            ? { text: "Morrendo", tone: "danger" }
            : isBloodied
              ? { text: "Machucado", tone: "warn" }
              : undefined
        }
        onDelta={(d) => onAdjustOrdem("pv", d)}
      />

      {usePd ? (
        <GaugeResourceRow
          label="PD"
          icon={<TrackerSymbol kind="ordem-pe" className="h-3.5 w-3.5" />}
          current={pdCurrent}
          max={pdMax}
          color="amber"
          step5={pdMax >= 15}
          sublabel={`Limite ${pePerTurn} PD/turno`}
          statusTag={
            isInsane
              ? { text: "Enlouquecendo", tone: "danger" }
              : isShaken
                ? { text: "Perturbado", tone: "warn" }
                : undefined
          }
          onDelta={(d) => onAdjustOrdem("pd", d)}
        />
      ) : (
        <>
          <GaugeResourceRow
            label="Sanidade"
            icon={<TrackerSymbol kind="ordem-san" className="h-3.5 w-3.5" />}
            current={ordem.sanCurrent}
            max={ordem.sanMax}
            color="amber"
            step5
            statusTag={
              isInsane
                ? { text: "Enlouquecendo", tone: "danger" }
                : isShaken
                  ? { text: "Perturbado", tone: "warn" }
                  : undefined
            }
            onDelta={(d) => onAdjustOrdem("san", d)}
          />

          <GaugeResourceRow
            label="PE"
            icon={<TrackerSymbol kind="ordem-pe" className="h-3.5 w-3.5" />}
            current={ordem.peCurrent}
            max={ordem.peMax}
            color="amber"
            step5={ordem.peMax >= 15}
            sublabel={`Limite ${pePerTurn} PE/turno`}
            onDelta={(d) => onAdjustOrdem("pe", d)}
          />
        </>
      )}
    </MiniSheetCardShell>
  );
}
