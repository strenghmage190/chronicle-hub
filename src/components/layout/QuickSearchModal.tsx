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
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import { subscribeFamilyTrees } from "@/lib/firebase/familyTrees";
import { subscribeHomebrewItems, type StoredHomebrewItem } from "@/lib/firebase/homebrew";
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
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  member: CampaignMember;
  onOpenDice: () => void;
  onOpenAppearance: () => void;
}

export function QuickSearchModal({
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
  const needsEntities = open && Boolean(queryText.trim());
  const officialItems = useOfficialCompendiumItems(campaignSystem, needsEntities);
  const sysMeta = getSystemMeta(campaignSystem);
  const base = `/c/${campaign.id}`;

  // The empty palette offers local navigation without starting data subscriptions.
  useEffect(() => {
    if (!needsEntities || !user) return;
    let reported = false;
    const report = (error: unknown) => {
      if (reported) return;
      reported = true;
      pushToast({ title: "Busca incompleta", description: formatFirebaseError(error), variant: "error" });
    };

    const unsubs = [
      subscribeCampaignCharacters(campaign.id, setCharacters, report),
      subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs, report),
      subscribeCampaignFactions(campaign.id, isStoryteller, setFactions, report),
      subscribeCampaignLocations(campaign.id, isStoryteller, setLocations, report),
      subscribeCampaignDocuments(campaign.id, isStoryteller, user.uid, setDocuments, report),
      subscribeCampaignSessions(campaign.id, isStoryteller, setSessions, report),
      subscribeFamilyTrees(campaign.id, isStoryteller, user.uid, setFamilyTrees, report),
      subscribeHomebrewItems(campaign.id, setHomebrewItems, report),
    ];

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [needsEntities, campaign.id, isStoryteller, user, pushToast]);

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
        label: "Timeline & Sessões",
        category: "Mundo",
        subtitle: "Registros e missões ativas",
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
                  pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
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

    if (!needsEntities) return navAndActions.slice(0, 12);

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
        subtitle: npc.details?.roleTitle || npc.details?.affiliation || "Acervo de NPCs",
        icon: Users,
        onSelect: () => go(`${base}/npcs`),
      })),
      ...factions.map((fac) => ({
        id: `fac-${fac.id}`,
        label: fac.name,
        category: "Facção",
        subtitle: fac.leaderName ? `Líder: ${fac.leaderName}` : "Organização",
        icon: Building2,
        onSelect: () => go(`${base}/factions`),
      })),
      ...locations.map((loc) => ({
        id: `loc-${loc.id}`,
        label: loc.name,
        category: "Local",
        subtitle: loc.district || "Território",
        icon: MapPin,
        onSelect: () => go(`${base}/locations`),
      })),
      ...documents.map((docItem) => ({
        id: `doc-${docItem.id}`,
        label: docItem.title,
        category: "Documento",
        subtitle: docItem.tags.slice(0, 3).join(", ") || "Pista descoberta",
        icon: FolderArchive,
        onSelect: () => go(`${base}/documents`),
      })),
      ...sessions.map((sess) => ({
        id: `sess-${sess.id}`,
        label: `#${sess.sessionNumber} — ${sess.title}`,
        category: "Sessão",
        subtitle: sess.inGameDate || sess.realDate || "Timeline",
        icon: BookOpen,
        onSelect: () => go(`${base}/diary`),
      })),
      ...familyTrees.map((tree) => ({
        id: `tree-${tree.id}`,
        label: tree.name,
        category: "Árvore / Linhagem",
        subtitle: `${tree.members.length} membros`,
        icon: Network,
        onSelect: () => go(`${base}/relations`),
      })),
      ...mergeCompendiumItems(
        officialItems,
        homebrewItems.filter((item) => item.sistema === campaignSystem)
      ).map((item) => ({
        id: `comp-${item.id}`,
        label: item.nome,
        category: item.origem === "homebrew" ? "Homebrew" : "Compêndio",
        subtitle: [item.categoria, item.nivelOuCirculo].filter(Boolean).join(" · "),
        icon: BookOpen,
        onSelect: () => go(`${base}/compendium?q=${encodeURIComponent(item.nome)}`),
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
    const normalized = queryText.trim().toLowerCase();
    if (!normalized) return choices;
    const matches: SearchResultItem[] = [];
    for (const item of choices) {
      const hay = `${item.label} ${item.category} ${item.subtitle ?? ""}`.toLowerCase();
      if (hay.includes(normalized)) matches.push(item);
      if (matches.length === 14) break;
    }
    return matches;
  }, [choices, queryText]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [queryText]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
        );
      } else if (e.key === "Enter" && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].onSelect();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, items, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida na campanha"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-[var(--accent)]">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Ir para seção, personagem, NPC, local ou documento..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid min-h-11 min-w-11 place-items-center rounded-[var(--radius-control)] p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] sm:min-h-8 sm:min-w-8"
            aria-label="Fechar busca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
              Nenhum resultado encontrado para &ldquo;{queryText}&rdquo;.
            </p>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.onSelect}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-white/5"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-[var(--accent-muted)]" : "text-[var(--text-muted)]"
                    )}
                    strokeWidth={1.75}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    {item.subtitle ? (
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {item.subtitle}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-base)]/60 px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>↑↓ navegar · Enter abrir</span>
          <span>Esc fechar</span>
        </div>
      </div>
    </div>
  );
}
