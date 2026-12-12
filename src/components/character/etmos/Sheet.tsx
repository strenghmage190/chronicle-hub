"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCharacter, updateCharacter, deleteCharacter } from "@/lib/firebase/characters";
import { commitEtmos } from "@/lib/firebase/etmos";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { setActiveCharacter, clearActiveCharacter } from "@/lib/dice/activeCharacter";
import {
  adjust,
  advance,
  exchange,
  damage,
  rest,
  attributes,
  normalizeEtmos,
  tracks,
  type Etmos,
} from "@/lib/systems/etmos";
import { School } from "./School";
import { trackName } from "@/lib/systems/etmosSchool";
import { isSceneField } from "@/lib/systems/etmos";
import { skills, skillBonus, elements } from "@/lib/systems/etmosLexicon";
import type { CharacterData } from "@/lib/v5/types";
import { SheetCockpitLayout } from "../shared/SheetCockpitLayout";
import { SecretNotesPanel } from "../SecretNotesPanel";
import { Editor } from "./Editor";
import { Meters } from "./Meters";
import { Familiar, Study } from "./Modules";
import { Workshop } from "./Workshop";
import { braceUses, receiveHit, earn, nextDay } from "@/lib/systems/etmosModules";
import { defense } from "@/lib/systems/etmosScene";
import { Interaction } from "./Actions";
import { Grimoire } from "./Grimoire";

export default function Sheet({ characterId: id }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign(),
    { user } = useAuth(),
    router = useRouter(),
    { pushToast } = useToast();
  const cid = campaign.id,
    proezas = !!campaign.etmosProezas,
    base = "/c/" + cid;
  const [char, setChar] = useState<CharacterData | null>(),
    [error, setError] = useState("");
  const [draft, setDraft] = useState<Etmos | null>(null),
    [name, setName] = useState(""),
    [avatar, setAvatar] = useState<string | null>(null),
    [concept, setConcept] = useState("");
  const [busy, setBusy] = useState(false),
    saving = useRef(false),
    [upload, setUpload] = useState(false);
  const [element, setElement] = useState(""),
    [brace, setBrace] = useState(false);
  const [full, setFull] = useState(true),
    [home, setHome] = useState(true),
    [medical, setMedical] = useState(false),
    [hits, setHits] = useState(1);
  const [ask, setAsk] = useState(""),
    [secrets, setSecrets] = useState(false);
  const original = useRef<Etmos | null>(null);
  useEffect(
    () => subscribeCharacter(cid, id, setChar, (e) => setError(formatFirebaseError(e))),
    [cid, id],
  );
  const editable = !!user && (isStoryteller || char?.userId === user.uid);
  useEffect(() => {
    if (!char || !editable) return;
    setActiveCharacter({ id, campaignId: cid, name: char.name, system: "etmos" });
    return () => clearActiveCharacter(id);
  }, [cid, char, id, editable]);
  if (error || char === null || (char && char.system !== "etmos"))
    return <p role="alert">{error || "Orador indisponível."}</p>;
  if (!char || !user) return <p role="status">Abrindo o grimório…</p>;
  const d = normalizeEtmos(char.systemData);
  async function run(task: () => Promise<void>) {
    if (saving.current || !editable) return;
    saving.current = true;
    setBusy(true);
    try {
      await task();
    } catch (e) {
      pushToast({
        title: "Não foi possível aplicar a ação",
        description: e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e),
        variant: "error",
      });
    } finally {
      setBusy(false);
      saving.current = false;
    }
  }
  const change = (fn: (v: Etmos) => Etmos) => run(() => commitEtmos(cid, id, fn));
  function roll(kind: string, label = "", etmosDifficulty?: number) {
    requestDiceRoll({
      label,
      etmosDifficulty,
      characterId: id,
      characterName: char?.name,
      ...(kind === "Conjuração" || attributes.some((k) => k === kind)
        ? { attributeKey: kind }
        : { skillKey: kind }),
    });
  }
  function save() {
    if (!draft || !original.current) return;
    const patch: Record<string, unknown> = {};
    for (const k of Object.keys(draft) as (keyof Etmos)[]) {
      if (JSON.stringify(original.current[k]) !== JSON.stringify(draft[k]))
        patch[isSceneField(k) ? "scene." + k : k] = draft[k];
    }
    run(async () => {
      await updateCharacter(cid, id, {
        name,
        concept,
        avatarUrl: avatar,
        clan: draft.world,
        systemDataPatch: patch,
      });
      setDraft(null);
    });
  }
  const left = (
    <div className="et-studio">
      {char.avatarUrl && <img className="et-portrait" alt="" src={char.avatarUrl} />}
      <small>
        {d.world} / NÍVEL {d.level}
      </small>
      <h2>{char.name}</h2>
      <p>
        {char.concept} · {char.playerName}
      </p>
      <p>Defesa física · DT {defense(d)}</p>
      <p>
        {d.origins.join(" · ")} {d.totem}
      </p>
      <div className="et-cols">
        {attributes.map((k) => (
          <button key={k} disabled={!editable} onClick={() => roll(k)}>
            {k} <b>{d[k]}</b>
          </button>
        ))}
      </div>
      <Meters
        d={d}
        proezas={proezas}
        onAdjust={editable ? (k, n) => change((v) => adjust(v, k, n)) : undefined}
      />
      {editable && (
        <>
          <details>
            <summary>Dano e recuperação</summary>
            <label>
              Ferimentos do golpe
              <input type="number" min={1} value={hits} onChange={(e) => setHits(+e.target.value)} />
            </label>
            {(d.origins.includes("Afinidade natural") ||
              d.items.some((x) => x.active && x.effect === "Proteção Ígnea")) && (
              <label>
                Tipo de dano
                <select value={element} onChange={(e) => setElement(e.target.value)}>
                  <option value="">Comum</option>
                  {elements.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
            {braceUses(d) > 0 && (
              <label>
                <input type="checkbox" checked={brace} onChange={(e) => setBrace(e.target.checked)} />{" "}
                Aperfeiçoamento corporal · −1 ({braceUses(d)} usos)
              </label>
            )}
            <button
              disabled={busy}
              onClick={() => {
                change((v) =>
                  receiveHit(v, hits, proezas, element === "Fogo", brace && braceUses(v) > 0, element),
                );
                setBrace(false);
                setElement("");
              }}
            >
              Aplicar com fadiga
            </button>
            <p>Use + e − para corrigir marcas sem aplicar consequências.</p>
            <label>
              <input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} />{" "}
              Descanso completo
            </label>
            <label>
              <input type="checkbox" checked={home} onChange={(e) => setHome(e.target.checked)} /> Mundo
              de origem
            </label>
            <label>
              <input type="checkbox" checked={medical} onChange={(e) => setMedical(e.target.checked)} />{" "}
              Tratamento médico
            </label>
            <button disabled={busy || d.dead} onClick={() => change((v) => rest(v, full, medical, home))}>
              Descansar
            </button>
            {d.dead && (
              <button onClick={() => change((v) => ({ ...v, dead: false }))}>
                Corrigir registro de morte
              </button>
            )}
          </details>
          <details>
            <summary>Dia letivo</summary>
            <label>
              Último exame
              <select
                value={d.exam}
                onChange={(e) => {
                  const exam = e.target.value;
                  change((v) => ({ ...v, exam, examResult: exam ? "Nota ajustada · " + exam : "" }));
                }}
              >
                <option value="">Sem efeito</option>
                <option>Aprovado</option>
                <option>Gabarito</option>
                <option>Reprovado</option>
              </select>
            </label>
            <button onClick={() => change((v) => earn(v))}>Aula · receber Empenho</button>
            <button onClick={() => change((v) => adjust(damage(v, 1, proezas), "stress", 2))}>
              Mais de 24 h sem descanso completo
            </button>
            <button onClick={() => change((v) => earn(v, 1, false))}>
              Inspiração ou prêmio · receber Empenho
            </button>
            <details>
              <summary>Refeição de Culinária</summary>
              {d.meal ? (
                <p>+1 na recuperação · {d.meal}</p>
              ) : (
                ["Comum", "Estresse", "Ferimentos"].map((meal) => (
                  <button
                    key={meal}
                    disabled={d.fed}
                    onClick={() => change((v) => (v.fed || v.meal ? v : { ...v, meal, fed: true }))}
                  >
                    {meal === "Comum" ? meal : "+1 limite de " + meal}
                  </button>
                ))
              )}
            </details>
            <button onClick={() => setAsk("Novo dia")}>Iniciar outro dia</button>
          </details>
        </>
      )}
    </div>
  );
  const right = (
    <div className="et-studio">
      <small>FORMAÇÃO / {proezas ? "PROEZAS" : "HABILIDADES"}</small>
      <Interaction {...{ d, change }} disabled={busy || !editable} />
      <Workshop {...{ d, change }} disabled={busy || !editable} />
      {campaign.etmosFamiliar && (
        <Familiar key={d.familiar + d.bond} {...{ d, change }} disabled={busy || !editable} />
      )}
      {campaign.etmosStudy && (
        <Study
          {...{ d, change }}
          disabled={busy || !editable}
          check={() => roll("Mente", "Estudo · " + d.studying, 12)}
        />
      )}
      {proezas && <p>{d.rudiments.join(" · ")}</p>}
      {[...new Set(skills(d))].map((k) =>
        !skillBonus(d, k) && !["Comunicação de intenção", "Rituais de adivinhação"].includes(k) ? (
          <span key={k}> · {k} </span>
        ) : (
          <button
            key={k}
            disabled={!editable || (proezas && k !== "Rituais de adivinhação")}
            onClick={() => (k === "Comunicação de intenção" ? roll("Alma", k, 8) : roll(k))}
          >
            {k}
            {skillBonus(d, k) ? " +" + skillBonus(d, k) : ""}
          </button>
        ),
      )}
      {editable && (d.ritual || d.memory) && (
        <button onClick={() => change((v) => ({ ...v, memory: false, ritual: false }))}>
          Nova sessão de jogo · renovar memória e adivinhação
        </button>
      )}
      <School {...{ d, change, roll, proezas }} disabled={busy || !editable} />
      <h3>Desenvolvimento</h3>
      {tracks.map((k) => (
        <div key={k}>
          <b>
            {trackName(k)} · {Math.floor(d[k] / 5)}/5
          </b>
          <p>{d[k] === 25 ? "Categoria concluída" : (d[k] % 5) + " de 5 marcos para o próximo ponto"}</p>
          {editable && (
            <div className="et-row">
              {[-1, 5].map((n) => (
                <button
                  key={n}
                  disabled={
                    busy ||
                    d[k] + n < 0 ||
                    (d[k] === 25 && n > 0) ||
                    (d[k] === 25 && n < 0 && tracks.filter((t) => d[t] === 25).length <= d.bonuses.length)
                  }
                  onClick={() => change((v) => ({ ...v, [k]: Math.min(25, Math.max(0, v[k] + n)) }))}
                >
                  {n === 5 ? "+1 ponto" : "Corrigir −1 marco"}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {d.level < 6 && (
        <>
          <p>
            Ao fechar cada categoria, escolha um bônus e distribua na edição da ficha. Os colegas recebem
            um ponto à escolha.
          </p>
          {["Partículas", "Atributo", "Habilidades"].map((title) => (
            <button
              key={title}
              disabled={
                !editable ||
                busy ||
                (!d.bonuses.includes(title) &&
                  d.bonuses.length >= tracks.filter((k) => d[k] === 25).length)
              }
              aria-pressed={d.bonuses.includes(title)}
              onClick={() =>
                change((v) => {
                  if (v.bonuses.includes(title))
                    return {
                      ...v,
                      exchanged: v.exchanged.filter((x) => x !== v.level + "-" + title),
                      bonuses: v.bonuses.filter((b) => b !== title),
                    };
                  if (v.bonuses.length >= tracks.filter((t) => v[t] === 25).length)
                    throw Error("Conclua outra categoria primeiro.");
                  return { ...v, bonuses: [...v.bonuses, title] };
                })
              }
            >
              {title}
            </button>
          ))}
          {proezas &&
            d.bonuses
              .filter((t) => ["Partículas", "Habilidades"].includes(t))
              .map((t) => (
                <label key={t}>
                  <input
                    type="checkbox"
                    disabled={!editable || busy}
                    checked={d.exchanged.includes(d.level + "-" + t)}
                    onChange={() => change((v) => exchange(v, t))}
                  />
                  Trocar {t} por um Rudimento
                </label>
              ))}
        </>
      )}
      {editable && d.level < 6 && (
        <button
          disabled={
            d.bonuses.length !== tracks.filter((k) => d[k] === 25).length ||
            (!d.recovered && tracks.some((t) => d[t] < 25))
          }
          onClick={() => setAsk("Encerrar ano")}
        >
          Encerrar ano letivo
        </button>
      )}
      <h3>Equipamentos</h3>
      <p>{d.equipment || "Mochila vazia"}</p>
      <h3>Caderno público</h3>
      <p>{d.notes || "Sem anotações"}</p>
      {isStoryteller && <button onClick={() => setSecrets(true)}>Notas privadas</button>}
    </div>
  );
  return (
    <SheetCockpitLayout
      backHref={base + "/characters"}
      backLabel="Oradores"
      saveStatusText={busy ? "Salvando…" : "Etmos"}
      headerStatus={
        editable ? (
          <button
            className="btn-ghost-glass min-h-11 px-3"
            onClick={() => {
              original.current = d;
              setDraft(d);
              setName(char.name);
              setAvatar(char.avatarUrl ?? null);
              setConcept(char.concept || "");
            }}
          >
            Editar ficha
          </button>
        ) : null
      }
      onOpenTree={() => router.push(base + "/relations")}
      onOpenCompendium={() => router.push(base + "/compendium")}
      onPrint={() => window.print()}
      onOpenDice={editable ? () => roll("Corpo") : undefined}
      mobileLabels={{ vitals: "Orador", center: "Grimório", skills: "Formação" }}
      leftColumn={left}
      centerColumn={
        <Grimoire
          key={cid + id}
          variants={campaign}
          change={change}
          familiars={!!campaign.etmosFamiliar}
          studyEnabled={!!campaign.etmosStudy}
          {...{ d, proezas, editable, run, busy, roll, id }}
          name={char.name}
          uid={user.uid}
          campaign={cid}
        />
      }
      rightColumn={right}
      dialogs={
        <>
          <Modal
            open={!!draft}
            title="Editar orador"
            maxWidthClass="max-w-2xl"
            onClose={() => setDraft(null)}
            footer={
              <button className="et-mark" disabled={!name.trim() || busy || upload} onClick={save}>
                Salvar ficha
              </button>
            }
          >
            {draft && (
              <div className="et-studio">
                <label>
                  Nome
                  <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                  Conceito
                  <input value={concept} maxLength={180} onChange={(e) => setConcept(e.target.value)} />
                </label>
                <ImageUpload value={avatar} onChange={setAvatar} onUploadingChange={setUpload} />
                <Editor lineages={campaign.etmosLineages} data={draft} set={setDraft} proezas={proezas} />
                <button
                  onClick={() => {
                    setDraft(null);
                    setAsk("Excluir orador");
                  }}
                >
                  Excluir orador…
                </button>
              </div>
            )}
          </Modal>
          <Modal open={!!ask} title={ask} onClose={() => setAsk("")}>
            <div className="et-studio">
              <p>
                {ask === "Novo dia"
                  ? "O Empenho acumulado será perdido e usos diários serão restaurados."
                  : ask === "Encerrar ano"
                    ? "Os marcos serão zerados. Só as categorias concluídas dão bônus. Distribua as escolhas na edição."
                    : "A ficha será excluída definitivamente."}
              </p>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    if (ask === "Excluir orador") {
                      await deleteCharacter(cid, id);
                      router.push(base + "/characters");
                    } else await commitEtmos(cid, id, ask === "Novo dia" ? nextDay : advance);
                    setAsk("");
                  })
                }
              >
                Confirmar · {ask}
              </button>
            </div>
          </Modal>
          <Modal open={secrets} title="Notas privadas" onClose={() => setSecrets(false)}>
            {isStoryteller && secrets && (
              <SecretNotesPanel
                campaignId={cid}
                entityType="character"
                entityId={id}
                entityTitle={char.name}
              />
            )}
          </Modal>
        </>
      }
    />
  );
}
