import { useContext, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import {
  loadWikiSetting,
  saveWikiArticle,
  saveWikiSetting,
} from "@/lib/firebase/wikiStudio";
import { safeUuid } from "@/lib/utils";
import {
  appearanceOf,
  applyAppearance,
  readAppearance,
  wikiStyle,
  type WikiAppearanceData,
  type WikiStyle,
} from "@/lib/wiki/wikiStyle";
import { WorldContext, names, type Kind, type Article } from "./worldData";

type Model = {
  id: string;
  title: string;
  version: number;
  design: WikiAppearanceData;
};
const setting = "appearance";
async function load(campaign: string) {
  const rows = (await loadWikiSetting<Model[]>(campaign, setting)) ?? [];
  if (
    !Array.isArray(rows) ||
    rows.some(
      (row) =>
        !row ||
        typeof row.title !== "string" ||
        typeof row.id !== "string" ||
        !Number.isInteger(row.version),
    )
  )
    throw Error();
  for (const row of rows) readAppearance(row.design);
  return rows;
}

export function WikiAppearanceModels({
  article,
  kind,
  value,
  change,
}: {
  article: Article;
  kind: Kind;
  value: WikiStyle;
  change: (s: WikiStyle) => void;
}) {
  const { campaign, member } = useCampaign();
  const world = useContext(WorldContext);
  const latest = useRef<string | null>(null);
  useEffect(() => {
    latest.current = JSON.stringify(value);
    return () => {
      latest.current = null;
    };
  }, [value]);
  const [models, setModels] = useState<Model[]>();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [review, setReview] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    setStatus("");
    setModels(undefined);
    setReview([]);
    load(campaign.id).then(
      (rows) => {
        if (active) setModels(rows);
      },
      () => {
        if (active)
          setStatus("Não foi possível abrir os modelos. Tente atualizar.");
      },
    );
    return () => {
      active = false;
    };
  }, [campaign.id, refresh]);

  const linked = models?.find((model) => model.id === value.templateId);
  const pending =
    linked && world
      ? (Object.keys(names) as Kind[]).flatMap((type) =>
          world.articles[type]
            .filter(
              (r) =>
                (r.id !== article.id || kind !== type) &&
                r.wikiStyle?.templateId === linked.id &&
                (r.wikiStyle.templateVersion ?? 0) < linked.version,
            )
            .map((r) => ({ record: r, type, key: type + ":" + r.id })),
        )
      : [];
  const selected = pending.filter((item) => review.includes(item.key));
  function link(model?: Model) {
    change(
      model
        ? applyAppearance(value, model.design, model)
        : wikiStyle({
            ...value,
            templateId: undefined,
            templateVersion: undefined,
          }),
    );
    setReview([]);
    setStatus("Salve o registro para confirmar a alteração.");
  }
  async function publish(previous?: Model) {
    if (!models || busy) return;
    const model = {
      id: previous?.id ?? safeUuid(),
      title: previous?.title ?? title.trim(),
      version: (previous?.version ?? 0) + 1,
      design: appearanceOf(value),
    };
    if (
      previous &&
      !window.confirm(
        "Publicar uma nova versão do modelo " +
          model.title +
          "? Revise os outros registros antes de aplicar.",
      )
    )
      return;
    const next = previous
      ? models.map((m) => (m.id === previous.id ? model : m))
      : [...models, model];
    setBusy(true);
    try {
      await saveWikiSetting(campaign.id, setting, next, models);
      setModels(next);
      setTitle("");
      if (latest.current !== JSON.stringify(value)) {
        setStatus(
          "Modelo publicado. O registro mudou. Selecione o modelo para aplicar.",
        );
        return;
      }
      link(model);
      setStatus("Modelo publicado. Salve este registro para manter o vínculo.");
    } catch {
      setStatus(
        "Não foi possível publicar. Atualize a lista e confira as alterações.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function propagate() {
    if (
      !linked ||
      !selected.length ||
      busy ||
      !window.confirm(
        "Substituir a aparência de " +
          selected.length +
          " registro(s) agora? Cada alteração ficará no histórico.",
      )
    )
      return;
    setBusy(true);
    let saved = 0;
    try {
      const current = (await load(campaign.id)).find((m) => m.id === linked.id);
      if (current?.version !== linked.version) throw Error();
      for (const { record, type } of selected) {
        const wiki = applyAppearance(
          wikiStyle(record.wikiStyle),
          current.design,
          current,
        );
        await saveWikiArticle(
          campaign.id,
          type,
          record,
          { wikiStyle: wiki },
          member.uid,
          false,
          member.displayName,
        );
        saved++;
      }
      setStatus(saved + " registro(s) atualizado(s).");
      setReview([]);
    } catch {
      setStatus(
        saved +
          " de " +
          selected.length +
          " atualizado(s). Confira os registros e atualize os modelos antes de tentar novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(appearanceOf(value), null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "aparencia-wiki.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function upload(file: File) {
    setBusy(true);
    try {
      if (file.size > 65536) throw Error();
      const design = readAppearance(JSON.parse(await file.text()));
      if (latest.current !== JSON.stringify(value)) {
        setStatus("O registro mudou. Importe novamente para aplicar.");
        return;
      }
      change(applyAppearance(value, design));
      setStatus(
        "Aparência importada sem vínculo. Confira a prévia antes de salvar.",
      );
    } catch {
      setStatus("Use um arquivo JSON de aparência de até 64 KB.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details
      className="min-w-0 border-t border-[var(--border)]"
      open={!!linked && linked.version !== (value.templateVersion ?? 0)}
    >
      <summary className="min-h-11 cursor-pointer py-2">
        Modelos e transferência {linked && "· " + linked.title}
      </summary>
      <fieldset disabled={busy} className="space-y-3">
        <p className="text-sm">
          Os modelos guardam a apresentação e os ícones por posição. Valores,
          condições e recortes ficam em cada registro.
        </p>
        <label>
          Modelo da campanha
          <select
            className="input-dark"
            disabled={!models}
            value={value.templateId ?? ""}
            onChange={(e) => link(models?.find((m) => m.id === e.target.value))}
          >
            <option value="">Independente</option>
            {value.templateId && !linked && (
              <option value={value.templateId}>Modelo indisponível</option>
            )}
            {models?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} · v{m.version}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="world-shortcut"
          onClick={() => setRefresh((n) => n + 1)}
        >
          Atualizar lista
        </button>
        {linked && (
          <>
            <p className="text-sm">
              Este registro segue a versão {value.templateVersion}. Atualizações
              exigem revisão.
            </p>
            <button
              type="button"
              className="world-shortcut"
              onClick={() => link(linked)}
            >
              Aplicar versão {linked.version} aqui
            </button>
            <button
              type="button"
              className="world-shortcut"
              disabled={
                linked.version !== value.templateVersion ||
                linked.version >= 999999
              }
              onClick={() => publish(linked)}
            >
              Publicar nova versão
            </button>
            {pending.length > 0 && (
              <fieldset>
                <legend>
                  Revisar atualização para a versão {linked.version}
                </legend>
                <p className="text-sm">
                  Ao aplicar, os ajustes visuais locais dos registros marcados
                  serão substituídos.
                </p>
                {pending.map(({ record, type, key }) => (
                  <label key={key} className="flex items-center gap-2 min-h-11">
                    <input
                      type="checkbox"
                      checked={review.includes(key)}
                      onChange={(e) =>
                        setReview(
                          e.target.checked
                            ? [...review, key]
                            : review.filter((id) => id !== key),
                        )
                      }
                    />
                    {names[type]} · {record.name} · v
                    {record.wikiStyle?.templateVersion}
                  </label>
                ))}
                <button
                  type="button"
                  className="world-shortcut"
                  disabled={!selected.length}
                  onClick={propagate}
                >
                  Aplicar aos marcados ({selected.length})
                </button>
              </fieldset>
            )}
          </>
        )}
        <label>
          Novo modelo
          <input
            className="input-dark"
            value={title}
            maxLength={60}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="world-shortcut"
          disabled={!title.trim() || !models || models.length >= 100}
          onClick={() => publish()}
        >
          Criar e vincular modelo
        </button>
        <div>
          <button type="button" className="world-shortcut" onClick={download}>
            Exportar aparência
          </button>
        </div>
        <label>
          Importar aparência de outra campanha
          <input
            type="file"
            className="input-dark w-full"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
        </label>
      </fieldset>
      <p role="status">{busy ? "Salvando…" : status}</p>
    </details>
  );
}
