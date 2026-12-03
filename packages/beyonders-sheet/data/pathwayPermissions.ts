export const exteriorPaths = [
  { key: "can_see_pathway_aeon", name: "Éon Eterno", pathway: "CAMINHO DO ÉON ETERNO" },
  { key: "can_see_pathway_veu", name: "Primogênito do Caos", pathway: "CAMINHO DO PRIMOGÊNITO DO CAOS" },
  { key: "can_see_pathway_patriarca", name: "Patriarca", pathway: "CAMINHO DO PATRIARCA" },
  { key: "can_see_pathway_devorador", name: "Devorador", pathway: "CAMINHO DO DEVORADOR" },
] as const;

export type BeyondersPermissions = Partial<Record<typeof exteriorPaths[number]["key"], boolean>> & {
  max_pathways?: number;
  can_create_pathways?: boolean;
  can_use_sefirah?: boolean;
  allowed_sefirah_ids?: string[];
  max_sefirahs?: number;
};

export function availablePaths(
  catalog: readonly { pathway: string; category: string; isSecret?: boolean }[],
  permissions: BeyondersPermissions,
) {
  return [
    ...catalog.filter(path => !path.isSecret && !exteriorPaths.some(secret => secret.pathway === path.pathway)),
    ...exteriorPaths.filter(path => permissions[path.key]).map(path => ({
      pathway: path.pathway,
      category: "Caminho exterior",
    })),
  ];
}
