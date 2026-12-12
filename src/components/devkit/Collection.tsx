"use client";
import { formatWodName } from "./wodNames";
import { useStress, longName } from "./stress";
import { useState } from "react";
import { Compass, Map, ScrollText } from "lucide-react";
import {
  BEYONDERS_PATHWAY_SYMBOLS,
  BEYONDERS_TAROT_DECK,
  BEYONDERS_ART_GALLERY,
} from "@/lib/systems/beyondersAssets";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { ASSIMILACAO_FACE_TABLES } from "@/lib/dice/engine";
import {
  narrativeFaceSymbols,
  type TipoDado,
} from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
import { DiceFace, type DiceFaceKind } from "@/components/dice/DiceFace";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import {
  WOD_CLAN_SYMBOLS,
  getClanSymbolSrc,
  getDisciplineSymbolSrc,
  WOD_BLOODLINE_SYMBOLS,
  WOD_DICE_SYMBOLS,
} from "@/lib/v5/wodAssets";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import { V20_CLANS, V20_DISCIPLINES } from "@/lib/systems/v20";
import { PREDATOR_TYPES, V5_DISCIPLINES } from "@/lib/v5/constants";
import {
  OrdemElementSymbol,
  ORDEM_ELEMENT_TONES,
} from "@/components/rpg/OrdemElementSymbol";
import type { CampaignSystem } from "@/lib/systems/types";

const sizes: Record<CampaignSystem, number[]> = {
  beyonders: [6, 10, 12],
  vtm_v5: [10, 10, 10],
  vtm_v20: [10, 10, 10],
  assimilacao: [6, 10, 12],
  ordem_paranormal: [20, 20, 20],
  etmos: [6,6],
  generic: [6, 12, 20],
};
const glyphs = ["sucesso", "adaptacao", "pressao"] as const;
export function DiceTray({ system }: { system: CampaignSystem }) {
  const stress = useStress();
  const sides = sizes[system];
  const [values, setValues] = useState(() =>
    stress === "Vazio"
      ? []
      : system === "vtm_v5"
        ? [7, 10, 1]
        : sides.map((n, i) => (i === 0 ? n : Math.min(n, [6, 5, 4][i]))),
  );
  const [roll, setRoll] = useState(0);
  return (
    <div className="dk-tray">
      <div className="dk-dice">
        {values.map((v, i) => {
          const n = sides[i],
            type = `d${n}` as TipoDado;
          const kind: DiceFaceKind =
            system === "beyonders"
              ? n === 12
                ? "beyonders-arcane"
                : "beyonders"
              : system === "vtm_v5"
                ? i === 2
                  ? "v5-hunger"
                  : "v5-normal"
                : system === "vtm_v20"
                  ? "v20"
                  : system === "ordem_paranormal"
                    ? "ordem"
                    : "generic";
          const face =
            system === "assimilacao"
              ? ASSIMILACAO_FACE_TABLES[type][v - 1]
              : null;
          return (
            <figure
              key={i}
              className={`d${n} ${["physical", "mental", "arcane"][i]}`}
            >
              {face ? (
                <div className="dk-animal">
                  {glyphs.flatMap((k) =>
                    Array.from({ length: face[k] }, (_, j) => (
                      <AssimilationGlyph key={k + j} kind={k} />
                    )),
                  )}
                  {!Object.values(face).some(Boolean) && "∅"}
                </div>
              ) : system === "generic" ? (
                <strong className="dk-number">{v}</strong>
              ) : (
                <DiceFace
                  value={v}
                  sides={n}
                  kind={kind}
                  symbols={
                    system === "beyonders"
                      ? narrativeFaceSymbols(type, v)
                      : undefined
                  }
                />
              )}
              <figcaption>
                {stress === "Texto Longo" ? longName : type.toUpperCase()}
                {system === "vtm_v5" && i === 2 ? " · Fome" : ""}
              </figcaption>
            </figure>
          );
        })}
      </div>
      {!values.length && <p>Nenhum dado na bandeja.</p>}
      <button
        className="dk-action"
        onClick={() => {
          setValues(sides.map((n) => 1 + Math.floor(Math.random() * n)));
          setRoll((v) => v + 1);
        }}
      >
        Rolar dados
      </button>
      <output aria-live="polite">
        {roll > 0 && `Rolagem ${roll} · ${values.join(" / ")}`}
      </output>
    </div>
  );
}
function Images({ items }: { items: { src: string; label: string }[] }) {
  if (!items.length) return <p className="dk-empty">Nenhuma peça no acervo.</p>;
  return (
    <div className="dk-plates">
      {items.map((a) => (
        <figure key={a.src}>
          <img alt="" src={a.src} loading="lazy" />
          <figcaption>{a.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
function symbolMap(
  names: readonly string[],
  lookup: (name: string) => string | null,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const name of names) {
    const src = lookup(name);
    if (src) result[name] = src;
  }
  return result;
}
export function Collection({
  system,
  onOpenOsot,
}: {
  system: CampaignSystem;
  onOpenOsot?: () => void;
}) {
  const stress = useStress();
  const [revealed, setRevealed] = useState<number[]>([]);
  if (stress === "Vazio") return <Images items={[]} />;
  if (system === "beyonders")
    return (
      <div className="dk-stack">
        <div className="dk-actions">
          <p>Clique nas cartas para revelar.</p>
          <button
            className="dk-action"
            onClick={() => setRevealed(revealed.length === 3 ? [] : [0, 1, 2])}
          >
            {revealed.length === 3 ? "Ocultar todas" : "Virar todas"}
          </button>
        </div>
        <div className="dk-tarot">
          {["Passado", "Presente", "Futuro"].map((n, i) => {
            const c = BEYONDERS_TAROT_DECK[[9, 0, 17][i]];
            return (
              <button
                key={n}
                onClick={() =>
                  setRevealed((ids) =>
                    ids.includes(i) ? ids.filter((k) => k !== i) : [...ids, i],
                  )
                }
                aria-pressed={revealed.includes(i)}
              >
                {revealed.includes(i) ? (
                  <img src={c.src} alt={c.name} />
                ) : (
                  <span aria-hidden>✧</span>
                )}
                {n}
              </button>
            );
          })}
        </div>
        <details open>
          <summary>Medalhões · {BEYONDERS_PATHWAY_SYMBOLS.length}</summary>
          <Images
            items={BEYONDERS_PATHWAY_SYMBOLS.map((p) => ({
              src: p.src,
              label: p.name,
            }))}
          />
        </details>
        <details>
          <summary>Arcanos · {BEYONDERS_TAROT_DECK.length}</summary>
          <Images
            items={BEYONDERS_TAROT_DECK.map((p) => ({
              src: p.src,
              label: p.name,
            }))}
          />
        </details>
        <details>
          <summary>Acervo Osot · 10 de {BEYONDERS_ART_GALLERY.length}</summary>
          <Images
            items={BEYONDERS_ART_GALLERY.slice(0, 10).map((p) => ({
              src: p.src,
              label: p.id,
            }))}
          />
          {onOpenOsot && (
            <button className="dk-action" onClick={onOpenOsot}>
              Ver todas no Asset Browser
            </button>
          )}
        </details>
      </div>
    );
  if (system === "vtm_v5" || system === "vtm_v20")
    return (
      <div className="dk-stack">
        {Object.entries({
          Clãs:
            system === "vtm_v5"
              ? WOD_CLAN_SYMBOLS
              : symbolMap(
                  V20_CLANS.map((c) => c.name),
                  getClanSymbolSrc,
                ),
          Disciplinas: symbolMap(
            system === "vtm_v5" ? V5_DISCIPLINES : V20_DISCIPLINES,
            getDisciplineSymbolSrc,
          ),
          ...(system === "vtm_v20" ? { Linhagens: WOD_BLOODLINE_SYMBOLS } : {}),
        }).map(([name, items]) => (
          <details key={name} open={name === "Clãs"}>
            <summary>{name}</summary>
            <div className="dk-plates">
              {Object.entries(items).map(([n, src]) => (
                <figure
                  key={n}
                  className={
                    name === "Disciplinas" ? "dk-discipline" : undefined
                  }
                >
                  <WodSymbol src={src} className="size-12" />
                  <figcaption>
                    {name === "Disciplinas" ? n : formatWodName(n)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </details>
        ))}
        {system === "vtm_v5" && (
          <>
            <details>
              <summary>Predadores</summary>
              <div className="dk-plates">
                {PREDATOR_TYPES.filter((n) => n !== "Outro").map((n) => (
                  <figure key={n}>
                    <PredatorEmblem name={n} className="size-12" />
                    <figcaption>{n.split(" (")[0]}</figcaption>
                  </figure>
                ))}
              </div>
            </details>
            <details>
              <summary>Faces oficiais</summary>
              <Images
                items={Object.entries(WOD_DICE_SYMBOLS).map(([label, src]) => ({
                  label,
                  src,
                }))}
              />
            </details>
          </>
        )}
      </div>
    );
  if (system === "ordem_paranormal")
    return (
      <div className="dk-plates">
        {Object.keys(ORDEM_ELEMENT_TONES).map((n) => (
          <figure key={n}>
            <OrdemElementSymbol element={n} size="lg" />
            <figcaption>{n}</figcaption>
          </figure>
        ))}
      </div>
    );
  if (system === "assimilacao")
    return (
      <>
        <div className="dk-plates">
          {glyphs.map((k, i) => (
            <figure key={k}>
              <AssimilationGlyph kind={k} />
              <figcaption>{["Joaninha", "Cervo", "Predador"][i]}</figcaption>
            </figure>
          ))}
        </div>
        <details>
          <summary>
            Artes e infectados · {ASSIMILACAO_ART_GALLERY.length}
          </summary>
          <Images
            items={ASSIMILACAO_ART_GALLERY.map((p) => ({
              src: p.src,
              label: p.id,
            }))}
          />
        </details>
      </>
    );
  return (
    <div className="dk-plates">
      {[Compass, Map, ScrollText].map((Icon, i) => (
        <figure key={i}>
          <Icon />
          <figcaption>{["Exploração", "Território", "Crônica"][i]}</figcaption>
        </figure>
      ))}
    </div>
  );
}
