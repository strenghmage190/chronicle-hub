import type { ReactElement } from "react";
export interface WizardProps {
  permissions: { can_use_sefirah?: boolean; allowed_sefirah_ids?: string[]; can_create_pathways?: boolean; max_pathways?: number };
  playerName: string;
  defaultAvatar: string;
  onCreate(agent: Record<string, unknown> & {character: {name: string; concept: string}}): Promise<void>;
  onCancel(): void;
}
export function CharacterCreationWizard(props: WizardProps): ReactElement;
