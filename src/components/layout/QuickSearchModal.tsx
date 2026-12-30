"use client";

import {
  BookOpen,
  Building2,
  Copy,
  Dices,
  FileSearch,
  FileText,
  FolderArchive,
  Grid2X2,
  MapPin,
  Network,
  Palette,
  Search,
  Shield,
  Users,
  Star,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { TurnSeal } from "@/components/live/TurnSeal";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import {
  defaultKeys,
  keyLabel,
  readShelf,
  searchSources,
  remember,
  saveShelf,
  shelfKey,
  visibleShelf,
  type Shelf,
  type Keys,
} from "./searchPreferences";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characterSubscriptions";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import { subscribeFamilyTrees } from "@/lib/firebase/familyTrees";
import {
  subscribeHomebrewItems,
  type StoredHomebrewItem,
} from "@/lib/firebase/homebrew";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { mergeCompendiumItems } from "@/lib/compendium/merge";
import { useOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import { getSystemMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMember,
  CharacterData,
  DiscoveredDocument,
  FamilyTreeRecord,
  NpcComposite,
  SessionEntry,
} from "@/lib/v5/types";

interface SearchResultItem {
  id: string;
  label: string;
  category: string;
  subtitle?: string;
  icon: typeof Search;
  onSelect: () => void;
}

interface QuickSearchModalProps {
  keys: Keys;
  onKeys: (keys: Keys) => void;
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  member: CampaignMember;
  onOpenDice: () => void;
  onOpenAppearance: () => void;
}

export function QuickSearchModal({
  keys,
  onKeys,
  open,
  onClose,
  campaign,
  member,
  onOpenDice,
  onOpenAppearance,
}: QuickSearchModalProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [queryText, setQueryText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [documents, setDocuments] = useState<DiscoveredDocument[]>([]);
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [familyTrees, setFamilyTrees] = useState<FamilyTreeRecord[]>([]);
  const [homebrewItems, setHomebrewItems] = useState<StoredHomebrewItem[]>([]);

  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);
  const campaignSystem = campaign.system ?? "vtm_v5";
  const [tab, setTab] = useState<"Tudo" | "Favoritos" | "Recentes" | "Atalhos">(
    "Tudo",
  );
  const [shelf, setShelf] = useState(() =>
    readShelf(campaign.id, member.uid, isStoryteller),
  );
  const [temporary, setTemporary] = useState(false);
  function updateShelf(next: Shelf, toggle?: string) {
    setShelf(next);
    try {
      saveShelf(shelfKey(campaign.id, member.uid, isStoryteller), next, toggle);
    } catch {
      setTemporary(true);
    }
  }
  function configure(next: Keys) {
    onKeys(next);
    try {
      localStorage.setItem(
        "chronicle:keys:" + member.uid,
        JSON.stringify(next),
      );
    } catch {
      setTemporary(true);
    }
  }
  const [searching, setSearching] = useState(false);
  const query = open && tab === "Tudo" ? queryText.trim() : "";
  useEffect(() => {
    if (!query) return setSearching(false);
    if (searching) return;
    const timer = setTimeout(() => setSearching(true), 220);
    return () => clearTimeout(timer);
  }, [query, searching]);

  const sources = open ? searchSources(tab, shelf, searching && !!query) : "";
  const needsEntities = !!sources;
  const officialItems = useOfficialCompendiumItems(campaignSystem, sources.includes("comp"));
  const sysMeta = getSystemMeta(campaignSystem);
  const base = `/c/${campaign.id}`;

  // The empty palette offers local navigation without starting data subscriptions.
  useEffect(() => {
    if (!sources || !user) return;
    let reported = false,
      active = true;
    const report = (error: unknown) => {
      if (reported || !active) return;
      reported = true;
      pushToast({
        title: "Busca incompleta",
        description: formatFirebaseError(error),
        variant: "error",
      });
    };

    const unsubs = [
      sources.includes("char") && subscribeCampaignCharacters(
        campaign.id,
        (list) => {
          if (active) setCharacters(list);
        },
        (error) => {
          if (active) setCharacters([]);
          report(error);
        },
      ),
      sources.includes("npc") && subscribeCampaignNpcs(
        campaign.id,
        isStoryteller,
        (list) => {
          if (active) setNpcs(list);
        },
        (error) => {
          if (active) setNpcs([]);
          report(error);
        },
      ),
      sources.includes("fac") && subscribeCampaignFactions(
        campaign.id,
        isStoryteller,
        (list) => {
          if (active) setFactions(list);
        },
        (error) => {
          if (active) setFactions([]);
          report(error);
        },
      ),
      sources.includes("loc") && subscribeCampaignLocations(
        campaign.id,
        isStoryteller,
        (list) => {
          if (active) setLocations(list);
        },
        (error) => {
          if (active) setLocations([]);
          report(error);
        },
      ),
      sources.includes("doc") && subscribeCampaignDocuments(
        campaign.id,
        isStoryteller,
        user.uid,
        (list) => {
          if (active) setDocuments(list);
        },
        (error) => {
          if (active) setDocuments([]);
          report(error);
        },
      ),
      sources.includes("sess") && subscribeCampaignSessions(
        campaign.id,
        isStoryteller,
        (list) => {
          if (active) setSessions(list);
        },
        (error) => {
          if (active) setSessions([]);
          report(error);
        },
      ),
      sources.includes("tree") && subscribeFamilyTrees(
        campaign.id,
        isStoryteller,
        user.uid,
        (list) => {
          if (active) setFamilyTrees(list);
        },
        (error) => {
          if (active) setFamilyTrees([]);
          report(error);
        },
      ),
      sources.includes("comp") && subscribeHomebrewItems(
        campaign.id,
        (list) => {
          if (active) setHomebrewItems(list);
        },
        (error) => {
          if (active) setHomebrewItems([]);
          report(error);
        },
      ),
    ];

    return () => {
      active = false;
      for (const unsub of unsubs) if (unsub) unsub();
      // Discard labels while this tab has no subscription to access changes.
      setCharacters([]);
      setNpcs([]);
      setFactions([]);
      setLocations([]);
      setDocuments([]);
      setSessions([]);
      setFamilyTrees([]);
      setHomebrewItems([]);
    };
  }, [sources, campaign.id, isStoryteller, user, pushToast]);

  useEffect(() => {
    if (open) {
      setQueryText("");
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const choices = useMemo<SearchResultItem[]>(() => {
    const go = (href: string) => {
      onClose();
      router.push(href);
    };

    const navAndActions: SearchResultItem[] = [
      ...(isStoryteller
        ? [
            {
              id: "nav-session",
              label: "Escudo do Mestre",
              category: "Mesa",
              subtitle: "Painel ao vivo da sessão",
              icon: Shield,
              onSelect: () => go(`${base}/session`),
            },
          ]
        : []),
      {
        id: "nav-characters",
        label: isStoryteller ? "Fichas da Mesa" : "Minha Ficha",
        category: "Mesa",
        subtitle: "Personagens e atributos",
        icon: FileText,
        onSelect: () => go(`${base}/characters`),
      },
      {
        id: "action-dice",
        label: "Abrir Rolador / Feed de Dados",
        category: "Ação rápida",
        subtitle: "Rolar dados em tempo real",
        icon: Dices,
        onSelect: () => {
          onClose();
          onOpenDice();
        },
      },
      {
        id: "nav-npcs",
        label: "NPCs",
        category: "Mundo",
        subtitle: "Acervo de personagens não-jogáveis",
        icon: Users,
        onSelect: () => go(`${base}/npcs`),
      },
      {
        id: "nav-factions",
        label: sysMeta.factionLabel,
        category: "Mundo",
        subtitle: "Grupos e organizações",
        icon: Building2,
        onSelect: () => go(`${base}/factions`),
      },
      {
        id: "nav-locations",
        label: "Locais",
        category: "Mundo",
        subtitle: "Territórios e pontos de interesse",
        icon: MapPin,
        onSelect: () => go(`${base}/locations`),
      },
      {
        id: "nav-relations",
        label: "Relações / Família",
        category: "Mundo",
        subtitle: "Vínculos e linhagens da campanha",
        icon: Network,
        onSelect: () => go(`${base}/relations`),
      },
      {
        id: "nav-diary",
        label: "Diário",
        category: "Mundo",
        subtitle: "Sessões, Quill, cronologia e missões ativas",
        icon: BookOpen,
        onSelect: () => go(`${base}/diary`),
      },
      {
        id: "nav-docs",
        label: "Documentos Descobertos",
        category: "Investigação",
        subtitle: "Pistas, cartas e arquivos",
        icon: FolderArchive,
        onSelect: () => go(`${base}/documents`),
      },
      ...(campaign.ecdiseCaseUrl?.trim()
        ? [
            {
              id: "nav-board",
              label: "Quadro Ecdise",
              category: "Investigação",
              subtitle: "Integração com Arquivo-Ecdise",
              icon: FileSearch,
              onSelect: () => go(`${base}/board`),
            },
          ]
        : []),
      ...(isStoryteller
        ? [
            {
              id: "action-appearance",
              label: "Aparência da Campanha",
              category: "Configuração",
              subtitle: "Tema visual, wallpaper de fundo e links",
              icon: Palette,
              onSelect: () => {
                onClose();
                onOpenAppearance();
              },
            },
            {
              id: "action-copy-invite",
              label: `Copiar código de convite (${campaign.inviteCode})`,
              category: "Ação rápida",
              subtitle: "Compartilhar acesso com jogadores",
              icon: Copy,
              onSelect: async () => {
                try {
                  await navigator.clipboard.writeText(campaign.inviteCode);
                  pushToast({
                    title: "Código copiado!",
                    description: campaign.inviteCode,
                    variant: "success",
                  });
                } catch {
                  pushToast({
                    title: `Código: ${campaign.inviteCode}`,
                    variant: "info",
                  });
                }
                onClose();
              },
            },
          ]
        : []),
      {
        id: "nav-lobby",
        label: "Trocar de campanha (Lobby)",
        category: "Workspace",
        subtitle: "Voltar para todas as campanhas",
        icon: Grid2X2,
        onSelect: () => go("/campaigns"),
      },
    ];

    if (!needsEntities) return navAndActions;

    const entityItems: SearchResultItem[] = [
      ...characters.map((ch) => ({
        id: `char-${ch.id}`,
        label: ch.name,
        category: "Ficha",
        subtitle: `${ch.clan || "Personagem"} · ${ch.playerName}`,
        icon: FileText,
        onSelect: () => go(`${base}/characters/${ch.id}`),
      })),
      ...npcs.map((npc) => ({
        id: `npc-${npc.id}`,
        label: npc.name,
        category: "NPC",
        subtitle:
          npc.details?.roleTitle ||
          npc.details?.affiliation ||
          "Acervo de NPCs",
        icon: Users,
        onSelect: () =>
          go(`${base}/npcs?selected=${encodeURIComponent(npc.id)}`),
      })),
      ...factions.map((fac) => ({
        id: `fac-${fac.id}`,
        label: fac.name,
        category: "Facção",
        subtitle: fac.leaderName ? `Líder: ${fac.leaderName}` : "Organização",
        icon: Building2,
        onSelect: () =>
          go(`${base}/factions?selected=${encodeURIComponent(fac.id)}`),
      })),
      ...locations.map((loc) => ({
        id: `loc-${loc.id}`,
        label: loc.name,
        category: "Local",
        subtitle: loc.district || "Território",
        icon: MapPin,
        onSelect: () =>
          go(`${base}/locations?selected=${encodeURIComponent(loc.id)}`),
      })),
      ...documents.map((docItem) => ({
        id: `doc-${docItem.id}`,
        label: docItem.title,
        category: "Documento",
        subtitle: docItem.tags.slice(0, 3).join(", ") || "Pista descoberta",
        icon: FolderArchive,
        onSelect: () =>
          go(`${base}/documents?selected=${encodeURIComponent(docItem.id)}`),
      })),
      ...sessions.map((sess) => ({
        id: `sess-${sess.id}`,
        label: `#${sess.sessionNumber} — ${sess.title}`,
        category: "Sessão",
        subtitle: sess.inGameDate || sess.realDate || "Timeline",
        icon: BookOpen,
        onSelect: () =>
          go(`${base}/diary?selected=${encodeURIComponent(sess.id)}`),
      })),
      ...familyTrees.map((tree) => ({
        id: `tree-${tree.id}`,
        label: tree.name,
        category: "Árvore / Linhagem",
        subtitle: `${tree.members.length} membros`,
        icon: Network,
        onSelect: () =>
          go(`${base}/relations?tree=${encodeURIComponent(tree.id)}`),
      })),
      ...mergeCompendiumItems(
        officialItems,
        homebrewItems.filter((item) => item.sistema === campaignSystem),
      ).map((item) => ({
        id: `comp-${item.id}`,
        label: item.nome,
        category: item.origem === "homebrew" ? "Homebrew" : "Compêndio",
        subtitle: [item.categoria, item.nivelOuCirculo]
          .filter(Boolean)
          .join(" · "),
        icon: BookOpen,
        onSelect: () =>
          go(`${base}/compendium?q=${encodeURIComponent(item.nome)}`),
      })),
    ];

    return [...navAndActions, ...entityItems];
  }, [
    base,
    campaign.ecdiseCaseUrl,
    campaign.inviteCode,
    campaignSystem,
    characters,
    documents,
    factions,
    familyTrees,
    homebrewItems,
    isStoryteller,
    locations,
    npcs,
    officialItems,
    onClose,
    onOpenAppearance,
    onOpenDice,
    pushToast,
    needsEntities,
    router,
    sessions,
    sysMeta.factionLabel,
  ]);

  const items = useMemo(() => {
    const list =
      tab === "Favoritos"
        ? visibleShelf(shelf.pins, choices)
        : tab === "Recentes"
          ? visibleShelf(shelf.recent, choices)
          : choices;
    const query = wikiSearchKey(queryText.trim());
    if (!query) return list;
    return list.filter((item) =>
      wikiSearchKey(
        [item.label, item.category, item.subtitle].join(" "),
      ).includes(query),
    );
  }, [choices, queryText, tab, shelf]);

  function choose(item: SearchResultItem) {
    updateShelf({ ...shelf, recent: remember(shelf.recent, item.id) });
    item.onSelect();
  }
  useEffect(() => {
    setSelectedIndex(0);
  }, [queryText, tab]);
  const activeIndex = selectedIndex < items.length ? selectedIndex : 0;
  const results = useRef<HTMLDivElement>(null);
  function navigate(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !items.length) return;
    if (event.key === "Enter" && items[activeIndex]) {
      event.preventDefault();
      choose(items[activeIndex]);
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const index =
      (activeIndex + (event.key === "ArrowUp" ? -1 : 1) + items.length) %
      items.length;
    setSelectedIndex(index);
    results.current?.children[index]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Busca rápida"
      frameClassName={campaignSystem === "ordem_paranormal" ? "ordo-document" : undefined}
      emblem={<TurnSeal system={campaignSystem} />}
      maxWidthClass="max-w-xl"
    >
      <div className="flex flex-wrap gap-1 mb-3">
        {(["Tudo", "Favoritos", "Recentes", "Atalhos"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            className="btn-ghost-glass min-h-11 px-2 text-xs aria-pressed:underline"
            onClick={() => {
              setQueryText("");
              setTab(name);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {temporary && (
        <p role="status">Alterações disponíveis apenas nesta janela.</p>
      )}
      {tab === "Atalhos" ? (
        <div className="grid gap-4">
          <label>
            Busca{" "}
            <select
              className="input-dark min-h-11"
              value={keys.search}
              onChange={(e) => configure({ ...keys, search: e.target.value })}
            >
              {["k", "/", "f2"].map((k) => (
                <option key={k} value={k}>
                  {keyLabel(k).toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            Dados{" "}
            <select
              className="input-dark min-h-11"
              value={keys.dice}
              onChange={(e) => configure({ ...keys, dice: e.target.value })}
            >
              {["r", "f4", "f8", "off"].map((k) => (
                <option key={k} value={k}>
                  {k === "off"
                    ? "Desligado"
                    : k === "r" && campaignSystem === "vtm_v5"
                      ? "R ou D"
                      : k.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn-ghost-glass min-h-11"
            onClick={() => configure(defaultKeys)}
          >
            Restaurar padrões
          </button>
        </div>
      ) : (
        <>
          <input
            ref={inputRef}
            className="input-dark w-full min-h-11"
            value={queryText}
            aria-label="Buscar na campanha"
            onKeyDown={navigate}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Buscar por nome, categoria ou descrição"
          />
          <div className="mt-2 max-h-[46dvh] overflow-auto" ref={results}>
            {items.map((item, index) => {
              const pinned = shelf.pins.includes(item.id),
                Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center",
                    activeIndex === index && "bg-[var(--accent-soft)]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => choose(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className="flex min-w-0 flex-1 items-center gap-3 min-h-11 p-2 text-left text-sm"
                  >
                    <Icon size={17} className="shrink-0" aria-hidden />
                    <span className="min-w-0 flex-1 break-words">
                      {item.label}
                      <small className="block text-[var(--text-secondary)]">
                        {item.category} · {item.subtitle}
                      </small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="grid size-11 shrink-0 place-items-center"
                    aria-label={"Favorito · " + item.label}
                    aria-pressed={pinned}
                    onClick={() =>
                      updateShelf(
                        {
                          ...shelf,
                          pins: pinned
                            ? shelf.pins.filter((id) => id !== item.id)
                            : [item.id, ...shelf.pins],
                        },
                        item.id,
                      )
                    }
                  >
                    <Star size={17} fill={pinned ? "currentColor" : "none"} />
                  </button>
                </div>
              );
            })}
            {!items.length && (
              <p className="py-5 text-sm" role="status">
                Nenhum item disponível.
              </p>
            )}
          </div>
          <span className="sr-only" role="status">
            {items.length > 0 && `${activeIndex + 1} de ${items.length} · ${items[activeIndex].label}`}
          </span>
          <p className="mt-3 text-xs">↑↓ navegar · Enter abrir · Esc fechar</p>
        </>
      )}
    </Modal>
  );
}
