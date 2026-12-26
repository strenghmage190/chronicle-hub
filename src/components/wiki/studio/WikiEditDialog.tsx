import type { EntityGalleryImage } from "@/lib/v5/types";
import { moveWikiImage } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { WikiPrivateGallery } from "./WikiPrivateGallery";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Redo2, Undo2, Copy, Save } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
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
type Version = { time: string; patch: Partial<Article> };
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
  save: () => Promise<boolean>;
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
  const [privateDirty, setPrivateDirty] = useState(false);
  const [revision, setRevision] = useState(0);
  const busy = saving || moving;
  function cancel() {
    if (
      !busy &&
      (!privateDirty ||
        window.confirm("Descartar as alterações da galeria privada?"))
    )
      close();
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
  const [versions] = useState<Version[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(scope) ?? "[]");
    } catch {
      return [];
    }
  });
  const [draft, setDraft] = useState<Version | undefined>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(scope + ":draft") ?? "null");
    } catch {
      return null;
    }
  });
  const undo = useRef<Partial<Article>[]>([]),
    redo = useRef<Partial<Article>[]>([]);
  const prev = useRef(patch);
  const nav = useRef<HTMLElement>(null);
  const dirty = Object.keys(patch).length > 0;
  const style = wikiStyle(a.wikiStyle);
  function go(t: Tab) {
    setVisited((prev) => new Set(prev).add(t));
    setTab(t);
    nav.current?.closest(".wiki-edit-body")?.scrollTo({ top: 0 });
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
  function stash() {
    const version = { time: new Date().toLocaleString("pt-BR"), patch };
    try {
      sessionStorage.setItem(scope + ":draft", JSON.stringify(version));
      setDraft(version);
      setNotice("Rascunho salvo nesta aba.");
    } catch {
      setNotice("Sem espaço para salvar nesta aba.");
    }
  }
  async function commit() {
    if (!dirty || busy || privateDirty) return;
    const previous = Object.fromEntries(
      Object.keys(patch).map((k) => [
        k,
        source[k as keyof Article] ??
          (k === "wikiStyle"
            ? wikiStyle(undefined)
            : k === "systemProfile"
              ? {}
              : Array.isArray(patch[k as keyof Article])
                ? []
                : typeof patch[k as keyof Article] === "string"
                  ? ""
                  : null),
      ]),
    );
    if (!(await save())) return;
    try {
      sessionStorage.removeItem(scope + ":draft");
      sessionStorage.setItem(
        scope,
        JSON.stringify(
          [
            { time: new Date().toLocaleString("pt-BR"), patch: previous },
            ...versions,
          ].slice(0, 12),
        ),
      );
    } catch {
      /* O registro já foi salvo. */
    }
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
      eyebrow={dirty ? "Edição · alterações pendentes" : "Edição da Wiki"}
      maxWidthClass="max-w-5xl"
      frameClassName="wiki-edit"
      bodyClassName="wiki-edit-body"
      onClose={cancel}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            title="Desfazer"
            aria-label="Desfazer"
            disabled={busy || (!dirty && !undo.current.length)}
            onClick={() => step(true)}
          >
            <Undo2 size={17} />
          </button>
          <button
            type="button"
            title="Refazer"
            aria-label="Refazer"
            disabled={busy || !redo.current.length}
            onClick={() => step(false)}
          >
            <Redo2 size={17} />
          </button>
          <button
            type="button"
            title="Salvar rascunho nesta aba (Ctrl+S)"
            aria-label="Salvar rascunho"
            disabled={busy || !dirty}
            onClick={stash}
          >
            <Save size={17} />
          </button>
          <button
            type="button"
            className="ml-auto"
            disabled={busy}
            onClick={cancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-accent px-3"
            disabled={!dirty || !a.name.trim() || busy || privateDirty}
            onClick={commit}
          >
            {busy ? "Salvando…" : "Salvar"}
          </button>
        </div>
      }
    >
      <fieldset
        disabled={busy}
        className="min-w-0"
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
          if (k === "enter") void commit();
          else if (k === "s") stash();
          else if (!privateDirty) duplicate();
        }}
      >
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
            </button>
          ))}
        </nav>
        <p role="status" className="text-sm">
          {privateDirty
            ? "Salve ou descarte a galeria privada em Segredos."
            : notice}
        </p>
        {!a.name.trim() && <p role="alert">Informe o nome na seção Geral.</p>}
        <div hidden={tab !== "general"} className="space-y-5">
          {draft && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              Rascunho de {draft.time}
              <button
                className="world-shortcut"
                type="button"
                onClick={() => change(draft.patch)}
              >
                Recuperar
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.removeItem(scope + ":draft");
                  } catch {}
                  setDraft(undefined);
                }}
              >
                Excluir rascunho
              </button>
            </div>
          )}
          {header}
          <button
            type="button"
            className="world-shortcut"
            disabled={privateDirty}
            onClick={duplicate}
          >
            <Copy size={16} />
            Duplicar como novo registro
          </button>
          <WikiFields
            article={a}
            kind={kind}
            value={style}
            change={(wikiStyle) => change({ wikiStyle })}
          />
        </div>
        <div hidden={tab !== "links"}>{links}</div>
        <div hidden={tab !== "story"}>
          {visited.has("story") &&
            story(
              secret ? () => go("secret") : undefined,
              secret ? (image) => transfer(image, true) : undefined,
            )}
        </div>
        {tab === "style" && (
          <WikiAppearance
            a={a}
            kind={kind}
            value={style}
            change={(wikiStyle) => change({ wikiStyle })}
          />
        )}
        {tab === "reveal" && (
          <WikiReveal
            change={change}
            a={a}
            kind={kind}
            world={world}
            statusLabels={statusLabels}
            historyKey={scope + ":reveal"}
          />
        )}
        {visited.has("combat") && (
          <div hidden={tab !== "combat"}>
            <p className="mb-3 text-sm">
              A ficha de combate é privada e tem salvamento independente.
            </p>
            {combat}
          </div>
        )}
        {visited.has("secret") && (
          <div hidden={tab !== "secret"}>
            <p className="mb-3 text-sm">
              Somente o Mestre. As notas são salvas separadamente do registro.
            </p>
            {secret}
            <WikiPrivateGallery
              key={revision}
              campaign={campaign.id}
              kind={kind}
              id={a.id}
              publish={(image) => transfer(image, false)}
              dirty={privateDirty}
              setDirty={setPrivateDirty}
            />
          </div>
        )}
        {tab === "history" && (
          <section className="space-y-4">
            <h3 className="studio-heading">
              Antes das últimas gravações nesta aba
            </h3>
            {!versions.length && <p>Nenhuma versão anterior nesta aba.</p>}
            {versions.map((v, i) => (
              <button
                key={i}
                type="button"
                className="world-shortcut"
                onClick={() => change(v.patch)}
              >
                Recuperar alterações de {v.time}
              </button>
            ))}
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
      </fieldset>
    </Modal>
  );
}
