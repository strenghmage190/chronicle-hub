// The SDK only waits for writes it has already received. Include debounced edits too.
const editors = new Set<{ campaign: string; settle: () => Promise<void> }>();

export function registerCampaignEditor(campaign: string, settle: () => Promise<void>) {
  const editor = { campaign, settle };
  editors.add(editor);
  return () => { editors.delete(editor); };
}

export async function settleCampaignEditors(campaign: string) {
  await Promise.all([...editors].filter(e => e.campaign === campaign).map(e => e.settle()));
}
