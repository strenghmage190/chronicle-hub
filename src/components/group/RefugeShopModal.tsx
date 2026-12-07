"use client";

import { useRef, useState } from "react";
import {
  CheckCheck,
  Hammer,
  Search,
  ShieldCheck,
  Plus,
  Minus,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { GroupEmblem } from "@/components/rpg/GroupEmblems";
import {
  ASSIMILACAO_BUILDING_CATALOG,
  BUILDING_CATEGORIES,
  BUILDING_TERMS,
  REFUGIO_RESERVE_TYPE_META,
  calculateRefugioSpentPoints,
  refugePrice,
  type AssimilacaoGroupData,
  type RefugeBlueprint,
  type RefugePayment,
  type RefugioBuildingCategory,
} from "@/lib/systems/groupSheet";

export type BuyRefugeBuilding = (
  plan: RefugeBlueprint,
  payment: RefugePayment,
  completed: boolean,
  steps: number,
) => Promise<boolean>;
const motifs = {
  defesa: "defense",
  recursos: "reserves",
  infraestrutura: "haven",
  social: "morale",
  especial: "mobility",
} as const;

export function RefugeBalance({
  data,
  onBudget,
}: {
  data: AssimilacaoGroupData;
  onBudget?: (delta: number) => void;
}) {
  return (
    <div className="refuge-balance">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="font-display text-xl">
          {data.creationPointsTotal - calculateRefugioSpentPoints(data)} pts
          disponíveis
        </strong>
        <span className="text-xs">de {data.creationPointsTotal}</span>
        {onBudget && (
          <>
            <button
              aria-label="Diminuir orçamento"
              disabled={data.creationPointsTotal <= 0}
              onClick={() => onBudget(-1)}
            >
              <Minus />
            </button>
            <button
              aria-label="Aumentar orçamento"
              disabled={data.creationPointsTotal >= 200}
              onClick={() => onBudget(1)}
            >
              <Plus />
            </button>
          </>
        )}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
          <li key={key}>
            {label} <b>{data.reserveBreakdown[key]}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RefugeShopModal({
  open,
  onClose,
  data,
  isStoryteller,
  buy,
  onBudget,
}: {
  open: boolean;
  onClose: () => void;
  data: AssimilacaoGroupData;
  isStoryteller: boolean;
  buy: BuyRefugeBuilding;
  onBudget?: (delta: number) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<RefugioBuildingCategory | "">("");
  const [pending, setPending] = useState(false);
  const buying = useRef(false);
  const [payments, setPayments] = useState<Record<string, RefugePayment>>({});
  async function purchase(
    plan: RefugeBlueprint,
    payment: RefugePayment,
    completed = false,
  ) {
    if (buying.current) return;
    buying.current = true;
    setPending(true);
    try {
      if (await buy(plan, payment, completed, 3)) onClose();
    } finally {
      buying.current = false;
      setPending(false);
    }
  }
  const plans = ASSIMILACAO_BUILDING_CATALOG.filter(
    (plan) =>
      (!category || plan.category === category) &&
      plan.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catálogo de construções"
      maxWidthClass="rpg-panel max-w-4xl"
    >
      <RefugeBalance data={data} onBudget={onBudget} />
      <label className="my-4 flex items-center gap-2">
        <Search size={16} />
        <input
          aria-label="Buscar construção"
          placeholder="Buscar construção"
          className="min-w-0 flex-1 rounded border border-[var(--border)] p-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <div className="mb-4 flex flex-wrap gap-1">
        <button
          className="codex-filter"
          aria-pressed={!category}
          onClick={() => setCategory("")}
        >
          Todas
        </button>
        {Object.entries(BUILDING_CATEGORIES).map(([key, label]) => (
          <button
            key={key}
            className="codex-filter"
            aria-pressed={category === key}
            onClick={() => setCategory(key as RefugioBuildingCategory)}
          >
            <GroupEmblem kind={motifs[key as RefugioBuildingCategory]} />
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => {
          const points = refugePrice(data, plan, "points");
          const supplies = refugePrice(data, plan, "supplies");
          const payment =
            payments[plan.name] ??
            (points.missing && !supplies.missing ? "supplies" : "points");
          const price = payment === "points" ? points : supplies;
          return (
            <article
              key={plan.name}
              className="refuge-blueprint space-y-3 rounded border border-[var(--border)] p-4"
            >
              <div className="flex items-center gap-2">
                <GroupEmblem kind={motifs[plan.category]} />
                <div>
                  <small>{BUILDING_CATEGORIES[plan.category]} · 3 etapas</small>
                  <h3 className="font-display text-xl">{plan.name}</h3>
                </div>
              </div>
              <p className="text-sm">{plan.effect}</p>
              <span className="codex-tag">
                {BUILDING_TERMS[plan.name].benefit}
              </span>
              <fieldset className="flex flex-wrap gap-1">
                <legend className="mb-1 text-xs">Pagar com</legend>
                {(["points", "supplies"] as const).map((method) => (
                  <button
                    key={method}
                    aria-pressed={payment === method}
                    className="codex-filter"
                    onClick={() =>
                      setPayments((prev) => ({ ...prev, [plan.name]: method }))
                    }
                  >
                    {method === "points" ? `Pontos · ${points.label}` : `Suprimentos · ${supplies.label}`}
                  </button>
                ))}
              </fieldset>
              {price.missing && (
                <p className="text-sm text-amber-200">{price.missing}</p>
              )}
              <div className="codex-actions">
                <button
                  disabled={pending || !!price.missing}
                  onClick={() => purchase(plan, payment)}
                >
                  <Hammer />
                  Comprar e iniciar obra
                </button>
                {isStoryteller && price.missing && (
                  <button
                    disabled={pending}
                    onClick={() => purchase(plan, "grant")}
                  >
                    <ShieldCheck />
                    Liberar como Mestre
                  </button>
                )}
                {isStoryteller && (
                  <button
                    disabled={pending || !!price.missing}
                    onClick={() => purchase(plan, payment, true)}
                  >
                    <CheckCheck />
                    Adicionar já concluída
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {!plans.length && <p>Nenhuma construção encontrada.</p>}
    </Modal>
  );
}
