import type { ReactElement } from 'react';

export interface SheetProps {
  agent: Record<string, any>;
  campaignId: string;
  openDiceRequested?: boolean;
  permissions: Record<string, any>;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  secretRoll?: boolean;
  onSecretRollChange?(secret: boolean): void;
  saveNow(): Promise<void>;
  updateAgent(patch: Record<string, unknown>): void;
  updateCharacter(patch: Record<string, unknown>): void;
  handleFinalizeRoll(result: Record<string, unknown>): Promise<void>;
  goBackToAgents(): void;
  uploadAvatar(file: File): Promise<string>;
}
export default function BeyondersSheet(props: SheetProps): ReactElement;
