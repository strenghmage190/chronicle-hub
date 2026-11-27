"use client";

import { Building2, Eye, EyeOff, Link2, MapPin, Pencil, Plus, Radio, Search, Trash2, User, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, CoverArt, FogSeal, RpgPanel } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import { subscribeMapPins } from "@/lib/firebase/map";
import {
  createLocation,
  deleteLocation,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateLocation,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";

export function LocationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const wikiLabels = getSystemWikiLabels(campaign.system ?? "vtm_v5");

  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [mapPins, setMapPins] = useState<CampaignMapPin[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignLocation | null>(null);
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [factionId, setFactionId] = useState("");
  const [controllerNpcId, setControllerNpcId] = useState("");
  const [rules, setRules] = useState("");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const u1 = subscribeCampaignLocations(
      campaign.id,
      isStoryteller,
      (list) => {
        setLocations(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar locais",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const u2 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u3 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u4 = subscribeMapPins(campaign.id, isStoryteller, setMapPins);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const querySelected = searchParams.get("selected");
  useEffect(() => {
    if (querySelected) {
      setSelectedId(querySelected);
    }
  }, [querySelected]);

  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const pinByLocationId = useMemo(() => {
    const map = new Map<string, CampaignMapPin>();
    for (const p of mapPins) {
      if (p.locationId && !map.has(p.locationId)) {
        map.set(p.locationId, p);
      }
    }
    return map;
  }, [mapPins]);
  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const filteredLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.district.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q)
    );
  }, [locations, search]);

  const selectedLocation = useMemo(
    () => (selectedId ? locations.find((l) => l.id === selectedId) ?? null : null),
    [locations, selectedId]
  );


  const openCreate = () => {
    setEditing(null);
    setName("");
    setDistrict("");
    setImageUrl(null);
    setFactionId("");
    setControllerNpcId("");
    setRules("");
    setDescription("");
    setIsVisible(false);
    setEditorOpen(true);
  };

  const openEdit = (loc: CampaignLocation) => {
    setEditing(loc);
    setName(loc.name);
    setDistrict(loc.district);
    setImageUrl(loc.imageUrl);
    setFactionId(loc.factionId ?? "");
    setControllerNpcId(loc.controllerNpcId ?? "");
    setRules(loc.rules);
    setDescription(loc.description);
    setIsVisible(loc.isVisible);
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      const payload = {
        name,
        district,
        imageUrl,
        factionId: factionId || null,
        controllerNpcId: controllerNpcId || null,
        rules,
        description,
        isVisible,
      };
      if (editing) {
        await updateLocation(campaign.id, editing.id, payload);
        pushToast({ title: "Local atualizado!", variant: "success" });
      } else {
        const createdId = await createLocation(campaign.id, payload);
        setSelectedId(createdId);
        pushToast({ title: "Local criado!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar local",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (loc: CampaignLocation) => {
    if (!isStoryteller || !window.confirm(`Excluir "${loc.name}"?`)) return;
    await deleteLocation(campaign.id, loc.id);
    if (selectedId === loc.id) setSelectedId(null);
  };

  const controllingFaction = selectedLocation?.factionId
    ? factionMap.get(selectedLocation.factionId)
    : undefined;
  const controllerNpc = selectedLocation?.controllerNpcId
    ? npcMap.get(selectedLocation.controllerNpcId)
    : undefined;
  const residentNpcs = useMemo(() => {
    if (!selectedLocation) return [];
    return npcs.filter((n) => n.details?.locationId === selectedLocation.id);
  }, [npcs, selectedLocation]);
  const textMentions = useMemo(() => {
    if (!selectedLocation) return [];
    return extractMentionedTargets(selectedLocation.description, mentionTargets);
  }, [selectedLocation, mentionTargets]);

  const npcCountByLocation = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of npcs) {
      const id = n.details?.locationId;
      if (id) m.set(id, (m.get(id) ?? 0) + 1);
    }
    return m;
  }, [npcs]);

  const linkedNpcTotal = useMemo(
    () => npcs.filter((n) => n.details?.locationId).length,
    [npcs]
  );

  const actionBtn =
    "inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.14] bg-black/60 px-3 text-xs font-medium text-zinc-200 transition hover:bg-black/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <CampaignHero
        title="Locais importantes"
        epigraph={`${wikiLabels.locationLabel}, pontos de interesse e responsáveis, tudo com links diretos.`}
        icon={<MapPin className="h-7 w-7" strokeWidth={1.5} />}
        stats={[
          { label: "Locais", value: locations.length },
          { label: "NPCs vinculados", value: linkedNpcTotal },
        ]}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
            >
              <Plus className="h-4 w-4" />
              Novo local
            </button>
          ) : null
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar por nome, região ou descrição"
          aria-label="Filtrar locais"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[4/3] animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : filteredLocations.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <MapPin className="mb-3 h-10 w-10 text-[var(--accent-muted)]" strokeWidth={1.5} />
          <p className="font-display text-lg text-[var(--text-primary)]">
            {locations.length === 0 ? "O mapa ainda está em branco" : "Nenhum local encontrado"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            {locations.length === 0
              ? isStoryteller
                ? "Registre o primeiro local da sua crônica para que NPCs e organizações possam se ligar a ele."
                : "O Mestre ainda não revelou nenhum local."
              : "Tente outro termo de busca ou limpe o filtro."}
          </p>
          {locations.length === 0 && isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeiro local
            </button>
          ) : search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 rounded-xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Limpar filtro
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredLocations.map((loc, idx) => {
            const ctrlNpc = loc.controllerNpcId ? npcMap.get(loc.controllerNpcId) : undefined;
            const ctrlFaction = loc.factionId ? factionMap.get(loc.factionId) : undefined;
            const controllerName = ctrlNpc?.name ?? ctrlFaction?.name;
            const count = npcCountByLocation.get(loc.id) ?? 0;
            const hidden = isStoryteller && !loc.isVisible;
            return (
              <RpgPanel
                key={loc.id}
                as="article"
                interactive
                dossierLabel={`LOCAL #${String(idx + 1).padStart(2, "0")}`}
                className={cn("cv-card group relative", hidden && "border-dashed")}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(loc.id)}
                  aria-label={`Abrir ${loc.name}`}
                  className="flex w-full flex-col text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <CoverArt
                    url={loc.imageUrl}
                    seed={loc.id}
                    icon={<MapPin className="h-14 w-14" strokeWidth={1.25} />}
                  >
                    {isStoryteller ? (
                      <div className="absolute top-2.5 right-2.5">
                        <FogSeal state={loc.isVisible ? "revealed" : "hidden"} />
                      </div>
                    ) : null}
                    <div className="absolute right-3 bottom-2.5 left-3">
                      <h2 className="font-display truncate text-xl font-semibold text-white">
                        {loc.name}
                      </h2>
                      <p className="truncate text-xs text-zinc-300">
                        {loc.district || "Região não informada"}
                      </p>
                    </div>
                  </CoverArt>
                  <div className="space-y-2.5 p-3.5">
                    <p className="line-clamp-2 min-h-[2.5rem] text-sm text-[var(--text-secondary)]">
                      {loc.description || "Ainda sem descrição."}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-1 text-[var(--text-primary)]">
                        {ctrlNpc ? (
                          <User className="h-3 w-3 shrink-0" />
                        ) : (
                          <Building2 className="h-3 w-3 shrink-0" />
                        )}
                        <span className="truncate">{controllerName ?? "Sem controlador"}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[var(--text-muted)]">
                        <Users className="h-3.5 w-3.5" />
                        <span className="font-mono-num">{count}</span>
                        <span className="sr-only">NPCs vinculados</span>
                      </span>
                    </div>
                  </div>
                </button>
              </RpgPanel>
            );
          })}
        </div>
      )}

      {selectedLocation ? (
        <DetailDrawer
          open={!!selectedLocation}
        onClose={() => setSelectedId(null)}
        title={selectedLocation?.name ?? ""}
        subtitle={selectedLocation?.district || undefined}
        seed={selectedLocation?.id}
        coverUrl={selectedLocation?.imageUrl}
        coverFallbackIcon={<MapPin className="h-20 w-20" strokeWidth={1.25} />}
        badges={
          isStoryteller && selectedLocation ? (
            <FogSeal state={selectedLocation.isVisible ? "revealed" : "hidden"} />
          ) : null
        }
        headerActions={
          selectedLocation ? (
            <>
              {pinByLocationId.has(selectedLocation.id) ? (
                <Link
                  href={`/c/${campaign.id}/map?pin=${encodeURIComponent(pinByLocationId.get(selectedLocation.id)!.id)}`}
                  className={actionBtn}
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-muted)]" /> Ver no Mapa
                </Link>
              ) : isStoryteller ? (
                <Link
                  href={`/c/${campaign.id}/map?placeLocation=${encodeURIComponent(selectedLocation.id)}`}
                  className={actionBtn}
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-muted)]" /> Colocar no Mapa
                </Link>
              ) : null}
              {isStoryteller ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) return;
                      void publishSpotlight(campaign.id, {
                        kind: "location",
                        title: selectedLocation.name,
                        subtitle: selectedLocation.district || wikiLabels.locationLabel,
                        imageUrl: selectedLocation.imageUrl,
                        body: selectedLocation.description || selectedLocation.rules,
                        triggeredBy: user.uid,
                      });
                      pushToast({ title: "Local exibido para toda a mesa!", variant: "success" });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/70 px-3 text-xs font-medium text-amber-200 transition hover:bg-amber-900"
                  >
                    <Radio className="h-3.5 w-3.5" /> Mostrar p/ mesa
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void updateLocation(campaign.id, selectedLocation.id, {
                        isVisible: !selectedLocation.isVisible,
                      })
                    }
                    className={actionBtn}
                  >
                    {selectedLocation.isVisible ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Ocultar
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Revelar
                      </>
                    )}
                  </button>
                  <button type="button" onClick={() => openEdit(selectedLocation)} className={actionBtn}>
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(selectedLocation)}
                    aria-label="Excluir local"
                    className={cn(actionBtn, "w-10 justify-center px-0 hover:text-red-400")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              ) : null}
            </>
          ) : null
        }
        infobox={
          selectedLocation ? (
            <>
              <InfoboxRow label="Bairro / região">{selectedLocation.district || "—"}</InfoboxRow>
              <InfoboxRow label="Controlado por">
                {controllingFaction ? (
                  <Link
                    href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(controllingFaction.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    <Building2 className="h-3 w-3 shrink-0" />
                    {controllingFaction.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              <InfoboxRow label="Responsável">
                {controllerNpc ? (
                  <Link
                    href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(controllerNpc.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    <User className="h-3 w-3 shrink-0" />
                    {controllerNpc.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              {selectedLocation.rules ? (
                <InfoboxRow label={wikiLabels.locationRulesLabel}>
                  <span className="whitespace-pre-line">{selectedLocation.rules}</span>
                </InfoboxRow>
              ) : null}
              <InfoboxRow label="NPCs vinculados">
                <span className="font-mono-num">{residentNpcs.length}</span>
              </InfoboxRow>
            </>
          ) : null
        }
        secrets={
          isStoryteller && selectedLocation ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="location"
              entityId={selectedLocation.id}
              entityTitle={selectedLocation.name}
            />
          ) : null
        }
      >
        {selectedLocation ? (
          <>
            <section className="rpg-prose">
              <h3 className="font-display">Descrição do ambiente</h3>
              <MentionText
                text={selectedLocation.description}
                targets={mentionTargets}
                emptyFallback="Sem descrição."
              />
            </section>

            {selectedLocation.rules ? (
              <section className="rpg-prose">
                <h3 className="font-display">{wikiLabels.locationRulesLabel}</h3>
                <MentionText text={selectedLocation.rules} targets={mentionTargets} />
              </section>
            ) : null}

            {residentNpcs.length > 0 || textMentions.length > 0 ? (
              <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
                <h3 className="font-display flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <Link2 className="h-3.5 w-3.5" /> Presenças e backlinks
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {residentNpcs.map((n) => (
                    <Link
                      key={n.id}
                      href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Users className="h-3 w-3" /> {n.name}
                    </Link>
                  ))}
                  {textMentions.map((m) => (
                    <Link
                      key={`${m.type}-${m.id}`}
                      href={m.href}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
                    >
                      @{m.name}
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}
        </DetailDrawer>
      ) : null}
      {/* Editor Modal */}
      {editorOpen ? (
        <Modal
          open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : "Novo Local Importante"}
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="location-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        }
      >
        <form id="location-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Nome do Local</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Bairro / Região</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <ImageUpload
            label="Imagem do Local (opcional)"
            value={imageUrl}
            onChange={setImageUrl}
            aspect="free"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Controlado por ({wikiLabels.groupLabel})
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="">Nenhuma</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Responsável (NPC)</label>
              <select
                value={controllerNpcId}
                onChange={(e) => setControllerNpcId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="">Nenhum</option>
                {npcs.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              {wikiLabels.locationRulesLabel}
            </label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-2.5 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Descrição do Ambiente (use @ para vincular)
            </label>
            <MentionTextarea
              rows={3}
              value={description}
              onChange={setDescription}
              targets={mentionTargets}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Visível para os jogadores
          </label>
        </form>
        </Modal>
      ) : null}
    </div>
  );
}
