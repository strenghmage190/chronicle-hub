import { Dna, Droplet, Gem, Leaf, PawPrint, Trees } from "lucide-react";
import type { MapHexResourceKey } from "@/lib/v5/types";

export const MAP_RESOURCE_ICONS = {
  water: Droplet,
  plants: Leaf,
  animals: PawPrint,
  wood: Trees,
  minerals: Gem,
  biomass: Dna,
} satisfies Record<MapHexResourceKey, typeof Droplet>;
