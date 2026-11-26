"use client";

import { Building2, Eye, EyeOff, MapPin, Pencil, Plus, Trash2, Users } from "lucide-react";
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
  createFaction,
  deleteFaction,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateFaction,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";

export function FactionsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();

  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");

  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignFaction | null>(null);
  const [name, setName] = useState("");
  const [crestUrl, setCrestUrl] = useState<string | null>(null);
  const [leaderName, setLeaderName] = useState("");
  const [territories, setTerritories] = useState("");
  const [philosophy, setPhilosophy] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [detailFactionId, setDetailFactionId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"dossier" | "secrets">("dossier");

  useEffect(() => {
    setLoading(true);
    const u1 = subscribeCampaignFactions(
      campaign.id,
      isStoryteller,
      (list) => {
        setFactions(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar facções",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const u2 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u3 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const detailFaction = useMemo(
    () => factions.find((f) => f.id === detailFactionId) ?? null,
    [factions, detailFactionId]
  );

  const stats = useMemo(() => {
    const linkedNpcTotal = npcs.filter((n) => n.details?.factionId).length;
    const linkedLocTotal = locations.filter((l) => l.factionId).length;
    return [
      { value: factions.length, label: sysMeta.factionLabel, accent: true },
      { value: linkedNpcTotal, label: "NPCs vinculados" },
      { value: linkedLocTotal, label: "Locais controlados" },
    ];
  }, [factions.length, npcs, locations, sysMeta.factionLabel]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCrestUrl(null);
    setLeaderName("");
    setTerritories("");
    setPhilosophy("");
    setIsVisible(false);
    setEditorOpen(true);
  };

  const openEdit = (f: CampaignFaction) => {
    setEditing(f);
    setName(f.name);
    setCrestUrl(f.crestUrl);
    setLeaderName(f.leaderName);
    setTerritories(f.territories);
    setPhilosophy(f.philosophy);
    setIsVisible(f.isVisible);
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      if (editing) {
        await updateFaction(campaign.id, editing.id, {
          name,
          crestUrl,
          leaderName,
          territories,
          philosophy,
          isVisible,
        });
        pushToast({ title: "Organização atualizada!", variant: "success" });
      } else {
        await createFaction(campaign.id, {
          name,
          crestUrl,
          leaderName,
          territories,
          philosophy,
          isVisible,
        });
        pushToast({ title: "Organização criada!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (f: CampaignFaction) => {
    if (!isStoryteller) return;
    try {
      await updateFaction(campaign.id, f.id, {
        isVisible: !f.isVisible,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao alterar visibilidade",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDelete = async (f: CampaignFaction) => {
    if (!isStoryteller || !window.confirm(`Excluir "${f.name}"?`)) return;
    try {
      await deleteFaction(campaign.id, f.id);
      if (detailFactionId === f.id) setDetailFactionId(null);
      pushToast({ title: "Organização excluída", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir organização",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <PageHeroHeader
        title={sysMeta.factionLabel}
        subtitle="Grupos, organizações e forças políticas da campanha com vínculos de NPCs e territórios."
        stats={stats}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Nova Organização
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
      ) : factions.length === 0 ? (
        <div className="surface-glass rounded-2xl p-10 text-center">
          <Building2 className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhuma organização cadastrada
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {isStoryteller
              ? "Crie facções, seitas ou divisões para organizar os poderes que atuam no cenário."
              : "Organizações reveladas pelo Mestre aparecerão neste codex."}
          </p>
          {isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar organização
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {factions.map((fac) => {
            const linkedNpcs = npcs.filter((n) => n.details?.factionId === fac.id);
            const linkedLocs = locations.filter((l) => l.factionId === fac.id);

            return (
              <article
                key={fac.id}
                className={cn(
                  "surface-glass-interactive group flex flex-col justify-between overflow-hidden rounded-2xl",
                  !fac.isVisible && "border-dashed opacity-80"
                )}
              >
                <div>
                  {/* 16:9 Visual Cover Banner */}
                  <button
                    type="button"
                    onClick={() => {
                      setDetailFactionId(fac.id);
                      setDetailTab("dossier");
                    }}
                    className="relative block aspect-video w-full overflow-hidden border-b border-white/[0.08] text-left"
                    style={{
                      backgroundImage:
                        "radial-gradient(ellipse 85% 80% at 80% 15%, var(--accent-soft), transparent 70%), linear-gradient(135deg, var(--bg-surface-elevated), var(--bg-base))",
                    }}
                  >
                    {fac.crestUrl ? (
                      <img
                        src={fac.crestUrl}
                        alt={fac.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center opacity-35">
                        <Building2 className="h-12 w-12 text-[var(--accent-muted)]" strokeWidth={1.4} />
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
                      {isStoryteller ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md",
                            fac.isVisible
                              ? "border-emerald-500/35 bg-emerald-950/65 text-emerald-200"
                              : "border-amber-500/35 bg-amber-950/65 text-amber-200"
                          )}
                        >
                          {fac.isVisible ? (
                            <>
                              <Eye className="h-3 w-3" /> Visível
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" /> Oculta
                            </>
                          )}
                        </span>
                      ) : (
                        <span />
                      )}

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] text-zinc-200 backdrop-blur-md">
                          <Users className="h-3 w-3 text-[var(--accent-muted)]" />
                          {linkedNpcs.length}
                        </span>
                        <span className="font-mono-num inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] text-zinc-200 backdrop-blur-md">
                          <MapPin className="h-3 w-3 text-[var(--accent-muted)]" />
                          {linkedLocs.length}
                        </span>
                      </div>
                    </div>

                    <div className="absolute right-3.5 bottom-2.5 left-3.5">
                      <h2 className="font-display truncate text-lg font-semibold text-white">
                        {fac.name}
                      </h2>
                    </div>
                  </button>

                  <div className="space-y-2.5 p-4">
                    {fac.leaderName ? (
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        <span className="text-[var(--text-muted)]">Liderança:</span>{" "}
                        <span className="font-medium text-[var(--text-primary)]">
                          {fac.leaderName}
                        </span>
                      </p>
                    ) : null}

                    {fac.philosophy ? (
                      <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {fac.philosophy}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">
                        Sem resumo de ideologia registrado.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailFactionId(fac.id);
                      setDetailTab("dossier");
                    }}
                    className="font-medium text-[var(--accent-muted)] hover:underline"
                  >
                    Abrir dossiê →
                  </button>

                  {isStoryteller ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleToggleVisibility(fac)}
                        className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-secondary)] hover:text-white"
                        title={fac.isVisible ? "Visível aos jogadores" : "Oculto"}
                      >
                        {fac.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(fac)}
                        aria-label={`Editar ${fac.name}`}
                        className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-secondary)] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(fac)}
                        aria-label={`Excluir ${fac.name}`}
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
        title={editing ? `Editar ${editing.name}` : "Nova Organização"}
        subtitle="Defina brasão/capa, liderança, territórios e visibilidade."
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
              form="faction-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        }
      >
        <form id="faction-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Nome
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <ImageUpload
            label="Brasão / Capa 16:9 (opcional)"
            value={crestUrl}
            onChange={setCrestUrl}
            showPreview
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Líder Conhecido
              </label>
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Territórios / Atuação
              </label>
              <input
                type="text"
                value={territories}
                onChange={(e) => setTerritories(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Ideologia / Resumo
            </label>
            <textarea
              rows={4}
              value={philosophy}
              onChange={(e) => setPhilosophy(e.target.value)}
              className="input-dark w-full rounded-xl p-3 text-sm"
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
        open={Boolean(detailFaction)}
        onClose={() => setDetailFactionId(null)}
        title={detailFaction?.name ?? ""}
        subtitle={
          detailFaction?.leaderName ? `Liderança: ${detailFaction.leaderName}` : "Organização"
        }
        coverUrl={detailFaction?.crestUrl}
        coverFallbackIcon={<Building2 className="h-14 w-14 text-[var(--accent-muted)]" />}
        badges={
          detailFaction && isStoryteller ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md",
                detailFaction.isVisible
                  ? "border-emerald-500/35 bg-emerald-950/65 text-emerald-200"
                  : "border-amber-500/35 bg-amber-950/65 text-amber-200"
              )}
            >
              {detailFaction.isVisible ? "Visível" : "Oculta"}
            </span>
          ) : null
        }
        headerActions={
          detailFaction && isStoryteller ? (
            <>
              <button
                type="button"
                onClick={() => openEdit(detailFaction)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-black/55 px-3 text-xs font-medium text-zinc-200 backdrop-blur-md hover:bg-black/80 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(detailFaction)}
                aria-label="Excluir organização"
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
                { id: "dossier", label: "Visão Geral" },
                { id: "secrets", label: "Segredos do Mestre" },
              ]
            : undefined
        }
        activeTab={detailTab}
        onTabChange={(id) => setDetailTab(id as "dossier" | "secrets")}
      >
        {detailFaction ? (
          detailTab === "secrets" && isStoryteller ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="faction"
              entityId={detailFaction.id}
              entityTitle={detailFaction.name}
            />
          ) : (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-2xl border border-white/[0.08] bg-black/40 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Líder Conhecido</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailFaction.leaderName || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Territórios</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailFaction.territories || "—"}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                  Ideologia & História
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                  {detailFaction.philosophy || "Sem descrição."}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-4">
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <Users className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                    NPCs Vinculados
                  </h4>
                  {npcs.filter((n) => n.details?.factionId === detailFaction.id).length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">Nenhum NPC vinculado.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                      {npcs
                        .filter((n) => n.details?.factionId === detailFaction.id)
                        .map((n) => (
                          <li key={n.id} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                            {n.name}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-4">
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                    Locais Controlados
                  </h4>
                  {locations.filter((l) => l.factionId === detailFaction.id).length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">Nenhum local vinculado.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                      {locations
                        .filter((l) => l.factionId === detailFaction.id)
                        .map((l) => (
                          <li key={l.id} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                            {l.name}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )
        ) : null}
      </DetailDrawer>
    </div>
  );
}
