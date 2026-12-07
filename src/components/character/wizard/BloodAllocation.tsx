import type { ReactNode } from "react";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { categories, type Category } from "./BloodRitual";

import { TotemEmblem } from "../../../../packages/beyonders-sheet/components/characterCreation/TotemEmblem";

export function completeOrder(order: Category[]) {
  return [
    ...order,
    ...categories.filter((category) => !order.includes(category)),
  ];
}
const ranks = ["I · Primária", "II · Secundária", "III · Terciária"];
const attrEmblems = {
  physical: "body",
  social: "masks",
  mental: "ether",
} as const;
const skillEmblems = {
  physical: "steel",
  social: "court",
  mental: "archive",
} as const;

export const pillarSlots = {
  attributes: [
    [4, 3, 2],
    [3, 3, 2],
    [2, 2, 1],
  ],
  balanced: [
    [3, 3, 2, 2, 1, 1],
    [3, 2, 2, 1, 1, 1],
    [2, 1, 1],
  ],
  specialist: [
    [4, 3, 2, 1],
    [3, 2, 1],
    [3, 2, 1],
  ],
  jack_of_all_trades: [
    [3, 2, 2, 2, 2, 1, 1],
    [2, 2, 2, 1, 1, 1, 1],
    [2, 1, 1, 1, 1],
  ],
};
type Trait<K> = { key: K; category: Category; label: string };
export function arrange<K extends string>(
  traits: readonly Trait<K>[],
  order: Category[],
  slots: number[][],
) {
  return Object.fromEntries(
    order.flatMap((cat, i) =>
      traits
        .filter((t) => t.category === cat)
        .map((t, j) => [t.key, slots[i][j] ?? 0]),
    ),
  ) as Record<K, number>;
}
export function BloodAllocation<K extends string>({
  traits,
  order,
  setOrder,
  slots,
  values,
  change,
  free,
  setFree,
  sealed,
  setSealed,
  skill = false,
  house = false,
  extra,
}: {
  traits: readonly Trait<K>[];
  order: Category[];
  setOrder: (o: Category[]) => void;
  slots: number[][];
  values: Record<K, number>;
  change: (v: Record<K, number>) => void;
  free: boolean;
  setFree: (v: boolean) => void;
  sealed: Category[];
  setSealed: (b: Category[]) => void;
  skill?: boolean;
  house?: boolean;
  extra?: (key: K) => ReactNode;
}) {
  const names = skill
    ? ["Destreinado", "Iniciado", "Proficiente", "Veterano", "Mestre"]
    : [
        "",
        "Fraco (Mortal debilitado)",
        "Médio (Padrão humano)",
        "Bom (Acima da média)",
        "Excepcional (Ápice humano)",
      ];
  const match = (group: readonly Trait<K>[], quota: number[]) =>
    [1, 2, 3, 4].every(
      (n) =>
        group.filter((t) => values[t.key] === n).length ===
        quota.filter((k) => k === n).length,
    );
  return (
    <section className="blood-ritual">
      <label>
        <input
          type="checkbox"
          checked={free}
          disabled={sealed.length > 0}
          onChange={(e) => setFree(e.target.checked)}
        />{" "}
        {skill ? "Distribuição livre entre colunas" : "Alocação livre V5"}
      </label>
      {!free && (
        <div className="v5-priorities">
          <div className="v5-priority-heading">
            <h3 aria-live="polite">
              {order.length === 3
                ? "Prioridades escolhidas"
                : order.length
                  ? "Escolha a prioridade secundária"
                  : "Escolha a prioridade primária"}
            </h3>
            {order.length > 0 && (
              <button
                type="button"
                className="codex-filter"
                disabled={sealed.length > 0}
                onClick={() => setOrder([])}
              >
                Reordenar
              </button>
            )}
          </div>
          <div className="v5-priority-cards">
            {categories.map((cat) => {
              const rank = order.indexOf(cat);
              return (
                <button
                  type="button"
                  key={cat}
                  data-rank={rank}
                  disabled={rank >= 0}
                  onClick={() => {
                    if (!order.length) return setOrder([cat]);
                    const next = completeOrder([order[0], cat]);
                    setOrder(next);
                    change(arrange(traits, next, slots));
                  }}
                >
                  <TotemEmblem
                    emblem={(skill ? skillEmblems : attrEmblems)[cat]}
                  />
                  <strong>{ATTRIBUTE_CATEGORY_LABELS[cat]}</strong>
                  <small>
                    {rank >= 0
                      ? ranks[rank]
                      : traits
                          .filter((t) => t.category === cat)
                          .slice(0, 3)
                          .map((t) => t.label)
                          .join(" · ")}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {(free || order.length === 3) && (
        <>
          <div className="blood-chips">
            <button
              type="button"
              disabled={sealed.length > 0}
              onClick={() =>
                change(arrange(traits, completeOrder(order), slots))
              }
            >
              Aplicar distribuição
            </button>
            {[4, 3, 2, 1]
              .filter((n) => slots.flat().includes(n))
              .map((n) => (
                <span key={n}>
                  Nível {n} ·{" "}
                  {slots.flat().filter((k) => k === n).length -
                    traits.filter((t) => values[t.key] === n).length}{" "}
                  restantes
                </span>
              ))}
          </div>
          <div className="blood-pillars">
            {(free ? categories : order).map((cat) => {
              const group = traits.filter((t) => t.category === cat);
              const quota = free ? slots.flat() : slots[order.indexOf(cat)];
              return (
                <fieldset key={cat}>
                  <legend>{ATTRIBUTE_CATEGORY_LABELS[cat]}</legend>
                  {!free && <p>{quota.join(" · ")}</p>}
                  {group.map((t) => (
                    <div key={t.key}>
                      <div className="v5-rating">
                        <span>
                          {t.label} <b>{values[t.key]}</b>
                        </span>
                        <div role="group" aria-label={t.label}>
                          {[1, 2, 3, 4, 5].map((level) => {
                            const n =
                              skill && level === values[t.key] ? 0 : level;
                            const allowed =
                              n === 0 || (house && free) || quota.includes(n);
                            return (
                              <button
                                type="button"
                                key={level}
                                disabled={sealed.includes(cat) || !allowed}
                                aria-label={t.label + " · " + n}
                                title={
                                  n + " · " + (names[n] ?? "Extraordinário")
                                }
                                aria-pressed={level <= values[t.key]}
                                onClick={() => {
                                  const next: Record<K, number> = {
                                    ...values,
                                    [t.key]: n,
                                  };
                                  const pool = free ? traits : group;
                                  const other = pool.find(
                                    (a) =>
                                      a.key !== t.key && values[a.key] === n,
                                  );
                                  if (
                                    !(free && house) &&
                                    n &&
                                    other &&
                                    pool.filter((a) => values[a.key] === n)
                                      .length >=
                                      quota.filter((v) => v === n).length
                                  )
                                    next[other.key] = values[t.key];
                                  change(next);
                                }}
                              >
                                <svg viewBox="0 0 20 24" aria-hidden="true">
                                  <path d="m10 1 8 11-8 11-8-11Z" />
                                  <path
                                    d="m10 2-3 10 3 10m-7-10h14"
                                    fill="none"
                                  />
                                </svg>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {extra?.(t.key)}
                    </div>
                  ))}
                  {!free && (
                    <button
                      type="button"
                      className="codex-filter"
                      aria-pressed={sealed.includes(cat)}
                      onClick={() => {
                        if (sealed.includes(cat))
                          return setSealed(sealed.filter((c) => c !== cat));
                        if (!match(group, quota)) {
                          const next = { ...values };
                          const assigned = arrange(traits, order, slots);
                          for (const t of group) next[t.key] = assigned[t.key];
                          change(next);
                        }
                        setSealed([...sealed, cat]);
                      }}
                    >
                      {sealed.includes(cat) ? "Reabrir pilar" : "Selar pilar"}
                    </button>
                  )}
                </fieldset>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
