"use client";
import { useContext, useRef, useState } from "react";
import { LockKeyhole, LockKeyholeOpen, Shuffle } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createNpc } from "@/lib/firebase/wiki";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { tiers } from "@/lib/wiki/enemies";
import { rollDraft, validateDraft, type Lock } from "@/lib/wiki/npcDraft";
import { EnemyActions, EnemyNumbers, validateEnemy } from "./EnemySheet";
import { NpcFavorites } from "./ForgeFavorites";
import { WorldContext } from "./worldData";
import { rollField, splitDraft } from "@/lib/wiki/forgeDraft";
import type { Draft } from "@/lib/wiki/npcDraft";
import { NpcProfile, relationLabels } from "./NpcProfile";
import { templatesFor } from "./worldTemplates";

const labels = {
  name: "Nome",
  roleTitle: "Ocupação",
  appearance: "Aparência",
  personality: "Personalidade",
  motivations: "Motivação",
  secret: "Segredo do Mestre",
} as const;
const narrative = [...Object.keys(labels), "relationship"] as Exclude<
  keyof Draft,
  "block"
>[];
const secondary =
  "btn-ghost-glass min-h-11 min-w-11 rounded-[var(--radius-control)] px-2 text-sm";
const mechanics = {
  block: "Ficha inteira",
  tier: "Escala",
  archetype: "Arquétipo",
  hpCurrent: "Vitalidade",
  hpMax: "Máximo",
  defense: "Defesa",
  attacks: "Ataques",
} as const;

export default function NpcDraftDialog({
  close,
  saved,
}: {
  close: () => void;
  saved: (id: string) => void;
}) {
  const { campaign, member } = useCampaign();
  const system = campaign.system ?? "vtm_v5";
  const roles = templatesFor(system, "npc").flatMap((t) => t.tags);
  const [draft, setDraft] = useState(() => rollDraft(system, roles));
  const [locks, setLocks] = useState<Lock[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [includeStats, setIncludeStats] = useState(true);
  const [limit, setLimit] = useState(0);
  const [manual, setManual] = useState(false);
  const world = useContext(WorldContext);
  const [factionId, setFactionId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [group, setGroup] = useState("");
  const [companions, setCompanions] = useState<Draft[]>([]);
  const [previous, setPrevious] = useState<{
    draft: Draft;
    locks: Lock[];
    manual: boolean;
    includeStats: boolean;
    factionId: string;
    locationId: string;
  }>();
  const snapshot = {
    draft,
    locks,
    manual,
    includeStats,
    factionId,
    locationId,
  };
  const publicDraft = { ...splitDraft(draft).identity, block: draft.block };
  const saving = useRef(false);
  const fixed =
    narrative.filter((k) => locks.includes(k)).length +
    Number(includeStats && locks.includes("block"));
  const lockCount = narrative.length + Number(includeStats);
  function edit(next: Draft, key: Lock) {
    setDraft(next);
    if (!locks.includes(key)) setLocks([...locks, key]);
    if (key === "block") setManual(true);
  }
  function shuffle(key: Exclude<keyof Draft, "block">, label: string) {
    return (
      <button
        type="button"
        disabled={locks.includes(key)}
        aria-label={"Sortear " + label}
        title={
          locks.includes(key)
            ? "Solte a trava para sortear"
            : "Sortear " + label
        }
        className={secondary + " grid place-items-center disabled:opacity-40"}
        onClick={() => {
          setPrevious(snapshot);
          setDraft(rollField(draft, key, roles));
          setNotice("");
        }}
      >
        <Shuffle size={16} />
      </button>
    );
  }
  const { block } = draft;
  function lock(key: Lock, label: string) {
    const locked = locks.includes(key);
    return (
      <button
        type="button"
        aria-pressed={locked}
        aria-label={"Fixar " + label}
        disabled={
          key !== "block" &&
          !narrative.some((k) => k === key) &&
          locks.includes("block")
        }
        title={(locked ? "Liberar " : "Fixar ") + label + " no próximo sorteio"}
        className="btn-ghost-glass inline-flex min-h-11 min-w-11 justify-center items-center gap-2 px-2 text-xs aria-pressed:bg-[var(--accent-soft)] disabled:opacity-50"
        onClick={() =>
          setLocks(locked ? locks.filter((k) => k !== key) : [...locks, key])
        }
      >
        {locked ? <LockKeyhole size={16} /> : <LockKeyholeOpen size={16} />}
        {key in mechanics || key.startsWith("mutation:") ? label : null}
      </button>
    );
  }
  function reroll() {
    let next;
    try {
      next = rollDraft(
        system,
        roles,
        draft,
        includeStats ? locks : [...locks, "block"],
        Math.random,
        includeStats ? limit || undefined : undefined,
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Confira as travas.");
      return;
    }
    const issue = includeStats ? validateDraft(next) : "";
    setNotice(issue);
    if (!issue) {
      setPrevious(snapshot);
      setDraft(next);
      if (includeStats && !locks.includes("block")) setManual(false);
    }
  }
  async function save(scene: boolean) {
    if (saving.current) return;
    if (!draft.name.trim()) {
      setNotice("Informe um nome.");
      return;
    }
    if (companions.length && !group.trim()) {
      setNotice("Dê um nome ao grupo para vincular os NPCs.");
      return;
    }
    const entries = [...companions, draft];
    if (includeStats) {
      const error = entries
        .map((d) => validateDraft(d) || validateEnemy(d.block))
        .find(Boolean);
      if (error) {
        setNotice(error);
        return;
      }
    }
    saving.current = true;
    setBusy(true);
    let completed = 0;
    let id = "";
    try {
      for (const item of entries) {
        const { stats, secret, identity } = splitDraft(
          item,
          manual && item === draft,
        );
        id = await createNpc(
          campaign.id,
          {
            ...identity,
            status: "alive",
            avatarUrl: null,
            visibilityState: "hidden",
            affiliation: "",
            locationId: locationId || null,
            factionId: factionId || null,
            publicBio: "",
            tags: group.trim() ? [group.trim()] : [],
          },
          includeStats ? stats : undefined,
          scene,
          { content: secret, uid: member.uid },
        );
        completed++;
      }
      saved(id);
    } catch (error) {
      if (completed) setCompanions(companions.slice(completed));
      setNotice(
        (completed
          ? completed +
            " já salvo(s). Tente novamente para concluir o restante. "
          : "") + formatFirebaseError(error),
      );
      saving.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      onClose={() => {
        if (!saving.current) close();
      }}
      title="Gerar NPC"
      frameClassName={system === "ordem_paranormal" ? "ordem-npc-dialog" : undefined}
      emblem={system === "ordem_paranormal" ? <ShieldSeal name="npc" /> : undefined}
      subtitle="Criação oculta. Campos editados ficam fixos até você soltar a trava."
      maxWidthClass="max-w-3xl"
      bodyClassName="font-sans"
      footer={
        <div className="space-y-2">
          {notice && <p role="alert">{notice}</p>}
          <div className="flex flex-wrap justify-end gap-2 text-sm">
            {includeStats && (
              <button
                disabled={busy}
                className="btn-ghost-glass min-h-11 px-3"
                onClick={() => save(true)}
              >
                Salvar e incluir na iniciativa
              </button>
            )}
            <button
              disabled={busy}
              className="btn-accent min-h-11 px-4"
              onClick={() => save(false)}
            >
              {busy
                ? "Salvando…"
                : companions.length
                  ? `Salvar ${companions.length + 1} NPCs`
                  : "Salvar na Wiki"}
            </button>
          </div>
        </div>
      }
    >
      <fieldset disabled={busy} className="grid min-w-0 gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2 sm:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={fixed === lockCount}
              className={secondary + " inline-flex items-center gap-2"}
              onClick={reroll}
            >
              <Shuffle size={16} /> Sortear novamente
            </button>
            <span role="status" className="text-sm">
              {fixed}/{lockCount} fixos
            </span>
            <button
              type="button"
              className={secondary}
              onClick={() =>
                setLocks(fixed === lockCount ? [] : [...narrative, "block"])
              }
            >
              {fixed === lockCount ? "Soltar todos" : "Fixar todos"}
            </button>
            {previous && (
              <button
                type="button"
                className={secondary}
                onClick={() => {
                  setDraft(previous.draft);
                  setLocks(previous.locks);
                  setManual(previous.manual);
                  setIncludeStats(previous.includeStats);
                  setLocationId(previous.locationId);
                  setFactionId(previous.factionId);
                  setPrevious(undefined);
                  setNotice("");
                }}
              >
                Desfazer sorteio ou troca
              </button>
            )}
          </div>
          {previous && (
            <details>
              <summary className="min-h-11 cursor-pointer content-center text-sm">
                Comparar versões · só o Mestre
              </summary>
              <div className="grid grid-cols-2 gap-2 text-sm [overflow-wrap:anywhere]">
                {[previous.draft, draft].map((d, i) => (
                  <div
                    key={i}
                    className="min-w-0 space-y-2 border-l-2 border-[var(--border)] pl-2"
                  >
                    <h3 className="font-display">{i ? "Atual" : "Anterior"}</h3>
                    {narrative.map((key) => (
                      <p key={key}>
                        <strong className="block">
                          {key === "relationship" ? "Relação" : labels[key]}
                        </strong>
                        {key === "relationship"
                          ? relationLabels[d[key]]
                          : d[key]}
                      </p>
                    ))}
                    {includeStats && (
                      <p>
                        {d.block.archetype} · {tiers[d.block.tier]} ·{" "}
                        {d.block.hpMax} de vitalidade ·{" "}
                        {d.block.attacks.map((a) => a.name).join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}
          <NpcFavorites
            name={draft.name}
            value={{
              ...snapshot,
              draft: publicDraft,
              locks: locks.filter((k) => k !== "secret"),
            }}
            apply={(model) => {
              setPrevious(snapshot);
              setDraft({
                ...model.draft,
                name: model.draft.name.slice(0, 109) + " · variante",
                secret: "",
              });
              setLocks(model.locks);
              setManual(model.manual);
              setIncludeStats(model.includeStats);
              setFactionId(
                world?.factions.some((f) => f.id === model.factionId)
                  ? model.factionId
                  : "",
              );
              setLocationId(
                world?.locations.some((l) => l.id === model.locationId)
                  ? model.locationId
                  : "",
              );
              setNotice("");
            }}
          />
          <NpcProfile
            {...{
              draft,
              edit,
              roles,
              includeStats,
              factionId,
              setFactionId,
              locationId,
              setLocationId,
              group,
              setGroup,
              companions,
              setCompanions,
            }}
          />
        </div>
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
          <div
            key={key}
            className={
              "flex min-w-0 items-end gap-1" +
              (key === "secret"
                ? " border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] pl-2"
                : "")
            }
          >
            <label className="grid min-w-0 flex-1 gap-1 text-sm">
              {labels[key]}
              {key === "secret" && (
                <small>Privado · fora dos modelos favoritos</small>
              )}
              <textarea
                className="input-dark w-full min-h-11 resize-y rounded-[var(--radius-control)] px-2 py-2"
                rows={key === "name" || key === "roleTitle" ? 1 : 2}
                maxLength={key === "name" || key === "roleTitle" ? 120 : 5000}
                value={draft[key]}
                onChange={(e) => edit({ ...draft, [key]: e.target.value }, key)}
              />
            </label>
            {shuffle(key, labels[key])}
            {lock(key, labels[key])}
          </div>
        ))}
        <div className="flex min-w-0 items-end gap-1">
          <label className="grid min-w-0 flex-1 gap-1 text-sm">
            Relação
            <select
              className="input-dark min-h-11"
              value={draft.relationship}
              onChange={(e) =>
                edit(
                  {
                    ...draft,
                    relationship: e.target.value as typeof draft.relationship,
                  },
                  "relationship",
                )
              }
            >
              <option value="ally">Aliado</option>
              <option value="neutral">Neutro</option>
              <option value="hostile">Hostil</option>
              <option value="unknown">Desconhecida</option>
            </select>
          </label>
          {shuffle("relationship", "Relação")}
          {lock("relationship", "Relação")}
        </div>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={includeStats}
            onChange={(e) => setIncludeStats(e.target.checked)}
          />
          Incluir ficha de combate
        </label>
        {includeStats && (
          <div className="space-y-3 sm:col-span-2">
            <h3 className="font-display">
              {block.archetype} · {tiers[block.tier]}
            </h3>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(mechanics) as (keyof typeof mechanics)[])
                .filter(
                  (key) => system !== "assimilacao" || key !== "archetype",
                )
                .map((key) => (
                  <span key={key}>{lock(key, mechanics[key])}</span>
                ))}
            </div>
            {system === "assimilacao" && (
              <div className="flex flex-wrap items-center gap-2">
                <label>
                  Mutações no próximo sorteio
                  <select
                    className="input-dark min-h-11"
                    value={limit}
                    disabled={locks.includes("block")}
                    onChange={(e) => setLimit(Number(e.target.value))}
                  >
                    <option value={0}>Aleatório</option>
                    {[1, 2, 3].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                {block.assimilationMutationCodes?.map((code) => (
                  <span key={code}>
                    {lock(
                      `mutation:${code}`,
                      mutationByCode.get(code)?.name ?? code,
                    )}
                  </span>
                ))}
              </div>
            )}
            <p className="text-sm">
              Confira o modelo de combate com as regras da sua mesa antes de
              salvar. Ajustes manuais ficam registrados na ficha.
            </p>
            <EnemyNumbers
              block={block}
              change={(block) => {
                edit({ ...draft, block }, "block");
              }}
            />
            <details>
              <summary className="cursor-pointer py-3">
                Ataques, poderes e exceções
              </summary>
              <EnemyActions
                block={block}
                change={(block) => {
                  edit({ ...draft, block }, "block");
                }}
                campaign={campaign.id}
              />
            </details>
            {manual && <p role="status">Ficha com ajuste manual do Mestre.</p>}
          </div>
        )}
      </fieldset>
    </Modal>
  );
}
