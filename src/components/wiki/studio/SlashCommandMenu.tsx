"use client";

import {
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
import { useMemo, useState } from "react";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import { getRadarPresetSnippet } from "@/lib/wiki/wikiBlocks";

export interface SlashCommandItem {
  id: string;
  command: string;
  label: string;
  description: string;
  category: "Bloco" | "Widget" | "Estilo";
  icon: typeof Sparkles;
  snippet: (system?: CampaignSystem) => string;
}

export const SLASH_COMMANDS: SlashCommandItem[] = [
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
    description: "Falas com falante, link da Wiki e timestamp",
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
];

interface SlashCommandMenuProps {
  open: boolean;
  query: string;
  system?: CampaignSystem;
  onSelect: (item: SlashCommandItem, snippet: string) => void;
  onClose: () => void;
}

export function SlashCommandMenu({
  open,
  query,
  system,
  onSelect,
  onClose,
}: SlashCommandMenuProps) {
  const [filter, setFilter] = useState("");
  const effectiveQuery = (query || filter).trim().toLowerCase();

  const matches = useMemo(() => {
    if (!effectiveQuery) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      (item) =>
        item.command.toLowerCase().includes(effectiveQuery) ||
        item.label.toLowerCase().includes(effectiveQuery) ||
        item.description.toLowerCase().includes(effectiveQuery)
    );
  }, [effectiveQuery]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Inserir bloco com barra"
      className="vvd-slash-menu p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <input
          type="text"
          value={query || filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "Enter" && matches[0]) {
              e.preventDefault();
              onSelect(matches[0], matches[0].snippet(system));
            }
          }}
          placeholder="Filtrar blocos (/radar, /dialogo, /tabela, /spoiler)..."
          className="input-dark w-full rounded-[var(--vvd-radius-sm)] px-2.5 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={onClose}
          className="btn-ghost-glass min-h-[36px] shrink-0 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs"
        >
          Fechar
        </button>
      </div>

      <div className="chronicle-scroll grid max-h-60 gap-1.5 overflow-y-auto sm:grid-cols-2">
        {matches.length === 0 ? (
          <p className="col-span-full py-3 text-center text-xs text-[var(--text-muted)]">
            Nenhum bloco encontrado.
          </p>
        ) : (
          matches.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item, item.snippet(system))}
                className={cn(
                  "flex min-h-[44px] items-start gap-2.5 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/70 p-2 text-left transition hover:border-[var(--vvd-accent)]"
                )}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vvd-accent)]" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono-num shrink-0 text-[10px] text-[var(--vvd-accent)]">
                      {item.command}
                    </span>
                  </span>
                  <span className="block truncate text-[11px] text-[var(--text-muted)]">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
