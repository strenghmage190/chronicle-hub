"use client";
import { useStress, longName } from "./stress";
import { useState } from "react";
import {
  RpgPanel,
  FogSeal,
  OrnamentDivider,
  type FogState,
} from "@/components/rpg";
import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import type { CampaignSystem } from "@/lib/systems/types";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { CAMPAIGN_SYSTEMS, CAMPAIGN_THEMES } from "@/lib/systems/catalog";

export function Primitives() {
  const stress = useStress();
  const [seal, setSeal] = useState<FogState>("hidden"),
    [label, setLabel] = useState(stress === "Texto Longo" ? longName : "");
  return (
    <RpgPanel className="dk-stack p-5">
      <FogSeal state={seal} />
      <OrnamentDivider />
      <label>
        Nome do segredo
        <input
          className="input-dark"
          placeholder="O nome no envelope"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </label>
      <div className="dk-actions">
        {(["hidden", "partial", "revealed"] as const).map((v, i) => (
          <button
            key={v}
            aria-pressed={seal === v}
            className={["btn-ghost-glass", "btn-accent", "lotm-btn-gold"][i]}
            onClick={() => setSeal(v)}
          >
            {["Ocultar", "Revelar parte", "Revelar"][i]}
          </button>
        ))}
        <button
          className="lotm-btn-danger"
          disabled={!label}
          onClick={() => setLabel("")}
        >
          Apagar nome
        </button>
      </div>
    </RpgPanel>
  );
}
const encounters: Record<CampaignSystem, [string, string]> = {
  beyonders: ["Guardião da névoa", "Selar a passagem"],
  vtm_v5: ["Sentinela do Elísio", "Conter a ruptura da Máscara"],
  vtm_v20: ["Algoz da Camarilla", "Preservar o domínio"],
  ordem_paranormal: ["Manifestação de Medo", "Interromper o ritual"],
  assimilacao: ["Infectado errante", "Proteger o refúgio"],
  generic: ["Vigia da fronteira", "Atravessar o portão"],
};
export function Encounter({ system }: { system: CampaignSystem }) {
  const stress = useStress();
  const [initiative, setInitiative] = useState(12),
    [progress, setProgress] = useState(2),
    [corruption, setCorruption] = useState(stress === "Alerta Crítico" ? 5 : 1);
  const [name, objective] = encounters[system];
  const theme = CAMPAIGN_THEMES.find(
    (t) => t.id === CAMPAIGN_SYSTEMS.find((s) => s.id === system)?.defaultTheme,
  )!;
  return (
    <div className="dk-encounter">
      <RpgPanel className="lotm-combatant-card">
        <img
          alt=""
          src={
            system === "assimilacao"
              ? ASSIMILACAO_ART_GALLERY.find(
                  (a) => a.category === "infectados",
                )!.src
              : theme.defaultBackdrop
          }
        />
        <div>
          <small>Bestiário · Exemplo de cena</small>
          <h3>{stress === "Texto Longo" ? longName : name}</h3>
          <div className="dk-actions">
            {["Força", "Agilidade", "Vigor", "Mente", "Presença"].map(
              (n, i) => (
                <span key={n} className="lotm-stat-shield">
                  {n} <b>{[3, 2, 4, 2, 1][i]}</b>
                </span>
              ),
            )}
          </div>
          <span className="lotm-chip">Em guarda</span>
        </div>
      </RpgPanel>
      <section className="dk-stack">
        <label>
          Iniciativa
          <input
            type="number"
            value={initiative}
            onChange={(e) => setInitiative(Number(e.target.value))}
          />
        </label>
        <h4>{objective}</h4>
        <div className="dk-rail">
          <i style={{ width: progress * 20 + "%" }} />
        </div>
        <button
          className="dk-action"
          onClick={() => setProgress((v) => (v + 1) % 6)}
        >
          {system === "beyonders" && <NarrativeSymbol simbolo="S" />} Sucessos{" "}
          {progress} / 5
        </button>
        {system === "beyonders" && (
          <button
            className="dk-action"
            onClick={() => setCorruption((v) => (v + 1) % 6)}
          >
            <NarrativeSymbol simbolo="C" /> Corrupção {corruption}
          </button>
        )}
      </section>
    </div>
  );
}
