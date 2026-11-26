"use client";

import { Building2, Eye, EyeOff, MapPin, Pencil, Plus, Trash2, User } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { DetailDrawer } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createLocation,
  deleteLocation,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateLocation,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";

export function LocationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();

  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [loading, setLoading] = useState(true);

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

  const [detailLocId, setDetailLocId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"dossier" | "secrets">("dossier");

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

  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const detailLoc = useMemo(
    () => locations.find((l) => l.id === detailLocId) ?? null,
    [locations, detailLocId]
  );

  const stats = useMemo(() => {
    const visibleCount = locations.filter((l) => l.isVisible).length;
    const controlledCount = locations.filter((l) => l.factionId).length;
    return [
      { value: locations.length, label: locations.length === 1 ? "Local" : "Locais", accent: true },
      ...(isStoryteller ? [{ value: visibleCount, label: "Revelados" }] : []),
      { value: controlledCount, label: "Sob domínio" },
    ];
  }, [locations, isStoryteller]);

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
        await createLocation(campaign.id, payload);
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

  const handleToggleVisibility = async (loc: CampaignLocation) => {
    if (!isStoryteller) return;
    try {
      await updateLocation(campaign.id, loc.id, {
        isVisible: !loc.isVisible,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao alterar visibilidade",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDelete = async (loc: CampaignLocation) => {
    if (!isStoryteller || !window.confirm(`Excluir "${loc.name}"?`)) return;
    try {
      await deleteLocation(campaign.id, loc.id);
      if (detailLocId === loc.id) setDetailLocId(null);
      pushToast({ title: "Local excluído", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir local",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const detailFac = detailLoc?.factionId ? factionMap.get(detailLoc.factionId) : undefined;
  const detailCtrl = detailLoc?.controllerNpcId ? npcMap.get(detailLoc.controllerNpcId) : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <PageHeroHeader
        title="Locais Importantes"
        subtitle="Pontos de interesse, bases, distritos e protocolos descobertos pelo grupo."
        stats={stats}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Novo Local
            </button>
          ) : null
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-glass h-72 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : locations.length === 0 ? (
        <div className="surface-glass rounded-2xl p-10 text-center">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhum local revelado ainda
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {isStoryteller
              ? "Adicione distritos, refúgios e cenas investigativas para o codex do mundo."
              : "Locais descobertos durante as sessões serão liberados aqui pelo Mestre."}
          </p>
          {isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeiro local
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => {
            const fac = loc.factionId ? factionMap.get(loc.factionId) : undefined;
            const ctrl = loc.controllerNpcId ? npcMap.get(loc.controllerNpcId) : undefined;

            return (
              <article
                key={loc.id}
                className={cn(
                  "surface-glass-interactive group flex flex-col justify-between overflow-hidden rounded-2xl",
                  !loc.isVisible && "border-dashed opacity-80"
                )}
              >
                <div>
                  {/* 16:9 Cover Banner */}
                  <button
                    type="button"
                    onClick={() => {
                      setDetailLocId(loc.id);
                      setDetailTab("dossier");
                    }}
                    className="relative block aspect-video w-full overflow-hidden border-b border-white/[0.08] text-left"
                    style={{
                      backgroundImage:
                        "radial-gradient(ellipse 85% 80% at 80% 15%, var(--accent-soft), transparent 70%), linear-gradient(135deg, var(--bg-surface-elevated), var(--bg-base))",
                    }}
                  >
                    {loc.imageUrl ? (
                      <img
                        src={loc.imageUrl}
                        alt={loc.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center opacity-35">
                        <MapPin className="h-12 w-12 text-[var(--accent-muted)]" strokeWidth={1.4} />
                      </div>
                    )}

                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.3) 55%, rgba(9,9,11,0.18) 100%)",
                      }}
                    />

                    <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
                      {loc.district ? (
                        <span className="truncate rounded-lg border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-medium text-zinc-200 backdrop-blur-md">
                          {loc.district}
                        </span>
                      ) : (
                        <span />
                      )}
                      {isStoryteller ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md",
                            loc.isVisible
                              ? "border-emerald-500/35 bg-emerald-950/65 text-emerald-200"
                              : "border-amber-500/35 bg-amber-950/65 text-amber-200"
                          )}
                        >
                          {loc.isVisible ? "Visível" : "Oculto"}
                        </span>
                      ) : null}
                    </div>

                    <div className="absolute right-3.5 bottom-2.5 left-3.5">
                      <h2 className="font-display truncate text-lg font-semibold text-white">
                        {loc.name}
                      </h2>
                    </div>
                  </button>

                  <div className="space-y-2.5 p-4">
                    {(fac || ctrl) ? (
                      <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        {fac ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-1">
                            <Building2 className="h-3 w-3 text-[var(--accent-muted)]" />
                            {fac.name}
                          </span>
                        ) : null}
                        {ctrl ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-1">
                            <User className="h-3 w-3 text-[var(--accent-muted)]" />
                            {ctrl.name}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    {loc.description ? (
                      <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {loc.description}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">
                        Sem descrição de ambiente registrada.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailLocId(loc.id);
                      setDetailTab("dossier");
                    }}
                    className="font-medium text-[var(--accent-muted)] hover:underline"
                  >
                    Abrir detalhes →
                  </button>

                  {isStoryteller ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleToggleVisibility(loc)}
                        className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-secondary)] hover:text-white"
                        title={loc.isVisible ? "Visível aos jogadores" : "Oculto"}
                      >
                        {loc.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(loc)}
                        aria-label={`Editar ${loc.name}`}
                        className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-secondary)] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(loc)}
                        aria-label={`Excluir ${loc.name}`}
                        className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Editor Modal with Fixed Footer */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : "Novo Local Importante"}
        subtitle="Configure capa, domínio, protocolos e visibilidade do local."
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="location-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        }
      >
        <form id="location-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Local
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Bairro / Região
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImageUpload
            label="Imagem do Local (opcional)"
            value={imageUrl}
            onChange={setImageUrl}
            showPreview
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Controlado por (Facção)
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Nenhuma</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Responsável (NPC)
              </label>
              <select
                value={controllerNpcId}
                onChange={(e) => setControllerNpcId(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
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

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Regras / Protocolos do Local
            </label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="input-dark w-full rounded-xl p-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Descrição do Ambiente
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-dark w-full rounded-xl p-2.5 text-sm"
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

      {/* Rich Detail Drawer */}
      <DetailDrawer
        open={Boolean(detailLoc)}
        onClose={() => setDetailLocId(null)}
        title={detailLoc?.name ?? ""}
        subtitle={detailLoc?.district || "Local do cenário"}
        coverUrl={detailLoc?.imageUrl}
        coverFallbackIcon={<MapPin className="h-14 w-14 text-[var(--accent-muted)]" />}
        badges={
          detailLoc && isStoryteller ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md",
                detailLoc.isVisible
                  ? "border-emerald-500/35 bg-emerald-950/65 text-emerald-200"
                  : "border-amber-500/35 bg-amber-950/65 text-amber-200"
              )}
            >
              {detailLoc.isVisible ? "Visível" : "Oculto"}
            </span>
          ) : null
        }
        headerActions={
          detailLoc && isStoryteller ? (
            <>
              <button
                type="button"
                onClick={() => openEdit(detailLoc)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-black/55 px-3 text-xs font-medium text-zinc-200 backdrop-blur-md hover:bg-black/80 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(detailLoc)}
                aria-label="Excluir local"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-black/55 text-zinc-300 backdrop-blur-md hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : null
        }
        tabs={
          isStoryteller
            ? [
                { id: "dossier", label: "Detalhes do Local" },
                { id: "secrets", label: "Segredos do Mestre" },
              ]
            : undefined
        }
        activeTab={detailTab}
        onTabChange={(id) => setDetailTab(id as "dossier" | "secrets")}
      >
        {detailLoc ? (
          detailTab === "secrets" && isStoryteller ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="location"
              entityId={detailLoc.id}
              entityTitle={detailLoc.name}
            />
          ) : (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-2xl border border-white/[0.08] bg-black/40 p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Região</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailLoc.district || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Domínio</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailFac?.name || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Responsável</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailCtrl?.name || "—"}
                  </p>
                </div>
              </div>

              {detailLoc.rules ? (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-950/25 p-4 text-xs leading-relaxed text-amber-100">
                  <p className="mb-1 font-semibold text-amber-200">
                    Regras & Protocolos do Local
                  </p>
                  <p className="whitespace-pre-line">{detailLoc.rules}</p>
                </div>
              ) : null}

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                  Descrição do Ambiente
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                  {detailLoc.description || "Sem descrição."}
                </p>
              </div>
            </div>
          )
        ) : null}
      </DetailDrawer>
    </div>
  );
}
