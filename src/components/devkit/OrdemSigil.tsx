import type { CSSProperties } from "react";
import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";

// Desenhos em torno de (0,0). O aro externo indica a família mesmo em tamanhos pequenos.
const marks = {
  credencial: "M-12-10H12V11H-12ZM-4-10V-14H4V-10M-7 6Q-5 0-2 6M-7-3A2.5 2.5 0 1 0-2-3A2.5 2.5 0 1 0-7-3M2-4H8M2 0H8M2 4H6",
  pista: "M-12-3A9 9 0 1 0 6-3A9 9 0 1 0-12-3M4 4 13 13M-8-3Q-3-9 2-3Q-3 3-8-3Z",
  treino: "M-13-3 0-13 13-3M-13 5 0-5 13 5M-9 10 0 3 9 10M0 9 3 12 0 15-3 12Z",
  sorriso: "M-14-7Q0 1 14-7Q9 11 0 12Q-9 11-14-7ZM-7-11-4-7M7-11 4-7M-6 0-4 7M0 0V10M6 0 4 7",
  vital: "M0 14C-24-3-10-19 0-9C10-19 24-3 0 14ZM-16 0H-5L-2-5 2 5 5 0H16",
  sangue: "M0-16C-4-8-11-3-11 4A11 11 0 0 0 11 4C11-3 4-8 0-16ZM0-3V10M-5 2H5",
  energia: "M5-16-12 3H-2L-6 16 12-4H2ZM-13-4-7-11M13 4 7 11",
  temporal: "M-10-13H10M-10 13H10M-8-12C-8-3 8 3 8 12M8-12C8-3-8 3-8 12M-4-7H4L0-3ZM-4 9L0 5 4 9Z",
  paranormal: "M-16 0Q0-17 16 0Q0 17-16 0ZM0-7 4 0 0 7-4 0ZM-10-8 0-15 10-8M-10 8 0 15 10 8",
  trilha: "M0 16V1L-11-8M0 1 11-8M0 1V-7M0-16 4-12 0-8-4-12ZM-14-4V-11H-7M7-11H14V-4M-10 4 0 11 10 4",
  origem: "M0 0V16M0 5-8-1M0 5 8-1M-13-1Q-15-10 0-16Q15-10 13-1M0 9-11 14M0 9 11 14M0-11 4-6 0-1-4-6Z",
  classe: "M-14-9-6-6 0-14 6-6 14-9 10 6 0 15-10 6ZM0-5V10M-7-1 0 4 7-1",
  combate: "M-12-14-5-10 10 6 6 10-10-5ZM3 12 12 3M8 8 14 14M3-4 7-10 13-13 10-6 6-2M-3 4-7 8M-12 3-3 12M-14 14-8 8",
  especialista: "M-15 0H-6M6 0H15M0-15V-6M0 6V15M-11-5Q-10-10-5-11M5-11Q10-10 11-5M11 5Q10 10 5 11M-5 11Q-10 10-11 5M0-4 4 0 0 4-4 0Z",
  ocultista: "M0-15 14 9H-14ZM0 15-14-9H14ZM0-4 3 0 0 4-3 0Z",
  pavor: "M-13-12Q0-5 13-12L10 5 0 16-10 5ZM-9-3-3 0-8 1ZM9-3 3 0 8 1ZM-3 8 0 4 3 8",
  vinculo: "M0-6C-16-25-21 4 0 7C21 4 16-25 0-6ZM0-7V15M-7 10 0 15 7 10",
  ritual: "M0-16 9 13-15-5H15L-9 13ZM-15-5 0-16 15-5 9 13H-9Z",
  habilidade: "M0-16 4-4 14 0 4 4 0 16-4 4-14 0-4-4ZM-10-7-7-10M7-10 10-7M10 7 7 10M-7 10-10 7",
  protecao: "M0-14Q7-9 13-10Q13 7 0 15Q-13 7-13-10Q-7-9 0-14ZM0-9V10M-8-3 0 1 8-3",
  reliquia: "M0-15 12-6 8 8 0 15-8 8-12-6ZM-12-6H12L0 15-12-6M0-15-5-6 0 4 5-6Z",
  equipamento: "M-13-7H13V12H-13ZM-6-7V-12H6V-7M-13-1-4 3H4L13-1M-3-1H3V6H-3Z",
};

export function sigilFor(kind: string, name: string) {
  if (/ritual|rituais|runa/i.test(kind)) return "ritual";
  if (/proteção|armadura|escudo/i.test(kind)) return "protecao";
  if (/relíquia|amaldiçoado|artefato/i.test(kind)) return "reliquia";
  if (/arma\b|armas\b|combatente/i.test(kind)) return "combate";
  if (/equipamento|item|itens|suprimento|ferramenta|munição|consumível/i.test(kind)) return "equipamento";
  if (/carteirada|identidade|disfarce/i.test(name)) return "credencial";
  if (/pista|investiga|detetive|dedução/i.test(name)) return "pista";
  if (/treinamento|aumento de atributo|aprimorar/i.test(name)) return "treino";
  if (/sorriso|risada/i.test(name)) return "sorriso";
  if (/tempo|cronômetro|envelhec/i.test(name)) return "temporal";
  if (/sangue|sanguín|hemorrag/i.test(name)) return "sangue";
  if (/energia|elétric|relâmpago/i.test(name)) return "energia";
  if (/cura|cicatriza|vitalidade|regenera/i.test(name)) return "vital";
  if (/golpe|ataque|lâmina/i.test(name)) return "combate";
  if (/trilha/i.test(kind)) return "trilha";
  if (/origem/i.test(kind)) return "origem";
  if (/especialista/i.test(kind)) return "especialista";
  if (/ocultista/i.test(kind)) return "ocultista";
  if (/classe|sobrevivente/i.test(kind)) return "classe";
  if (/paranormal|^poder$/i.test(kind)) return "paranormal";
  if (/pavor/i.test(kind)) return "pavor";
  if (/relação/i.test(kind)) return "vinculo";
  return "habilidade";
}

export function OrdemSigil({ kind, name, glyph, element }: {kind: string; name: string; glyph?: string; element?: string}) {
  const mark = sigilFor(kind, name);
  const src = mark === "ritual" ? getOrdemRitualSymbolSrc(glyph ?? name) : null;
  const tone = getOrdemElementTone(element);
  return <span className="og-glyph" aria-hidden="true" style={tone ? { "--ordem-element-color": tone.color } as CSSProperties : undefined}>
    {src ? <i style={{ "--glyph": `url("${src}")` } as CSSProperties} /> :
      <svg viewBox="-26 -26 52 52" data-sigil={mark} stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" fill="none">
        <g className="og-orbit">
          <circle r="21" strokeDasharray="27 6" strokeWidth="1.4" transform="rotate(8)" />
          <circle r="18.5" strokeDasharray="1 4" opacity=".65" />
          <path fill="currentColor" d="M0-25 3-21 0-18-3-21ZM0 25 3 21 0 18-3 21ZM-24 0-21-2-18 0-21 2ZM24 0 21-2 18 0 21 2Z" />
        </g>
        <path d={marks[mark]} strokeWidth="2.2" />
      </svg>}
  </span>;
}
