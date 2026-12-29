export type Edition = "arquivo" | "vigilia" | "legado";

export const ordemEditions = {
  arquivo: "Ordem Paranormal",
  vigilia: "Contos da Vigília",
  legado: "Renascimento Legado",
};

export function ordemEdition(value: unknown): Edition {
  return value === "legado" || value === "vigilia" ? value : "arquivo";
}
