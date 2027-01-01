"use client";

import { legadoLimits } from "@/lib/systems/ordemLegado";
import { LegadoKnownPowers } from "./LegadoPath";
import { LegadoVitalMark } from "./LegadoVitalMark";
import { LegadoInvestigation } from "./LegadoInvestigation";
import { LegadoPlaytest, LegadoAttributes, LegadoCheckVoice, LegadoHand } from "./LegadoPlaytest";
import { effectiveAttr, scenarioSeed, blockedSkills, trailIssue, LEGADO_ORIGINS, LEGADO_TRAILS, type AttrKey } from "./legadoPlaytest";
import { bondGear, curseBonuses, wornCurses } from "@/lib/systems/ordemCurses";
import { restGear } from "./ordemArchiveRest";
import { peMax } from "./ordemRest";
import { FieldContext, useField } from "./OrdemField";
import { fieldConditions, newRound } from "./ordemField";
import { remainingTemp, effortLimit, permitsEffort } from "@/lib/systems/ordemEffort";
import type { SpecialistEffort } from "./OrdemRollModal";
import { checkBonus } from "./ordemBonuses";
import { OrdemCombatSeal } from "./OrdemCombatSeal";
import { improvedCatalog, equipmentChecks } from "./ordemStudyGear";
import { fittedProtection, studyCatalog, toggleProtection, wornProtection, type StudyProtection } from "./ordemProtection";
import { arsenal, equippedWeapons } from "./ordemCombat";
import { useCallback, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  Archive, ArrowLeft, ArrowUpRight, Backpack, BookOpen, ChevronDown, Eye, FileSearch, LockKeyhole,
  Pencil, ScanSearch, Stamp, Swords, Trash2, Users,
} from "lucide-react";
import { studyElement } from "./OrdemAffinity";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_ELEMENT_SYMBOLS, ORDEM_PAPERS, ORDEM_SCENES, getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { modes, useStress, type Stress } from "./stress";
import { vitalRows } from "./ordemVitals";
import "./ordem-lab.css";
import "./ordem-preview.css";
import "../character/ordem-arquivo-sheet.css";
import "../character/ordem-legado-sheet.css";
import "./ordem-agente.css";
import "./ordem-arsenal.css";
import "./ordem-grimorio-elemental.css";
import "./ordem-pericias.css";
import "./ordem-criticos.css";
import "./ordem-modais-agente.css";
import "./ordem-inventario-elemental.css";
import "./legado-ficha.css";
import "./legado-acervo.css";
import { conditionState } from "./ordemStudyConditions";
import { Portrait } from "./OrdemCredential";
import type { Identity } from "./ordemIdentity";
import { OrdemShield } from "./OrdemShield";
import { OrdemMeters, meterWear, sampleMeters } from "./OrdemMeters";
import { OrdemAcervoTools } from "../character/OrdemAcervoPanel";
import { gearKey, toGear, toArt, type RecordEntry, type Section } from "../character/ordemAcervo";
import { OrdemInventory } from "./OrdemInventoryPanel";
import { nextScene } from "./ordemEffects";
import { OrdemGrimoire } from "./OrdemGrimoire";
import { danger, initialDanger } from "./ordemGuard";
import { catalog, spendArmor, initialBag, inventorySummary, type Bag } from "./ordemInventory";
import { OrdemSkills, useSkillSample } from "./OrdemSkills";

const editions = {
  arquivo: "Ordem Paranormal",
  vigilia: "Ordem II · Contos da Vigília",
  legado: "Renascimento Legado",
};
const pages = { os: "Perícias", oc: "Combate", og: "Grimório", oi: "Inventário", case: "Caso" };
const states = ["Íntegra", "Perturbada", "Instável", "Comprometida", "Ruptura"];
const dialogs = {
  inspect: "Exame da evidência",
  edit: "Protocolo da gravação",
  discard: "Descartar alterações?",
  archive: "Arquivar evidência?",
};

const accessOptions = [
  { value: "Restrita", label: <><LockKeyhole size={15} />Restrita</> },
  { value: "Equipe", label: <><Users size={15} />Equipe</> },
];

import { Cassette } from "./OrdemCassette";

const studies = {
  arquivo: { agent: "Credencial", photo: "Fotografia", report: "Relatório", ritual: "Ritual" },
  vigilia: { agent: "Vigilante", photo: "Vestígio", report: "Relato", ritual: "Inscrição" },
  legado: { agent: "Identificação", photo: "Negativo", report: "Documento", ritual: "Fragmento ritual" },
};
type Study = keyof typeof studies.arquivo;

const readings: Record<string, string> = {
  Conhecimento: "Os ponteiros formam letras. Lidas de trás para frente, elas repetem o nome da investigadora.",
  Energia: "Cada estalo na fita coincide com uma faísca entre os ponteiros.",
  Sangue: "As marcas no mostrador pulsam no mesmo ritmo da respiração gravada.",
  Morte: "A poeira se acumula em espiral. O centro do relógio parece envelhecer mais depressa.",
  Medo: "O reflexo do vidro mostra a sala vazia, mesmo com a equipe diante dele.",
};

function AgentPrint({ identity }: { identity: Identity }) {
  return (
    <span className="ol-print" aria-hidden="true">
      <span className="ol-fingerprint"><Portrait photo={identity.photo} />HP-0317</span>
    </span>
  );
}

function CaseCards({ identity, edition, element, tape, host, skin }: {
  host: HTMLElement | null;
  skin: React.HTMLAttributes<HTMLDivElement>;
  edition: keyof typeof studies;
  element: string;
  tape: string;
  identity: Identity;
}) {
  const stress = useStress();
  const labels = studies[edition];
  const [active, setActive] = useState<Study | null>(null);
  const close = () => setActive(null);
  const [assigned, setAssigned] = useState(false);
  const [lit, setLit] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [traced, setTraced] = useState<string[]>([]);
  const analyzed = traced.includes(element);
  const long = stress === "Texto Longo";
  const cards = {
    agent: {
      title: identity.name || "Sem identificação",
      status: assigned ? "Responsável pelo caso" : identity.origin || "Sem registro",
      action: assigned ? "Remover atribuição" : "Atribuir caso",
      toggle: () => setAssigned(!assigned),
    },
    photo: {
      title: long ? "Corredor da estação de retransmissão" : "Porta de serviço",
      status: lit ? "Exposição corrigida" : "03h16 · Subexposta",
      action: lit ? "Voltar ao original" : "Clarear fotografia",
      toggle: () => setLit(!lit),
    },
    report: {
      title: "Plantão da madrugada",
      status: revealed ? "Sem tarjas" : "Acesso restrito",
      action: revealed ? "Repor tarjas" : "Revelar trechos",
      toggle: () => setRevealed(!revealed),
    },
    ritual: {
      title: "Eco das horas",
      status: analyzed ? element + " · Analisado" : element,
      action: analyzed ? "Ocultar leitura" : "Analisar símbolo",
      toggle: () => setTraced(analyzed ? traced.filter(name => name !== element) : [...traced, element]),
    },
  };
  return (
    <>
      <div className="ol-cards" role="group" aria-label="Peças do caso">
        {(Object.keys(cards) as Study[]).map(key => (
          <button key={key} className="ol-sheet ol-card" data-piece={key}
            aria-haspopup="dialog" onClick={() => setActive(key)}>
            {key === "agent" ? <AgentPrint identity={identity} /> : (
              <span className="ol-print" aria-hidden="true" data-lit={key === "photo" && lit} />
            )}
            <span className="ol-caption">
              <span className="ol-kind">{labels[key]}</span>
              <strong className="font-display">{cards[key].title}</strong>
              <span>{cards[key].status}</span>
            </span>
            <ArrowUpRight aria-hidden size={18} />
          </button>
        ))}
      </div>
      {active && host && createPortal(
        <div {...skin}>
        <Modal open onClose={close} frameClassName="ol-sheet ol-case-modal"
          maxWidthClass={active === "photo" ? "max-w-xl" : "max-w-lg"}
          eyebrow={labels[active]} title={cards[active].title}
          footer={<div className="ol-actions">
            <button onClick={close}>Fechar</button>
            <button className="ol-primary" onClick={cards[active].toggle}>{cards[active].action}</button>
          </div>}>
          <div className="ol-detail" data-piece={active}>
            {active === "agent" && <>
              <div className="ol-badge">
                <AgentPrint identity={identity} />
                <dl>
                  <dt>{edition === "vigilia" ? "Vocação" : "Origem"}</dt><dd>{identity.origin || "—"}</dd>
                  <dt>Último contato</dt><dd className="font-mono-num">03h17 · Estação</dd>
                  <dt>Vínculo</dt><dd role="status">{assigned ? "Responsável pelo caso" : "Sem atribuição"}</dd>
                </dl>
              </div>
              <aside className="ol-note"><strong>Depoimento</strong>
                <p>“A chave estava comigo. Ainda assim, alguém abriu por dentro.”</p>
              </aside>
            </>}
            {active === "photo" && <figure>
              <div className="ol-print" role="img" aria-label="Porta entreaberta em um corredor escuro" data-lit={lit} />
              <figcaption role="status">{lit ? "A luz vem da fechadura." : "03h16 · Corredor da estação"}</figcaption>
            </figure>}
            {active === "report" && <article>
              <div className="ol-file"><span>Livro de ocorrências</span><strong role="status">{cards.report.status}</strong></div>
              <p>Às <b className="font-mono-num">03h14</b>, a central recebeu um chamado de {revealed
                ? cards.agent.title : <span className="ol-redaction" role="img" aria-label="Nome oculto" />}.</p>
              <p>Às <b className="font-mono-num">03h17</b>, o operador reconheceu a mesma voz na fita. A linha estava {revealed
                ? "desligada desde meia-noite" : <span className="ol-redaction" role="img" aria-label="Trecho oculto" />}.</p>
            </article>}
            {active === "ritual" && <>
              <div className="ol-print" aria-hidden="true" data-traced={analyzed} />
              <div className="ol-file"><span>{element}</span><strong>{analyzed ? "Analisado" : "Em análise"}</strong></div>
              <p role="status">{analyzed ? readings[element] : "Uma inscrição interrompe o círculo entre a terceira e a quarta hora."}</p>
            </>}
            <p className="ol-source">Gravação vinculada · {tape}</p>
          </div>
        </Modal>
        </div>, host
      )}
    </>
  );
}

const legadoPages = { ...pages, cards: "Evolução" };
const pageIcons = { os: ScanSearch, oc: Swords, og: BookOpen, oi: Backpack, case: FileSearch };

function legadoSample(stress: Stress) {
  const seed = scenarioSeed(stress);
  const meters = sampleMeters("legado", false, stress === "Vazio", stress === "Texto Longo");
  return {
    ...meters,
    identity: { ...meters.identity, name: seed.agentName, origin: LEGADO_ORIGINS[0].name, trail: LEGADO_TRAILS[0].name },
    pv: seed.pv, san: seed.san, pe: seed.pe, nex: seed.nex,
    danger: initialDanger(false),
  };
}

export function OrdemLab({ onScenario, legadoScenario }: {
  onScenario?: (scenario: Stress) => void;
  legadoScenario?: (scenario: Stress) => void;
} = {}) {
  const [credentialHost, setCredentialHost] = useState<HTMLDivElement | null>(null);
  const [combatBar, setCombatBar] = useState<HTMLDivElement | null>(null);
  const [quickAttack, setQuickAttack] = useState<string>();
  const [quickSkill, setQuickSkill] = useState<string>();
  const [monitor, setMonitor] = useState(false);
  const [favoriteSkills, setFavoriteSkills] = useState<string[]>([]);
  const [recentSkills, setRecentSkills] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const stress = useStress();
  const [edition, setEdition] = useState<keyof typeof studies>(legadoScenario ? "legado" : "arquivo");
  const [view, setView] = useState(onScenario ? "sheet" : "lab");
  const assembled = view === "sheet";
  const [page, setPage] = useState(legadoScenario ? "oc" : "os");
  const [quickAttr, setQuickAttr] = useState<string>();
  const [boostedAttr, setBoostedAttr] = useState<AttrKey | null>(null);
  const [sheetSlot, setSheetSlot] = useState<HTMLDivElement | null>(null);
  const [sanityOpen, setSanityOpen] = useState(false);
  const [sanitySlot, setSanitySlot] = useState<HTMLDivElement | null>(null);
  const extraPage = legadoScenario && assembled && ["oc", "cards", "os"].includes(page);
  const [paper, setPaper] = useState(onScenario || legadoScenario ? "slate" : "manila");
  const highEffort = onScenario && stress === "Texto Longo";

  const [samples, setSamples] = useState(() => ({
    arquivo: { ...sampleMeters("arquivo", stress === "Alerta Crítico", stress === "Vazio", stress === "Texto Longo"),
      ...(highEffort && { pe: 100 }) },
    vigilia: sampleMeters("vigilia", stress === "Alerta Crítico", stress === "Vazio", stress === "Texto Longo"),
    legado: legadoSample(stress),
  }));
  const [secondaryId, setSecondaryId] = useState("");
  const [secondaryChoices, setSecondaryChoices] = useState<number[]>([]);
  const [manual, setManual] = useState<number | null>(null);
  const study = !!onScenario && edition === "arquivo";
  const [round,setRound] = useState(newRound);
  const [bags, setBags] = useState(() => ({
    arquivo: initialBag("arquivo", stress === "Vazio"),
    vigilia: initialBag("vigilia", stress === "Vazio"),
    legado: initialBag("legado", stress === "Vazio"),
  }));
  const bag = bags[edition];
  const day = (b: Bag, name: string) => study && Object.values(b).some(s => s.quantity && s.equipped && s.day && s.curses?.includes(name));
  const effortMax = (b: Bag) => (highEffort ? 100 : peMax) + (day(b,"Esforço Adicional") ? 5 : 0);
  const pvMax = (b: Bag) => samples[edition].pvMax + (day(b,"Vitalidade") ? 15 : 0);
  const values = {...samples[edition], pvMax:pvMax(bag)};
  function updateBag(next: Bag) {
    if (study) {
      if (values.pv > pvMax(next)) updateSample({pv:pvMax(next)});
      if (values.pe > effortMax(next)) updateSample({pe:effortMax(next)});
      next = bondGear(next);
    }
    setBags(prev => ({ ...prev, [edition]:next }));
  }
  function updateSample(patch: Partial<typeof values>) {
    if (edition === "legado" && patch.identity && patch.identity.trail !== values.identity.trail) {
      setSecondaryId("");
      setSecondaryChoices([]);
    }
    setSamples(prev => {
      const sample = prev[edition];
      return { ...prev, [edition]: { ...sample,
        ...(edition==="arquivo" && sample.tempPD && patch.pd!==undefined && {tempPD:remainingTemp(sample,patch.pd)}),
        ...(edition==="arquivo" && patch.determination===false && {pd:sample.pd-sample.tempPD,tempPD:0}),
        ...patch, ...(study && {pvMax:sample.pvMax}),
        danger: edition === "vigilia" ? sample.danger : danger(sample, patch) } };
    });
  }

  const curses = study ? wornCurses(bag) : [];
  const boosts = curseBonuses(curses, !!bag["Proteção pesada"]?.curses?.includes("Cinética") && bag["Proteção pesada"].equipped,round.sadistic);
  if (values.effects.some(e=>e.name === "Petrificado")) boosts.rd += 10;
  const powers = study ? [...values.activePowers,{name:"Maldições e condições", note:"", affinity:"",duration:"Em uso", bonuses:boosts}] : values.activePowers;
  const mainTrail = LEGADO_TRAILS.find(t => t.name === values.identity.trail);
  const otherTrail = LEGADO_TRAILS.find(t => t.id === secondaryId && t !== mainTrail)
    ?? LEGADO_TRAILS.find(t => t !== mainTrail)!;
  const blocked = edition === "legado" ? blockedSkills(mainTrail, otherTrail, values.nex, secondaryChoices) : [];
  const skills = useSkillSample(edition, values.effects, powers, study, blocked);
  const limits = edition === "legado" ? legadoLimits(values.nex, skills.base("vig"), skills.base("pre")) : undefined;
  const peLimit = limits?.peMax ?? (study ? effortMax(bag) : highEffort ? 100 : undefined);
  if (limits) {
    values.pvMax = limits.pvMax;
    values.sanMax = limits.sanMax;
    values.pv = Math.min(values.pv, limits.pvMax);
    values.pe = Math.min(values.pe, limits.peMax);
    values.san = Math.min(values.san, limits.sanMax);
  }

  const sheetValue = (key: string) => boostedAttr === key && edition === "legado"
    ? effectiveAttr(skills.value(key), boostedAttr, boostedAttr, values.san, values.sanMax)
    : skills.value(key);
  const effort = values.determination ? "pd" : "pe";
  const specialist: SpecialistEffort | undefined = onScenario && values.identity.role === "Especialista" ? {
    nex: values.nex, training: skills.base, unit: effort.toUpperCase(), balance: values[effort],
    skills: ["Investigação", "Ocultismo"].filter(name => skills.base(name) >= 5),
    async spend(cost, minimum) {
      const limit = effortLimit(values.nex, values.identity.role, values.identity.origin);
      if (!permitsEffort(limit, 0, cost, minimum)) throw new Error("Custo acima do limite para este teste.");
      if (values[effort] < cost) throw new Error("Saldo insuficiente de " + effort.toUpperCase() + ".");
      updateSample({ [effort]: values[effort] - cost });
    },
  } : undefined;
  function startScene() {
    if (study) setRound(newRound());
    setSamples(prev => {
      const sample = prev[edition];
      return { ...prev, [edition]: { ...sample, activePowers: [], turnUses: [], cursed: false, effects: nextScene(sample.effects),
        ...(edition==="arquivo" && sample.tempPD && {pd:sample.pd-sample.tempPD,tempPD:0}),
        reaction: "", blocked: false,
        danger: { ...initialDanger(false), dying: sample.danger.dying, mad: sample.danger.mad },
        injuries: 0, traumas: 0, used: edition === "vigilia" ? sample.used : [] } };
    });
  }
  const [library, setLibrary] = useState(studyCatalog);
  const items = study ? improvedCatalog(library, bag) : undefined;
  const [added, setAdded] = useState<Partial<Record<typeof edition, RecordEntry[]>>>({});
  const entries = added[edition] ?? [];
  const gear = entries.filter(e => e.section === "inventory");
  const equipment = [...(items ?? catalog[edition]), ...gear.map(toGear)];
  const available = [...(items?.flatMap(i => i.weapon ?? []) ?? arsenal[edition]),
    ...gear.flatMap(e => e.weapon && edition !== "vigilia" ? [{ ...e.weapon, key: gearKey(e.id) }] : [])];
  const load = inventorySummary(edition, bag, skills.value("for"), values.load, equipment);
  function addEntry(entry: RecordEntry) {
    const native = entry.id.startsWith("native:");
    if (!native && !entries.some(e => e.id === entry.id)) {
      setAdded(prev => ({ ...prev, [edition]: [...entries, entry] }));
    }
    if (entry.section === "inventory") {
      const key = native ? entry.name : gearKey(entry.id);
      updateBag({ ...bag, [key]: { quantity: 1, equipped: false } });
    }
  }
  function tools(section: Section, owned: string[]) {
    return <OrdemAcervoTools key={section} edition={edition} section={section} owned={owned} add={addEntry}
      canEdit={stress !== "Desabilitado"} unit={values.determination ? "PD" : "PE"} nex={values.nex}
      studyBook={study && section === "inventory" ? setLibrary : undefined}
      remaining={load.limit === null ? null : Math.max(0, load.limit * 2 - load.used)} />;
  }
  const overloaded = load.limit !== null && load.used > load.limit;
  const testPowers = items ? [...powers, conditionState(fieldConditions(values)).penalty,
    ...equipmentChecks(items, bag, overloaded)] : values.activePowers;
  const initiative = skills.value("Iniciativa") + checkBonus(testPowers, "Iniciativa");
  const melee = study && equippedWeapons(available, bag, testPowers).find(w => w.skill === "Luta");
  const protection: StudyProtection | undefined = study ? {
    options: fittedProtection(bag), worn: wornProtection(bag),
    counter: melee ? { name: melee.name, attack: () => setQuickAttack(melee.key ?? melee.name) } : undefined,
    overloaded,
    toggle: item => updateBag(toggleProtection(bag, item)),
    reason(item) {
      if (bag[item.name]?.equipped) return "";
      if (item.action === "Empunhar" && load.hands >= 2) return "Guarde um item no Inventário para liberar uma mão.";
      if (!bag[item.name]?.quantity && load.limit !== null && load.used + item.spaces > load.limit * 2)
        return "Libere espaço no Inventário para levar " + item.name.toLowerCase() + ".";
      return "";
    },
  } : undefined;
  const field = useField(values, updateSample, bag, updateBag, skills.value, testPowers, round, setRound);
  const wear = meterWear(values, peLimit);
  const damage = manual ?? wear.stage;
  const element = onScenario ? studyElement(values) : values.manifestation;
  const [focus, setFocus] = useState(false);
  const [ink, setInk] = useState("");
  function knownPowers(source: "Origem" | "Trilha") {
    return <div key={source} className="rlp-root" data-view="lab" data-reveal={ink} data-fx={focus ? "off" : "on"}>
      <LegadoKnownPowers origin={source === "Origem" ? LEGADO_ORIGINS.find(o => o.name === values.identity.origin) : undefined}
        trail={source === "Trilha" ? mainTrail : undefined} other={otherTrail} nex={values.nex} choices={secondaryChoices} />
    </div>;
  }
  const chapters = legadoScenario && assembled ? { Origem: knownPowers("Origem"), Trilha: knownPowers("Trilha") } : undefined;
  const [scar, setScar] = useState(false);
  const [record, setRecord] = useState({
    title: stress === "Vazio" ? "" : stress === "Texto Longo"
      ? "Gravação recuperada na estação de retransmissão abandonada de Santa Clara"
      : "Vozes na estação",
    kind: "Áudio de campo",
    access: "Restrita",
    note: stress === "Vazio" ? "" : "Conferir o relógio da estação.",
    reviewed: false,
  });
  const { title } = record;
  const [draft, setDraft] = useState(record);
  const [archived, setArchived] = useState(false);
  const [dialog, setDialog] = useState<keyof typeof dialogs | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const findHost = useCallback((node: HTMLDivElement | null) => setHost(node?.closest<HTMLElement>(".dk") ?? null), []);
  const symbol = getOrdemElementCutoutSrc(element, paper === "manila" ? "dark" : "light");
  const wornPaper = (element === "Sangue" || (manual === null && wear.physical >= .5)) ? ORDEM_PAPERS[5] : ORDEM_PAPERS[6];
  const skin = {
    className: legadoScenario ? "ordem-lab legado-kit" : "ordem-lab",
    "data-edition-study": edition,
    "data-paper": paper,
    "data-fx": focus ? "off" : "on",
    "data-scar": scar,
    "data-element": legadoScenario ? ink : element,
    style: {
      "--wear": damage / 4,
      "--physical": manual === null ? wear.physical : damage / 4,
      "--bond": values.nex >= 50 && values.affinity === element ? .17 : 0,
      "--mental": manual === null ? wear.mental : damage / 4,
      "--fatigue": manual === null ? wear.fatigue : damage / 4,
      "--seal": `url("${symbol}")`,
      "--desk": `url("${ORDEM_SCENES.desk}")`,
      "--slip": `url("${ORDEM_PAPERS[3]}")`,
      "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--manifestation": damage ? `url("/images/ordem/papers/lab-${element.toLowerCase()}.webp")` : "none",
      "--worn": damage ? `url("${wornPaper}")` : "none",
      "--paper": `url("${ORDEM_SCENES.manilaPaper}")`,
    } as CSSProperties,
  };
  const changed = (Object.keys(record) as (keyof typeof record)[]).some(key => draft[key] !== record[key]);
  function close() {
    if (dialog === "edit" && changed) setDialog("discard");
    else if (dialog === "discard") setDialog("edit");
    else setDialog(null);
  }
  const meterPanel = <OrdemMeters
    validateTrail={edition === "legado" ? name => {
      const trail = LEGADO_TRAILS.find(t => t.name === name);
      return trail ? trailIssue(trail, skills.base) : "";
    } : undefined}
    vitalMark={legadoScenario ? track => track === "san"
      ? <button type="button" className="rlp-open-sanity" aria-label="Abrir Sanidade e fobia" aria-haspopup="dialog"
          title="Sanidade e fobia" onClick={() => setSanityOpen(true)}>
          <LegadoVitalMark track={track} />
        </button>
      : <LegadoVitalMark track={track} /> : undefined}
    rest={edition==="arquivo"?restGear(bag,items??catalog[edition]):undefined} nextTurn={study ? field.advance : undefined} protection={protection} combatBar={combatBar} vitalElement={onScenario ? element : undefined} peLimit={peLimit} credentialHost={credentialHost} spend={() => updateBag(spendArmor(bag))} startScene={startScene} host={host}
          skin={onScenario ? {
            ...skin,
            className: "ordem-lab op1-state",
            onKeyDown(event) {
              // O primeiro Esc fecha a lista nativa sem descartar o diálogo.
              if (event.key === "Escape" && event.currentTarget.querySelector("select:is(:open)")) event.stopPropagation();
            },
          } : skin} value={sheetValue} load={load} key={edition} edition={edition} values={values}
          update={updateSample}
          restore={() => {
            if (onScenario) return onScenario(stress);
            if (legadoScenario) return legadoScenario(stress);
            if (edition === "legado") { setSecondaryId(""); setSecondaryChoices([]); }
            setManual(null);
            updateBag(initialBag(edition));
            setSamples(prev => ({ ...prev, [edition]: edition === "legado" ? legadoSample(stress) : sampleMeters(edition, false, false) }));
          }} />;
  return (
    <FieldContext.Provider value={study ? field : null}>
      <div {...skin} data-legado-kit={legadoScenario ? "true" : undefined}>
      {onScenario ? <>
        <header className="op1-tools">
          <a href="#ordem"><ArrowLeft size={17} />DevKit</a>
          <span>Ordem Paranormal <b>1</b></span>
          <label>Agente de teste
            <select title="Trocar o cenário reinicia a ficha de teste" value={stress} onChange={e => onScenario(e.target.value as Stress)}>
              {modes.map(mode => <option key={mode} value={mode}>{mode === "Texto Longo" ? "Texto Longo · 100 PE" : mode}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Modo foco" title="Modo foco" aria-pressed={focus} onClick={() => setFocus(!focus)}>
            <Eye size={17} /><span>Modo foco</span>
          </button>
        </header>
        <div className="op1-cover" ref={setCredentialHost} inert={stress === "Desabilitado"} />
      </> : !legadoScenario && <div className="ol-controls">
        {edition === "arquivo" && <a className="op-toggle" href="#ordem-1">Ficha de Ordem 1 <ArrowUpRight size={16} /></a>}
        {edition !== "vigilia" && <a className="op-toggle" href="#renascimento-legado">Ficha de Renascimento Legado <ArrowUpRight size={16} /></a>}
        <button className="op-toggle" aria-pressed={assembled} onClick={() => setView(assembled ? "lab" : "sheet")}>
          {assembled ? "Voltar à bancada" : "Prévia da ficha"}
        </button>
        <button className="op-toggle" aria-pressed={view === "shield"} onClick={() => setView(view === "shield" ? "lab" : "shield")}>
          {view === "shield" ? "Voltar à bancada" : "Escudo do Mestre"}
        </button>
        <label>Variante
          <select value={edition} onChange={e => { setEdition(e.target.value as keyof typeof studies); setManual(null); }}>
            {Object.entries(editions).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Superfície
          <select value={paper} onChange={e => setPaper(e.target.value)}>
            <option value="manila">Manila</option><option value="slate">Ardósia</option>
          </select>
        </label>
        {view !== "shield" && <label>Desgaste
          <select value={manual ?? "auto"} onChange={e => setManual(e.target.value === "auto" ? null : Number(e.target.value))}>
            <option value="auto">Automático · {states[wear.stage]}</option>
            {states.map((name, i) => <option key={name} value={i}>{name}</option>)}
          </select>
        </label>}
        <label>Manifestação
          <select value={element} onChange={e => { updateSample({ manifestation: e.target.value }); if (edition === "legado") setInk(e.target.value); }}>
            {Object.keys(ORDEM_ELEMENT_SYMBOLS).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label><input type="checkbox" checked={scar} onChange={e => setScar(e.target.checked)} />Cicatriz</label>
        <label><input type="checkbox" checked={focus} onChange={e => setFocus(e.target.checked)} />Modo foco</label>
      </div>}
      {edition === "legado" && <LegadoPlaytest key={stress} onScenario={legadoScenario}
        focus={focus} toggleFocus={() => setFocus(!focus)}
        element={ink} setElement={next => {
          setInk(next);
          if (next) updateSample({ manifestation: next });
        }}
        view={view} setView={setView} paper={paper} setPaper={setPaper}
        agent={values} updateAgent={updateSample} skills={skills} peMax={peLimit ?? peMax}
        otherTrail={otherTrail} setOtherTrail={setSecondaryId}
        choices={secondaryChoices} setChoices={setSecondaryChoices} sheetSlot={extraPage ? sheetSlot : null} sheetPage={page} sanitySlot={sanitySlot} boostedAttr={boostedAttr} setBoostedAttr={setBoostedAttr} />}
      {edition === "legado" && !legadoScenario && view === "lab" && (
        <details className="rlp-compare">
          <summary>Comparar com a primeira investigação</summary>
          <LegadoInvestigation key={stress} />
        </details>
      )}
      {!onScenario && <div hidden={view !== "shield"} inert={!!legadoScenario && stress === "Desabilitado"}>
        <OrdemShield edition={edition} stats={values} host={host} skin={skin} updateSample={updateSample} value={skills.value} armor={load.armor} tape={<Cassette />} />
      </div>}
      <div className="ol-desk" hidden={view === "shield" || (!!legadoScenario && !assembled)} data-page={assembled ? page : undefined}
        data-monitor={(onScenario || legadoScenario) && monitor} inert={!!(onScenario || legadoScenario) && stress === "Desabilitado"}>
        {legadoScenario && assembled && <select className="rlp-page-picker" value={page} aria-label="Seção da ficha"
          onChange={e => { setPage(e.target.value); setMonitor(false); }}>
          {Object.entries(legadoPages).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>}
        {(onScenario || (legadoScenario && assembled)) && <button type="button" className={onScenario ? "op1-vitals" : "rlp-monitor"} aria-expanded={monitor} onClick={() => setMonitor(!monitor)}>
          {vitalRows(values, edition, peLimit).map(row => <span key={row.id} data-track={row.id} data-alert={!!row.status}
            style={{ "--level": row.value / Math.max(1, row.max) * 100 + "%" } as CSSProperties}>
            {row.unit} <b className="font-mono-num">{row.value}/{row.max}</b>
          </span>)}<ChevronDown size={17} aria-hidden />
        </button>}
        {assembled && <div role="group" className="op-nav" aria-label="Seções da ficha">
          {Object.entries(legadoScenario ? legadoPages : pages).map(([id, name]) => {
            const Icon = pageIcons[id as keyof typeof pages];
            if (legadoScenario && id === "os") return null;
            return <button type="button" key={id} aria-pressed={page === id || (!!legadoScenario && page === "os" && id === "oc")} onClick={() => { setPage(id); setMonitor(false); }}>
              {onScenario && <Icon size={17} aria-hidden />}
              {(onScenario || edition === "vigilia") && id === "os" ? <><span className="op1-compact-tab">{name}</span><span className="op1-wide-tab">Atributos</span></> : name}
            </button>;
          })}
        </div>}
        {legadoScenario && assembled ? <aside className="rlp-profile" aria-label="Agente e atributos">
          {meterPanel}
          <LegadoAttributes skills={skills} value={sheetValue} roll={setQuickAttr} />
        </aside> : meterPanel}
        {extraPage && <div ref={setSheetSlot} className="rlp-sheet-slot" />}
        <OrdemSkills key={edition + "-skills"} blocked={blocked} {...skills} value={sheetValue}
          part={legadoScenario ? "skills" : undefined} includeCombat={!!legadoScenario}
          quickRoll={quickAttr}
          legadoCheck={legadoScenario ? {
            skills,
            voice: (key, name, trade) => <LegadoCheckVoice attr={key} name={name} trade={trade} san={values.san} sanMax={values.sanMax} />,
            Hand: LegadoHand,
          } : undefined}
          available={available} activePowers={testPowers} specialist={specialist}
          quickAttack={quickAttack} clearAttack={() => setQuickAttack(undefined)}
          quickSkill={quickSkill} clearQuickRoll={() => { setQuickSkill(undefined); setQuickAttr(undefined); }}
          combatActions={study && <div className="ordem-combat-actions" role="group" aria-label="Defesa e iniciativa">
            <div ref={setCombatBar} />
            <button type="button" aria-label="Rolar iniciativa" aria-haspopup="dialog" onClick={() => setQuickSkill("Iniciativa")}>
              <OrdemCombatSeal action="initiative" /><span>Iniciativa</span><b>{initiative >= 0 && "+"}{initiative}</b>
            </button>
          </div>}
          studyElement={onScenario ? element : undefined}
          favorites={onScenario || legadoScenario ? favoriteSkills : undefined}
          toggleFavorite={name => setFavoriteSkills(prev => prev.includes(name)
            ? prev.filter(item => item !== name) : [...prev, name])}
          recent={onScenario || legadoScenario ? recentSkills : undefined}
          onRoll={roll => {
            if ((onScenario || legadoScenario) && roll.skill) setRecentSkills(prev => [roll.label, ...prev.filter(name => name !== roll.label)]);
          }}
          consumeCurse={values.cursed ? () => setSamples(prev => ({
          ...prev, [edition]: { ...prev[edition], cursed: false },
        })) : undefined} edition={edition} element={element} host={host} skin={skin} bag={bag} />
        <OrdemGrimoire extraArts={entries.filter(e => e.section !== "inventory").map(e => toArt(e, values.determination))}
          catalogTools={(powers, names) => tools(powers ? "powers" : "grimoire", names)}
          chapters={chapters} testPowers={testPowers} studyElement={study ? element : undefined} favorites={onScenario ? favorites : undefined}
          favorite={onScenario ? name => setFavorites(prev => prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]) : undefined}
          weapons={available.filter(w => bag[w.key ?? w.name]?.equipped && bag[w.key ?? w.name]?.quantity)} startScene={startScene} key={`arts-${edition}`} edition={edition} skin={skin} host={host} stats={values}
          value={skills.value} update={updateSample} />
        <OrdemInventory cardLayout={!!legadoScenario} studyItems={items} labItems={equipment}
          tools={tools("inventory", equipment.filter(i => bag[i.key ?? i.name]?.quantity).map(i => i.name))}
          attack={study ? key => { setPage("oc"); setQuickAttack(key); } : undefined}
          attackKeys={study ? available.filter(w => bag[w.key ?? w.name]?.equipped).map(w => w.key ?? w.name) : undefined}
          studyElement={study ? element : undefined} protection={protection} key={`bag-${edition}`} edition={edition} host={host} skin={study ? { ...skin, className: "ordem-lab op1-state" } : skin} bag={bag} update={updateBag}
          load={load} extra={values.load} missing={values.pvMax - values.pv}
          heal={amount => setSamples(prev => ({ ...prev, [edition]: { ...prev[edition],
            pv: Math.min(limits?.pvMax ?? prev[edition].pvMax, prev[edition].pv + amount) } }))} />
        <section className="ol-sheet op-case">
          <div className="ol-file">
            <span>{record.kind} · 03h17</span>
            <strong role="status">{!title ? "Sem registro" : archived ? "Arquivada" : record.reviewed ? "Revisada" : "Em análise"}</strong>
          </div>
          <div className="ol-evidence">
            <Cassette />
            <div>
              {title && <div className="ol-access">
                {record.access === "Restrita" ? <LockKeyhole size={14} /> : <Users size={14} />}
                {record.access}
              </div>}
              <h4 className="font-display">{title || "Fita sem identificação"}</h4>
              <p>{title ? "Dois passos no corredor. A segunda voz repete a pergunta antes que ela seja feita." : "Identifique a gravação para iniciar a análise."}</p>
            </div>
          </div>
          <div className="ol-actions" ref={findHost}>
            <button className="ol-read" disabled={!title} onClick={() => setDialog("inspect")}><FileSearch />Examinar</button>
            <button disabled={archived} onClick={() => { setDraft(record); setDialog("edit"); }}><Pencil />{title ? "Editar" : "Identificar"}</button>
            <button className="ol-primary" disabled={!title} onClick={() => archived ? setArchived(false) : setDialog("archive")}>
              <Archive />{archived ? "Reabrir" : "Arquivar"}
            </button>
          </div>
        </section>
        {title && <CaseCards identity={values.identity} edition={edition} tape={title} element={element}
          host={host} skin={skin} />}
      </div>
      {host && sanityOpen && createPortal(
        <div {...skin}>
          <Modal open onClose={() => setSanityOpen(false)} title="Sanidade e fobia" frameClassName="ol-sheet">
            <div ref={setSanitySlot} className="rlp-sheet-slot" />
          </Modal>
        </div>, host
      )}
      {host && dialog && createPortal(
        <div {...skin}>
          <Modal open onClose={close} frameClassName="ol-sheet" eyebrow={title || "Fita sem identificação"}
            title={dialogs[dialog]} footer={
              <div className="ol-actions">
                <button ref={button => { if (button && document.activeElement === document.body) button.focus(); }} onClick={close}>
                  {dialog === "inspect" ? "Fechar" : dialog === "discard" ? "Continuar editando" : "Cancelar"}
                </button>
                {dialog === "discard" && (
                  <button className="ol-danger" onClick={() => setDialog(null)}><Trash2 />Descartar</button>
                )}
                {dialog === "edit" && <button className="ol-primary" type="submit" form="ol-identification" disabled={!draft.title.trim()}>Salvar</button>}
                {dialog === "archive" && <button className="ol-primary" onClick={() => { setArchived(true); close(); }}><Stamp />Arquivar</button>}
              </div>
            }>
            {dialog === "inspect" && <>
              <Cassette />
              <p className="font-mono-num">03h17min08s · Voz distante</p>
              <p>“Tem alguém aí?”</p>
              <p className="font-mono-num">03h17min11s · Investigadora</p>
              <p>“Tem alguém aí?”</p>
              {record.note && <aside className="ol-note">
                <strong>Nota de campo</strong>
                <p>{record.note}</p>
              </aside>}
            </>}
            {dialog === "edit" && (
              <form className="ol-protocol" id="ol-identification" onSubmit={event => {
                event.preventDefault();
                if (!draft.title.trim()) return;
                setRecord({ ...draft, title: draft.title.trim(), note: draft.note.trim() });
                setDialog(null);
              }}>
                <label>Nome da evidência
                  <input name="title" value={draft.title} required maxLength={120} placeholder="Nome da gravação"
                    onChange={e => setDraft({ ...draft, title: e.target.value })} />
                </label>
                <div className="ol-pair">
                  <label>Tipo de gravação
                    <select value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value })}>
                      <option>Áudio de campo</option>
                      <option>Depoimento</option>
                      <option>Interceptação</option>
                    </select>
                  </label>
                  <ChoiceChips label="Classificação" choices={accessOptions} value={draft.access}
                    onChange={access => setDraft({ ...draft, access })} />
                </div>
                <label>Nota de campo
                  <textarea rows={3} maxLength={350} placeholder="Anotar uma pista…"
                    value={draft.note} onChange={e => setDraft({ ...draft, note: e.target.value })} />
                </label>
                <label className="ol-check">
                  <input type="checkbox" checked={draft.reviewed}
                    onChange={e => setDraft({ ...draft, reviewed: e.target.checked })} />
                  Transcrição revisada
                </label>
              </form>
            )}
            {dialog === "discard" && <p>As alterações deste protocolo serão perdidas. A última versão salva continuará no arquivo.</p>}
            {dialog === "archive" && <p>A fita continuará disponível para consulta. Para editar a identificação, reabra o registro.</p>}
          </Modal>
        </div>, host)}
    </div></FieldContext.Provider>
  );
}
