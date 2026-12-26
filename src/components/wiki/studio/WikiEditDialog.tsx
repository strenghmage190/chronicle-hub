import "./wikiEditDialog.css";
import { loadWikiSetting, saveWikiSetting } from "@/lib/firebase/wikiStudio";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { WikiPlayerPreview } from "./WikiPlayerPreview";
import { WikiFieldSearch } from "./WikiFieldSearch";
import { WikiRestrictedFields } from "./WikiRestrictedFields";
import { WikiRevisions, Revision, useWikiDraft } from "./WikiRevisions";
import { patchDiff } from "./wikiRevision";
import type { EntityGalleryImage, CampaignMember } from "@/lib/v5/types";
import { moveWikiImage } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { WikiPrivateGallery } from "./WikiPrivateGallery";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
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
  sectionNames,
  type WikiFieldPreset,
} from "@/lib/wiki/wikiStyle";
import { WikiAppearance, WikiFields } from "./WikiAppearance";
import { WikiReveal } from "./WikiReveal";
import type { Article, Kind, WorldData } from "./worldData";
import { useCampaign } from "@/components/providers/CampaignProvider";
const tabs = {
  general: "Geral",
  links: "Vínculos",
  story: "Narrativa",
  style: "Aparência",
  reveal: "Prévia e revelação",
  combat: "Combate",
  secret: "Segredos",
  history: "Versões",
};
type Tab = keyof typeof tabs;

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
  busy: saving,
  header,
  links,
  story,
  combat,
  secret,
  statusLabels,
}: {
  a: Article;
  kind: Kind;
  world: WorldData;
  source: Article;
  patch: Partial<Article>;
  change: (p: Partial<Article>) => void;
  replace: (p: Partial<Article>) => void;
  save: (lastSyncedPatch?: Partial<Article>) => Promise<boolean>;
  onDelete?: () => void;
  secretDirty?: boolean;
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
  const privateDirty = galleryDirty || secretDirty || fieldDirty;
  const [full, setFull] = useState(false);
  const [compact, setCompact] = useState(false);
  const [preview, setPreview] = useState(false);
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
  const lock = busy || draft.syncing || presetBusy;
  function cancel() {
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
  const [tab, setTab] = useState<Tab>("general");
  const [visited, setVisited] = useState<Set<Tab>>(new Set());
  const [compare, setCompare] = useState("");
  const [notice, setNotice] = useState("");
  const needPlayers = visited.has("secret") || visited.has("reveal");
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
  const nav = useRef<HTMLElement>(null);
  const changed = patchDiff(source, patch);
  const dirty = changed.length > 0;
  const pending = dirty || privateDirty;
  const discardPrompt = privateDirty
    ? "Descartar as alterações pendentes, incluindo as privadas?"
    : "Descartar as alterações não salvas?";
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
    setVisited((prev) => new Set(prev).add(t));
    setTab(t);
    root.current?.querySelector(".wiki-edit-form")?.scrollTo({ top: 0 });
    nav.current
      ?.querySelector<HTMLButtonElement>('[data-tab="' + t + '"]')
      ?.focus({ preventScroll: true });
    nav.current
      ?.querySelector('[data-tab="' + t + '"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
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
  const reason = busy
    ? "Salvando…"
    : privateDirty
      ? "Salve ou descarte as alterações em Segredos."
      : !a.name.trim()
        ? "Informe o nome na seção Geral."
        : !dirty
          ? "Sem alterações no registro."
          : draft.syncing
            ? "Sincronizando rascunho…"
            : "";
  async function commit() {
    if (reason || lock) return;
    if ((await save(draft.lastSyncedPatch)) && !draft.pending)
      draft.forgetLocal();
  }
  function badge(t: Tab) {
    if (t === "general" && !a.name.trim()) return "Nome obrigatório";
    if (t === "secret" && privateDirty) return "Pendente";
    if (t === "general" && draft.pending) return "Rascunho";
    if (
      changed.some((key) => {
        if (key === "visibilityState" || key === "isVisible")
          return t === "reveal";
        if (key in sectionNames || key === "gallery") return t === "story";
        if (key === "wikiStyle") return t === "style" || t === "general";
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
      return "Alterado";
    if (
      t === "story" &&
      !(a.publicBio || a.description || a.philosophy)?.trim()
    )
      return "Sem texto";
  }
  const second: Article | undefined = world.articles[kind].find(
    (r) => r.id === compare,
  );
  const options = (Object.keys(tabs) as Tab[]).filter((t) =>
    t === "combat" ? !!combat : t === "secret" ? !!secret : true,
  );
  return (
    <Modal
      open
      title={a.name || "Editar registro"}
      eyebrow={pending ? "Edição · alterações pendentes" : "Edição da Wiki"}
      maxWidthClass="max-w-5xl"
      frameClassName={[
        "wiki-edit",
        full ? "wiki-edit-full" : "",
        compact ? "wiki-edit-compact" : "",
      ].join(" ")}
      bodyClassName="wiki-edit-body"
      onClose={cancel}
      footer={
        <div className="wiki-edit-footer flex flex-wrap items-center gap-1">
          <div className="wiki-edit-status text-sm" role="status">
            {privateDirty ? (
              <button type="button" onClick={() => go("secret")}>
                {reason}
              </button>
            ) : !a.name.trim() ? (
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
            className="ml-auto"
            disabled={lock}
            onClick={cancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-accent px-3"
            disabled={lock || !!reason}
            onClick={commit}
          >
            {busy ? "Salvando…" : "Salvar"}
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
          if (!["enter", "s", "d"].includes(k)) return;
          e.preventDefault();
          if (lock) return;
          if (k === "enter") void commit();
          else if (k === "s") {
            if (dirty) void draft.sync();
          } else if (!privateDirty) duplicate();
        }}
      >
        <div className="wiki-edit-tools flex items-center gap-1">
          <WikiFieldSearch
            root={root}
            tabs={options}
            labels={tabs}
            go={go}
            prepare={() =>
              setVisited((old) => new Set<Tab>([...old, "style", "story"]))
            }
          />
          <button
            type="button"
            title="Prévia ao lado"
            aria-label="Prévia ao lado"
            aria-pressed={preview}
            className="wiki-preview-toggle"
            onClick={() => setPreview(!preview)}
          >
            <Columns2 size={18} />
          </button>
          <button
            type="button"
            title="Modo compacto"
            aria-label="Modo compacto"
            aria-pressed={compact}
            onClick={() => setCompact(!compact)}
          >
            <Rows3 size={18} />
          </button>
          <button
            type="button"
            title={full ? "Restaurar janela" : "Tela cheia"}
            aria-label={full ? "Restaurar janela" : "Tela cheia"}
            aria-pressed={full}
            onClick={() => setFull(!full)}
          >
            {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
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
            {options.map((t) => (
              <button
                key={t}
                type="button"
                data-tab={t}
                aria-pressed={tab === t}
                onClick={() => go(t)}
              >
                {tabs[t]}
                {badge(t) && <small>{badge(t)}</small>}
              </button>
            ))}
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
        <div
          className="wiki-edit-columns"
          data-preview={preview && tab !== "reveal"}
        >
          <div className="wiki-edit-form chronicle-scroll">
            {(tab === "reveal" || tab === "secret") && playerError && (
              <p role="alert">{playerError}</p>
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
              {header}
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
              {links}
            </div>
            <div data-pane="story" hidden={tab !== "story"}>
              {visited.has("story") &&
                story(
                  secret ? () => go("secret") : undefined,
                  secret ? (image) => transfer(image, true) : undefined,
                )}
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
                  change={change}
                  a={a}
                  kind={kind}
                  world={world}
                  statusLabels={statusLabels}
                  players={players}
                />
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
            {visited.has("secret") && (
              <div data-pane="secret" hidden={tab !== "secret"}>
                <p className="mb-3 text-sm">
                  Somente o Mestre. As notas são salvas separadamente do
                  registro.
                </p>
                {secret}
                <WikiRestrictedFields
                  key={a.id}
                  campaign={campaign.id}
                  kind={kind}
                  article={a}
                  uid={member.uid}
                  players={players}
                  editable
                  onDirtyChange={setFieldDirty}
                />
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
                <WikiRevisions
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
          {preview && tab !== "reveal" && (
            <aside className="wiki-preview-side chronicle-scroll">
              <WikiPlayerPreview
                a={a}
                world={world}
                kind={kind}
                statusLabels={statusLabels}
              />
            </aside>
          )}
        </div>
      </fieldset>
    </Modal>
  );
}
