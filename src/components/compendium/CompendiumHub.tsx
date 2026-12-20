"use client";

import { EtmosFilters } from "./EtmosFilters";
import { Mycelium } from "../character/AssimFieldTheme";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Copy,
  Dices,
  Download,
  Edit3,
  Plus,
  Search,
  LockKeyhole,
  Radio,
  Trash2,
  Upload,
} from "lucide-react";
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { useToast } from "@/components/ui/ToastProvider";
import { CompendiumMechanics } from "./CompendiumMechanics";
import { RpgPanel, OrnamentDivider } from "@/components/rpg";
import { CompendiumEmblem } from "@/components/rpg/CompendiumEmblem";
import { MutationAbilities } from "@/components/rpg/MutationCard";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { publishSpotlight } from "@/lib/firebase/live";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { getThemeMeta } from "@/lib/systems/catalog";
import { stripMarkdown } from "@/lib/markdown";
import { CompendiumArtwork } from "./CompendiumArtwork";
import { HomebrewEditorModal } from "@/components/compendium/HomebrewEditorModal";
import { LoadingRows } from "@/components/layout/SectionLoading";
import { useOfficialCatalog } from "@/lib/compendium/officialCatalogAsync";
import { Arsenal } from "./Arsenal";
import { gearKind } from "@/lib/compendium/arsenal";
import { WeaponActions } from "./WeaponActions";
import { WeaponEditor } from "./WeaponEditor";
import { createWeapon, weaponModels } from "@/lib/compendium/weapons";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { CatalogFilter } from "./CatalogFilter";
import { ordemElement } from "@/lib/compendium/ordemElement";
import { OrdemCollectionFilter, ordemCollection } from "@/components/compendium/OrdemCollectionFilter";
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

const PAGE_SIZE = 40;

const CatalogEntry = memo(function CatalogEntry({ item, selected, onRead }: {
  item: CompendiumItem; selected: boolean; onRead: (item: CompendiumItem) => void;
}) {
  const ordem = item.sistema === "ordem_paranormal";
  const assim = item.sistema === "assimilacao";
  return (
    <button type="button" aria-pressed={selected} className="codex-entry" onClick={() => onRead(item)}>
      <CompendiumArtwork item={item} />
      <span className="min-w-0"><strong className="block break-words font-display">{stripMarkdown(item.nome)}</strong>
        <small className="flex items-center gap-1 text-[var(--accent-muted)]">{item.isVisibleToPlayers === false && <LockKeyhole size={12} aria-label="Privado"/>}{ordem ? ordemCollection(item) : item.origem === "oficial" ? "Oficial" : "Homebrew"} · {item.categoria}</small>
        <span className="line-clamp-2 text-xs text-[var(--text-secondary)]">{assim ? <AssimilationRuleText text={stripMarkdown(item.descricao)}/> : stripMarkdown(item.descricao)}</span>
      </span>
    </button>
  );
});

export function CompendiumHub() {
  const { campaign, member, isStoryteller } = useCampaign();
  return <CampaignCompendium key={JSON.stringify([campaign.id, campaign.system, member.uid, isStoryteller])} />;
}

function CampaignCompendium() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const campaignSystem: CampaignSystem = campaign.system ?? "vtm_v5";

  const [homebrewStatus, setHomebrewStatus] = useState<"loading" | "ready" | "error">("loading");
  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [originFilter, setOriginFilter] = useState<OriginFilter>("todos");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [collection, setCollection] = useState("Todas as coleções");
  const [detail, setDetail] = useState("");
  const [level, setLevel] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [query, setSearch] = useState("");
  const search = useDeferredValue(query);
  const [selection, setSelectedItem] = useState<CompendiumItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CompendiumItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompendiumItem | null>(null);
  const [rollReport, setRollReport] = useState<CompendiumItemRollReport | null>(null);

  const [weaponCharacterId, setWeaponCharacterId] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("categoria") === "Arma") {
      setCategoryFilter("Arma");
      setWeaponCharacterId(params.get("ficha") || undefined);
    }
    const initialQ = params.get("q");
    if (initialQ) {
      setSearch(initialQ);
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeHomebrewItems(
      campaign.id,
      (items) => {
        setHomebrewItems(items.filter(item => item.sistema === campaignSystem));
        setHomebrewStatus("ready");
      },
      (err) => {
        setHomebrewItems([]);
        setHomebrewStatus("error");
        pushToast({ variant: "error", title: "Compêndio", description: err });
      },
      isStoryteller
    );
    return () => unsub();
  }, [campaign.id, campaignSystem, isStoryteller, pushToast]);

  const { items: officialItems, loading, failed, retry } = useOfficialCatalog(campaignSystem);
  const waiting = (originFilter !== "homebrew" && loading) ||
    (originFilter !== "oficial" && homebrewStatus === "loading");
  const unavailable = (originFilter !== "homebrew" && failed) ||
    (originFilter !== "oficial" && homebrewStatus === "error");

  const allItems = useMemo(
    () => mergeCompendiumItems(officialItems, homebrewItems),
    [officialItems, homebrewItems]
  );

  const mergedItems = useMemo(() => campaignSystem === "ordem_paranormal" && collection !== "Todas as coleções"
    ? allItems.filter(item => ordemCollection(item) === collection) : allItems, [campaignSystem, allItems, collection]);

  const chosenItem = selection?.origem === "homebrew"
    ? homebrewItems.find(item => item.id === selection.id) ?? null : selection;

  const categories = useMemo(() => {
    const presetCats = SYSTEM_PRESETS[campaignSystem]?.categories ?? [];
    const dynamicCats = Array.from(new Set(mergedItems.map((i) => i.categoria)));
    return ["Todas", ...Array.from(new Set([...presetCats, ...dynamicCats]))];
  }, [campaignSystem, mergedItems]);

  const matches = useMemo(
    () => filterCompendiumItems(mergedItems, { origin: originFilter, search }),
    [mergedItems, originFilter, search]
  );
  const categoryItems = useMemo(
    () => categoryFilter === "Todas" ? matches : matches.filter(item => item.categoria === categoryFilter),
    [matches, categoryFilter]
  );

  const ordem = campaignSystem === "ordem_paranormal";
  const detailOf = (item: CompendiumItem) => {
    if (!ordem) return item.subcategoria;
    const element = ordemElement(item);
    return element === "Nenhum" ? "" : element;
  };
  const filteredItems = categoryItems.filter(item =>
    (!detail || detailOf(item) === detail) && (!level || item.nivelOuCirculo === level));

  const previewMatch = campaignSystem === "etmos" && query === search &&
    (categoryFilter !== "Todas" || search.trim() !== "" || originFilter !== "todos");
  const selectedItem = chosenItem ?? (previewMatch ? filteredItems[0] : null);

  function resetDetails() {
    setDetail("");
    setLevel("");
    setVisibleCount(PAGE_SIZE);
  }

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

  function openWeapon(model?: typeof weaponModels[number]) {
    setEditingItem(createWeapon(campaignSystem, model));
    setEditorOpen(true);
  }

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
    if (saved.arma) {
      resetDetails();
      setCategoryFilter("Arma");
      setSearch("");
      setCollection("Todas as coleções");
      setOriginFilter("todos");
    }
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

  const publishRoll = async (item: CompendiumItem, report: CompendiumItemRollReport) => {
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

  const activeFilters = Number(Boolean(detail)) + Number(Boolean(level)) + Number(categoryFilter !== "Todas") +
    Number(ordem ? collection !== "Todas as coleções" : originFilter !== "todos");
  const assim = campaignSystem === "assimilacao";
  const vampire = campaignSystem.startsWith("vtm_");
  const title = vampire ? "Códice da Noite" : ordem ? "Arquivo da Ordo Realitas" : assim ? "Manual Pós-Colapso" : "Compêndio da Campanha";
  const backdrop = vampire ? "/images/themes/crimson-gothic.jpg" : ordem ? "/images/themes/terminal-ecdise.jpg" : assim ? (ASSIMILACAO_ART_GALLERY.find(asset => asset.category === "artes" && asset.width > asset.height)?.src ?? "/images/themes/assimilacao.jpg") : getThemeMeta(campaign.theme).defaultBackdrop;
  const [projecting, setProjecting] = useState(false);
  const reader = useRef<HTMLElement>(null);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of matches) {
      counts.set(item.categoria, (counts.get(item.categoria) ?? 0) + 1);
    }
    return counts;
  }, [matches]);
  const project = async (item: CompendiumItem) => {
    if (!isStoryteller || !user || projecting) return;
    setProjecting(true);
    try {
      await publishSpotlight(campaign.id, {kind: "document", title: item.nome, subtitle: [item.categoria, item.livro_fonte, item.pagina].filter(Boolean).join(" · "), body: stripMarkdown(item.descricao), imageUrl: item.imagemUrl, triggeredBy: user.uid});
      pushToast({variant: "success", title: "Entrada projetada na mesa"});
    } catch (error) {
      pushToast({variant: "error", title: "Falha ao projetar", description: error instanceof Error ? error.message : "Tente novamente."});
    } finally {
      setProjecting(false);
    }
  };
  const index = useRef<HTMLDivElement>(null);
  function resetEtmosList() {
    setVisibleCount(PAGE_SIZE);
    setSelectedItem(null);
    index.current?.scrollTo(0, 0);
    reader.current?.scrollTo(0, 0);
  }
  const readItem = useCallback((item: CompendiumItem) => {
    setSelectedItem(item);
    reader.current?.scrollTo(0, 0);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => {
        reader.current?.focus({ preventScroll: true });
        reader.current?.scrollIntoView({ block: "start" });
      });
    }
  }, []);

  function returnToIndex() {
    const target = index.current?.querySelector<HTMLElement>('button[aria-pressed="true"]') ?? index.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }
  return (
    <div data-system={campaignSystem} data-theme={vampire ? "crimson-gothic" : ordem ? "terminal-ecdise" : assim ? "assimilacao-overgrown" : campaign.theme} className="compendium mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-4 pb-4 sm:px-6 lg:h-dvh lg:min-h-[40rem]">
      <header className={cn("compendium-hero rpg-panel", ordem && "ordem-dossier-surface")} style={{backgroundImage: `linear-gradient(90deg, #090b0eed, #090b0e70 65%, #090b0ed9), url("${backdrop}")`}}>
        {campaignSystem === "assimilacao" && <Mycelium />}
        <div className="flex items-center gap-4">
          <CompendiumEmblem system={campaignSystem} item={{categoria: vampire ? "Códice" : "Regra"}} size="lg"/>
          <div><p className="text-xs text-stone-300">{campaign.name}{ordem && " · ARQUIVO CLASSIFICADO"}</p>
            <h1 className="font-display text-3xl text-stone-100 sm:text-4xl">{title}</h1>
            <p className="mt-1 text-sm text-stone-300">{failed ? "Catálogo indisponível" : loading ? "Carregando catálogo…" : officialItems.length + " oficiais"} · {homebrewStatus === "error" ? "Homebrew indisponível" : homebrewStatus === "loading" ? "Carregando Homebrew…" : homebrewItems.length + " Homebrew"}</p>
          </div>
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
          <Arsenal key={weaponCharacterId ?? "campaign"} characterId={weaponCharacterId} initiallyOpen={!!weaponCharacterId}/>
          <button
            type="button"
            onClick={handleNewHomebrew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Novo Homebrew
          </button>
        </div>
      </header>
      {rollReport && (
        <div role="status" className="rpg-panel p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--color-primary)]">
              Rolagem: {rollReport.itemNome}
              {rollReport.isCritical && <span className="codex-tag ml-2">Crítico</span>}
            </span>
            <button
              type="button"
              onClick={() => setRollReport(null)}
              className="text-[var(--color-muted)] hover:text-[var(--color-text)]"
            >
              Fechar
            </button>
          </div>
          {rollReport.testSummary && <p className="mt-1">{rollReport.testSummary}</p>}
          {rollReport.instances.map((inst) => (
            <p key={inst.id} className="mt-2 inline-block rounded border border-[var(--border)] px-2 py-1">
              {inst.tipoInstancia === "cura" ? "Cura" : "Dano"} ({inst.tipoDano}):{" "}
              <strong>{inst.result.summary}</strong>
            </p>
          ))}
          {rollReport.costsSummary && <p className="mt-2">Custos: {rollReport.costsSummary}</p>}
          {rollReport.resistanceSummary && (
            <p className="mt-1 text-[var(--color-muted)]">{rollReport.resistanceSummary}</p>
          )}
        </div>
      )}


      <div className="grid min-h-0 gap-4 lg:min-h-96 lg:flex-1 lg:grid-cols-[minmax(19rem,2fr)_minmax(0,3fr)]">
        <RpgPanel as="aside" className="flex min-h-0 flex-col">
          {campaignSystem === "etmos" ? <EtmosFilters
            query={query} category={categoryFilter} origin={originFilter} detail={detail} level={level}
            counts={categoryCounts} items={categoryItems} total={filteredItems.length}
            onSearch={value => { setSearch(value); resetEtmosList(); }}
            onCategory={value => { resetDetails(); setCategoryFilter(value); resetEtmosList(); }}
            onOrigin={value => { resetDetails(); setOriginFilter(value); resetEtmosList(); }}
            onDetail={value => { setDetail(value); resetEtmosList(); }}
            onLevel={value => { setLevel(value); resetEtmosList(); }}
            onClear={() => {
              resetDetails(); setSearch(""); setOriginFilter("todos"); setCategoryFilter("Todas"); resetEtmosList();
            }}
          /> : <div className="shrink-0 space-y-2 border-b border-[var(--border)] p-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl">Acervo</h2>
              {campaignSystem !== "beyonders" && <button type="button" className="codex-filter" aria-pressed={categoryFilter === "Arma"} onClick={() => {
                resetDetails(); setSearch(""); setOriginFilter("todos"); setCollection("Todas as coleções");
                setCategoryFilter(categoryFilter === "Arma" ? "Todas" : "Arma"); setSelectedItem(null);
              }}>Armas</button>}
              <button type="button" className="codex-filter min-h-9" aria-expanded={filtersOpen}
                aria-controls="acervo-filtros" onClick={() => setFiltersOpen(open => !open)}>
                Filtros{activeFilters > 0 && ` (${activeFilters})`}
                <ChevronDown aria-hidden="true" size={14} className={filtersOpen ? "rotate-180" : ""}/>
              </button>
            </div>
            <label className="flex items-center gap-2 rounded border border-[var(--border)] bg-black/20 px-3">
              <Search size={16}/><input aria-label="Buscar no acervo" value={query} onChange={e => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }} placeholder="Buscar nome, tag ou regra" className="min-w-0 flex-1 bg-transparent py-2 text-sm"/>
            </label>
            <div id="acervo-filtros" hidden={!filtersOpen}>
              {filtersOpen && <div className="compendium-filter-fields grid grid-cols-2 gap-2">
                {ordem ? <OrdemCollectionFilter items={allItems} value={collection} onChange={value => {
                  resetDetails(); setCollection(value); setCategoryFilter("Todas"); setSelectedItem(null);
                }}/> : <ChoiceChips label="Origem" value={originFilter} choices={[{value:"todos",label:"Todos"},{value:"oficial",label:"Oficial"},{value:"homebrew",label:"Homebrew"}]}
                  onChange={value => {resetDetails();setOriginFilter(value as OriginFilter);}}/>}
                <ChoiceChips label="Categoria" value={categoryFilter} scroll choices={categories.filter(cat => cat === "Todas" || categoryCounts.has(cat) || cat === categoryFilter).map(cat =>
                  ({value:cat,label:cat + " (" + (cat === "Todas" ? [...categoryCounts.values()].reduce((a,b) => a+b,0) : categoryCounts.get(cat) ?? 0) + ")"}))}
                  onChange={value => {resetDetails();setCategoryFilter(value);}}/>
                <CatalogFilter label={ordem ? "Elemento" : "Subcategoria"} values={categoryItems.map(detailOf)} value={detail}
                  onChange={value => { setDetail(value); setVisibleCount(PAGE_SIZE); }}/>
                <CatalogFilter label={ordem ? "Círculo / nível" : assim ? "Custo / nível" : "Nível / pontos"} values={categoryItems.map(item => item.nivelOuCirculo)} value={level}
                  onChange={value => { setLevel(value); setVisibleCount(PAGE_SIZE); }}/>
              </div>}
            </div>
          </div>}
          <div ref={index} tabIndex={-1} className="chronicle-scroll max-h-[48vh] overflow-y-auto p-2 lg:min-h-0 lg:max-h-none lg:flex-1" aria-busy={waiting || query !== search}>
            {failed && originFilter !== "homebrew" && <button className="codex-filter" onClick={retry}>Tentar carregar o catálogo novamente</button>}
            {waiting && !filteredItems.length && <LoadingRows label="Buscando entradas…"/>}
            {filteredItems.slice(0, visibleCount).map(item =>
              <CatalogEntry key={item.origem + item.id} item={item} onRead={readItem}
                selected={selectedItem?.id === item.id && selectedItem.origem === item.origem} />)}
            {filteredItems.length > visibleCount && <button type="button" className="codex-filter w-full justify-center" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>Mostrar mais ({visibleCount} de {filteredItems.length})</button>}
            {categoryFilter === "Arma" && campaignSystem !== "beyonders" && <div className="mt-3 border-t border-[var(--border)] p-2"><h3 className="font-display">Modelos para criar arma</h3>
              {weaponModels.filter(name => name.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR"))).map(name =>
                <button key={name} className="codex-filter m-1" onClick={() => openWeapon(name)}><Plus size={14}/>{name}</button>)}</div>}
            {!waiting && !unavailable && !filteredItems.length && categoryFilter !== "Arma" && <p className="p-4 text-sm">Nenhuma entrada encontrada.</p>}
          </div>
        </RpgPanel>
        <RpgPanel className="min-h-0">
          <section tabIndex={-1} aria-label="Página de leitura" ref={reader} className="relative h-full scroll-mt-20 space-y-5 overflow-y-auto break-words p-5 sm:p-8">
          {selectedItem ? <>
            <button type="button" onClick={returnToIndex}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-[var(--accent-muted)] lg:hidden">
              <ArrowLeft size={16}/> Voltar ao acervo
            </button>
            <div aria-hidden="true" className="pointer-events-none absolute right-10 top-12 scale-[2.6] opacity-[0.07]"><CompendiumEmblem item={selectedItem} system={campaignSystem} size="lg"/></div>
            <div key={campaignSystem === "assimilacao" ? selectedItem.id : undefined} className="codex-reading-head relative flex items-center gap-4"><CompendiumArtwork item={selectedItem} large />
              <div className="min-w-0"><small>{selectedItem.isVisibleToPlayers === false ? "Homebrew privado" : ordem ? ordemCollection(selectedItem) : selectedItem.origem === "oficial" ? "Oficial" : "Homebrew"} · {selectedItem.categoria}</small>
                <h2 className="font-display text-3xl">{stripMarkdown(selectedItem.nome)}</h2>
                <p className="text-sm text-[var(--text-secondary)]">{[selectedItem.subcategoria, selectedItem.nivelOuCirculo].filter(Boolean).map(stripMarkdown).join(" · ")}</p>
              </div>
            </div>
            <p className="text-sm">{[selectedItem.livro_fonte, selectedItem.pagina && !["N/A","Custom"].includes(selectedItem.pagina) && "p. " + selectedItem.pagina].filter(Boolean).join(" · ")}</p>
            {!!selectedItem.tags.length && <div className="flex flex-wrap gap-2">{selectedItem.tags.map((tag,i) => <span className="codex-tag" key={i}>{tag}</span>)}</div>}
            {selectedItem.arma && <WeaponActions key={selectedItem.id} item={selectedItem} characterId={weaponCharacterId} onDamage={(result, critical) => publishRoll(selectedItem, {
              itemNome: selectedItem.nome, testSummary: null, isCritical: critical,
              instances: [{id: "arma", tipoInstancia: "dano", tipoDano: selectedItem.arma!.tipoDano, ignoraResistencia: false, result}],
              resistanceSummary: null, costsSummary: null,
            })}/>}
            <div className="codex-actions">
              {!selectedItem.arma && (selectedItem.rolagem.exigeTeste || selectedItem.instanciasDanoCura.length > 0) && <button onClick={() => publishRoll(selectedItem, executeCompendiumItemRoll(selectedItem))}><Dices/>Rolar na mesa</button>}
              {isStoryteller && <button disabled={projecting} onClick={() => project(selectedItem)}><Radio/>{projecting ? "Projetando…" : "Projetar no Spotlight"}</button>}
              <button onClick={() => handleDuplicateAsHomebrew(selectedItem)}><Copy/>Duplicar para Homebrew</button>
              <button onClick={() => handleExportSingle(selectedItem)}><Download/>Exportar</button>
              {canModifyHomebrew(selectedItem) && <><button onClick={() => {setEditingItem(selectedItem); setEditorOpen(true);}}><Edit3/>Editar</button><button onClick={() => setDeleteTarget(selectedItem)}><Trash2/>Apagar</button></>}
            </div>
            <CompendiumMechanics item={selectedItem}/>
            <OrnamentDivider/>
            <MarkdownContent content={selectedItem.descricao || "Sem descrição."} className="rpg-prose max-w-prose text-base leading-relaxed" renderText={assim ? text => <AssimilationRuleText text={text}/> : undefined}/>
            {selectedItem.habilidadesAssimilacao ? <MutationAbilities levels={selectedItem.habilidadesAssimilacao}/> : selectedItem.efeitoNivelUm && <div><h3 className="font-display">Efeito de nível um</h3><AssimilationRuleText text={selectedItem.efeitoNivelUm}/></div>}
          </> : categoryFilter === "Arma" ? <>
            <h2 className="font-display text-3xl">Armas da campanha</h2>
            <p>{categoryItems.length ? "Selecione uma arma para consultar o dano ou rolar o ataque." : "Escolha um modelo no acervo para cadastrar a primeira arma."}</p>
          </> : <>
            <BookOpen size={40} className="text-[var(--accent-muted)]"/>
            <h2 className="font-display text-3xl">{title}</h2><OrnamentDivider/>
            <div className="grid gap-2 sm:grid-cols-2">{[...categoryCounts].slice(0, campaignSystem === "etmos" ? categoryCounts.size : 8).map(([cat,count]) =>
              <button className="codex-entry" key={cat} onClick={() => {resetDetails(); setCategoryFilter(cat); const first = matches.find(i => i.categoria === cat); if(first) readItem(first);}}>
                <CompendiumEmblem system={campaignSystem} item={{categoria:cat}}/><span>{cat}<small className="block">{count} entradas</small></span>
              </button>)}</div>
            {!waiting && !unavailable && !categoryCounts.size && <button className="codex-filter" onClick={handleNewHomebrew}><Plus size={14}/>Novo Homebrew</button>}
          </>}
          </section>
        </RpgPanel>
      </div>
      {/* Modal Editor 5 Abas */}
      {editingItem && gearKind(editingItem) && editorOpen ? <WeaponEditor initial={editingItem} isNew={!editingItem.clonedFromId && !homebrewItems.some(i => i.id === editingItem.id)}
        storyteller={isStoryteller} onClose={() => setEditorOpen(false)} onSave={handleSaveHomebrew}/> : <HomebrewEditorModal
        open={editorOpen}
        canSetVisibility={isStoryteller}
        initialItem={editingItem}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveHomebrew}
      />}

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
