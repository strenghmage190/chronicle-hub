const pathwayImages: Record<string, string> = {
  abismo: '/beyonders/pathways/Abyss_Symbol2.webp',
  acorrentado: '/beyonders/pathways/Chained_Symbol2.webp',
  demonia: '/beyonders/pathways/Demoness_Symbol2.webp',
  demonio: '/beyonders/pathways/Demoness_Symbol2.webp',
  enforcado: '/beyonders/pathways/Hanged_Man_Symbol2.webp',
  eremita: '/beyonders/pathways/Hermit_Symbol2.webp',
  erro: '/beyonders/pathways/Error_Symbol2.webp',
  gigante: '/beyonders/pathways/Twilight_Giant_Symbol2.webp',
  imperadornegro: '/beyonders/pathways/Black_Emperor_Symbol2.webp',
  justiceiro: '/beyonders/pathways/Justiciar_Symbol2.webp',
  lua: '/beyonders/pathways/Moon_Symbol2.webp',
  mae: '/beyonders/pathways/Mother_Symbol2.webp',
  morte: '/beyonders/pathways/Death_Symbol2.webp',
  padrevermelho: '/beyonders/pathways/Red_Priest_Symbol2.webp',
  paragon: '/beyonders/pathways/Paragon_Symbol2.webp',
  porta: '/beyonders/pathways/Door_Symbol2.webp',
  sol: '/beyonders/pathways/Sun_Symbol2.webp',
  tirano: '/beyonders/pathways/Tyrant_Symbol2.webp',
  tolo: '/beyonders/pathways/Fool_Symbol2.webp',
  trevas: '/beyonders/pathways/Darkness_Symbol2.webp',
  torrebranca: '/beyonders/pathways/White_Tower_Symbol2.webp',
  visionario: '/beyonders/pathways/Visionary_Symbol2.webp',
  gigantedocrepusculo: '/beyonders/pathways/Twilight_Giant_Symbol2.webp',
  rodadafortuna: '/beyonders/pathways/Wheel_of_Fortune_Symbol2.webp',
  devorador: '/beyonders/pathways/Tail-Devourer_Symbol2.webp',
  patriarca: '/beyonders/pathways/Patriarch_Symbol2.webp',
};
export function getPathwaySymbol(pathwayName: string | undefined | null): string | null {
  if (!pathwayName) return null;

  // Remove acentos e converte para minúsculo
  let normalized = pathwayName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // Remove o prefixo padrão "caminho do/da/de" se existir
  normalized = normalized.replace(/^caminho (do|da|de) /g, "");

  // Remove espaços para facilitar o match de chaves
  normalized = normalized.replace(/\s+/g, "");

  // Retorna a imagem mapeada ou null caso falte
  return pathwayImages[normalized] || null;
}
