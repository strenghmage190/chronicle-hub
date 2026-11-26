"use client";

import { Building2, Eye, EyeOff, Link2, MapPin, Plus, Search, Trash2, User, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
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
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";

export function LocationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const wikiLabels = getSystemWikiLabels(campaign.system ?? "vtm_v5");

  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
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
    return () => {
      u1();
      u2();
      u3();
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

  const selectedLocation = useMemo(() => {
    if (filteredLocations.length === 0) return null;
    return (
      filteredLocations.find((l) => l.id === selectedId) ??
      locations.find((l) => l.id === selectedId) ??
      filteredLocations[0]
    );
  }, [filteredLocations, locations, selectedId]);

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

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Locais Importantes
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {wikiLabels.locationLabel}, pontos de interesse e responsáveis com links diretos.
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo Local
          </button>
        ) : null}
      </div>

      {/* Split-View Workspace */}
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 lg:max-h-[calc(100vh-11rem)]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar local ou região..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {loading ? (
              [1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
                />
              ))
            ) : filteredLocations.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum local disponível.
              </p>
            ) : (
              filteredLocations.map((loc) => {
                const isSelected = selectedLocation?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setSelectedId(loc.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition",
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-inner"
                        : "border-transparent bg-[var(--bg-base)]/60 hover:border-[var(--border)]",
                      !loc.isVisible && "border-dashed opacity-75"
                    )}
                  >
                    {loc.imageUrl ? (
                      <img
                        src={loc.imageUrl}
                        alt={loc.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                        <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {loc.name}
                        </span>
                        {isStoryteller ? (
                          loc.isVisible ? (
                            <Eye className="h-3 w-3 shrink-0 text-emerald-400" />
                          ) : (
                            <EyeOff className="h-3 w-3 shrink-0 text-amber-400" />
                          )
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {loc.district || "Região não informada"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Article + Infobox */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-5 shadow-xl">
          {!selectedLocation ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <MapPin className="mb-3 h-10 w-10 text-[var(--text-muted)]" />
              <p className="font-display text-lg text-[var(--text-primary)]">
                Nenhum local selecionado
              </p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1fr_290px]">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      {selectedLocation.name}
                    </h2>
                    {selectedLocation.district ? (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {selectedLocation.district}
                      </p>
                    ) : null}
                  </div>

                  {isStoryteller ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void updateLocation(campaign.id, selectedLocation.id, {
                            isVisible: !selectedLocation.isVisible,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
                      >
                        {selectedLocation.isVisible ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-emerald-400" /> Visível
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5 text-amber-400" /> Oculto
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(selectedLocation)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(selectedLocation)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {selectedLocation.rules ? (
                  <div className="rounded-xl border border-amber-800/40 bg-amber-950/20 p-3.5 text-xs text-amber-100">
                    <strong className="uppercase tracking-wider text-amber-300">
                      {wikiLabels.locationRulesLabel}:
                    </strong>{" "}
                    <span className="whitespace-pre-line">{selectedLocation.rules}</span>
                  </div>
                ) : null}

                <div>
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Descrição do Ambiente
                  </h3>
                  <MentionText
                    text={selectedLocation.description}
                    targets={mentionTargets}
                    emptyFallback="Sem descrição."
                  />
                </div>

                {/* Backlinks: NPCs frequenting this location + mentions */}
                {residentNpcs.length > 0 || textMentions.length > 0 ? (
                  <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                      <Link2 className="h-3.5 w-3.5" /> Presenças & Backlinks
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {residentNpcs.map((n) => (
                        <Link
                          key={n.id}
                          href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-700/40 bg-violet-950/30 px-2.5 py-1 text-xs text-violet-200 hover:border-violet-500"
                        >
                          <Users className="h-3 w-3" /> {n.name}
                        </Link>
                      ))}
                      {textMentions.map((m) => (
                        <Link
                          key={`${m.type}-${m.id}`}
                          href={m.href}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
                        >
                          @{m.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}

                {isStoryteller ? (
                  <SecretNotesPanel
                    campaignId={campaign.id}
                    entityType="location"
                    entityId={selectedLocation.id}
                    entityTitle={selectedLocation.name}
                  />
                ) : null}
              </div>

              {/* Lateral Infobox */}
              <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-base)]/90 p-4">
                {selectedLocation.imageUrl ? (
                  <img
                    src={selectedLocation.imageUrl}
                    alt={selectedLocation.name}
                    className="aspect-video w-full rounded-xl border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
                    <MapPin className="h-10 w-10 text-[var(--text-muted)]" />
                  </div>
                )}

                <div className="space-y-2.5 border-t border-[var(--border)] pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Bairro / Região:</span>
                    <span className="text-right font-medium text-[var(--text-primary)]">
                      {selectedLocation.district || "—"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Controlado por:</span>
                    {controllingFaction ? (
                      <Link
                        href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(controllingFaction.id)}`}
                        className="inline-flex items-center gap-1 text-right font-semibold text-amber-300 hover:underline"
                      >
                        <Building2 className="h-3 w-3 shrink-0" />
                        {controllingFaction.name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-secondary)]">—</span>
                    )}
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Responsável:</span>
                    {controllerNpc ? (
                      <Link
                        href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(controllerNpc.id)}`}
                        className="inline-flex items-center gap-1 text-right font-semibold text-violet-300 hover:underline"
                      >
                        <User className="h-3 w-3 shrink-0" />
                        {controllerNpc.name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-secondary)]">—</span>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </div>

      {/* Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : "Novo Local Importante"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nome do Local</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Bairro / Região</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <ImageUpload label="Imagem do Local (opcional)" value={imageUrl} onChange={setImageUrl} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                Controlado por ({wikiLabels.groupLabel})
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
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
              <label className="text-xs font-medium text-zinc-300">Responsável (NPC)</label>
              <select
                value={controllerNpcId}
                onChange={(e) => setControllerNpcId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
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
            <label className="text-xs font-medium text-zinc-300">
              {wikiLabels.locationRulesLabel}
            </label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">
              Descrição do Ambiente (use @ para vincular)
            </label>
            <MentionTextarea
              rows={3}
              value={description}
              onChange={setDescription}
              targets={mentionTargets}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4"
            />
            Visível para os jogadores
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
