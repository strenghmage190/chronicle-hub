"use client";

import { useParams } from "next/navigation";
import { CharacterSheet } from "@/components/character/CharacterSheet";

export default function CharacterDetailPage() {
  const params = useParams<{ characterId: string }>();
  return <CharacterSheet characterId={params.characterId} />;
}
