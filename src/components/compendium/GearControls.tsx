"use client";
import { useState } from "react";
import { Lock, LockOpen, Shield, Sparkles, RefreshCw, Check, EyeOff } from "lucide-react";
import type { CompendiumItem as Item } from "@/lib/compendium/schema";
import {
  activeModifiers,
  capacity,
  charges,
  cursePrices,
  sealed,
  sealedArtifact,
  sealRules,
  specialty,
  type GearAction,
} from "@/lib/compendium/forgeEffects";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";

export function GearControls({
  item,
  campaignId,
  characterId,
  master,
  busy,
  run,
}: {
  item: Item;
  campaignId: string;
  characterId: string;
  master: boolean;
  busy: boolean;
  run?: (action: GearAction) => Promise<string[]>;
}) {
  const [showSecret, setShowSecret] = useState(false);
  const [confirm, setConfirm] = useState<GearAction>();
  const [result, setResult] = useState<string[]>([]);
  const f = item.equipamento?.campos ?? {};
  const cap = capacity(item);
  const equipped = f.Equipado === "Sim",
    active = f.Ativo === "Sim",
    locked = sealed(item);
  const costs = item.custos.map((c) => c.quantidade + " " + c.recurso + " / " + c.porUsoOuTurno);
  if (cap !== null) costs.push(charges(item) + "/" + cap + " cargas");
  if (f.Receita) costs.push(f.Receita + " · " + (f["Custo de recurso"] || 0) + " Estresse");
  const effectText = [
    ...costs,
    f.Gatilho,
    f.Poder,
    item.duracao,
    item.alvoOuArea,
    ...item.instanciasDanoCura.map((x) => x.tipoInstancia + " " + x.formula + " " + x.tipoDano),
  ].filter(Boolean);
  const usable =
    effectText.length ||
    sealedArtifact(item) ||
    f.Classe === "Consumível" ||
    item.modificadores.some((m) => m.ativoQuando === "ativo") ||
    f["Desgaste por uso"] === "Sim";
  const descriptions = [
    ...specialty[item.sistema],
    "Afixo mágico",
    "Poder contido",
    "Preço vivo",
    "Selamento",
    "Consequência de Pressão",
  ].filter((key) => f[key]);
  const execute = async (op: GearAction) => {
    if (!run || busy) return;
    setConfirm(undefined);
    try {
      setResult(await run(op));
    } catch (e) {
      setResult([e instanceof Error ? e.message : "Falha na ativação."]);
    }
  };
  const secretId = "gear." + characterId.length + "." + characterId + "." + item.id;
  return (
    <div className="gear-controls">
      {f.Elemento && (
        <strong>
          <OrdemElementSymbol element={f.Elemento} /> {f.Elemento}
        </strong>
      )}
      {f.Passivo && <p>Passivo · {f.Passivo}</p>}
      {sealedArtifact(item) && (
        <strong>
          {locked ? "Selado" : "Liberado"} · Grau {f.Grau || "3"} ·{" "}
          {locked ? "Maldição contida" : f["Preço vivo"]}
        </strong>
      )}
      {descriptions.length > 0 && (
        <details>
          <summary>Propriedades</summary>
          {descriptions.map((k) => (
            <p key={k}>
              <b>{k}</b> · {f[k]}
            </p>
          ))}
        </details>
      )}
      {effectText.length > 0 && <p>{effectText.join(" · ")}</p>}
      {activeModifiers(item).map((m) => (
        <strong key={m.id}>
          {m.alvo} {m.valorOuCondicao} · {m.ativoQuando}
        </strong>
      ))}
      <div className="gear-buttons">
        {run && (
          <>
            <button
              type="button"
              disabled={busy}
              aria-pressed={equipped}
              onClick={() => execute(equipped ? "remove" : "equip")}
            >
              <Shield size={15} />
              {equipped ? "Desequipar" : "Equipar"}
            </button>
            {sealedArtifact(item) && (
              <button type="button" disabled={busy} onClick={() => setConfirm(locked ? "release" : "seal")}>
                {locked ? <LockOpen size={15} /> : <Lock size={15} />}
                {locked ? "Liberar" : "Selar"}
              </button>
            )}
            {!!usable && !locked && (
              <button
                type="button"
                disabled={busy || (!active && cap !== null && charges(item) <= 0)}
                onClick={() => (active ? execute("stop") : setConfirm("activate"))}
              >
                <Sparkles size={15} />
                {active ? "Encerrar" : "Ativar"}
              </button>
            )}
            {cap !== null &&
              charges(item) < cap &&
              (master || (!f.Receita && !item.tags.includes("Uso Único"))) && (
                <button type="button" disabled={busy} onClick={() => setConfirm("refill")}>
                  <RefreshCw size={15} />
                  Repor cargas
                </button>
              )}
            {cursePrices(item).map((x) => (
              <button
                type="button"
                key={x.element}
                disabled={busy}
                onClick={() => setConfirm({ failure: x.element })}
              >
                <OrdemElementSymbol element={x.element} />
                Falha {x.trait} · −{x.cost} SAN/PD
              </button>
            ))}
          </>
        )}
        {master && secretId.length <= 128 && !secretId.includes("/") && (
          <button
            type="button"
            aria-label="Segredos do Mestre"
            title="Segredos do Mestre"
            aria-expanded={showSecret}
            onClick={() => setShowSecret(!showSecret)}
          >
            <EyeOff size={16} />
          </button>
        )}
      </div>
      {confirm && run && (
        <div className="gear-confirm">
          <p>
            {typeof confirm === "object"
              ? "Confirme que falhou no teste correspondente. Só as maldições deste item serão cobradas."
              : confirm === "refill"
                ? "Confirme a reposição autorizada pela mesa."
                : confirm === "seal"
                  ? "Confirme o sucesso da contenção · " + sealRules[f.Grau || "3"] + " · " + f.Selamento
                  : confirm === "release"
                    ? "Ao liberar, o preço volta a valer. " + f["Preço vivo"]
                    : "Confirme o gatilho e os custos de uso. O dano e a cura rolados devem ser aplicados ao alvo."}
          </p>
          <div className="gear-buttons">
            <button type="button" disabled={busy} onClick={() => execute(confirm)}>
              <Check size={16} />
              Confirmar
            </button>
            <button type="button" onClick={() => setConfirm(undefined)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {result.length > 0 && <p role="status">{result.join(" · ")}</p>}
      {master && secretId.length <= 128 && !secretId.includes("/") && (
        <>
          {showSecret && (
            <SecretNotesPanel
              campaignId={campaignId}
              entityType="character"
              entityId={secretId}
              entityTitle={item.nome}
            />
          )}
        </>
      )}
    </div>
  );
}
