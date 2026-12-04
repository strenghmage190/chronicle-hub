"use client";
import { createContext, useContext } from "react";
export const modes = [
  "Normal",
  "Texto Longo",
  "Vazio",
  "Desabilitado",
  "Alerta Crítico",
] as const;
export type Stress = (typeof modes)[number];
export const StressContext = createContext<Stress>("Normal");
export const useStress = () => useContext(StressContext);
export const longName = "Investigadora dos arquivos secretos de Santa Clara";
