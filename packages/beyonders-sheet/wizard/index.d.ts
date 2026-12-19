import type { ReactElement } from "react";
import type { BeyondersPermissions } from "../data/pathwayPermissions";
export interface WizardProps {
  draftKey?: string;
  permissions: BeyondersPermissions;
  playerName: string;
  defaultAvatar: string;
  onCreate(agent: Record<string, unknown> & {character: {name: string; concept: string}}, isPrivate: boolean): Promise<void>;
  onCancel(): void;
}
export function CharacterCreationWizard(props: WizardProps): ReactElement;
