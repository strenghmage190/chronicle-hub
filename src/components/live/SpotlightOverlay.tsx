"use client";

import {watchDelivery} from "@/lib/firebase/wikiDelivery";
import { ScenePrint } from "../devkit/OrdemScenePrint";
import dynamic from "next/dynamic";
import { Building2, Dna, FileText, MapPin, Radio, Sparkles, Users, X } from "lucide-react";
import { memo, useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { OrnamentDivider, RpgPanel, useThemeId } from "@/components/rpg";
import { clearSpotlight, subscribeSpotlight } from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type { CampaignTheme } from "@/lib/systems/types";
import type { CampaignSpotlight, SpotlightKind } from "@/lib/v5/types";

const TarotSpread = dynamic(() => import("@/components/dice/TarotOracle").then(m => m.TarotSpread), { ssr: false });

const MutationEmblem = dynamic(() =>
  import("@/components/rpg/MutationSpecimen").then((module) => module.MutationEmblem)
);

const KIND_LABEL: Record<SpotlightKind, { label: string; Icon: typeof Users }> = {
  npc: { label: "Personagem em Destaque", Icon: Users },
  location: { label: "Local Revelado", Icon: MapPin },
  faction: { label: "Organização / Facção", Icon: Building2 },
  document: { label: "Documento / Pista", Icon: FileText },
  mutation: { label: "Mutação revelada", Icon: Dna },
  custom: { label: "Cena em Destaque", Icon: Sparkles },
};

function spotlightStamp(val: unknown): string {
  const ts = val as { toMillis?: () => number; seconds?: number } | null | undefined;
  if (ts && typeof ts.toMillis === "function") return String(ts.toMillis());
  if (ts && typeof ts.seconds === "number") return String(ts.seconds);
  return String(val ?? "");
}

export const SpotlightOverlay = memo(function SpotlightOverlay({
  campaignId,
  isStoryteller,
}: {
  campaignId: string;
  isStoryteller: boolean;
}) {
  const { user } = useAuth();
  return <ScopedSpotlight key={JSON.stringify([campaignId,user?.uid])} campaignId={campaignId} isStoryteller={isStoryteller}/>
});
function ScopedSpotlight({campaignId,isStoryteller}:{campaignId:string;isStoryteller:boolean}){
  const {user}=useAuth();
  const [timed,setTimed]=useState<CampaignSpotlight|null>(null);
  const [direct,setDirect]=useState<CampaignSpotlight|null>(null);
  useEffect(()=>{if(!user?.uid)return;const a=watchDelivery(campaignId,null,setTimed),b=watchDelivery(campaignId,user.uid,setDirect);return ()=>{a();b()}},[campaignId,user?.uid]);
  const [shared, setSpotlight] = useState<CampaignSpotlight | null>(null);
  const [privateScene, setPrivateScene] = useState<CampaignSpotlight | null>(null);
  const [dismissed, setDismissed] = useState<Record<string, string>>({});
  const stampOf = (scene: CampaignSpotlight) => `${scene.title}:${spotlightStamp(scene.updatedAt)}`;

  useEffect(() => {
    return subscribeSpotlight(campaignId, (next) => {
      setSpotlight(next);
    });
  }, [campaignId]);

  useEffect(() => {
    setPrivateScene(null);
    if (user?.uid) return subscribeSpotlight(campaignId, setPrivateScene, undefined, user.uid);
  }, [campaignId, user?.uid]);

  const spotlight = [privateScene,shared,timed,direct].filter((s): s is CampaignSpotlight =>
    !!s?.active && (!s.targetUid || s.targetUid === user?.uid) && !dismissed[stampOf(s)]
  ).sort((a,b) => Number(spotlightStamp(b.updatedAt)) - Number(spotlightStamp(a.updatedAt)))[0];
  if (!spotlight) return null;
  const dismiss = () => setDismissed(previous => ({...previous,[stampOf(spotlight)]: "yes"}));

  return <SpotlightView spotlight={spotlight} isStoryteller={isStoryteller} onDismiss={dismiss}
    onClear={spotlight!==shared?undefined:() => void clearSpotlight(campaignId, user?.uid || "storyteller")} />;
}

export function SpotlightView({ spotlight, isStoryteller, onDismiss, onClear, theme }: {
  spotlight: CampaignSpotlight;
  isStoryteller: boolean;
  onDismiss: () => void;
  onClear?: () => void;
  theme?: CampaignTheme;
}) {
  const themeId = useThemeId(theme);
  const mutation = spotlight.kind === "mutation";
  const art = spotlight.kind === "custom" && spotlight.imageUrl?.match(/^\/images\/ordem\/papers\/lab-(relogio|bosque|porta|xerox)\.webp$/)?.[1];
  const scene = spotlight.imageUrl?.startsWith("/images/beyonders/art/");
  const meta = KIND_LABEL[spotlight.kind] ?? KIND_LABEL.custom;
  const Icon = meta.Icon;

  return (
    <div
      className="no-print fixed inset-0 z-[var(--z-spotlight)] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={spotlight.title}
    >
      <RpgPanel
        className={cn(
          "w-full overflow-y-auto shadow-2xl",
          scene || spotlight.tarot ? "h-full max-w-none bg-black" : "max-h-[88vh] max-w-2xl",
          mutation && "mutation-spotlight",
          themeId === "terminal-ecdise" && "ordem-dossier-surface"
        )}
      >
        <div className="relative">
          {!spotlight.tarot && !spotlight.imageUrl && (
            mutation ? (
              <div className="mutation-emblem" aria-hidden="true">
                <MutationEmblem name={spotlight.title} />
              </div>
            ) : <div className="h-12" aria-hidden="true" />
          )}
          {spotlight.tarot && <TarotSpread cards={spotlight.tarot} />}
          {art ? <ScenePrint scene={{ art, mood: spotlight.subtitle ?? "" }}/> : spotlight.imageUrl ? (
            <div className="relative w-full overflow-hidden border-b border-[var(--border)] bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={spotlight.imageUrl}
                alt={spotlight.title}
                className={cn("w-full object-contain", scene ? "h-[80dvh]" : "max-h-80")}
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar destaque"
            className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-xl border border-white/15 bg-black/70 text-zinc-200 transition hover:bg-black hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-muted)]">
            <Icon className="h-4 w-4" />
            <span>{meta.label}</span>
            {spotlight.targetUid ? (
              <span className="rounded-full border border-violet-500/40 bg-violet-950/60 px-2.5 py-0.5 text-[10px] font-semibold text-violet-200">
                {isStoryteller
                  ? `Sussurro Privado → ${spotlight.targetName || "Jogador"}`
                  : "Sussurro Privado do Mestre"}
              </span>
            ) : null}
          </div>

          <div>
            <h2 className="font-display break-words text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              {spotlight.title}
            </h2>
            {spotlight.subtitle && !art ? (
              <p className="mt-1 text-sm text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {spotlight.subtitle}
              </p>
            ) : null}
          </div>

          {spotlight.body ? (
            <>
              <OrnamentDivider />
              <div className="rpg-prose whitespace-pre-line text-base leading-relaxed text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {spotlight.body}
              </div>
            </>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={onDismiss}
              className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-4 py-2 text-xs font-medium"
            >
              Fechar na minha tela
            </button>
            {isStoryteller && !spotlight.targetUid && onClear ? (
              <button
                type="button"
                onClick={onClear}
                className={cn(
                  mutation ? "btn-ghost-glass" : "btn-accent",
                  "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-4 py-2 text-xs font-semibold"
                )}
              >
                <Radio className="h-3.5 w-3.5" />
                Encerrar projeção para a mesa
              </button>
            ) : null}
          </div>
        </div>
      </RpgPanel>
    </div>
  );
}
