"use client";

import { Dices } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { QueuedDiceRollRequest } from "@/components/dice/DiceDrawerPanel";

const DiceDrawerPanel = dynamic(
  () => import("./DiceDrawerPanel").then((m) => m.DiceDrawerPanel),
  { ssr: false }
);
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { DICE_REQUEST_EVENT, type DiceRollRequest } from "@/lib/dice/dispatch";
import { subscribeDiceLogs } from "@/lib/firebase/dice";
import type { Campaign, CampaignMember, DiceLogEntry } from "@/lib/v5/types";

export const DiceDrawer = memo(function DiceDrawer({
  campaign,
  member,
  open: controlledOpen,
  onOpenChange,
  hideFloatingTrigger = false,
}: {
  campaign: Campaign;
  member: CampaignMember;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  hideFloatingTrigger?: boolean;
}) {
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
  useEffect(() => { if (!open) setRollRequest(null); }, [open]);
  const firstLoadRef = useRef(true);
  const lastTopIdRef = useRef<string | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    const unsub = subscribeDiceLogs(
      campaign.id,
      (list) => {
        setLogs(list);
        const top = list[0];
        if (!firstLoadRef.current && top && top.id !== lastTopIdRef.current) {
          if (top.rollerUid !== user?.uid) {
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
      () => {}
    );
    return () => unsub();
  }, [campaign.id, pushToast, user?.uid]);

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

  if (pathname?.endsWith("/characters/new")) return null;

  return (
    <>
      {!hideFloatingTrigger && !isCharacterDetail ? (
        <button
          type="button"
          data-field-trigger={campaign.system === "assimilacao" || undefined}
          onClick={() => setOpen(true)}
          className="no-print btn-accent fixed right-4 bottom-20 z-[var(--z-fab)] inline-flex h-11 items-center gap-2 rounded-[var(--radius-badge)] px-4 text-xs font-semibold shadow-2xl md:bottom-6"
          aria-label="Abrir Rolador de Dados"
        >
          {campaign.system === "beyonders" ? <span aria-hidden>◆</span> : <Dices className="h-4 w-4" strokeWidth={1.75} />}
          <span className="hidden sm:inline">Dados</span>
        </button>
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
});
