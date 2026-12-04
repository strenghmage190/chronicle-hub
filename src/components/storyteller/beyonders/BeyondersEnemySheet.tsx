"use client";
import { getOsotArt } from "@/lib/systems/beyondersAssets";
import type { ReactNode } from "react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  actions,
  enemySequence,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";

const names: Record<string, string> = {
  forca: "Força",
  destreza: "Destreza",
  vigor: "Vigor",
  carisma: "Carisma",
  manipulacao: "Manipulação",
  autocontrole: "Autocontrole",
  percepcao: "Percepção",
  inteligencia: "Inteligência",
  raciocinio: "Raciocínio",
  espiritualidade: "Espiritualidade",
};
const label = (key: string) =>
  names[key.toLowerCase()] ??
  key.charAt(0).toLocaleUpperCase("pt-BR") + key.slice(1);

interface Props {
  enemy: Enemy;
  habitat?: string;
  onEdit?: () => void;
  onInitiative?: () => void;
  onPromote?: () => void;
  renderStressTest?: (e: Enemy) => ReactNode;
}
export function BeyondersEnemySheet({
  enemy: e,
  habitat,
  onEdit,
  onInitiative,
  onPromote,
  renderStressTest,
}: Props) {
  function roll(label: string, pool: number) {
    requestDiceRoll({
      label,
      characterName: e.name,
      npcRoll: true,
      beyondersPool: { d6: 0, d10: pool, d12: 0, sequence: enemySequence(e) },
    });
  }
  const skills = e.creatureSkills?.length
    ? e.creatureSkills
    : Object.entries(e.skills ?? {}).map(([name, points]) => ({
        name,
        points,
        attr: "",
      }));
  return (
    <article className="lotm-arena-scope space-y-4">
      <header
        className="lotm-cover"
        style={{
          backgroundImage: `linear-gradient(0deg,#100b19,transparent 145%),url("${e.imageUrl || getOsotArt(e.id)}")`,
        }}
      >
        <h3 className="font-display text-2xl">{e.name}</h3>
        <p>
          {[habitat, e.threatLevel, e.recommendedSequence]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>
      {e.description && <p className="italic">{e.description}</p>}
      <section className="space-y-3">
        <dl className="lotm-stat-grid">
          {Object.entries({
            PV: e.healthPoints,
            Defesa: e.defense,
            Absorção: e.absorption,
            Iniciativa: e.initiative,
            Deslocamento: e.movement,
          }).map(([k, v]) => (
            <div key={k} className="lotm-stat-shield">
              <dt>{k}</dt>
              <dd className="font-mono-num text-lg">{v}</dd>
            </div>
          ))}
        </dl>
        <h4>Atributos</h4>
        <div className="lotm-chip-row">
          {Object.entries(e.attributes).map(([k, v]) => (
            <span key={k} className="lotm-chip">
              {label(k)} <strong>{v}</strong>
            </span>
          ))}
        </div>
        <h4>Perícias</h4>
        <div className="lotm-chip-row">
          {skills.map((s, i) => (
            <button
              key={i}
              className="lotm-chip"
              onClick={() => roll(label(s.name), s.points)}
            >
              {label(s.name)} <strong>{s.points}d</strong>
            </button>
          ))}
        </div>
      </section>
      <div>
        <section className="space-y-3">
          <h4>Ataques</h4>
          {e.attacks.map((a, i) => (
            <div key={i} className="rounded-lg border border-white/15 p-3">
              <button
                className="btn-ghost"
                onClick={() => roll(a.name, a.dicePool)}
              >
                {a.name} · {a.dicePool} dados
              </button>
              <p>
                {[a.damage, a.range, a.qualities, a.notes]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ))}
          {actions.map((type) => {
            const list = e.abilities.filter((a) => a.actionType === type);
            return (
              list.length > 0 && (
                <div
                  key={type}
                  className="rounded-lg border border-white/15 p-3"
                >
                  <h4>{type}</h4>
                  {list.map((a, i) => (
                    <p key={i}>
                      <strong>{a.name}</strong> {a.description} {a.effects}
                    </p>
                  ))}
                </div>
              )
            );
          })}
          {e.vulnerabilities?.length ? (
            <p>Vulnerabilidades · {e.vulnerabilities.join(", ")}</p>
          ) : null}
          {e.weaknesses?.length ? (
            <p>Fraquezas · {e.weaknesses.join(", ")}</p>
          ) : null}
          {e.notes && <p className="whitespace-pre-line">{e.notes}</p>}
        </section>
      </div>
      <footer className="flex flex-wrap gap-2">
        {onEdit && <button onClick={onEdit}>Editar</button>}
        {onInitiative && (
          <button onClick={onInitiative}>Enviar para iniciativa</button>
        )}
        {onPromote && (
          <button onClick={onPromote}>Promover para NPC na Wiki</button>
        )}
        {renderStressTest?.(e)}
      </footer>
    </article>
  );
}
