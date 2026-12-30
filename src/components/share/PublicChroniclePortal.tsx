"use client";

import { BookOpen, Calendar, Download, FileText, MapPin, Shield, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCover3DMockup } from "@/components/shared/BookCover3DMockup";
import { fetchPublicChronicle } from "@/lib/firebase/publicChronicle";
import { resolveHubSystemSkin } from "@/lib/systems/hubSkin";
import type { CampaignSystem } from "@/lib/systems/types";
import type { PublicChronicleRecord } from "@/lib/v5/types";

interface PublicChroniclePortalProps {
  shareSlug: string;
}

type PortalTab = "overview" | "sessions" | "timeline" | "cast" | "world" | "docs";

export function PublicChroniclePortal({ shareSlug }: PublicChroniclePortalProps) {
  const [record, setRecord] = useState<PublicChronicleRecord | null>(null);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<PortalTab>("overview");
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecord(null);
    setFailed(false);
    setTab("overview");
    void fetchPublicChronicle(shareSlug)
      .then((res) => {
        if (active) setRecord(res);
      })
      .catch(error => {
        if (active && error?.code !== "permission-denied") setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [shareSlug, attempt]);

  const handleDownloadPdf = async () => {
    if (!record) return;
    setDownloadingPdf(true);
    try {
      const { buildEditorialPdfBytes } = await import("@/lib/export/editorialPdf");
      const bytes = await buildEditorialPdfBytes(record.chronicle, record.cover);
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${record.shareSlug}-cronica.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-4xl items-center justify-center px-4 py-16 text-sm text-[var(--text-muted)]">
        Abrindo crônica pública...
      </main>
    );
  }

  if (!record) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {failed ? "Não foi possível abrir a crônica" : "Crônica pública não encontrada"}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          {failed ? "Confira a conexão e tente novamente." : "Este portal pode ter sido revogado pelo Mestre ou o link está incorreto."}
        </p>
        {failed && <button className="btn-accent min-h-11 px-4" onClick={() => retry(n => n + 1)}>Tentar novamente</button>}
        <Link href="/" className="btn-ghost-glass inline-flex min-h-11 items-center px-4 text-sm">
          Ir para Chronicle Hub
        </Link>
      </main>
    );
  }

  const { chronicle } = record;
  const system = chronicle.campaign.system as CampaignSystem | undefined;
  const skin = resolveHubSystemSkin(system);

  return (
    <div data-system={skin} className="min-h-dvh bg-[var(--vvd-bg)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 [overflow-wrap:anywhere] sm:px-6">
        <header className="vvd-surface flex flex-col items-center gap-6 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-6 md:flex-row md:items-start">
          <BookCover3DMockup
            campaignName={chronicle.campaign.name}
            system={system}
            cover={record.cover}
          />
          <div className="min-w-0 flex-1 space-y-3 text-center md:text-left">
            <span className="inline-block rounded border border-[var(--vvd-border)] bg-[var(--vvd-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--vvd-accent)]">
              Portal Público da Crônica
            </span>
            <h1 className="font-display text-3xl font-bold">{chronicle.campaign.name}</h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {chronicle.campaign.description || "Crônica compartilhada pelo Mestre."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 md:justify-start">
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={() => void handleDownloadPdf()}
                className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-4 text-xs font-semibold"
              >
                <Download className="h-4 w-4" />
                {downloadingPdf ? "Gerando PDF..." : "Baixar PDF Editorial"}
              </button>
              <Link
                href="/"
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 text-xs font-medium"
              >
                Chronicle Hub
              </Link>
            </div>
          </div>
        </header>

        <nav aria-label="Seções do Portal" className="flex flex-wrap gap-2">
          {(
            [
              { id: "overview", label: "Visão Geral", icon: BookOpen },
              { id: "sessions", label: `Sessões (${chronicle.sessions.length})`, icon: FileText },
              { id: "timeline", label: `Linha do Tempo (${chronicle.timelineEvents.length})`, icon: Calendar },
              { id: "cast", label: `Elenco (${chronicle.characters.length + chronicle.npcs.length})`, icon: Users },
              { id: "world", label: `Mundo (${chronicle.factions.length + chronicle.locations.length})`, icon: MapPin },
              { id: "docs", label: `Documentos (${chronicle.documents.length})`, icon: Shield },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border px-3 text-xs font-semibold ${
                  tab === item.id
                    ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                    : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <section className="vvd-surface rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-5">
          {tab === "overview" ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Sessões Publicadas", value: chronicle.sessions.length },
                { label: "Eventos na Timeline", value: chronicle.timelineEvents.length },
                { label: "Personagens Públicos", value: chronicle.characters.length },
                { label: "NPCs Revelados", value: chronicle.npcs.length },
                { label: "Facções & Locais", value: chronicle.factions.length + chronicle.locations.length },
                { label: "Documentos", value: chronicle.documents.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/60 p-3"
                >
                  <p className="text-xl font-bold text-[var(--vvd-accent)]">{stat.value}</p>
                  <p className="text-xs text-[var(--text-muted)]">{stat.label}</p>
                </div>
              ))}
            </div>
          ) : null}

          {tab === "sessions" ? (
            <div className="space-y-4">
              {chronicle.sessions.map((s) => (
                <article key={s.id} className="border-b border-[var(--vvd-border-subtle)] pb-4 last:border-b-0">
                  <h2 className="font-display text-lg font-bold">
                    Sessão #{s.sessionNumber} — {s.title}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">{s.inGameDate || s.realDate}</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{s.summary}</p>
                </article>
              ))}
            </div>
          ) : null}

          {tab === "timeline" ? (
            <div className="space-y-3">
              {chronicle.timelineEvents.map((ev) => (
                <article key={ev.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <p className="text-[11px] font-bold uppercase text-[var(--vvd-accent)]">
                    {ev.era} {ev.inGameDate ? `· ${ev.inGameDate}` : ""}
                  </p>
                  <h2 className="font-display text-base font-bold">{ev.title}</h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{ev.summary}</p>
                </article>
              ))}
            </div>
          ) : null}

          {tab === "cast" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chronicle.characters.map((ch) => (
                <div key={ch.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <p className="font-bold">{ch.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {ch.clan || "Personagem"} · {ch.playerName}
                  </p>
                  {ch.concept ? <p className="mt-1 text-xs">{ch.concept}</p> : null}
                </div>
              ))}
              {chronicle.npcs.map((npc) => (
                <div key={npc.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <p className="font-bold">{npc.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {npc.status} · {npc.relationship}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {tab === "world" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chronicle.factions.map((f) => (
                <div key={f.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <p className="font-bold">{f.name}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{f.philosophy || f.territories}</p>
                </div>
              ))}
              {chronicle.locations.map((l) => (
                <div key={l.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <p className="font-bold">{l.name}</p>
                  {l.district ? <p className="text-xs text-[var(--text-muted)]">{l.district}</p> : null}
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{l.description}</p>
                </div>
              ))}
            </div>
          ) : null}

          {tab === "docs" ? (
            <div className="space-y-3">
              {chronicle.documents.map((doc) => (
                <article key={doc.id} className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] p-3">
                  <h2 className="font-bold">{doc.title}</h2>
                  <p className="mt-1 whitespace-pre-line text-xs text-[var(--text-secondary)]">{doc.description}</p>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
