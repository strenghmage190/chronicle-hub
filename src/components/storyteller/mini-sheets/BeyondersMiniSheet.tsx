import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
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
  Minus,
  Plus,
  UserRound,
} from "lucide-react";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { adjustBeyondersResources } from "@/lib/firebase/characters";
import { shieldStats, type ShieldAgent, type ShieldResource } from "@/lib/systems/beyondersShield";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { useToast } from "@/components/ui/ToastProvider";
import { StatusBadge } from "./MiniSheetPrimitives";
import type { CharacterData } from "@/lib/v5/types";

function useShieldStats(campaignId: string, id: string) {
  const [stats, setStats] = useState<ReturnType<typeof shieldStats> | null>(null);
  const [error, setError] = useState(false);
  useEffect(
    () =>
      onSnapshot(
        doc(requireFirebaseDb(), "campaigns", campaignId, "characters", id, "beyonders", "sheet"),
        (snap) => {
          const agent = snap.get("agent") as ShieldAgent | undefined;
          setStats(agent?.character ? shieldStats(agent) : null);
          setError(!agent?.character);
        },
        () => {
          setStats(null);
          setError(true);
        },
      ),
    [campaignId, id],
  );
  return { stats, error };
}

export function AwardPreview({ campaignId, id }: { campaignId: string; id: string }) {
  const { stats, error } = useShieldStats(campaignId, id);
  if (!stats) return <span>{error ? "Ficha indisponível" : "Carregando…"}</span>;
  return (
    <span>
      {stats.values.points} {stats.unit} livres · Digestão {stats.digestion}/{stats.target ?? "—"}{" "}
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

function Step({
  label,
  up,
  disabled,
  onClick,
}: {
  label: string;
  up?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = up ? Plus : Minus;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-6 shrink-0 place-items-center rounded text-zinc-200 hover:bg-white/10 focus-visible:ring-1 disabled:opacity-25"
    >
      <Icon size={13} />
    </button>
  );
}
export function BeyondersMiniSheet({
  character,
  campaignId,
  onWhisper,
  onSecret,
}: {
  character: CharacterData;
  campaignId: string;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const { stats, error } = useShieldStats(campaignId, character.id);
  const { pushToast } = useToast();
  const symbol = getPathwaySymbolSrc(stats?.pathway);
  const card = BEYONDERS_TAROT_DECK.find((c) => c.id === stats?.clubCard);
  const portrait = stats?.avatarUrl || character.avatarUrl;
  async function adjust(field: ShieldResource, delta: number) {
    try {
      await adjustBeyondersResources(campaignId, [character.id], field, delta);
    } catch {
      pushToast({
        title: "Não foi possível ajustar a ficha",
        variant: "error",
      });
    }
  }
  return (
    <article className="min-w-0 space-y-1 rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#29252a] via-[#191821] to-[#13141c] p-2.5">
      <header className="flex items-center gap-2">
        {portrait ? (
          <img src={portrait} alt="" className="size-8 shrink-0 rounded-full object-cover" />
        ) : (
          <UserRound size={26} className="shrink-0 text-amber-100/60" />
        )}
        <div className="min-w-0 flex-1">
          <h3 title={character.name} className="truncate font-display text-lg leading-5">
            {character.name}
          </h3>
          <p title={character.playerName} className="truncate text-[11px] leading-3 text-zinc-300">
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
            {pools.map(([field, label, Icon, tone], index) => {
              const current = stats.values[field],
                max = stats.max[field];
              return (
                <div key={field} className={index < 2 ? "min-w-0" : "min-w-0 rounded-full bg-white/5"}>
                  <div className="flex items-center justify-between gap-px">
                    <Step label={`Reduzir ${label}`} disabled={current <= 0} onClick={() => adjust(field, -1)} />
                    <div className="min-w-0 text-center">
                      <div className="flex items-center justify-center gap-0.5 text-[10px] leading-3">
                        <Icon size={10} className={tone} />
                        {label}
                      </div>
                      <span className="block text-xs leading-3 tabular-nums">
                        {current}
                        <span className="text-zinc-400">/{max}</span>
                        {field === "vitality" && stats.temp > 0 && (
                          <small title="Vitalidade temporária"> +{stats.temp}</small>
                        )}
                      </span>
                    </div>
                    <Step label={`Aumentar ${label}`} up disabled={current >= max} onClick={() => adjust(field, 1)} />
                  </div>
                  {index < 2 && (
                    <div className="h-0.5 bg-white/10">
                      <div
                        className={`h-full bg-current ${tone}`}
                        style={{ width: `${max ? (current / max) * 100 : 0}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div>
            <div className="flex items-center justify-between text-[10px]">
              <Step
                label="Aumentar Humanidade / Reduzir Divindade"
                disabled={stats.values.humanity >= 10}
                up
                onClick={() => adjust("humanity", 1)}
              />
              <span className="text-cyan-200">Humanidade {stats.values.humanity}</span>
              <span className="text-amber-200">Divindade {stats.values.divinity}</span>
              <Step
                label="Aumentar Divindade / Reduzir Humanidade"
                disabled={stats.values.divinity >= 10}
                up
                onClick={() => adjust("divinity", 1)}
              />
            </div>
            <div aria-hidden="true" className="h-1 overflow-hidden rounded bg-amber-400">
              <div className="h-full bg-cyan-400" style={{ width: `${stats.values.humanity * 10}%` }} />
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span>
              {stats.values.points} {stats.unit} livres · Digestão {stats.digestion}/{stats.target ?? "—"}
            </span>
            <button
              className="inline-flex h-6 items-center rounded px-1 text-amber-200 hover:bg-white/10"
              onClick={() => adjust("points", 1)}
            >
              <Plus size={11} />1 {stats.unit}
            </button>
          </div>
          {stats.target && (
            <progress
              className="block h-0.5 w-full accent-amber-300"
              max={stats.target}
              value={stats.digestion}
              aria-label="Digestão"
            />
          )}
        </>
      ) : (
        <p role="status">{error ? "Ficha indisponível." : "Carregando recursos…"}</p>
      )}
      <footer className="flex flex-wrap justify-between gap-1 border-t border-white/10 pt-1 text-[10px] [&>*]:inline-flex [&>*]:items-center [&>*]:gap-1">
        <button onClick={onWhisper}>
          <Eye size={14} />
          Sussurrar
        </button>
        <button
          onClick={() =>
            requestDiceRoll({
              label: "Teste oculto",
              characterId: character.id,
              characterName: character.name,
              secret: true,
            })
          }
        >
          <Dices size={14} />
          Teste oculto
        </button>
        <button onClick={onSecret}>
          <Lock size={14} />
          Segredos
        </button>
        <Link href={`/c/${campaignId}/characters/${character.id}`}>
          <ExternalLink size={14} />
          Ficha
        </Link>
      </footer>
    </article>
  );
}
