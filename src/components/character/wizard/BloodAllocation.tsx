import type { ReactNode } from "react";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { categories, PriorityPillars, type Category } from "./BloodRitual";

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
        <PriorityPillars
          order={order}
          onChange={(o) => {
            setOrder(o);
            change(arrange(traits, o, slots));
          }}
          sealed={sealed}
          onSeal={(cat) => {
            if (sealed.includes(cat)) {
              setSealed(sealed.filter((c) => c !== cat));
              return;
            }
            const group = traits.filter((t) => t.category === cat);
            if (!match(group, slots[order.indexOf(cat)])) {
              const suggestion = arrange(traits, order, slots);
              const next = { ...values };
              for (const t of group) next[t.key] = suggestion[t.key];
              change(next);
            }
            setSealed([...sealed, cat]);
          }}
        />
      )}
      <div className="blood-chips">
        <button
          type="button"
          disabled={sealed.length > 0}
          onClick={() => change(arrange(traits, order, slots))}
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
        {categories.map((cat) => {
          const group = traits.filter((t) => t.category === cat);
          const quota = free ? slots.flat() : slots[order.indexOf(cat)];
          return (
            <fieldset key={cat}>
              <legend>{ATTRIBUTE_CATEGORY_LABELS[cat]}</legend>
              {!free && <p>{quota.join(" · ")}</p>}
              {group.map((t) => (
                <div key={t.key}>
                  <label>
                    {t.label}
                    <select
                      disabled={sealed.includes(cat)}
                      value={values[t.key]}
                      onChange={(e) => {
                        const n = Number(e.target.value);
                        const next: Record<K, number> = {
                          ...values,
                          [t.key]: n,
                        };
                        const pool = free ? traits : group;
                        const other = pool.find(
                          (a) => a.key !== t.key && values[a.key] === n,
                        );
                        if (
                          !(free && house) &&
                          n &&
                          other &&
                          pool.filter((a) => values[a.key] === n).length >=
                            quota.filter((v) => v === n).length
                        )
                          next[other.key] = values[t.key];
                        change(next);
                      }}
                    >
                      {[0, 1, 2, 3, 4, 5]
                        .filter(
                          (n) =>
                            values[t.key] === n ||
                            (house && free && (skill || n > 0)) ||
                            (n === 0 ? skill : quota.includes(n)),
                        )
                        .map((n) => (
                          <option key={n} value={n}>
                            {n} · {names[n] ?? "Extraordinário"}
                          </option>
                        ))}
                    </select>
                  </label>
                  {extra?.(t.key)}
                </div>
              ))}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
