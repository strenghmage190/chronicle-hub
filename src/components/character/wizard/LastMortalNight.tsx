"use client";

import {
  Crown,
  Droplet,
  EyeOff,
  Feather,
  Flame,
  Gavel,
  Handshake,
  HeartCrack,
  HeartPulse,
  Images,
  Star,
  Zap,
} from "lucide-react";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { V5_GENERATION_PRESETS } from "@/lib/compendium/vtm-v5";
import { PosterArt, StreetSky, VampModal } from "./V5Poster";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { MortalConceptPicker } from "./MortalConceptPicker";
import "./last-mortal-night.css";

const embraceScenes = [
  {
    title: "Um pacto",
    icon: Handshake,
    prompt: "O que você entregou em troca da eternidade?",
    hooks: ["Minha fortuna mortal", "A segurança de quem eu amava", "Minha lealdade à Corte"],
  },
  {
    title: "A última chance",
    icon: HeartPulse,
    prompt: "Quem decidiu que aquela não seria sua última noite?",
    hooks: ["Uma médica do plantão", "Meu irmão desaparecido", "A única testemunha do acidente"],
  },
  {
    title: "Uma traição",
    icon: HeartCrack,
    prompt: "Quem apunhalou quem na noite do seu fim?",
    hooks: [
      "Fui enganado pelo meu próprio Senhor",
      "Traí meu sócio para não morrer",
      "Virei isca numa guerra de seitas",
    ],
  },
  {
    title: "Uma sucessão",
    icon: Crown,
    prompt: "Que lugar seu Senhor espera que você ocupe?",
    hooks: ["Seu assento na Corte", "A guarda do refúgio", "A chefia da família"],
  },
  {
    title: "Uma punição",
    icon: Gavel,
    prompt: "Que consequência seu Senhor queria que você carregasse?",
    hooks: [
      "Nunca mais ver o sol com minha filha",
      "Proteger a pessoa que denunciei",
      "Responder por um crime alheio",
    ],
  },
  {
    title: "Por impulso",
    icon: Zap,
    prompt: "Por que o sangue dele chamou por você naquela hora?",
    hooks: ["Estava morrendo após um crime", "Um momento de fúria que saiu do controle", "Fome cega na madrugada"],
  },
  {
    title: "Sem testemunhas",
    icon: EyeOff,
    prompt: "Qual foi a primeira pista quando você acordou?",
    hooks: ["Uma chave no bolso do casaco", "O sino de uma igreja vazia", "Um bilhete com meu nome"],
  },
  {
    title: "Outra história",
    icon: Feather,
    prompt: "Como foi sua última noite entre os vivos?",
    hooks: ["O velório era o meu", "A última música ainda tocava", "Eu já esperava pela visita"],
  },
];

export function EmbraceEchoes({
  embrace,
  memory,
  onEmbrace,
  onMemory,
}: {
  embrace: string;
  memory: string;
  onEmbrace: (value: string) => void;
  onMemory: (value: string) => void;
}) {
  const [suggest, setSuggest] = useState(false);
  const scene = embraceScenes.find((option) => option.title === embrace);
  return (
    <div className="echo-paper taped">
      <fieldset className="mortal-echoes">
        <legend>Como aconteceu seu Abraço?</legend>
        <div className="mortal-legend-actions">
          <button type="button" className="ritual-disclose" onClick={() => onEmbrace("")} disabled={!embrace}>
            Decidir depois
          </button>
        </div>
        <div className="mortal-chips">
          {embraceScenes.map(({ title, icon: Icon }, index) => (
            <button
              style={{ "--delay": index * 20 + "ms" } as CSSProperties}
              key={title}
              type="button"
              aria-pressed={embrace === title}
              onClick={() => onEmbrace(title)}
            >
              <b>{String(index + 1).padStart(2, "0")}</b>
              <Icon size={19} aria-hidden="true" />
              {title}
            </button>
          ))}
        </div>
        {scene && (
          <div className="mortal-reflection">
            <label className="mortal-field">
              {scene.prompt}
              <input
                className="input-dark"
                maxLength={1800}
                placeholder="Sua lembrança do Abraço"
                value={memory}
                onChange={(event) => onMemory(event.target.value)}
              />
            </label>
            <button className="suggest" type="button" onClick={() => setSuggest(true)}>
              ✦ Sugestões
            </button>
            {suggest && (
              <VampModal title="Lembrança do Abraço" close={() => setSuggest(false)}>
                {scene.hooks.map((hook, i) => (
                  <button
                    key={hook}
                    type="button"
                    onClick={() => {
                      onMemory(hook);
                      setSuggest(false);
                    }}
                  >
                    0{i + 1} • {hook}
                  </button>
                ))}
              </VampModal>
            )}
          </div>
        )}
      </fieldset>
    </div>
  );
}

export const bloodAges = [
  {
    name: "Sangue-Ralo",
    generations: [14, 15, 16],
    starting: 14,
    xp: 0,
    tone: "amber",
    effects: "Potência 0",
    icon: Droplet,
  },
  {
    name: "Recém-abraçado",
    generations: [12, 13],
    starting: 13,
    xp: 0,
    tone: "crimson",
    effects: "Potência 1 · sem Predador",
    icon: Droplet,
  },
  {
    name: "Neófito",
    generations: [12, 13],
    starting: 13,
    xp: 15,
    tone: "crimson",
    effects: "Potência 1",
    icon: HeartPulse,
  },
  {
    name: "Ancilla",
    generations: [10, 11],
    starting: 11,
    xp: 35,
    tone: "gold",
    effects: "−1 Hum. · +2 Vant. · +2 Def.",
    icon: Crown,
  },
] as const;

type Field = { value: string; change: (value: string) => void };

function Motivation({
  label,
  field,
  suggestions,
  tone,
}: {
  label: string;
  field: Field;
  suggestions: readonly string[];
  tone: "gold" | "crimson";
}) {
  const Icon = tone === "gold" ? Star : Flame;
  return (
    <div className="mortal-motivation taped" data-tone={tone}>
      <label className="mortal-field">
        <span>
          <Icon size={14} aria-hidden="true" />
          {label}
        </span>
        <input className="input-dark" value={field.value} onChange={(event) => field.change(event.target.value)} />
      </label>
      <div className="mortal-chips mortal-motivation-suggestions">
        {suggestions.map((text) => (
          <button key={text} type="button" onClick={() => field.change(text)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

const portraits = [
  ["Assessoria de gabinete", "assessor"],
  ["DJ da madrugada", "dj"],
  ["Repórter policial", "reporter"],
  ["Segurança de boate", "seguranca"],
  ["Socorrista do plantão", "socorrista"],
  ["Taxista da madrugada", "taxista"],
] as const;
const marks = ["Olhar que não pisca", "Frio de mármore", "Cheiro de chuva e ferro"];

export function LastMortalNight({
  name,
  player,
  ambition,
  desire,
  concept,
  deathMark,
  avatar,
  onAvatar,
  onUploadingChange,
  age,
  generation,
  onGeneration,
  onInspiration,
  scene,
  street,
  xerox,
  toggleXerox,
  children,
}: {
  name: Field;
  player: Field;
  ambition: Field;
  desire: Field;
  concept: Field;
  deathMark: Field;
  avatar: string | null;
  onAvatar: (value: string | null) => void;
  onUploadingChange: (uploading: boolean) => void;
  age: string;
  generation: number;
  onGeneration: (value: number, selectedAge?: (typeof bloodAges)[number]["name"]) => void;
  onInspiration: () => void;
  scene: number;
  street: boolean;
  xerox: boolean;
  toggleXerox: () => void;
  children: ReactNode;
}) {
  const [adjust, setAdjust] = useState(false);
  const [library, setLibrary] = useState(false);
  const libraryId = useId();
  const generationId = useId();
  if (scene === 0)
    return (
      <div className="mortal-dossier station">
        <StreetSky street={street} name={name.value} />
        <div className="camera-label">● CAM_04 / SÃO PAULO • 03:14 AM</div>
        <section className="station-paper taped">
          <h2>O último suspiro mortal</h2>
          <div className="mortal-identity">
            <label className="mortal-field">
              Nome do Vampiro *
              <input
                id="v5-identity-name"
                className="input-dark font-display"
                required
                value={name.value}
                placeholder="Ex.: Marcus Vale"
                onChange={(event) => name.change(event.target.value)}
              />
            </label>
          </div>
          <MortalConceptPicker value={concept.value} onChange={concept.change} onInspiration={onInspiration} />
          <label className="mortal-field">
            Jogador
            <input
              className="input-dark"
              value={player.value}
              onChange={(event) => player.change(event.target.value)}
            />
          </label>

          <footer>
            <svg viewBox="0 0 160 36" aria-hidden="true">
              <path d="M0 19H45L51 14L58 23L66 3L74 34L81 19H160" />
            </svg>
            <strong>Desaparecido // 03:14 AM</strong>
          </footer>
        </section>
      </div>
    );
  if (scene === 1)
    return (
      <div className="mortal-dossier embrace-scene">
        <header>
          <StreetSky street={street} />
          <h2>A noite do Abraço</h2>
        </header>
        {children}
        <fieldset className="mortal-age">
          <legend>Idade no sangue</legend>
          <div className="mortal-shields">
            {bloodAges.map(({ name, generations, starting, xp, tone, effects, icon: Icon }) => (
              <button
                type="button"
                key={name}
                data-tone={tone}
                aria-pressed={age === name}
                onClick={() => {
                  onGeneration(starting, name);
                  setAdjust(false);
                }}
              >
                <Icon size={19} aria-hidden="true" />
                <strong>{name}</strong>
                <span>
                  {generations[0]}ª–{generations.at(-1)}ª · {xp} XP
                </span>
                <b>PB {V5_GENERATION_PRESETS.find((p) => p.generation === starting)?.bloodPotency ?? 1}</b>
                <small>
                  {effects
                    .split(" · ")
                    .filter((t) => !t.startsWith("Potência"))
                    .map((t) => (
                      <em key={t}>{t}</em>
                    ))}
                </small>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="ritual-disclose"
            aria-expanded={adjust}
            aria-controls={generationId}
            onClick={() => setAdjust(!adjust)}
          >
            ⚙ {generation}ª GERAÇÃO ▾
          </button>
          {adjust && (
            <VampModal title="Ajustar geração" close={() => setAdjust(false)}>
              <div id={generationId} className="mortal-chips" aria-label="Geração">
                {[10, 11, 12, 13, 14, 15, 16].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={generation === value}
                    onClick={() => {
                      onGeneration(value);
                      setAdjust(false);
                    }}
                  >
                    {value}ª {generation === value && <b>ATUAL</b>}
                  </button>
                ))}
              </div>
              <p>A geração ajusta a idade compatível e define a Potência do Sangue inicial.</p>
            </VampModal>
          )}
        </fieldset>
      </div>
    );
  return (
    <div className="mortal-dossier darkroom">
      <section className="photo-desk">
        <figure className="taped">
          <PosterArt avatar={avatar} xerox={xerox} moth />
          <figcaption>
            {name.value || "Sem nome"}
            {deathMark.value && " • " + deathMark.value}
          </figcaption>
        </figure>
        <button type="button" aria-pressed={xerox} onClick={toggleXerox}>
          Polaroid Xerox P&B
        </button>
        <ImageUpload
          value={avatar}
          onChange={onAvatar}
          onUploadingChange={onUploadingChange}
          label=""
          placeholder="URL do retrato"
          aspect={3 / 4}
        />
        <button
          type="button"
          className="ritual-disclose"
          aria-expanded={library}
          aria-controls={libraryId}
          onClick={() => setLibrary(!library)}
        >
          <Images size={15} aria-hidden="true" />
          Biblioteca da Noite
        </button>
        {library && (
          <VampModal title="Biblioteca da Noite" size="lg" close={() => setLibrary(false)}>
            <div id={libraryId} className="mortal-library" aria-label="Retratos da Biblioteca da Noite">
              {portraits.map(([label, id]) => {
                const src = "/images/wod/mortais/" + id + ".webp";
                return (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={avatar === src}
                    onClick={() => {
                      onAvatar(src);
                      setLibrary(false);
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" src={src} loading="lazy" width={96} height={104} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </VampModal>
        )}
      </section>
      <section className="impulses">
        <div>
          <label className="mortal-field">
            Marca da Morte <span className="mortal-optional">Opcional</span>
            <input
              className="input-dark"
              maxLength={120}
              value={deathMark.value}
              onChange={(event) => deathMark.change(event.target.value)}
            />
          </label>
          <div className="mortal-chips mortal-mark-options">
            {marks.map((mark) => (
              <button type="button" key={mark} onClick={() => deathMark.change(mark)}>
                {mark}
              </button>
            ))}
          </div>
        </div>
        <div className="mortal-aims">
          <Motivation
            label="Ambição · Longo prazo"
            field={ambition}
            tone="gold"
            suggestions={["Descobrir quem realmente foi meu Senhor", "Recuperar o nome da minha família"]}
          />
          <Motivation
            label="Desejo · Esta noite"
            field={desire}
            tone="crimson"
            suggestions={["Sobreviver à caçada do Xerife", "Rever alguém da minha vida mortal"]}
          />
        </div>
      </section>
    </div>
  );
}
