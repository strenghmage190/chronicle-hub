import { Droplet, Diamond } from "lucide-react";
import type { PointerEvent } from "react";
import { HungerTracker } from "@/components/ui/HungerTracker";
import { getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import { worlds } from "@/components/worlds/Worlds";
import styles from "./example.module.css";

const examples = {
  beyonders: ["Leonor Vale", "Caminho do Vidente", "Sequência 9"],
  assimilacao: ["Raul Prado", "Socorrista", "Estação Sul"],
  etmos: ["Bia Luz", "Invocar / Criar", "Elemento"],
  ordem_paranormal: ["Sofia Reis", "Especialista", "NEX 15%"],
  vtm_v5: ["Helena Alves", "Toreador", "Fome 2"],
  vtm_v20: ["Tomás Leal", "Ventrue", "10ª geração"],
  generic: ["Íris", "Cartógrafa", "Ilhas de Sal"],
} satisfies Record<CampaignSystem, string[]>;

function Meter({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        {label}
        <span className="font-mono-num">
          {value}
          {max === 100 ? "%" : ` / ${max}`}
        </span>
      </div>
      <div
        className={styles.meter}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuenow={value}
        aria-valuemax={max}
      >
        <div style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  );
}

function Drops({ count, filled }: { count: number; filled: number }) {
  return (
    <div aria-hidden className="flex gap-0.5">
      {Array.from({ length: count }, (_, i) => (
        <Droplet key={i} size={16} fill={i < filled ? "currentColor" : "none"} />
      ))}
    </div>
  );
}

function Sample({ id }: { id: CampaignSystem }) {
  switch (id) {
    case "beyonders":
      return <Meter label="Digestão da poção" value={64} />;
    case "vtm_v5":
      return <HungerTracker compact disabled value={2} />;
    case "vtm_v20":
      return (
        <div>
          Reserva de Sangue · 8 / 13
          <Drops count={13} filled={8} />
        </div>
      );
    case "ordem_paranormal":
      return (
        <>
          <Meter label="Sanidade" value={14} max={20} />
        </>
      );
    case "assimilacao":
      return (
        <>
          <div className="flex justify-between text-xs">
            <span>Determinação 8</span>
            <span>Assimilação 2</span>
          </div>
          <div aria-hidden className={styles.wire}>
            <Diamond size={14} />
          </div>
          <div className="flex items-center justify-between text-sm">
            Saúde · Nível 5<Drops count={6} filled={5} />
          </div>
        </>
      );
    case "etmos":
      return (
        <div className={styles.cards}>
          {["EV", "ELI"].map((token) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={token}
              alt={`Partícula ${token}`}
              src={`/images/etmos/Cartas De Particulas/${token}.png`}
              width={54}
              height={76}
            />
          ))}
        </div>
      );
    case "generic":
      return (
        <div className={styles.modules}>
          <span>Fôlego · 6/8</span>
          <span>Provisões · 3</span>
        </div>
      );
  }
}

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  el.style.setProperty("--rx", `${4 - y * 8}deg`);
  el.style.setProperty("--ry", `${x * 8 - 4}deg`);
  el.style.setProperty("--shine", `${x * 100}%`);
}

export function ExampleSheet({ id }: { id: CampaignSystem }) {
  const [name, first, second] = examples[id];
  const { Icon } = worlds[id];
  return (
    <div className={styles.stage} onPointerMove={tilt}>
      <div className={styles.sheet} data-world={id}>
        <div className={styles.caption}>
          Ficha de exemplo · {getSystemMeta(id).shortName} <Icon size={21} aria-hidden />
        </div>
        <div className={styles.identity}>
          <p className="font-display text-3xl">{name}</p>
          {id === "ordem_paranormal" && <span className={styles.stamp}>Confidencial</span>}
        </div>
        <div className={styles.details}>
          <span>{first}</span>
          <span>{second}</span>
        </div>
        <div className={styles.sample}>
          <Sample id={id} />
        </div>
      </div>
    </div>
  );
}
