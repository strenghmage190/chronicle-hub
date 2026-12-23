"use client";
import { Arsenal } from "@/components/compendium/Arsenal";
import { useDialogReturnFocus } from "@/components/ui/useDialogReturnFocus";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import dynamic from "next/dynamic";
import { effects } from "./effects";
import { CalendarDays, HeartPulse, Dices, LockKeyhole, Users, Check } from "lucide-react";
import { EtmosModal } from "./EtmosModal";
import { Board, useBoard } from "./Board";
import { Evolution, rewards } from "./Evolution";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCharacter, deleteCharacter } from "@/lib/firebase/characters";
import { liveChanges } from "./liveChanges";
import { useCharacterWrites } from "../useCharacterAutoSave";
import { commitEtmos } from "@/lib/firebase/etmos";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { setActiveCharacter, clearActiveCharacter } from "@/lib/dice/activeCharacter";
import {
  grades,
  thresholds,
  adjust,
  advance,
  exchange,
  damage,
  rest,
  attributes,
  normalizeEtmos,
  packEtmos,
  tracks,
  type Etmos,
} from "@/lib/systems/etmos";
import { School } from "./School";
import { trackName } from "@/lib/systems/etmosSchool";
import { SectionNav } from "./SectionNav";
import { editSections, editorFor, type EditSection } from "./sections";
import { Concept, type ConceptPage } from "./Concept";
import { schoolYear, isSceneField } from "@/lib/systems/etmos";
import { skills, skillBonus, elements, vocabulary } from "@/lib/systems/etmosLexicon";
import type { CharacterData } from "@/lib/v5/types";
import { SheetCockpitLayout } from "../shared/SheetCockpitLayout";
import { SecretNotesPanel } from "../SecretNotesPanel";
import { Editor } from "./Editor";
import { StampIcon } from "./Mural";
import { EssencePrint } from "./Cordel";
import "./sheet-scenes.css";
import "./compact.css";
import { Meters } from "./Meters";
import { Familiar, Study } from "./Modules";
import { Backpack } from "./Backpack";
import { braceUses, receiveHit, earn, nextDay } from "@/lib/systems/etmosModules";
import { defense } from "@/lib/systems/etmosScene";
import { Interaction } from "./Actions";
import { Grimoire } from "./Grimoire";

const Relations = dynamic(() => import("@/components/wiki/FamilyTreesHub").then((m) => m.FamilyTreesHub));
const Compendium = dynamic(() =>
  import("@/components/compendium/CompendiumHub").then((m) => m.CompendiumHub),
);

type Privacy = { checked: boolean; onChange: (value: boolean) => void; disabled: boolean };

export default function Sheet({ characterId, privacy }: { characterId: string; privacy?: Privacy }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const scope = JSON.stringify([campaign.id, characterId, user?.uid, isStoryteller]);
  return <CharacterSheet key={scope} scope={scope} id={characterId} privacy={privacy} />;
}
function CharacterSheet({ id, scope, privacy }: { id: string; scope: string; privacy?: Privacy }) {
  const view = useBoard("etmos:board:" + scope);
  const [panel, show] = useState("");
  const [reward, choose] = useState<(typeof rewards)[number]>();
  const compendiumTrigger = useDialogReturnFocus(panel === "compendium");
  const close = () => show("");
  const { campaign, isStoryteller } = useCampaign(),
    { user } = useAuth(),
    router = useRouter(),
    { pushToast } = useToast();
  const cid = campaign.id,
    proezas = !!campaign.etmosProezas,
    base = "/c/" + cid;
  const [source, setChar] = useState<CharacterData | null>(),
    [error, setError] = useState("");
  const [conceptPageKey, setConceptPageKey] = useState<ConceptPage>("appearance");
  const [editSection, setEditSection] = useState<EditSection>("speaker");
  const [noteField, setNoteField] = useState<"equipment" | "notes" | null>(null);
  const [draft, setDraft] = useState<Etmos | null>(null),
    [name, setName] = useState(""),
    [avatar, setAvatar] = useState<string | null>(null),
    [player, setPlayer] = useState(""),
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
  const [effect, setEffect] = useState("");
  const [ask, setAsk] = useState(""),
    [secrets, setSecrets] = useState(false);
  const original = useRef<{
    data: Etmos;
    name: string;
    player: string;
    concept: string;
    avatar: string | null;
  } | null>(null);
  const pdfBusy = useRef(false);
  const [live, setLive] = useState<Etmos>();
  const [pending, setPending] = useState(false);
  const { saveState, enqueue, flushPending, overlay, discard } = useCharacterWrites(cid, id, pushToast, 450);
  const [sync] = useState(() =>
    liveChanges(
      (fn) => commitEtmos(cid, id, fn),
      (value, waiting) => {
        setLive(value);
        setPending(waiting);
      },
      (e) =>
        pushToast({
          title: "A alteração não foi aplicada",
          description: e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e),
          variant: "error",
        }),
    ),
  );
  useEffect(
    () =>
      subscribeCharacter(
        cid,
        id,
        (incoming) => {
          if (!incoming || (!isStoryteller && incoming.userId !== user?.uid)) {
            discard();
            sync.discard();
            setDraft(null);
            setPending(false);
          }
          if (incoming) sync.receive(normalizeEtmos(incoming.systemData));
          setChar(incoming);
        },
        (e) => setError(formatFirebaseError(e)),
      ),
    [cid, id, sync, discard, user?.uid, isStoryteller],
  );
  const editable = !!user && (isStoryteller || source?.userId === user.uid);
  const char = useMemo(() => source && overlay(source), [source, overlay, saveState, draft]);
  useEffect(() => {
    const prev = original.current;
    if (!prev || !draft || !editable || !name.trim() || upload) return;
    const patch: Record<string, unknown> = {};
    for (const k of Object.keys(draft) as (keyof Etmos)[]) {
      if (JSON.stringify(prev.data[k]) !== JSON.stringify(draft[k]))
        patch[isSceneField(k) ? "scene." + k : k] = draft[k];
    }
    enqueue({
      ...(prev.name !== name && { name }),
      ...(prev.player !== player && { playerName: player }),
      ...(prev.concept !== concept && { concept }),
      ...(prev.avatar !== avatar && { avatarUrl: avatar }),
      ...(prev.data.world !== draft.world && { clan: draft.world }),
      ...(Object.keys(patch).length && { systemDataPatch: patch }),
    });
    original.current = { data: draft, name, player, concept, avatar };
  }, [draft, editable, name, player, concept, avatar, upload, enqueue]);
  useEffect(() => {
    if (!char || !editable) return;
    setActiveCharacter({ id, campaignId: cid, name: char.name, system: "etmos" });
    return () => clearActiveCharacter(id);
  }, [cid, char, id, editable]);
  function startEditing(char: CharacterData, d: Etmos) {
    original.current = {
      data: d,
      name: char.name,
      player: char.playerName || "",
      avatar: char.avatarUrl ?? null,
      concept: char.concept || "",
    };
    setNoteField(null);
    setEditSection(editorFor(view.current));
    setDraft(d);
    setName(char.name);
    setPlayer(char.playerName || "");
    setAvatar(char.avatarUrl ?? null);
    setConcept(char.concept || "");
  }
  async function exportPdf(target: CharacterData, data: Etmos) {
    if (pdfBusy.current) return;
    pdfBusy.current = true;
    try {
      const { exportEtmosPdf } = await import("@/lib/systems/etmosPdf");
      await exportEtmosPdf({
        name: target.name,
        playerName: target.playerName,
        concept: target.concept,
        data,
        proezas,
      });
    } catch (e) {
      pushToast({
        title: "Não foi possível gerar o PDF",
        description: e instanceof Error ? e.message : "Erro ao preencher a ficha oficial.",
        variant: "error",
      });
    } finally {
      pdfBusy.current = false;
    }
  }
  useEffect(() => {
    if (!char || char.system !== "etmos" || !user) return;
    const action = window.location.hash;
    if (action !== "#editar" && action !== "#pdf") return;
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (action === "#editar" && editable) startEditing(char, normalizeEtmos(char.systemData));
    if (action === "#pdf") void exportPdf(char, normalizeEtmos(char.systemData));
  }, [char, user, editable]);
  if (error || char === null || (char && char.system !== "etmos"))
    return <p role="alert">{error || "Orador indisponível."}</p>;
  if (!char || !user) return <p role="status">Abrindo o grimório…</p>;
  const d =
    live && saveState !== "idle" && saveState !== "saved"
      ? normalizeEtmos(overlay({ ...char, systemData: packEtmos(live) }).systemData)
      : (live ?? normalizeEtmos(char.systemData));
  async function run(task: () => Promise<void>) {
    if (saving.current || !editable) return;
    saving.current = true;
    setBusy(true);
    try {
      await sync.flush();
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
  const change = (fn: (v: Etmos) => Etmos, group?: string) => editable && sync.add(fn, group);
  function roll(kind: string, label = "", etmosDifficulty?: number, etmosMagic = false, autoRoll = false) {
    requestDiceRoll({
      label,
      etmosDifficulty,
      etmosMagic,
      autoRoll,
      characterId: id,
      characterName: char?.name,
      ...(kind === "Conjuração" || attributes.some((k) => k === kind)
        ? { attributeKey: kind }
        : { skillKey: kind }),
    });
  }
  function save() {
    if (!name.trim() || upload) return;
    flushPending();
    setDraft(null);
  }
  const savingText =
    saveState === "error"
      ? "Falha ao salvar"
      : pending || busy || saveState === "saving"
        ? "Salvando…"
        : "Etmos";
  const portrait = char.avatarUrl || "/images/etmos/tucano.svg";
  const speaker = (
    <div className="et-studio ez-speaker">
      <div className="ez-pass">
        <button type="button" onClick={() => show("portrait")} aria-label="Ampliar retrato">
          <img src={portrait} alt="" />
        </button>
        <div>
          <h3>{char.name}</h3>
          <b>
            {d.world} · Nível {d.level}
          </b>
          <span>{char.playerName}</span>
        </div>
        <small>
          {schoolYear(d.level).label} · Idade {d.age || "—"}
        </small>
      </div>
      <div className="ez-stats">
        <span>
          Defesa física <b>{defense(d)}</b>
        </span>
        <span>
          Complexidade máx. <b>{grades[thresholds.filter((t) => d.Mente >= t).length - 1]}</b>
        </span>
      </div>
      <Meters
        d={d}
        proezas={proezas}
        onStress={
          editable ? (target) => change((v) => adjust(v, "stress", target - v.stress), "stress") : undefined
        }
        onAdjust={editable ? (k, n) => change((v) => adjust(v, k, n), k) : undefined}
      />
      {editable && (
        <>
          <div className="ez-pair ez-field-tools">
            <button onClick={() => show("damage")}><HeartPulse size={19} aria-hidden />Dano e recuperação</button>
            <button onClick={() => show("day")}><CalendarDays size={19} aria-hidden />Dia letivo</button>
            <Arsenal characterId={id} canEdit={editable} label="Forja e inventário" />
          </div>
        </>
      )}
    </div>
  );
  const plates = (
    <div className="et-studio ez-plates">
      {attributes.map((k) => (
        <button
          key={k}
          data-best={d[k] === Math.max(...attributes.map((a) => d[a]))}
          disabled={!editable}
          onClick={() => roll(k, "", undefined, false, true)}
          title={"Rolar " + k}
        >
          <EssencePrint attribute={k} />
          {k} <b>{d[k]}</b>
          {editable && <span>Rolar</span>}
        </button>
      ))}
    </div>
  );
  const schoolProps = { d, change, roll, proezas, disabled: busy || !editable };
  const origins = (
    <div className="et-studio">
      {d.totem && <p className="ez-totem">Totem · {d.totem}</p>}
      {!d.origins.length && <p>Sem traços de origem.</p>}
      {d.origins.length > 0 && (
        <div className="ez-stamps">
          {d.origins.map((k, i) => (
            <span key={k + i}>
              <StampIcon term={k} />
              {k}
            </span>
          ))}
        </div>
      )}
      {campaign.etmosFamiliar && (
        <Familiar key={d.familiar + d.bond} {...{ d, change }} disabled={busy || !editable} />
      )}
      {editable && (d.ritual || d.memory) && (
        <button onClick={() => change((v) => ({ ...v, memory: false, ritual: false }))}>
          Nova sessão de jogo · renovar memória e adivinhação
        </button>
      )}
      <School {...schoolProps} section="origins" />
      {editable && (
        <button
          onClick={() => {
            startEditing(char, d);
            setEditSection("roots");
          }}
        >
          Editar origens e Totem
        </button>
      )}
    </div>
  );
  const school = (
    <div className="et-studio">
      {campaign.etmosStudy && (
        <Study
          {...{ d, change }}
          disabled={busy || !editable}
          check={() => roll("Mente", "Estudo · " + d.studying, 12)}
        />
      )}
      <School {...schoolProps} section="school" />
      {editable && <button onClick={() => show("day")}>Dia letivo</button>}
    </div>
  );
  const known = [...new Set(skills(d))];
  const formation = (
    <div className="et-studio">
      <Interaction {...{ d, change }} disabled={busy || !editable} />
      {proezas && <p>{d.rudiments.join(" · ")}</p>}
      {(["Práticas", "Teóricas"] as const).map((group) => {
        const list = known.filter((k) => vocabulary.practice.includes(k) === (group === "Práticas"));
        return (
          list.length > 0 && (
            <div key={group} className="ez-badges">
              <h4>{group}</h4>
              {list.map((k) =>
                !skillBonus(d, k) && !["Comunicação de intenção", "Rituais de adivinhação"].includes(k) ? (
                  <button className="ez-effect" aria-haspopup="dialog" key={k} onClick={() => setEffect(k)}>
                    <StampIcon term={k} />
                    {k} <span aria-hidden>ⓘ</span>
                  </button>
                ) : (
                  <button
                    key={k}
                    disabled={!editable || (proezas && k !== "Rituais de adivinhação")}
                    onClick={() =>
                      k === "Comunicação de intenção"
                        ? roll("Alma", k, 8)
                        : roll(k, "", undefined, false, !!skillBonus(d, k))
                    }
                  >
                    {k}
                    {skillBonus(d, k) ? <b>+{skillBonus(d, k)}</b> : null}
                  </button>
                ),
              )}
            </div>
          )
        );
      })}
      {editable && (
        <button className="ez-untrained" onClick={() => roll("Sem treino")}>
          <Dices size={20} /> Rolar sem habilidade <small>Atributo ou 2d6 puro</small>
        </button>
      )}
    </div>
  );
  const year = (
    <div className="et-studio ez-year">
      <div className="ez-report-head">
        <h3>Boletim de Brasilis</h3>
        <span>
          {schoolYear(d.level).label} · Nível {d.level}
        </span>
        {d.level === 6 && <b>Formado</b>}
      </div>
      {tracks.map((k) => (
        <div key={k} className="ez-growth">
          <div>
            <b>
              {trackName(k)} · {Math.floor(d[k] / 5)}/5
            </b>
            <span className="ez-segments" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <i key={n} data-on={d[k] >= i * 5 + n} />
                  ))}
                </span>
              ))}
            </span>
            <small>
              {d[k] === 25 ? "Categoria concluída" : (d[k] % 5) + "/5 marcos para o próximo ponto"}
            </small>
          </div>
          {editable && d.level < 6 && (
            <button
              disabled={busy || d[k] >= 25}
              aria-label={"Somar 1 ponto em " + trackName(k)}
              onClick={() => change((v) => ({ ...v, [k]: Math.min(25, v[k] + 5) }), k)}
            >
              +1 ponto
            </button>
          )}
        </div>
      ))}
      <School {...schoolProps} section="year" />
      {editable && d.level < 6 && (
        <details>
          <summary>Corrigir marcos</summary>
          <div className="et-row">
            {tracks.map((k) => (
              <button
                key={k}
                disabled={
                  busy ||
                  !d[k] ||
                  (d[k] === 25 && tracks.filter((t) => d[t] === 25).length <= d.bonuses.length)
                }
                onClick={() => change((v) => ({ ...v, [k]: Math.max(0, v[k] - 1) }), k)}
              >
                {trackName(k)} −1
              </button>
            ))}
          </div>
        </details>
      )}
      {d.level < 6 && (
        <details open={tracks.some((k) => d[k] === 25)} className="ez-bonuses">
          <summary>
            Ano letivo · {d.bonuses.length}/{tracks.filter((k) => d[k] === 25).length} bônus
          </summary>
          <p>Ao fechar cada categoria, aplique ou reserve um bônus. Os colegas recebem um ponto à escolha.</p>
          <div className="ez-pair">
            {rewards.map((title) => (
              <button
                key={title}
                disabled={
                  !editable ||
                  busy ||
                  (!d.bonuses.includes(title) && d.bonuses.length >= tracks.filter((k) => d[k] === 25).length)
                }
                aria-pressed={d.bonuses.includes(title)}
                onClick={() => choose(title)}
              >
                {title}
              </button>
            ))}
            {editable && d.level < 6 && (
              <button
                disabled={
                  busy ||
                  d.bonuses.length !== tracks.filter((k) => d[k] === 25).length ||
                  (!d.recovered && tracks.some((t) => d[t] < 25))
                }
                onClick={() => setAsk("Encerrar ano")}
              >
                Encerrar ano letivo
              </button>
            )}
          </div>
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
        </details>
      )}
    </div>
  );
  const notes = (
    <Backpack
      d={d}
      change={change}
      disabled={!editable || busy}
      editable={editable}
      openSecrets={isStoryteller ? () => setSecrets(true) : undefined}
      edit={(field) => {
        startEditing(char, d);
        setNoteField(field);
      }}
    />
  );
  return (
    <div className="ez-sheet" data-idle={savingText === "Etmos" || undefined} data-world={d.world} data-fx={view.layout.light ? "off" : undefined}>
      {privacy && panel === "visibility" && (
        <EtmosModal open title="Quem pode ver?" tag="Visibilidade" size="sm" onClose={close}>
          <div className="ez-audience">
            {[
              { value: true, icon: LockKeyhole, label: "Privada", hint: "Só o dono, o Mestre e os Co-Mestres." },
              { value: false, icon: Users, label: "Toda a mesa", hint: "Todos os participantes da campanha." },
            ].map(({ value, icon: Icon, label, hint }) => (
              <button
                type="button"
                key={label}
                aria-pressed={privacy.checked === value}
                disabled={privacy.disabled}
                onClick={() => {
                  if (privacy.checked !== value) privacy.onChange(value);
                  close();
                }}
              >
                <Icon size={20} aria-hidden />
                <span><strong>{label}</strong>{hint}</span>
                {privacy.checked === value && <Check size={20} aria-hidden />}
              </button>
            ))}
          </div>
        </EtmosModal>
      )}
      <SheetCockpitLayout
        backHref={base + "/characters"}
        backLabel="Oradores"
        treeLabel="Relações"
        saveStatusText={savingText}
        onRetrySave={editable && saveState === "error" ? flushPending : undefined}
        headerStatus={
          <>
            {view.controls}
            {editable ? (
              <button className="ez-edit-sheet btn-ghost-glass min-h-11 px-3" aria-label="Editar ficha" onClick={() => startEditing(char, d)}>
                Editar <span>ficha</span>
              </button>
            ) : null}
            {privacy && (
              <button
                type="button"
                className="ez-visibility"
                aria-haspopup="dialog"
                aria-label={privacy.checked ? "Ficha privada · alterar visibilidade" : "Ficha visível à mesa · alterar visibilidade"}
                disabled={privacy.disabled}
                onClick={() => show("visibility")}
              >
                {privacy.checked ? <LockKeyhole aria-hidden /> : <Users aria-hidden />}
                <span>{privacy.checked ? "Privada" : "Mesa"}</span>
              </button>
            )}
          </>
        }
        onOpenTree={() => show("relations")}
        onOpenCompendium={() => {
          compendiumTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          show("compendium");
        }}
        onPrint={() => void exportPdf(char, d)}
        onOpenDice={editable ? () => roll("Corpo") : undefined}
        leftColumn={null}
        rightColumn={null}
        centerColumn={null}
        board={
          <Board
            view={view}
            plates={plates}
            blocks={{
              speaker,
              concept: (
                <div className="et-studio">
                  <Concept
                    page={conceptPageKey}
                    select={setConceptPageKey}
                    data={d}
                    level={d.level}
                    world={d.world}
                    basic={char.concept || ""}
                  />
                  {editable && (
                    <button
                      onClick={() => {
                        startEditing(char, d);
                        setEditSection("concept");
                      }}
                    >
                      Editar conceito
                    </button>
                  )}
                </div>
              ),
              attributes: formation,
              skills: origins,
              school,
              notes,
              year,
              magic: (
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
              ),
            }}
          />
        }
        dialogs={
          <>
            <EtmosModal
              open={!!effect}
              title={effect}
              tag="Habilidade"
              size="sm"
              onClose={() => setEffect("")}
            >
              <div className="et-studio">
                <p>{effects[effect] ?? "Combine o efeito desta habilidade com o Mestre."}</p>
                {editable && (
                  <button
                    onClick={() => {
                      setEffect("");
                      roll("Sem treino", effect);
                    }}
                  >
                    Rolar 2d6
                  </button>
                )}
              </div>
            </EtmosModal>
            {editable && (
              <EtmosModal open={panel === "damage"} title="Dano e recuperação" onClose={close}>
                <div className="et-studio">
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
                  <button
                    disabled={busy || d.dead}
                    onClick={() => change((v) => rest(v, full, medical, home))}
                  >
                    Descansar
                  </button>
                  {d.dead && (
                    <button onClick={() => change((v) => ({ ...v, dead: false }))}>
                      Corrigir registro de morte
                    </button>
                  )}
                </div>
              </EtmosModal>
            )}
            {editable && (
              <EtmosModal open={panel === "day"} title="Dia letivo" onClose={close}>
                <div className="et-studio">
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
                  <button
                    onClick={() => {
                      close();
                      setAsk("Novo dia");
                    }}
                  >
                    Iniciar outro dia
                  </button>
                </div>
              </EtmosModal>
            )}
            {editable && reward && (
              <Evolution
                title={reward}
                d={d}
                proezas={proezas}
                busy={busy}
                close={() => choose(undefined)}
                commit={(apply) => {
                  if (change(apply)) choose(undefined);
                }}
              />
            )}
            {panel === "relations" && (
              <EtmosModal
                open
                title="Relações da campanha"
                size="lg"
                onClose={close}
                footer={
                  <button onClick={() => router.push(base + "/relations")}>Abrir página completa</button>
                }
              >
                <Relations />
              </EtmosModal>
            )}
            {panel === "compendium" && (
              <EtmosModal
                open
                title="Compêndio"
                size="lg"
                onClose={close}
                footer={
                  <button onClick={() => router.push(base + "/compendium")}>Abrir página completa</button>
                }
              >
                <Compendium />
              </EtmosModal>
            )}
            <EtmosModal open={panel === "portrait"} title={char.name} onClose={close}>
              <img className="ez-portrait" src={portrait} alt={char.name} />
            </EtmosModal>
            <EtmosModal
              open={editable && !!draft && !!noteField}
              onClose={save}
              title={noteField === "notes" ? "Caderno público" : "Equipamentos"}
              footer={
                <>
                  <span role="status">{savingText}</span>
                  <button onClick={save}>Concluir</button>
                </>
              }
            >
              {draft && noteField && (
                <div className="et-studio">
                  <label>
                    {noteField === "notes"
                      ? "História, especializações e notas públicas"
                      : "Itens da mochila"}
                    <textarea
                      rows={10}
                      maxLength={noteField === "notes" ? 8000 : 4000}
                      value={draft[noteField]}
                      onChange={(e) => setDraft({ ...draft, [noteField]: e.target.value })}
                    />
                  </label>
                </div>
              )}
            </EtmosModal>
            <EtmosModal
              open={editable && !!draft && !noteField}
              title="Editar orador"
              size="lg"
              onClose={save}
              footer={
                <>
                  <span role="status">
                    {!name.trim()
                      ? "Preencha o nome"
                      : savingText === "Etmos"
                        ? "Salvamento automático"
                        : savingText}
                  </span>
                  <button className="et-mark" disabled={!name.trim() || upload} onClick={save}>
                    Concluir
                  </button>
                </>
              }
            >
              {draft && (
                <div className="et-studio">
                  <SectionNav
                    label="Seções de edição"
                    sections={editSections}
                    current={editSection}
                    select={setEditSection}
                  />
                  <div hidden={editSection !== "speaker"}>
                    <div className="et-studio">
                      <label>
                        Nome
                        <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
                      </label>
                      <label>
                        Jogador
                        <input value={player} maxLength={120} onChange={(e) => setPlayer(e.target.value)} />
                      </label>
                      <ImageUpload value={avatar} onChange={setAvatar} onUploadingChange={setUpload} />
                      <button
                        onClick={() => {
                          setDraft(null);
                          setAsk("Excluir orador");
                        }}
                      >
                        Excluir orador…
                      </button>
                    </div>
                  </div>
                  {editSection === "concept" ? (
                    <Concept
                      page={conceptPageKey}
                      select={setConceptPageKey}
                      data={draft}
                      basic={concept}
                      setBasic={setConcept}
                      level={draft.level}
                      world={draft.world}
                      change={(patch) => setDraft({ ...draft, ...patch })}
                    />
                  ) : (
                    editSection !== "speaker" && (
                      <Editor
                        section={editSection}
                        lineages={campaign.etmosLineages}
                        data={draft}
                        set={setDraft}
                        proezas={proezas}
                      />
                    )
                  )}
                </div>
              )}
            </EtmosModal>
            <EtmosModal
              open={editable && !!ask}
              variant={ask === "Encerrar ano" ? "evolucao" : "alerta"}
              size={ask === "Encerrar ano" ? "md" : "sm"}
              title={ask}
              onClose={() => setAsk("")}
            >
              <div className="et-studio">
                <p>
                  {ask === "Novo dia"
                    ? "O Empenho acumulado será perdido e usos diários serão restaurados."
                    : ask === "Encerrar ano"
                      ? "Os marcos serão zerados. Só as categorias concluídas dão bônus. Distribua as escolhas na edição."
                      : "A ficha será excluída definitivamente."}
                </p>
                {ask === "Encerrar ano" && (
                  <ul className="ez-report">
                    <li className="ez-stamp-year">Previsão de aprovação</li>
                    <li>
                      {schoolYear(d.level).label} · Nível {d.level} → {schoolYear(d.level + 1).label} · Nível{" "}
                      {d.level + 1}
                    </li>
                    {tracks.map((k) => (
                      <li key={k}>
                        {trackName(k)} · {Math.floor(d[k] / 5)}/5 → 0/5
                      </li>
                    ))}
                    <li>Bônus · {d.bonuses.join(" · ") || "Nenhum"}</li>
                    <li>Marcos registrados · {d.marks.length} → 0</li>
                  </ul>
                )}
                <button
                  className="et-mark"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      if (ask === "Excluir orador") {
                        await deleteCharacter(cid, id);
                        router.push(base + "/characters");
                      } else
                        await commitEtmos(
                          cid,
                          id,
                          ask === "Novo dia"
                            ? nextDay
                            : (latest) => {
                                if (
                                  latest.level !== d.level ||
                                  latest.bonuses.length !== tracks.filter((k) => latest[k] === 25).length
                                )
                                  throw Error("O ano letivo mudou. Confira os bônus antes de encerrar.");
                                return advance(latest);
                              },
                        );
                      setAsk("");
                    })
                  }
                >
                  {ask === "Encerrar ano"
                    ? "Carimbar fim do ano letivo"
                    : ask === "Excluir orador"
                      ? "Excluir definitivamente"
                      : "Confirmar novo dia"}
                </button>
              </div>
            </EtmosModal>
            <EtmosModal
              variant="privado"
              open={isStoryteller && secrets}
              title="Notas privadas"
              onClose={() => setSecrets(false)}
            >
              {isStoryteller && secrets && (
                <SecretNotesPanel
                  campaignId={cid}
                  entityType="character"
                  entityId={id}
                  entityTitle={char.name}
                />
              )}
            </EtmosModal>
          </>
        }
      />
    </div>
  );
}
