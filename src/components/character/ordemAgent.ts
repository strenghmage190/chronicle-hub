import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import type { CharacterData } from "@/lib/v5/types";
import { vitalRows } from "../devkit/ordemVitals";
import { ordemEdition, ordemEditions, readOrdemDossier } from "./ordemDossierData";

function summarize(character: CharacterData) {
  const edition = ordemEdition(character.systemData?.ordemEdition);
  const { meters, peLimit, pdLimit, portrait, rank, protocol, survivorStage } = readOrdemDossier(character, edition);
  const rows = vitalRows(meters, edition, peLimit, pdLimit);
  const { role, origin } = meters.identity;
  const progress = edition === "vigilia" ? `Nível ${meters.level}`
    : edition === "arquivo" && role === "Sobrevivente" ? `Estágio ${survivorStage ?? 1}` : `NEX ${meters.nex}%`;
  const title = role || meters.identity.trail || "Agente";
  return {
    edition, progress, origin, trail: meters.identity.trail, protocol, title, identity: `${title} · ${progress}`,
    rank: rank || ordemEditions[edition], affinity: meters.nex >= 50 ? meters.affinity : "",
    photo: sanitizeImageUrl(portrait) ?? sanitizeImageUrl(character.avatarUrl),
    rows, summary: rows.map(row => `${row.unit} ${row.value}/${row.max}`).join(" · "),
  };
}

// Uma atualização do documento gera um novo objeto, mesmo com o mesmo id.
const cache = new WeakMap<CharacterData, ReturnType<typeof summarize>>();
export function ordemAgent(character: CharacterData) {
  const existing = cache.get(character);
  if (existing) return existing;
  const result = summarize(character);
  cache.set(character, result);
  return result;
}
