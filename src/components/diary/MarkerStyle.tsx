import { Crown, Flag, Flame, Moon, Skull, Star } from "lucide-react";
import type { CSSProperties } from "react";
import type { TimelineEvent } from "@/lib/v5/types";

export const markerIcons = { star: Star, moon: Moon, crown: Crown, flag: Flag, skull: Skull, flame: Flame };
const labels = {
  star: "Estrela",
  moon: "Lua",
  crown: "Coroa",
  flag: "Bandeira",
  skull: "Caveira",
  flame: "Chama",
};
export type Appearance = Pick<TimelineEvent, "markerIcon" | "markerColor" | "markerBackground">;

export function markerProps(event: Appearance) {
  const color =
    event.markerColor && /^#[0-9a-f]{6}$/i.test(event.markerColor) ? event.markerColor : undefined;
  return {
    "data-marker": event.markerBackground ?? "theme",
    "data-colored": color ? true : undefined,
    style: { "--marker-color": color } as CSSProperties,
  };
}
export function MarkerStyle({ value, change }: { value: Appearance; change: (value: Appearance) => void }) {
  const Icon =
    markerIcons[value.markerIcon === "auto" || !value.markerIcon ? "star" : value.markerIcon] ?? Star;
  return (
    <fieldset className="chrono-appearance">
      <legend>Marcador do evento</legend>
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          aria-pressed={!value.markerIcon || value.markerIcon === "auto"}
          onClick={() => change({ ...value, markerIcon: "auto" })}
        >
          Do tipo
        </button>
        {(Object.keys(markerIcons) as (keyof typeof markerIcons)[]).map((key) => {
          const SymbolIcon = markerIcons[key];
          return (
            <button
              type="button"
              key={key}
              title={labels[key]}
              aria-pressed={value.markerIcon === key}
              onClick={() => change({ ...value, markerIcon: key })}
            >
              <SymbolIcon size={16} />
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Cor do marcador"
          type="color"
          value={value.markerColor || "#bd8758"}
          onChange={(e) => change({ ...value, markerColor: e.target.value })}
        />
        <button type="button" onClick={() => change({ ...value, markerColor: "" })}>
          Cor do tema
        </button>
        <select
          aria-label="Fundo do marcador"
          className="input-dark min-h-11"
          value={value.markerBackground ?? "theme"}
          onChange={(e) =>
            change({ ...value, markerBackground: e.target.value as Appearance["markerBackground"] })
          }
        >
          <option value="theme">Fundo do tema</option>
          <option value="tint">Tonalizado</option>
          <option value="stripes">Listras</option>
          <option value="dots">Pontos</option>
        </select>
        <span
          {...markerProps(value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--vvd-radius-sm)] px-3"
        >
          <Icon size={16} /> Prévia
        </span>
      </div>
    </fieldset>
  );
}
