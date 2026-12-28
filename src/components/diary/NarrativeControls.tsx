import { useEffect, useState } from "react";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { subscribeSessionMoments, SESSION_MOMENT_PAGE_SIZE } from "@/lib/firebase/diary";
import {
  due,
  executeEffect,
  effectTargets,
  watchEffects,
  setEffect,
  type Effect,
} from "@/lib/firebase/narrative";
import type { CampaignMember, SessionMoment, TimelineEvent, WorldCalendarConfig } from "@/lib/v5/types";
import { eventDate } from "@/lib/diary/worldCalendar";

export type StoryFields = Pick<
  TimelineEvent,
  "chapter" | "branch" | "recipientUid" | "hour" | "significance" | "causeId"
>;

export function StoryFieldsEditor({
  campaignId,
  events,
  editing,
  calendar,
  fields,
  change,
  visible,
  setVisible,
}: {
  campaignId: string;
  events: TimelineEvent[];
  editing: TimelineEvent | null;
  calendar: WorldCalendarConfig;
  fields: StoryFields;
  change: (fields: StoryFields) => void;
  visible: boolean;
  setVisible: (v: boolean) => void;
}) {
  const [members, setMembers] = useState<CampaignMember[]>([]);
  useEffect(() => subscribeCampaignMembers(campaignId, setMembers), [campaignId]);
  const update = (patch: StoryFields) => change({ ...fields, ...patch });
  const causes = events.filter(
    (e) =>
      e.id !== editing?.id &&
      (!editing || e.causeId !== editing.id) &&
      (e.isVisible || (!visible && !fields.recipientUid)),
  );
  return (
    <div className="story-fields">
      <label>
        Público
        <select
          className="input-dark"
          disabled={!!editing?.recipientUid}
          value={fields.recipientUid ? "player:" + fields.recipientUid : visible ? "public" : "gm"}
          onChange={(e) => {
            setVisible(e.target.value === "public");
            update({
              recipientUid: e.target.value.startsWith("player:") ? e.target.value.slice(7) : "",
              causeId: "",
            });
          }}
        >
          <option value="public">Todos da mesa</option>
          <option value="gm">Só Mestre</option>
          {members
            .filter(
              (m) => m.uid === editing?.recipientUid || (!editing?.comments?.length && m.role === "player"),
            )
            .map((m) => (
              <option key={m.uid} value={"player:" + m.uid}>
                Privado · {m.displayName}
              </option>
            ))}
        </select>
      </label>
      <label>
        Natureza
        <select
          className="input-dark"
          value={fields.significance ?? "normal"}
          onChange={(e) => update({ significance: e.target.value as StoryFields["significance"] })}
        >
          <option value="normal">Acontecimento</option>
          <option value="birth">Nascimento dos personagens vinculados</option>
          <option value="holiday">Feriado anual</option>
        </select>
      </label>
      {fields.recipientUid && (
        <small className="col-span-full">
          Só o destinatário e a equipe do Mestre podem abrir este marco. Depois de salvar, o destinatário fica
          fixo.
        </small>
      )}
      {(["branch", "chapter"] as const).map((key) => (
        <label key={key}>
          {key === "branch" ? "Realidade" : "Capítulo"}
          <input
            list={"timeline-" + key}
            maxLength={60}
            className="input-dark"
            placeholder={key === "branch" ? "Principal" : "Sem capítulo"}
            value={fields[key] ?? ""}
            onChange={(e) => update({ [key]: e.target.value })}
          />
          <datalist id={"timeline-" + key}>
            {[...new Set(events.map((e) => e[key]).filter(Boolean))].map((text) => (
              <option key={text} value={text} />
            ))}
          </datalist>
        </label>
      ))}
      <label>
        Causa
        <select
          className="input-dark"
          value={fields.causeId ?? ""}
          onChange={(e) => update({ causeId: e.target.value })}
        >
          <option value="">Sem causa vinculada</option>
          {causes.map((e) => (
            <option value={e.id} key={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Hora no mundo
        <input
          type="number"
          className="input-dark"
          min={0}
          max={(calendar.hoursPerDay ?? 24) - 1}
          value={fields.hour ?? 0}
          onChange={(e) => update({ hour: Number(e.target.value) })}
        />
      </label>
    </div>
  );
}

export function SessionRecord({ campaignId, id }: { campaignId: string; id: string }) {
  const [moments, setMoments] = useState<SessionMoment[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      subscribeSessionMoments(campaignId, id, SESSION_MOMENT_PAGE_SIZE, setMoments, () => setFailed(true)),
    [campaignId, id],
  );
  if (failed) return <p role="alert">Momentos indisponíveis.</p>;
  if (!moments.length) return null;
  return (
    <details className="story-record">
      <summary>Momentos da sessão · {moments.length}</summary>
      {[...moments].reverse().map((m) => (
        <p key={m.id}>
          <strong>{m.authorName}</strong> · {m.text}
        </p>
      ))}
    </details>
  );
}

export function useEffects(
  campaignId: string,
  enabled: boolean,
  events: TimelineEvent[],
  calendar: WorldCalendarConfig,
) {
  const [plans, setPlans] = useState<Record<string, Effect>>({});
  const [error, setError] = useState(false);
  useEffect(() => {
    if (enabled) return watchEffects(campaignId, setPlans, () => setError(true));
  }, [campaignId, enabled]);
  useEffect(() => {
    if (!enabled) return;
    for (const id of Object.keys(plans)) {
      const event = events.find((e) => e.id === id);
      if (!event || due(calendar, event)) void executeEffect(campaignId, id).catch(() => setError(true));
    }
  }, [campaignId, enabled, plans, calendar, events]);
  return { plans, error };
}

type Choice = { id: string; name: string };
export function EffectControl({
  campaignId,
  event,
  calendar,
  plan,
  targets,
}: {
  campaignId: string;
  event: TimelineEvent;
  calendar: WorldCalendarConfig;
  plan?: Effect;
  targets: { npcs: Choice[]; locations: Choice[]; factions: (Choice & { isVisible: boolean })[] };
}) {
  const [effect, edit] = useState<Effect>(plan ?? { kind: "npcs", target: "", faction: "" });
  const [map, setMap] = useState<Choice[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const { kind, target, faction } = effect;
  useEffect(() => {
    let active = true;
    if (kind === "mapPins" || kind === "mapTerritories")
      void effectTargets(campaignId, kind).then(
        (list) => {
          if (active) setMap(list);
        },
        () => {
          if (active) setError(true);
        },
      );
    return () => {
      active = false;
    };
  }, [kind, campaignId]);
  const choices = kind === "mapPins" || kind === "mapTerritories" ? map : targets[kind];
  if (!plan && (event.branch || event.recipientUid || !eventDate(calendar, event))) return null;
  async function save() {
    setBusy(true);
    setError(false);
    try {
      await setEffect(campaignId, event.id, plan ? null : effect);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="story-record">
      <summary>{plan ? "Ação programada" : "Programar ação"}</summary>
      <p>
        O Mestre precisa abrir a cronologia na data marcada ou depois. A ação ocorre uma vez e não é desfeita
        ao voltar no tempo.
      </p>
      <select
        aria-label="Ação do marco"
        disabled={!!plan}
        className="input-dark"
        value={kind}
        onChange={(e) => {
          setMap([]);
          edit({ kind: e.target.value as Effect["kind"], target: "", faction: "" });
        }}
      >
        <option value="npcs">Revelar NPC da Wiki</option>
        <option value="locations">Revelar local da Wiki</option>
        <option value="factions">Revelar facção da Wiki</option>
        <option value="mapPins">Revelar marcador no mapa</option>
        <option value="mapTerritories">Transferir território</option>
      </select>
      <select
        className="input-dark"
        disabled={!!plan}
        aria-label="Destino da ação"
        value={target}
        onChange={(e) => edit({ ...effect, target: e.target.value })}
      >
        <option value="">Escolha o destino</option>
        {choices.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
      {kind === "mapTerritories" && (
        <select
          className="input-dark"
          aria-label="Nova facção"
          disabled={!!plan}
          value={faction}
          onChange={(e) => edit({ ...effect, faction: e.target.value })}
        >
          <option value="">Facção pública</option>
          {targets.factions
            .filter((t) => t.isVisible)
            .map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
        </select>
      )}
      {error && <p role="alert">Não foi possível concluir a ação.</p>}
      <button
        type="button"
        disabled={busy || (!plan && (!target || (kind === "mapTerritories" && !faction)))}
        className="btn-ghost-glass min-h-11 px-3"
        onClick={save}
      >
        {plan
          ? "Cancelar ação"
          : due(calendar, event)
            ? "Confirmar e executar agora"
            : "Confirmar agendamento"}
      </button>
    </details>
  );
}
