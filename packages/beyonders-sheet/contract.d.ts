import type { ReactElement } from 'react';

export interface PotionCommit {
  source: Record<string, any>;
  patch: Record<string, unknown>;
  label: string;
  scene: string;
  digestion: number | null;
  stability?: { successes: number; corruption: number; dice: unknown[] };
}
export interface SheetProps {
  agent: Record<string, any>;
  campaignId: string;
  permissions: Record<string, any>;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  payForSync?(): Promise<{ whispers:number; willpower:number }>;
  openDice?(request?: Partial<import("../../src/lib/dice/dispatch").DiceRollRequest>): void;
  secretRoll?: boolean;
  onSecretRollChange?(secret: boolean): void;
  commitPotion(input: PotionCommit): Promise<void>;
  saveNow(): Promise<void>;
  updateAgent(patch: Record<string, unknown>): void;
  updateCharacter(patch: Record<string, unknown>): void;
  handleFinalizeRoll(result: Record<string, unknown>): Promise<void>;
  goBackToAgents(): void;
  uploadAvatar(file: File): Promise<string>;
}
export default function BeyondersSheet(props: SheetProps): ReactElement;
