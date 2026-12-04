export function formatWodName(name: string) {
  if (name === "thin-blood") return "Sangue-Ralo";
  if (name === "ministry") return "Ministério";
  const [base, variant] = name.split("-classic");
  const display = base
    .split("-")
    .map((word) => word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1))
    .join(" ");
  return variant === undefined ? display : display + " (Clássico)";
}
