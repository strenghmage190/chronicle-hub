import { useState } from "react";
import { names, type WorldData, type Article, type Kind } from "./worldData";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { sectionNames, wikiStyle } from "@/lib/wiki/wikiStyle";
import { WikiFields } from "./WikiAppearance";
import { type Trail } from "./wikiTrail";
import { formatFirebaseError } from "@/lib/firebase/auth";
export type Target = { key: string; kind: Kind; article: Article };
export function allTargets(world: WorldData): Target[] {
  return (Object.keys(names) as Kind[]).flatMap((kind) =>
    world.articles[kind].map((article) => ({
      key: kind + ":" + article.id,
      kind,
      article,
    })),
  );
}
export function WikiReference({
  target,
  release,
  open,
}: {
  target: Target;
  release: () => void;
  open: () => void;
}) {
  const { article: a, kind } = target;
  return (
    <section className="grid gap-2 min-w-0">
      <div className="flex gap-2 flex-wrap">
        <button className="world-shortcut" type="button" onClick={release}>
          Desafixar referência
        </button>
        <button type="button" onClick={open}>
          Editar este registro
        </button>
      </div>
      <strong>
        {names[kind]} · {a.name}
      </strong>
      <WikiFields article={a} kind={kind} value={wikiStyle(a.wikiStyle)} />
      {Object.entries(sectionNames).map(([key, label]) => {
        const text = a[key as keyof typeof sectionNames];
        return text ? (
          <div key={key}>
            <h4 className="studio-heading">{label}</h4>
            <p className="whitespace-pre-wrap">{text}</p>
          </div>
        ) : null;
      })}
    </section>
  );
}
export function WikiNavigation({
  trail,
  targets,
  current,
  open,
  pin,
  create,
  blocked,
}: {
  trail: Trail;
  targets: Target[];
  current: string;
  open: (t: Target, i?: number) => void;
  pin: (key: string) => void;
  create: (kind: Kind, name: string) => Promise<string | null>;
  blocked: boolean;
}) {
  const [q, search] = useState(""),
    [kind, pick] = useState<Kind>("npc"),
    [name, rename] = useState(""),
    [busy, lock] = useState(false),
    [message, report] = useState("");
  const path = trail.ids.map((k) => targets.find((t) => t.key === k));
  return (
    <details>
      <summary>Navegar, fixar ou criar verbete</summary>
      <fieldset disabled={busy} className="min-w-0 grid gap-3">
        <div className="flex flex-wrap gap-2">
          {[-1, 1].map((dir) => {
            const i = trail.index + dir,
              t = path[i];
            return (
              <button
                key={dir}
                className="world-shortcut"
                type="button"
                disabled={blocked || !t}
                onClick={() => t && open(t, i)}
              >
                {dir < 0 ? "Voltar" : "Avançar"} {t?.article.name}
              </button>
            );
          })}
        </div>
        <nav
          className="wiki-related chronicle-scroll"
          aria-label="Trilha de referências"
        >
          {path.map(
            (t, i) =>
              t && (
                <button
                  type="button"
                  key={i}
                  aria-current={i === trail.index ? "page" : undefined}
                  disabled={blocked || i === trail.index}
                  onClick={() => open(t, i)}
                >
                  {i + 1} · {t.article.name}
                </button>
              ),
          )}
        </nav>
        <label>
          Buscar em todos os verbetes
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="max-h-56 overflow-auto">
          {targets
            .filter(
              (t) =>
                t.key !== current &&
                wikiSearchKey(t.article.name).includes(wikiSearchKey(q)),
            )
            .map((t) => (
              <div
                className="flex flex-wrap gap-2 items-center justify-between"
                key={t.key}
              >
                <button
                  type="button"
                  disabled={blocked}
                  onClick={() => open(t)}
                >
                  {names[t.kind]} · {t.article.name}
                </button>
                <button
                  type="button"
                  className="world-shortcut"
                  onClick={() => pin(t.key)}
                >
                  Fixar ao lado
                </button>
              </div>
            ))}
        </div>
        <label>
          Novo registro oculto
          <select value={kind} onChange={(e) => pick(e.target.value as Kind)}>
            {Object.entries(names).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nome do novo registro
          <input
            value={name}
            maxLength={100}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        <button
          type="button"
          disabled={!name.trim()}
          className="world-shortcut"
          onClick={async () => {
            if (
              !confirm(
                "Criar agora em privado e vincular por uma nota da Mesa?",
              )
            )
              return;
            lock(true);
            try {
              const id = await create(kind, name.trim());
              if (id) {
                rename("");
                report("Registro criado e vinculado.");
              } else report("Não foi possível criar o registro.");
            } catch (e) {
              report(formatFirebaseError(e));
            } finally {
              lock(false);
            }
          }}
        >
          Criar e vincular sem sair
        </button>
        <p role="status">{message}</p>
      </fieldset>
    </details>
  );
}
