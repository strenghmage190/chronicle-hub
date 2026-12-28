"use client";
import { useEffect, useState } from "react";
import { Camera, Disc, Eye, EyeOff, FilePlus2, FileText, Fingerprint, MapPin, Package, Pencil, Save, UserRoundSearch } from "lucide-react";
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
import { Modal } from "@/components/ui/Modal";
import { filterClues, type Visibility } from "./investigationClues";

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

type Draft = { id: string; title: string; location: string };

export function InvestigationBoard({ drafts, active = true, surface }: { drafts?: Draft[]; active?: boolean; surface?: Pick<React.ComponentProps<typeof ClueBoard>, "host" | "skin" | "stage"> } = {}) {
  const { campaign, isStoryteller, member } = useCampaign();
  const [eventLimit, setEventLimit] = useState(40);
  const [moreEvents, setMoreEvents] = useState(false);
  const [clues, setClues] = useState<TimelineEvent[]>([]);
  const [people, setPeople] = useState<NpcPublic[]>([]);
  const [places, setPlaces] = useState<CampaignLocation[]>([]);
  const [scene, setScene] = useState("");
  const [filter, setFilter] = useState("");
  const [writing, setWriting] = useState(false);
  const desk = !!drafts && isStoryteller;
  const [query, setQuery] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("todas");
  const [selected, select] = useState("");
  const [draft, setDraft] = useState<Draft>();
  const [loaded, setLoaded] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [examining, examine] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!desk) return;
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setMobile(media.matches);
      if (!media.matches) examine(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [desk]);
  const [loadError, setLoadError] = useState("");
  const [retry, reload] = useState(0);
  const [edit, setEdit] = useState<TimelineEvent | null>(null);
  const [clueFormat, setClueFormat] = useState<ClueFormat>("polaroid");
  const [selectedNpc, setSelectedNpc] = useState("");
  const [selectedPlace, setSelectedPlace] = useState("");
  const { busy, error, run } = useSceneAction();

  useEffect(() => {
    if (!active) return;
    setLoadError("");
    const fail = (e: Error) => setLoadError(formatFirebaseError(e));
    const off = [
      subscribeNpcDirectory(campaign.id, isStoryteller, setPeople, fail),
      subscribeCampaignLocations(campaign.id, isStoryteller, setPlaces, fail),
    ];
    return () => off.forEach((fn) => fn());
  }, [active, campaign.id, isStoryteller, retry]);

  useEffect(() => {
    if (!active) return;
    return subscribeTimelineEvents(campaign.id, isStoryteller, rows => {
      setLoaded(true);
      setMoreEvents(rows.length === eventLimit);
      setClues(rows.filter(row => !row.recipientUid && row.eventType === "mystery" && row.era.startsWith(prefix)));
    }, error => setLoadError(formatFirebaseError(error)), eventLimit);
  }, [active, campaign.id, isStoryteller, eventLimit, retry]);

  const scenes = [...new Set(clues.map((c) => c.era.slice(prefix.length)))].sort();
  const shown = filterClues(clues, filter, visibility, query);
  const selectedClue = shown.find(c => c.id === selected);
  const current = selectedClue ?? (mobile ? undefined : shown[0]);
  useEffect(() => {
    if (!selectedClue && !busy) examine(false);
  }, [selectedClue, busy]);
  function prepare(source?: Draft) {
    setDraft(source);
    setEdit(null);
    setClueFormat(source ? "recorte" : "polaroid");
    setSelectedNpc("");
    setSelectedPlace("");
    setScene(source?.location || filter);
    setWriting(true);
    setNotice("");
  }
  const preview = (desk ? (current ? [current] : []) : shown).map((c) => {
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
            <span className="inline-flex items-center gap-1">
              <Icon className="h-3.5 w-3.5" />
              {fmtMeta.label} · {c.era.slice(prefix.length)}
            </span>
            {isStoryteller && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded px-1.5 py-0.5",
                  c.isVisible ? "bg-white text-black" : "bg-black text-white"
                )}
              >
                {c.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {c.isVisible ? "Revelada" : "Oculta"}
              </span>
            )}
          </div>

          {format === "cassete" ? (
            <div className="flex items-center justify-between rounded border border-white/10 bg-black/45 px-3 py-2 text-[11px] font-mono-num">
              <span>LADO A</span>
              <svg viewBox="0 0 104 24" width="104" height="24" fill="none" stroke="currentColor" aria-hidden="true">
                <rect x="1" y="1" width="102" height="22" rx="11" opacity=".6" />
                {[13, 91].map(x => <g key={x} transform={`translate(${x} 12)`}>
                  <circle r="7" /><circle r="3" strokeDasharray="2 2.71" strokeWidth="4" />
                </g>)}
                <path d="M30 9h44v6H30z" opacity=".6" />
                <path d="M31 12h19" strokeWidth="4" className="text-amber-300" />
              </svg>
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
                run(async () => {
                  setNotice("");
                  await updateTimelineEvent(campaign.id, c.id, { isVisible: !c.isVisible });
                  setNotice(c.isVisible ? "Pista ocultada dos agentes." : "Pista revelada aos agentes.");
                  examine(false);
                })
              }
            >
              {desk && (c.isVisible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />)}
              {c.isVisible ? "Ocultar dos agentes" : "Revelar aos agentes"}
            </button>
            <button
              type="button"
              disabled={busy}
              title={desk ? "Editar pista" : undefined}
              aria-label={desk ? `Editar pista ${c.title}` : undefined}
              className="btn-ghost-glass min-h-9 px-2.5 text-xs"
              onClick={() => {
                const parsed = parseClueFormat(c.evidenceObject);
                examine(false);
                setWriting(true);
                setEdit(c);
                setClueFormat(parsed.format);
                setSelectedNpc(c.linkedNpcIds[0] ?? "");
                setSelectedPlace(c.linkedLocationIds[0] ?? "");
                setScene(c.era.slice(prefix.length));
              }}
            >
              {desk ? <Pencil size={17} aria-hidden /> : "Editar"}
            </button>
          </div>
        )}
      </article>
    );
  });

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
        {isStoryteller && !writing && (
          <button type="button" className="btn-ghost-glass ml-auto" disabled={busy} onClick={() => prepare()}>
            {desk && <FilePlus2 size={17} aria-hidden />}
            {loaded && !clues.length ? "Criar primeira pista" : desk ? "Nova pista" : "+ Nova pista"}
          </button>
        )}
      </header>

      {notice && <p role="status">{notice}</p>}
      {!writing && <>
      <div className="flex flex-wrap gap-2">
        <input type="search" className="input-dark min-w-0 flex-1 px-3" placeholder="Buscar pista"
          aria-label="Buscar pista" value={query} onChange={e => setQuery(e.target.value)} />
        <select className="input-dark max-w-full px-2" value={filter} aria-label="Cena"
          onChange={e => setFilter(e.target.value)}>
          <option value="">Todas as cenas</option>
          {scenes.map(scene => <option key={scene}>{scene}</option>)}
        </select>
        {isStoryteller && <select className="input-dark px-2" aria-label="Visibilidade" value={visibility}
          onChange={e => setVisibility(e.target.value as Visibility)}>
          <option value="todas">Todas</option>
          <option value="ocultas">Ocultas</option>
          <option value="reveladas">Reveladas</option>
        </select>}
      </div>
      <div className={desk ? "ordem-evidence" : "grid gap-3 sm:grid-cols-2"}>
        {desk && <div className="ordem-index chronicle-scroll">
          {shown.map(c => (
            <button type="button" key={c.id} aria-pressed={current?.id === c.id}
              onClick={() => { select(c.id); examine(mobile); }}>
              <span>{c.title}<small>{c.era.slice(prefix.length)}</small></span>
              <span className="ordem-visibility" title={c.isVisible ? "Revelada" : "Oculta"}>
                {c.isVisible ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}
                <span className="sr-only">{c.isVisible ? "Revelada" : "Oculta"}</span>
              </span>
            </button>
          ))}
          {!!drafts.length && <details className="ordem-archive">
            <summary>Rascunhos locais · {drafts.length}</summary>
            {drafts.map(d => <button key={d.id} type="button" onClick={() => prepare(d)}>
              Copiar como pista oculta · {d.title}
            </button>)}
          </details>}
        </div>}
        {desk && mobile ? (
          <Modal open={examining && !!current} title="Examinar pista" onClose={() => examine(false)}>
            {preview}
            {error && <p role="alert">{error}</p>}
          </Modal>
        ) : preview}
      </div>
      {!shown.length && !loadError && (
        <p className="text-xs text-[var(--text-muted)]">
          {!loaded ? "Carregando pistas…" : clues.length ? "Nenhuma pista corresponde aos filtros." : "Nenhuma pista encontrada."}
        </p>
      )}

      </>}
      {isStoryteller && writing && (
        <form
          key={edit?.id ?? "new"}
          className="scene-form space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-4"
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
              else {
                const id = await createTimelineEvent(campaign.id, {
                  ...payload,
                  eventType: "mystery",
                  orderIndex: 0,
                  inGameDate: "",
                  isVisible: false,
                  linkedFactionIds: [],
                });
                select(id);
                setNotice("Pista salva como oculta.");
              }
              setQuery("");
              setVisibility("todas");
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
              autoFocus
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
              defaultValue={edit ? edit.title : draft?.title}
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
              {desk && <Save size={16} aria-hidden />} Salvar pista
            </button>
            <button
              type="button"
              className="btn-ghost-glass min-h-10"
              disabled={busy}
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
      {error && <p role="alert">{error}</p>}
      {loadError && <p role="alert">{loadError} <button type="button" className="btn-ghost-glass" onClick={() => reload(n => n + 1)}>Tentar novamente</button></p>}
    </section>
  );
}
