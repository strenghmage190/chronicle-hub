"use client";

import { usePathname } from "next/navigation";
import { SectionLoading } from "@/components/layout/SectionLoading";

export default function CampaignLoading() {
  const [, , , section, detail] = (usePathname() ?? "").split("/");
  switch (section) {
    case "npcs":
    case "locations":
    case "factions":
      return <SectionLoading split title="Abrindo a Wiki…" />;
    case "compendium":
      return <SectionLoading split title="Abrindo o Compêndio…" />;
    case "characters":
      if (detail === "new") return <SectionLoading creation title="Preparando a criação de personagem…" />;
      return <SectionLoading title={detail ? "Abrindo ficha…" : "Abrindo fichas…"} />;
    default:
      return <SectionLoading title="Abrindo seção…" />;
  }
}
