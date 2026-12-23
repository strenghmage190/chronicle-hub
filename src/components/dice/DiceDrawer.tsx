"use client";

import { Dices } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { DiceDrawerPanelProps, QueuedDiceRollRequest } from "@/components/dice/DiceDrawerPanel";

// Keep the resolved component ready so even the first click can render synchronously.
type TrayPanel = React.ComponentType<DiceDrawerPanelProps>;
const loadPanel = async () => (await import("./DiceDrawerPanel")).DiceDrawerPanel;
const loadBeyonders = async () => (await import("./BeyondersDicePanel")).BeyondersDicePanel;

const Dice3DOverlay = dynamic(
  () => import("./Dice3DOverlay").then((m) => m.Dice3DOverlay),
  { ssr: false }
);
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
  const { pushToast } = useToast();
  const pathname = usePathname();
  const isCharacterDetail = Boolean(
    pathname && /^\/c\/[^/]+\/characters\/[^/]+/.test(pathname)
  );

  // Warm the code only. A closed tray must not subscribe to private data or run effects.
  const system = campaign.system ?? "vtm_v5";
  const [standardPanel, setStandardPanel] = useState<TrayPanel>();
  const [narrativePanel, setNarrativePanel] = useState<TrayPanel>();
  const prepare = useCallback((narrative = system === "beyonders") => {
    if (narrative) return loadBeyonders().then(panel => setNarrativePanel(() => panel));
    if (system === "etmos") void import("../character/etmos/Tray").catch(() => {});
    return loadPanel().then(panel => setStandardPanel(() => panel));
  }, [system]);
  const warm = useCallback(() => {
    void prepare().catch(() => { /* Retry on open. */ });
  }, [prepare]);

  useEffect(() => {
    if (!isCharacterDetail && !pathname?.endsWith("/session")) return;
    if (pathname?.endsWith("/characters/new")) return;
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(warm, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warm, 0);
    return () => window.clearTimeout(id);
  }, [isCharacterDetail, pathname, warm]);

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
  const [rollRequest, setRollRequest] = useState<(QueuedDiceRollRequest & { path: typeof pathname }) | null>(null);
  const staleRequest = rollRequest !== null && rollRequest.path !== pathname;
  useEffect(() => {
    if (staleRequest) {
      setRollRequest(null);
      setOpen(false);
    }
  }, [staleRequest, setOpen]);
  const [dice3dEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem("chronicle:dice3d") !== "off";
  });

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
  const reqSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    let previous: DiceLogEntry[] | undefined;
    const unsub = subscribeDiceLogs(
      campaign.id,
      (rows) => {
        if (!active) return;
        const list = rows.filter(row => row.campaignId === campaign.id && !row.isSecret);
        setLogs(list);
        const top = list[0];
        // Ignore the first snapshot, edits, and the older roll exposed by a deletion.
        if (previous && top && !previous.some(row => row.id === top.id) && top.system === system) {
          show(night || dice3dEnabled || top.rollerUid !== member.uid ? top : undefined);
        } else {
          show(current => current && list.some(row => row.id === current.id) ? current : undefined);
        }
        previous = list;
      },
      () => {
        if (!active) return;
        setLogs([]);
        show(undefined);
        fail(true);
      }
    );
    return () => { active = false; unsub(); };
  }, [campaign.id, dice3dEnabled, member.uid, system, night, attempt]);

  useEffect(() => {
    const onRollRequest = (ev: Event) => {
      const detail = (ev as CustomEvent<DiceRollRequest>).detail;
      if (!detail) return;
      cancelRoll.current?.();
      cancelRoll.current = detail.onRollCancel;
      reqSeqRef.current += 1;
      setRollRequest({ seq: reqSeqRef.current, detail, path: pathname });
      setOpen(true);
    };
    window.addEventListener(DICE_REQUEST_EVENT, onRollRequest);
    return () => window.removeEventListener(DICE_REQUEST_EVENT, onRollRequest);
  }, [pathname, setOpen]);

  const narrative = system === "beyonders" && !rollRequest?.detail.beyondersPool && !rollRequest?.detail.formulaMode;
  const Panel = narrative ? narrativePanel : standardPanel;
  useEffect(() => {
    if (!open || Panel || staleRequest) return;
    let active = true;
    void prepare(narrative).catch(() => {
      if (!active) return;
      setOpen(false);
      pushToast({ title: "Não foi possível abrir os dados. Tente novamente.", variant: "error" });
    });
    return () => { active = false; };
  }, [open, Panel, staleRequest, prepare, narrative, setOpen, pushToast]);
  if (pathname?.endsWith("/characters/new") && (!night || !open)) return null;

  return (
    <>
      {failed && <button className="night-toast" onClick={()=>{fail(false);retry(n=>n+1)}}>Histórico indisponível · Reconectar</button>}
      <div aria-live="polite" aria-atomic="true" data-street={!night || live ? "on" : "off"}>
        {notice && <Dice3DOverlay key={notice.id} entry={notice} showDice={dice3dEnabled} onDismiss={() => show(undefined)} />}
      </div>
      {!hideFloatingTrigger && !isCharacterDetail ? (
        <button
          type="button"
          data-night-trigger={night || undefined}
          data-field-trigger={campaign.system === "assimilacao" || undefined}
          onPointerEnter={warm} onFocus={warm}
          onClick={() => setOpen(true)}
          className="no-print btn-accent fixed right-4 bottom-20 z-[var(--z-fab)] hidden md:inline-flex h-11 items-center gap-2 rounded-[var(--radius-badge)] px-4 text-xs font-semibold shadow-2xl md:bottom-6"
          aria-label="Abrir Rolador de Dados"
        >
          {campaign.system === "beyonders" ? <span aria-hidden>◆</span> : <Dices className="h-4 w-4" strokeWidth={1.75} />}
          <span className="hidden sm:inline">Dados</span>
        </button>
      ) : null}

      {open && !staleRequest ? (
        !Panel ? (
          <div className="fixed bottom-20 right-4 z-[var(--z-modal)] flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 shadow-xl">
            <Dices size={18} aria-hidden />
            <span role="status" className="max-w-[55vw] truncate text-sm">{rollRequest?.detail.label || "Preparando dados…"}</span>
            <button type="button" className="min-h-11 px-2 text-sm" onClick={() => setOpen(false)}>Cancelar</button>
          </div>
        ) : (
          <Panel
            key={narrative ? rollRequest?.seq : undefined}
            campaign={campaign}
            member={member}
            logs={logs}
            rollRequest={rollRequest}
            onClose={() => setOpen(false)}
          />
        )
      ) : null}
    </>
  );
}
