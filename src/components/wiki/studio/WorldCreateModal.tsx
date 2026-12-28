"use client";

import {
  ArrowLeft,
  Check,
  BookmarkPlus,
  Eye,
  Save,
  ImagePlus,
  Swords,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  OrdemElementSymbol,
  ORDEM_ELEMENT_TONES,
} from "@/components/rpg/OrdemElementSymbol";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignSystem } from "@/lib/systems/types";
import { V5_CLANS } from "@/lib/v5/constants";
import { getClanSymbolSrc, getFactionSymbolSrc } from "@/lib/v5/wodAssets";
import { V20_CLANS, V20_GENERATION_TABLE } from "@/lib/systems/v20";
import { ASSIMILACAO_GENERATIONS } from "@/lib/systems/assimilacao";
import {
  buildLocationTree,
  type LocationTreeNode,
} from "@/lib/wiki/locationHierarchy";
import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import { loadWikiSetting } from "@/lib/firebase/wikiStudio";
import { WikiFields } from "./WikiFields";
import {
  formatWikiField,
  visibleWikiFields,
  wikiFieldError,
  type WikiFieldPreset,
} from "@/lib/wiki/wikiStyle";
import { scaleEnemy } from "@/lib/wiki/forgeDraft";
import { WorldMolds, type Choice } from "./WorldMolds";
import {
  articleFields,
  compactFields,
  draftScope,
  makeDraft,
  parseMold,
  readDrafts,
  readShelf,
  templateKey,
  type Draft,
  type Shelf,
} from "./worldDrafts";
import "./worldCreate.css";
import type { NpcEnemyStatblock } from "@/lib/v5/types";
import {
  EnemyNumbers,
  TierPicker,
  enemyButton,
  validateEnemy,
} from "./EnemySheet";
import type { ForgeSeed } from "./EnemyForgeWizard";
import {
  categories,
  templatesFor,
  type TemplateField,
  type WorldTemplate,
} from "./worldTemplates";
import type { Article, Kind, WorldData } from "./worldData";
import { relations } from "./WorldIndex";

interface Props {
  system: CampaignSystem;
  initialKind: Kind;
  initialTemplate?: WorldTemplate;
  parent?: string;
  world: WorldData;
  onClose: () => void;
  onForge: (seed: ForgeSeed, clearDraft: () => void) => void;
  userId: string;
  campaignId: string;
  source?: Article;
  suspended?: boolean;
  onCreate: (
    kind: Kind,
    name: string,
    fields: Partial<Article>,
    enemy?: NpcEnemyStatblock,
  ) => Promise<void>;
}

const linkTargets = {
  factionId: "faction",
  leaderNpcId: "npc",
  controllerNpcId: "npc",
  headquartersLocationId: "location",
  parentLocationId: "location",
  locationId: "location",
} as const;
function locationOptions(
  tree: LocationTreeNode[],
): { id: string; name: string }[] {
  return tree.flatMap(({ location, depth, children }) => [
    { id: location.id, name: `${"— ".repeat(depth)}${location.name}` },
    ...locationOptions(children),
  ]);
}

function TemplateInput({
  field,
  value,
  onChange,
  world,
  system,
}: {
  system: CampaignSystem;
  field: TemplateField;
  value: string;
  onChange: (value: string) => void;
  world: WorldData;
}) {
  const { key, label } = field;
  const clan = label === "Clã";
  const link = linkTargets[key as keyof typeof linkTargets];
  let options: { id: string; name: string }[] | undefined;
  if (link === "location") {
    options = locationOptions(buildLocationTree(world.locations));
  } else if (link) options = world.articles[link];
  else if (key === "relationship")
    options = Object.entries(relations).map(([id, name]) => ({ id, name }));
  else {
    let choices: readonly string[] | undefined = field.options;
    if (key === "element") choices = Object.keys(ORDEM_ELEMENT_TONES);
    else if (clan)
      choices = (system === "vtm_v20" ? V20_CLANS : V5_CLANS).map(
        (c) => c.name,
      );
    else if (key === "generation") {
      if (system === "assimilacao") choices = ASSIMILACAO_GENERATIONS;
      if (system === "vtm_v20")
        choices = V20_GENERATION_TABLE.map(
          ({ generation }) => `${generation}ª`,
        );
      if (system === "vtm_v5")
        choices = [
          ...Array.from({ length: 10 }, (_, index) => `${13 - index}ª`),
          "Sangue-Ralo",
        ];
    }
    options = choices?.map((name) => ({ id: name, name }));
  }
  const symbol =
    clan || key === "sect" ? (
      <WodSymbol
        className="size-5"
        src={clan ? getClanSymbolSrc(value) : getFactionSymbolSrc(value)}
      />
    ) : key === "element" && value ? (
      <OrdemElementSymbol element={value} />
    ) : null;
  return (
    <label>
      <span className="inline-flex min-h-5 items-center gap-2">
        {label}
        {symbol}
      </span>
      {options ? (
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">
            {options.length ? "Selecione…" : "Nenhum registro disponível"}
          </option>
          {value && !options.some((option) => option.id === value) && (
            <option value={value} disabled>
              Vínculo indisponível
            </option>
          )}
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      ) : (
        <input
          maxLength={key === "motto" ? 300 : 120}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}

export function WorldCreateModal(props: Props) {
  const { userId, campaignId, system, parent, source } = props;
  const scope = draftScope(userId, campaignId, system, parent, source?.id);
  return <CreateForm key={scope} {...props} scope={scope} />;
}

function CreateForm({
  system,
  initialKind,
  initialTemplate,
  parent,
  source,
  world,
  onClose,
  onCreate,
  onForge,
  suspended,
  userId,
  campaignId,
  scope,
}: Props & { scope: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const library = draftScope(userId, campaignId, system) + ":molds";
  const [shelf, setShelf] = useState(() => readShelf(library, system));
  const [saved, setSaved] = useState(() => readDrafts(scope, system));
  const [changes, setChanges] = useState<Record<string, Draft>>({});
  const [active, setActive] = useState<Choice>(() => {
    const options = templatesFor(system, initialKind);
    const template =
      initialTemplate ??
      options.find((t) => t.tags.some((tag) => source?.tags?.includes(tag))) ??
      options.find(
        (t) => source?.locationType && source.locationType === t.locationType,
      ) ??
      options.at(-1)!;
    return { kind: initialKind, template };
  });
  const { kind, template, mold } = active;
  const key = templateKey(kind, template, mold);
  const origin = initialKind === kind ? source : undefined;
  const draft =
    changes[key] ??
    saved[key] ??
    makeDraft(
      system,
      kind,
      template,
      kind === "location" ? parent : undefined,
      origin,
      mold,
    );
  const { name, image, values, visibility, concept, combat, enemy } = draft;
  const [editing, setEditing] = useState(!!initialTemplate || !!source);
  const [showUpload, setShowUpload] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [temporary, setTemporary] = useState(false);
  const [customName, setCustomName] = useState("");
  const dirty = Object.keys(changes).length > 0;
  const picture =
    image === undefined && kind === "faction" && system.startsWith("vtm")
      ? getFactionSymbolSrc(values.sect || name)
      : (image ?? null);
  const [models, setModels] = useState<WikiFieldPreset[] | null>();
  const useCategory = editing && kind === "npc" && !origin && !draft.fieldStyle;
  useEffect(() => {
    if (!useCategory || models !== undefined) return;
    let active = true;
    loadWikiSetting<WikiFieldPreset[]>(campaignId, "fields").then(
      (rows) => {
        if (active) setModels(rows ?? []);
      },
      () => {
        if (active) setModels(null);
      },
    );
    return () => {
      active = false;
    };
  }, [campaignId, useCategory, models]);
  const fields = articleFields(
    kind,
    template,
    { ...draft, image: picture },
    origin,
    models,
  );
  const title = mold?.title ?? template.title;
  const visibleTargets =
    preview && visibility === "revealed"
      ? world.targets.filter((t) => t.published)
      : [];
  const playerText = (value: string) =>
    mentionDraft(publicLines(value), visibleTargets).text;

  useEffect(() => {
    if (suspended) return;
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, [suspended]);
  useEffect(() => {
    if (!suspended)
      (editing
        ? nameInput.current
        : dialog.current?.querySelector<HTMLInputElement>("[data-mold-search]")
      )?.focus();
  }, [editing, suspended]);
  useEffect(() => {
    if (!dirty || suspended) return;
    const before = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [dirty, suspended]);

  function update(patch: Partial<Draft>) {
    setChanges({ ...changes, [key]: { ...draft, ...patch } });
    setNotice("");
    setError("");
  }
  function saveShelf(patch: Partial<Shelf>) {
    const next = { ...shelf, ...patch };
    setShelf(next);
    try {
      localStorage.setItem(library, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  function saveMold() {
    const item = parseMold(
      {
        version: 1,
        kind,
        system,
        title: customName,
        base: template.title,
        values,
        concept,
      },
      system,
    );
    if (!item) {
      setError("Nomeie o molde e limite o resumo a 350 caracteres.");
      return;
    }
    if (shelf.molds.some((m) => m.kind === kind && m.title === item.title)) {
      setError("Escolha um nome diferente para o molde.");
      return;
    }
    saveShelf({ molds: [item, ...shelf.molds] });
    setCustomName("");
    setError("");
    setNotice("Disponível em Meus moldes.");
  }
  function persist(next: Record<string, Draft>) {
    try {
      if (Object.keys(next).length)
        sessionStorage.setItem(scope, JSON.stringify(next));
      else sessionStorage.removeItem(scope);
      setSaved(next);
      return true;
    } catch {
      setError(
        "Não foi possível guardar os rascunhos nesta aba. Verifique o espaço disponível.",
      );
      return false;
    }
  }
  function saveDrafts() {
    if (persist({ ...saved, ...changes })) {
      setChanges({});
      setError("");
      setNotice("Rascunhos guardados até fechar esta aba.");
    }
  }
  function removeDraft(id: string) {
    const next = { ...saved };
    delete next[id];
    if (saved[id]) persist(next);
    const pending = { ...changes };
    delete pending[id];
    setChanges(pending);
  }
  function close() {
    if (
      !busy &&
      (!dirty ||
        window.confirm(
          "Descartar as alterações não guardadas? Use Guardar rascunhos para continuar nesta aba.",
        ))
    )
      onClose();
  }
  function choose(item: Choice) {
    const id = templateKey(item.kind, item.template, item.mold);
    setActive(item);
    saveShelf({
      recent: [id, ...shelf.recent.filter((k) => k !== id)].slice(0, 12),
    });
    setShowUpload(false);
    setPreview(false);
    setCustomName("");
    setError("");
    setNotice(
      saved[id] && !changes[id] ? "Rascunho recuperado nesta aba." : "",
    );
    setEditing(true);
  }
  function clearAfterCreation() {
    const remaining = { ...saved, ...changes };
    delete remaining[key];
    persist(remaining);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (
      !editing ||
      submitting.current ||
      dialog.current?.querySelector('[role="dialog"]')
    )
      return;
    if (!name.trim()) {
      setError("Informe o nome do registro.");
      nameInput.current?.focus();
      return;
    }
    const issue =
      (useCategory &&
        models === undefined &&
        "Aguarde os modelos da campanha.") ||
      wikiFieldError(fields.wikiStyle?.fields ?? []) ||
      (combat && validateEnemy(enemy));
    if (issue) {
      setError(issue);
      return;
    }
    if (
      visibility !== "hidden" &&
      !window.confirm(
        visibility === "partial"
          ? "Revelar nome, retrato, estado e relação à mesa?"
          : "Revelar o registro e seus campos públicos à mesa?",
      )
    )
      return;
    // Guarde os outros moldes antes de sair do editor, inclusive se a escrita falhar.
    if (
      Object.keys(changes).some((k) => k !== key) &&
      !persist({ ...saved, ...changes })
    )
      return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await onCreate(kind, name.trim(), fields, combat ? enemy : undefined);
      clearAfterCreation();
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="world-create-title"
      data-system={system}
      data-record={kind}
      className="world-create font-sans rpg-panel m-auto w-[calc(100%-1rem)] max-w-4xl text-[var(--text-primary)] backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      onCancel={(e) => {
        e.preventDefault();
        if (!dialog.current?.querySelector('[role="dialog"]')) close();
      }}
      onKeyDown={(e) => {
        if (dialog.current?.querySelector('[role="dialog"]')) {
          if (e.key === "Escape") e.preventDefault();
          return;
        }
        // A cópia fica sobre a edição. Só o diálogo nativo deve tratar Tab e Escape.
        if (e.key === "Escape" || e.key === "Tab") e.stopPropagation();
        if (!(e.ctrlKey || e.metaKey) || busy) return;
        if (e.key.toLowerCase() === "s") {
          e.preventDefault();
          if (dirty) saveDrafts();
        } else if (e.key === "Enter" && editing) {
          e.preventDefault();
          dialog.current?.querySelector("form")?.requestSubmit();
        }
      }}
    >
      <form
        noValidate
        className="flex max-h-[90dvh] flex-col"
        onSubmit={submit}
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-[var(--border)] px-3 py-2">
          {editing && (
            <button
              type="button"
              className="world-choice"
              disabled={busy}
              onClick={() => {
                setEditing(false);
                setError("");
                setNotice("");
              }}
            >
              <ArrowLeft size={17} />
              <span>Trocar molde</span>
            </button>
          )}
          {system === "ordem_paranormal" && kind === "npc" && <ShieldSeal name="npc" />}
          <h2
            id="world-create-title"
            className="font-display min-w-0 flex-1 break-words text-xl"
          >
            {editing
              ? origin
                ? "Duplicar registro"
                : title
              : "Escolher molde"}
          </h2>
          <button
            type="button"
            disabled={busy}
            className="world-icon"
            aria-label="Fechar"
            onClick={close}
          >
            <X size={19} />
          </button>
        </header>
        {editing ? (
          <div className="world-draft chronicle-scroll min-h-0 overflow-y-auto">
            <fieldset
              disabled={busy}
              className="grid min-w-0 gap-4 p-4 sm:grid-cols-2 sm:p-5"
            >
              <div className="flex items-center gap-3 sm:col-span-2">
                <button
                  type="button"
                  aria-label="Escolher imagem"
                  aria-expanded={showUpload}
                  className="world-picture"
                  onClick={() => setShowUpload(!showUpload)}
                >
                  {picture ? (
                    <img
                      className="size-full object-cover"
                      src={picture}
                      alt=""
                    />
                  ) : (
                    <ImagePlus size={24} />
                  )}
                </button>
                <label className="min-w-0 flex-1">
                  {categories[kind].action} · Nome *
                  <input
                    required
                    maxLength={120}
                    ref={nameInput}
                    value={name}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                </label>
              </div>
              {showUpload && (
                <div className="sm:col-span-2">
                  <ImageUpload
                    label={
                      kind === "npc"
                        ? "Retrato"
                        : kind === "location"
                          ? "Capa do local"
                          : "Brasão ou imagem"
                    }
                    value={picture}
                    onChange={(image) => update({ image })}
                    enableAssimilacaoLibrary={system === "assimilacao"}
                    initialLibraryOpen={system === "assimilacao"}
                  />
                </div>
              )}
              <div className="world-audience sm:col-span-2">
                <div
                  role="group"
                  aria-label="Visibilidade"
                  className="flex flex-wrap items-center gap-1"
                >
                  {(["hidden", "partial", "revealed"] as const)
                    .filter((v) => v !== "partial" || kind === "npc")
                    .map((v) => (
                      <button
                        type="button"
                        key={v}
                        aria-pressed={visibility === v}
                        className="world-choice"
                        onClick={() => update({ visibility: v })}
                      >
                        {visibility === v && <Check size={15} />}
                        {v === "hidden"
                          ? "Oculto"
                          : v === "partial"
                            ? "Parcial"
                            : kind === "npc"
                              ? "Revelado"
                              : "Visível"}
                      </button>
                    ))}
                  <button
                    type="button"
                    className="world-choice sm:ml-auto"
                    aria-expanded={preview}
                    onClick={() => setPreview(!preview)}
                  >
                    <Eye size={16} />
                    {preview ? "Fechar prévia" : "Prévia do jogador"}
                  </button>
                </div>
                <p className="px-2 py-1 text-sm" role="status">
                  {visibility === "hidden"
                    ? "O registro fica oculto para os jogadores."
                    : visibility === "partial"
                      ? "A mesa vê nome, retrato, estado e relação."
                      : "A mesa vê todos os campos públicos do registro."}
                </p>
                {preview && visibility === "hidden" && (
                  <div className="world-preview">
                    Nenhuma informação aparece na Wiki dos jogadores.
                  </div>
                )}
                {preview && visibility !== "hidden" && (
                  <div className="world-preview">
                    {picture && (
                      <img
                        alt=""
                        src={picture}
                        className="size-16 object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-lg">
                        {name.trim() || "Sem nome"}
                      </h3>
                      {kind === "npc" && (
                        <p>
                          Vivo · {relations[fields.relationship ?? "unknown"]}
                        </p>
                      )}
                      {visibility === "revealed" && (
                        <>
                          {compactFields(kind, template)
                            .filter(
                              (f) => f.key !== "relationship" && values[f.key],
                            )
                            .map((f) => {
                              const target =
                                linkTargets[f.key as keyof typeof linkTargets];
                              const value = target
                                ? visibleTargets.find(
                                    (t) =>
                                      t.type === target &&
                                      t.id === values[f.key],
                                  )?.name
                                : values[f.key];
                              return value ? (
                                <p key={f.key}>
                                  {f.label} · {playerText(value)}
                                </p>
                              ) : null;
                            })}
                          <p className="rpg-prose whitespace-pre-wrap">
                            {playerText(concept)}
                          </p>
                          {visibleWikiFields(
                            fields.wikiStyle?.fields ?? [],
                          ).map((field, i) => (
                            <p key={i}>
                              {playerText(field.label)} ·{" "}
                              {playerText(formatWikiField(field))}
                            </p>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {useCategory && models === null && (
                <p role="alert">
                  Modelos indisponíveis. A criação continua sem os padrões da
                  campanha.
                </p>
              )}
              {fields.wikiStyle && fields.wikiStyle.fields.length > 0 && (
                <WikiFields
                  creating
                  value={fields.wikiStyle}
                  targets={world.targets}
                  kind={kind}
                  article={origin}
                  change={(fieldStyle) => update({ fieldStyle })}
                />
              )}
              {compactFields(kind, template).map((field) => (
                <TemplateInput
                  key={field.key}
                  system={system}
                  field={field}
                  value={values[field.key] ?? ""}
                  world={world}
                  onChange={(v) =>
                    update({ values: { ...values, [field.key]: v } })
                  }
                />
              ))}
              <label className="sm:col-span-2">
                Resumo / Conceito <small>(opcional)</small>
                <textarea
                  rows={2}
                  maxLength={origin ? 25000 : 350}
                  value={concept}
                  placeholder="O que define este registro em uma frase?"
                  onChange={(e) => update({ concept: e.target.value })}
                />
              </label>
              {kind === "npc" && (
                <div className="space-y-3 border-t border-[var(--border)] pt-3 sm:col-span-2">
                  <label className="inline-flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={combat}
                      onChange={(e) => update({ combat: e.target.checked })}
                    />
                    <Swords size={16} /> Ficha de inimigo / Combate
                  </label>
                  {combat && (
                    <>
                      <TierPicker
                        tier={enemy.tier}
                        change={(tier) =>
                          update({ enemy: scaleEnemy(enemy, tier) })
                        }
                      />
                      <EnemyNumbers
                        compact
                        block={enemy}
                        change={(enemy) => update({ enemy })}
                      />
                    </>
                  )}
                  <button
                    type="button"
                    className={enemyButton}
                    onClick={() => {
                      onForge(
                        {
                          name,
                          image: picture,
                          visibility,
                          clan: template.fields.some((f) => f.label === "Clã")
                            ? (values.affiliation ?? "")
                            : "",
                          fields,
                          block: enemy,
                        },
                        clearAfterCreation,
                      );
                    }}
                  >
                    Abrir Forja de Inimigo
                  </button>
                </div>
              )}
              <details className="sm:col-span-2">
                <summary className="min-h-11 cursor-pointer content-center font-medium">
                  Salvar como molde
                </summary>
                <p className="mb-2 text-sm">
                  Guarda neste navegador o resumo e os campos de texto. Nome,
                  imagem, vínculos, visibilidade e combate ficam de fora.
                </p>
                <div className="flex flex-wrap items-end gap-2">
                  <label className="min-w-0 flex-1">
                    Nome do molde
                    <input
                      value={customName}
                      maxLength={64}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.stopPropagation();
                          saveMold();
                        }
                      }}
                      onChange={(e) => setCustomName(e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="world-choice"
                    disabled={!customName.trim()}
                    onClick={saveMold}
                  >
                    <BookmarkPlus size={16} />
                    Salvar molde
                  </button>
                </div>
              </details>
            </fieldset>
          </div>
        ) : (
          <WorldMolds
            campaign={campaignId}
            system={system}
            initialKind={kind}
            shelf={shelf}
            save={saveShelf}
            choose={choose}
            drafts={Object.keys({ ...saved, ...changes })}
            removeDraft={removeDraft}
            report={setError}
          />
        )}
        {temporary && (
          <p className="px-4 text-sm" role="status">
            Armazenamento indisponível. Moldes e favoritos só duram enquanto
            este painel estiver aberto.
          </p>
        )}
        {error ? (
          <p role="alert" className="px-4 py-2 text-sm">
            {error}
          </p>
        ) : (
          notice && (
            <p role="status" className="px-4 py-2 text-sm">
              {notice}
            </p>
          )
        )}
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] px-3 py-2 text-sm">
          {dirty ? (
            <button
              type="button"
              className="world-choice mr-auto"
              aria-label="Guardar rascunhos nesta aba"
              aria-keyshortcuts="Control+S Meta+S"
              title="Guardar rascunhos nesta aba (Ctrl+S)"
              disabled={busy}
              onClick={saveDrafts}
            >
              <Save size={17} />
              <span className="hidden sm:inline">Guardar rascunhos</span>
            </button>
          ) : (
            <small className="mr-auto hidden sm:block">
              {editing
                ? "Ctrl + Enter para criar"
                : "↑ ↓ Navegar · Enter escolher"}
            </small>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={close}
            className="world-choice"
          >
            Cancelar
          </button>
          {editing && (
            <button
              type="submit"
              disabled={busy}
              aria-keyshortcuts="Control+Enter Meta+Enter"
              className="btn-accent rounded-[var(--radius-control)] px-4 font-semibold"
            >
              {busy ? (
                "Criando…"
              ) : (
                <>
                  Criar
                  <span className="hidden sm:inline"> e abrir no Estúdio</span>
                </>
              )}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}
