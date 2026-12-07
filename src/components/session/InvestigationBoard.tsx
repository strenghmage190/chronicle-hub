"use client";
import { useEffect, useState } from "react";
import { Fingerprint, MapPin, Package, UserRoundSearch } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { createTimelineEvent, subscribeTimelineEvents, updateTimelineEvent } from "@/lib/firebase/timeline";
import { subscribeCampaignLocations, subscribeCampaignNpcs } from "@/lib/firebase/wiki";
import type { TimelineEvent, NpcComposite, CampaignLocation } from "@/lib/v5/types";
import { useSceneAction } from "./useSceneAction";
import "../live/encounter.css";

const prefix = "Investigação · ";
export function InvestigationBoard() {
  const { campaign, isStoryteller } = useCampaign();
  const [clues, setClues] = useState<TimelineEvent[]>([]);
  const [people, setPeople] = useState<NpcComposite[]>([]);
  const [places, setPlaces] = useState<CampaignLocation[]>([]);
  const [scene, setScene] = useState("");
  const [filter, setFilter] = useState("");
  const [writing, setWriting] = useState(false);
  const [review, setReview] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [edit, setEdit] = useState<TimelineEvent | null>(null);
  const { busy, error, run } = useSceneAction();
  useEffect(() => {
    const fail = (e: Error) => setLoadError(e.message);
    const off = [
      subscribeTimelineEvents(
        campaign.id,
        isStoryteller,
        (rows) => setClues(rows.filter((r) => r.eventType === "mystery" && r.era.startsWith(prefix))),
        fail,
      ),
      subscribeCampaignNpcs(campaign.id, isStoryteller, setPeople, fail),
      subscribeCampaignLocations(campaign.id, isStoryteller, setPlaces, fail),
    ];
    return () => off.forEach((fn) => fn());
  }, [campaign.id, isStoryteller]);
  const scenes = [...new Set(clues.map((c) => c.era.slice(prefix.length)))].sort();
  const shown = clues.filter((c) => (!filter || c.era === prefix + filter) && (!review || !c.isVisible));
  return (
    <section className="scene-tool scene-form investigation-board" aria-label="Painel de investigação">
      <header className="investigation-head">
        <Fingerprint aria-hidden="true" size={32} />
        <h2>Painel de investigação</h2>
        {isStoryteller && (
          <button
            className="btn-ghost-glass"
            onClick={() => {
              setEdit(null);
              setScene(filter);
              setWriting(true);
            }}
          >
            Nova pista
          </button>
        )}
      </header>
      <div className="scene-actions">
        <label>
          Cena
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Todas as cenas</option>
            {scenes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {isStoryteller && (
          <button
            type="button"
            className="btn-ghost-glass"
            aria-pressed={review}
            onClick={() => setReview(!review)}
          >
            {review ? "Ver todas as pistas" : "Revisar caso"}
          </button>
        )}
      </div>
      {review && <p>Pistas ainda ocultas. Após o teste de Revisar Caso, escolha qual revelar.</p>}
      <div className="scene-list investigation-clues">
        {shown.map((c) => (
          <article key={c.id}>
            <small>
              {c.era.slice(prefix.length)}
              {isStoryteller && (c.isVisible ? " · Revelada" : " · Oculta")}
            </small>
            <h3>{c.title}</h3>
            <p className="whitespace-pre-wrap">{c.summary}</p>
            <div className="investigation-links">
              {c.evidenceObject && (
                <small>
                  <Package size={13} />
                  {c.evidenceObject}
                </small>
              )}
              {people
                .filter((p) => c.linkedNpcIds.includes(p.id))
                .map((p) => (
                  <small key={p.id}>
                    <UserRoundSearch size={13} />
                    Suspeito · {p.name}{" "}
                  </small>
                ))}
              {places
                .filter((p) => c.linkedLocationIds.includes(p.id))
                .map((p) => (
                  <small key={p.id}>
                    <MapPin size={13} />
                    Local · {p.name}{" "}
                  </small>
                ))}
            </div>
            {isStoryteller && (
              <div className="scene-actions">
                <button
                  className="btn-accent"
                  disabled={busy}
                  onClick={() =>
                    run(() => updateTimelineEvent(campaign.id, c.id, { isVisible: !c.isVisible }))
                  }
                >
                  {c.isVisible ? "Ocultar" : "Revelar à equipe"}
                </button>
                <button
                  className="btn-ghost-glass"
                  onClick={() => {
                    setWriting(true);
                    setEdit(c);
                    setScene(c.era.slice(prefix.length));
                  }}
                >
                  Editar pista
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {!shown.length && (
        <p>{review ? "Nenhuma pista oculta nesta seleção." : "Nenhuma pista disponível nesta seleção."}</p>
      )}
      {isStoryteller && writing && (
        <form
          key={edit?.id ?? "new"}
          className="scene-form"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form);
            const title = String(f.get("title")).trim(),
              sceneName = scene.trim();
            if (!title || !sceneName) return;
            const payload = {
              title,
              era: prefix + sceneName,
              evidenceObject: String(f.get("object")).trim(),
              summary: String(f.get("summary")).trim(),
              linkedNpcIds: f.get("npc") ? [String(f.get("npc"))] : [],
              linkedLocationIds: f.get("place") ? [String(f.get("place"))] : [],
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
          <label>
            Cena
            <input
              required
              maxLength={80}
              value={scene}
              onChange={(e) => setScene(e.target.value)}
              list="investigation-scenes"
            />
          </label>
          <datalist id="investigation-scenes">
            {scenes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </datalist>
          <label>
            Pista ou objeto
            <input required maxLength={160} name="title" defaultValue={edit?.title} />
          </label>
          <label>
            Evidência material (opcional)
            <input name="object" maxLength={160} defaultValue={edit?.evidenceObject} />
          </label>
          <label>
            O que a equipe descobre
            <textarea name="summary" maxLength={10000} defaultValue={edit?.summary} />
          </label>
          <label>
            Suspeito
            <select name="npc" defaultValue={edit?.linkedNpcIds[0] ?? ""}>
              <option value="">Sem vínculo</option>
              {people.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Local
            <select name="place" defaultValue={edit?.linkedLocationIds[0] ?? ""}>
              <option value="">Sem vínculo</option>
              {places.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="scene-actions">
            <button className="btn-accent" disabled={busy}>
              Salvar pista
            </button>
            <button
              type="button"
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
