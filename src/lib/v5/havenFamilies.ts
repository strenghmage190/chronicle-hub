import type { havenOptions } from "./domainPurchases";

export const havenFamilies = ["Segurança", "Oculto & Conforto", "Fuga & Acesso", "Outras melhorias", "Defeitos"] as const;

export function havenFamily(option: typeof havenOptions[number]) {
  if (option.flaw) return "Defeitos";
  switch (option.name) {
    case "Arsenal oculto": case "Cela": case "Sistema de segurança": case "Guardas":
      return "Segurança";
    case "Proteção mística": case "Biblioteca": case "Laboratório": case "Posto médico": case "Luxo":
      return "Oculto & Conforto";
    case "Passagem secreta": case "Localização":
      return "Fuga & Acesso";
    default:
      return "Outras melhorias";
  }
}
