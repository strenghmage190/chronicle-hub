"use client";

import { V5RollNotice } from "./v5/V5RollSummary";
import { Dices } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { QueuedDiceRollRequest } from "@/components/dice/DiceDrawerPanel";

const DiceDrawerPanel = dynamic(
  () => import("./DiceDrawerPanel").then((m) => m.DiceDrawerPanel),
  { ssr: false }
);
const Dice3DOverlay = dynamic(
  () => import("./Dice3DOverlay").then((m) => m.Dice3DOverlay),
  { ssr: false }
);
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { DICE_REQUEST_EVENT, type DiceRollRequest } from "@/lib/dice/dispatch";
import { subscribeDiceLogs } from "@/lib/firebase/dice";
import type { Campaign, CampaignMember, DiceLogEntry } from "@/lib/v5/types";

interface DrawerProps {
  campaign: Campaign;
  member: CampaignMember;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  hideFloatingTrigger?: boolean;
}

export const DiceDrawer = memo(function DiceDrawer(props: DrawerProps) {
  const { campaign, member } = props;
  return <ScopedDrawer key={JSON.stringify([campaign.id, campaign.system, member.uid])} {...props} />;
});

function ScopedDrawer({ campaign, member, open: controlledOpen, onOpenChange, hideFloatingTrigger = false }: DrawerProps) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const pathname = usePathname();
  const isCharacterDetail = Boolean(
    pathname && /^\/c\/[^/]+\/characters\/[^/]+/.test(pathname)
  );

  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const cancelRoll = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    if (!open) { cancelRoll.current?.(); cancelRoll.current = undefined; setRollRequest(null); }
  }, [open]);
  useEffect(() => () => { cancelRoll.current?.(); cancelRoll.current = undefined; }, [campaign.id, pathname]);

  const [logs, setLogs] = useState<DiceLogEntry[]>([]);
  const [rollRequest, setRollRequest] = useState<QueuedDiceRollRequest | null>(null);
  const [dice3dEntry, setDice3dEntry] = useState<DiceLogEntry | null>(null);
  const [dice3dEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem("chronicle:dice3d") !== "off";
  });
  useEffect(() => { if (!open) setRollRequest(null); }, [open]);
  const night = (campaign.system ?? "vtm_v5") === "vtm_v5";
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!night) return;
    try { setLive(localStorage.getItem("v5-beast-effects") !== "off"); } catch {}
    const sync = (event: Event) => setLive((event as CustomEvent<boolean>).detail);
    window.addEventListener("v5-street", sync);
    return () => window.removeEventListener("v5-street", sync);
  }, [night]);
  const [notice,show] = useState<DiceLogEntry>();
  const [failed,fail] = useState(false);
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    if (!notice) return;
    const timer = window.setTimeout(()=>show(undefined),5200);
    return ()=>window.clearTimeout(timer);
  },[notice]);
  const firstLoadRef = useRef(true);
  const lastTopIdRef = useRef<string | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    const unsub = subscribeDiceLogs(
      campaign.id,
      (rows) => {
        if (!active) return;
        const list = night ? rows.filter(r => r.campaignId === campaign.id && !r.isSecret) : rows;
        setLogs(list);
        const top = list[0];
        if (!firstLoadRef.current && top && top.id !== lastTopIdRef.current) {
          if (!night && dice3dEnabled && (!top.isSecret || top.rollerUid === user?.uid)) {
            setDice3dEntry(top);
          }
          if (night && top.system==="vtm_v5") {
            // Uma exclusão também muda o primeiro item.
            if (!lastTopIdRef.current || list.some(row=>row.id===lastTopIdRef.current)) show(top);
          } else if (!night && top.rollerUid !== user?.uid) {
            pushToast({
              title: `${top.rollerName}: ${top.label}`,
              description: top.summary,
              variant:
                top.outcome === "messy_critical" ||
                top.outcome === "bestial_failure" ||
                top.outcome === "botch"
                  ? "blood"
                  : "info",
            });
          }
        }
        lastTopIdRef.current = top?.id ?? null;
        firstLoadRef.current = false;
      },
      () => { if (active && night) {setLogs([]);show(undefined);fail(true)} }
    );
    return () => { active = false; unsub(); };
  }, [campaign.id, dice3dEnabled, pushToast, user?.uid, night, attempt]);

  useEffect(() => {
    const onRollRequest = (ev: Event) => {
      const detail = (ev as CustomEvent<DiceRollRequest>).detail;
      if (!detail) return;
      cancelRoll.current?.();
      cancelRoll.current = detail.onRollCancel;
      reqSeqRef.current += 1;
      setRollRequest({ seq: reqSeqRef.current, detail });
      setOpen(true);
    };
    window.addEventListener(DICE_REQUEST_EVENT, onRollRequest);
    return () => window.removeEventListener(DICE_REQUEST_EVENT, onRollRequest);
  }, [setOpen]);

  if (pathname?.endsWith("/characters/new") && (!night || !open)) return null;

  return (
    <>
      {failed && <button className="night-toast" onClick={()=>{firstLoadRef.current=true;fail(false);retry(n=>n+1)}}>Histórico indisponível · Reconectar</button>}
      {night && <div aria-live="polite" aria-atomic="true" data-street={live ? "on" : "off"}>
        {notice && <V5RollNotice key={notice.id} entry={notice} showDice={dice3dEnabled} dismiss={() => show(undefined)} />}
      </div>}
      {!hideFloatingTrigger && !isCharacterDetail ? (
        <button
          type="button"
          data-night-trigger={night || undefined}
          data-field-trigger={campaign.system === "assimilacao" || undefined}
          onClick={() => setOpen(true)}
          className="no-print btn-accent fixed right-4 bottom-20 z-[var(--z-fab)] inline-flex h-11 items-center gap-2 rounded-[var(--radius-badge)] px-4 text-xs font-semibold shadow-2xl md:bottom-6"
          aria-label="Abrir Rolador de Dados"
        >
          {campaign.system === "beyonders" ? <span aria-hidden>◆</span> : <Dices className="h-4 w-4" strokeWidth={1.75} />}
          <span className="hidden sm:inline">Dados</span>
        </button>
      ) : null}

      {dice3dEntry ? (
        <Dice3DOverlay
          entry={dice3dEntry}
          onDismiss={() => setDice3dEntry(null)}
        />
      ) : null}

      {open ? (
        <DiceDrawerPanel
          campaign={campaign}
          member={member}
          logs={logs}
          rollRequest={rollRequest}
          onClose={() => {
            setRollRequest(null);
            setOpen(false);
          }}
        />
      ) : null}
    </>
  );
}
