"use client";

import { useParams } from "next/navigation";
import { SystemCharacterSheet } from "@/components/character/SystemCharacterSheet";

export default function CharacterDetailPage() {
  const params = useParams<{ characterId: string }>();
  if (!params?.characterId) return null;
  return <SystemCharacterSheet characterId={params.characterId} />;
}
