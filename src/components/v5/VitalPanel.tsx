"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import { getV5RemorsePool } from "@/lib/v5/rules";
import { damageTrack, humanityTrack } from "@/lib/v5/vitalTracks";
import { VampModal } from "../character/wizard/V5Poster";
import { Ankh, VitalEmblem, Wound } from "./VitalMarks";
import "./vital-panel.css";

const labels = { health: "Vitalidade", willpower: "Força de Vontade", humanity: "Humanidade" };
const states = {
  empty: "Íntegro. Marcar dano superficial",
  superficial: "Dano superficial. Agravar",
  aggravated: "Dano agravado. Limpar",
};

type Resource = keyof typeof labels;
type Pool = Exclude<Resource, "humanity">;
type Props = {
  character: CharacterData;
  disabled: boolean;
  onBox: (pool: Pool, state: keyof typeof states) => void;
  onDamage: (pool: Pool, type: "superficial" | "aggravated", delta: number) => void;
  onAdjust: (field: "humanity" | "stains" | "renounce_humanity", delta: number) => void;
  onRollRemorse: () => void;
};

function ResourceHeading({ kind, value, max, signature, disabled, open }: {
  kind: Resource;
  value: number;
  max: number;
  signature: string;
  disabled: boolean;
  open: () => void;
}) {
  const last = useRef(signature);
  const icon = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = icon.current;
    if (!node || last.current === signature) return;
    last.current = signature;
    node.dataset.react = "true";
    const timer = window.setTimeout(() => delete node.dataset.react, 450);
    return () => {
      window.clearTimeout(timer);
      delete node.dataset.react;
    };
  }, [signature]);

  const name = labels[kind];
  return (
    <button type="button" className="vv-heading" disabled={disabled} onClick={open}
      aria-haspopup="dialog" title={disabled ? name : "Ajustar " + name}
      aria-label={`${disabled ? "" : "Ajustar "}${name}, ${value} de ${max}`}>
      <span className="vv-emblem" ref={icon}><VitalEmblem kind={kind} /></span>
      <span className="vv-label">{name}</span>
      <span className="vv-score"><b>{value}</b> / {max}</span>
      {!disabled && <SlidersHorizontal size={15} aria-hidden="true" />}
    </button>
  );
}

function Adjustment({ name, value, down, up, limit, change }: {
  name: string;
  value: number;
  down: string;
  up: string;
  limit?: number;
  change: (delta: number) => void;
}) {
  return (
    <div className="vv-adjust" role="group" aria-label={name}>
      <span aria-live="polite">{name} <b>{value}</b></span>
      <button type="button" className="v5-btn-secondary" disabled={!value}
        aria-label={down + " " + name} onClick={() => change(-1)}>{down}</button>
      <button type="button" className="v5-btn-secondary" disabled={limit !== undefined && value >= limit}
        aria-label={up + " " + name} onClick={() => change(1)}>{up}</button>
    </div>
  );
}

export function VitalPanel({ character, disabled, onBox, onDamage, onAdjust, onRollRemorse }: Props) {
  const [editing, edit] = useState<Resource | null>(null);
  const { humanity, stains, humanityImpaired } = character;
  const moral = humanityTrack(humanity, stains, Boolean(humanityImpaired));
  const tracks = {
    health: damageTrack(character.healthMax, character.healthSuperficial, character.healthAggravated),
    willpower: damageTrack(character.willpowerMax, character.willpowerSuperficial, character.willpowerAggravated),
  };

  function marks(pool: Pool, inDialog = false) {
    const { boxes, safeMax, superficial, aggravated } = tracks[pool];
    return (
      <div className="vv-marks" role="group" aria-label={`${labels[pool]} · Superficial ${superficial}, agravado ${aggravated}`}
        data-density={safeMax > 6 ? "long" : safeMax === 6 ? "six" : "short"}>
        {boxes.map((state, index) => (
          <button type="button" className="vv-slot" key={index} disabled={disabled}
            aria-label={`${labels[pool]} ${index + 1}. ${states[state]}`} title={states[state]}
            onClick={() => onBox(pool, state)}>
            <Wound kind={pool} state={state} />
          </button>
        ))}
        {!inDialog && <button type="button" className="vv-dense" disabled={disabled}
          aria-label={"Ver marcas de " + labels[pool]} onClick={() => edit(pool)}>
          {boxes.map((state, index) => <Wound key={index} kind={pool} state={state} />)}
        </button>}
      </div>
    );
  }

  function adjustments(pool: Pool) {
    const { safeMax: max, superficial, aggravated } = tracks[pool];
    return <>
      <p>Máximo · {pool === "health"
        ? `Vigor ${character.attributes.stamina} + 3`
        : `Autocontrole ${character.attributes.composure} + Perseverança ${character.attributes.resolve}`}</p>
      {marks(pool, true)}
      <p>Toque para marcar dano superficial, toque de novo para agravar e mais uma vez para limpar.</p>
      <Adjustment name="dano superficial" value={superficial} down="Remover" up="Marcar"
        limit={aggravated >= max ? 0 : undefined} change={delta => onDamage(pool, "superficial", delta)} />
      <Adjustment name="dano agravado" value={aggravated} down="Remover" up="Marcar"
        limit={max} change={delta => onDamage(pool, "aggravated", delta)} />
      {superficial + aggravated >= max && superficial > 0 &&
        <p role="status">A trilha está cheia. Marcar dano superficial converte uma marca em agravada.</p>}
    </>;
  }

  const ankhs = (
    <span className="vv-ankhs" aria-hidden="true">
      {moral.boxes.map(box => (
        <Ankh key={box.position} filled={box.isHumanity} stained={box.isStained} collision={box.isCollision} />
      ))}
    </span>
  );

  return (
    <section className="vv-panel" aria-label="Vitais">
      {(["health", "willpower"] as const).map(pool => {
        const { superficial, aggravated, remaining, safeMax, impaired } = tracks[pool];
        return (
          <div className="vv-row" key={pool} data-pool={pool}>
            <ResourceHeading kind={pool} value={remaining} max={safeMax} signature={superficial + "/" + aggravated}
              disabled={disabled} open={() => edit(pool)} />
            {marks(pool)}
            {impaired && <p role="status">Debilitado · −2 dados</p>}
          </div>
        );
      })}
      <div className="vv-row" data-pool="humanity">
        <ResourceHeading kind="humanity" value={humanity} max={10} signature={humanity + "/" + stains}
          disabled={disabled} open={() => edit("humanity")} />
        <button type="button" className="vv-soul" disabled={disabled} aria-label="Ajustar Humanidade e Manchas"
          onClick={() => edit("humanity")}>{ankhs}</button>
        <div className="vv-moral">
          <span>{stains} {stains === 1 ? "Mancha" : "Manchas"}</span>
          {(stains > 0 || moral.degenerating) && (
            <button type="button" disabled={disabled} onClick={onRollRemorse}>
              Remorso · {getV5RemorsePool(humanity, stains)}d10
            </button>
          )}
        </div>
        {moral.degenerating && <p role="status">Degeneração · −2 dados</p>}
      </div>
      {editing && !disabled && (
        <VampModal title={labels[editing]} eyebrow="Ajustar vitais" variant="sangue" size="sm" close={() => edit(null)}>
          <div className="vv-editor" data-pool={editing}>
            {editing !== "humanity" ? adjustments(editing) : <>
              {ankhs}
              <Adjustment name="Humanidade" value={humanity} down="Reduzir" up="Aumentar" limit={10}
                change={delta => onAdjust("humanity", delta)} />
              <Adjustment name="Manchas" value={stains} down="Remover" up="Marcar"
                change={delta => onAdjust("stains", delta)} />
              {humanity + stains >= 10 && (
                <p role="status">
                  Outra Mancha causa dano agravado à Força de Vontade.
                  {humanity < 10 && " Aumentar Humanidade pode apagar Manchas."}
                </p>
              )}
              {moral.degenerating && <p>Degeneração · −2 dados até resolver o Remorso.</p>}
              {humanityImpaired && <button type="button" className="v5-btn-risk"
                onClick={() => onAdjust("renounce_humanity", 0)}>Perder 1 Humanidade e limpar as Manchas</button>}
            </>}
          </div>
        </VampModal>
      )}
    </section>
  );
}
