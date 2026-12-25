"use client";
import { useRef, useState } from "react";
import { LockKeyhole, LockKeyholeOpen, Shuffle } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createNpc } from "@/lib/firebase/wiki";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { tiers } from "@/lib/wiki/enemies";
import { rollDraft, validateDraft, type Lock } from "@/lib/wiki/npcDraft";
import { EnemyActions, EnemyNumbers, validateEnemy } from "./EnemySheet";
import { templatesFor } from "./worldTemplates";

const labels = {
  name: "Nome",
  roleTitle: "Ocupação",
  appearance: "Aparência",
  personality: "Personalidade",
  motivations: "Motivação",
  secret: "Segredo do Mestre",
} as const;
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
  const saving = useRef(false);
  const { block } = draft;
  function lock(key: Lock, label: string) {
    const locked = locks.includes(key);
    return (
      <button
        type="button"
        aria-pressed={locked}
        aria-label={"Fixar " + label}
        title={"Fixar " + label + " no próximo sorteio"}
        className="btn-ghost-glass inline-flex min-h-11 min-w-11 justify-center items-center gap-2 px-2 text-xs"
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
        locks,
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
      setDraft(next);
      if (!locks.some((key) => key in mechanics)) setManual(false);
    }
  }
  async function save(scene: boolean) {
    if (saving.current) return;
    const issue =
      includeStats && (validateDraft(draft) || validateEnemy(block));
    if (!draft.name.trim() || issue) {
      setNotice(issue || "Informe um nome.");
      return;
    }
    saving.current = true;
    setBusy(true);
    try {
      const {
        name,
        relationship,
        appearance,
        personality,
        motivations,
        roleTitle,
        secret,
      } = draft;
      const stats = manual
        ? {
            ...block,
            exceptions: ["Ajuste manual do Mestre", block.exceptions]
              .filter(Boolean)
              .join(" · "),
          }
        : block;
      const id = await createNpc(
        campaign.id,
        {
          name,
          roleTitle,
          relationship,
          appearance,
          personality,
          motivations,
          status: "alive",
          avatarUrl: null,
          visibilityState: "hidden",
          affiliation: "",
          locationId: null,
          factionId: null,
          publicBio: "",
        },
        includeStats ? stats : undefined,
        scene,
        { content: secret, uid: member.uid },
      );
      saved(id);
    } catch (error) {
      setNotice(formatFirebaseError(error));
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
      subtitle="Fixe os campos que deseja conservar. O NPC será criado oculto."
      maxWidthClass="max-w-3xl"
      footer={
        <div className="space-y-2">
          {notice && <p role="alert">{notice}</p>}
          <div className="flex flex-wrap gap-2 text-sm">
            <button
              disabled={busy}
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3"
              onClick={reroll}
            >
              <Shuffle size={16} />
              Sortear novamente
            </button>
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
              {busy ? "Salvando…" : "Salvar na Wiki"}
            </button>
          </div>
        </div>
      }
    >
      <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
          <div key={key} className="flex items-end gap-2">
            <label className="grid flex-1 gap-1 text-sm">
              {labels[key]}
              <textarea
                className="input-dark w-full resize-y"
                rows={key === "name" || key === "roleTitle" ? 1 : 2}
                maxLength={key === "name" || key === "roleTitle" ? 120 : 5000}
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              />
            </label>
            {lock(key, labels[key])}
          </div>
        ))}
        <div className="flex items-end gap-2">
          <label className="grid flex-1 gap-1 text-sm">
            Relação
            <select
              className="input-dark min-h-11"
              value={draft.relationship}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  relationship: e.target.value as typeof draft.relationship,
                })
              }
            >
              <option value="ally">Aliado</option>
              <option value="neutral">Neutro</option>
              <option value="hostile">Hostil</option>
              <option value="unknown">Desconhecida</option>
            </select>
          </label>
          {lock("relationship", "Relação")}
        </div>
        <label className="flex items-center gap-2">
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
                setDraft({ ...draft, block });
                setManual(true);
              }}
            />
            <details>
              <summary className="cursor-pointer py-3">
                Ataques, poderes e exceções
              </summary>
              <EnemyActions
                block={block}
                change={(block) => {
                  setDraft({ ...draft, block });
                  setManual(true);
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
