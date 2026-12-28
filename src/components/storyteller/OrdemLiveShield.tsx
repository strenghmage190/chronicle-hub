"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { Moon, Sun } from "lucide-react";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { ORDEM_PAPERS, ORDEM_SCENES } from "@/lib/systems/ordemAssets";
import type { Campaign, CharacterData } from "@/lib/v5/types";
import { useToast } from "@/components/ui/ToastProvider";
import { ordemEdition, ordemEditions, readOrdemDossier } from "../character/ordemDossierData";
import { InvestigationBoard } from "../session/InvestigationBoard";
import { FieldTeam } from "../devkit/OrdemFieldTeam";
import { FieldManual } from "../devkit/OrdemFieldManual";
import { PressureBar } from "../devkit/OrdemPressureBar";
import { ShieldSeal } from "../devkit/OrdemShieldSeal";
import { changePressure, initialPressure, type Pressure } from "../devkit/ordemShield";
import { inventorySummary } from "../devkit/ordemInventory";
import { defenses } from "../devkit/ordemGuard";
import "../devkit/ordem-lab.css";
import "../devkit/ordem-shield.css";

type Edition = keyof typeof ordemEditions;
type Resource = "pv" | "san" | "pe" | "pd";

function fieldAgent(character: CharacterData) {
  const edition = ordemEdition(character.systemData?.ordemEdition);
  const { meters, portrait, peLimit, pdLimit, values, bag } = readOrdemDossier(character, edition);
  const value = (key: string) => Math.max(0, (values[key] ?? 0) - meters.effects.filter(e => e.attribute === key).length);
  const vulnerable = meters.effects.some(e => e.name === "Vulnerável");
  const defense = edition === "vigilia" ? inventorySummary(edition, bag, 0).armor :
    defenses(edition, value, meters.protection - (vulnerable ? 2 : 0)).defense;
  return { ...meters, live: { id: character.id, edition, defense, peLimit, pdLimit,
    portrait: sanitizeImageUrl(portrait) ?? character.avatarUrl ?? undefined } };
}

function readPressure(data?: Record<string, unknown>) {
  const fallback = initialPressure(false);
  return changePressure(fallback, {
    membrane: Number(data?.value ?? fallback.membrane),
    current: Number(data?.current ?? fallback.current),
    limit: Number(data?.limit ?? fallback.limit),
  });
}

export default function OrdemLiveShield({ campaign, primary, characters, adjust, dice, classic, investigation }: {
  campaign: Campaign; primary: boolean; characters: CharacterData[];
  adjust: (id: string, edition: Edition, field: Resource, delta: number) => void;
  dice: () => void; classic: () => void; investigation?: boolean;
}) {
  const { pushToast } = useToast();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [dark, setDark] = useState(false);
  const [manual, setManual] = useState({ pin: "", query: "" });
  const [pressure, setPressure] = useState<Pressure | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const edition = ordemEdition(campaign.ordemEdition);
  const cid = campaign.id;
  useEffect(() => onSnapshot(doc(requireFirebaseDb(), "campaigns", cid, "liveState", "membrane"),
    snap => setPressure(readPressure(snap.data())), err => setError(formatFirebaseError(err))), [cid]);

  async function save(action: () => Promise<void>) {
    setSaving(true);
    try { await action(); }
    catch (err) { pushToast({ title: formatFirebaseError(err), variant: "error" }); }
    finally { setSaving(false); }
  }

  function change(patch: Partial<Pressure>) {
    if (!pressure) return;
    const db = requireFirebaseDb();
    const ref = doc(db, "campaigns", cid, "liveState", "membrane");
    void save(() => runTransaction(db, async tx => {
      const latest = readPressure((await tx.get(ref)).data());
      const next = changePressure(latest, patch.current === undefined ? patch :
        { current: latest.current + (patch.current - pressure.current) });
      tx.set(ref, { value: next.membrane, current: next.current, limit: next.limit, updatedAt: serverTimestamp() });
    }));
  }

  const agents = characters.filter(c => c.system === "ordem_paranormal").map(fieldAgent);
  const stage = pressure?.membrane ?? 0;
  const skin = {
    className: "ordem-lab ordem-live-shield",
    "data-edition-study": edition, "data-paper": dark ? "slate" : "manila", "data-fx": "on",
    style: {
      "--wear": stage / 4, "--bond": 0,
      "--desk": `url("${ORDEM_SCENES.desk}")`, "--paper": `url("${ORDEM_SCENES.manilaPaper}")`,
      "--slip": `url("${ORDEM_PAPERS[3]}")`, "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--worn": stage ? `url("${ORDEM_PAPERS[stage > 2 ? 5 : 6]}")` : "none",
      "--manifestation": "none",
    } as CSSProperties,
  };
  return <div {...skin}>
    <div ref={setHost}/>
    <section className="osh" aria-label="Escudo do Mestre" data-stage={stage}>
      <div className="osh-desk">
        <header className="ol-sheet osh-head">
          <div className="osh-title"><ShieldSeal name="pista"/><div><small>Escudo do Mestre</small>
            <strong>{campaign.name}</strong></div></div>
          <label className="osh-edition">Manual e novas fichas
            <select disabled={!primary || saving} value={edition} onChange={e => {
              const next = ordemEdition(e.target.value);
              void save(() => updateCampaignSettings(cid, { ordemEdition: next }));
            }}>
              {Object.entries(ordemEditions).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <div className="osh-tabs">
            <button onClick={dice}><ShieldSeal name="rolagem"/>Dados</button>
            <button onClick={classic}><ShieldSeal name="notas"/>Central clássica</button>
            <button aria-label={dark ? "Papel manila" : "Fundo preto"} onClick={() => setDark(!dark)}>
              {dark ? <Sun size={18}/> : <Moon size={18}/>}
            </button>
          </div>
        </header>
        {error ? <p role="alert">{error}</p> : !pressure ? <p role="status">Carregando Membrana…</p> :
          <fieldset className="min-w-0" disabled={saving}><PressureBar pressure={pressure} set={change}/></fieldset>}
        <div className={investigation ? "osh-investigation" : "osh-columns"}>
          {!investigation && <FieldTeam agents={agents} edition={edition} guard={0} host={host} skin={skin} stage={stage}
            adjust={(index, patch) => {
              const agent = agents[index];
              for (const field of ["pv", "san", "pe", "pd"] as const) {
                const next = patch[field];
                if (next !== undefined) adjust(agent.live.id, agent.live.edition, field, next - agent[field]);
              }
            }}/>}
          <InvestigationBoard surface={{ host, skin, stage }}/>
          {!investigation && <aside className="ol-sheet osh-tools">
            <FieldManual key={edition} context={{ host, skin, stage, edition }} pressure={pressure ?? initialPressure(false)}
              manual={manual} update={setManual}/>
          </aside>}
        </div>
      </div>
    </section>
  </div>;
}
