"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Dices } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";
import { TurnSeal } from "@/components/live/TurnSeal";
import { useToast } from "@/components/ui/ToastProvider";
import { subscribeCharacter } from "@/lib/firebase/characters";
import { characterResources } from "@/lib/firebase/sessionResources";
import { settleCampaignEditors } from "@/lib/firebase/pendingCampaignWrites";
import type { CharacterData } from "@/lib/v5/types";
import { pocketRows } from "./pocketRows";
const BeyondersPocket = dynamic(() => import("./BeyondersPocket"), {
  ssr: false,
});

export default function PocketDialog({
  id,
  close,
  dice,
}: {
  id: string;
  close: () => void;
  dice: () => void;
}) {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const [sheet, setSheet] = useState<CharacterData | null>();
  const system = campaign.system ?? "vtm_v5";
  const path = "campaigns/" + campaign.id + "/characters/" + id;
  useSyncExternalStore(
    characterResources.subscribe,
    characterResources.revision,
    characterResources.revision,
  );
  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    const fail = () => {
      if (active) setSheet(null);
    };
    void settleCampaignEditors(campaign.id)
      .then(() => {
        if (!active) return;
        stop = subscribeCharacter(
          campaign.id,
          id,
          (next) => {
            if (!active) return;
            if (
              !next ||
              next.userId !== member.uid ||
              next.assimilationMemorialAt
            )
              return fail();
            characterResources.observe(path, next);
            setSheet(next);
          },
          fail,
        );
      })
      .catch(fail);
    return () => {
      active = false;
      stop?.();
      characterResources.flush(path);
    };
  }, [campaign.id, id, path, member.uid]);
  const failure = () =>
    pushToast({
      title: "Não foi possível atualizar o recurso.",
      variant: "error",
    });
  const rows = sheet
    ? pocketRows(
        characterResources.view(path, sheet),
        system,
        campaign.etmosProezas,
      )
    : [];
  return (
    <Modal
      open
      onClose={close}
      title={sheet?.name || "Ficha de bolso"}
      eyebrow="Modo compacto"
      emblem={<TurnSeal system={system} />}
      footer={
        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn-ghost-glass min-h-11 px-3" onClick={close}>
            Ficha completa
          </button>
          <button
            disabled={!sheet}
            className="btn-accent inline-flex min-h-11 items-center gap-2 px-4"
            onClick={() => {
              close();
              dice();
            }}
          >
            <Dices size={18} />
            Dados
          </button>
        </div>
      }
    >
      {!sheet ? (
        <p role="status">
          {sheet === null
            ? "Abra uma ficha própria e editável para usar o modo compacto."
            : "Atualizando recursos…"}
        </p>
      ) : system === "beyonders" ? (
        <BeyondersPocket path={path + "/beyonders/sheet"} />
      ) : (
        <div className="grid gap-3">
          {rows.length ? (
            rows.map((row) => (
              <ResourceAdjust
                key={row.id}
                label={row.label}
                current={row.current}
                max={row.max}
                allowOverflow={system === "etmos"}
                onDelta={(d) => {
                  characterResources.add(
                    path,
                    sheet,
                    (current) => {
                      if (
                        current.userId !== member.uid ||
                        current.assimilationMemorialAt
                      )
                        return {};
                      const next = pocketRows(
                        current,
                        system,
                        campaign.etmosProezas,
                      ).find((item) => item.id === row.id);
                      return next?.change(d) ?? {};
                    },
                    failure,
                  );
                }}
              />
            ))
          ) : (
            <p>Cadastre recursos na ficha completa.</p>
          )}
        </div>
      )}
    </Modal>
  );
}
