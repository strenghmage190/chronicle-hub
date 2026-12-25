"use client";
import { useStress, longName } from "./stress";
import { createPortal } from "react-dom";
import { Modal } from "@/components/ui/Modal";
import { useState } from "react";
import {
  ChronicleCrestSvg,
  RpgPanel,
  FogSeal,
  OrnamentDivider,
  type FogState,
} from "@/components/rpg";
import { NarrativeSymbol } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeSymbol";
import type { CampaignSystem } from "@/lib/systems/types";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { CAMPAIGN_SYSTEMS, CAMPAIGN_THEMES } from "@/lib/systems/catalog";

import { ResourceBar } from "@/components/live/CombatRoster";
import { enemyPreset } from "@/lib/wiki/enemies";
import { BEYONDERS_ART_GALLERY } from "@/lib/systems/beyondersAssets";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";

export function Primitives() {
  const stress = useStress();
  const [modalHost, setModalHost] = useState<HTMLElement | null>(null);
  const [seal, setSeal] = useState<FogState>("hidden"),
    [label, setLabel] = useState(stress === "Texto Longo" ? longName : "");
  return (
    <RpgPanel className="dk-stack p-5">
      <section className="secret-seal p-4">
        <FogSeal state={seal} />
        {seal === "revealed" && label && <p>{label}</p>}
      </section>
      <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 px-4 py-3 text-[var(--accent)]" aria-label="Brasões e selos SVG animados">
        <ChronicleCrestSvg variant="astrolabe" size={44} />
        <ChronicleCrestSvg variant="compass" size={44} />
        <ChronicleCrestSvg variant="codex" size={44} />
        <ChronicleCrestSvg variant="seal" size={44} />
      </div>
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
      <label>
        Visibilidade
        <select
          className="input-dark"
          value={seal}
          onChange={(e) => setSeal(e.target.value as FogState)}
        >
          <option value="hidden">Oculto</option>
          <option value="partial">Parcial</option>
          <option value="revealed">Revelado</option>
        </select>
      </label>
      <div className="dk-control-samples">
        {(["hidden", "partial", "revealed"] as const).map((v, i) => (
          <button
            key={v}
            aria-pressed={seal === v}
            className={i === 2 ? "btn-accent" : "btn-ghost-glass"}
            onClick={() => setSeal(v)}
          >
            {["Ocultar", "Revelar parte", "Revelar"][i]}
          </button>
        ))}
        <button className="btn-ghost-glass" disabled>
          Indisponível
        </button>
        <button
          className="btn-danger"
          onClick={() => {
            setLabel("");
            setSeal("hidden");
          }}
        >
          Limpar selo
        </button>
      </div>
      <button
        className="btn-ghost-glass min-h-10 max-sm:min-h-11 justify-self-start rounded-md px-4 py-2"
        onClick={(e) =>
          setModalHost(
            e.currentTarget.closest<HTMLElement>(".dk") ?? document.body,
          )
        }
      >
        Abrir Modal de Exemplo
      </button>
      {modalHost &&
        createPortal(
          <Modal
            open
            title="Selo de visibilidade"
            eyebrow="Arquivo da mesa"
            subtitle="Prévia do diálogo no tema selecionado."
            onClose={() => setModalHost(null)}
            footer={
              <div className="flex justify-end gap-2">
                <button
                  className="btn-ghost-glass rounded-md px-4 py-2"
                  onClick={() => setModalHost(null)}
                >
                  Voltar
                </button>
                <button
                  className="btn-accent rounded-md px-4 py-2"
                  onClick={() => {
                    setSeal("revealed");
                    setModalHost(null);
                  }}
                >
                  Revelar selo
                </button>
              </div>
            }
          >
            <FogSeal state={seal} />
            <p className="mt-3">
              {label ||
                "Selecione Revelar selo para exibir o registro na mesa de exemplo."}
            </p>
          </Modal>,
          modalHost,
        )}
    </RpgPanel>
  );
}
const encounters: Record<CampaignSystem, [string, string]> = {
  beyonders: ["Guardião da névoa", "Selar a passagem"],
  vtm_v5: ["Sentinela do Elísio", "Conter a ruptura da Máscara"],
  vtm_v20: ["Sentinela do Elísio", "Preservar o domínio"],
  ordem_paranormal: ["Manifestação de Medo", "Interromper o ritual"],
  assimilacao: ["Infectado errante", "Proteger o refúgio"],
  etmos: ["Orador da viela","Traçar frase"],
  generic: ["Vigia da fronteira", "Atravessar o portão"],
};
export function Encounter({ system }: { system: CampaignSystem }) {
  const stress = useStress();
  const [initiative, setInitiative] = useState(12),
    [progress, setProgress] = useState(2),
    [corruption, setCorruption] = useState(stress === "Alerta Crítico" ? 5 : 1);
  const block =
    system === "assimilacao"
      ? enemyPreset(system, "elite", "Infectado instável")
      : system === "ordem_paranormal"
        ? enemyPreset(system, "standard", "Criatura paranormal", 40, "Medo")
        : system.startsWith("vtm")
          ? enemyPreset(system, "standard", "Neófito hostil")
          : enemyPreset(system);
  const max = system === "beyonders" ? 32 : block.hpMax;
  const [hp, setHp] = useState(stress === "Alerta Crítico" ? 0 : max);
  const pools = block.standardPools;
  const stats: Record<CampaignSystem, Record<string, string | number>> = {
    beyonders: {
      PV: hp + "/" + max,
      Defesa: "4d10",
      Absorção: "2d10",
      Deslocamento: "9 m",
      Destreza: 3,
      Ocultismo: 4,
    },
    vtm_v5: {},
    vtm_v20: {},
    assimilacao: {
      "■ Percepção": 3,
      "■ Potência": 2,
      "■ Resolução": 1,
      "Saúde (faixa)":
        ASSIMILACAO_HEALTH_LEVELS[
          Math.min(5, Math.floor(((max - hp) * 6) / max))
        ].label,
      Parada: block.attacks[0]?.poolOrFormula ?? "",
    },
    ordem_paranormal: {
      VD: block.vd,
      PV: hp + "/" + max,
      Defesa: block.defense,
      "Presença Perturbadora": block.disturbingPresence,
    },
  etmos: { Ferimentos: hp+"/"+max, Ação: block.attacks[0]?.name ?? "" },
    generic: {
      Resistência: hp + "/" + max,
      Ação: block.attacks[0]?.name ?? "",
    },
  };
  const attributes = system.startsWith("vtm")
    ? {
        Físicas: pools.physical,
        Sociais: pools.social,
        Mentais: pools.mental,
        Vitalidade: hp + "/" + max,
        "Força de Vontade": block.willpowerMax,
        Disciplinas: "Auspícios · Presença",
      }
    : stats[system];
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
            system === "beyonders"
              ? BEYONDERS_ART_GALLERY.find((a) => a.id === "arte-033")!.src
              : system === "assimilacao"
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
            {system === "ordem_paranormal" && (
              <OrdemElementSymbol element={block.element} size="lg" />
            )}
            {Object.entries(attributes).map(([label, value]) => (
              <span key={label} className="lotm-stat-shield">
                {label} <b>{value}</b>
              </span>
            ))}
          </div>
          <span className="lotm-chip">
            {hp === 0 ? "Fora de combate" : "Em guarda"}
          </span>
        </div>
      </RpgPanel>
      <section className="dk-stack">
        <label>
          Iniciativa
          <input
            type="number"
            className="input-dark"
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
      <div className="dk-combat-meter">
        <ResourceBar
          label={
            system.startsWith("vtm")
              ? "Vitalidade"
              : system === "assimilacao"
                ? "Saúde"
                : "PV"
          }
          current={hp}
          max={max}
          color="#793448"
          adjust={(d) => setHp((v) => Math.min(max, Math.max(0, v + d)))}
        />
      </div>
    </div>
  );
}
