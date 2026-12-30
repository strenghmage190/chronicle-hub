"use client";

import dynamic from "next/dynamic";

import { useSearchParams } from "next/navigation";
import { useReadingState, useReadingScroll } from "@/components/layout/ReadingMemory";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { examplePool } from "@/lib/dice/v5Table";
import { CompendiumFilters } from "./CompendiumFilters";
import { Mycelium } from "../character/AssimFieldTheme";
import {
  ArrowLeft,
  BookOpen,
  Copy,
  Dices,
  Download,
  Edit3,
  Plus,
  LockKeyhole,
  Radio,
  Trash2,
  Upload,
} from "lucide-react";
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { useToast } from "@/components/ui/ToastProvider";
import { CompendiumMechanics, renderCompendiumRuleText } from "./CompendiumMechanics";
import { RpgPanel, OrnamentDivider } from "@/components/rpg";
import { CompendiumEmblem } from "@/components/rpg/CompendiumEmblem";
import { MutationAbilities } from "@/components/rpg/MutationCard";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { publishSpotlight } from "@/lib/firebase/live";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { getThemeMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import { stripMarkdown } from "@/lib/markdown";
import { CompendiumArtwork } from "./CompendiumArtwork";
import { LoadingRows } from "@/components/layout/SectionLoading";
import { useOfficialCatalog } from "@/lib/compendium/officialCatalogAsync";
import { gearKind } from "@/lib/compendium/arsenal";
import { createWeapon, weaponModels } from "@/lib/compendium/weapons";
import { refineCatalog, type Refinements } from "@/lib/compendium/catalogFilters";
import { ordemCollection } from "@/components/compendium/OrdemCollectionFilter";
import { filterCompendiumItems, mergeCompendiumItems, type OriginFilter } from "@/lib/compendium/merge";
import { executeCompendiumItemRoll, type CompendiumItemRollReport } from "@/lib/compendium/rollItem";
import {
  CompendiumItemSchema,
  HomebrewPackageSchema,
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

const HomebrewEditorModal = dynamic(() => import("@/components/compendium/HomebrewEditorModal").then(m => m.HomebrewEditorModal));
const WeaponActions = dynamic(() => import("./WeaponActions").then(m => m.WeaponActions));
const WeaponEditor = dynamic(() => import("./WeaponEditor").then(m => m.WeaponEditor));
const Arsenal = dynamic(() => import("./Arsenal").then(m => m.Arsenal));
const VampModal = dynamic(() => import("@/components/character/wizard/V5Poster").then(m => m.VampModal));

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
  const reading = "catalog:";
  const [originFilter, setOriginFilter] = useReadingState<OriginFilter>(reading + "originFilter", "todos");
  const [categoryFilter, setCategoryFilter] = useReadingState(reading + "categoryFilter", "Todas");
  const [collection, setCollection] = useReadingState(reading + "collection", "");
  const [refinements, setRefinements] = useReadingState<Refinements>(reading + "refinements", {});
  const [visibleCount, setVisibleCount] = useReadingState(reading + "visibleCount", PAGE_SIZE);
  const [query, setSearch] = useReadingState(reading + "query", "");
  const search = useDeferredValue(query);
  const [selection, select] = useReadingState<Pick<CompendiumItem, "id" | "origem"> | null>(reading + "item", null);
  const setSelectedItem = useCallback((item: CompendiumItem | null) => {
    select(item && { id: item.id, origem: item.origem });
  }, [select]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CompendiumItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompendiumItem | null>(null);
  const [rollReport, setRollReport] = useState<CompendiumItemRollReport | null>(null);

  const params = useSearchParams();
  const initialQ = params?.get("q");
  const initialCategory = params?.get("categoria");
  const weaponCharacterId = initialCategory === "Arma" ? params?.get("ficha") || undefined : undefined;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const mergedItems = useMemo(() => campaignSystem === "ordem_paranormal" && collection
    ? allItems.filter(item => ordemCollection(item) === collection) : allItems, [campaignSystem, allItems, collection]);

  const chosenItem = selection && allItems.find(item =>
    item.id === selection.id && item.origem === selection.origem);

  const categories = useMemo(() => [...new Set(allItems.map(i => i.categoria))], [allItems]);
  const collections = useMemo(() => {
    if (campaignSystem !== "ordem_paranormal") return [];
    return [...new Set([...officialItems.map(ordemCollection), collection].filter(Boolean))].sort((a,b) => a.localeCompare(b, "pt-BR"));
  }, [campaignSystem, officialItems, collection]);

  const matches = useMemo(
    () => filterCompendiumItems(mergedItems, { origin: originFilter, search }),
    [mergedItems, originFilter, search]
  );
  const night = campaignSystem === "vtm_v5";
  const [powers, setPowers] = useReadingState(reading + "powers", false);
  const categoryItems = useMemo(
    () => categoryFilter === "Todas" ? matches : matches.filter(item => item.categoria === categoryFilter &&
      (!night || !powers || categoryFilter !== "Disciplina" || !!item.nivelOuCirculo)),
    [matches, categoryFilter, powers, night]
  );

  const ordem = campaignSystem === "ordem_paranormal";
  const { results: filteredItems, facets } = useMemo(
    () => refineCatalog(campaignSystem, categoryFilter, categoryItems, refinements),
    [campaignSystem, categoryFilter, categoryItems, refinements]
  );
  const previewMatch = query === search &&
    (categoryFilter !== "Todas" || search.trim() !== "" || originFilter !== "todos" || collection);
  const selectedItem = chosenItem ?? (!night && previewMatch ? filteredItems[0] : null);
  const example = night && selectedItem ? examplePool(selectedItem.descricao) : undefined;

  function resetDetails() {
    setRefinements({});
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
      setCollection("");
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

  const assim = campaignSystem === "assimilacao";
  const vampire = campaignSystem.startsWith("vtm_");
  const vampireTheme = campaignSystem === "vtm_v20"
    ? normalizeCampaignTheme(campaign.theme, campaignSystem)
    : "crimson-gothic";
  const title = vampire ? "Códice da Noite" : ordem ? "Arquivo da Ordo Realitas" : assim ? "Manual Pós-Colapso" : "Compêndio da Campanha";
  const backdrop = vampire ? getThemeMeta(vampireTheme).defaultBackdrop : ordem ? "/images/ordem/scenes/ordo-desk.webp" : assim ? (ASSIMILACAO_ART_GALLERY.find(asset => asset.category === "artes" && asset.width > asset.height)?.src ?? "/images/themes/assimilacao.jpg") : getThemeMeta(campaign.theme).defaultBackdrop;
  const [projecting, setProjecting] = useState(false);
  const reader = useReadingScroll<HTMLElement>(reading + "reader", !waiting && !!chosenItem);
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
  const index = useReadingScroll<HTMLDivElement>(reading + "index", !waiting);
  useEffect(() => {
    if (initialQ == null && initialCategory == null) return;
    setSelectedItem(null);
    setVisibleCount(PAGE_SIZE);
    setRefinements({});
    setPowers(false);
    setOriginFilter("todos");
    setCategoryFilter(initialCategory === "Arma" ? "Arma" : "Todas");
    setCollection("");
    setSearch(initialQ ?? "");
    index.current?.scrollTo(0, 0);
    reader.current?.scrollTo(0, 0);
  }, [initialQ, initialCategory, weaponCharacterId, setSelectedItem]);

  function resetList() {
    setVisibleCount(PAGE_SIZE);
    setSelectedItem(null);
    index.current?.scrollTo(0, 0);
    reader.current?.scrollTo(0, 0);
  }
  const readItem = useCallback((item: CompendiumItem) => {
    setSelectedItem(item);
    if (night) return;
    reader.current?.scrollTo(0, 0);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => {
        reader.current?.focus({ preventScroll: true });
        reader.current?.scrollIntoView({ block: "start" });
      });
    }
  }, [night, setSelectedItem]);

  function returnToIndex() {
    const target = index.current?.querySelector<HTMLElement>('button[aria-pressed="true"]') ?? index.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }
  const details = selectedItem && <>
            {!night && <button type="button" onClick={returnToIndex}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-[var(--accent-muted)] lg:hidden">
              <ArrowLeft size={16}/> Voltar ao acervo
            </button>}
            {!night && <div aria-hidden="true" className="pointer-events-none absolute right-10 top-12 scale-[2.6] opacity-[0.07]"><CompendiumEmblem item={selectedItem} system={campaignSystem} size="lg"/></div>}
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
              {night && (example || selectedItem.rolagem.exigeTeste) && <button type="button" className="btn-accent" onClick={()=>{
                setSelectedItem(null);
                requestDiceRoll({label:[selectedItem.nome,example?.label].filter(Boolean).join(" · "),v5Pool:example?.v5Pool,v5Example:example?.label || selectedItem.rolagem.formulaDados,v5Hunger:0});
              }}><Dices/>Rolar na Bandeja</button>}
              {(!night || !!selectedItem.instanciasDanoCura.length) && !selectedItem.arma && (selectedItem.rolagem.exigeTeste || selectedItem.instanciasDanoCura.length > 0) && <button type="button" className="btn-accent" onClick={() => publishRoll(selectedItem, executeCompendiumItemRoll(selectedItem))}><Dices/>Rolar na mesa</button>}
              {isStoryteller && <button type="button" className="btn-ghost-glass" disabled={projecting} onClick={() => project(selectedItem)}><Radio/>{projecting ? "Projetando…" : "Projetar no Spotlight"}</button>}
              <details className="codex-more">
                <summary>Mais ações</summary>
                <div className="codex-more-menu" onClick={(e) => {
                  const details = e.currentTarget.closest("details");
                  if (details && (e.target as Element).closest("button")) details.open = false;
                }}>
                  <button type="button" onClick={() => handleDuplicateAsHomebrew(selectedItem)}><Copy/>Duplicar para Homebrew</button>
                  <button type="button" onClick={() => handleExportSingle(selectedItem)}><Download/>Exportar</button>
                  {canModifyHomebrew(selectedItem) && <>
                    <button type="button" onClick={() => {setEditingItem(selectedItem); setEditorOpen(true);}}><Edit3/>Editar</button>
                    <button type="button" data-danger="true" onClick={() => setDeleteTarget(selectedItem)}><Trash2/>Apagar</button>
                  </>}
                </div>
              </details>
            </div>
            <CompendiumMechanics item={selectedItem}/>
            <OrnamentDivider/>
            <MarkdownContent content={selectedItem.descricao || "Sem descrição."} className="rpg-prose max-w-prose text-base leading-relaxed" renderText={text => renderCompendiumRuleText(text, assim)}/>
            {selectedItem.habilidadesAssimilacao ? <MutationAbilities levels={selectedItem.habilidadesAssimilacao}/> : selectedItem.efeitoNivelUm && <div><h3 className="font-display">Efeito de nível um</h3><AssimilationRuleText text={selectedItem.efeitoNivelUm}/></div>}
  </>;
  return (
    <div data-system={campaignSystem} data-theme={vampire ? vampireTheme : ordem ? "terminal-ecdise" : assim ? "assimilacao-overgrown" : campaign.theme} className="compendium flex w-full max-w-none flex-col gap-4 px-4 pt-4 pb-4 sm:px-6 lg:h-dvh lg:min-h-[40rem] lg:px-8">
      <header className={cn("compendium-hero rpg-panel", ordem && "ordem-dossier-surface")} style={{"--compendium-hero-bg": `linear-gradient(90deg, #090b0eed, #090b0e70 65%, #090b0ed9), url("${backdrop}")`} as CSSProperties}>
        {campaignSystem === "assimilacao" && <Mycelium />}
        <div className="flex items-center gap-4">
          <CompendiumEmblem system={campaignSystem} item={{categoria: vampire ? "Códice" : "Regra"}} size="lg"/>
          <div><p className="text-xs text-stone-300">{campaign.name}{ordem && <span className="ordem-classification">Arquivo classificado</span>}</p>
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


      <div className="night-catalog grid min-h-0 gap-4 lg:min-h-96 lg:flex-1 lg:grid-cols-[minmax(19rem,2fr)_minmax(0,3fr)]">
        <RpgPanel as="aside" className="flex min-h-0 flex-col">
          {night && <nav className="night-tabs" aria-label="Acervo da noite">
            {[["Todas","Tudo"],["Clã","Clãs"],["Disciplina","Disciplinas"],["Disciplina","Poderes"],["Tipo de Predador","Predadores"],
              ["Antecedente / Loresheet","Vantagens e defeitos"],["Regra Oficial","Regras rápidas"]].map(([category,label])=>
              <button type="button" key={label} aria-pressed={categoryFilter===category && (category!=="Disciplina" || powers===(label==="Poderes"))}
                onClick={()=>{resetDetails();setPowers(label==="Poderes");setCategoryFilter(category);resetList()}}>{label}</button>)}
          </nav>}
          <CompendiumFilters
            system={campaignSystem} categories={categories} query={query} category={categoryFilter}
            origin={originFilter} collection={collection} collections={collections}
            counts={categoryCounts} facets={facets} total={filteredItems.length}
            onSearch={value => { setSearch(value); resetList(); }}
            onCategory={value => { setPowers(false); resetDetails(); setCategoryFilter(value); resetList(); }}
            onOrigin={value => { resetDetails(); setOriginFilter(value); if (value !== "oficial") setCollection(""); resetList(); }}
            onCollection={value => { resetDetails(); setCollection(value); if (value) setOriginFilter("oficial"); resetList(); }}
            onFacet={(label, value) => {
              setRefinements(current => ({...current, [label]: value}));
              resetList();
            }}
            onClear={() => {
              resetDetails(); setSearch(""); setOriginFilter("todos"); setCollection(""); setCategoryFilter("Todas"); resetList();
            }}
          />
          <div ref={index} tabIndex={-1} className="chronicle-scroll max-h-[48vh] overflow-y-auto p-2 lg:min-h-0 lg:max-h-none lg:flex-1" aria-busy={waiting || query !== search}>
            {failed && originFilter !== "homebrew" && <button className="codex-filter" onClick={retry}>Tentar carregar o catálogo novamente</button>}
            {waiting && !filteredItems.length && <LoadingRows label="Buscando entradas…"/>}
            {filteredItems.slice(0, visibleCount).map(item =>
              <CatalogEntry key={item.origem + item.id} item={item} onRead={readItem}
                selected={selectedItem?.id === item.id && selectedItem.origem === item.origem} />)}
            {filteredItems.length > visibleCount && <button type="button" className="codex-filter min-h-11 w-full justify-center" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>Mostrar mais ({visibleCount} de {filteredItems.length})</button>}
            {categoryFilter === "Arma" && originFilter !== "oficial" && campaignSystem !== "beyonders" && <div className="mt-3 border-t border-[var(--border)] p-2"><h3 className="font-display">Modelos para criar arma</h3>
              {weaponModels.filter(name => name.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR"))).map(name =>
                <button key={name} className="codex-filter m-1 min-h-11" onClick={() => openWeapon(name)}><Plus size={14}/>{name}</button>)}</div>}
            {!waiting && !unavailable && !filteredItems.length && (categoryFilter !== "Arma" || originFilter === "oficial" || campaignSystem === "beyonders") && <p className="p-4 text-sm">Nenhuma entrada encontrada.</p>}
          </div>
        </RpgPanel>
        {night ? selectedItem && !editorOpen && !deleteTarget && <VampModal size="lg" title={selectedItem.categoria}
          variant={/nosferatu/i.test(selectedItem.nome+" "+selectedItem.subcategoria) ? "schrecknet" : "dossie"}
          close={()=>{setSelectedItem(null);returnToIndex()}}>
          <article className="space-y-4">{details}</article>
        </VampModal> : <RpgPanel className="min-h-0">
          <section tabIndex={-1} aria-label="Página de leitura" ref={reader} className="relative h-full scroll-mt-20 space-y-5 overflow-y-auto break-words p-5 sm:p-8">
          {selectedItem ? details : categoryFilter === "Arma" ? <>
            <h2 className="font-display text-3xl">Armas da campanha</h2>
            <p>{categoryItems.length ? "Selecione uma arma para consultar o dano ou rolar o ataque." : "Escolha um modelo no acervo para cadastrar a primeira arma."}</p>
          </> : <>
            <BookOpen size={40} className="text-[var(--accent-muted)]"/>
            <h2 className="font-display text-3xl">{title}</h2><OrnamentDivider/>
            <div className="grid gap-2 sm:grid-cols-2">{[...categoryCounts].map(([cat,count]) =>
              <button className="codex-entry" key={cat} onClick={() => {resetDetails(); setCategoryFilter(cat); const first = matches.find(i => i.categoria === cat); if(first) readItem(first);}}>
                <CompendiumEmblem system={campaignSystem} item={{categoria:cat}}/><span>{cat}<small className="block">{count} entradas</small></span>
              </button>)}</div>
            {!waiting && !unavailable && !categoryCounts.size && <button className="codex-filter" onClick={handleNewHomebrew}><Plus size={14}/>Novo Homebrew</button>}
          </>}
          </section>
        </RpgPanel>}
      </div>
      {/* Modal Editor 5 Abas */}
      {editingItem && gearKind(editingItem) && editorOpen ? <WeaponEditor initial={editingItem} isNew={!editingItem.clonedFromId && !homebrewItems.some(i => i.id === editingItem.id)}
        storyteller={isStoryteller} onClose={() => setEditorOpen(false)} onSave={handleSaveHomebrew}/> : editorOpen && <HomebrewEditorModal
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
