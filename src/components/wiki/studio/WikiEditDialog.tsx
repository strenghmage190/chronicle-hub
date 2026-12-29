import {
  Annotations,
  FieldAnnotations,
  type Annotation,
} from "./WikiAnnotations";
import "./wikiEditDialog.css";
import { loadDesk, writeCards } from "@/lib/firebase/wikiWorkspace";
import type { Card } from "./WikiDesk";
import { safeUuid } from "@/lib/utils";
import { WikiNavigation, WikiReference, allTargets } from "./WikiNavigation";
import {
  toolNames,
  readTrail,
  visit,
  shiftTool,
  defaultKeys,
  presets as editorPresets,
  type EditorKeys,
} from "./wikiTrail";
import { applyAppearance, appearanceOf } from "@/lib/wiki/wikiStyle";
import { wikiCrop, npcPortrait } from "./wikiMedia";
import { loadWikiSetting, saveWikiSetting } from "@/lib/firebase/wikiStudio";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { WikiPlayerPreview } from "./WikiPlayerPreview";
import dynamic from "next/dynamic";
import { Notebook } from "lucide-react";
import { auditWiki } from "./wikiToolData";
import { recordProgress } from "./wikiEditTools";
const WikiDesk = dynamic(() => import("./WikiDesk"), { ssr: false });
import { NpcFocusContext, WikiFieldSearch } from "./WikiFieldSearch";
import { WikiRestrictedFields } from "./WikiRestrictedFields";
import { WikiRevisions, Revision, useWikiDraft, show } from "./WikiRevisions";
import { patchDiff, revisionLabels } from "./wikiRevision";
import type { EntityGalleryImage, CampaignMember } from "@/lib/v5/types";
import { moveWikiImage } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { WikiPrivateGallery } from "./WikiPrivateGallery";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  BookOpen,
  Link2,
  Settings2,
  Palette,
  Eye,
  Swords,
  Lock,
  History,
  Clapperboard,
  PenLine,
  Ellipsis,
  ChevronDown,
  Redo2,
  Undo2,
  Copy,
  Save,
  Maximize2,
  Minimize2,
  Columns2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Rows3,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  wikiStyle,
  wikiFieldError,
  sectionNames,
  type WikiFieldPreset,
} from "@/lib/wiki/wikiStyle";
import { WikiAppearance, WikiFields } from "./WikiAppearance";
import { WikiReveal } from "./WikiReveal";
import type { Article, Kind, WorldData } from "./worldData";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { fogLabels } from "./WorldIndex";
import {
  arrangeTabs,
  copySection,
  linkedRecords,
  tabs,
  type Tab,
} from "./wikiEditTools";
import { names } from "./worldData";

const icons = {
  general: Settings2,
  links: Link2,
  story: BookOpen,
  style: Palette,
  reveal: Eye,
  combat: Swords,
  secret: Lock,
  history: History,
  desk: Notebook,
  npc: Clapperboard,
};
function preference(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function remember(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function WikiEditDialog({
  a,
  kind,
  world,
  source,
  patch,
  change,
  replace,
  save,
  close,
  duplicate,
  onDelete,
  secretDirty = false,
  npcDirty = false,
  busy: saving,
  header,
  links,
  story,
  combat,
  secret,
  statusLabels,
  navigateRecord,
  createLinked,
  npcPanel,
  collaboration,
  conflict,
  sectionClipboard,
}: {
  a: Article;
  kind: Kind;
  world: WorldData;
  source: Article;
  patch: Partial<Article>;
  change: (p: Partial<Article>) => void;
  replace: (p: Partial<Article>) => void;
  save: (
    lastSyncedPatch?: Partial<Article>,
    after?: "continue" | "create",
  ) => Promise<boolean>;
  createLinked: (kind: Kind, name: string) => Promise<string | null>;
  navigateRecord: (kind: Kind, id: string) => void;
  npcPanel?: ReactNode;
  collaboration?: ReactNode;
  conflict?: ReactNode;
  sectionClipboard: RefObject<{ tab: Tab; data: Partial<Article> } | null>;
  onDelete?: () => void;
  secretDirty?: boolean;
  npcDirty?: boolean;
  close: () => void;
  duplicate: () => void;
  busy: boolean;
  header: ReactNode;
  links: ReactNode;
  story: (
    open?: () => void,
    restrict?: (img: EntityGalleryImage) => void,
  ) => ReactNode;
  combat?: ReactNode;
  secret?: ReactNode;
  statusLabels: Record<string, string>;
}) {
  const { campaign, member } = useCampaign();
  const scope = JSON.stringify([
    "wiki-edit",
    campaign.id,
    member.uid,
    campaign.system,
    kind,
    a.id,
  ]);
  const [moving, setMoving] = useState(false);
  const [galleryDirty, setGalleryDirty] = useState(false);
  const [fieldDirty, setFieldDirty] = useState(false);
  const [notes, setNotes] = useState<Annotation[]>([]);
  const [deskDirty, setDeskDirty] = useState(false);
  const [npcFocus, setNpcFocus] = useState<{ label: string } | null>(null);
  const progress = recordProgress(kind, a);
  const privateDirty =
    deskDirty || npcDirty || galleryDirty || secretDirty || fieldDirty;
  const workspace = JSON.stringify([
    "wiki-navigation",
    campaign.id,
    member.uid,
    campaign.system,
  ]);
  const current = kind + ":" + a.id;
  const targets = useMemo(() => allTargets(world), [world.articles]);
  const [trail] = useState(() => {
    try {
      return visit(
        readTrail(JSON.parse(sessionStorage.getItem(workspace) ?? "null")),
        current,
      );
    } catch {
      return visit(readTrail(null), current);
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(workspace, JSON.stringify(trail));
    } catch {}
  }, [workspace, trail]);
  const [pin, pinTo] = useState<string>(
    () => preference(workspace + ":pin") || "",
  );
  const pinned = targets.find((t) => t.key === pin && pin !== current);
  const [full, setFull] = useState(
    () => preference(workspace + ":full") === true,
  );
  const [compact, setCompact] = useState(
    () => preference(workspace + ":compact") === true,
  );
  const [preview, setPreview] = useState(
    () => preference(workspace + ":preview") === true,
  );
  const [keys, bind] = useState<EditorKeys>(() => ({
    ...defaultKeys,
    ...preference(workspace + ":keys"),
  }));
  const [deskVersion, bumpDesk] = useState(0);
  const [making, creating] = useState(false);
  useEffect(() => {
    for (const [k, v] of Object.entries({ full, compact, preview, keys, pin }))
      remember(workspace + ":" + k, v);
  }, [workspace, full, compact, preview, keys, pin]);
  const [palette, summon] = useState(0);
  function command() {
    setWriting(false);
    setTools(false);
    summon((x) => x + 1);
  }
  async function linked(target: Kind, name: string) {
    if (making || deskDirty) return null;
    creating(true);
    try {
      const id = await createLinked(target, name);
      if (!id) return null;
      const row: Card = {
        id: safeUuid(),
        type: "scene",
        links: [current, target + ":" + id],
        title: name,
        text: "Vínculo · " + a.name,
        field: "name",
        truth: "",
        ticks: 0,
        max: 6,
        image: "",
        date: "",
        author: member.displayName || member.uid,
        revision: 1,
        updated: Date.now(),
      };
      try {
        await writeCards(campaign.id, [], [row]);
        bumpDesk((n) => n + 1);
      } catch {
        throw Error(
          "Registro criado, mas sem vínculo. Adicione-o a uma cena da Mesa.",
        );
      }
      return id;
    } finally {
      creating(false);
    }
  }

  const root = useRef<HTMLFieldSetElement>(null);
  const [players, setPlayers] = useState<CampaignMember[]>([]);
  const [playerError, setPlayerError] = useState("");
  const [presets, setPresets] = useState<WikiFieldPreset[]>();
  const [presetBusy, setPresetBusy] = useState(false);
  const [presetError, setPresetError] = useState("");
  useEffect(() => {
    let active = true;
    loadWikiSetting<WikiFieldPreset[]>(campaign.id, "fields").then(
      (value) => {
        if (active) setPresets(value ?? []);
      },
      (e) => {
        if (active) setPresetError(formatFirebaseError(e));
      },
    );
    return () => {
      active = false;
    };
  }, [campaign.id]);
  async function updatePresets(next: WikiFieldPreset[]) {
    if (presetBusy) return;
    setPresetBusy(true);
    try {
      await saveWikiSetting(campaign.id, "fields", next, presets);
      setPresets(next);
      setPresetError("");
    } catch (e) {
      setPresetError(formatFirebaseError(e));
    } finally {
      setPresetBusy(false);
    }
  }
  const [revision, setRevision] = useState(0);
  const busy = saving || moving;
  const draft = useWikiDraft(
    scope,
    campaign.id,
    kind,
    member.uid,
    source,
    patch,
    busy,
  );
  const lock = making || busy || draft.syncing || presetBusy;
  function cancel() {
    if (tools) {
      setTools(false);
      return;
    }
    if (writing) {
      setWriting(false);
      return;
    }
    if (!lock && (!pending || window.confirm(discardPrompt))) close();
  }
  async function transfer(image: EntityGalleryImage, restrict: boolean) {
    if (busy) return;
    if (privateDirty || patch.gallery) {
      window.alert("Salve as alterações da galeria antes de mover uma imagem.");
      return;
    }
    if (
      !window.confirm(
        restrict
          ? "Mover agora para a galeria privada? Cópias, capas e links já compartilhados continuarão disponíveis."
          : "Mover agora para o registro? A imagem ficará disponível quando o registro estiver revelado.",
      )
    )
      return;
    setMoving(true);
    try {
      await moveWikiImage(campaign.id, kind, a.id, image, restrict);
      setRevision((v) => v + 1);
      setNotice(
        restrict
          ? "Imagem movida para Segredos."
          : "Imagem movida para Narrativa.",
      );
    } catch (e) {
      window.alert(formatFirebaseError(e));
    } finally {
      setMoving(false);
    }
  }
  const preferences = JSON.stringify([
    "wiki-tabs",
    campaign.id,
    member.uid,
    campaign.system,
    kind,
  ]);
  const [hiddenTools, hideTools] = useState<string[]>(() => {
    const saved = preference(preferences + ":tools");
    return Array.isArray(saved) ? saved : [];
  });
  useEffect(() => {
    const viewport = window.visualViewport;
    const frame = root.current?.closest<HTMLElement>(".wiki-edit");
    if (!viewport || !frame) return;
    function resize() {
      frame?.style.setProperty("--wiki-height", viewport!.height + "px");
    }
    resize();
    viewport.addEventListener("resize", resize);
    return () => viewport.removeEventListener("resize", resize);
  }, []);
  const [order, setOrder] = useState(() =>
    arrangeTabs(Object.keys(tabs) as Tab[], preference(preferences)),
  );
  const [hiddenTabs, setHidden] = useState<Tab[]>(() => {
    const saved = preference(preferences + ":hidden");
    return Array.isArray(saved) ? saved : [];
  });
  const [symbols, symbol] = useState<Partial<Record<Tab, string>>>(
    () => preference(preferences + ":symbols") ?? {},
  );
  const [toolbar, bar] = useState<string[]>(() => {
    const saved = preference(preferences + ":order");
    return [
      ...new Set([
        ...(Array.isArray(saved)
          ? saved.filter((k) => toolNames.includes(k))
          : []),
        ...toolNames,
      ]),
    ];
  });
  useEffect(() => {
    remember(preferences + ":hidden", hiddenTabs);
    remember(preferences + ":symbols", symbols);
    remember(preferences + ":order", toolbar);
  }, [preferences, hiddenTabs, toolbar, symbols]);
  const available = order.filter((t) =>
    t === "combat"
      ? !!combat
      : t === "secret"
        ? !!secret
        : t === "npc"
          ? !!npcPanel
          : true,
  );
  const options = available.filter(
    (t) => t === "general" || !hiddenTabs.includes(t),
  );
  const [tab, setTab] = useState<Tab>(() => {
    const last = preference(scope + ":tab");
    return options.includes(last) ? last : "general";
  });
  const [visited, setVisited] = useState<Set<Tab>>(() => new Set([tab]));
  useEffect(() => {
    if (visited.has("desk")) return;
    let live = true;
    loadDesk<Card>(campaign.id, current).then(
      (rows) => {
        if (live)
          setNotes(
            rows.filter(
              (r) => !r.deleted && ["comment", "note"].includes(r.type),
            ),
          );
      },
      () => {
        if (live)
          setNotice("Notas indisponíveis. Abra Mesa para tentar novamente.");
      },
    );
    return () => {
      live = false;
    };
  }, [campaign.id, current, visited.has("desk"), deskVersion]);
  const [tools, setTools] = useState<false | "save" | "edit">(false);
  const [writing, setWriting] = useState(false);
  const [split, setSplit] = useState(58);
  const [related, setRelated] = useState("");
  const nav = useRef<HTMLElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const positions = useRef<Partial<Record<Tab, number>>>({});
  function reorder(direction: number) {
    const next = [...order];
    const destination = options[options.indexOf(tab) + direction];
    if (!destination) return;
    const from = order.indexOf(tab),
      to = order.indexOf(destination);
    next[from] = destination;
    next[to] = tab;
    setOrder(next);
    remember(preferences, next);
  }
  useLayoutEffect(() => {
    nav.current
      ?.querySelector('[data-tab="' + tab + '"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [tab, order]);
  useLayoutEffect(() => {
    if (form.current) form.current.scrollTop = positions.current[tab] ?? 0;
  }, [tab]);

  const [compare, setCompare] = useState("");
  const [notice, setNotice] = useState("");
  const needPlayers =
    visited.has("desk") || visited.has("secret") || visited.has("reveal");
  useEffect(() => {
    if (!needPlayers) return;
    return subscribeCampaignMembers(
      campaign.id,
      (rows) => {
        setPlayers(
          rows.filter((p) => p.role === "player" && p.uid !== member.uid),
        );
        setPlayerError("");
      },
      (e) => {
        setPlayers([]);
        setPlayerError(formatFirebaseError(e));
      },
    );
  }, [needPlayers, campaign.id, member.uid]);
  const undo = useRef<Partial<Article>[]>([]),
    redo = useRef<Partial<Article>[]>([]);
  const prev = useRef(patch);
  const changed = patchDiff(source, patch);
  const dirty = changed.length > 0;
  const pending = dirty || privateDirty;
  const discardPrompt = privateDirty
    ? "Fechar sem salvar? Alterações privadas pendentes serão perdidas."
    : "Fechar sem publicar as alterações? O rascunho será mantido para recuperação.";
  useEffect(() => {
    if (!pending) return;
    const unload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const follow = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest("a[href]");
      if (
        !link ||
        link.matches("[download],[target=_blank]") ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented
      )
        return;
      if (lock || !window.confirm(discardPrompt)) {
        e.preventDefault();
        e.stopPropagation();
      } else close();
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", follow, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", follow, true);
    };
  }, [pending, lock, discardPrompt, close]);
  const style = wikiStyle(a.wikiStyle);
  function go(t: Tab) {
    if (!available.includes(t)) return;
    if (hiddenTabs.includes(t)) setHidden((h) => h.filter((k) => k !== t));
    if (form.current && !tools) positions.current[tab] = form.current.scrollTop;
    remember(scope + ":tab", t);
    setTools(false);
    if (t === "links") setRelated("");
    if (t !== "story") setWriting(false);
    setVisited((prev) => new Set(prev).add(t));
    setTab(t);

    nav.current
      ?.querySelector<HTMLButtonElement>('[data-tab="' + t + '"]')
      ?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (prev.current !== patch) {
      setNotice("");
      undo.current = [...undo.current.slice(-49), prev.current];
      redo.current = [];
      prev.current = patch;
    }
  }, [patch]);
  function step(back: boolean) {
    setNotice("");
    const stack = back ? undo : redo,
      other = back ? redo : undo;
    const next = stack.current.pop();
    if (!next) return;
    other.current.push(patch);
    prev.current = next;
    replace(next);
  }
  const fieldError = wikiFieldError(style.fields);
  const reason = conflict
    ? "Resolva os conflitos antes de salvar."
    : busy
      ? "Salvando…"
      : conflict
        ? "Resolva os conflitos antes de salvar."
        : deskDirty
          ? "Salve ou descarte a anotação na Mesa."
          : npcDirty
            ? "Salve ou descarte as alterações em Direção."
            : privateDirty
              ? "Salve ou descarte as alterações em Segredos."
              : !a.name.trim()
                ? "Informe o nome na seção Geral."
                : fieldError
                  ? fieldError
                  : !dirty
                    ? "Sem alterações no registro."
                    : draft.syncing
                      ? "Sincronizando rascunho…"
                      : "";
  async function commit(after?: "continue" | "create") {
    if (reason || lock) return;
    const issues = auditWiki(
      kind,
      [a, ...world.articles[kind].filter((r) => r.id !== a.id)],
      world.targets,
    )
      .find((r) => r.row.id === a.id)
      ?.issues.filter((issue) => issue.includes("indisponível"));
    if (issues?.length && !confirm(issues.join("\n") + "\nSalvar mesmo assim?"))
      return;
    setTools(false);
    if ((await save(draft.lastSyncedPatch, after)) && !draft.pending)
      draft.forgetLocal();
  }
  function badge(t: Tab) {
    if (t === "general" && !a.name.trim()) return "Nome obrigatório";
    if (t === "general" && fieldError) return fieldError;
    if (t === "desk" && deskDirty) return "Pendente";
    if (t === "npc" && npcDirty) return "Pendente";
    if (t === "secret" && (secretDirty || fieldDirty || galleryDirty))
      return "Pendente";
    if (t === "general" && draft.pending) return "Rascunho";
    if (
      changed.some((key) => {
        if (key === "visibilityState" || key === "isVisible")
          return t === "reveal";
        if (key in sectionNames || key === "gallery") return t === "story";
        if (key === "wikiStyle") {
          const {
            fields: beforeFields,
            sounds: beforeSounds,
            ...beforeStyle
          } = wikiStyle(source.wikiStyle);
          const { fields, sounds, ...appearance } = style;
          return (
            (t === "story" &&
              JSON.stringify(beforeSounds) !== JSON.stringify(sounds)) ||
            (t === "style" &&
              JSON.stringify(beforeStyle) !== JSON.stringify(appearance)) ||
            (t === "general" &&
              JSON.stringify(beforeFields) !== JSON.stringify(fields))
          );
        }
        return (
          t ===
          ([
            "name",
            "tags",
            "avatarUrl",
            "imageUrl",
            "crestUrl",
            "coverUrl",
            "quote",
            "motto",
          ].includes(key)
            ? "general"
            : "links")
        );
      })
    )
      return draft.syncing
        ? "Sincronizando"
        : JSON.stringify(draft.lastSyncedPatch) === JSON.stringify(patch)
          ? "Sincronizado"
          : "Alterado";
    if (
      t === "story" &&
      !(a.publicBio || a.description || a.philosophy)?.trim()
    )
      return "Sem texto";
  }
  const second: Article | undefined = world.articles[kind].find(
    (r) => r.id === compare,
  );
  const portrait =
    kind === "npc"
      ? (npcPortrait(a)?.url ?? a.avatarUrl)
      : kind === "location"
        ? a.imageUrl
        : a.crestUrl;
  const fog =
    kind === "npc"
      ? (a.visibilityState ?? "hidden")
      : a.isVisible
        ? "revealed"
        : "hidden";
  const records = world.articles[kind];
  const index = records.findIndex((r) => r.id === a.id);
  const references = useMemo(
    () => linkedRecords(a, world.articles),
    [a, world.articles],
  );
  const reference = references.find((r) => r.kind + ":" + r.id === related);
  const record: Article | undefined =
    reference &&
    world.articles[reference.kind].find((r) => r.id === reference.id);
  function openRecord(target: Kind, id: string, position?: number) {
    if (
      !lock &&
      !privateDirty &&
      (!dirty ||
        window.confirm("Sair deste registro sem salvar as alterações?"))
    ) {
      if (position !== undefined)
        try {
          sessionStorage.setItem(
            workspace,
            JSON.stringify({ ...trail, index: position }),
          );
        } catch {}
      navigateRecord(target, id);
    }
  }
  function focusWriting() {
    setWriting(!writing);
    go("story");
  }
  function copy() {
    sectionClipboard.current = { tab, data: copySection(tab, kind, a) };
    setNotice("Seção copiada. Cole em outro registro do mesmo tipo.");
    setTools(false);
  }
  function paste() {
    const section = sectionClipboard.current;
    if (!section || section.tab !== tab) return;
    const values = { ...section.data };
    if (values.wikiStyle) {
      values.wikiStyle =
        tab === "style"
          ? applyAppearance(style, appearanceOf(values.wikiStyle))
          : { ...style, fields: values.wikiStyle.fields };
    }
    if (!Object.keys(values).length) {
      window.alert("Copie primeiro esta mesma seção de outro registro.");
      return;
    }
    if (
      window.confirm("Substituir os campos desta seção pelos valores copiados?")
    ) {
      change(values);
      setTools(false);
    }
  }
  const side = (preview || !!pinned) && !writing && tab !== "reveal";
  const referencePanel = pinned && (
    <WikiReference
      target={pinned}
      release={() => pinTo("")}
      open={() => openRecord(pinned.kind, pinned.article.id)}
    />
  );
  const unsynced =
    privateDirty ||
    draft.syncing ||
    (dirty && JSON.stringify(draft.lastSyncedPatch) !== JSON.stringify(patch));
  const actions = [
    { label: "Modo compacto", run: () => setCompact(!compact) },
    { label: "Tela cheia", run: () => setFull(!full) },
    { label: "Escrita sem distrações", run: focusWriting },
    {
      label: "Prévia ao lado",
      run: () => {
        pinTo("");
        setPreview(!preview);
      },
    },
    { label: "Ferramentas e atalhos", run: () => setTools("edit") },
    { label: "Salvar e continuar", run: () => void commit("continue") },
    { label: "Salvar rascunho", run: () => void draft.sync() },
    ...targets
      .filter((t) => t.key !== current)
      .map((t) => ({
        label: "Abrir " + names[t.kind] + " · " + t.article.name,
        run: () => openRecord(t.kind, t.article.id),
      })),
  ];

  return (
    <Modal
      open
      title={a.name || "Editar registro"}
      eyebrow={
        names[kind] +
        " · " +
        fogLabels[fog] +
        " · " +
        progress.filled +
        "/" +
        progress.total +
        " preenchidos"
      }
      emblem={
        <div className="wiki-edit-emblem">
          <span>
            {portrait ? (
              <img src={portrait} alt="" style={wikiCrop(style, true)} />
            ) : (
              a.name.trim().slice(0, 2).toUpperCase()
            )}
          </span>
          {kind === "npc" &&
            records.length > 1 &&
            [-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? "NPC anterior" : "Próximo NPC"}
                title={d < 0 ? "NPC anterior" : "Próximo NPC"}
                disabled={lock || privateDirty || !records[index + d]}
                onClick={() => openRecord(kind, records[index + d].id)}
              >
                {d < 0 ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
              </button>
            ))}
        </div>
      }
      maxWidthClass="max-w-5xl"
      frameClassName={[
        "wiki-edit",
        kind === "npc" && campaign.system === "ordem_paranormal" ? "ordem-npc-dialog" : "",
        full || writing ? "wiki-edit-full" : "",
        writing ? "wiki-writing" : "",
        compact ? "wiki-edit-compact" : "",
      ].join(" ")}
      bodyClassName="wiki-edit-body"
      onClose={cancel}
      footer={
        <div className="wiki-edit-footer flex flex-wrap items-center gap-1">
          <div
            data-unsynced={unsynced || undefined}
            className="wiki-edit-status chronicle-scroll text-sm"
            role="status"
          >
            {unsynced && (
              <span
                className="wiki-sync-dot"
                aria-label="Alterações não sincronizadas"
                title="Alterações não sincronizadas"
              >
                ●{" "}
              </span>
            )}
            {privateDirty ? (
              <button
                type="button"
                onClick={() =>
                  go(deskDirty ? "desk" : npcDirty ? "npc" : "secret")
                }
              >
                {reason}
              </button>
            ) : !a.name.trim() || fieldError ? (
              <button type="button" onClick={() => go("general")}>
                {reason}
              </button>
            ) : (
              <>
                {notice ||
                  reason ||
                  (changed.length === 1
                    ? "1 alteração pendente"
                    : changed.length + " alterações pendentes")}
                {draft.status && !draft.syncing ? " · " + draft.status : ""}
              </>
            )}
          </div>
          <button
            type="button"
            title="Desfazer"
            aria-label="Desfazer"
            disabled={
              lock || (!Object.keys(patch).length && !undo.current.length)
            }
            onClick={() => step(true)}
          >
            <Undo2 size={17} />
          </button>
          <button
            type="button"
            title="Refazer"
            aria-label="Refazer"
            disabled={lock || !redo.current.length}
            onClick={() => step(false)}
          >
            <Redo2 size={17} />
          </button>
          <button
            type="button"
            title={
              draft.pending
                ? "Recupere ou exclua o rascunho anterior em Geral"
                : "Salvar rascunho na campanha (Ctrl+S)"
            }
            aria-label="Salvar rascunho"
            disabled={lock || !dirty || draft.pending !== null || !!draft.error}
            onClick={() => void draft.sync()}
          >
            <Save size={17} />
          </button>
          <button
            type="button"
            className="wiki-cancel ml-auto"
            disabled={lock}
            onClick={cancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-accent px-3"
            disabled={lock || !!reason}
            onClick={() => void commit()}
          >
            {busy ? "Salvando…" : "Salvar"}
          </button>
          <button
            type="button"
            title="Opções de edição e salvamento"
            aria-label="Opções de edição e salvamento"
            aria-expanded={tools === "save"}
            onClick={() => setTools(tools === "save" ? false : "save")}
          >
            <ChevronDown size={18} />
          </button>
        </div>
      }
    >
      <fieldset
        ref={root}
        disabled={busy}
        className="wiki-edit-shell min-w-0"
        onKeyDown={(e) => {
          if (
            !(e.ctrlKey || e.metaKey) ||
            e.defaultPrevented ||
            (e.target instanceof Element &&
              e.target.closest("[role=dialog]") !==
                e.currentTarget.closest("[role=dialog]"))
          )
            return;
          const k = e.key.toLowerCase();
          if (!Object.values(keys).includes(k)) return;
          e.preventDefault();
          if (lock) return;
          if (k === keys.palette) command();
          else if (k === keys.save)
            void commit(e.shiftKey ? "continue" : undefined);
          else if (k === keys.draft) {
            if (dirty) void draft.sync();
          } else if (!privateDirty) duplicate();
        }}
      >
        <div className="wiki-mini-name" title={a.name}>
          {a.name || "Editar registro"}
        </div>
        <div className="wiki-tab-strip flex min-w-0 items-center">
          <button
            type="button"
            aria-label="Seção anterior"
            disabled={options.indexOf(tab) === 0}
            onClick={() => go(options[options.indexOf(tab) - 1])}
          >
            <ChevronLeft size={18} />
          </button>
          <nav
            ref={nav}
            className="wiki-edit-tabs chronicle-scroll"
            aria-label="Seções do registro"
          >
            {options.map((t) => {
              const Icon = icons[t],
                status = badge(t);
              return (
                <button
                  key={t}
                  type="button"
                  data-tab={t}
                  data-changed={
                    status && status !== "Sem texto" ? status : undefined
                  }
                  title={
                    ["npc", "combat", "secret", "desk", "history"].includes(t)
                      ? "Só Mestres"
                      : "Conforme visibilidade do registro"
                  }
                  aria-pressed={tab === t}
                  onClick={() => go(t)}
                >
                  {symbols[t] ? (
                    <span aria-hidden>{symbols[t]}</span>
                  ) : (
                    <Icon size={15} aria-hidden />
                  )}
                  {tabs[t]}
                  {status && (
                    <small title={status}>
                      <span className="sr-only">{status}</span>
                      {status === "Nome obrigatório" || status === fieldError
                        ? "!"
                        : status === "Sem texto"
                          ? "○"
                          : status === "Sincronizado"
                            ? "✓"
                            : status === "Sincronizando"
                              ? "…"
                              : "●"}
                    </small>
                  )}
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            aria-label="Próxima seção"
            disabled={options.at(-1) === tab}
            onClick={() => go(options[options.indexOf(tab) + 1])}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="wiki-edit-tools flex items-center gap-1">
          <WikiFieldSearch
            focusNpc={(label) => setNpcFocus({ label })}
            root={root}
            options={available}
            palette={palette}
            actions={actions}
            annotations={notes}
            values={style.fields}
            record={{ campaign: campaign.id, kind, id: a.id }}
            custom={style.fields.map((f) => f.label)}
            go={go}
            prepare={() =>
              setVisited((old) => new Set<Tab>([...old, "style", "story"]))
            }
          />
          <button
            type="button"
            className="wiki-writing-toggle"
            style={{ order: toolbar.indexOf("Escrita") + 1 }}
            hidden={hiddenTools.includes("Escrita") && !writing}
            title="Escrita sem distrações"
            aria-label="Escrita sem distrações"
            aria-pressed={writing}
            onClick={focusWriting}
          >
            <PenLine size={18} />
            {writing && " Sair da escrita"}
          </button>
          <button
            type="button"
            style={{ order: toolbar.indexOf("Prévia") + 1 }}
            hidden={hiddenTools.includes("Prévia") && !preview}
            title="Prévia ao lado"
            aria-label="Prévia ao lado"
            aria-pressed={preview}
            className="wiki-preview-toggle"
            onClick={() => {
              pinTo("");
              setPreview(!preview);
            }}
          >
            <Columns2 size={18} />
          </button>
          <button
            type="button"
            style={{ order: toolbar.indexOf("Compacto") + 1 }}
            hidden={hiddenTools.includes("Compacto") && !compact}
            title="Modo compacto"
            aria-label="Modo compacto"
            aria-pressed={compact}
            onClick={() => setCompact(!compact)}
          >
            <Rows3 size={18} />
          </button>
          <button
            type="button"
            style={{ order: toolbar.indexOf("Tela cheia") + 1 }}
            hidden={hiddenTools.includes("Tela cheia") && !full}
            title={full ? "Restaurar janela" : "Tela cheia"}
            aria-label={full ? "Restaurar janela" : "Tela cheia"}
            aria-pressed={full}
            onClick={() => setFull(!full)}
          >
            {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button
            type="button"
            style={{ order: 10 }}
            aria-label="Ferramentas e atalhos"
            title="Ferramentas e atalhos"
            aria-expanded={tools === "edit"}
            onClick={() => setTools(tools === "edit" ? false : "edit")}
          >
            <Ellipsis size={19} />
          </button>
        </div>
        {conflict && (
          <div className="wiki-edit-conflict chronicle-scroll">{conflict}</div>
        )}
        {tools && (
          <section
            className="wiki-edit-menu chronicle-scroll space-y-4"
            aria-label="Opções do editor"
          >
            {tools === "save" ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="world-shortcut"
                  disabled={lock || !!reason}
                  onClick={() => void commit("continue")}
                >
                  Salvar e continuar
                </button>
                <button
                  type="button"
                  className="world-shortcut"
                  disabled={lock || !!reason}
                  onClick={() => void commit("create")}
                >
                  Salvar e criar outro
                </button>
                <button type="button" onClick={() => go("history")}>
                  Comparar com o salvo
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-3 items-center">
                  <strong>{tabs[tab]}</strong>
                  <button type="button" onClick={command}>
                    Comandos
                  </button>
                  <button
                    type="button"
                    aria-pressed={compact}
                    onClick={() => {
                      setCompact(!compact);
                      setTools(false);
                    }}
                  >
                    Modo compacto
                  </button>
                  <button
                    type="button"
                    disabled={options[0] === tab}
                    onClick={() => reorder(-1)}
                  >
                    <ChevronLeft size={15} />
                    Mover aba para a esquerda
                  </button>
                  <button
                    type="button"
                    disabled={options.at(-1) === tab}
                    onClick={() => reorder(1)}
                  >
                    Mover aba para a direita
                    <ChevronRight size={15} />
                  </button>
                  {["story", "links", "style", "general"].includes(tab) && (
                    <>
                      <button
                        type="button"
                        disabled={
                          !Object.keys(copySection(tab, kind, a)).length
                        }
                        onClick={copy}
                      >
                        Copiar seção
                      </button>
                      <button
                        type="button"
                        onClick={paste}
                        disabled={sectionClipboard.current?.tab !== tab}
                      >
                        Colar seção
                      </button>
                    </>
                  )}
                </div>
                <WikiNavigation
                  current={current}
                  targets={targets}
                  trail={trail}
                  create={linked}
                  blocked={lock || privateDirty}
                  open={(t, i) => openRecord(t.kind, t.article.id, i)}
                  pin={(key) => {
                    pinTo(key);
                    setTools(false);
                    if (tab === "reveal") go("general");
                  }}
                />
                <details>
                  <summary>Perfis, abas e atalhos</summary>
                  <div className="flex gap-2 flex-wrap">
                    {Object.entries(editorPresets).map(([name, p]) => (
                      <button
                        key={name}
                        type="button"
                        className="world-shortcut"
                        onClick={() => {
                          setCompact(p.compact);
                          setFull(p.full);
                          setPreview(p.preview);
                          pinTo("");
                          go(p.tab);
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <p>Abas visíveis e símbolos</p>
                  {available.map((t) => (
                    <div
                      key={t}
                      className="flex justify-between items-center gap-2"
                    >
                      <label>
                        <input
                          type="checkbox"
                          disabled={
                            t === "general" ||
                            (!!badge(t) && badge(t) !== "Sem texto")
                          }
                          checked={options.includes(t)}
                          onChange={(e) => {
                            if (t === tab) go("general");
                            setHidden(
                              e.target.checked
                                ? hiddenTabs.filter((k) => k !== t)
                                : [...hiddenTabs, t],
                            );
                          }}
                        />{" "}
                        {tabs[t]}
                      </label>
                      <select
                        style={{ maxWidth: "8rem" }}
                        aria-label={"Ícone de " + tabs[t]}
                        value={symbols[t] || ""}
                        onChange={(e) =>
                          symbol({ ...symbols, [t]: e.target.value })
                        }
                      >
                        <option value="">Padrão</option>
                        {["◆", "✦", "✎", "☾", "✉", "⚑", "♜", "✧"].map(
                          (icon) => (
                            <option key={icon}>{icon}</option>
                          ),
                        )}
                      </select>
                    </div>
                  ))}
                  {(Object.keys(keys) as (keyof EditorKeys)[]).map((k) => (
                    <label
                      key={k}
                      className="flex flex-wrap gap-2 items-center"
                    >
                      {
                        {
                          palette: "Comandos",
                          save: "Salvar",
                          draft: "Rascunho",
                          duplicate: "Duplicar",
                        }[k]
                      }{" "}
                      · Ctrl +{" "}
                      <select
                        style={{ maxWidth: "8rem" }}
                        value={keys[k]}
                        onChange={(e) => bind({ ...keys, [k]: e.target.value })}
                      >
                        {[
                          "enter",
                          "k",
                          "s",
                          "d",
                          "j",
                          "l",
                          "m",
                          "b",
                          "i",
                          "u",
                        ].map((v) => (
                          <option
                            key={v}
                            value={v}
                            disabled={
                              v !== keys[k] && Object.values(keys).includes(v)
                            }
                          >
                            {v.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      bind(defaultKeys);
                      bar(toolNames);
                      setHidden([]);
                      symbol({});
                      hideTools([]);
                      remember(preferences + ":tools", []);
                      setOrder(Object.keys(tabs) as Tab[]);
                      remember(preferences, []);
                    }}
                  >
                    Restaurar controles
                  </button>
                </details>
                <details>
                  <summary>Personalizar barra de ferramentas</summary>
                  {toolbar.map((name, i) => (
                    <div className="flex items-center gap-2" key={name}>
                      <label
                        key={name}
                        className="flex gap-2 items-center min-h-11"
                      >
                        <input
                          type="checkbox"
                          checked={!hiddenTools.includes(name)}
                          onChange={(e) => {
                            const value = e.target.checked
                              ? hiddenTools.filter((t) => t !== name)
                              : [...hiddenTools, name];
                            hideTools(value);
                            remember(preferences + ":tools", value);
                          }}
                        />
                        {name}
                      </label>
                      <button
                        type="button"
                        className="world-shortcut"
                        disabled={!i}
                        aria-label={"Antecipar " + name}
                        onClick={() => bar(shiftTool(toolbar, i, -1))}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="world-shortcut"
                        disabled={i === toolbar.length - 1}
                        aria-label={"Mover " + name + " à direita"}
                        onClick={() => bar(shiftTool(toolbar, i, 1))}
                      >
                        →
                      </button>
                    </div>
                  ))}
                </details>
                <h3 className="studio-heading">Atalhos no editor</h3>
                <ul className="text-sm space-y-1">
                  <li>Ctrl + {keys.palette.toUpperCase()} · Buscar campo</li>
                  <li>Ctrl + {keys.draft.toUpperCase()} · Salvar rascunho</li>
                  <li>Ctrl + {keys.save.toUpperCase()} · Salvar e fechar</li>
                  <li>
                    Ctrl + Shift + {keys.save.toUpperCase()} · Salvar e
                    continuar
                  </li>
                  <li>
                    Ctrl + {keys.duplicate.toUpperCase()} · Duplicar registro
                  </li>
                  <li>Esc · Voltar</li>
                </ul>
              </>
            )}
            <button
              type="button"
              className="world-shortcut"
              onClick={() => setTools(false)}
            >
              Voltar à edição
            </button>
          </section>
        )}
        <div
          className="wiki-edit-columns"
          hidden={!!tools}
          style={{ "--wiki-split": split + "%" } as React.CSSProperties}
          data-preview={side}
        >
          <div ref={form} className="wiki-edit-form chronicle-scroll">
            {(tab === "reveal" || tab === "secret" || tab === "desk") &&
              playerError && <p role="alert">{playerError}</p>}
            {side && pinned && (
              <details className="wiki-mobile-pin">
                <summary>Referência · {pinned.article.name}</summary>
                {referencePanel}
              </details>
            )}
            <div
              data-pane="general"
              hidden={tab !== "general"}
              className="space-y-5"
            >
              {draft.error && (
                <p role="alert">
                  Rascunho indisponível. {draft.error}{" "}
                  <button type="button" onClick={draft.retry}>
                    Tentar novamente
                  </button>
                </p>
              )}
              {draft.pending && (
                <div className="flex flex-wrap items-end gap-3 text-sm">
                  <Revision
                    draft
                    current={a}
                    version={draft.pending}
                    restore={(patch) => {
                      change(patch);
                      draft.accept();
                    }}
                  />
                  <button
                    type="button"
                    disabled={lock || !!draft.error}
                    onClick={() => {
                      if (window.confirm("Excluir este rascunho?"))
                        void draft.sync(true);
                    }}
                  >
                    Excluir rascunho
                  </button>
                </div>
              )}
              {collaboration}
              <details open>
                <summary>Identidade e imagens</summary>
                <Annotations.Provider value={{ notes, changed }}>
                  <FieldAnnotations field="name" />
                </Annotations.Provider>
                {header}
              </details>
              <details open>
                <summary>Campos personalizados</summary>
                {presetError && (
                  <p role="alert">Modelos indisponíveis. {presetError}</p>
                )}
                <WikiFields
                  presets={presets}
                  onPresets={presets && !presetBusy ? updatePresets : undefined}
                  article={a}
                  kind={kind}
                  value={style}
                  change={(wikiStyle) => change({ wikiStyle })}
                />
              </details>
              <details className="border-t border-[var(--border)]">
                <summary className="min-h-11 cursor-pointer py-3">
                  Mais ações do registro
                </summary>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    className="world-shortcut"
                    disabled={lock || privateDirty}
                    onClick={duplicate}
                  >
                    <Copy size={16} />
                    Duplicar como novo registro
                  </button>
                  {onDelete && (
                    <button
                      type="button"
                      disabled={lock || privateDirty}
                      className="btn-danger px-3 gap-2"
                      onClick={onDelete}
                    >
                      <Trash2 size={16} />
                      Mover para a lixeira
                    </button>
                  )}
                </div>
              </details>
            </div>
            <div data-pane="links" hidden={tab !== "links"}>
              {references.length > 0 && (
                <section className="mb-4">
                  <nav
                    className="wiki-related chronicle-scroll"
                    aria-label="Registros relacionados"
                  >
                    <button
                      type="button"
                      aria-pressed={!record}
                      onClick={() => setRelated("")}
                    >
                      Editar vínculos
                    </button>
                    {references.map((r) => (
                      <button
                        type="button"
                        key={r.kind + ":" + r.id}
                        aria-pressed={r === reference}
                        onClick={() => setRelated(r.kind + ":" + r.id)}
                      >
                        {names[r.kind]} · {r.name}
                      </button>
                    ))}
                  </nav>
                  {record && reference && (
                    <article className="space-y-3">
                      <h3 className="font-display">{record.name}</h3>
                      <p className="whitespace-pre-wrap">
                        {record.publicBio ||
                          record.description ||
                          record.philosophy}
                      </p>
                      <WikiFields
                        article={record}
                        kind={reference.kind}
                        value={wikiStyle(record.wikiStyle)}
                      />
                      <button
                        type="button"
                        className="world-shortcut"
                        disabled={lock || privateDirty}
                        onClick={() => openRecord(reference.kind, record.id)}
                      >
                        Editar este registro
                      </button>
                    </article>
                  )}
                </section>
              )}
              <div hidden={!!record}>{links}</div>
            </div>
            <div data-pane="story" hidden={tab !== "story"}>
              <button
                type="button"
                className="world-shortcut mb-2"
                onClick={() => go("desk")}
              >
                Notas e comentários do Mestre · Mesa
              </button>
              <Annotations.Provider value={{ notes, changed }}>
                {visited.has("story") &&
                  story(
                    secret ? () => go("secret") : undefined,
                    secret ? (image) => transfer(image, true) : undefined,
                  )}
              </Annotations.Provider>
            </div>
            {visited.has("style") && (
              <div data-pane="style" hidden={tab !== "style"}>
                <WikiAppearance
                  a={a}
                  kind={kind}
                  value={style}
                  change={(wikiStyle) => change({ wikiStyle })}
                />
              </div>
            )}
            {visited.has("reveal") && (
              <div data-pane="reveal" hidden={tab !== "reveal"}>
                <WikiReveal
                  blocked={privateDirty}
                  onAccessChange={() => setRevision((v) => v + 1)}
                  active={tab === "reveal"}
                  change={change}
                  a={a}
                  kind={kind}
                  world={world}
                  statusLabels={statusLabels}
                  players={players}
                />
              </div>
            )}
            {visited.has("desk") && (
              <div data-pane="desk" hidden={tab !== "desk"}>
                <WikiDesk
                  key={deskVersion}
                  a={a}
                  kind={kind}
                  players={players}
                  open={openRecord}
                  world={world}
                  change={change}
                  onAnnotations={setNotes}
                  onDirty={setDeskDirty}
                />
              </div>
            )}
            {npcPanel && visited.has("npc") && (
              <div data-pane="npc" hidden={tab !== "npc"}>
                <NpcFocusContext.Provider value={npcFocus}>
                  {npcPanel}
                </NpcFocusContext.Provider>
              </div>
            )}
            {visited.has("combat") && (
              <div data-pane="combat" hidden={tab !== "combat"}>
                <p className="mb-3 text-sm">
                  A ficha de combate é privada e tem salvamento independente.
                </p>
                {combat}
              </div>
            )}
            {secret && visited.has("secret") && (
              <div data-pane="secret" hidden={tab !== "secret"}>
                <p className="mb-3 text-sm">
                  Cada bloco tem acesso próprio. A nota do Cofre permanece privada.
                  Salve essas alterações separadamente do verbete.
                </p>
                <details open>
                  <summary>Segredos do Mestre</summary>
                  {secret}
                </details>
                <details open>
                  <summary>Campos restritos</summary>
                  <WikiRestrictedFields
                    key={a.id + ":" + revision}
                    campaign={campaign.id}
                    kind={kind}
                    article={a}
                    uid={member.uid}
                    players={players}
                    editable
                    onDirtyChange={setFieldDirty}
                  />
                </details>
                <WikiPrivateGallery
                  players={players}
                  key={revision}
                  campaign={campaign.id}
                  kind={kind}
                  id={a.id}
                  publish={(image) => transfer(image, false)}
                  dirty={galleryDirty}
                  setDirty={setGalleryDirty}
                />
              </div>
            )}
            {tab === "history" && (
              <section data-pane="history" className="space-y-4">
                <h3 className="studio-heading">Comparar alterações</h3>
                {!dirty && <p>Igual ao registro salvo.</p>}
                {changed.map((key) => (
                  <section key={key}>
                    <h4>{revisionLabels[key] ?? key}</h4>
                    <div className="grid gap-3 sm:grid-cols-2 text-sm">
                      {[source, a].map((row, i) => (
                        <div key={i} className="min-w-0">
                          <strong>{i ? "Em edição" : "Salvo"}</strong>
                          <p className="whitespace-pre-wrap">
                            {show(row[key])}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
                <WikiRevisions
                  source={source}
                  scope={scope}
                  campaign={campaign.id}
                  kind={kind}
                  current={a}
                  restore={(patch) => {
                    change(patch);
                    setNotice("Versão recuperada. Revise antes de salvar.");
                  }}
                />
                <label>
                  Comparar com outro registro
                  <select
                    className="input-dark"
                    value={compare}
                    onChange={(e) => setCompare(e.target.value)}
                  >
                    <option value="">Escolher…</option>
                    {world.articles[kind]
                      .filter((r) => r.id !== a.id)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </label>
                {second && (
                  <div className="grid grid-cols-2 gap-4">
                    {[a, second].map((record) => (
                      <article key={record.id} className="min-w-0 space-y-2">
                        <h4 className="font-display text-lg">{record.name}</h4>
                        {[
                          record.roleTitle,
                          record.affiliation,
                          record.motto,
                          record.district,
                          record.publicBio,
                          record.philosophy,
                          record.description,
                          record.motivations,
                        ].map((v, i) => v && <p key={i}>{v}</p>)}
                        <WikiFields
                          article={record}
                          kind={kind}
                          value={wikiStyle(record.wikiStyle)}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
          {side && (
            <div
              role="separator"
              className="wiki-splitter"
              aria-label="Largura do editor"
              aria-orientation="vertical"
              tabIndex={0}
              aria-valuenow={split}
              aria-valuemin={40}
              aria-valuemax={68}
              onPointerDown={(e) =>
                e.currentTarget.setPointerCapture(e.pointerId)
              }
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const rect =
                  e.currentTarget.parentElement!.getBoundingClientRect();
                setSplit(
                  Math.max(
                    40,
                    Math.min(
                      68,
                      Math.round((100 * (e.clientX - rect.left)) / rect.width),
                    ),
                  ),
                );
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  setSplit(
                    Math.max(
                      40,
                      Math.min(68, split + (e.key === "ArrowLeft" ? -2 : 2)),
                    ),
                  );
                }
              }}
            />
          )}
          {side && (
            <aside className="wiki-preview-side chronicle-scroll">
              {referencePanel ?? (
                <WikiPlayerPreview
                  a={a}
                  world={world}
                  kind={kind}
                  statusLabels={statusLabels}
                />
              )}
            </aside>
          )}
        </div>
      </fieldset>
    </Modal>
  );
}
