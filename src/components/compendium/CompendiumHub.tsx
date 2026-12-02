"use client";

import {
  BookOpen,
  Copy,
  Dices,
  Download,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { useToast } from "@/components/ui/ToastProvider";
import { stripMarkdown } from "@/lib/markdown";
import { CompendiumArtwork } from "./CompendiumArtwork";
import { HomebrewEditorModal } from "@/components/compendium/HomebrewEditorModal";
import { getOfficialCompendiumItems } from "@/lib/compendium/officialCatalog";
import { filterCompendiumItems, mergeCompendiumItems, type OriginFilter } from "@/lib/compendium/merge";
import { executeCompendiumItemRoll, type CompendiumItemRollReport } from "@/lib/compendium/rollItem";
import {
  CompendiumItemSchema,
  HomebrewPackageSchema,
  SYSTEM_PRESETS,
  cloneItemAsHomebrew,
  createEmptyHomebrewItem,
  type CompendiumItem,
} from "@/lib/compendium/schema";
import {
  deleteHomebrewItem,
  importHomebrewItemsBatch,
  saveHomebrewItem,
  subscribeHomebrewItems,
  type StoredHomebrewItem,
} from "@/lib/firebase/homebrew";
import { logDiceRoll } from "@/lib/firebase/dice";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";

function downloadJsonFile(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CompendiumHub() {
  const { campaign, isStoryteller } = useCampaign();
  return <CampaignCompendium key={JSON.stringify([campaign.id, campaign.system, isStoryteller])} />;
}

function CampaignCompendium() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const campaignSystem: CampaignSystem = campaign.system ?? "vtm_v5";

  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);
  const [originFilter, setOriginFilter] = useState<OriginFilter>("todos");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [visibleCount, setVisibleCount] = useState(120);
  const [search, setSearch] = useState("");
  const [selection, setSelectedItem] = useState<CompendiumItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CompendiumItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompendiumItem | null>(null);
  const [rollReport, setRollReport] = useState<CompendiumItemRollReport | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const initialQ = new URLSearchParams(window.location.search).get("q");
    if (initialQ) setSearch(initialQ);
  }, []);

  useEffect(() => {
    const unsub = subscribeHomebrewItems(
      campaign.id,
      (items) => setHomebrewItems(items.filter(item => item.sistema === campaignSystem)),
      (err) => pushToast({ variant: "error", title: "Compêndio", description: err }),
      isStoryteller
    );
    return () => unsub();
  }, [campaign.id, campaignSystem, isStoryteller, pushToast]);

  const officialItems = useMemo(
    () => getOfficialCompendiumItems(campaignSystem),
    [campaignSystem]
  );

  const mergedItems = useMemo(
    () => mergeCompendiumItems(officialItems, homebrewItems),
    [officialItems, homebrewItems]
  );

  const selectedItem = selection?.origem === "homebrew"
    ? homebrewItems.find(item => item.id === selection.id) ?? null : selection;

  const categories = useMemo(() => {
    const presetCats = SYSTEM_PRESETS[campaignSystem]?.categories ?? [];
    const dynamicCats = Array.from(new Set(mergedItems.map((i) => i.categoria)));
    return ["Todas", ...Array.from(new Set([...presetCats, ...dynamicCats]))];
  }, [campaignSystem, mergedItems]);

  const filteredItems = useMemo(
    () =>
      filterCompendiumItems(mergedItems, {
        origin: originFilter,
        category: categoryFilter,
        search,
      }),
    [mergedItems, originFilter, categoryFilter, search]
  );

  const canModifyHomebrew = (item: CompendiumItem): boolean => {
    if (item.origem !== "homebrew") return false;
    if (member.role === "storyteller") return true;
    const stored = item as Partial<StoredHomebrewItem>;
    return Boolean(user?.uid && stored.createdBy === user.uid);
  };

  const handleNewHomebrew = () => {
    setEditingItem(createEmptyHomebrewItem(campaignSystem));
    setEditorOpen(true);
  };

  const handleDuplicateAsHomebrew = (source: CompendiumItem) => {
    const cloned = cloneItemAsHomebrew(source);
    setEditingItem(cloned);
    setEditorOpen(true);
  };

  const handleSaveHomebrew = async (item: CompendiumItem) => {
    if (!user?.uid) {
      throw new Error("Você precisa estar autenticado para salvar Homebrew.");
    }
    const existing = homebrewItems.find((h) => h.id === item.id);
    const saved = await saveHomebrewItem(
      campaign.id,
      user.uid,
      item,
      existing
    );
    setSelectedItem(saved);
    pushToast({
      variant: "success",
      title: "Homebrew salvo",
      description: `${saved.nome} está disponível no Compêndio da campanha.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteHomebrewItem(campaign.id, deleteTarget.id, deleteTarget.isVisibleToPlayers);
      if (selectedItem?.id === deleteTarget.id) setSelectedItem(null);
      pushToast({
        variant: "info",
        title: "Homebrew excluído",
        description: `${deleteTarget.nome} foi removido.`,
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Erro ao excluir",
        description: err instanceof Error ? err.message : "Falha na exclusão.",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleRollItem = async (item: CompendiumItem) => {
    const report = executeCompendiumItemRoll(item);
    setRollReport(report);

    if (!user) return;

    const parts: string[] = [];
    if (report.testSummary) parts.push(report.testSummary);
    for (const inst of report.instances) {
      const kind = inst.tipoInstancia === "cura" ? "Cura" : "Dano";
      const typeLabel = inst.tipoDano ? ` ${inst.tipoDano}` : "";
      parts.push(`${kind}${typeLabel}: ${inst.result.total} (${inst.result.summary})`);
    }
    if (report.costsSummary) parts.push(`Custo: ${report.costsSummary}`);
    if (report.resistanceSummary) parts.push(report.resistanceSummary);

    const summary = parts.join(" · ") || item.descricao.slice(0, 140) || "Uso de item do Compêndio";
    const outcome = report.isCritical
      ? "critical"
      : report.v5Result?.outcome ??
        report.v20Result?.outcome ??
        (report.instances.length > 0 ? "effect" : "info");

    try {
      await logDiceRoll(campaign.id, {
        rollerUid: user.uid,
        rollerName: member.displayName || user.displayName || "Mesa",
        system: campaignSystem,
        rollType: "compendium",
        label: item.nome,
        summary,
        details: {
          itemId: item.id,
          categoria: item.categoria,
          origem: item.origem,
          isCritical: report.isCritical,
          instances: report.instances.map((i) => ({
            tipo: i.tipoInstancia,
            dano: i.tipoDano,
            total: i.result.total,
            summary: i.result.summary,
          })),
          resistance: report.resistanceSummary,
          costs: report.costsSummary,
        },
        outcome,
      });
      pushToast({
        variant: "success",
        title: "Rolagem enviada para a mesa",
        description: `${item.nome} publicado no histórico de dados.`,
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Falha ao enviar rolagem para a mesa",
        description: err instanceof Error ? err.message : "Erro ao gravar no diceLogs.",
      });
    }
  };

  const handleExportSingle = (item: CompendiumItem) => {
    downloadJsonFile(`${item.id}.homebrew.json`, {
      format: "chronicle-hub-homebrew",
      version: 1,
      exportedAt: new Date().toISOString(),
      items: [item],
    });
  };

  const handleExportAllHomebrew = () => {
    if (homebrewItems.length === 0) {
      pushToast({
        variant: "info",
        title: "Nada para exportar",
        description: "Crie ou importe pelo menos um item Homebrew primeiro.",
      });
      return;
    }
    downloadJsonFile(`homebrew-${campaign.id}.json`, {
      format: "chronicle-hub-homebrew",
      version: 1,
      exportedAt: new Date().toISOString(),
      items: homebrewItems,
    });
  };

  const handleImportFile = async (file: File) => {
    if (!user?.uid) return;
    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      let itemsToImport: CompendiumItem[] = [];

      const pkgParsed = HomebrewPackageSchema.safeParse(raw);
      if (pkgParsed.success) {
        itemsToImport = pkgParsed.data.items;
      } else {
        const singleParsed = CompendiumItemSchema.safeParse(raw);
        if (singleParsed.success) {
          itemsToImport = [singleParsed.data];
        } else {
          throw new Error("Arquivo JSON não segue o formato Chronicle Hub Homebrew.");
        }
      }

      if (itemsToImport.some(item => item.sistema !== campaignSystem)) {
        throw new Error("O arquivo contém itens de outro sistema de RPG.");
      }
      const normalized = itemsToImport.map((it) => ({
        ...it,
        origem: "homebrew" as const,
      }));
      const count = await importHomebrewItemsBatch(campaign.id, user.uid, normalized, homebrewItems);
      pushToast({
        variant: "success",
        title: "Importação concluída",
        description: `${count} item(ns) Homebrew importado(s) com sucesso.`,
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Erro na importação",
        description: err instanceof Error ? err.message : "JSON inválido.",
      });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
      {/* Cabeçalho */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[var(--color-surface)]/80 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            <BookOpen className="h-4 w-4" />
            Compêndio Unificado & Homebrew
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)]">
            {campaign.name} — Biblioteca de Regras
          </h1>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            {officialItems.length} itens oficiais · {homebrewItems.length} criações Homebrew
            isoladas da campanha
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportFile(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[var(--color-text)] hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar JSON
          </button>
          <button
            type="button"
            onClick={handleExportAllHomebrew}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[var(--color-text)] hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar Homebrew
          </button>
          <button
            type="button"
            onClick={handleNewHomebrew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Novo Homebrew
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[var(--color-surface)]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "todos", label: `Todos (${mergedItems.length})` },
              { id: "oficial", label: `Oficiais (${officialItems.length})` },
              { id: "homebrew", label: `Homebrew (${homebrewItems.length})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setOriginFilter(f.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                originFilter === f.id
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-white/10 bg-white/5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--color-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, tag ou regra..."
              className="w-full rounded-lg border border-white/15 bg-black/40 py-2 pl-9 pr-3 text-xs text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Resultado de Rolagem Rápida */}
      {rollReport && (
        <div className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-surface)] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--color-primary)]">
              Rolagem: {rollReport.itemNome}
              {rollReport.isCritical ? " — CRÍTICO!" : ""}
            </span>
            <button
              type="button"
              onClick={() => setRollReport(null)}
              className="text-[var(--color-muted)] hover:text-[var(--color-text)]"
            >
              Fechar
            </button>
          </div>
          {rollReport.testSummary && <p className="mt-1">Teste: {rollReport.testSummary}</p>}
          {rollReport.instances.map((inst) => (
            <p key={inst.id} className="mt-1">
              {inst.tipoInstancia === "cura" ? "Cura" : "Dano"} ({inst.tipoDano}):{" "}
              <strong>{inst.result.summary}</strong>
            </p>
          ))}
          {rollReport.resistanceSummary && (
            <p className="mt-1 text-[var(--color-muted)]">{rollReport.resistanceSummary}</p>
          )}
        </div>
      )}

      {/* Lista + Detalhes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          {filteredItems.slice(0, visibleCount).map((item) => {
            const isHb = item.origem === "homebrew";
            const active = selectedItem?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 transition",
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-surface)]"
                    : "border-white/10 bg-[var(--color-surface)]/50 hover:border-white/25"
                )}
              >
                <div className="flex items-start gap-3">
                  <CompendiumArtwork item={item} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--color-text)]">
                        {item.nome}
                      </h3>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          isHb
                            ? "border border-amber-400/40 bg-amber-500/15 text-amber-300"
                            : "border border-sky-400/30 bg-sky-500/10 text-sky-300"
                        )}
                      >
                        {isHb ? "Homebrew" : "Oficial"}
                      </span>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[var(--color-muted)]">
                        {item.categoria}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--color-muted)]">
                      {stripMarkdown(item.descricao) || "Sem descrição."}
                    </p>
                  </div>

                  <span className="max-w-[30%] text-right text-[10px] text-[var(--color-muted)]">
                    {item.livro_fonte}
                    {item.pagina ? `, p. ${item.pagina}` : ""}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredItems.length > visibleCount && (
            <button type="button" onClick={() => setVisibleCount(count => count + 120)}
              className="w-full rounded-lg border border-white/15 p-3 text-sm text-[var(--color-text)]">
              Mostrar mais ({visibleCount} de {filteredItems.length})
            </button>
          )}

          {filteredItems.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/15 p-10 text-center text-sm text-[var(--color-muted)]">
              Nenhum item encontrado com os filtros atuais.
            </div>
          )}
        </div>

        {/* Painel de Detalhes */}
        <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)]/80 p-5 h-fit sticky top-4">
          {!selectedItem ? (
            <div className="py-12 text-center text-xs text-[var(--color-muted)]">
              <Sparkles className="mx-auto mb-2 h-6 w-6 opacity-50" />
              Selecione um item para ver detalhes, rolar dados ou duplicar como Homebrew.
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase",
                      selectedItem.origem === "homebrew"
                        ? "border border-amber-400/40 bg-amber-500/15 text-amber-300"
                        : "border border-sky-400/30 bg-sky-500/10 text-sky-300"
                    )}
                  >
                    {selectedItem.isVisibleToPlayers === false ? "Homebrew privado" : selectedItem.origem === "homebrew" ? "Homebrew" : "Oficial"}
                  </span>
                  <span className="text-[11px] text-[var(--color-muted)]">
                    {selectedItem.livro_fonte} ({selectedItem.pagina})
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <CompendiumArtwork item={selectedItem} large />
                  <h2 className="text-lg font-bold text-[var(--color-text)]">
                  {selectedItem.nome}
                  </h2>
                </div>
                <p className="text-xs text-[var(--color-muted)]">
                  {selectedItem.categoria}
                  {selectedItem.subcategoria ? ` · ${selectedItem.subcategoria}` : ""}
                  {selectedItem.nivelOuCirculo ? ` · ${selectedItem.nivelOuCirculo}` : ""}
                </p>
              </div>

              {selectedItem.descricao ? (
                <MarkdownContent content={selectedItem.descricao} />
              ) : (
                <p className="text-xs italic text-[var(--color-muted)]">Sem descrição.</p>
              )}

              {(selectedItem.rolagem.exigeTeste ||
                selectedItem.instanciasDanoCura.length > 0) && (
                <div className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs space-y-1">
                  {selectedItem.rolagem.exigeTeste && (
                    <p>
                      <strong>Teste:</strong> {selectedItem.rolagem.atributo || "Livre"}{" "}
                      {selectedItem.rolagem.pericia ? `+ ${selectedItem.rolagem.pericia}` : ""}{" "}
                      {selectedItem.rolagem.formulaDados || ""}
                    </p>
                  )}
                  {selectedItem.instanciasDanoCura.map((inst) => (
                    <p key={inst.id}>
                      <strong>{inst.tipoInstancia === "cura" ? "Cura" : "Dano"}:</strong>{" "}
                      {inst.formula} ({inst.tipoDano})
                    </p>
                  ))}
                  {selectedItem.custos.length > 0 && (
                    <p>
                      <strong>Custos:</strong>{" "}
                      {selectedItem.custos
                        .map((c) => `${c.quantidade} ${c.recurso}`)
                        .join(", ")}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                {(selectedItem.rolagem.exigeTeste ||
                  selectedItem.instanciasDanoCura.length > 0) && (
                  <button
                    type="button"
                    onClick={() => handleRollItem(selectedItem)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    Rolar / Usar
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDuplicateAsHomebrew(selectedItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicar como Homebrew
                </button>

                {canModifyHomebrew(selectedItem) && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(selectedItem);
                        setEditorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium hover:bg-white/10"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportSingle(selectedItem)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium hover:bg-white/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedItem)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Excluir
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Editor 5 Abas */}
      <HomebrewEditorModal
        open={editorOpen}
        canSetVisibility={isStoryteller}
        initialItem={editingItem}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveHomebrew}
      />

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Excluir Item Homebrew?"
        subtitle="Esta ação remove o item permanentemente da campanha."
        maxWidthClass="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[var(--color-muted)]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
            >
              Confirmar Exclusão
            </button>
          </div>
        }
      >
        <p className="text-sm text-[var(--color-text)]">
          Deseja realmente excluir <strong>{deleteTarget?.nome}</strong>?
        </p>
      </Modal>
    </div>
  );
}
