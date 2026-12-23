import { RollBeacon } from "../RollBridge";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";
import { ResourceFill } from "@/components/ui/ResourceFill";
import { CrystalMeter } from "../beyonders/BeyondersShieldOrnaments";
import { useShieldStats } from "../beyonders/useShieldStats";
import Link from "next/link";
import {
  Activity,
  Brain,
  Dices,
  Droplet,
  Ear,
  ExternalLink,
  Eye,
  Heart,
  Lock,
  Plus,
  UserRound,
} from "lucide-react";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { StatusBadge } from "./MiniSheetPrimitives";
import type { CharacterData } from "@/lib/v5/types";

export function AwardPreview({ campaignId, id }: { campaignId: string; id: string }) {
  const { stats, error } = useShieldStats(campaignId, id);
  if (!stats) return <span>{error ? "Ficha indisponível" : "Carregando…"}</span>;
  return (
    <span>
      <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.values.points}</span> {stats.unit} livres · Digestão <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.digestion}/{stats.target ?? "—"}</span>{" "}
      {stats.digestion >= stats.target && "· Pronto para ascender"}
    </span>
  );
}

const pools = [
  ["vitality", "Vitalidade", Heart, "text-rose-400"],
  ["spirituality", "Espiritualidade", Droplet, "text-sky-400"],
  ["willpower", "Vontade", Brain, "text-amber-200"],
  ["whisperPoints", "Sussurros", Ear, "text-violet-300"],
] as const;

type MiniSheetProps = {
  masked?: boolean;
  character: CharacterData;
  campaignId: string;
  onWhisper: () => void;
  onSecret: () => void;
  onForce?: () => void;
};

export function BeyondersMiniSheet(props: MiniSheetProps) {
  const resources = useShieldStats(props.campaignId, props.character.id);
  return <BeyondersMiniSheetView {...props} {...resources} onRoll={() => requestDiceRoll({
    label: "Teste oculto", characterId: props.character.id, characterName: props.character.name, secret: true,
  })} />;
}

export function BeyondersMiniSheetView({
  masked,
  character,
  campaignId,
  onWhisper,
  onSecret,
  onForce,
  stats,
  adjust,
  error,
  onRoll,
}: MiniSheetProps & Pick<ReturnType<typeof useShieldStats>, "stats" | "adjust" | "error"> & {
  onRoll: () => void;
}) {
  const symbol = getPathwaySymbolSrc(stats?.pathway);
  const card = BEYONDERS_TAROT_DECK.find((c) => c.id === stats?.clubCard);
  const portrait = masked ? null : stats?.avatarUrl || character.avatarUrl;
  return (
    <article tabIndex={-1} className="@container session-type font-sans min-w-0 space-y-1 rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#29252a] via-[#191821] to-[#13141c] p-2.5">
      <RollBeacon pc={character} system="beyonders" />
      <header className="flex items-center gap-2">
        {portrait ? (
          <img src={portrait} alt="" className="size-11 shrink-0 rounded-full border-2 border-double border-amber-200/50 object-cover" />
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-amber-200/40 bg-black/30 text-amber-100"><UserRound size={23}/></span>
        )}
        <div className="min-w-0 flex-1">
          <h3 title={character.name} className="[overflow-wrap:anywhere] font-display tracking-wide text-lg leading-5">
            {character.name}
          </h3>
          <p title={character.playerName} className="[overflow-wrap:anywhere] text-[11px] leading-3 text-zinc-300">
            {character.playerName}
          </p>
        </div>
        {symbol && <img src={symbol} alt={stats?.pathway} title={stats?.pathway} className="size-7 object-contain" />}
        {card && <img src={card.src} alt={card.name} title={card.name} className="h-8 w-5 object-contain" />}
      </header>
      {stats ? (
        <>
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <span className="min-w-0 truncate text-amber-200" title={stats.pathway}>
              {stats.mundane ? "Mundano" : `Seq. ${stats.sequence} · ${stats.pathway || "Sem caminho"}`}
            </span>
            <StatusBadge
              className="shrink-0"
              tone={
                stats.values.vitality === 0 || stats.values.divinity >= 7
                  ? "danger"
                  : stats.values.divinity >= 3
                    ? "warn"
                    : "neutral"
              }
              icon={<Activity size={10} />}
            >
              {stats.values.vitality === 0 ? `Agonia · ${stats.clock}/${stats.clockMax}` : stats.stage}
            </StatusBadge>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
            {pools.map(([field, label, Icon, tone]) => (
              <ResourceAdjust key={field} icon={<Icon size={13} className={tone}/>} label={label}
                current={stats.values[field]} max={stats.max[field]} step5 onDelta={delta=>adjust(field,delta)}
                hint={field==="vitality" && stats.temp>0 ? "+"+stats.temp+" temporária" : undefined}>
                <span className="block h-1 overflow-hidden rounded-full bg-white/10">
                  <ResourceFill current={stats.values[field]} max={stats.max[field]} className={`bg-current ${tone}`} />
                </span>
              </ResourceAdjust>
            ))}
          </div>
          <ResourceAdjust label="Humanidade" current={stats.values.humanity} max={10}
            hint={"Divindade " + stats.values.divinity + " · escala inversa"}
            onDelta={delta=>adjust("humanity",delta)}>
            <span className="block h-1 overflow-hidden rounded bg-amber-400">
              <ResourceFill current={stats.values.humanity} max={10} className="bg-cyan-400"/>
            </span>
          </ResourceAdjust>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
              <span><strong className="font-mono-num">{stats.values.points}</strong> {stats.unit} livres</span>
              <button className="btn-ghost-glass inline-flex min-h-11 items-center rounded px-2 text-amber-200"
                onClick={() => adjust("points", 1)}>
                <Plus size={11} />1 {stats.unit}
              </button>
            </div>
            <div className="flex flex-wrap justify-between gap-1 text-[11px] text-amber-100">
              <span>Digestão <strong className="font-mono-num">{stats.digestion}/{stats.target ?? "—"}</strong></span>
              {stats.target && <span className="font-mono-num">{Math.min(100, Math.floor(100 * stats.digestion / stats.target))}%</span>}
            </div>
            {stats.target && <CrystalMeter label="Digestão" value={stats.digestion} max={stats.target} />}
          </div>
        </>
      ) : (
        <p role="status">{error ? "Ficha indisponível." : "Carregando recursos…"}</p>
      )}
      <footer className="shield-player-actions grid grid-cols-2 gap-1 border-t border-[var(--border)] pt-2 text-xs @[440px]:grid-cols-[repeat(var(--sheet-actions),minmax(0,1fr))] [&>*]:flex [&>*]:min-h-11 [&>*]:items-center [&>*]:justify-center [&>*]:gap-1 [&>*]:rounded [&>*]:bg-[var(--bg-surface)]"
        style={{ "--sheet-actions": onForce ? 5 : 4 } as React.CSSProperties}>
        <button className="btn-ghost-glass" onClick={onWhisper}>
          <Eye size={14} />
          Sussurrar
        </button>
        <button className="btn-ghost-glass" onClick={onRoll}>
          <Dices size={14} />
          Teste oculto
        </button>
        {onForce && <button className="btn-ghost-glass" onClick={onForce}>Forçar teste</button>}
        <button className="btn-ghost-glass" onClick={onSecret}>
          <Lock size={14} />
          Segredos
        </button>
        <Link className={onForce ? "btn-ghost-glass col-span-2 @[440px]:col-span-1" : "btn-ghost-glass"} href={`/c/${campaignId}/characters/${character.id}`}>
          <ExternalLink size={14} />
          Ficha
        </Link>
      </footer>
    </article>
  );
}
