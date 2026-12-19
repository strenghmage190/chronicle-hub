import { ResourceFill } from "../ui/ResourceFill";
import { useState } from "react";
import { Dices, Eye, EyeOff, Pencil } from "lucide-react";
import { InstinctGrid, MutationStrips } from "./AssimilationInspector";
import { ThreatRatingFields } from "../wiki/studio/ThreatRatingFields";
import { EnemyActions, EnemyNumbers, TierPicker, validateEnemy } from "../wiki/studio/EnemySheet";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_PRACTICES,
  ASSIMILACAO_KNOWLEDGES,
  type AssimilacaoInstinctKey,
  type AssimilacaoAptitude,
} from "@/lib/systems/assimilacao";
import { threatCards } from "@/lib/systems/infectedForge";
import { enemyRoll, enemyPreset, tiers } from "@/lib/wiki/enemies";
import type { NpcEnemyStatblock as Block, ThreatRatings } from "@/lib/v5/types";
import { useNpcEdits } from "../wiki/studio/useNpcEdits";
import { sendEnemyToInitiative } from "@/lib/firebase/npcStatblocks";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";

function ThreatSkills({ ratings, name, secret }: { ratings: ThreatRatings; name: string; secret: boolean }) {
  const skills = [...ASSIMILACAO_PRACTICES, ...ASSIMILACAO_KNOWLEDGES];
  const [instinct, pick] = useState<AssimilacaoInstinctKey | undefined>(
    () => ASSIMILACAO_INSTINCTS.find((i) => ratings[i.key])?.key,
  );
  const [skill, choose] = useState<AssimilacaoAptitude | undefined>(
    () => skills.find((i) => ratings[i.key])?.key,
  );
  const d6 = instinct ? ratings[instinct] : undefined;
  const d10 = skill ? ratings[skill] : undefined;
  const label = [
    ASSIMILACAO_INSTINCTS.find((i) => i.key === instinct)?.label,
    skills.find((i) => i.key === skill)?.label,
  ]
    .filter(Boolean)
    .join(" + ");
  const missing = (instinct && d6 === undefined) || (skill && d10 === undefined);
  return (
    <>
      <InstinctGrid
        ratings={ratings}
        instinct={instinct}
        skill={skill}
        pick={(k) => pick(k === instinct ? undefined : k)}
        choose={(k) => choose(k === skill ? undefined : k)}
      />
      <button
        type="button"
        className="ai-primary"
        disabled={!!missing || (!d6 && !d10)}
        onClick={() =>
          requestDiceRoll({
            npcRoll: true,
            secret,
            characterName: name,
            label: name + " · " + label,
            assimD6: d6 ?? 0,
            assimD10: d10 ?? 0,
            assimD12: 0,
            assimKeep: 1,
          })
        }
      >
        <Dices size={16} />
        {missing
          ? "Valor não definido"
          : label
            ? "Rolar teste · " + label
            : "Selecione um instinto ou perícia"}
        <strong>
          {d6 ?? 0}d6 + {d10 ?? 0}d10
        </strong>
      </button>
    </>
  );
}

export function ThreatCombat({ block: b, name, secret }: { block: Block; name: string; secret: boolean }) {
  return (
    <>
      {b.resources?.map((r, i) => (
        <div key={i} className="ai-caption">
          <b>{r.name}</b>
          <span>
            {r.current}/{r.max}
          </span>
        </div>
      ))}
      <h4>
        Ataques e ações <span>{b.attacks.length}</span>
      </h4>
      {!b.attacks.length && <p>Sem ataques registrados.</p>}
      {b.attacks.map((a) => {
        const attack = enemyRoll("assimilacao", name, a.name, a.poolOrFormula);
        const damage =
          a.damageFormula && enemyRoll("assimilacao", name, a.name + " · Dano", a.damageFormula, true);
        return (
          <section className="ai-equipment" key={a.id}>
            <b>{a.name}</b>
            {a.notes && <p>{a.notes}</p>}
            <div className="ai-rolls">
              <button
                type="button"
                disabled={!attack}
                onClick={() => attack && requestDiceRoll({ ...attack, secret })}
              >
                Atacar <strong>{a.poolOrFormula}</strong>
              </button>
              {a.damageFormula && (
                <button
                  type="button"
                  disabled={!damage}
                  onClick={() => damage && requestDiceRoll({ ...damage, secret })}
                >
                  Rolar dano <strong>{a.damageFormula}</strong>
                </button>
              )}
            </div>
            {(!attack || damage === null) && <small>Revise a fórmula na ficha de combate.</small>}
          </section>
        );
      })}
      {Object.entries({
        Armadura: b.armor,
        Resistências: b.resistances,
        Imunidades: b.immunities,
        Comportamento: b.tactics,
        Fraquezas: b.weaknesses,
      }).map(
        ([label, value]) =>
          value && (
            <section className="ai-note" key={label}>
              <b>{label}</b>
              <p>{value}</p>
            </section>
          ),
      )}
    </>
  );
}

type Props = { campaign: string; npc: string; name: string; block: Block | null; tab: string };
export function AssimilationThreatInspector({ campaign, npc, name, block: snapshot, tab }: Props) {
  const { block, save, adjust, pending } = useNpcEdits(campaign, npc, snapshot);
  const [secret, setSecret] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editor, edit] = useState<{ original: Block | null; draft: Block; ratingsOnly: boolean }>();
  const start = (ratingsOnly = false) =>
    edit({ original: block, draft: block ?? enemyPreset("assimilacao"), ratingsOnly });
  const change = (draft: Block) => editor && edit({ ...editor, draft });
  async function run(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  const combat = tab === "Combate";
  const skills = tab === "Atributos";
  const archive = !combat && !skills && block && threatCards(block);
  return (
    <fieldset key={editor ? "editor" : tab} className="ai-inspector ai-threat" disabled={busy}>
      {pending > 0 && <small role="status">Salvando… ({pending})</small>}
      {error && <p role="alert">{error}</p>}
      {editor ? (
        <div className="ai-editor">
          <h4>{editor.ratingsOnly ? "Instintos e perícias" : "Ficha de combate"}</h4>
          {editor.ratingsOnly ? (
            <ThreatRatingFields
              ratings={editor.draft.assimilationRatings}
              change={(assimilationRatings) => change({ ...editor.draft, assimilationRatings })}
            />
          ) : (
            <>
              {!editor.original && (
                <TierPicker tier={editor.draft.tier} change={(t) => change(enemyPreset("assimilacao", t))} />
              )}
              <EnemyNumbers block={editor.draft} change={change} />
              <EnemyActions block={editor.draft} campaign={campaign} change={change} />
            </>
          )}
          <div className="ai-rolls">
            <button
              type="button"
              onClick={() => {
                const issue = editor.ratingsOnly ? "" : validateEnemy(editor.draft);
                if (issue) {
                  setError(issue);
                  return;
                }
                setError("");
                save(editor.draft, editor.original);
                edit(undefined);
              }}
            >
              Salvar
            </button>
            <button
              type="button"
              onClick={() => {
                edit(undefined);
                setError("");
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="ai-caption">
            {block && (
              <b>
                {tiers[block.tier]} · Pressão {block.pressure}
              </b>
            )}
            <button type="button" aria-pressed={secret} onClick={() => setSecret(!secret)}>
              {secret ? <EyeOff size={16} /> : <Eye size={16} />}
              {secret ? "Rolagem secreta" : "Rolagem pública"}
            </button>
          </div>
          {!block ? (
            <>
              <p>Este NPC ainda não tem ficha de combate.</p>
              <button type="button" className="ai-primary" onClick={() => start()}>
                Criar ficha de combate
              </button>
            </>
          ) : combat ? (
            <>
              <div className="ai-vitals">
                <button
                  type="button"
                  aria-label="Reduzir saúde"
                  disabled={!block.hpCurrent}
                  onClick={() => adjust("hp", -1)}
                >
                  −
                </button>
                <div>
                  <div className="ai-caption">
                    <b>Saúde</b>
                    <strong>
                      {block.hpCurrent}/{block.hpMax}
                    </strong>
                  </div>
                  <div
                    className="chronicle-progress"
                    role="progressbar"
                    aria-label="Saúde"
                    aria-valuenow={block.hpCurrent}
                    aria-valuemin={0}
                    aria-valuemax={block.hpMax}
                  >
                    <ResourceFill
                      current={block.hpCurrent}
                      max={block.hpMax}
                      className="chronicle-progress-fill"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Aumentar saúde"
                  disabled={block.hpCurrent >= block.hpMax}
                  onClick={() => adjust("hp", 1)}
                >
                  +
                </button>
              </div>
              <ThreatCombat block={block} name={name} secret={secret} />
              <div className="ai-favorites">
                <button type="button" onClick={() => start()}>
                  <Pencil size={14} /> Editar combate
                </button>
                {["minion", "standard"].includes(block.tier) && (
                  <button type="button" disabled={pending > 0} onClick={() => run(() => sendEnemyToInitiative(campaign, npc, 2))}>
                    Duplicar na iniciativa
                  </button>
                )}
              </div>
            </>
          ) : skills ? (
            <>
              <div className="ai-caption">
                <span>— Sem valor definido</span>
                <button type="button" onClick={() => start(true)}>
                  <Pencil size={14} /> Editar valores
                </button>
              </div>
              <ThreatSkills
                key={JSON.stringify(block.assimilationRatings)}
                ratings={block.assimilationRatings ?? {}}
                name={name}
                secret={secret}
              />
              {block.attributes && <p>{block.attributes}</p>}
              {block.exceptions && <p>{block.exceptions}</p>}
            </>
          ) : (
            archive && (
              <>
                <h4>
                  Arquivo biológico{" "}
                  <span>
                    {archive.cards.length} {archive.cards.length === 1 ? "carta" : "cartas"}
                  </span>
                </h4>
                <MutationStrips cards={archive.cards} />
                {archive.powers.map((p) => (
                  <div key={p} className="ai-equipment">
                    {p}
                  </div>
                ))}
                {!archive.cards.length && !archive.powers.length && <p>Sem mutações registradas.</p>}
                <button type="button" onClick={() => start()}>
                  <Pencil size={14} /> Editar combate
                </button>
              </>
            )
          )}
          {(combat || !block) && (
            <button
              type="button"
              onClick={() =>
                requestDiceRoll({
                  npcRoll: true,
                  characterName: name,
                  label: name + " · Teste livre",
                  secret,
                })
              }
            >
              <Dices size={16} />
              Teste livre
            </button>
          )}
        </>
      )}
    </fieldset>
  );
}
