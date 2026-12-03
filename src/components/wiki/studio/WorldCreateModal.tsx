"use client";

import {
  ArrowLeft,
  ChevronRight,
  ImagePlus,
  Search,
  Swords,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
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
import { buildLocationTree, type LocationTreeNode } from "@/lib/wiki/locationHierarchy";
import { enemyPreset } from "@/lib/wiki/enemies";
import type { NpcEnemyStatblock, NpcVisibilityState } from "@/lib/v5/types";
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
  type FieldKey,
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
  onForge: (seed: ForgeSeed) => void;
  onCreate: (
    kind: Kind,
    name: string,
    fields: Partial<Article>,
    enemy?: NpcEnemyStatblock,
  ) => Promise<void>;
}

const kinds: Kind[] = ["npc", "faction", "location"];
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const linkTargets = {
  factionId: "faction",
  leaderNpcId: "npc",
  controllerNpcId: "npc",
  headquartersLocationId: "location",
  parentLocationId: "location",
  locationId: "location",
} as const;
const profiles = {
  generation: "Geração",
  element: "Afinidade ou elemento",
} as const;
const paragraphs = new Set<FieldKey>([
  "appearance",
  "personality",
  "motivations",
  "publicBio",
  "rules",
  "atmosphere",
  "hooks",
  "philosophy",
  "description",
]);
type Values = Partial<Record<FieldKey, string>>;

function compactFields(kind: Kind, template: WorldTemplate) {
  const fields = template.fields.filter(
    (field) =>
      !paragraphs.has(field.key) &&
      !(template.relationship === "hostile" && field.key === "element"),
  );
  const links: TemplateField[] = kind === "npc" ? [
    { key: "relationship", label: "Relação com o grupo" },
    { key: "factionId", label: "Facção" },
    { key: "locationId", label: "Local habitual" },
  ] : kind === "location" ? [{ key: "parentLocationId", label: "Local pai" }] : [];
  return [...fields, ...links.filter((link) => !fields.some((field) => field.key === link.key))];
}

function presetForTemplate(system: CampaignSystem, template?: WorldTemplate) {
  const tag = template?.tags[0];
  const archetype =
    tag === "Caçador"
      ? "Caçador da Segunda Inquisição"
      : tag === "Anarquista"
        ? "Neófito hostil"
        : tag === "Camarilla"
          ? "Xerife / Ancião"
          : tag === "Monstro"
            ? "Monstro"
            : tag === "Criatura" && system === "assimilacao"
              ? "Aberração"
              : undefined;
  return enemyPreset(system, "standard", archetype);
}

function initialValues(template: WorldTemplate, parent?: string): Values {
  return {
    relationship: template.relationship ?? "unknown",
    parentLocationId: parent ?? "",
  };
}

function articleFields(
  kind: Kind,
  template: WorldTemplate,
  values: Values,
  image: string | null,
  visibility: NonNullable<Article["visibilityState"]>,
): Partial<Article> {
  const fields: Partial<Article> = { tags: [...template.tags] };
  if (kind === "npc")
    Object.assign(fields, {
      avatarUrl: image,
      relationship: template.relationship ?? "unknown",
      visibilityState: visibility,
    });
  else {
    fields.isVisible = visibility === "revealed";
    if (kind === "location")
      Object.assign(fields, {
        coverUrl: image,
        locationType: template.locationType ?? "landmark",
        parentLocationId: values.parentLocationId || null,
      });
    else fields.crestUrl = image;
  }
  for (const { key } of compactFields(kind, template)) {
    const value = values[key]?.trim();
    if (!value) continue;
    if (key === "sect") fields.tags!.push(value);
    else if (key === "generation" || key === "element") {
      fields.systemProfile = {
        ...fields.systemProfile,
        [profiles[key]]: value,
      };
    } else if (key === "relationship")
      fields.relationship = value as Article["relationship"];
    else fields[key] = value;
  }
  return fields;
}

function locationOptions(tree: LocationTreeNode[]): { id: string; name: string }[] {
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
    else if (clan) choices = (system === "vtm_v20" ? V20_CLANS : V5_CLANS).map((c) => c.name);
    else if (key === "generation") {
      if (system === "assimilacao") choices = ASSIMILACAO_GENERATIONS;
      if (system === "vtm_v20") choices = V20_GENERATION_TABLE.map(({ generation }) => `${generation}ª`);
      if (system === "vtm_v5") choices = [
        ...Array.from({ length: 10 }, (_, index) => `${13 - index}ª`),
        "Sangue-Ralo",
      ];
    }
    options = choices?.map((name) => ({ id: name, name }));
  }
  const symbol = clan || key === "sect" ? (
    <WodSymbol className="size-5" src={clan ? getClanSymbolSrc(value) : getFactionSymbolSrc(value)} />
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
          <option value="">{options.length ? "Selecione…" : "Nenhum registro disponível"}</option>
          {value && !options.some((option) => option.id === value) && (
            <option value={value} disabled>Vínculo indisponível</option>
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

export function WorldCreateModal({
  system,
  initialKind,
  initialTemplate,
  parent,
  world,
  onClose,
  onCreate,
  onForge,
}: Props) {
  const draftKind = useRef(initialKind);
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(initialKind);
  const [template, setTemplate] = useState(initialTemplate);
  const [editing, setEditing] = useState(!!initialTemplate);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [values, setValues] = useState<Values>(() =>
    initialTemplate ? initialValues(initialTemplate, parent) : {},
  );
  const [image, setImage] = useState<string | null | undefined>();
  const [visibility, setVisibility] =
    useState<NonNullable<Article["visibilityState"]>>("hidden");
  const [combat, setCombat] = useState(
    initialTemplate?.relationship === "hostile" && initialKind === "npc",
  );
  const [enemy, setEnemy] = useState(() =>
    presetForTemplate(system, initialTemplate),
  );
  const [concept, setConcept] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = normalize(search.trim());
  const results = (query ? kinds : [kind]).flatMap((category) =>
    templatesFor(system, category)
      .filter((t) =>
        normalize(
          [
            categories[category].label,
            t.title,
            t.description,
            ...t.fields.map((f) => f.label),
          ].join(" "),
        ).includes(query),
      )
      .map((t) => ({ category, template: t })),
  );
  const suggestedCrest =
    kind === "faction" && system.startsWith("vtm")
      ? getFactionSymbolSrc(values.sect || name)
      : null;
  const picture = image === undefined ? suggestedCrest : image;

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    (editing ? nameInput : searchInput).current?.focus();
  }, [editing]);

  function choose(category: Kind, next: WorldTemplate) {
    if (next !== template || category !== draftKind.current) {
      setValues(
        initialValues(next, category === "location" ? parent : undefined),
      );
      setImage(undefined);
      setConcept("");
      setShowUpload(false);
      setCombat(category === "npc" && next.relationship === "hostile");
      setEnemy(presetForTemplate(system, next));
      setVisibility("hidden");
    }
    draftKind.current = category;
    setKind(category);
    setTemplate(next);
    setError("");
    setEditing(true);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (
      !editing ||
      !template ||
      submitting.current ||
      dialog.current?.querySelector('[role="dialog"]')
    )
      return;
    if (!name.trim()) {
      setError("Informe o nome do registro.");
      nameInput.current?.focus();
      return;
    }
    const issue = combat && validateEnemy(enemy);
    if (issue) {
      setError(issue);
      return;
    }
    const fields = articleFields(kind, template, values, picture, visibility);
    if (concept.trim())
      fields[
        kind === "npc"
          ? "publicBio"
          : kind === "location"
            ? "description"
            : "philosophy"
      ] = concept.trim();
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await onCreate(kind, name.trim(), fields, combat ? enemy : undefined);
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
      className="world-create rpg-panel m-auto w-[calc(100%-1rem)] max-w-3xl text-[var(--text-primary)] backdrop:bg-black/65 backdrop:backdrop-blur-xl"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy && !dialog.current?.querySelector('[role="dialog"]'))
          onClose();
      }}
      onKeyDown={(e) => {
        if (
          e.key === "Escape" &&
          dialog.current?.querySelector('[role="dialog"]')
        )
          e.preventDefault();
      }}
    >
      <form
        noValidate
        className="flex max-h-[92dvh] flex-col"
        onSubmit={submit}
      >
        <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
          <div>
            {editing && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditing(false)}
                className="mb-1 inline-flex items-center gap-1 py-1 text-sm"
              >
                <ArrowLeft size={15} />
                Trocar molde
              </button>
            )}
            <h2 id="world-create-title" className="font-display text-2xl">
              {editing ? template?.title : "Escolher molde"}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Fechar"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[var(--bg-raised)]"
          >
            <X size={18} />
          </button>
        </header>
        {editing && template ? (
          <fieldset
            disabled={busy}
            className="grid min-h-0 gap-4 overflow-y-auto p-5 sm:grid-cols-2"
          >
            <div className="flex items-start gap-4 sm:col-span-2">
              <button
                type="button"
                aria-label="Escolher imagem"
                aria-expanded={showUpload}
                className="grid size-[72px] shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]"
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
              <div className="min-w-0 flex-1 space-y-2">
                <label>
                  Nome *
                  <input
                    required
                    maxLength={120}
                    ref={nameInput}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <div
                  role="group"
                  aria-label="Visibilidade"
                  className="flex flex-wrap gap-1"
                >
                  {(kind === "npc"
                    ? (["hidden", "partial", "revealed"] as const)
                    : (["hidden", "revealed"] as const)
                  ).map((v) => (
                    <button
                      type="button"
                      key={v}
                      aria-pressed={visibility === v}
                      className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent-soft)]"
                      onClick={() => setVisibility(v)}
                    >
                      {
                        {
                          hidden: "Oculto",
                          partial: "Parcial",
                          revealed: kind === "npc" ? "Revelado" : "Visível",
                        }[v]
                      }
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {showUpload && (
              <div className="sm:col-span-2">
                <ImageUpload
                  label={
                    {
                      npc: "Retrato",
                      location: "Capa do local",
                      faction: "Brasão / Imagem",
                    }[kind]
                  }
                  value={picture}
                  onChange={setImage}
                  enableAssimilacaoLibrary={system === "assimilacao"}
                  initialLibraryOpen={system === "assimilacao"}
                />
              </div>
            )}
            {compactFields(kind, template).map((field) => (
              <TemplateInput
                key={field.key}
                system={system}
                field={field}
                value={values[field.key] ?? ""}
                world={world}
                onChange={(v) =>
                  setValues((old) => ({ ...old, [field.key]: v }))
                }
              />
            ))}
            <label className="sm:col-span-2">
              Resumo / Conceito <small>(opcional)</small>
              <textarea
                rows={2}
                maxLength={350}
                value={concept}
                placeholder="O que define este registro em uma frase?"
                onChange={(e) => setConcept(e.target.value)}
              />
            </label>
            {kind === "npc" && (
              <div className="space-y-3 border-t border-[var(--border)] pt-3 sm:col-span-2">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!combat}
                    onChange={(e) => setCombat(e.target.checked)}
                  />
                  <Swords size={16} />
                  Ficha de inimigo / Combate
                </label>
                {combat && (
                  <>
                    <TierPicker
                      tier={enemy.tier}
                      change={(tier) =>
                        setEnemy(
                          enemyPreset(
                            system,
                            tier,
                            enemy.archetype,
                            undefined,
                            enemy.element,
                          ),
                        )
                      }
                    />
                    <EnemyNumbers compact block={enemy} change={setEnemy} />
                  </>
                )}
                <button
                  type="button"
                  className={enemyButton}
                  onClick={() =>
                    onForge({
                      name,
                      image: picture,
                      visibility: visibility as NpcVisibilityState,
                      clan: template.fields.some((f) => f.label === "Clã")
                        ? (values.affiliation ?? "")
                        : "",
                      fields: {
                        ...articleFields(
                          kind,
                          template,
                          values,
                          picture,
                          visibility,
                        ),
                        publicBio: concept.trim(),
                      },
                      block: enemy,
                    })
                  }
                >
                  Abrir Forja de Inimigo
                </button>
              </div>
            )}
          </fieldset>
        ) : (
          <div className="grid min-h-0 overflow-y-auto md:grid-cols-[230px_minmax(0,1fr)]">
            <div className="space-y-4 border-b border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 md:border-r md:border-b-0">
              <div className="world-search relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
                />
                <input
                  type="search"
                  ref={searchInput}
                  aria-label="Buscar molde ou categoria"
                  placeholder="Buscar molde..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      dialog.current
                        ?.querySelector<HTMLButtonElement>("[data-molde]")
                        ?.focus();
                    }
                  }}
                />
              </div>
              <nav
                aria-label="Categorias"
                className="flex flex-wrap gap-1 md:flex-col"
              >
                {kinds.map((k) => {
                  const { label, icon: Icon } = categories[k];
                  return (
                    <button
                      type="button"
                      key={k}
                      className="world-choice"
                      aria-pressed={!query && k === kind}
                      onClick={() => {
                        setSearch("");
                        setKind(k);
                      }}
                    >
                      <Icon size={16} />
                      {label}
                      <small className="ml-auto">
                        {templatesFor(system, k).length}
                      </small>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div
              className="divide-y divide-[var(--border)] p-3"
              aria-label="Moldes"
              role="group"
              onKeyDown={(e) => {
                if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
                const items = Array.from(
                  e.currentTarget.querySelectorAll("button"),
                );
                if (!items.length) return;
                e.preventDefault();
                const index = items.indexOf(e.target as HTMLButtonElement);
                items[
                  (index + items.length + (e.key === "ArrowDown" ? 1 : -1)) %
                    items.length
                ].focus();
              }}
            >
              {results.map(({ category, template: t }) => (
                <button
                  key={category + t.title}
                  type="button"
                  data-molde
                  className="world-choice w-full py-3"
                  onClick={() => choose(category, t)}
                >
                  <t.icon size={20} />
                  <span className="min-w-0 flex-1">
                    <strong>{t.title}</strong>
                    <small>
                      {query ? categories[category].label + " · " : ""}
                      {t.description}
                    </small>
                    <span className="mt-2 flex flex-wrap gap-1">
                      {(t.fields.length
                        ? [
                            ...compactFields(category, t).map((f) => f.label),
                            ...(category === "npc" &&
                            t.relationship === "hostile"
                              ? ["Combate"]
                              : []),
                          ]
                        : ["Nome", "Visibilidade"]
                      ).map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px]"
                        >
                          {chip}
                        </span>
                      ))}
                    </span>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
              {!results.length && (
                <p className="p-3 text-sm">Nenhum molde encontrado.</p>
              )}
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="px-5 py-2 text-sm">
            {error}
          </p>
        )}
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] px-4 py-3">
          {!editing && (
            <small className="mr-auto hidden sm:block">
              ↑ ↓ Navegar · Enter escolher
            </small>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-[var(--border)] px-3 text-sm"
          >
            Cancelar
          </button>
          {editing && (
            <button
              type="submit"
              disabled={busy}
              className="btn-accent min-h-[42px] rounded-xl px-4 text-sm font-semibold"
            >
              {busy ? "Criando…" : "Criar e abrir no Estúdio"}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}
