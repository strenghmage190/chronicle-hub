import { useState } from "react";
import { safeUuid } from "@/lib/utils";
import type { AssimilacaoEquipmentItem as Item } from "@/lib/systems/assimilacao";
import { defaultUses, maxUses, grade, qualities, setGrade, size, uses } from "@/lib/systems/assimilacaoField";
import {
  artifacts,
  blankStrike,
  locations,
  locationOf,
  relocate,
  scarcity,
  storeItem,
  strikeOf,
  tagsOf,
  traits,
  type Location,
} from "@/lib/systems/assimilacaoGear";
import "./assim-gear.css";

export function GearEditor({
  items,
  destination,
  existing,
  save,
  close,
}: {
  items: Item[];
  destination: Location;
  existing?: Item;
  save: (i: Item) => void;
  close: () => void;
}) {
  const tabs = ["Meus itens", "Catálogo oficial", "Criar / Forjar"];
  const [tab, select] = useState(existing ? 2 : 0);
  const [query, search] = useState("");
  const [draft, update] = useState<Item>(() =>
    existing
      ? {
          ...existing,
          strike: strikeOf(existing),
          ...((size(existing) === 2 || existing.room) && {
            perfilArsenal: {
              ...existing.perfilArsenal,
              tags: [
                ...new Set([
                  ...tagsOf(existing),
                  ...(size(existing) === 2 ? ["Pesado"] : []),
                  ...(existing.room ? ["Espaçoso"] : []),
                ]),
              ],
            },
          }),
          category: existing.category ?? (strikeOf(existing) ? "Arma" : "Equipamento"),
        }
      : relocate(
          { id: safeUuid(), name: "", quality: "Intacto", notes: "", category: "Equipamento", uses: null },
          destination,
        ),
  );
  const set = (fields: Partial<Item>) => update({ ...draft, ...fields });
  const strike = draft.strike;
  const tags = tagsOf(draft);
  const fits = (i: Item) => storeItem(items, i) !== items;
  function toggle(tag: string) {
    const on = !tags.includes(tag);
    const next = on ? [...tags, tag] : tags.filter((t) => t !== tag);
    const changes: Partial<Item> = { perfilArsenal: { ...draft.perfilArsenal, tags: next } };
    if (tag === "Pesado" || tag === "Discreto")
      changes.size = next.includes("Discreto") ? 0 : next.includes("Pesado") ? 2 : 1;
    if (tag === "Espaçoso") changes.room = on ? 1 : 0;
    if (tag === "Ágil") changes.strike = { ...(strike ?? blankStrike), instinct: on ? "reacao" : "potencia" };
    if (on && (tag === "Explosivo" || tag === "Inflamável"))
      changes.strike = { ...(strike ?? blankStrike), count: tag === "Explosivo" ? 4 : 3, die: "d10" };
    if (defaultUses(tags) !== defaultUses(next)) {
      changes.uses = defaultUses(next);
      changes.maxUses = changes.uses ?? 6;
    }
    set(changes);
  }
  const list = (tab === 0 ? items.filter((i) => locationOf(i) !== destination) : artifacts).filter((i) =>
    i.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="ag-editor">
      <header>
        <h3>{existing ? "Editar item" : "Adicionar · " + locations[destination]}</h3>
        <button onClick={close}>Cancelar</button>
      </header>
      {!existing && (
        <nav aria-label="Equipamentos">
          {tabs.map((t, n) => (
            <button
              key={t}
              aria-pressed={tab === n}
              onClick={() => {
                select(n);
                search("");
              }}
            >
              {t}
            </button>
          ))}
        </nav>
      )}
      {tab !== 2 ? (
        <>
          <input
            type="search"
            aria-label="Buscar item"
            placeholder="Buscar item…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="ag-list chronicle-scroll">
            {!list.length && (
              <p>
                {query ? "Nenhum resultado." : "Nenhum item para mover. Escolha no catálogo ou crie um item."}
              </p>
            )}
            {list.map((i) => {
              const moved = relocate(
                i,
                tab === 1 && size(i) === 0
                  ? "discrete"
                  : tab === 1 && size(i) === 2 && destination === "discrete"
                    ? "bag"
                    : destination,
              );
              const stats = [
                tab === 0 ? locations[locationOf(i)] : "Escassez " + scarcity(i),
                ...tagsOf(i),
                "Qualidade " + grade(i),
                i.room && "×" + i.room,
                i.strike && i.strike.count + i.strike.die,
                uses(i) != null && uses(i) + " uso(s)",
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <button
                  key={i.id}
                  disabled={tab === 0 && !fits(moved)}
                  onClick={() => {
                    if (!tab) save(moved);
                    else {
                      update({ ...moved, id: draft.id });
                      select(2);
                    }
                  }}
                >
                  <span>
                    <b>{i.name}</b>
                    <small>{stats}</small>
                  </span>
                  <strong>{tab ? "Configurar" : fits(moved) ? "Mover" : "Sem espaço"}</strong>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (fits(draft) && draft.name.trim()) save({ ...draft, name: draft.name.trim() });
          }}
        >
          <div className="ag-fields">
            <label>
              Nome
              <input
                required
                maxLength={120}
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </label>
            <label>
              Categoria
              <select
                value={draft.category}
                onChange={(e) =>
                  set({
                    category: e.target.value as Item["category"],
                    strike: e.target.value === "Arma" ? (strike ?? blankStrike) : (strike ?? null),
                  })
                }
              >
                {["Arma", "Proteção", "Equipamento", "Consumível/Médico"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Local
              <select
                value={locationOf(draft)}
                onChange={(e) => update(relocate(draft, e.target.value as Location))}
              >
                {Object.entries(locations).map(([k, v]) => (
                  <option value={k} key={k} disabled={k === "discrete" && tags.includes("Pesado")}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Qualidade
              <select value={grade(draft)} onChange={(e) => update(setGrade(draft, +e.target.value))}>
                {qualities.map((q, n) => (
                  <option key={q} value={n}>
                    {n} · {q}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Usos restantes
              <input
                type="number"
                min={0}
                max={maxUses(draft)}
                placeholder="Sem contador"
                value={uses(draft) ?? ""}
                onChange={(e) => set({ uses: e.target.value === "" ? null : +e.target.value })}
              />
            </label>
            <label>
              Máximo de usos
              <input
                type="number"
                disabled={uses(draft) == null}
                required
                value={maxUses(draft)}
                min={1}
                max={99}
                onChange={(e) => set({ maxUses: +e.target.value })}
              />
            </label>
          </div>
          {draft.category !== "Arma" && (
            <label>
              <input
                type="checkbox"
                checked={!!strike}
                onChange={(e) => set({ strike: e.target.checked ? blankStrike : null })}
              />{" "}
              Causa dano
            </label>
          )}
          {strike && (
            <>
              <div className="ag-fields ag-strike">
                <label>
                  Instinto de ataque
                  <select
                    value={strike.instinct}
                    onChange={(e) =>
                      set({ strike: { ...strike, instinct: e.target.value as typeof strike.instinct } })
                    }
                  >
                    <option value="potencia">Potência</option>
                    <option value="reacao">Reação</option>
                    <option value="percepcao">Percepção</option>
                  </select>
                </label>
                <label>
                  Alcance
                  <select
                    value={strike.range}
                    onChange={(e) =>
                      set({ strike: { ...strike, range: e.target.value as typeof strike.range } })
                    }
                  >
                    {["Corpo a corpo", "Curto", "Distância"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Quantidade
                  <input
                    type="number"
                    required
                    min={1}
                    max={15}
                    value={strike.count}
                    onChange={(e) => set({ strike: { ...strike, count: +e.target.value } })}
                  />
                </label>
                <label>
                  Dano
                  <select
                    value={strike.die}
                    onChange={(e) => set({ strike: { ...strike, die: e.target.value as typeof strike.die } })}
                  >
                    <option>d10</option>
                    <option>d12</option>
                    <option value="fixo">Dano fixo</option>
                  </select>
                </label>
              </div>
              <small>Dano e alcance sugeridos. Ajuste conforme a mesa.</small>
            </>
          )}
          <h4>
            Características · Escassez {scarcity(draft)} · {size(draft)} espaço(s)
          </h4>
          <div className="ag-traits">
            {Object.entries(traits).map(([t, n]) => (
              <button
                key={t}
                type="button"
                aria-pressed={tags.includes(t)}
                disabled={
                  (t === "Pesado" && tags.includes("Discreto")) ||
                  (t === "Discreto" && tags.includes("Pesado"))
                }
                onClick={() => toggle(t)}
              >
                {t} {n > 0 ? "+" : ""}
                {n}
              </button>
            ))}
          </div>
          {(tags.includes("Espaçoso") || !!draft.room) && (
            <label>
              Espaçoso ×
              <input
                type="number"
                min={1}
                max={20}
                required
                value={draft.room ?? 1}
                onChange={(e) => set({ room: +e.target.value })}
              />
            </label>
          )}
          <label>
            Observações
            <textarea value={draft.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} />
          </label>
          {!fits(draft) && <p role="alert">Falta espaço. Troque o local ou libere uma vaga.</p>}
          <button className="af-primary" disabled={!fits(draft) || !draft.name.trim()}>
            {existing ? "Salvar item" : "Adicionar equipamento"}
          </button>
        </form>
      )}
    </div>
  );
}
