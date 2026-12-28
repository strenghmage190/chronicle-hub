import { useEffect, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { watchSin, saveSin } from "@/lib/firebase/gammaSecret";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { readOrdemDossier } from "./ordemDossierData";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

export function BondMember({ cid, uid, change }: { cid: string; uid: string; change: (s: string) => void }) {
  const [members, setMembers] = useState<CampaignMember[]>([]);
  useEffect(() => subscribeCampaignMembers(cid, setMembers, () => setMembers([])), [cid]);
  return (
    <label>
      Vincular a um jogador
      <select value={uid} onChange={(e) => change(e.target.value)}>
        <option value="">Sem jogador vinculado</option>
        {members.map((m) => (
          <option value={m.uid} key={m.uid}>
            {m.displayName}
          </option>
        ))}
      </select>
      <small>Com 3 pontos, o jogador vinculado poderá ler seu pecado em uma ficha pública.</small>
    </label>
  );
}

export function GammaSecret({
  cid,
  id,
  edit,
  allowed,
}: {
  cid: string;
  id: string;
  edit: boolean;
  allowed: boolean;
}) {
  const [open, show] = useState(false);
  return (
    <details className="gx-secret" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>
        <LockKeyhole size={15} /> Seu pecado
      </summary>
      <p>Revelado a jogadores vinculados com 3 pontos de relação. O dono da ficha e o Mestre têm acesso.</p>
      {open && allowed && <SecretText key={cid + ":" + id + ":" + edit} cid={cid} id={id} edit={edit} />}
    </details>
  );
}
function SecretText({ cid, id, edit }: { cid: string; id: string; edit: boolean }) {
  const [text, set] = useState<string | null>();
  const [draft, write] = useState<string>();
  const [status, message] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => watchSin(cid, id, set), [cid, id, attempt]);
  if (text === undefined) return <small>Verificando acesso…</small>;
  if (text === null)
    return (
      <div role="status">
        Não foi possível ler o segredo. Confira sua conexão e as permissões da ficha.{" "}
        <button
          onClick={() => {
            set(undefined);
            retry((n) => n + 1);
          }}
        >
          Tentar novamente
        </button>
      </div>
    );
  if (!edit) return <p>{text || "Nenhum pecado registrado."}</p>;
  return (
    <>
      <textarea
        maxLength={4000}
        aria-label="Seu pecado"
        value={draft ?? text}
        onChange={(e) => {
          write(e.target.value);
          message("");
        }}
      />
      <button
        disabled={draft === undefined || status === "Salvando…"}
        onClick={async () => {
          if (draft === undefined) return;
          message("Salvando…");
          try {
            await saveSin(cid, id, draft);
            message("Salvo.");
          } catch {
            message("Não foi possível salvar.");
          }
        }}
      >
        Salvar pecado
      </button>
      <small role="status">{status}</small>
    </>
  );
}

export function DiscoveredSins({ cid, uid, current }: { cid: string; uid: string; current: string }) {
  const [team, set] = useState<CharacterData[]>();
  const [failed, fail] = useState(false);
  const [opened, show] = useState("");
  useEffect(() => subscribeCampaignCharacters(cid, set, () => fail(true)), [cid]);
  if (failed) return <p role="alert">Equipe indisponível.</p>;
  if (!team) return <p>Verificando relações…</p>;
  const linked = team.filter(
    (agent) =>
      agent.id !== current &&
      agent.userId !== uid &&
      !agent.isPrivate &&
      agent.systemData?.ordemEdition === "vigilia" &&
      readOrdemDossier(agent, "vigilia").gamma.bonds.some((b) => b.uid === uid && b.degree === 3),
  );
  if (!linked.length) return <p>Nenhum outro agente compartilhou um pecado por Devoção.</p>;
  return (
    <>
      {linked.map((agent) => (
        <article key={agent.id}>
          <button
            aria-expanded={opened === agent.id}
            onClick={() => show(opened === agent.id ? "" : agent.id)}
          >
            {agent.name}
          </button>
          {opened === agent.id && <SecretText cid={cid} id={agent.id} edit={false} />}
        </article>
      ))}
    </>
  );
}
