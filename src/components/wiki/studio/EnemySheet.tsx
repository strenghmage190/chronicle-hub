"use client";
import "./enemy-sheet.css";
import "./ordem-npc.css";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { scaleEnemy } from "@/lib/wiki/forgeDraft";
import { archetypes, etmosPools, setEtmosPool } from "@/lib/wiki/enemies";

import { removeThreatPower } from "@/lib/systems/infectedForge";
import { ThreatRatingFields } from "./ThreatRatingFields";
import { ResourceFill } from "@/components/ui/ResourceFill";
import { AssimilationThreatMutations } from "./AssimilationThreatMutations";
import { safeUuid } from "@/lib/utils";
import { useEffect, useState } from "react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import type { EnemyTier, NpcEnemyStatblock } from "@/lib/v5/types";
import {
  behaviorHint,
  elements,
  enemyPreset,
  enemyRoll,
  tiers,
  vdLevels,
  type EnemyTrack,
} from "@/lib/wiki/enemies";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  subscribeHomebrewItems,
  type StoredHomebrewItem,
} from "@/lib/firebase/homebrew";
import { useOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";

type Editor = {
  block: NpcEnemyStatblock;
  change: (b: NpcEnemyStatblock) => void;
};
export const enemyButton =
  "enemy-button min-h-9 max-sm:min-h-11 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-1.5 text-sm hover:border-[var(--accent)] disabled:opacity-50";
export function TierPicker({
  tier,
  change,
}: {
  tier: EnemyTier;
  change: (tier: EnemyTier) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Escala de perigo"
    >
      {(Object.keys(tiers) as EnemyTier[]).map((t) => (
        <button
          type="button"
          key={t}
          className={
            enemyButton +
            " aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent-soft)]"
          }
          aria-pressed={tier === t}
          onClick={() => change(t)}
        >
          {tier === t && <span aria-hidden>✓ </span>}{tiers[t]}
        </button>
      ))}
    </div>
  );
}
function NumberField({
  label,
  value,
  set,
  min = 0,
  max = 99999,
  original,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max?: number;
  original?: number;
}) {
  return (
    <div className="min-w-0">
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) =>
          set(Math.min(max, Math.max(min, Math.trunc(Number(e.target.value)))))
        }
      />
    </label>
    {original !== undefined && value !== original && (
      <button type="button" className="min-h-11 text-xs underline underline-offset-4"
        aria-label={`Restaurar ${label} para ${original}`} onClick={() => set(original)}>Restaurar {original}</button>
    )}
    </div>
  );
}
export function EnemyNumbers({
  block: b,
  change,
  compact = false,
}: Editor & { compact?: boolean }) {
  const base = enemyPreset(b.system, b.tier, b.archetype, b.vd, b.element);
  const vampire = b.system.startsWith("vtm"),
    ordem = b.system === "ordem_paranormal",
    assim = b.system === "assimilacao";
  const set = (patch: Partial<NpcEnemyStatblock>) => change({ ...b, ...patch });
  return (
    <div className="enemy-form enemy-numbers">
      {b.system === "etmos" && (Object.keys(etmosPools) as (keyof typeof etmosPools)[]).map(key => (
        <NumberField key={key} label={etmosPools[key]} value={b.standardPools[key]} original={base.standardPools[key]} max={99}
          set={n => change(setEtmosPool(b, key, n))} />
      ))}
      {b.system === "beyonders" && <NumberField label="Sequência" value={b.sequence ?? 9} original={9} max={9} set={sequence => set({ sequence })} />}
      {b.system === "generic" && !compact && (
        <NumberField
          label="Nível"
          min={1}
          value={b.level} original={base.level}
          set={(level) => set({ level })}
        />
      )}
      {ordem && (
        <>
          <label>
            Elemento <OrdemElementSymbol element={b.element} />
            <select
              value={b.element}
              onChange={(e) =>
                set({
                  element: e.target.value,
                  weaknesses: b.weaknesses !== base.weaknesses ? b.weaknesses : enemyPreset(
                    b.system,
                    b.tier,
                    b.archetype,
                    b.vd,
                    e.target.value,
                  ).weaknesses,
                })
              }
            >
              <option value="">Escolher</option>
              {elements.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </label>
          <label>
            VD
            <select
              value={b.vd}
              onChange={(e) => {
                change(scaleEnemy(b, b.tier, b.archetype, Number(e.target.value)));
              }}
            >
              {[...new Set([...vdLevels, b.vd])]
                .sort((a, c) => a - c)
                .map((n) => (
                  <option key={n}>{n}</option>
                ))}
            </select>
          </label>
        </>
      )}
      <NumberField
        label={vampire || b.system === "beyonders" ? "Vitalidade" : assim ? "Saúde" : b.system === "etmos" ? "Limite de Ferimentos" : "PV máximo"}
        min={1}
        value={b.hpMax} original={base.hpMax}
        set={(n) => {
          const agr = Math.min(b.hpAggravated, n),
            sup = Math.min(b.hpSuperficial, n - agr);
          set({
            hpMax: n,
            hpAggravated: agr,
            hpSuperficial: sup,
            hpCurrent: vampire
              ? n - agr - sup
              : Math.max(0, n - (b.hpMax - b.hpCurrent)),
          });
        }}
      />
      {vampire ? (
        <>
          <NumberField
            label="Força de vontade"
            value={b.willpowerMax} original={base.willpowerMax}
            set={(n) =>
              set({
                willpowerMax: n,
                willpowerCurrent: Math.max(
                  0,
                  n - (b.willpowerMax - b.willpowerCurrent),
                ),
              })
            }
          />
          {(compact
            ? (["physical"] as const)
            : (["physical", "social", "mental"] as const)
          ).map((k) => (
            <NumberField
              key={k}
              label={
                {
                  physical: "Parada física",
                  social: "Parada social",
                  mental: "Parada mental",
                }[k]
              }
              min={1}
              max={99}
              value={b.standardPools[k]} original={base.standardPools[k]}
              set={(n) =>
                set({
                  standardPools: { ...b.standardPools, [k]: n },
                  ...(compact
                    ? {
                        attacks: b.attacks.map((a) => ({
                          ...a,
                          poolOrFormula: String(n),
                        })),
                      }
                    : {}),
                })
              }
            />
          ))}
        </>
      ) : assim ? (
        <>
          <NumberField
            label="Pressão"
            value={b.pressure} original={base.pressure}
            set={(n) => set({ pressure: n })}
          />
          {b.attacks[0] && (
            <label>
              Parada d6 / d10 / d12
              <input
                value={b.attacks[0].poolOrFormula}
                onChange={(e) =>
                  set({
                    attacks: b.attacks.map((a, i) =>
                      i === 0 ? { ...a, poolOrFormula: e.target.value } : a,
                    ),
                  })
                }
              />
            </label>
          )}
        </>
      ) : (
        <NumberField
          label="Defesa"
          value={b.defense} original={base.defense}
          set={(n) => set({ defense: n })}
        />
      )}
    </div>
  );
}
export function validateEnemy(b: NpcEnemyStatblock) {
  for (const a of b.attacks) {
    if (!a.name.trim()) return "Dê um nome a cada ataque.";
    if (
      !enemyRoll(b.system, "", a.name, a.poolOrFormula) ||
      (a.damageFormula &&
        !enemyRoll(b.system, "", a.name, a.damageFormula, true))
    )
      return "Confira a parada ou a fórmula de dano de " + a.name + ".";
  }
  return "";
}
export function EnemyActions({
  block: b,
  change,
  campaign,
}: Editor & { campaign: string }) {
  const [homebrew, setHomebrew] = useState<StoredHomebrewItem[]>([]);
  const [catalogError, setCatalogError] = useState("");
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeHomebrewItems(campaign, setHomebrew, setCatalogError, true);
  }, [campaign]);
  const set = (patch: Partial<NpcEnemyStatblock>) => change({ ...b, ...patch });
  const officialItems = useOfficialCompendiumItems(b.system, true);
  const powers = [
    ...new Set(
      [...officialItems, ...homebrew]
        .filter(
          (i) =>
            i.sistema === b.system &&
            /disciplina|poder|ritual|habilidade|muta|assimila|talento|magia/i.test(
              i.categoria,
            ),
        )
        .map((i) => i.nome),
    ),
  ];
  const suggestions = archetypes[b.system].flatMap(archetype =>
    enemyPreset(b.system,b.tier,archetype,b.vd,b.element).attacks
  ).filter((attack,i,all) => all.findIndex(a => a.name === attack.name) === i &&
    !b.attacks.some(a => a.name === attack.name));
  const text = (
    key:
      | "armor"
      | "exceptions"
      | "attributes"
      | "disturbingPresence"
      | "resistances"
      | "immunities"
      | "fearEnigma"
      | "weaknesses"
      | "tactics",
    label: string,
  ) => (
    <label key={key}>
      {label}
      <input
        value={b[key]}
        maxLength={800}
        placeholder={
          key === "tactics"
            ? behaviorHint(b.archetype)
            : key === "weaknesses"
              ? "Que condição torna o inimigo vulnerável?"
              : undefined
        }
        onChange={(e) => set({ [key]: e.target.value })}
      />
    </label>
  );
  return (
    <div className="enemy-form @container/enemy space-y-4">
      {b.system === "assimilacao" && <details>
        <summary className="cursor-pointer py-2">Instintos e perícias</summary>
        <ThreatRatingFields ratings={b.assimilationRatings} change={assimilationRatings=>set({assimilationRatings})}/>
      </details>}
      <div className="grid gap-3 @min-[26rem]/enemy:grid-cols-2">
        {b.system === "beyonders" && <>
          {text("attributes", "Atributos")}
          {text("armor", "Armadura e absorção")}
        </>}
        {b.system.startsWith("vtm") && (
          <>
            {text("armor", "Armadura")}
            {text("exceptions", "Exceções às paradas")}
          </>
        )}
        {b.system === "ordem_paranormal" && (
          <>
            {text("attributes", "Atributos")}
            {text(
              "disturbingPresence",
              "Presença perturbadora · DT e dano SAN",
            )}
            {text("resistances", "Resistências")}
            {text("immunities", "Imunidades")}
            {text("fearEnigma", "Enigma de Medo")}
          </>
        )}
        {text(
          "tactics",
          b.system === "assimilacao" ? "Comportamento" : "Táticas",
        )}
        {text("weaknesses", "Fraquezas")}
      </div>
      <label>
        {b.system === "assimilacao"
          ? "Mutações"
          : b.system.startsWith("vtm")
            ? "Disciplinas e poderes"
            : "Poderes e habilidades"}
        <select
          value=""
          onChange={(e) => {
            if (e.target.value)
              set({
                disciplinesOrPowers: [...b.disciplinesOrPowers, e.target.value],
              });
          }}
        >
          <option value="">Adicionar do compêndio ou homebrew</option>
          {powers
            .filter((p) => !b.disciplinesOrPowers.includes(p))
            .map((p) => (
              <option key={p}>{p}</option>
            ))}
        </select>
      </label>
      {!isFirebaseConfigured && <small role="status">Catálogo da campanha indisponível. Apenas conteúdo local.</small>}
      {catalogError && <small role="alert">{catalogError}</small>}
      {b.system === "assimilacao" && (
        <button
          type="button"
          className={enemyButton}
          onClick={() => {
            const choices = powers.filter(
              (p) => !b.disciplinesOrPowers.includes(p),
            );
            const picks: string[] = [];
            const count = Math.min(
              choices.length,
              1 + Math.floor(Math.random() * 3),
            );
            while (picks.length < count)
              picks.push(
                ...choices.splice(
                  Math.floor(Math.random() * choices.length),
                  1,
                ),
              );
            set({ disciplinesOrPowers: [...b.disciplinesOrPowers, ...picks] });
          }}
        >
          Sortear mutações
        </button>
      )}
      <div className="flex flex-wrap gap-2">
        {b.disciplinesOrPowers.map((p) => (
          <button
            type="button"
            className={enemyButton}
            key={p}
            onClick={() =>
              set(b.system === "assimilacao" ? removeThreatPower(b, p) : {
                disciplinesOrPowers: b.disciplinesOrPowers.filter(v => v !== p),
              })
            }
          >
            {p} ×
          </button>
        ))}
      </div>
      {suggestions.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer content-center">Sugestões de ações ({suggestions.length})</summary>
          <div className="flex flex-wrap gap-2">
            {suggestions.map(a => (
              <button type="button" key={a.name} className={enemyButton} disabled={b.attacks.length >= 40}
                onClick={() => set({ attacks: [...b.attacks, {...a, id:safeUuid()}] })}>
                + {a.name} · <span className="font-mono-num">{a.poolOrFormula}</span>
              </button>
            ))}
          </div>
        </details>
      )}
      {b.attacks.map((a, i) => (
        <fieldset
          key={a.id}
          className="grid gap-2 rounded-xl border border-[var(--border)] p-3 @min-[26rem]/enemy:grid-cols-2"
        >
          <legend>Ação {i + 1}</legend>
          {(["name", "poolOrFormula", "damageFormula", "notes"] as const).map(
            (k) => (
              <label key={k}>
                {
                  {
                    name: "Ataque",
                    poolOrFormula: "Parada / Fórmula",
                    damageFormula: "Dano",
                    notes: "Efeito",
                  }[k]
                }
                <input
                  maxLength={180}
                  value={a[k]}
                  onChange={(e) =>
                    set({
                      attacks: b.attacks.map((old) =>
                        old.id === a.id ? { ...old, [k]: e.target.value } : old,
                      ),
                    })
                  }
                />
              </label>
            ),
          )}
          <button
            type="button"
            className={enemyButton}
            onClick={() =>
              set({ attacks: b.attacks.filter((old) => old.id !== a.id) })
            }
          >
            Remover ação
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className={enemyButton}
        disabled={b.attacks.length >= 40}
        onClick={() =>
          set({
            attacks: [
              ...b.attacks,
              {
                ...enemyPreset(b.system, b.tier, b.archetype,b.vd,b.element).attacks[0],
                name: "",
                id: safeUuid(),
              },
            ],
          })
        }
      >
        + Ação
      </button>
      {(b.system === "generic"||b.system==="etmos") && (
        <div className="space-y-2">
          {b.resources.map((r, i) => (
            <div className="grid grid-cols-2 gap-2 @min-[26rem]/enemy:grid-cols-3" key={i}>
              <label className="col-span-full @min-[26rem]/enemy:col-span-1">
                Recurso
                <input
                  value={r.name}
                  onChange={(e) =>
                    set({
                      resources: b.resources.map((v, j) =>
                        j === i ? { ...v, name: e.target.value } : v,
                      ),
                    })
                  }
                />
              </label>
              <NumberField
                label="Atual"
                max={r.max}
                value={r.current}
                set={(n) =>
                  set({
                    resources: b.resources.map((v, j) =>
                      j === i ? { ...v, current: n } : v,
                    ),
                  })
                }
              />
              <NumberField
                label="Máximo"
                value={r.max}
                set={(n) =>
                  set({
                    resources: b.resources.map((v, j) =>
                      j === i
                        ? { ...v, max: n, current: Math.min(v.current, n) }
                        : v,
                    ),
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            className={enemyButton}
            onClick={() =>
              set({
                resources: [...b.resources, { name: "", current: 1, max: 1 }],
              })
            }
          >
            + Recurso
          </button>
        </div>
      )}
    </div>
  );
}
export function EnemyCard({
  block: b,
  name,
  adjust,
  live = false,
}: {
  block: NpcEnemyStatblock;
  name: string;
  adjust?: (track: EnemyTrack, delta: number) => void;
  live?: boolean;
}) {
  const [secret, setSecret] = useState(true);
  const ordem = b.system === "ordem_paranormal";
  const vampire = b.system.startsWith("vtm");
  const roll = (label: string, formula: string, damage = false) => {
    const req = enemyRoll(b.system, name, label, formula, damage, b.sequence);
    if (req) requestDiceRoll({ ...req, secret });
  };
  const track = (
    label: string,
    key: EnemyTrack,
    value: string,
    deltas: number[],
    bar?: { current: number; max: number },
  ) => (
    <div className="enemy-track">
      <div className="enemy-track-head">
        <div className="enemy-track-label">
          <strong>{label}</strong>
          <span>{value}</span>
        </div>
        {adjust && deltas.length > 0 && (
          <div className="enemy-stepper" role="group" aria-label={`Ajustar ${label}`}>
            {deltas.map((n) => (
              <button
                type="button"
                key={n}
                aria-label={`${label} ${n > 0 ? "+" : ""}${n}`}
                onClick={() => adjust(key, n)}
              >
                {n > 0 ? "+" : ""}
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
      {bar && (
        <div
          role="progressbar"
          aria-label="Saúde restante"
          aria-valuenow={bar.current}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, bar.max)}
          className="chronicle-progress"
        >
          <ResourceFill current={bar.current} max={bar.max} className="chronicle-progress-fill" />
        </div>
      )}
    </div>
  );
  const facts = Object.entries({
    Armadura: b.armor,
    Exceções: b.exceptions,
    Atributos: b.attributes,
    "Presença perturbadora": b.disturbingPresence,
    Resistências: b.resistances,
    Imunidades: b.immunities,
    "Enigma de Medo": b.fearEnigma,
    Táticas: b.tactics,
    Fraquezas: b.weaknesses,
  }).filter(([, v]) => v);
  const visiblePowers = b.disciplinesOrPowers.filter(
    (power) => !b.assimilationMutations?.some((mutation) => mutation.name === power),
  );
  return (
    <article className="enemy-card" data-injury={ordem
      ? b.hpCurrent <= 0 ? "down" : b.hpCurrent <= b.hpMax / 2 ? "hurt" : "healthy"
      : undefined}>
      <header className="enemy-card-head">
        {ordem && <ShieldSeal name="ameaca" />}
        <div className="min-w-0">
          <h3 className="font-display">{name || "Nova ameaça"}</h3>
          <div className="enemy-card-sub">
            <span className="enemy-tier-badge">{tiers[b.tier]}</span>
            {b.archetype && <span>{b.archetype}</span>}
            {b.system === "ordem_paranormal" && b.hpCurrent <= b.hpMax / 2 && (
              <span className="enemy-tier-badge">Machucado</span>
            )}
          </div>
        </div>
        {live && (
          <label className="enemy-secret-toggle">
            <input
              type="checkbox"
              checked={secret}
              onChange={(e) => setSecret(e.target.checked)}
            />
            Rolagem secreta
          </label>
        )}
      </header>
      {track(
        vampire || b.system === "beyonders" ? "Vitalidade" : b.system === "assimilacao" ? "Saúde" : b.system === "etmos" ? "Ferimentos disponíveis" : "PV",
        "hp",
        b.hpCurrent + "/" + b.hpMax,
        vampire ? [] : b.system === "assimilacao" ? [-1, 1] : [-5, -1, 1, 5],
        { current: b.hpCurrent, max: b.hpMax },
      )}
      {vampire && (
        <div className="enemy-damage">
          {track("Superficial", "sup", String(b.hpSuperficial), [-1, 1])}
          {track("Agravado", "agr", String(b.hpAggravated), [-1, 1])}
          {track(
            "FdV",
            "willpower",
            b.willpowerCurrent + "/" + b.willpowerMax,
            [-1, 1],
          )}
        </div>
      )}
      {(b.system === "ordem_paranormal" || b.system === "generic" || b.system === "beyonders" || b.system === "assimilacao") && (
        <div className="enemy-stat-strip">
          {b.system === "ordem_paranormal" && (
            <>
              <div className="enemy-stat">
                <span className="enemy-stat-label">Elemento</span>
                <span className="enemy-stat-value">
                  <OrdemElementSymbol element={b.element} /> {b.element || "Nenhum"}
                </span>
              </div>
              <div className="enemy-stat">
                <span className="enemy-stat-label">VD</span>
                <span className="enemy-stat-value">{b.vd}</span>
              </div>
            </>
          )}
          {(b.system === "ordem_paranormal" || b.system === "generic" || b.system === "beyonders") && (
            <div className="enemy-stat">
              <span className="enemy-stat-label">Defesa</span>
              <span className="enemy-stat-value">{b.defense}</span>
            </div>
          )}
          {b.system === "generic" && (
            <div className="enemy-stat">
              <span className="enemy-stat-label">Nível</span>
              <span className="enemy-stat-value">{b.level}</span>
            </div>
          )}
          {b.system === "beyonders" && (
            <div className="enemy-stat">
              <span className="enemy-stat-label">Sequência</span>
              <span className="enemy-stat-value">{b.sequence ?? 9}</span>
            </div>
          )}
          {b.system === "assimilacao" && (
            <div className="enemy-stat">
              <span className="enemy-stat-label">Pressão</span>
              <span className="enemy-stat-value">{b.pressure}</span>
            </div>
          )}
        </div>
      )}
      {vampire && (
        <div className="grid grid-cols-3 gap-1 [&>button]:px-1 [&>button]:text-xs">
          {(["physical", "social", "mental"] as const).map((k) => {
            const label = {
              physical: "Física",
              social: "Social",
              mental: "Mental",
            }[k];
            return (
              <button
                type="button"
                key={k}
                disabled={!live}
                className={enemyButton}
                onClick={() => roll(label, String(b.standardPools[k]))}
              >
                {label} · {b.standardPools[k]}
              </button>
            );
          })}
        </div>
      )}
      {facts.length > 0 && (
        <dl className="enemy-facts">
          {facts.map(([label, value]) => (
            <div className="enemy-fact" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {b.assimilationMutations && <AssimilationThreatMutations mutations={b.assimilationMutations} />}
      {visiblePowers.length > 0 && (
        <div className="enemy-chips">
          {visiblePowers.map((p) => (
            <span className="enemy-chip" key={p}>
              {vampire && (
                <WodSymbol src={getDisciplineSymbolSrc(p)} className="size-4" />
              )}
              {p}
            </span>
          ))}
        </div>
      )}
      {b.resources.map((r, i) => (
        <div key={i} className="grid gap-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">{r.name} · {r.current}/{r.max}</span>
          <div
            role="progressbar"
            aria-label={r.name || "Recurso"}
            aria-valuenow={r.current}
            aria-valuemin={0}
            aria-valuemax={Math.max(1, r.max)}
            className="chronicle-progress"
          >
            <ResourceFill current={r.current} max={r.max} className="chronicle-progress-fill" />
          </div>
        </div>
      ))}
      {b.attacks.length > 0 && (
        <div className="enemy-attacks">
          {b.attacks.map((a) => (
            <div className="enemy-attack" key={a.id}>
              <div className="enemy-attack-head">
                <strong>{a.name}</strong>
                <div className="enemy-attack-actions">
                  <button
                    type="button"
                    disabled={!live}
                    className={live ? "btn-accent min-h-9 px-3 py-1.5 text-xs font-semibold" : enemyButton}
                    onClick={() => roll(a.name, a.poolOrFormula)}
                  >
                    {ordem && <ShieldSeal name="combate" />} Ataque · {a.poolOrFormula}
                  </button>
                  {a.damageFormula && (
                    <button
                      type="button"
                      disabled={!live}
                      className={enemyButton}
                      onClick={() => roll(a.name + " · Dano", a.damageFormula, true)}
                    >
                      {ordem && <ShieldSeal name="rolagem" />} Dano · {a.damageFormula}
                    </button>
                  )}
                </div>
              </div>
              {a.notes && <small>{a.notes}</small>}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
