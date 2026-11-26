"use client";

import { useParams } from "next/navigation";
import { SystemCharacterSheet } from "@/components/character/SystemCharacterSheet";

export default function CharacterDetailPage() {
  const params = useParams<{ characterId: string }>();
  return <SystemCharacterSheet characterId={params.characterId} />;
}
