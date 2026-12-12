"use client";
import { Stamp } from "./Stamp";
import Link from "next/link";
import { useState } from "react";
import { FileText, Pencil, Scissors, Search } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import { attributes, fatigue, limits, normalizeEtmos, worlds } from "@/lib/systems/etmos";
import { defense } from "@/lib/systems/etmosScene";
import { WallMode } from "./BrasilVerso";
import { manuscripts } from "@/lib/systems/etmosManuscripts";
import { EtmosModal } from "./EtmosModal";
import { ForestEyes } from "./Cordel";
import "./board.css";
import "./bulletin.css";

function time(t: unknown) {
  return t && typeof t === "object" && "seconds" in t ? Number(t.seconds) : 0;
}
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export default function Enrollment({
  characters,
  campaignId,
  uid,
  master,
  proezas,
  loading,
  exporting,
  download,
  create,
}: {
  characters: CharacterData[];
  campaignId: string;
  uid?: string;
  master: boolean;
  proezas?: boolean;
  loading: boolean;
  exporting: boolean;
  download: () => void;
  create: (quick: boolean, index?: number) => void;
}) {
  const [show, setShow] = useState(false);
  const [list, setList] = useState(false),
    [light, setLight] = useState(false),
    [query, search] = useState(""),
    [world, filter] = useState("Todos"),
    [order, sort] = useState("Mais recentes");
  const rows = characters
    .map((c) => ({ c, d: normalizeEtmos(c.systemData) }))
    .filter(
      ({ c, d }) =>
        (world === "Todos" || world === d.world) &&
        fold([c.name, c.playerName, c.concept, d.totem].join(" ")).includes(fold(query.trim())),
    )
    .sort(
      (a, b) =>
        (order === "Mais recentes"
          ? time(b.c.updatedAt ?? b.c.createdAt) - time(a.c.updatedAt ?? a.c.createdAt)
          : order === "Maior nível"
            ? b.d.level - a.d.level
            : 0) || a.c.name.localeCompare(b.c.name, "pt-BR"),
    );
  return (
    <main className="br-paper br-wall" data-light={light} data-list={list}>
      <header className="br-line">
        <div>
          <small>BRASILIS　/　MATRÍCULAS</small>
          <h1>Mural de Oradores</h1>
        </div>
        <ForestEyes />
        <div className="br-line">
          <WallMode light={light} toggle={() => setLight(!light)} />
          {["Mural", "Lista"].map((v, i) => (
            <button key={v} aria-pressed={list === !!i} onClick={() => setList(!!i)}>
              <Stamp kind={i ? "lista" : "mural"} />{v}
            </button>
          ))}
        </div>
      </header>
      <div className="br-line br-filters">
        <label>
          <Search size={18} />
          <input
            type="search"
            aria-label="Buscar oradores"
            placeholder="Buscar oradores…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {["Todos", ...worlds].map((w) => (
          <button key={w} aria-pressed={world === w} onClick={() => filter(w)}>
            <Stamp kind={w === "Todos" ? "turma" : w === "Mundano" ? "sol" : "lua"} />{w}
          </button>
        ))}
        <select aria-label="Ordenar fichas" value={order} onChange={(e) => sort(e.target.value)}>
          <option>Mais recentes</option>
          <option>Nome</option>
          <option>Maior nível</option>
        </select>
        <span role="status">
          {loading ? "Carregando…" : rows.length + " ficha" + (rows.length === 1 ? "" : "s")}
        </span>
        {uid && characters.some((c) => c.userId === uid) && (
          <button disabled={exporting} onClick={download}>
            {exporting ? "Exportando…" : "Exportar minhas fichas"}
          </button>
        )}
      </div>
      {!loading && (
        <div className="br-posters">
          {!rows.length && characters.length > 0 && <p>Nenhum orador encontrado.</p>}
          {rows.map(({ c, d }) => {
            const max = limits(d, proezas),
              state = fatigue(d, proezas),
              url = "/c/" + campaignId + "/characters/" + c.id,
              high = Math.max(...attributes.map((k) => d[k]));
            return (
              <article key={c.id} className="br-page" data-world={d.world}>
                <div className="br-line br-year">
                  <strong>{d.world}</strong>
                  <span>
                    {d.level < 4
                      ? d.level + "º ano EM"
                      : d.level < 6
                        ? d.level - 3 + "º Téc. Sup."
                        : "Orador formado"}{" "}
                    · Nv {d.level}
                  </span>
                </div>
                <div className="br-id">
                  {c.avatarUrl ? (
                    <img alt="" src={c.avatarUrl} />
                  ) : (
                    <b aria-hidden>
                      {c.name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((x) => x[0])
                        .join("")}
                    </b>
                  )}
                  <div>
                    <h2>
                      <Link href={url}>{c.name}</Link>
                    </h2>
                    <p>{[c.concept, c.playerName].filter(Boolean).join(" • ")}</p>
                    {d.totem && <small>Totem · {d.totem}</small>}
                  </div>
                </div>
                <div className="br-line br-stats">
                  {attributes.map((k) => (
                    <span key={k} data-high={d[k] === high}>
                      {k} {d[k]}
                    </span>
                  ))}
                  <strong title="Defesa física">DF {defense(d)}</strong>
                </div>
                <div className="br-vitals">
                  {(["wounds", "stress"] as const).map((k) => (
                    <div key={k}>
                      {k === "wounds" ? "Ferimentos" : "Estresse"}{" "}
                      <b>
                        {d[k]}/{max[k]}
                      </b>
                      <span
                        className="chronicle-progress"
                        role="progressbar"
                        aria-label={k === "wounds" ? "Ferimentos" : "Estresse"}
                        aria-valuenow={d[k]}
                        aria-valuemax={Math.max(max[k], d[k])}
                      >
                        <span
                          className="chronicle-progress-fill"
                          style={{ width: Math.min(100, (100 * d[k]) / max[k]) + "%", background: "#c53529" }}
                        />
                      </span>
                    </div>
                  ))}
                  <strong data-alert={!!state || d.dead || d.wounds >= max.wounds}>
                    {d.dead
                      ? "Morte"
                      : d.wounds > max.wounds
                        ? "Inconsciente"
                        : d.wounds === max.wounds
                          ? "No limite"
                          : state || "Normal"}
                  </strong>
                </div>
                <p className="br-book">
                  Grimório · {d.actions.length + d.objects.length + d.traits.length} partículas ·{" "}
                  {d.spells.length} {d.spells.length === 1 ? "frase" : "frases"}
                </p>
                <footer className="br-line">
                  <Link className="br-cut" href={url}>
                    Abrir ficha »
                  </Link>
                  {uid && (master || uid === c.userId) && (
                    <Link href={url + "#editar"} aria-label={"Editar " + c.name}>
                      <Pencil size={17} />
                    </Link>
                  )}
                  <Link href={url + "#pdf"} aria-label={"Imprimir ou salvar PDF de " + c.name}>
                    <FileText size={16} /> PDF
                  </Link>
                </footer>
              </article>
            );
          })}
          <div className="br-new">
            <Scissors aria-hidden />
            <h2>+ Matricular novo orador</h2>
            <button className="br-cut" onClick={() => create(false)}>
              Criação guiada · Cena 0
            </button>
            <button onClick={() => create(true)}><Stamp kind="raio" />Criação rápida</button>
            <button onClick={() => setShow(true)}><Stamp kind="livro" />Partir de manuscrito</button>
            <EtmosModal
              title="Manuscritos de Brasilis"
              subtitle="Comece no Becão com nove partículas sugeridas. Você pode trocá-las no Grimório."
              open={show}
              onClose={() => setShow(false)}
            >
              <div className="br-paper br-beasts">
                {manuscripts.map(([name, role], i) => (
                  <button
                    key={name}
                    onClick={() => {
                      setShow(false);
                      create(false, i);
                    }}
                  >
                    <strong>{name}</strong>
                    {role}
                  </button>
                ))}
              </div>
            </EtmosModal>
          </div>
        </div>
      )}
    </main>
  );
}
