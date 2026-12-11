"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { recordExpedition } from "@/lib/firebase/expeditions";
import { refugeExpeditionParty } from "@/lib/systems/refugeWorkers";
import { emptyCargo, type Expedition } from "@/lib/systems/expedition";
import { REFUGIO_RESERVE_TYPE_META, type GroupSheetData } from "@/lib/systems/groupSheet";
import { cn, safeUuid } from "@/lib/utils";
import type { CampaignMapHex, CharacterData } from "@/lib/v5/types";

interface QuickExpeditionModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  userId: string | null;
  groupSheet: GroupSheetData;
  characters: CharacterData[];
  expeditions: Expedition[];
  canEdit: boolean;
  initialDestination?: string;
  targetHex?: CampaignMapHex | null;
  onMarkTargetHex?: (
    hex: CampaignMapHex,
    mode: "scarce" | "depleted" | "looted"
  ) => Promise<void>;
}

export function QuickExpeditionModal({
  open,
  onClose,
  campaignId,
  userId,
  groupSheet,
  characters,
  expeditions,
  canEdit,
  initialDestination = "",
  targetHex = null,
  onMarkTargetHex,
}: QuickExpeditionModalProps) {
  const { pushToast } = useToast();
  const availableParty = [...characters, ...refugeExpeditionParty(groupSheet.assimilacao.workers)];
  const awayExpeditions = expeditions.filter((e) => e.status === "away");
  const [tab, setTab] = useState<"new" | "away">(
    awayExpeditions.length > 0 && !initialDestination ? "away" : "new"
  );
  const [title, setTitle] = useState(initialDestination);
  const [selectedParty, setSelectedParty] = useState<string[]>([]);
  const [carried, setCarried] = useState(emptyCargo);
  const [busy, setBusy] = useState(false);
  const [returnedHexPrompt, setReturnedHexPrompt] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(initialDestination);
      setSelectedParty([]);
      setCarried(emptyCargo());
      setReturnedHexPrompt(false);
      setTab(awayExpeditions.length > 0 && !initialDestination ? "away" : "new");
    }
  }, [open, initialDestination, awayExpeditions.length]);

  const toggleMember = (id: string) => {
    setSelectedParty((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleLaunch = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId || !canEdit || busy) return;
    const party = availableParty
      .filter((c) => selectedParty.includes(c.id))
      .map(({ id, name }) => ({ id, name }));
    if (party.length === 0) {
      pushToast({ title: "Escolha ao menos um integrante", variant: "error" });
      return;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      pushToast({ title: "Informe o destino da expedição", variant: "error" });
      return;
    }

    setBusy(true);
    try {
      await recordExpedition(campaignId, groupSheet.id, userId, {
        id: safeUuid(),
        title: cleanTitle,
        party,
        carried,
        status: "away",
      });
      pushToast({ title: `Expedição "${cleanTitle}" iniciada`, variant: "success" });
      setTab("away");
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : "Erro ao iniciar expedição",
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleReturn = async (trip: Expedition, e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId || !canEdit || busy) return;
    const f = new FormData(e.currentTarget);
    const consumed = emptyCargo();
    const found = emptyCargo();
    for (const { key } of REFUGIO_RESERVE_TYPE_META) {
      consumed[key] = Math.max(0, Number(f.get(`used_${key}`) ?? 0));
      found[key] = Math.max(0, Number(f.get(`found_${key}`) ?? 0));
    }
    const wounds = String(f.get("wounds") ?? "").trim();

    setBusy(true);
    try {
      await recordExpedition(campaignId, groupSheet.id, userId, trip, {
        consumed,
        found,
        wounds,
      });
      pushToast({
        title: `Retorno de "${trip.title}" registrado no Refúgio`,
        variant: "success",
      });
      if (targetHex && onMarkTargetHex) {
        setReturnedHexPrompt(true);
      } else {
        onClose();
      }
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : "Erro ao registrar retorno",
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Expedições do Refúgio"
      subtitle="Saídas integradas às 6 reservas de Assimilação"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-black/35 p-1">
          <button
            type="button"
            onClick={() => setTab("new")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition",
              tab === "new"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Nova Saída
          </button>
          <button
            type="button"
            onClick={() => setTab("away")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition",
              tab === "away"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Em Campo ({awayExpeditions.length})
          </button>
        </div>

        {returnedHexPrompt && targetHex && onMarkTargetHex ? (
          <div className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
            <p className="text-xs font-medium text-amber-200">
              Atualizar estado de <strong>{targetHex.name || `(${targetHex.q}, ${targetHex.r})`}</strong> no mapa?
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await onMarkTargetHex(targetHex, "scarce");
                  setBusy(false);
                  onClose();
                }}
                className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px] font-semibold"
              >
                Marcar Escasso
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await onMarkTargetHex(targetHex, "depleted");
                  setBusy(false);
                  onClose();
                }}
                className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px] font-semibold"
              >
                Marcar Esgotado
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await onMarkTargetHex(targetHex, "looted");
                  setBusy(false);
                  onClose();
                }}
                className="btn-danger rounded-lg px-2.5 py-1 text-[11px] font-semibold"
              >
                Marcar Saqueado
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Manter igual
              </button>
            </div>
          </div>
        ) : null}

        {tab === "new" ? (
          <form onSubmit={(e) => void handleLaunch(e)} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Destino da expedição
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
                placeholder="Ex.: Pinhal Norte, Represa..."
                className="input-dark w-full rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Participantes
              </span>
              {availableParty.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Nenhum personagem cadastrado na campanha.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {availableParty.map((c) => {
                    const checked = selectedParty.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleMember(c.id)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition",
                          checked
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                            : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                        )}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Suprimentos levados do Refúgio
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => {
                  const avail = groupSheet.assimilacao.reserveBreakdown[key] ?? 0;
                  return (
                    <label
                      key={key}
                      className="flex flex-col gap-1 rounded-lg border border-[var(--border)] bg-black/25 p-2 text-[11px]"
                    >
                      <span className="flex items-center justify-between text-[var(--text-secondary)]">
                        <span>{label}</span>
                        <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                          /{avail}
                        </span>
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={avail}
                        value={carried[key]}
                        onChange={(e) =>
                          setCarried((prev) => ({
                            ...prev,
                            [key]: Math.max(0, Math.min(avail, Number(e.target.value) || 0)),
                          }))
                        }
                        className="input-dark rounded px-2 py-1 text-xs"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Fechar
              </button>
              <button
                type="submit"
                disabled={busy || !canEdit}
                className="btn-accent rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {busy ? "Registrando..." : "Iniciar Expedição"}
              </button>
            </div>
          </form>
        ) : awayExpeditions.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-muted)]">
            Nenhuma expedição em campo no momento.
          </p>
        ) : (
          <div className="space-y-3">
            {awayExpeditions.map((trip) => (
              <form
                key={trip.id}
                onSubmit={(e) => void handleReturn(trip, e)}
                className="space-y-2.5 rounded-xl border border-[var(--border)] bg-black/25 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-xs text-[var(--text-primary)]">
                    {trip.title}
                  </strong>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {trip.party.map((p) => p.name).join(", ")}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[10px] text-[var(--text-secondary)]">
                  <span>Reserva</span>
                  <span>Consumiu</span>
                  <span>Encontrou</span>
                  {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
                    <div key={key} className="col-span-3 grid grid-cols-3 items-center gap-1.5">
                      <span className="text-[11px]">
                        {label} (levou {trip.carried[key]})
                      </span>
                      <input
                        type="number"
                        name={`used_${key}`}
                        min={0}
                        max={trip.carried[key]}
                        defaultValue={0}
                        disabled={!canEdit}
                        className="input-dark rounded px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        name={`found_${key}`}
                        min={0}
                        max={999}
                        defaultValue={0}
                        disabled={!canEdit}
                        className="input-dark rounded px-2 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <textarea
                  name="wounds"
                  rows={2}
                  maxLength={2000}
                  disabled={!canEdit}
                  placeholder="Ferimentos, descobertas e ocorrências..."
                  className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
                />

                {canEdit ? (
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-accent w-full rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    {busy ? "Atualizando..." : "Confirmar Retorno & Atualizar Reservas"}
                  </button>
                ) : null}
              </form>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
