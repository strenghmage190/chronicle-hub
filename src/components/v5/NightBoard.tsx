"use client";
import { useState, useEffect, type ReactNode } from "react";
import { readLayout, moveBlock, titles, type Layout } from "@/lib/v5/nightLayout";
import { VampModal } from "../character/wizard/V5Poster";
import { doc, getDocFromServer, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import "@fontsource/special-elite/latin-400.css";
import "./night-board.css";

export function NightBoard({ id, toolbar, blocks }: { id: string; toolbar: ReactNode; blocks: ReactNode[] }) {
  const key = "v5.board." + id;
  const [layout, update] = useState(() => readLayout(null));
  const [active, select] = useState(0);
  const [small, resize] = useState(false);
  const [failed, fail] = useState(false);
  const tabs = layout.tabs ?? small;
  function save(next: Layout) {
    update(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    const media = matchMedia("(max-width: 1023px)");
    function adapt() {
      resize(media.matches);
    }
    adapt();
    media.addEventListener("change", adapt);
    try {
      update(readLayout(localStorage.getItem(key)));
    } catch {
      fail(true);
    }
    return () => media.removeEventListener("change", adapt);
  }, [key]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() !== "m" ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat ||
        e.isComposing ||
        e.defaultPrevented ||
        document.querySelector("dialog[open],[role=dialog]") ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable || e.target.matches("input,select,textarea")))
      )
        return;
      save({ ...layout, tabs: !tabs });
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });
  return (
    <div className="night-board">
      <div className="nb-tools">
        {toolbar}
        <button aria-pressed={!tabs} onClick={() => save({ ...layout, tabs: false })}>
          Mural
        </button>
        <button aria-pressed={tabs} onClick={() => save({ ...layout, tabs: true })}>
          Abas
        </button>
        <button onClick={() => save(readLayout(null))}>Resetar layout</button>
        {failed && <small>Layout temporário</small>}
      </div>
      {tabs && (
        <nav className="nb-tabs" aria-label="Blocos da ficha">
          {titles.map((title, i) => (
            <button key={title} aria-pressed={active === i} onClick={() => select(i)}>
              {title}
            </button>
          ))}
        </nav>
      )}
      <div className="nb-grid" data-tabs={tabs}>
        {layout.order.map((id, index) => {
          const folded = !tabs && layout.folded.includes(id);
          return (
            <article key={id} hidden={tabs && id !== active}>
              <header>
                <span>0{id + 1} /</span>
                <h2>
                  {
                    [
                      "A Máscara & Vitais",
                      "Sangue & Disciplinas",
                      "Atributos & Perícias",
                      "A Teia",
                      "Refúgio & Vantagens",
                      "Diário & Equipamentos",
                    ][id]
                  }
                </h2>
                {!tabs && (
                  <>
                    <span aria-hidden>::</span>
                    {[-1, 1].map((d) => (
                      <button
                        key={d}
                        disabled={layout.order[index + d] === undefined}
                        aria-label={(d < 0 ? "Subir " : "Descer ") + titles[id]}
                        onClick={() => save({ ...layout, order: moveBlock(layout.order, index, d) })}
                      >
                        {d < 0 ? "↑" : "↓"}
                      </button>
                    ))}
                    <button
                      aria-expanded={!folded}
                      aria-label={(folded ? "Expandir " : "Recolher ") + titles[id]}
                      onClick={() =>
                        save({
                          ...layout,
                          folded: folded ? layout.folded.filter((n) => n !== id) : [...layout.folded, id],
                        })
                      }
                    >
                      {folded ? "+" : "−"}
                    </button>
                  </>
                )}
              </header>
              <div hidden={folded} className="nb-body">
                {blocks[id]}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function SealedNotes({ uid, campaign, id }: { uid: string; campaign: string; id: string }) {
  const [open, toggle] = useState(false);
  const [text, set] = useState<string>();
  const [state, status] = useState("");
  async function load() {
    toggle(true);
    status("Abrindo…");
    try {
      const snap = await getDocFromServer(
        doc(requireFirebaseDb(), "campaigns", campaign, "characters", id, "v5Notes", uid),
      );
      set(snap.get("text") ?? "");
      status("");
    } catch {
      status("Falha ao abrir. Feche e tente novamente.");
    }
  }
  return (
    <>
      <button className="nb-seal" onClick={() => (text === undefined ? void load() : toggle(true))}>
        ✉ Notas privadas · Só você
      </button>
      {open && (
        <VampModal title="Só você · Notas privadas" close={() => toggle(false)}>
          {text !== undefined && (
            <>
              <textarea
                aria-label="Notas privadas"
                rows={9}
                maxLength={20000}
                value={text}
                disabled={state === "Salvando…"}
                onChange={(e) => {
                  set(e.target.value);
                  status("Rascunho");
                }}
              />
              <button
                disabled={state === "Salvando…"}
                onClick={async () => {
                  status("Salvando…");
                  try {
                    await setDoc(
                      doc(requireFirebaseDb(), "campaigns", campaign, "characters", id, "v5Notes", uid),
                      { text },
                    );
                    status("✓ Salvo");
                  } catch {
                    status("Falha ao salvar. Tente novamente.");
                  }
                }}
              >
                Salvar nota
              </button>
            </>
          )}{" "}
          <small role="status">{state}</small>
        </VampModal>
      )}
    </>
  );
}
