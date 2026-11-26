"use client";

import {
  ArrowDownUp,
  BookOpen,
  Calendar,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { Modal } from "@/components/ui/Modal";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createSessionEntry,
  deleteSessionEntry,
  subscribeCampaignSessions,
  updateSessionEntry,
} from "@/lib/firebase/diary";
import { cn } from "@/lib/utils";
import type { SessionEntry, SessionQuest } from "@/lib/v5/types";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function DiaryHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();

  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [onlyActiveQuests, setOnlyActiveQuests] = useState(false);
  const [sortNewestFirst, setSortNewestFirst] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<SessionEntry | null>(null);
  const [sessionNumber, setSessionNumber] = useState(1);
  const [title, setTitle] = useState("");
  const [realDate, setRealDate] = useState("");
  const [inGameDate, setInGameDate] = useState("");
  const [summary, setSummary] = useState("");
  const [quests, setQuests] = useState<SessionQuest[]>([]);
  const [newQuestText, setNewQuestText] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const [secretSession, setSecretSession] = useState<SessionEntry | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCampaignSessions(
      campaign.id,
      isStoryteller,
      (list) => {
        setSessions(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar diário",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [campaign.id, isStoryteller, pushToast]);

  const stats = useMemo(() => {
    const published = sessions.filter((s) => s.isPublished).length;
    const openQuests = sessions.reduce(
      (acc, s) => acc + (s.activeQuests ?? []).filter((q) => !q.completed).length,
      0
    );
    return [
      { value: sessions.length, label: sessions.length === 1 ? "Sessão" : "Sessões", accent: true },
      ...(isStoryteller ? [{ value: published, label: "Publicadas" }] : []),
      { value: openQuests, label: "Objetivos abertos" },
    ];
  }, [sessions, isStoryteller]);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = sessions.filter((s) => {
      if (
        onlyActiveQuests &&
        !(s.activeQuests ?? []).some((quest) => !quest.completed)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(s.sessionNumber).includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        (s.activeQuests ?? []).some((quest) =>
          quest.text.toLowerCase().includes(q)
        )
      );
    });

    return list.sort((a, b) =>
      sortNewestFirst
        ? b.sessionNumber - a.sessionNumber
        : a.sessionNumber - b.sessionNumber
    );
  }, [sessions, search, onlyActiveQuests, sortNewestFirst]);

  const openCreate = () => {
    const nextNum =
      sessions.length > 0
        ? Math.max(...sessions.map((s) => s.sessionNumber)) + 1
        : 1;
    setEditing(null);
    setSessionNumber(nextNum);
    setTitle("");
    setRealDate(new Date().toISOString().slice(0, 10));
    setInGameDate("");
    setSummary("");
    setQuests([]);
    setNewQuestText("");
    setIsPublished(true);
    setEditorOpen(true);
  };

  const openEdit = (entry: SessionEntry) => {
    setEditing(entry);
    setSessionNumber(entry.sessionNumber);
    setTitle(entry.title);
    setRealDate(entry.realDate);
    setInGameDate(entry.inGameDate);
    setSummary(entry.summary);
    setQuests(entry.activeQuests ?? []);
    setNewQuestText("");
    setIsPublished(entry.isPublished);
    setEditorOpen(true);
  };

  const addDraftQuest = () => {
    if (!newQuestText.trim()) return;
    setQuests((prev) => [
      ...prev,
      { id: makeId(), text: newQuestText.trim(), completed: false },
    ]);
    setNewQuestText("");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      const payload = {
        sessionNumber,
        title,
        realDate,
        inGameDate,
        summary,
        activeQuests: quests,
        isPublished,
      };
      if (editing) {
        await updateSessionEntry(campaign.id, editing.id, payload);
        pushToast({ title: "Sessão atualizada!", variant: "success" });
      } else {
        await createSessionEntry(campaign.id, payload);
        pushToast({ title: "Sessão registrada no Diário!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar sessão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleQuestOnCard = async (
    entry: SessionEntry,
    questId: string
  ) => {
    if (!isStoryteller) return;
    const nextQuests = (entry.activeQuests ?? []).map((q) =>
      q.id === questId ? { ...q, completed: !q.completed } : q
    );
    try {
      await updateSessionEntry(campaign.id, entry.id, {
        activeQuests: nextQuests,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar pista/objetivo",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleTogglePublished = async (entry: SessionEntry) => {
    if (!isStoryteller) return;
    try {
      await updateSessionEntry(campaign.id, entry.id, {
        isPublished: !entry.isPublished,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao alterar visibilidade da sessão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDelete = async (entry: SessionEntry) => {
    if (
      !isStoryteller ||
      !window.confirm(`Excluir a Sessão #${entry.sessionNumber}?`)
    ) {
      return;
    }
    try {
      await deleteSessionEntry(campaign.id, entry.id);
      if (secretSession?.id === entry.id) setSecretSession(null);
      pushToast({ title: "Sessão excluída", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir sessão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <PageHeroHeader
        title="Timeline & Sessões"
        subtitle="Linha do tempo da campanha com resumos, datas e pistas em andamento."
        stats={stats}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Nova Sessão
            </button>
          ) : null
        }
      />

      {/* Search & Filter */}
      <div className="surface-glass flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por #sessão, título, resumo ou pista..."
            className="input-dark h-10 w-full rounded-xl pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyActiveQuests((v) => !v)}
            className={cn(
              "h-10 rounded-xl border px-3.5 text-xs font-medium transition",
              onlyActiveQuests
                ? "border-amber-500/50 bg-amber-950/60 text-amber-200"
                : "border-white/[0.1] bg-black/45 text-[var(--text-secondary)] hover:text-white"
            )}
          >
            Com objetivos abertos
          </button>
          <button
            type="button"
            onClick={() => setSortNewestFirst((v) => !v)}
            className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
            {sortNewestFirst ? "Mais recentes" : "Ordem cronológica"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="surface-glass h-44 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="surface-glass rounded-2xl p-10 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhuma sessão registrada ainda
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {isStoryteller
              ? "Registre os episódios da campanha para criar uma linha do tempo consultável por toda a mesa."
              : "Quando o Mestre publicar o resumo da sessão, ele aparecerá aqui."}
          </p>
          {isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Registrar primeira sessão
            </button>
          ) : null}
        </div>
      ) : (
        <div className="relative space-y-5 border-l border-white/[0.12] pl-5 sm:pl-7">
          {filteredSessions.map((entry) => (
            <article
              key={entry.id}
              className={cn(
                "surface-glass relative rounded-2xl p-5",
                !entry.isPublished && "border-dashed border-amber-500/45 opacity-85"
              )}
            >
              <span
                className="absolute top-6 -left-[27px] h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-base)] shadow-[0_0_12px_var(--accent-soft)] sm:-left-[35px]"
                style={{ backgroundColor: "var(--accent)" }}
              />

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num rounded-lg border border-white/[0.1] bg-black/50 px-2.5 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                      Sessão #{String(entry.sessionNumber).padStart(2, "0")}
                    </span>
                    {!entry.isPublished ? (
                      <span className="rounded-full border border-amber-500/40 bg-amber-950/70 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        Rascunho (Oculto)
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display mt-2 text-xl font-semibold text-[var(--text-primary)]">
                    {entry.title}
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                    {entry.realDate ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Real: {entry.realDate}
                      </span>
                    ) : null}
                    {entry.inGameDate ? (
                      <span>In-game: {entry.inGameDate}</span>
                    ) : null}
                  </div>
                </div>

                {isStoryteller ? (
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublished(entry)}
                      className="btn-ghost-glass rounded-xl p-2"
                      title={entry.isPublished ? "Publicada" : "Rascunho"}
                    >
                      {entry.isPublished ? (
                        <Eye className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSecretSession(entry)}
                      className="btn-ghost-glass inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-violet-200"
                    >
                      <Lock className="h-3 w-3 text-violet-400" /> Segredos
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      aria-label={`Editar Sessão #${entry.sessionNumber}`}
                      className="btn-ghost-glass rounded-xl p-2"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(entry)}
                      aria-label={`Excluir Sessão #${entry.sessionNumber}`}
                      className="btn-ghost-glass rounded-xl p-2 text-[var(--text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>

              {entry.summary ? (
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {entry.summary}
                </p>
              ) : null}

              {(entry.activeQuests ?? []).length > 0 ? (
                <div className="mt-4 space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-3.5">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    Pistas & Objetivos Atuais
                  </p>
                  <div className="space-y-1.5">
                    {entry.activeQuests.map((quest) => (
                      <button
                        key={quest.id}
                        type="button"
                        disabled={!isStoryteller}
                        onClick={() => void handleToggleQuestOnCard(entry, quest.id)}
                        className={cn(
                          "flex w-full items-start gap-2 text-left text-xs",
                          quest.completed
                            ? "text-[var(--text-muted)] line-through"
                            : "text-[var(--text-primary)]",
                          isStoryteller && "cursor-pointer hover:text-white"
                        )}
                      >
                        {quest.completed ? (
                          <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        )}
                        <span>{quest.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {/* Session Editor Modal with Fixed Footer */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar Sessão #${editing.sessionNumber}` : "Nova Entrada no Diário"}
        subtitle="Registre resumo, datas e objetivos descobertos na sessão."
        maxWidthClass="max-w-2xl"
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
              form="diary-editor-form"
              disabled={saving || !title.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar Sessão"}
            </button>
          </div>
        }
      >
        <form id="diary-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nº da Sessão
              </label>
              <input
                type="number"
                min={1}
                max={9999}
                required
                value={sessionNumber}
                onChange={(e) => setSessionNumber(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-num input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Título do Episódio
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: O Despertar na Mansão"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Data Real
              </label>
              <input
                type="date"
                value={realDate}
                onChange={(e) => setRealDate(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Data In-Game
              </label>
              <input
                type="text"
                value={inGameDate}
                onChange={(e) => setInGameDate(e.target.value)}
                placeholder="Ex.: 14 de Outubro — 23:40"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Resumo dos Acontecimentos
            </label>
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Escreva o resumo da sessão para os jogadores relembrarem..."
              className="input-dark w-full rounded-xl p-3 text-sm"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/40 p-3.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Pistas / Objetivos Atuais
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newQuestText}
                onChange={(e) => setNewQuestText(e.target.value)}
                placeholder="Ex.: Investigar o porão da clínica..."
                className="input-dark flex-1 rounded-lg px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addDraftQuest}
                className="btn-ghost-glass rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                Adicionar
              </button>
            </div>
            <div className="space-y-1">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/45 px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <span>• {q.text}</span>
                  <button
                    type="button"
                    onClick={() => setQuests((prev) => prev.filter((x) => x.id !== q.id))}
                    className="text-[var(--text-muted)] hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Publicado (visível para os jogadores)
          </label>
        </form>
      </Modal>

      {/* Storyteller Secret Modal for Session */}
      <Modal
        open={Boolean(secretSession)}
        onClose={() => setSecretSession(null)}
        title="Segredos do Mestre (Sessão)"
        maxWidthClass="max-w-xl"
      >
        {secretSession ? (
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="session"
            entityId={secretSession.id}
            entityTitle={`Sessão #${secretSession.sessionNumber}`}
          />
        ) : null}
      </Modal>
    </div>
  );
}
