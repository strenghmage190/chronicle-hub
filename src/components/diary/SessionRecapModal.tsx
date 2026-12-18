"use client";

import { BookOpen, Calendar, CheckCircle2, FileText, MapPin, Sparkles, Square, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  buildLastSessionRecap,
  findRelatedDocumentsForTimeline,
} from "@/lib/diary/timelineHelpers";
import type {
  CampaignLocation,
  DiscoveredDocument,
  NpcComposite,
  SessionEntry,
} from "@/lib/v5/types";

interface SessionRecapModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  campaignName: string;
  sessions: SessionEntry[];
  npcs: NpcComposite[];
  locations: CampaignLocation[];
  documents: DiscoveredDocument[];
  isStoryteller: boolean;
}

export function SessionRecapModal({
  open,
  onClose,
  campaignId,
  campaignName,
  sessions,
  npcs,
  locations,
  documents,
  isStoryteller,
}: SessionRecapModalProps) {
  const availableSessions = useMemo(() => {
    const pool = isStoryteller ? sessions : sessions.filter((s) => s.isPublished);
    return [...pool].sort((a, b) => b.sessionNumber - a.sessionNumber);
  }, [sessions, isStoryteller]);

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const recap = useMemo(
    () => buildLastSessionRecap(sessions, isStoryteller, selectedSessionId),
    [sessions, isStoryteller, selectedSessionId]
  );

  const linkedNpcs = useMemo(() => {
    if (!recap) return [];
    const map = new Map(npcs.map((n) => [n.id, n]));
    return (recap.session.linkedNpcIds ?? [])
      .map((id) => map.get(id))
      .filter((x): x is NpcComposite => Boolean(x));
  }, [npcs, recap]);

  const linkedLocs = useMemo(() => {
    if (!recap) return [];
    const map = new Map(locations.map((l) => [l.id, l]));
    return (recap.session.linkedLocationIds ?? [])
      .map((id) => map.get(id))
      .filter((x): x is CampaignLocation => Boolean(x));
  }, [locations, recap]);

  const linkedDocs = useMemo(() => {
    if (!recap) return [];
    const s = recap.session;
    const hints = [
      `sessao-${String(s.sessionNumber).padStart(2, "0")}`,
      `sessão ${s.sessionNumber}`,
      `#${s.sessionNumber}`,
      ...linkedLocs.map((l) => l.name),
      ...linkedNpcs.map((n) => n.name),
    ];
    return findRelatedDocumentsForTimeline(
      `${s.title} ${s.summary}`,
      hints,
      documents,
      isStoryteller
    );
  }, [documents, isStoryteller, linkedLocs, linkedNpcs, recap]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Recap da Última Sessão"
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {availableSessions.length > 1 ? (
            <label className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Sessão:</span>
              <select
                value={recap?.session.id ?? ""}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                {availableSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    #{String(s.sessionNumber).padStart(2, "0")} — {s.title}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold"
          >
            Iniciar Mesa
          </button>
        </div>
      }
    >
      {!recap ? (
        <div className="py-8 text-center text-sm text-[var(--text-muted)]">
          Nenhuma sessão registrada para recapitular ainda.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="recap-hero p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-num inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[var(--hub-accent,var(--accent))] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Anteriormente em {campaignName}...
              </p>
              <span className="font-mono-num rounded border border-[var(--hub-border,var(--border))] bg-[var(--hub-surface,var(--bg-surface))] px-2.5 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                Sessão #{String(recap.session.sessionNumber).padStart(2, "0")}
              </span>
            </div>

            <h3 className="font-display mt-2.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {recap.session.title}
            </h3>

            {(recap.session.realDate || recap.session.inGameDate || recap.session.era) && (
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                {recap.session.era ? <span>Arco: {recap.session.era}</span> : null}
                {recap.session.inGameDate ? <span>In-game: {recap.session.inGameDate}</span> : null}
                {recap.session.realDate ? (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {recap.session.realDate}
                  </span>
                ) : null}
              </div>
            )}

            {recap.bullets.length > 0 ? (
              <ul className="mt-5 space-y-2.5">
                {recap.bullets.map((bullet, idx) => (
                  <li
                    key={`${idx}-${bullet.slice(0, 16)}`}
                    className="flex items-start gap-3 rounded-lg border border-[var(--hub-border,var(--border))]/60 bg-[var(--hub-surface,var(--bg-surface))]/80 px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)]"
                  >
                    <span className="font-mono-num mt-0.5 text-xs font-bold text-[var(--hub-accent,var(--accent))]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-[var(--text-muted)]">
                Esta sessão ainda não possui resumo detalhado.
              </p>
            )}
          </div>

          {recap.openHooks.length > 0 ? (
            <section className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display flex items-center gap-2 text-base font-semibold text-amber-200">
                  <BookOpen className="h-4 w-4" />
                  Ganchos em aberto
                </h4>
                {recap.completedHooksCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-300/80" />
                    {recap.completedHooksCount} concluído(s)
                  </span>
                ) : null}
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {recap.openHooks.map((hook) => (
                  <li key={hook.id} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>{hook.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {linkedLocs.length > 0 || linkedNpcs.length > 0 || linkedDocs.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {linkedLocs.map((l) => (
                <Link
                  key={l.id}
                  href={`/c/${campaignId}/locations?selected=${encodeURIComponent(l.id)}`}
                  onClick={onClose}
                  className="timeline-chip"
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--hub-accent-2,var(--accent-muted))]" />
                  {l.name}
                </Link>
              ))}
              {linkedNpcs.map((n) => (
                <Link
                  key={n.id}
                  href={`/c/${campaignId}/npcs?selected=${encodeURIComponent(n.id)}`}
                  onClick={onClose}
                  className="timeline-chip"
                >
                  <Users className="h-3.5 w-3.5 text-[var(--hub-accent,var(--accent))]" />
                  {n.name}
                </Link>
              ))}
              {linkedDocs.map((d) => (
                <Link
                  key={d.id}
                  href={`/c/${campaignId}/documents?selected=${encodeURIComponent(d.id)}`}
                  onClick={onClose}
                  className="timeline-chip"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--hub-accent,var(--accent))]" />
                  {d.title}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
