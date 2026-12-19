import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { BookOpen, ZoomIn } from "lucide-react";
import { cardArt } from "@/lib/systems/etmosLexicon";
import { Card } from "./Editor";
import { WordBanner } from "./Mural";

export const categories = ["Função", "Objeto", "Características", "Complementos"] as const;
export type Category = (typeof categories)[number];
type Choices = Record<Category, string[]>;

type Props = {
  words: string;
  derived: string;
  terms: string[];
  category: Category | null;
  choices: Choices;
  pick: (category: Category | null) => void;
  choose: (category: Category, term: string) => void;
  enlarge: (term: string) => void;
  help: () => void;
};

export function SpellCards({ words, derived, terms, category, choices, pick, choose, enlarge, help }: Props) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  function cancel() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => cancel, []);
  function hold(term: string) {
    return {
      onPointerDown(event: PointerEvent) {
        cancel();
        held.current = false;
        if (event.pointerType !== "touch" || !cardArt(term)) return;
        timer.current = setTimeout(() => {
          held.current = true;
          enlarge(term);
        }, 500);
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onClickCapture(event: MouseEvent) {
        if (held.current && event.detail) event.stopPropagation();
        held.current = false;
      },
    };
  }
  const [action, object, ...suffix] = terms;
  return (
    <>
      <div className="eg-line">
        <div className="eg-hand">
          {terms.map((term, i) => {
            const group =
              i < 2
                ? categories[i]
                : choices.Complementos.includes(term)
                  ? "Complementos"
                  : "Características";
            return (
              <button
                type="button"
                key={i}
                aria-label={group + " · " + (term || "Escolher")}
                title={term || group}
                {...hold(term)}
                onClick={() => pick(group)}
              >
                {cardArt(term) ? <Card key={term} term={term} /> : <span>{term || group}</span>}
              </button>
            );
          })}
        </div>
        <WordBanner example={words} terms={derived ? [...terms, derived] : terms} live />
        <button
          type="button"
          className="eg-help"
          aria-label="Como conjurar"
          title="Como conjurar"
          onClick={help}
        >
          <BookOpen size={19} />
        </button>
      </div>
      {category ? (
        <>
          <nav className="eg-categories" aria-label="Tipo de partícula">
            {categories.map((group) => (
              <button
                type="button"
                key={group}
                aria-current={group === category ? "page" : undefined}
                onClick={() => pick(group)}
              >
                {group}
              </button>
            ))}
          </nav>
          {!choices[category].length && (
            <p>Sem opções disponíveis. Confira a Formação e o Grimório na edição da ficha.</p>
          )}
          <div className="eg-library">
            {choices[category].map((term) => (
              <div key={term}>
                <button
                  type="button"
                  aria-pressed={
                    category === "Função"
                      ? action === term
                      : category === "Objeto"
                        ? object === term
                        : suffix.includes(term)
                  }
                  {...hold(term)}
                  onClick={() => choose(category, term)}
                >
                  <Card term={term} />
                  <span>{term}</span>
                </button>
                {cardArt(term) && (
                  <button type="button" onClick={() => enlarge(term)} aria-label={"Ampliar " + term}>
                    <ZoomIn size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="et-mark" onClick={() => pick(null)}>
            Voltar à conjuração
          </button>
        </>
      ) : (
        <div className="eg-add">
          {(["Características", "Complementos"] as const).map((group) => {
            const count = suffix.filter((t) => choices[group].includes(t)).length;
            return (
              <button type="button" key={group} onClick={() => pick(group)}>
                {count ? group + " · " + count : "+ " + group.slice(0, -1)}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
