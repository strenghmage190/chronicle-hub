import { logSecretDiceRoll } from "@/lib/firebase/dice";
import { eventGuide } from "@/lib/systems/assimilacaoEvents";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  subscribeGroupSheet,
  subscribeGroupSheetOptions,
  type GroupSheetOption,
} from "@/lib/firebase/groupSheet";
import { REFUGIO_STAT_META, REFUGIO_RESERVE_TYPE_META, type GroupSheetData } from "@/lib/systems/groupSheet";
import { rollAssimilacaoPool, ASSIMILACAO_FACE_TABLES, type AssimilacaoDieRoll } from "@/lib/dice/engine";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";
import { coordinate } from "@/lib/systems/assimilacaoConflict";
import { AssimilationEventDeck } from "../dice/AssimilationEventDeck";
import { RolledDie } from "../dice/assimilacao/AssimDie";
import { Counter } from "./Partitura";
const total = (d: AssimilacaoDieRoll) => d.pressao + d.sucesso + d.adaptacao;
const outcomes = [
  [
    "Crise superada",
    "Cisão e migração",
    "Doença sem tratamento local",
    "Grande criatura",
    "Rebelião",
    "Invasão",
  ],
  [
    "Acidente com combustível",
    "Assassinato misterioso",
    "Desabamento",
    "Temporal destrutivo",
    "Perda de uma reserva",
    "Recursos naturais em queda",
  ],
];
function RefugeRoll({ alert }: { alert: boolean }) {
  const [hand, deal] = useState<AssimilacaoDieRoll[]>([]),
    [discard, omit] = useState(-1),
    [mode, type] = useState(0);
  const sum = hand.reduce((n, d, i) => (i === discard ? n : n + total(d)), 0);
  return (
    <>
      <div className="as-row">
        {["Crise", "Tragédia"].map((v, i) => (
          <button
            key={v}
            data-crisis={alert && i === 0}
            onClick={() => {
              deal(rollAssimilacaoPool({ d10Count: 4 }).dice);
              omit(-1);
              type(i);
            }}
          >
            {v} · 4d10
          </button>
        ))}
      </div>
      {!!hand.length && (
        <>
          <p>{mode ? "Tragédia" : "Crise"} · Os jogadores escolhem um descarte.</p>
          <div className="as-row assim-result-dice">
            {hand.map((die, i) => (
              <RolledDie
                key={i}
                die={die}
                kept={discard !== i}
                index={i}
                toggle={() => omit(i)}
                disabled={false}
              />
            ))}
          </div>
          {discard >= 0 && (
            <p role="status">
              {sum} símbolos · {outcomes[mode][Math.max(0, Math.min(5, sum - 1))]} · Aplique os efeitos na
              ficha do grupo (p. {106 + mode}).
            </p>
          )}
        </>
      )}
    </>
  );
}
export const regionDefaults = {
  Tamanho: 1,
  Perigo: 1,
  Habitação: 1,
  "Recursos naturais": 1,
  Contaminação: 0,
  Deslocamento: 3,
};
export type Region = { biome: string; values: typeof regionDefaults };
export function Territory({ cid, region, save }: { cid: string; region: Region; save: (r: Region) => void }) {
  const [options, list] = useState<GroupSheetOption[]>([]),
    [id, pick] = useState("main"),
    [sheet, read] = useState<GroupSheetData>(),
    [error, fail] = useState(false),
    [map, show] = useState(false);
  useEffect(() => subscribeGroupSheetOptions(cid, "assimilacao", list, () => fail(true)), [cid]);
  useEffect(() => {
    let live = true;
    read(undefined);
    const stop = subscribeGroupSheet(
      cid,
      "assimilacao",
      (v) => {
        if (live) read(v);
      },
      () => {
        if (live) fail(true);
      },
      id,
    );
    return () => {
      live = false;
      stop();
    };
  }, [cid, id]);
  const refuge = sheet?.id === id ? sheet.assimilacao : null,
    stats = refuge?.stats,
    mod = region.values.Deslocamento - 3;
  return (
    <>
      <div className="as-row">
        <button aria-pressed={!map} onClick={() => show(false)}>
          Refúgio
        </button>
        <button aria-pressed={map} onClick={() => show(true)}>
          Região
        </button>
        <Link href={"/c/" + cid + "/group"}>Ficha do grupo ↗</Link>
      </div>
      {error && <p role="alert">Falha ao ler o refúgio.</p>}
      {map ? (
        <>
          <input
            placeholder="Bioma"
            aria-label="Bioma"
            value={region.biome}
            onChange={(e) => save({ ...region, biome: e.target.value })}
          />
          <div className="as-stats">
            {(Object.keys(region.values) as (keyof typeof regionDefaults)[]).map((k) => (
              <Counter
                key={k}
                label={k}
                value={region.values[k]}
                max={6}
                set={(v) => save({ ...region, values: { ...region.values, [k]: v } })}
              />
            ))}
          </div>
          <p>
            Orientação · {mod > 0 ? "+" : ""}
            {mod} sucessos, mínimo zero
          </p>
        </>
      ) : (
        <>
          <select aria-label="Refúgio atual" value={id} onChange={(e) => pick(e.target.value)}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          {stats && refuge && (
            <>
              <div className="as-stats">
                {REFUGIO_STAT_META.map(({ key, label }) => (
                  <div key={key}>
                    {label}{" "}
                    <b>
                      {stats[key].current}/{stats[key].max}
                    </b>
                  </div>
                ))}
              </div>
              <details>
                <summary>Recursos e construções</summary>
                {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
                  <p key={key}>
                    {label} · {refuge.reserveBreakdown[key]}
                  </p>
                ))}
                {refuge.buildings.map((b) => (
                  <p key={b.id}>
                    {b.name} · {b.built ? "Concluída" : "Em obra"}
                  </p>
                ))}
              </details>
            </>
          )}
        </>
      )}
      {stats && (
        <div className="as-alert" role="status">
          {stats.defense.current < region.values.Perigo && <p>Crise · Perigo acima da Defesa</p>}
          {stats.population.current > stats.population.max && <p>Crise · Superlotação</p>}
          {stats.morale.current === 0 && <p>Tragédia · Moral amotinada</p>}
        </div>
      )}
      <RefugeRoll
        key={id}
        alert={
          !!stats &&
          (stats.morale.current <= 1 ||
            stats.defense.current < region.values.Perigo ||
            stats.population.current > stats.population.max)
        }
      />
    </>
  );
}
const seeds = [
  [
    "Clima",
    "Neblina|Chuva|Brisa|Geada|Granizo|Trovoada",
    "sobre o vale|durante a vigília|até o amanhecer|na travessia|que interrompe a busca|que encobre rastros",
  ],
  [
    "Sinais no ambiente",
    "Pegadas|Marcas|Luzes|Vozes|Sombras|Cinzas",
    "na lama|perto da ponte|em círculos|junto ao ninho|no telhado|atrás do grupo",
  ],
  [
    "Marcos abandonados",
    "Estação|Torre|Escola|Oficina|Capela|Estufa",
    "sem portas|tomada por raízes|com luz acesa|sob a água|cercada de ossos|com sinais de uso",
  ],
  [
    "Obstáculos",
    "Ponte|Trilha|Saída|Balsa|Passarela|Estrada",
    "bloqueada|inundada|vigiada|sabotada|instável|infestada",
  ],
  [
    "Marcas da Assimilação",
    "Casca|Resina|Pele|Folha|Flor|Teia",
    "que pulsa|transparente|com olhos|sensível ao som|que muda de cor|que imita vozes",
  ],
  [
    "Personalidade e motivação",
    "Guia gentil|Pessoa inquieta|Viajante hostil|Líder paciente|Criança curiosa|Artista em luto",
    "busca abrigo|esconde comida|cobra uma dívida|procura alguém|teme o escuro|quer recomeçar",
  ],
  [
    "Rumores",
    "Uma caravana|Uma médica|Uma família|Uma colônia|Uma patrulha|Uma batedora",
    "sumiu ontem|encontrou uma cura|perdeu a água|pede resgate|voltou diferente|guarda um mapa",
  ],
  [
    "Fauna e flora híbrida",
    "Cervo|Musgo|Corvo|Lírio|Lobo|Cacto",
    "com escamas|de vidro|com raízes móveis|de olhos humanos|que canta|de sangue azul",
  ],
  [
    "Complicações em conflito",
    "A água sobe|A saída fecha|O teto cede|O rádio falha|A luz apaga|A névoa chega",
    "durante a fuga|perto do objetivo|e separa aliados|no pior momento|sem aviso|e revela uma passagem",
  ],
  [
    "Efeitos mentais",
    "Medo|Euforia|Déjà-vu|Apatia|Vertigem|Pânico",
    "ao ouvir água|diante do espelho|perto dos outros|ao anoitecer|durante o sono|ao tocar metal",
  ],
  [
    "Oráculo solo",
    "Não|Provavelmente não|Ainda não|Talvez|Provavelmente sim|Sim",
    "e há um custo|com atraso|por sorte|com ajuda|com uma surpresa|e surge uma pista",
  ],
];
export function FieldGuide({ cid, uid }: { cid: string; uid: string }) {
  const [tab, show] = useState(0),
    [table, pick] = useState(0),
    [method, set] = useState(0),
    [result, write] = useState(""),
    [event, check] = useState(""),
    [die, roll] = useState<AssimilacaoDieRoll>();
  return (
    <>
      <div className="as-row">
        {["52 eventos", "Tabelas 6×6", "Cola rápida"].map((t, i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => show(i)}>
            {t}
          </button>
        ))}
      </div>
      <div className="as-page" hidden={tab !== 0}>
        <AssimilationEventDeck
          guide={eventGuide}
          onDraw={() => {
            check("");
            roll(undefined);
          }}
          onChoose={async (card) => {
            await logSecretDiceRoll(cid, {
              rollerUid: uid,
              rollerName: "Assimilador",
              system: "assimilacao",
              rollType: "assim_event",
              label: card.title,
              summary: card.category,
              outcome: "event",
              details: { card: card.code },
            });
            check(card.code);
          }}
        />
        {event && (
          <>
            <div className="as-row">
              <button onClick={() => roll(rollAssimilacaoPool({ d12Count: 1 }).dice[0])}>Rolar 1d12</button>
              {die && (
                <b>
                  {total(die)} símbolos · A {die.sucesso} / B {die.adaptacao} / C {die.pressao}
                </b>
              )}
            </div>
            <p role="status">
              {event} · {eventGuide(event, die && total(die))}
            </p>
          </>
        )}
      </div>
      {tab === 1 && (
        <div className="as-page">
          <select
            aria-label="Tabela"
            value={table}
            onChange={(e) => {
              pick(+e.target.value);
              write("");
            }}
          >
            {seeds.map(([t], i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
          <div className="as-row">
            <select aria-label="Método" value={method} onChange={(e) => set(+e.target.value)}>
              {["2d10 · Padrão", "2d12 · Alto", "1d6 · Uniforme"].map((m, i) => (
                <option key={i} value={i}>
                  {m}
                </option>
              ))}
            </select>
            <button
              className="as-sort"
              onClick={() => {
                const a = coordinate(method),
                  b = coordinate(method);
                write(
                  a +
                    " × " +
                    b +
                    " · " +
                    seeds[table][1].split("|")[a - 1] +
                    " " +
                    seeds[table][2].split("|")[b - 1],
                );
              }}
            >
              Sortear
            </button>
          </div>
          <strong role="status">{result}</strong>
          <p>Sementes autorais · método da p. 277</p>
        </div>
      )}
      {tab === 2 && (
        <div className="as-page">
          <h4>Experiência · p. 247</h4>
          <p>
            1 por sessão · 1 por interpretação · 1–2 por avanços no refúgio · 1–3 por descobertas · 2–6 por
            concluir o arco. Nas primeiras aventuras, tente limitar a 3 por sessão.
          </p>
          <h4>Pressão</h4>
          <p>
            1 contratempo · 2 impacto na cena · 3 impacto narrativo · 4 marca permanente · 5 muda a aventura ·
            6 transforma o cenário.
          </p>
          <h4>Adaptação</h4>
          <p>
            Teste simples · anule uma Pressão. Conflito · mude a ação, dê um Sucesso a um aliado próximo ou
            evite uma Pressão dele.
          </p>
          <h4>Saúde e recuperação</h4>
          {ASSIMILACAO_HEALTH_LEVELS.map((l) => (
            <p key={l.level}>
              {l.label} · {l.penalty}
            </p>
          ))}
          <h4>Conversão · A sucesso, B adaptação, C pressão</h4>
          {ASSIMILACAO_FACE_TABLES.d12.map((f, i) => (
            <span key={i}>
              {i + 1}{" "}
              {"ABC"
                .split("")
                .map((k, j) => k.repeat([f.sucesso, f.adaptacao, f.pressao][j]))
                .join("") || "–"}{" "}
              ·{" "}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
