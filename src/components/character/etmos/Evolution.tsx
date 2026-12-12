"use client";
import { useState } from "react";
import { attributes, quotas, tracks, type Attribute, type Etmos } from "@/lib/systems/etmos";
import { labels, skillBonus, skills, vocabulary, trainingErrors } from "@/lib/systems/etmosLexicon";
import { Card, cap, repeatable } from "./Editor";
import { EtmosModal } from "./EtmosModal";

export const rewards = ["Partículas", "Atributo", "Habilidades"] as const;
type Reward = (typeof rewards)[number];
const categories = ["practice", "theory", "actions", "objects", "traits"] as const;
type Category = (typeof categories)[number];
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const rewardGroups = (title: Reward) =>
  title === "Atributo"
    ? []
    : categories.filter((k) =>
        title === "Habilidades" ? k === "practice" || k === "theory" : k !== "practice" && k !== "theory",
      );

export function applyReward(
  v: Etmos,
  start: Etmos,
  title: Reward,
  {
    attribute,
    selection = {},
    reserve = false,
  }: { attribute?: Attribute; selection?: Partial<Record<Category, string>>; reserve?: boolean },
): Etmos {
  const remove = start.bonuses.includes(title);
  const particles = title === "Partículas";
  const groups = rewardGroups(title);
  if (v.level !== start.level || v.level >= 6 || v.bonuses.includes(title) !== remove)
    throw Error("O ano ou bônus mudou. Reabra a evolução.");
  if (remove)
    return {
      ...v,
      bonuses: v.bonuses.filter((b) => b !== title),
      exchanged: v.exchanged.filter((x) => x !== v.level + "-" + title),
    };
  if (v.bonuses.length >= tracks.filter((k) => v[k] === 25).length)
    throw Error("Conclua outra categoria primeiro.");
  const next = { ...v, bonuses: [...v.bonuses, title] };
  if (reserve) return next;
  const q = quotas(next);
  if (attribute && title === "Atributo") {
    if (
      v[attribute] >= 6 ||
      v[attribute] !== start[attribute] ||
      attributes.reduce((n, k) => n + v[k], 0) >= q.points
    )
      throw Error("Confira os atributos na ficha antes de distribuir.");
    next[attribute]++;
  }
  for (const k of groups) {
    const term = selection[k];
    if (!term) continue;
    const owned = particles ? v[k] : skills(v);
    if (
      q[k] <= quotas(v)[k] ||
      v[k].length >= q[k] ||
      (owned.includes(term) &&
        (particles || !repeatable.includes(term) || owned.filter((s) => s === term).length >= cap(term)))
    )
      throw Error("Essa escolha não está disponível. Confira o bônus e as vagas.");
    next[k] = [...v[k], term];
  }
  const error = trainingErrors(next).find((e) => !trainingErrors(v).includes(e));
  if (error) throw Error(error + " Reserve o bônus e conclua na edição.");
  return next;
}

export function Evolution({
  d,
  title,
  busy,
  proezas,
  close,
  commit,
}: {
  d: Etmos;
  title: Reward;
  busy: boolean;
  proezas: boolean;
  close: () => void;
  commit: (apply: (v: Etmos) => Etmos) => void;
}) {
  const [start] = useState(d);
  const remove = start.bonuses.includes(title);
  const [attribute, pick] = useState<Attribute>();
  const groups = rewardGroups(title);
  const extended = { ...start, bonuses: [...start.bonuses, title] };
  const allowed = quotas(extended);
  const [group, tab] = useState<Category>(
    () => groups.find((k) => allowed[k] > quotas(start)[k]) || groups[0],
  );
  const [query, search] = useState("");
  const [selection, select] = useState<Partial<Record<Category, string>>>({});
  const particles = title === "Partículas";
  const terms =
    group === "practice" && proezas ? [...vocabulary.practice, "Proezas práticas"] : vocabulary[group];
  const choices = Object.values(selection).filter(Boolean);
  const total = attributes.reduce((n, k) => n + start[k], 0);
  const apply = (v: Etmos, reserve = false) =>
    applyReward(v, start, title, { attribute, selection, reserve });
  const ready = remove || !!attribute || !!choices.length;
  return (
    <EtmosModal
      open
      title={title}
      variant="evolucao"
      size={remove || title === "Atributo" ? "sm" : "lg"}
      onClose={close}
      footer={
        <>
          {!remove && (
            <button disabled={busy} onClick={() => commit((v) => apply(v, true))}>
              Reservar para editar
            </button>
          )}
          <button className="et-mark" disabled={busy || !ready} onClick={() => commit((v) => apply(v))}>
            {remove ? "Retirar bônus" : attribute ? "Selar +1 em " + attribute : "Selar evolução"}
          </button>
        </>
      }
    >
      <div className="et-studio">
        {remove ? (
          <p>
            Retirar o bônus de {title} e desfazer a troca por Rudimento, se houver? Os valores da ficha ficam
            disponíveis para ajuste em Editar ficha.
          </p>
        ) : title === "Atributo" ? (
          <>
            <p>Escolha onde aplicar o ponto deste ano.</p>
            <div className="ez-plates">
              {attributes.map((a) => (
                <button
                  key={a}
                  disabled={total >= allowed.points || start[a] >= 6}
                  aria-pressed={attribute === a}
                  onClick={() => pick(a)}
                >
                  {a}
                  <b>{start[a] >= 6 ? "6 · máx." : start[a] + " → " + (start[a] + 1)}</b>
                </button>
              ))}
            </div>
            {total >= allowed.points && (
              <p>O ponto já está distribuído. Reserve o bônus para manter os valores.</p>
            )}
          </>
        ) : (
          <>
            <p>
              Escolha uma opção por categoria liberada neste ano. Ajuste vagas restantes, especializações e
              trocas de Proezas na edição.
            </p>
            <div className="et-row">
              {groups.map((k) => (
                <button
                  key={k}
                  aria-pressed={group === k}
                  onClick={() => {
                    tab(k);
                    search("");
                  }}
                >
                  {labels[k]} · {start[k].length + Number(!!selection[k])}/{allowed[k]}
                </button>
              ))}
            </div>
            <label>
              Buscar {particles ? "por nome ou sílaba" : "habilidade"}
              <input
                className="input-dark"
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            {choices.length > 0 && <output>{choices.join(" · ")}</output>}
            {(allowed[group] <= quotas(start)[group] || start[group].length >= allowed[group]) && (
              <p>Sem vaga nova nesta categoria neste ano.</p>
            )}
            <div className={particles ? "ez-deck" : "ez-badges"}>
              {terms
                .filter((t) => fold(t).includes(fold(query)))
                .map((term) => {
                  const count = (particles ? start[group] : skills(start)).filter((t) => t === term).length;
                  const picked = selection[group] === term;
                  const next = { ...start, [group]: [...start[group], term] };
                  const locked =
                    allowed[group] <= quotas(start)[group] ||
                    start[group].length >= allowed[group] ||
                    (!!count && (particles || !repeatable.includes(term) || count >= cap(term)));
                  return (
                    <button
                      key={term}
                      disabled={locked}
                      aria-pressed={picked}
                      onClick={() => select({ ...selection, [group]: picked ? undefined : term })}
                    >
                      {particles && <Card term={term} />}
                      {term}{" "}
                      <small>
                        {!count
                          ? "Novo"
                          : locked
                            ? "Aprendido"
                            : skillBonus(start, term)
                              ? `+${skillBonus(start, term)} → +${skillBonus(next, term)}`
                              : `×${count} → ×${count + 1}`}
                      </small>
                    </button>
                  );
                })}
            </div>
          </>
        )}
      </div>
    </EtmosModal>
  );
}
