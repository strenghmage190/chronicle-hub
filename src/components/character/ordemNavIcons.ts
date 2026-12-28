import { createLucideIcon } from "lucide-react";

// O segundo traço é o detalhe que reage à seleção da aba.
function mark(name: string, outline: string, detail: string) {
  return createLucideIcon(name, [
    ["path", { key: "outline", d: outline }],
    ["path", { key: "detail", className: "on-detail", d: detail }],
  ]);
}

export const CombatIcon = mark("OrdemCombat",
  "M3 2l4 1 12 13-3 3L3 6zM14 20l6-6M18 18l4 4M3 14l7 7M2 22l7-7M8 11l-4 5",
  "M13 8l5-5 4-1-1 4-5 5");
export const GrimoireIcon = mark("OrdemGrimoire",
  "M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v2m0 9v4",
  "M12 8l4 4-4 4-4-4zM6 10v4m12-4v4M12 1v2");
export const PowersIcon = mark("OrdemPowers",
  "M1 12Q12-1 23 12 12 25 1 12ZM12 1v3m0 16v3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  "M12 7l3 5-3 5-3-5z");
export const InventoryIcon = mark("OrdemInventory",
  "M4 10Q4 5 9 5h6q5 0 5 5v11H4zM9 5V2h6v3M2 13v6m20-6v6M4 11h5m6 0h5M7 17h10",
  "M12 8l3 3-3 3-3-3z");
export const CaseIcon = mark("OrdemCase",
  "M2 19V4h8l2 3h9v3M2 19l3-9h18l-3 10H2z",
  "M8 14h8m-9 3h5M15 4h4");
export const SecretIcon = mark("OrdemSecret",
  "M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3M2 13v5m20-5v5",
  "M12 12l2 3-2 2-2-2zM12 17v2");
export const TableIcon = mark("OrdemTable",
  "M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 20v-2a6 6 0 0 1 12 0v2M2 18v-2q0-3 3-4M22 18v-2q0-3-3-4",
  "M5 4a3 3 0 0 0 0 6M19 4a3 3 0 0 1 0 6M10 18l2-2 2 2-2 2z");
