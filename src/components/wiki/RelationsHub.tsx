"use client";

import { Building2, HeartHandshake, MapPin, Network, Search, ShieldAlert, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  NpcComposite,
  NpcRelationship,
} from "@/lib/v5/types";

const RELATION_META: Record<
  NpcRelationship,
  { label: string; badgeClass: string }
> = {
  ally: {
    label: "Aliados",
    badgeClass: "border-emerald-500/35 bg-emerald-950/50 text-emerald-200",
  },
  neutral: {
    label: "Neutros",
    badgeClass: "border-white/[0.14] bg-white/[0.06] text-zinc-200",
  },
  hostile: {
    label: "Hostis",
    badgeClass: "border-rose-500/40 bg-rose-950/55 text-rose-200",
  },
  unknown: {
    label: "Desconhecidos",
    badgeClass: "border-amber-500/35 bg-amber-950/45 text-amber-200",
  },
};

export function RelationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [search, setSearch] = useState("");
  const [relFilter, setRelFilter] = useState<NpcRelationship | "all">("all");

  useEffect(() => {
    const unsubs = [
      subscribeCampaignCharacters(campaign.id, setCharacters, () => {}),
      subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs, () => {}),
      subscribeCampaignFactions(campaign.id, isStoryteller, setFactions, () => {}),
      subscribeCampaignLocations(campaign.id, isStoryteller, setLocations, () => {}),
    ];
    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [campaign.id, isStoryteller]);

  const factionMap = useMemo(
    () => new Map(factions.map((f) => [f.id, f.name])),
    [factions]
  );
  const locationMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l.name])),
    [locations]
  );

  const stats = useMemo(() => {
    const allies = npcs.filter((n) => n.relationship === "ally").length;
    return [
      { value: characters.length, label: "Personagens", accent: true },
      { value: npcs.length, label: "NPCs" },
      { value: allies, label: "Aliados" },
    ];
  }, [characters.length, npcs]);

  const normalized = search.trim().toLowerCase();

  const filteredCharacters = useMemo(() => {
    if (!normalized) return characters;
    return characters.filter((ch) =>
      `${ch.name} ${ch.clan} ${ch.sire} ${ch.playerName}`.toLowerCase().includes(normalized)
    );
  }, [characters, normalized]);

  const filteredNpcs = useMemo(() => {
    return npcs.filter((npc) => {
      if (relFilter !== "all" && npc.relationship !== relFilter) return false;
      if (!normalized) return true;
      const facName = npc.details?.factionId ? factionMap.get(npc.details.factionId) ?? "" : "";
      const locName = npc.details?.locationId ? locationMap.get(npc.details.locationId) ?? "" : "";
      return `${npc.name} ${npc.details?.affiliation ?? ""} ${npc.details?.roleTitle ?? ""} ${facName} ${locName}`
        .toLowerCase()
        .includes(normalized);
    });
  }, [npcs, relFilter, normalized, factionMap, locationMap]);

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-5 sm:px-6 sm:py-7">
      <PageHeroHeader
        title="Relações & Linhagens"
        subtitle="Conexões entre personagens, vínculos familiares, facções e contatos da campanha."
        stats={stats}
        actions={
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por nome, facção ou vínculo..."
              className="input-dark h-10 w-full rounded-xl pr-3 pl-9 text-xs"
            />
          </div>
        }
      />

      {/* Player Characters Lineage & Touchstones */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <HeartHandshake className="h-4 w-4 text-[var(--accent-muted)]" strokeWidth={1.75} />
            Personagens, {sysMeta.affiliationLabel} & Vínculos
          </h2>
          <Link
            href={`/c/${campaign.id}/characters`}
            className="text-xs font-medium text-[var(--accent-muted)] hover:underline"
          >
            Abrir fichas
          </Link>
        </div>

        {filteredCharacters.length === 0 ? (
          <div className="surface-glass rounded-2xl p-6 text-center text-xs text-[var(--text-muted)]">
            Nenhum personagem correspondente encontrado.
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCharacters.map((ch) => (
              <Link
                key={ch.id}
                href={`/c/${campaign.id}/characters/${ch.id}`}
                className="surface-glass-interactive group rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] bg-black/50">
                    {ch.avatarUrl ? (
                      <img src={ch.avatarUrl} alt={ch.name} className="h-full w-full object-cover" />
                    ) : (
                      <UserRound className="h-4 w-4 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-white">
                      {ch.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {ch.clan || sysMeta.affiliationLabel} · {ch.playerName}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs">
                  {ch.sire ? (
                    <p className="text-[var(--text-secondary)]">
                      <span className="text-[var(--text-muted)]">Senhor / Mentor:</span> {ch.sire}
                    </p>
                  ) : null}
                  {ch.touchstones && ch.touchstones.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {ch.touchstones.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className="rounded-md border border-white/[0.08] bg-black/45 px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Sem pilares / vínculos familiares registrados
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* NPCs Relationship Graph List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Network className="h-4 w-4 text-[var(--accent-muted)]" strokeWidth={1.75} />
            Rede de Contatos & NPCs
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "ally", "neutral", "hostile", "unknown"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRelFilter(key)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                  relFilter === key
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-white/[0.08] bg-black/40 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {key === "all" ? "Todos" : RELATION_META[key].label}
              </button>
            ))}
          </div>
        </div>

        {filteredNpcs.length === 0 ? (
          <div className="surface-glass rounded-2xl p-8 text-center">
            <Users className="mx-auto h-6 w-6 text-[var(--text-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">
              Nenhum NPC visível nesta categoria
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              NPCs revelados e suas alianças com facções e locais aparecem aqui automaticamente.
            </p>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNpcs.map((npc) => {
              const rel = RELATION_META[npc.relationship] ?? RELATION_META.unknown;
              const facName = npc.details?.factionId
                ? factionMap.get(npc.details.factionId)
                : null;
              const locName = npc.details?.locationId
                ? locationMap.get(npc.details.locationId)
                : null;

              return (
                <Link
                  key={npc.id}
                  href={`/c/${campaign.id}/npcs`}
                  className="surface-glass-interactive rounded-2xl p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] bg-black/50">
                        {npc.avatarUrl ? (
                          <img src={npc.avatarUrl} alt={npc.name} className="h-full w-full object-cover" />
                        ) : (
                          <Users className="h-4 w-4 text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display truncate text-sm font-semibold text-[var(--text-primary)]">
                          {npc.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {npc.details?.roleTitle || npc.details?.affiliation || "Identidade parcial"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium",
                        rel.badgeClass
                      )}
                    >
                      {rel.label}
                    </span>
                  </div>

                  {(facName || locName || npc.visibilityState === "hidden") ? (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/[0.08] pt-2.5 text-[11px] text-[var(--text-secondary)]">
                      {facName ? (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-[var(--accent-muted)]" />
                          {facName}
                        </span>
                      ) : null}
                      {locName ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[var(--accent-muted)]" />
                          {locName}
                        </span>
                      ) : null}
                      {npc.visibilityState === "hidden" ? (
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <ShieldAlert className="h-3 w-3" />
                          Oculto dos jogadores
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
