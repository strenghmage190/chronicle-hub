"use client";

import {
  ArrowDownUp,
  BookOpen,
  Calendar,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Search,
  Square,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { Modal } from "@/components/ui/Modal";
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
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const isStoryteller = member.role === "storyteller";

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

  const handleDelete = async (entry: SessionEntry) => {
    if (
      !isStoryteller ||
      !window.confirm(`Excluir a Sessão #${entry.sessionNumber}?`)
    ) {
      return;
    }
    await deleteSessionEntry(campaign.id, entry.id);
    if (secretSession?.id === entry.id) setSecretSession(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            Diário de Sessões
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Linha do tempo da campanha com resumos, datas e objetivos/pistas em andamento.
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Nova Sessão
          </button>
        ) : null}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por #sessão, título, resumo ou pista..."
            className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] py-2 pr-3 pl-9 text-sm text-zinc-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyActiveQuests((v) => !v)}
            className={cn(
              "rounded-xl border px-3 py-2 text-xs font-medium",
              onlyActiveQuests
                ? "border-amber-600 bg-amber-950/50 text-amber-200"
                : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-400"
            )}
          >
            Com objetivos abertos
          </button>
          <button
            type="button"
            onClick={() => setSortNewestFirst((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-300"
          >
            <ArrowDownUp className="h-3.5 w-3.5" />
            {sortNewestFirst ? "Mais recentes" : "Ordem cronológica"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]"
            />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <p className="font-display text-lg text-zinc-200">
            Nenhuma sessão registrada ainda
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            {isStoryteller
              ? "Clique em Nova Sessão para registrar os acontecimentos e pistas da mesa."
              : "Quando o Mestre publicar o resumo da sessão, ele aparecerá aqui."}
          </p>
        </div>
      ) : (
        <div className="relative space-y-5 border-l border-[#2a2a2e] pl-5 sm:pl-7">
          {filteredSessions.map((entry) => (
            <article
              key={entry.id}
              className={cn(
                "relative rounded-2xl border bg-[#161618] p-5 shadow-xl",
                entry.isPublished
                  ? "border-[#2a2a2e]"
                  : "border-dashed border-amber-700/60 opacity-85"
              )}
            >
              <span
                className="absolute top-6 -left-[27px] h-3.5 w-3.5 rounded-full border-2 border-[#0d0d0d] sm:-left-[35px]"
                style={{ backgroundColor: "var(--accent-primary)" }}
              />

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-0.5 text-xs font-bold text-zinc-100">
                      Sessão #{String(entry.sessionNumber).padStart(2, "0")}
                    </span>
                    {!entry.isPublished ? (
                      <span className="rounded-full bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                        Rascunho (Oculto)
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display mt-2 text-xl font-bold text-zinc-100">
                    {entry.title}
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-400">
                    {entry.realDate ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-zinc-500" />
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
                      onClick={() =>
                        void updateSessionEntry(campaign.id, entry.id, {
                          isPublished: !entry.isPublished,
                        })
                      }
                      className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5"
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
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-800/50 bg-violet-950/40 px-2.5 py-1.5 text-violet-200"
                    >
                      <Lock className="h-3 w-3" /> Segredos
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2.5 py-1.5 text-zinc-200 hover:border-zinc-500"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(entry)}
                      className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5 text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>

              {entry.summary ? (
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                  {entry.summary}
                </p>
              ) : null}

              {(entry.activeQuests ?? []).length > 0 ? (
                <div className="mt-4 space-y-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3.5">
                  <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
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
                            ? "text-zinc-500 line-through"
                            : "text-zinc-200",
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

      {/* Session Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar Sessão #${editing.sessionNumber}` : "Nova Entrada no Diário"}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nº da Sessão</label>
              <input
                type="number"
                min={1}
                max={9999}
                required
                value={sessionNumber}
                onChange={(e) => setSessionNumber(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-zinc-300">Título do Episódio</label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: O Despertar na Mansão"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Data Real</label>
              <input
                type="date"
                value={realDate}
                onChange={(e) => setRealDate(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Data In-Game</label>
              <input
                type="text"
                value={inGameDate}
                onChange={(e) => setInGameDate(e.target.value)}
                placeholder="Ex.: 14 de Outubro — 23:40"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Resumo dos Acontecimentos</label>
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Escreva o resumo da sessão para os jogadores relembrarem..."
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3">
            <label className="text-xs font-semibold text-zinc-300">
              Pistas / Objetivos Atuais
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newQuestText}
                onChange={(e) => setNewQuestText(e.target.value)}
                placeholder="Ex.: Investigar o porão da clínica..."
                className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-3 py-1.5 text-xs text-zinc-100"
              />
              <button
                type="button"
                onClick={addDraftQuest}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Adicionar
              </button>
            </div>
            <div className="space-y-1">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
                >
                  <span>• {q.text}</span>
                  <button
                    type="button"
                    onClick={() => setQuests((prev) => prev.filter((x) => x.id !== q.id))}
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publicado (visível para os jogadores)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar Sessão"}
            </button>
          </div>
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
