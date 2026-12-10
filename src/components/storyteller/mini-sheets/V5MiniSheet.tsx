"use client";

import { characterWeb, threads } from "@/lib/v5/bloodWeb";
import { AlertOctagon, Dices, Droplet, Flame, Heart, Minus, Plus, Shield } from "lucide-react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { cn } from "@/lib/utils";
import { isTrackerImpaired } from "@/lib/v5/rules";
import type { CharacterData, TrackerField } from "@/lib/v5/types";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { MiniSheetCardShell, StatusBadge } from "./MiniSheetPrimitives";

const V5_CLAN_BANE_COMPULSION: Record<string, { bane: string; compulsion: string }> = {
  brujah: {
    bane: "−2 dados em testes para resistir a Frenesi de Fúria (mín. 1 dado).",
    compulsion: "Rebelião: −2 dados até desafiar autoridade ou ordem direta.",
  },
  gangrel: {
    bane: "Ganha traços animais temporários (1 por ponto de Severidade) após Frenesi.",
    compulsion: "Impulsos Ferais: −2 dados em ações não-físicas até agir como predador.",
  },
  malkavian: {
    bane: "Sofre uma Perturbação; quando bestializa/falha, recebe −2 dados em uma categoria.",
    compulsion: "Delírio: −2 dados até convencer alguém de uma visão ou verdade oculta.",
  },
  nosferatu: {
    bane: "Repulsivo (Aparência 0); penalidade igual à Severidade da Perdição em disfarces.",
    compulsion: "Criptofilia: −2 dados até descobrir um segredo que ninguém mais saiba.",
  },
  toreador: {
    bane: "−dados igual à Severidade quando distante ou privado de beleza.",
    compulsion: "Obsessão: −2 dados em tudo que não envolva admirar ou criar beleza.",
  },
  tremere: {
    bane: "Sangue impotente para criar Laços de Sangue; exige mais doses para vincular.",
    compulsion: "Perfeccionismo: −2 dados até repetir uma ação para executá-la perfeitamente.",
  },
  ventrue: {
    bane: "Só se alimenta de um tipo específico de recipiente; outros exigem Força de Vontade.",
    compulsion: "Arrogância: −2 dados até impor sua vontade e fazer alguém obedecer.",
  },
  lasombra: {
    bane: "Reflexo distorcido e falha eletrônica; tecnologia moderna sofre penalidade.",
    compulsion: "Impietade: −2 dados até vencer um obstáculo por qualquer meio, sem escrúpulos.",
  },
  "banu haqim": {
    bane: "Sede de sangue vampírico; beber de Membros exige teste de Frenesi.",
    compulsion: "Julgamento: −2 dados até punir alguém que violou uma regra ou código.",
  },
  hecata: {
    bane: "O Beijo causa dor agonizante em vez de êxtase em mortais.",
    compulsion: "Morbidez: −2 dados até investigar a morte, um cadáver ou o além.",
  },
  ministério: {
    bane: "Sensibilidade à luz intensa: −dados igual à Severidade sob luz forte.",
    compulsion: "Transgressão: −2 dados até corromper alguém ou quebrar um tabu.",
  },
  ravnos: {
    bane: "Dormir no mesmo local por 7 noites seguidas causa dano Agravado.",
    compulsion: "Tentação do Destino: −2 dados até correr um risco desnecessário.",
  },
  salubri: {
    bane: "Terceiro olho sangra ao usar Disciplinas; atrai Membros pela doçura do sangue.",
    compulsion: "Empatia: −2 dados até aliviar o sofrimento alheio.",
  },
  tzimisce: {
    bane: "Deve dormir cercado por terra ou posses de seu domínio sob pena de dano.",
    compulsion: "Cobiça: −2 dados até reivindicar ou proteger algo como sua propriedade.",
  },
  caitiff: {
    bane: "Sem Perdição fixa; XP de Disciplinas custa 6× o nível e sofre estigma social.",
    compulsion: "Sem Compulsão de Clã específica (usa Compulsões gerais da Besta).",
  },
  "sangue-ralo": {
    bane: "Não possui Perdição tradicional; poderes dependem de Alquimia de Sangue-Ralo.",
    compulsion: "Sem Compulsão de Clã específica.",
  },
};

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
  onRouse, onProject, onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  damageMode: { health: "superficial" | "aggravated"; willpower: "superficial" | "aggravated" };
  onSetMode: (tracker: "health" | "willpower", kind: "superficial" | "aggravated") => void;
  onAdjustV5: (field: TrackerField, delta: number) => void;
  onRouse:()=>Promise<void>; onProject:()=>void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const web = characterWeb(char);
  const activeLinks = web.nodes.filter(node => node.name.trim() && node.status !== "dead" && node.status !== "missing");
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

  const clanKey = char.clan.trim().toLowerCase();
  const clanNote = V5_CLAN_BANE_COMPULSION[clanKey];
  const clanSymbolSrc = getClanSymbolSrc(char.clan);

  const hasBadges =
    char.hunger >= 4 || inTorpor || impaired || char.stains > 0;

  const hasPeekData =
    Boolean(clanNote) ||
    char.disciplines.length > 0 ||
    Boolean(char.ambition) ||
    Boolean(char.desire);

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-rose-600/85 via-red-500/45 to-transparent"
      cardClassName="ring-1 ring-inset ring-rose-500/15"
      watermark={
        <WodSymbol
          src={clanSymbolSrc}
          alt=""
          className="h-24 w-24 text-rose-300"
        />
      }
      alertClassName={
        char.hunger >= 5 ? "animate-hunger-pulse border-red-600" : undefined
      }
      extraHeaderActions={
        <button
          type="button"
          onClick={() =>
            requestDiceRoll({
              label: `Teste Secreto · ${char.name}`,
              characterId: char.id,
              characterName: char.name,
              v5Pool: 4,
              v5Hunger: char.hunger,
              v5BloodPotency: char.bloodPotency,
              v5WillpowerAvailable: wpLeft,
            })
          }
          title="Teste Secreto (abrir rolador)"
          aria-label={`Teste secreto para ${char.name}`}
          className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg text-rose-300"
        >
          <Dices className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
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
                Debilitado (−2)
              </StatusBadge>
            ) : null}
            {char.stains > 0 ? (
              <StatusBadge tone="info">
                {char.stains} {char.stains === 1 ? "Mancha" : "Manchas"}
              </StatusBadge>
            ) : null}
          </>
        ) : null
      }
      statStrip={
        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="whitespace-nowrap rounded-md border border-rose-400/25 px-2 py-1 text-rose-200">Potência <b className="font-mono-num">{char.bloodPotency}</b></span>
          <span className="whitespace-nowrap rounded-md border border-amber-400/25 px-2 py-1 text-amber-200">Hum. <b className="font-mono-num">{char.humanity}/10</b></span>
          {char.predatorType && <span className="min-w-0 whitespace-nowrap rounded-md border border-white/15 px-2 py-1" title={char.predatorType}>{char.predatorType.replace(/\s*\([^)]*\)?$/, "")}</span>}
        </div>
      }
      quickPeek={
        hasPeekData ? (
          <>
            {clanNote ? (
              <div className="space-y-1 rounded-lg border border-rose-500/20 bg-rose-950/20 p-2 text-[11px]">
                <p className="text-[var(--text-secondary)]">
                  <span className="font-semibold text-rose-300">Perdição:</span> {clanNote.bane}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <span className="font-semibold text-amber-300">Compulsão:</span>{" "}
                  {clanNote.compulsion}
                </p>
              </div>
            ) : null}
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
      <div className="flex flex-wrap gap-2"><button className="codex-filter" type="button" onClick={()=>void onRouse()}>Forçar Rouse Check</button>
        <button className="codex-filter" type="button" disabled={char.stains>=10-char.humanity} onClick={()=>onAdjustV5("stains",1)}>Causar mancha</button>
        <button className="codex-filter" type="button" onClick={onProject}>Projetar cenário</button></div>
      {/* Fome (gotas clicáveis 0–5 com TrackerSymbol) */}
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
          <div className="flex items-center gap-1">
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
                    "flex h-6 w-6 items-center justify-center rounded-md border transition-colors",
                    filled
                      ? "border-rose-500/50 bg-rose-950/60"
                      : "border-white/10 bg-black/50 hover:border-rose-400/40"
                  )}
                >
                  <TrackerSymbol
                    kind={filled ? "hunger-full" : "hunger-empty"}
                    className="h-4 w-4"
                  />
                </button>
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
            className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAdjustV5("hunger", 1)}
            disabled={char.hunger >= 5}
            aria-label="Aumentar Fome"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/50 bg-rose-900/70 text-white transition-colors hover:bg-rose-800 disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Vitalidade */}
      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Vitalidade{" "}
            <span className="font-mono-num text-[var(--text-muted)]">
              ({healthLeft}/{char.healthMax})
            </span>
          </p>
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.12] bg-black/55 p-0.5 text-[10px] font-semibold">
            <button
              type="button"
              aria-pressed={damageMode.health === "superficial"}
              onClick={() => onSetMode("health", "superficial")}
              className={cn(
                "btn-ghost-glass min-h-8 whitespace-nowrap rounded-md px-2.5",
                damageMode.health === "superficial"
                  ? "bg-amber-950/90 text-amber-200"
                  : "text-[var(--text-muted)]"
              )}
            >
              Sup /
            </button>
            <button
              type="button"
              aria-pressed={damageMode.health === "aggravated"}
              onClick={() => onSetMode("health", "aggravated")}
              className={cn(
                "btn-ghost-glass min-h-8 whitespace-nowrap rounded-md px-2.5",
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Shield className="h-3.5 w-3.5 text-violet-400" />
            Força de Vontade{" "}
            <span className="font-mono-num text-[var(--text-muted)]">
              ({wpLeft}/{char.willpowerMax})
            </span>
          </p>
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.12] bg-black/55 p-0.5 text-[10px] font-semibold">
            <button
              type="button"
              aria-pressed={damageMode.willpower === "superficial"}
              onClick={() => onSetMode("willpower", "superficial")}
              className={cn(
                "btn-ghost-glass min-h-8 whitespace-nowrap rounded-md px-2.5",
                damageMode.willpower === "superficial"
                  ? "bg-amber-950/90 text-amber-200"
                  : "text-[var(--text-muted)]"
              )}
            >
              Sup /
            </button>
            <button
              type="button"
              aria-pressed={damageMode.willpower === "aggravated"}
              onClick={() => onSetMode("willpower", "aggravated")}
              className={cn(
                "btn-ghost-glass min-h-8 whitespace-nowrap rounded-md px-2.5",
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
            <span className="text-[var(--text-muted)]">Manchas</span>
            <button
              type="button"
              onClick={() => onAdjustV5("stains", -1)}
              disabled={char.stains <= 0}
              aria-label="Reduzir Manchas"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded disabled:opacity-35"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustV5("stains", 1)}
              disabled={char.stains >= Math.max(0, 10 - char.humanity)}
              aria-label="Adicionar Mancha"
              className="btn-ghost-glass flex h-6 w-6 items-center justify-center rounded text-violet-300 disabled:opacity-35"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
      <section className="space-y-1.5" aria-label="Teia de Sangue">
        <h3 className="font-display text-xs">Teia de Sangue</h3>
        {activeLinks.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {activeLinks.map(node => (
              <li key={node.id} className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-white/10 bg-black/35 px-2 py-1 text-xs">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full" style={{ background: threads[node.wireType]?.[1] }} />
                <span className="wrap-anywhere">{node.name} · {node.wireLabel}</span>
                {node.status === "threatened" && <span className="text-[10px] text-amber-300">(Ameaçado)</span>}
                {node.status === "betrayed" && <span className="text-[10px] text-violet-300">(Traído)</span>}
              </li>
            ))}
          </ul>
        ) : <p className="text-xs text-[var(--text-secondary)]">Sem vínculos ativos</p>}
      </section>
    </MiniSheetCardShell>
  );
}
