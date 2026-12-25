import { useState, useEffect, useRef, useLayoutEffect, type ReactNode } from "react";
import { FieldPocket } from "../live/AssimilationInspector";
import Link from "next/link";
import { ChevronDown, GripVertical, Dices } from "lucide-react";
import { normalizeAssimilacaoData, type AssimilacaoSheetData as Sheet } from "@/lib/systems/assimilacao";
import { clarity, damage } from "@/lib/systems/assimilacaoField";
import { score } from "@/lib/systems/assimilacaoConflict";
import type { CharacterData } from "@/lib/v5/types";
import { livingStage, Mycelium } from "../character/AssimFieldTheme";
import { VitalSigns } from "../character/VitalSigns";
import { Partitura } from "./Partitura";
import { FieldGuide, Territory, regionDefaults } from "./AssimFieldTools";
import "./assim-desk.css";
type Edit = (id: string, fn: (d: Sheet) => Sheet) => void;
function Survivor({ char, cid, edit }: { char: CharacterData; cid: string; edit: Edit }) {
  const d = normalizeAssimilacaoData(char.systemData),
    [xp, set] = useState(1),
    [mutation, choose] = useState(""),
    [expanded, expand] = useState(false);
  const active = d.purposes.filter((p) => p.state === "ativo" && p.text.trim());
  return (
    <div className="as-survivor" data-depth={livingStage(d.assimilationLevel)}>
      <div className="as-row">
        <Mycelium level={d.assimilationLevel} />
        {char.avatarUrl && <img alt="" src={char.avatarUrl} />}
        <Link href={"/c/" + cid + "/characters/" + char.id}>{char.name} ↗</Link>
        {!d.determinationPoints && <strong className="as-alert">Suscetível</strong>}
      </div>
      <VitalSigns data={d} />
      <div className="as-row as-quick">
        <div className="as-quick-group">
          <button onClick={() => edit(char.id, (x) => damage(x, x.healthDamage + 1))}>+ Dano</button>
          <button
            disabled={!d.determinationPoints}
            onClick={() =>
              edit(char.id, (x) => ({ ...x, determinationPoints: Math.max(0, x.determinationPoints - 1) }))
            }
          >
            −1 Det.
          </button>
        </div>
        <div className="as-quick-group">
          <select aria-label={"XP para " + char.name} value={xp} onChange={(e) => set(+e.target.value)}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <button onClick={() => edit(char.id, (x) => ({ ...x, xpDisponivel: x.xpDisponivel + xp }))}>
            + XP
          </button>
          <button aria-label="Clareza de Propósito" aria-expanded={expanded} onClick={() => expand(!expanded)}>
            ✦ Clareza
          </button>
        </div>
      </div>
      <FieldPocket char={char} data={d}/>
      <div className="as-page" hidden={!expanded}>
        {!active.length ? (
          <p>Sem propósito ativo.</p>
        ) : (
          <>
            <select aria-label="Efeito da clareza" value={mutation} onChange={(e) => choose(e.target.value)}>
              <option value="">Recuperar nível de Determinação</option>
              {d.mutations
                .filter((m) => m.category === "inoportuna" && m.pressures > 0)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    Neutralizar · {m.name}
                  </option>
                ))}
            </select>
            {active.map((p) => (
              <button
                key={p.id}
                disabled={clarity(d, p.id, mutation) === d}
                onClick={() => {
                  if (confirm("Concluir este propósito?")) {
                    edit(char.id, (x) => clarity(x, p.id, mutation));
                    choose("");
                  }
                }}
              >
                {p.text}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
const titles = ["Partitura de conflito", "Sobreviventes na mesa", "Refúgio e região", "Baralho e oráculos"];
function initial(count: number) {
  return {
    order: [0, 1, 2, 3],
    folded: [] as number[],
    scene: score(0, count),
    conflict: false,
    extra: 0,
    effects: true,
    region: { biome: "", values: regionDefaults },
  };
}
type State = ReturnType<typeof initial>;
export default function AssimDesk({
  cid,
  uid,
  characters,
  edit,
  tray,
}: {
  cid: string;
  uid: string;
  characters: CharacterData[];
  edit: Edit;
  tray: () => void;
}) {
  const chars = characters.filter(
    (c) => !c.assimilationMemorialAt && (!c.system || c.system === "assimilacao"),
  );
  const key = JSON.stringify(["assim-desk-v1", uid, cid]);
  const [data, update] = useState<State>(() => {
    try {
      const draft = sessionStorage.getItem(key);
      if (draft) return JSON.parse(draft);
    } catch {}
    return initial(chars.length);
  });
  const [error, fail] = useState(false);
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(data));
    } catch {
      fail(true);
    }
  }, [key, data]);
  const patch = (p: Partial<State>) => update((x) => ({ ...x, ...p }));
  const grid = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<Element, DOMRect>());
  useLayoutEffect(() => {
    const shifts = Array.from(previous.current, ([section, from]) => {
      const to = section.getBoundingClientRect();
      return { section, dx: from.left - to.left, dy: from.top - to.top };
    });
    previous.current.clear();
    for (const {section, dx, dy} of shifts) {
      if (dx || dy) section.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }],
        { duration: 250, easing: "cubic-bezier(.23,1,.32,1)" });
    }
  }, [data.order]);
  function move(i: number, to: number) {
    if (i < 0 || i >= 4 || to < 0 || to >= 4) return;
    if (data.effects !== false && !grid.current?.closest("[data-keyboard=true]") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const child of grid.current?.children ?? []) previous.current.set(child, child.getBoundingClientRect());
    }
    const order = [...data.order];
    order.splice(to, 0, ...order.splice(i, 1));
    patch({ order });
  }
  const panels: ReactNode[] = [
    <Partitura
      key="score"
      scene={data.scene}
      count={chars.length}
      extra={data.extra}
      save={(scene) => patch({ scene })}
    />,
    chars.length ? (
      chars.map((c) => <Survivor key={c.id} char={c} cid={cid} edit={edit} />)
    ) : (
      <Link href={"/c/" + cid + "/characters"}>Registrar Infectado ↗</Link>
    ),
    <Territory key="region" cid={cid} region={data.region} save={(region) => patch({ region })} />,
    <FieldGuide key="guide" cid={cid} uid={uid} />,
  ];
  return (
    <div className="as-desk" data-edition="assimilacao" data-fx={data.effects === false ? "off" : "on"}>
      <div className="as-row as-controls">
        {["Narrativa fluida", "Conflito"].map((v, i) => (
          <button key={v} aria-pressed={data.conflict === !!i} onClick={() => patch({ conflict: !!i })}>
            {v}
          </button>
        ))}
        <select
          aria-label="Dificuldade de jogo"
          value={data.extra}
          onChange={(e) => patch({ extra: +e.target.value })}
        >
          {["Exploração", "Sofrimento +1d12", "Desastre +2d12", "Colapso +3d12"].map((v, i) => (
            <option key={i} value={i}>
              {v}
            </option>
          ))}
        </select>
        <button className="as-primary" onClick={tray}>
          <Dices size={16} />
          Dados
        </button>
        <button
          aria-pressed={data.effects !== false}
          onClick={() => patch({ effects: data.effects === false })}
        >
          Efeitos
        </button>
        <small>{error ? "Armazenamento indisponível" : "Partitura e região salvas nesta aba"}</small>
      </div>
      <div className="as-grid" ref={grid}>
        {data.order.map((id, i) => {
          const open = !data.folded.includes(id) && (id !== 0 || data.conflict);
          return (
            <section key={id} data-block={id}>
              <div
                className="as-head"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("application/x-assim", String(i))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const src = e.dataTransfer.getData("application/x-assim");
                  if (src) move(+src, i);
                }}
              >
                <GripVertical size={16} />
                <button
                  aria-expanded={open}
                  onClick={() =>
                    id === 0
                      ? patch({ conflict: !open })
                      : patch({ folded: open ? [...data.folded, id] : data.folded.filter((x) => x !== id) })
                  }
                >
                  {titles[id]} <ChevronDown size={17} />
                </button>
                <button disabled={!i} aria-label={"Subir " + titles[id]} onClick={() => move(i, i - 1)}>
                  ↑
                </button>
                <button disabled={i === 3} aria-label={"Descer " + titles[id]} onClick={() => move(i, i + 1)}>
                  ↓
                </button>
              </div>
              <div hidden={!open} className="as-body">
                {panels[id]}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
