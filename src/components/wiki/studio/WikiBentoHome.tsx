"use client";

import { Building2, ChevronLeft, ChevronRight, MapPin, Plus, Terminal, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorldTemplate } from "./worldTemplates";
import type { Kind, WorldData } from "./worldData";

interface WikiBentoHomeProps {
  campaignId: string;
  activeKind: Kind;
  world: WorldData;
  gm: boolean;
  revealedCount: number;
  totalCount: number;
  shortcuts: WorldTemplate[];
  onSelectArticle: (id: string) => void;
  onCreateFromTemplate: (template: WorldTemplate) => void;
  onOpenTerminal: () => void;
}

export function WikiBentoHome({
  campaignId,
  activeKind,
  world,
  gm,
  revealedCount,
  totalCount,
  shortcuts,
  onSelectArticle,
  onCreateFromTemplate,
  onOpenTerminal,
}: WikiBentoHomeProps) {
  const base = `/c/${campaignId}`;

  const pillars = [
    {
      kind: "npc" as const,
      label: "NPCs",
      count: world.npcs.length,
      href: `${base}/npcs`,
      Icon: Users,
      desc: "Personagens, vínculos e motivações.",
    },
    {
      kind: "faction" as const,
      label: "Facções & Seitas",
      count: world.factions.length,
      href: `${base}/factions`,
      Icon: Building2,
      desc: "Grupos, alianças e zonas de influência.",
    },
    {
      kind: "location" as const,
      label: "Locais",
      count: world.locations.length,
      href: `${base}/locations`,
      Icon: MapPin,
      desc: "Territórios, refúgios e mapas ligados.",
    },
  ];

  const featured =
    activeKind === "npc"
      ? world.npcs.slice(0, 6).map((n) => ({
          id: n.id,
          name: n.name,
          subtitle: n.details?.roleTitle || n.details?.affiliation || "NPC",
          imageUrl: n.avatarUrl,
        }))
      : activeKind === "faction"
        ? world.factions.slice(0, 6).map((f) => ({
            id: f.id,
            name: f.name,
            subtitle: f.leaderName || "Facção",
            imageUrl: f.coverUrl || f.crestUrl,
          }))
        : world.locations.slice(0, 6).map((l) => ({
            id: l.id,
            name: l.name,
            subtitle: l.district || "Local",
            imageUrl: l.coverUrl || l.imageUrl,
          }));

  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    setSpotlightIndex(0);
  }, [activeKind, featured.length]);

  const safeSpotlightIndex = featured.length > 0 ? spotlightIndex % featured.length : 0;
  const spotlightItem = featured[safeSpotlightIndex] ?? null;

  return (
    <div className="space-y-5">
      {/* Hero Summary */}
      <section className="vvd-bento-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--vvd-accent)]">
            Atlas da Campanha
          </p>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {totalCount > 0 ? "Explore o acervo do mundo" : "O acervo ainda está vazio"}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {revealedCount} revelados · {Math.max(0, totalCount - revealedCount)} na Névoa de Guerra
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTerminal}
          className="btn-ghost-glass inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] px-3.5 text-xs font-semibold"
        >
          <Terminal className="h-4 w-4 text-[var(--vvd-accent)]" />
          Modo Terminal
        </button>
      </section>

      {/* Featured Spotlight Carousel */}
      {spotlightItem ? (
        <section className="vvd-wiki-spotlight" aria-label="Destaque do acervo">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {spotlightItem.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={spotlightItem.imageUrl}
                alt=""
                loading="lazy"
                className="h-24 w-full shrink-0 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] object-cover sm:h-28 sm:w-28"
              />
            ) : (
              <div className="font-display flex h-24 w-24 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-2xl font-bold text-[var(--vvd-accent)] sm:h-28 sm:w-28">
                {spotlightItem.name.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display truncate text-xl font-bold text-[var(--text-primary)]">
                  {spotlightItem.name}
                </h3>
                {featured.length > 1 ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightIndex((prev) => (prev - 1 + featured.length) % featured.length)
                      }
                      aria-label="Destaque anterior"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </button>
                    <span className="font-mono-num min-w-[2.5rem] text-center text-xs text-[var(--text-muted)]">
                      {safeSpotlightIndex + 1}/{featured.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSpotlightIndex((prev) => (prev + 1) % featured.length)}
                      aria-label="Próximo destaque"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                ) : null}
              </div>

              <p className="text-sm text-[var(--text-secondary)]">{spotlightItem.subtitle}</p>

              <button
                type="button"
                onClick={() => onSelectArticle(spotlightItem.id)}
                className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3.5 text-xs font-semibold"
              >
                Abrir verbete
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Bento 3 Pillars */}
      <section className="vvd-bento-grid" aria-label="Pilares da Wiki">
        {pillars.map(({ kind, label, count, href, Icon, desc }) => (
          <Link
            key={kind}
            href={href}
            className="vvd-bento-card flex flex-col justify-between gap-3 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <Icon className="h-5 w-5 text-[var(--vvd-accent)]" aria-hidden />
              <span className="font-mono-num rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                {count}
              </span>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                {label}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Featured Cards in Active Category */}
      {featured.length > 0 ? (
        <section className="space-y-2.5" aria-label="Registros em destaque">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Acesso rápido
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectArticle(item.id)}
                className="vvd-bento-card flex min-h-[76px] items-center gap-3 p-3 text-left"
              >
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-[var(--vvd-radius-sm)] object-cover"
                  />
                ) : (
                  <div className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-sm font-bold text-[var(--vvd-accent)]">
                    {item.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.name}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">{item.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* GM Template Shortcuts */}
      {gm && shortcuts.length > 0 ? (
        <section className="space-y-2" aria-label="Modelos rápidos do Mestre">
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            Criar a partir de um modelo
          </p>
          <div className="flex flex-wrap gap-2">
            {shortcuts.map((t) => (
              <button
                key={t.title}
                type="button"
                className="world-shortcut"
                onClick={() => onCreateFromTemplate(t)}
              >
                <Plus size={14} />
                {t.title}
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
