"use client";
import { useState, useEffect, type ReactNode } from "react";
import { readLayout, moveBlock, titles, type Layout } from "@/lib/v5/nightLayout";
import { VampModal } from "../character/wizard/V5Poster";
import { doc, getDocFromServer, setDoc } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import "@fontsource/special-elite/latin-400.css";
import "./night-board.css";
import { NightColumns, type NightColumn } from "./NightColumns";
import "./night-columns.css";

export function NightBoard({
  id,
  leftToolbar,
  statusBadge,
  toolbar,
  editing,
  columns,
  blocks,
}: {
  id: string;
  leftToolbar?: ReactNode;
  statusBadge?: ReactNode;
  toolbar: ReactNode;
  editing: boolean;
  columns: NightColumn[];
  blocks: ReactNode[];
}) {
  const key = "v5.board." + id;
  const [layout, update] = useState(() => readLayout(null));
  const [active, select] = useState(0);

  const [toolsOpen, setToolsOpen] = useState(false);
  const [failed, fail] = useState(false);
  const tabs = layout.tabs === true;
  const compact = layout.tabs === undefined;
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
    try {
      update(readLayout(localStorage.getItem(key)));
    } catch {
      fail(true);
    }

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
    <div className="night-board" data-compact={compact}>
      <header className="nb-topbar no-print">
        <div className="nb-topbar-left">
          {leftToolbar}
          {statusBadge}
          {compact && <button type="button" className="nv-tools v5-btn-secondary"
            aria-expanded={toolsOpen} onClick={() => setToolsOpen(!toolsOpen)}>Ações</button>}
        </div>
        <div className="nb-topbar-right" data-open={toolsOpen}>
          {toolbar}
          <div className="nb-group">
            {compact && <select className="nv-mode input-dark" aria-label="Modo de visualização"
              value="columns" onChange={event => save({ ...layout, tabs: event.target.value === "tabs" })}>
              <option value="columns">Colunas</option>
              <option value="board">Mural</option>
              <option value="tabs">Abas</option>
            </select>}
            <div className="nb-segment" role="group" aria-label="Modo de visualização">
              <button type="button" aria-pressed={compact} onClick={() => save({ ...layout, tabs: undefined })}>
                Colunas
              </button>
              <button type="button" aria-pressed={layout.tabs === false} onClick={() => save({ ...layout, tabs: false })}>
                Mural
              </button>
              <button type="button" aria-pressed={tabs} onClick={() => save({ ...layout, tabs: true })}>
                Abas
              </button>
            </div>
            {!compact && <button type="button" className="v5-btn-ghost" onClick={() => save(readLayout(null))}>
              Resetar
            </button>}
          </div>
          {failed && <small className="text-[11px] text-[var(--v5-paper-muted)]">Layout temporário</small>}
        </div>
      </header>
      {tabs && (
        <nav className="nb-tabs no-print" aria-label="Blocos da ficha">
          {titles.map((title, i) => (
            <button type="button" key={title} aria-pressed={active === i} onClick={() => select(i)}>
              {title}
            </button>
          ))}
        </nav>
      )}
      {compact ? <NightColumns editing={editing} columns={columns} /> : (
      <div className="nb-grid" data-tabs={tabs}>
        {layout.order.map((id, index) => {
          const folded = !tabs && layout.folded.includes(id);
          return (
            <article key={id} data-block={id} hidden={tabs && id !== active}>
              <header>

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
                  <div className="nb-block-controls">
                    {[-1, 1].map((d) => (
                      <button
                        type="button"
                        key={d}
                        disabled={layout.order[index + d] === undefined}
                        aria-label={(d < 0 ? "Subir " : "Descer ") + titles[id]}
                        onClick={() => save({ ...layout, order: moveBlock(layout.order, index, d) })}
                      >
                        {d < 0 ? "↑" : "↓"}
                      </button>
                    ))}
                    <button
                      type="button"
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
                  </div>
                )}
              </header>
              <div hidden={folded} className="nb-body">
                {blocks[id]}
              </div>
            </article>
          );
        })}
      </div>
      )}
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
      <button
        type="button"
        className="nb-seal w-full"
        onClick={() => (text === undefined ? void load() : toggle(true))}
      >
        ✉ Notas privadas · Só você
      </button>
      {open && (
        <VampModal
          title="Só você · Notas privadas"
          subtitle="Criptografado na sua conta · invisível ao restante da mesa"
          variant="schrecknet"
          close={() => toggle(false)}
          footer={
            <>
              <small role="status" className="mr-auto font-mono-num text-xs text-[#39ff14]">
                {state}
              </small>
              <button
                type="button"
                className="v5-btn-secondary"
                onClick={() => toggle(false)}
              >
                Fechar
              </button>
              {text !== undefined && (
                <button
                  type="button"
                  className="v5-btn-primary"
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
              )}
            </>
          }
        >
          {text !== undefined ? (
            <textarea
              aria-label="Notas privadas"
              rows={10}
              maxLength={20000}
              value={text}
              disabled={state === "Salvando…"}
              placeholder="Segredos, dívidas de favores, suspeitas sobre a corte..."
              onChange={(e) => {
                set(e.target.value);
                status("Rascunho");
              }}
            />
          ) : (
            <p className="font-mono-num text-xs text-[var(--v5-paper-muted)]">{state || "Carregando…"}</p>
          )}
        </VampModal>
      )}
    </>
  );
}
