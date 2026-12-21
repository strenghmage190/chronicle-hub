import { Disc3, Radio, Zap } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ATTRIBUTE_CATEGORY_LABELS, ATTRIBUTES } from "@/lib/v5/constants";
import type { AttributesMap } from "@/lib/v5/types";
import { suggestSpread } from "@/lib/systems/wizardRules";
import { AllocationLoop, usePosterMotion, posterMedia, type PlayV5Sfx } from "./V5Poster";
import "./blood-allocation.css";

export { suggestSpread };
const categories = ["physical", "social", "mental"] as const;
type Category = (typeof categories)[number];
type Trait<K> = { key: K; category: Category; label: string };
type Targets = Record<1 | 2 | 3 | 4, number>;
const levels = [4, 3, 2, 1] as const;

export function fitSkillSpread<K extends string>(
  traits: readonly Trait<K>[],
  targets: Targets,
  values: Record<K, number>,
) {
  const available = { ...targets };
  const next = { ...values };
  for (const { key } of traits) {
    const level = values[key] as keyof Targets;
    if (available[level] > 0) available[level]--;
    else next[key] = 0;
  }
  return next;
}

const skillGroups = { physical: "Físicas", social: "Sociais", mental: "Mentais" };

const covers = {
  physical: { title: "A Carne", art: posterMedia.hand, Icon: Zap },
  social: { title: "A Lábia", art: posterMedia.moth, Icon: Disc3 },
  mental: { title: "A Mente", art: posterMedia.raven, Icon: Radio },
};
const notes: Record<string, string> = {
  strength: "Mão pesada. Quando a conversa acaba, você resolve no primeiro soco.",
  dexterity: "Você desvia antes mesmo do cara terminar de puxar a arma.",
  stamina: "Bateu, levou, levantou. Nem a madrugada te derruba.",
  charisma: "Entrou no rolê, todo mundo virou o pescoço.",
  manipulation: "Você vende o próprio segredo e ainda faz o cara agradecer.",
  composure: "Olho gelado. A Besta grita lá dentro, mas você não pisca.",
  intelligence: "Cérebro afiado. Só cuidado pra não pensar demais quando o sangue ferver.",
  wits: "Você lê a esquina inteira em meio segundo.",
  resolve: "Teimoso feito asfalto rachado. Não desiste nunca.",
  empty: "Carimba o teu 4 onde o passado deixou a marca mais funda.",
};

export function DerivedSheet({
  attributes,
  health,
  willpower,
}: {
  attributes: AttributesMap;
  health: number;
  willpower: number;
}) {
  const highest = ATTRIBUTES.find(({ key }) => attributes[key] === 4)?.key ?? "empty";
  return (
    <section className="press-sheet taped" aria-live="polite">
      <h3>Derivados ao vivo</h3>
      <div className="press-tracks">
        {(
          [
            ["Vitalidade", "Vigor + 3", health],
            ["Força de vontade", "Autocontrole + Perseverança", willpower],
          ] as const
        ).map(([label, formula, value]) => (
          <div key={label}>
            <b key={value}>{value}</b>
            <strong>{label}</strong>
            <small>{formula}</small>
            <div aria-hidden="true">
              {Array.from({ length: value }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="press-note" key={highest}>
        {notes[highest]}
      </p>
    </section>
  );
}

function folded(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
const ritualLabels: Partial<Record<string, string>> = {
  academics: "Acadêmicos",
  science: "Ciência",
  resolve: "Perseverança",
  larceny: "Furto",
};

function Stitch() {
  const mask = useId();
  return <svg className="press-stitch" aria-hidden="true">
    <mask id={mask}>
      <rect width="100%" height="100%" fill="none" stroke="white" strokeWidth="6" pathLength="100" strokeDasharray="100"/>
    </mask>
    <rect width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="3"
      strokeDasharray="5 4" mask={"url(#"+mask+")"}/>
  </svg>;
}

export function BloodAllocation<K extends string>({
  traits,
  targets,
  values,
  change,
  skill = false,
  house,
  extra,
  trayHeader,
  trayShortcut,
  nosferatu,
  playV5Sfx,
  children,
}: {
  traits: readonly Trait<K>[];
  targets: Targets;
  values: Record<K, number>;
  change: (values: Record<K, number>) => void;
  skill?: boolean;
  nosferatu?: boolean;
  playV5Sfx: PlayV5Sfx;
  house: boolean;
  extra?: (key: K) => ReactNode;
  trayHeader?: ReactNode;
  trayShortcut?: ReactNode;
  children?: ReactNode;
}) {
  const [preferredLevel, setPreferredLevel] = useState<keyof Targets>();

  const [search, setSearch] = useState("");
  const [warning, warn] = useState<{ key: K; level: number }>();
  const query = folded(search);
  const matches = ({ key, label }: Trait<K>) => folded(label + " " + (ritualLabels[key] ?? "")).includes(query);
  const remaining = { ...targets };
  let marked = 0;
  for (const { key } of traits) {
    const level = values[key];
    if (level > 0) marked++;
    if (level >= 1 && level <= 4) remaining[level as keyof Targets]--;
  }

  const nextLevel = preferredLevel && targets[preferredLevel] ? preferredLevel : levels.find((level) => remaining[level] > 0);
  const groups = categories.map((group) => {
    const members = traits.filter((trait) => trait.category === group);
    return { group, members, count: members.filter((trait) => values[trait.key] > 0).length };
  });
  const total = levels.reduce((sum, level) => sum + targets[level], 0);
  const complete = marked === total && levels.every((level) => remaining[level] === 0);

  const board = useRef<HTMLElement>(null);
  const live = usePosterMotion(board);
  const previous = useRef({values,complete});
  const [wave, setWave] = useState(false);
  const [effects, setEffects] = useState<K[]>([]);
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = {values,complete};
    if (!live) {
      setWave(false);
      setEffects(old => old.length ? [] : old);
      return;
    }
    if (before.values === values) return;
    const added = traits.filter(({key}) => skill
      ? !before.values[key] && values[key] > 0
      : before.values[key] !== 4 && values[key] === 4);
    if (added.length) {
      setEffects(old=>[...new Set([...old,...added.map(t=>t.key)])]);
      playV5Sfx(skill ? "patch-sew" : "attr-burst");
    }
    if (!skill && !before.complete && complete) {
      setWave(true);
      playV5Sfx("attr-wave");
    }
    if (!complete) setWave(false);
  },[live,values,complete,traits,skill,playV5Sfx]);

  function clear() {
    const next = { ...values };
    for (const { key } of traits) next[key] = 0;
    setPreferredLevel(undefined);
    warn(undefined);
    change(next);
  }

  function assign(key: K, level: number) {
    if (level && !house && !(remaining[level as keyof Targets] > 0)) {
      warn({ key, level });
      playV5Sfx("error");
      return;
    }
    warn(undefined);
    if (!level || (!skill && level !== 4)) setEffects(old=>old.filter(k=>k!==key));
    if (level === preferredLevel && remaining[preferredLevel] === 1) setPreferredLevel(undefined);
    if (level && (skill ? values[key] > 0 : level !== 4)) playV5Sfx(skill ? "patch" : "stamp");
    change({ ...values, [key]: level });
  }
  const hits = traits.filter(matches).length;
  return (
    <section
      ref={board}
      data-wave={wave || undefined}
      onAnimationEnd={e=>{ if(e.animationName==="press-wave") setWave(false); }}
      className="press-board"
      data-skills={skill}
      aria-label={skill ? "Distribuição de perícias" : "Distribuição de atributos"}
    >
      <AllocationLoop skill={skill} live={live} />
      <header className="press-head">
        <small>MADRUGADA {skill ? "03:48 • O QUE VOCÊ SABE FAZER NA RUA" : "03:40 • CORPO, LÁBIA E MENTE"}</small>{" "}
        <b>PASSO {skill ? "V" : "IV"}</b>
        <h2>{skill ? "Como você sobrevive na rua?" : "Carne, lábia e mente"}</h2>
        {!skill && <p>Distribua as marcas que o passado deixou antes de virar a noite.</p>}
      </header>
      {trayHeader}
      <section className="press-bank" aria-label="Banco de carimbos">
        <div className="press-stamps">
          {levels
            .filter((level) => targets[level] > 0)
            .map((level, i) => {
              const left = remaining[level],
                used = targets[level] - left;
              const error = left < 0 || warning?.level === level;
              return (
                <button
                  key={level}
                  type="button"
                  style={{ animationDelay: 25 * i + "ms" }}
                  aria-pressed={nextLevel === level}
                  data-full={left === 0}
                  data-error={error}
                  onClick={() => {
                    warn(undefined);
                    setPreferredLevel(level);
                    playV5Sfx("stamp");
                  }}
                >
                  <strong>{level}</strong>
                  <span>Aplicar {level}</span>
                  <small>
                    {used}/{targets[level]}
                  </small>
                  <i aria-hidden="true">
                    {Array.from({ length: targets[level] }, (_, j) => (
                      <i key={j} data-used={j < used} />
                    ))}
                  </i>
                  <b>
                    {error ? (
                      "Devolva " + Math.max(1, -left)
                    ) : !left ? (
                      <>
                        <em>✓</em> {level === nextLevel ? "Devolver" : "Completa"}
                      </>
                    ) : nextLevel === level ? (
                      "Selecionado"
                    ) : (
                      "Disponível"
                    )}
                  </b>
                </button>
              );
            })}
        </div>
        <div className="press-tools">
          {!skill && (
            <button
              type="button"
              onClick={() => {
                warn(undefined);
                setPreferredLevel(undefined);
                change(suggestSpread(traits, targets, values));
                playV5Sfx("stamp");
              }}
            >
              ✦ Sugerir distribuição
            </button>
          )}
          <button type="button" className="press-clear" disabled={!marked} onClick={clear}>
            Limpar
          </button>
          <output>
            {complete ? "✓ " : ""}
            {marked}/{total} {skill ? "marcadas" : "marcados"}
          </output>
          {trayShortcut}
        </div>
        {skill && (
          <div className="press-search">
            <input
              aria-label="Buscar perícia"
              placeholder="Buscar perícia... (ex: furt, briga)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" aria-label="Limpar busca" onClick={() => setSearch("")}>
              ×
            </button>
            <output>{hits ? hits + " de " + traits.length : "Nenhuma perícia com esse nome na rua."}</output>
          </div>
        )}
        <p>Toque no nome para aplicar o carimbo ou na marca atual para devolver.</p>
      </section>
      <div className="press-columns">
        {groups.map(({ group, members, count }, index) => {
          const { title, Icon, art } = covers[group];
          return (
            <section
              className="press-cover"
              data-group={group}
              key={group}
              style={{ animationDelay: (skill ? 100 + index * 40 : 70 + index * 45) + "ms" }}
            >
              <header>
                <h3>{skill ? skillGroups[group] : title}</h3>
                <small>{skill ? title : ATTRIBUTE_CATEGORY_LABELS[group]}</small>
                <b>
                  {count}/{members.length}
                </b>
              </header>
              <div
                className="press-art"
                aria-hidden="true"
                style={art ? { backgroundImage: 'url("' + art + '")' } : undefined}
              >
                {!art && <Icon />}
              </div>
              {members.map((trait) => {
                const { key, label } = trait;
                const name = ritualLabels[key] ?? label;
                const value = values[key] || 0;
                const locked = !value && !nextLevel;
                return (
                  <div className="press-row" key={key} data-lit={!!value} data-dim={!matches(trait)}
                    data-impact={effects.includes(key) || undefined}
                    onAnimationEnd={e=>{
                      if(["press-sew","press-burst"].includes(e.animationName)) setEffects(old=>old.filter(k=>k!==key));
                    }}>
                    {effects.includes(key) && (skill ? <Stitch/> :
                      <span className="press-burst" aria-hidden="true">
                        <svg viewBox="-50 -50 100 100" preserveAspectRatio="none">
                          {Array.from({length:8},(_,i)=><path key={i} transform={"rotate("+(i*45+20)+")"} d="M-4 -37 L0 -64 L4 -37Z"/>)}
                        </svg>
                      </span>)}
                    <button
                      type="button"
                      className="press-name"
                      id={"v5-skill-" + key}
                      aria-disabled={locked}
                      aria-label={name + ", valor atual " + value + " de 5"}
                      onClick={() => {
                        if (!locked) assign(key, value === nextLevel ? 0 : (nextLevel ?? 0));
                      }}
                    >
                      {name}
                      {key === "stamina" ? (
                        <small>+Vital.</small>
                      ) : key === "composure" || key === "resolve" ? (
                        <small>+Vontade</small>
                      ) : null}
                    </button>
                    <div className="press-rating" role="group" aria-label={name}>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <button
                          key={level}
                          type="button"
                          disabled={level === 5 && !house && value !== 5}
                          title={level === 5 && !house ? "Evolução em jogo" : undefined}
                          aria-pressed={level === value}
                          aria-label={level === value ? "Devolver " + name : "Atribuir " + level + " a " + name}
                          onClick={() => assign(key, level === value ? 0 : level)}
                        >
                          <i data-filled={level <= value} />
                        </button>
                      ))}
                      <strong>{value || "—"}</strong>
                    </div>
                    {!skill && value === 4 && <b className="press-best">★ Maior 4</b>}
                    {extra?.(key)}
                    {warning?.key === key && (
                      <div role="alert" className="press-error">
                        {targets[warning.level as keyof Targets] ? "Cota cheia. Devolva 1 de nível " + warning.level + "." : "Nível indisponível neste perfil."}
                      </div>
                    )}
                  </div>
                );
              })}
              {nosferatu && group === "social" && <p>Perdição Repulsivo ativa: disfarce social dói (-2 dados).</p>}
            </section>
          );
        })}
      </div>
      {children}
    </section>
  );
}
