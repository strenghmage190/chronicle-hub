import { InstinctArt } from "./AssimilacaoScenes";
import { useState } from "react";
import {
  Backpack,
  BookOpen,
  Compass,
  Droplet,
  DropletOff,
  Feather,
  HeartPulse,
  KeyRound,
  Scale,
  Shield,
  Tent,
  type LucideIcon,
} from "lucide-react";
import {
  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_HEALTH_LEVELS,
  type AssimilacaoAptitude,
  type AssimilacaoInstinctKey,
} from "@/lib/systems/assimilacao";
import type { ExtraMode, startingKit } from "@/lib/systems/assimilacaoKit";

// Livro Base, pp. 45–56. Instintos começam em 1, as demais escalas em 0.
const ranks: Record<AssimilacaoInstinctKey | AssimilacaoAptitude, string[]> = {
  influencia: ["", "Tímida", "Equilibrada", "Persuasiva", "Magnética", "Líder"],
  percepcao: ["", "Distraída", "Atenta", "Perspicaz", "Aguçada", "Vigilante"],
  potencia: ["", "Fraca", "Funcional", "Forte", "Poderosa", "Titânica"],
  reacao: ["", "Lenta", "Esperta", "Ágil", "Veloz", "Relâmpago"],
  resolucao: ["", "Vacilante", "Estável", "Determinada", "Inquebrável", "Indomável"],
  sagacidade: ["", "Ingênua", "Razoável", "Astuta", "Brilhante", "Genial"],
  biologia: ["Leiga", "Curiosa", "Naturalista", "Bióloga", "Especialista", "Pioneira"],
  erudicao: ["Leiga", "Informada", "Estudante", "Erudita", "Mentora", "Iluminada"],
  engenharia: ["Leiga", "Entusiasta", "Técnica", "Engenheira", "Inventora", "Visionária"],
  geografia: ["Leiga", "Inexperiente", "Viajante", "Exploradora", "Geógrafa", "Doutora em Geografia"],
  medicina: [
    "Leiga",
    "Primeiros socorros",
    "Estudiosa de medicina",
    "Médica",
    "Cirurgiã ou pesquisadora",
    "Cientista disruptiva",
  ],
  seguranca: ["Leiga", "Precavida", "Vigia", "Protetora", "Estrategista", "Guardiã"],
  armas: ["Inábil", "Aficionada", "Habilidosa", "Duelista", "Armeira", "Veterana"],
  atletismo: ["Inábil", "Funcional", "Praticante", "Atleta", "Alta-performance", "Imbatível"],
  expressao: ["Inábil", "Acanhada", "Comunicadora", "Persuasiva", "Encantadora", "Ícone"],
  furtividade: ["Inábil", "Discreta", "Cuidadosa", "Infiltradora", "Ninja", "Fantasma"],
  manufaturas: ["Inábil", "Coordenada", "Prendada", "Artesã", "Construtora", "Inovadora"],
  sobrevivencia: ["Inábil", "Campista", "Escoteira", "Patrulheira", "Mateira", "Exploradora"],
};

export function TrainingRow({
  stat,
  value,
  max,
  onChange,
  extra = 0,
  instinct = false,
  full = false,
  remaining = max,
}: {
  stat: { key: keyof typeof ranks; label: string };
  value: number;
  max: number;
  onChange: (value: number) => void;
  extra?: number;
  instinct?: boolean;
  full?: boolean;
  remaining?: number;
}) {
  const [preview, setPreview] = useState<number>();
  if (instinct) {
    return (
      <div
        className="ak-row"
        role="group"
        aria-label={stat.label}
        data-instinct="true"
        data-kind={stat.key}
        data-raised={value > 1}
      >
        <InstinctArt kind={stat.key as AssimilacaoInstinctKey} />
        <strong className="font-display">{stat.label}</strong>
        <small key={value}>{ranks[stat.key][value]}</small>
        <div className="ac-meter">
          <button
            type="button"
            disabled={value <= 1}
            onClick={() => onChange(value - 1)}
            aria-label={`Diminuir ${stat.label}`}
          >
            −
          </button>
          <span aria-live="polite" className="font-mono-num">
            {value}d6
          </span>
          <button
            type="button"
            disabled={full || value >= max}
            onClick={() => onChange(value + 1)}
            aria-label={`Aumentar ${stat.label}`}
          >
            +
          </button>
        </div>
        <div className="ac-bars" aria-hidden>
          {Array.from({ length: max }, (_, i) => (
            <i key={i} data-lit={i < value} />
          ))}
        </div>
      </div>
    );
  }
  const rank = ranks[stat.key][(preview ?? value) + extra];
  return (
    <div className="ak-row" role="group" aria-label={stat.label} data-instinct="false" data-raised={value > 0}>
      <div>
        <strong>{stat.label}</strong>
        <small key={rank}>
          {preview !== undefined && preview !== value ? "→ " : ""}
          {rank}
          {extra > 0 && ` · +${extra} por XP`}
        </small>
      </div>
      <div onPointerLeave={() => setPreview(undefined)} onBlur={() => setPreview(undefined)}>
        {Array.from({ length: max }, (_, i) => i + 1).map((dot) => {
          const next = dot === value ? dot - 1 : dot;
          return (
            <button
              key={dot}
              type="button"
              disabled={next > value && next - value > remaining}
              aria-pressed={dot <= value}
              aria-label={`${stat.label} · definir para ${next}`}
              onFocus={() => setPreview(dot)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setPreview(dot);
              }}
              onClick={() => {
                setPreview(undefined);
                onChange(next);
              }}
            >
              <span aria-hidden>◆</span> {dot}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HealthLadder({ points }: { points: number }) {
  return (
    <div className="ak-health">
      {ASSIMILACAO_HEALTH_LEVELS.map(({ level, label, penalty }) => (
        <details key={level}>
          <summary>
            <span>{label.replace("Nível ", "")}</span>
            <span aria-label={`${points} pontos de Saúde`}>
              {Array.from({ length: 11 }, (_, i) =>
                i < points ? (
                  <Droplet key={i} aria-hidden fill="currentColor" />
                ) : (
                  <DropletOff key={i} aria-hidden />
                ),
              )}
            </span>
          </summary>
          <p>{penalty}</p>
        </details>
      ))}
    </div>
  );
}

const insignia: Record<string, LucideIcon> = {
  combatente: Shield,
  curandeiro: HeartPulse,
  desbravador: Compass,
  estudioso: BookOpen,
  mercador: Scale,
  nomade: Tent,
  infiltrador: KeyRound,
  selvagem: Feather,
  sobrevivente: Backpack,
};

export function KitSelection({
  kit,
  packageId,
  choose,
  mode,
  changeMode,
  extras,
  edit,
  carried,
  move,
}: {
  kit: ReturnType<typeof startingKit>;
  packageId: string;
  choose: (id: string) => void;
  mode: ExtraMode;
  changeMode: (mode: ExtraMode) => void;
  extras: string[];
  edit: (values: string[]) => void;
  carried: number[];
  move: (slots: number[]) => void;
}) {
  return (
    <section className="ak-kit">
      <h3 className="font-display">O que você leva consigo?</h3>
      <div className="ak-packs">
        {ASSIMILACAO_EQUIPMENT_PACKAGES.map((pack, i) => {
          const Insignia = insignia[pack.id] ?? Backpack;
          return (
            <button
              type="button"
              key={pack.id}
              style={{
                backgroundImage: `linear-gradient(#121a1655,#0e1412f5),url(/images/assimilacao/artes/arte-${["12", "13", "18", "11", "15", "36", "16", "26", "04"][i]}.webp)`,
              }}
              aria-pressed={packageId === pack.id}
              onClick={() => choose(packageId === pack.id ? "" : pack.id)}
            >
              <Insignia size={23} strokeWidth={1.4} aria-hidden />
              {pack.name.replace("Pacote ", "")}
            </button>
          );
        })}
      </div>
      <p aria-live="polite">
        {packageId
          ? ASSIMILACAO_EQUIPMENT_PACKAGES.find((pack) => pack.id === packageId)?.items.join(" · ")
          : "Sem pacote inicial. Selecione um pacote para ver os itens ou selecione novamente para removê-lo."}
      </p>
      <fieldset>
        <legend>Extras autorizados pelo Assimilador</legend>
        <p>Confirme o limite de Escassez com a mesa.</p>
        <div className="ak-choices">
          {(["nenhum", "comuns", "artefato"] as const).map((key, i) => (
            <button type="button" key={key} aria-pressed={mode === key} onClick={() => changeMode(key)}>
              {["Sem extras", "Até 3 comuns", "1 artefato"][i]}
            </button>
          ))}
        </div>
        {mode !== "nenhum" && (
          <div className="ak-packs">
            {extras.map((item, i) => (
              <label key={i}>
                {mode === "artefato" ? "Artefato" : `Item ${i + 1}`}
                <input
                  className="input-dark"
                  value={item}
                  onChange={(e) => edit(extras.map((v, j) => (i === j ? e.target.value : v)))}
                />
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <h4 className="font-mono-num">
        Corpo {kit.body}/3 · Mochila {kit.bag}/6
      </h4>
      <div className="ac-slots" aria-hidden>
        {[3, 6].map((n, i) => (
          <div key={n}>
            {Array.from({ length: n }, (_, j) => (
              <i key={j} data-lit={j < (i ? kit.bag : kit.body)} />
            ))}
          </div>
        ))}
      </div>
      {!kit.valid && <p role="alert">Redistribua os itens antes de registrar a ficha.</p>}
      {kit.entries.map(({ name, slot }) => (
        <div className="ak-item" key={slot}>
          <span>{name}</span>
          <button
            type="button"
            aria-label={`Mover ${name} para ${carried.includes(slot) ? "a mochila" : "o corpo"}`}
            onClick={() => move(carried.includes(slot) ? carried.filter((n) => n !== slot) : [...carried, slot])}
          >
            {carried.includes(slot) ? "Corpo" : "Mochila"} ⇄
          </button>
        </div>
      ))}
    </section>
  );
}
