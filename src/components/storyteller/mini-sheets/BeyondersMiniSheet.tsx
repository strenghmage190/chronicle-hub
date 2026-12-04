import { useEffect, useState, useSyncExternalStore } from "react";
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
import { beyonderResources } from "@/lib/firebase/sessionResources";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { shieldCharacterChanges, shieldStats, type ShieldAgent, type ShieldResource } from "@/lib/systems/beyondersShield";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { useToast } from "@/components/ui/ToastProvider";
import { StatusBadge } from "./MiniSheetPrimitives";
import type { CharacterData } from "@/lib/v5/types";

function useShieldStats(campaignId: string, id: string) {
  const path = `campaigns/${campaignId}/characters/${id}/beyonders/sheet`;
  const [snapshot, setSnapshot] = useState<ShieldAgent | null>(null);
  useSyncExternalStore(beyonderResources.subscribe, beyonderResources.revision, beyonderResources.revision);
  const [error, setError] = useState(false);
  useEffect(
    () =>
      onSnapshot(
        doc(requireFirebaseDb(), "campaigns", campaignId, "characters", id, "beyonders", "sheet"),
        (snap) => {
          const agent = snap.get("agent") as ShieldAgent | undefined;
          if (agent?.character) beyonderResources.observe(path, agent);
          setSnapshot(agent?.character ? agent : null);
          setError(!agent?.character);
        },
        () => {
          setSnapshot(null);
          setError(true);
        },
      ),
    [campaignId, id, path],
  );
  const agent = snapshot && beyonderResources.view(path, snapshot);
  return { stats: agent && shieldStats(agent), snapshot, path, error };
}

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

function Step({
  label,
  up,
  five,
  disabled,
  onClick,
}: {
  label: string;
  up?: boolean;
  five?: boolean;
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
      className="font-mono-num whitespace-nowrap tabular-nums text-[10px] grid size-6 shrink-0 place-items-center rounded text-zinc-200 hover:bg-white/10 focus-visible:ring-1 disabled:opacity-25"
    >
      {five ? (up ? "+5" : "−5") : <Icon size={13} />}
    </button>
  );
}
export function BeyondersMiniSheet({
  character,
  campaignId,
  onWhisper,
  onSecret,
  onForce,
}: {
  character: CharacterData;
  campaignId: string;
  onWhisper: () => void;
  onSecret: () => void;
  onForce?: () => void;
}) {
  const { stats, snapshot, path, error } = useShieldStats(campaignId, character.id);
  useEffect(() => {
    const flush = () => beyonderResources.flush(path);
    const detach = attachTabHideFlush(flush);
    return () => { detach(); flush(); };
  }, [path]);
  const { pushToast } = useToast();
  const symbol = getPathwaySymbolSrc(stats?.pathway);
  const card = BEYONDERS_TAROT_DECK.find((c) => c.id === stats?.clubCard);
  const portrait = stats?.avatarUrl || character.avatarUrl;
  function adjust(field: ShieldResource, delta: number) {
    if (!snapshot) return;
    beyonderResources.add(path, snapshot, agent => ({
      character: { ...agent.character, ...shieldCharacterChanges(agent, field, delta) },
    }), () => pushToast({ title: "Não foi possível ajustar a ficha", variant: "error" }));
  }
  return (
    <article className="session-type font-sans min-w-0 space-y-1 rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#29252a] via-[#191821] to-[#13141c] p-2.5">
      <header className="flex items-center gap-2">
        {portrait ? (
          <img src={portrait} alt="" className="size-8 shrink-0 rounded-full object-cover" />
        ) : (
          <UserRound size={26} className="shrink-0 text-amber-100/60" />
        )}
        <div className="min-w-0 flex-1">
          <h3 title={character.name} className="truncate font-display tracking-wide text-lg leading-5">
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
                <div key={field} className={index < 2 ? "min-w-0" : "min-w-0 rounded-md bg-white/5"}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 px-1">
                    <span className="inline-flex items-center gap-1 text-[11px]">
                      <Icon size={11} className={tone} />{label}
                    </span>
                    <span className="font-mono-num tabular-nums whitespace-nowrap text-xs">
                      {current}<span className="text-zinc-400">/{max}</span>
                      {field === "vitality" && stats.temp > 0 && <small title="Vitalidade temporária"> +{stats.temp}</small>}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    {[-5, -1, 1, 5].map(delta => (
                      <Step key={delta} five={Math.abs(delta) === 5} up={delta > 0}
                        label={`${delta > 0 ? "Aumentar" : "Reduzir"} ${label}${Math.abs(delta) === 5 ? " em 5" : ""}`}
                        disabled={delta > 0 ? current >= max : current <= 0} onClick={() => adjust(field, delta)} />
                    ))}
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
              <span className="text-cyan-200">Humanidade <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.values.humanity}</span></span>
              <span className="text-amber-200">Divindade <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.values.divinity}</span></span>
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
              <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.values.points}</span> {stats.unit} livres · Digestão <span className="font-mono-num tabular-nums whitespace-nowrap">{stats.digestion}/{stats.target ?? "—"}</span>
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
        {onForce && <button onClick={onForce}>Forçar teste</button>}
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
