import { attributes } from "../../gamma";
import { createBeginner, loadout } from "../../gammaCreation";
import { VIGILIA_PROFILES } from "../ordemCreation";

function field(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) throw Error("Campo inválido.");
  return value.trim();
}

export const skillKey = (name: string) => name.replace(/^Aptidão \((.+)\)$/, "Aptidão · $1");

// A cena envia só as escolhas. Dados de treino, limites e campos de acesso não vêm da mensagem.
export function prepareVigilia(raw: Record<string, unknown>) {
  const name = field(raw.name, 26);
  const profile = VIGILIA_PROFILES.find((p) => p === raw.profile);
  const bond = field(raw.bond, 28);
  const job = createBeginner(field(raw.occupation, 40), field(raw.vocation, 20), field(raw.choice, 48));
  const {
    vocation,
    nature,
    pv,
    pd,
    attributes: [fis, men, emo],
  } = job;
  if (!name || !profile || (bond && vocation !== "Cativante")) throw Error("Confira a credencial.");
  if (
    !raw.bag ||
    typeof raw.bag !== "object" ||
    Array.isArray(raw.bag) ||
    !loadout(fis, raw.bag as Record<string, number>).valid
  )
    throw Error("Confira o arsenal.");
  const bag = Object.fromEntries(
    Object.entries(raw.bag)
      .filter(([, quantity]) => quantity > 0)
      .map(([item, quantity]) => [item, { quantity, equipped: item === "Mochila" }]),
  );
  const trained = Object.fromEntries(
    Object.entries(job.skills)
      .filter(([, die]) => die > 4)
      .map(([key, die]) => [skillKey(key), die]),
  );
  const specialty =
    vocation === "Focado"
      ? Object.entries(attributes).find(([, label]) => label === job.specialty)![0]
      : vocation === "Talentoso"
        ? ""
        : skillKey(job.specialty);
  return {
    name,
    clan: profile,
    concept: job.name,
    initialSystemData: {
      ordemEdition: "vigilia",
      ordemDossiers: {
        vigilia: {
          pdLimit: pd,
          meters: {
            profile: { origin: job.name, role: profile, trail: "" },
            level: 1,
            rank: 0,
            pv,
            pvMax: pv,
            pd,
            determination: true,
          },
          values: { fis, men, emo, ...trained },
          bag,
          gamma: {
            vocation,
            nature,
            specialty,
            talent1: vocation === "Talentoso" ? job.specialty : "",
            bonds: bond ? [{ id: "afinidade-inicial", name: bond, note: "", degree: 1, used: false }] : [],
          },
        },
      },
    },
  };
}
