"use client";

import type { CharacterData } from "@/lib/v5/types";
import { OrdemArchiveRest } from "../devkit/OrdemArchiveRest";
import { studyElement } from "../devkit/OrdemAffinity";
import { restGear } from "../devkit/ordemArchiveRest";
import { archiveSceneFields, readOrdemDossier } from "./ordemDossierData";

export function OrdemInterludeModal({character,save,onClose}:{
  character:CharacterData; save:(fields:Record<string,unknown>)=>void; onClose:()=>void;
}) {
  const {meters,bag,equipment,value,experience,rank,peLimit,pdLimit}=readOrdemDossier(character,"arquivo");
  return <OrdemArchiveRest stats={meters} element={studyElement(meters)} close={onClose}
    context={{int:value("int"),training:value("Medicina"),peLimit,pdLimit,experience,rank,...restGear(bag,equipment)}}
    complete={patch=>save(archiveSceneFields(meters,patch))}/>;
}
