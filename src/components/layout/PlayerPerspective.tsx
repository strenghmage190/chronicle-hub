"use client";

import { useState, useEffect } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { Eye } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { getFirebaseApp, getFirebaseAuth } from "@/lib/firebase/config";
import { TurnSeal } from "@/components/live/TurnSeal";

const sections = {
  npcs: "NPCs",
  locations: "Locais",
  factions: "Facções",
  characters: "Fichas",
  documents: "Documentos",
  sessions: "Sessões",
  timelineEvents: "Eventos",
  mapTerritories: "Territórios",
  relations: "Relações",
};
type ResponsePage = {
  members: { uid: string; name: string }[];
  rows: { id: string; title: string; body: string; audience: string[] }[];
  cursor: string | null;
};
const button = "btn-ghost-glass min-h-11 px-3 text-sm";

export default function PlayerPerspective({
  onClose,
}: {
  onClose: () => void;
}) {
  const { campaign, member } = useCampaign();
  const [category, setCategory] = useState("npcs");
  const [player, setPlayer] = useState("");
  const [focusId, setFocusId] = useState("");
  const [cursors, setCursors] = useState<string[]>([]);
  const [refresh, reload] = useState(0);
  const [result, setResult] = useState<{
    scope: string;
    page?: ResponsePage;
  }>();
  const scope = JSON.stringify([
    campaign.id,
    member.uid,
    category,
    player,
    cursors,
    refresh,
    campaign.memberIds,
  ]);
  const cursor = cursors.at(-1) ?? null;
  const current = result?.scope === scope ? result : undefined;
  const page = current?.page;
  useEffect(() => {
    let active = true;
    setResult(undefined);
    async function fetchPage() {
      const app = getFirebaseApp();
      if (!app || getFirebaseAuth()?.currentUser?.uid !== member.uid)
        throw Error();
      const call = httpsCallable<unknown, ResponsePage>(
        getFunctions(app),
        "campaignPerspective",
      );
      const { data } = await call({
        campaignId: campaign.id,
        category,
        player,
        cursor,
      });
      if (active && getFirebaseAuth()?.currentUser?.uid === member.uid)
        setResult({ scope, page: data });
    }
    void fetchPage().catch(() => {
      if (active) setResult({ scope });
    });
    return () => {
      active = false;
    };
  }, [scope, campaign.id, member.uid, category, player, cursor]);

  return (
    <Modal
      open
      title="Visão do jogador"
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      emblem={<TurnSeal system={campaign.system ?? "vtm_v5"} />}
      subtitle={
        player
          ? "Prévia de leitura. Somente informações acessíveis aos dois participantes."
          : "Inspecione o acesso de cada registro ou escolha uma perspectiva."
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 flex-1 gap-1 text-xs">
          Perspectiva
          <select
            className="input-dark min-h-11 min-w-0 w-full"
            disabled={!current}
            value={player}
            onChange={(e) => {
              setFocusId("");
              setCursors([]);
              setPlayer(e.target.value);
            }}
          >
            <option value="">Inspecionar acessos</option>
            {player && !page && (
              <option value={player}>Jogador selecionado</option>
            )}
            {page?.members.map((m) => (
              <option key={m.uid} value={m.uid}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 flex-1 gap-1 text-xs">
          Seção
          <select
            className="input-dark min-h-11 min-w-0 w-full"
            value={category}
            onChange={(e) => {
              setFocusId("");
              setCursors([]);
              setCategory(e.target.value);
            }}
          >
            {Object.entries(sections).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {player && (
        <button className={button + " mt-3"} onClick={() => setPlayer("")}>
          Voltar à inspeção
        </button>
      )}
      <div
        className="my-4 divide-y divide-[var(--border)] [overflow-wrap:anywhere]"
        key={scope}
      >
        {!current ? (
          <p role="status">Consultando permissões…</p>
        ) : !page ? (
          <p role="alert">
            Não foi possível confirmar o acesso. Atualize ou volte à inspeção.
          </p>
        ) : !page.rows.length ? (
          <p>Nenhum registro visível nesta página.</p>
        ) : (
          [...page.rows]
            .sort((a, b) => Number(b.id === focusId) - Number(a.id === focusId))
            .map((row) => (
              <details key={row.id} open={row.id === focusId}>
                <summary className="flex min-h-11 cursor-pointer items-center gap-3 py-2">
                  <Eye size={16} aria-hidden className="shrink-0" />
                  <span className="min-w-0">{row.title}</span>
                  {!player && (
                    <span className="ml-auto shrink-0 text-xs">
                      {row.audience.length} com acesso
                    </span>
                  )}
                </summary>
                {!player && (
                  <div className="mb-2 flex flex-wrap gap-2 text-sm">
                    {row.audience.length === 0 && <p>Nenhum jogador</p>}
                    {page.members
                      .filter((m) => row.audience.includes(m.uid))
                      .map((m) => (
                        <button
                          key={m.uid}
                          className={button + " max-w-full whitespace-normal"}
                          onClick={() => {
                            setFocusId(row.id);
                            setPlayer(m.uid);
                          }}
                        >
                          Ver como {m.name}
                        </button>
                      ))}
                  </div>
                )}
                <p className="whitespace-pre-wrap break-words pb-3 text-sm">
                  {row.body || "Sem detalhes adicionais."}
                </p>
              </details>
            ))
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={() => reload((i) => i + 1)}>
          Atualizar
        </button>
        {!!cursors.length && (
          <button
            className={button}
            onClick={() => setCursors(cursors.slice(0, -1))}
          >
            Anterior
          </button>
        )}
        {page?.cursor && (
          <button
            className={button}
            onClick={() => setCursors([...cursors, page.cursor!])}
          >
            Próxima
          </button>
        )}
      </div>
    </Modal>
  );
}
