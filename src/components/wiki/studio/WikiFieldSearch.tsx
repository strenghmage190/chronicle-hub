import { createContext, useState, type RefObject } from "react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { categories } from "@/lib/firebase/wikiSession";
import { Search } from "lucide-react";
import { noteCategory, tabs, type Tab } from "./wikiEditTools";

// Remote panels are lazy. Index their field names without mounting subscriptions
// or taking player names, notes and private captions from the rendered DOM.
const remote: Partial<Record<Tab, string[]>> = {
  desk: [
    "Cena",
    "Rumor",
    "Agenda",
    "Anotações",
    "Rascunhos pendentes",
    "Relógio",
    "Mapa",
    "Memória",
    "Interpretação",
    "Sugestão",
    "Comentário",
    "Documento",
    "Linha do tempo",
  ],
  combat: [
    "Ficha de combate",
    "Escala de perigo",
    "Nível",
    "Defesa",
    "Vitalidade",
    "PV máximo",
    "Saúde",
    "Pressão",
    "Sequência",
    "Força de vontade",
    "Limite de Ferimentos",
    "Ações",
    "Ataques",
    "Dano",
    "Iniciativa",
  ],
  secret: [
    "Segredos do Mestre",
    "Notas privadas",
    "Campos restritos",
    "Imagens reservadas",
    "Galeria privada",
    "Compartilhar com jogadores",
  ],
  npc: [
    ...Object.values(categories),
    "Árvore de relações",
    "Gerar nome e características",
    "Data",
    "Sessão",
    "Confiança",
    "Hostilidade",
    "Intensidade",
    "Progresso",
    "Ramo",
    "Quantidade",
    "Descrição",
    "Histórico",
  ],
  reveal: [
    "Visibilidade do registro",
    "Visão do jogador",
    "Prévia individual",
    "Nome",
    "Estado",
    "Relação",
    "Vínculo",
    "Revelar uma pista agora",
    "Destinatário",
    "Uma imagem",
    "Histórico de projeções",
  ],
  history: [
    "Comparar com outro registro",
    "Comparar alterações",
    "Restaurar versão",
  ],
};

export const NpcFocusContext = createContext<{ label: string } | null>(null);
type Result = { label: string; tab: Tab };
function controls(root: HTMLElement, tab: Tab) {
  const pane = root.querySelector<HTMLElement>('[data-pane="' + tab + '"]');
  const matches = new Map<string, HTMLElement>();
  const candidates = pane?.querySelectorAll<HTMLElement>(
    "input:not([type=hidden],[type=file]),textarea,select,[role=group][aria-label],button.studio-add,legend,.studio-heading,summary,[data-field-label]",
  );
  for (const el of candidates ?? []) {
    const container = el.closest("label");
    const label =
      el.dataset.fieldLabel ||
      el.getAttribute("aria-label") ||
      Array.from(container?.childNodes ?? [])
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent)
        .join("")
        .trim() ||
      (el.matches("button,legend,.studio-heading,summary")
        ? el.textContent
        : el.closest("section")?.querySelector(".studio-heading")
            ?.textContent) ||
      el.getAttribute("placeholder");
    if (label && !matches.has(label)) matches.set(label, el);
  }
  return matches;
}

export function WikiFieldSearch({
  root,
  options,
  go,
  prepare,
  custom,
  focusNpc,
}: {
  root: RefObject<HTMLFieldSetElement | null>;
  options: Tab[];
  go: (tab: Tab) => void;
  prepare: () => void;
  custom: string[];
  focusNpc: (label: string) => void;
}) {
  const [text, setText] = useState("");
  const query = wikiSearchKey(text.trim());
  const results: Result[] = [];
  if (query && root.current) {
    for (const tab of options) {
      const labels = new Set(remote[tab] ?? controls(root.current, tab).keys());
      if (tab === "general" || tab === "reveal")
        for (const name of custom) if (name) labels.add(name);
      labels.add(tabs[tab]);
      for (const label of labels)
        if (wikiSearchKey(label).includes(query)) results.push({ tab, label });
    }
  }
  function pick({ label, tab }: Result) {
    setText("");
    go(tab);
    if (tab === "npc" && noteCategory(label)) {
      focusNpc(label);
      return;
    }
    requestAnimationFrame(() => {
      const form = root.current;
      if (!form) return;
      const pane = form.querySelector<HTMLElement>('[data-pane="' + tab + '"]');
      const target =
        controls(form, tab).get(label) ??
        Array.from(pane?.querySelectorAll("button") ?? []).find(
          (b) => b.textContent.trim() === "+ " + label,
        ) ??
        pane;
      if (!target?.isConnected || target.hidden) return;
      for (
        let parent = target.parentElement;
        parent;
        parent = parent.parentElement
      )
        if (parent instanceof HTMLDetailsElement) parent.open = true;
      const focus = target.matches("legend,.studio-heading:not(summary)")
        ? (target.parentElement?.querySelector<HTMLElement>(
            "textarea,input:not([type=file]),select",
          ) ?? target)
        : target;
      if (focus.tabIndex < 0) focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      focus.scrollIntoView({ block: "center", inline: "nearest" });
    });
  }
  return (
    <div
      className="wiki-field-search min-w-0 flex-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setText("");
      }}
    >
      <label className="relative block">
        <Search
          aria-hidden
          size={16}
          className="absolute top-3.5 left-3 pointer-events-none"
        />
        <input
          type="search"
          className="input-dark w-full"
          placeholder="Buscar campo"
          aria-label="Buscar campo"
          value={text}
          onFocus={prepare}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && text) {
              e.preventDefault();
              setText("");
            }
            if (e.key === "Enter" && results[0] && !e.nativeEvent.isComposing) {
              e.preventDefault();
              pick(results[0]);
            }
          }}
        />
      </label>
      {query && (
        <div className="wiki-field-results chronicle-scroll">
          {!results.length ? (
            <p role="status" className="p-2">
              Nenhum campo encontrado.
            </p>
          ) : (
            results.map(({ tab, label }) => (
              <button
                key={tab + label}
                type="button"
                onClick={() => pick({ tab, label })}
              >
                <span>{label}</span>
                <small>{tabs[tab]}</small>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
