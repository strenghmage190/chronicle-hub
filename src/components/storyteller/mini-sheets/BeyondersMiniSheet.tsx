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
import {
  shieldStats,
  type ShieldAgent,
  type ShieldResource,
} from "@/lib/systems/beyondersShield";
import {
  BEYONDERS_TAROT_DECK,
  getPathwaySymbolSrc,
} from "@/lib/systems/beyondersAssets";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { useToast } from "@/components/ui/ToastProvider";
import { StatusBadge } from "./MiniSheetPrimitives";
import type { CharacterData } from "@/lib/v5/types";

function useShieldStats(campaignId: string, id: string) {
  const [stats, setStats] = useState<ReturnType<typeof shieldStats> | null>(
    null,
  );
  const [error, setError] = useState(false);
  useEffect(
    () =>
      onSnapshot(
        doc(
          requireFirebaseDb(),
          "campaigns",
          campaignId,
          "characters",
          id,
          "beyonders",
          "sheet",
        ),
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

export function AwardPreview({
  campaignId,
  id,
}: {
  campaignId: string;
  id: string;
}) {
  const { stats, error } = useShieldStats(campaignId, id);
  if (!stats)
    return <span>{error ? "Ficha indisponível" : "Carregando…"}</span>;
  return (
    <span>
      {stats.values.points} {stats.unit} livres · Digestão {stats.digestion}/
      {stats.target ?? "—"}{" "}
      {stats.digestion >= stats.target && "· Pronto para ascender"}
    </span>
  );
}

const tones = {
  rose: "text-rose-400",
  blue: "text-blue-400",
  amber: "text-amber-300",
  violet: "text-violet-300",
  cyan: "text-cyan-300",
};
const rows = [
  ["vitality", "Vitalidade", Heart, "rose"],
  ["spirituality", "Espiritualidade", Droplet, "blue"],
  ["willpower", "Vontade", Brain, "amber"],
  ["whisperPoints", "Sussurros", Ear, "violet"],
  ["humanity", "Humanidade", UserRound, "cyan"],
  ["divinity", "Divindade", Eye, "amber"],
] as const;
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
    <article className="min-w-0 space-y-3 rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#29252a] via-[#191821] to-[#13141c] p-4">
      <header className="flex items-center gap-3">
        {portrait ? (
          <img
            className="size-12 rounded-full object-cover"
            src={portrait}
            alt=""
          />
        ) : (
          <UserRound className="size-10 text-amber-100/60" />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl">{character.name}</h3>
          <p className="text-xs text-zinc-300">{character.playerName}</p>
          {stats && (
            <p className="text-xs text-amber-200">
              {stats.mundane
                ? "Mundano"
                : `Seq. ${stats.sequence} · ${stats.pathway || "Sem caminho"}`}
            </p>
          )}
        </div>
        {symbol && (
          <img
            src={symbol}
            alt={stats?.pathway}
            className="size-9 object-contain"
          />
        )}
        {card && (
          <img
            src={card.src}
            alt={card.name}
            title={card.name}
            className="h-12 w-7 object-contain"
          />
        )}
      </header>
      {stats ? (
        <>
          <StatusBadge
            className={stats.values.vitality === 0 ? "motion-safe:animate-pulse" : undefined}
            tone={
              stats.values.vitality === 0 || stats.values.divinity >= 7
                ? "danger"
                : stats.values.divinity >= 3
                  ? "warn"
                  : "neutral"
            }
            icon={<Activity size={12} />}
          >
            {stats.values.vitality === 0
              ? `Agonia · Relógio ${stats.clock}/${stats.clockMax}`
              : stats.stage}
          </StatusBadge>
          <div className="divide-y divide-white/10">
            {rows.map(([field, label, Icon, color]) => {
              const current = stats.values[field],
                max = stats.max[field];
              return (
                <div
                  key={field}
                  className="relative flex flex-wrap items-center gap-2 py-2 text-xs"
                >
                  <Icon size={14} className={tones[color]} />
                  <span className="flex-1">
                    {label}
                    {field === "vitality" && stats.temp > 0 && (
                      <small className="block">Temporária +{stats.temp}</small>
                    )}
                  </span>
                  <span className="tabular-nums">
                    {current}/{max}
                  </span>
                  <button
                    className="btn-ghost-glass grid size-8 place-items-center rounded disabled:opacity-30"
                    aria-label={`Reduzir ${label}`}
                    disabled={current <= 0}
                    onClick={() => adjust(field, -1)}
                  >
                    <Minus size={14} />
                  </button>
                  <button
                    className="btn-ghost-glass grid size-8 place-items-center rounded disabled:opacity-30"
                    aria-label={`Aumentar ${label}`}
                    disabled={current >= max}
                    onClick={() => adjust(field, 1)}
                  >
                    <Plus size={14} />
                  </button>
                  {(field === "vitality" || field === "spirituality") && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10"
                    >
                      <div
                        className={`h-full bg-current ${tones[color]}`}
                        style={{ width: `${max ? (100 * current) / max : 0}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span>
              {stats.values.points} {stats.unit} livres · Digestão{" "}
              {stats.digestion}/{stats.target ?? "—"}
            </span>
            <button
              className="btn-ghost-glass inline-flex items-center rounded px-2 py-1"
              onClick={() => adjust("points", 1)}
            >
              <Plus size={13} />1 {stats.unit}
            </button>
          </div>
          {stats.target && (
            <progress
              className="h-1 w-full accent-amber-400"
              max={stats.target}
              value={stats.digestion}
              aria-label="Digestão"
            />
          )}
        </>
      ) : (
        <p role="status">
          {error ? "Ficha indisponível." : "Carregando recursos…"}
        </p>
      )}
      <footer className="flex flex-wrap gap-3 border-t border-white/10 pt-3 text-xs [&>*]:inline-flex [&>*]:items-center [&>*]:gap-1">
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
