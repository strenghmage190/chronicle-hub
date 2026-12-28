"use client";
import { useEffect, useState } from "react";
import { Camera, Disc, Eye, EyeOff, FileText, Fingerprint, MapPin, Package, UserRoundSearch } from "lucide-react";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { createTimelineEvent, subscribeTimelineEvents, updateTimelineEvent } from "@/lib/firebase/timeline";
import { subscribeCampaignLocations, subscribeNpcDirectory } from "@/lib/firebase/wiki";
import type { TimelineEvent, NpcPublic, CampaignLocation } from "@/lib/v5/types";
import { ORDEM_SCENES } from "@/lib/systems/ordemAssets";
import { cn } from "@/lib/utils";
import { useSceneAction } from "./useSceneAction";
import "../live/encounter.css";

import { ClueBoard } from "../devkit/OrdemClueBoard";
import { Cassette } from "../devkit/OrdemCassette";
import { timelineClue, loadClue, commitClue, investigationPrefix as prefix } from "@/lib/firebase/ordemClues";

type ClueFormat = "polaroid" | "recorte" | "cassete";

const CLUE_FORMATS: Array<{ id: ClueFormat; label: string; tag: string; Icon: typeof Camera }> = [
  { id: "polaroid", label: "Polaroid", tag: "[Polaroid] ", Icon: Camera },
  { id: "recorte", label: "Recorte de Papel", tag: "[Recorte] ", Icon: FileText },
  { id: "cassete", label: "Fita Cassete", tag: "[Cassete] ", Icon: Disc },
];

function parseClueFormat(evidenceObject?: string): { format: ClueFormat; cleanObject: string } {
  const raw = evidenceObject ?? "";
  for (const fmt of CLUE_FORMATS) {
    if (raw === fmt.tag.trim() || raw.startsWith(fmt.tag)) {
      return { format: fmt.id, cleanObject: raw.slice(fmt.tag.length).trim() };
    }
  }
  return { format: "recorte", cleanObject: raw };
}

function formatEvidenceObject(format: ClueFormat, objectText: string): string {
  const fmt = CLUE_FORMATS.find((f) => f.id === format) ?? CLUE_FORMATS[1];
  return `${fmt.tag}${objectText.trim()}`.trim();
}

export function InvestigationBoard({ surface }: { surface?: Pick<React.ComponentProps<typeof ClueBoard>, "host" | "skin" | "stage"> } = {}) {
  const { campaign, isStoryteller, member } = useCampaign();
  const [eventLimit, setEventLimit] = useState(40);
  const [moreEvents, setMoreEvents] = useState(false);
  const [clues, setClues] = useState<TimelineEvent[]>([]);
  const [people, setPeople] = useState<NpcPublic[]>([]);
  const [places, setPlaces] = useState<CampaignLocation[]>([]);
  const [scene, setScene] = useState("");
  const [filter, setFilter] = useState("");
  const [writing, setWriting] = useState(false);
  const [review, setReview] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [edit, setEdit] = useState<TimelineEvent | null>(null);
  const [clueFormat, setClueFormat] = useState<ClueFormat>("polaroid");
  const [selectedNpc, setSelectedNpc] = useState("");
  const [selectedPlace, setSelectedPlace] = useState("");
  const { busy, error, run } = useSceneAction();

  useEffect(() => {
    const fail = (e: Error) => setLoadError(formatFirebaseError(e));
    const off = [
      subscribeNpcDirectory(campaign.id, isStoryteller, setPeople, fail),
      subscribeCampaignLocations(campaign.id, isStoryteller, setPlaces, fail),
    ];
    return () => off.forEach((fn) => fn());
  }, [campaign.id, isStoryteller]);

  useEffect(() => subscribeTimelineEvents(campaign.id, isStoryteller, rows => {
    setMoreEvents(rows.length === eventLimit);
    setClues(rows.filter(row => row.eventType === "mystery" && row.era.startsWith(prefix)));
  }, error => setLoadError(formatFirebaseError(error)), eventLimit), [campaign.id, isStoryteller, eventLimit]);

  const scenes = [...new Set(clues.map((c) => c.era.slice(prefix.length)))].sort();
  const shown = clues.filter((c) => (!filter || c.era === prefix + filter) && (!review || !c.isVisible));

  if (surface && isStoryteller) return <div className="osh-board">
    {loadError && <p role="alert">{loadError}</p>}
    <ClueBoard {...surface} tape={<Cassette/>} clues={clues.filter(c => !c.recipientUid).map(timelineClue)}
      live={{ people, places, load: c => loadClue(campaign.id, c),
        commit: (original, draft, toggle) => commitClue(campaign.id, member.uid, original, draft, toggle) }}/>
    {moreEvents && <button className="btn-ghost-glass" onClick={() => setEventLimit(n => n + 40)}>Buscar pistas anteriores</button>}
  </div>;

  return (
    <section
      className="scene-tool scene-form investigation-board space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-cover bg-center p-4"
      style={{
        backgroundImage: `linear-gradient(rgba(17, 16, 18, 0.72), rgba(17, 16, 18, 0.86)), url(${ORDEM_SCENES.desk})`,
      }}
      aria-label="Mesa Tática de Pistas"
    >
      <header className="investigation-head">
        <Fingerprint aria-hidden="true" size={32} />
        <div>
          <h2>Mesa Tática de Pistas</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Polaroids, recortes de arquivo e fitas cassete ligadas ao caso.
          </p>
        </div>
        {moreEvents && <button type="button" className="btn-ghost-glass" onClick={() => setEventLimit(n => n + 40)}>Buscar pistas anteriores</button>}
        {isStoryteller && (
          <button
            type="button"
            className="btn-ghost-glass ml-auto min-h-10"
            onClick={() => {
              setEdit(null);
              setClueFormat("polaroid");
              setSelectedNpc("");
              setSelectedPlace("");
              setScene(filter);
              setWriting(true);
            }}
          >
            + Nova pista
          </button>
        )}
      </header>

      {/* Filtros de Cena (Zero <select>) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={filter === ""}
            onClick={() => setFilter("")}
            className={cn(
              "min-h-10 rounded-lg border px-2.5 py-1 text-xs font-medium",
              filter === ""
                ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                : "border-[var(--border)] text-[var(--text-muted)]"
            )}
          >
            Todas as cenas
          </button>
          {scenes.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={cn(
                "min-h-10 rounded-lg border px-2.5 py-1 text-xs font-medium",
                filter === s
                  ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                  : "border-[var(--border)] text-[var(--text-muted)]"
              )}
            >
              {s}
            </button>
          ))}
        </div>
        {isStoryteller && (
          <button
            type="button"
            className="btn-ghost-glass min-h-10"
            aria-pressed={review}
            onClick={() => setReview(!review)}
          >
            {review ? "Ver todas as pistas" : "Revisar caso (ocultas)"}
          </button>
        )}
      </div>

      {review && <p className="text-xs text-amber-200">Exibindo apenas pistas ocultas aos agentes.</p>}

      {/* Mesa de Evidências */}
      <div className="grid gap-3 sm:grid-cols-2">
        {shown.map((c) => {
          const { format, cleanObject } = parseClueFormat(c.evidenceObject);
          const fmtMeta = CLUE_FORMATS.find((f) => f.id === format) ?? CLUE_FORMATS[1];
          const Icon = fmtMeta.Icon;

          return (
            <article
              key={c.id}
              className={cn(
                "relative flex flex-col justify-between gap-3 rounded-lg border p-3.5 transition",
                format === "polaroid"
                  ? "border-stone-300/35 bg-[#e6dfd3] text-[#141311] shadow-md"
                  : format === "cassete"
                    ? "border-amber-500/35 bg-[#19181b] text-[#f3ece3]"
                    : "border-dashed border-stone-400/45 bg-[#dfd5c3] text-[#141311]"
              )}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1 opacity-80">
                    <Icon className="h-3.5 w-3.5" />
                    {fmtMeta.label} · {c.era.slice(prefix.length)}
                  </span>
                  {isStoryteller && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded px-1.5 py-0.5",
                        c.isVisible
                          ? "bg-emerald-700/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-800/20 text-rose-700 dark:text-rose-300"
                      )}
                    >
                      {c.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {c.isVisible ? "Revelada" : "Oculta"}
                    </span>
                  )}
                </div>

                {format === "cassete" ? (
                  <div className="flex items-center justify-between rounded border border-white/10 bg-black/45 px-3 py-2 text-[11px] font-mono-num">
                    <span>◉ LADO A</span>
                    <span className="tracking-widest text-amber-300">▓▓░░░▓▓</span>
                    <span>◉</span>
                  </div>
                ) : null}

                <h3 className="text-sm font-bold leading-snug">{c.title}</h3>
                <p className="whitespace-pre-wrap text-xs leading-relaxed opacity-90">{c.summary}</p>

                <div className="flex flex-wrap gap-2 pt-1 text-[11px] opacity-80">
                  {cleanObject && (
                    <span className="inline-flex items-center gap-1">
                      <Package size={12} /> {cleanObject}
                    </span>
                  )}
                  {people
                    .filter((p) => c.linkedNpcIds.includes(p.id))
                    .map((p) => (
                      <span key={p.id} className="inline-flex items-center gap-1">
                        <UserRoundSearch size={12} /> {p.name}
                      </span>
                    ))}
                  {places
                    .filter((p) => c.linkedLocationIds.includes(p.id))
                    .map((p) => (
                      <span key={p.id} className="inline-flex items-center gap-1">
                        <MapPin size={12} /> {p.name}
                      </span>
                    ))}
                </div>
              </div>

              {isStoryteller && (
                <div className="flex flex-wrap gap-1.5 border-t border-current/15 pt-2">
                  <button
                    type="button"
                    className="btn-accent min-h-9 px-2.5 text-xs"
                    disabled={busy}
                    onClick={() =>
                      run(() => updateTimelineEvent(campaign.id, c.id, { isVisible: !c.isVisible }))
                    }
                  >
                    {c.isVisible ? "Ocultar" : "Revelar aos agentes"}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-glass min-h-9 px-2.5 text-xs"
                    onClick={() => {
                      const parsed = parseClueFormat(c.evidenceObject);
                      setWriting(true);
                      setEdit(c);
                      setClueFormat(parsed.format);
                      setSelectedNpc(c.linkedNpcIds[0] ?? "");
                      setSelectedPlace(c.linkedLocationIds[0] ?? "");
                      setScene(c.era.slice(prefix.length));
                    }}
                  >
                    Editar
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!shown.length && (
        <p className="text-xs text-[var(--text-muted)]">
          {review ? "Nenhuma pista oculta nesta seleção." : "Nenhuma pista disponível nesta seleção."}
        </p>
      )}

      {isStoryteller && writing && (
        <form
          key={edit?.id ?? "new"}
          className="scene-form space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const f = new FormData(form);
            const title = String(f.get("title")).trim();
            const sceneName = scene.trim();
            if (!title || !sceneName) return;
            const payload = {
              title,
              era: prefix + sceneName,
              evidenceObject: formatEvidenceObject(clueFormat, String(f.get("object") ?? "")),
              summary: String(f.get("summary")).trim(),
              linkedNpcIds: selectedNpc ? [selectedNpc] : [],
              linkedLocationIds: selectedPlace ? [selectedPlace] : [],
            };
            void run(async () => {
              if (edit) await updateTimelineEvent(campaign.id, edit.id, payload);
              else
                await createTimelineEvent(campaign.id, {
                  ...payload,
                  eventType: "mystery",
                  orderIndex: 0,
                  inGameDate: "",
                  isVisible: false,
                  linkedFactionIds: [],
                });
              setFilter(sceneName);
              setWriting(false);
              setEdit(null);
              setScene(sceneName);
              form.reset();
            });
          }}
        >
          <h3>{edit ? "Editar pista" : "Preparar pista oculta"}</h3>

          <div className="space-y-1">
            <span className="text-xs text-[var(--text-muted)]">Formato da Evidência</span>
            <div className="flex flex-wrap gap-1.5">
              {CLUE_FORMATS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setClueFormat(id)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold",
                    clueFormat === id
                      ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                      : "border-[var(--border)] text-[var(--text-muted)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <span>Cena</span>
            <input
              required
              maxLength={80}
              value={scene}
              onChange={(e) => setScene(e.target.value)}
              list="investigation-scenes"
              className="input-dark w-full rounded-[var(--radius-control)] px-2.5 py-1.5"
            />
          </label>
          <datalist id="investigation-scenes">
            {scenes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </datalist>

          <label className="block space-y-1 text-xs">
            <span>Pista ou objeto</span>
            <input
              required
              maxLength={160}
              name="title"
              defaultValue={edit?.title}
              className="input-dark w-full rounded-[var(--radius-control)] px-2.5 py-1.5"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span>Evidência material (opcional)</span>
            <input
              name="object"
              maxLength={160}
              defaultValue={parseClueFormat(edit?.evidenceObject).cleanObject}
              className="input-dark w-full rounded-[var(--radius-control)] px-2.5 py-1.5"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span>O que a equipe descobre</span>
            <textarea
              name="summary"
              maxLength={10000}
              defaultValue={edit?.summary}
              className="input-dark w-full rounded-[var(--radius-control)] px-2.5 py-1.5"
            />
          </label>

          {people.length > 0 ? (
            <div className="space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Suspeito vinculado</span>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedNpc("")}
                  className={cn(
                    "rounded border px-2 py-1 text-[11px]",
                    selectedNpc === "" ? "border-[var(--accent)] bg-[var(--accent)]/20" : "border-[var(--border)]"
                  )}
                >
                  Sem vínculo
                </button>
                {people.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedNpc(p.id)}
                    className={cn(
                      "rounded border px-2 py-1 text-[11px]",
                      selectedNpc === p.id ? "border-[var(--accent)] bg-[var(--accent)]/20" : "border-[var(--border)]"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {places.length > 0 ? (
            <div className="space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Local vinculado</span>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedPlace("")}
                  className={cn(
                    "rounded border px-2 py-1 text-[11px]",
                    selectedPlace === "" ? "border-[var(--accent)] bg-[var(--accent)]/20" : "border-[var(--border)]"
                  )}
                >
                  Sem vínculo
                </button>
                {places.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlace(p.id)}
                    className={cn(
                      "rounded border px-2 py-1 text-[11px]",
                      selectedPlace === p.id ? "border-[var(--accent)] bg-[var(--accent)]/20" : "border-[var(--border)]"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="scene-actions">
            <button className="btn-accent min-h-10" disabled={busy}>
              Salvar pista
            </button>
            <button
              type="button"
              className="btn-ghost-glass min-h-10"
              onClick={() => {
                setWriting(false);
                setEdit(null);
                setScene("");
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
      {(error || loadError) && <p role="alert">{error || loadError}</p>}
    </section>
  );
}
