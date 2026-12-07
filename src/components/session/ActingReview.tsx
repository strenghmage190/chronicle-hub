import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { markActing, reviewActing, watchMarks, type ActingMark } from "@/lib/firebase/actingMarks";
import { safeUuid } from "@/lib/utils";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { useSceneAction } from "./useSceneAction";

export function ActingReview({
  campaign,
  characters,
  source,
  close,
  reviewOnly = false,
}: {
  campaign: string;
  characters: CharacterData[];
  source: DiceLogEntry | null;
  reviewOnly?: boolean;
  close(): void;
}) {
  const [marks, setMarks] = useState<ActingMark[]>([]),
    [loadError, setLoadError] = useState("");
  const { busy, error, run } = useSceneAction();
  const [manual, setManual] = useState(false);
  useEffect(() => watchMarks(campaign, setMarks, (e) => setLoadError(e.message)), [campaign]);
  const pending = marks.filter((m) => m.status === "pending");
  return (
    <div className="scene-form">
      <details className="scene-tool">
        <summary>Revisar atuações · {pending.length} pendentes</summary>
        {!reviewOnly && (
          <button
            className="btn-ghost-glass"
            onClick={() => {
              close();
              setManual(true);
            }}
          >
            Marcar momento sem rolagem
          </button>
        )}
        {[...new Set(marks.map((m) => m.characterId))].map((id) => (
          <section key={id}>
            <h3>{marks.find((m) => m.characterId === id)?.characterName}</h3>
            {marks
              .filter((m) => m.characterId === id)
              .map((m) => (
                <article key={m.id}>
                  <strong>{m.principle}</strong>
                  <p>{m.moment}</p>
                  {m.status === "reviewed" ? (
                    <small>Revisada · {m.points} ponto(s)</small>
                  ) : (
                    <form
                      className="scene-actions"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const points = Number(new FormData(e.currentTarget).get("points"));
                        void run(() => reviewActing(campaign, m.id, points));
                      }}
                    >
                      <label>
                        Pontos
                        <input name="points" type="number" min={0} max={50} required defaultValue={1} />
                      </label>
                      <button className="btn-accent" disabled={busy}>
                        Concluir revisão
                      </button>
                    </form>
                  )}
                </article>
              ))}
          </section>
        ))}
        {!marks.length && <p>Nenhuma atuação marcada.</p>}
      </details>
      {(manual || source) && (
        <Modal
          open
          title="Marcar atuação"
          onClose={() => {
            if (!busy) {
              setManual(false);
              close();
            }
          }}
        >
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                c = characters.find((c) => c.id === f.get("character"));
              if (!c) return;
              void run(async () => {
                const principle = String(f.get("principle")).trim(),
                  moment = String(f.get("moment")).trim();
                if (!principle || !moment) throw Error("Descreva o princípio e o momento.");
                await markActing(campaign, safeUuid(), {
                  characterId: c.id,
                  characterName: c.name,
                  principle,
                  moment,
                  roll: source?.id ?? "",
                });
                setManual(false);
                close();
              });
            }}
          >
            <label>
              Personagem
              <select
                name="character"
                required
                defaultValue={characters.find((c) => c.name === source?.rollerName)?.id ?? ""}
              >
                <option value="">Escolha o personagem</option>
                {characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Princípio interpretado
              <input name="principle" required maxLength={160} />
            </label>
            <label>
              Momento da cena
              <textarea
                name="moment"
                required
                maxLength={2000}
                defaultValue={source ? `${source.label} · ${source.summary}` : ""}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="btn-accent" disabled={busy}>
              Guardar para revisão
            </button>
          </form>
        </Modal>
      )}
      {(loadError || (error && !source && !manual)) && <p role="alert">{loadError || error}</p>}
    </div>
  );
}
