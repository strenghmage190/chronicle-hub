"use client";
import { Broadside, FireSerpent } from "./Cordel";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { choiceHints } from "./choiceHints";
import {
  Clover,
  Eclipse,
  Flame,
  Drama,
  Feather,
  Compass,
  Camera,
  Orbit,
  GraduationCap,
  Footprints,
  Gem,
  Library,
  Lightbulb,
  Shield,
  Bike,
  Brush,
  Eye,
  Leaf,
  Sparkles,
  Ear,
  Moon,
  Bird,
  Sun,
  BookOpen,
  Hand,
  Check,
  Search,
  Star,
  X,
} from "lucide-react";
import { attributes, limits, quotas, type Etmos } from "@/lib/systems/etmos";
import { cardArt, codeOf, composeWords, skills } from "@/lib/systems/etmosLexicon";
const symbols: Record<string, typeof Sun> = {
  Viajado: Compass,
  "Memória fotográfica": Camera,
  "Criado em dois mundos": Orbit,
  "Aluno modelo": GraduationCap,
  Atleta: Footprints,
  "Berço de ouro": Gem,
  "Ensino formal mundano": Library,
  "Inteligência das ruas": Lightbulb,
  "Treinamento formal em combate": Shield,
  Piloto: Bike,
  Artista: Brush,
  Perspicácia: Eye,
  Herbologia: Leaf,
  Dedicado: Star,
  "Afinidade natural": Leaf,
  "Audição sensível": Ear,
  "Visão no escuro": Moon,
  Voo: Bird,
  "Charme fantástico": Sparkles,
  "Criado no Fantástico": Star,
  "Espírito forte": Flame,
  Metamorfo: Drama,
  Sortudo: Clover,
  "Mão na massa": Hand,
  "Meio humano": Eclipse,
  "Orador prodígio": Feather,
};
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export function WordPreview({ data }: { data: Etmos }) {
  const action = data.actions.at(-1);
  const object = data.objects.at(-1);
  const trait = data.traits.at(-1);
  const example = action && object ? composeWords(action, object, trait ? [trait] : [], "").words : "";
  return <WordBanner example={example} terms={[action, object, trait]} />;
}
export function WordBanner({
  example,
  terms,
  live = false,
}: {
  example: string;
  terms: (string | undefined)[];
  live?: boolean;
}) {
  return (
    <div className="bv-words">
      <FireSerpent />
      <div>
        <p>
          {example
            ? live
              ? "Palavra de poder"
              : "Prévia das últimas cartas"
            : "Combine uma função e um objeto."}
        </p>
        <output>
          {example && <strong key={example}>{example}</strong>}
          <span>{terms.map((term) => (term ? codeOf(term) : "—")).join(" · ")}</span>
        </output>
      </div>
    </div>
  );
}

export function PrintChoices({
  terms,
  house,
  selected,
  update,
  label,
  count,
  deck,
  roots,
  trade,
  repeat,
  cap,
}: {
  terms: string[];
  house: boolean;
  selected: string[];
  update: (next: string[]) => void;
  label: string;
  count: number;
  deck: boolean;
  roots: boolean;
  trade?: "practice" | "theory";
  repeat: string[];
  cap: (term: string) => number;
}) {
  const [query, search] = useState("");
  const tipId = useId();
  const [tip, setTip] = useState<{ term: string; left: number; top: number; above: boolean } | null>(null);
  useEffect(() => {
    if (!tip) return;
    const dismiss = () => setTip(null);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [tip]);
  function explain(term: string, button: HTMLButtonElement) {
    const rect = button.getBoundingClientRect();
    const half = Math.min(144, window.innerWidth / 2 - 12);
    const above = rect.top > 140;
    setTip({ term, above, top: above ? rect.top - 8 : rect.bottom + 8,
      left: Math.max(half + 12, Math.min(window.innerWidth - half - 12, rect.left + rect.width / 2)) });
  }
  const visible = terms.filter((term) => fold(term).includes(fold(query)));
  const remove = (i: number) => update(selected.filter((_, j) => j !== i));
  return (
    <section className="print-picker" data-roots={roots || undefined} data-trade={trade} aria-label={label}>
      {tip && createPortal(
        <div id={tipId} role="tooltip" className="et-choice-tip"
          style={{ left: tip.left, top: tip.top, transform: tip.above ? "translate(-50%, -100%)" : "translateX(-50%)" }}>
          <strong>{tip.term}</strong>
          {choiceHints[tip.term] ?? "Linhagem definida pelo Mestre desta campanha."}
        </div>, document.body)}
      <div className="print-tools">
        <strong aria-live="polite">
          {label} · {selected.length}/{count}
        </strong>
        {terms.length > 12 && (
          <label>
            <Search size={16} />
            <input
              type="search"
              aria-label={"Buscar " + label}
              placeholder={deck ? "Nome ou sílaba" : roots ? "Buscar traço" : "Buscar habilidade"}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
      </div>
      {selected.length > 0 && (
        <div className="print-hand">
          {selected.map((s, i) => (
            <button key={i} type="button" aria-label={"Remover " + s} onClick={() => remove(i)}>
              {s}
              <X size={15} />
            </button>
          ))}
        </div>
      )}
      <div className={deck ? "print-deck" : "print-stickers"}>
        {visible.map((term) => {
          const n = selected.filter((t) => t === term).length;
          const repeatable = repeat.includes(term);
          const canRepeat = repeatable && n < cap(term);
          const full = !house && selected.length >= count;
          const toggle = n > 0 && (!canRepeat || full);
          const Icon = n
            ? Check
            : (symbols[term] ??
              (label === "Teórica"
                ? BookOpen
                : label === "Prática"
                  ? Hand
                  : label === "Origem"
                    ? Sun
                    : Feather));
          return (
            <button
              key={term}
              data-syllable={deck ? codeOf(term) : undefined}
              disabled={deck && full && !n}
              aria-disabled={full && !n}
              aria-describedby={tip?.term === term ? tipId : undefined}
              onMouseEnter={roots || trade ? e => explain(term, e.currentTarget) : undefined}
              onMouseLeave={() => setTip(null)}
              onFocus={roots || trade ? e => explain(term, e.currentTarget) : undefined}
              onBlur={() => setTip(null)}
              onKeyDown={e => { if (e.key === "Escape") setTip(null); }}
              type="button"
              aria-label={(toggle ? "Retirar " : "Adicionar ") + term}
              aria-pressed={!!n}
              onClick={() => !(full && !n) && (toggle ? remove(selected.indexOf(term)) : update([...selected, term]))}
            >
              {deck ? (
                <>
                  <img src={cardArt(term)} alt="" width="112" height="165" loading="lazy" />
                  {!!n && <Check />}
                </>
              ) : roots ? (
                <Broadside order={selected.indexOf(term) + 1}>
                  <Icon size={25} />
                </Broadside>
              ) : (
                <Icon size={18} />
              )}
              <span>{term}</span>
              {!!n && (trade ? repeatable : canRepeat) && (
                <b key={n} className={trade ? "bv-copies" : undefined}>
                  ×{n}
                  {canRepeat && !full ? " +" : ""}
                </b>
              )}
            </button>
          );
        })}
      </div>
      {!visible.length && (
        <button type="button" onClick={() => search("")}>
          Sem resultados · limpar busca
        </button>
      )}
    </section>
  );
}
export function Proof({ d, player, ready }: { d: Etmos; player: string; ready: boolean }) {
  return (
    <section className="print-proof">
      <div className="print-tag" aria-hidden="true">
        Brasil<span>is</span>
      </div>
      <strong>{player || "Jogador"}</strong>
      <p>{d.world} · Nível 1</p>
      <p>{d.origins.length} traços de origem</p>
      <p>
        {d.practice.length} práticas · {d.theory.length} teóricas
      </p>
      <p>{d.actions.length + d.objects.length + d.traits.length} cartas no grimório</p>
      <b>{ready ? "Pronto para a mesa" : "Em revisão"}</b>
    </section>
  );
}
export function PosterCover({
  name,
  concept,
  avatar,
  world,
}: {
  name: string;
  concept: string;
  avatar: string | null;
  world: string;
}) {
  return (
    <div className="print-cover">
      <div className="print-line">
        <Star size={15} fill="currentColor" /> Brasilis · Orador 01 <Star size={15} fill="currentColor" />
      </div>
      <img className="print-art" src={avatar || "/images/etmos/tucano.svg"} alt="" />
      <h3>{name.trim() || "Novo orador"}</h3>
      {concept && <p>{concept}</p>}
      <strong>{world}</strong>
    </div>
  );
}
export function StampIcon({ term }: { term: string }) {
  const Icon = symbols[term] ?? BookOpen;
  return <Icon size={20} aria-hidden />;
}
export function Poster({
  d,
  name,
  concept,
  avatar,
  proezas,
  full = false,
}: {
  d: Etmos;
  name: string;
  concept: string;
  avatar: string | null;
  proezas: boolean;
  full?: boolean;
}) {
  const words = [...d.actions, ...d.objects, ...d.traits],
    q = quotas(d);
  const list = [
    ...skills(d),
    ...d.rudiments,
    ...d.oral,
    d.specialty,
    d.extras[d.origins.indexOf("Afinidade natural")],
  ].filter(Boolean);
  return (
    <article className={"print-poster" + (full ? " print-full" : "")}>
      <PosterCover {...{ name, concept, avatar, world: d.world }} />
      <div className="print-info">
        <div className="print-line">
          {attributes.map((a) => (
            <span key={a}>
              {a} <b>{d[a]}</b>
            </span>
          ))}
        </div>
        <p>
          Ferimentos 0/{limits(d).wounds} · Estresse 0/{limits(d, proezas).stress}
        </p>
        {d.origins.length > 0 && <p>{d.origins.join(" • ")}</p>}
        {d.totem && <p>Totem · {d.totem}</p>}
        {list.length > 0 && <p>{list.join(" • ")}</p>}
        <div className="print-line">
          Grimório{" "}
          <span>
            {words.length} / {q.actions + q.objects + q.traits}
          </span>
        </div>
        <div className="print-spread">
          {words.map((w) => (
            <img key={w} src={cardArt(w)} alt={w} title={w} />
          ))}
        </div>
        {full && <p>{words.join(" • ")}</p>}
      </div>
    </article>
  );
}
