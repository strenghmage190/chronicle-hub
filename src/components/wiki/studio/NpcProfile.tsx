import { useContext } from "react";
import { WorldContext } from "./worldData";
import { rollDraft, type Draft, type Lock } from "@/lib/wiki/npcDraft";
import { tiers } from "@/lib/wiki/enemies";

export const relationLabels = {
  ally: "Aliado",
  neutral: "Neutro",
  hostile: "Hostil",
  unknown: "Desconhecida",
};

export function NpcProfile({
  draft,
  edit,
  roles,
  includeStats,
  factionId,
  setFactionId,
  locationId,
  setLocationId,
  group,
  setGroup,
  companions,
  setCompanions,
}: {
  draft: Draft;
  edit: (next: Draft, key: Lock) => void;
  roles: string[];
  includeStats: boolean;
  factionId: string;
  setFactionId: (id: string) => void;
  locationId: string;
  setLocationId: (id: string) => void;
  group: string;
  setGroup: (name: string) => void;
  companions: Draft[];
  setCompanions: (entries: Draft[]) => void;
}) {
  const world = useContext(WorldContext);
  const system = draft.block.system;
  return (
    <details>
      <summary className="min-h-11 cursor-pointer content-center text-sm">
        Perfil, vínculos e grupo{" "}
        {companions.length > 0 && `(${companions.length + 1} NPCs)`}
      </summary>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <label>
          Função narrativa
          <select
            className="input-dark min-h-11 w-full"
            value={roles.includes(draft.roleTitle) ? draft.roleTitle : ""}
            onChange={(e) =>
              edit({ ...draft, roleTitle: e.target.value }, "roleTitle")
            }
          >
            <option value="" disabled>
              Escolher função
            </option>
            {Array.from(new Set(roles)).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          Traço dominante
          <select
            className="input-dark min-h-11 w-full"
            value=""
            onChange={(e) =>
              edit({ ...draft, personality: e.target.value }, "personality")
            }
          >
            <option value="" disabled>
              Definir personalidade
            </option>
            {[
              "Cauteloso. Desconfia de promessas.",
              "Leal. Assume o risco pelos amigos.",
              "Impulsivo. Age antes de ouvir.",
              "Curioso. Pergunta até cansar.",
            ].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Facção
          <select
            className="input-dark min-h-11 w-full"
            value={factionId}
            onChange={(e) => setFactionId(e.target.value)}
          >
            <option value="">Sem facção</option>
            {world?.factions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Local habitual
          <select
            className="input-dark min-h-11 w-full"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
          >
            <option value="">Sem local</option>
            {world?.locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Grupo (tag compartilhada)
          <input
            className="input-dark min-h-11 w-full"
            maxLength={32}
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="btn-ghost-glass min-h-11 px-2"
          disabled={companions.length >= 5 || !group.trim()}
          onClick={() =>
            setCompanions([...companions, rollDraft(system, roles)])
          }
        >
          Gerar mais um integrante
        </button>
      </div>
      <p className="py-2 text-sm">
        Informe a tag para gerar até cinco integrantes com a mesma facção e
        local. Salvar e enviar à iniciativa vale para o grupo inteiro.
      </p>
      {companions.map((item, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] text-sm"
        >
          <details className="min-w-0 flex-1">
            <summary className="min-h-11 cursor-pointer content-center">
              {item.name} · {item.roleTitle}
            </summary>
            <p>
              {relationLabels[item.relationship]} · {item.appearance}{" "}
              {item.personality} {item.motivations}
            </p>
            <p>Só o Mestre · {item.secret}</p>
            {includeStats && (
              <p>
                {item.block.archetype} · {tiers[item.block.tier]}
              </p>
            )}
          </details>
          <button
            type="button"
            className="btn-ghost-glass min-h-11 px-2"
            aria-label={"Remover " + item.name}
            onClick={() => setCompanions(companions.filter((_, j) => i !== j))}
          >
            Remover
          </button>
        </div>
      ))}
    </details>
  );
}
