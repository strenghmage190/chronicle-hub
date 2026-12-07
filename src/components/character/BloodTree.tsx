"use client";
import { useMemo, useRef, useState } from "react";
import "./wizard/blood-ritual.css";
import { Modal } from "@/components/ui/Modal";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import {
  editorialTitle,
  powerFamily,
  vampireSheetCatalog,
} from "@/lib/compendium/vampireSheetCatalog";
import { purchaseBloodNode } from "@/lib/firebase/characters";
import { bloodPurchase, type BloodNode } from "@/lib/v5/bloodTree";
import { V5_DISCIPLINES } from "@/lib/v5/constants";
import type { CharacterData } from "@/lib/v5/types";
import { useSheetCompendium } from "./useSheetCompendium";

interface Node {
  id: string;
  position: { x: number; y: number };
  data: { label: string };
  className?: string;
}
interface Edge {
  id: string;
  source: string;
  target: string;
}
function Constellation({
  nodes,
  edges,
  select,
}: {
  nodes: Node[];
  edges: Edge[];
  select: (id: string) => void;
}) {
  const [zoom, setZoom] = useState(0.8);
  const pan = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  const width = Math.max(...nodes.map((n) => n.position.x)) + 170;
  const height = Math.max(...nodes.map((n) => n.position.y)) + 90;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return (
    <section>
      <div className="blood-chips">
        {[0.5, 0.8, 1, 1.4].map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={zoom === v}
            onClick={() => setZoom(v)}
          >
            {Math.round(v * 100)}%
          </button>
        ))}
      </div>
      <div
        className="blood-sky"
        tabIndex={0}
        aria-label="Constelação de disciplinas"
        style={{ overflow: "auto", touchAction: "pan-x pan-y" }}
        onPointerDown={(e) => {
          if (
            e.pointerType !== "mouse" ||
            (e.target as Element).closest("button")
          )
            return;
          const el = e.currentTarget;
          pan.current = {
            x: e.clientX,
            y: e.clientY,
            left: el.scrollLeft,
            top: el.scrollTop,
          };
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (pan.current) {
            e.currentTarget.scrollLeft =
              pan.current.left + pan.current.x - e.clientX;
            e.currentTarget.scrollTop =
              pan.current.top + pan.current.y - e.clientY;
          }
        }}
        onLostPointerCapture={() => {
          pan.current = null;
        }}
      >
        <div
          style={{
            position: "relative",
            width: width * zoom,
            height: height * zoom,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width,
              height,
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
            }}
          >
            <svg width={width} height={height} aria-hidden="true">
              {edges.map((e) => {
                const a = byId.get(e.source)!.position,
                  b = byId.get(e.target)!.position;
                return (
                  <path
                    key={e.id}
                    d={`M${a.x + 75} ${a.y + 30} C${a.x + 200} ${a.y + 30},${b.x - 50} ${b.y + 30},${b.x + 60} ${b.y + 30}`}
                    fill="none"
                    stroke="#925063"
                  />
                );
              })}
            </svg>
            {nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                className={n.className}
                style={{
                  position: "absolute",
                  left: n.position.x,
                  top: n.position.y,
                  width: 146,
                  minHeight: 52,
                  borderRadius: 24,
                }}
                onClick={() => select(n.id)}
              >
                {n.data.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function BloodTree({
  character,
  canEdit,
  onClose,
}: {
  character: CharacterData;
  canEdit: boolean;
  onClose: () => void;
}) {
  const items = useSheetCompendium("vtm_v5", true);
  const [branch, setBranch] = useState(
    character.disciplines[0]?.name ?? "Animalismo",
  );
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const powers = useMemo(
    () =>
      vampireSheetCatalog("vtm_v5", items).powers.flatMap((p) => {
        const family = powerFamily(p.discipline);
        const ritual =
          family === "Rituais" ||
          family === "Cerimônias" ||
          family === "Alquimia";
        if (
          p.private ||
          (ritual &&
            p.id.startsWith("of-") &&
            !/nível\s*\d/i.test(p.discipline))
        )
          return [];
        const discipline =
          family === "Rituais"
            ? "Feitiçaria de Sangue"
            : family === "Cerimônias"
              ? "Oblívio"
              : family === "Alquimia"
                ? "Alquimia Sangue-Ralo"
                : p.discipline;
        return [
          {
            ...p,
            name: editorialTitle(p.name).title,
            discipline,
            ritual,
            description: p.summary,
          } satisfies BloodNode,
        ];
      }),
    [items],
  );
  const options = Array.from(
    new Set([
      ...character.disciplines.map((d) => d.name),
      ...V5_DISCIPLINES,
      ...powers.map((p) => p.discipline),
    ]),
  );
  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = [
      {
        id: "root",
        position: { x: 0, y: 150 },
        data: { label: branch },
        className: "blood-sun",
      },
    ];
    const edges: Edge[] = [];
    for (let level = 1; level <= 5; level++) {
      const parent = "level-" + level;
      nodes.push({
        id: parent,
        position: { x: 220, y: (level - 1) * 90 },
        data: { label: `Nível ${level}` },
      });
      edges.push({ id: parent, source: "root", target: parent });
    }
    const visible = powers.filter((p) => p.discipline === branch);
    let row = 0;
    for (const level of [1, 2, 3, 4, 5]) {
      visible
        .filter((p) => p.level === level)
        .forEach((power, index) => {
          nodes.push({
            id: power.id,
            position: {
              x: 465 + (index % 3) * 195,
              y: row + Math.floor(index / 3) * 85,
            },
            data: { label: power.name },
            className: character.disciplines.some((d) =>
              d.powers.some((p) => p.name === power.name),
            )
              ? "blood-owned"
              : "",
          });
          edges.push({
            id: "edge-" + power.id,
            source: "level-" + level,
            target: power.id,
          });
        });
      row +=
        Math.ceil(visible.filter((p) => p.level === level).length / 3) * 85 +
        30;
    }
    return { nodes, edges };
  }, [branch, powers, character.disciplines]);
  const choice = powers.find((p) => p.id === selected);
  const terms = choice && bloodPurchase(character, choice);
  return (
    <Modal
      open
      onClose={onClose}
      title="Árvore de Sangue"
      subtitle={`${character.name} · ${character.xpCurrent} XP disponíveis`}
      maxWidthClass="max-w-6xl"
    >
      <div className="blood-ritual">
        <label>
          Disciplina
          <select
            value={branch}
            onChange={(e) => {
              setBranch(e.target.value);
              setSelected("");
              setMessage("");
            }}
          >
            {options.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <div className="blood-atlas">
          <Constellation
            key={branch}
            nodes={nodes}
            edges={edges}
            select={(id) => {
              setSelected(id);
              setMessage("");
            }}
          />
          <aside>
            {choice && terms ? (
              <>
                <small>
                  {choice.ritual ? "Ritual" : "Poder"} · Nível {choice.level}
                </small>
                <h3>{choice.name}</h3>
                <p>{choice.cost}</p>
                <p>{choice.amalgam}</p>
                <MarkdownContent content={choice.description} />
                {canEdit && (
                  <button
                    type="button"
                    className="blood-seal"
                    disabled={busy || !!terms.reason}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await purchaseBloodNode(
                          character.campaignId,
                          character.id,
                          choice,
                        );
                        setMessage("Aprendizado registrado.");
                      } catch (err) {
                        setMessage(
                          err instanceof Error
                            ? err.message
                            : "Falha ao aprender.",
                        );
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    {terms.reason || `Desbloquear · ${terms.xp} XP`}
                  </button>
                )}
              </>
            ) : (
              <p>Escolha um poder da constelação para consultar suas regras.</p>
            )}
            <p role="status">{message}</p>
          </aside>
        </div>
      </div>
    </Modal>
  );
}
