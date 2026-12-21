import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Check } from "lucide-react";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import type { V5PredatorEntry } from "@/lib/compendium/vtm-v5";
import { SKILLS } from "@/lib/v5/constants";
import type { Discipline } from "@/lib/v5/types";
import { DisciplineFace, PowerSlot, type SlotPower } from "./PowerSlot";
import { HuntStageBackdrop, type HuntGroup } from "./HuntStageBackdrop";
import { HuntTransitionOverlay } from "./HuntTransitionOverlay";
import { usePosterMotion, type PlayV5Sfx } from "./V5Poster";
import "./hunt-archive.css";

type Entry = Omit<V5PredatorEntry, "name"> & { name: string };
type Style = HuntGroup;
const tags = { Todos: "Madrugada", Violentos: "Emboscada", Sociais: "Pista neon", Discretos: "Silêncio" };
type Scene = { group: Style; color: string; art: string; method: string; scene: string };
const atmosphere: Record<Style, string> = { Violentos: "#871e335e", Sociais: "#88604452", Discretos: "#2d557958" };
const scenes: Partial<Record<string, Scene>> = {
  Beco: {
    group: "Violentos",
    color: "#ed7983",
    art: "alley",
    method: "Embosca quem atravessa becos vazios.",
    scene: "A chuva apaga os passos. Sob o néon vermelho, alguém corta caminho pela viela.",
  },
  Bolsista: {
    group: "Discretos",
    color: "#91cde2",
    art: "hospital",
    method: "Desvia bolsas de bancos de sangue.",
    scene: "O turno da madrugada termina. Na câmara fria, uma bolsa desaparece do inventário.",
  },
  Sanguessuga: {
    group: "Violentos",
    color: "#c99ab5",
    art: "crypt",
    method: "Bebe a vitae de outros Membros.",
    scene: "O cálice espera sobre a pedra. Do outro lado da cripta, outro imortal conhece o preço do pacto.",
  },
  Cortador: {
    group: "Discretos",
    color: "#e5b38b",
    art: "home",
    method: "Alimenta-se entre familiares e íntimos.",
    scene: "Ainda guardam seu lugar à mesa. Quando a louça silencia, a casa volta a confiar em você.",
  },
  Consensualista: {
    group: "Sociais",
    color: "#b8d1bf",
    art: "clinic",
    method: "Pede consentimento antes de beber.",
    scene: "O consultório já fechou. Você espera pela resposta antes de estender a mão.",
  },
  Fazendeiro: {
    group: "Discretos",
    color: "#a3caa0",
    art: "forest",
    method: "Segue rastros de animais à noite.",
    scene: "A cidade fica para trás. Entre raízes molhadas, um coração pequeno quebra o silêncio.",
  },
  Osíris: {
    group: "Sociais",
    color: "#e7c181",
    art: "shrine",
    method: "Recebe sangue de seguidores devotos.",
    scene: "As velas se inclinam com a porta. A última pessoa da procissão fica para a oferenda.",
  },
  Sandman: {
    group: "Discretos",
    color: "#bccbeb",
    art: "bedroom",
    method: "Visita mortais enquanto dormem.",
    scene: "O luar atravessa a cortina. Do lado de dentro, a respiração continua tranquila.",
  },
  "Rainha da Cena": {
    group: "Sociais",
    color: "#ed92c0",
    art: "club",
    method: "Escolhe suas presas dentro da cena.",
    scene: "O baixo faz vibrar o balcão. A fila se abre para quem conhece seu rosto.",
  },
  Extorsionário: {
    group: "Violentos",
    color: "#e6aa72",
    art: "shops",
    method: "Cobra proteção em sangue.",
    scene: "As lojas baixam as grades. Uma luz permanece acesa para acertar a dívida da noite.",
  },
  Sereia: {
    group: "Sociais",
    color: "#e19ba9",
    art: "lounge",
    method: "Seduz suas presas em encontros íntimos.",
    scene: "Duas taças repousam no balcão. Quando a música termina, o encontro continua.",
  },
};
const filters = ["Todos", "Violentos", "Sociais", "Discretos"] as const;
function title(name: string) {
  return name === "Sandman" ? "João Pestana" : name.split(" (")[0];
}
function sceneFor(entry: Entry) {
  return scenes[entry.name.split(" (")[0]];
}
function delta(n: number) {
  return (n > 0 ? "+" : "") + n;
}
function consequence(entry: Entry) {
  if (entry.bloodPotencyDelta) return "Caça Membros";
  if (entry.humanityDelta) return "Humanidade " + delta(entry.humanityDelta);
  return entry.grantsAdvantages[0]?.name.split(" (")[0] ?? "Disciplina +1";
}
export type HuntChoice = {
  name: string;
  spec: number;
  disc: number;
  contacts: number;
  power: SlotPower | undefined;
};
interface Props {
  entries: Entry[];
  hunt: HuntChoice;
  selected: Entry;
  disciplines: Discipline[];
  powers: SlotPower[];
  confirmedName: string;
  sealed: boolean;
  advance: () => void;
  playV5Sfx: PlayV5Sfx;
  ready: boolean;
  inspect: (name: string) => void;
  change: (choice: HuntChoice) => void;
}
export function HuntArchive({
  entries,
  hunt,
  selected,
  disciplines,
  powers,
  confirmedName,
  sealed,
  advance,
  playV5Sfx,
  ready,
  inspect,
  change,
}: Props) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todos");
  const [pickerOpen, setPickerOpen] = useState(!hunt.name);
  const [turning, setTurning] = useState(false);
  const archive = useRef<HTMLElement>(null);
  const live = usePosterMotion(archive);
  const [hover, setHover] = useState<Style>();
  const [opening, setOpening] = useState<{ name: string; group: Style }>();
  useEffect(() => {
    if (sealed) {
      setPickerOpen(false);
      setHover(undefined);
      archive.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [sealed]);
  const catalogId = useId();
  const lastFlash = useRef(-Infinity);
  const choices = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);

  const shown = entries.filter((entry) => filter === "Todos" || sceneFor(entry)?.group === filter);
  function choose(entry: Entry) {
    if (sealed || opening) return;
    const group = sceneFor(entry)?.group;
    setHover(undefined);
    const cut = live && group && (pickerOpen || group !== scene?.group);
    setTurning(!cut && !pickerOpen);
    if (cut && group) setOpening({ name: entry.name, group });
    else show(entry.name);
  }
  function show(name: string) {
    inspect(name);
    setFilter("Todos");
    archive.current?.scrollIntoView({ block: "start", behavior: "instant" });
    panel.current?.scrollTo({ top: 0 });
    setPickerOpen(false);
    if (pickerOpen || window.matchMedia("(max-width: 767px)").matches) {
      requestAnimationFrame(() => {
        choices.current?.focus({ preventScroll: true });
        choices.current?.closest(".studio-main")?.scrollTo({ top: 0 });
      });
    }
  }
  useEffect(() => {
    if (!opening && !pickerOpen && !sealed) choices.current?.focus({ preventScroll: true });
  }, [opening, pickerOpen, sealed]);
  const scene = sceneFor(selected);
  const zone = (entry: Entry) =>
    String(entries.findIndex((item) => item.name === entry.name) + 1).padStart(2, "0");
  const category = scene?.group ?? "Todos";
  const active = opening?.group ?? hover ?? (hunt.name ? category : filter);
  const transition = sealed ? (scene?.group ?? "Discretos") : opening?.group;
  const host = archive.current?.closest(".ritual-studio");
  const tint = scene ? atmosphere[scene.group] : "#17101855";
  const en =
    selected.name.match(/\((.+)\)$/)?.[1] ??
    ({ Sandman: "Sandman", Extorsionário: "Extortionist" } as Record<string, string>)[selected.name];
  const discipline = selected.disciplineOptions[hunt.disc];
  const pending = [
    !selected.specialtyOptions[hunt.spec] && "especialidade",
    !discipline && "disciplina",
    discipline && !ready && !powers.some((p) => p.name === hunt.power?.name) && "poder de " + discipline,
  ].filter(Boolean);
  return (
    <section
      ref={archive}
      className="hunt-archive"
      data-grid={pickerOpen}
      data-group={active}
      data-cut={transition}
      inert={!!transition}
      aria-label="Os arquivos da caçada"
    >
      <HuntStageBackdrop group={active} live={live} />
      {transition && host && (
        <HuntTransitionOverlay
          host={host}
          group={transition}
          live={live}
          full={sealed}
          lastFlash={lastFlash}
          reveal={() => {
            if (opening) show(opening.name);
          }}
          finish={() => {
            setOpening(undefined);
            if (sealed) advance();
          }}
          playV5Sfx={playV5Sfx}
        />
      )}
      <header className="hunt-night">
        <div>
          Madrugada 03:30 • Territórios de caça<h2>A caçada</h2>
          <small>Atmosfera // {tags[active]}</small>
        </div>
        {hunt.name && (
          <button
            type="button"
            aria-expanded={pickerOpen}
            aria-controls={catalogId}
            onClick={() => {
              setTurning(false);
              setPickerOpen(!pickerOpen);
              setFilter("Todos");
            }}
          >
            {pickerOpen ? "Voltar ao recibo" : "Ver mural"}
          </button>
        )}
      </header>
      <aside id={catalogId} className="hunt-index">
        {pickerOpen && (
          <>
            <div className="hunt-filters" role="group" aria-label="Estilo de caça">
              {filters.map((f) => (
                <button
                  type="button"
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => {
                    setHover(undefined);
                    setFilter(f);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
            <p>{shown.length} territórios • escolha como você se alimenta</p>
          </>
        )}
        <div key={filter} className="hunt-catalog" aria-label="Predadores">
          {shown.map((entry, index) => (
            <button
              type="button"
              key={entry.name}
              data-group={sceneFor(entry)?.group}
              style={{ "--delay": Math.min(index * 22, 220) + "ms" } as CSSProperties}
              className="hunt-entry"
              aria-pressed={hunt.name === entry.name}
              onPointerEnter={(event) => {
                if (!pickerOpen || event.pointerType !== "mouse" || !matchMedia("(pointer:fine)").matches) return;
                setHover(sceneFor(entry)?.group);
                if (live) playV5Sfx("hunt-hover");
              }}
              onPointerLeave={() => setHover(undefined)}
              onClick={() => choose(entry)}
            >
              <b>{zone(entry)}</b>
              {pickerOpen && <PredatorEmblem name={entry.name} className="watermark" />}
              <span>
                <strong>{title(entry.name)}</strong>
                <span>{sceneFor(entry)?.method ?? entry.summary}</span>
                <small data-delta={Math.sign(entry.humanityDelta)}>{consequence(entry)}</small>
              </span>
              {confirmedName === entry.name && <Check aria-label="Predação assumida" />}
            </button>
          ))}
        </div>
      </aside>
      {!pickerOpen && hunt.name && (
        <article
          key={hunt.name}
          className="hunt-file taped"
          data-turning={turning}
          ref={panel}
          style={{ "--hunt-light": scene?.color ?? "#d9bd93" } as CSSProperties}
        >
          <header
            className="hunt-banner"
            key={hunt.name}
            style={{
              backgroundImage: `linear-gradient(90deg,#100b10ef 0%,#100b10a8 48%,#100b1020),linear-gradient(${tint},${tint}),url("/images/v5/hunt/${scene?.art ?? "alley"}.webp")`,
            }}
          >
            <div className="hunt-stamp">
              {sealed ? (
                <strong role="status">
                  {category === "Violentos"
                    ? "Presa marcada"
                    : category === "Discretos"
                      ? "Silêncio // OK"
                      : "Confirmado"}
                </strong>
              ) : (
                <>
                  <span>
                    Zona #{zone(selected)}
                    {" // "}
                    {category === "Sociais" ? "Social" : category === "Todos" ? "Livre" : category.slice(0, -1)}
                  </span>
                  <PredatorEmblem name={selected.name} />
                </>
              )}
            </div>
            <h3>{title(selected.name)}</h3>
            {en && <em lang="en">{en}</em>}
            <p>{scene?.method ?? selected.summary}</p>
          </header>
          <div className="hunt-sheet">
            <section>
              <h4 ref={choices} tabIndex={-1}>
                Você escolhe
              </h4>
              {selected.name === "Extorsionário" && (
                <fieldset>
                  <legend>Contatos e Recursos · 3/3•</legend>
                  <div className="hunt-picks">
                    {[3, 2, 1, 0].map((n) => (
                      <button
                        type="button"
                        key={n}
                        aria-pressed={hunt.contacts === n}
                        onClick={() => change({ ...hunt, contacts: n })}
                      >
                        {n} Contatos · {3 - n} Recursos
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              <fieldset>
                <legend>Especialidade da caça</legend>
                <div className="hunt-picks">
                  {selected.specialtyOptions.map((sp, i) => (
                    <button
                      type="button"
                      key={sp.skill + sp.label}
                      aria-pressed={hunt.spec === i}
                      onClick={() => change({ ...hunt, spec: i })}
                    >
                      <small>{SKILLS.find((k) => k.key === sp.skill)?.label}</small>
                      <strong>{sp.label.match(/\((.+)\)$/)?.[1] ?? sp.label}</strong>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Disciplina da caça · +1•</legend>
                <div className="hunt-picks">
                  {selected.disciplineOptions.map((d, i) => {
                    const level = disciplines.find((base) => base.name === d)?.level ?? 0;
                    return (
                      <button
                        type="button"
                        key={d}
                        aria-pressed={hunt.disc === i}
                        onClick={() => {
                          if (hunt.disc !== i) change({ ...hunt, disc: i, power: undefined });
                        }}
                      >
                        <span>
                          <DisciplineFace compact name={d} />
                        </span>
                        <small>{level ? `Sobe de ${level}• para ${level + 1}•` : "Nova Disciplina · 1•"}</small>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {discipline && (
                <PowerSlot
                  key={discipline}
                  label={"Poder da caça · " + discipline}
                  huntDiscipline={discipline}
                  modalTitle={"Poder de " + discipline}
                  options={powers}
                  value={hunt.power}
                  onChange={(power) => change({ ...hunt, power })}
                />
              )}
            </section>
            <section>
              <h4>Você recebe</h4>
              <ul className="hunt-yields">
                {selected.grantsAdvantages.map((g) => (
                  <li key={g.name} data-kind={g.type === "flaw" ? "loss" : "gain"} title={g.description}>
                    {g.type === "flaw" ? "Defeito" : "Vantagem"} · {g.name} · {g.dots}•
                  </li>
                ))}
                {selected.name === "Extorsionário" && (
                  <>
                    {hunt.contacts > 0 && <li>Contatos · {hunt.contacts}•</li>}
                    {hunt.contacts < 3 && <li>Recursos · {3 - hunt.contacts}•</li>}
                  </>
                )}
                {!!selected.humanityDelta && (
                  <li data-kind={selected.humanityDelta < 0 ? "loss" : "gain"}>
                    Humanidade {delta(selected.humanityDelta)}
                  </li>
                )}
                {!!selected.bloodPotencyDelta && <li>Potência do Sangue {delta(selected.bloodPotencyDelta)}</li>}
                {!selected.grantsAdvantages.length && !selected.humanityDelta && !selected.bloodPotencyDelta && (
                  <li>Disciplina +1•</li>
                )}
              </ul>
              <p className="hunt-note">
                <b>Notas da madrugada</b>
                {scene?.scene ?? selected.summary}
              </p>
            </section>
          </div>
          {!!pending.length && (
            <p className="hunt-status" role="status">
              Falta escolher {pending.join(" e ")}.
            </p>
          )}
        </article>
      )}
    </section>
  );
}
