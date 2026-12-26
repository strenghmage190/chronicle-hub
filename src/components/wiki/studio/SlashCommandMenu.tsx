"use client";

import {
  Building2,
  Calendar,
  Clock,
  Images,
  ListChecks,
  LockKeyhole,
  MapPin,
  Search,
  Users,
  Activity,
  EyeOff,
  FileText,
  Heading2,
  Layers,
  MessageSquareQuote,
  Music2,
  Quote,
  Sparkles,
  Table2,
  Wand2,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { filterCommands, stepOption, type StoryReference } from "./wikiEditor";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import { getRadarPresetSnippet } from "@/lib/wiki/wikiBlocks";

export interface SlashCommandItem {
  id: string;
  command: string;
  label: string;
  description: string;
  category: "Bloco" | "Widget" | "Estilo" | "Vínculo";
  target?: StoryReference["type"];
  icon: typeof Sparkles;
  snippet: (system?: CampaignSystem) => string;
}

export const SLASH_COMMANDS: SlashCommandItem[] = [
  ...(["carta", "diario", "documento", "abrir"] as const).map(
    (id): SlashCommandItem => ({
      id,
      command: "/" + id,
      label: {
        carta: "Carta",
        diario: "Diário",
        documento: "Documento",
        abrir: "Trecho dobrável",
      }[id],
      description:
        id === "abrir"
          ? "O leitor abre o trecho público individualmente"
          : id === "documento"
            ? "A censura é visual e pública. Guarde segredos no cofre."
            : "Título e corpo em destaque",
      category: "Bloco",
      icon: FileText,
      snippet: () =>
        ":::" +
        id +
        " Título\nEscreva o texto aqui.\n" +
        (id === "carta"
          ? "Assinatura: Remetente\nSelo: Monograma\n"
          : id === "documento"
            ? "Censura: Trecho público revelável\n"
            : "") +
        ":::\n",
    }),
  ),
  {
    id: "nota",
    command: "/nota",
    label: "Nota de rodapé",
    description: "Insere uma chamada numerada e a nota no fim da seção",
    category: "Bloco",
    icon: FileText,
    snippet: () => ":::nota\nTexto da nota\n:::\n",
  },
  {
    id: "album",
    command: "/album",
    label: "Galeria incorporada",
    description: "Mostra a galeria pública do verbete no texto",
    category: "Bloco",
    icon: Images,
    snippet: () => ":::galeria\n:::\n",
  },
  {
    id: "cronologia",
    command: "/cronologia",
    label: "Cronologia incorporada",
    description: "Eventos visíveis ligados ao verbete, em ordem de jogo",
    category: "Bloco",
    icon: Clock,
    snippet: () => ":::cronologia\n:::\n",
  },
  {
    id: "grade",
    command: "/grade",
    label: "Tabela editável",
    description: "Edite linhas e colunas em Markdown",
    category: "Bloco",
    icon: Table2,
    snippet: () => "| Pista | Local |\n| --- | --- |\n| Carta | Porto |\n",
  },
  {
    id: "radar",
    command: "/radar",
    label: "Gráfico de Radar",
    description: "Perfil visual com 3 a 8 eixos do sistema",
    category: "Widget",
    icon: Activity,
    snippet: (system) => `${getRadarPresetSnippet(system)}\n`,
  },
  {
    id: "dialogo",
    command: "/dialogo",
    label: "Diálogo / Gravação",
    description: "Use @personagem antes dos dois-pontos para mostrar o retrato",
    category: "Widget",
    icon: MessageSquareQuote,
    snippet: () =>
      [
        ":::dialogo Registro de Cena",
        "[00:08] Personagem: O sinal caiu assim que cruzamos a ponte.",
        "Outro: Não olhem para trás.",
        ":::",
        "",
      ].join("\n"),
  },
  {
    id: "tabela",
    command: "/tabela",
    label: "Tabela Rolável",
    description: "Tabela aleatória clicável (d6, d10, d20, d100)",
    category: "Widget",
    icon: Table2,
    snippet: () =>
      [
        ":::tabela d6 Boatos da Noite",
        "1-2 | Um vulto vigia a entrada leste.",
        "3-4 | O informante mudou de endereço às pressas.",
        "5-6 | Uma remessa selada chegou antes do previsto.",
        ":::",
        "",
      ].join("\n"),
  },
  {
    id: "audio",
    command: "/audio",
    label: "Trilha de Áudio",
    description: "Botão para tocar trilha ambiente na mesa",
    category: "Widget",
    icon: Music2,
    snippet: () =>
      [":::audio Trilha da Cena", "/audio/ambience.mp3", ":::", ""].join("\n"),
  },
  {
    id: "spotify",
    command: "/spotify",
    label: "Player Spotify",
    description: "Incorpora faixa, álbum ou playlist do Spotify",
    category: "Widget",
    icon: Music2,
    snippet: () =>
      [
        ":::spotify Tema do Personagem",
        "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
        ":::",
        "",
      ].join("\n"),
  },
  {
    id: "spoiler",
    command: "/spoiler",
    label: "Spoiler por Sessão",
    description: "Oculta trecho até a Sessão N ser publicada",
    category: "Widget",
    icon: EyeOff,
    snippet: () =>
      [
        ":::spoiler sessao=3 Verdade Revelada",
        "Este trecho só aparece aos jogadores após a Sessão 3.",
        ":::",
        "",
      ].join("\n"),
  },
  {
    id: "variante",
    command: "/variante",
    label: "Variante do Card",
    description: "Aba alternativa (ex.: Pós-Ritual, Forma Verdadeira)",
    category: "Bloco",
    icon: Layers,
    snippet: () =>
      [
        ":::variante Nova Fase",
        "Descreva aqui como este personagem ou local mudou.",
        ":::",
        "",
      ].join("\n"),
  },
  {
    id: "sussurro",
    command: "/sussurro",
    label: "Texto: Sussurro",
    description: "Trecho suave e enigmático",
    category: "Estilo",
    icon: Wand2,
    snippet: () => "{{sussurro:ninguém deveria estar aqui}}",
  },
  {
    id: "carimbo",
    command: "/carimbo",
    label: "Texto: Carimbo",
    description: "Selo em caixa alta inclinado",
    category: "Estilo",
    icon: Wand2,
    snippet: () => "{{carimbo:CONFIDENCIAL}}",
  },
  {
    id: "corrompido",
    command: "/corrompido",
    label: "Texto: Corrompido",
    description: "Destaque tracejado anômalo",
    category: "Estilo",
    icon: Wand2,
    snippet: () => "{{corrompido:registro alterado}}",
  },
  {
    id: "capitular",
    command: "/capitular",
    label: "Texto: Capitular",
    description: "Inicial de destaque editorial",
    category: "Estilo",
    icon: Wand2,
    snippet: () => "{{capitular:N}}aquela noite...",
  },
  {
    id: "manuscrito",
    command: "/manuscrito",
    label: "Texto: Manuscrito",
    description: "Nota com traço à mão",
    category: "Estilo",
    icon: Wand2,
    snippet: () => "{{manuscrito:não confie no mensageiro}}",
  },
  {
    id: "titulo",
    command: "/titulo",
    label: "Título H2",
    description: "Seção principal do verbete",
    category: "Bloco",
    icon: Heading2,
    snippet: () => "## Novo Título\n",
  },
  {
    id: "citacao",
    command: "/citacao",
    label: "Citação",
    description: "Trecho para leitura em voz alta",
    category: "Bloco",
    icon: Quote,
    snippet: () => "> Citação para ler em voz alta\n",
  },
  {
    id: "destaque",
    command: "/destaque",
    label: "Caixa de Destaque",
    description: "Rumor ou ponto de atenção",
    category: "Bloco",
    icon: Sparkles,
    snippet: () => "!> Rumor ou ponto de destaque\n",
  },
  {
    id: "lista",
    command: "/lista",
    label: "Lista",
    description: "Lista de marcadores",
    category: "Bloco",
    icon: FileText,
    snippet: () => "- Primeiro item\n- Segundo item\n",
  },
  {
    id: "pista",
    command: "/pista",
    label: "Pista",
    description: "Evidência e origem",
    category: "Bloco",
    icon: Search,
    snippet: () => "!> **Pista** — O que foi encontrado?\n!> Origem da pista\n",
  },
  {
    id: "rumor",
    command: "/rumor",
    label: "Rumor",
    description: "Informação ainda não confirmada",
    category: "Bloco",
    icon: MessageSquareQuote,
    snippet: () => "!> **Rumor** — Dizem que…\n",
  },
  {
    id: "checklist",
    command: "/checklist",
    label: "Objetivos",
    description: "Lista de pendências. Marque os itens abaixo do texto.",
    category: "Bloco",
    icon: ListChecks,
    snippet: () => "- [ ] Primeiro objetivo\n- [ ] Segundo objetivo\n",
  },
  {
    id: "revelacao",
    command: "/revelacao",
    label: "Revelação",
    description: "Exibir após a sessão indicada. Não protege segredos.",
    category: "Bloco",
    icon: EyeOff,
    snippet: () =>
      ":::spoiler sessao=1 Revelação\nEscreva aqui e ajuste o número da sessão.\n:::\n",
  },
  {
    id: "segredo",
    command: "/segredo",
    label: "Cofre do Mestre",
    description: "Abrir notas privadas sem inserir texto público",
    category: "Bloco",
    icon: LockKeyhole,
    snippet: () => "",
  },
  {
    id: "galeria",
    command: "/galeria",
    label: "Galeria",
    description: "Ir às referências visuais do registro",
    category: "Bloco",
    icon: Images,
    snippet: () => "",
  },
  {
    id: "personagem",
    command: "/personagem",
    label: "Personagem",
    description: "Vincular um NPC",
    category: "Vínculo",
    icon: Users,
    target: "npc",
    snippet: () => "",
  },
  {
    id: "faccao",
    command: "/faccao",
    label: "Facção",
    description: "Vincular uma organização",
    category: "Vínculo",
    icon: Building2,
    target: "faction",
    snippet: () => "",
  },
  {
    id: "local",
    command: "/local",
    label: "Local",
    description: "Vincular um lugar da campanha",
    category: "Vínculo",
    icon: MapPin,
    target: "location",
    snippet: () => "",
  },
  {
    id: "evento",
    command: "/evento",
    label: "Evento",
    description: "Vincular um evento visível da cronologia",
    category: "Vínculo",
    icon: Clock,
    target: "evento",
    snippet: () => "",
  },
  {
    id: "sessao",
    command: "/sessao",
    label: "Sessão",
    description: "Vincular uma sessão publicada do diário",
    category: "Vínculo",
    icon: Calendar,
    target: "sessao",
    snippet: () => "",
  },
];

interface SlashCommandMenuProps {
  query: string;
  system?: CampaignSystem;
  onSelect: (item: SlashCommandItem, snippet: string) => void;
  onClose: () => void;
  references: StoryReference[];
  recent: string[];
  canOpenSecret: boolean;
  canOpenGallery: boolean;
}

export function SlashCommandMenu({
  query,
  system,
  onSelect,
  onClose,
  references,
  recent,
  canOpenSecret,
  canOpenGallery,
}: SlashCommandMenuProps) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState(query);
  const [category, setCategory] = useState("");
  const [active, setActive] = useState(0);
  const [choosing, setChoosing] = useState<SlashCommandItem | null>(null);
  const available = SLASH_COMMANDS.filter(
    (item) =>
      (item.id !== "segredo" || canOpenSecret) &&
      (item.id !== "galeria" || canOpenGallery),
  );
  const categories = [
    "",
    ...(recent.length ? ["Recentes"] : []),
    "Bloco",
    "Vínculo",
    "Widget",
    "Estilo",
  ];
  const rows = choosing
    ? references
        .filter(
          (r) =>
            r.type === choosing.target &&
            wikiSearchKey(r.label).includes(wikiSearchKey(filter.trim())),
        )
        .map((ref) => ({ item: choosing, label: ref.label, token: ref.token }))
    : filterCommands(available, filter, category, recent).map((item) => ({
        item,
        label: item.label,
        token: "",
      }));
  const selected = rows[active] ?? rows[0];
  const preview = selected?.item;
  function reset(next: SlashCommandItem | null) {
    document.getElementById(listId)?.scrollTo({ top: 0 });
    setFilter("");
    setCategory("");
    setActive(0);
    setChoosing(next);
    input.current?.focus();
  }
  function choose(row: typeof selected) {
    if (!row) return;
    if (row.item.target && !choosing) reset(row.item);
    else
      onSelect(
        row.item,
        row.token ? row.token + "\n" : row.item.snippet(system),
      );
  }
  function back() {
    if (choosing) reset(null);
    else onClose();
  }
  return (
    <div
      role="dialog"
      aria-label="Inserir bloco com barra"
      className="vvd-slash-menu min-w-0 p-3 font-sans"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
      }}
    >
      <div className="flex items-center gap-2">
        <input
          autoFocus
          ref={input}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            selected ? listId + "-" + rows.indexOf(selected) : undefined
          }
          aria-label={choosing ? "Buscar " + choosing.label : "Filtrar blocos"}
          placeholder={
            choosing ? "Buscar " + choosing.label : "Buscar bloco ou comando"
          }
          className="input-dark min-h-11 min-w-0 flex-1 text-sm"
          value={filter}
          onChange={(e) => {
            document.getElementById(listId)?.scrollTo({ top: 0 });
            setFilter(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const next = stepOption(
                active,
                e.key === "ArrowDown" ? 1 : -1,
                rows.length,
              );
              setActive(next);
              document
                .getElementById(listId + "-" + next)
                ?.scrollIntoView({ block: "nearest" });
            }
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              choose(selected);
            }
          }}
        />
        <button
          type="button"
          className="btn-ghost-glass min-h-11 px-3 text-sm"
          onClick={back}
        >
          {choosing ? "Voltar" : "Fechar"}
        </button>
      </div>
      {!choosing && (
        <>
          <select
            className="input-dark my-1 min-h-11 w-full text-sm sm:hidden"
            value={category}
            aria-label="Categoria de bloco"
            onChange={(e) => {
              reset(null);
              setCategory(e.target.value);
            }}
          >
            {categories.map((key) => (
              <option value={key} key={key}>
                {key || "Todas as categorias"}
              </option>
            ))}
          </select>
          <div className="hidden flex-wrap gap-1 py-1 text-sm sm:flex">
            {categories.map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={key === category}
                className="min-h-11 shrink-0 border-b-2 border-transparent px-2 aria-pressed:border-[var(--accent)] aria-pressed:font-semibold"
                onClick={() => {
                  reset(null);
                  setCategory(key);
                }}
              >
                {key || "Todos"}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="grid min-w-0 gap-2 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div
          id={listId}
          role="listbox"
          aria-label="Resultados"
          className="chronicle-scroll max-h-44 md:max-h-60 min-w-0 divide-y divide-[var(--border)] overflow-y-auto"
        >
          {!rows.length && (
            <p role="status" className="py-3 text-sm">
              {choosing
                ? "Nenhum registro disponível."
                : "Nenhum bloco encontrado."}
            </p>
          )}
          {rows.map((row, i) => {
            const { item, label, token } = row;
            return (
              <button
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={row === selected}
                key={token || item.id}
                id={listId + "-" + i}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => {
                  if (active !== i) setActive(i);
                }}
                onClick={() => choose(row)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2 border-l-2 border-transparent p-2 text-left text-sm",
                  row === selected &&
                    "border-l-[var(--accent)] bg-[var(--accent-soft)] font-semibold",
                )}
              >
                <item.icon size={16} className="shrink-0" />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {label}
                </span>
                {!choosing && (
                  <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                    {item.command}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {preview && (
          <div className="min-w-0 border-l border-[var(--border)] px-3 py-2 text-sm">
            <p className="font-display text-base">{preview.label}</p>
            <p className="mt-1 text-[var(--text-secondary)]">
              {preview.description}
            </p>
            <pre className="chronicle-scroll mt-2 max-h-24 overflow-auto font-sans text-xs whitespace-pre-wrap [overflow-wrap:anywhere] md:max-h-36">
              {choosing ? selected.label : preview.snippet(system)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
