import type { Annotation } from "./WikiAnnotations";
import type { Kind } from "./worldData";
import { loadPrivateFields } from "@/lib/firebase/wikiStudio";
import type { WikiField } from "@/lib/wiki/wikiStyle";
import {
  createContext,
  useEffect,
  useRef,
  useId,
  useState,
  type RefObject,
} from "react";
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
type Result = { label: string; tab: Tab; run?: () => void; field?: string };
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
  palette,
  actions,
  annotations,
  values,
  record,
}: {
  root: RefObject<HTMLFieldSetElement | null>;
  options: Tab[];
  go: (tab: Tab) => void;
  prepare: () => void;
  custom: string[];
  focusNpc: (label: string) => void;
  palette: number;
  actions: { label: string; run: () => void }[];
  annotations: Annotation[];
  values: WikiField[];
  record: { kind: Kind; campaign: string; id: string };
}) {
  const [text, setText] = useState("");
  const [commands, menu] = useState(false),
    [selected, highlight] = useState(0),
    [restricted, showPrivate] = useState<WikiField[]>([]);
  const uid = useId(),
    input = useRef<HTMLInputElement>(null);
  const query = wikiSearchKey(text.trim());
  const expanded = !!query || commands;
  const canRead = query.length >= 2 && options.includes("secret");
  const close = () => {
    menu(false);
    setText("");
    highlight(0);
  };
  useEffect(() => {
    if (!palette) return;
    setText("");
    menu(true);
    highlight(0);
    input.current?.focus();
  }, [palette]);
  useEffect(() => {
    if (!canRead) {
      showPrivate([]);
      return;
    }
    let active = true;
    const timer = setTimeout(
      () =>
        loadPrivateFields(record.campaign, record.kind, record.id).then(
          (list) => {
            if (active) showPrivate(list);
          },
          () => {
            if (active) showPrivate([]);
          },
        ),
      180,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [record.campaign, record.kind, record.id, canRead]);
  useEffect(() => {
    if (expanded)
      document
        .getElementById(uid + "-" + selected)
        ?.scrollIntoView({ block: "nearest" });
  }, [selected, expanded, uid]);

  const results: Result[] = [];
  if (commands)
    for (const action of actions.filter(
      (a) =>
        !a.label.startsWith("Abrir ") && wikiSearchKey(a.label).includes(query),
    ))
      results.push({ ...action, tab: "general" });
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
  if (expanded) {
    if (query) {
      for (const [list, tab] of [
        [values, "general"],
        [restricted, "secret"],
      ] as const)
        for (const f of list)
          if (f.value && wikiSearchKey(f.value).includes(query))
            results.push({
              label: f.label + " · " + f.value.slice(0, 64),
              tab,
              field: f.label,
            });
      for (const note of annotations)
        if (wikiSearchKey(note.title + " " + note.text).includes(query))
          results.push({
            label: "Nota · " + note.title,
            tab: "desk",
            field: note.title,
          });
    }
    for (const action of actions)
      if (
        (action.label.startsWith("Abrir ") || !commands) &&
        wikiSearchKey(action.label).includes(query)
      )
        results.push({ ...action, tab: "general" });
  }
  const index = selected < results.length ? selected : 0;
  function pick({ label, tab, run, field }: Result) {
    close();
    if (run) {
      run();
      return;
    }
    label = field ?? label;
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
        if (!e.currentTarget.contains(e.relatedTarget)) close();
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
          ref={input}
          role="combobox"
          aria-expanded={expanded}
          aria-autocomplete="list"
          aria-controls={expanded ? uid : undefined}
          aria-activedescendant={
            expanded && results.length ? uid + "-" + index : undefined
          }
          className="input-dark w-full"
          placeholder={commands ? "Buscar comando…" : "Buscar campo"}
          aria-label="Buscar campo"
          value={text}
          onFocus={prepare}
          onChange={(e) => {
            setText(e.target.value);
            highlight(0);
          }}
          onKeyDown={(e) => {
            if (
              expanded &&
              results.length &&
              ["ArrowDown", "ArrowUp"].includes(e.key)
            ) {
              e.preventDefault();
              highlight(
                (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  results.length,
              );
              return;
            }
            if (e.key === "Escape" && expanded) {
              e.preventDefault();
              close();
            }
            if (
              e.key === "Enter" &&
              results[index] &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              pick(results[index]);
            }
          }}
        />
      </label>
      {expanded && (
        <div
          role="listbox"
          id={uid}
          className="wiki-field-results chronicle-scroll"
        >
          {!results.length ? (
            <p role="status" className="p-2">
              Nenhum campo encontrado.
            </p>
          ) : (
            results.map((item, i) => (
              <button
                key={item.tab + item.label + i}
                id={uid + "-" + i}
                role="option"
                aria-selected={index === i}
                type="button"
                onClick={() => pick(item)}
              >
                <span>{item.label}</span>
                <small>{item.run ? "Comando" : tabs[item.tab]}</small>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
