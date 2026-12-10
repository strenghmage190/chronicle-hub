export type NodeTier = 'core' | 'base' | 'support' | 'special';

export interface BookPowerSource {
  page: number;
  title?: string;
  sequence: number;
  peCost?: number;
  tablePrerequisite?: boolean;
  legacyCosts?: Readonly<Record<string, number>>;
}

export interface SkillNode {
  id: string;
  label: string;
  tier: NodeTier;
  cost: number;
  legacyCost?: number;
  legacyOnly?: boolean;
  book?: BookPowerSource;
  requires: string[];
  description: string;
  dx: number; // offset relativo ao centro da Sequence (cx, cy)
  dy: number;
  branchId?: string; // ID do Ramo Temático (ex: "perfilador", "manipulador")
  tipoDano?: string;
  dadoDano?: string;
  condicao?: string;
}

export interface Sequence {
  id: string;
  seqNum: number;   // 9 = mais baixa, 1 = mais alta
  label: string;
  focus: string;
  cx: number;       // posição absoluta no canvas
  cy: number;
  nodes: SkillNode[];
}

export interface Keystone {
  id: string;
  label: string;
  cost: number;
  legacyCost?: number;
  legacyOnly?: boolean;
  book?: BookPowerSource;
  requires: string[];
  requiresAny?: string[][];
  description: string;
  dxOffset?: number; // offsets agora opcionais
  dyOffset?: number;
  isSecret?: boolean;
  tipoDano?: string;
  dadoDano?: string;
  condicao?: string;
}

export interface Path {
  id: string;
  label: string;
  god: string;
  color: string;
  dimColor: string;
  description: string;
  sequences: Sequence[];
  keystones: Keystone[];
}

// ════════════════════════════════════════════════════════════════════════════
//  TYPES (Exclusivamente)
// ════════════════════════════════════════════════════════════════════════════
// Este arquivo agora contém apenas as definições de interfaces para evitar ciclos
// de importação com os arquivos de dados dos caminhos.
